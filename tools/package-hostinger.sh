#!/usr/bin/env bash
# Builds ember-and-hue-hostinger.zip: only the public website files,
# ready to upload into Hostinger's public_html folder.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:-ember-and-hue-hostinger.zip}"
rm -f "$OUT"
zip -qr "$OUT" \
  .htaccess index.html work.html process.html pricing.html privacy.html 404.html \
  favicon.svg apple-touch-icon.png og-image.jpg assets api p \
  -x 'assets/templates/CREDITS.md' '*.DS_Store'
echo "Built $OUT ($(du -h "$OUT" | cut -f1))"
