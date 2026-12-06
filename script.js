/* =========================================================
   Valhalla — Unified Interactive App Script
   Liquid Glass Controls | Academy Filter & Expand | VPN Guide | Search | Motion
   ========================================================= */

/* ---------- داده‌های راهنمای اتصال VPN (V2Ray & WireGuard) ---------- */
const VPN_GUIDES = {
  v2ray: {
    label: "V2Ray (VLESS / Reality)",
    platforms: {
      android: {
        title: "راه‌اندازی V2Ray روی اندروید",
        kicker: "V2RAY · ANDROID",
        downloads: [
          { name: "دانلود v2rayNG از Google Play", url: "https://play.google.com/store/apps/details?id=com.v2ray.ang" },
          { name: "دانلود مستقیم v2rayNG (GitHub)", url: "https://github.com/2dust/v2rayNG/releases/latest" },
          { name: "دانلود Hiddify برای اندروید", url: "https://github.com/hiddify/hiddify-app/releases/latest" }
        ],
        steps: [
          { title: "دریافت لینک اشتراک", desc: "وارد ربات @ValhallaGuard_bot شوید و لینک اشتراک اختصاصی (Subscription) خود را کپی کنید." },
          { title: "نصب اپلیکیشن v2rayNG", desc: "اپلیکیشن v2rayNG یا Hiddify را از یکی از لینک‌های بالا نصب و اجرا کنید." },
          { title: "افزودن لینک اشتراک", desc: "در v2rayNG منوی بالا سمت چپ را بزنید، وارد Subscription setting شوید، علامت + را بزنید و لینک کپی‌شده را در بخش URL قرار داده و ذخیره کنید." },
          { title: "آپدیت و اتصال", desc: "به صفحه اصلی برگردید، از منوی سه‌نقطه گزینه Update subscription را بزنید، سرور دلخواه را انتخاب و دکمه اتصال (V) را لمس کنید." }
        ],
        callout: "نکته: هر زمان سرور جدیدی اضافه شد، کافی است دوباره Update subscription را بزنید تا کانفیگ‌ها خودکار به‌روزرسانی شوند."
      },
      ios: {
        title: "راه‌اندازی V2Ray روی آیفون و آیپد (iOS)",
        kicker: "V2RAY · IOS",
        downloads: [
          { name: "دانلود Streisand از App Store", url: "https://apps.apple.com/app/streisand/id6450534064" },
          { name: "دانلود V2Box از App Store", url: "https://apps.apple.com/app/v2box-v2ray-client/id6446814690" }
        ],
        steps: [
          { title: "کپی کردن لینک اشتراک", desc: "لینک اشتراک اختصاصی خود را از ربات تلگرام @ValhallaGuard_bot کپی کنید." },
          { title: "نصب Streisand یا V2Box", desc: "یکی از دو برنامه Streisand (پیشنهادی) یا V2Box را از اپ‌استور دانلود و نصب کنید." },
          { title: "وارد کردن لینک در برنامه", desc: "در Streisand علامت + بالای صفحه را بزنید و گزینه Import from Clipboard را انتخاب کنید." },
          { title: "آپدیت و فعال‌سازی VPN", desc: "روی اشتراک اضافه‌شده ضربه بزنید تا لیست سرورها لود شود، یک سرور انتخاب کرده و کلید اتصال بالا را روشن کنید." }
        ],
        callout: "نکته: در اولین اتصال، سیستم‌عامل iOS درخواست مجوز Allow VPN Configurations می‌دهد؛ روی Allow بزنید و رمز گوشی را وارد کنید."
      },
      windows: {
        title: "راه‌اندازی V2Ray روی ویندوز",
        kicker: "V2RAY · WINDOWS",
        downloads: [
          { name: "دانلود Hiddify (نسخه ویندوز)", url: "https://github.com/hiddify/hiddify-app/releases/latest" },
          { name: "دانلود v2rayN (GitHub)", url: "https://github.com/2dust/v2rayN/releases/latest" }
        ],
        steps: [
          { title: "کپی لینک اشتراک", desc: "لینک اشتراک خود را از ربات @ValhallaGuard_bot کپی کنید." },
          { title: "نصب و اجرای Hiddify", desc: "فایل نصب Hiddify را دانلود و نصب کنید (در صورت نیاز، برنامه را با Run as Administrator اجرا نمایید)." },
          { title: "افزودن پروفایل از کلیپ‌بورد", desc: "روی دکمه New Profile یا + کلیک کرده و گزینه Add from Clipboard را انتخاب کنید." },
          { title: "اتصال سراسری سیستم", desc: "دکمه بزرگ Connect در مرکز صفحه را بزنید تا اتصال برای مرورگر و تمام نرم‌افزارهای ویندوز فعال شود." }
        ],
        callout: "نکته: اگر در بازی‌ها یا نرم‌افزارهای خاص به تونل کامل نیاز دارید، از تنظیمات Hiddify حالت VPN (TUN) را فعال کنید."
      },
      mac: {
        title: "راه‌اندازی V2Ray روی مک (macOS)",
        kicker: "V2RAY · MACOS",
        downloads: [
          { name: "دانلود Hiddify برای macOS", url: "https://github.com/hiddify/hiddify-app/releases/latest" },
          { name: "دانلود V2Box از Mac App Store", url: "https://apps.apple.com/app/v2box-v2ray-client/id6446814690" }
        ],
        steps: [
          { title: "کپی لینک اشتراک", desc: "لینک اشتراک اختصاصی خود را از ربات @ValhallaGuard_bot کپی کنید." },
          { title: "نصب کلاینت روی مک", desc: "برنامه Hiddify (سازگار با اپل سیلیکون و اینتل) یا V2Box را روی مک نصب و اجرا کنید." },
          { title: "ایمپورت پروفایل", desc: "گزینه Add Profile / Import from Clipboard را بزنید تا تمام سرورهای والهالا گارد اضافه شوند." },
          { title: "تایید دسترسی و اتصال", desc: "دکمه اتصال را بزنید و در پنجره macOS، دسترسی System Proxy یا VPN را تایید کنید." }
        ],
        callout: "نکته: در مک‌های سری M (اپل سیلیکون) اپلیکیشن Streisand نیز مستقیماً از App Store قابل نصب و استفاده است."
      }
    }
  },
  wireguard: {
    label: "WireGuard (پینگ پایین و سرعت بالا)",
    platforms: {
      android: {
        title: "راه‌اندازی WireGuard روی اندروید",
        kicker: "WIREGUARD · ANDROID",
        downloads: [
          { name: "دانلود WireGuard از Google Play", url: "https://play.google.com/store/apps/details?id=com.wireguard.android" },
          { name: "دانلود از سایت رسمی WireGuard", url: "https://www.wireguard.com/install/" }
        ],
        steps: [
          { title: "دریافت فایل یا QR کد", desc: "فایل کانفیگ (.conf) یا QR کد اختصاصی WireGuard خود را از @ValhallaGuard_bot یا پشتیبانی دریافت کنید." },
          { title: "نصب اپلیکیشن WireGuard", desc: "اپلیکیشن رسمی WireGuard را نصب و باز کنید." },
          { title: "ایمپورت کانفیگ", desc: "علامت + پایین صفحه را بزنید و گزینه Import from file یا Scan from QR code را انتخاب کنید." },
          { title: "روشن کردن تونل", desc: "سوییچ کنار نام کانفیگ را روشن کنید و مجوز اتصال VPN را تایید نمایید." }
        ],
        callout: "نکته: پروتکل WireGuard به دلیل سبک بودن، مصرف باتری بسیار پایینی دارد و برای پینگ ثابت عالی است."
      },
      ios: {
        title: "راه‌اندازی WireGuard روی آیفون و آیپد",
        kicker: "WIREGUARD · IOS",
        downloads: [
          { name: "دانلود WireGuard از App Store", url: "https://apps.apple.com/app/wireguard/id1441195209" }
        ],
        steps: [
          { title: "دریافت کانفیگ WireGuard", desc: "فایل کانفیگ یا QR کد اختصاصی خود را از ربات یا پشتیبانی والهالا دریافت کنید." },
          { title: "نصب اپلیکیشن", desc: "برنامه رسمی WireGuard را از App Store دانلود و اجرا کنید." },
          { title: "افزودن تونل جدید", desc: "علامت + بالای صفحه را زده و گزینه Create from file or archive یا Create from QR code را انتخاب کنید." },
          { title: "تایید و اتصال", desc: "مجوز افزودن پروفایل VPN را تایید کرده و سوییچ تونل را فعال کنید." }
        ],
        callout: "نکته: برای فعال‌سازی خودکار در شبکه‌های مختلف می‌توانید گزینه On-Demand Activation را در تنظیمات تونل روشن کنید."
      },
      windows: {
        title: "راه‌اندازی WireGuard روی ویندوز",
        kicker: "WIREGUARD · WINDOWS",
        downloads: [
          { name: "دانلود نصب‌کننده رسمی WireGuard ویندوز", url: "https://download.wireguard.com/windows-client/wireguard-installer.exe" },
          { name: "صفحه رسمی دانلود WireGuard", url: "https://www.wireguard.com/install/" }
        ],
        steps: [
          { title: "دانلود فایل کانفیگ", desc: "فایل کانفیگ با پسوند .conf را از تلگرام ذخیره کنید." },
          { title: "نصب نرم‌افزار WireGuard", desc: "فایل نصب رسمی WireGuard را دانلود و روی ویندوز نصب نمایید." },
          { title: "ایمپورت فایل تونل", desc: "روی دکمه Import tunnel(s) from file کلیک کرده و فایل .conf را انتخاب کنید." },
          { title: "فعال‌سازی اتصال", desc: "روی دکمه Activate کلیک کنید تا وضعیت به Active تغییر یابد." }
        ],
        callout: "نکته: WireGuard روی ویندوز تمام ترافیک سیستم از جمله لانچرهای بازی را با حداقل تاخیر تونل می‌کند."
      },
      mac: {
        title: "راه‌اندازی WireGuard روی مک (macOS)",
        kicker: "WIREGUARD · MACOS",
        downloads: [
          { name: "دانلود WireGuard از Mac App Store", url: "https://apps.apple.com/app/wireguard/id1451685025" }
        ],
        steps: [
          { title: "ذخیره فایل .conf", desc: "فایل کانفیگ WireGuard خود را از ربات یا پشتیبانی دانلود کنید." },
          { title: "نصب برنامه از Mac App Store", desc: "اپلیکیشن WireGuard را از اپ‌استور مک نصب و اجرا کنید." },
          { title: "افزودن فایل کانفیگ", desc: "روی Import Tunnel(s) from File کلیک کرده و فایل ذخیره شده را انتخاب نمایید." },
          { title: "اتصال", desc: "پس از تایید مجوز VPN در macOS، روی Activate کلیک کنید تا اتصال برقرار شود." }
        ],
        callout: "نکته: آیکون WireGuard در نوار بالای مک (Menu Bar) قرار می‌گیرد تا با یک کلیک بتوانید متصل یا قطع شوید."
      }
    }
  }
};

/* ---------- استایل همگام‌سازی پلیر پادکست درون audio-player/ با فرم و فونت والهالا ---------- */
const PODCAST_IFRAME_CSS = `
  html, body {
    font-family: "Vazirmatn", system-ui, -apple-system, sans-serif !important;
  }

  .vp-pill, .vp-btn, .vp-list-play, .vp-status {
    border-radius: 3px !important;
    clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px) !important;
  }

  .vp-play-btn {
    border-radius: 4px !important;
    clip-path: polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px) !important;
  }
`;

function syncPodcastPlayerTheme() {
  const frameWrap = document.querySelector(".podcast-player-frame");
  if (!frameWrap) return;

  if (!frameWrap.parentElement?.classList.contains("podcast-shell")) {
    const shell = document.createElement("div");
    shell.className = "podcast-shell reveal is-visible";

    const bar = document.createElement("div");
    bar.className = "podcast-bar";
    bar.innerHTML = `
      <span class="podcast-bar-right">
        <span class="podcast-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>پلیر و آرشیو پادکست‌های والهالا</span>
      </span>
      <span class="podcast-bar-meta">پخش مستقیم صوتی</span>
    `;

    frameWrap.parentNode.insertBefore(shell, frameWrap);
    shell.appendChild(bar);
    shell.appendChild(frameWrap);
  }

  const iframe = frameWrap.querySelector("iframe");
  if (!iframe) return;

  const injectStyles = () => {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc || !doc.head) return;

      let styleTag = doc.getElementById("valhalla-podcast-brand-theme");
      if (!styleTag) {
        styleTag = doc.createElement("style");
        styleTag.id = "valhalla-podcast-brand-theme";
        doc.head.appendChild(styleTag);
      }
      styleTag.textContent = PODCAST_IFRAME_CSS;

      const adjustHeight = () => {
        const contentH = doc.documentElement?.scrollHeight || doc.body?.scrollHeight || 0;
        if (contentH >= 360 && contentH <= 860) {
          iframe.style.height = `${contentH + 8}px`;
        }
      };
      setTimeout(adjustHeight, 250);
      setTimeout(adjustHeight, 900);
    } catch {
      // بدون خطا در صورت دسترسی Cross-Origin
    }
  };

  iframe.addEventListener("load", injectStyles);
  if (iframe.contentDocument?.readyState === "complete") {
    injectStyles();
  }
}

/* ---------- وضعیت سراسری اپلیکیشن ---------- */
let currentVpnService = "v2ray";
let currentVpnPlatform = "android";
let currentAcademyFilter = "all";
let isAcademyExpanded = false;
let searchIndex = [];
let activeSearchIdx = -1;

const FEATURED_DEFAULT_COUNT = 6;

/* ---------- فیلتر و نمایش مینیمال مقالات (نمایش ۶ عنوان منتخب در حالت پیش‌فرض، بازشدن کامل با کلیک) ---------- */
function updateAcademyDisplay(animateNow = false) {
  const cards = Array.from(document.querySelectorAll(".academy-grid .academy-card"));
  const moreRow = document.getElementById("academy-more-row");
  const expandBtn = document.getElementById("academy-expand-btn");
  if (!cards.length) return;

  if (currentAcademyFilter === "all") {
    const featuredCards = [];
    const standardCards = [];

    cards.forEach((card) => {
      card.hidden = false;
      if (card.classList.contains("prompt-article")) {
        featuredCards.push(card);
      } else {
        standardCards.push(card);
      }
    });

    const visibleSet = new Set([
      ...featuredCards,
      ...standardCards.slice(0, Math.max(0, FEATURED_DEFAULT_COUNT - featuredCards.length))
    ]);

    cards.forEach((card) => {
      const shouldCollapseHide = !isAcademyExpanded && !visibleSet.has(card);
      card.classList.toggle("is-collapsed-hidden", shouldCollapseHide);
    });

    if (moreRow) moreRow.hidden = cards.length <= FEATURED_DEFAULT_COUNT;
    if (expandBtn) {
      expandBtn.setAttribute("aria-expanded", String(isAcademyExpanded));
      expandBtn.innerHTML = isAcademyExpanded
        ? `<span>نمایش خلاصه‌تر</span><span aria-hidden="true">↑</span>`
        : `<span>مشاهده همهٔ ${cards.length.toLocaleString("fa-IR")} مقاله و آموزش</span><span aria-hidden="true">↓</span>`;
    }
  } else {
    cards.forEach((card) => {
      const cat = (card.dataset.category || "").toLowerCase();
      const match = cat.split(/[\s,]+/).includes(currentAcademyFilter);
      card.hidden = !match;
      card.classList.remove("is-collapsed-hidden");
    });
    if (moreRow) moreRow.hidden = true;
  }

  let staggerIdx = 0;
  cards.forEach((card) => {
    const shown = !card.hidden && !card.classList.contains("is-collapsed-hidden");
    if (!shown) {
      card.classList.remove("is-visible");
      return;
    }
    card.style.setProperty("--stagger", String(Math.min(staggerIdx++, 10)));
    card.classList.add("motion-row");
  });

  if (animateNow) {
    requestAnimationFrame(() => {
      cards.forEach((card) => {
        if (!card.hidden && !card.classList.contains("is-collapsed-hidden")) {
          card.classList.add("is-visible");
        }
      });
    });
  }
}

