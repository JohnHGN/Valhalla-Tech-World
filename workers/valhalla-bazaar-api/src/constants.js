/**
 * Valhalla Bazaar API - Constants & Configuration
 */

export const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

export const EXCLUDED_KEYWORDS = [
  "ترب", "torob", "دیجی پی", "دیجی‌پی", "digipay",
  "اسنپ پی", "اسنپ‌پی", "snapppay", "ایمالز", "emalls",
  "ازکی", "تارا", "قسط", "اقساط", "اعتباری", "بای چک", "وندار",
];

export const SOFT_GENERIC_WORDS = new Set([
  "تلفن", "صفحه", "کلید", "منبع", "تغذیه", "خرید", "قیمت",
  "فروش", "ارزان", "جدید", "مدل", "ظرفیت", "اصلی", "کالا",
]);

export const KNOWN_SHOP_DOMAINS = {
  "دیجی کالا": "https://www.digikala.com",
  "دیجی‌کالا": "https://www.digikala.com",
  "تکنولایف": "https://www.technolife.ir",
  "لیون کامپیوتر": "https://www.lioncomputer.com",
  "مقداد آی‌تی": "https://meghdadit.com",
  "اگزوگیم": "https://exo.ir",
  "فافا آی‌تی": "https://fafait.net",
  "دی‌جی‌لند": "https://dgland.com",
  "پلازا دیجیتال": "https://www.plaza.ir",
  "کال تو تک": "https://call2tech.com",
  "لودینگ پی سی": "https://loadingpc.com",
  "امیران اکسپرس": "https://amiranexp.com",
  "حامورا پی سی": "https://hamora-pc.shop",
  "ماهسوتک": "https://mahsootech.com",
  "پیکسو شیش کنسول": "https://console.pixo6.com",
  "سرزمین بازی استور": "https://sarzamineh-bazi.ir",
  "کی جی کالا": "https://kgkala.ir",
  "وی تو استور": "https://v2store.ir",
  "پی اس پرو": "https://pspro.ir",
  "آیتکو شاپ": "https://itecho.ir",
  "آیفونچی": "https://iphonechi.com",
  "سیب کالا دیجیتال": "https://sibkala.com",
  "یاشیل دیجیتال": "https://yashildigital.com",
  "گوشی لند": "https://goshiland.com",
};

export const MAX_SANE_PRICE_TOMAN = 8000000000;

export const NON_TECH_SPAM_PHRASES = [
  "نوار پرده", "سنگ راف", "اسباب بازی", "لوازم آرایشی",
  "فول صفحه", "طرح اصل", "طرح اصلی", "طرح اپل", "طرح ایفون",
  "طرح آیفون", "طرح سامسونگ", "سوپرکپی", "سوپر کپی", "سوپر فول",
  "super copy", "supercopy", "high copy", "های کپی", "درجه یک",
  "درایو نوری", "درایو دیسک", "disc drive", "کارتن خالی", "جعبه خالی",
  "برد سوخته", "اپن باکس", "اوپن باکس", "اپنباکس", "اوپنباکس", "x-inova",
];

export const NON_TECH_SPAM_WORDS_RE =
  /(^|[\s()[\]/،,.*_-])(طرح|کپی|کلون|فیک|copy|clone|fake|inova|آلبالویی|پرده|ماکت|عروسک|لگو|پازل|لباس|کفش|روسری|فرش|فرشینه|پادری|زیرقابلمه|زیربشقابی|توت\s*بگ|تیشرت|کش\s*مو|انگشتر|مسواک|فنجان|پروتئین|شلف|اجاق|زودپز|واتر\s*فلوسر|ماشین\s*اصلاح|ساعت\s*مچی|چتر|براکت|اوراقی|کارکرده|استوک|تعمیر)(?=[\s()[\]/،,.*_-]|$)/;

