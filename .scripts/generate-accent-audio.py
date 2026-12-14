#!/usr/bin/env python3
"""Generate the active curriculum's exact-case MP3 filenames on macOS."""
import concurrent.futures
import csv
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'apps/frontend/public/pronunciations'
VOICES = {
    'en-US': 'Samantha',
    'en-GB': 'Daniel',
    'us-m': 'Reed (Anglais (É.-U.))',
    'gb-f': 'Flo (Anglais (R.-U.))',
}


def generate(job):
    locale, word = job
    if locale == 'en-GB' and word.lower().endswith('t'):
        return  # The final /t/ in Daniel’s clip is too easily misheard.
    assert pathlib.Path(word).name == word
    out = OUT / locale / (word + '.mp3')
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        return
    spoken = {'live': 'liv', 'a': 'about'}.get(word, word)
    filters = ('atrim=end=0.14,afade=t=out:st=0.115:d=0.025,' if word == 'a' else '')
    with tempfile.TemporaryDirectory(prefix='meow-voice-') as tmp:
        source = pathlib.Path(tmp) / 'word.aiff'
        target = pathlib.Path(tmp) / 'word.mp3'
        subprocess.run(['say', '-v', VOICES[locale], '-r', '150', '-o', source, spoken], check=True)
        subprocess.run([
            'ffmpeg', '-nostdin', '-v', 'error', '-i', source, '-af',
            filters + 'apad=pad_dur=0.15', '-ar', '22050', '-ac', '1', '-b:a', '48k', target,
        ], check=True)
        out.write_bytes(target.read_bytes())


def generate_previews():
    names = {'en-US': 'Samantha', 'us-m': 'Martin', 'en-GB': 'Daniel', 'gb-f': 'Maria'}
    out = OUT / 'previews'
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='meow-preview-') as tmp:
        for voice, name in names.items():
            source = pathlib.Path(tmp) / (voice + '.aiff')
            target = pathlib.Path(tmp) / (voice + '.mp3')
            subprocess.run(['say', '-v', VOICES[voice], '-r', '150', '-o', source,
                            f'Hello I am {name}.'], check=True)
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', source, '-ar',
                            '22050', '-ac', '1', '-b:a', '48k', target], check=True)
            (out / target.name).write_bytes(target.read_bytes())


if __name__ == '__main__':
    generate_previews()
    words = set()
    for path in (ROOT / 'apps/backend/content/units').glob('unit-*.csv'):
        with path.open(encoding='utf-8', newline='') as source:
            words.update(row['word'].strip() for row in csv.DictReader(source)
                         if row['active'].strip().lower() != 'false')
    print(f'{len(words)} mots par accent', flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for i, _ in enumerate(pool.map(generate, [(locale, word) for locale in VOICES for word in sorted(words)]), 1):
            if i % 100 == 0:
                print(f'{i}/{len(words)*len(VOICES)}', flush=True)
