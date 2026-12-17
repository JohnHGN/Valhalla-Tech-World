/**
 * Valhalla Bazaar API - Store Search Modules
 */

import { decodeHtmlEntities } from "./utils.js";
import {
  UA,
  EXCLUDED_KEYWORDS,
  SOFT_GENERIC_WORDS,
  KNOWN_SHOP_DOMAINS,
  MAX_SANE_PRICE_TOMAN,
  NON_TECH_SPAM_PHRASES,
  NON_TECH_SPAM_WORDS_RE,
  ACCESSORY_REJECT_WORDS,
  WOO_STORES,
} from "./constants.js";
import { fetchWithTimeout, canonicalShopName, hasExcludedWord, normalizeStoreQuery, buildClusterKey, buildBasalamQueries, scoreRelevance, tokenMatchesTitle, toAsciiDigits, stripTrackingParams, normalizeBilingual } from "./utils.js";

export async function searchTechnolife(query) {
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
    return out;
  } catch {
    return [];
  }
}

export async function searchBasalam(query, page = 0) {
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
      if (!vendorName || hasExcludedWord(vendorName, EXCLUDED_KEYWORDS)) continue;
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

export async function searchTorob(query, page = 0, workerOrigin = "") {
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
        score: scoreRelevance(`${c.name1 || ""} ${c.name2 || ""}`, query, EXCLUDED_KEYWORDS, NON_TECH_SPAM_WORDS_RE, ACCESSORY_REJECT_WORDS, SOFT_GENERIC_WORDS),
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
      const clusterId = String(pack.cand.random_key || buildClusterKey(baseTitle, SOFT_GENERIC_WORDS));
      const baseImg = pack.detail.image_url || pack.cand.image_url || "";
      const rawOffers = pack.detail?.products_info?.result || [];
      for (const off of rawOffers) {
        if (!off?.availability) continue;
        const price = Math.round(Number(off.price || 0));
        if (price < 50000) continue;
        const rawShop = canonicalShopName(off.shop_name || "");
        if (!rawShop || hasExcludedWord(rawShop, EXCLUDED_KEYWORDS)) continue;
        const offTitle = String(off.name1 || baseTitle).trim();
        if (hasExcludedWord(offTitle, EXCLUDED_KEYWORDS)) continue;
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

export async function searchExoGame(query) {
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

export async function searchFafaIT(query) {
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

export async function searchWooStore(origin, storeName, cityLabel, query) {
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

export async function handleSearch(url) {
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

  const bsVariants = buildBasalamQueries(q, normalizeBilingual, toAsciiDigits);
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
    if (hasExcludedWord(off.storeName, EXCLUDED_KEYWORDS) || hasExcludedWord(off.title, EXCLUDED_KEYWORDS)) continue;
    const normOffTitle = normalizeBilingual(off.title);
    if (
      !queryHasAcc &&
      off.priceToman < 25000000 &&
      ACCESSORY_REJECT_WORDS.some((w) => normOffTitle.includes(normalizeBilingual(w)))
    ) {
      continue;
    }

    let sc = scoreRelevance(off.title, q, EXCLUDED_KEYWORDS, NON_TECH_SPAM_WORDS_RE, ACCESSORY_REJECT_WORDS, SOFT_GENERIC_WORDS);
    if (off.source === "torob-agg") {
      if (sc <= -130) continue;
      sc = Math.max(sc, off._torobBaseScore || 30);
    }
    if (sc < 0) continue;
    const dedupeKey = `${off.storeName}|${off.priceToman}|${off.clusterKey || off.title.slice(0, 32)}`;
    if (seenOfferKey.has(dedupeKey)) continue;
    seenOfferKey.add(dedupeKey);
    scored.push({ ...off, _score: sc });
  }

  const highValueExists = scored.some((o) => o.priceToman >= 12000000);
  const maxGenuineIphone = scored
    .filter((o) => normalizeBilingual(o.title).includes("iphone"))
    .reduce((m, o) => Math.max(m, o.priceToman), 0);
  const byCluster = new Map();
  for (const off of scored) {
    if (!queryHasAcc && highValueExists && off.priceToman < 1800000 && !off.trustedRetail) {
      continue;
    }
    if (!queryHasAcc && normQ.includes("iphone") && maxGenuineIphone >= 200000000 && off.priceToman < maxGenuineIphone * 0.28) {
      continue;
    }
    const ck = off.clusterKey || buildClusterKey(off.baseTitle || off.title, SOFT_GENERIC_WORDS);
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

  const products = clusterProducts(cleaned, SOFT_GENERIC_WORDS);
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