export const ACCESSORY_REJECT_WORDS = [
  "کاور", "بک کاور", "قاب گوشی", "قاب ", "شیلد", "بامپر",
  "ضدخش", "ضد خش", "دور لنز", "لنز دوربین", "سیلیکونی", "چرمی",
  "مگ سیف", "آکواریومی", "گلس", "محافظ", "برچسب", "استیکر", "اسکین",
  "هولدر", "استند", "پایه نگهدارنده", "پایه شارژ", "فن خنک", "خنک کننده",
  "شارژر دسته", "کیف کنسول", "کیف ", "کوله", "بند ساعت", "آداپتور خالی",
  "دکوراتیو", "دوربین جلو", "دوربین پشت", "رینگ دور", "باتری روکاری",
  "باطری", "فلت ", "ال سی دی", "کابل", "تبدیل", "مبدل", "پوستر",
  "اکسسوری", "جاکلیدی", "insert", "sticker", "case", "cover", "***",
];

export const WOO_STORES = [
  ["https://call2tech.com", "کال تو تک", "فروشگاه کال تو تک"],
  ["https://loadingpc.com", "لودینگ پی‌سی", "تهران · تخصصی سخت‌افزار"],
  ["https://amiranexp.com", "امیران اکسپرس", "تهران · موبایل و تبلت"],
  ["https://hamora-pc.shop", "حامورا پی‌سی", "قطعات سخت‌افزار PC"],
  ["https://ifatechno.com", "ایفا تکنو", "فروشگاه آنلاین ایفا تکنو"],
  ["https://console.pixo6.com", "پیکسو شیش کنسول", "تخصصی کنسول و گیمینگ"],
  ["https://gameshopir.com", "گیم شاپ آی آر", "تهران · گیمینگ و کنسول"],
  ["https://aressystem.ir", "آرس سیستم", "سخت‌افزار و سیستم گیمینگ"],
  ["https://pckosar.com", "کامپیوتر کوثر", "فروشگاه کامپیوتر کوثر"],
  ["https://www.centercomputer.ir", "سنتر کامپیوتر", "تهران · قطعات کامپیوتر"],
  ["https://www.pardisstore.com", "پردیس استور", "فروشگاه دیجیتال پردیس استور"],
  ["https://yashildigital.com", "یاشیل دیجیتال", "موبایل و کالای دیجیتال"],
  ["https://sistanalaptop.ir", "لپ تاپ سیستانا", "لپ‌تاپ و سخت‌افزار"],
  ["https://novatekkala.com", "نواتک کالا", "سخت‌افزار و تجهیزات IT"],
  ["https://zamanit.ir", "زمان آی تی", "فروشگاه تخصصی زمان آی‌تی"],
  ["https://www.zonetel.co", "زون تل شاپ", "موبایل و گجت زون‌تل"],
  ["https://sele.shop", "سله شاپ", "فروشگاه آنلاین سله‌شاپ"],
  ["https://janebilaptop.com", "جانبی لپ تاپ", "قطعات و تجهیزات لپ‌تاپ"],
  ["https://irluxory.ir", "لوکسری", "فروشگاه کالای دیجیتال لوکسری"],
  ["https://afraa.shop", "افراشاپ", "فروشگاه آنلاین افراشاپ"],
  ["https://atlasdigi.ir", "اطلس دیجی", "فروشگاه تخصصی اطلس دیجی"],
  ["https://samanpc.com", "سامان پیسی", "تخصصی سخت‌افزار سامان پی‌سی"],
  ["https://mehreganit.com", "مهرگان آی تی", "فروشگاه سخت‌افزار مهرگان آی‌تی"],
  ["https://igamer.ir", "آی گیمر", "فروشگاه تخصصی کنسول آی‌گیمر"],
  ["https://pakhshshop.com", "پخش کالای مرکزی", "تامین کالا و موبایل"],
  ["https://negar-system.com", "نگارسیستم لامرد", "فروشگاه تخصصی کامپیوتر"],
  ["https://kgkala.ir", "کی جی کالا", "فروشگاه آنلاین کی‌جی‌کالا"],
  ["https://mrapplew.ir", "مستر اپل دات آی آر", "تخصصی محصولات اپل"],
  ["https://teknophone.ir", "تکنو فون", "فروشگاه موبایل تکنوفون"],
  ["https://goshiland.com", "گوشی لند", "فروشگاه تخصصی موبایل گوشی‌لند"],
  ["https://bartardigital.com", "برتر دیجیتال", "تهران · موبایل و لپ‌تاپ"],
  ["https://darsoo.com", "دارسو", "فروشگاه موبایل و تبلت دارسو"],
  ["https://sibkala.com", "سیب کالا دیجیتال", "تخصصی محصولات اپل"],
  ["https://sarzamineh-bazi.ir", "سرزمین بازی استور", "تخصصی کنسول و گیمینگ"],
  ["https://persiansystemalborz.ir", "پرشین سیستم البرز", "تهران و کرج · سخت‌افزار و لپ‌تاپ"],
  ["https://shahrecomputer.com", "شهر کامپیوتر", "قطعات و سیستم گیمینگ"],
];

