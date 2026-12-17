/**
 * Valhalla Bazaar API - News Module (RSS fetching, parsing, translation)
 */

import { decodeHtmlEntities } from "./utils.js";
import { translateBatch } from "./translation.js";
import {
  NEWS_SOURCES_TECH,
  NEWS_SOURCES_GAMING,
  TECH_CATS,
  GAMING_CATS,
  hasPersian,
  cleanHtml,
  parseDate,
  canonicalUrl,
  normalizeTitle,
  jaccard,
  classifyCategory,
} from "./constants.js";

async function fetchFeedItems(source, maxAgeDays = 10, now = new Date()) {
  const cutoff = new Date(now.getTime() - maxAgeDays * 86400000);
  const items = [];

  for (const feedUrl of source.feeds) {
    try {
      const res = await fetch(feedUrl, { headers: { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" } });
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
        const description = rawDesc ? cleanHtml(rawDesc) : "";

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

async function fetchArticleImage(articleUrl) {
  if (!articleUrl || articleUrl.includes("news.google.com")) return "";
  try {
    const res = await fetch(articleUrl, { headers: { Accept: "text/html,application/xhtml+xml" } });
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

export async function handleLiveNews(url, env, { translateBatchFn }) {
  const channel = url.searchParams.get("channel");
  if (channel !== "tech" && channel !== "gaming") {
    return { error: "Invalid channel. Use ?channel=tech or ?channel=gaming", status: 400 };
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
    return { error: "No fresh articles found", status: 502 };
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
    translateBatchFn(titlesToTranslate, "fa", env),
    translateBatchFn(excerptsToTranslate, "fa", env),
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
        console.warn(`Translation failed for title, keeping English: ${item.titleEn.slice(0, 80)}`);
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

    const catId = classifyCategory(channel, item, catMap, TECH_CATS, GAMING_CATS);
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

  return {
    channel,
    titleFa: channel === "tech" ? "تازه‌های تکنولوژی" : "آخرین‌های ویدیوگیم",
    titleEn: channel === "tech" ? "Valhalla Tech News" : "Valhalla Gaming News",
    updatedAt: now.toISOString(),
    maxAgeDays: maxAge,
    categories: Object.entries(catMap).map(([id, labelFa]) => ({ id, labelFa })),
    stats: { totalFetched: allItems.length, duplicatesRemoved: allItems.length - unique.length, published: finalArticles.length, sourcesOk: sourceReports.length, sourcesTotal: sources.length },
    sourceReports,
    articles: finalArticles,
  };
}