/* 豆かどうかの判定が、あとから壊れないようにする。
 *
 *   node tests/test_is_coffee.mjs
 *
 * ■ なぜ要るのか
 *
 * components/lib/isCoffee.js は「豆でないもの」を並べた一覧で、店が増えるたびに
 * 語を足していく。足した語が広すぎると、本物の豆を巻き添えにする。
 * それは図鑑から静かに消えるだけなので、見て気づくことができない。
 *
 * 実際に危なかったものを、そのまま両側の表に入れてある。
 * - "I Can Hear the Heart Beating as One" … アルバム名の豆。缶の規則に当たりかけた
 * - "生豆商Nordic Approach…淺烘焙" … 生豆を扱う商社の名前が付いた焙煎豆
 * - "Costa Rica La Pacaya Cinnamon" … シナモンは風味の話
 * - "Hatch"・"Manhattan"・"Nightcap" … hat が入っているだけの豆
 * - "Starburst Soda"・"DAK Lemon Spritz" … 飲み物ではなく豆の名前
 * - "Iced Coffee Roast" … アイス用の焙煎＝豆
 *
 * 落とすべき側は、実際に図鑑に並んでいたものを国ごとに1つずつ残している。
 */
import { isCoffeeBean } from "../frontend/components/lib/isCoffee.js";

