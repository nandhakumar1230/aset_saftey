#!/usr/bin/env python3
"""Regenerate ASSETS.md from public/assets (run from web/: python3 scripts/assets-manifest.py). Uses macOS `sips` for image sizes."""
import os, re, subprocess

IMG, VID = 'public/assets/img', 'public/assets/video'


def dims(path):
    out = subprocess.run(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', path], capture_output=True, text=True).stdout
    w, h = re.search(r'pixelWidth: (\d+)', out), re.search(r'pixelHeight: (\d+)', out)
    return f'{w.group(1)}x{h.group(1)}' if w and h else ''


def is_placeholder(svg):
    # Generated slot placeholders (striped image tile with "W × H") and generated wordmark logos.
    return ('<pattern id="p"' in svg and ' × ' in svg) or ('letter-spacing=".5"' in svg and 'font-weight="700"' in svg and svg.count('<text') == 1)


# Landing-page "Why choose" slides: copies of other site photos standing in until the client sends their own.
SAMPLES = {f'lp-why-{k}-{n}' for k in ('visits', 'exchange', 'practical') for n in (1, 2, 3)} - {'lp-why-practical-1'}

rows = []
for f in sorted(os.listdir(IMG)):
    path = os.path.join(IMG, f)
    slot, ext = os.path.splitext(f)
    ext = ext[1:]
    if ext == 'svg':
        svg = open(path, encoding='utf-8', errors='ignore').read()
        m = re.search(r'<svg[^>]*width="(\d+)"[^>]*height="(\d+)"', svg)
        rows.append((slot, ext, f'{m.group(1)}x{m.group(2)}' if m else 'vector', 'placeholder' if is_placeholder(svg) else 'real'))
    else:
        rows.append((slot, ext, dims(path), 'sample' if slot in SAMPLES else 'real'))
videos = [(os.path.splitext(f)[0], os.path.splitext(f)[1][1:], f'{os.path.getsize(os.path.join(VID, f)) / 1e6:.1f} MB') for f in sorted(os.listdir(VID))]
real = sum(r[3] == 'real' for r in rows)

out = [
    '# Assets', '',
    'Every image is a named slot, referenced in code as `img("slot")` or `logo("slot")` (see `lib/assets.ts`).',
    'Real images were taken from asetcollege.ac.in. Slots still marked *placeholder* are generated, labelled SVGs: mostly the',
    "blog and project demo imagery, which comes from the Framer template's author rather than ASET. To use a real image, add",
    '`public/assets/img/<slot>.jpg` (or `.png`, `.webp`, `.avif`, `.gif`) next to the placeholder and rebuild; it takes precedence.',
    'Slots marked *sample* hold stand-in photos (the landing page\'s "Why choose ASET" slides) to be replaced the same way.',
    'Regenerate this file with `python3 scripts/assets-manifest.py`.', '',
    f'{len(rows)} image slots: {real} real, {sum(r[3] == "sample" for r in rows)} sample, {sum(r[3] == "placeholder" for r in rows)} placeholder.', '',
    '| Slot | File | Size | Status |', '|---|---|---|---|',
    *[f'| `{s}` | {e} | {d} | {st} |' for s, e, d, st in rows],
    '', '## Video', '', 'Served from `public/assets/video/`.', '', '| File | Type | Size |', '|---|---|---|',
    *[f'| `{s}` | {e} | {sz} |' for s, e, sz in videos],
]
open('ASSETS.md', 'w').write('\n'.join(out) + '\n')
print(f'{len(rows)} images ({real} real, {sum(r[3] == "sample" for r in rows)} sample, {sum(r[3] == "placeholder" for r in rows)} placeholder), {len(videos)} videos')