/* ---------- مدیریت نمای اصلی و نمای راهنمای VPN (#vpn-guide) ---------- */
function switchSiteView(viewName, scrollTargetId = null) {
  const vpnView = document.getElementById("vpn-guide");
  const homeView = document.querySelector(".home-view");
  const vpnTabs = document.querySelectorAll('.vpn-tab, [data-vpn-tab], a[href="#vpn-guide"]');

  if (vpnView && homeView) {
    const showVpn = viewName === "vpn-guide";
    vpnView.hidden = !showVpn;
    homeView.hidden = showVpn;

    vpnTabs.forEach((tab) => {
      tab.setAttribute("aria-current", showVpn ? "page" : "false");
    });

    if (showVpn) {
      renderVpnGuidePanel();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (scrollTargetId) {
      const target = document.getElementById(scrollTargetId);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 40);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  } else if (scrollTargetId) {
    document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: "smooth" });
  }
}

/* ---------- رندر پنل راهنمای VPN ---------- */
function renderVpnGuidePanel() {
  const panel = document.getElementById("guide-panel") || document.querySelector(".guide-panel");
  if (!panel) return;

  const serviceData = VPN_GUIDES[currentVpnService] || VPN_GUIDES.v2ray;
  const normalizedPlatform = currentVpnPlatform === "macos" ? "mac" : currentVpnPlatform;
  const platformData = serviceData.platforms[normalizedPlatform] || serviceData.platforms.android;

  const kickerEl = document.getElementById("guide-kicker") || panel.querySelector(".panel-kicker");
  const titleEl = document.getElementById("guide-subtitle") || panel.querySelector("h4, h3");
  const downloadsEl = document.getElementById("download-links") || panel.querySelector(".download-links");
  const stepsEl = document.getElementById("steps-list") || panel.querySelector(".steps-list");
  const calloutEl = document.getElementById("guide-callout") || panel.querySelector(".guide-callout");

  if (kickerEl) kickerEl.textContent = platformData.kicker;
  if (titleEl) titleEl.textContent = platformData.title;

  if (downloadsEl) {
    downloadsEl.innerHTML = platformData.downloads
      .map(
        (item) => `
        <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="download-link">
          <span>${item.name}</span>
          <span aria-hidden="true">↗</span>
        </a>`
      )
      .join("");
  }

  if (stepsEl) {
    stepsEl.innerHTML = platformData.steps
      .map(
        (step, idx) => `
        <li class="step-item">
          <span class="step-number">0${idx + 1}</span>
          <div>
            <strong>${step.title}</strong>
            <p>${step.desc}</p>
          </div>
        </li>`
      )
      .join("");
  }

  if (calloutEl) {
    calloutEl.innerHTML = `<span>✦</span><p>${platformData.callout}</p>`;
  }
}

/* ---------- مدیریت تب‌های سیم‌کارت فیزیکی ---------- */
function activateSimTab(tabBtn) {
  const container = tabBtn.closest(".physical-sim-card") || document;
  const tabs = Array.from(container.querySelectorAll(".sim-tab"));
  const panels = Array.from(container.querySelectorAll(".sim-panel"));
  const targetId = tabBtn.getAttribute("aria-controls") || tabBtn.dataset.simTab;

  tabs.forEach((t) => {
    const active = t === tabBtn;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
  });

  panels.forEach((panel) => {
    const match = panel.id === targetId || panel.dataset.simPanel === targetId;
    panel.hidden = !match;
    panel.classList.toggle("is-active", match);
  });
}

/* ---------- جست‌وجوی سریع ---------- */
function buildSearchIndex() {
  searchIndex = [];

  document.querySelectorAll(".offer-card, .academy-card, .faq-item, .contact-card").forEach((el, idx) => {
    const titleEl = el.querySelector("h3, h4, summary, strong");
    const descEl = el.querySelector("p, small");
    const title = titleEl ? titleEl.textContent.trim() : "";
    const desc = descEl ? descEl.textContent.trim() : "";
    if (!title) return;

    if (!el.id) {
      el.id = `search-item-${idx}`;
    }

    const inVpnView = Boolean(el.closest("#vpn-guide"));
    searchIndex.push({
      id: el.id,
      title,
      desc,
      haystack: `${title} ${desc}`.toLowerCase(),
      inVpnView
    });
  });

  ARTBOOKS_DATA.forEach((book) => {
    searchIndex.push({
      id: `artbook-${book.id}`,
      artbookId: book.id,
      title: book.title,
      desc: `${book.categoryFa} · ${book.theme}`,
      haystack: `${book.title} ${book.theme} ${book.categoryFa} ${book.publisher} ${book.author} ${book.description}`.toLowerCase(),
      inVpnView: false
    });
  });

  searchIndex.push({
    id: "wallpaper-gallery-portal",
    externalHref: "gallery.html",
    title: "گالری تصاویر و والپیپرهای دسکتاپ (ویندوز و مک)",
    desc: "پس‌زمینه‌های 4K و 8K با دسته‌بندی موضوعی، لایک و دانلود مستقیم در پنجره جدید",
    haystack: "گالری تصاویر والپیپر پس زمینه دسکتاپ مک ویندوز 4k 8k wallpaper gallery mac windows",
    inVpnView: false
  });

  searchIndex.push({
    id: "valhalla-pet",
    title: "دستیار هوشمند دسکتاپ والهالا (macOS و Windows)",
    desc: "رابط Liquid Glass، اسکین ۳بعدی زنده، OCR/Vision، ضبط WAV و کنترل سیستم‌عامل",
    haystack: "دستیار هوشمند دسکتاپ ربات valhalla pet مک ویندوز liquid glass ocr textsniper vision wav تایمر کلیپ بورد اسکین",
    inVpnView: false
  });

  searchIndex.push({
    id: "partners",
    title: "فارسیساز · زیرنویس و فارسی‌ساز بازی‌ها (پارتنر گیمینگ)",
    desc: "تهیه زیرنویس فارسی بازی‌های PC و پلی‌استیشن با راهنمای نصب",
    haystack: "فارسیساز farsisaz زیرنویس بازی گیمر ویچر گاد اف وار الدن رینگ سایبرپانک پلی استیشن",
    inVpnView: false
  });

  searchIndex.push({
    id: "avamovie-partner",
    title: "آوا مووی (AvaMovie) · تماشا و دانلود فیلم و سریال",
    desc: "آرشیو فیلم و سریال با دوبله و زیرنویس چسبیده فارسی برای مک، ویندوز، موبایل و تلویزیون",
    haystack: "آوا مووی avamovie فیلم سریال دانلود تماشا آنلاین دوبله زیرنویس اندروید مک ویندوز آیفون",
    inVpnView: false
  });

  searchIndex.push({
    id: "tech-news",
    title: "Valhalla Tech News · تازه‌های تکنولوژی جهان",
    desc: "اخبار زندهٔ هوش مصنوعی، سخت‌افزار و گجت از ۹ مرجع تخصصی فناوری با ترجمه و خلاصه فارسی",
    haystack: "تازه های تکنولوژی اخبار فناوری هوش مصنوعی سخت افزار گجت the verge techcrunch wired ars technica tomshardware cnet",
    inVpnView: false
  });

  searchIndex.push({
    id: "tech-news-portal",
    externalHref: "tech-news.html",
    title: "صفحه اختصاصی تازه‌های تکنولوژی (Valhalla Tech News ↗)",
    desc: "فهرست کامل اخبار فناوری، فیلتر بر اساس ۹ منبع و صفحه اختصاصی جزئیات هر خبر",
    haystack: "صفحه اختصاصی اخبار تکنولوژی tech news",
    inVpnView: false
  });

  searchIndex.push({
    id: "gaming-news",
    title: "Valhalla Gaming News · آخرین‌های ویدیوگیم",
    desc: "اخبار زندهٔ بازی‌های PC، کنسول، تریلرها و استودیوها از ۹ مرجع گیمینگ جهان",
    haystack: "اخرین های ویدیوگیم اخبار بازی گیم استیم پلی استیشن ایکس باکس نینتندو ign gamespot pcgamer eurogamer vgc gematsu polygon",
    inVpnView: false
  });

  searchIndex.push({
    id: "gaming-news-portal",
    externalHref: "gaming-news.html",
    title: "صفحه اختصاصی آخرین‌های ویدیوگیم (Valhalla Gaming News ↗)",
    desc: "آرشیو کامل اخبار گیم، فیلتر بر اساس ۹ رسانه مرجع و جزئیات کامل خبرها",
    haystack: "صفحه اختصاصی اخبار گیم ویدیوگیم gaming news",
    inVpnView: false
  });

  searchIndex.push({
    id: "bazaar",
    title: "بازارگردی والهالا · جست‌وجو و مقایسه قیمت بازار",
    desc: "مقایسه قیمت قطعات PC، لپ‌تاپ، کنسول و موبایل در فروشگاه‌های ایران همراه با نرخ دلاری و درهم و نمودار تغییرات قیمت",
    haystack: "بازارگردی ترب دیجی کالا تکنولایف لیون کامپیوتر مقداد اگزو آمازون amazon ebay نرخ دلار درهم نمودار قیمت کارت گرافیک کنسول لپ تاپ",
    inVpnView: false
  });

  searchIndex.push({
    id: "bazaar-portal",
    externalHref: "bazaar.html",
    title: "صفحه اختصاصی بازارگردی والهالا (Valhalla Bazaar ↗)",
    desc: "موتور جست‌وجوی پیشرفته محصولات تکنولوژی و گیم در مارکت‌پلیس‌های ایران و جهان",
    haystack: "صفحه اختصاصی بازارگردی مقایسه قیمت",
    inVpnView: false
  });

  searchIndex.push({
    id: "iraanbaba-amazon",
    title: "خرید مستقیم از آمازون امارات با کمک ایران بابا",
    desc: "ارسال لینک کالا از Amazon.ae و eBay، دریافت پیش‌فاکتور نهایی به تومان، پرداخت ایمن و ارسال اکسپرس",
    haystack: "ایران بابا iraanbaba آمازون امارات amazon ae خرید مستقیم ebay پیش فاکتور تومانی ارسال اکسپرس دبی",
    inVpnView: false
  });

  searchIndex.push({
    id: "valhalla-forge",
    title: "اسمبل هوشمند کامپیوتر والهالا (Valhalla Forge)",
    desc: "پیشنهاد کانفیگ هوشمند، نمای زنده دوبعدی کیس، چک سازگاری و گلوگاه با قیمت تقریبی بازار",
    haystack: "اسمبل هوشمند والهالا فورج valhalla forge کیس گرافیک پردازنده pc builder bottleneck سازگاری رندر گیمینگ هوش مصنوعی",
    inVpnView: false
  });

  searchIndex.push({
    id: "valhalla-forge-page",
    externalHref: "forge.html",
    title: "صفحه کامل اسمبل هوشمند (Valhalla Forge ↗)",
    desc: "مقایسه دو کانفیگ A/B، شخصی‌سازی ARGB، کارت استوری ۹:۱۶ و پیش‌فاکتور PDF",
    haystack: "صفحه اسمبل فورج پیش فاکتور مقایسه سیستم",
    inVpnView: false
  });

  if (window.__VALHALLA_BAZAAR__ && Array.isArray(window.__VALHALLA_BAZAAR__.products)) {
    window.__VALHALLA_BAZAAR__.products.forEach((p) => {
      searchIndex.push({
        id: p.id,
        externalHref: `bazaar.html?product=${encodeURIComponent(p.id)}`,
        title: `${p.titleFa} · بازارگردی`,
        desc: `از ${Number(p.minPriceToman || 0).toLocaleString("fa-IR")} تومان · $${p.usdPrice} / ${p.aedPrice} AED`,
        haystack: `${p.titleFa} ${p.titleEn} ${p.brand} ${p.categoryFa} ${p.summaryFa}`.toLowerCase(),
        inVpnView: false
      });
    });
  }

  [window.__VALHALLA_TECH_NEWS__, window.__VALHALLA_GAMING_NEWS__].forEach((feed) => {
    if (!feed || !Array.isArray(feed.articles)) return;
    const pageFile = feed.channel === "gaming" ? "gaming-news.html" : "tech-news.html";
    feed.articles.slice(0, 15).forEach((art) => {
      searchIndex.push({
        id: art.id,
        externalHref: `${pageFile}?article=${encodeURIComponent(art.id)}`,
        title: art.titleFa,
        desc: `${art.sourceName} · ${art.categoryFa}`,
        haystack: `${art.titleFa} ${art.titleEn} ${art.summaryFa} ${art.sourceName} ${art.categoryFa}`.toLowerCase(),
        inVpnView: false
      });
    });
  });
}

function toggleQuickSearch(forceOpen) {
  const panel = document.getElementById("site-search") || document.querySelector(".quick-search");
  const toggleBtn = document.getElementById("search-toggle");
  const input = document.getElementById("site-search-input") || panel?.querySelector("input");
  if (!panel) return;

  const isOpen = !panel.hidden;
  const next = typeof forceOpen === "boolean" ? forceOpen : !isOpen;
  if (next) {
    const themePop = document.getElementById("theme-studio-popover");
    if (themePop && !themePop.hidden) {
      themePop.hidden = true;
      document.getElementById("theme-studio-toggle")?.setAttribute("aria-expanded", "false");
    }
  }
  panel.hidden = !next;
  if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(next));
  if (input) input.setAttribute("aria-expanded", String(next));

  if (next) {
    input?.focus();
    renderSearchResults(input?.value || "");
  } else {
    activeSearchIdx = -1;
  }
}

