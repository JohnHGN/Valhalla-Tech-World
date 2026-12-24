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

  const LIVE_API_BASE = "https://valhalla-bazaar-api.valhalla-hq.workers.dev";

  function escapeHtml(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toAsciiDigitsOnly(str) {
    return String(str || "")
      .replace(/[۰-۹]/g, (ch) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(ch)))
      .replace(/[٠-٩]/g, (ch) => String("٠١٢٣٤٥٦٧٨٩".indexOf(ch)));
  }

  function normalizeAsciiDigits(str) {
    return toAsciiDigitsOnly(str).replace(/[^\d]/g, "");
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

  function normalizeBazaarText(str) {
    return toAsciiDigitsOnly(str)
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[يی]/g, "ی")
      .replace(/[كک]/g, "ک")
      .replace(/[\u200c\u200f]+/g, " ")
      .replace(/[.\u2026]+/g, " ")
      .toLowerCase()
      .replace(/پلی\s*استیشن\s*5|پی\s*اس\s*5|playstation\s*5/g, "ps5")
      .replace(/ایکس\s*باکس/g, "xbox")
      .replace(/[آا]یفون/g, "iphone")
      .replace(/سامسونگ/g, "samsung")
      .replace(/گلکسی/g, "galaxy")
      .replace(/شیائومی/g, "xiaomi")
      .replace(/ایسوس/g, "asus")
      .replace(/لنوو/g, "lenovo")
      .replace(/مک\s*بوک/g, "macbook")
      .replace(/لپ\s*تاپ/g, "لپتاپ laptop")
      .replace(/پرو\s*مکس|پرومکس/g, " pro max ")
      .replace(/اسلیم/g, "slim")
      .replace(/پرو/g, "pro")
      .replace(/اولترا|الترا/g, "ultra")
      .replace(/مکس/g, "max")
      .replace(/ایرپاد/g, "airpods")
      .replace(/سوپرلایت/g, "superlight")
      .replace(/\s+/g, " ")
      .trim();
  }

  function matchesBilingualQuery(hayRaw, queryRaw) {
    const qNorm = normalizeBazaarText(queryRaw);
    if (!qNorm) return true;
    const hNorm = normalizeBazaarText(hayRaw);
    const hCompact = hNorm.replace(/\s+/g, "");
    const tokens = qNorm.split(/\s+/).filter((t) => t.length >= 1);
    return tokens.every((tok) => {
      if (hNorm.includes(tok)) return true;
      return tok.length >= 3 && hCompact.includes(tok);
    });
  }

  function isCleanSeller(st) {
    if (!st || !st.storeName || !st.priceToman) return false;
    const sName = String(st.storeName).toLowerCase().trim();
    const sUrl = String(st.url || "").toLowerCase();
    if (/^(ترب|torob)$/i.test(sName) || /(ترب‌پی|ترب پی|torobpay|دیجی‌پی|دیجی پی|digipay|اسنپ‌پی|اسنپ پی|snapppay|ایمالز|emalls)/i.test(sName)) {
      return false;
    }
    if (/(digipay|snapppay|torobpay|emalls|torob\.com\/p\/)/i.test(sUrl)) {
      return false;
    }
    return true;
  }

  function prepareProductSellers(prod) {
    const validStores = (prod.stores || []).filter(isCleanSeller);
    const sortedStores = [...(validStores.length ? validStores : prod.stores || [])].sort(
      (a, b) => Number(a.priceToman || 0) - Number(b.priceToman || 0)
    );
    return {
      ...prod,
      minPriceToman: sortedStores[0]?.priceToman ?? prod.minPriceToman,
      maxPriceToman: sortedStores[sortedStores.length - 1]?.priceToman ?? prod.maxPriceToman,
      bestBuyUrl: sortedStores[0]?.url || prod.bestBuyUrl,
      bestStoreName: sortedStores[0]?.storeName || prod.bestStoreName,
      stores: sortedStores,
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
  let modalState = {
    rawProduct: null,
    baseUsd: 302500,
    customUsd: 302500,
    fx: null,
    range: "30d",
    sellerSort: "asc",
    sellerFilter: "",
    viewMode: "sellers",
  };

  function buildTorobSearchUrl(queryText) {
    const qClean = String(queryText || "").trim();
    return qClean ? `https://torob.com/search/?query=${encodeURIComponent(qClean)}` : "https://torob.com/";
  }

  function formatPriceRangeFa(minToman, maxToman) {
    const mn = Math.round(Number(minToman) || 0);
    const mx = Math.round(Number(maxToman) || 0);
    if (mn > 0 && mx > mn) {
      return `از ${formatToman(mn)} تا ${formatToman(mx)} تومان`;
    }
    if (mn > 0) {
      return `حدود ${formatToman(mn)} تومان`;
    }
    return "مشاهدهٔ بازهٔ قیمت و همهٔ فروشندگان";
  }

  function buildTorobSellerRowHtml(opts) {
    const {
      queryText = "",
      torobUrl = "",
      minPriceToman = 0,
      maxPriceToman = 0,
      sellerCount = 0,
      liveLayout = false,
    } = opts || {};
    const destUrl = torobUrl || buildTorobSearchUrl(queryText);
    const rangeText = formatPriceRangeFa(minPriceToman, maxPriceToman);
    const subNote =
      sellerCount > 1
        ? `مقایسه قیمت کل فروشندگان ایران (${toFaDigits(sellerCount)}+ پیشنهاد) و مشاهده صفحهٔ کامل در سایت ترب`
        : "دسترسی مستقیم به لیست کامل همهٔ فروشندگان این کالا و مقایسهٔ قیمت در سایت ترب";

    if (liveLayout) {
      return `
        <div class="bazaar-live-offer-row is-torob">
          <div class="bazaar-live-offer-thumb bazaar-torob-badge-box" aria-hidden="true">ترب</div>
          <div class="bazaar-live-offer-meta">
            <div class="bazaar-live-offer-store">
              <span>ترب · فهرست کامل فروشندگان</span>
              <span class="bazaar-live-offer-city">بازارگردی کل ایران</span>
            </div>
            <div class="bazaar-live-offer-title">${escapeHtml(subNote)}</div>
          </div>
          <div class="bazaar-live-offer-buy">
            <span class="bazaar-live-offer-price">${rangeText}</span>
            <a class="btn btn-hud btn-sm btn-hud-torob" href="${escapeHtml(destUrl)}" target="_blank" rel="noopener noreferrer">
              <span>خرید از ترب</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>`;
    }

    return `
      <div class="bazaar-seller-row is-torob">
        <div class="bazaar-seller-info">
          <strong>ترب (کل فروشندگان این کالا) <span class="bazaar-torob-tag">مرجع مقایسه</span></strong>
          <small>${escapeHtml(subNote)}</small>
        </div>
        <div class="bazaar-seller-buy">
          <span class="bazaar-seller-price">${rangeText}</span>
          <a class="btn btn-hud btn-sm btn-hud-torob" href="${escapeHtml(destUrl)}" target="_blank" rel="noopener noreferrer">
            <span>خرید / مشاهده در ترب</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>`;
  }

  function buildSellersListHtml(stores, sellerSort, sellerFilter = "", torobMeta = null) {
    const qNorm = normalizeBazaarText(sellerFilter);
    const includeTorob = !qNorm || "ترب".includes(qNorm) || "torob".includes(qNorm) || qNorm.includes("ترب");
    const torobHtml = includeTorob && torobMeta ? buildTorobSellerRowHtml(torobMeta) : "";

    if (!stores || !stores.length) {
      return (
        torobHtml +
        `<div class="news-empty-state">فروشندهٔ مستقیم اضافه‌تری ثبت نشده است؛ از ردیف ترب یا کلیدهای فروشگاه‌ها در پایین صفحه استفاده کنید.</div>`
      );
    }
    const minPrice = Math.min(...stores.map((s) => s.priceToman));
    const filtered = qNorm
      ? stores.filter((s) => normalizeBazaarText(`${s.storeName} ${s.warranty || ""} ${s.productTitle || ""}`).includes(qNorm))
      : stores;
    if (!filtered.length && !torobHtml) {
      return `<div class="news-empty-state">فروشگاه یا شهری با عبارت «${escapeHtml(sellerFilter)}» در میان فروشندگان این کالا پیدا نشد.</div>`;
    }
    const sorted = [...filtered].sort((a, b) =>
      sellerSort === "desc" ? b.priceToman - a.priceToman : a.priceToman - b.priceToman
    );

    const directHtml = sorted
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

    return torobHtml + directHtml;
  }

  function getModalTorobMeta(product) {
    if (!product) return null;
    return {
      queryText: product.titleEn || product.titleFa || "",
      torobUrl: product.torobUrl || buildTorobSearchUrl(product.titleEn || product.titleFa || ""),
      minPriceToman: product.torobMinPriceToman || product.minPriceToman || 0,
      maxPriceToman: product.torobMaxPriceToman || product.maxPriceToman || product.minPriceToman || 0,
      sellerCount: product.torobSellerCount || (product.stores || []).length,
    };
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
        const prepared = prepareProductSellers(modalState.rawProduct);
        renderPriceChart(
          modal.querySelector("#bazaar-chart-wrap"),
          modal.querySelector("#bazaar-chart-stats"),
          prepared.history,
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
        const prepared = prepareProductSellers(modalState.rawProduct);
        const listEl = modal.querySelector("#bazaar-sellers-list");
        if (listEl) {
          listEl.innerHTML = buildSellersListHtml(
            prepared.stores || [],
            modalState.sellerSort,
            modalState.sellerFilter,
            getModalTorobMeta(prepared)
          );
        }
        return;
      }

      const modeTab = e.target.closest("[data-modal-tab]");
      if (modeTab && modalState.rawProduct) {
        modalState.viewMode = modeTab.dataset.modalTab;
        modal.querySelectorAll("[data-modal-tab]").forEach((btn) => {
          const active = btn.dataset.modalTab === modalState.viewMode;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        const specsPanel = modal.querySelector("[data-modal-panel='specs']");
        const sellersPanel = modal.querySelector("[data-modal-panel='sellers']");
        if (specsPanel) specsPanel.hidden = modalState.viewMode !== "specs";
        if (sellersPanel) sellersPanel.hidden = modalState.viewMode !== "sellers";
      }
    });

    modal.addEventListener("input", (e) => {
      const filterInput = e.target.closest("[data-seller-filter]");
      if (filterInput && modalState.rawProduct) {
        modalState.sellerFilter = filterInput.value || "";
        const prepared = prepareProductSellers(modalState.rawProduct);
        const listEl = modal.querySelector("#bazaar-sellers-list");
        if (listEl) {
          listEl.innerHTML = buildSellersListHtml(
            prepared.stores || [],
            modalState.sellerSort,
            modalState.sellerFilter,
            getModalTorobMeta(prepared)
          );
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
    const product = prepareProductSellers(modalState.rawProduct);
    const fx = modalState.fx;
    const body = modal.querySelector("#bazaar-modal-body");
    const fallbackSrc = makeFallbackProductArt(product.category, product.brand);
    const imgSrc = product.image || fallbackSrc;

    const aedToman = Math.round((product.aedPrice || 0) * (fx.aedToToman || 82369));
    const usdToman = Math.round((product.usdPrice || 0) * (fx.usdToToman || 302500));
    const isLive = Boolean(product.isLiveResult);
    const estUsdLive = fx.usdToToman > 0 ? Math.round((product.minPriceToman || 0) / fx.usdToToman) : 0;
    const estAedLive = fx.aedToToman > 0 ? Math.round((product.minPriceToman || 0) / fx.aedToToman) : 0;

    const globalHtml = isLive
      ? `<a class="bazaar-store-launch-btn is-global" href="https://www.amazon.com/s?k=${encodeURIComponent(product.titleFa)}" target="_blank" rel="noopener noreferrer"><span dir="ltr">Amazon US</span><small>جست‌وجو</small><span aria-hidden="true">↗</span></a>`
      : (product.globalStores || [])
          .map(
            (g) => `
        <a class="bazaar-store-launch-btn is-global" href="${escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer">
          <span dir="ltr">${escapeHtml(g.storeName)}</span>
          <small dir="ltr">${g.currency === "AED" ? formatAed(g.price) : formatUsd(g.price)}</small>
          <span aria-hidden="true">↗</span>
        </a>`
          )
          .join("");

    const specsList =
      product.specs && product.specs.length
        ? product.specs
        : [
            ["تعداد فروشنده مستقیم", `${(product.stores || []).length} فروشگاه`],
            ["ارزان‌ترین عرضه‌کننده", product.bestStoreName || "—"],
            ["سقف قیمت ثبت‌شده", product.maxPriceToman > 0 ? `${formatToman(product.maxPriceToman)} تومان` : "—"],
          ];

    const specsHtml = specsList
      .map(
        ([k, v]) => `
        <div class="bazaar-spec-item">
          <span>${escapeHtml(k)}</span>
          <strong>${escapeHtml(v)}</strong>
        </div>`
      )
      .join("");

    const storePrices = (product.stores || []).map((s) => Number(s.priceToman || 0)).filter((n) => n > 0);
    const avgStorePrice = storePrices.length
      ? Math.round(storePrices.reduce((a, b) => a + b, 0) / storePrices.length)
      : product.minPriceToman || 0;

    const middleHistoryOrSpread =
      !isLive && Array.isArray(product.history) && product.history.length >= 2
        ? `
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
      </div>`
        : `
      <div class="bazaar-spread-box">
        <h3>بازهٔ لحظه‌ای قیمت در فروشگاه‌های مستقیم</h3>
        <div class="bazaar-spread-metrics">
          <div class="bazaar-mini-stat is-best">
            <span>کمترین قیمت فعلی</span>
            <strong>${formatToman(product.minPriceToman)} تومان</strong>
          </div>
          <div class="bazaar-mini-stat">
            <span>میانگین فروشندگان</span>
            <strong>${formatToman(avgStorePrice)} تومان</strong>
          </div>
          <div class="bazaar-mini-stat">
            <span>بیشترین قیمت ثبت‌شده</span>
            <strong>${formatToman(product.maxPriceToman || product.minPriceToman)} تومان</strong>
          </div>
        </div>
      </div>`;

    const activeTab = modalState.viewMode === "specs" ? "specs" : "sellers";

    body.innerHTML = `
      <div class="bazaar-detail-top">
        <div class="bazaar-detail-thumb">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(product.titleFa)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallbackSrc}'" />
        </div>
        <div class="bazaar-detail-info">
          <span class="section-label">${escapeHtml(product.categoryFa || "جست‌وجوی بازار")} · ${escapeHtml(product.brand || "")}</span>
          <h2 id="bazaar-modal-title">${escapeHtml(product.titleFa)}</h2>
          ${product.titleEn ? `<p class="bazaar-detail-en">${escapeHtml(product.titleEn)}</p>` : ""}
          <div class="bazaar-detail-price-cards">
            <div class="bazaar-mini-stat is-best">
              <span>${product.minPriceToman > 0 ? `کمترین قیمت (${escapeHtml(product.bestStoreName)})` : "وضعیت بازار ایران"}</span>
              <strong>${product.minPriceToman > 0 ? `${formatToman(product.minPriceToman)} تومان` : "در حال استعلام قیمت"}</strong>
            </div>
            <div class="bazaar-mini-stat">
              <span>${isLive ? "معادل دلاری تقریبی" : "نرخ دلاری (Amazon US)"}</span>
              <strong dir="ltr">${isLive ? formatUsd(estUsdLive) : `${formatUsd(product.usdPrice)} <small style="font-weight:500;opacity:0.75">(≈ ${formatToman(usdToman)} ت)</small>`}</strong>
            </div>
            <div class="bazaar-mini-stat">
              <span>${isLive ? "معادل درهم تقریبی" : "نرخ درهم (Amazon.ae)"}</span>
              <strong dir="ltr">${isLive ? formatAed(estAedLive) : `${formatAed(product.aedPrice)} <small style="font-weight:500;opacity:0.75">(≈ ${formatToman(aedToman)} ت)</small>`}</strong>
            </div>
          </div>
        </div>
      </div>

      <div class="bazaar-modal-tabs" role="tablist" aria-label="نمای جزئیات محصول">
        <button type="button" class="bazaar-modal-tab-btn${activeTab === "specs" ? " is-active" : ""}" data-modal-tab="specs" aria-pressed="${activeTab === "specs"}">
          مشخصات و توضیحات محصول
        </button>
        <button type="button" class="bazaar-modal-tab-btn${activeTab === "sellers" ? " is-active" : ""}" data-modal-tab="sellers" aria-pressed="${activeTab === "sellers"}">
          خرید، لیست فروشندگان (${toFaDigits((product.stores || []).length)}) و نمودار قیمت
        </button>
      </div>

      <div class="bazaar-modal-panel" data-modal-panel="specs"${activeTab === "specs" ? "" : " hidden"}>
        <div class="bazaar-specs-feature-card">
          <h3>معرفی و توضیحات کامل محصول</h3>
          <p class="bazaar-specs-desc">${escapeHtml(product.summaryFa || "مقایسهٔ زندهٔ قیمت و بررسی تخصصی کالا برای همراهان والهالا.")}</p>
          <h3>جدول مشخصات فنی</h3>
          <div class="bazaar-specs-table">${specsHtml}</div>
          <div class="bazaar-specs-jump-row">
            <button type="button" class="btn btn-hud btn-hud-accent" data-modal-tab="sellers">
              <span>مشاهده لیست فروشندگان، قیمت‌ها و نمودار تغییرات</span>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        </div>
      </div>

      <div class="bazaar-modal-panel" data-modal-panel="sellers"${activeTab === "sellers" ? "" : " hidden"}>
        <div class="bazaar-panel-box" style="margin-bottom: 16px;">
          <div class="bazaar-sellers-head">
            <h3>فروشگاه‌های عرضه‌کننده (${toFaDigits((product.stores || []).length + 1)} مرجع و فروشگاه)</h3>
            <div class="bazaar-seller-sort-tabs" role="group" aria-label="مرتب‌سازی قیمت فروشندگان">
              <button type="button" class="news-pill${modalState.sellerSort === "asc" ? " is-active" : ""}" data-seller-sort="asc" aria-pressed="${modalState.sellerSort === "asc"}">ارزان‌ترین</button>
              <button type="button" class="news-pill${modalState.sellerSort === "desc" ? " is-active" : ""}" data-seller-sort="desc" aria-pressed="${modalState.sellerSort === "desc"}">گران‌ترین</button>
            </div>
          </div>
          ${(product.stores || []).length > 6 ? `
            <div class="bazaar-seller-filter-wrap">
              <input type="search" class="bazaar-seller-filter-input" data-seller-filter value="${escapeHtml(modalState.sellerFilter || "")}" placeholder="فیلتر بر اساس نام فروشگاه، شهر یا گارانتی در میان ${toFaDigits((product.stores || []).length)} فروشنده..." aria-label="فیلتر فروشگاه‌ها" />
            </div>` : ""}
          <div class="bazaar-sellers-list" id="bazaar-sellers-list">
            ${buildSellersListHtml(product.stores || [], modalState.sellerSort, modalState.sellerFilter, getModalTorobMeta(product))}
          </div>
          <div class="bazaar-global-row">${globalHtml}</div>
        </div>

        ${middleHistoryOrSpread}
      </div>
    `;

    if (!isLive && Array.isArray(product.history) && product.history.length >= 2) {
      renderPriceChart(
        body.querySelector("#bazaar-chart-wrap"),
        body.querySelector("#bazaar-chart-stats"),
        product.history,
        modalState.range
      );
    }
  }

  function openProductModal(rawProduct, customUsd, baseUsd, fx, viewMode = "sellers") {
    if (!rawProduct) return;
    modalState = {
      rawProduct,
      baseUsd,
      customUsd,
      fx,
      range: "30d",
      sellerSort: "asc",
      sellerFilter: "",
      viewMode: viewMode === "specs" ? "specs" : "sellers",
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

    let liveQuery = "";
    let liveLoading = false;
    let liveLoadingMore = false;
    let liveError = "";
    let liveOffers = [];
    let liveProducts = [];
    let liveTorobMeta = null;
    let livePage = 0;
    let liveHasMorePages = true;
    let liveFilterText = "";
    let liveSort = "asc";
    let liveShowAll = true;
    let liveAbort = null;
    let liveDebounceTimer = null;
    let liveSeq = 0;
    const liveCache = new Map();

    const searchInput = mountEl.querySelector("[data-bazaar-search]");
    const clearBtn = mountEl.querySelector("[data-bazaar-clear]");
    const liveBtn = mountEl.querySelector("[data-bazaar-live-btn]");
    const usdInput = mountEl.querySelector("[data-bazaar-usd-input]");
    const fxResetBtn = mountEl.querySelector("[data-bazaar-fx-reset]");
    const aedBadge = mountEl.querySelector("[data-bazaar-aed-rate]");
    const catsWrap = mountEl.querySelector("[data-bazaar-cats]");
    const sortWrap = mountEl.querySelector("[data-bazaar-sort-row]");
    const showcaseBar = mountEl.querySelector("[data-bazaar-showcase-bar]");
    const liveSellersBox = mountEl.querySelector("[data-bazaar-live-sellers]");
    const metaBox = mountEl.querySelector("[data-bazaar-metasearch]");
    const gridEl = mountEl.querySelector("[data-bazaar-grid]");

    const ROTATION_MS = 2 * 60 * 60 * 1000;
    let showcaseMode = "rotating";
    let lastRotationSlot = Math.floor(Date.now() / ROTATION_MS);

    function formatCountdownFa(msLeft) {
      const totalSec = Math.max(0, Math.floor(msLeft / 1000));
      const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
      const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
      const s = String(totalSec % 60).padStart(2, "0");
      return toFaDigits(`${h}:${m}:${s}`);
    }

    function selectTwoHourPicks(products, count) {
      const byCat = new Map();
      for (const p of products) {
        const c = p.category || "other";
        if (!byCat.has(c)) byCat.set(c, []);
        byCat.get(c).push(p);
      }
      // Interleave tech categories round-robin so every 2-hour window is diverse
      const interleaved = [];
      let added = true;
      let idx = 0;
      while (added) {
        added = false;
        for (const arr of byCat.values()) {
          if (idx < arr.length) {
            interleaved.push(arr[idx]);
            added = true;
          }
        }
        idx++;
      }
      if (interleaved.length <= count) return interleaved;
      const slot = Math.floor(Date.now() / ROTATION_MS);
      const start = (slot * count) % interleaved.length;
      const picked = [];
      for (let i = 0; i < count; i++) {
        picked.push(interleaved[(start + i) % interleaved.length]);
      }
      return picked;
    }

    function renderShowcaseBar(totalCount) {
      if (!showcaseBar) return;
      if (liveQuery || searchQuery.trim()) {
        showcaseBar.hidden = true;
        return;
      }
      showcaseBar.hidden = false;
      const slot = Math.floor(Date.now() / ROTATION_MS);
      const msLeft = (slot + 1) * ROTATION_MS - Date.now();
      const showRotating = showcaseMode === "rotating" && activeCat === "all" && activeSort === "bestselling";

      showcaseBar.innerHTML = `
        <div class="bazaar-showcase-meta">
          <span class="bazaar-showcase-badge">
            <span class="bazaar-showcase-dot" aria-hidden="true"></span>
            <span>ویترین دست‌چین تکنولوژی والهالا</span>
          </span>
          <span class="bazaar-showcase-sub">به‌روزرسانی خودکار هر ۲ ساعت با محصولات جدید</span>
          <span class="bazaar-showcase-countdown">تعویض بعدی تا <strong data-bazaar-showcase-countdown dir="ltr">${formatCountdownFa(msLeft)}</strong></span>
        </div>
        <div class="bazaar-showcase-tabs" role="group" aria-label="حالت نمایش ویترین دست‌چین">
          <button type="button" class="news-pill${showRotating ? " is-active" : ""}" data-showcase-mode="rotating" aria-pressed="${showRotating}">منتخب این ۲ ساعت (۶ محصول)</button>
          <button type="button" class="news-pill${!showRotating ? " is-active" : ""}" data-showcase-mode="all" aria-pressed="${!showRotating}">همهٔ ${toFaDigits(totalCount)} محصول تکنولوژی</button>
        </div>
      `;
    }

    if (usdInput) usdInput.value = String(customUsdToman);

    function currentFx() {
      const usdToAed = Number(data.fx?.usdToAed || 3.6725);
      return {
        usdToToman: customUsdToman,
        aedToToman: Math.round(customUsdToman / usdToAed),
        usdToAed,
      };
    }

    function clearLiveSearch() {
      if (liveAbort) {
        liveAbort.abort();
        liveAbort = null;
      }
      liveQuery = "";
      liveLoading = false;
      liveError = "";
      liveOffers = [];
      liveProducts = [];
      liveShowAll = false;
      renderLiveSellersPanel();
    }

    function buildLiveDirectProduct(queryStr, sortedOffers) {
      if (!sortedOffers || !sortedOffers.length) return null;
      const minPrice = Math.min(...sortedOffers.map((o) => o.priceToman));
      const maxPrice = Math.max(...sortedOffers.map((o) => o.priceToman));
      const stores = sortedOffers.map((o) => ({
        storeName: o.storeName,
        note: o.city ? `${o.title} (${o.city})` : o.title,
        priceToman: o.priceToman,
        url: o.url,
      }));
      return {
        id: "live-direct",
        isLiveResult: true,
        titleFa: queryStr,
        titleEn: queryStr,
        brand: sortedOffers[0].storeName ? "استعلام بازار ایران" : "",
        categoryFa: "جست‌وجوی مستقیم از فروشگاه‌ها",
        category: "hardware",
        image: sortedOffers[0].image || "",
        minPriceToman: minPrice,
        maxPriceToman: maxPrice,
        bestStoreName: sortedOffers[0].storeName,
        stores,
        summaryFa: `مقایسهٔ زندهٔ قیمت در ${toFaDigits(stores.length)} فروشگاه مستقیم ایران برای ${queryStr}`,
      };
    }

    async function runLiveSearch(rawQuery, opts = {}) {
      const q = String(rawQuery || "").trim();
      if (q.length < 2) {
        clearLiveSearch();
        render();
        return;
      }

      liveQuery = q;
      livePage = 0;
      liveHasMorePages = true;
      liveFilterText = "";
      liveShowAll = true;
      liveError = "";

      const finishLive = () => {
        renderLiveSellersPanel();
        render();
        if (opts.autoOpenSellers) {
          const ql = q.toLowerCase();
          const tokens = ql.split(/\s+/).filter((t) => t.length >= 2);
          const curatedMatch = (data.products || []).find((p) => {
            const hay = `${p.titleFa} ${p.titleEn} ${p.brand}`.toLowerCase();
            return hay.includes(ql) || (tokens.length >= 2 && tokens.every((t) => hay.includes(t)));
          });
          let target = liveProducts[0] || curatedMatch;
          if (liveOffers.length) {
            const sortedOffers = [...liveOffers].sort((a, b) => a.priceToman - b.priceToman);
            if (!target || ((target.stores || []).length < sortedOffers.length)) {
              target = buildLiveDirectProduct(q, sortedOffers);
            }
          }
          if (target) {
            openProductModal(target, customUsdToman, syncedBaseUsd, currentFx(), opts.viewMode || "sellers");
          }
        }
      };

      if (liveCache.has(q)) {
        const cached = liveCache.get(q);
        liveLoading = false;
        liveOffers = cached.offers || [];
        liveProducts = (cached.products || []).map(prepareProductSellers);
        liveTorobMeta = cached.torob || null;
        finishLive();
        return;
      }

      if (liveAbort) liveAbort.abort();
      liveAbort = new AbortController();
      const mySeq = ++liveSeq;
      liveLoading = true;
      liveOffers = [];
      liveProducts = [];
      liveTorobMeta = null;
      renderLiveSellersPanel();
      render();

      try {
        const res = await fetch(`${LIVE_API_BASE}/search?q=${encodeURIComponent(q)}`, {
          signal: liveAbort.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        if (mySeq !== liveSeq) return;

        const cleanOffers = (payload.offers || []).filter((o) => o && o.storeName && o.priceToman > 0 && o.url);
        const cleanProds = (payload.products || []).map(prepareProductSellers);

        liveCache.set(q, { offers: cleanOffers, products: cleanProds, torob: payload.torob || null });
        liveOffers = cleanOffers;
        liveProducts = cleanProds;
        liveTorobMeta = payload.torob || null;
        liveLoading = false;
      } catch (err) {
        if (err && err.name === "AbortError") return;
        if (mySeq !== liveSeq) return;
        liveLoading = false;
        liveError = "خطا در ارتباط لحظه‌ای با فروشگاه‌ها؛ می‌توانید از کلیدهای جست‌وجوی مستقیم فروشگاه‌ها در پایین استفاده کنید.";
      }
      finishLive();
    }

    function renderLiveSellersPanel() {
      if (!liveSellersBox) return;
      if (!liveQuery) {
        liveSellersBox.hidden = true;
        liveSellersBox.innerHTML = "";
        return;
      }

      liveSellersBox.hidden = false;

      if (liveLoading) {
        liveSellersBox.innerHTML = `
          <div class="bazaar-live-loading">
            <span class="bazaar-live-spinner" aria-hidden="true"></span>
            <span>در حال استعلام زندهٔ «${escapeHtml(liveQuery)}» از فروشگاه‌های معتبر ایران...</span>
          </div>`;
        return;
      }

      if (liveError) {
        liveSellersBox.innerHTML = `<div class="news-empty-state">${escapeHtml(liveError)}</div>`;
        return;
      }

      if (!liveOffers.length) {
        const fallbackTorobHtml = buildTorobSellerRowHtml({
          queryText: liveQuery,
          torobUrl: liveTorobMeta?.url || buildTorobSearchUrl(liveQuery),
          minPriceToman: liveTorobMeta?.minPriceToman || 0,
          maxPriceToman: liveTorobMeta?.maxPriceToman || 0,
          sellerCount: liveTorobMeta?.sellerCount || 0,
          liveLayout: true,
        });
        liveSellersBox.innerHTML = `
          <div class="bazaar-live-head">
            <div class="bazaar-live-title-group">
              <h3>فروشندگان و مقایسهٔ قیمت «${escapeHtml(liveQuery)}»</h3>
              <span>برای مشاهدهٔ کل فروشندگان این محصول می‌توانید مستقیماً وارد صفحهٔ ترب شوید یا عبارت دقیق‌تری را جست‌وجو کنید.</span>
            </div>
            <div class="bazaar-live-actions">
              <button type="button" class="news-pill" data-live-reset>بازگشت به ویترین برگزیده</button>
            </div>
          </div>
          <div class="bazaar-live-offers-grid">${fallbackTorobHtml}</div>`;
        return;
      }

      const sortedOffers = [...liveOffers].sort((a, b) =>
        liveSort === "desc" ? b.priceToman - a.priceToman : a.priceToman - b.priceToman
      );
      const minPrice = Math.min(...sortedOffers.map((o) => o.priceToman));
      const maxPrice = Math.max(...sortedOffers.map((o) => o.priceToman));
      const avgPrice = Math.round(sortedOffers.reduce((acc, o) => acc + o.priceToman, 0) / sortedOffers.length);

      const lfNorm = normalizeBazaarText(liveFilterText);
      const includeLiveTorob = !lfNorm || "ترب".includes(lfNorm) || "torob".includes(lfNorm) || lfNorm.includes("ترب");
      const torobLiveRowHtml = includeLiveTorob
        ? buildTorobSellerRowHtml({
            queryText: liveQuery,
            torobUrl: liveTorobMeta?.url || buildTorobSearchUrl(liveQuery),
            minPriceToman: liveTorobMeta?.minPriceToman || minPrice,
            maxPriceToman: liveTorobMeta?.maxPriceToman || maxPrice,
            sellerCount: liveTorobMeta?.sellerCount || sortedOffers.length,
            liveLayout: true,
          })
        : "";

      const filteredOffers = lfNorm
        ? sortedOffers.filter((o) => normalizeBazaarText(`${o.storeName} ${o.city || ""} ${o.title}`).includes(lfNorm))
        : sortedOffers;

      const visibleLimit = liveShowAll ? filteredOffers.length : 60;
      const visibleRows = filteredOffers.slice(0, visibleLimit);

      const directRowsHtml = visibleRows
        .map((o) => {
          const isCheapest = o.priceToman === minPrice;
          return `
            <div class="bazaar-live-offer-row${isCheapest ? " is-cheapest" : ""}">
              <div class="bazaar-live-offer-thumb">
                <img src="${escapeHtml(o.image || makeFallbackProductArt("hardware", o.storeName))}" alt="${escapeHtml(o.title)}" loading="lazy" decoding="async" />
              </div>
              <div class="bazaar-live-offer-meta">
                <div class="bazaar-live-offer-store">
                  <span>${escapeHtml(o.storeName)}${isCheapest ? " · کمترین قیمت" : ""}</span>
                  ${o.city ? `<span class="bazaar-live-offer-city">${escapeHtml(o.city)}</span>` : ""}
                </div>
                <div class="bazaar-live-offer-title" title="${escapeHtml(o.title)}">${escapeHtml(o.title)}</div>
              </div>
              <div class="bazaar-live-offer-buy">
                <span class="bazaar-live-offer-price">${formatToman(o.priceToman)} تومان</span>
                <a class="btn btn-hud btn-sm${isCheapest ? " btn-hud-accent" : ""}" href="${escapeHtml(o.url)}" target="_blank" rel="noopener noreferrer">
                  <span>خرید</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>`;
        })
        .join("");
      const rowsHtml = torobLiveRowHtml + directRowsHtml || `<div class="news-empty-state">موردی با فیلتر «${escapeHtml(liveFilterText)}» یافت نشد.</div>`;

      const moreBtnHtml = [
        filteredOffers.length > visibleLimit
          ? `<button type="button" class="btn btn-hud bazaar-live-show-more" data-live-more>نمایش همهٔ ${toFaDigits(filteredOffers.length)} فروشنده (${toFaDigits(filteredOffers.length - visibleLimit)} مورد دیگر)</button>`
          : "",
        liveHasMorePages && livePage < 2
          ? `<button type="button" class="btn btn-hud bazaar-live-show-more" data-live-next-page${liveLoadingMore ? " disabled" : ""}>${liveLoadingMore ? "در حال دریافت فروشندگان بیشتر..." : "جست‌وجوی صفحات و فروشندگان بیشتر ↻"}</button>`
          : "",
      ].filter(Boolean).join("");

      const activeFocusId = document.activeElement?.getAttribute?.("data-live-filter") != null;

      liveSellersBox.innerHTML = `
        <div class="bazaar-live-head">
          <div class="bazaar-live-title-group">
            <h3>لیست فروشندگان و قیمت‌های لحظه‌ای «${escapeHtml(liveQuery)}» (${toFaDigits(filteredOffers.length)} فروشنده و پیشنهاد)</h3>
            <span>استعلام مستقیم و لحظه‌ای از فروشگاه‌های معتبر ایران · برای خرید مستقیماً وارد صفحه محصول در سایت فروشنده شوید</span>
          </div>
          <div class="bazaar-live-actions">
            <button type="button" class="btn btn-hud btn-hud-accent btn-sm" data-live-open-modal>نمای پنجرهٔ فروشندگان ↗</button>
            <button type="button" class="news-pill${liveSort === "asc" ? " is-active" : ""}" data-live-sort="asc">ارزان‌ترین</button>
            <button type="button" class="news-pill${liveSort === "desc" ? " is-active" : ""}" data-live-sort="desc">گران‌ترین</button>
            <button type="button" class="news-pill" data-live-reset>بازگشت به ویترین</button>
          </div>
        </div>
        <div class="bazaar-live-stats-bar">
          <span class="bazaar-live-stat-pill">کمترین قیمت: <strong>${formatToman(minPrice)} تومان</strong></span>
          <span class="bazaar-live-stat-pill">میانگین بازار: <strong>${formatToman(avgPrice)} تومان</strong></span>
          <span class="bazaar-live-stat-pill">بیشترین قیمت: <strong>${formatToman(maxPrice)} تومان</strong></span>
        </div>
        ${sortedOffers.length > 6 ? `
          <div class="bazaar-seller-filter-wrap">
            <input type="search" class="bazaar-seller-filter-input" data-live-filter value="${escapeHtml(liveFilterText)}" placeholder="فیلتر سریع در میان ${toFaDigits(sortedOffers.length)} پیشنهاد (نام فروشگاه، شهر یا مدل)..." aria-label="فیلتر فروشندگان زنده" />
          </div>` : ""}
        <div class="bazaar-live-offers-grid">${rowsHtml}</div>
        ${moreBtnHtml ? `<div class="bazaar-live-more-row">${moreBtnHtml}</div>` : ""}
      `;
      if (activeFocusId) {
        const inp = liveSellersBox.querySelector("[data-live-filter]");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      }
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
          <span>برای بررسی مدل‌های بیشتر، عبارت جست‌وجوی شما مستقیماً در وب‌سایت هر فروشگاه باز می‌شود</span>
        </div>
        <div class="bazaar-store-launchers">${iranBtns}${globalBtns}</div>
      `;
    }

    function getActiveProductPool() {
      const curated = (data.products || []).map(prepareProductSellers);
      if (liveQuery && liveProducts.length) {
        return [...curated, ...liveProducts];
      }
      return curated;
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

      const q = searchQuery.trim();
      let list = (data.products || [])
        .filter((p) => {
          if (activeCat !== "all" && p.category !== activeCat) return false;
          if (q) {
            const hay = `${p.titleFa} ${p.titleEn} ${p.brand} ${p.categoryFa} ${p.summaryFa}`;
            if (!matchesBilingualQuery(hay, q)) return false;
          }
          return true;
        })
        .map(prepareProductSellers);

      if (liveQuery && liveProducts.length) {
        list = [...list, ...liveProducts];
      }

      if (activeSort === "price-asc") {
        list.sort((a, b) => (a.minPriceToman || 9e12) - (b.minPriceToman || 9e12));
      } else if (activeSort === "price-desc") {
        list.sort((a, b) => b.minPriceToman - a.minPriceToman);
      } else if (!liveQuery) {
        list.sort((a, b) => b.salesScore - a.salesScore);
      }

      const curatedTotal = (data.products || []).length;
      if (!q && !liveQuery && activeCat === "all" && activeSort === "bestselling" && showcaseMode === "rotating") {
        list = selectTwoHourPicks(list, 6);
      }

      renderShowcaseBar(curatedTotal);
      renderMetaSearch(searchQuery);

      if (gridEl) {
        if (!list.length) {
          gridEl.innerHTML = liveLoading
            ? ""
            : `<div class="news-empty-state">محصولی با این عنوان پیدا نشد؛ املای دیگر یا کلیدهای فروشگاه‌های پایین را امتحان کنید.</div>`;
        } else {
          gridEl.innerHTML = list
            .map((prod) => {
              const isLive = Boolean(prod.isLiveResult);
              const fallbackSrc = makeFallbackProductArt(prod.category || "hardware", prod.brand);
              const imgSrc = prod.image || fallbackSrc;
              const pct30 = isLive ? 0 : computeTrendPct(prod.history, 30);
              const trendClass = pct30 <= -0.3 ? " is-down" : pct30 >= 0.3 ? " is-up" : "";
              const trendLabel = isLive
                ? `${toFaDigits((prod.stores || []).length)} فروشنده مستقیم`
                : pct30 === 0
                  ? "ثابت ۳۰ روزه"
                  : `${pct30 > 0 ? "+" : ""}${pct30.toFixed(1)}% (۳۰d)`;
              const usdVal = isLive && fx.usdToToman > 0 ? Math.round((prod.minPriceToman || 0) / fx.usdToToman) : prod.usdPrice;
              const aedVal = isLive && fx.aedToToman > 0 ? Math.round((prod.minPriceToman || 0) / fx.aedToToman) : prod.aedPrice;
              const usdEqToman = isLive ? prod.minPriceToman : Math.round((prod.usdPrice || 0) * fx.usdToToman);

              return `
                <article class="bazaar-card" data-bazaar-id="${escapeHtml(prod.id)}">
                  <div class="bazaar-card-media" role="button" tabindex="0" data-open-bazaar="${escapeHtml(prod.id)}" aria-label="مشاهده مشخصات و لیست فروشندگان ${escapeHtml(prod.titleFa)}">
                    <div class="bazaar-card-top-tags">
                      <span class="bazaar-cat-tag">${escapeHtml(prod.categoryFa || "جست‌وجوی زنده بازار")}</span>
                      <span class="bazaar-brand-tag">${escapeHtml(prod.brand || "")}</span>
                    </div>
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(prod.titleFa)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallbackSrc}'" />
                    <span class="bazaar-trend-pill${trendClass}">${escapeHtml(trendLabel)}</span>
                  </div>
                  <div class="bazaar-card-body">
                    <h3 class="bazaar-card-title">${escapeHtml(prod.titleFa)}</h3>
                    <p class="bazaar-card-summary">${escapeHtml(prod.summaryFa || "مقایسهٔ زندهٔ قیمت بین فروشندگان مستقیم بازار ایران با به‌روزرسانی لحظه‌ای")}</p>
                    <div class="bazaar-price-box">
                      <div class="bazaar-iran-price">
                        <span>${prod.minPriceToman > 0 ? `کمترین قیمت (${toFaDigits((prod.stores || []).length)} فروشگاه مستقیم):` : "وضعیت بازار ایران:"}</span>
                        <strong>${prod.minPriceToman > 0 ? `${formatToman(prod.minPriceToman)} تومان` : "در حال استعلام قیمت"}</strong>
                      </div>
                      <div class="bazaar-global-fx">
                        <span>${isLive ? "معادل دلاری:" : "دلاری:"} <b dir="ltr">${formatUsd(usdVal)}</b></span>
                        <span>${isLive ? "درهم:" : "درهم:"} <b dir="ltr">${formatAed(aedVal)}</b></span>
                        ${!isLive ? `<span title="برآورد معادل دلاری به نرخ واردشده">معادل ≈ <b>${formatToman(usdEqToman)}</b> ت</span>` : ""}
                      </div>
                    </div>
                    <div class="bazaar-card-actions">
                      <button type="button" class="btn btn-hud" data-open-bazaar="${escapeHtml(prod.id)}" data-open-mode="specs">
                        <span>مشاهده محصول</span>
                      </button>
                      <button type="button" class="btn btn-hud btn-hud-accent" data-open-bazaar="${escapeHtml(prod.id)}" data-open-mode="sellers">
                        <span>خرید و لیست فروشندگان</span>
                      </button>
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
      clearTimeout(liveDebounceTimer);
      const trimmed = searchQuery.trim();
      if (trimmed.length < 2) {
        clearLiveSearch();
        render();
        return;
      }
      render();
      liveDebounceTimer = setTimeout(() => {
        runLiveSearch(trimmed);
      }, 600);
    });

    searchInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        clearTimeout(liveDebounceTimer);
        runLiveSearch(searchInput.value);
      }
    });

    liveBtn?.addEventListener("click", () => {
      clearTimeout(liveDebounceTimer);
      const val = (searchInput?.value || "").trim();
      if (val.length >= 2) {
        runLiveSearch(val);
      } else {
        searchInput?.focus();
      }
    });

    clearBtn?.addEventListener("click", () => {
      clearTimeout(liveDebounceTimer);
      if (searchInput) searchInput.value = "";
      searchQuery = "";
      clearBtn.hidden = true;
      clearLiveSearch();
      render();
      searchInput?.focus();
    });

    liveSellersBox?.addEventListener("input", (e) => {
      const inp = e.target.closest("[data-live-filter]");
      if (inp) {
        liveFilterText = inp.value || "";
        renderLiveSellersPanel();
      }
    });

    liveSellersBox?.addEventListener("click", async (e) => {
      if (e.target.closest("[data-live-open-modal]")) {
        const sortedOffers = [...liveOffers].sort((a, b) => a.priceToman - b.priceToman);
        const target = liveProducts[0] || buildLiveDirectProduct(liveQuery, sortedOffers);
        if (target) openProductModal(target, customUsdToman, syncedBaseUsd, currentFx(), "sellers");
        return;
      }
      const sortBtn = e.target.closest("[data-live-sort]");
      if (sortBtn) {
        liveSort = sortBtn.dataset.liveSort;
        renderLiveSellersPanel();
        return;
      }
      if (e.target.closest("[data-live-more]")) {
        liveShowAll = true;
        renderLiveSellersPanel();
        return;
      }
      if (e.target.closest("[data-live-next-page]") && liveQuery && !liveLoadingMore && livePage < 2) {
        const nextPage = livePage + 1;
        liveLoadingMore = true;
        renderLiveSellersPanel();
        try {
          const res = await fetch(`${LIVE_API_BASE}/search?q=${encodeURIComponent(liveQuery)}&page=${nextPage}`);
          if (res.ok) {
            const payload = await res.json();
            const more = (payload.offers || []).filter((o) => o && o.storeName && o.priceToman > 0 && o.url);
            const seen = new Set(liveOffers.map((o) => `${o.storeName}|${o.priceToman}|${o.title.slice(0, 32)}`));
            let addedCount = 0;
            for (const o of more) {
              const k = `${o.storeName}|${o.priceToman}|${o.title.slice(0, 32)}`;
              if (!seen.has(k)) {
                seen.add(k);
                liveOffers.push(o);
                addedCount++;
              }
            }
            livePage = nextPage;
            if (!addedCount) liveHasMorePages = false;
            liveCache.set(liveQuery, { offers: liveOffers, products: liveProducts });
          } else {
            liveHasMorePages = false;
          }
        } catch {
          liveHasMorePages = false;
        } finally {
          liveLoadingMore = false;
          renderLiveSellersPanel();
        }
        return;
      }
      if (e.target.closest("[data-live-reset]")) {
        clearTimeout(liveDebounceTimer);
        if (searchInput) searchInput.value = "";
        searchQuery = "";
        if (clearBtn) clearBtn.hidden = true;
        clearLiveSearch();
        render();
      }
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
      if (activeCat !== "all") showcaseMode = "all";
      render();
    });

    sortWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-bazaar-sort]");
      if (!btn) return;
      activeSort = btn.dataset.bazaarSort;
      if (activeSort !== "bestselling") showcaseMode = "all";
      render();
    });

    showcaseBar?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-showcase-mode]");
      if (!btn) return;
      showcaseMode = btn.dataset.showcaseMode;
      if (showcaseMode === "rotating") {
        activeCat = "all";
        activeSort = "bestselling";
      }
      render();
    });

    mountEl.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-bazaar]");
      if (!trigger) return;
      const mode = trigger.dataset.openMode || "sellers";
      const rawProd = getActiveProductPool().find((p) => p.id === trigger.dataset.openBazaar);
      if (rawProd) openProductModal(rawProd, customUsdToman, syncedBaseUsd, currentFx(), mode);
    });

    mountEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const trigger = e.target.closest(".bazaar-card-media[data-open-bazaar]");
        if (trigger) {
          e.preventDefault();
          const rawProd = getActiveProductPool().find((p) => p.id === trigger.dataset.openBazaar);
          if (rawProd) openProductModal(rawProd, customUsdToman, syncedBaseUsd, currentFx(), "specs");
        }
      }
    });

    setInterval(() => {
      const nowSlot = Math.floor(Date.now() / ROTATION_MS);
      if (nowSlot !== lastRotationSlot) {
        lastRotationSlot = nowSlot;
        render();
        return;
      }
      const cdEl = showcaseBar?.querySelector("[data-bazaar-showcase-countdown]");
      if (cdEl) {
        cdEl.textContent = formatCountdownFa((nowSlot + 1) * ROTATION_MS - Date.now());
      }
    }, 1000);

    render();

    // Check URL deep-links ?product=<id> or ?q=<query>&open=sellers
    const params = new URLSearchParams(window.location.search);
    const deepProd = params.get("product");
    const deepQuery = (params.get("q") || "").trim();
    const openModeParam = params.get("open") || "sellers";
    if (deepProd && isStandalone) {
      const found = (data.products || []).find((p) => p.id === deepProd);
      if (found) openProductModal(found, customUsdToman, syncedBaseUsd, currentFx(), openModeParam);
    } else if (deepQuery && isStandalone) {
      searchQuery = deepQuery;
      showcaseMode = "all";
      if (searchInput) searchInput.value = deepQuery;
      if (clearBtn) clearBtn.hidden = false;
      render();
      runLiveSearch(deepQuery, { autoOpenSellers: true, viewMode: openModeParam });
    }

    // Silent background fetch to pick up latest GitHub Actions price sync
    // On home page, defer until user scrolls near #bazaar to avoid duplicating catalog.js during initial load
    const refreshCatalog = () => {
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
    };

    if (isStandalone || (!window.__VALHALLA_BAZAAR__ && !window.__VALHALLA_BAZAAR_LAZY_LOADED__)) {
      refreshCatalog();
    } else if (!window.__VALHALLA_BAZAAR_LAZY_LOADED__ && "IntersectionObserver" in window) {
      let syncedOnce = false;
      const io = new IntersectionObserver(
        (entries) => {
          if (!syncedOnce && entries.some((e) => e.isIntersecting)) {
            syncedOnce = true;
            io.disconnect();
            refreshCatalog();
          }
        },
        { rootMargin: "400px 0px" }
      );
      io.observe(mountEl);
    }
  }

  let bazaarLoadPromise = null;
  function ensureValhallaBazaar() {
    if (window.__VALHALLA_BAZAAR__ && Array.isArray(window.__VALHALLA_BAZAAR__.products)) {
      return Promise.resolve(window.__VALHALLA_BAZAAR__);
    }
    if (!bazaarLoadPromise) {
      const hourBucket = Math.floor(Date.now() / 3600000);
      bazaarLoadPromise = fetch(`assets/bazaar/catalog.json?v=${hourBucket}`, { cache: "default" })
        .then((res) => (res.ok ? res.json() : null))
        .then((fresh) => {
          if (fresh && Array.isArray(fresh.products)) {
            window.__VALHALLA_BAZAAR__ = fresh;
            window.__VALHALLA_BAZAAR_LAZY_LOADED__ = true;
            window.dispatchEvent(new CustomEvent("valhalla:bazaar-ready"));
            return fresh;
          }
          bazaarLoadPromise = null;
          return null;
        })
        .catch(() => {
          bazaarLoadPromise = null;
          return null;
        });
    }
    return bazaarLoadPromise;
  }
  window.__ensureValhallaBazaar = ensureValhallaBazaar;

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-bazaar-page]").forEach(initBazaarMount);

    const homeMounts = Array.from(document.querySelectorAll("[data-bazaar-home]"));
    if (!homeMounts.length) return;

    const mountAllHome = () => {
      ensureValhallaBazaar().then((loaded) => {
        if (!loaded) return;
        homeMounts.forEach((el) => {
          if (el.dataset.bazaarMounted === "1") return;
          el.dataset.bazaarMounted = "1";
          initBazaarMount(el);
        });
      });
    };

    if (window.__VALHALLA_BAZAAR__) {
      homeMounts.forEach((el) => {
        el.dataset.bazaarMounted = "1";
        initBazaarMount(el);
      });
      return;
    }

    if (window.location.hash === "#bazaar" || !("IntersectionObserver" in window)) {
      mountAllHome();
      return;
    }

    // Load well before user scrolls to #bazaar so cards are ready with zero blank frame
    let triggered = false;
    const triggerOnce = () => {
      if (triggered) return;
      triggered = true;
      mountAllHome();
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          triggerOnce();
        }
      },
      { rootMargin: "800px 0px" }
    );
    homeMounts.forEach((el) => io.observe(el));

    document.addEventListener("click", (e) => {
      if (e.target.closest('a[href="#bazaar"], [data-dock-target="bazaar"]')) {
        triggerOnce();
      }
    }, { passive: true });
    window.addEventListener("valhalla:bazaar-ready", () => {
      homeMounts.forEach((el) => {
        if (el.dataset.bazaarMounted === "1") return;
        el.dataset.bazaarMounted = "1";
        initBazaarMount(el);
      });
    });
  });
})();
