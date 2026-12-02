#!/usr/bin/env bash
# Builds ember-and-hue-hostinger.zip: only the public website files,
# ready to upload into Hostinger's public_html folder.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:-ember-and-hue-hostinger.zip}"

# The Content-Security-Policy in .htaccess only lets inline scripts run if their hash is listed.
# Stop here if a page has an inline script whose hash is missing, so nothing breaks silently.
python3 - <<'PY'
import re, glob, hashlib, base64, sys
csp = open('.htaccess').read()
bad = []
for f in glob.glob('*.html') + glob.glob('p/*/index.html'):
    for s in re.findall(r'<script>(.*?)</script>', open(f, encoding='utf-8').read(), re.S):
        h = "'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'"
        if h not in csp: bad.append((f, h))
if bad:
    for f, h in bad: print('Inline script not allowed by the CSP in .htaccess:', f, h)
    print('Add the hash above to script-src in .htaccess, then build again.'); sys.exit(1)
PY
rm -f "$OUT"
zip -qr "$OUT" \
  .htaccess index.html work.html process.html pricing.html privacy.html 404.html \
  favicon.svg apple-touch-icon.png og-image.jpg assets api p \
  -x 'assets/templates/CREDITS.md' '*.DS_Store'
echo "Built $OUT ($(du -h "$OUT" | cut -f1))"