function renderSearchResults(query) {
  const resultsEl = document.getElementById("search-results") || document.querySelector(".search-results");
  if (!resultsEl) return;

  const q = query.trim().toLowerCase();
  activeSearchIdx = -1;

  if (!q) {
    resultsEl.innerHTML = "";
    return;
  }

  const matches = searchIndex.filter((item) => item.haystack.includes(q)).slice(0, 8);

  if (matches.length === 0) {
    resultsEl.innerHTML = `<div class="search-empty">موردی برای «${query.trim()}» پیدا نشد.</div>`;
    return;
  }

  resultsEl.innerHTML = matches
    .map(
      (item, idx) => `
      <button type="button" class="search-result" data-search-idx="${idx}" data-target-id="${item.id}" data-artbook-id="${item.artbookId || ""}" data-external-href="${item.externalHref || ""}" data-in-vpn="${item.inVpnView}" role="option" aria-selected="false">
        <strong>${item.title}</strong>
        <small>${item.desc || "مشاهده بخش"}</small>
        <span aria-hidden="true">↵</span>
      </button>`
    )
    .join("");
}

function navigateToSearchResult(btn) {
  const targetId = btn.dataset.targetId;
  const artbookId = btn.dataset.artbookId;
  const externalHref = btn.dataset.externalHref;
  const inVpn = btn.dataset.inVpn === "true";

  toggleQuickSearch(false);

  if (externalHref) {
    window.open(externalHref, "_blank", "noopener,noreferrer");
    return;
  }

  if (inVpn) {
    switchSiteView("vpn-guide");
  } else {
    switchSiteView("home");
  }

  setTimeout(() => {
    if (artbookId) {
      currentArtbookFilter = "all";
      document.querySelectorAll(".artbook-filter").forEach((f) => {
        const isAll = f.dataset.artbookFilter === "all";
        f.classList.toggle("is-active", isAll);
        f.setAttribute("aria-pressed", String(isAll));
      });
      renderArtbooksGrid();
      const abEl = document.getElementById(`artbook-${artbookId}`);
      abEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => openArtbookModal(artbookId), 260);
      return;
    }

    const el = document.getElementById(targetId);
    if (!el) return;

    if (el.classList.contains("academy-card")) {
      currentAcademyFilter = "all";
      isAcademyExpanded = true;
      document.querySelectorAll(".academy-filter").forEach((f) => {
        const isAll = f.dataset.filter === "all";
        f.classList.toggle("is-active", isAll);
        f.setAttribute("aria-pressed", String(isAll));
      });
      updateAcademyDisplay(true);
    }

    if (el.hidden) el.hidden = false;
    if (el.tagName === "DETAILS") el.open = true;

    setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 30);
  }, 60);
}

