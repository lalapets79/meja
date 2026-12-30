/* What somebody typed, as a picture and a rough number of calories. Any words are fine and nobody has to find anything in a list: the dishes and drinks
   Meja knows are looked for in the words, counted and added up ("2 roti canai, teh tarik kurang manis"). Words it doesn't know stand for a usual meal.
   No screen and no database in here (try/guess.mjs checks it). */
import {FOODS, FOOD_BY} from "./foods.js";
import {BOWL, QUICK} from "./today.js";

/* ── the words people use ── first a dish of the list in foods.js and its other names; or, with a number in front, something that isn't in that list:
   calories, picture, and if needed: how many pieces that is (/6), m meat, fish or egg that also goes into noodles and soups, b what it goes into,
   e an egg, v vegetables, d a drink, s a shop, which only counts when nothing else is said, t a feast, whatever else is said, a changes the amount of rice,
   x not food at all */
const T = `
nasilemak: nasi lemak, nasi lemak bungkus, nasi lemak telur, lemak rice, 椰浆
nasilemakayam: nasi lemak ayam, nasi lemak ayam goreng, nasi lemak fried chicken, nasi lemak chicken, 炸鸡椰浆饭, 鸡腿椰浆饭
nasilemakrendang: nasi lemak rendang, 仁当椰浆饭
nasilemaksotong: nasi lemak sotong
chickenrice: kai fan, gai fan, nasi ayam, hainan chicken rice, hainanese chicken rice, steamed chicken rice, 海南鸡饭, 白鸡饭, 滑鸡饭, 白斩鸡饭, 鸡腿饭
chickenriceroast: roast chicken rice, roasted chicken rice, nasi ayam panggang
chickenricelight: chicken rice less rice
duckrice: duck rice, roast duck rice, nasi itik, 鸭饭, 卤鸭饭
charsiewrice: char siew fan, char siu fan, siew yoke fan, siew yuk fan, siu yuk fan, char siew rice, char siu rice, cha siu rice, bbq pork rice, roast pork rice, siew yuk rice, siu yuk rice, 烧肉饭, 烧腊饭, 三宝饭
whiterice: rice, nasi, white rice, nasi putih, steamed rice, plain rice, basmati, 饭, 米饭, 白米饭
brownrice: brown rice, multigrain rice, nasi perang, 糙米, 五谷饭, 五谷米
friedricechinese: fried rice, nasi goreng, nasi goreng cina, yangzhou fried rice, yang chow fried rice, egg fried rice, 蛋炒饭, 扬州炒饭
friedricekampung: nasi goreng kampung, kampung fried rice
friedricechicken: chicken fried rice, nasi goreng ayam
pattaya: pattaya, nasi goreng pattaya, omurice, omu rice, 蛋包饭
nasigorengusa: nasi goreng usa
mixedrice: mixed rice, nasi campur, chap fan, chapfan, chap fun, zap fan, economy rice, economic rice, eco rice, bento, lunch box, lunchbox, mixed veg rice, 杂菜饭, 什饭, 什菜饭, 便当, 盒饭, 饭盒, 饭菜, 家常菜, 家常饭, 家常便饭, 一荤两素
nasikandar: nasi kandar, nasi mamak, 嘛嘛饭
briyani: briyani, biryani, beriani, briani, nasi briyani, nasi beriani, nasi biryani
nasikerabu: nasi kerabu
nasidagang: nasi dagang
nasiminyak: nasi minyak, nasi tomato
claypotrice: claypot rice, clay pot rice, claypot chicken rice, 煲仔饭, 瓦煲饭, 砂锅饭
porridge: porridge, congee, bubur, bubur nasi, bubur kosong, moi, plain porridge, 粥, 稀饭, 白稀饭
porridgechicken: chicken porridge, chicken congee, bubur ayam, 鸡肉粥, 鸡丝粥
porridgefish: fish porridge, fish congee, bubur ikan, 鱼片粥
ketupat: ketupat, nasi impit, nasi himpit
lemang: lemang
bakchang: bak chang, bakchang, bah chang, zongzi, rice dumpling, 粽, 粽子, 咸肉粽
nigiri: nigiri, salmon sushi
bibimbap: bibimbap, 拌饭, 石锅拌饭
leicha: lei cha, leicha, thunder tea, 擂茶
katsucurry: katsu curry, japanese curry rice, curry rice, 咖喱饭, 日式咖喱饭, 咖喱猪排饭
ayamgepuk: ayam gepuk, ayam penyet, nasi ayam gepuk, nasi ayam penyet
gyudon: gyudon, beef bowl, beef rice bowl, donburi, 丼, 牛肉盖饭
onigiri: onigiri, rice ball, nasi kepal
currymee: curry mee, curry noodle, kari mee, mee kari, mi kari, 咖哩面
currylaksa: curry laksa, laksa lemak, nyonya laksa, laksa, 叻沙, 喇沙
laksasarawak: sarawak laksa, laksa sarawak
kolomee: kolo mee, kolok mee, 哥罗面
meehoonkueh: mee hoon kueh, mee hoon kuih, mi hun kueh
lalabihun: lala bihun, lala noodle, lala mee hoon
loushufun: claypot lou shu fun, claypot loh shi fun
udon: udon, 乌冬, 乌龙面
asamlaksa: asam laksa, assam laksa, penang laksa, laksa penang, laksa utara
laksajohor: laksa johor, johor laksa
ckt: char kuey teow, char kway teow, char koay teow, char kwey teow, char kuay teow, char kuey tiao, char kway tiao, ckt, kuey teow goreng, kuetiau goreng, koay teow goreng, fried kuey teow, fried kway teow, fried koay teow, 炒贵刁, 炒河粉, 炒粿条粉
meegoreng: mee goreng, mi goreng, mie goreng, mee goreng mamak, mi goreng mamak, fried noodle, fried mee, 炒面
bihungoreng: fried bihun, fried bee hoon, fried beehoon, fried mee hoon, fried meehoon, bihun goreng, mee hoon goreng, meehoon goreng, bee hoon goreng, mihun goreng, 炒粉, 星洲米粉
maggigoreng: maggi goreng, maggie goreng, indomie goreng, 炒泡面, 炒方便面, 炒快熟面
instantnoodles: maggi, maggie, maggi mee, maggi kari, maggi curry, maggi sup, indomie, instant noodle, cup noodle, cup mee, mamee, shin ramyun, ramyun, ramyeon, mi segera, 公仔面, 杯面, 辛拉面, 韩式泡面
wantanmee: wantan mee, wonton mee, wanton mee, wan tan mee, wantan noodle, wonton noodle, konlo mee, kon lo mee, 云吞面, 干捞面, 馄饨面
wantanmeesoup: wantan mee soup, wonton noodle soup, wantan soup noodle, 云吞汤面
hokkienmee: hokkien mee, hokkien char, hokkien fried mee, kl hokkien mee, 福建炒
panmee: pan mee, panmee, ban mian, banmian, pan mee soup, 手工面
panmeedry: chilli pan mee, chili pan mee, dry pan mee, pan mee dry, 辣椒板面, 干板面
lohmee: loh mee, lor mee, lou mee
fishballnoodles: fishball noodle, fish ball noodle, fishball mee, fish ball mee, fish ball kuey teow, fishball kuey teow, 鱼丸粉, 鱼蛋面, 鱼丸粿条, 鱼丸米粉
fishbihun: fish bihun, fish bee hoon, fish head noodle, fish head mee hoon, fish head bihun, sliced fish noodle, 鱼片米粉, 鱼头米粉, 鱼片面, 鱼头粉
kueyteowsoup: kuey teow, kway teow, koay teow, kwey teow, kuay teow, kuey tiao, kway tiao, kuetiau, kuetiaw, kuetiao, kuey teow soup, kuey teow th ng, koay teow th ng, kuetiau sup, hor fun, horfun, ho fun, 粿条, 河粉, 贵刁, 鸡丝河粉
meesoup: noodle, mee, mi, mie, noodle soup, soup noodle, mee soup, mee sup, mi sup, 面, 面条, 汤面, 面食
bihunsoup: bihun, bee hoon, beehoon, mee hoon, meehoon, mihun, vermicelli, rice noodle, bihun soup, bihun sup, 米粉, 粉, 汤粉, 米线
sotoayam: soto, soto ayam, mee soto, bihun soto
meerebus: mee rebus, mi rebus
meebandung: mee bandung, mi bandung
hailammee: hailam mee, mee hailam
prawnmee: prawn mee, prawn noodle, har mee, hae mee, mee udang, penang hokkien mee, 虾汤面
wattanhor: wat tan hor, wa tan hor, wan tan hor, char hor fun, cantonese fried noodle, cantonese noodle, kungfu, kung fu, kungfu chow, 滑蛋河粉, 广府炒, 鸳鸯炒
tomyamnoodles: tom yam noodle, tomyam noodle, tom yam mee, tomyam mee, tomyam bihun, tomyam kuey teow, mee tomyam, bihun tomyam, 冬炎面
yongtaufoo: yong tau foo, yong tau fu, yong tau hu, yongtaufoo, ytf, 酿料
malatang: mala tang, malatang, mala, 麻辣
ramen: ramen, 拉面, 豚骨拉面
pho: pho, 越南粉
spaghetti: spaghetti, spagetti, spaghetti bolognese, bolognese, pasta, 意面, 意粉, 意大利粉, 肉酱面
carbonara: carbonara, cream pasta, 白酱意面, 奶油意面, 培根意面
aglioolio: aglio olio, aglio e olio
roticanai: roti canai, roti kosong, roti cannai, roti chanai, prata, roti prata, 印度飞饼
rotitelur: roti telur, roti telor, egg prata
rotibom: roti bom, roti planta, roti pisang, roti sardin
rotitisu: roti tisu, roti tissue
rotijohn: roti john
sub: sub, submarine
tosai: tosai, thosai, dosa, dosai
capati: capati, chapati, chapatti
naan: naan, nan, garlic naan, roti naan
cheesenaan: cheese naan, naan cheese
murtabak: murtabak, martabak
rotijala: roti jala
kayatoast: kaya toast, roti bakar, toast, 吐司, 土司, 多士, 烤吐司, 咖椰吐司
kayatoastset: kaya toast set
whitebread: bread, roti, roti putih, gardenia, 面包, 切片面包
wholemeal: wholemeal bread, wholemeal, whole wheat bread, brown bread, 全麦
sweetpotato: sweet potato, keledek, ubi keledek, 番薯, 地瓜, 红薯, 紫薯
corn: corn, sweet corn, jagung, corn cob, 粟米, 甜玉米
eggsandwich: sandwich, sandwic, egg sandwich, egg mayo sandwich, 三明治, 三文治
tunasandwich: tuna sandwich
sausagebun: sausage bun, 热狗面包
croissant: croissant, 可颂面包
banhmi: banh mi
pancake: pancake, hotcake, waffle, 松饼, 华夫饼, 班戟, 鸡蛋仔
oats: oat, oats, oatmeal, overnight oats, nestum, 燕麦, 麦片, 燕麦粥
cereal: cereal, cornflakes, corn flakes, koko krunch, honey stars, milo cereal, 谷物
granola: granola, muesli, acai, acai bowl
cheecheongfun: chee cheong fun, cheecheongfun, ccf
yautiao: you tiao, youtiao, yau char kwai, yu char kuey, cakoi, char kway
carrotcake: fried carrot cake, chai tow kway, chai tau kueh, 萝卜糕, 炒粿角
pauayam: pau, bao, baozi, pau ayam, chicken pau, 包, 包子, 大包, 肉包, 肉包子, 鸡包, 生肉包, 菜包
charsiewpau: char siew pau, char siu bao, 叉烧包子
paukacang: pau kacang, red bean pau, 红豆包
paukaya: pau kaya
lomaikai: lo mai kai, lo mai gai, loh mai kai, 糯米饭
siumai: siu mai, siew mai, shumai
hargow: har gow, har gao, hargow
idli: idli, idly
softeggs: half boiled egg, soft boiled egg, telur separuh masak, 生熟蛋, 半熟蛋, 温泉蛋
boiledegg: boiled egg, hard boiled egg, telur rebus, 白煮蛋, 煮蛋, 卤蛋, 茶叶蛋
friedegg: fried egg, telur mata, telur goreng, sunny side up, bullseye, 煎鸡蛋, 太阳蛋
omelette: omelette, omelet, telur dadar, 煎蛋饼
steamedegg: steamed egg, telur kukus, 蒸蛋, 水蛋
tomatoegg: tomato egg, tomato and egg, tomato with egg, 番茄蛋, 番茄鸡蛋, 番茄炒鸡蛋, 西红柿炒蛋, 西红柿炒鸡蛋
friedchicken: fried chicken, ayam goreng, chicken wing, drumstick, 炸鸡腿, 炸鸡翅, 鸡翅膀
friedchickenspiced: ayam goreng berempah, ayam berempah, 香料炸鸡
koreanchicken: korean fried chicken, 4fingers, 4 fingers
grilledchicken: grilled chicken, ayam bakar, ayam panggang, ayam percik, roast chicken, roasted chicken, 烤鸡腿, 烤鸡翅, 烧鸡, 烧鸡翅, 烧鸡翼
chickenbreast: chicken breast, dada ayam, 鸡胸
steamedchicken: steamed chicken, white chicken, kampung chicken, ayam kampung, 菜园鸡, 走地鸡, 甘榜鸡, 白斩鸡, 白鸡, 滑鸡
tandoori: tandoori, tandoori chicken, ayam tandoori
stirchicken: stir fried chicken, ayam kunyit, 辣子鸡, 炒鸡, 鸡丁
stirbeef: stir fried beef, daging masak, 炒牛肉片
chickencurry: chicken curry, curry chicken, kari ayam, gulai ayam, 咖喱鸡肉, 咖哩鸡
ayamkicap: ayam kicap, ayam masak kicap, soy sauce chicken
ayammerah: ayam masak merah
beefrendang: rendang, beef rendang, rendang daging, 仁当
chickenrendang: chicken rendang, rendang ayam
kungpao: kung pao chicken, kung po chicken, gong bao, 宫保鸡
sweetsourpork: sweet and sour pork, sweet sour pork, 古老肉, 糖醋肉, 糖醋里脊
charsiew: char siew, char siu, cha siu
siewyuk: siew yuk, siu yuk, sio bak, roast pork, pork belly, 五花肉, 三层肉, 扣肉, 东坡肉, 红烧肉, 卤肉
roastduck: roast duck, itik panggang, 烤鸭
bakkutteh: bak kut teh, bakkutteh, bkt
tteokbokki: tteokbokki, topokki, tokbokki, rice cake, 炒年糕, 年糕
steamboat: steamboat, hotpot, hot pot, shabu, shabu shabu, sukiyaki, haidilao, hai di lao, sukiya, 涮涮锅, 海底捞, 打边炉, 小火锅
koreanbbq: korean bbq, kbbq, bbq, yakiniku, samgyeopsal, 烧烤, 烤肉
satay: satay, sate, satay ayam, sate ayam, 沙爹
sataybeef: beef satay, sate daging
friedfish: fried fish, ikan goreng, 煎鱼片, 炸鱼片
grilledfish: grilled fish, ikan bakar, 烧鱼
steamedfish: steamed fish, ikan kukus, ikan stim, 蒸鱼, 蒸鱼片
fishcurry: fish curry, curry fish, kari ikan, gulai ikan
asampedas: asam pedas, ikan asam pedas
salmon: salmon, grilled salmon, 三文鱼, 鲑鱼
fishsoup: fish soup, sliced fish soup, sup ikan, 鱼汤, 鱼片清汤
cannedtuna: tuna, canned tuna, 金枪鱼, 吞拿鱼
sambalsotong: sambal sotong, sotong sambal
friedsquid: fried squid, sotong goreng, calamari
sambalprawn: sambal prawn, sambal udang, udang sambal
friedprawn: fried prawn, udang goreng, 炸虾
steamedprawn: boiled prawn, steamed prawn, 白灼虾, 蒸虾, 水煮虾
chillicrab: crab, chilli crab, chili crab, ketam, 螃蟹, 蟹, 辣椒蟹
friedtofu: fried tofu, tauhu goreng, 豆卜
steamedtofu: tofu, tauhu, taufu, taufoo, beancurd, bean curd, 豆腐, 蒸豆腐, 豆干
stuffedtofu: tauhu sumbat, stuffed tofu, tauhu bakar
mapotofu: mapo tofu, mabo tofu, 麻婆豆腐
tempeh: tempeh, tempe
nuggets: nugget, chicken nugget, mcnugget
sausage: sausage, hot dog sausage, sosej, frankfurter, 热狗肠
fishballs: 咖喱鱼蛋, 咖喱鱼丸, fish ball, fishball, bebola ikan, bebola, 鱼丸, 鱼蛋, 贡丸, 肉丸, meatball
dumplings: steamed dumpling, 馄饨
kangkung: kangkung, kangkong, kangkung belacan, water spinach, 空心菜, 蕹菜
beansprouts: bean sprout, beansprout, taugeh, tauge
mixedveg: vegetable, veggie, veg, veges, sayur, sayuran, sayur campur, greens, stir fried vegetable, 菜, 青菜, 蔬菜, 炒菜, 杂菜, 素菜, 炒青菜, 炒素
broccoli: broccoli, cauliflower, brokoli, 花椰菜, 花菜
ulam: ulam, kerabu
dalca: dalca
dhal: dhal, dal, daal, dahl
salad: salad, green salad, sayur salad, 沙律, 蔬菜沙拉, 生菜沙拉
eggsalad: egg salad, potato salad
chickensalad: chicken salad, tuna salad, salmon salad, 鸡胸沙拉
caesar: caesar salad, caesar
yeesang: yee sang, yusheng, lou sang
tomyam: tom yam, tomyam, tom yum, tomyum, tom yam soup, tom yum soup, tomyam soup, 东炎, 冬炎, 东炎汤, 冬炎汤, 冬阴功汤
chickensoup: chicken soup, sup ayam, herbal chicken soup, 鸡汤, 药材汤, 药材鸡汤
beefsoup: beef soup, sup daging, sup tulang
vegsoup: vegetable soup, miso soup, miso, seaweed soup, sup sayur, 清汤, 味噌汤, 紫菜汤, 蛋花汤, 豆腐汤
wantansoup: wantan, wonton, wantan soup, wonton soup, 云吞, 馄饨汤
mushroomsoup: mushroom soup, cream soup, pumpkin soup, corn soup, 南瓜汤, 玉米浓汤, 浓汤
burger: burger, hamburger, beef burger, chicken burger, 汉堡, 牛肉汉堡, 鸡肉汉堡
cheeseburger: cheeseburger, cheese burger, double cheeseburger
doubleburger: big mac, bigmac, double burger, whopper, 巨无霸
ramly: ramly, ramly burger, burger ramly
fries: fries, french fries, kentang goreng, wedges
hotdog: hotdog, hot dog
chickenchop: chicken chop, lamb chop, pork chop, fish chop, chicken cutlet, 鸡排, 猪扒, 猪排, 羊扒
steak: steak, beef steak, sirloin, ribeye, 牛扒
fishchips: fish and chips, fish n chips, fish chips, 炸鱼薯条
coleslaw: coleslaw
mash: mashed potato, 薯泥
wrap: wrap, chicken wrap, kebab, kebap, shawarma, tortilla, twister, 卷饼, 墨西哥卷
bakedbeans: baked bean
karipap: karipap, curry puff, curry puffs, epok epok, 咖喱卜
samosa: samosa
vadai: vadai, vadei, vada
pisanggoreng: pisang goreng, goreng pisang, banana fritter
cekodok: cekodok, cekodok pisang, jemput jemput, jemput pisang
cucurudang: cucur udang, cucur
keropoklekor: keropok lekor, lekor
keropok: keropok, fish cracker, prawn cracker, 虾片
takoyaki: takoyaki, 章鱼小丸子, 章鱼丸
bakkwa: bak kwa, bakkwa, jerky, beef jerky, 牛肉干, 猪肉干
kuihkapit: love letter, kuih kapit
popiah: popiah, popia, spring roll, 春卷
popiahfried: fried popiah, fried spring roll
rojak: rojak, pasembur
apambalik: apam balik, ban chang kueh, 曼煎粿, 慢煎糕
kuihlapis: kuih lapis, kuih, kueh, kue, nyonya kuih, 糕, 糕点, 娘惹糕点, 粿, 马蹄糕, 椰糕
serimuka: seri muka
ondeonde: onde onde, ondeh ondeh, klepon, buah melaka
ketayap: kuih ketayap, kuih dadar, ketayap
cookies: cookie, biscuit, biskut, oreo, 饼, 饼干, 曲奇饼
crackers: cracker, cream cracker, 梳打饼, 苏打饼
potatochips: chips, potato chip, crisps, pringles, lays, twisties, 洋芋片
peanuts: peanut, kacang, kacang tanah
edamame: edamame
nuts: nuts, mixed nuts, sunflower seed, kuaci, 瓜子, 葵花籽, almond, cashew, walnut, pistachio, 坚果类, 核桃, 开心果, 夏威夷果
popcorn: popcorn, 爆谷
seaweed: seaweed, nori, 海苔, 紫菜片
proteinbar: protein bar, granola bar, energy bar, cereal bar, 能量棒
cendol: cendol, chendol, 珍多
aiskacang: ais kacang, ais batu campur, abc, ice kacang
bingsu: bingsu, shaved ice, snow ice, 刨冰, 雪冰
greenbeansoup: green bean soup, bubur kacang hijau, bubur kacang, red bean soup, 绿豆沙, 红豆汤, 红豆沙
chacha: bubur cha cha, bubur chacha, cha cha
pulut: pulut hitam, bubur pulut hitam, 黑糯米
taufoofah: tau foo fah, tau fu fa, tau fu fah, taufufa, taufoofa, tofu pudding, soya beancurd, 豆花水, 豆腐脑
tongyuen: tang yuan, tangyuan, tong yuen, tong yun, 元宵
agaragar: agar agar, agar, jelly, konjac, konnyaku, 寒天
icecream: ice cream, gelato, aiskrim, ais krim, 冰激凌, 冰棒, 雪条
icecreamcone: ice cream cone, sundae, cornetto, soft serve, mcflurry, froyo, frozen yogurt, 圣代, 新地
200 icecream s: llaollao, mixue, 蜜雪冰城, baskin robbins
buttercake: cake, kek, butter cake, sponge cake, pound cake, 蛋糕
creamcake: cream cake, birthday cake, swiss roll, mille crepe, tiramisu, 奶油蛋糕, 生日蛋糕, 千层蛋糕, 提拉米苏, 瑞士卷
chococake: chocolate cake, brownie, lava cake, 布朗尼, 熔岩蛋糕
cheesecake: cheesecake, cheese cake, burnt cheesecake, 巴斯克
donut: donut, doughnut, donat
290 donut s: big apple, jco, dunkin
eggtart: egg tart, 葡挞
mooncake: mooncake
pineappletart: pineapple tart, nastar
chocolate: kitkat, snickers, dairy milk, chocolate bar, 巧克力棒
240 chococake /4: chocolate, coklat, 巧克力, 朱古力
caramelpudding: pudding, caramel pudding, puding, panna cotta, 布丁
banana: banana, pisang
bananasmall: pisang mas, pisang emas
apple: apple, epal
orange: orange, oren, 橙子, 甜橙
mandarin: mandarin, limau mandarin, tangerine, 橘子, 桔子, 柑橘, 砂糖橘
guava: guava, jambu, jambu batu, 芭乐果
mango: mango, mangga, harumanis
papaya: papaya, betik
watermelon: watermelon, tembikai
pineapple: pineapple, nanas, nenas, 凤梨
durian: durian, musang king, 猫山王
mangosteen: mangosteen, manggis
rambutan: rambutan
langsat: langsat, duku, longan, 龙眼
jackfruit: jackfruit, nangka, cempedak
dragonfruit: dragon fruit, dragonfruit, buah naga
grapes: grape, anggur, raisin, 提子
pear: pear, pir, 雪梨
kiwi: kiwi
strawberries: strawberry, strawberries, 士多啤梨
avocado: avocado, avocado toast
dates: dates, kurma, tamar
cutfruit: fruit, buah, cut fruit, buah potong, buah buahan, fruit salad, 水果, 水果沙拉, 切水果, 生果
water: water, plain water, mineral water, warm water, air, air kosong, air suam, air masak, air mineral, sky juice, sparkling water, soda water, 水, 开水, 温水, 冰水, 热水, 矿泉水, 白水, 清水, 气泡水
tehtarik: teh, teh tarik, the tarik, teh susu, hot milk tea, 拉茶
tehtariklesssugar: teh tarik kurang manis, teh kurang manis
tehais: teh ais, teh ice, teh peng, teh tarik ais, iced milk tea, 奶茶冰, 冻奶茶
teho: teh o, teh o panas
tehokosong: tea, green tea, chinese tea, black tea, oolong, oolong tea, jasmine tea, earl grey, english tea, teh o kosong, teh kosong, teh o ais kosong, teh cina, 茶, 绿茶, 红茶, 乌龙茶, 普洱茶, 普洱, 花茶, 热茶, 清茶, 茶水, 铁观音
kopi: kopi, coffee, hot coffee, nescafe, kopi panas, kopi susu, kopi tarik
kopio: kopi o, kopi o panas, kopi o ais, kopi o peng
kopiokosong: kopi o kosong, kopi kosong, kopi o ais kosong, black coffee, americano, iced americano, long black, espresso, 黑咖啡, 美式咖啡, 冰美式, 热美式, 浓缩咖啡
kopiais: kopi ais, kopi ice, kopi peng, iced coffee, ice coffee, 咖啡冰, 冻咖啡
whitecoffee: white coffee, 3 in 1, 3in1, ipoh white coffee, 白咖啡
latte: latte, cafe latte, caffe latte, coffee latte, iced latte, flat white, cafe au lait, 拿铁咖啡, 冰拿铁, 生椰拿铁
kopic: kopi c, kopi c ais, kopi c peng
tehc: teh c, teh c ais, teh c peng
cham: cham, cham ais, cham peng
freshmilktea: milk tea, fresh milk tea, 奶茶, 鲜奶茶
200 milktea s: chagee, 霸王茶姬, 茶姬
cappuccino: cappuccino, cappucino, macchiato
matchalatte: matcha latte, matcha, green tea latte, 抹茶
milo: milo, hot milo, milo panas, horlicks, ovaltine, 美碌, 好立克, 阿华田
200 milo d: chocolate milk, susu coklat, 巧克力牛奶, 巧克力奶, 朱古力奶
miloais: milo ais, iced milo, milo ice, milo peng, 冰美碌
milodinosaur: milo dinosaur
hotchocolate: hot chocolate, cocoa, 可可
bubbletea: bubble tea, boba, bbt, pearl milk tea, brown sugar milk, 珍奶, 波霸奶茶, 波霸, 黑糖鲜奶, 黑糖珍珠, 珍珠鲜奶, 奶盖茶, 奶盖
bubbletealess: bubble tea less sugar
fruittea: fruit tea, 果茶, 百香果茶, 柚子茶
sirap: sirap, sirap ais, sirap limau, rose syrup
bandung: bandung, sirap bandung, air bandung
sugarcane: sugarcane, sugar cane, sugarcane juice, sugar cane juice, air tebu, tebu, 甘蔗, 甘蔗汁
coconutwater: coconut, coconut water, 椰汁, air kelapa, kelapa, 椰子, 椰子水, 椰青
coconutshake: coconut shake, klebang
limauais: limau ais, limau, lime juice, asam boi, asam boi limau, 酸柑, 酸梅水, 柠檬水
tehoaislimau: teh o ais limau, teh ais limau, teh o limau, iced lemon tea, ice lemon tea, lemon tea, teh o ais, teh o peng, iced tea, ice tea, 柠檬茶, 柠檬红茶, 冰茶, 冻柠茶, 冰红茶
liangcha: herbal tea, liang teh, liang cha, luo han guo, winter melon tea, 罗汉果, 冬瓜茶, 冬瓜水, 五花茶
energy: red bull, redbull, energy drink, monster energy, livita, 红牛
orangejuice: juice, jus, fruit juice, orange juice, fresh orange, jus oren, apple juice, apple jus, carrot juice, carrot susu, green juice, 果汁, 鲜橙汁, 苹果汁, 红萝卜汁, 芒果汁, 蔬果汁
watermelonjuice: watermelon juice, jus tembikai, tembikai laici
barley: barley, air barli, barli, barley ais, 薏米, 薏仁水
softdrink: soft drink, coke, cola, coca cola, pepsi, sprite, 7up, 7 up, fanta, soda, root beer, kickapoo, ribena, 可口可乐, 雪碧, 百事, 芬达, 沙士
softdrinkzero: coke zero, coke light, diet coke, zero coke, pepsi zero, pepsi black, sprite zero, 100 plus zero, 100plus zero, 零度可乐, 无糖可乐, 可乐 zero, 零卡可乐
isotonic: 100plus, 100 plus, isotonic, gatorade, pocari, pocari sweat, revive, 宝矿力
soymilk: soy milk, soya milk, soymilk, soya, soya bean, soybean milk, soya bean milk, air soya, air tauhu, tau huey zui, 豆奶, 豆水
soymilkless: soy milk no sugar, soya kosong
chrysanthemum: chrysanthemum, chrysanthemum tea, packet drink, 菊花
lychee: lychee, laici, lychee tea
freshmilk: milk, fresh milk, susu, susu segar, milk powder, 奶, 热牛奶, 奶粉
lowfatmilk: low fat milk, skim milk, oat milk, almond milk, 脱脂奶, 燕麦奶, 杏仁奶
yogurt: yogurt, yoghurt, 酸奶, 乳酪
greekyogurt: greek yogurt, greek yoghurt
yogurtdrink: yogurt drink, yoghurt drink, lassi, vitagen, 优酪乳
smoothie: smoothie, slush, ice blended, 沙冰, 冰沙
proteinshake: protein shake, protein, whey, whey protein, protein powder, 高蛋白, 乳清
beer: beer, bir, tiger beer, carlsberg, heineken, guinness, cider, 生啤, 黑啤
wine: wine, red wine, white wine, sake, soju, champagne, 酒, 清酒, 烧酒, 米酒, 香槟, 气泡酒
whisky: whisky, whiskey, vodka, gin, rum, brandy, 白兰地
condensed: condensed milk
kaya: kaya
butter: butter, 黄油
peanutbutter: peanut butter
jam: jam, 蜂蜜, honey
cheese: cheese, keju, 奶酪片, 芝士片, 起司
mayo: mayo, mayonnaise, 沙拉酱, 蛋黄酱
currygravy: gravy, kuah, kuah kari, curry sauce, 淋咖喱
sambal: sambal, sambal belacan, 辣椒酱
17 boiledeggs e /1: egg white, 蛋白, 蛋清
80 friedegg e /1: egg, telur, telor, 蛋, 鸡蛋, 鸭蛋, 咸蛋, 皮蛋
200 gchicken m: chicken, ayam, 鸡, 鸡肉, 鸡腿, 鸡翅, 鸡翼, 鸡块肉, chicken thigh
230 steak m: pork, babi, meat, 肉, 猪肉, 瘦肉, 排骨, 猪脚, 肉片, 肉丝, 肉碎, 肉饼, 蒸肉饼, 猪杂, 培根, bacon, ham, 火腿, luncheon meat, 午餐肉, 腊肠, 肉松, pork rib, spare rib
220 beefgreens m: beef, daging, daging lembu, 牛肉, 牛腩, 牛杂, 肥牛
240 curry m: lamb, mutton, kambing, 羊肉, 羊
230 steak m: duck, itik, 鸭, 鸭肉
150 fish m: fish, ikan, ikan keli, ikan pari, sardine, sardin, unagi, 鱼, 鱼肉, 鱼片, 鱼头, 沙丁鱼, 鳗鱼, 魔鬼鱼, 江鱼仔, ikan bilis
100 prawns m: prawn, shrimp, udang, 虾, 虾仁, 大虾, 虾子
130 prawns m: squid, sotong, octopus, 苏东, 鱿鱼, 墨鱼, 章鱼
180 prawns m: seafood, clam, lala, oyster, scallop, 海鲜, 啦啦, 生蚝, 扇贝, 蛤, 蚝
200 curry m: curry, kari, gulai, masala, 咖喱, 咖哩
150 friedegg: scrambled egg, 炒蛋, 炒鸡蛋, 苦瓜炒蛋, 菜脯蛋, 虾仁炒蛋, 苦瓜蛋, 洋葱炒蛋
250 friedegg b: dan bing, 蛋饼, egg roll, 早餐蛋饼
450 friedegg: oyster omelette, oh chien, o chien, or luak, 蚝煎, 蚵仔煎
250 porridge b: century egg porridge, pork porridge, 皮蛋瘦肉粥, 瘦肉粥, 肉粥, 猪肉粥, 猪杂粥, 海鲜粥, 皮蛋粥, 潮州粥
190 blackrice: 八宝粥, 小米粥, 南瓜粥, 番薯粥
700 mixedrice: banana leaf rice, banana leaf, nasi daun pisang, nasi arab, nasi mandy, nasi mandi, mandy, mandi, 香蕉叶饭
800 mixedrice: 猪扒饭, 鸡扒饭, 猪扒咖喱饭, 炸猪扒咖喱饭, 鸡扒咖喱饭, 炸猪扒饭, chicken chop rice
350 gchicken: 烤鸡扒, 香煎鸡扒
620 mixedrice: nasi paprik, 卤肉饭, 烤肉饭, 肥牛饭, 鸡肉饭, 猪肉饭, 羊肉饭, 猪排饭, 鸡排饭, 排骨饭, 焗饭, 烩饭, 盖饭, 盖浇饭, 牛腩饭, 鳗鱼饭, 亲子丼, katsudon, oyakodon, unagi don, unadon, tendon, braised pork rice, baked rice, chicken katsu rice, chicken katsu, risotto, paella, nasi ayam goreng, nasi padang, nasi ambeng, nasi lauk
380 sushi /9: sushi, sushi roll, maki, temaki, california roll, 寿司, 手卷, 寿司卷, 寿司拼盘
130 salmon: sashimi, 刺身, 生鱼片
430 soupnoodles b: pork noodle, beef ball noodle, 猪肉粉, 猪肉面, 猪肉米粉, 猪肉丸粉, 猪肉丸面, 生肉面, 生肉粉, 牛肉丸面, 牛肉丸粉, 鸡丝面, 鸡肉面, 猪杂粉
510 soupnoodles b: beef noodle, beef noodle soup, 牛肉面, 牛腩面, 牛肉粉, 牛腩粉, 刀削面, 羊肉面, 排骨面, 叉烧面, 担担面, 重庆小面, 小面, 过桥米线, 海鲜面
480 drynoodles b: 客家面, hakka mee, hakka noodle
600 drynoodles b: 炸酱面, 热干面, 拌面, 干面, 凉面, 葱油拌面, 火鸡面, 干捞, zha jiang mian, zhajiangmian, samyang, mee siam, mee jawa, yee mee, yi mein, chow mein, lo mein, 伊面, 伊府面, pad thai, japchae
560 laksa b: 酸辣粉, 螺蛳粉, luosifen, duck noodle
450 soupnoodles b: kway chap, kuey chap, 粿汁, 粿什, bak chor mee, 肉脞面, kampua, kampua mee
450 currymee: lontong, nasi lontong
350 soupnoodles b: soba, somen, mee sua, misua, meesua, naengmyeon, 荞麦面, 面线, 冷面, 乌冬汤面, 老鼠粉, lou shu fun, lao shu fen, loh shi fun
200 soupnoodles b: glass noodle, tanghoon, tang hoon, suhun, 粉丝, 冬粉
750 laksa: mala xiang guo, malaxiangguo, 麻辣香锅, 香锅, 麻辣火锅, 部队锅, army stew, budae jjigae
350 tomyam b: jjigae, kimchi jjigae, kimchi soup, sundubu, soondubu, 泡菜锅, 泡菜汤, 豆腐煲, 豆腐锅, 酸菜鱼, 水煮鱼, 水煮牛肉
550 pasta: lasagna, lasagne, mac and cheese, mac n cheese, macaroni, 千层面, 通心粉, 焗意面, 芝士通心粉
600 sushi s: sushi king, sushi zanmai, sushi mentai
500 dimsum: dim sum, dimsum, yum cha, yumcha, 点心, 早茶, 饮茶
330 dumplings /6: xiao long bao, xiaolongbao, xlb, sheng jian bao, 小笼包, 生煎包, 生煎, 灌汤包
400 dumplings /9: dumpling, jiaozi, shui jiao, gyoza, potsticker, guotie, mandu, 饺子, 水饺, 煎饺, 锅贴, 蒸饺, 馅饺, 抄手, 红油抄手
180 pau /1: mantou, steamed bun, 馒头, 花卷
290 bun /1: bun, roll, bagel, bread roll, pineapple bun, polo bun, floss bun, curry bun, muffin, scone, cupcake, danish, focaccia, garlic bread, 餐包, 菠萝包, 肉松包, 红豆面包, 椰子面包, 牛油面包, 贝果, 蒜香面包, 蒜蓉面包, 松糕, 玛芬, 纸杯蛋糕, 司康
400 pancake: french toast, 西多士, 法式吐司, crepe, 可丽饼, 法式吐司套餐
350 roti /1: 煎饼, 葱油饼, 手抓饼, 馅饼, 韭菜盒子, 肉夹馍, 烧饼, 锅盔, scallion pancake, roti banjir, quesadilla, empanada
250 popiah /1: taco
700 popiah: burrito, burrito bowl, nachos, 墨西哥卷饼
560 pizza /2: pizza, piza, 披萨, 比萨
700 pizza s: pizza hut, dominos, domino
400 banhmi s: subway
800 burger s: mcd, mcdonald, mcdonalds, maccas, mcdelivery, burger king, bk, a w, carls jr, myburgerlab, fast food, 麦当劳, 金拱门, 汉堡王, 快餐
800 burger: burger set, mcvalue, 汉堡套餐
500 burger: zinger, mcchicken, spicy chicken mcdeluxe, prosperity burger, fish burger, filet o fish, 麦香鸡, 麦香鱼, 辣鸡腿堡, 鸡腿堡
750 friedchicken s: kfc, marrybrown, texas chicken, jollibee, popeyes, 肯德基
750 friedchicken: snack plate, dinner plate, 炸鸡套餐
650 gchicken s: nandos, nando, kenny rogers, kennys
650 gchicken: 半只鸡, 半鸡, half chicken, 0.5 chicken
330 gchicken: quarter chicken, 0.25 chicken, 0.25鸡, 0.25 只鸡
300 gchicken: 可乐鸡, 可乐鸡翅
450 friedchicken: 盐酥鸡, 咸酥鸡, 大鸡排, 炸鸡排, 香鸡排, karaage, popcorn chicken, chicken popcorn, 唐扬鸡块, 炸鸡块
350 prawns: butter prawn, salted egg prawn, 奶油虾, 咸蛋虾, 麦片虾, 蒜蓉虾, 宫保虾, 咸蛋苏东
250 curry: paprik, ayam paprik
350 curry: 鱼香肉丝, 回锅肉, 木须肉, 咖喱鱼头, fish head curry, curry fish head, 猪脚醋, 黄焖鸡, 三杯鸡, 口水鸡
380 steak: katsu, tonkatsu, schnitzel, 炸猪排, 日式猪排, 日式炸猪排
1200 p-steam t: buffet, all you can eat, high tea, 自助餐, 放题, 任吃, 吃到饱
1000 p-steam t: wedding dinner, reunion dinner, kenduri, open house, 婚宴, 喜宴, 喜酒, 宴席, 晚宴, 团圆饭, 年夜饭, 开门户, 大餐
300 fritters: tempura, 天妇罗
400 fritters: lok lok, loklok, 乐乐, 串串, 炸物, 关东煮, oden, yakitori, 烤串
300 satay /5: skewer, 羊肉串, 牛肉串, 鸡肉串, 肉串, 烤肉串
160 fritters /1: hash brown, hashbrown, 薯饼
180 fritters /4: 炸云吞, fried wantan, fried wonton
180 fritters: onion ring, 洋葱圈, 五香, 五香肉卷, 五香卷, lobak, ngoh hiang, 卤肉卷
130 sweetpotato: potato, kentang, taro, yam, ubi, tapioca, ubi kayu, pumpkin, labu, 马铃薯, 土豆, 薯仔, 芋头, 南瓜, 木薯
60 greens v: cabbage, kobis, spinach, bayam, sawi, kailan, choy sum, bok choy, pak choy, long bean, french bean, kacang panjang, okra, bendi, lady finger, mushroom, cendawan, lettuce, tomato, cucumber, timun, carrot, bitter gourd, peria, 菜心, 白菜, 小白菜, 大白菜, 娃娃菜, 包菜, 高丽菜, 菠菜, 芥兰, 芥菜, 油麦菜, 苋菜, 番薯叶, 生菜, 四季豆, 长豆, 豆角, 羊角豆, 秋葵, 苦瓜, 丝瓜, 冬瓜, 黄瓜, 青瓜, 番茄, 西红柿, 红萝卜, 胡萝卜, 白萝卜, 萝卜, 蘑菇, 香菇, 金针菇, 木耳, 海带, 莲藕, 韭菜, 芹菜, 洋葱, 节瓜, 葫芦瓜, 玉米笋
130 greens v: brinjal, eggplant, aubergine, terung, 茄子, chap chye, 罗汉斋, 斋菜, 地三鲜, 鱼香茄子
40 soup: 鸡精, chicken essence
80 soup b: soup, sup, sop, shorba, abc soup, 汤, 例汤, 老火汤, 炖汤, 羹
180 cookies: snack, junk food, 零食, 小吃
130 pau: kuih apam, egg cake, 鸡蛋糕, 发糕
180 cookies: cream puff, tart, pie, apple pie, macaron, churros, churro, egg waffle, 泡芙, 马卡龙, 苹果派, 派, 挞
400 mango: 芒果糯米饭, mango sticky rice
60 chacha: 燕窝, bird nest, birds nest
220 chacha: tong sui, tongsui, sago, mango sago, dessert, 糖水, 西米露, 杨枝甘露, 甜品, 甜点, 芋圆, 仙草, 豆花芋圆, 六味, 摩摩喳喳糖水
80 kuih: grass jelly, cincau, leong fun, guilinggao, 凉粉, 龟苓膏, 果冻, 仙草冻
50 kuih: candy, sweets, gula gula, gummy, gummies, 糖果, 糖, 口香糖
60 fruitbowl: melon, honeydew, rock melon, plum, peach, cherry, cherries, blueberry, blueberries, berries, pomelo, persimmon, starfruit, ciku, jambu air, 蜜瓜, 哈密瓜, 桃子, 桃, 李子, 樱桃, 车厘子, 蓝莓, 柚子, 柿子, 杨桃, 水蓊, 莲雾, 荔枝
15 limejuice d: lemon water, lemon, 柠檬片水
50 yogurt d /1: yakult, 养乐多, 益力多
70 teao d: honey water, ginger tea, halia, honey lemon, 蜜糖水, 蜂蜜水, 姜茶, 蜂蜜柠檬, 柠檬蜜
120 tehtarik d: teh halia, teh halia tarik
200 milktea d: three layer tea, teh c special, 三色奶茶, 三层奶茶
230 icedcoffee d: spanish latte, mocha, caramel macchiato, 摩卡, 焦糖玛奇朵
200 latte s: starbucks, zus, zus coffee, gigi coffee, coffee bean, richiamo, 星巴克, luckin, 瑞幸
350 shake d: frappe, frappuccino, milkshake, milk shake, avocado juice, 星冰乐, 奶昔
280 bubbletea d: coconut latte, cheese tea, yakult tea
350 bubbletea s: tealive, chatime, gong cha, xing fu tang, coco, daboba
200 rose d: cocktail, mocktail, tuak, 鸡尾酒
0 water d: ais kosong, vitamin, supplement, medicine, ubat, 维他命, 维生素, 保健品, 钙片, 药, 药丸, 吃药
0 x x: 的菜, 的饭, 剩菜, 剩饭, 煮的菜, 煮的饭, 炒的菜, 买的菜, 买的饭, 做的菜, 做的饭, 居酒屋, 外面, 里面, 上面, 下面, 对面, 后面, 前面, 见面, 面前, 方面, 吃饭, 早饭, 午饭, 晚饭, 饭店, 饭后, 饭前, 饭局, 饭堂, 茶室, 茶餐室, 茶餐厅, 喝茶, 酒店, 酒楼, 公司, 家里, 水果店, 面包店, 菜市场, 菜馆, 肉眼, 鸡毛, 鱼缸, 餐厅, food court, foodcourt, coffee shop, kopitiam, tea time, teatime, bakery, 晚餐, 早餐, 午餐, 下午茶, 宵夜, 夜宵, breakfast, lunch, dinner, supper, brunch, sarapan, makan, makan malam, makan tengahari
-80 rice a: less noodle, kurang mee, 少面, 面少, 少粉, less rice, half rice, kurang nasi, nasi kurang, nasi separuh, 少饭, 饭少, 半饭, 少一点饭, 小饭
100 rice a: extra noodle, 加面, 多面, extra rice, more rice, add rice, tambah nasi, nasi tambah, 加饭, 多饭, 饭加料
-180 rice a: no rice, without rice, tak nak nasi, tanpa nasi, 不要饭, 走饭, 没有饭, 不吃饭, 无饭, 没吃饭, 不加饭
`;
/* what changes the amount of the thing beside it, or of the drink before it */
const CHANGE = [[/^(?:(?:less sugar|less sweet|kurang manis|kurang gula|siew dai|siu dai|half sugar|(?:25|30|50)% sugar)(?![a-z])|少少糖|少糖|少甜|微糖|半糖|三分糖|五分糖)/, "less", .75], [/^(?:(?:no sugar|zero sugar|sugar free|unsweetened|tanpa gula|kosong|0% sugar)(?![a-z])|无糖|走糖|不加糖|不要糖|去糖|零糖|走甜|没糖)/, "less", .55], [/^(?:(?:large|big|jumbo|besar|upsize|xl)(?![a-z])|大杯|大碗|大份|大盘|大包|大只|大条|大块)/, "size", 1.35], [/^(?:double(?![a-z])|双份|加大)/, "size", 1.6], [/^(?:(?:small|mini|kecil|little)(?![a-z])|小杯|小碗|小份|小盘|小包|小只|小条|小块|小片)/, "size", .7]];