export const AVAMOVIE_FALLBACKS = [
  "assets/avamovie/slide-thriller.jpg",
  "assets/avamovie/slide-action.jpg",
  "assets/avamovie/slide-scifi.jpg",
  "assets/avamovie/slide-epic.jpg",
  "assets/avamovie/slide-drama.jpg",
];

export const FARSISAZ_FALLBACKS = [
  "assets/artbooks/01-god-of-war-ragnarok.jpg",
  "assets/artbooks/02-cyberpunk-2077.jpg",
  "assets/artbooks/05-the-witcher.jpg",
  "assets/artbooks/03-elden-ring.jpg",
  "assets/artbooks/07-ac-valhalla.jpg",
];

export const FARSISAZ_QUOTES = {
  "grand-theft-auto-vi": {
    tabLabel: "GTA VI",
    speaker: "LUCIA · GRAND THEFT AUTO VI",
    en: '"The only way we get through this is by sticking together."',
    fa: "«تنها راهی که از این وضعیت بیرون بیاییم این است که پشت هم بایستیم.»",
  },
  "zero-parades-for-dead-spies": {
    tabLabel: "Zero Parades",
    speaker: "HERSHEL · ZERO PARADES",
    en: '"The hardest mission is facing the past that never lets you go."',
    fa: "«سخت‌ترین مأموریت، روبه‌رو شدن با گذشته‌ای است که هنوز رهایت نمی‌کند.»",
  },
  "metro-exodus": {
    tabLabel: "Metro Exodus",
    speaker: "ARTYOM · METRO EXODUS",
    en: '"If not us, then who?"',
    fa: "«اگر ما برای آینده نجنگیم، پس چه کسی می‌جنگد؟»",
  },
  "asassins-creed-origins": {
    tabLabel: "AC Origins",
    speaker: "BAYEK · ASSASSIN'S CREED ORIGINS",
    en: '"Sleep? I never sleep. I just wait in the shadows."',
    fa: "«خواب؟ من هرگز نمی‌خوابم؛ فقط در میان سایه‌ها منتظر می‌مانم.»",
  },
  "ace-combat-8-wings-of-theve": {
    tabLabel: "Ace Combat 8",
    speaker: "PILOT · ACE COMBAT 8",
    en: '"When the sky falls, only one wing can reclaim it."',
    fa: "«وقتی آسمان سقوط می‌کند، فقط یک خلبان می‌تواند دوباره آن را پس بگیرد.»",
  },
  "asassins-creed-unity": {
    tabLabel: "AC Unity",
    speaker: "ARNO DORIAN · ASSASSIN'S CREED UNITY",
    en: '"Everything we do, everything we are, begins and ends with us."',
    fa: "«هر کاری که می‌کنیم و هرچه هستیم، با خود ما آغاز می‌شود و به پایان می‌رسد.»",
  },
  "walking-dead-the-telltale-definitive-series": {
    tabLabel: "The Walking Dead",
    speaker: "CLEMENTINE · THE WALKING DEAD",
    en: '"Keep moving forward. That is how we survive."',
    fa: "«فقط به حرکت ادامه بده؛ این تنها راه زنده ماندن ماست.»",
  },
  "dark-souls-2": {
    tabLabel: "Dark Souls II",
    speaker: "EMERALD HERALD · DARK SOULS II",
    en: '"Bearer of the curse, seek souls. Larger, more powerful souls."',
    fa: "«ای حامل نفرین، در پی ارواح نیرومندتر از دل تاریکی بگذر.»",
  },
  "dark-souls-3": {
    tabLabel: "Dark Souls III",
    speaker: "FIRE KEEPER · DARK SOULS III",
    en: '"Ashen One, hearest thou my voice still?"',
    fa: "«ای خاکستر برگزیده، آیا هنوز صدای مرا می‌شنوی؟»",
  },
  "fatal-frame-ii-crimson-butterfly-remake": {
    tabLabel: "Fatal Frame II",
    speaker: "MIO AMAKURA · FATAL FRAME II",
    en: '"Look through the lens, before the shadows claim us."',
    fa: "«از پشت لنز نگاه کن، پیش از آنکه سایه‌ها ما را در خود ببلعند.»",
  },
  "wolf-among-us-remastered": {
    tabLabel: "Wolf Among Us",
    speaker: "BIGBY WOLF · THE WOLF AMONG US",
    en: '"Every fable has a secret hiding in plain sight."',
    fa: "«پشت هر افسانه، رازی پنهان شده که هیچ‌کس جرات گفتنش را ندارد.»",
  },
  "phantom-blade-zero": {
    tabLabel: "Phantom Blade 0",
    speaker: "SOUL · PHANTOM BLADE ZERO",
    en: '"Sixty-six days remain before the blade finds truth."',
    fa: "«تنها شصت‌و‌شش روز فرصت داری تا حقیقت را با لبهٔ شمشیر پیدا کنی.»",
  },
  "sekiro-shadows-die-twice": {
    tabLabel: "Sekiro",
    speaker: "WOLF · SEKIRO: SHADOWS DIE TWICE",
    en: '"Hesitation is defeat."',
    fa: "«درنگ کردن، به معنای شکست است.»",
  },
  "god-of-war-ragnarok": {
    tabLabel: "God of War",
    speaker: "KRATOS · GOD OF WAR RAGNARÖK",
    en: '"Death can have me, when it earns me."',
    fa: "«مرگ زمانی سراغ من می‌آید که لیاقتش را داشته باشد.»",
  },
  "elden-ring": {
    tabLabel: "Elden Ring",
    speaker: "MELINA · ELDEN RING",
    en: '"I offer you an accord, Tarnished."',
    fa: "«من به تو یک پیمان پیشنهاد می‌دهم، ای تارنیشد.»",
  },
};

