/** V11 arrangement. Phonemes are tokens: eɪ and tʃ each occupy one slot. */
export const V11_ROWS: readonly (readonly string[])[] = [
  ["n", "m", "w", "j", "ŋ"],
  ["s", "ʃ", "tʃ", "f", "k", "p"],
  ["z", "ʒ", "dʒ", "v", "g", "b", "d"],
  ["i", "eɪ", "aɪ", "ɔɪ", "aʊ", "oʊ", "u"],
  ["ɔ", "ɑ", "æ", "ɪ", "ɛ", "ə", "ʊ"],
  ["r", "ð", "θ", "t", "l", "h"],
];
export const V11_PHONEMES = V11_ROWS.flat();
