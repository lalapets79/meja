/* What people here eat, with calories for one serving.
   key | name | one serving | kcal | look on the table | part of the menu | other names | where the number is from
   m  = as listed in Bank Kalori Makanan 2022, Ministry of Health Malaysia (rounded)
   g  = its value for the same weight, for the plate you usually get
   e  = an estimate from commonly published values
   Everybody can change a number for themselves; that is then remembered. */
const T = `
nasilemak|Nasi lemak|1 packet with egg and sambal|350|nasilemak|rice|椰浆饭 coconut rice|m
nasilemakplain|Nasi lemak, plain|1 small packet|320|nasilemak|rice|椰浆饭 biasa bungkus|m
nasilemakayam|Nasi lemak with fried chicken|1 plate|490|nasilemak|rice|椰浆饭炸鸡 ayam goreng berempah|m
nasilemakrendang|Nasi lemak with rendang|1 plate|420|nasilemak|rice|椰浆饭仁当|m
nasilemaksotong|Nasi lemak with sambal sotong|1 plate|410|nasilemak|rice|椰浆饭苏东 squid|m
chickenrice|Chicken rice|1 plate with chicken and vegetables|450|chickenrice|rice|鸡饭 nasi ayam hainan 白斩鸡|m
chickenriceroast|Chicken rice, roasted|1 plate|520|chickenrice|rice|烧鸡饭 nasi ayam panggang|e
chickenricelight|Chicken rice, less rice, no skin|1 plate|300|chickenrice|rice|鸡饭少饭去皮 nasi ayam kurang nasi less rice|g
duckrice|Roast duck rice|1 plate|670|chickenrice|rice|烧鸭饭 nasi itik|e
charsiewrice|Char siew rice|1 plate|605|chickenrice|rice|叉烧饭 bbq pork rice|e
whiterice|White rice|1 bowl, 2 scoops|200|rice|rice|白饭 nasi putih|m
brownrice|Brown rice|1 bowl, 2 scoops|170|brownrice|rice|糙米饭 nasi perang|e
friedricekampung|Nasi goreng kampung|1 plate|540|friedrice|rice|甘榜炒饭 village fried rice|g
friedricechinese|Fried rice|1 plate|640|friedrice|rice|炒饭 nasi goreng cina yangzhou 扬州炒饭|g
friedricechicken|Fried rice with chicken|1 set|450|friedrice|rice|鸡肉炒饭 nasi goreng ayam|m
pattaya|Nasi goreng pattaya|1 plate|570|friedrice|rice|蛋包炒饭 omelette rice omurice|g
mixedrice|Mixed rice, 1 meat 2 veg|1 plate|500|mixedrice|rice|杂饭 经济饭 菜饭 chap fan economy rice nasi campur vegetables|g
mixedrice2|Mixed rice, 2 meats 1 veg|1 plate|650|mixedrice|rice|杂饭 经济饭 两荤一素 chap fan nasi campur|g
nasikandar|Nasi kandar with curry chicken|1 plate|700|mixedrice|rice|扁担饭 mamak rice curry|e
briyani|Nasi briyani with chicken|1 plate|460|briyani|rice|黄姜饭 印度香饭 biryani beriani|m
nasikerabu|Nasi kerabu|1 set|260|bluerice|rice|蓝花饭 blue rice kelantan|m
nasidagang|Nasi dagang|1 plate|510|mixedrice|rice|咖喱鱼饭 terengganu|m
nasiminyak|Nasi minyak|1 plate, rice only|265|briyani|rice|油饭 ghee rice|m
claypotrice|Claypot chicken rice|1 pot|800|claypot|rice|瓦煲鸡饭 砂煲饭 lou shu|e
porridge|Plain porridge|1 bowl|145|porridge|rice|白粥 bubur nasi congee|g
porridgechicken|Chicken porridge|1 bowl|210|porridge|rice|鸡粥 bubur ayam congee|e
porridgefish|Fish porridge|1 bowl|200|porridge|rice|鱼粥 bubur ikan congee|e
ketupat|Ketupat|5 pieces|215|rice|rice|马来粽 nasi himpit rice cake|m
lemang|Lemang|1 piece|100|rice|rice|竹筒饭 bamboo rice|m
bakchang|Bak chang|1 dumpling|450|fritters|rice|肉粽 粽子 rice dumpling zongzi|e
sushiroll|Sushi roll|6 pieces|250|sushi|rice|寿司卷 maki|e
nigiri|Salmon nigiri|2 pieces|110|sushi|rice|三文鱼寿司 sushi|e
bibimbap|Bibimbap|1 bowl|560|mixedrice|rice|韩式拌饭 korean|e
leicha|Thunder tea rice|1 bowl|480|p-tofu|rice|擂茶饭 lei cha hakka|e
katsucurry|Katsu curry rice|1 plate|850|mixedrice|rice|日式咖喱猪排饭 japanese curry chicken|e
ayamgepuk|Ayam gepuk with rice|1 set|780|mixedrice|rice|ayam penyet 印尼辣炸鸡饭 smashed chicken|e
nasigorengusa|Nasi goreng USA|1 plate|800|friedrice|rice|nasi goreng daging merah telur 炒饭|e
gyudon|Beef rice bowl|1 bowl|650|mixedrice|rice|gyudon donburi 牛肉饭 牛丼 japanese|e
onigiri|Onigiri|1 piece|180|sushi|rice|饭团 rice ball|e
currymee|Curry mee|1 bowl|530|currymee|noodles|咖喱面 mi kari laksa|m
currylaksa|Curry laksa|1 bowl|590|currymee|noodles|咖喱叻沙 laksa lemak nyonya|e
laksasarawak|Sarawak laksa|1 bowl|480|laksa|noodles|砂拉越叻沙|e
kolomee|Kolo mee|1 plate|450|drynoodles|noodles|干盘面 哥罗面 sarawak|e
meehoonkueh|Mee hoon kueh|1 bowl|430|soupnoodles|noodles|面粉粿 面粉糕|e
lalabihun|Lala bihun|1 bowl|450|soupnoodles|noodles|啦啦米粉 clams|e
loushufun|Claypot lou shu fun|1 pot|620|claypot|noodles|瓦煲老鼠粉 lou shi fun|e
udon|Udon soup|1 bowl|400|soupnoodles|noodles|乌冬面 japanese|e
asamlaksa|Asam laksa|1 bowl|430|laksa|noodles|亚参叻沙 槟城叻沙 laksa penang|e
laksajohor|Laksa Johor|1 bowl|330|laksa|noodles|柔佛叻沙|m
ckt|Char kuey teow|1 plate|720|friednoodles|noodles|炒粿条 kuetiau goreng fried kway teow ckt|g
meegoreng|Mee goreng mamak|1 plate|660|friednoodles|noodles|嘛嘛炒面 印度炒面 mi mee goreng fried noodles|g
bihungoreng|Fried bihun|1 plate|510|drynoodles|noodles|炒米粉 bihun goreng mihun|g
maggigoreng|Maggi goreng|1 plate|600|friednoodles|noodles|炒快熟面 炒美极面|e
instantnoodles|Instant noodles|1 packet|380|soupnoodles|noodles|快熟面 泡面 方便面 maggi mi segera cup noodles|e
wantanmee|Wantan mee, dry|1 plate|410|drynoodles|noodles|干捞云吞面 wonton konlo kolo mee|e
wantanmeesoup|Wantan mee soup|1 bowl|250|soupnoodles|noodles|云吞面汤 wonton|g
hokkienmee|Hokkien mee|1 plate|720|blacknoodles|noodles|福建面 黑炒面 kl hokkien|e
panmee|Pan mee soup|1 bowl|450|soupnoodles|noodles|板面 banmian|e
panmeedry|Chilli pan mee|1 bowl|600|drynoodles|noodles|辣椒板面 干捞板面 dry|e
lohmee|Loh mee|1 bowl|390|soupnoodles|noodles|卤面 lor mee|e
fishballnoodles|Fish ball noodles|1 bowl|330|soupnoodles|noodles|鱼丸面 鱼蛋粉|e
fishbihun|Sliced fish bihun soup|1 bowl|350|soupnoodles|noodles|鱼片米粉汤 鱼片汤 清汤 sup ikan bihun|e
kueyteowsoup|Kuey teow soup|1 bowl|280|soupnoodles|noodles|粿条汤 kuetiau sup ipoh hor fun 河粉|g
meesoup|Mee soup|1 bowl|380|soupnoodles|noodles|面汤 mi sup|m
bihunsoup|Bihun soup|1 bowl|320|soupnoodles|noodles|米粉汤 bihun sup|e
sotoayam|Soto ayam|1 bowl|310|soup|noodles|索多鸡汤 soto nasi himpit|e
meerebus|Mee rebus|1 bowl|450|currymee|noodles|马来卤面 mi rebus|g
meebandung|Mee bandung|1 bowl|550|currymee|noodles|万隆面 mi bandung muar|m
hailammee|Hailam mee|1 plate|540|blacknoodles|noodles|海南面 mi hailam|g
prawnmee|Prawn mee|1 bowl|400|laksa|noodles|虾面 har mee mi udang penang hokkien|e
wattanhor|Wat tan hor|1 plate|600|drynoodles|noodles|滑蛋河 kungfu kuetiau kungfu 功夫炒|e
tomyamnoodles|Tom yam noodles|1 bowl|430|laksa|noodles|东炎面 冬阴面|e
yongtaufoo|Yong tau foo|1 bowl, 6 pieces|230|soup|noodles|酿豆腐|m
malatang|Mala tang|1 bowl|550|laksa|noodles|麻辣烫|e
ramen|Ramen|1 bowl|550|soupnoodles|noodles|日式拉面 japanese|e
pho|Pho|1 bowl|420|soupnoodles|noodles|越南河粉 vietnamese phở|e
spaghetti|Spaghetti with meat sauce|1 plate|440|pasta|noodles|意大利面 肉酱意面 bolognese pasta|m
carbonara|Carbonara|1 plate|700|pasta|noodles|奶油培根意面 cream pasta|e
aglioolio|Aglio olio|1 plate|520|drynoodles|noodles|蒜香意面 pasta|e
roticanai|Roti canai|1 piece|320|roti|bread|印度煎饼 飞饼 roti kosong prata|m
rotitelur|Roti telur|1 piece|360|roti|bread|鸡蛋煎饼 egg roti canai|e
rotibom|Roti bom|1 piece|400|roti|bread|roti bomb pisang 香蕉煎饼|e
rotitisu|Roti tisu|1 piece|380|roti|bread|tissue 薄脆煎饼|e
rotijohn|Roti john|1 piece|600|banhmi|bread|马来蛋肉面包|e
sub|Submarine sandwich|15 cm|350|banhmi|bread|subway 潜艇堡|e
tosai|Tosai|1 piece|150|tosai|bread|多赛 dosa thosai dosai|m
capati|Capati|1 piece|300|roti|bread|印度全麦饼 chapati|m
naan|Naan|1 piece|320|roti|bread|印度烤饼 tandoori|e
cheesenaan|Cheese naan|1 piece|450|roti|bread|芝士烤饼|e
murtabak|Murtabak|1 piece|530|roti|bread|肉馅煎饼 martabak|e
rotijala|Roti jala|3 pieces|80|roti|bread|网饼 net crepe|m
kayatoast|Kaya toast|2 slices with butter|270|kayatoast|bread|咖椰面包 烤面包 roti bakar|m
kayatoastset|Kaya toast set|toast, 2 soft eggs and kopi|550|kayatoast|bread|咖椰面包套餐 breakfast set|g
whitebread|White bread|2 slices|160|sandwich|bread|白面包 roti putih|m
wholemeal|Wholemeal bread|2 slices|140|sandwich|bread|全麦面包|e
sweetpotato|Sweet potato, steamed|1 medium, 150 g|130|sweetpotato|bread|番薯 地瓜 ubi keledek|e
corn|Corn on the cob|1 cob|100|corn|bread|玉米 jagung|e
eggsandwich|Egg sandwich|1 sandwich|280|sandwich|bread|鸡蛋三明治 sandwic telur|e
tunasandwich|Tuna sandwich|1 sandwich|270|sandwich|bread|金枪鱼三明治 吞拿鱼 sandwic|e
clubsandwich|Club sandwich|1 sandwich|550|sandwich|bread|总汇三明治|e
sausagebun|Sausage bun|1 bun|260|bun|bread|香肠面包 bakery|e
croissant|Croissant|1 piece|230|bun|bread|牛角包 可颂|e
banhmi|Banh mi|1 piece|500|banhmi|bread|越南法包 vietnamese baguette bánh mì|e
pancake|Pancakes with syrup|2 pieces|350|pancake|bread|松饼 班戟 waffle 华夫饼|e
oats|Oats with milk|1 bowl|220|cereal|bread|燕麦片 麦片 oatmeal porridge|e
cereal|Cereal with milk|1 bowl|230|cereal|bread|早餐谷物 玉米片 corn flakes|g
granola|Granola with yogurt|1 bowl|300|yogurt|bread|格兰诺拉 酸奶|e
cheecheongfun|Chee cheong fun|1 plate with sauce|300|popiah|bread|猪肠粉 肠粉|e
yautiao|You tiao|1 stick|240|fritters|bread|油条 油炸鬼 cakoi eu char kway|e
carrotcake|Fried carrot cake|1 plate|490|tofu|bread|炒萝卜糕 菜头粿 chai tow kway|e
paukacang|Red bean pau|1 bun|220|pau|bread|豆沙包 pau kacang merah|m
pauayam|Chicken pau|1 bun|210|pau|bread|鸡肉包 pau ayam bun|m
charsiewpau|Char siew pau|1 bun|200|pau|bread|叉烧包 bbq pork bun|e
paukaya|Kaya pau|1 bun|130|pau|bread|咖椰包|m
lomaikai|Lo mai kai|1 bowl|330|claypot|bread|糯米鸡 glutinous rice chicken|e
siumai|Siu mai|3 pieces|170|dimsum|bread|烧卖 点心 dim sum|e
hargow|Har gow|3 pieces|120|dimsum|bread|虾饺 点心 dim sum prawn dumpling|e
idli|Idli|2 pieces|120|pau|bread|印度蒸米糕|e
softeggs|Half-boiled eggs|2 eggs|150|boiledeggs|dishes|半生熟蛋 telur separuh masak|m
boiledegg|Boiled egg|1 egg|75|boiledeggs|dishes|水煮蛋 telur rebus|m
friedegg|Fried egg|1 egg|110|friedegg|dishes|煎蛋 荷包蛋 telur mata goreng|e
omelette|Omelette|1 piece|100|friedegg|dishes|煎蛋饼 telur dadar|m
steamedegg|Steamed egg|1 bowl|120|steamegg|dishes|蒸水蛋|e
tomatoegg|Tomato and egg|1 serving|170|friedegg|dishes|番茄炒蛋 telur tomato|e
friedchicken|Fried chicken|1 large piece|270|friedchicken|dishes|炸鸡 ayam goreng|m
friedchickenspiced|Ayam goreng berempah|1 piece|200|friedchicken|dishes|香料炸鸡 spiced fried chicken|m
fastfoodchicken|Fast food fried chicken|1 piece|220|friedchicken|dishes|快餐炸鸡 kfc mcd ayam|e
koreanchicken|Korean fried chicken|4 pieces|480|friedchicken|dishes|韩式炸鸡 bbq|e
grilledchicken|Grilled chicken|1 piece|130|gchicken|dishes|烤鸡 ayam panggang percik|m
chickenbreast|Chicken breast|1 piece, 120 g|200|gchicken|dishes|鸡胸肉|e
steamedchicken|Steamed chicken|1 serving|180|chickenrice|dishes|蒸鸡 白切鸡|e
tandoori|Tandoori chicken|1 piece|230|friedchicken|dishes|印度烤鸡 ayam tandoori|e
stirchicken|Stir-fried chicken|1 serving|190|chickengreens|dishes|炒鸡肉 鸡丁 ayam goreng kunyit masak|e
stirbeef|Stir-fried beef|1 serving|190|beefgreens|dishes|炒牛肉 daging masak|e
chickencurry|Chicken curry|1 piece with sauce|200|curry|dishes|咖喱鸡 kari ayam|m
ayamkicap|Soy sauce chicken|1 piece|200|curry|dishes|豉油鸡 酱油鸡 ayam masak kicap|m
ayammerah|Ayam masak merah|1 piece|140|curry|dishes|红烧参巴鸡|m
chickenrendang|Chicken rendang|1 scoop|100|curry|dishes|仁当鸡 rendang ayam|m
beefrendang|Beef rendang|2 pieces|130|curry|dishes|仁当牛肉 rendang daging|m
kungpao|Kung pao chicken|1 serving|300|curry|dishes|宫保鸡丁|e
sweetsourpork|Sweet and sour pork|1 serving|350|fritters|dishes|咕噜肉 甜酸肉|e
charsiew|Char siew|1 serving, 100 g|240|steak|dishes|叉烧 bbq pork|e
siewyuk|Roast pork belly|1 serving, 100 g|350|steak|dishes|烧肉 siu yuk|e
roastduck|Roast duck|1 serving|330|steak|dishes|烧鸭 itik panggang|e
bakkutteh|Bak kut teh|1 bowl|350|claypot|dishes|肉骨茶|e
tteokbokki|Tteokbokki|1 bowl|450|curry|dishes|辣炒年糕 korean rice cake|e
steamboat|Steamboat|1 person|700|claypot|dishes|火锅 hotpot|e
koreanbbq|Korean BBQ|1 person|900|steak|dishes|韩式烤肉|e
satay|Satay, chicken|5 sticks|200|satay|dishes|沙爹鸡 sate ayam|m
sataybeef|Satay, beef|5 sticks|190|satay|dishes|沙爹牛 sate daging|m
friedfish|Fried fish|1 small fish|180|fish|dishes|煎鱼 炸鱼 ikan goreng|m
grilledfish|Grilled fish|1 small fish|80|fish|dishes|烤鱼 ikan bakar|m
steamedfish|Steamed fish with ginger|1 piece|100|steamfish|dishes|姜蒸鱼 清蒸鱼 ikan kukus|m
fishcurry|Fish curry|1 piece with sauce|70|curry|dishes|咖喱鱼 kari ikan|m
asampedas|Asam pedas|1 piece with sauce|190|curry|dishes|亚参鱼 ikan asam pedas|m
salmon|Grilled salmon|1 piece|230|salmon|dishes|烤三文鱼|e
fishsoup|Sliced fish soup|1 bowl, no noodles|160|soup|dishes|鱼片清汤 sup ikan|e
cannedtuna|Canned tuna|half a can|110|tuna|dishes|罐头金枪鱼 吞拿鱼|e
sambalsotong|Sambal sotong|4 small squid|100|prawns|dishes|参巴苏东 squid|m
friedsquid|Fried squid|1 scoop|150|fritters|dishes|炸苏东 sotong goreng tepung calamari|m
sambalprawn|Sambal prawns|1 scoop|70|prawns|dishes|参巴虾 sambal udang|m
friedprawn|Turmeric fried prawns|3 prawns|90|prawns|dishes|黄姜虾 udang goreng kunyit|m
steamedprawn|Boiled prawns|8 medium|90|boiledprawns|dishes|白灼虾 蒸虾 udang rebus kukus|e
chillicrab|Chilli crab|2 small crabs|140|prawns|dishes|辣椒螃蟹 ketam masak cili|m
anchovysambal|Sambal ikan bilis|2 tablespoons|100|nuts|dishes|参巴江鱼仔 anchovies|m
friedtofu|Fried tofu|1 piece|70|tofu|dishes|炸豆腐 tauhu goreng|m
steamedtofu|Steamed tofu|1 block, 160 g|110|beancurd|dishes|蒸豆腐 tauhu kukus|e
stuffedtofu|Tauhu sumbat|2 pieces|140|tofu|dishes|酿豆卜 stuffed tofu|m
mapotofu|Mapo tofu|1 serving|250|tofu|dishes|麻婆豆腐|e
tempeh|Fried tempeh|1 large piece|255|tempeh|dishes|天贝 tempe goreng|m
nuggets|Chicken nuggets|5 pieces|300|fritters|dishes|鸡块|m
sausage|Sausage|1 piece|100|bun|dishes|香肠 sosej|m
fishballs|Fried fish balls|1 scoop|105|fritters|dishes|炸鱼丸 bebola ikan|m
dumplings|Steamed dumplings|5 pieces|220|dumplings|dishes|蒸饺 水饺|e
gyoza|Fried gyoza|5 pieces|280|dumplings|dishes|煎饺 锅贴 potsticker|e
kangkung|Stir-fried kangkung|1 plate, 2 scoops|100|greens|veg|炒空心菜 马来风光 belacan|m
beansprouts|Stir-fried bean sprouts|1 plate, 2 scoops|80|greens|veg|炒豆芽 芽菜 taugeh tauge|e
mixedveg|Stir-fried vegetables|1 plate, 2 scoops|100|greens|veg|炒青菜 炒杂菜 sayur campur sawi|m
broccoli|Broccoli and cauliflower|1 plate, 2 scoops|40|broccoli|veg|西兰花 brokoli|m
kailan|Kailan with salted fish|1 plate, 2 scoops|160|greens|veg|咸鱼芥兰 kailan ikan masin|m
lemakcabbage|Cabbage in coconut milk|1 scoop|135|soup|veg|椰奶包菜 kobis masak lemak|m
ulam|Ulam with sambal|1 bowl|30|salad|veg|马来生菜 kerabu|m
dalca|Vegetable dalca|1 scoop|130|dhal|veg|咖喱蔬菜 sayur|m
dhal|Dhal curry|1 scoop|70|dhal|veg|豆子咖喱 lentil|m
yeesang|Yee sang|1 serving|200|salad|veg|鱼生 捞生 prosperity|e
kimchi|Kimchi|1 small plate|20|kimchi|veg|泡菜|e
salad|Green salad|1 bowl, no dressing|40|salad|veg|沙拉 生菜|e
eggsalad|Salad with egg|1 bowl with light dressing|180|salad|veg|鸡蛋沙拉|e
chickensalad|Chicken salad|1 bowl with light dressing|260|salad|veg|鸡肉沙拉 ayam|e
caesar|Caesar salad|1 bowl|330|salad|veg|凯撒沙拉|e
tomyam|Tom yam soup|1 small bowl|75|tomyam|veg|东炎汤 冬阴功|m
chickensoup|Chicken soup|1 small bowl|80|soup|veg|鸡汤 sup ayam|m
beefsoup|Beef soup|1 small bowl|90|soup|veg|牛肉汤 sup daging tulang|m
vegsoup|Vegetable soup|1 small bowl|45|soup|veg|菜汤 sup sayur|m
wantansoup|Wantan soup|6 pieces|150|soup|veg|云吞汤 wonton|e
mushroomsoup|Mushroom soup|1 bowl|180|porridge|veg|蘑菇汤 cream soup|e
burger|Burger|1 burger|320|burger|western|汉堡包 burger daging ayam|m
cheeseburger|Cheeseburger|1 burger|300|burger|western|芝士汉堡|e
doubleburger|Big double burger|1 burger|540|burger|western|双层汉堡|e
ramly|Ramly burger|1 special|500|burger|western|南利汉堡|e
fries|French fries|1 small|290|fries|western|薯条 kentang goreng|m
frieslarge|French fries, large|1 large|450|fries|western|大薯条|e
pizza|Pizza|1 slice|280|pizza|western|披萨 比萨|e
hotdog|Hot dog|1 piece|290|bun|western|热狗|e
chickenchop|Chicken chop|1 plate|650|steak|western|鸡扒|e
steak|Steak with sides|1 plate|650|steak|western|牛排|e
fishchips|Fish and chips|1 plate|570|fish|western|炸鱼薯条|m
coleslaw|Coleslaw|1 scoop|110|salad|western|凉拌包菜|m
mash|Mashed potato|1 scoop|70|icecream|western|马铃薯泥 薯泥|m
wrap|Chicken wrap|1 wrap|450|popiah|western|鸡肉卷 shawarma kebab tortilla|e
bakedbeans|Baked beans|1 scoop|130|greenbean|western|茄汁豆|e
karipap|Karipap|1 piece|140|puff|snacks|咖喱角 curry puff|m
samosa|Samosa|1 piece|120|puff|snacks|印度三角饺|m
vadai|Vadai|1 piece|140|fritters|snacks|印度豆饼 vada|m
pisanggoreng|Pisang goreng|3 pieces|130|fritters|snacks|炸香蕉 goreng pisang banana fritters|m
cekodok|Cekodok pisang|1 large ball|180|fritters|snacks|香蕉球 jemput|m
cucurudang|Cucur udang|1 piece|130|fritters|snacks|炸虾饼 prawn fritter|m
cucurbadak|Cucur badak|1 piece|80|fritters|snacks|番薯饼|m
keropoklekor|Keropok lekor|3 pieces|210|fritters|snacks|鱼条 fish sausage|m
keropok|Fish crackers|5 pieces|150|chips|snacks|鱼饼 虾饼 keropok ikan|m
takoyaki|Takoyaki|5 pieces|300|fritters|snacks|章鱼烧 octopus balls|e
bakkwa|Bak kwa|1 slice|180|steak|snacks|肉干 猪肉干|e
kuihkapit|Love letters|4 pieces|160|cookies|snacks|kuih kapit 蛋卷 鸡蛋卷|e
angkukuih|Ang ku kuih|1 piece|150|kuih|snacks|红龟粿|e
popiah|Popiah|1 roll|190|popiah|snacks|薄饼 popia basah spring roll|e
popiahfried|Fried popiah|1 small roll|70|popiah|snacks|炸春卷 popia goreng|m
rojak|Rojak|1 plate|350|fruitbowl|snacks|罗惹 啰喏 pasembur|e
apambalik|Apam balik|1 large|290|pancake|snacks|曼煎糕 大块面 peanut pancake|m
kuihlapis|Kuih lapis|1 piece|140|kuih|snacks|九层糕 娘惹糕|m
serimuka|Seri muka|1 piece|190|kuih|snacks|香兰糯米糕|m
kuihtalam|Kuih talam|1 piece|60|kuih|snacks|双层糕|m
ondeonde|Onde-onde|4 pieces|150|fruitbowl|snacks|椰糖球 klepon|e
ketayap|Kuih ketayap|1 roll|150|popiah|snacks|椰丝卷 kuih dadar|m
kuihkoci|Kuih koci|1 piece|160|kuih|snacks|椰丝糯米糕|m
apam|Apam|1 piece|60|pau|snacks|发糕 huat kueh steamed cake|m
bingka|Bingka ubi|1 piece|220|kuih|snacks|木薯糕 tapioca cake|m
tepungpelita|Tepung pelita|1 piece|100|kuih|snacks|香兰椰奶糕|m
pulutpanggang|Pulut panggang|1 piece|180|popiah|snacks|烤糯米卷|m
crackers|Cream crackers|3 pieces|120|cookies|snacks|苏打饼干 biskut kraker|m
marie|Marie biscuits|3 pieces|100|cookies|snacks|玛丽饼干 biskut|m
cookies|Cookies|2 pieces|150|cookies|snacks|曲奇 biskut|e
potatochips|Potato chips|1 small bag|160|chips|snacks|薯片 kerepek kentang|e
peanuts|Peanuts|1 handful|170|nuts|snacks|花生 kacang tanah|e
edamame|Edamame|1 small bowl|120|edamame|snacks|毛豆 枝豆 kacang soya|e
nuts|Mixed nuts|1 handful|180|nuts|snacks|坚果 cashew almond 腰果 杏仁|e
muruku|Muruku|1 handful|150|chips|snacks|印度香脆 murukku|e
popcorn|Popcorn|1 small box|250|chips|snacks|爆米花|e
seaweed|Seaweed snack|1 packet|25|chips|snacks|紫菜|e
proteinbar|Protein bar|1 bar|200|cookies|snacks|蛋白棒 granola bar|e
cendol|Cendol|1 bowl|240|cendol|sweet|煎蕊|g
aiskacang|Ais kacang|1 bowl|260|cendol|sweet|红豆冰 abc shaved ice|e
bingsu|Bingsu|half a bowl|300|icecream|sweet|韩式刨冰 雪花冰|e
greenbeansoup|Green bean soup|1 small bowl|240|greenbean|sweet|绿豆汤 bubur kacang hijau|m
chacha|Bubur cha cha|1 small bowl|180|chacha|sweet|摩摩喳喳|m
pulut|Pulut hitam|1 small bowl|115|blackrice|sweet|黑糯米粥 black glutinous rice|m
taufoofah|Tau foo fah|1 bowl|160|beancurd|sweet|豆花 豆腐花 beancurd|e
tongyuen|Tang yuan|3 balls|180|chacha|sweet|汤圆 glutinous rice balls|e
agaragar|Agar-agar|1 small piece|20|kuih|sweet|燕菜 jelly 果冻|m
icecream|Ice cream|1 scoop|150|icecream|sweet|冰淇淋 雪糕 ais krim|g
icecreamcone|Soft serve cone|1 cone|200|icecream|sweet|甜筒 sundae|e
spongecake|Sponge cake|1 slice|90|cake|sweet|海绵蛋糕 kek span|m
buttercake|Butter cake|1 slice|160|cake|sweet|牛油蛋糕 kek mentega|m
creamcake|Cream cake|1 slice|350|cake|sweet|奶油蛋糕 birthday 生日蛋糕|e
chococake|Chocolate cake|1 slice|240|chococake|sweet|巧克力蛋糕 kek coklat brownie|g
cheesecake|Cheesecake|1 slice|400|cake|sweet|芝士蛋糕 burnt|e
donut|Donut|1 piece|290|donut|sweet|甜甜圈 donat|m
eggtart|Egg tart|1 piece|220|cookies|sweet|蛋挞|e
mooncake|Mooncake|a quarter|200|cookies|sweet|月饼|e
pineappletart|Pineapple tarts|2 pieces|160|cookies|sweet|黄梨挞 凤梨酥|e
chocolate|Chocolate|1 small bar, 45 g|240|chococake|sweet|巧克力 coklat|e
caramelpudding|Caramel pudding|1 cup|150|beancurd|sweet|焦糖布丁 puding karamel|e
bananasmall|Pisang mas|2 pieces|80|banana|fruit|小香蕉 金蕉 banana|m
banana|Banana|1 medium|105|banana|fruit|香蕉 pisang cavendish|e
apple|Apple|1 medium|80|apple|fruit|苹果 epal|e
orange|Orange|1 medium|65|orange|fruit|橙 oren|e
mandarin|Mandarin orange|1 piece|45|orange|fruit|柑 limau mandarin|e
guava|Guava|half|70|guava|fruit|番石榴 芭乐 jambu batu|m
mango|Mango|1 small|70|mango|fruit|芒果 mangga|m
papaya|Papaya|1 slice|70|papaya|fruit|木瓜 betik|m
watermelon|Watermelon|1 slice|40|watermelon|fruit|西瓜 tembikai|m
pineapple|Pineapple|1 slice|60|fruitbowl|fruit|黄梨 菠萝 nanas|m
durian|Durian|5 seeds|300|durian|fruit|榴莲 musang king 猫山王|e
mangosteen|Mangosteen|3 pieces|60|mangosteen|fruit|山竹 manggis|e
rambutan|Rambutan|5 pieces|60|fruitbowl|fruit|红毛丹|e
langsat|Langsat or duku|8 pieces|60|fruitbowl|fruit|兰撒 龙宫果|e
jackfruit|Jackfruit|4 pieces|75|mango|fruit|菠萝蜜 nangka cempedak 尖必辣|e
dragonfruit|Dragon fruit|half|60|mangosteen|fruit|火龙果 buah naga|e
grapes|Grapes|1 cup|105|fruitbowl|fruit|葡萄 anggur|e
pear|Pear|1 medium|100|pear|fruit|梨 pir|e
kiwi|Kiwi|1 piece|45|kiwi|fruit|奇异果 猕猴桃|e
strawberries|Strawberries|8 pieces|35|fruitbowl|fruit|草莓|e
avocado|Avocado|half|160|avocado|fruit|牛油果 鳄梨|e
dates|Dates|3 pieces|60|nuts|fruit|椰枣 kurma 红枣|m
cutfruit|Mixed cut fruit|1 cup|100|fruitbowl|fruit|水果杯 buah potong|e
water|Water|1 glass|0|water|drinks|白开水 air kosong ais kosong|e
tehtarik|Teh tarik|1 glass|130|tehtarik|drinks|拉茶 teh susu milk tea|m
tehtariklesssugar|Teh tarik kurang manis|1 glass|90|tehtarik|drinks|少糖拉茶 less sweet|e
tehais|Teh ais|1 glass|150|milktea|drinks|冰奶茶 iced milk tea|e
teho|Teh O|1 cup|60|teao|drinks|茶乌 红茶加糖 black tea|m
tehokosong|Teh O kosong|1 cup|0|teao|drinks|无糖茶 plain tea 中国茶 chinese tea green tea|e
kopi|Kopi|1 cup with milk|130|kopi|drinks|咖啡 kopi susu coffee nescafe|m
kopio|Kopi O|1 cup|60|kopi|drinks|咖啡乌 black coffee|m
kopiokosong|Kopi O kosong|1 cup|5|kopi|drinks|无糖黑咖啡 americano 美式|e
kopiais|Kopi ais|1 glass|150|icedcoffee|drinks|冰咖啡 iced coffee|e
whitecoffee|White coffee|1 cup, from a packet|160|latte|drinks|怡保白咖啡 3 in 1 三合一|e
latte|Latte|1 medium|180|latte|drinks|拿铁 cafe latte starbucks zus|e
kopic|Kopi C|1 cup|100|kopi|drinks|淡奶咖啡 evaporated milk|e
tehc|Teh C|1 cup|100|tehtarik|drinks|淡奶茶 evaporated milk|e
cham|Cham|1 cup|130|milktea|drinks|鸳鸯 kopi cham yuanyang|e
freshmilktea|Fresh milk tea|1 cup|200|milktea|drinks|鲜奶茶 霸王茶姬 chagee|e
cappuccino|Cappuccino|1 cup|120|latte|drinks|卡布奇诺|e
matchalatte|Matcha latte|1 medium|240|matcha|drinks|抹茶拿铁 green tea latte|e
milo|Milo|1 cup with milk|160|milo|drinks|美禄 malt|m
miloais|Milo ais|1 glass|200|milo|drinks|冰美禄 iced milo|e
milodinosaur|Milo dinosaur|1 glass|300|milo|drinks|恐龙美禄|e
hotchocolate|Hot chocolate|1 glass|170|latte|drinks|热巧克力 minuman coklat|m
bubbletea|Bubble tea|1 cup|370|bubbletea|drinks|珍珠奶茶 奶茶 boba tealive chatime|e
bubbletealess|Bubble tea, less sugar|1 cup|280|bubbletea|drinks|少糖珍珠奶茶 boba|e
fruittea|Fruit tea|1 cup|150|limejuice|drinks|水果茶|e
sirap|Sirap|1 glass|85|rose|drinks|玫瑰露 rose syrup|m
bandung|Sirap bandung|1 glass|160|bandung|drinks|玫瑰奶 rose milk|m
sugarcane|Sugarcane juice|1 glass|160|sugarcane|drinks|甘蔗水 air tebu|e
coconutwater|Coconut water|1 glass|50|coconut|drinks|椰水 air kelapa|e
coconutshake|Coconut shake|1 cup|350|shake|drinks|椰子奶昔|e
limauais|Limau ais|1 glass|60|limejuice|drinks|冰柠檬水 酸柑水 lime juice|e
tehoaislimau|Teh O ais limau|1 glass|90|limejuice|drinks|冰柠檬茶 iced lemon tea|e
liangcha|Herbal tea|1 glass|60|icedcoffee|drinks|凉茶 liang teh|e
energy|Energy drink|1 can|110|can|drinks|能量饮料 red bull|e
orangejuice|Orange juice|1 glass|110|orangejuice|drinks|橙汁 jus oren|m
watermelonjuice|Watermelon juice|1 glass|110|rose|drinks|西瓜汁 jus tembikai|e
barley|Barley|1 glass|105|barley|drinks|薏米水 air barli|m
softdrink|Soft drink|1 can|150|can|drinks|汽水 cola coke 可乐 sprite|m
softdrinkzero|Soft drink, zero sugar|1 can|0|can|drinks|无糖汽水 cola zero diet|e
isotonic|Isotonic drink|1 can|90|can|drinks|运动饮料 100plus|e
soymilk|Soy milk|1 glass|150|milk|drinks|豆浆 air soya|m
soymilkless|Soy milk, no sugar|1 glass|90|milk|drinks|无糖豆浆 air soya kosong|e
chrysanthemum|Chrysanthemum tea|1 packet|90|orangejuice|drinks|菊花茶 packet drink 包装饮料|e
lychee|Lychee drink|1 glass|140|rose|drinks|荔枝水 laici|m
freshmilk|Fresh milk|1 glass|155|milk|drinks|鲜奶 牛奶 susu segar|e
lowfatmilk|Low-fat milk|1 glass|110|milk|drinks|低脂奶 susu rendah lemak|e
yogurt|Yogurt|1 cup, low fat|90|yogurt|drinks|酸奶 优格|m
greekyogurt|Greek yogurt, plain|1 cup, 150 g|110|yogurt|drinks|无糖酸奶 希腊酸奶 greek|e
yogurtdrink|Yogurt drink|1 bottle|150|shake|drinks|优酪乳 yakult 养乐多|e
smoothie|Smoothie|1 cup|250|shake|drinks|果昔 冰沙 juice blend|e
proteinshake|Protein shake|1 scoop with water|130|shake|drinks|蛋白粉 whey|e
beer|Beer|1 can|140|beer|drinks|啤酒 bir|e
wine|Wine|1 glass|125|wine|drinks|红酒 白酒 葡萄酒|e
whisky|Whisky|1 shot|70|wine|drinks|威士忌 烈酒 spirits|e
sugar|Sugar|1 teaspoon|20|rice|extras|白糖 gula|m
condensed|Condensed milk|3 teaspoons|95|milk|extras|炼奶 susu pekat manis|m
kaya|Kaya|1 tablespoon|80|kayatoast|extras|咖椰|m
butter|Butter|1 teaspoon|80|pancake|extras|牛油 mentega|m
peanutbutter|Peanut butter|1 tablespoon|95|nuts|extras|花生酱 mentega kacang|e
jam|Jam|1 tablespoon|80|rose|extras|果酱 jem|m
cheese|Cheese|1 slice|60|sandwich|extras|芝士 奶酪 keju|e
mayo|Mayonnaise|1 tablespoon|60|yogurt|extras|美乃滋 mayonis|m
peanutsauce|Peanut sauce|2 tablespoons|60|curry|extras|花生酱 kuah kacang satay|m
currygravy|Curry gravy|1 ladle|80|curry|extras|咖喱汁 kuah banjir|e
sambal|Sambal belacan|1 teaspoon|10|tomyam|extras|参巴 chilli|m
`;
export const MENU = [["rice", "Rice"], ["noodles", "Noodles"], ["bread", "Bread and breakfast"], ["dishes", "Meat, fish, egg"], ["veg", "Vegetables and soup"], ["western", "Western"], ["snacks", "Snacks and kuih"], ["sweet", "Sweet"], ["fruit", "Fruit"], ["drinks", "Drinks"], ["extras", "Extras"]];
export const FOODS = T.trim().split("\n").map((l) => { const [key, name, serving, kcal, look, part, also, from] = l.split("|"); return {key, name, serving, kcal: +kcal, look, part, also, from, words: (name + " " + also).toLowerCase()}; });
export const FOOD_BY = Object.fromEntries(FOODS.map((f) => [f.key, f]));
/* the name people here use in Chinese is the first one behind each dish, with a few exceptions */
const ZHN = {nasilemakplain: "原味椰浆饭", nasigorengusa: "USA 炒饭", mixedrice: "杂饭，一肉两菜", mixedrice2: "杂饭，两肉一菜", peanutsauce: "沙爹花生酱", sambal: "参巴辣椒", kopio: "咖啡乌", tabata: "Tabata", gymhard: "重量训练，重", gym: "重量训练", bikeeasy: "骑脚踏车，轻松", bike: "骑脚踏车", swim: "游泳，轻松", swimhard: "游泳，快", jog: "慢跑", run: "跑步", walk: "走路", walkslow: "慢走、逛街", hike: "爬山", hikepack: "背包登山", cooking: "煮饭洗碗", circuit: "循环训练", cardio: "跟影片运动"}, cjk = /[\u3400-\u9fff][\u3400-\u9fff0-9]*/;
export const nameIn = (f, zh) => !zh ? f.name : ZHN[f.key] || ((f.also || "").match(cjk) || [f.name])[0];

