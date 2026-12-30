#!/usr/bin/env python3
"""Build index.html: one file with code, fonts and every book inside.  python3 build.py  (needs: npm install)"""
import base64, gzip, json, re, subprocess, pathlib
R = pathlib.Path(__file__).resolve().parent; S = R / 'src'; N = R / 'node_modules'
js = subprocess.run([str(N / '.bin/esbuild'), str(S / 'main.js'), '--bundle', '--format=esm', '--minify', '--target=es2022', '--charset=utf8', '--legal-comments=inline'], capture_output=True, text=True, check=True).stdout.replace('</script', '<\\/script')
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
FACES = [('Geologica', '@fontsource-variable/geologica/files/geologica-{}-wght-normal.woff2', '100 900', 'normal', 1), ('Literata', '@fontsource-variable/literata/files/literata-{}-wght-normal.woff2', '200 900', 'normal', 1), ('Literata', '@fontsource-variable/literata/files/literata-{}-wght-italic.woff2', '200 900', 'italic', 0),
  ('Syne', '@fontsource-variable/syne/files/syne-{}-wght-normal.woff2', '400 800', 'normal', 0), ('Bodoni Moda', '@fontsource-variable/bodoni-moda/files/bodoni-moda-{}-wght-normal.woff2', '400 900', 'normal', 0), ('Oranienbaum', '@fontsource/oranienbaum/files/oranienbaum-{}-400-normal.woff2', '400', 'normal', 0), ('Oswald', '@fontsource-variable/oswald/files/oswald-{}-wght-normal.woff2', '200 700', 'normal', 0)]
css = ''
for fam, path, w, st, cyr in FACES:
    for sub, rng in [('latin', None), ('cyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116')][:1 + cyr]:
        css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{st};font-display:swap;src:url(data:font/woff2;base64,{b64(N / path.format(sub))}) format('woff2'){';unicode-range:' + rng if rng else ''}}}\n"
books = json.loads((S / 'books.json').read_text()); meta = []; data = ''
for b in books:
    meta.append({k: b[k] for k in ('id', 'pid', 'title', 'last', 'author', 'year', 'cat', 'n', 'line')})
    data += f'<script type="text/plain" id="t{b["pid"]}">{base64.b64encode(gzip.compress(b["text"].encode(), 9, mtime=0)).decode()}</script>\n'
data = '<script type="application/json" id="meta">' + json.dumps(meta, ensure_ascii=False).replace('<', '\\u003c') + '</script>\n' + data
h = (S / 'index.html').read_text()
for k, v in {'/*FONTS*/': css, '/*CSS*/': (S / 'style.css').read_text(), '<!--DATA-->': data, '/*JS*/': js}.items(): h = h.replace(k, v)
(R / 'index.html').write_text(h); print(round(len(h.encode()) / 1e6, 2), 'MB,', len(books), 'books')