/* ---------- پس‌زمینه آسمان شب، شفق قطبی و ذرات آتش در تم تیره ---------- */
function initNightSkyCanvas() {
  const canvas = document.getElementById("valhalla-night-sky");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const auraBuf = document.createElement("canvas");
  const auraCtx = auraBuf.getContext("2d");
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let running = false;
  let stars = [];
  let embers = [];
  let vapors = [];
  let lastTs = 0;

  const isLightMode = () => document.documentElement.getAttribute("data-theme") === "light";

  function buildStars() {
    const area = width * height;
    const count = Math.max(95, Math.min(200, Math.round(area / 9200)));
    stars = Array.from({ length: count }, () => {
      const bright = Math.random() < 0.07;
      return {
        x: Math.random() * width,
        y: Math.pow(Math.random(), 1.15) * height * 0.84,
        r: bright ? 1.1 + Math.random() * 0.45 : 0.42 + Math.random() * 0.82,
        baseAlpha: bright ? 0.65 + Math.random() * 0.3 : 0.22 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 1.45,
        hue: Math.random() < 0.32 ? 195 : Math.random() < 0.55 ? 168 : 215,
        sat: Math.random() < 0.4 ? 48 : 12,
        glint: bright,
      };
    });
  }

  function spawnEmber(prewarm = false) {
    const vaporHues = [154, 174, 196]; // سبز زمردی، سبز-آبی شفقی، آبی یخی
    return {
      x: Math.random() * width,
      y: prewarm ? height * (0.45 + Math.random() * 0.56) : height * (0.86 + Math.random() * 0.16),
      r: 0.62 + Math.random() * 1.05,
      vy: 14 + Math.random() * 24,
      vx: (Math.random() - 0.5) * 9,
      seed: Math.random() * 40,
      swayAmp: 3.5 + Math.random() * 7.5,
      swayFreq: 0.65 + Math.random() * 0.9,
      life: prewarm ? Math.random() * 0.85 : 0,
      maxLife: 4.5 + Math.random() * 5.2,
      vaporHue: vaporHues[Math.floor(Math.random() * vaporHues.length)],
      vaporCooldown: Math.random() * 0.08,
    };
  }

  function buildEmbers() {
    const count = Math.max(30, Math.min(62, Math.round(width / 26)));
    embers = Array.from({ length: count }, () => spawnEmber(true));
    vapors = [];
  }

  function resize() {
    width = window.innerWidth || 1280;
    height = window.innerHeight || 720;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    auraBuf.width = Math.max(240, Math.round(width * 0.42));
    auraBuf.height = Math.max(140, Math.round(height * 0.42));

    buildStars();
    buildEmbers();
  }

  function drawAurora(t) {
    if (!auraCtx) return;
    const aw = auraBuf.width;
    const ah = auraBuf.height;
    auraCtx.clearRect(0, 0, aw, ah);
    auraCtx.globalCompositeOperation = "lighter";

    // تغییر رنگ بسیار طبیعی و آرام شفق (سبز زمردی <-> سبز-آبی <-> آبی یخی <-> زمزمه بنفش بالایی)
    const hueMain = 166 + 24 * Math.sin(t * 0.048) + 8 * Math.cos(t * 0.023);
    const hueSec = 192 + 42 * Math.sin(t * 0.034 + 1.4);
    const hueRidge = 256 + 22 * Math.sin(t * 0.028 + 2.6);

    const curtains = [
      {
        yBase: ah * 0.42,
        freqA: 5.2,
        speedA: 0.14,
        freqB: 10.6,
        speedB: -0.19,
        rayFreq: 38,
        raySpeed: 0.42,
        amp: ah * 0.13,
        dropMin: ah * 0.24,
        dropMax: ah * 0.44,
        alphaScale: 0.24,
        hueA: hueMain,
        hueB: hueRidge,
      },
      {
        yBase: ah * 0.34,
        freqA: 4.1,
        speedA: -0.11,
        freqB: 8.4,
        speedB: 0.15,
        rayFreq: 46,
        raySpeed: -0.34,
        amp: ah * 0.10,
        dropMin: ah * 0.18,
        dropMax: ah * 0.38,
        alphaScale: 0.20,
        hueA: hueSec,
        hueB: hueMain,
      },
    ];

    const step = 3;
    for (const c of curtains) {
      for (let x = 0; x < aw; x += step) {
        const nx = x / aw;
        const edgeFade = Math.sin(nx * Math.PI);
        if (edgeFade <= 0.02) continue;

        const fold =
          Math.sin(nx * c.freqA + t * c.speedA) * 0.65 +
          Math.cos(nx * c.freqB + t * c.speedB) * 0.35;
        const spineY = c.yBase + fold * c.amp;
        const rayWave = 0.28 + 0.72 * Math.pow(Math.max(0, Math.sin(nx * c.rayFreq + t * c.raySpeed + Math.sin(nx * 9.0 + t * 0.1))), 1.75);
        const hRay = c.dropMin + (c.dropMax - c.dropMin) * (0.5 + 0.5 * Math.sin(nx * 7.2 - t * 0.21));
        const topY = spineY - hRay * 0.85;
        const botY = spineY + hRay * 0.28;
        const a = Math.pow(edgeFade, 0.85) * rayWave * c.alphaScale;
        if (a < 0.004) continue;

        const localHue = c.hueA + Math.sin(nx * 4.5 + t * 0.09) * 14;
        const g = auraCtx.createLinearGradient(x, topY, x, botY);
        g.addColorStop(0.0, `hsla(${c.hueB.toFixed(1)}, 82%, 58%, 0)`);
        g.addColorStop(0.28, `hsla(${c.hueB.toFixed(1)}, 85%, 60%, ${(a * 0.38).toFixed(4)})`);
        g.addColorStop(0.68, `hsla(${localHue.toFixed(1)}, 92%, 56%, ${a.toFixed(4)})`);
        g.addColorStop(0.88, `hsla(${localHue.toFixed(1)}, 96%, 64%, ${(a * 1.15).toFixed(4)})`);
        g.addColorStop(1.0, `hsla(${localHue.toFixed(1)}, 92%, 52%, 0)`);

        auraCtx.fillStyle = g;
        auraCtx.fillRect(x, topY, step + 1, botY - topY);
      }
    }

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(auraBuf, 0, 0, width, height * 0.44);
    ctx.restore();
  }

  function stepAndDraw(ts) {
    if (isLightMode()) {
      running = false;
      return;
    }

    const nowSec = ts * 0.001;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) * 0.001) : 0.016;
    lastTs = ts;

    // 1. آسمان عمیق شب
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, "#02060d");
    skyGrad.addColorStop(0.42, "#020408");
    skyGrad.addColorStop(1, "#020203");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. ستاره‌های چشمک‌زن (کم و زیاد شدن آرام نور)
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const pulse = 0.42 + 0.58 * Math.sin(nowSec * s.speed + s.phase);
      const alpha = s.baseAlpha * pulse;
      ctx.fillStyle = `hsla(${s.hue}, ${s.sat}%, 94%, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.glint && alpha > 0.65) {
        ctx.fillStyle = `rgba(210, 245, 255, ${(alpha * 0.35).toFixed(3)})`;
        ctx.fillRect(s.x - s.r * 2.2, s.y - 0.3, s.r * 4.4, 0.6);
        ctx.fillRect(s.x - 0.3, s.y - s.r * 2.2, 0.6, s.r * 4.4);
      }
    }

    // 3. شفق قطبی متحرک با تغییر رنگ تدریجی
    drawAurora(nowSec);

    // 4. بخار و دود خیلی ریز سبز / آبی / سبز-آبی اطراف و پشت ذرات آتشی در حال محو شدن
    for (let i = vapors.length - 1; i >= 0; i--) {
      const v = vapors[i];
      v.life += dt;
      if (v.life >= v.maxLife) {
        vapors.splice(i, 1);
        continue;
      }
      const p = v.life / v.maxLife;
      v.x += v.vx * dt + Math.sin(nowSec * 1.4 + v.seed) * 1.8 * dt;
      v.y -= v.vy * dt;
      const rNow = v.r0 + p * v.rGrow;
      const alphaNow = v.alpha * Math.sin(p * Math.PI) * (1 - p * 0.45);
      if (alphaNow <= 0.002) continue;

      const vg = ctx.createRadialGradient(v.x, v.y, 0, v.x, v.y, rNow);
      vg.addColorStop(0, `hsla(${v.hue}, 88%, 62%, ${alphaNow.toFixed(4)})`);
      vg.addColorStop(0.55, `hsla(${v.hue}, 84%, 52%, ${(alphaNow * 0.42).toFixed(4)})`);
      vg.addColorStop(1, `hsla(${v.hue}, 80%, 46%, 0)`);
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.arc(v.x, v.y, rNow, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. ذرات آتشی بسیار ریز صعودکننده از پایین به بالا
    for (let i = 0; i < embers.length; i++) {
      const em = embers[i];
      em.life += dt;
      const frac = em.life / em.maxLife;

      if (frac >= 1 || em.y < -12) {
        // آخرین بخار خیلی ریز سبز/آبی هنگام خاموش‌شدن کامل ذره
        if (vapors.length < 180) {
          vapors.push({
            x: em.x,
            y: em.y,
            vx: em.vx * 0.25,
            vy: em.vy * 0.35,
            r0: 1.5,
            rGrow: 4.0,
            alpha: 0.11,
            hue: em.vaporHue,
            life: 0,
            maxLife: 1.15,
            seed: em.seed,
          });
        }
        embers[i] = spawnEmber(false);
        continue;
      }

      const driftX = Math.sin(nowSec * em.swayFreq + em.seed) * em.swayAmp;
      em.x += (em.vx + driftX) * dt;
      em.y -= em.vy * dt;

      // انتشار پیوسته و بسیار ریز دود/بخار سبز یا آبی پشت و اطراف ذره
      em.vaporCooldown -= dt;
      if (em.vaporCooldown <= 0 && vapors.length < 180 && frac > 0.15) {
        em.vaporCooldown = 0.08 + Math.random() * 0.09;
        const burnBoost = frac > 0.5 ? 1.35 : 0.85;
        vapors.push({
          x: em.x + (Math.random() - 0.5) * 2.8,
          y: em.y + 1.2 + Math.random() * 2.4,
          vx: (em.vx + driftX) * 0.18 + (Math.random() - 0.5) * 4,
          vy: em.vy * 0.42,
          r0: 1.1 + Math.random() * 0.9,
          rGrow: 2.4 + Math.random() * 2.6,
          alpha: (0.045 + Math.random() * 0.065) * burnBoost,
          hue: em.vaporHue + (Math.random() - 0.5) * 12,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.75,
          seed: Math.random() * 20,
        });
      }

      // Fade-in سریع و سوختن و محو شدن تدریجی ذره آتش
      const lifeEnv = frac < 0.12 ? frac / 0.12 : Math.pow(Math.max(0, 1 - frac), 1.35);
      const glowA = Math.min(1, lifeEnv * 0.95);
      if (glowA <= 0.02) continue;

      const haloR = em.r * 3.1;
      const eg = ctx.createRadialGradient(em.x, em.y, 0, em.x, em.y, haloR);
      eg.addColorStop(0, `rgba(255, 224, 154, ${glowA.toFixed(3)})`);
      eg.addColorStop(0.35, `rgba(255, 114, 28, ${(glowA * 0.82).toFixed(3)})`);
      eg.addColorStop(1, "rgba(255, 68, 0, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(em.x, em.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 244, 210, ${Math.min(1, glowA * 1.15).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(em.x, em.y, em.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion && running) {
      rafId = requestAnimationFrame(stepAndDraw);
    }
  }

  function start() {
    if (running || isLightMode() || document.hidden) return;
    running = true;
    lastTs = 0;
    if (reduceMotion) {
      stepAndDraw(performance.now());
      running = false;
      return;
    }
    rafId = requestAnimationFrame(stepAndDraw);
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  new MutationObserver(() => {
    if (isLightMode()) stop();
    else start();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if (!isLightMode()) start();
}

/* ---------- جلوه‌های حرکتی ظریف (Scroll Reveal + Progress Bar + Cursor Spotlight) ---------- */
function initMotionEffects() {
  const progressEl = document.getElementById("scroll-progress");
  if (progressEl) {
    const updateScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
      progressEl.style.setProperty("--scroll-pct", pct.toFixed(4));
    };
    window.addEventListener("scroll", updateScroll, { passive: true });
    updateScroll();
  }

  document.querySelectorAll(".offer-card").forEach((el, idx) => {
    el.style.setProperty("--stagger", String(idx));
    el.classList.add("motion-row");
  });

  document.querySelectorAll(".academy-card").forEach((el, idx) => {
    el.style.setProperty("--stagger", String(Math.min(idx, 8)));
    el.classList.add("motion-row");
  });

  const revealTargets = document.querySelectorAll(".reveal, .motion-row");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    });
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }

  // افکت نور دنبال‌گر موس روی کارت‌های خدمات و مقالات
  document.addEventListener(
    "pointermove",
    (e) => {
      const card = e.target.closest?.(".offer-card, .academy-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    },
    { passive: true }
  );
}

/* =========================================================
   گالری آرت‌بوک‌های کلکسیونی والهالا (۲۰ اثر + سبد خرید + مودال هنری)
   ========================================================= */
const ARTBOOK_CATEGORIES = {
  all: {
    fa: "کلکسیون کامل والهالا",
    en: "ALL 20 COLLECTOR ARTBOOKS · NO PRICING UNTIL LAUNCH"
  },
  "valhalla-picks": {
    fa: "پیشنهاد ویژه والهالا · ۶ اثر برگزیده",
    en: "VALHALLA CURATED PICKS · TOP 6 COLLECTOR EDITIONS"
  },
  "dark-fantasy": {
    fa: "دسته اول: دنیای تاریک و اسطوره‌ای",
    en: "DARK FANTASY · MYTHOLOGY · EPIC WORLDS"
  },
  "assassins-creed": {
    fa: "دسته دوم: Assassin’s Creed و جهان وایکینگ‌ها",
    en: "HISTORICAL FANTASY · VIKINGS · ANCIENT CIVILIZATIONS"
  },
  "epic-fantasy": {
    fa: "دسته سوم: فانتزی حماسی و جهان‌های عظیم",
    en: "EPIC FANTASY · CREATURES · LEGENDARY WEAPONS"
  },
  "scifi-cyberpunk": {
    fa: "دسته چهارم: علمی‌تخیلی، سایبرپانک و طراحی موجودات",
    en: "SCI-FI · CYBERPUNK · MECHA · CONCEPT ART"
  }
};

const ARTBOOKS_DATA = [
  {
    id: "god-of-war-ragnarok",
    number: "01",
    category: "dark-fantasy",
    categoryLabel: "DARK FANTASY",
    categoryFa: "دنیای تاریک و اسطوره‌ای",
    title: "The Art of God of War Ragnarök",
    theme: "خدایان نورس، اودین، ثور، هیولاها و زره‌های اسطوره‌ای",
    cover: "assets/artbooks/01-god-of-war-ragnarok.jpg",
    author: "Amy Ratcliffe · Santa Monica Studio",
    publisher: "Dark Horse Books",
    year: "۲۰۲۲",
    pages: "۲۴۰ صفحه",
    isbn: "978-1506733494",
    isValhallaPick: true,
    pickBadge: "✦ پیشنهاد والهالا",
    description:
      "این آرت‌بوک نفیس با همکاری استودیو Santa Monica و انتشارات Dark Horse، روند خلق هنری God of War Ragnarök را از اتودهای اولیه تا رندرهای نهایی روایت می‌کند. در ۲۴۰ صفحه تمام‌رنگی آن، طراحی شخصیت‌های کلیدی از جمله کریتوس، آترئوس، اودین و ثور، زره‌ها و سلاح‌های اسطوره‌ای، موجودات مرگبار و چشم‌اندازهای نُه قلمرو نورس همراه با یادداشت‌های تیم سازنده گردآوری شده است."
  },
  {
    id: "cyberpunk-2077",
    number: "02",
    category: "dark-fantasy",
    categoryLabel: "CYBERNETIC LORE",
    categoryFa: "دنیای تاریک و اسطوره‌ای",
    title: "The World of Cyberpunk 2077",
    theme: "شهر نایت‌سیتی، سایبرنتیک و طراحی آینده‌نگر",
    cover: "assets/artbooks/02-cyberpunk-2077.jpg",
    author: "Marcin Batylda · CD Projekt Red",
    publisher: "Dark Horse Books",
    year: "۲۰۲۰",
    pages: "۱۹۲ صفحه",
    isbn: "978-1506713588",
    isValhallaPick: true,
    pickBadge: "✦ پیشنهاد والهالا",
    description:
      "کتاب The World of Cyberpunk 2077 نوشته مارچین باتیالدا با همکاری CD Projekt Red، فراتر از یک آرت‌بوک، دایره‌المعارف مصور و راهنمای جامع شهر نایت‌سیتی است. در ۱۹۲ صفحه این اثر تاریخچه، اقتصاد، ابرشرکت‌ها، محله‌ها، باندهای خیابانی، فناوری‌های سایبرنتیک، سلاح‌ها و خودروهای آینده‌نگر با جزئیات دقیق و تصاویر هنری خیره‌کننده بررسی شده‌اند."
  },
  {
    id: "elden-ring",
    number: "03",
    category: "dark-fantasy",
    categoryLabel: "DARK FANTASY",
    categoryFa: "دنیای تاریک و اسطوره‌ای",
    title: "The Art of Elden Ring (Official Art Book Vol. I)",
    theme: "اژدهایان، شوالیه‌ها، موجودات عظیم و جهان تاریک",
    cover: "assets/artbooks/03-elden-ring.jpg",
    author: "FromSoftware",
    publisher: "UDON Entertainment / Kadokawa",
    year: "۲۰۲۳",
    pages: "۴۳۲ صفحه",
    isbn: "978-1772942699",
    isValhallaPick: true,
    pickBadge: "✦ پیشنهاد والهالا",
    description:
      "جلد اول مجموعه رسمی آرت‌بوک Elden Ring اثر استودیو FromSoftware در ۴۳۲ صفحه قطور، شما را به قلب سرزمین‌های میانه (The Lands Between) می‌برد. این جلد بر هنر مفهومی سکانس افتتاحیه، جغرافیای عظیم جهان باز، سیاه‌چال‌های افسانه‌ای، شخصیت‌های غیرقابل‌بازی (NPCها) و طراحی دقیق زره‌ها، شوالیه‌ها و تجهیزات اسرارآمیز تمرکز دارد."
  },
  {
    id: "dark-souls",
    number: "04",
    category: "dark-fantasy",
    categoryLabel: "GOTHIC DESIGN",
    categoryFa: "دنیای تاریک و اسطوره‌ای",
    title: "Dark Souls: Design Works (Art of the Trilogy)",
    theme: "هیولاها، باس‌فایت‌ها، معماری گوتیک و زره‌های افسانه‌ای",
    cover: "assets/artbooks/04-dark-souls.jpg",
    author: "FromSoftware · Hidetaka Miyazaki",
    publisher: "UDON Entertainment",
    year: "۲۰۱۴",
    pages: "۱۲۸ صفحه",
    isbn: "978-1926778891",
    isValhallaPick: false,
    description:
      "این جلد کلکسیونی به جهان تاریک، گوتیک و وهم‌آلود Dark Souls می‌پردازد و مجموعه کاملی از کانسپت‌آرت‌های محیطی، معماری باشکوه لردران، طراحی سلاح‌ها و زره‌ها و همچنین اتودهای اولیه باس‌فایت‌ها و هیولاهای فراموش‌نشدنی را به نمایش می‌گذارد. در پایان کتاب نیز گفت‌وگوی اختصاصی و مفصلی با هیدتاکا میازاکی و تیم هنری ارشد او قرار دارد."
  },
  {
    id: "the-witcher",
    number: "05",
    category: "dark-fantasy",
    categoryLabel: "MYTHOLOGY COMPENDIUM",
    categoryFa: "دنیای تاریک و اسطوره‌ای",
    title: "The World of The Witcher",
    theme: "جادوگران، هیولاها، سلاح‌ها و موجودات اساطیری",
    cover: "assets/artbooks/05-the-witcher.jpg",
    author: "Marcin Batylda · CD Projekt Red",
    publisher: "Dark Horse Books",
    year: "۲۰۱۵",
    pages: "۱۸۴ صفحه",
    isbn: "978-1616554828",
    isValhallaPick: false,
    description:
      "کتاب The World of The Witcher: Video Game Compendium در قالب یک سفرنامه و دانشنامه درون‌جهانی در ۱۸۴ صفحه طراحی شده است. این مجموعه از تاریخ قاره، فرقه‌ها و مکاتب ویچرها، جادوگران و شخصیت‌های محوری سه‌گانه ویچر پرده برمی‌دارد و پروفایل دقیق هیولاها، موجودات افسانه‌ای و تجهیزات مرگبار گرالت از ریویا را ارائه می‌دهد."
  },
  {
    id: "diablo-iv",
    number: "06",
    category: "dark-fantasy",
    categoryLabel: "DARK HORROR",
    categoryFa: "دنیای تاریک و اسطوره‌ای",
    title: "The Art of Diablo IV (Collector's Edition)",
    theme: "شیاطین، فرشتگان، دنیای تاریک و طراحی ترسناک",
    cover: "assets/artbooks/06-diablo-iv.jpg",
    author: "Blizzard Entertainment",
    publisher: "Blizzard Entertainment",
    year: "۲۰۲۳",
    pages: "۲۵۰+ صفحه",
    isbn: "978-1945683657",
    isValhallaPick: true,
    pickBadge: "✦ پیشنهاد والهالا",
    description:
      "آرت‌بوک کلکسیونی Diablo IV بازگشت باشکوه مجموعه دیابلو به ریشه‌های گوتیک و تاریک خود را به تصویر می‌کشد. این اثر مملو از کانسپت‌آرت‌های هراس‌انگیز لیلیت، شیاطین، فرشتگان، کلاس‌های مبارز، معماری نفرین‌شده دنیای Sanctuary و طراحی تجهیزات تاریک با استاندارد بصری منحصربه‌فرد بلیزارد است."
  },
  {
    id: "ac-valhalla",
    number: "07",
    category: "assassins-creed",
    categoryLabel: "NORSE · PRIORITY #1",
    categoryFa: "Assassin’s Creed و وایکینگ‌ها",
    title: "The Art of Assassin’s Creed Valhalla",
    theme: "وایکینگ‌ها، اودین، معابد نورس، سلاح‌ها و زره‌های تاریخی",
    cover: "assets/artbooks/07-ac-valhalla.jpg",
    author: "Ubisoft · Raphael Lacoste",
    publisher: "Dark Horse Books",
    year: "۲۰۲۰",
    pages: "۱۹۲ صفحه",
    isbn: "978-1506719313",
    isValhallaPick: true,
    isPriorityOne: true,
    pickBadge: "✦ اولویت اول والهالا",
    description:
      "کتاب The Art of Assassin’s Creed Valhalla سفری بصری به نروژ قرن نهم میلادی و قلمروهای انگلستان در دوران وایکینگ‌هاست. این اثر ۱۹۲ صفحه‌ای با پیش‌گفتار رافائل لاکوست و توضیحات طراحان یوبی‌سافت، آبدره‌های یخ‌زده، شهرک‌های وایکینگی، زره‌ها و تبرهای نبرد، معابد نورس و قلمروهای اساطیری همچون آزگارد را به تصویر می‌کشد."
  },
  {
    id: "ac-origins",
    number: "08",
    category: "assassins-creed",
    categoryLabel: "ANCIENT EGYPT",
    categoryFa: "Assassin’s Creed و وایکینگ‌ها",
    title: "The Art of Assassin’s Creed Origins",
    theme: "مصر باستان، فراعنه، معابد و تمدن‌های کهن",
    cover: "assets/artbooks/08-ac-origins.jpg",
    author: "Paul Davies · Ubisoft",
    publisher: "Titan Books",
    year: "۲۰۱۷",
    pages: "۲۰۸ صفحه",
    isbn: "978-1785655166",
    isValhallaPick: false,
    description:
      "این آرت‌بوک ۲۰۸ صفحه‌ای نوشته پل دیویس و منتشرشده توسط Titan Books، روند خلق مصر باستان و ریشه‌های پیدایش محفل حشاشین را مستند می‌کند. صدها اسکچ، رندر سه‌بعدی و نقاشی دیجیتال از تکامل شخصیت بایک (Bayek)، اسکندریه، ممفیس، اهرام، مقبره‌ها و صحراهای طلایی در این مجموعه گرد هم آمده‌اند."
  },
  {
    id: "ac-odyssey",
    number: "09",
    category: "assassins-creed",
    categoryLabel: "ANCIENT GREECE",
    categoryFa: "Assassin’s Creed و وایکینگ‌ها",
    title: "The Art of Assassin’s Creed Odyssey",
    theme: "اساطیر یونان، خدایان، جنگجویان و معماری باستانی",
    cover: "assets/artbooks/09-ac-odyssey.jpg",
    author: "Kate Lewis · Ubisoft",
    publisher: "Titan Books",
    year: "۲۰۱۸",
    pages: "۲۰۸ صفحه",
    isbn: "978-1785659652",
    isValhallaPick: false,
    description:
      "کتاب The Art of Assassin’s Creed Odyssey به قلم کیت لوئیس در ۲۰۸ صفحه، دوران جنگ‌های پلوپونز و یونان باستان را بازآفرینی می‌کند. مطالعات طراحی الکسیوس و کاساندرا، جزایر دریای اژه، موجودات اساطیری، معابد مرمرین یونانی، کشتی‌های جنگی و جزئیات بافت و زره‌ها همراه با دیدگاه‌های تیم هنری در این جلد دیده می‌شود."
  },
  {
    id: "ac-unity",
    number: "10",
    category: "assassins-creed",
    categoryLabel: "HISTORIC PARIS",
    categoryFa: "Assassin’s Creed و وایکینگ‌ها",
    title: "The Art of Assassin’s Creed Unity",
    theme: "پاریس تاریخی، طراحی لباس، معماری و تجهیزات مخفی‌کاری",
    cover: "assets/artbooks/10-ac-unity.jpg",
    author: "Paul Davies · Ubisoft",
    publisher: "Titan Books",
    year: "۲۰۱۴",
    pages: "۱۹۲ صفحه",
    isbn: "978-1781166901",
    isValhallaPick: false,
    description:
      "این مجموعه ۱۹۲ صفحه‌ای بیش از ۳۰۰ تصویر هنری از پاریس دوران انقلاب فرانسه را شامل می‌شود؛ از اتودهای اولیه آرنو دوریان و پوشاک مجلل قرن هجدهم گرفته تا بازسازی دقیق کلیسای نوتردام، فضاهای داخلی تاریخی، ابزارهای مخفی‌کاری و نمای شهرهای پرجزئیات یوبی‌سافت."
  },
  {
    id: "zelda-botw",
    number: "11",
    category: "epic-fantasy",
    categoryLabel: "EPIC FANTASY",
    categoryFa: "فانتزی حماسی و جهان‌های عظیم",
    title: "The Legend of Zelda: Creating a Champion",
    theme: "طراحی سرزمین Hyrule، شخصیت‌ها و موجودات افسانه‌ای",
    cover: "assets/artbooks/11-zelda-botw.jpg",
    author: "Nintendo · Takumi Wada",
    publisher: "Dark Horse Books",
    year: "۲۰۱۸",
    pages: "۴۲۴ صفحه",
    isbn: "978-1506710105",
    isValhallaPick: false,
    description:
      "کتاب جامع Creating a Champion در ۴۲۴ صفحه، بزرگ‌ترین مرجع بصری و داستانی Breath of the Wild است. این اثر در سه بخش اصلی شامل حدود ۵۰ صفحه تصاویر رسمی و تبلیغاتی اثر تاکومی وادا، ۲۹۶ صفحه طراحی مفهومی و یادداشت‌های سازندگان و یک آرشیو ۵۵ صفحه‌ای از تاریخ و جغرافیای سرزمین Hyrule تدوین شده است."
  },
  {
    id: "horizon-zero-dawn",
    number: "12",
    category: "epic-fantasy",
    categoryLabel: "MACHINE FAUNA",
    categoryFa: "فانتزی حماسی و جهان‌های عظیم",
    title: "The Art of Horizon Zero Dawn",
    theme: "ماشین‌های حیوان‌نما، ربات‌ها و طبیعت آینده‌نگر",
    cover: "assets/artbooks/12-horizon-zero-dawn.jpg",
    author: "Paul Davies · Guerrilla Games",
    publisher: "Titan Books",
    year: "۲۰۱۷",
    pages: "۱۹۲ صفحه",
    isbn: "978-1785653636",
    isValhallaPick: false,
    description:
      "این کتاب ۱۹۲ صفحه‌ای بیش از ۳۰۰ اثر هنری، اسکچ اولیه و رندر سه‌بعدی از دنیای پسا‌آخرالزمانی استودیو Guerrilla Games را گردآوری کرده است. در آن فرهنگ قبایل مختلف (مانند نورا، کارجا و اوسرام)، آناتومی مکانیکی ماشین‌های حیوان‌نمای مرگبار و ویرانه‌های پوشیده از طبیعت با توضیحات تیم هنری بررسی می‌شود."
  },
  {
    id: "ghost-of-tsushima",
    number: "13",
    category: "epic-fantasy",
    categoryLabel: "FEUDAL JAPAN",
    categoryFa: "فانتزی حماسی و جهان‌های عظیم",
    title: "The Art of Ghost of Tsushima",
    theme: "سامورایی‌ها، شمشیرها، زره‌ها و مناظر ژاپن فئودال",
    cover: "assets/artbooks/13-ghost-of-tsushima.jpg",
    author: "Sucker Punch Productions",
    publisher: "Dark Horse Books",
    year: "۲۰۲۰",
    pages: "۲۰۸ صفحه",
    isbn: "978-1506713557",
    isValhallaPick: false,
    description:
      "آرت‌بوک ۲۰۸ صفحه‌ای Ghost of Tsushima با الهام از زیبایی‌شناسی سنتی ژاپن، جزیره سوشیما در دوران فئودال را زنده می‌کند. این کتاب شامل کانسپت‌های شاعرانه طبیعت و مزارع بادخیز، طراحی جین ساکای و متحدان و دشمنانش، استوری‌بوردهای سینمایی و جزئیات زره‌ها و کاتاناهای سامورایی است."
  },
  {
    id: "final-fantasy-xvi",
    number: "14",
    category: "epic-fantasy",
    categoryLabel: "CINEMATIC FANTASY",
    categoryFa: "فانتزی حماسی و جهان‌های عظیم",
    title: "The Art of FINAL FANTASY XVI",
    theme: "احضارشدگان عظیم، اژدهایان و فانتزی سینمایی",
    cover: "assets/artbooks/14-final-fantasy-xvi.jpg",
    author: "Square Enix",
    publisher: "Square Enix Books",
    year: "۲۰۲۴",
    pages: "۳۲۰ صفحه",
    isbn: "978-1646092369",
    isValhallaPick: false,
    description:
      "این کتاب کلکسیونی ۳۲۰ صفحه‌ای منتشرشده توسط Square Enix، گنجینه‌ای کامل از قلمرو فانتزی والستیا (Valisthea) است. صدها تصویر تمام‌رنگی و طرح مفهومی از کشورهای درگیر جنگ، سلاح‌های فاخر، محیط‌های حماسی و طراحی باشکوه Dominantها و موجودات عظیم Eikon در این کتاب گرد آمده است."
  },
  {
    id: "bloodborne",
    number: "15",
    category: "epic-fantasy",
    categoryLabel: "GOTHIC HORROR",
    categoryFa: "فانتزی حماسی و جهان‌های عظیم",
    title: "Bloodborne: Official Artworks",
    theme: "وحشت گوتیک، هیولاها، شکارچیان و طراحی تاریک",
    cover: "assets/artbooks/15-bloodborne.jpg",
    containedCover: true,
    author: "FromSoftware · Sony",
    publisher: "UDON Entertainment / Kadokawa",
    year: "۲۰۱۷",
    pages: "۲۵۶ صفحه",
    isbn: "978-1772940367",
    isValhallaPick: true,
    pickBadge: "✦ پیشنهاد والهالا",
    description:
      "آرت‌بوک رسمی Bloodborne در ۲۵۶ صفحه، اتمسفر تاریک، گوتیک و ویکتوریایی شهر یارنام (Yharnam) را با چیدمانی خطی و همگام با پیشروی بازی (از جمله محتوای The Old Hunters) به تصویر می‌کشد. این اثر پورتفولیویی خیره‌کننده از هیولاهای کابوس‌وار، شکارچیان، سلاح‌های دگرگون‌شونده و معماری وهم‌انگیز FromSoftware است."
  },
  {
    id: "sekiro",
    number: "16",
    category: "epic-fantasy",
    categoryLabel: "SHINOBI LORE",
    categoryFa: "فانتزی حماسی و جهان‌های عظیم",
    title: "Sekiro: Shadows Die Twice – Official Artworks",
    theme: "نینجاها، سامورایی‌ها و اساطیر ژاپنی",
    cover: "assets/artbooks/16-sekiro.jpg",
    author: "FromSoftware",
    publisher: "Yen Press / Kadokawa",
    year: "۲۰۲۰",
    pages: "۳۰۴ صفحه",
    isbn: "978-1975316303",
    isValhallaPick: false,
    description:
      "مجموعه رسمی ۳۰۴ صفحه‌ای Sekiro: Shadows Die Twice زیبایی تلخ و نفس‌گیر دوره سنگوکو در ژاپن افسانه‌ای را به نمایش می‌گذارد. در این کتاب طرح‌های مفهومی محیط‌های معبدی و قلعه‌های برفی، استوری‌بوردها، طراحی شخصیت‌ها و دشمنان افسانه‌ای و جزئیات دست مصنوعی شینوبی ارائه شده است."
  },
  {
    id: "monster-hunter-world",
    number: "17",
    category: "scifi-cyberpunk",
    categoryLabel: "CREATURE DESIGN",
    categoryFa: "علمی‌تخیلی، سایبرپانک و موجودات",
    title: "Monster Hunter: World – Official Complete Works",
    theme: "هیولاهای عظیم، اژدهایان، سلاح‌ها و طراحی موجودات فوق‌العاده",
    cover: "assets/artbooks/17-monster-hunter-world.jpg",
    author: "Capcom",
    publisher: "VIZ Media / Capcom",
    year: "۲۰۲۰",
    pages: "۵۶۰ صفحه",
    isbn: "978-1974711093",
    isValhallaPick: false,
    description:
      "این دانشنامه غول‌پیکر ۵۶۰ صفحه‌ای هم‌زمان یک آرت‌بوک جامع و آرشیو کامل دنیای جدید (New World) در کپکام است. از اکولوژی زیستگاه‌ها و درخت کامل زره‌ها و سلاح‌ها تا طراحی آناتومیک تمام هیولاها، اژدهایان کهن و مصاحبه‌های تخصصی سازندگان، همگی در این جلد مرجع گنجانده شده‌اند."
  },
  {
    id: "doom-eternal",
    number: "18",
    category: "scifi-cyberpunk",
    categoryLabel: "SCI-FI HELLSCAPE",
    categoryFa: "علمی‌تخیلی، سایبرپانک و موجودات",
    title: "The Art of DOOM Eternal",
    theme: "شیاطین، سلاح‌های پیشرفته، زره‌های سنگین و دنیای جهنمی",
    cover: "assets/artbooks/18-doom-eternal.jpg",
    author: "id Software · Bethesda",
    publisher: "Dark Horse Books",
    year: "۲۰۲۰",
    pages: "۱۹۲ صفحه",
    isbn: "978-1506715544",
    isValhallaPick: false,
    description:
      "این آرت‌بوک ۱۹۲ صفحه‌ای با جلد سخت، توسعه بصری تند و بی‌پروای id Software را در نبرد Doom Slayer روایت می‌کند. از تسخیر جهنمی زمین و پایگاه‌های UAC تا ابعاد کیهانی ناشناخته، ارتقای زره Praetor، تسلیحات سنگین و طراحی وحشتناک اربابان و لشکریان جهنم با جزئیات کامل در این کتاب آمده است."
  },
  {
    id: "dishonored-2",
    number: "19",
    category: "scifi-cyberpunk",
    categoryLabel: "INDUSTRIAL CONCEPT",
    categoryFa: "علمی‌تخیلی، سایبرپانک و موجودات",
    title: "The Art of Dishonored 2",
    theme: "معماری تاریک، طراحی صنعتی، شخصیت‌های مرموز و شهرهای خیالی",
    cover: "assets/artbooks/19-dishonored-2.jpg",
    author: "Arkane Studios · Bethesda",
    publisher: "Dark Horse Books",
    year: "۲۰۱۶",
    pages: "۱۸۴ صفحه",
    isbn: "978-1506702292",
    isValhallaPick: false,
    description:
      "کتاب ۱۸۴ صفحه‌ای The Art of Dishonored 2 حاصل هنر نقاشانه استودیو Arkane است که امپراتوری جزایر و شهر کارناکا را با معماری منحصربه‌فرد و طراحی صنعتی ویکتوریایی-استیم‌پانک به تصویر می‌کشد. طراحی امیلی کالدین، کورو آتانو، ابزارهای مکانیکی، سلاح‌ها و عناصر ماوراءالطبیعه بخش‌های شاخص این کتاب هستند."
  },
  {
    id: "last-of-us-2",
    number: "20",
    category: "scifi-cyberpunk",
    categoryLabel: "POST-APOCALYPTIC",
    categoryFa: "علمی‌تخیلی، سایبرپانک و موجودات",
    title: "The Art of The Last of Us Part II",
    theme: "طراحی محیط‌های آخرالزمانی، شخصیت‌ها و موجودات آلوده",
    cover: "assets/artbooks/20-last-of-us-2.jpg",
    author: "Naughty Dog",
    publisher: "Dark Horse Books",
    year: "۲۰۲۰",
    pages: "۲۰۰ صفحه",
    isbn: "978-1506713762",
    isValhallaPick: false,
    description:
      "این کتاب ۲۰۰ صفحه‌ای با همکاری نزدیک استودیو Naughty Dog، مسیر احساسی و نفس‌گیر الی و ابی را از نظر بصری مستند می‌کند. نقاشی‌های مفهومی سیاتل پوشیده از گیاهان وحشی، جکسون و سانتا باربارا، رندرهای دقیق سه‌بعدی شخصیت‌ها، موجودات آلوده جدید و روایت طراحان در این اثر کلکسیونی گردآوری شده‌اند."
  }
];

const CART_STORAGE_KEY = "valhalla_artbook_cart_v1";
let currentArtbookFilter = "all";
let activeModalBookId = null;
let artbookCart = [];

function loadArtbookCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(ARTBOOKS_DATA.map((b) => b.id));
    return parsed.filter((id) => validIds.has(id));
  } catch {
    return [];
  }
}

function saveArtbookCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(artbookCart));
  } catch {
    // بدون خطا در محیط‌های بدون localStorage
  }
}

function updateCartBadges(bump = false) {
  const countStr = artbookCart.length.toLocaleString("fa-IR");
  const navBadge = document.getElementById("cart-count");
  const bannerBadge = document.getElementById("cart-count-banner");
  const navBtn = document.getElementById("cart-toggle-btn");

  if (navBadge) navBadge.textContent = countStr;
  if (bannerBadge) bannerBadge.textContent = countStr;

  if (bump && navBtn) {
    navBtn.classList.remove("is-bumping");
    void navBtn.offsetWidth;
    navBtn.classList.add("is-bumping");
  }
}

function renderArtbooksGrid() {
  const grid = document.getElementById("artbooks-grid");
  const capFa = document.getElementById("artbooks-cat-fa");
  const capEn = document.getElementById("artbooks-cat-en");
  if (!grid) return;

  const catInfo = ARTBOOK_CATEGORIES[currentArtbookFilter] || ARTBOOK_CATEGORIES.all;
  if (capFa) capFa.textContent = catInfo.fa;
  if (capEn) capEn.textContent = catInfo.en;

  const items = ARTBOOKS_DATA.filter((book) => {
    if (currentArtbookFilter === "all") return true;
    if (currentArtbookFilter === "valhalla-picks") return book.isValhallaPick;
    return book.category === currentArtbookFilter;
  });

  grid.innerHTML = items
    .map((book, idx) => {
      const inCart = artbookCart.includes(book.id);
      return `
        <article
          class="artbook-card${book.isPriorityOne ? " is-priority-one" : ""}"
          id="artbook-${book.id}"
          style="animation-delay:${Math.min(idx * 35, 280)}ms"
        >
          <button
            type="button"
            class="artbook-cover-trigger"
            data-open-artbook="${book.id}"
            aria-label="مشاهده جزئیات ${book.title}"
          >
            <div class="artbook-cover-wrap${book.containedCover ? " is-contained" : ""}">
              <img src="${book.cover}" alt="کاور آرت‌بوک ${book.title}" loading="lazy" />
              <span class="artbook-spine" aria-hidden="true"></span>
              <span class="artbook-sheen" aria-hidden="true"></span>
              ${book.pickBadge ? `<span class="artbook-pick-badge">${book.pickBadge}</span>` : ""}
              <span class="artbook-inspect-pill">مشاهده اثر ↗</span>
            </div>
          </button>

          <div class="artbook-meta-row">
            <span class="artbook-cat-tag">${book.number} · ${book.categoryLabel}</span>
            <span class="artbook-pages-tag">${book.pages}</span>
          </div>

          <h3 class="artbook-title" dir="ltr" lang="en">${book.title}</h3>
          <p class="artbook-theme">${book.theme}</p>

          <div class="artbook-card-foot">
            <div class="artbook-status-row">
              <span>${book.publisher}</span>
              <span class="artbook-noprice">بدون قیمت‌گذاری · به‌زودی</span>
            </div>
            <div class="artbook-actions-row">
              <button
                type="button"
                class="artbook-add-btn${inCart ? " is-in-cart" : ""}"
                data-add-artbook="${book.id}"
                aria-pressed="${inCart}"
              >
                <span>${inCart ? "در سبد خرید ✓" : "افزودن به سبد خرید"}</span>
              </button>
              <button
                type="button"
                class="artbook-info-btn"
                data-open-artbook="${book.id}"
                title="معرفی و مشخصات آرت‌بوک"
                aria-label="معرفی و مشخصات ${book.title}"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M12 16v-4"/>
                  <path d="M12 8h.01"/>
                </svg>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function syncArtbookButtonsState() {
  document.querySelectorAll("[data-add-artbook]").forEach((btn) => {
    const id = btn.dataset.addArtbook;
    const inCart = artbookCart.includes(id);
    btn.classList.toggle("is-in-cart", inCart);
    btn.setAttribute("aria-pressed", String(inCart));
    const span = btn.querySelector("span");
    if (span) span.textContent = inCart ? "در سبد خرید ✓" : "افزودن به سبد خرید";
  });

  if (activeModalBookId) {
    const modalBtn = document.getElementById("ab-modal-add-btn");
    if (modalBtn) {
      const inCart = artbookCart.includes(activeModalBookId);
      modalBtn.classList.toggle("is-in-cart", inCart);
      modalBtn.setAttribute("aria-pressed", String(inCart));
      const span = modalBtn.querySelector("span");
      if (span) span.textContent = inCart ? "در سبد خرید ✓ (مشاهده یا حذف)" : "افزودن به سبد خرید";
    }
  }
}

