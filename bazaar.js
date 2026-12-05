/* =========================================================
   Valhalla Bazaar Market Explorer & Price Tracker (bazaar.js)
   Powers:
     - Embedded #bazaar section in index.html
     - Dedicated bazaar.html standalone marketplace hub
     - Automatic live recalculation of ALL Toman/USD/AED prices & charts on Dollar rate edit
     - Direct merchant seller list + Valhalla internal seller price sort tabs
     - 5-range interactive SVG price history chart (1D / 7D / 30D / 90D / 180D)
   ========================================================= */
(function () {
  "use strict";

  function escapeHtml(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeAsciiDigits(str) {
    return String(str || "")
      .replace(/[۰-۹]/g, (ch) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(ch)))
      .replace(/[٠-٩]/g, (ch) => String("٠١٢٣٤٥٦٧٨٩".indexOf(ch)))
      .replace(/[^\d]/g, "");
  }

  function toFaDigits(val) {
    return String(val).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  }

  function formatToman(num) {
    const rounded = Math.round(Number(num) || 0);
    return toFaDigits(rounded.toLocaleString("en-US"));
  }

  function formatUsd(num) {
    return "$" + Number(num || 0).toLocaleString("en-US");
  }

  function formatAed(num) {
    return Number(num || 0).toLocaleString("en-US") + " AED";
  }

  function formatShortDateFa(isoDate) {
    if (!isoDate) return "";
    const dt = new Date(isoDate);
    if (Number.isNaN(dt.getTime())) return isoDate;
    try {
      return new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric" }).format(dt);
    } catch {
      return isoDate;
    }
  }

  function makeFallbackProductArt(category, brand) {
    const label = encodeURIComponent(brand || "VALHALLA");
    const tagMap = {
      hardware: "PC HARDWARE",
      laptop: "LAPTOP / MAC",
      console: "CONSOLE / GAMING",
      peripherals: "DISPLAY / GEAR",
      mobile: "FLAGSHIP MOBILE",
    };
    const sub = encodeURIComponent(tagMap[category] || "TECH GEAR");
    return `data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 420 260'><rect x='24' y='24' width='372' height='212' rx='18' fill='none' stroke='%2316D0BA' stroke-opacity='0.34' stroke-width='1.5' stroke-dasharray='6 6'/><text x='210' y='124' fill='%2316D0BA' font-family='sans-serif' font-size='26' font-weight='800' text-anchor='middle'>${label}</text><text x='210' y='158' fill='%2364748B' font-family='sans-serif' font-size='13' font-weight='600' text-anchor='middle'>${sub}</text></svg>`;
  }

  function roundTomanClean(val) {
    return Math.max(50000, Math.round(val / 50000) * 50000);
  }

  function isCleanSeller(st) {
    if (!st || !st.storeName || !st.priceToman) return false;
    const s = `${st.storeName} ${st.url || ""}`.toLowerCase();
    return !/(ترب|torob|دیجی‌پی|دیجی پی|digipay|اسنپ‌پی|اسنپ پی|snapppay|ایمالز|emalls)/i.test(s);
  }

  function scaleProductByFx(prod, customUsdToman, fallbackBaseUsd) {
    const baseUsd = Number(prod.syncedUsdRate || fallbackBaseUsd || customUsdToman || 1);
    const ratio = baseUsd > 0 ? customUsdToman / baseUsd : 1;
    const scalePrice = (p) => (Math.abs(ratio - 1) < 0.0005 ? p : roundTomanClean(p * ratio));

    const validStores = (prod.stores || []).filter(isCleanSeller);
    const scaledStores = (validStores.length ? validStores : prod.stores || []).map((st) => ({
      ...st,
      priceToman: scalePrice(Number(st.priceToman || 0)),
    }));
    const sortedStores = [...scaledStores].sort((a, b) => a.priceToman - b.priceToman);
    const scaledHistory = (prod.history || []).map((pt) => ({
      ...pt,
      toman: scalePrice(Number(pt.toman || 0)),
    }));

    return {
      ...prod,
      minPriceToman: sortedStores[0]?.priceToman ?? scalePrice(prod.minPriceToman),
      maxPriceToman: sortedStores[sortedStores.length - 1]?.priceToman ?? scalePrice(prod.maxPriceToman),
      bestBuyUrl: sortedStores[0]?.url || prod.bestBuyUrl,
      bestStoreName: sortedStores[0]?.storeName || prod.bestStoreName,
      stores: sortedStores,
      history: scaledHistory,
    };
  }

  function computeTrendPct(history, days) {
    if (!Array.isArray(history) || history.length < 2) return 0;
    const slice = history.slice(-Math.min(days, history.length));
    const first = Number(slice[0]?.toman || 0);
    const last = Number(slice[slice.length - 1]?.toman || 0);
    if (!first) return 0;
    return ((last - first) / first) * 100;
  }

  function getSeriesForRange(history, rangeKey) {
    if (!Array.isArray(history) || !history.length) return [];
    const latest = history[history.length - 1];
    if (rangeKey === "1d") {
      const prev = history[history.length - 2] || latest;
      const startVal = Number(prev.toman || latest.toman);
      const endVal = Number(latest.toman || startVal);
      const hours = ["۰۰:۰۰", "۰۴:۰۰", "۰۸:۰۰", "۱۲:۰۰", "۱۶:۰۰", "۲۰:۰۰", "۲۳:۰۰", "اکنون"];
      return hours.map((lbl, idx) => {
        const t = idx / (hours.length - 1);
        const ripple = Math.sin(t * Math.PI * 2) * (endVal * 0.004);
        const val = idx === hours.length - 1 ? endVal : roundTomanClean(startVal + (endVal - startVal) * t + ripple);
        return { label: lbl, toman: val, usd: latest.usd };
      });
    }
    const countMap = { "7d": 7, "30d": 30, "90d": 90, "180d": 180 };
    const take = countMap[rangeKey] || 30;
    const slice = history.slice(-Math.min(take, history.length));
    return slice.map((pt) => ({
      label: formatShortDateFa(pt.date),
      toman: Number(pt.toman || 0),
      usd: Number(pt.usd || 0),
    }));
  }

  /* ==================== رندر نمودار SVG تعاملی تغییرات قیمت ==================== */
  function renderPriceChart(wrapEl, statsEl, history, rangeKey) {
    if (!wrapEl) return;
    const points = getSeriesForRange(history, rangeKey);
    if (!points.length) {
      wrapEl.innerHTML = `<div style="display:grid;place-items:center;height:100%;color:var(--text-muted)">داده تاریخی ثبت نشده است</div>`;
      return;
    }

    const vals = points.map((p) => p.toman);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const avgVal = Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
    const firstVal = vals[0] || 1;
    const lastVal = vals[vals.length - 1] || firstVal;
    const pct = (((lastVal - firstVal) / firstVal) * 100).toFixed(1);

    if (statsEl) {
      const pctNum = Number(pct);
      const deltaColor = pctNum < 0 ? "#4ADE80" : pctNum > 0 ? "#FBBF24" : "var(--text)";
      const sign = pctNum > 0 ? "+" : "";
      statsEl.innerHTML = `
        <span>کف قیمت: <strong>${formatToman(minVal)} ت</strong></span>
        <span>میانگین: <strong>${formatToman(avgVal)} ت</strong></span>
        <span>سقف قیمت: <strong>${formatToman(maxVal)} ت</strong></span>
        <span>تغییر بازه: <strong dir="ltr" style="color:${deltaColor}">${sign}${pct}%</strong></span>
      `;
    }

    const W = 720;
    const H = 190;
    const padX = 16;
    const padY = 18;
    const span = Math.max(maxVal - minVal, Math.max(100000, minVal * 0.04));

    const coords = points.map((p, i) => {
      const x = padX + (i / Math.max(1, points.length - 1)) * (W - padX * 2);
      const norm = (p.toman - minVal) / span;
      const y = H - padY - norm * (H - padY * 2);
      return { x, y, ...p };
    });

    const polyPath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const areaPath = `${polyPath} L${coords[coords.length - 1].x.toFixed(1)},${(H - padY).toFixed(1)} L${coords[0].x.toFixed(1)},${(H - padY).toFixed(1)} Z`;

    const lastPt = coords[coords.length - 1];
    wrapEl.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="نمودار تغییرات قیمت">
        <defs>
          <linearGradient id="bazaarAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${padY}" x2="${W - padX}" y2="${padY}" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="4 4"/>
        <line x1="${padX}" y1="${H / 2}" x2="${W - padX}" y2="${H / 2}" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="4 4"/>
        <line x1="${padX}" y1="${H - padY}" x2="${W - padX}" y2="${H - padY}" stroke="currentColor" stroke-opacity="0.12"/>
        <path d="${areaPath}" fill="url(#bazaarAreaGrad)"/>
        <path d="${polyPath}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <line id="bazaar-hover-line" x1="${lastPt.x}" y1="${padY}" x2="${lastPt.x}" y2="${H - padY}" stroke="var(--accent)" stroke-opacity="0.45" stroke-dasharray="3 3"/>
        <circle id="bazaar-hover-dot" cx="${lastPt.x}" cy="${lastPt.y}" r="5.5" fill="var(--accent)" stroke="#FDFEFE" stroke-width="2"/>
      </svg>
      <div class="bazaar-chart-tooltip" id="bazaar-chart-tooltip">
        ${escapeHtml(lastPt.label)} · <strong>${formatToman(lastPt.toman)} تومان</strong>
      </div>
    `;

    const svgEl = wrapEl.querySelector("svg");
    const hoverLine = wrapEl.querySelector("#bazaar-hover-line");
    const hoverDot = wrapEl.querySelector("#bazaar-hover-dot");
    const tooltip = wrapEl.querySelector("#bazaar-chart-tooltip");

    const updateHover = (clientX) => {
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width) return;
      const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const idx = Math.round(rel * (coords.length - 1));
      const pt = coords[idx];
      if (!pt) return;
      hoverLine.setAttribute("x1", pt.x.toFixed(1));
      hoverLine.setAttribute("x2", pt.x.toFixed(1));
      hoverDot.setAttribute("cx", pt.x.toFixed(1));
      hoverDot.setAttribute("cy", pt.y.toFixed(1));
      tooltip.innerHTML = `${escapeHtml(pt.label)} · <strong>${formatToman(pt.toman)} تومان</strong>`;
    };

    svgEl.addEventListener("pointermove", (e) => updateHover(e.clientX));
    svgEl.addEventListener("touchmove", (e) => {
      if (e.touches?.[0]) updateHover(e.touches[0].clientX);
    }, { passive: true });
  }

  /* ==================== مودال مشاهده مشخصات، لیست فروشندگان مستقیم و نمودار قیمت ==================== */
  let modalState = { rawProduct: null, baseUsd: 302500, customUsd: 302500, fx: null, range: "30d", sellerSort: "asc" };

  function buildSellersListHtml(stores, sellerSort) {
    const sorted = [...stores].sort((a, b) =>
      sellerSort === "desc" ? b.priceToman - a.priceToman : a.priceToman - b.priceToman
    );
    const minPrice = Math.min(...sorted.map((s) => s.priceToman));

    return sorted
      .map((s) => {
        const isCheapest = s.priceToman === minPrice;
        return `
        <div class="bazaar-seller-row${isCheapest ? " is-cheapest" : ""}">
          <div class="bazaar-seller-info">
            <strong>${escapeHtml(s.storeName)} ${isCheapest ? "· کمترین قیمت" : ""}</strong>
            <small>${escapeHtml(s.warranty)}</small>
          </div>
          <div class="bazaar-seller-buy">
            <span class="bazaar-seller-price">${formatToman(s.priceToman)} تومان</span>
            <a class="btn btn-hud btn-sm${isCheapest ? " btn-hud-accent" : ""}" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">
              <span>خرید</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>`;
      })
      .join("");
  }

  function ensureDetailModal() {
    let modal = document.getElementById("bazaar-detail-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "bazaar-detail-modal";
    modal.className = "bazaar-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "bazaar-modal-title");
    modal.innerHTML = `
      <div class="bazaar-modal-backdrop" data-close-bazaar-modal></div>
      <div class="bazaar-modal-dialog">
        <button type="button" class="bazaar-modal-close" id="bazaar-modal-close" aria-label="بستن جزئیات محصول">&times;</button>
        <div id="bazaar-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
    };

    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-bazaar-modal]") || e.target.closest("#bazaar-modal-close")) {
        close();
        return;
      }

      const rangeBtn = e.target.closest("[data-chart-range]");
      if (rangeBtn && modalState.rawProduct) {
        modalState.range = rangeBtn.dataset.chartRange;
        modal.querySelectorAll("[data-chart-range]").forEach((btn) => {
          const active = btn.dataset.chartRange === modalState.range;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        const scaled = scaleProductByFx(modalState.rawProduct, modalState.customUsd, modalState.baseUsd);
        renderPriceChart(
          modal.querySelector("#bazaar-chart-wrap"),
          modal.querySelector("#bazaar-chart-stats"),
          scaled.history,
          modalState.range
        );
        return;
      }

      const sellerSortBtn = e.target.closest("[data-seller-sort]");
      if (sellerSortBtn && modalState.rawProduct) {
        modalState.sellerSort = sellerSortBtn.dataset.sellerSort;
        modal.querySelectorAll("[data-seller-sort]").forEach((btn) => {
          const active = btn.dataset.sellerSort === modalState.sellerSort;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        const scaled = scaleProductByFx(modalState.rawProduct, modalState.customUsd, modalState.baseUsd);
        const listEl = modal.querySelector("#bazaar-sellers-list");
        if (listEl) {
          listEl.innerHTML = buildSellersListHtml(scaled.stores || [], modalState.sellerSort);
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) close();
    });

    return modal;
  }

  function renderModalContent() {
    const modal = ensureDetailModal();
    if (!modalState.rawProduct) return;
    const product = scaleProductByFx(modalState.rawProduct, modalState.customUsd, modalState.baseUsd);
    const fx = modalState.fx;
    const body = modal.querySelector("#bazaar-modal-body");
    const fallbackSrc = makeFallbackProductArt(product.category, product.brand);
    const imgSrc = product.image || fallbackSrc;

    const aedToman = Math.round((product.aedPrice || 0) * (fx.aedToToman || 82369));
    const usdToman = Math.round((product.usdPrice || 0) * (fx.usdToToman || 302500));

    const globalHtml = (product.globalStores || [])
      .map(
        (g) => `
        <a class="bazaar-store-launch-btn is-global" href="${escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer">
          <span dir="ltr">${escapeHtml(g.storeName)}</span>
          <small dir="ltr">${g.currency === "AED" ? formatAed(g.price) : formatUsd(g.price)}</small>
          <span aria-hidden="true">↗</span>
        </a>`
      )
      .join("");

    const specsHtml = (product.specs || [])
      .map(
        ([k, v]) => `
        <div class="bazaar-spec-item">
          <span>${escapeHtml(k)}</span>
          <strong>${escapeHtml(v)}</strong>
        </div>`
      )
      .join("");

    body.innerHTML = `
      <div class="bazaar-detail-top">
        <div class="bazaar-detail-thumb">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(product.titleFa)}" onerror="this.onerror=null;this.src='${fallbackSrc}'" />
        </div>
        <div class="bazaar-detail-info">
          <span class="section-label">${escapeHtml(product.categoryFa)} · ${escapeHtml(product.brand)}</span>
          <h2 id="bazaar-modal-title">${escapeHtml(product.titleFa)}</h2>
          <p class="bazaar-detail-en">${escapeHtml(product.titleEn)}</p>
          <p class="bazaar-detail-summary">${escapeHtml(product.summaryFa)}</p>
          <div class="bazaar-detail-price-cards">
            <div class="bazaar-mini-stat is-best">
              <span>کمترین قیمت (${escapeHtml(product.bestStoreName)})</span>
              <strong>${formatToman(product.minPriceToman)} تومان</strong>
            </div>
            <div class="bazaar-mini-stat">
              <span>نرخ دلاری (Amazon US)</span>
              <strong dir="ltr">${formatUsd(product.usdPrice)} <small style="font-weight:500;opacity:0.75">(≈ ${formatToman(usdToman)} ت)</small></strong>
            </div>
            <div class="bazaar-mini-stat">
              <span>نرخ درهم (Amazon.ae)</span>
              <strong dir="ltr">${formatAed(product.aedPrice)} <small style="font-weight:500;opacity:0.75">(≈ ${formatToman(aedToman)} ت)</small></strong>
            </div>
          </div>
        </div>
      </div>

      <div class="bazaar-chart-card">
        <div class="bazaar-chart-head">
          <h3>نمودار تغییرات قیمت کالا</h3>
          <div class="bazaar-range-tabs" role="group" aria-label="بازه زمانی تغییرات قیمت">
            <button type="button" class="news-pill${modalState.range === "1d" ? " is-active" : ""}" data-chart-range="1d" aria-pressed="${modalState.range === "1d"}">روزانه</button>
            <button type="button" class="news-pill${modalState.range === "7d" ? " is-active" : ""}" data-chart-range="7d" aria-pressed="${modalState.range === "7d"}">هفتگی</button>
            <button type="button" class="news-pill${modalState.range === "30d" ? " is-active" : ""}" data-chart-range="30d" aria-pressed="${modalState.range === "30d"}">ماهانه</button>
            <button type="button" class="news-pill${modalState.range === "90d" ? " is-active" : ""}" data-chart-range="90d" aria-pressed="${modalState.range === "90d"}">۳ ماهه</button>
            <button type="button" class="news-pill${modalState.range === "180d" ? " is-active" : ""}" data-chart-range="180d" aria-pressed="${modalState.range === "180d"}">۶ ماهه</button>
          </div>
        </div>
        <div class="bazaar-chart-stats" id="bazaar-chart-stats"></div>
        <div class="bazaar-chart-svg-wrap" id="bazaar-chart-wrap"></div>
      </div>

      <div class="bazaar-detail-grid">
        <div class="bazaar-panel-box">
          <div class="bazaar-sellers-head">
            <h3>فروشگاه‌های عرضه‌کننده (${(product.stores || []).length} فروشگاه مستقیم)</h3>
            <div class="bazaar-seller-sort-tabs" role="group" aria-label="مرتب‌سازی قیمت فروشندگان">
              <button type="button" class="news-pill${modalState.sellerSort === "asc" ? " is-active" : ""}" data-seller-sort="asc" aria-pressed="${modalState.sellerSort === "asc"}">ارزان‌ترین</button>
              <button type="button" class="news-pill${modalState.sellerSort === "desc" ? " is-active" : ""}" data-seller-sort="desc" aria-pressed="${modalState.sellerSort === "desc"}">گران‌ترین</button>
            </div>
          </div>
          <div class="bazaar-sellers-list" id="bazaar-sellers-list">
            ${buildSellersListHtml(product.stores || [], modalState.sellerSort)}
          </div>
          <div class="bazaar-global-row">${globalHtml}</div>
        </div>
        <div class="bazaar-panel-box">
          <h3>خلاصه مشخصات و ویژگی‌های فنی</h3>
          <div class="bazaar-specs-table">${specsHtml}</div>
        </div>
      </div>
    `;

    renderPriceChart(
      body.querySelector("#bazaar-chart-wrap"),
      body.querySelector("#bazaar-chart-stats"),
      product.history,
      modalState.range
    );
  }

  function openProductModal(rawProduct, customUsd, baseUsd, fx) {
    if (!rawProduct) return;
    modalState = {
      rawProduct,
      baseUsd,
      customUsd,
      fx,
      range: "30d",
      sellerSort: "asc",
    };
    const modal = ensureDetailModal();
    renderModalContent();
    modal.hidden = false;
    modal.querySelector(".bazaar-modal-dialog").scrollTop = 0;
    document.body.style.overflow = "hidden";
  }

  /* ==================== موتور راه‌اندازی بازارگردی (صفحه اصلی و صفحه اختصاصی) ==================== */
  function initBazaarMount(mountEl) {
    const isStandalone = mountEl.hasAttribute("data-bazaar-page");
    let data = window.__VALHALLA_BAZAAR__;
    if (!data) return;

    let activeCat = "all";
    let activeSort = "bestselling";
    let searchQuery = "";
    let syncedBaseUsd = Number(data.fx?.usdToToman || 302500);
    let customUsdToman = syncedBaseUsd;

    const searchInput = mountEl.querySelector("[data-bazaar-search]");
    const clearBtn = mountEl.querySelector("[data-bazaar-clear]");
    const usdInput = mountEl.querySelector("[data-bazaar-usd-input]");
    const fxResetBtn = mountEl.querySelector("[data-bazaar-fx-reset]");
    const aedBadge = mountEl.querySelector("[data-bazaar-aed-rate]");
    const catsWrap = mountEl.querySelector("[data-bazaar-cats]");
    const sortWrap = mountEl.querySelector("[data-bazaar-sort-row]");
    const metaBox = mountEl.querySelector("[data-bazaar-metasearch]");
    const gridEl = mountEl.querySelector("[data-bazaar-grid]");

    if (usdInput) usdInput.value = String(customUsdToman);

    function currentFx() {
      const usdToAed = Number(data.fx?.usdToAed || 3.6725);
      return {
        usdToToman: customUsdToman,
        aedToToman: Math.round(customUsdToman / usdToAed),
        usdToAed,
      };
    }

    function renderMetaSearch(query) {
      if (!metaBox) return;
      const cleanQ = query.trim();
      const targetQuery = cleanQ || (activeCat === "console" ? "PlayStation 5" : activeCat === "laptop" ? "MacBook Pro M4" : "RTX 5080");
      const enc = encodeURIComponent(targetQuery);

      const iranBtns = (data.iranStores || [])
        .map(
          (st) => `
          <a class="bazaar-store-launch-btn" href="${escapeHtml(st.searchUrl.replace("{q}", enc))}" target="_blank" rel="noopener noreferrer">
            <span>${escapeHtml(st.nameFa)}</span>
            <small>${escapeHtml(st.badge)}</small>
            <span aria-hidden="true">↗</span>
          </a>`
        )
        .join("");

      const globalBtns = (data.globalStores || [])
        .map(
          (st) => `
          <a class="bazaar-store-launch-btn is-global" href="${escapeHtml(st.searchUrl.replace("{q}", enc))}" target="_blank" rel="noopener noreferrer">
            <span dir="ltr">${escapeHtml(st.nameFa)}</span>
            <small dir="ltr">${escapeHtml(st.currency)}</small>
            <span aria-hidden="true">↗</span>
          </a>`
        )
        .join("");

      metaBox.innerHTML = `
        <div class="bazaar-metasearch-head">
          <strong>${cleanQ ? `جست‌وجوی مستقیم «${escapeHtml(cleanQ)}» در فروشگاه‌های ایران و جهان` : "ورود مستقیم به فروشگاه‌های معتبر ایران و جهان"}</strong>
          <span>برای خرید یا بررسی مدل‌های متنوع‌تر، عبارت جست‌وجوی شما مستقیماً در وب‌سایت هر فروشگاه باز می‌شود</span>
        </div>
        <div class="bazaar-store-launchers">${iranBtns}${globalBtns}</div>
      `;
    }

    function render() {
      const fx = currentFx();
      if (aedBadge) {
        aedBadge.textContent = `${formatToman(fx.aedToToman)} تومان`;
      }
      if (fxResetBtn) {
        fxResetBtn.hidden = Math.abs(customUsdToman - syncedBaseUsd) < 50;
      }

      if (catsWrap && Array.isArray(data.categories)) {
        catsWrap.innerHTML = data.categories
          .map((c) => {
            const active = c.id === activeCat;
            return `
              <button type="button" class="news-pill${active ? " is-active" : ""}" data-bazaar-cat="${escapeHtml(c.id)}" aria-pressed="${active}">
                <span>${escapeHtml(c.labelFa)}</span>
              </button>`;
          })
          .join("");
      }

      sortWrap?.querySelectorAll("[data-bazaar-sort]").forEach((btn) => {
        const active = btn.dataset.bazaarSort === activeSort;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      const q = searchQuery.trim().toLowerCase();
      let list = (data.products || [])
        .filter((p) => {
          if (activeCat !== "all" && p.category !== activeCat) return false;
          if (q) {
            const hay = `${p.titleFa} ${p.titleEn} ${p.brand} ${p.categoryFa} ${p.summaryFa}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        })
        .map((p) => scaleProductByFx(p, customUsdToman, syncedBaseUsd));

      if (activeSort === "price-asc") {
        list.sort((a, b) => a.minPriceToman - b.minPriceToman);
      } else if (activeSort === "price-desc") {
        list.sort((a, b) => b.minPriceToman - a.minPriceToman);
      } else {
        list.sort((a, b) => b.salesScore - a.salesScore);
      }

      if (!isStandalone && !q && activeCat === "all") {
        list = list.slice(0, 6);
      }

      renderMetaSearch(searchQuery);

      if (gridEl) {
        if (!list.length) {
          gridEl.innerHTML = `<div class="news-empty-state">محصولی با این عنوان در کاتالوگ برگزیده پیدا نشد؛ از دکمه‌های بالای همین بخش برای جست‌وجوی مستقیم «${escapeHtml(searchQuery)}» در فروشگاه‌های ایران و جهان استفاده کنید.</div>`;
        } else {
          gridEl.innerHTML = list
            .map((prod) => {
              const fallbackSrc = makeFallbackProductArt(prod.category, prod.brand);
              const imgSrc = prod.image || fallbackSrc;
              const pct30 = computeTrendPct(prod.history, 30);
              const trendClass = pct30 <= -0.3 ? " is-down" : pct30 >= 0.3 ? " is-up" : "";
              const trendLabel = pct30 === 0 ? "ثابت ۳۰ روزه" : `${pct30 > 0 ? "+" : ""}${pct30.toFixed(1)}% (۳۰d)`;
              const usdEqToman = Math.round(prod.usdPrice * fx.usdToToman);

              return `
                <article class="bazaar-card" data-bazaar-id="${escapeHtml(prod.id)}">
                  <div class="bazaar-card-media" role="button" tabindex="0" data-open-bazaar="${escapeHtml(prod.id)}" aria-label="مشاهده مشخصات و نمودار قیمت ${escapeHtml(prod.titleFa)}">
                    <div class="bazaar-card-top-tags">
                      <span class="bazaar-cat-tag">${escapeHtml(prod.categoryFa)}</span>
                      <span class="bazaar-brand-tag">${escapeHtml(prod.brand)}</span>
                    </div>
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(prod.titleFa)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallbackSrc}'" />
                    <span class="bazaar-trend-pill${trendClass}">${escapeHtml(trendLabel)}</span>
                  </div>
                  <div class="bazaar-card-body">
                    <h3 class="bazaar-card-title">${escapeHtml(prod.titleFa)}</h3>
                    <p class="bazaar-card-summary">${escapeHtml(prod.summaryFa)}</p>
                    <div class="bazaar-price-box">
                      <div class="bazaar-iran-price">
                        <span>کمترین قیمت (${(prod.stores || []).length} فروشگاه مستقیم):</span>
                        <strong>${formatToman(prod.minPriceToman)} تومان</strong>
                      </div>
                      <div class="bazaar-global-fx">
                        <span>دلاری: <b dir="ltr">${formatUsd(prod.usdPrice)}</b></span>
                        <span>درهم: <b dir="ltr">${formatAed(prod.aedPrice)}</b></span>
                        <span title="برآورد معادل دلاری به نرخ واردشده">معادل ≈ <b>${formatToman(usdEqToman)}</b> ت</span>
                      </div>
                    </div>
                    <div class="bazaar-card-actions">
                      <button type="button" class="btn btn-hud" data-open-bazaar="${escapeHtml(prod.id)}">
                        <span>مشاهده محصول</span>
                      </button>
                      <a class="btn btn-hud btn-hud-accent" href="${escapeHtml(prod.bestBuyUrl)}" target="_blank" rel="noopener noreferrer" title="خرید مستقیم از ${escapeHtml(prod.bestStoreName)}">
                        <span>خرید</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>
                </article>`;
            })
            .join("");
        }
      }

      // Sync open modal prices & chart automatically if user changes Dollar rate while modal is open
      const modal = document.getElementById("bazaar-detail-modal");
      if (modal && !modal.hidden && modalState.rawProduct) {
        modalState.customUsd = customUsdToman;
        modalState.fx = fx;
        renderModalContent();
      }
    }

    searchInput?.addEventListener("input", () => {
      searchQuery = searchInput.value || "";
      if (clearBtn) clearBtn.hidden = !searchQuery.trim();
      render();
    });

    clearBtn?.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      searchQuery = "";
      clearBtn.hidden = true;
      render();
      searchInput?.focus();
    });

    const handleUsdUpdate = () => {
      const digits = normalizeAsciiDigits(usdInput?.value);
      const val = Number(digits);
      if (val >= 10000 && val <= 5000000) {
        customUsdToman = val;
        render();
      }
    };

    usdInput?.addEventListener("input", handleUsdUpdate);
    usdInput?.addEventListener("change", handleUsdUpdate);

    fxResetBtn?.addEventListener("click", () => {
      customUsdToman = syncedBaseUsd;
      if (usdInput) usdInput.value = String(syncedBaseUsd);
      render();
    });

    catsWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-bazaar-cat]");
      if (!btn) return;
      activeCat = btn.dataset.bazaarCat;
      render();
    });

    sortWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-bazaar-sort]");
      if (!btn) return;
      activeSort = btn.dataset.bazaarSort;
      render();
    });

    mountEl.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-bazaar]");
      if (!trigger) return;
      const rawProd = (data.products || []).find((p) => p.id === trigger.dataset.openBazaar);
      if (rawProd) openProductModal(rawProd, customUsdToman, syncedBaseUsd, currentFx());
    });

    mountEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const trigger = e.target.closest(".bazaar-card-media[data-open-bazaar]");
        if (trigger) {
          e.preventDefault();
          const rawProd = (data.products || []).find((p) => p.id === trigger.dataset.openBazaar);
          if (rawProd) openProductModal(rawProd, customUsdToman, syncedBaseUsd, currentFx());
        }
      }
    });

    render();

    // Check URL deep-link ?product=<id>
    const params = new URLSearchParams(window.location.search);
    const deepProd = params.get("product");
    if (deepProd && isStandalone) {
      const found = (data.products || []).find((p) => p.id === deepProd);
      if (found) openProductModal(found, customUsdToman, syncedBaseUsd, currentFx());
    }

    // Silent background fetch to pick up latest GitHub Actions price sync
    fetch(`assets/bazaar/catalog.json?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh) => {
        if (fresh && Array.isArray(fresh.products)) {
          const userWasDefault = Math.abs(customUsdToman - syncedBaseUsd) < 50;
          data = fresh;
          syncedBaseUsd = Number(fresh.fx?.usdToToman || 302500);
          if (userWasDefault) {
            customUsdToman = syncedBaseUsd;
            if (usdInput) usdInput.value = String(syncedBaseUsd);
          }
          render();
        }
      })
      .catch(() => {});
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-bazaar-home], [data-bazaar-page]").forEach(initBazaarMount);
  });
})();
