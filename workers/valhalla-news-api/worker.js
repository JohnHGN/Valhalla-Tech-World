/**
 * Valhalla News Live API - Live RSS fetching, translation & caching
 * Endpoints: /news-live?channel=tech|gaming, /health
 */

const WORKER_VERSION = "2026-12-17-v1";

const MAX_LIVE_FETCHES = 4;
const SUBREQUEST_BUDGET = 4;
const MAX_IMAGE_FETCHES = 2;

/**
 * AI Provider Layer - unified interface for different AI models
 * - NVIDIA: refinement/ranking/summarization of tech/gaming feeds (optional)
 * - Gemini: Persian translation, titles, banners, covers (required)
 */
class AIProvider {
  constructor(env) {
    this.env = env;
    this.nvidiaKey = env.NVIDIA_API_KEY;
    this.geminiKey = env.GEMINI_API_KEY;
    this.geminiModel = env.GEMINI_MODEL || "gemini-1.5-flash";
  }

  /**
   * Check if NVIDIA provider is available (for feed refinement/ranking)
   */
  hasNVIDIA() {
    return !!(
      this.nvidiaKey &&
      !this.nvidiaKey.includes("YOUR_") &&
      !this.nvidiaKey.includes("PLACEHOLDER") &&
      this.nvidiaKey.length >= 20
    );
  }

  /**
   * Check if Gemini provider is available (for translation)
   */
  hasGemini() {
    return !!(
      this.geminiKey &&
      !this.geminiKey.includes("YOUR_") &&
      !this.geminiKey.includes("PLACEHOLDER") &&
      this.geminiKey.length >= 20
    );
  }

