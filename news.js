/* =========================================================
   Valhalla Live News Hub & Dedicated Reader (news.js)
   Powers:
     - Home Page Embedded Sections: #tech-news & #gaming-news
     - Standalone News Hubs: tech-news.html & gaming-news.html
     - URL-Routed Article Detail View (?article=<id>) & Home Reader Modal
   ========================================================= */
(function () {
  "use strict";

  const PAGE_MAP = {
    tech: "tech-news.html",
    gaming: "gaming-news.html",
  };

  function escapeHtml(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRelativeFa(isoDate) {
    if (!isoDate) return "";
    const ts = new Date(isoDate).getTime();
    if (!Number.isFinite(ts)) return "";
    const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
    const toFa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
    if (diffMin < 5) return "لحظاتی پیش";
    if (diffMin < 60) return `${toFa(diffMin)} دقیقه پیش`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${toFa(diffHr)} ساعت پیش`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay <= 7) return `${toFa(diffDay)} روز پیش`;
    return formatExactDateFa(isoDate);
  }

  function formatExactDateFa(isoDate) {
    if (!isoDate) return "";
    const dt = new Date(isoDate);
    if (Number.isNaN(dt.getTime())) return "";
    try {
      return new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(dt);
    } catch {
      return dt.toLocaleDateString("fa-IR");
    }
  }

  function makeFallbackCover(channel, categoryFa) {
    const isTech = channel === "tech";
    const bgA = isTech ? "%230d2428" : "%231d1329";
    const bgB = isTech ? "%230a1114" : "%230b0d14";
    const glow = isTech ? "%2316D0BA" : "%23A855F7";
    const label = encodeURIComponent(categoryFa || (isTech ? "فناوری" : "ویدیوگیم"));
    const tag = isTech ? "VALHALLA TECH WIRE" : "VALHALLA GAMING WIRE";
    return `data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='${bgA}'/><stop offset='100%25' stop-color='${bgB}'/></linearGradient><radialGradient id='r' cx='72%25' cy='28%25' r='55%25'><stop offset='0%25' stop-color='${glow}' stop-opacity='0.34'/><stop offset='100%25' stop-color='${glow}' stop-opacity='0'/></radialGradient></defs><rect width='800' height='500' fill='url(%23g)'/><rect width='800' height='500' fill='url(%23r)'/><path d='M0 390 Q240 310 480 370 T800 330' stroke='${glow}' stroke-opacity='0.28' stroke-width='2.5' fill='none'/><text x='400' y='230' fill='%23FDFEFE' fill-opacity='0.22' font-family='sans-serif' font-size='24' font-weight='700' text-anchor='middle'>${tag}</text><text x='400' y='270' fill='${glow}' fill-opacity='0.78' font-family='sans-serif' font-size='28' font-weight='800' text-anchor='middle'>${label}</text></svg>`;
  }

  function getInitialChannelData(channel) {
    if (channel === "tech" && window.__VALHALLA_TECH_NEWS__) {
      return window.__VALHALLA_TECH_NEWS__;
    }
    if (channel === "gaming" && window.__VALHALLA_GAMING_NEWS__) {
      return window.__VALHALLA_GAMING_NEWS__;
    }
    return null;
  }

  function normalizeArticleUrl(raw) {
    if (!raw) return "";
    try {
      const u = new URL(String(raw).trim());
      const host = u.hostname.toLowerCase().replace(/^www\./, "");
      const drop = new Set(["ref", "source", "fbclid", "gclid", "mc_cid", "mc_eid", "taid", "ocid", "cmpid", "guccounter", "guce_referrer"]);
      const params = [];
      u.searchParams.forEach((v, k) => {
        const kl = k.toLowerCase();
        if (!kl.startsWith("utm_") && !drop.has(kl)) params.push([k, v]);
      });
      const qs = new URLSearchParams(params).toString();
      const path = (u.pathname.replace(/\/+$/, "") || "/");
      return `https://${host}${path}${qs ? "?" + qs : ""}`;
    } catch {
      return String(raw).trim().toLowerCase();
    }
  }

  function mergeChannelPayloads(base, incoming) {
    if (!base && !incoming) return null;
    if (!base) return incoming;
    if (!incoming) return base;

    const byKey = new Map();
    const urlToKey = new Map();

    const upsert = (art, preferIncoming) => {
      if (!art || typeof art !== "object") return;
      const aid = String(art.id || "").trim();
      const normUrl = normalizeArticleUrl(art.url);
      if (!aid && !normUrl) return;
      const existingKey = byKey.has(aid) ? aid : (normUrl && urlToKey.has(normUrl) ? urlToKey.get(normUrl) : null);
      if (!existingKey) {
        const key = aid || normUrl;
        byKey.set(key, { ...art });
        if (normUrl) urlToKey.set(normUrl, key);
        return;
      }
      const prev = byKey.get(existingKey);
      if (preferIncoming) {
        const merged = { ...prev, ...art };
        if (!art.image && prev.image) merged.image = prev.image;
        if (!art.summaryFa && prev.summaryFa) merged.summaryFa = prev.summaryFa;
        if (!art.titleFa && prev.titleFa) merged.titleFa = prev.titleFa;
        const also = [...new Set([...(art.alsoReportedBy || []), ...(prev.alsoReportedBy || [])])].filter(
          (n) => n && n !== merged.sourceName
        );
        if (also.length) merged.alsoReportedBy = also;
        byKey.set(existingKey, merged);
      } else if (!prev.image && art.image) {
        prev.image = art.image;
      }
      if (normUrl) urlToKey.set(normUrl, existingKey);
    };

    (base.articles || []).forEach((a) => upsert(a, false));
    (incoming.articles || []).forEach((a) => upsert(a, true));

    const articles = Array.from(byKey.values()).sort((a, b) => {
      const ta = Date.parse(a.publishedAt || "") || 0;
      const tb = Date.parse(b.publishedAt || "") || 0;
      return tb - ta;
    });

    const pubCounts = {};
    articles.forEach((a) => {
      if (a.sourceId) pubCounts[a.sourceId] = (pubCounts[a.sourceId] || 0) + 1;
    });

    const reportMap = new Map();
    [...(base.sourceReports || []), ...(incoming.sourceReports || [])].forEach((rep) => {
      if (!rep || !rep.id) return;
      reportMap.set(rep.id, { ...(reportMap.get(rep.id) || {}), ...rep });
    });
    articles.forEach((a) => {
      if (a.sourceId && !reportMap.has(a.sourceId)) {
        reportMap.set(a.sourceId, {
          id: a.sourceId,
          name: a.sourceName || a.sourceId,
          homepage: a.sourceHomepage || "",
          status: "ok",
          count: 0,
          noteFa: "موجود در آرشیو",
        });
      }
    });
    const sourceReports = Array.from(reportMap.values()).map((rep) => ({
      ...rep,
      publishedCount: pubCounts[rep.id] || 0,
    }));

    const baseTs = Date.parse(base.updatedAt || "") || 0;
    const incTs = Date.parse(incoming.updatedAt || "") || 0;
    const updatedAt = incTs >= baseTs ? (incoming.updatedAt || base.updatedAt) : (base.updatedAt || incoming.updatedAt);

    return {
      ...base,
      ...incoming,
      updatedAt,
      categories: Array.isArray(incoming.categories) && incoming.categories.length ? incoming.categories : base.categories,
      stats: {
        ...(base.stats || {}),
        ...(incoming.stats || {}),
        published: articles.length,
        archiveTotal: Math.max(articles.length, Number(base.stats?.archiveTotal || 0), Number(incoming.stats?.archiveTotal || 0)),
      },
      sourceReports,
      articles,
    };
  }

  async function fetchFreshChannelData(channel, force = false, signal, options = {}) {
    const { includeArchive = false, baseData = null } = options;
    const ts = Date.now();
    const fetchJson = async (url) => {
      const res = await fetch(url, { cache: "no-store", signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json || !Array.isArray(json.articles) || !json.articles.length) {
        throw new Error("Empty feed");
      }
      return json;
    };

    const workerUrl = `https://valhalla-news-api.valhalla-hq.workers.dev/news-live?channel=${channel}${force ? "&force=1" : ""}&_t=${ts}`;
    const liveJsonUrl = `assets/news/${channel}-news.json?t=${ts}`;
    const archiveUrl = `assets/news/${channel}-archive.json?t=${ts}`;

    const jobs = [
      includeArchive ? fetchJson(archiveUrl) : Promise.reject(new Error("skip")),
      fetchJson(liveJsonUrl),
      fetchJson(workerUrl),
    ];

    const [archiveRes, liveRes, workerRes] = await Promise.allSettled(jobs);
    if (
      (archiveRes.status === "rejected" && archiveRes.reason?.name === "AbortError") ||
      (liveRes.status === "rejected" && liveRes.reason?.name === "AbortError") ||
      (workerRes.status === "rejected" && workerRes.reason?.name === "AbortError")
    ) {
      const abortErr = new Error("Aborted");
      abortErr.name = "AbortError";
      throw abortErr;
    }

    let merged = baseData || null;
    let gotAny = false;
    // Merge archive first, then latest hourly JSON, then live worker so older articles are NEVER dropped
    for (const res of [archiveRes, liveRes, workerRes]) {
      if (res.status === "fulfilled" && res.value) {
        merged = mergeChannelPayloads(merged, res.value);
        gotAny = true;
      }
    }

    if (!gotAny) {
      throw new Error("خطا در دریافت اخبار تازه");
    }
    return merged;
  }

  function buildCardHtml(article, index, options) {
    const { isFeatured = false, standalone = false } = options || {};
    const pageUrl = `${PAGE_MAP[article.channel]}?article=${encodeURIComponent(article.id)}`;
    const fallbackSrc = makeFallbackCover(article.channel, article.categoryFa);
    const imgSrc = article.image || fallbackSrc;
    const relTime = formatRelativeFa(article.publishedAt);
    const exactTime = formatExactDateFa(article.publishedAt);
    const alsoCount = Array.isArray(article.alsoReportedBy) ? article.alsoReportedBy.length : 0;

    return `
      <article class="news-card${isFeatured ? " is-featured" : ""}" data-news-id="${escapeHtml(article.id)}" data-news-channel="${escapeHtml(article.channel)}">
        <div class="news-card-cover" role="button" tabindex="0" data-open-news="${escapeHtml(article.id)}" aria-label="مشاهده جزئیات خبر: ${escapeHtml(article.titleFa)}">
          <img
            src="${escapeHtml(imgSrc)}"
            alt="${escapeHtml(article.titleFa)}"
            loading="lazy"
            decoding="async"
            onerror="this.onerror=null;this.src='${fallbackSrc}'"
          />
          <div class="news-cover-top">
            <span class="news-cat-badge">${escapeHtml(article.categoryFa)}</span>
            <span class="news-source-badge" dir="auto">${escapeHtml(article.sourceName)}</span>
          </div>
          <div class="news-cover-title-overlay">
            <div class="news-cover-title-glass">
              <h3>${escapeHtml(article.titleFa)}</h3>
            </div>
          </div>
        </div>
        <div class="news-card-body">
          <p class="news-card-summary">${escapeHtml(article.summaryFa)}</p>
          <div class="news-card-meta">
            <span class="news-card-meta-date" title="${escapeHtml(exactTime)}">
              <span aria-hidden="true">🕒</span>
              <span>${escapeHtml(relTime)}</span>
            </span>
          </div>
          <div class="news-card-foot">
            <button type="button" class="news-detail-trigger" data-open-news="${escapeHtml(article.id)}">
              <span>${standalone ? "خواندن جزئیات خبر" : "جزئیات و خلاصه کامل"}</span>
              <span aria-hidden="true">←</span>
            </button>
            <a class="news-ext-link" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">
              <span>${escapeHtml(article.sourceName)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function buildDetailMarkup(article, related, options) {
    const { inModal = false } = options || {};
    const fallbackSrc = makeFallbackCover(article.channel, article.categoryFa);
    const imgSrc = article.image || fallbackSrc;
    const exactTime = formatExactDateFa(article.publishedAt);
    const relTime = formatRelativeFa(article.publishedAt);
    const pageUrl = `${PAGE_MAP[article.channel]}?article=${encodeURIComponent(article.id)}`;
    const alsoList = Array.isArray(article.alsoReportedBy) ? article.alsoReportedBy : [];

    const highlightsHtml = (article.highlightsFa || [])
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join("");

    const relatedHtml =
      related && related.length
        ? `
      <div class="news-related-block">
        <h3>خبرهای مرتبط در این حوزه</h3>
        <div class="news-related-grid">
          ${related.map((rel, i) => buildCardHtml(rel, i, { isFeatured: false, standalone: !inModal })).join("")}
        </div>
      </div>`
        : "";

    return `
      <article class="news-detail-card">
        <div class="news-detail-hero">
          <img
            src="${escapeHtml(imgSrc)}"
            alt="${escapeHtml(article.titleFa)}"
            decoding="async"
            onerror="this.onerror=null;this.src='${fallbackSrc}'"
          />
          <div class="news-detail-hero-overlay">
            <div class="news-detail-hero-glass">
              <div class="news-detail-badges">
                <span class="news-cat-badge">${escapeHtml(article.categoryFa)}</span>
                <span class="news-source-badge" dir="auto">${escapeHtml(article.sourceName)}</span>
              </div>
              ${inModal ? `<h2 id="news-reader-title">${escapeHtml(article.titleFa)}</h2>` : `<h1>${escapeHtml(article.titleFa)}</h1>`}
              ${
                article.titleEn && !article.isPersianSource && article.titleEn !== article.titleFa
                  ? `<p class="news-detail-en-title">${escapeHtml(article.titleEn)}</p>`
                  : ""
              }
            </div>
          </div>
        </div>

        <div class="news-detail-body">
          <div class="news-detail-meta-bar">
            <span>منتشرشده در <strong dir="auto">${escapeHtml(article.sourceName)}</strong> · ${escapeHtml(relTime)} (${escapeHtml(exactTime)})</span>
            ${
              alsoList.length
                ? `<span class="news-co-sources">پوشش هم‌زمان: <bdi dir="auto">${escapeHtml(alsoList.join(" · "))}</bdi></span>`
                : ""
            }
          </div>

          <div class="news-detail-summary-box">
            <h3>خلاصهٔ اختصاصی تحریریه Valhalla</h3>
            <p>${escapeHtml(article.summaryFa)}</p>
          </div>

          ${
            highlightsHtml
              ? `<ul class="news-detail-highlights">${highlightsHtml}</ul>`
              : ""
          }

          <div class="news-detail-disclaimer">
            ${
              article.isPersianSource
                ? "این خلاصه به‌صورت خودکار از فید رسمی رسانهٔ فارسی‌زبان مرجع گردآوری شده است تا تصویر و چکیدهٔ خبر را همراه با ارجاع مستقیم به صفحهٔ اصلی آن در اختیار شما قرار دهد."
                : "این صفحه به‌صورت خودکار توسط سامانهٔ خبری والهالا ترجمه و خلاصه‌سازی شده است تا بدون تکرار و کپی‌برداری کامل مقاله، تصویر و چکیدهٔ دقیق خبر را همراه با ارجاع مستقیم به رسانهٔ مرجع در اختیار شما قرار دهد."
            }
          </div>

          <div class="news-detail-actions">
            <a class="btn btn-hud btn-hud-accent" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">
              <span class="hud-btn-frame" aria-hidden="true">
                <span class="cta-corner cta-tl"></span>
                <span class="cta-corner cta-br"></span>
              </span>
              <span>مطالعه مقاله کامل در <bdi dir="auto">${escapeHtml(article.sourceName)}</bdi></span>
              <span aria-hidden="true">↗</span>
            </a>
            ${
              inModal
                ? `<a class="btn btn-hud" href="${escapeHtml(pageUrl)}">
                    <span>باز کردن در صفحه اختصاصی</span>
                    <span aria-hidden="true">↗</span>
                  </a>`
                : `<a class="btn btn-hud" href="${escapeHtml(article.sourceHomepage || article.url)}" target="_blank" rel="noopener noreferrer">
                    <span>وب‌سایت مرجع (<bdi dir="auto">${escapeHtml(article.sourceName)}</bdi>)</span>
                    <span aria-hidden="true">↗</span>
                  </a>`
            }
          </div>
        </div>
      </article>
      ${relatedHtml}
    `;
  }

  /* ==================== مودال سریع خوانش خبر در صفحه اصلی ==================== */
  function ensureReaderModal() {
    let modal = document.getElementById("news-reader-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "news-reader-modal";
    modal.className = "news-reader-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "news-reader-title");
    modal.innerHTML = `
      <div class="news-reader-backdrop" data-close-news-modal></div>
      <div class="news-reader-dialog">
        <button type="button" class="news-reader-close" id="news-reader-close" aria-label="بستن جزئیات خبر">&times;</button>
        <div id="news-reader-content"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
    };

    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-news-modal]") || e.target.closest("#news-reader-close")) {
        close();
      }
      const nextCardBtn = e.target.closest("[data-open-news]");
      if (nextCardBtn && modal.contains(nextCardBtn)) {
        const nextId = nextCardBtn.dataset.openNews;
        const channel = nextId.startsWith("gaming-") ? "gaming" : "tech";
        openHomeModalArticle(channel, nextId);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) close();
    });

    return modal;
  }

  const channelStore = {};

  function openHomeModalArticle(channel, articleId) {
    const data = channelStore[channel];
    if (!data || !Array.isArray(data.articles)) return;
    const article = data.articles.find((a) => a.id === articleId);
    if (!article) return;

    const related = data.articles
      .filter((a) => a.id !== article.id && a.category === article.category)
      .slice(0, 3);
    const modal = ensureReaderModal();
    const content = modal.querySelector("#news-reader-content");
    content.innerHTML = buildDetailMarkup(article, related, { inModal: true });
    modal.hidden = false;
    modal.querySelector(".news-reader-dialog").scrollTop = 0;
    document.body.style.overflow = "hidden";
  }

  function renderSourceStrip(container, reports) {
    if (!container || !Array.isArray(reports)) return;
    const countOf = (r) => Number(r.publishedCount ?? r.count ?? 0);
    const ordered = [...reports]
      .filter((r) => countOf(r) > 0 || r.status === "ok")
      .sort((a, b) => countOf(b) - countOf(a));
    container.innerHTML = ordered
      .map(
        (r) => `
        <span class="news-source-dot-tag${r.ok === false || r.status === "error" ? " is-error" : ""}" title="${escapeHtml(r.noteFa || r.name)}">
          <bdi dir="auto">${escapeHtml(r.name)}</bdi>${countOf(r) > 0 ? `<small> (${new Intl.NumberFormat("fa-IR").format(countOf(r))})</small>` : ""}
        </span>`
      )
      .join("");
  }

  /* ==================== مقداردهی بخش‌های صفحه اصلی ==================== */
  function initHomeNewsSection(rootEl) {
    const channel = rootEl.dataset.newsHome;
    if (!channel) return;

    let activeCat = "all";
    const catsContainer = rootEl.querySelector("[data-news-cats]");
    const gridEl = rootEl.querySelector("[data-news-grid]");
    const statusEl = rootEl.querySelector("[data-news-status]");
    const stripEl = rootEl.querySelector("[data-news-sources]");

    // Race condition prevention
    let currentAbortController = null;
    let currentRequestId = 0;
    let periodicTimer = null;
    let lastUpdateTime = null;
    let isTabVisible = !document.hidden;

    function updateStatusDisplay(data, isError = false, extraMsg = "") {
      if (!statusEl) return;
      const updatedRel = formatRelativeFa(data?.updatedAt) || "هم‌اکنون";
      const updatedExact = formatExactDateFa(data?.updatedAt) || "";
      let html = `
        <span class="nav-status-dot${isError ? " is-error" : ""}" aria-hidden="true"></span>
        <span>بروزرسانی: ${escapeHtml(updatedRel)}</span>
      `;
      if (updatedExact && updatedExact !== updatedRel) {
        html += `<span class="news-exact-time" title="${escapeHtml(updatedExact)}">${escapeHtml(updatedExact)}</span>`;
      }
      if (isError && extraMsg) {
        html += `<span class="news-error-msg" title="${escapeHtml(extraMsg)}">${escapeHtml(extraMsg)}</span>`;
      } else if (!isError && extraMsg) {
        html += `<span class="news-info-msg" title="${escapeHtml(extraMsg)}">${escapeHtml(extraMsg)}</span>`;
      }
      statusEl.innerHTML = html;
    }

    function render(data) {
      if (!data) return;
      channelStore[channel] = data;
      lastUpdateTime = data.updatedAt;

      updateStatusDisplay(data);

      if (catsContainer && Array.isArray(data.categories)) {
        catsContainer.innerHTML = data.categories
          .map((cat) => {
            const isActive = cat.id === activeCat;
            return `
              <button
                type="button"
                class="news-pill${isActive ? " is-active" : ""}"
                data-cat="${escapeHtml(cat.id)}"
                aria-pressed="${isActive}"
              >
                <span>${escapeHtml(cat.labelFa)}</span>
              </button>`;
          })
          .join("");
      }

      const pool = (data.articles || []).filter((a) => activeCat === "all" || a.category === activeCat);
      const visible = pool.slice(0, 5);

      if (gridEl) {
        if (!visible.length) {
          gridEl.innerHTML = `<div class="news-empty-state">هنوز خبری در این دسته‌بندی ثبت نشده است. لطفاً دسته‌بندی دیگری را انتخاب کنید یا کمی بعد دوباره بررسی کنید.</div>`;
        } else {
          gridEl.innerHTML = visible
            .map((art, idx) => buildCardHtml(art, idx, { isFeatured: idx < 2, standalone: false }))
            .join("");
        }
      }

      renderSourceStrip(stripEl, data.sourceReports);
    }

    async function loadAndRender(force = false, requestId, silent = false) {
      // Abort previous in-flight request
      if (currentAbortController) {
        currentAbortController.abort();
      }
      currentAbortController = new AbortController();

      try {
        const fresh = await fetchFreshChannelData(channel, force, currentAbortController.signal, {
          includeArchive: false,
          baseData: channelStore[channel] || null,
        });
        // Ignore stale response
        if (requestId !== currentRequestId) return;
        if (fresh && Array.isArray(fresh.articles) && fresh.articles.length) {
          const prevData = channelStore[channel];
          const isNewData = force && prevData && fresh.updatedAt === prevData.updatedAt;
          const hasNewTranslations = force && fresh.translation && (fresh.translation.titlesFromCache > 0 || fresh.translation.excerptsFromCache > 0);

          render(fresh);
          updateStatusDisplay(fresh);

          if (force && !silent) {
            if (isNewData && !hasNewTranslations) {
              updateStatusDisplay(fresh, false, "کش فعلی تازه است / تغییری ثبت نشد");
            } else if (hasNewTranslations) {
              updateStatusDisplay(fresh, false, "ترجمه‌های جدید از کش اعمال شد");
            } else {
              updateStatusDisplay(fresh, false, "داده‌های تازه دریافت شد");
            }
          }
        }
      } catch (err) {
        if (err.name === "AbortError" || requestId !== currentRequestId) return;
        // Show error in status
        const data = channelStore[channel];
        updateStatusDisplay(data, true, err.message || "خطا در دریافت اخبار");
      }
    }

    function startPeriodicRefresh() {
      stopPeriodicRefresh();
      // Refresh every 45 minutes when tab is visible
      periodicTimer = setInterval(() => {
        if (isTabVisible && !document.hidden) {
          currentRequestId++;
          const reqId = currentRequestId;
          loadAndRender(false, reqId, true);
        }
      }, 45 * 60 * 1000);
    }

    function stopPeriodicRefresh() {
      if (periodicTimer) {
        clearInterval(periodicTimer);
        periodicTimer = null;
      }
    }

    function handleVisibilityChange() {
      isTabVisible = !document.hidden;
      if (isTabVisible && lastUpdateTime) {
        const age = Date.now() - new Date(lastUpdateTime).getTime();
        // If data is older than 10 minutes, do a silent refresh
        if (age > 10 * 60 * 1000) {
          currentRequestId++;
          const reqId = currentRequestId;
          loadAndRender(false, reqId, true);
        }
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    rootEl.addEventListener("click", (e) => {
      const catBtn = e.target.closest("[data-cat]");
      if (catBtn && catsContainer?.contains(catBtn)) {
        activeCat = catBtn.dataset.cat;
        render(channelStore[channel]);
        return;
      }

      const openTrigger = e.target.closest("[data-open-news]");
      if (openTrigger && gridEl?.contains(openTrigger)) {
        openHomeModalArticle(channel, openTrigger.dataset.openNews);
      }
    });

    rootEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const trigger = e.target.closest(".news-card-cover[data-open-news]");
        if (trigger && gridEl?.contains(trigger)) {
          e.preventDefault();
          openHomeModalArticle(channel, trigger.dataset.openNews);
        }
      }
    });

    const initial = getInitialChannelData(channel);
    if (initial) render(initial);

    // Silent background check deferred off critical path on home page so embedded feed renders instantly
    const runDeferredSync = () => {
      currentRequestId++;
      const initialReqId = currentRequestId;
      loadAndRender(false, initialReqId, true);
    };
    if ("requestIdleCallback" in window) {
      requestIdleCallback(runDeferredSync, { timeout: 4000 });
    } else {
      setTimeout(runDeferredSync, 2800);
    }

    // Start periodic refresh timer
    startPeriodicRefresh();

    // Cleanup on unload
    rootEl._cleanup = () => {
      stopPeriodicRefresh();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }

  /* ==================== مقداردهی صفحات اختصاصی اخبار (Tech / Gaming Pages) ==================== */
  function initStandaloneNewsPage(pageEl) {
    const channel = pageEl.dataset.newsPage;
    if (!channel) return;

    let activeCat = "all";
    let activeSource = "all";
    let searchTerm = "";
    let visibleLimit = 11;

    // Race condition prevention
    let currentAbortController = null;
    let currentRequestId = 0;
    let periodicTimer = null;
    let lastUpdateTime = null;
    let isTabVisible = !document.hidden;

    const searchInput = document.getElementById("news-search-input");
    const catsWrap = document.getElementById("news-page-cats");
    const sourcesWrap = document.getElementById("news-page-sources");
    const gridEl = document.getElementById("news-page-grid");
    const telemetryStatus = document.getElementById("news-page-telemetry");
    const loadMoreBtn = document.getElementById("news-load-more");
    const loadMoreRow = document.getElementById("news-load-more-row");
    const listView = document.getElementById("news-list-view");
    const detailView = document.getElementById("news-detail-view");
    const detailBody = document.getElementById("news-detail-container");
    const backBtn = document.getElementById("news-back-to-list");
    const baseTitle = document.title;

    function filteredArticles(data) {
      const q = searchTerm.trim().toLowerCase();
      return (data.articles || []).filter((a) => {
        if (activeCat !== "all" && a.category !== activeCat) return false;
        if (activeSource !== "all" && a.sourceId !== activeSource) return false;
        if (q) {
          const hay = `${a.titleFa} ${a.titleEn} ${a.summaryFa} ${a.sourceName} ${a.categoryFa}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function showDetail(articleId, pushState = true) {
      const data = channelStore[channel];
      if (!data || !listView || !detailView || !detailBody) return;
      const article = (data.articles || []).find((a) => a.id === articleId);
      if (!article) return;

      const related = (data.articles || [])
        .filter((a) => a.id !== article.id && (a.category === article.category || a.sourceId === article.sourceId))
        .slice(0, 3);

      detailBody.innerHTML = buildDetailMarkup(article, related, { inModal: false });
      listView.hidden = true;
      detailView.hidden = false;
      document.title = `${article.titleFa} · Valhalla`;

      if (pushState) {
        const nextUrl = `${PAGE_MAP[channel]}?article=${encodeURIComponent(article.id)}`;
        history.pushState({ articleId: article.id }, "", nextUrl);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function showList(pushState = true) {
      if (!listView || !detailView) return;
      detailView.hidden = true;
      listView.hidden = false;
      document.title = baseTitle;
      if (pushState) {
        history.pushState({}, "", PAGE_MAP[channel]);
      }
    }

    function updateTelemetryDisplay(data, isError = false, extraMsg = "") {
      if (!telemetryStatus) return;
      const updatedExact = formatExactDateFa(data?.updatedAt) || "هم‌اکنون";
      const updatedRel = formatRelativeFa(data?.updatedAt) || "هم‌اکنون";
      let html = `<span class="nav-status-dot${isError ? " is-error" : ""}" aria-hidden="true"></span><span>آخرین بروزرسانی: ${escapeHtml(updatedExact)}</span>`;
      if (updatedRel && updatedRel !== updatedExact) {
        html += `<span class="news-relative-time" title="${escapeHtml(updatedRel)}">${escapeHtml(updatedRel)}</span>`;
      }
      const totalArchived = Number(data?.stats?.archiveTotal || data?.articles?.length || 0);
      if (totalArchived > 0) {
        const totalFa = new Intl.NumberFormat("fa-IR").format(totalArchived);
        html += `<span class="news-archive-count"> · آرشیو: ${totalFa} خبر</span>`;
      }
      if (isError && extraMsg) {
        html += `<span class="news-error-msg" title="${escapeHtml(extraMsg)}">${escapeHtml(extraMsg)}</span>`;
      } else if (!isError && extraMsg) {
        html += `<span class="news-info-msg" title="${escapeHtml(extraMsg)}">${escapeHtml(extraMsg)}</span>`;
      }
      telemetryStatus.innerHTML = html;
    }

    function render(data) {
      if (!data) return;
      channelStore[channel] = data;
      lastUpdateTime = data.updatedAt;

      updateTelemetryDisplay(data);

      if (catsWrap && Array.isArray(data.categories)) {
        catsWrap.innerHTML = data.categories
          .map((cat) => {
            const active = cat.id === activeCat;
            return `
              <button type="button" class="news-pill${active ? " is-active" : ""}" data-cat="${escapeHtml(cat.id)}" aria-pressed="${active}">
                <span>${escapeHtml(cat.labelFa)}</span>
              </button>`;
          })
          .join("");
      }

      if (sourcesWrap && Array.isArray(data.sourceReports)) {
        const allBtn = `
          <button type="button" class="news-pill${activeSource === "all" ? " is-active" : ""}" data-source="all" aria-pressed="${activeSource === "all"}">
            <span>همهٔ رسانه‌ها</span>
          </button>`;
        const countOf = (r) => Number(r.publishedCount ?? r.count ?? 0);
        const orderedSources = [...data.sourceReports]
          .filter((rep) => countOf(rep) > 0 || rep.id === activeSource)
          .sort((a, b) => countOf(b) - countOf(a));
        const srcBtns = orderedSources
          .map((rep) => {
            const active = activeSource === rep.id;
            const n = countOf(rep);
            const countBadge =
              n > 0
                ? `<small class="news-pill-count">(${new Intl.NumberFormat("fa-IR").format(n)})</small>`
                : "";
            return `
              <button type="button" class="news-pill${active ? " is-active" : ""}" data-source="${escapeHtml(rep.id)}" aria-pressed="${active}" title="${escapeHtml(rep.noteFa || rep.name)}">
                <bdi dir="auto">${escapeHtml(rep.name)}</bdi>
                ${countBadge}
              </button>`;
          })
          .join("");
        sourcesWrap.innerHTML = allBtn + srcBtns;
      }

      const items = filteredArticles(data);
      const slice = items.slice(0, visibleLimit);

      if (gridEl) {
        if (!slice.length) {
          gridEl.innerHTML = `<div class="news-empty-state">خبری مطابق فیلتر انتخابی پیدا نشد. عبارت جست‌وجو یا منبع انتخابی را تغییر دهید.</div>`;
        } else {
          gridEl.innerHTML = slice
            .map((art, i) => buildCardHtml(art, i, { isFeatured: i === 0, standalone: true }))
            .join("");
        }
      }

      if (loadMoreRow) {
        const remaining = Math.max(0, items.length - slice.length);
        loadMoreRow.hidden = remaining <= 0;
        if (loadMoreBtn && remaining > 0) {
          const remFa = new Intl.NumberFormat("fa-IR").format(remaining);
          loadMoreBtn.innerHTML = `<span>نمایش اخبار بیشتر (${remFa} خبر دیگر در آرشیو)</span><span aria-hidden="true">↓</span>`;
        }
      }

      // Check URL ?article= param on load
      const params = new URLSearchParams(window.location.search);
      const deepId = params.get("article");
      if (deepId && detailView && detailView.hidden) {
        showDetail(deepId, false);
      }
    }

    async function loadAndRender(force = false, requestId, silent = false) {
      // Abort previous in-flight request
      if (currentAbortController) {
        currentAbortController.abort();
      }
      currentAbortController = new AbortController();

      try {
        const fresh = await fetchFreshChannelData(channel, force, currentAbortController.signal, {
          includeArchive: true,
          baseData: channelStore[channel] || null,
        });
        // Ignore stale response
        if (requestId !== currentRequestId) return;
        if (fresh && Array.isArray(fresh.articles) && fresh.articles.length) {
          const prevData = channelStore[channel];
          const isNewData = force && prevData && fresh.updatedAt === prevData.updatedAt;
          const hasNewTranslations = force && fresh.translation && (fresh.translation.titlesFromCache > 0 || fresh.translation.excerptsFromCache > 0);

          render(fresh);
          updateTelemetryDisplay(fresh);

          if (force && !silent) {
            if (isNewData && !hasNewTranslations) {
              updateTelemetryDisplay(fresh, false, "کش فعلی تازه است / تغییری ثبت نشد");
            } else if (hasNewTranslations) {
              updateTelemetryDisplay(fresh, false, "ترجمه‌های جدید از کش اعمال شد");
            } else {
              updateTelemetryDisplay(fresh, false, "داده‌های تازه دریافت شد");
            }
          }
        }
      } catch (err) {
        if (err.name === "AbortError" || requestId !== currentRequestId) return;
        const data = channelStore[channel];
        updateTelemetryDisplay(data, true, err.message || "خطا در دریافت اخبار");
      }
    }

    function startPeriodicRefresh() {
      stopPeriodicRefresh();
      // Refresh every 45 minutes when tab is visible
      periodicTimer = setInterval(() => {
        if (isTabVisible && !document.hidden) {
          currentRequestId++;
          const reqId = currentRequestId;
          loadAndRender(false, reqId, true);
        }
      }, 45 * 60 * 1000);
    }

    function stopPeriodicRefresh() {
      if (periodicTimer) {
        clearInterval(periodicTimer);
        periodicTimer = null;
      }
    }

    function handleVisibilityChange() {
      isTabVisible = !document.hidden;
      if (isTabVisible && lastUpdateTime) {
        const age = Date.now() - new Date(lastUpdateTime).getTime();
        // If data is older than 10 minutes, do a silent refresh
        if (age > 10 * 60 * 1000) {
          currentRequestId++;
          const reqId = currentRequestId;
          loadAndRender(false, reqId, true);
        }
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    catsWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      activeCat = btn.dataset.cat;
      visibleLimit = 11;
      render(channelStore[channel]);
    });

    sourcesWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-source]");
      if (!btn) return;
      activeSource = btn.dataset.source;
      visibleLimit = 11;
      render(channelStore[channel]);
    });

    searchInput?.addEventListener("input", () => {
      searchTerm = searchInput.value || "";
      visibleLimit = 11;
      render(channelStore[channel]);
    });

    loadMoreBtn?.addEventListener("click", () => {
      visibleLimit += 12;
      render(channelStore[channel]);
    });

    backBtn?.addEventListener("click", () => showList(true));

    pageEl.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-news]");
      if (openBtn) {
        showDetail(openBtn.dataset.openNews, true);
      }
    });

    pageEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const cover = e.target.closest(".news-card-cover[data-open-news]");
        if (cover) {
          e.preventDefault();
          showDetail(cover.dataset.openNews, true);
        }
      }
    });

    window.addEventListener("popstate", () => {
      const params = new URLSearchParams(window.location.search);
      const aid = params.get("article");
      if (aid) showDetail(aid, false);
      else showList(false);
    });

    const initial = getInitialChannelData(channel);
    if (initial) render(initial);

    // Silent background check so live static site always picks up newer GitHub Actions syncs & full archive
    currentRequestId++;
    const initialReqId = currentRequestId;
    loadAndRender(false, initialReqId, true);

    // Start periodic refresh timer
    startPeriodicRefresh();

    // Cleanup on unload
    pageEl._cleanup = () => {
      stopPeriodicRefresh();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-news-home]").forEach(initHomeNewsSection);
    document.querySelectorAll("[data-news-page]").forEach(initStandaloneNewsPage);
  });
})();
