#!/bin/bash
# The Chinese headlines use Noto Serif SC Black (SIL Open Font License), cut down to the characters in use. Run this after adding dishes or sentences.
# Needs npm, and Python with: pip install fonttools brotli
cd "$(dirname "$0")/.." || exit 1; F=site/fonts; [ -d $F ] || F=../fonts; D=$(mktemp -d); npx esbuild tools/chars.js --bundle --format=esm --platform=node --outfile=$D/chars.mjs --log-level=warning && node $D/chars.mjs > $D/chars.txt || exit 1
(cd $D && npm pack @expo-google-fonts/noto-serif-sc >/dev/null 2>&1 && tar -xzf *.tgz) && pyftsubset $D/package/900Black/NotoSerifSC_900Black.ttf --text-file=$D/chars.txt --flavor=woff2 --layout-features='' --no-hinting --desubroutinize --name-IDs='0,1,2,3,4,5,6,13,14' --output-file=$F/notoserifsc.woff2 && echo "$(wc -m < $D/chars.txt) characters, $(stat -c %s $F/notoserifsc.woff2) bytes"; rm -rf $D
