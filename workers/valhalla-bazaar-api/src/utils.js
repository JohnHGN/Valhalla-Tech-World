/**
 * Valhalla Bazaar API - Shared Utilities
 */

export const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

export function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
    ...extra,
  };
}

export function jsonResponse(payload, status = 200, maxAge = 180) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(
      status === 200
        ? { "Cache-Control": `public, max-age=${maxAge}` }
        : { "Cache-Control": "no-store" }
    ),
  });
}

export function toAsciiDigits(str) {
  return String(str || "")
    .replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)));
}

export function normalizeBilingual(str) {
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

export function hasExcludedWord(str, excludedKeywords) {
  const norm = normalizeBilingual(str);
  return excludedKeywords.some((kw) => norm.includes(normalizeBilingual(kw)));
}

export function decodeHtmlEntities(s) {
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

export function canonicalShopName(name) {
  const s = String(name || "").trim();
  if (s === "اگزو گیم" || s === "فروشگاه اگزو گیم") return "اگزوگیم";
  if (s === "تکنو لایف") return "تکنولایف";
  if (s === "دیجی کالا") return "دیجی‌کالا";
  if (s === "فافا آی تی") return "فافا آی‌تی";
  return s;
}

export async function fetchWithTimeout(url, opts = {}, ms = 6500) {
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

export function normalizeStoreQuery(query) {
  return toAsciiDigits(query)
    .replace(/[\u064B-\u065F\u0670\u200c\u200f]+/g, " ")
    .replace(/[يی]/g, "ی")
    .replace(/[كک]/g, "ک")
    .replace(/(^|\s)ایفون(?=\s|$)/g, "$1آیفون")
    .replace(/پرومکس/g, "پرو مکس")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripTrackingParams(rawUrl) {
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

export function hasPersian(text) {
  return /[\u0600-\u06FF]/.test(text);
}

export function cleanHtml(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseDate(raw) {
  if (!raw) return new Date();
  try {
    const d = new Date(raw);
    if (!isNaN(d.getTime())) return d;
  } catch {}
  return new Date();
}

export function canonicalUrl(url) {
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

export function normalizeTitle(t) {
  return (t || "").toLowerCase().replace(/[^\w\u0600-\u06FF\s]/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(w => w.length > 1);
}

export function jaccard(a, b) {
  const setA = new Set(a);
  const setB = new Set(b);
  const inter = [...setA].filter(x => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union ? inter / union : 0;
}

export function slugToTitleEn(slug) {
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

export function firstFaHook(descHtml, titleFa) {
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

export function buildClusterKey(title, softGenericWords) {
  const norm = normalizeBilingual(title)
    .replace(
      /\b(مدل|ظرفیت|حافظه|رم|رنگ|مشکی|سفید|آبی|تیتانیوم|دو سیم کارت|دوسیم کارت|رجیستر شده|رجیستر نشده|نات اکتیو|پلمپ|ریجن|اروپا|آمریکا|ژاپن|ویتنام|چین|با گارانتی|گارانتی|ارسال فوری|فول بازی|آکبند|نو|یک ترابایت|ترابایت|گیگابایت)\b/g,
      " "
    )
    .replace(/[^\w\u0600-\u06FF]+/g, " ")
    .trim();
  const toks = norm.split(/\s+/).filter((w) => w.length >= 2 && !softGenericWords.has(w));
  return toks.slice(0, 4).join("-") || "product";
}

export function tokenMatchesTitle(normTitle, compactTitle, tok) {
  if (/^[a-z0-9-]+$/i.test(tok) && /\d/.test(tok)) {
    const esc = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(^|[^0-9])${esc}(?=[^0-9]|$)`);
    return re.test(normTitle) || re.test(compactTitle);
  }
  return normTitle.includes(tok) || (tok.length >= 3 && compactTitle.includes(tok));
}

export function scoreRelevance(itemTitle, query, excludedKeywords, spamWordsRe, accessoryRejectWords, softGenericWords) {
  const normTitle = normalizeBilingual(itemTitle);
  const compactTitle = normTitle.replace(/\s+/g, "");
  const normQ = normalizeBilingual(query);
  const allTokens = normQ.split(/\s+/).filter((t) => t.length >= 1);
  if (!allTokens.length) return 10;

  for (const spam of excludedKeywords) {
    const normSpam = normalizeBilingual(spam);
    if (!normQ.includes(normSpam) && normTitle.includes(normSpam)) {
      return -140;
    }
  }

  if (!spamWordsRe.test(normQ) && spamWordsRe.test(normTitle)) {
    return -140;
  }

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

  const queryHasAcc = accessoryRejectWords.some((w) => normQ.includes(normalizeBilingual(w)));
  if (!queryHasAcc) {
    const prefixTitle = normTitle.slice(0, 34);
    for (const w of accessoryRejectWords) {
      const nw = normalizeBilingual(w);
      if (prefixTitle.includes(nw)) return -120;
    }
  }

  const coreTokens = allTokens.filter((t) => !softGenericWords.has(t));
  const required = coreTokens.length ? coreTokens : allTokens;

  let matchedCore = 0;
  for (const tok of required) {
    if (tokenMatchesTitle(normTitle, compactTitle, tok)) {
      matchedCore++;
    } else if (/^\d/.test(tok) || /^[a-z0-9]{2,}$/.test(tok)) {
      return -100;
    }
  }

  const minCoreRatio = required.length <= 2 ? 1.0 : 0.72;
  if (matchedCore / required.length < minCoreRatio) return -100;

  let score = matchedCore * 40;
  for (const tok of allTokens) {
    if (softGenericWords.has(tok) && normTitle.includes(tok)) score += 10;
  }
  if (normTitle.includes(normQ) || compactTitle.includes(normQ.replace(/\s+/g, ""))) score += 55;
  return score;
}

export function classifyCategory(channel, item, catMap, TECH_CATS, GAMING_CATS) {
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

export function buildBasalamQueries(rawQuery, normalizeBilingualFn, toAsciiDigitsFn) {
  const spacedFa = toAsciiDigitsFn(rawQuery)
    .replace(/[\u064B-\u065F\u0670\u200c\u200f]+/g, " ")
    .replace(/[يی]/g, "ی")
    .replace(/[كک]/g, "ک")
    .replace(/پرومکس/g, "پرو مکس")
    .replace(/ایفون/g, "آیفون")
    .replace(/\s+/g, " ")
    .trim();
  const bilingual = normalizeBilingualFn(rawQuery);
  const out = [];
  for (const cand of [spacedFa, bilingual, rawQuery.trim()]) {
    if (cand && !out.includes(cand)) out.push(cand);
  }
  return out;
}