/* the words people type first, whole words before pieces of words */
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\u3400-\u9fff]+/g, " ").trim();
export function find(list, text, used = {}) {
  const w = plain(text).split(" ").filter(Boolean); if (!w.length) return [];
  return list.map((f, i0) => { const all = f.plain ||= plain(f.words || f.name), name = f.plainName ||= plain(f.name); let s = 0; for (const x of w) { const i = all.indexOf(x); if (i < 0) return null; s += name.startsWith(x) ? 9 : name.split(" ").some((y) => y.startsWith(x)) ? 6 : i === 0 || all[i - 1] === " " || /[\u3400-\u9fff]/.test(x) ? 4 : 1; if (all.split(" ").includes(x)) s += 2; } return [s + (name === w.join(" ") ? 9 : 0) + Math.min(5, Math.log2(1 + (used[f.key] || 0)) * 1.6) - name.length / 500 - i0 / 400, f];/* the everyday ones stand first in the list */ }).filter(Boolean).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
/* a look for a dish somebody typed in themselves */
const HINTS = [["bubble boba 珍珠", "bubbletea"], ["latte cappuccino", "latte"], ["coffee kopi 咖啡", "kopi"], ["teh tea 茶", "tehtarik"], ["milo 美禄", "milo"], ["beer 啤酒", "beer"], ["wine 酒", "wine"], ["juice jus 汁", "orangejuice"], ["milk susu 奶", "milk"], ["shake smoothie", "shake"], ["cola soda 汽水", "can"], ["water 水", "water"], ["nasi rice 饭", "mixedrice"], ["mee mi noodle bihun kuey teow laksa pasta spaghetti 面 粉", "soupnoodles"], ["soup sup 汤", "soup"], ["curry kari rendang 咖喱", "curry"], ["chicken ayam 鸡", "friedchicken"], ["fish ikan salmon 鱼", "fish"], ["prawn udang crab squid 虾 蟹", "prawns"], ["egg telur 蛋", "friedegg"], ["tofu tauhu tempe 豆腐", "tofu"], ["veg sayur 菜", "greens"], ["salad 沙拉", "salad"], ["burger 汉堡", "burger"], ["pizza 披萨", "pizza"], ["fries 薯条", "fries"], ["beef pork steak daging 肉", "steak"], ["cake kek 蛋糕", "cake"], ["ice cream ais krim 冰", "icecream"], ["chocolate coklat 巧克力", "chococake"], ["donut", "donut"], ["biscuit biskut cookie 饼", "cookies"], ["kuih 糕", "kuih"], ["bread roti toast sandwich 面包", "sandwich"], ["fruit buah 果", "fruitbowl"], ["nut kacang 花生", "nuts"], ["chips keropok", "chips"]];
export const guessLook = (name) => { const n = plain(name); for (const [k, look] of HINTS) if (k.split(" ").some((w) => /[\u3400-\u9fff]/.test(w) ? n.includes(w) : n.split(" ").some((x) => x.startsWith(w)))) return look; return "mixedrice"; };

/* what you can do, with its MET (2024 Adult Compendium of Physical Activities): how many times your resting burn */
const D = `
walk|Walk|3.8|走路 散步 jalan stroll
walkfast|Brisk walk|4.8|快走
walkslow|Slow walk, shopping|2.8|慢走 逛街 mall window shopping
badminton|Badminton|5.5|羽毛球
badmintonhard|Badminton, competitive|7|羽毛球比赛
jog|Jog, about 8 km/h|8.3|慢跑 running lari
run|Run, about 10 km/h|9.3|跑步 running lari
gym|Weights|3.5|健身房 举重 gym lifting resistance
gymhard|Weights, heavy|6|健身房 重训 gym lifting powerlifting
tabata|Tabata|6|间歇训练 高强度 hiit interval
circuit|Circuit training|5|循环训练 hiit
cardio|Workout video|4|健身操 运动视频 home exercise
elliptical|Elliptical trainer|5|椭圆机
spin|Spin class|9|动感单车
bikeindoor|Exercise bike|6.8|健身脚踏车 stationary
bikeeasy|Cycling, easy|4|骑脚踏车 basikal bicycle
bike|Cycling|7|骑脚踏车 basikal bicycle
yoga|Yoga|2.3|瑜伽
yogapower|Power yoga|4|力量瑜伽
pilates|Pilates|2.8|普拉提
stretch|Stretching|2.3|拉伸 伸展
zumba|Zumba|6.5|尊巴 dance
dance|Dancing|7.8|跳舞
swim|Swimming, easy|5.8|游泳 berenang
swimhard|Swimming, fast laps|9.8|快速游泳 berenang
hike|Hiking|6|爬山 登山 mendaki
hikepack|Hiking with a pack|7.8|背包登山
stairs|Climbing stairs|4.5|爬楼梯 tangga
futsal|Futsal|7.8|五人足球
football|Football|7|足球 bola sepak soccer
basketball|Basketball|7.5|篮球
volleyball|Volleyball|4|排球
tennis|Tennis|6.8|网球
tabletennis|Table tennis|4|乒乓球 ping pong
squash|Squash|12|壁球
golf|Golf|4.5|高尔夫球
bowling|Bowling|3|保龄球
boxing|Boxing, punching bag|5.8|拳击
martial|Martial arts class|5.3|武术 taekwondo karate silat
muaythai|Muay Thai|10.3|泰拳
climb|Rock climbing|8.8|攀岩 bouldering
rope|Skipping rope|11.8|跳绳
skate|Roller skating|7|溜冰
housework|Housework|3.3|家务 打扫 kemas rumah cleaning mopping
cooking|Cooking and washing up|3.3|煮饭 洗碗 masak
`;
export const MOVES = D.trim().split("\n").map((l) => { const [key, name, met, also] = l.split("|"); return {key, name, met: +met, also, words: (name + " " + also).toLowerCase()}; });
export const MOVE_BY = Object.fromEntries(MOVES.map((m) => [m.key, m]));
