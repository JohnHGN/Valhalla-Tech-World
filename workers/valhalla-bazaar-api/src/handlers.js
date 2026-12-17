/**
 * Valhalla Bazaar API - HTTP Handlers
 */

import { jsonResponse } from "./utils.js";
import { decodeHtmlEntities, fetchWithTimeout } from "./utils.js";
import { AVAMOVIE_FALLBACKS, FARSISAZ_FALLBACKS, FARSISAZ_QUOTES, slugToTitleEn, firstFaHook } from "./constants.js";
import { handleSearch as searchHandler } from "./stores.js";
import { handleLiveNews as liveNewsHandler } from "./news.js";

export async function handleAvaMovie() {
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

export async function handleFarsisaz() {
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

export async function handleGo(url) {
  const { stripTrackingParams, KNOWN_SHOP_DOMAINS } = await import("./constants.js");
  const { resolveTorobRedirectUrl } = await import("./utils.js");
  const { jsonResponse } = await import("./utils.js");
  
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

  const { KNOWN_SHOP_DOMAINS: shopDomains } = await import("./constants.js");
  const knownOrigin = shopDomains[storeName];
  if (knownOrigin) {
    const dest = q ? `${knownOrigin}/?s=${encodeURIComponent(q)}` : knownOrigin;
    return redirect302(dest);
  }
  if (rawU) {
    return redirect302(rawU);
  }
  return jsonResponse({ error: "Missing target" }, 400);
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

export async function handleSearch(url) {
  return searchHandler(url);
}

export async function handleLiveNews(url, env, { translateBatchFn }) {
  return liveNewsHandler(url, env, { translateBatchFn });
}