export const NEWS_SOURCES_TECH = [
  { id: "zoomit", name: "زومیت", language: "fa", homepage: "https://www.zoomit.ir/", feeds: ["https://www.zoomit.ir/feed/"], priority: 10, defaultCategory: "gadgets", exclude: ["خودرو", "قیمت ماشین", "کوییک", "شاهین", "پژو", "تیگو", "فیدلیتی", "وام", "طلا و سکه"] },
  { id: "digiato", name: "دیجیاتو", language: "fa", homepage: "https://digiato.com/", feeds: ["https://digiato.com/feed"], priority: 10, defaultCategory: "ai", exclude: ["قیمت خودرو", "سایپا", "ایران‌خودرو", "کوییک", "سدان", "شاسی‌بلند"] },
  { id: "sakhtafzarmag", name: "سخت‌افزار مگ", language: "fa", homepage: "https://www.sakhtafzarmag.com/", feeds: ["https://www.sakhtafzarmag.com/feed/"], priority: 9, defaultCategory: "hardware" },
  { id: "gadgetnews", name: "گجت‌نیوز", language: "fa", homepage: "https://gadgetnews.net/", feeds: ["https://gadgetnews.net/category/technology/feed/"], priority: 8, defaultCategory: "gadgets", exclude: ["خودرو", "جک", "ایران‌خودرو", "سایپا"] },
  { id: "peivast", name: "پیوست", language: "fa", homepage: "https://peivast.com/", feeds: ["https://peivast.com/feed/"], priority: 8, defaultCategory: "software" },
  { id: "the-verge", name: "The Verge", language: "en", homepage: "https://www.theverge.com/", feeds: ["https://www.theverge.com/rss/index.xml"], priority: 10, defaultCategory: "gadgets" },
  { id: "techcrunch", name: "TechCrunch", language: "en", homepage: "https://techcrunch.com/", feeds: ["https://techcrunch.com/feed/"], priority: 10, defaultCategory: "ai" },
  { id: "videocardz", name: "VideoCardz", language: "en", homepage: "https://videocardz.com/", feeds: ["https://videocardz.com/rss-feed"], priority: 10, defaultCategory: "hardware" },
  { id: "wccftech", name: "Wccftech", language: "en", homepage: "https://wccftech.com/", feeds: ["https://wccftech.com/feed/"], priority: 9, defaultCategory: "hardware" },
  { id: "toms-hardware", name: "Tom's Hardware", language: "en", homepage: "https://www.tomshardware.com/", feeds: ["https://www.tomshardware.com/feeds/all"], priority: 9, defaultCategory: "hardware" },
  { id: "ars-technica", name: "Ars Technica", language: "en", homepage: "https://arstechnica.com/", feeds: ["https://feeds.arstechnica.com/arstechnica/index"], priority: 9, defaultCategory: "hardware" },
  { id: "9to5mac", name: "9to5Mac", language: "en", homepage: "https://9to5mac.com/", feeds: ["https://9to5mac.com/feed/"], priority: 9, defaultCategory: "gadgets" },
  { id: "9to5google", name: "9to5Google", language: "en", homepage: "https://9to5google.com/", feeds: ["https://9to5google.com/feed/"], priority: 9, defaultCategory: "gadgets" },
  { id: "macrumors", name: "MacRumors", language: "en", homepage: "https://www.macrumors.com/", feeds: ["https://feeds.macrumors.com/MacRumors-All"], priority: 8, defaultCategory: "gadgets" },
  { id: "bleepingcomputer", name: "BleepingComputer", language: "en", homepage: "https://www.bleepingcomputer.com/", feeds: ["https://www.bleepingcomputer.com/feed/"], priority: 9, defaultCategory: "software" },
  { id: "wired", name: "Wired", language: "en", homepage: "https://www.wired.com/", feeds: ["https://www.wired.com/feed/rss"], priority: 9, defaultCategory: "software" },
  { id: "engadget", name: "Engadget", language: "en", homepage: "https://www.engadget.com/", feeds: ["https://www.engadget.com/rss.xml"], priority: 8, defaultCategory: "gadgets" },
  { id: "cnet", name: "CNET", language: "en", homepage: "https://www.cnet.com/", feeds: ["https://www.cnet.com/rss/news/"], priority: 8, defaultCategory: "gadgets" },
  { id: "techradar", name: "TechRadar", language: "en", homepage: "https://www.techradar.com/", feeds: ["https://www.techradar.com/feeds/all"], priority: 8, defaultCategory: "gadgets" },
  { id: "mit-tech-review", name: "MIT Technology Review", language: "en", homepage: "https://www.technologyreview.com/", feeds: ["https://www.technologyreview.com/feed/"], priority: 10, defaultCategory: "ai" },
  { id: "phoronix", name: "Phoronix", language: "en", homepage: "https://www.phoronix.com/", feeds: ["https://www.phoronix.com/rss.php"], priority: 8, defaultCategory: "software" },
];

