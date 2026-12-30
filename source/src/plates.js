/* What an earlier Meja recommended: whole plates, written down under these keys. Nothing is recommended any more, but whoever ate one still sees its name
   and its picture. And which picture goes into the database for phones that don't have the newest Meja yet. */
const T = `
h-fish|p-fish|Steamed fish and greens|姜蒸鱼配青菜
h-chicken|p-grill|Chicken breast and sweet potato|煎鸡胸配番薯
h-egg|p-egg|Tomato egg and greens|番茄炒蛋配青菜
h-tofu|p-tofu|Steamed tofu and two vegetables|蒸豆腐配两样菜
h-mapo|p-tofu|Mapo tofu with half the oil|少油麻婆豆腐
h-soup|p-chicken|Chicken soup and greens|鸡汤配青菜
h-salmon|p-salmon|Salmon and broccoli|煎三文鱼配西兰花
h-prawn|p-prawn|Boiled prawns and greens|白灼虾配青菜
h-asam|p-curry|Asam pedas fish|亚参鱼配青菜
h-stir|p-chicken|Chicken with a lot of vegetables|鸡肉炒杂菜
h-beef|p-beef|Beef and broccoli|西兰花炒牛肉
h-tempeh|p-tempeh|Tempeh and ulam|烘天贝配生菜
h-tuna|p-tuna|Tuna salad with bread|金枪鱼沙拉配面包
h-curry|p-curry|Chicken curry with less santan|少椰浆咖喱鸡
h-dhal|p-dhal|Dhal with vegetables|豆子咖喱配青菜
h-steam|p-steam|Steamed eggs and greens|蒸水蛋配青菜
h-clay|clayveg|Tofu and mushrooms in a claypot|砂煲香菇豆腐
h-hotpot|hotpot|Clear steamboat|清汤火锅
h-porridge|porridge|Chicken porridge with an egg|鸡粥加蛋和青菜
h-noodle|soupnoodles|Kuey teow soup with extra greens|粿条汤加青菜和蛋
e-soup|soup|Vegetable soup with an egg|蛋花菜汤
e-tofu|tofugreens|Steamed tofu and greens|蒸豆腐配青菜
e-fish|p-fish|Steamed fish and greens, little rice|蒸鱼配青菜，少少饭
hb-eggs|p-toast|Eggs and wholemeal bread|两粒蛋配全麦面包
hb-oats|cereal|Oats with milk and banana|燕麦牛奶加香蕉
hb-yogurt|yogurt|Yogurt with fruit|无糖酸奶加水果
hb-sweet|p-sweet|Sweet potato and eggs|番薯配水煮蛋
hb-corn|corn|Corn, eggs and milk|玉米、水煮蛋、低脂奶
hb-tuna|sandwich|Tuna sandwich with lettuce|金枪鱼三明治
hb-tofu|beancurd|Steamed tofu and sweet potato|蒸豆腐配番薯
hb-fish|porridge|Fish porridge with greens|鱼粥加青菜
hb-soup|soup|Chicken soup with bihun|鸡汤米粉
kb-eggs|boiledeggs|Half-boiled eggs and plain toast|半生熟蛋配烤面包
kb-fishball|soupnoodles|Fish ball noodle soup|鱼丸粉汤加青菜
kb-popiah|popiah|Popiah and soy milk|薄饼配无糖豆浆
kb-porridge|porridge|Fish porridge with an egg|鱼粥加蛋
mb-tosai|tosai|Tosai with dhal|多赛配豆子咖喱
mb-capati|roti|Capati with dhal|印度全麦饼配豆子咖喱
mb-idli|pau|Idli with dhal|印度蒸米糕配豆子咖喱
lb-lemak|nasilemak|A small nasi lemak|一小包椰浆饭
lb-soto|soup|Soto ayam|索多鸡汤
lb-kerabu|bluerice|Nasi kerabu with grilled fish|蓝花饭配烤鱼
sb-eggs|boiledeggs|Two eggs, a banana and milk|水煮蛋、香蕉、低脂奶
sb-onigiri|sushi|Rice ball and an egg|饭团配水煮蛋
sb-yogurt|yogurt|Plain yogurt and a banana|无糖酸奶配香蕉
sb-sand|sandwich|Egg sandwich and an apple|鸡蛋三明治配苹果
c-fish|p-fish|Mixed rice with fish|杂饭：蒸鱼、两样青菜
c-chicken|p-chicken|Mixed rice with chicken|杂饭：鸡肉、两样青菜
c-egg|p-egg|Mixed rice with egg and tofu|杂饭：番茄蛋、豆腐、青菜
c-tofu|p-tofu|Mixed rice with tofu|杂饭：豆腐、两样青菜
k-chicken|chickenrice|Chicken rice, less rice, no skin|鸡饭，少饭去皮加青菜
k-fish|soupnoodles|Sliced fish bihun soup|鱼片米粉汤加青菜
k-ytf|soup|Yong tau foo in soup|汤酿豆腐配少饭
k-kueyteow|soupnoodles|Kuey teow soup with chicken|粿条汤加鸡丝和青菜
k-porridge|porridge|Fish porridge with greens|鱼粥加青菜
k-leicha|leicha|Thunder tea rice|擂茶饭，少饭
m-bakar|p-gfish|Grilled fish with ulam|烤鱼配生菜
m-asam|p-curry|Asam pedas with greens|亚参鱼、青菜、少饭
m-ayam|p-gchicken|Grilled chicken with ulam|烤鸡配生菜
m-sup|soup|Sup ayam with rice|鸡汤、水煮蛋、少饭
m-tempeh|p-tempeh|Tempeh with ulam|天贝配生菜
a-tandoori|p-tandoori|Tandoori chicken with capati|印度烤鸡配全麦饼
a-fish|p-curry|Mamak rice with fish|Mamak 饭：咖喱鱼、两样菜
a-ayam|p-curry|Mamak rice with chicken|Mamak 饭：咖喱鸡、两样菜
a-tosai|tosai|Tosai with dhal and eggs|多赛、豆子咖喱、水煮蛋
x-salmon|p-salmon|Japanese salmon set|日式三文鱼定食
x-sushi|sushi|Sushi, salad and edamame|寿司、沙拉、毛豆
x-thai|tomyam|Thai steamed fish and tom yam|泰式蒸鱼配清汤东炎
x-bibim|mixedrice|Bibimbap with less rice|韩式拌饭，少饭多菜
x-grill|p-corn|Grilled chicken, salad and corn|烤鸡配沙拉和玉米
x-salad|salad|Chicken salad with bread|鸡肉沙拉配面包
x-burger|burger|Just the burger|单点汉堡加沙拉
x-pho|soupnoodles|Pho with more greens|越南牛肉粉，多菜
x-hotpot|hotpot|Clear steamboat|清汤火锅
s-chicken|p-store|Chicken breast, salad, rice ball|即食鸡胸、沙拉、饭团
s-egg|sushi|Rice ball, eggs and salad|饭团、两粒蛋、沙拉
s-tuna|sandwich|Tuna sandwich and salad|金枪鱼三明治配沙拉
n-chap|tofugreens|Greens and tofu, no rice|两样青菜和豆腐，不要饭
n-kopi|soup|Sliced fish soup without noodles|鱼片汤，不要粉面
n-malay|tomyam|Tom yam soup and greens|东炎汤配青菜
n-store|boiledeggs|Two eggs and soy milk|两粒水煮蛋、无糖豆浆
`;
export const PLATE = Object.fromEntries(T.trim().split("\n").map((l) => { const [key, look, en, zh] = l.split("|"); return [key, {look, en, zh}]; }));
/* A phone that still has an older Meja only knows the pictures of its time, so the nearest of those is stored; on this one looksOf in meal.js finds the right one again */
const OLD = {"p-toast": "boiledeggs", "p-sweet": "boiledeggs", "p-tuna": "salad", "p-store": "salad", "p-grill": "steak", "p-corn": "steak", leicha: "mixedrice", tofugreens: "greens", hotpot: "claypot", clayveg: "claypot", sweetpotato: "fritters", corn: "fritters", edamame: "greens", broccoli: "greens", gchicken: "steak", salmon: "fish", tuna: "fish", tempeh: "tofu", boiledprawns: "prawns", beefgreens: "curry", chickengreens: "curry", kiwi: "guava", brownrice: "rice", steamegg: "beancurd", steamfish: "fish", kimchi: "greens", dhal: "curry", teao: "tehtarik", tiffin: "mixedrice"};
export const oldLook = (look) => OLD[look] || (look.startsWith("p-") ? "mixedrice" : look);