function flyCoverToCart(sourceBtn, book) {
  const targetBtn = document.getElementById("cart-toggle-btn") || document.getElementById("open-cart-from-banner");
  if (!sourceBtn || !targetBtn || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    updateCartBadges(true);
    return;
  }

  const card = sourceBtn.closest(".artbook-card") || sourceBtn.closest(".artbook-modal-card");
  const imgEl = card?.querySelector(".artbook-cover-wrap img, .artbook-modal-book img");
  const startRect = (imgEl || sourceBtn).getBoundingClientRect();
  const endRect = targetBtn.getBoundingClientRect();

  if (startRect.width === 0 || endRect.width === 0) {
    updateCartBadges(true);
    return;
  }

  const clone = document.createElement("div");
  clone.className = "flying-cover-clone";
  clone.style.left = `${startRect.left + startRect.width * 0.25}px`;
  clone.style.top = `${startRect.top + startRect.height * 0.15}px`;
  clone.style.width = `${Math.min(72, Math.max(46, startRect.width * 0.45))}px`;
  clone.style.height = `${Math.min(96, Math.max(60, startRect.height * 0.45))}px`;
  clone.innerHTML = `<img src="${book.cover}" alt="" />`;
  document.body.appendChild(clone);

  const dx = endRect.left + endRect.width / 2 - (startRect.left + startRect.width * 0.25) - 28;
  const dy = endRect.top + endRect.height / 2 - (startRect.top + startRect.height * 0.15) - 36;

  if (clone.animate) {
    const anim = clone.animate(
      [
        { transform: "translate3d(0, 0, 0) scale(1) rotate(0deg)", opacity: 1 },
        { transform: `translate3d(${dx * 0.45}px, ${Math.min(-70, dy * 0.4)}px, 0) scale(0.75) rotate(-10deg)`, opacity: 0.95, offset: 0.48 },
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.22) rotate(12deg)`, opacity: 0.15 }
      ],
      { duration: 680, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      clone.remove();
      updateCartBadges(true);
    };
  } else {
    clone.remove();
    updateCartBadges(true);
  }
}

function addArtbookToCart(bookId, triggerBtn) {
  const book = ARTBOOKS_DATA.find((b) => b.id === bookId);
  if (!book) return;

  if (artbookCart.includes(bookId)) {
    openCartDrawer();
    return;
  }

  artbookCart.push(bookId);
  saveArtbookCart();

  if (triggerBtn) {
    triggerBtn.classList.remove("is-pulsing");
    void triggerBtn.offsetWidth;
    triggerBtn.classList.add("is-pulsing");
  }

  syncArtbookButtonsState();
  renderCartDrawer();
  flyCoverToCart(triggerBtn, book);
}

function removeArtbookFromCart(bookId) {
  artbookCart = artbookCart.filter((id) => id !== bookId);
  saveArtbookCart();
  updateCartBadges(false);
  syncArtbookButtonsState();
  renderCartDrawer();
}

function renderCartDrawer() {
  const itemsEl = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total-items");
  const footEl = document.getElementById("cart-drawer-foot");
  if (!itemsEl) return;

  if (totalEl) totalEl.textContent = `${artbookCart.length.toLocaleString("fa-IR")} عنوان`;
  if (footEl) footEl.hidden = artbookCart.length === 0;

  if (artbookCart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <strong>سبد خرید شما هنوز خالی است</strong>
        <p>از گالری آرت‌بوک‌ها آثار مورد علاقه خود را انتخاب کنید تا برای زمان افتتاح فروشگاه ذخیره شوند.</p>
      </div>
    `;
    return;
  }

  itemsEl.innerHTML = artbookCart
    .map((id) => {
      const book = ARTBOOKS_DATA.find((b) => b.id === id);
      if (!book) return "";
      return `
        <div class="cart-item">
          <img class="cart-item-thumb" src="${book.cover}" alt="${book.title}" />
          <div class="cart-item-info">
            <strong dir="ltr" lang="en">${book.title}</strong>
            <small>${book.publisher} · ${book.pages}</small>
          </div>
          <button
            type="button"
            class="cart-item-remove"
            data-remove-cart="${book.id}"
            aria-label="حذف ${book.title} از سبد خرید"
            title="حذف"
          >&times;</button>
        </div>
      `;
    })
    .join("");
}

function openCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const toggleBtn = document.getElementById("cart-toggle-btn");
  if (!drawer) return;
  renderCartDrawer();
  drawer.hidden = false;
  drawer.setAttribute("aria-hidden", "false");
  toggleBtn?.setAttribute("aria-expanded", "true");
}

function closeCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const toggleBtn = document.getElementById("cart-toggle-btn");
  if (!drawer) return;
  drawer.hidden = true;
  drawer.setAttribute("aria-hidden", "true");
  toggleBtn?.setAttribute("aria-expanded", "false");
}

function openArtbookModal(bookId) {
  const book = ARTBOOKS_DATA.find((b) => b.id === bookId);
  const modal = document.getElementById("artbook-modal");
  if (!book || !modal) return;

  activeModalBookId = bookId;

  const imgEl = document.getElementById("ab-modal-img");
  const bookWrap = modal.querySelector(".artbook-modal-book");
  const catEl = document.getElementById("ab-modal-cat");
  const pickEl = document.getElementById("ab-modal-pick");
  const titleEl = document.getElementById("ab-modal-title");
  const subEl = document.getElementById("ab-modal-subtitle");
  const descEl = document.getElementById("ab-modal-desc");
  const specsEl = document.getElementById("ab-modal-specs");
  const addBtn = document.getElementById("ab-modal-add-btn");

  if (imgEl) {
    imgEl.src = book.cover;
    imgEl.alt = `کاور آرت‌بوک ${book.title}`;
  }
  if (bookWrap) {
    bookWrap.classList.toggle("is-contained", Boolean(book.containedCover));
    bookWrap.style.animation = "none";
    void bookWrap.offsetWidth;
    bookWrap.style.animation = "";
  }
  if (catEl) catEl.textContent = book.categoryFa;
  if (pickEl) {
    pickEl.hidden = !book.pickBadge;
    pickEl.textContent = book.pickBadge || "";
  }
  if (titleEl) titleEl.textContent = book.title;
  if (subEl) subEl.textContent = book.theme;
  if (descEl) descEl.textContent = book.description;

  if (specsEl) {
    specsEl.innerHTML = `
      <div><dt>نویسنده / استودیو</dt><dd dir="ltr">${book.author}</dd></div>
      <div><dt>ناشر</dt><dd dir="ltr">${book.publisher}</dd></div>
      <div><dt>تعداد صفحات</dt><dd>${book.pages}</dd></div>
      <div><dt>سال انتشار / شابک</dt><dd>${book.year} · <span dir="ltr">${book.isbn}</span></dd></div>
    `;
  }

  if (addBtn) {
    addBtn.dataset.addArtbook = book.id;
  }

  syncArtbookButtonsState();
  modal.hidden = false;
}

function closeArtbookModal() {
  const modal = document.getElementById("artbook-modal");
  if (!modal) return;
  modal.hidden = true;
  activeModalBookId = null;
}

function initArtbooksGallery() {
  artbookCart = loadArtbookCart();
  renderArtbooksGrid();
  updateCartBadges(false);
  renderCartDrawer();
}

/* ---------- Event Delegation سراسری ---------- */
document.addEventListener("click", (e) => {
  // ۰. فیلتر، مودال و سبد خرید آرت‌بوک‌ها
  const artbookFilterBtn = e.target.closest(".artbook-filter");
  if (artbookFilterBtn) {
    e.preventDefault();
    currentArtbookFilter = artbookFilterBtn.dataset.artbookFilter || "all";
    document.querySelectorAll(".artbook-filter").forEach((btn) => {
      const active = btn === artbookFilterBtn;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    renderArtbooksGrid();
    return;
  }

  const openArtbookTrigger = e.target.closest("[data-open-artbook]");
  if (openArtbookTrigger) {
    e.preventDefault();
    openArtbookModal(openArtbookTrigger.dataset.openArtbook);
    return;
  }

  const addArtbookBtn = e.target.closest("[data-add-artbook]");
  if (addArtbookBtn) {
    e.preventDefault();
    addArtbookToCart(addArtbookBtn.dataset.addArtbook, addArtbookBtn);
    return;
  }

  if (e.target.closest("#ab-modal-close, [data-close-artbook-modal]")) {
    e.preventDefault();
    closeArtbookModal();
    return;
  }

  if (e.target.closest("#ab-modal-open-cart")) {
    e.preventDefault();
    closeArtbookModal();
    openCartDrawer();
    return;
  }

  if (e.target.closest("#cart-toggle-btn, #open-cart-from-banner")) {
    e.preventDefault();
    openCartDrawer();
    return;
  }

  if (e.target.closest("#cart-close-btn, [data-close-cart]")) {
    e.preventDefault();
    closeCartDrawer();
    return;
  }

  const removeCartBtn = e.target.closest("[data-remove-cart]");
  if (removeCartBtn) {
    e.preventDefault();
    removeArtbookFromCart(removeCartBtn.dataset.removeCart);
    return;
  }

  if (e.target.closest("#cart-clear-btn")) {
    e.preventDefault();
    artbookCart = [];
    saveArtbookCart();
    updateCartBadges(false);
    syncArtbookButtonsState();
    renderCartDrawer();
    return;
  }

  const copyCartBtn = e.target.closest("#cart-copy-btn");
  if (copyCartBtn) {
    e.preventDefault();
    const titles = artbookCart
      .map((id, i) => {
        const b = ARTBOOKS_DATA.find((item) => item.id === id);
        return b ? `${i + 1}. ${b.title} (${b.publisher})` : null;
      })
      .filter(Boolean)
      .join("\n");
    const summaryText = `فهرست آرت‌بوک‌های انتخابی من در والهالا:\n${titles}`;
    navigator.clipboard?.writeText(summaryText).then(() => {
      const orig = copyCartBtn.textContent;
      copyCartBtn.textContent = "کپی شد ✓";
      setTimeout(() => {
        copyCartBtn.textContent = orig;
      }, 1800);
    }).catch(() => {});
    return;
  }

  // ۱. فیلترهای آکادمی و مقالات
  const filterBtn = e.target.closest(".academy-filter");
  if (filterBtn) {
    e.preventDefault();
    currentAcademyFilter = (filterBtn.dataset.filter || "all").toLowerCase();
    document.querySelectorAll(".academy-filter").forEach((btn) => {
      const active = btn === filterBtn;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    updateAcademyDisplay(true);
    return;
  }

  // ۲. دکمه مشاهده همه / خلاصه مقالات
  const expandBtn = e.target.closest("#academy-expand-btn");
  if (expandBtn) {
    e.preventDefault();
    isAcademyExpanded = !isAcademyExpanded;
    updateAcademyDisplay(true);
    return;
  }

  // ۳. منوی موبایل
  const mobileToggle = e.target.closest("#mobile-toggle");
  if (mobileToggle) {
    const mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenu) {
      const nextOpen = mobileMenu.hidden;
      mobileMenu.hidden = !nextOpen;
      mobileToggle.setAttribute("aria-expanded", String(nextOpen));
    }
    return;
  }

  if (e.target.closest(".mobile-link")) {
    const mobileMenu = document.getElementById("mobile-menu");
    const toggle = document.getElementById("mobile-toggle");
    if (mobileMenu) mobileMenu.hidden = true;
    toggle?.setAttribute("aria-expanded", "false");
  }

  // ۴. جست‌وجوی سریع
  const searchToggle = e.target.closest("#search-toggle");
  if (searchToggle) {
    e.preventDefault();
    toggleQuickSearch();
    return;
  }

  if (e.target.closest("#search-close")) {
    e.preventDefault();
    toggleQuickSearch(false);
    return;
  }

  const searchResultBtn = e.target.closest(".search-result");
  if (searchResultBtn) {
    navigateToSearchResult(searchResultBtn);
    return;
  }

  const quickSearch = document.getElementById("site-search");
  if (quickSearch && !quickSearch.hidden && !e.target.closest("#site-search, #search-toggle")) {
    toggleQuickSearch(false);
  }

  // ۵. تب‌های سیم‌کارت فیزیکی
  const simTab = e.target.closest(".sim-tab");
  if (simTab) {
    e.preventDefault();
    activateSimTab(simTab);
    return;
  }

  // ۶. جابه‌جایی به نمای راهنمای VPN و بازگشت به صفحه اصلی
  const vpnLink = e.target.closest('.vpn-tab, [data-vpn-tab], a[href="#vpn-guide"]');
  if (vpnLink) {
    const vpnView = document.getElementById("vpn-guide");
    const homeView = document.querySelector(".home-view");
    if (vpnView && homeView) {
      e.preventDefault();
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) mobileMenu.hidden = true;
      document.getElementById("mobile-toggle")?.setAttribute("aria-expanded", "false");
      switchSiteView("vpn-guide");
      history.replaceState(null, "", "#vpn-guide");
      return;
    }
  }

  const homeLink = e.target.closest('[data-home-link], .brand, .side-dock-item[href^="#"], .hud-strip-item[href^="#"], .mobile-link[href^="#"], .footer-col a[href^="#"]');
  if (homeLink) {
    const href = homeLink.getAttribute("href") || "";
    if (href !== "#vpn-guide") {
      const vpnView = document.getElementById("vpn-guide");
      const homeView = document.querySelector(".home-view");
      if (vpnView && homeView && !vpnView.hidden) {
        e.preventDefault();
        const targetId = href === "#top" ? null : href.startsWith("#") && href.length > 1 ? href.slice(1) : null;
        switchSiteView("home", targetId);
        if (href.startsWith("#")) history.replaceState(null, "", href);
        return;
      }
      if (href === "#top") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        history.replaceState(null, "", "#top");
        return;
      }
    }
  }

  // ۷. انتخاب سرویس (V2Ray / WireGuard)
  const serviceCard = e.target.closest(".service-card[data-service]");
  if (serviceCard) {
    document.querySelectorAll(".service-card[data-service]").forEach((c) => {
      const selected = c === serviceCard;
      c.classList.toggle("is-selected", selected);
      c.setAttribute("aria-pressed", String(selected));
    });
    currentVpnService = serviceCard.dataset.service;
    renderVpnGuidePanel();
    return;
  }

  // ۸. انتخاب پلتفرم در راهنمای VPN
  const platformTab = e.target.closest(".platform-tab");
  if (platformTab) {
    document.querySelectorAll(".platform-tab").forEach((t) => {
      const active = t === platformTab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
      t.tabIndex = active ? 0 : -1;
    });
    currentVpnPlatform = platformTab.dataset.platform || "android";
    renderVpnGuidePanel();
  }
});

/* ---------- ردیاب بخش فعال برای نوار شناور سمت راست ---------- */
function initSideDockSpy() {
  const dockItems = Array.from(document.querySelectorAll(".side-dock-item[data-dock-target]"));
  if (!dockItems.length) return;

  const sectionIds = dockItems
    .map((item) => item.dataset.dockTarget)
    .filter((id) => id && id !== "top" && document.getElementById(id));

  const updateActiveDock = () => {
    const vpnView = document.getElementById("vpn-guide");
    if (vpnView && !vpnView.hidden) {
      dockItems.forEach((item) => item.classList.remove("is-active"));
      return;
    }

    let activeId = "top";
    const marker = window.scrollY + window.innerHeight * 0.34;
    if (window.scrollY > 220) {
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) {
          activeId = id;
        }
      }
    }

    dockItems.forEach((item) => {
      item.classList.toggle("is-active", item.dataset.dockTarget === activeId);
    });
  };

  window.addEventListener("scroll", updateActiveDock, { passive: true });
  updateActiveDock();
}