/* ── one way of writing ── */
const SIMPLE = "雞鸡飯饭麵面麪面湯汤魚鱼蝦虾豬猪餅饼蘋苹漢汉麥麦鮮鲜薑姜鴨鸭燒烧蔥葱貴贵條条滷卤鹵卤鹽盐檸柠樂乐熱热凍冻綠绿紅红黃黄優优團团壽寿燴烩燉炖點点餃饺雲云餛馄飩饨個个兩两塊块盤盘顆颗隻只魷鱿烏乌龍龙腸肠粵粤鍋锅鐵铁鹹咸醬酱醃腌鵝鹅蟶蛏蠔蚝貝贝鳳凤蘿萝蔔卜絲丝蓮莲結结乾干沒没無无錢钱糰团餡馅爐炉撈捞豐丰園园滿满醋醋茶茶濃浓雜杂盃杯榮荣鮭鲑鰻鳗螺螺闆板檳槟蕎荞纖纤薺荠薈荟羅罗漿浆檬檬楊杨鰻鳗穀谷燙烫獅狮轉转達达圍围與与還还開开門门麻麻館馆廳厅裡里裏里對对麥麦當当勞劳漢汉堡堡蛋蛋撻挞奶奶蓋盖鮑鲍";
const MAP = {}; for (let i = 0; i < SIMPLE.length; i += 2) MAP[SIMPLE[i]] = SIMPLE[i + 1];
export const flat = (s) => String(s ?? "").replace(/四分之一|四分一/g, "0.25").replace(/三分之一|三分一/g, "0.33").replace(/二分之一/g, "0.5").replace(/(^|[^\d.\/])([1-3])\s*\/\s*([2-8])(?![\d\/])/g, (_, z, a, b) => z + +(a / b).toFixed(2)).replace(/(\d+)?\s*([½¼¾])/g, (_, n, f) => +(n || 0) + {"½": .5, "¼": .25, "¾": .75}[f]).normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").replace(/đ/g, "d").replace(/[\u3400-\u9fff]/g, (c) => MAP[c] || c).replace(/['’‘`]/g, "").replace(/a ?& ?w(?![a-z])/g, "a w").replace(/&/g, " and ").replace(/[×*]/g, "x").replace(/([a-z])[-_.](?=[a-z])/g, "$1 ").replace(/(\d)[-_](?=[a-z])/g, "$1 ").replace(/[,，、;；/+|。!！?？()\[\]{}:：~…\n\r\t"“”]/g, (c) => /[:：]/.test(c) ? ":" : ",").replace(/\s+/g, " ").replace(/^[ ,:]+|[ ,:]+$/g, "");
const CJK = /[\u3400-\u9fff]/, WORD = /[a-z0-9]/;

