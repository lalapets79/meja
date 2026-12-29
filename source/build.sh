#!/bin/bash
# ./build.sh        the real app
# ./build.sh demo   the same app with made-up data, nothing saved or sent (for a preview), into demo/
cd "$(dirname "$0")" || exit 1; O="--bundle --minify --format=iife --target=safari15.4,chrome100 --log-level=warning --legal-comments=none"
S=site; [ -d site ] || S=..; D=$S; M=src/main.js
if [ "$1" = demo ]; then rm -rf demo; mkdir demo; cp -r $S/{meja.css,looks.webp,moves.webp,marble.webp,tile.webp,flame.webp,table.jpg,fonts,icons} demo/; D=demo; M=src/main-demo.js; fi
npx esbuild $M $O --outfile=$D/meja.js || exit 1
V=$(cat $D/{meja.js,meja.css,looks.webp,moves.webp,marble.webp,tile.webp,flame.webp,icons/*.png,fonts/*.woff2} src/index.html src/sw.js src/manifest.webmanifest | sha1sum | cut -c1-8)
printf '//meja %s\n' "$V" >> $D/meja.js; sed "s/__V__/$V/g" src/index.html > $D/index.html
if [ "$1" = demo ]; then
  sed -i -e '/rel="manifest"/d' -e 's#<title>Meja</title>#<title>Meja 预览</title>\n<meta name="claude:search" content="Preview of Meja, for two people who want to eat well without counting calories, with made-up data. The first page asks for four things a day, breakfast, lunch, dinner and four minutes of moving, and says how many bowls of rice are left. It suggests a healthy plate for every meal, at home or at the stall, with the amounts for each person, the order to eat it in and the time. A meal takes two taps: the same as before, a little, normal or a lot, or pictures of over 300 Malaysian dishes. Each thing opens a petal of a Peranakan tile, green for one person and pink for the other, and the month becomes a floor of flowers. A round table in 3D shows every dish, a figure shows the daily Tabata, and weight goes in small steps. English and Chinese.">#' demo/index.html
else
  cp src/manifest.webmanifest $D/; L='"./","meja.css","meja.js","manifest.webmanifest","looks.webp","moves.webp","marble.webp","tile.webp","flame.webp","fonts/caprasimo.woff2","fonts/figtree.woff2","fonts/notoserifsc.woff2","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-180.png"'
  sed -e "s/__V__/$V/g" -e "s#__FILES__#[$L]#" src/sw.js > $D/sw.js
fi
echo "$D $V: meja.js $(stat -c %s $D/meja.js) bytes, $(gzip -c $D/meja.js | wc -c) zipped"
