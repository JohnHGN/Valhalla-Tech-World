/**
 * Valhalla Bazaar Live Multi-Store Search & Price Comparison Worker (v6)
 * Aggregates Torob-scale live seller listings + direct Iranian online stores:
 *   - Torob Open Product & All-Sellers Index (api.torob.com/v4) + on-demand /go resolver
 *   - Technolife (technolife.ir)
 *   - Basalam multi-vendor shops (search.basalam.com, multi-page)
 *   - ExoGame (exo.ir)
 *   - FafaIT (fafait.net)
 *   - Direct WooCommerce partners (call2tech.com, loadingpc.com, amiranexp.com, hamora-pc.shop)
 */

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const EXCLUDED_KEYWORDS = [
  "ترب",
  "torob",
  "دیجی پی",
  "دیجی‌پی",
  "digipay",
  "اسنپ پی",
  "اسنپ‌پی",
  "snapppay",
  "ایمالز",
  "emalls",
  "ازکی",
  "تارا",
  "قسط",
  "اقساط",
  "اعتباری",
  "بای چک",
  "وندار",
];

const SOFT_GENERIC_WORDS = new Set([
  "تلفن",
  "صفحه",
  "کلید",
  "منبع",
  "تغذیه",
  "خرید",
  "قیمت",
  "فروش",
  "ارزان",
  "جدید",
  "مدل",
  "ظرفیت",
  "اصلی",
  "کالا",
]);

const KNOWN_SHOP_DOMAINS = {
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

const MAX_SANE_PRICE_TOMAN = 8000000000;

const NON_TECH_SPAM_PHRASES = [
  "نوار پرده",
  "سنگ راف",
  "اسباب بازی",
  "لوازم آرایشی",
  "فول صفحه",
  "طرح اصل",
  "طرح اصلی",
  "طرح اپل",
  "طرح ایفون",
  "طرح آیفون",
  "طرح سامسونگ",
  "سوپرکپی",
  "سوپر کپی",
  "سوپر فول",
  "super copy",
  "supercopy",
  "high copy",
  "های کپی",
  "درجه یک",
  "درایو نوری",
  "درایو دیسک",
  "disc drive",
  "کارتن خالی",
  "جعبه خالی",
  "برد سوخته",
  "اپن باکس",
  "اوپن باکس",
  "اپنباکس",
  "اوپنباکس",
  "x-inova",
];

const NON_TECH_SPAM_WORDS_RE =
  /(^|[\s()[\]/،,.*_-])(طرح|کپی|کلون|فیک|copy|clone|fake|inova|آلبالویی|پرده|ماکت|عروسک|لگو|پازل|لباس|کفش|روسری|فرش|فرشینه|پادری|زیرقابلمه|زیربشقابی|توت\s*بگ|تیشرت|کش\s*مو|انگشتر|مسواک|فنجان|پروتئین|شلف|اجاق|زودپز|واتر\s*فلوسر|ماشین\s*اصلاح|ساعت\s*مچی|چتر|براکت|اوراقی|کارکرده|استوک|تعمیر)(?=[\s()[\]/،,.*_-]|$)/;

const ACCESSORY_REJECT_WORDS = [
  "کاور",
  "بک کاور",
  "قاب گوشی",
  "قاب ",
  "شیلد",
  "بامپر",
  "ضدخش",
  "ضد خش",
  "دور لنز",
  "لنز دوربین",
  "سیلیکونی",
  "چرمی",
  "مگ سیف",
  "آکواریومی",
  "گلس",
  "محافظ",
  "برچسب",
  "استیکر",
  "اسکین",
  "هولدر",
  "استند",
  "پایه نگهدارنده",
  "پایه شارژ",
  "فن خنک",
  "خنک کننده",
  "شارژر دسته",
  "کیف کنسول",
  "کیف ",
  "کوله",
  "بند ساعت",
  "آداپتور خالی",
  "دکوراتیو",
  "دوربین جلو",
  "دوربین پشت",
  "رینگ دور",
  "باتری روکاری",
  "باطری",
  "فلت ",
  "ال سی دی",
  "کابل",
  "تبدیل",
  "مبدل",
  "پوستر",
  "اکسسوری",
  "جاکلیدی",
  "insert",
  "sticker",
  "case",
  "cover",
  "***",
];

const WOO_STORES = [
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

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
    ...extra,
  };
}

function jsonResponse(payload, status = 200, maxAge = 180) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(
      status === 200
        ? { "Cache-Control": `public, max-age=${maxAge}` }
        : { "Cache-Control": "no-store" }
    ),
  });
}

function toAsciiDigits(str) {
  return String(str || "")
    .replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)));
}

function normalizeBilingual(str) {
  return toAsciiDigits(str)
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[يی]/g, "ی")
    .replace(/[كک]/g, "ک")
    .replace(/[\u200c\u200f]+/g, " ")
    .replace(/[.\u2026_+|]+/g, " ")
    .toLowerCase()
    .replace(/پلی\s*استیشن\s*5|پی\s*اس\s*5|playstation\s*5/g, "ps5")
    .replace(/پلی\s*استیشن\s*4|پی\s*اس\s*4|playstation\s*4/g, "ps4")
    .replace(/ایکس\s*باکس/g, "xbox")
    .replace(/[آا]یفون/g, "iphone")
    .replace(/سامسونگ/g, "samsung")
    .replace(/گلکسی/g, "galaxy")
    .replace(/شیائومی/g, "xiaomi")
    .replace(/ایسوس/g, "asus")
    .replace(/لنوو/g, "lenovo")
    .replace(/مک\s*بوک/g, "macbook")
    .replace(/لپ\s*تاپ|لپتاپ/g, "لپتاپ")
    .replace(/مادربورد/g, "مادربرد")
    .replace(/پرو\s*مکس|پرومکس/g, " pro max ")
    .replace(/اسلیم/g, "slim")
    .replace(/استاندارد|دیسک\s*خور/g, "standard")
    .replace(/دیجیتال/g, "digital")
    .replace(/(^|\s)پرو(?=\s|$)/g, "$1pro")
    .replace(/اولترا|الترا/g, "ultra")
    .replace(/مکس/g, "max")
    .replace(/ایرپاد/g, "airpods")
    .replace(/\bموس\b/g, "ماوس")
    .replace(/اس\s*اس\s*دی/g, "ssd")
    .replace(/\s+/g, " ")
    .trim();
}

function hasExcludedWord(str) {
  const norm = normalizeBilingual(str);
  return EXCLUDED_KEYWORDS.some((kw) => norm.includes(normalizeBilingual(kw)));
}