export const NEWS_SOURCES_GAMING = [
  { id: "zoomg", name: "زومجی", language: "fa", homepage: "https://www.zoomg.ir/", feeds: ["https://www.zoomg.ir/feed/"], priority: 10, defaultCategory: "releases", exclude: ["باکس آفیس", "فروش فیلم", "گیشه", "فیلم سینمایی", "سریال تلویزیونی"] },
  { id: "vigiato", name: "ویجیاتو", language: "fa", homepage: "https://vigiato.net/", feeds: ["https://vigiato.net/feed"], priority: 10, defaultCategory: "releases", require: ["بازی", "گیم", "پلی‌استیشن", "پلی استیشن", "ایکس‌باکس", "نینتندو", "استیم", "راک‌استار", "یوبی‌سافت", "گرافیک", "تریلر", "game", "ps5", "xbox", "steam", "gta", "witcher", "pc"] },
  { id: "gamefa", name: "گیمفا", language: "fa", homepage: "https://gamefa.com/", feeds: ["https://gamefa.com/feed/"], priority: 9, defaultCategory: "industry", require: ["بازی", "گیم", "پلی‌استیشن", "ایکس‌باکس", "نینتندو", "استیم", "تریلر", "سونی", "مایکروسافت", "یوبی‌سافت", "راک‌استار", "game", "ps5", "xbox", "gta", "pc"] },
  { id: "bazicenter", name: "بازی‌سنتر", language: "fa", homepage: "https://www.bazicenter.com/", feeds: ["https://www.bazicenter.com/feed/"], priority: 9, defaultCategory: "pc" },
  { id: "ign", name: "IGN", language: "en", homepage: "https://www.ign.com/", feeds: ["https://feeds.ign.com/ign/games-all", "https://feeds.ign.com/ign/all"], priority: 10, defaultCategory: "releases" },
  { id: "gamespot", name: "GameSpot", language: "en", homepage: "https://www.gamespot.com/", feeds: ["https://www.gamespot.com/feeds/game-news/"], priority: 9, defaultCategory: "releases" },
  { id: "pc-gamer", name: "PC Gamer", language: "en", homepage: "https://www.pcgamer.com/", feeds: ["https://www.pcgamer.com/feeds.xml", "https://www.pcgamer.com/rss/"], priority: 10, defaultCategory: "pc" },
  { id: "eurogamer", name: "Eurogamer", language: "en", homepage: "https://www.eurogamer.net/", feeds: ["https://www.eurogamer.net/feed/news", "https://www.eurogamer.net/feed"], priority: 9, defaultCategory: "industry" },
  { id: "vgc", name: "VGC", language: "en", homepage: "https://www.videogameschronicle.com/", feeds: ["https://www.videogameschronicle.com/feed/"], priority: 10, defaultCategory: "industry" },
  { id: "insider-gaming", name: "Insider Gaming", language: "en", homepage: "https://insider-gaming.com/", feeds: ["https://insider-gaming.com/feed/"], priority: 10, defaultCategory: "industry" },
  { id: "dsogaming", name: "DSOGaming", language: "en", homepage: "https://www.dsogaming.com/", feeds: ["https://www.dsogaming.com/feed/"], priority: 9, defaultCategory: "pc" },
  { id: "vg247", name: "VG247", language: "en", homepage: "https://www.vg247.com/", feeds: ["https://www.vg247.com/feed"], priority: 9, defaultCategory: "releases" },
  { id: "gematsu", name: "Gematsu", language: "en", homepage: "https://www.gematsu.com/", feeds: ["https://www.gematsu.com/feed"], priority: 9, defaultCategory: "console" },
  { id: "nintendolife", name: "Nintendo Life", language: "en", homepage: "https://www.nintendolife.com/", feeds: ["https://www.nintendolife.com/feeds/latest"], priority: 9, defaultCategory: "console" },
  { id: "pushsquare", name: "Push Square", language: "en", homepage: "https://www.pushsquare.com/", feeds: ["https://www.pushsquare.com/feeds/latest"], priority: 9, defaultCategory: "console" },
  { id: "purexbox", name: "Pure Xbox", language: "en", homepage: "https://www.purexbox.com/", feeds: ["https://www.purexbox.com/feeds/latest"], priority: 9, defaultCategory: "console" },
  { id: "polygon", name: "Polygon", language: "en", homepage: "https://www.polygon.com/", feeds: ["https://www.polygon.com/rss/index.xml"], priority: 8, defaultCategory: "releases" },
  { id: "gamesradar", name: "GamesRadar+", language: "en", homepage: "https://www.gamesradar.com/", feeds: ["https://www.gamesradar.com/feeds/articletype/news/", "https://www.gamesradar.com/feeds.xml"], priority: 8, defaultCategory: "releases" },
  { id: "kotaku", name: "Kotaku", language: "en", homepage: "https://kotaku.com/", feeds: ["https://kotaku.com/rss"], priority: 8, defaultCategory: "industry" },
  { id: "rock-paper-shotgun", name: "Rock Paper Shotgun", language: "en", homepage: "https://www.rockpapershotgun.com/", feeds: ["https://www.rockpapershotgun.com/feed"], priority: 9, defaultCategory: "pc" },
];

export const TECH_CATS = { ai: "هوش مصنوعی", hardware: "سخت‌افزار و تراشه", gadgets: "گجت و موبایل", software: "نرم‌افزار و امنیت" };
export const GAMING_CATS = { pc: "PC و استیم", console: "کنسول و انحصاری‌ها", releases: "معرفی و تریلر", industry: "استودیوها و صنعت" };

export const WORKER_VERSION = "2026-12-17-v2";

// Re-export utility functions that are defined in utils.js
export { hasPersian, cleanHtml, parseDate, canonicalUrl, normalizeTitle, jaccard, classifyCategory, slugToTitleEn, firstFaHook, scoreRelevance, tokenMatchesTitle, buildClusterKey, buildBasalamQueries } from "./utils.js";