/* ── from the lists above to one dictionary ── the longest name wins, and what is written above wins over the names in foods.js */
const PER = /^(\d+) (?:small |medium |large )*(?:pieces?|sticks?|slices?|eggs?|prawns|squid|crabs|balls|seeds|medium|small fish)\b/, per = (f) => { const s = f.serving || ""; return s.startsWith("half") ? .5 : s === "a quarter" ? .25 : +(PER.exec(s) || /, (\d+) pieces/.exec(s) || [0, 0])[1]; };
const KIND = {rice: "r", noodles: "b", drinks: "d"}, INTO = new Set("whitebread wholemeal eggsandwich tunasandwich clubsandwich sausagebun sub banhmi burger cheeseburger doubleburger ramly wrap murtabak rotijohn salad eggsalad chickensalad caesar porridge porridgechicken porridgefish chickensoup beefsoup vegsoup tomyam mushroomsoup fishsoup popiah kayatoast roticanai omelette".split(" ")), WHOLE = new Set(["mixedrice", "mixedrice2", "nasikandar"]), GREEN = new Set("kangkung beansprouts mixedveg broccoli kailan lemakcabbage".split(" "));
let DICT = null; const build = () => { const D = new Map(), put = (w, x) => { if (w && !D.has(w)) D.set(w, x); }, known = (f) => ({key: f.key, kcal: f.kcal, look: f.look, per: per(f), grams: +(/(\d+) g$/.exec(f.serving) || [0, 0])[1], scoops: /2 scoops/.test(f.serving) ? 2 : 0, kind: WHOLE.has(f.key) ? "c" : INTO.has(f.key) ? "b" : GREEN.has(f.key) ? "v" : KIND[f.part] || "", part: f.part, serving: f.serving});
  for (const l of T.trim().split("\n")) { const i = l.indexOf(":"), [a, look, ...more] = l.slice(0, i).split(" "), x = /^-?\d/.test(a) ? {key: look + a, kcal: +a, look, kind: more.find((m) => m[0] !== "/") || "", per: +(more.find((m) => m[0] === "/") || "/0").slice(1), part: "", serving: {e: "egg", d: "cup", b: "bowl"}[more.find((m) => m[0] !== "/")] || ""} : known(FOOD_BY[a]); for (const w of l.slice(i + 1).split(",")) put(w.trim(), x); }
  for (const f of FOODS) { const n = flat(f.name), x = known(f); for (const w of [n.replace(/,/g, ""), n.split(",")[0].trim(), ...(f.also.match(/[\u3400-\u9fff]+/g) || [])]) put(w, x); }
  /* by its first letter, the longest first; names of several words are also known without the spaces */
  const by = {}; for (const [w, x] of D) { (by[w[0]] ||= []).push([w, x]); if (w.length > 6 && w.includes(" ") && !D.has(w.replace(/ /g, ""))) by[w[0]].push([w.replace(/ /g, ""), x]); } for (const L of Object.values(by)) L.sort((a, b) => b[0].length - a[0].length); return by; };
