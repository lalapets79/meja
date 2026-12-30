/* what the words of a meal are worth: nobody sees these numbers as calories, but the bowls on the buttons come from them. node try/guess.mjs (add "list" to see all) */
import fs from "node:fs"; import {guess, three, flat, names} from "../src/guess.js";
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : (bad++, console.log("✗", n, x === undefined ? "" : JSON.stringify(x))); }, all = process.argv[2] === "list";
const LOOKS = JSON.parse(fs.readFileSync(new URL("../src/looks.json",import.meta.url))).at;
/* every picture in the dictionary exists, and every name is written the way the reader writes it */
for (const [w, x] of names()) { t("picture of " + w, x.kind === "x" || x.look in LOOKS || x.look === "tiffin", x.look); t("written the same way: " + w, flat(w) === w, flat(w)); t("a number for " + w, Number.isFinite(x.kcal) && x.kcal <= 1200, x.kcal); }
/* [words, at least, at most, picture] */
const W = `鸡饭|440|460|chickenrice
鸡饭 teh ais|580|620|chickenrice
雞飯|440|460|chickenrice
nasi lemak|340|360|nasilemak
Nasi Lemak, kopi|460|500|nasilemak
nasilemak|340|360|nasilemak
椰浆饭加炸鸡|600|640|nasilemak
nasi lemak ayam goreng|480|500|nasilemak
2 roti canai, teh tarik|750|790|roti
roti canai 2 teh tarik 1|750|790|roti
roti canai x2|630|650|roti
两片面包 一粒蛋 kopi o|280|320|friedegg
2粒蛋|150|170|friedegg
蛋2粒|150|170|friedegg
half boiled eggs|140|160|boiledeggs
2 half boiled eggs|140|160|boiledeggs
一碗白饭|190|210|rice
半碗饭|90|110|rice
两碗饭|390|410|rice
half bowl rice|90|110|rice
1 scoop rice|90|110|rice
白饭 炸鸡 青菜|540|600|friedchicken
白饭，苦瓜炒蛋，蒸鱼，青菜|500|580|friedegg
杂饭|490|510|mixedrice
杂饭一肉两菜|490|510|mixedrice
杂饭 炸鸡 豆腐 菜|490|510|mixedrice
经济饭|490|510|mixedrice
chap fan|490|510|mixedrice
牛肉面|480|540|soupnoodles
beef noodles|480|540|soupnoodles
鸡肉面|420|500|soupnoodles
板面|440|460|soupnoodles
辣椒板面|590|610|drynoodles
云吞面|400|420|drynoodles
wan tan mee|400|420|drynoodles
curry mee|520|540|currymee
咖喱叻沙|580|600|currymee
炒粿条|710|730|friednoodles
char kuey teow|710|730|friednoodles
炒面|640|680|friednoodles
maggi goreng|590|610|friednoodles
快熟面加蛋|440|480|soupnoodles
maggi kari 2 egg|520|560|soupnoodles
roti canai 2 teh tarik|750|790|roti
kopi 2 roti|280|310|
鸡饭 2 kopi|690|730|chickenrice
三明治 1 咖啡 1|390|420|sandwich
nasi lemak ayam, teh ais kurang manis|580|620|nasilemak
Kopi C peng siew dai|70|90|kopi
茄子豆角饭|300|420|greens
炒饭|630|650|friedrice
鸡肉粥|200|220|porridge
白粥|140|150|porridge
皮蛋瘦肉粥|240|260|porridge
寿司|370|390|sushi
sushi 6 pcs|240|260|sushi
寿司 5个|200|220|sushi
拉面|540|560|soupnoodles
火锅|690|710|claypot
麦当劳|790|810|burger
mcd|790|810|burger
McDonald's|790|810|burger
KFC|740|760|friedchicken
burger and fries|600|620|burger
pizza|550|570|pizza
pizza 3 slices|830|850|pizza
3片披萨|830|850|pizza
satay 10 sticks|390|410|satay
10串沙爹|390|410|satay
satay|190|210|satay
fish and chips|560|580|fish
fish & chips|560|580|fish
鸡扒|640|660|steak
沙拉|30|50|salad
chicken salad|250|270|salad
鸡胸肉 番薯 西兰花|350|400|gchicken
200g chicken breast|320|350|gchicken
东炎汤 白饭|260|300|tomyam
排骨汤|170|200|soup
鱼汤|150|170|soup
豆腐|100|120|beancurd
麻婆豆腐 白饭|440|460|tofu
番茄炒蛋|160|180|friedegg
咖喱鸡 白饭|390|410|curry
咖喱鸡饭|390|470|
烧肉饭|590|620|chickenrice
肉骨茶 白饭|540|560|claypot
饺子10个|430|460|dumplings
2个包|410|430|pau
两包|410|430|pau
两包快熟面|750|770|soupnoodles
叉烧包|190|210|pau
kaya toast|260|280|kayatoast
咖椰面包 半生熟蛋 咖啡|530|570|kayatoast
oats with milk|210|380|cereal
燕麦|210|230|cereal
三明治|270|290|sandwich
香蕉|100|110|banana
2 bananas|200|220|banana
一个苹果|70|90|apple
apple 1|70|90|apple
水果|90|110|fruitbowl
西瓜|30|50|watermelon
榴莲|290|310|durian
坚果|170|190|nuts
10 nuts|170|190|nuts
饼干|140|160|cookies
3 oreo|210|240|cookies
薯片|150|170|chips
蛋糕|150|170|cake
生日蛋糕|340|360|cake
冰淇淋|140|160|icecream
雪糕|140|160|icecream
珍珠奶茶|360|380|bubbletea
bubble tea|360|380|bubbletea
bubble tea less sugar|260|290|bubbletea
珍珠奶茶 半糖|260|290|bubbletea
奶茶|190|210|milktea
teh tarik|120|140|tehtarik
teh tarik kurang manis|80|100|tehtarik
teh o ais limau|80|100|limejuice
teh o kosong|0|10|teao
绿茶|0|10|teao
kopi|120|140|kopi
Kopi-O|50|70|kopi
kopi o kosong|0|10|kopi
美式|0|10|kopi
latte|170|190|latte
milo ais|190|210|milo
milo kosong|80|100|milo
可乐|140|160|can
coke zero|0|10|can
100plus|80|100|can
7up|140|160|can
水|0|10|water
air kosong|0|10|water
豆浆|140|160|milk
酸奶|80|100|yogurt
protein shake|120|140|shake
啤酒 3罐|410|430|beer
2 cans beer|270|290|beer
自助餐|1100|1300|p-steam
点心|490|510|dimsum
烧卖 3粒|160|180|dimsum
curry puff|130|150|puff
karipap 2|270|290|puff
pisang goreng|120|140|fritters
豆花|150|170|beancurd
cendol|230|250|cendol
鸡饭 500kcal|500|500|chickenrice
450 kcal|450|450|tiffin
protein bar 200 cal|200|200|cookies
鸡饭少饭|350|390|chickenrice
鸡饭 少饭|350|390|chickenrice
鸡饭加饭|540|560|chickenrice
大碗牛肉面|600|720|soupnoodles
小碗白饭|130|150|rice
三文鱼|220|240|salmon
三明治 两份|540|580|sandwich
八宝粥|180|200|blackrice
三杯鸡|340|360|curry
鸡饭，妈妈的秘方|540|560|chickenrice
在外面吃鸡饭|440|460|chickenrice
晚上8点吃鸡饭|440|460|chickenrice
8pm chicken rice|440|460|chickenrice
nasi goreng ayam, sirap ais|520|550|friedrice
mee sup|370|390|soupnoodles
mihun goreng|480|530|
bihun sup|310|330|soupnoodles
teh, roti telur|480|500|roti
tosai 2 keping|290|310|tosai
nasi campur ikan sayur|490|510|mixedrice
nasi putih ikan goreng sayur|460|500|fish
ayam goreng 2 ketul|530|550|friedchicken
蒸蛋 白饭 青菜|400|440|steamegg
韩国烤肉|890|910|steak
咖啡 两杯|250|270|kopi
牛肉汉堡|310|330|burger
炸酱面|590|610|drynoodles
蚝煎|440|460|friedegg
菜|90|110|greens
鸡蛋面|440|480|soupnoodles
面包|150|170|sandwich
妈妈煮的菜|0|0|usual
妈妈煮的饭|0|0|usual
拿手菜|0|0|usual
泰国菜|0|0|usual
客家菜|0|0|usual
蒸鱼, 青菜, 白饭|390|410|steamfish
剩菜|0|0|usual
starbucks latte|170|190|latte
Starbucks|190|210|latte
mcd fries|280|300|fries
KFC 2 pcs|740|760|friedchicken
火锅自助餐|1200|1200|p-steam
烤肉饭|600|640|mixedrice
云吞面 (少面)|320|340|drynoodles
羊肉串5串|290|310|satay
月饼四分之一|190|210|cookies
1/2 roti canai|150|170|roti
1/4 chicken|320|340|gchicken
两颗巧克力|110|130|chococake
炸云吞 5粒|210|240|fritters
三个蛋白|40|60|boiledeggs
kopi siew dai|90|110|kopi
maggi goreng double|950|970|friednoodles
奶粉|150|160|milk
char siew fan|600|610|chickenrice
加影沙爹 20支 ketupat|1000|1030|satay
面包 2粒蛋|310|330|friedegg
蛋 2粒 面包|310|330|friedegg
鸡饭 一杯 teh|570|590|chickenrice
nasi paprik|610|630|mixedrice
猪肉粉|420|440|soupnoodles
炸猪扒咖喱饭|790|810|mixedrice
柠檬红茶|80|100|limejuice
维他命|0|0|water
吃药|0|0|water
牛肉干|170|190|steak
satay 10 cucuk nasi himpit|600|620|satay
面包 花生酱|240|270|nuts`;
for (const l of W.split("\n")) { const [w, a, b, look] = l.split("|"), g = guess(w); if (look === "usual") { t(w, !g.known, [g.kcal, g.looks]); continue; } t(w, g.known && g.kcal >= +a && g.kcal <= +b && (!look || g.look === look), [g.kcal, g.looks]); if (all) console.log(w.padEnd(24), g.kcal, g.looks.join(" ")); }
/* words it can't know are a usual meal, never a mistake */
for (const w of ["", "外婆的拿手菜", "xyz", "Oma's Eintopf", "在朋友家吃饭", "晚餐", "吃饭", "lunch", "🍜", "???", "，，", "12", "8pm", "一起", "不知道叫什么"]) for (const m of ["b", "l", "d", "s"]) { const g = three(w, m); t(`"${w}" at ${m} is a usual meal`, !g.known && g.kcals.join() === {b: "200,400,600", l: "300,600,900", d: "300,600,900", s: "100,200,400"}[m] && g.look === "tiffin", [g.known, g.kcals, g.look]); }
t("beside a meal that is written down, a bowl more", three("abcdef", "l", true).kcals.join() === "100,200,300"); t("known words are the same at every meal", three("鸡饭", "b").kcal === three("鸡饭", "s", true).kcal);
/* whatever is typed, there is an answer */
{ const P = names().map((x) => x[0]), rnd = (() => { let s = 7; return (n) => (s = s * 16807 % 2147483647) % n; })(), J = [" ", ", ", "，", " 2 ", "两碗", " x3 ", "加", " and ", "", "半", " less sugar ", "(", ")", "½ ", "500kcal ", "🍚", " kosong "]; let slow = 0; for (let i = 0; i < 6000; i++) { let w = ""; for (let k = rnd(5) + 1; k--;) w += P[rnd(P.length)] + J[rnd(J.length)]; const a = performance.now(), g = guess(w); slow = Math.max(slow, performance.now() - a); if (!(Number.isFinite(g.kcal) && g.kcal >= 0 && g.kcal <= 9999 && g.looks.length && g.looks.length <= 3 && g.looks.every((l) => l in LOOKS || l === "tiffin"))) { bad++; console.log("✗ odd", w, g); } else ok++; } if (all) console.log("slowest", slow.toFixed(1), "ms"); }
console.log(`${names().length} names; ${ok} ok, ${bad} failed`); process.exit(bad ? 1 : 0);