// 豆ではない。図鑑に出してはいけない
const NOT_COFFEE = [
  // カプセル・ポッド（綴りが国ごとに違う）
  "Birchwood Blend EcoPod™", "Cápsulas Geishify", "Kapsel Moonlight",
  "Traditionel, Kapsler", "Inventory_Capsule Box", "精品膠囊咖啡-10入/盒",
  // 缶・生豆・液体
  "Onyx 500ml Cans", "LYKKE FINEST CAN - Brazil Edivaldo Cunha",
  "Chaz Bear Collaboration Limited Edition Tin Can",
  "San Sebastián - Raw Green Coffee - Mexico", "Green Coffee Beans",
  "【生豆】エルサルバドル トレス・ポソス農園 パカマラ ナチュラル",
  "リキッドコーヒー「オリジナルブレンド」 (720ml)", "Iced Mocha", "Seasonal Espresso Tonic",
  // 器具（英語・仏語・西語・日本語・中国語）
  "Pichet à lait WPM - 450ml", "Jarra leche Rhino inox 600ml", "Karafla 600ml",
  "CAFEC アバカ円すいコーヒーフィルター 100枚入 AC4-100W White 2～4杯用",
  "サイフォン用竹べら", "預購｜聰明濾杯", "聰明濾杯【專用扇形濾紙】",
  "預購｜消光黑【半磅電動磨豆機】", "Tamp Mat", "Cloth Filters", "Lunar Carrying Case",
  // 衣類・布物・紙物
  "Peace Varsity Sock", "Golf Umbrella", "あの子に借りたストライプシャツ｜グレー",
  "銭湯タオル", "【ORIGINAL】今治パイルハンカチ", "紙袋(ショッパー)", "Goodman original cotton 巾着袋",
  // 食品・菓子
  "Dye Free Rainbow Sprinkles 1.5lb", "Kirkland Organic Ground Saigon Cinnamon 10.7 oz",
  "Dried Lime Wheels", "Stevia in the Raw 800ct Packet Box", "Tisane Chamomile",
  "レモンのパウンドケーキ(3個入り)", "綜合堅果-120g/罐", "中秋限定禮盒-咖啡核桃鳳梨酥6入盒",
  // 贈答・催し・書籍・内部ページ
  "台灣精品咖啡禮盒｜冰雪白", "台中市十大伴手禮 ｜初心禮盒組  黃金比例壺精品咖啡禮盒",
  "バリ島コーヒー農園ツアー2026 [7~8月開催]", "2026 邵老師的品種課", "Chacha 村民見面會",
  "焙煎師の詩集「ここじゃないどこか」", "How to Make the Best Coffee at Home",
  "Indy Coffee Guide - South No. 9", "国広さま専用ページ", "【客服部專用-付款賣場】",
  /* 名前に pod が入っているが、落ちる理由は pod ではないもの。
     この表を書いたとき、最初はこれらを「豆」の側に入れていて、テストに叱られた。
     Podi はチョコがけアーモンド、Podback はカプセルの回収袋、Cups は器。 */
  "Coated: Podi Milk Chocolate Almonds", "Podback Drop-Off Bag", "Carrick Cups",
  "E-Karta Podarunkowa JAVA Coffee",
  /* 値段の両端を見て見つけたもの（scripts/price_outliers.mjs）。
     一覧は安い順に並ぶので、¥1 の決済ページや ¥40万のマシンは
     いちばん目立つ場所に出てしまう。 */
  "Payment Method Update", "IPAY88 test", "Checkout+", "GoGenerosity Pay-it-forward",
  "Apricot Danish", "Chicken sausage roll (80 grams)", "Pain au Chocolat", "レモンサブレ",
  "Truffle Salt Mixed Nuts", "Dog Treats", "CHICORY POWDER", "Dulce Sugar", "Cocoa Shaker",
  "Caramel Frappe Coffee", "Mint Mocha", "5oz Black", "+ Milk alternative / Iced",
  "Modbar Steam 220EU", "Eagle One Prima", "Wega Pegaso 2 Group EVD Auto - Raised",
  "ZERO Barista", "Linea Mini", "Fiorenzato F83 E XGi PRO", "8oz Joco Mint", "Ubermilk Filter Discs",
  /* 店の商品ページで確かめたもの（scripts/check_products.py を runner で実行）。
     名前だけでは何なのか分からず、店の申告で確定した。
       Four Barrel  … product_type "Arts & Entertainment"、96"x96" Mixed media on panel
       Tiong Hoe    … product_type "Espresso Machine"、売主 Dalla Corte
       Joe Coffee   … tags "Classes"、16-hour, 3-day intensive */
  "nOKay", "Happy happy", "Sunday side eye", "Outta the woulds", "Ona",
  "ICON", "MINA", "Studio", "Studio Aqua",
  "The Intensive", "The Well-Rounded Barista",
  // Sage(Breville) のマシン、洗浄剤、グラインダー
  "SAGE The Dual Boiler\u2122", "Sage Bambino", "Sage the Barista Touch\u2122 Impress",
  "Urnex Rinza 4g Tablet 120", "Urnex BIO Grindz 430g", "Urnex Dezcal 900g",
  "Bentwood The Vertical 63", "Nucleus Link",
  /* 雑貨中心の店（No Coffee・福岡）。図鑑に13件出していて、その全部が雑貨だった。
     落ちなかった理由は3つで、どれも型が同じ。
       NALGENE / Helinox … 器具ではなく「雑貨のブランド名」で売っている
       WALLMUG           … mug の前に文字が続くので \bmug に当たらない
       1ℓ / 0.5ℓ         … 容量が mL ではなく ℓ */
  "NO COFFEE × CLUBHAUS NALGENE 1ℓ", "NO COFFEE NALGENE 0.5ℓ",
  "NO COFFEE WALLMUG SLEEK ver.2", "NO COFFEE × Helinox Chair One",
  "NO COFFEE × BENZILLA NO LOOOK フィギュア", "エヌオくんアクリルキーチェーン(FISHMAN Ver.)",
  "NO COFFEE CORDURA MULTI WALLET", "NO COFFEE × TANGRAM HENRY POLO S/S",
  "NO COFFEE × OLU PRODUCTS ニットバッグ", "NO GOLF TOURTEE 26S/S", "N ロゴ　プレート",
  "DOGWOOD NALGENE", "Stanley Classic Perfect Pour Over",
  /* 実データ 9,714件を見直して見つかった goods。
     どれも実際に図鑑に並んでいたもので、全件を目で見て豆でないことを確かめてある。 */
  // 器具のブランドと型番
  "KeepCup Brew, Latte - 12oz", "Subminimal NanoFoamer V2",
  "Subminimal UpShot Mirror espressospeil", "Stagg EKG (0.9L, EU, 220V) Base",
  "Stagg [XF] Pourover", "Stagg X Pour Over Filters",
  "Filtropa kaffefilter No. 4", "Filtropa White Size 4", "Filtropa Size 4 papers",
  "Alessi Vite", "Alessi Moka", "Alessi - Menhir - cafetière Italienne",
  "Cafetière italienne La Conica - Alessi", "Bialetti Herdkanne Venus",
  "Bialetti Moka Christmas Bundle", "Ibili - Cafetière Vintage",
  "焙煎機 Aillio Bullet R2 Pro（アイリオ バレット R2 プロ）",
  // 機械に豆が1袋付いてくるものも、売っているのは機械
  "Aarke - Cafetière électrique + 1 sachet de café d'exception + 1 boite",
  // ORIGAMI はドリッパーのブランド。器具の語と並んでいるときだけ落とす
  "Socle Origami en bois", "Origami - coupelle doseuse air",
  "ORIGAMI - Bol de cupping", "Origami - Cupping Bowl",
  // 北欧語の定期便・試飲会。英語の subscription / cupping session では当たらない
  "Gaveabonnement fra Kaffa på 250g", "Kaffeabonnement hos Kaffa på 250g",
  "Kaffeprovning i rosteriet", "Öppen kaffeprovning på Kaffets dag!",
  // 詰め合わせのかご。中身は豆かもしれないが、1銘柄の値段として出せない
  "TCA Hamper 001", "The Everyday Hamper",
  // 催しの予約枠
  "(RSVP by 10 Dec 2025) Jazz @ New Bahru with The Jazzlings",
  "Tasting Session: World Barista Champion", "Coffee Tasting Sessions",
  // ロゴ入りのマグ。"マグカップ" とは書かずに "ロゴマグ" で売る店がある
  "Common オリジナルロゴマグ",
  // 店が消し忘れた試験用の商品・中身のない項目
  "TEST-ADS", "TEST Rogue Wave", "Test Roast Coffee", "TEST FOR RECHARGE",
  "TEST-ZAPIER-TEMPORAL-BORRAR", "Gifts", "Gift", "Discovery", "Handle",
];