  /**
   * NVIDIA Nemotron 3 Ultra - Feed refinement, ranking, summarization
   * Only for tech/gaming feed processing (optional, graceful fallback)
   */
  async nvidiaRefine(items, channel, budget) {
    if (!this.hasNVIDIA() || !items?.length || !tryUseBudget(budget)) {
      return items; // graceful fallback to original items
    }

    try {
      const prompt = channel === "tech"
        ? `Rank and summarize these tech news items. Return top 10 most important with 1-sentence summary each. Output JSON array: ${JSON.stringify(items.slice(0, 20).map(i => ({ title: i.titleEn, excerpt: i.excerptEn, source: i.sourceName })))}`
        : `Rank and summarize these gaming news items. Return top 10 most important with 1-sentence summary each. Output JSON array: ${JSON.stringify(items.slice(0, 20).map(i => ({ title: i.titleEn, excerpt: i.excerptEn, source: i.sourceName })))}`;

      const res = await fetchWithTimeout(
        `https://integrate.api.nvidia.com/v1/chat/completions`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${this.nvidiaKey}`,
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
          body: JSON.stringify({
            model: "nvidia/nemotron-3-ultra",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.1,
            max_tokens: 2048,
            response_format: { type: "json_object" },
          }),
        },
        15000,
        budget
      );

      if (!res.ok) {
        console.warn("NVIDIA refinement failed:", res.status);
        return items;
      }

      const data = await res.json();
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) return items;

      const parsed = JSON.parse(content);
      if (!Array.isArray(parsed)) return items;

      // Merge refined data back to original items
      const refinedMap = new Map(parsed.map(p => [p.title, p]));
      return items.map(item => {
        const refined = refinedMap.get(item.titleEn);
        if (refined) {
          return { ...item, titleEn: refined.title || item.titleEn, excerptEn: refined.summary || item.excerptEn, nvidiaRanked: true };
        }
        return item;
      });
    } catch (e) {
      console.warn("NVIDIA refinement error:", e);
      return items; // graceful fallback
    }
  }

  /**
   * Gemini - Persian translation, titles, banners, covers
   * Used for: translateBatch, titles, banners, covers
   */
  async geminiTranslate(texts, targetLang = "fa", budget) {
    if (!this.hasGemini() || !texts?.length || !tryUseBudget(budget)) {
      return null; // signal to use fallback
    }

    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${this.geminiModel}:generateContent?key=${this.geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [{
                text: `Translate the following texts to natural, fluent ${targetLang === "fa" ? "Persian" : targetLang}. Return ONLY a JSON array of translated strings in the same order. No explanations, no markdown, no extra text.\n\nTexts:\n${texts.map((t, i) => `${i + 1}. ${t}`).join("\n")}`
              }]
            }],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 4096,
              responseMimeType: "application/json",
            },
          }),
        },
        15000,
        budget
      );

      if (!res.ok) return null;
      const data = await res.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!content) return null;

      const match = content.match(/\[[\s\S]*\]/);
      if (!match) return null;
      const parsed = JSON.parse(match[0]);
      if (!Array.isArray(parsed) || parsed.length !== texts.length) return null;
      return parsed.map(t => String(t).trim());
    } catch (e) {
      console.warn("Gemini translation error:", e);
      return null;
    }
  }
}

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

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
  };
}

function jsonResponse(payload, status = 200, maxAge = 0) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(
      status === 200 && maxAge > 0
        ? { "Cache-Control": `public, max-age=${maxAge}` }
        : { "Cache-Control": "no-store" }
    ),
  });
}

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

async function fetchWithTimeout(url, opts = {}, ms = 6500, budget = null) {
  if (budget && budget.used >= MAX_LIVE_FETCHES) {
    throw new Error("Budget exhausted");
  }
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    if (budget) budget.used++;
    return await fetch(url, {
      ...opts,
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ValhallaNews/1.0)",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
        ...(opts.headers || {}),
      },
    });
  } finally {
    clearTimeout(id);
  }
}

function tryUseBudget(budget) {
  if (budget.used >= MAX_LIVE_FETCHES) return false;
  budget.used++;
  return true;
}

async function fetchArticleImage(articleUrl, budget = null) {
  if (!articleUrl || articleUrl.includes("news.google.com")) return "";
  try {
    const res = await fetchWithTimeout(articleUrl, { headers: { Accept: "text/html,application/xhtml+xml" } }, 4000, budget);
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
    const bodyImgMatches = html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi);
    for (const m of bodyImgMatches) {
      const src = m[1];
      if (!src) continue;
      const low = src.toLowerCase();
      if (low.includes("pixel") || low.includes("tracker") || low.includes("1x1") || low.includes("blank.gif") || low.includes("spacer") || low.includes("beacon")) continue;
      let url = src.trim();
      if (url.startsWith("//")) url = "https:" + url;
      if (url.startsWith("http")) return url;
    }
  } catch {}
  return "";
}

async function fetchFeedItems(source, maxAgeDays = 10, now = new Date(), budget = { used: 0 }) {
  const cutoff = new Date(now.getTime() - maxAgeDays * 86400000);
  const items = [];

  for (const feedUrl of source.feeds) {
    try {
      if (!tryUseBudget(budget)) break;
      const res = await fetchWithTimeout(feedUrl, {}, 6500, budget);
      if (!res.ok) continue;
      const xml = await res.text();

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
        const description = rawDesc ? cleanHtml(rawDesc) : "";

        if (!title || !link) continue;
        if (pubDate < cutoff) continue;

        const excl = (source.exclude || []).map(e => e.toLowerCase());
        const hay = (title + " " + description).toLowerCase();
        if (excl.length && excl.some(e => hay.includes(e))) continue;

        const req = (source.require || []).map(r => r.toLowerCase());
        if (req.length && !req.some(r => hay.includes(r))) continue;

        let imgUrl = "";
        const mediaContentMatch = entryXml.match(/<media:content[^>]+url=["']([^"']+)["']/i);
        if (mediaContentMatch && mediaContentMatch[1]) {
          imgUrl = mediaContentMatch[1];
        } else {
          const mediaThumbMatch = entryXml.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
          if (mediaThumbMatch && mediaThumbMatch[1]) {
            imgUrl = mediaThumbMatch[1];
          } else {
            const enclosureMatch = entryXml.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image\/[^"']*["']/i);
            if (enclosureMatch && enclosureMatch[1]) {
              imgUrl = enclosureMatch[1];
            } else {
              const descHtml = rawDesc || "";
              const imgMatches = descHtml.matchAll(/<img[^>]+src=["']([^"']+)["']/gi);
              for (const m of imgMatches) {
                const src = m[1];
                if (!src) continue;
                const low = src.toLowerCase();
                if (low.includes("pixel") || low.includes("tracker") || low.includes("1x1") || low.includes("blank.gif") || low.includes("spacer") || low.includes("beacon")) continue;
                imgUrl = src;
                break;
              }
            }
          }
        }

        const canonUrl = canonicalUrl(link);

        if (!imgUrl && link && tryUseBudget(budget) && budget.imageFetches < (budget.maxImageFetches || MAX_IMAGE_FETCHES)) {
          budget.imageFetches++;
          imgUrl = await fetchArticleImage(link, budget);
        }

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
  return t.toLowerCase().replace(/[^\w\s\u0600-\u06FF]/g, " ").replace(/\s+/g, " ").trim();
}

function jaccard(a, b) {
  const sa = new Set(a.split(/\s+/).filter(Boolean));
  const sb = new Set(b.split(/\s+/).filter(Boolean));
  if (!sa.size && !sb.size) return 1;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  return inter / (sa.size + sb.size - inter);
}

function classifyCategory(channel, item, catMap, techCats, gamingCats) {
  const cats = channel === "tech" ? techCats : gamingCats;
  const text = (item.titleEn + " " + item.excerptEn).toLowerCase();
  for (const [id, keywords] of Object.entries(channel === "tech" ? { 
    ai: ["ai", "artificial intelligence", "machine learning", "llm", "gpt", "neural", "model"],
    hardware: ["cpu", "gpu", "chip", "processor", "hardware", "ssd", "ram", "nvidia", "amd", "intel"],
    gadgets: ["phone", "mobile", "laptop", "tablet", "watch", "pixel", "iphone", "galaxy", "xiaomi"],
    software: ["windows", "macos", "linux", "app", "software", "update", "security", "browser"]
  } : {
    pc: ["pc", "steam", "windows", "desktop", "gpu", "graphics"],
    console: ["playstation", "ps5", "ps4", "xbox", "nintendo", "switch"],
    releases: ["release", "launch", "trailer", "gameplay", "preview", "review"],
    industry: ["studio", "developer", "publisher", "acquisition", "layoff", "funding"]
  })) {
    if (keywords.some(k => text.includes(k))) return id;
  }
  return item.defaultCategory || (channel === "tech" ? "gadgets" : "releases");
}

async function translateWithGemini(texts, targetLang = "fa", env, budget = null) {
  const provider = new AIProvider(env);
  return provider.geminiTranslate(texts, targetLang, budget);
}

async function translateWithGoogle(texts, targetLang = "fa", budget = null) {
  if (!texts?.length) return null;
  try {
    const res = await fetchWithTimeout(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(texts.join("|||"))}`,
      { headers: { "User-Agent": "Mozilla/5.0" } },
      10000,
      budget
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data[0] || !Array.isArray(data[0])) return null;
    const translations = data[0].map(d => d[0]).filter(Boolean);
    if (translations.length !== texts.length) return null;
    return translations.map(t => t.replace(/\|\|\|/g, "").trim());
  } catch (e) {
    console.warn("Google translation error:", e);
    return null;
  }
}

async function translateWithMyMemory(texts, targetLang = "fa", budget = null) {
  if (!texts?.length) return null;
  try {
    const res = await fetchWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texts.join("|||"))}&langpair=en|${targetLang}`,
      { headers: { "User-Agent": "Mozilla/5.0" } },
      10000,
      budget
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.matches || !Array.isArray(data.matches)) return null;
    const translations = data.matches.map(m => m.translation).filter(Boolean);
    if (translations.length !== texts.length) return null;
    return translations.map(t => t.replace(/\|\|\|/g, "").trim());
  } catch (e) {
    console.warn("MyMemory translation error:", e);
    return null;
  }
}

function cleanTranslationArtifacts(text) {
  if (!text) return "";
  return String(text)
    .replace(/[\[\]\(\)\{\}\<\>]/g, "")
    .replace(/\s*[.,;:!?]\s*[.,;:!?]+\s*/g, " ")
    .replace(/\s*[.]{2,}\s*/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^\s*[.،؛]\s*/, "")
    .replace(/\s*[.،؛]\s*$/, "")
    .trim();
}

async function translateSingle(text, targetLang, env, budget = null) {
  const googleResult = await translateWithGoogle([text], targetLang, budget);
  if (googleResult?.[0]) return cleanTranslationArtifacts(googleResult[0]);
  const mymemoryResult = await translateWithMyMemory([text], targetLang, budget);
  if (mymemoryResult?.[0]) return cleanTranslationArtifacts(mymemoryResult[0]);
  const geminiResult = await translateWithGemini([text], targetLang, env, budget);
  if (geminiResult?.[0]) return cleanTranslationArtifacts(geminiResult[0]);
  return null;
}

async function translateBatch(texts, targetLang, env, budget = null) {
  if (!texts?.length) return texts;
  
  // Priority 1: Google Translate (free, no API key needed)
  const googleResult = await translateWithGoogle(texts, targetLang, budget);
  if (googleResult && googleResult.every(t => t && t.trim())) {
    return googleResult.map(cleanTranslationArtifacts);
  }
  
  // Priority 2: MyMemory (free, no API key needed)
  const mymemoryResult = await translateWithMyMemory(texts, targetLang, budget);
  if (mymemoryResult && mymemoryResult.every(t => t && t.trim())) {
    return mymemoryResult.map(cleanTranslationArtifacts);
  }
  
  // Priority 3: Gemini (requires API key)
  const geminiResult = await translateWithGemini(texts, targetLang, env, budget);
  if (geminiResult && geminiResult.every(t => t && t.trim())) {
    return geminiResult.map(cleanTranslationArtifacts);
  }
  
  // Fallback: translate single with delays
  const results = [];
  for (const text of texts) {
    if (budget && budget.used >= MAX_LIVE_FETCHES) {
      results.push(text);
      continue;
    }
    const single = await translateSingle(text, targetLang, env, budget);
    results.push(single || text);
    await new Promise(r => setTimeout(r, 50));
  }
  return results.map(cleanTranslationArtifacts);
}

async function translateWithCache(texts, targetLang, env, type, kv, budget) {
  if (!texts?.length) return texts;
  if (!tryUseBudget(budget)) return texts;

  const cached = await Promise.all(texts.map(async (t) => {
    if (!tryUseBudget(budget)) return null;
    const key = `trans:${type}:${targetLang}:${t.slice(0, 100)}`;
    const val = await kv.get(key);
    return val || null;
  }));

  const missing = texts.filter((_, i) => !cached[i]);
  if (missing.length === 0) return cached;
  if (!tryUseBudget(budget)) return texts.map((t, i) => cached[i] || t);

  const translated = await translateBatch(missing, targetLang, env, budget);
  if (!tryUseBudget(budget)) return texts.map((t, i) => cached[i] || translated[missing.indexOf(t)] || t);

  await Promise.all(missing.map(async (t, i) => {
    if (!tryUseBudget(budget)) return;
    const key = `trans:${type}:${targetLang}:${t.slice(0, 100)}`;
    await kv.put(key, translated[i], { expirationTtl: 86400 * 7 });
  }));

  return texts.map((t, i) => cached[i] || translated[missing.indexOf(t)] || t);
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
  const cache = caches.default;
  const cacheKey = new Request(`${url.toString()}&v=${WORKER_VERSION}`, { method: "GET" });

  if (!forceRefresh) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }

  const maxImageFetches = forceRefresh ? 0 : MAX_IMAGE_FETCHES;
  const budget = { used: 0, imageFetches: 0, maxImageFetches };
  const allItems = [];
  let successfulSources = 0;

  try {
    // Process sources SEQUENTIALLY, stop after 2 successful sources
    for (const source of sources) {
      if (successfulSources >= 2) break;
      if (!tryUseBudget(budget)) break;

      const items = await fetchFeedItems(source, maxAge, now, budget);
      if (items.length > 0) {
        allItems.push(...items);
        successfulSources++;
      }
      if (budget.used >= MAX_LIVE_FETCHES) break;
    }

    if (allItems.length === 0) {
      const stale = await cache.match(cacheKey);
      if (stale) return stale;
      return jsonResponse({
        ok: true,
        degraded: true,
        articles: [],
        error: "subrequest_limit",
        message: "No fresh articles - budget exhausted"
      }, 200);
    }

    // NVIDIA refinement/ranking (optional, graceful fallback if no key)
    const provider = new AIProvider(env);
    const refinedItems = await provider.nvidiaRefine(allItems, channel, budget);

    const unique = deduplicate(refinedItems, 48);
    unique.sort((a, b) => b.publishedTs - a.publishedTs);

    const topItems = unique.slice(0, channel === "tech" ? 40 : 60);

    const englishItems = topItems.filter(item => item.sourceLanguage !== "fa" && !hasPersian(item.titleEn));
    const persianItems = topItems.filter(item => item.sourceLanguage === "fa" || hasPersian(item.titleEn));

    const titlesToTranslate = englishItems.map(item => item.titleEn);
    const excerptsToTranslate = englishItems.map(item => item.excerptEn);

    let translatedTitles = titlesToTranslate;
    let translatedExcerpts = excerptsToTranslate;

    // Translation: always attempt with KV cache first, then live if budget allows
    // For force=1 (manual refresh), still use KV cache but don't make live translation calls
    const kv = env.VALHALLA_NEWS_CACHE;
    let translationStatus = "none";
    let titlesFromCache = 0;
    let excerptsFromCache = 0;

    if (englishItems.length > 0 && kv && tryUseBudget(budget)) {
      // Titles
      const titleResult = await translateWithCache(titlesToTranslate, "fa", env, "title", kv, budget);
      translatedTitles = titleResult;
      titlesFromCache = titleResult.filter((t, i) => t !== titlesToTranslate[i]).length;

      if (tryUseBudget(budget)) {
        // Excerpts
        const excerptResult = await translateWithCache(excerptsToTranslate, "fa", env, "excerpt", kv, budget);
        translatedExcerpts = excerptResult;
        excerptsFromCache = excerptResult.filter((t, i) => t !== excerptsToTranslate[i]).length;
      }

      translationStatus = "kv";
      if (titlesFromCache > 0 || excerptsFromCache > 0) translationStatus = "kv-hit";
    }

    // Apply translations to items
    const titleMap = new Map(englishItems.map((item, i) => [item.titleEn, translatedTitles[i]]));
    const excerptMap = new Map(englishItems.map((item, i) => [item.titleEn, translatedExcerpts[i]]));

    const finalArticles = topItems.map(item => {
      if (item.sourceLanguage === "fa" || hasPersian(item.titleEn)) {
        return {
          ...item,
          titleFa: item.titleEn,
          summaryFa: item.excerptEn.slice(0, 300),
          isPersianSource: true,
        };
      }
      return {
        ...item,
        titleFa: titleMap.get(item.titleEn) || item.titleEn,
        summaryFa: excerptMap.get(item.titleEn) || item.excerptEn.slice(0, 300),
        isPersianSource: false,
      };
    });

    // Limit final articles to 12-14
    const limitedArticles = finalArticles.slice(0, channel === "tech" ? 14 : 12);

  const degraded = budget.used >= MAX_LIVE_FETCHES || allItems.length < topItems.length;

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

  const response = jsonResponse(
    {
      channel,
      titleFa: channel === "tech" ? "تازه‌های تکنولوژی" : "آخرین‌های ویدیوگیم",
      titleEn: channel === "tech" ? "Valhalla Tech News" : "Valhalla Gaming News",
      updatedAt: now.toISOString(),
      maxAgeDays: maxAge,
      categories: Object.entries(catMap).map(([id, labelFa]) => ({ id, labelFa })),
      stats: { totalFetched: allItems.length, duplicatesRemoved: allItems.length - unique.length, published: limitedArticles.length, sourcesOk: sourceReports.length, sourcesTotal: sources.length, budgetUsed: budget.used, degraded },
      translation: { status: translationStatus, titlesFromCache, excerptsFromCache },
      sourceReports,
      articles: limitedArticles,
      degraded,
    },
    200,
    1800
  );

  await cache.put(cacheKey, response.clone());
  return response;
} catch (err) {
  console.error("handleLiveNews error:", err);
  // Return degraded 200 instead of 502 to avoid browser console errors
  return jsonResponse({
    ok: true,
    degraded: true,
    articles: [],
    error: "subrequest_limit",
    message: err instanceof Error ? err.message : String(err)
  }, 200);
}
}

export default {
  async fetch(request, env, ctx) {
    try {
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
            service: "valhalla-news-api",
            version: 1,
            sources: ["news-live"],
            time: new Date().toISOString(),
          },
          200,
          30
        );
      }

      if (url.pathname === "/news-live") {
        return await handleLiveNews(url, env);
      }

      return jsonResponse({ error: "Not Found" }, 404);
    } catch (err) {
      console.error("News worker unhandled error:", err);
      return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 500);
    }
  },
};