export const names = () => { DICT ||= build(); return Object.values(DICT).flat(); };

/* ── reading ── */
const NUM = {一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 半: .5, half: .5, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, setengah: .5, separuh: .5};
const AMOUNT = /^(x ?)?(\d+(?:\.\d+)?|[一二两三四五六七八九十半]|(?:half|one|two|three|four|five|six|satu|dua|tiga|empat|lima|enam|setengah|separuh)(?![a-z]))(?: ?(个半|个|粒|颗|串|片|块|条|只|支|根|枚|球|pcs|pc|pieces|piece|sticks|stick|slices|slice|biji|keping|ketul|batang|cucuk|ekor)(?![a-z])| ?(大碗|小碗|大杯|小杯|份|盘|碟|碗|杯|盒|罐|瓶|锅|煲|笼|包(?=.)|sets|set|plates|plate|bowls|bowl|cups|cup|glasses|glass|packs|pack|packets|packet|servings|serving|portions|portion|bungkus|pinggan|mangkuk|cawan|gelas|boxes|box|cans|can|tins|tin|bottles|bottle|x)(?![a-z])| ?(勺|匙|汤匙|scoops|scoop|spoons|spoon|sudu|senduk)(?![a-z])| ?(g|gram|grams|克)(?![a-z])| ?(ml|cc|l|毫升|公升)(?![a-z]))?/;
const KCAL = /^(\d{1,4}(?:\.\d+)?) ?(?:kcal|kcals|calories|calorie|cals|cal|kalori|大卡|千卡|卡路里|卡)(?![a-z])/, CLOCK = /^(?:\d{1,2}(?:[:.]\d{2})? ?(?:am|pm|pagi|petang|malam)(?![a-z])|\d{1,2}:\d{2}|\d{1,2} ?点(?!心)(?:半|钟|\d{1,2}分?)?)/;
/* words that say nothing about the food */
const IDLE = /^(?:(?:with|and|plus|some|the|my|of|from|at|in|for|to|a|an|n|i|had|ate|eat|drink|drank|just|only|bit|home|office|dan|dengan|di|dari|saya|je|jer|la|lah|add|tambah|hot|cold|iced|ice|fresh|panas|ais|sejuk|peng|bing|goreng|dry|fried|steamed|share|shared|together|friends|friend|wife|husband|mum|mom|again|leftover|leftovers)(?![a-z])|朋友|同事|老公|老婆|妈妈|爸爸|女朋友|男朋友|一起|今天|昨天|刚刚|刚才|自己|外卖|打包|剩下|左右|大概|大约|差不多|每人|[的了和跟加配有在我你他她们吃喝点些还也是再又家人煮买剩很好不没少多一热冷冰辣酱汁油盐炒煎蒸炸烤卤大小各同与个])/;
function read(s) { const L = [], n = s.length, clear = (j) => !/[a-z]/.test(s[j] || " "); let i = 0;
  while (i < n) { const c = s[i], rest = s.slice(i), cn = CJK.test(c); let m; if (c === " ") { i++; continue; } if (c === ",") { L.push({k: ","}); i++; continue; } const put = (o, len) => { L.push({...o, a: i, b: i + len}); i += len; };
    if ((m = KCAL.exec(rest))) { put({k: "kcal", v: +m[1]}, m[0].length); continue; }
    /* the longest name that begins here; with an s behind it, it is still the same thing */
    let hit = null; for (const [w, x] of DICT[c] || []) if (rest.startsWith(w)) { let j = i + w.length; if (WORD.test(w[w.length - 1])) { if (s[j] === "e" && s[j + 1] === "s" && clear(j + 2)) j += 2; else if (s[j] === "s" && clear(j + 1)) j++; if (!clear(j) || /\d$/.test(w) && /\d/.test(s[j] || "")) continue; } hit = [x, j - i, w]; break; }
    /* 青菜 are greens, but 拿手菜, 泰国菜 or 客家菜 are whole meals */ if (hit && hit[2] === "菜" && L.length && L[L.length - 1].k === "?" && !/[ ,]/.test(s.slice(L[L.length - 1].b, i))) hit = null, put({k: "?"}, 1); else if (hit) { put({k: "f", x: hit[0]}, hit[1]); continue; }
    if ((m = CLOCK.exec(rest))) { i += m[0].length; continue; }
    { const C = CHANGE.find(([R]) => (m = R.exec(rest))); if (C) { put({k: C[1], q: C[2]}, m[0].length); continue; } }
    if ((m = AMOUNT.exec(rest)) && (clear(i + m[0].length) || CJK.test(m[0][m[0].length - 1]) || m.slice(3).some(Boolean))) { const v = m[2] in NUM ? NUM[m[2]] : +m[2]; put({k: "n", v: m[3] === "个半" ? v + .5 : v, u: m[3] ? "p" : m[4] ? "s" : m[5] ? "sc" : m[6] ? "g" : m[7] ? "ml" : "", w: m[3] || m[4] || "", after: !!m[1]}, m[0].length); continue; }
    if ((m = IDLE.exec(rest))) { i += m[0].length; continue; }
    /* a word it doesn't know */ let j = i + 1; if (!cn) while (j < n && WORD.test(s[j])) j++; put({k: "?"}, j - i); }
  return L; }