/* ---------- شبیه‌ساز تعاملی و خودکار پارتنر گیمینگ فارسیساز ---------- */
const FARSISAZ_FALLBACK_GAMES = [
  {
    key: "grand-theft-auto-vi",
    tabLabel: "GTA VI",
    titleFa: "سرقت بزرگ اتومبیل 6",
    speaker: "LUCIA · GRAND THEFT AUTO VI",
    platform: "PC · PS4 / PS5",
    img: "https://farsisaz.com/wp-content/uploads/2026/11/GTA-Vi-gallery-1.jpg",
    fallback: "assets/artbooks/01-god-of-war-ragnarok.jpg",
    link: "https://farsisaz.com/product/grand-theft-auto-vi/",
    en: '"The only way we get through this is by sticking together."',
    fa: "«تنها راهی که از این وضعیت بیرون بیاییم این است که پشت هم بایستیم.»",
  },
  {
    key: "zero-parades-for-dead-spies",
    tabLabel: "Zero Parades",
    titleFa: "نمایش های صفر: برای جاسوسان مرده",
    speaker: "HERSHEL · ZERO PARADES",
    platform: "PC",
    img: "https://farsisaz.com/wp-content/uploads/2026/10/zero-parades-cover.jpg",
    fallback: "assets/artbooks/02-cyberpunk-2077.jpg",
    link: "https://farsisaz.com/product/zero-parades-for-dead-spies/",
    en: '"The hardest mission is facing the past that never lets you go."',
    fa: "«سخت‌ترین مأموریت، روبه‌رو شدن با گذشته‌ای است که هنوز رهایت نمی‌کند.»",
  },
  {
    key: "metro-exodus",
    tabLabel: "Metro Exodus",
    titleFa: "مترو: مهاجرت",
    speaker: "ARTYOM · METRO EXODUS",
    platform: "PC",
    img: "https://farsisaz.com/wp-content/uploads/2026/10/metro-exodus-cover.jpg",
    fallback: "assets/artbooks/05-the-witcher.jpg",
    link: "https://farsisaz.com/product/metro-exodus/",
    en: '"If not us, then who?"',
    fa: "«اگر ما برای آینده نجنگیم، پس چه کسی می‌جنگد؟»",
  },
  {
    key: "asassins-creed-origins",
    tabLabel: "AC Origins",
    titleFa: "فرقه قاتلین: ریشه ها",
    speaker: "BAYEK · ASSASSIN'S CREED ORIGINS",
    platform: "PC",
    img: "https://farsisaz.com/wp-content/uploads/2026/09/assassins-creed-origins-cover.jpeg",
    fallback: "assets/artbooks/03-elden-ring.jpg",
    link: "https://farsisaz.com/product/asassins-creed-origins/",
    en: '"Sleep? I never sleep. I just wait in the shadows."',
    fa: "«خواب؟ من هرگز نمی‌خوابم؛ فقط در میان سایه‌ها منتظر می‌مانم.»",
  },
  {
    key: "ace-combat-8-wings-of-theve",
    tabLabel: "Ace Combat 8",
    titleFa: "نبرد هوایی ۸: بال‌های تِو",
    speaker: "PILOT · ACE COMBAT 8",
    platform: "PC",
    img: "https://farsisaz.com/wp-content/uploads/2026/10/ace-combat-8-cover.jpg",
    fallback: "assets/artbooks/07-ac-valhalla.jpg",
    link: "https://farsisaz.com/product/ace-combat-8-wings-of-theve/",
    en: '"When the sky falls, only one wing can reclaim it."',
    fa: "«وقتی آسمان سقوط می‌کند، فقط یک خلبان می‌تواند دوباره آن را پس بگیرد.»",
  },
];

