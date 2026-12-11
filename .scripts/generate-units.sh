#!/usr/bin/env sh
set -eu

# Draft CSV banks for MeowSpeech V2. Each target phoneme gets its own query
# with no result cap; rows are grouped by target phoneme in one CSV per level.
SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
QUERY_SCRIPT=${QUERY_SCRIPT:-/Users/seraphinvandegar/meow-incomes/broad-meow-speech/meow-speech/.scripts/query-ipa.js}
MASTER_CSV=${MASTER_CSV:-$(dirname "$QUERY_SCRIPT")/merged_word_ipa.csv}
OUTPUT_DIR=${OUTPUT_DIR:-/Users/seraphinvandegar/meow-incomes/Meow Classes/Anglais/Classes/English Pronunciation for French Speakers/Words By Chapter}
WORDS_PER_PHONEME=${WORDS_PER_PHONEME:-30}

if [ ! -f "$QUERY_SCRIPT" ] || [ ! -f "$MASTER_CSV" ]; then
  printf 'Required query script or source CSV not found.\nquery-ipa.js: %s\nsource CSV: %s\n' "$QUERY_SCRIPT" "$MASTER_CSV" >&2
  exit 1
fi

mkdir -p "$OUTPUT_DIR"

generate_level() {
  level=$1
  targets=$2
  vowels=$3
  consonants=$4
  output_file=$(printf '%s/unit-%02d.csv' "$OUTPUT_DIR" "$level")
  combined_file=$(mktemp)
  query_file=$(mktemp)
  generated_file=$(mktemp)
  inactive_file=$(mktemp)
  normalized_file=$(mktemp)
  trap 'rm -f "$combined_file" "$query_file" "$generated_file" "$inactive_file" "$normalized_file"' EXIT HUP INT TERM

  # Apply the V2 IPA conventions to a temporary source copy: /ʌ/ -> /ə/ and
  # /ɚ, ɝ/ -> /ər/. The source master itself is left untouched.
  sed 's/ʌ/ə/g; s/ɚ/ər/g; s/ɝ/ər/g' "$MASTER_CSV" > "$normalized_file"

  # Carry forward hand-disabled rows when regenerating a bank, per target.
  if [ -f "$output_file" ]; then
    cp "$output_file" "$inactive_file"
  else
    printf 'word,ipa,active,target_phoneme\n' > "$inactive_file"
  fi

  old_ifs=$IFS
  IFS=-
  set -- $targets
  IFS=$old_ifs
  printf 'word,ipa,target_phoneme\n' > "$combined_file"
  for phoneme do
    node "$QUERY_SCRIPT" \
      --csv "$normalized_file" \
      --include "$phoneme" \
      --only-vowels "$vowels" \
      --only-consonants "$consonants" \
      --limit "$WORDS_PER_PHONEME" > "$query_file"
    # Keep one row per word within each target section. A word can appear in
    # multiple sections if it contains multiple target phonemes. The first
    # three columns remain compatible with the V2 backend CSV reader.
    awk -F, -v target="$phoneme" 'FNR > 1 && !seen[tolower($1)]++ { print $0 "," target }' "$query_file" >> "$combined_file"
  done

  node - "$inactive_file" "$combined_file" > "$generated_file" <<'NODE'
const fs = require('node:fs')
const [oldPath, rowsPath] = process.argv.slice(2)
const parseCsv = (text) => {
  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (char === '"') quoted = false
      else field += char
    } else if (char === '"') quoted = true
    else if (char === ',') { row.push(field); field = '' }
    else if (char === '\n') { row.push(field); rows.push(row); row = []; field = '' }
    else if (char !== '\r') field += char
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  return rows.filter((entry) => entry.some((value) => value !== ''))
}
const escape = (value) => {
  const text = String(value ?? '')
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}
const oldRows = parseCsv(fs.readFileSync(oldPath, 'utf8'))
const oldHeader = oldRows.shift() ?? []
const oldIndex = Object.fromEntries(oldHeader.map((name, index) => [name, index]))
const inactive = new Set(oldRows.filter((row) => row[oldIndex.active]?.toLowerCase() === 'false').map((row) =>
  `${row[oldIndex.target_phoneme] ?? ''}\u0000${row[oldIndex.word]?.toLowerCase() ?? ''}`,
))
const rows = parseCsv(fs.readFileSync(rowsPath, 'utf8'))
const header = rows.shift() ?? []
const index = Object.fromEntries(header.map((name, position) => [name, position]))
console.log('word,ipa,active,target_phoneme')
for (const row of rows) {
  const word = row[index.word] ?? ''
  const ipa = row[index.ipa] ?? ''
  const target = row[index.target_phoneme] ?? ''
  const key = `${target}\u0000${word.toLowerCase()}`
  console.log([word, ipa, inactive.has(key) ? 'false' : 'true', target].map(escape).join(','))
}
NODE

  mv "$generated_file" "$output_file"
  trap - EXIT HUP INT TERM
  rm -f "$combined_file" "$query_file" "$inactive_file"
  printf 'Level %02d: %s grouped rows (targets: %s) -> %s\n' \
    "$level" "$(($(wc -l < "$output_file") - 1))" "$targets" "$output_file"
}

# Baseline consonants follow the previous generator, except /l/ is now
# unlocked at level 4. /h/ and /r/ become allowed at levels 7 and 10.
BASE_CONSONANTS='p-b-g-k-d-t-f-v-s-z-m-n-w'

generate_level 1 'i-ɪ' 'i-ɪ' "$BASE_CONSONANTS"
generate_level 2 'ɛ-ə' 'i-ɪ-ɛ-ə' "$BASE_CONSONANTS"
generate_level 3 'eɪ-aɪ-ɔɪ' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ' "$BASE_CONSONANTS"
generate_level 4 'ʃ-tʃ' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ' "$BASE_CONSONANTS-l-ʃ-tʃ"
generate_level 5 'ʒ-dʒ' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ"
generate_level 6 'aʊ-oʊ-u' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ-aʊ-oʊ-u' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ"
generate_level 7 'n-ŋ' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ-aʊ-oʊ-u' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ-h-ŋ"
generate_level 8 'æ-ɛ' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ-aʊ-oʊ-u-æ' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ-h-ŋ"
generate_level 9 'ʊ-u' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ-aʊ-oʊ-u-æ-ʊ' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ-h-ŋ"
generate_level 10 'ɔ-ɑ' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ-aʊ-oʊ-u-æ-ʊ-ɔ-ɑ' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ-h-ŋ-r"
generate_level 11 'i-j' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ-aʊ-oʊ-u-æ-ʊ-ɔ-ɑ' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ-h-ŋ-r-j"
generate_level 12 'ð-θ' 'i-ɪ-ɛ-ə-eɪ-aɪ-ɔɪ-aʊ-oʊ-u-æ-ʊ-ɔ-ɑ' "$BASE_CONSONANTS-l-ʃ-tʃ-ʒ-dʒ-h-ŋ-r-j-ð-θ"