/* 20支 are sticks of satay, not of ketupat, and 一杯 is what one drinks */
const FITS = [[/^(?:支|串|根|sticks?|cucuk|batang)$/, /stick/], [/^(?:粒|颗|biji)$/, /egg|ball|seed|prawn|piece/], [/^(?:片|slices?|keping)$/, /slice|piece/], [/碗|^bowls?$|^mangkuk$/, /bowl/], [/杯|^[罐瓶]$|^(?:cups?|glass|glasses|cans?|tins?|bottles?|cawan|gelas)$/, /cup|glass|can|bottle/], [/^(?:[盘碟份包]|sets?|plates?|pinggan|packs?|packets?|bungkus)$/, /plate|set|packet|pot/]], fits = (f, t) => FITS.some(([w, s]) => w.test(t.w) && s.test(f.x.serving));
const seen = new Map(), often = (f, t) => { const x = f.x, v = t.v; switch (t.u) { case "g": return x.grams ? v / x.grams : /[mv]/.test(x.kind) || x.key === "chickenbreast" ? v / 120 : 1; case "ml": return 1; case "sc": return x.scoops ? v / x.scoops : v; case "s": return v; } if (x.per && x.per < 1) return v / x.per; if (v < 1) return v; if (x.per) return v / x.per; return v <= (t.u === "p" ? 2 : 3) ? v : 1; };
/* plain rice or bread is what the rest is eaten with: it is not what a meal looks like */
const PLAIN = new Set(["whiterice", "brownrice", "whitebread", "porridge"]), last = (f) => f.in ? 2 : PLAIN.has(f.x.key) ? 1 : 0;
/* {kcal: what a normal amount of it has, looks: its pictures, the biggest first, known: whether anything was recognised} */
export function guess(text) {
  const s = flat(text); if (seen.has(s)) return seen.get(s); DICT ||= build(); const L = read(s), F = L.filter((t) => t.k === "f" && !/[xa]/.test(t.x.kind)), parts = [[]]; for (const t of L) if (t.k === ",") parts.push([]); else parts[parts.length - 1].push(t);
  /* how many of it: "2 eggs, 3 pau", or "eggs 2, pau 3", or "roti canai x2". A number between two things belongs to the one that comes in pieces */
  for (const P of parts) { const food = (t) => t && t.k === "f" ? t : null, ahead = P.findIndex((t) => t.k === "n" && !t.after) < P.findIndex((t) => t.k === "f"), ends = P.length && P[P.length - 1].k === "n"; P.forEach((t, i) => { if (t.k === "size") { const f = food(P[i + 1]) || food(P[i - 1]); if (f) f.size = t.q; } if (t.k !== "n") return; const next = food(P[i + 1]) || P[i + 1] && P[i + 1].k === "size" && food(P[i + 2]), last = food(P[i - 1]), f = t.after ? last : !last || !next ? next || last : t.w && fits(last, t) !== fits(next, t) ? fits(last, t) ? last : next : ends && !ahead ? last : ahead || !last.x.per || next.x.per ? next : last; if (f && f.n === undefined) f.n = Math.min(12, often(f, t)); }); }
  const whole = F.some((f) => f.x.kind === "c"), feast = F.some((f) => f.x.kind === "t"), more = F.some((f) => f.x.kind !== "s"); let sum = 0; for (const f of F) { const x = f.x; f.v = x.kind === "s" ? more ? 0 : x.kcal : feast && x.kind !== "t" ? 0 : x.kcal * (f.n ?? 1) * (f.size || 1);
    /* what lies on a plate of mixed rice is counted already */ if (whole && x.kind !== "c" && (/[mve]/.test(x.kind) || x.part === "dishes" || x.part === "veg" || x.key === "whiterice")) f.v = 0;
    /* beef noodles are a bowl of noodles with some beef, not a bowl of noodles and a steak */ if (x.kind === "m") { const i = L.indexOf(f), into = (t) => t && t.k === "f" && t.x.kind === "b"; if (into(L[i + 1]) || into(L[i - 1])) { f.v *= .45; f.in = true; } } sum += f.v; }
  /* less sugar is about the drink before it */ L.forEach((t, i) => { if (t.k !== "less") return; const drink = (f) => f.k === "f" && f.x.kind === "d", d = L.slice(0, i).reverse().find(drink) || L.slice(i).find(drink); if (d && d.v) { sum -= d.v * (1 - t.q); d.v *= t.q; } });
  if (sum > 0) for (const t of L) if (t.k === "f" && t.x.kind === "a") sum = Math.max(sum * .4, sum + t.x.kcal);
  /* and something it doesn't know, beside something it does */ if (F.length) sum += 100 * Math.min(3, parts.filter((P) => P.some((t) => t.k === "?") && !P.some((t) => t.k === "f")).length);
  const said = L.filter((t) => t.k === "kcal"), looks = [...new Set(F.slice().sort((a, b) => last(a) - last(b) || b.v - a.v).filter((f, i) => !i || f.v >= 15 || f.v > 0 && f.x.kind === "d").map((f) => f.x.look))].slice(0, 3); if (!looks.length) looks.push("tiffin");
  const o = {kcal: said.length ? said.reduce((a, t) => a + t.v, 0) : Math.round(Math.min(3000, Math.max(0, sum)) / 10) * 10, looks, look: looks[0], known: F.length > 0 || said.length > 0}; if (seen.size > 600) seen.clear(); seen.set(s, o); return o;
}

/* a little, normal, a lot: what the three buttons stand for with these words at this meal. Words it doesn't know are a usual meal, or a bowl more of one
   that is written down already */
export const TIMES = (meal) => meal === "s" ? [.5, 1, 2] : [.5, 1, 1.5];
export function three(text, meal, more = false) { const g = guess(text), kcal = g.known ? g.kcal : more ? BOWL : QUICK[meal][1] * BOWL, times = TIMES(meal); return {...g, kcal, times, kcals: times.map((q) => q * kcal)}; }