function decodeHtmlEntities(s) {
  if (!s) return "";
  return String(s)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<![\s\S]*?>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&hellip;/g, "…")
    .replace(/&#8230;/g, "…")
    .replace(/&mdash;/g, "—")
    .replace(/&#8212;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&#8211;/g, "–")
    .replace(/&lsquo;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&#8220;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&bull;/g, "•")
    .replace(/&#8226;/g, "•")
    .replace(/&copy;/g, "©")
    .replace(/&#169;/g, "©")
    .replace(/&reg;/g, "®")
    .replace(/&#174;/g, "®")
    .replace(/&trade;/g, "™")
    .replace(/&#8482;/g, "™")
    .replace(/&lt;/g, "<")
    .replace(/&#60;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#62;/g, ">")
    .replace(/&#160;/g, " ")
    .replace(/&#173;/g, "")
    .replace(/&#(\d+);/g, (_, d) => {
      const n = Number(d);
      return n >= 0x10000 || n < 0 ? "" : String.fromCharCode(n);
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => {
      const n = parseInt(h, 16);
      return n >= 0x10000 || n < 0 ? "" : String.fromCharCode(n);
    })
    .replace(/\s+/g, " ")
    .trim();
}

function canonicalShopName(name) {
  const s = String(name || "").trim();
  if (s === "اگزو گیم" || s === "فروشگاه اگزو گیم") return "اگزوگیم";
  if (s === "تکنو لایف") return "تکنولایف";
  if (s === "دیجی کالا") return "دیجی‌کالا";
  if (s === "فافا آی تی") return "فافا آی‌تی";
  return s;
}

async function fetchWithTimeout(url, opts = {}, ms = 6500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      ...opts,
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept: "application/json, text/html;q=0.9, */*;q=0.8",
        ...(opts.headers || {}),
      },
    });
  } finally {
    clearTimeout(id);
  }
}

function normalizeStoreQuery(query) {
  return toAsciiDigits(query)
    .replace(/[\u064B-\u065F\u0670\u200c\u200f]+/g, " ")
    .replace(/[يی]/g, "ی")
    .replace(/[كک]/g, "ک")
    .replace(/(^|\s)ایفون(?=\s|$)/g, "$1آیفون")
    .replace(/پرومکس/g, "پرو مکس")
    .replace(/\s+/g, " ")
    .trim();
}

async function searchTechnolife(query) {
  try {
    const shortQ = normalizeStoreQuery(query).split(/\s+/).slice(0, 5).join(" ");
    const u = `https://www.technolife.ir/product/list/search?keywords=${encodeURIComponent(shortQ)}`;
    const res = await fetchWithTimeout(u, {}, 6500);
    if (!res.ok) return [];
    const html = await res.text();
    const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return [];
    const nd = JSON.parse(m[1]);
    const queries = nd?.props?.pageProps?.dehydratedState?.queries || [];
    const out = [];
    for (const q of queries) {
      const pages = q?.state?.data?.pages;
      if (!Array.isArray(pages)) continue;
      for (const pg of pages) {
        for (const it of pg?.results || []) {
          if (!it?.available) continue;
          const price = Number(it.discounted_price || it.normal_price || 0);
          if (price < 50000) continue;
          const title = String(it.name || "").trim();
          const code = String(it.code || "").replace("TLP-", "").trim();
          const slug = encodeURIComponent(title.replace(/\s+/g, "-").slice(0, 58));
          const url = code ? `https://www.technolife.ir/product-${code}/${slug}` : u;
          const image = it.image
            ? it.image.startsWith("http")
              ? it.image
              : `https://www.technolife.ir${it.image}`
            : "";
          out.push({
            storeName: "تکنولایف",
            city: "تهران · ارسال سراسری",
            title,
            priceToman: price,
            warranty: "گارانتی رسمی + تضمین اصالت تکنولایف",
            image,
            url,
            source: "technolife",
            trustedRetail: true,
          });
          if (out.length >= 40) return out;
        }
      }
    }
    if (torobMeta) out._torobMeta = torobMeta;
    return out;
  } catch {
    return [];
  }
}

async function searchBasalam(query, page = 0) {
  try {
    const from = page * 48;
    const u = `https://search.basalam.com/ai-engine/api/v2.0/product/search?q=${encodeURIComponent(query)}&from=${from}&size=48`;
    const res = await fetchWithTimeout(u, {}, 6500);
    if (!res.ok) return [];
    const data = await res.json();
    const products = Array.isArray(data?.products) ? data.products : [];
    const out = [];
    for (const it of products) {
      if (it?.IsAvailable === false || it?.IsSaleable === false) continue;
      const rial = Number(it?.price || 0);
      const price = Math.round(rial / 10);
      if (price < 50000) continue;
      const vendorName = canonicalShopName(it?.vendor?.name || "");
      if (!vendorName || hasExcludedWord(vendorName)) continue;
      const city = String(it?.vendor?.owner?.city || "").trim();
      const title = String(it?.name || "").trim();
      const slug = it?.vendor?.identifier || "";
      const pid = it?.id || "";
      const url = slug && pid ? `https://basalam.com/${slug}/product/${pid}` : `https://basalam.com/p/${pid}`;
      out.push({
        storeName: vendorName,
        city: city ? `فروشگاه مستقیم · ${city}` : "فروشگاه مستقیم",
        title,
        priceToman: price,
        warranty: city ? `ارسال از ${city} · تضمین تحویل` : "ارسال مستقیم فروشگاه",
        image: it?.photo?.MEDIUM || it?.photo?.SMALL || "",
        url,
        source: "basalam",
        trustedRetail: false,
      });
    }
    return out;
  } catch {
    return [];
  }
}

function stripTrackingParams(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    for (const k of [...parsed.searchParams.keys()]) {
      const low = k.toLowerCase();
      if (low.startsWith("utm_") || low.startsWith("torob") || low === "ref" || low === "source") {
        parsed.searchParams.delete(k);
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

async function resolveTorobRedirectUrl(redirectUrl) {
  try {
    const res = await fetchWithTimeout(
      redirectUrl,
      {
        headers: {
          "Accept-Language": "fa-IR,fa;q=0.9,en-US;q=0.8",
        },
        redirect: "manual",
      },
      4500
    );
    const locHeader = res.headers.get("location");
    if (locHeader && locHeader.startsWith("http") && !locHeader.includes("torob.com")) {
      return stripTrackingParams(locHeader);
    }
    if (!res.ok) return "";
    const rawHtml = await res.text();
    const decoded = decodeHtmlEntities(
      rawHtml
        .replace(/\\u002D/g, "-")
        .replace(/\\u0026/g, "&")
        .replace(/\\u003D/g, "=")
        .replace(/\\u002F/g, "/")
    );
    const jsMatch = decoded.match(/window\.location\.replace\(["'](https?:\/\/[^"']+)["']\)/i);
    if (jsMatch?.[1] && !jsMatch[1].includes("torob.com")) {
      return stripTrackingParams(jsMatch[1]);
    }
    const hrefMatch = decoded.match(/id="noscript"[\s\S]*?href=["'](https?:\/\/[^"']+)["']/i);
    if (hrefMatch?.[1] && !hrefMatch[1].includes("torob.com")) {
      return stripTrackingParams(hrefMatch[1]);
    }
    return "";
  } catch {
    return "";
  }
}

async function searchTorob(query, page = 0, workerOrigin = "") {
  try {
    const u = `https://api.torob.com/v4/base-product/search/?q=${encodeURIComponent(query)}&page=${page}`;
    const res = await fetchWithTimeout(u, {}, 6500);
    if (!res.ok) return [];
    const data = await res.json();
    const results = Array.isArray(data?.results) ? data.results : [];

    // برگزیدن حداکثر ۶ محصول غیرتبلیغاتی و مرتبط‌تر برای گردآوری تمام فروشندگان
    const cands = results
      .filter((c) => c && !c.is_adv && c.more_info_url)
      .map((c) => ({
        cand: c,
        titleCombo: `${c.name1 || ""} ${c.name2 || ""}`.trim(),
        score: scoreRelevance(`${c.name1 || ""} ${c.name2 || ""}`, query),
      }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    const targetCands =
      cands.length > 0
        ? cands
        : results
            .filter((c) => c && !c.is_adv && c.more_info_url)
            .slice(0, 3)
            .map((c) => ({ cand: c, titleCombo: `${c.name1 || ""} ${c.name2 || ""}`.trim(), score: 20 }));

    const details = await Promise.all(
      targetCands.map(async (item) => {
        try {
          const r = await fetchWithTimeout(item.cand.more_info_url, {}, 6500);
          if (!r.ok) return null;
          const d = await r.json();
          return { ...item, detail: d };
        } catch {
          return null;
        }
      })
    );

    const out = [];
    const torobCands = details.filter((p) => p?.detail).map((p) => p.cand);
    const primaryTorob = torobCands[0] || results.find((c) => c && !c.is_adv);
    const torobMeta = primaryTorob
      ? {
          url: primaryTorob.web_url
            ? primaryTorob.web_url.startsWith("http")
              ? primaryTorob.web_url
              : `https://torob.com${primaryTorob.web_url}`
            : `https://torob.com/search/?query=${encodeURIComponent(query)}`,
          minPriceToman: Math.round(Number(primaryTorob.price || 0)),
          maxPriceToman: Math.round(Number(primaryTorob.price_max || primaryTorob.price || 0)),
          sellerCount: Number(primaryTorob.shop_num || 0),
        }
      : null;

    for (const pack of details) {
      if (!pack?.detail) continue;
      const baseTitle = pack.titleCombo || pack.detail.name1 || query;
      const clusterId = String(pack.cand.random_key || buildClusterKey(baseTitle));
      const baseImg = pack.detail.image_url || pack.cand.image_url || "";
      const rawOffers = pack.detail?.products_info?.result || [];
      for (const off of rawOffers) {
        if (!off?.availability) continue;
        const price = Math.round(Number(off.price || 0));
        if (price < 50000) continue;
        const rawShop = canonicalShopName(off.shop_name || "");
        if (!rawShop || hasExcludedWord(rawShop)) continue;
        const offTitle = String(off.name1 || baseTitle).trim();
        if (hasExcludedWord(offTitle)) continue;
        const rawRedir = String(off.page_url || "").trim();
        if (!rawRedir) continue;

        const city = String(off.shop_name2 || off.shop_city || "").trim();
        const guar = String(off?.guarantee_info?.name || "").trim();
        const warrantyLabel = [guar || offTitle.slice(0, 54), city].filter(Boolean).join(" · ");
        const goUrl = workerOrigin
          ? `${workerOrigin}/go?u=${encodeURIComponent(rawRedir)}&store=${encodeURIComponent(rawShop)}&q=${encodeURIComponent(offTitle.slice(0, 80))}`
          : rawRedir;

        out.push({
          storeName: rawShop,
          city: city || "فروشگاه معتبر ایران",
          title: offTitle,
          baseTitle,
          clusterKey: `torob-${clusterId}`,
          priceToman: price,
          warranty: warrantyLabel || "گارانتی فروشنده",
          image: baseImg,
          url: goUrl,
          source: "torob-agg",
          trustedRetail: !off.is_filtered_by_bnpl && !off.installment,
          _torobBaseScore: pack.score,
        });
      }
    }
    if (torobMeta) out._torobMeta = torobMeta;
    return out;
  } catch {
    return [];
  }
}

async function searchExoGame(query) {
  try {
    const shortQ = normalizeStoreQuery(query).split(/\s+/).slice(0, 4).join(" ");
    const u = `https://exo.ir/index.php?route=product/search&search=${encodeURIComponent(shortQ)}`;
    const res = await fetchWithTimeout(u, {}, 6000);
    if (!res.ok) return [];
    const html = await res.text();
    if (!html.includes("carousel-product")) return [];
    const blocks = html.split("carousel-product").slice(1, 12);
    const out = [];
    for (const blk of blocks) {
      const ml = blk.match(/href="(https:\/\/exo\.ir\/product\/[^"]+)"/);
      const mt = blk.match(/title="([^"]+)"/);
      const mp = blk.match(/([0-9۰-۹,،]{5,15})\s*تومان/);
      const mi = blk.match(/(?:data-src|src)="(https:\/\/exo\.ir\/image\/[^"]+)"/);
      if (!ml || !mp) continue;
      const price = Number(toAsciiDigits(mp[1]).replace(/[,،]/g, ""));
      if (!price || price < 50000) continue;
      const title = decodeHtmlEntities(mt ? mt[1].trim() : query);
      out.push({
        storeName: "اگزوگیم",
        city: "تهران · تخصصی گیمینگ و PC",
        title,
        priceToman: price,
        warranty: "تضمین اصالت و گارانتی اگزوگیم",
        image: mi ? mi[1] : "",
        url: ml[1],
        source: "exogame",
        trustedRetail: true,
      });
      if (out.length >= 24) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function searchFafaIT(query) {
  try {
    const shortQ = normalizeStoreQuery(query).split(/\s+/).slice(0, 4).join(" ");
    const u = `https://fafait.net/search?q=${encodeURIComponent(shortQ)}`;
    const res = await fetchWithTimeout(u, {}, 6500);
    if (!res.ok) return [];
    const html = await res.text();
    const out = [];
    const cardRe = /<a[^>]+href="(\/product\/[^"]+)"[^>]*>([\s\S]{0,2200})<\/a>/g;
    let match;
    while ((match = cardRe.exec(html)) !== null) {
      const blk = match[2];
      const titleM = blk.match(/<span class="text-body mt-4 mb-1 font-normal">([^<]+)<\/span>/);
      const priceM = blk.match(/price">([^<]+)<\/span>/);
      if (!titleM || !priceM) continue;
      if (priceM[1].includes("اتمام")) continue;
      const digits = toAsciiDigits(priceM[1]).replace(/[^\d]/g, "");
      const price = Number(digits);
      if (!price || price < 50000) continue;
      const imgM = blk.match(/src="(https:\/\/liara\.fafait\.net\/[^"]+)"/);
      out.push({
        storeName: "فافا آی‌تی",
        city: "تهران و شیراز · گارانتی رسمی",
        title: decodeHtmlEntities(titleM[1].trim()),
        priceToman: price,
        warranty: "فروشگاه تخصصی سخت‌افزار و دیجیتال فافا آی‌تی",
        image: imgM ? imgM[1] : "",
        url: `https://fafait.net${match[1]}`,
        source: "fafait",
        trustedRetail: true,
      });
      if (out.length >= 24) break;
    }
    return out;
  } catch {
    return [];
  }
}

function buildWooSearchQuery(query) {
  const norm = normalizeBilingual(query);
  const cleanStoreQ = normalizeStoreQuery(query);
  const normTokens = norm.split(/\s+/).filter((w) => w.length >= 1 && !SOFT_GENERIC_WORDS.has(w));

  // کدهای مدل سه‌کاراکتری به بالا شامل عدد (مثل 5090، 4060، 9800x3d، s25، b650، ps5) بجز واحدهای ظرفیت (مثل 64gb یا 1tb)
  const modelNeedle = normTokens.find(
    (w) =>
      w.length >= 3 &&
      /\d/.test(w) &&
      /^[a-z0-9-]+$/.test(w) &&
      !/^\d+(gb|tb|mhz|ghz|hz|w)$/i.test(w)
  );
  if (modelNeedle) {
    return modelNeedle;
  }

  // برای جست‌وجوهای فارسی (مثل آیفون 18 پرومکس -> «آیفون 18») ارسال کلید ۲ واژه‌ای باعث می‌شود همهٔ نسخه‌ها در ووکامرس پیدا شوند
  const rawTokens = cleanStoreQ
    .split(/\s+/)
    .filter((w) => w.length >= 1 && !SOFT_GENERIC_WORDS.has(w));
  const limit = rawTokens.length >= 2 && /\d+/.test(rawTokens[1]) ? 2 : 3;
  return rawTokens.slice(0, limit).join(" ") || normTokens.slice(0, 2).join(" ") || norm;
}

async function searchWooStore(origin, storeName, cityLabel, query) {
  try {
    const shortQ = buildWooSearchQuery(query);
    const u = `${origin}/wp-json/wc/store/v1/products?search=${encodeURIComponent(shortQ)}&per_page=24`;
    const res = await fetchWithTimeout(u, {}, 8500);
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    const out = [];
    for (const p of data) {
      if (!p?.is_in_stock) continue;
      const rawVal = Number(p?.prices?.price || 0);
      if (!rawVal) continue;
      const minorUnit = Number(p?.prices?.currency_minor_unit || 0);
      let price = minorUnit > 0 ? rawVal / Math.pow(10, minorUnit) : rawVal;
      if (String(p?.prices?.currency_code || "").toUpperCase() === "IRR") {
        price = Math.round(price / 10);
      }
      price = Math.round(price);
      if (price < 50000 || price > MAX_SANE_PRICE_TOMAN) continue;
      const title = decodeHtmlEntities(String(p.name || "").trim());
      if (!title || !p.permalink) continue;
      out.push({
        storeName,
        city: cityLabel,
        title,
        priceToman: price,
        warranty: `موجود در انبار ${storeName}`,
        image: p?.images?.[0]?.src || "",
        url: p.permalink,
        source: "woo",
        trustedRetail: true,
      });
    }
    return out;
  } catch {
    return [];
  }
}

function tokenMatchesTitle(normTitle, compactTitle, tok) {
  if (/^[a-z0-9-]+$/i.test(tok) && /\d/.test(tok)) {
    const esc = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(^|[^0-9])${esc}(?=[^0-9]|$)`);
    return re.test(normTitle) || re.test(compactTitle);
  }
  return normTitle.includes(tok) || (tok.length >= 3 && compactTitle.includes(tok));
}

function scoreRelevance(itemTitle, query) {
  const normTitle = normalizeBilingual(itemTitle);
  const compactTitle = normTitle.replace(/\s+/g, "");
  const normQ = normalizeBilingual(query);
  const allTokens = normQ.split(/\s+/).filter((t) => t.length >= 1);
  if (!allTokens.length) return 10;

  for (const spam of NON_TECH_SPAM_PHRASES) {
    const normSpam = normalizeBilingual(spam);
    if (!normQ.includes(normSpam) && normTitle.includes(normSpam)) {
      return -140;
    }
  }

  // تطبیق واژگانی دقیق برای کلمات اسپم و طرح/فیک (جلوگیری از حذف «گرافیک» به‌خاطر زیررشته «فیک»)
  if (!NON_TECH_SPAM_WORDS_RE.test(normQ) && NON_TECH_SPAM_WORDS_RE.test(normTitle)) {
    return -140;
  }

  // تطبیق دقیق نسل آیفون/پلی‌استیشن (جلوگیری از انطباق «گارانتی 18 ماهه» آیفون 16 به جای آیفون 18)
  const iphoneGenQ = normQ.match(/\biphone\s*(\d{2})\b/);
  if (iphoneGenQ) {
    const reqGen = iphoneGenQ[1];
    if (!new RegExp(`\\biphone\\s*${reqGen}\\b`).test(normTitle)) {
      return -140;
    }
  }
  if (normQ.includes("iphone") && !normQ.includes("اندروید")) {
    if (
      normTitle.includes("اندروید") ||
      normTitle.includes("ویتنام") ||
      /(^|[\s()[\]/،,.*_-])مینی(?=[\s()[\]/،,.*_-]|$)/.test(normTitle)
    ) {
      if (!/iphone\s*(12|13)\s*(mini|مینی)/.test(normTitle)) return -140;
    }
  }

  const queryHasAcc = ACCESSORY_REJECT_WORDS.some((w) => normQ.includes(normalizeBilingual(w)));
  if (!queryHasAcc) {
    // کلمات جانبی اگر در ابتدای عنوان بیایند یا کالا ارزان باشد رد می‌شوند؛ هدایای همراه لپ‌تاپ مثل «به همراه کوله» نباید کالا را حذف کنند
    const prefixTitle = normTitle.slice(0, 34);
    for (const w of ACCESSORY_REJECT_WORDS) {
      const nw = normalizeBilingual(w);
      if (prefixTitle.includes(nw)) return -120;
    }
  }

  const coreTokens = allTokens.filter((t) => !SOFT_GENERIC_WORDS.has(t));
  const required = coreTokens.length ? coreTokens : allTokens;

  let matchedCore = 0;
  for (const tok of required) {
    if (tokenMatchesTitle(normTitle, compactTitle, tok)) {
      matchedCore++;
    } else if (/^\d/.test(tok) || /^[a-z0-9]{2,}$/.test(tok)) {
      // کدهای مدل یا عدد دقیق (مانند 4060 یا 9800x3d یا s24 یا 16) حتماً باید مطابقت داشته باشند
      return -100;
    }
  }

  const minCoreRatio = required.length <= 2 ? 1.0 : 0.72;
  if (matchedCore / required.length < minCoreRatio) return -100;

  let score = matchedCore * 40;
  for (const tok of allTokens) {
    if (SOFT_GENERIC_WORDS.has(tok) && normTitle.includes(tok)) score += 10;
  }
  if (normTitle.includes(normQ) || compactTitle.includes(normQ.replace(/\s+/g, ""))) score += 55;
  return score;
}

function buildClusterKey(title) {
  const norm = normalizeBilingual(title)
    .replace(
      /\b(مدل|ظرفیت|حافظه|رم|رنگ|مشکی|سفید|آبی|تیتانیوم|دو سیم کارت|دوسیم کارت|رجیستر شده|رجیستر نشده|نات اکتیو|پلمپ|ریجن|اروپا|آمریکا|ژاپن|ویتنام|چین|با گارانتی|گارانتی|ارسال فوری|فول بازی|آکبند|نو|یک ترابایت|ترابایت|گیگابایت)\b/g,
      " "
    )
    .replace(/[^\w\u0600-\u06FF]+/g, " ")
    .trim();
  const toks = norm.split(/\s+/).filter((w) => w.length >= 2);
  return toks.slice(0, 4).join("-") || "product";
}

function clusterProducts(scoredOffers) {
  const groups = new Map();
  for (const off of scoredOffers) {
    const key = off.clusterKey || buildClusterKey(off.baseTitle || off.title);
    if (!groups.has(key)) {
      groups.set(key, {
        id: `live-${key}`,
        titleFa: off.baseTitle || off.title,
        titleEn: "",
        image: off.image || "",
        stores: [],
        bestScore: off._score,
      });
    }
    const grp = groups.get(key);
    if (!grp.image && off.image) grp.image = off.image;
    if (off._score > grp.bestScore || (off.trustedRetail && !grp._hasTrusted)) {
      grp.titleFa = off.baseTitle || off.title;
      grp.bestScore = off._score;
      if (off.trustedRetail) grp._hasTrusted = true;
    }
    const existing = grp.stores.find((s) => s.storeName === off.storeName);
    if (!existing) {
      grp.stores.push({
        storeName: off.storeName,
        priceToman: off.priceToman,
        warranty: off.warranty || `${off.title.slice(0, 56)} · ${off.city}`,
        productTitle: off.title,
        inStock: true,
        url: off.url,
      });
    } else if (off.priceToman < existing.priceToman) {
      existing.priceToman = off.priceToman;
      existing.url = off.url;
      existing.warranty = off.warranty || `${off.title.slice(0, 56)} · ${off.city}`;
    }
  }

  const out = [];
  for (const grp of groups.values()) {
    grp.stores.sort((a, b) => a.priceToman - b.priceToman);
    out.push({
      id: grp.id,
      titleFa: grp.titleFa,
      titleEn: grp.titleEn,
      categoryFa: "جست‌وجوی زنده بازار",
      brand: grp.stores.length > 1 ? `${grp.stores.length} فروشگاه` : grp.stores[0].storeName,
      image: grp.image,
      minPriceToman: grp.stores[0].priceToman,
      maxPriceToman: grp.stores[grp.stores.length - 1].priceToman,
      bestStoreName: grp.stores[0].storeName,
      bestBuyUrl: grp.stores[0].url,
      stores: grp.stores,
      isLiveResult: true,
      _rank: grp.bestScore + Math.min(grp.stores.length, 40) * 5 + (grp._hasTrusted ? 20 : 0),
    });
  }
  out.sort((a, b) => b._rank - a._rank);
  return out.slice(0, 30);
}

function redirect302(dest) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: dest,
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=1800",
    },
  });
}

async function handleGo(url) {
  const rawU = String(url.searchParams.get("u") || "").trim();
  const storeName = String(url.searchParams.get("store") || "").trim();
  const q = String(url.searchParams.get("q") || "").trim();

  if (rawU) {
    try {
      const parsed = new URL(rawU);
      const isTorobHost = parsed.hostname === "api.torob.com" || parsed.hostname.endsWith(".torob.com") || parsed.hostname === "torob.com";
      if (!isTorobHost) {
        return jsonResponse({ error: "Invalid redirect host" }, 400);
      }
      const directUrl = await resolveTorobRedirectUrl(rawU);
      if (directUrl) {
        return redirect302(directUrl);
      }
    } catch {
      return jsonResponse({ error: "Invalid target URL" }, 400);
    }
  }

  const knownOrigin = KNOWN_SHOP_DOMAINS[storeName];
  if (knownOrigin) {
    const dest = q ? `${knownOrigin}/?s=${encodeURIComponent(q)}` : knownOrigin;
    return redirect302(dest);
  }
  if (rawU) {
    return redirect302(rawU);
  }
  return jsonResponse({ error: "Missing target" }, 400);
}

function buildBasalamQueries(rawQuery) {
  const spacedFa = toAsciiDigits(rawQuery)
    .replace(/[\u064B-\u065F\u0670\u200c\u200f]+/g, " ")
    .replace(/[يی]/g, "ی")
    .replace(/[كک]/g, "ک")
    .replace(/پرومکس/g, "پرو مکس")
    .replace(/ایفون/g, "آیفون")
    .replace(/\s+/g, " ")
    .trim();
  const bilingual = normalizeBilingual(rawQuery);
  const out = [];
  for (const cand of [spacedFa, bilingual, rawQuery.trim()]) {
    if (cand && !out.includes(cand)) out.push(cand);
  }
  return out;
}

async function handleSearch(url) {
  const q = String(url.searchParams.get("q") || "").trim();
  const page = Math.max(0, Math.min(5, Number(url.searchParams.get("page") || 0) || 0));
  if (q.length < 2 || q.length > 120) {
    return jsonResponse({ error: "عبارت جست‌وجو باید بین ۲ تا ۱۲۰ کاراکتر باشد." }, 400);
  }

  const workerOrigin = url.origin;
  const wooTasks =
    page === 0
      ? WOO_STORES.map(([org, name, city]) => searchWooStore(org, name, city, q))
      : [];

  const bsVariants = buildBasalamQueries(q);
  const bsQ0 = bsVariants[0] || q;
  const bsQ1 = bsVariants[1] || bsQ0;
  const bsQ2 = bsVariants[2] || bsQ0;

  const [torob, tl, bsA, bsB, bsC, bsD, exo, fafa, ...wooResults] = await Promise.all([
    searchTorob(q, page, workerOrigin),
    page === 0 ? searchTechnolife(q) : Promise.resolve([]),
    searchBasalam(bsQ0, page * 2),
    searchBasalam(bsQ0, page * 2 + 1),
    searchBasalam(bsQ1, page),
    bsQ2 !== bsQ0 && bsQ2 !== bsQ1 ? searchBasalam(bsQ2, page) : Promise.resolve([]),
    page === 0 ? searchExoGame(q) : Promise.resolve([]),
    page === 0 ? searchFafaIT(q) : Promise.resolve([]),
    ...wooTasks,
  ]);

  const rawAll = [...torob, ...tl, ...bsA, ...bsB, ...bsC, ...bsD, ...exo, ...fafa, ...wooResults.flat()];

  const scored = [];
  const seenOfferKey = new Set();
  const normQ = normalizeBilingual(q);
  const queryHasAcc = ACCESSORY_REJECT_WORDS.some((w) => normQ.includes(normalizeBilingual(w)));
  for (const off of rawAll) {
    if (!off.url) continue;
    if (!off.priceToman || off.priceToman < 50000 || off.priceToman > MAX_SANE_PRICE_TOMAN) continue;
    if (hasExcludedWord(off.storeName) || hasExcludedWord(off.title)) continue;
    const normOffTitle = normalizeBilingual(off.title);
    if (
      !queryHasAcc &&
      off.priceToman < 25000000 &&
      ACCESSORY_REJECT_WORDS.some((w) => normOffTitle.includes(normalizeBilingual(w)))
    ) {
      continue;
    }

    let sc = scoreRelevance(off.title, q);
    if (off.source === "torob-agg") {
      // پیشنهادهای مستقیمِ محصول منطبق از ترب پیش‌تر تطبیق مدل شده‌اند، اما اسپم و طرح باید رد شوند
      if (sc <= -130) continue;
      sc = Math.max(sc, off._torobBaseScore || 30);
    }
    if (sc < 0) continue;
    const dedupeKey = `${off.storeName}|${off.priceToman}|${off.clusterKey || off.title.slice(0, 32)}`;
    if (seenOfferKey.has(dedupeKey)) continue;
    seenOfferKey.add(dedupeKey);
    scored.push({ ...off, _score: sc });
  }

  // فیلتر هوشمند براساس خوشه محصول (جلوگیری از حذف کارت گرافیک توسط قیمت لپ‌تاپ و حذف لوازم جانبی ارزان و قیمت‌های صوری)
  const highValueExists = scored.some((o) => o.priceToman >= 12000000);
  const maxGenuineIphone = scored
    .filter((o) => normalizeBilingual(o.title).includes("iphone"))
    .reduce((m, o) => Math.max(m, o.priceToman), 0);
  const byCluster = new Map();
  for (const off of scored) {
    if (!queryHasAcc && highValueExists && off.priceToman < 1800000 && !off.trustedRetail) {
      // خرت‌وپرت زیر ۱.۸ میلیون تومان وقتی کالای اصلی بالای ۱۲ میلیون وجود دارد
      continue;
    }
    if (!queryHasAcc && normQ.includes("iphone") && maxGenuineIphone >= 200000000 && off.priceToman < maxGenuineIphone * 0.28) {
      // حذف آیفون‌های طرح ارزان‌قیمت زیر ۲۸٪ نرخ واقعی ردهٔ آیفون
      continue;
    }
    const ck = off.clusterKey || buildClusterKey(off.baseTitle || off.title);
    if (!byCluster.has(ck)) byCluster.set(ck, []);
    byCluster.get(ck).push(off);
  }

  const cleaned = [];
  for (const items of byCluster.values()) {
    const trusted = items.filter((o) => o.trustedRetail).map((o) => o.priceToman).sort((a, b) => a - b);
    const prices = items.map((o) => o.priceToman).sort((a, b) => a - b);
    const anchor = trusted.length
      ? trusted[0]
      : prices.length >= 3
        ? prices[Math.floor(prices.length * 0.35)]
        : 0;
    const medianPrice = prices.length >= 3 ? prices[Math.floor(prices.length * 0.5)] : 0;
    for (const o of items) {
      if (anchor > 0 && o.priceToman < anchor * 0.28) continue;
      if (medianPrice > 0 && o.priceToman > medianPrice * 4.5) continue;
      cleaned.push(o);
    }
  }

  const offers = cleaned
    .map((o) => ({
      storeName: o.storeName,
      city: o.city,
      title: o.title,
      priceToman: o.priceToman,
      warranty: o.warranty,
      image: o.image,
      url: o.url,
    }))
    .sort((a, b) => a.priceToman - b.priceToman)
    .slice(0, 500);

  const products = clusterProducts(cleaned);
  const metaFromTorob = torob && torob._torobMeta ? torob._torobMeta : null;
  const offerPrices = offers.map((o) => o.priceToman).filter((n) => n > 0);
  const fallbackMin = offerPrices.length ? Math.min(...offerPrices) : 0;
  const fallbackMax = offerPrices.length ? Math.max(...offerPrices) : 0;
  const torobSummary = {
    url: metaFromTorob?.url || `https://torob.com/search/?query=${encodeURIComponent(normalizeStoreQuery(q) || q)}`,
    minPriceToman: metaFromTorob?.minPriceToman || fallbackMin,
    maxPriceToman: metaFromTorob?.maxPriceToman || fallbackMax,
    sellerCount: metaFromTorob?.sellerCount || offers.length,
  };

  console.log(
    JSON.stringify({
      message: "bazaar multi-store search v6",
      q,
      page,
      rawCount: rawAll.length,
      matchedOffers: offers.length,
      clusteredProducts: products.length,
    })
  );

  return jsonResponse({
    ok: true,
    query: q,
    page,
    totalOffers: offers.length,
    totalProducts: products.length,
    offers,
    products,
    torob: torobSummary,
  });
}

/* ==================== همگام‌سازی زنده بنرهای آوا مووی ==================== */
const AVAMOVIE_FALLBACKS = [
  "assets/avamovie/slide-thriller.jpg",
  "assets/avamovie/slide-action.jpg",
  "assets/avamovie/slide-scifi.jpg",
  "assets/avamovie/slide-epic.jpg",
  "assets/avamovie/slide-drama.jpg",
];

async function handleAvaMovie() {
  try {
    const res = await fetchWithTimeout(
      "https://avamovie.shop/",
      {
        headers: {
          "Accept-Language": "fa-IR,fa;q=0.9,en-US;q=0.8",
        },
      },
      9000
    );
    if (!res.ok) {
      return jsonResponse({ error: "خطا در ارتباط با آوا مووی", status: res.status }, 502);
    }
    const html = await res.text();
    const secM = html.match(/<div class="slider-main-new">([\s\S]*?)<div class="section-box/);
    const chunk = secM ? secM[1] : html;
    const blocks = chunk.split('<div class="s-item ').slice(1, 11);
    const slides = [];
    for (let idx = 0; idx < blocks.length; idx++) {
      const blk = blocks[idx];
      const bgM = blk.match(/bg desktop[^>]*url\(['"]?([^)'"]+)['"]?\)/);
      const titleM = blk.match(/class="title"[^>]*>([^<]+)</);
      const hrefM = blk.match(/<a href="([^"]+)"[^>]*class="title"/);
      const yearM = blk.match(/<div class="year">\(([^)]+)\)<\/div>/);
      const imdbM = blk.match(/f-item imdb[\s\S]*?<strong>([^<]+)<\/strong>/);
      const genreMatches = [...blk.matchAll(/class="gitem">([^<]+)<\/a>/g)].map((m) => m[1].trim()).filter(Boolean);
      const imgUrl = bgM ? bgM[1].trim() : "";
      const title = titleM ? decodeHtmlEntities(titleM[1].trim()) : "";
      if (!imgUrl || !title) continue;
      slides.push({
        title,
        year: yearM ? yearM[1].trim() : "",
        imdb: imdbM ? imdbM[1].trim() : "",
        genres: genreMatches.slice(0, 3),
        image: imgUrl,
        fallback: AVAMOVIE_FALLBACKS[idx % AVAMOVIE_FALLBACKS.length],
        link: hrefM ? hrefM[1].trim() : "https://avamovie.shop/",
      });
    }
    if (!slides.length) {
      return jsonResponse({ error: "اسلاید فعالی از آوا مووی دریافت نشد." }, 502);
    }
    return jsonResponse(
      {
        source: "https://avamovie.shop/",
        updatedAt: new Date().toISOString(),
        total: slides.length,
        slides,
      },
      200,
      1800
    );
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : String(err) },
      502
    );
  }
}

/* ==================== همگام‌سازی زنده بازی‌های فارسی‌ساز ==================== */
const FARSISAZ_FALLBACKS = [
  "assets/artbooks/01-god-of-war-ragnarok.jpg",
  "assets/artbooks/02-cyberpunk-2077.jpg",
  "assets/artbooks/05-the-witcher.jpg",
  "assets/artbooks/03-elden-ring.jpg",
  "assets/artbooks/07-ac-valhalla.jpg",
];

const FARSISAZ_QUOTES = {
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

function slugToTitleEn(slug) {
  return slug
    .replace(/^asassins-/, "assassins-")
    .split("-")
    .filter(Boolean)
    .map((w) =>
      /^(gta|vi|iv|ii|iii|dlc|hd|007)$/i.test(w)
        ? w.toUpperCase()
        : w.toLowerCase() === "assassins"
        ? "Assassin's"
        : w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join(" ");
}

function firstFaHook(descHtml, titleFa) {
  const plain = decodeHtmlEntities(String(descHtml || "").replace(/<[^>]+>/g, "\n"));
  for (const rawLine of plain.split(/\n+/)) {
    const line = rawLine.replace(/\s+/g, " ").trim();
    if (/[\u0600-\u06FF]/.test(line) && line.length >= 24) {
      let first = line.split(/[.؟!]/)[0].trim();
      if (first.length > 110) first = `${first.slice(0, 107).replace(/\s+\S*$/, "")}…`;
      return `«${first}»`;
    }
  }
  return `«تجربهٔ کامل داستان ${titleFa} با زیرنویس فارسی روان»`;
}

async function handleFarsisaz() {
  try {
    const res = await fetchWithTimeout(
      "https://farsisaz.com/wp-json/wc/store/v1/products?per_page=12&orderby=date&order=desc",
      { headers: { Accept: "application/json" } },
      9000
    );
    if (!res.ok) {
      return jsonResponse({ error: "خطا در ارتباط با فارسی‌ساز", status: res.status }, 502);
    }
    const products = await res.json();
    if (!Array.isArray(products) || !products.length) {
      return jsonResponse({ error: "محصولی از فارسی‌ساز دریافت نشد." }, 502);
    }
    const stopWords = new Set(["farsisaz", "com", "for", "the", "and", "of", "part", "remastered"]);
    const games = [];
    for (let idx = 0; idx < products.length && games.length < 5; idx++) {
      const p = products[idx];
      const imgUrl = p?.images?.[0]?.src || "";
      const slug = String(p?.slug || "").trim();
      const titleFa = decodeHtmlEntities(String(p?.name || "").trim());
      if (!imgUrl || !slug || !titleFa) continue;
      const known = FARSISAZ_QUOTES[slug] || {};
      const descText = String(p?.description || "").replace(/<[^>]+>/g, " ");
      const enMatch = [...descText.matchAll(/[A-Za-z][A-Za-z0-9:'’\- ]{3,44}/g)]
        .map((m) => m[0].trim())
        .find((s) => !stopWords.has(s.toLowerCase()));
      const enTitle = enMatch || slugToTitleEn(slug);
      const tabLabel = known.tabLabel || enTitle.replace(/\s*[:\-–].*$/, "").trim().slice(0, 20);
      const catsText = (p?.categories || []).map((c) => c.name || "").join(" ");
      const hasPc = catsText.includes("کامپیوتر");
      const hasCon = catsText.includes("کنسول");
      const platform = hasPc && hasCon ? "PC · PS4 / PS5" : hasCon ? "PS4 / PS5" : "PC";
      games.push({
        key: slug,
        tabLabel,
        titleFa,
        speaker: known.speaker || `${enTitle.toUpperCase()} · ${titleFa}`,
        platform,
        img: imgUrl,
        fallback: FARSISAZ_FALLBACKS[games.length % FARSISAZ_FALLBACKS.length],
        link: String(p?.permalink || "https://farsisaz.com/"),
        en: known.en || `"${enTitle} — Full Persian Story Experience."`,
        fa: known.fa || firstFaHook(p?.description || "", titleFa),
      });
    }
    if (!games.length) {
      return jsonResponse({ error: "لیست بازی‌های فارسی‌ساز خالی است." }, 502);
    }
    return jsonResponse(
      {
        source: "https://farsisaz.com/",
        updatedAt: new Date().toISOString(),
        total: games.length,
        games,
      },
      200,
      1800
    );
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : String(err) },
      502
    );
  }
}

/* ==================== زنده‌سازی اخبار (RSS + ترجمه) ==================== */
const NEWS_SOURCES_TECH = [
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

const NEWS_SOURCES_GAMING = [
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

const TECH_CATS = { ai: "هوش مصنوعی", hardware: "سخت‌افزار و تراشه", gadgets: "گجت و موبایل", software: "نرم‌افزار و امنیت" };
const GAMING_CATS = { pc: "PC و استیم", console: "کنسول و انحصاری‌ها", releases: "معرفی و تریلر", industry: "استودیوها و صنعت" };

function hasPersian(text) {
  return /[\u0600-\u06FF]/.test(text);
}

function cleanHtml(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseDate(raw) {
  if (!raw) return new Date();
  try {
    const d = new Date(raw);
    if (!isNaN(d.getTime())) return d;
  } catch {}
  return new Date();
}

function canonicalUrl(url) {
  try {
    const u = new URL(url);
    u.searchParams.forEach((_, k) => {
      if (k.startsWith("utm_") || ["ref", "source", "fbclid", "gclid"].includes(k)) u.searchParams.delete(k);
    });
    return u.toString();
  } catch {
    return url;
  }
}

async function translateWithNVIDIA(texts, targetLang = "fa", env) {
  const apiKey = env.NVIDIA_API_KEY;
  if (!apiKey || !texts?.length) return null;
  if (apiKey.includes("YOUR_") || apiKey.includes("PLACEHOLDER") || apiKey.length < 20) {
    console.warn("NVIDIA API key appears to be a placeholder, skipping");
    return null;
  }

  const prompt = `Translate the following texts to natural, fluent ${targetLang === "fa" ? "Persian" : targetLang}. Return ONLY a JSON array of translated strings in the same order. No explanations, no markdown, no extra text.\n\nTexts:\n${texts.map((t, i) => `${i + 1}. ${t}`).join("\n")}`;

  try {
    const res = await fetchWithTimeout(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3.5-lightning-30b-a3b",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 4096,
          temperature: 0.1,
          top_p: 0.9,
          enable_thinking: false,
          stream: false,
        }),
      },
      20000
    );

    if (!res.ok) {
      console.warn(`NVIDIA API error: ${res.status}`);
      return null;
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) return null;

    let translations;
    try {
      translations = JSON.parse(content);
    } catch {
      const match = content.match(/\[[\s\S]*\]/);
      if (match) translations = JSON.parse(match[0]);
    }

    if (Array.isArray(translations) && translations.length === texts.length) {
      return translations.map(t => decodeHtmlEntities(String(t).trim()));
    }
    console.warn(`NVIDIA translation count mismatch: expected ${texts.length}, got ${translations?.length}`);
    return null;
  } catch (e) {
    console.warn("NVIDIA translation failed:", e.message);
    return null;
  }
}

async function translateBatchNVIDIA(texts, targetLang, env, batchSize = 8) {
  const apiKey = env.NVIDIA_API_KEY;
  if (!apiKey || !texts?.length) return null;
  if (apiKey.includes("YOUR_") || apiKey.includes("PLACEHOLDER") || apiKey.length < 20) {
    console.warn("NVIDIA API key appears to be a placeholder, skipping batch");
    return null;
  }

  const allResults = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const batchResult = await translateWithNVIDIA(batch, targetLang, env);
    if (batchResult) {
      allResults.push(...batchResult);
    } else {
      return null;
    }
    if (i + batchSize < texts.length) {
      await new Promise(r => setTimeout(r, 200));
    }
  }
  return allResults.length === texts.length ? allResults : null;
}

async function translateText(text, targetLang = "fa", env) {
  if (!text || !text.trim()) return "";
  const cleanText = decodeHtmlEntities(text.trim()).slice(0, 1200);

  const apiKey = env?.NVIDIA_API_KEY;
  const hasValidNvidiaKey = apiKey && !apiKey.includes("YOUR_") && !apiKey.includes("PLACEHOLDER") && apiKey.length >= 20;
  
  if (hasValidNvidiaKey) {
    const batchResult = await translateWithNVIDIA([cleanText], targetLang, env);
    if (batchResult?.[0]) return batchResult[0];
  }

  try {
    const q = encodeURIComponent(cleanText);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${q}`;
    const res = await fetchWithTimeout(url, { headers: { Accept: "application/json" } }, 10000);
    if (res.ok) {
      const data = await res.json();
      const translated = data[0]?.map(p => p[0]).join("") || "";
      if (translated && translated.trim()) {
        console.log("Google Translate success for:", cleanText.slice(0, 40));
        return decodeHtmlEntities(translated.trim());
      }
    } else {
      console.warn("Google Translate HTTP error:", res.status);
    }
  } catch (e) {
    console.warn("Google Translate failed:", e.message);
  }
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText.slice(0, 480))}&langpair=en|${targetLang}`;
    const res2 = await fetchWithTimeout(mmUrl, { headers: { Accept: "application/json" } }, 10000);
    if (res2.ok) {
      const data2 = await res2.json();
      const translated = data2?.responseData?.translatedText || "";
      if (translated && translated.trim() && !translated.includes("MYMEMORY WARNING")) {
        console.log("MyMemory Translate success for:", cleanText.slice(0, 40));
        return decodeHtmlEntities(translated.trim());
      }
    } else {
      console.warn("MyMemory Translate HTTP error:", res2.status);
    }
  } catch (e) {
    console.warn("MyMemory Translate failed:", e.message);
  }
  console.warn("All translation services failed for:", cleanText.slice(0, 40));
  return "";
}

async function translateBatch(texts, targetLang = "fa", env) {
  if (!texts?.length) return [];

  if (env?.NVIDIA_API_KEY) {
    const batchResult = await translateBatchNVIDIA(texts, targetLang, env, 8);
    if (batchResult) return batchResult;
  }

  const results = [];
  for (const text of texts) {
    const translated = await translateText(text, targetLang, env);
    results.push(translated || null);
    await new Promise(r => setTimeout(r, 50));
  }
  return results;
}

async function fetchArticleImage(articleUrl) {
  if (!articleUrl || articleUrl.includes("news.google.com")) return "";
  try {
    const res = await fetchWithTimeout(articleUrl, { headers: { Accept: "text/html,application/xhtml+xml" } }, 2500);
    if (!res.ok) return "";
    const html = await res.text();
    const headEnd = html.indexOf("</head>");
    const headHtml = headEnd > 0 ? html.slice(0, headEnd) : html.slice(0, 50000);
    const patterns = [
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
      /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i,
    ];
    for (const pat of patterns) {
      const m = headHtml.match(pat);
      if (m && m[1]) {
        let url = m[1].trim();
        if (url.startsWith("//")) url = "https:" + url;
        if (url.startsWith("http")) return url;
      }
    }
  } catch {
    return "";
  }
  return "";
}

async function fetchFeedItems(source, maxAgeDays = 10, now = new Date()) {
  const cutoff = new Date(now.getTime() - maxAgeDays * 86400000);
  const items = [];

  for (const feedUrl of source.feeds) {
    try {
      const res = await fetchWithTimeout(feedUrl, { headers: { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" } }, 12000);
      if (!res.ok) continue;
      const xml = await res.text();

      // Regex-based XML parsing (no DOMParser in Workers)
      const entries = xml.match(/<(item|entry)[\s\S]*?<\/\1>/gi) || [];
      for (const entryXml of entries) {
        if (items.length >= 5) break;

        const titleMatch = entryXml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const linkMatch = entryXml.match(/<link[^>]*(?:href=["']([^"']+)["'])[^>]*>[\s\S]*?<\/link>|<link[^>]*>([\s\S]*?)<\/link>/i);
        const dateMatch = entryXml.match(/<(pubDate|published|updated|date)[^>]*>([\s\S]*?)<\/\1>/i);
        const descMatch = entryXml.match(/<(description|summary|content:encoded)[^>]*>([\s\S]*?)<\/\1>/i);

        const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : "";
        const link = linkMatch ? (linkMatch[1] || linkMatch[2] || "").trim() : "";
        const pubDate = dateMatch ? parseDate(dateMatch[2].trim()) : new Date();
        const rawDesc = descMatch ? descMatch[2] : "";
        const description = rawDesc ? decodeHtmlEntities(cleanHtml(rawDesc)) : "";

        if (!title || !link) continue;
        if (pubDate < cutoff) continue;

        const excl = (source.exclude || []).map(e => e.toLowerCase());
        const hay = (title + " " + description).toLowerCase();
        if (excl.length && excl.some(e => hay.includes(e))) continue;

        const req = (source.require || []).map(r => r.toLowerCase());
        if (req.length && !req.some(r => hay.includes(r))) continue;

        // Extract image from entry XML - comprehensive extraction
        let imgUrl = "";
        // 1. media:content with url attribute
        const mediaContentMatch = entryXml.match(/<media:content[^>]+url=["']([^"']+)["']/i);
        if (mediaContentMatch && mediaContentMatch[1]) {
          imgUrl = mediaContentMatch[1];
        }
        // 2. media:thumbnail with url attribute
        else {
          const mediaThumbMatch = entryXml.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
          if (mediaThumbMatch && mediaThumbMatch[1]) {
            imgUrl = mediaThumbMatch[1];
          }
          // 3. enclosure with url and image type
          else {
            const enclosureMatch = entryXml.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image\/[^"']*["']/i);
            if (enclosureMatch && enclosureMatch[1]) {
              imgUrl = enclosureMatch[1];
            }
            // 4. First img src in description/content:encoded (skip tracking pixels)
            else {
              const descHtml = rawDesc || "";
              const imgMatches = descHtml.matchAll(/<img[^>]+src=["']([^"']+)["']/gi);
              for (const m of imgMatches) {
                const src = m[1];
                if (!src) continue;
                const low = src.toLowerCase();
                if (low.includes("pixel") || low.includes("tracker") || low.includes("1x1") || low.includes("blank.gif") || low.includes("spacer") || low.includes("beacon")) {
                  continue;
                }
                imgUrl = src;
                break;
              }
            }
          }
        }

        const canonUrl = canonicalUrl(link);

        items.push({
          sourceId: source.id,
          sourceName: source.name,
          sourceHomepage: source.homepage,
          sourceLanguage: source.language,
          sourcePriority: source.priority,
          defaultCategory: source.defaultCategory,
          titleEn: title,
          excerptEn: description.slice(0, 600),
          url: link,
          canonicalUrl: canonUrl,
          publishedAt: pubDate.toISOString(),
          publishedTs: pubDate.getTime(),
          image: imgUrl,
        });
      }
      if (items.length > 0) break;
    } catch {
      continue;
    }
  }
  return items;
}

function deduplicate(items, windowHours = 48) {
  const kept = [];
  for (const item of items) {
    let dup = false;
    for (const existing of kept) {
      if (existing.canonicalUrl === item.canonicalUrl) { dup = true; break; }
      if (Math.abs(existing.publishedTs - item.publishedTs) <= windowHours * 3600000) {
        const a = normalizeTitle(item.titleEn);
        const b = normalizeTitle(existing.titleEn);
        const sim = jaccard(a, b);
        if (sim >= 0.5) { dup = true; break; }
      }
    }
    if (!dup) kept.push(item);
  }
  return kept;
}

function normalizeTitle(t) {
  return (t || "").toLowerCase().replace(/[^\w\u0600-\u06FF\s]/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(w => w.length > 1);
}

function jaccard(a, b) {
  const setA = new Set(a);
  const setB = new Set(b);
  const inter = [...setA].filter(x => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union ? inter / union : 0;
}

function classifyCategory(channel, item, catMap) {
  const rules = channel === "tech" ? {
    ai: ["ai", "artificial intelligence", "openai", "chatgpt", "gpt", "claude", "anthropic", "gemini", "llm", "machine learning", "neural", "copilot", "deepseek", "mistral", "perplexity", "midjourney", "robot", "robotics", "model", "inference", "agentic", "grok", "xai", "sora"],
    hardware: ["cpu", "gpu", "nvidia", "geforce", "rtx", "amd", "radeon", "ryzen", "intel", "core ultra", "processor", "chip", "chipset", "tsmc", "ram", "ddr5", "ssd", "nvme", "motherboard", "pc build", "benchmark", "overclock", "quantum", "silicon", "snapdragon", "m4", "m5", "arm"],
    gadgets: ["iphone", "ipad", "macbook", "pixel", "galaxy", "samsung", "laptop", "smartphone", "phone", "tablet", "watch", "earbuds", "headphones", "camera", "tv", "foldable", "wearable", "vision pro", "drone", "usb-c"],
    software: ["windows", "macos", "ios", "android", "linux", "browser", "chrome", "safari", "firefox", "security", "vulnerability", "zero-day", "malware", "ransomware", "breach", "hack", "privacy", "encryption", "vpn", "cloud", "aws", "azure", "open source", "github", "app", "update", "patch"],
  } : {
    pc: ["steam", "pc gamer", "pc", "valve", "epic games", "gog", "steam deck", "handheld", "mod", "indie", "early access", "geforce", "dlss", "fsr", "proton", "windows", "mouse", "keyboard", "frame rate", "fps"],
    console: ["playstation", "ps5", "ps4", "psvr", "sony", "xbox", "game pass", "nintendo", "switch", "mario", "zelda", "metroid", "dualsense", "controller", "exclusive", "console"],
    releases: ["trailer", "reveal", "announced", "announce", "release date", "launch", "launches", "gameplay", "showcase", "demo", "beta", "dlc", "expansion", "sequel", "remake", "remaster", "gta", "elden ring", "monster hunter", "death stranding", "doom", "witcher", "assassin", "cyberpunk", "resident evil"],
    industry: ["studio", "layoff", "layoffs", "acquisition", "acquired", "publisher", "ceo", "developer", "sales", "earnings", "union", "strike", "cancel", "delayed", "delay", "esports", "award", "bafta", "tga", "gdc", "sony", "microsoft", "ubisoft", "ea", "take-two", "capcom", "sega", "square enix", "rockstar", "blizzard", "cd projekt", "fromsoftware", "activision"],
  };

  const hay = (item.titleEn + " " + item.excerptEn).toLowerCase();
  let best = item.defaultCategory || Object.keys(rules)[0];
  let bestScore = 0;
  for (const [cat, kws] of Object.entries(rules)) {
    let score = 0;
    for (const kw of kws) {
      if (hay.includes(kw.toLowerCase())) score += kw.length > 4 ? 2 : 1;
    }
    if (score > bestScore) { bestScore = score; best = cat; }
  }
  return catMap[best] || best;
}

async function handleLiveNews(url, env) {
  const channel = url.searchParams.get("channel");
  if (channel !== "tech" && channel !== "gaming") {
    return jsonResponse({ error: "Invalid channel. Use ?channel=tech or ?channel=gaming" }, 400);
  }

  const forceRefresh = url.searchParams.get("force") === "1";
  const sources = channel === "tech" ? NEWS_SOURCES_TECH : NEWS_SOURCES_GAMING;
  const catMap = channel === "tech" ? TECH_CATS : GAMING_CATS;
  const maxAge = channel === "tech" ? 10 : 14;
  const now = new Date();

  const allItems = [];
  for (const src of sources) {
    const items = await fetchFeedItems(src, maxAge, now);
    allItems.push(...items);
  }

  if (allItems.length === 0) {
    return jsonResponse({ error: "No fresh articles found" }, 502);
  }

  const unique = deduplicate(allItems, 48);
  unique.sort((a, b) => b.publishedTs - a.publishedTs);

  const topItems = unique.slice(0, channel === "tech" ? 40 : 60);

  // Fetch missing images for top 8 articles without images (parallel, 2.5s timeout each)
  const itemsNeedingImages = topItems.filter(item => !item.image).slice(0, 8);
  if (itemsNeedingImages.length > 0) {
    const imagePromises = itemsNeedingImages.map(item => fetchArticleImage(item.url));
    const imageResults = await Promise.allSettled(imagePromises);
    imageResults.forEach((result, idx) => {
      if (result.status === "fulfilled" && result.value) {
        itemsNeedingImages[idx].image = result.value;
      }
    });
  }

  const englishItems = topItems.filter(item => item.sourceLanguage !== "fa" && !hasPersian(item.titleEn));
  const persianItems = topItems.filter(item => item.sourceLanguage === "fa" || hasPersian(item.titleEn));

  const titlesToTranslate = englishItems.map(item => item.titleEn);
  const excerptsToTranslate = englishItems.map(item => item.excerptEn);

  const [translatedTitles, translatedExcerpts] = await Promise.all([
    translateBatch(titlesToTranslate, "fa", env),
    translateBatch(excerptsToTranslate, "fa", env),
  ]);

  const finalArticles = [];
  let engIdx = 0;

  for (let i = 0; i < topItems.length; i++) {
    const item = topItems[i];
    const isFa = item.sourceLanguage === "fa" || hasPersian(item.titleEn);

    let titleFa = item.titleEn;
    let summaryFa = item.excerptEn;

    if (!isFa) {
      const translatedTitle = translatedTitles[engIdx];
      const translatedExcerpt = translatedExcerpts[engIdx];
      
      if (translatedTitle && translatedTitle.trim()) {
        titleFa = translatedTitle;
      } else {
        titleFa = `خبر جدید از ${item.sourceName}`;
        console.warn(`Translation failed for title: ${item.titleEn.slice(0, 80)}`);
      }
      
      if (translatedExcerpt && translatedExcerpt.trim()) {
        summaryFa = translatedExcerpt;
      } else {
        summaryFa = "";
      }
      engIdx++;
    } else {
      titleFa = decodeHtmlEntities(titleFa);
      summaryFa = decodeHtmlEntities(summaryFa);
    }

    const catId = classifyCategory(channel, item, catMap);
    const catLabelFa = catMap[catId] || catId;
    const topicPhrase = catLabelFa;

    if (summaryFa) {
      summaryFa = summaryFa.replace(/[.،؛]\s*$/, "") + ".";
      summaryFa += ` این گزارش در حوزهٔ ${topicPhrase} توسط رسانهٔ معتبر ${item.sourceName} منتشر شده است. برای مطالعهٔ متن کامل، تصاویر بیشتر و مستندات اصلی می‌توانید مستقیماً وارد لینک مرجع خبر شوید.`;
    } else {
      summaryFa = `گزارش جدید ${item.sourceName} دربارهٔ «${titleFa}» در بخش ${topicPhrase} منتشر شد. برای مطالعهٔ متن کامل و تحلیل‌ها، از طریق لینک مرجع اقدام کنید.`;
    }

    const highlights = [
      `دسته‌بندی موضوعی: ${catLabelFa} (${topicPhrase})`,
      `منبع اصلی انتشار: ${item.sourceName}`,
    ];

    const articleId = `${channel}-${titleFa.replace(/[^\w\u0600-\u06FF]+/g, "-").slice(0, 40)}-${Date.now().toString(36)}`;

    finalArticles.push({
      id: articleId,
      channel,
      category: catId,
      categoryFa: catLabelFa,
      titleFa,
      titleEn: isFa ? "" : item.titleEn,
      isPersianSource: isFa,
      summaryFa,
      highlightsFa: highlights,
      image: item.image,
      sourceId: item.sourceId,
      sourceName: item.sourceName,
      sourceHomepage: item.sourceHomepage,
      url: item.url,
      publishedAt: item.publishedAt,
      alsoReportedBy: [],
      featured: i < 3,
    });
  }

  const sourceReports = [...new Set(topItems.map(i => i.sourceId))].map(sid => {
    const src = topItems.find(i => i.sourceId === sid);
    return {
      id: sid,
      name: src.sourceName,
      homepage: src.sourceHomepage,
      status: "ok",
      feedUsed: src.url,
      count: topItems.filter(i => i.sourceId === sid).length,
      latencyMs: 0,
      noteFa: "",
      publishedCount: topItems.filter(i => i.sourceId === sid).length,
    };
  });

  return jsonResponse(
    {
      channel,
      titleFa: channel === "tech" ? "تازه‌های تکنولوژی" : "آخرین‌های ویدیوگیم",
      titleEn: channel === "tech" ? "Valhalla Tech News" : "Valhalla Gaming News",
      updatedAt: now.toISOString(),
      maxAgeDays: maxAge,
      categories: Object.entries(catMap).map(([id, labelFa]) => ({ id, labelFa })),
      stats: { totalFetched: allItems.length, duplicatesRemoved: allItems.length - unique.length, published: finalArticles.length, sourcesOk: sourceReports.length, sourcesTotal: sources.length },
      sourceReports,
      articles: finalArticles,
    },
    200,
    180
  );
}

const WORKER_VERSION = "2026-12-17-v2";

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (request.method !== "GET") {
      return jsonResponse({ error: "Method Not Allowed" }, 405);
    }

    const url = new URL(request.url);
    if (url.pathname === "/health" || url.pathname === "/") {
      return jsonResponse(
        {
          ok: true,
          service: "valhalla-bazaar-api",
          version: 6,
          sources: ["torob-agg", "technolife", "basalam", "exogame", "fafait", "call2tech", "loadingpc", "amiranexp", "hamora", "avamovie", "farsisaz", "news-live"],
          time: new Date().toISOString(),
        },
        200,
        30
      );
    }

    if (url.pathname === "/go") {
      return handleGo(url);
    }

    const cache = caches.default;
    const cacheKey = new Request(`${url.toString()}&v=${WORKER_VERSION}`, { method: "GET" });
    const forceRefresh = url.searchParams.get("force") === "1";
    if (!forceRefresh) {
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
    }

    let response;
    if (url.pathname === "/search") {
      response = await handleSearch(url);
    } else if (url.pathname === "/avamovie") {
      response = await handleAvaMovie();
    } else if (url.pathname === "/farsisaz") {
      response = await handleFarsisaz();
    } else if (url.pathname === "/news-live") {
      response = await handleLiveNews(url, env);
    } else {
      response = jsonResponse({ error: "Not Found" }, 404);
    }

    if (response.status === 200 && !forceRefresh) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  },
};