// 豆。規則を足したせいで消えては困るもの
const COFFEE = [
  // 過去に規則が当たりかけた豆（新しい語を足すときは、まずここを見る）
  "Yo La Tengo - I Can Hear the Heart Beating as One",   // 缶（can）
  "精選北歐生豆商Nordic ApproachKENYAAA MURUE肯亞AA 魯伊合作社水洗處理220克裝 淺烘焙", // 生豆
  "Costa Rica La Pacaya Cinnamon",                        // シナモン
  "COLOMBIA Santuario Project Campo Hermoso Cinnamon Strawberry",
  "Hatch - Supernova", "Manhattan - Bombe", "Nightcap Decaf", "Kenya, Gichathaini AA", // hat
  "Starburst Soda | Colombia", "DAK Lemon Spritz *Washed Filter*", "Poppy Soda", // 飲み物ではない
  "Iced Coffee Roast",                                    // アイス用の焙煎
  "Gusto - Koffiebonen", "AUGUSTO BORGES ESPRESSO / BRAZIL", // dolce gusto
  // ごく普通の豆
  "Ethiopia Haro Beddame Natural", "Brasil Fazenda Sertão Natural",
  "咖啡豆-淺烘焙 衣索比亞 西達馬 水洗G1 /200g",
  "エチオピア / ウォルカ サカロ 完熟チェリー",
  "【Seasonal Blend 2026】August | Seigaiha Blend (青海波)",
  "堅果郡王(加奶、黑咖啡百搭配方)",                          // 堅果＝風味の話
  /* 値段の両端を直したときに、危うく巻き添えにしかけた豆。
     どれも実際に一度は落ちて、規則を狭め直している。 */
  "Mwendi Wega",                                   // ケニアの水洗工場。Wega はマシンでもある
  "キッサブレンド", "コーヒーバッグ  キッサブレンド",  // "キッ・サブレ・ンド" にサブレが入っている
  "Cold Coffee Blend",                             // 冷用に焙煎した豆であって飲み物ではない
  "Kigeri - Steeped Coffee",                       // 中身はコーヒー（ドリップバッグと同じ扱い）
  "BLEND | Chicory Coffee | Medium-Dark Roast",    // インドのチコリ入りコーヒーは飲むコーヒー
  "The Scone Queen Bakes by Danielle Sepsy",       // 菓子屋との共同名義だが中身は豆
  /* 上の「店で確かめた」一覧は名前の完全一致で書いてある。
     ふつうの語として出てくる豆を巻き添えにしないことを、ここで押さえる。 */
  "Ona Coffee Blend", "Studio Blend", "Icon Espresso", "Mina Estate Natural",
  "Sage & Citrus Blend",                           // sage は風味の語でもある
  /* 雑貨を落とす語で巻き添えにしかけた豆。
     "table" は入れていない（"The Cupping Table" が消えるため）。 */
  "The Cupping Table", "The Dessert Table",
  /* 器具を落とす語で巻き添えにしかけた豆。実データで測って分かったもの。
     "filter" で消す手は使えない——この語に当たる354件はほぼ全部が
     フィルター用の焙煎で、本物の豆だった。 */
  "ETHIOPIA Yirgacheffe Xinoo FILTER", "FILTER - Kenya Kirinyaga KIANGOTHE AA",
  "Filter/Espresso - Uganda Bulambuli KIWABO Natural",
  "Spring Bloom - Filterröstung",                  // ドイツ語のフィルター焙煎
  "Moka Premium Blend",                            // moka は豆の名前にもなる
  "Rising Star Mill Seasonal Blend",               // mill が入っているだけの豆
  "Las Virginias — 2026 Cup of Excellence Honduras #4",   // Cup は COE の Cup
  "Test Kitchen Blend",                            // 大文字の TEST でなければ豆
  "Latest Harvest Ethiopia",                       // TEST を含む語を切り出さない
  "Discovery Blend",                               // 名前そのものでなければ豆
  "Gift of Ethiopia Guji Natural",                 // gift が頭に無ければ豆
];

