#!/bin/bash
# ./build.sh        the real app
# ./build.sh demo   the same app with made-up data, nothing saved or sent (for a preview), into demo/
cd "$(dirname "$0")" || exit 1; O="--bundle --minify --format=iife --target=safari15.4,chrome100 --log-level=warning --legal-comments=none"
S=site; [ -d site ] || S=..; D=$S; M=src/main.js
if [ "$1" = demo ]; then rm -rf demo; mkdir demo; cp -r $S/{meja.css,looks.webp,marble.webp,tile.webp,flame.webp,table.jpg,fonts,icons} demo/; D=demo; M=src/main-demo.js; fi
npx esbuild $M $O --outfile=$D/meja.js || exit 1
V=$(cat $D/{meja.js,meja.css,looks.webp,marble.webp,tile.webp,flame.webp,icons/*.png} src/index.html src/sw.js src/manifest.webmanifest | sha1sum | cut -c1-8)
sed "s/__V__/$V/g" src/index.html > $D/index.html
if [ "$1" = demo ]; then
  sed -i -e '/rel="manifest"/d' -e 's#<title>Meja</title>#<title>Meja 预览</title>\n<meta name="claude:search" content="Preview of Meja, a calorie tracker for two people shown as one round table in 3D, with made-up data. Each person has a place with the dishes of the day, shared dishes stand on a turntable, a kitchen scale stands for weight and two flames for calories burned. Search over 300 Malaysian dishes in English, Malay or Chinese, share a dish by percent, log sport and weight, and scroll through a week of seven tables. Bright mint, pink and green with patterned plates and floor tiles.">#' demo/index.html
else
  cp src/manifest.webmanifest $D/; L='"./","meja.css","meja.js","manifest.webmanifest","looks.webp","marble.webp","tile.webp","flame.webp","fonts/caprasimo.woff2","fonts/figtree.woff2","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-180.png"'
  sed -e "s/__V__/$V/g" -e "s#__FILES__#[$L]#" src/sw.js > $D/sw.js
fi
echo "$D $V: meja.js $(stat -c %s $D/meja.js) bytes, $(gzip -c $D/meja.js | wc -c) zipped"