async function initFarsisazShowcase() {
  const stage = document.querySelector(".farsisaz-stage");
  const tabsWrap = document.getElementById("fs-game-tabs") || document.querySelector(".fs-game-tabs");
  const screenImg = document.getElementById("fs-screen-img");
  const speakerTag = document.getElementById("fs-speaker-tag");
  const platformTag = document.getElementById("fs-platform-tag");
  const quoteEn = document.getElementById("fs-quote-en");
  const quoteFa = document.getElementById("fs-quote-fa");
  const subBox = document.getElementById("fs-subtitle-box");
  if (!stage || !tabsWrap || !screenImg || !subBox) return;

  let activeGames =
    window.__VALHALLA_FARSISAZ__ &&
    Array.isArray(window.__VALHALLA_FARSISAZ__.games) &&
    window.__VALHALLA_FARSISAZ__.games.length
      ? window.__VALHALLA_FARSISAZ__.games
      : FARSISAZ_FALLBACK_GAMES;

  let currentIdx = 0;
  let timerId = null;

  function escapeFsAttr(val) {
    return String(val || "").replace(/"/g, "&quot;");
  }

  function renderTabs(games) {
    activeGames = games;
    const moreLink = tabsWrap.querySelector(".fs-more-games-tab");
    const moreHtml = moreLink
      ? moreLink.outerHTML
      : `<a class="btn btn-hud btn-sm fs-more-games-tab" href="https://farsisaz.com/" target="_blank" rel="noopener noreferrer" title="مشاهده همه بازی‌های فارسی‌سازی‌شده در فارسیساز"><span>+ ده‌ها بازی دیگر… ↗</span></a>`;

    const tabButtonsHtml = games
      .map((game, idx) => {
        const active = idx === 0;
        const safeKey = escapeFsAttr(game.key);
        const label = String(game.tabLabel || game.titleFa || idx + 1)
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
        return `<button type="button" class="btn btn-hud btn-sm fs-game-tab${active ? " is-active" : ""}" role="tab" aria-selected="${active}" data-fs-game="${safeKey}" data-fs-idx="${idx}"><span>${label}</span></button>`;
      })
      .join("");

    tabsWrap.innerHTML = tabButtonsHtml + moreHtml;
    showGame(0);
  }

  function showGame(nextIdx) {
    if (!activeGames.length) return;
    currentIdx = (nextIdx + activeGames.length) % activeGames.length;
    const data = activeGames[currentIdx];
    const tabBtns = tabsWrap.querySelectorAll("[data-fs-game]");
    tabBtns.forEach((btn, idx) => {
      const active = idx === currentIdx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const fallbackSrc =
      data.fallback ||
      FARSISAZ_FALLBACK_GAMES[currentIdx % FARSISAZ_FALLBACK_GAMES.length].fallback;
    screenImg.referrerPolicy = "no-referrer";
    screenImg.dataset.retried = "";
    screenImg.onerror = function () {
      if (this.dataset.retried !== "1") {
        this.dataset.retried = "1";
        this.src = fallbackSrc;
      }
    };
    screenImg.alt = `${data.titleFa || data.tabLabel || "بازی فارسیساز"} — پیش‌نمایش فارسیساز`;
    screenImg.src = data.img || fallbackSrc;

    if (speakerTag) speakerTag.textContent = data.speaker || "";
    if (platformTag) platformTag.textContent = data.platform || "PC · PS4 / PS5";
    if (quoteEn) quoteEn.textContent = data.en || "";
    if (quoteFa) quoteFa.textContent = data.fa || "";
  }

  function startAuto() {
    clearInterval(timerId);
    timerId = setInterval(() => showGame(currentIdx + 1), 5000);
  }

  function stopAuto() {
    clearInterval(timerId);
  }

  tabsWrap.addEventListener("click", (e) => {
    const gameTab = e.target.closest("[data-fs-game]");
    if (!gameTab) return;
    const idx = Number(gameTab.dataset.fsIdx);
    if (!Number.isNaN(idx)) {
      showGame(idx);
      startAuto();
    }
  });

  stage.addEventListener("click", (e) => {
    const modeBtn = e.target.closest("[data-fs-mode]");
    if (!modeBtn) return;
    const isEnOnly = modeBtn.dataset.fsMode === "en";
    subBox.classList.toggle("is-en-only", isEnOnly);
    stage.querySelectorAll("[data-fs-mode]").forEach((btn) => {
      const active = btn === modeBtn;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    startAuto();
  });

  stage.addEventListener("mouseenter", stopAuto);
  stage.addEventListener("mouseleave", startAuto);
  stage.addEventListener("focusin", stopAuto);
  stage.addEventListener("focusout", (e) => {
    if (!stage.contains(e.relatedTarget)) startAuto();
  });

  renderTabs(activeGames);
  startAuto();

  if (location.protocol !== "file:") {
    const sources = [
      "https://valhalla-bazaar-api.knjhgbtbp9.workers.dev/farsisaz",
      `assets/farsisaz/live-games.json?ts=${Date.now()}`,
    ];
    for (const srcUrl of sources) {
      try {
        const res = await fetch(srcUrl, { cache: "no-store" });
        if (!res.ok) continue;
        const payload = await res.json();
        if (Array.isArray(payload.games) && payload.games.length) {
          const sameAll =
            payload.games.length === activeGames.length &&
            payload.games[0]?.img === activeGames[0]?.img &&
            payload.games[0]?.key === activeGames[0]?.key;
          if (!sameAll) {
            renderTabs(payload.games.slice(0, 5));
            startAuto();
          }
          break;
        }
      } catch {
        // Fallback cleanly to next Farsisaz source
      }
    }
  }
}

/* ---------- اسلایدر خودکار بنرهای سینمایی زنده آوا مووی ---------- */
const AVAMOVIE_FALLBACK_SLIDES = [
  { title: "Action & Epic Blockbusters", year: "", imdb: "", genres: ["اکشن", "حماسی"], image: "assets/avamovie/slide-action.jpg", fallback: "assets/avamovie/slide-action.jpg", link: "https://avamovie.shop/" },
  { title: "Crime & Neo-Noir Series", year: "", imdb: "", genres: ["جنایی", "معمایی"], image: "assets/avamovie/slide-thriller.jpg", fallback: "assets/avamovie/slide-thriller.jpg", link: "https://avamovie.shop/" },
  { title: "Sci-Fi & Cosmos Originals", year: "", imdb: "", genres: ["علمی‌تخیلی", "فضایی"], image: "assets/avamovie/slide-scifi.jpg", fallback: "assets/avamovie/slide-scifi.jpg", link: "https://avamovie.shop/" },
  { title: "Historical & Award Drama", year: "", imdb: "", genres: ["درام", "تاریخی"], image: "assets/avamovie/slide-epic.jpg", fallback: "assets/avamovie/slide-epic.jpg", link: "https://avamovie.shop/" },
  { title: "Weekend Cinema Nights", year: "", imdb: "", genres: ["آخر هفته", "فیلم و سریال"], image: "assets/avamovie/slide-drama.jpg", fallback: "assets/avamovie/slide-drama.jpg", link: "https://avamovie.shop/" },
];

async function initAvaMovieBillboard() {
  const billboard = document.getElementById("ava-billboard");
  const slidesWrap = document.getElementById("ava-slides");
  const dotsWrap = document.getElementById("ava-progress-dots");
  const genreLabel = document.getElementById("ava-genre-label");
  const titleLink = document.getElementById("ava-live-title-link");
  if (!billboard || !slidesWrap || !dotsWrap) return;

  let activeSlidesData =
    window.__VALHALLA_AVAMOVIE__ && Array.isArray(window.__VALHALLA_AVAMOVIE__.slides) && window.__VALHALLA_AVAMOVIE__.slides.length
      ? window.__VALHALLA_AVAMOVIE__.slides
      : AVAMOVIE_FALLBACK_SLIDES;

  let currentSlide = 0;
  let timerId = null;

  function formatSlideCaption(slide) {
    const parts = [slide.title];
    if (slide.year) parts.push(`(${slide.year})`);
    if (slide.imdb) parts.push(`★ ${slide.imdb} IMDb`);
    if (Array.isArray(slide.genres) && slide.genres.length) {
      parts.push(slide.genres.slice(0, 2).join(" · "));
    }
    return parts.join(" · ");
  }

  function renderSlides(data) {
    activeSlidesData = data;
    slidesWrap.innerHTML = data
      .map((slide, idx) => {
        const fb = slide.fallback || AVAMOVIE_FALLBACK_SLIDES[idx % AVAMOVIE_FALLBACK_SLIDES.length].image;
        const safeImg = String(slide.image || fb).replace(/"/g, "&quot;");
        const safeFb = String(fb).replace(/"/g, "&quot;");
        const safeTitle = String(slide.title || "AvaMovie").replace(/"/g, "&quot;");
        return `
          <figure class="ava-slide ${idx === 0 ? "is-active" : ""}" data-ava-slide="${idx}">
            <img src="${safeImg}" alt="${safeTitle} — آوا مووی" loading="${idx === 0 ? "eager" : "lazy"}" referrerpolicy="no-referrer" onerror="if(this.dataset.retried!=='1'){this.dataset.retried='1';this.src='${safeFb}';}" />
          </figure>
        `;
      })
      .join("");

    dotsWrap.innerHTML = data
      .map(
        (slide, idx) =>
          `<button type="button" class="ava-dot ${idx === 0 ? "is-active" : ""}" role="tab" aria-selected="${idx === 0}" data-ava-dot="${idx}" aria-label="${String(slide.title || idx + 1).replace(/"/g, "&quot;")}"></button>`
      )
      .join("");

    showSlide(0);
  }

  function showSlide(nextIdx) {
    const slideEls = slidesWrap.querySelectorAll("[data-ava-slide]");
    const dotEls = dotsWrap.querySelectorAll("[data-ava-dot]");
    if (!slideEls.length) return;

    currentSlide = (nextIdx + slideEls.length) % slideEls.length;
    slideEls.forEach((el, idx) => el.classList.toggle("is-active", idx === currentSlide));
    dotEls.forEach((dot, idx) => {
      const active = idx === currentSlide;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });

    const cur = activeSlidesData[currentSlide];
    if (cur) {
      if (genreLabel) genreLabel.textContent = formatSlideCaption(cur);
      if (titleLink) titleLink.href = cur.link || "https://avamovie.shop/";
    }
  }

  function startAuto() {
    clearInterval(timerId);
    timerId = setInterval(() => showSlide(currentSlide + 1), 5000);
  }

  dotsWrap.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-ava-dot]");
    if (!dot) return;
    showSlide(Number(dot.dataset.avaDot));
    startAuto();
  });

  document.getElementById("ava-prev-btn")?.addEventListener("click", () => {
    showSlide(currentSlide - 1);
    startAuto();
  });

  document.getElementById("ava-next-btn")?.addEventListener("click", () => {
    showSlide(currentSlide + 1);
    startAuto();
  });

  billboard.addEventListener("mouseenter", () => clearInterval(timerId));
  billboard.addEventListener("mouseleave", startAuto);

  renderSlides(activeSlidesData);
  startAuto();

  if (location.protocol !== "file:") {
    const sources = [
      "https://valhalla-bazaar-api.knjhgbtbp9.workers.dev/avamovie",
      `assets/avamovie/live-banners.json?ts=${Date.now()}`,
    ];
    for (const srcUrl of sources) {
      try {
        const res = await fetch(srcUrl, { cache: "no-store" });
        if (!res.ok) continue;
        const payload = await res.json();
        if (Array.isArray(payload.slides) && payload.slides.length) {
          const sameAll =
            payload.slides.length === activeSlidesData.length &&
            payload.slides[0]?.image === activeSlidesData[0]?.image &&
            payload.slides[0]?.title === activeSlidesData[0]?.title;
          if (!sameAll) {
            renderSlides(payload.slides);
            startAuto();
          }
          break;
        }
      } catch {
        // Fallback cleanly to next banner source
      }
    }
  }
}

/* ---------- کاوشگر تعاملی قابلیت‌های دستیار هوشمند دسکتاپ (Valhalla Pet) ---------- */
const VALHALLA_PET_FEATURES = {
  "desktop-ui": [
    {
      icon: "💻",
      title: "پشتیبانی بومی macOS و Windows",
      desc: "ساخته‌شده با هسته سبک Tauri و Rust؛ همراه با فعال‌سازی لایسنس اختصاصی و قابلیت اجرای خودکار هم‌زمان با روشن شدن سیستم.",
    },
    {
      icon: "📌",
      title: "حالت روی همه پنجره‌ها (Pin) و مقیاس ۴۵٪–۲۰۰٪",
      desc: "جابه‌جایی آزاد روی کل صفحه، قفل شدن روی پنجره‌های دیگر و تغییر اندازه دقیق از ۴۵ تا ۲۰۰ درصد همراه با رهگیری هوشمند ماوس با حرکت سر.",
    },
    {
      icon: "🫧",
      title: "رابط کاربری Apple Liquid Glass بازشونده",
      desc: "کپسول مینیمال دو دکمه‌ایِ بازشونده با امکان شخصی‌سازی زنده رنگ تم، رنگ قلم و تنظیم شدت شفافیت شیشه متناسب با والپیپر شما.",
    },
    {
      icon: "🎭",
      title: "گفت‌وگوی دوزبانه با ۶ لحن شخصیتی",
      desc: "پشتیبانی کامل از فارسی و انگلیسی با ۶ لحن متنوع: دوستانه، رسمی، ادبی، مسخره‌بازی (طنز)، رباتیک و باستانی (جنگجوی وایکینگی).",
    },
  ],
  "vision-voice": [
    {
      icon: "👁️",
      title: "تحلیل هوشمند صفحه نمایش (Vision AI)",
      desc: "مشاهده و تحلیل فوری محیط بازشده روی صفحه، تشخیص خطاها، توضیح کد یا پنجره فعلی و ارائه راهنمای گام‌به‌گام.",
    },
    {
      icon: "🔤",
      title: "فناوری استخراج متن OCR و TextSniper",
      desc: "خواندن و استخراج دقیق متن از تصاویر، فیلم‌ها، اسلایدها و بخش‌های غیرقابل کپی صفحه بدون نیاز به تایپ مجدد.",
    },
    {
      icon: "🎙️",
      title: "فرمان صوتی و ضبط واقعی فایل صوتی (WAV)",
      desc: "ارسال دستور صوتی مستقیم و همچنین ضبط واقعی صدای میکروفون با کیفیت استاندارد WAV و ذخیره روی دسکتاپ.",
    },
    {
      icon: "📸",
      title: "اسکرین‌شات، اسکرین‌رکورد و دوربین",
      desc: "ثبت آنی اسکرین‌شات روی دسکتاپ، اجرای ابزار بومی ضبط فیلم از صفحه نمایش و دسترسی سریع به عکس‌برداری وب‌کم.",
    },
  ],
  "os-media": [
    {
      icon: "🚀",
      title: "مدیریت برنامه‌ها، پوشه‌ها و سرچ وب",
      desc: "باز یا بسته کردن تکی یا یک‌جای برنامه‌های سیستم، گشودن سریع پوشه‌ها (Downloads، Desktop و …) و جست‌وجو مستقیم در مرورگر.",
    },
    {
      icon: "🎵",
      title: "کنترل مدیا و حالت تمرکز (Focus Mode)",
      desc: "پخش/توقف موسیقی و ویدیو، تغییر و قطع صدای سیستم و روشن یا خاموش کردن حالت عدم مزاحمت (Focus) با یک دستور.",
    },
    {
      icon: "🔥",
      title: "پایش سخت‌افزار و واکنش به فشار سیستم",
      desc: "بررسی لحظه‌ای مصرف CPU، RAM و دما؛ با واکنش زنده نمایشی ربات (انیمیشن آتش و زانو زدن) هنگام داغ شدن یا فشار بالای سیستم.",
    },
    {
      icon: "🌤️",
      title: "هواشناسی زنده و دستورات هوشمند",
      desc: "گزارش دمای لحظه‌ای، رطوبت و وضعیت باد برای موقعیت فعلی یا هر شهر دلخواه مستقیماً از داخل کپسول دستیار.",
    },
  ],
  "orbs-tools": [
    {
      icon: "📤",
      title: "گوی اشتراک‌گذاری سریع Drag & Drop",
      desc: "کشیدن و رها کردن فایل روی گوی شناور بالای سر ربات برای اشتراک‌گذاری آنی و باز شدن پنل ارسال بومی سیستم‌عامل.",
    },
    {
      icon: "📦",
      title: "صندوق موقت ۳ دقیقه‌ای (03:00 Vault)",
      desc: "رها کردن فایل‌ها داخل صندوق زمان‌دار ۳ دقیقه‌ای بالای سر ربات برای نگهداری موقت و جابه‌جایی سریع میان برنامه‌ها.",
    },
    {
      icon: "📋",
      title: "کشوی ۵ کپی اخیر کلیپ‌بورد با دابل‌کلیک",
      desc: "نگهداری خودکار ۵ مورد آخر کپی‌شده در حافظه و بازگردانی یا جای‌گذاری سریع هرکدام تنها با یک دابل‌کلیک.",
    },
    {
      icon: "⏳",
      title: "تایمر، ریماندر زنده و بنر شمارش تولد (🎂)",
      desc: "تنظیم یادآور و تایمر شمارش معکوس زنده بالای دسکتاپ به‌همراه بنر هوشمند شمارش معکوس تاریخ تولد کاربر.",
    },
  ],
  "skins-anims": [
    {
      icon: "🛡️",
      title: "اسکین ۱: نگهبان سایبری والهالا",
      desc: "مجهز به چرخش نیزه گونگنیر، چهره ترمینال کدنویسی هولوگرافیک، گوی انرژی مذاب (Power Surge)، رعد و برق، لیزر چشمی و رقص وایکینگی.",
    },
    {
      icon: "🤖",
      title: "اسکین ۲: ربات جنگجو با گشت‌زنی دسکتاپ",
      desc: "راه رفتن و گشت‌زنی خودکار در طول صفحه نمایش با توقف در لبه‌ها و تعامل هوشمند با کلیک‌های شما.",
    },
    {
      icon: "🕺",
      title: "مجموعه حرکات نمایشی اسکین ۲",
      desc: "شامل پرش نمایشی، احترام نظامی، دست تکان دادن، رقص بریک‌دنس/هیپ‌هاپ و اجرای کمبوهای رزمی روی دسکتاپ.",
    },
    {
      icon: "⚡",
      title: "تغییر آنی اسکین با یک کلیک",
      desc: "سوئیچ لحظه‌ای میان دو مدل سه‌بعدی GLB با حفظ کامل وضعیت گفتگو، ابزارهای بالای سر و تنظیمات شیشه مایع.",
    },
  ],
};

function initValhallaPetShowcase() {
  const grid = document.getElementById("pet-feature-grid");
  const tabsWrap = document.querySelector(".pet-tabs");
  if (!grid || !tabsWrap) return;

  function renderPetFeatures(catKey) {
    const items = VALHALLA_PET_FEATURES[catKey] || VALHALLA_PET_FEATURES["desktop-ui"];
    grid.innerHTML = items
      .map(
        (item) => `
      <div class="pet-feature-card">
        <span class="pet-feature-icon" aria-hidden="true">${item.icon}</span>
        <div class="pet-feature-copy">
          <h4>${item.title}</h4>
          <p>${item.desc}</p>
        </div>
      </div>`
      )
      .join("");
  }

  tabsWrap.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-pet-tab]");
    if (!tab) return;
    document.querySelectorAll("[data-pet-tab]").forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderPetFeatures(tab.dataset.petTab);
  });

  const stage = document.getElementById("pet-banner-stage");
  const videoEl = document.getElementById("valhalla-pet-video");
  const playBtn = document.getElementById("pet-play-btn");
  const exitBtn = document.getElementById("pet-exit-video-btn");

  if (stage && videoEl) {
    playBtn?.addEventListener("click", () => {
      stage.classList.add("is-playing");
      videoEl.play().catch(() => {});
    });

    exitBtn?.addEventListener("click", () => {
      videoEl.pause();
      stage.classList.remove("is-playing");
    });

    videoEl.addEventListener("ended", () => {
      stage.classList.remove("is-playing");
    });
  }

  renderPetFeatures("desktop-ui");
}

/* ---------- مدیریت تصویر تمام‌صفحه اودین هنگام لود و بازگشت خودکار پس از لود ویدیو ---------- */
function initHeroLoadingBackdrop() {
  const heroVideo = document.getElementById("hero-video");
  if (!heroVideo) {
    document.body.classList.add("is-hero-loaded");
    return;
  }

  let finished = false;
  const markLoaded = () => {
    if (finished) return;
    finished = true;
    document.body.classList.add("is-hero-loaded");
  };

  if (heroVideo.readyState >= 3) {
    markLoaded();
    return;
  }

  ["playing", "canplaythrough", "canplay"].forEach((evt) => {
    heroVideo.addEventListener(evt, markLoaded, { once: true });
  });

  heroVideo.addEventListener("error", () => setTimeout(markLoaded, 1200), { once: true });
  setTimeout(markLoaded, 9000);
}

/* ---------- همگام‌سازی ویترین صفحه اصلی Valhalla Forge با قیمت‌های زنده ---------- */
function initForgeHomeWidget() {
  const data = window.__VALHALLA_FORGE_PRICES__;
  if (!data) return;

  const pillEl = document.getElementById("forge-home-live-pill");
  const countEl = document.getElementById("forge-home-count-stat");
  const rateEl = document.getElementById("forge-home-rate-stat");

  if (pillEl && data.liveAverageItems) {
    pillEl.textContent = `قیمت تقریبی · ${Number(data.liveAverageItems).toLocaleString("fa-IR")} قطعه با میانگین زنده بازار`;
  }
  if (countEl && data.totalItems) {
    countEl.textContent = `${Number(data.totalItems).toLocaleString("fa-IR")} قطعه اصلی و جانبی`;
  }
  if (rateEl && data.usdToToman) {
    rateEl.textContent = `مرجع دلار ${Number(data.usdToToman).toLocaleString("fa-IR")} ت + فروشگاه‌های ایران`;
  }
}

/* ---------- راه‌اندازی اولیه ---------- */
function initValhallaApp() {
  initNightSkyCanvas();
  initHeroLoadingBackdrop();
  initForgeHomeWidget();
  syncPodcastPlayerTheme();
  initArtbooksGallery();
  initValhallaPetShowcase();
  initFarsisazShowcase();
  initAvaMovieBillboard();
  updateAcademyDisplay();
  buildSearchIndex();
  initMotionEffects();
  initSideDockSpy();

  const searchInput = document.getElementById("site-search-input");
  searchInput?.addEventListener("input", (e) => {
    renderSearchResults(e.target.value);
  });

  searchInput?.addEventListener("keydown", (e) => {
    const items = Array.from(document.querySelectorAll(".search-result"));
    if (e.key === "Escape") {
      toggleQuickSearch(false);
      return;
    }
    if (!items.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeSearchIdx = (activeSearchIdx + 1) % items.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeSearchIdx = (activeSearchIdx - 1 + items.length) % items.length;
    } else if (e.key === "Enter" && activeSearchIdx >= 0) {
      e.preventDefault();
      navigateToSearchResult(items[activeSearchIdx]);
      return;
    } else {
      return;
    }

    items.forEach((btn, idx) => {
      btn.setAttribute("aria-selected", String(idx === activeSearchIdx));
      if (idx === activeSearchIdx) btn.scrollIntoView({ block: "nearest" });
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleQuickSearch(false);
      closeArtbookModal();
      closeCartDrawer();
      const modal = document.getElementById("valhalla-3d-modal");
      if (modal && !modal.hidden) {
        document.getElementById("v3d-modal-close")?.click();
      } else {
        window.__valhallaToggleChat?.(false);
      }
    }
  });

  renderVpnGuidePanel();
  if (window.location.hash === "#vpn-guide") {
    switchSiteView("vpn-guide");
  }
}

window.addEventListener("hashchange", () => {
  if (window.location.hash === "#vpn-guide") {
    switchSiteView("vpn-guide");
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initValhallaApp);
} else {
  initValhallaApp();
}