/* 店が product_type に「コーヒー」と書いている商品（kind="c"）。
   名前からの当て推量は使わないが、形の規則は残る。 */
const SHOP_SAYS_COFFEE = [
  // 当て推量に当たっていた名前でも、店が豆だと言っているなら残る
  ["Mwendi Wega", true, "ケニアの水洗工場。Wega はマシン名でもある"],
  ["キッサブレンド", true, "キッ・サブレ・ンド にサブレが入っている"],
  ["Studio", true, "Tiong Hoe のマシンと同じ名前だが、店が豆だと言っている"],
  ["Ona", true, "Four Barrel の絵と同じ名前"],
  ["8oz Joco Mint", true, "Joco はカップの銘柄だが、店の申告が優先"],
  // 形が豆でないものは、店が何と言おうと載せない
  ["Birchwood Blend EcoPod™", false, "カプセル"],
  ["台灣精品咖啡禮盒｜冰雪白", false, "ギフト箱"],
  ["Coffee Subscription", false, "定期便"],
  ["ドリップバッグ 5個入", false, "ドリップバッグ"],
  ["Raw Green Coffee - Colombia", false, "生豆"],
  ["Espresso Machine Linea Mini", false, "マシン"],
  ["NO COFFEE NALGENE 0.5ℓ", false, "雑貨。店が何と言おうと載せない"],
  ["NO COFFEE WALLMUG SLEEK ver.2", false, "マグ"],
];

let ng = 0;
for (const name of NOT_COFFEE) {
  if (isCoffeeBean({ name })) { console.log(`✗ 豆でないのに通っている: ${name}`); ng++; }
}
for (const name of COFFEE) {
  if (!isCoffeeBean({ name })) { console.log(`✗ 豆なのに落ちている: ${name}`); ng++; }
}
for (const [name, want, why] of SHOP_SAYS_COFFEE) {
  const got = isCoffeeBean({ name, kind: "c" });
  if (got !== want) {
    console.log(`✗ 店が「コーヒー」と書いているのに ${got ? "通した" : "落とした"}: ${name}（${why}）`);
    ng++;
  }
}
if (ng) {
  console.log(`\n★ ${ng} 件おかしい。isCoffee.js に足した語が広すぎるか、狭すぎる。`);
  process.exit(1);
}
console.log(`豆でないもの ${NOT_COFFEE.length} 件・豆 ${COFFEE.length} 件`
  + `・店の申告つき ${SHOP_SAYS_COFFEE.length} 件、すべて期待どおり。`);
