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
  html, body, .vp-container {
    font-family: "Vazirmatn", system-ui, -apple-system, sans-serif !important;
    background: transparent !important;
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

  const syncEmbeddedPodcastTheme = () => {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      const docRoot = doc?.documentElement;
      if (!docRoot) return;

      const siteRoot = document.documentElement;
      const siteStyles = window.getComputedStyle(siteRoot);
      docRoot.dataset.theme = siteRoot.dataset.theme || "dark";
      docRoot.style.colorScheme = docRoot.dataset.theme;
      [
        ["--accent", "--vp-accent"],
        ["--accent-hover", "--vp-accent-hover"],
        ["--accent-bright", "--vp-accent-bright"],
        ["--accent-text", "--vp-accent-text"],
        ["--on-accent", "--vp-on-accent"],
        ["--accent-surface", "--vp-accent-surface"],
        ["--accent-border", "--vp-accent-border"],
      ].forEach(([siteToken, playerToken]) => {
        const value = siteStyles.getPropertyValue(siteToken).trim();
        if (value) docRoot.style.setProperty(playerToken, value);
      });
    } catch {
      // Keep the player usable if the frame is ever served cross-origin.
    }
  };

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
      syncEmbeddedPodcastTheme();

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
  const themeObserver = new MutationObserver(syncEmbeddedPodcastTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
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
    id: "sortdesk",
    title: "SortDesk v1.1.0 — تم Prism Liquid Glass، مرتب‌سازی هوشمند فایل‌های ویندوز (رایگان)",
    desc: "نسخه 1.1.0 نصبی و پرتابل · تم شیشه مایع Prism با ۵ والپیپر + پس‌زمینه دلخواه، آپدیت خودکار، حذف تکراری‌ها SHA-256، رنگ و ایموجی پوشه‌ها",
    haystack: "sortdesk سورت دسک مرتب سازی فایل ویندوز رایگان downloads تکراری sha-256 پرتابل نصبی رنگ ایموجی پوشه windows storage analyzer auto-watch undo redo prism پریزم liquid glass لیکوئید گلس والپیپر پس زمینه آپدیت خودکار updater system tray 1.1.0",
    inVpnView: false
  });

  searchIndex.push({
    id: "hapticore",
    title: "HaptiCore v1.1.0 — تم Prism Liquid Glass، کنترلرهای PS5، PS4 و Xbox (رایگان)",
    desc: "نسخه 1.1.0 نصبی و پرتابل · تم جدید Prism با ۷ والپیپر اختصاصی + تصویر دلخواه، آپدیت خودکار، ۱۰۰٪ آفلاین، تریگر تطبیقی، هپتیک HD و ژیروسکوپ AHRS",
    haystack: "hapticore هپتی کور کنترلر دسته بازی ps5 dualsense edge ps4 dualshock xbox usb بلوتوث آفلاین رایگان استیم prism پریزم لیکوئید گلس liquid glass والپیپر پس زمینه آپدیت خودکار updater adaptive trigger تریگر تطبیقی هپتیک hd ژیروسکوپ gyro quaternion ahrs تاچ پد ریمپ ماکرو ددزون vigembus hidhide system tray astromhgn 1.1.0",
    inVpnView: false
  });

  searchIndex.push({
    id: "iryx",
    title: "Iryx Studio v1.0.0 — کالیبراسیون نمایشگر (SDR/HDR) و بهینه‌سازی سیستم (رایگان)",
    desc: "نسخه 1.0.0 نصبی و پرتابل · حالت کریتور D65، گیمر OLED-Pop + FPS، پشتیبانی بومی MHC2، سوئیچ خودکار، پشتیبان اصلی و کلید Reset اضطراری",
    haystack: "iryx iryx studio ایریکس کالیبراسیون مانیتور نمایشگر رنگ hdr sdr mhc2 icc edid d65 creator کریتور gamer گیمر oled-pop contrast کنتراست fps nvidia nvapi amd intel auto-switch سوئیچ خودکار reset backup پشتیبان فارسی انگلیسی rtl astromhgn valhalla",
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
    if (!window.__VALHALLA_BAZAAR__ && typeof window.__ensureValhallaBazaar === "function") {
      window.__ensureValhallaBazaar().then((loaded) => {
        if (loaded) {
          buildSearchIndex();
          if (!panel.hidden) renderSearchResults(input?.value || "");
        }
      });
    }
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

/* ---------- پس‌زمینه واقعی آسمان شب، شفق قطبی حجمی (WebGL) و ذرات آتش با جریان گردابی ---------- */
function initNightSkyCanvas() {
  const skyCanvas = document.getElementById("valhalla-night-sky");
  if (!skyCanvas) return;

  let emberCanvas = document.getElementById("valhalla-night-embers");
  if (!emberCanvas) {
    emberCanvas = document.createElement("canvas");
    emberCanvas.id = "valhalla-night-embers";
    emberCanvas.className = "valhalla-night-sky valhalla-night-embers";
    emberCanvas.setAttribute("aria-hidden", "true");
    skyCanvas.parentNode?.insertBefore(emberCanvas, skyCanvas.nextSibling);
  }
  const eCtx = emberCanvas.getContext("2d");

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const isLightMode = () => document.documentElement.getAttribute("data-theme") === "light";

  // 1. راه‌اندازی شیدر WebGL برای شفق قطبی حجمی واقعی + ستاره‌های چشمک‌زن
  const gl =
    skyCanvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }) ||
    skyCanvas.getContext("experimental-webgl", { alpha: false, antialias: false, depth: false });

  let glProg = null;
  let glResLoc = null;
  let glTimeLoc = null;
  let glWeightsLoc = null;

  if (gl) {
    const vertSrc = `
      attribute vec2 aPos;
      void main() {
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;
    const fragSrc = `
      precision highp float;
      uniform vec2 uRes;
      uniform float uTime;
      uniform vec3 uWeights;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash12(i);
        float b = hash12(i + vec2(1.0, 0.0));
        float c = hash12(i + vec2(0.0, 1.0));
        float d = hash12(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = m * p * 2.03;
          a *= 0.5;
        }
        return v;
      }

      // پرده شفق طبیعی با تاخوردگی ابریشمی، لبه‌های لطیف موج‌دار و پرتوهای عمودی محوشونده
      vec4 auroraCurtain(vec2 uv, float xStart, float xEnd, float yStart, float yEnd, float waveAmp, float scaleX, float speed, float timeVal, float phase, float heightScale, vec2 zenith, float featherBoost) {
        float nx = clamp((uv.x - xStart) / max(0.01, xEnd - xStart), 0.0, 1.0);
        float endMask = smoothstep(0.0, 0.22, uv.x - xStart) * smoothstep(0.0, 0.24, xEnd - uv.x);
        if (endMask <= 0.001) return vec4(0.0);

        // همگرایی طبیعی خطوط میدان مغناطیسی به سمت اوج آسمان
        float shearX = uv.x + max(0.0, uv.y - yStart) * (zenith.x - uv.x) * 0.44;

        // پیچش چندمقیاسی نرم و ارگانیک با عمق S شکل طبیعی (بدون لبه صاف خط‌کش‌مانند)
        float nBroad = fbm(vec2(uv.x * scaleX + timeVal * speed, phase + timeVal * 0.014)) - 0.5;
        float nMid   = fbm(vec2(uv.x * scaleX * 2.2 - timeVal * speed * 1.25, phase * 1.7 + timeVal * 0.022)) - 0.5;
        float nSoft  = vnoise(vec2(uv.x * scaleX * 4.5 + timeVal * speed * 1.5, phase * 2.9 - timeVal * 0.026)) - 0.5;

        float arch = mix(yStart, yEnd, smoothstep(0.0, 1.0, nx)) + 0.048 * sin(nx * 5.2 + phase);
        float spineY = arch + nBroad * waveAmp + nMid * (waveAmp * 0.46) + nSoft * (waveAmp * 0.14);

        // ضخامت و گره‌خوردگی موضعی نور هنگام چرخش پرده در پرسپکتیو
        float slopeEst = abs(nMid) * 1.5 + abs(nSoft) * 0.65;
        float foldPinch = 0.85 + clamp(slopeEst * 1.25, 0.0, 1.15);

        float dy = uv.y - spineY;
        if (dy < -0.16 || dy > 0.58 * heightScale + 0.14) return vec4(0.0);

        float rX = shearX + nMid * 0.075;

        // اشعه‌های ابریشمی عمودی با لبه‌های لطیف جوی
        float rayBroad = fbm(vec2(rX * 15.0 + timeVal * 0.028, phase + dy * 0.22 - timeVal * 0.020));
        float rayMed   = pow(clamp(vnoise(vec2(rX * 50.0 - timeVal * 0.046, phase * 1.4 + dy * 0.16 - timeVal * 0.028)), 0.0, 1.0), 1.25);
        float rayFine  = vnoise(vec2(rX * 108.0 + timeVal * 0.062, phase * 2.3 + dy * 0.10 - timeVal * 0.032));
        float pillars  = smoothstep(0.18, 0.88, rayBroad * 0.48 + rayMed * 0.36 + rayFine * 0.16);

        // ارتفاع متغیر پرتوها و لبه‌ی پایینی مه آلود-درخشان
        float rayHeight = (0.10 + 0.17 * fbm(vec2(rX * 4.5 - timeVal * 0.020, phase + 4.1))) * heightScale;
        float lowerFeather = 0.018 + 0.015 * (1.0 - rayBroad) + featherBoost * 0.038;

        float sharpCutBelow = smoothstep(-lowerFeather * 1.85, lowerFeather * 0.90, dy);
        float rimGlow = exp(-dy * dy / (0.00034 + 0.00030 * (1.0 - rayBroad) + featherBoost * 0.0014)) * smoothstep(-0.045, 0.012, dy);
        float plume = sharpCutBelow * exp(-max(0.0, dy) / rayHeight);

        // شکست‌های طبیعی و محو/روشن‌شدن امواج در طول پرده
        float travelWave = smoothstep(0.18, 0.86, fbm(vec2(rX * 2.5 + timeVal * 0.040, phase + 8.3)));

        float structure = plume * (0.24 + 1.12 * pillars) + rimGlow * (0.22 + 0.62 * rayBroad) * (0.35 + 0.65 * travelWave);
        float intensity = endMask * foldPinch * (0.18 + 0.92 * travelWave) * structure;
        float altT = clamp(dy / max(0.05, rayHeight * 1.16), 0.0, 1.0);

        return vec4(intensity, altT, travelWave, rX);
      }

      // ترکیب نامحسوس و طبیعی هر سه حالت شفق با وزن مکانی wLoc
      vec3 evalAuroraPalette(float altT, float uvx, float travelW, float timeVal, float curtainIdx, vec3 wLoc) {
        float tc = timeVal * 0.032;
        float sGreenCyan = 0.5 + 0.5 * sin(tc + uvx * 1.3);
        float sCyanBlue  = 0.5 + 0.5 * cos(tc * 0.73 + 1.1 + uvx * 0.8);
        float sViolet    = smoothstep(0.28, 0.90, 0.5 + 0.5 * sin(tc * 0.52 + 2.4));

        // حالت ۰: سبز زمردی <-> فیروزه‌ای <-> آبی قطبی <-> زمزمه بنفش
        vec3 rim0  = mix(vec3(0.10, 0.98, 0.54), vec3(0.06, 0.92, 0.78), sGreenCyan);
        vec3 mid0  = mix(vec3(0.05, 0.80, 0.78), vec3(0.10, 0.70, 0.98), sCyanBlue);
        vec3 high0 = mix(vec3(0.12, 0.42, 0.92), vec3(0.48, 0.22, 0.92), sViolet * 0.86);
        vec3 col0  = mix(rim0, mid0, smoothstep(0.03, 0.48, altT));
        col0 = mix(col0, high0, smoothstep(0.42, 0.98, altT) * (0.45 + 0.50 * sViolet));

        // حالت ۱ (طوفان خورشیدی): سبز لیمویی-طلایی در پایین -> سرخابی/قرمز در میانه -> هاله سبز بالا-چپ
        float stormShift = 0.5 + 0.5 * sin(tc * 0.8 + uvx * 2.1);
        vec3 rim1  = mix(vec3(0.62, 1.00, 0.16), vec3(0.32, 0.98, 0.44), smoothstep(0.35, 0.88, uvx));
        vec3 mid1  = mix(vec3(0.92, 0.15, 0.46), vec3(0.98, 0.34, 0.60), travelW * 0.65);
        vec3 high1 = mix(vec3(0.14, 0.90, 0.58), vec3(0.16, 0.72, 0.76), stormShift);
        vec3 col1  = mix(rim1, mid1, smoothstep(0.08, 0.40, altT));
        col1 = mix(col1, high1, smoothstep(0.60, 0.95, altT));
        if (curtainIdx > 1.5) {
          col1 = mix(col1, vec3(0.22, 0.96, 0.56), smoothstep(0.65, 0.12, uvx) * 0.72);
        }

        // حالت ۲ (قطبی دوطیف): بال چپ بنفش/صورتی تابان و بال راست سبز زمردی روی سرمه‌ای شب
        float wingMix = smoothstep(0.24, 0.68, uvx + (altT - 0.30) * 0.08);
        vec3 leftFoot = vec3(0.38, 1.00, 0.48);
        vec3 leftMid  = mix(vec3(0.76, 0.20, 0.98), vec3(0.98, 0.36, 0.64), smoothstep(0.16, 0.54, uvx));
        vec3 leftCol  = mix(leftFoot, leftMid, smoothstep(0.06, 0.32, altT));
        leftCol = mix(leftCol, vec3(0.56, 0.18, 0.94), smoothstep(0.68, 1.0, altT) * 0.78);

        vec3 rightCol = mix(vec3(0.22, 1.00, 0.46), vec3(0.24, 0.90, 0.68), smoothstep(0.15, 0.88, altT));
        vec3 col2 = mix(leftCol, rightCol, wingMix);

        return col0 * wLoc.x + col1 * wLoc.y + col2 * wLoc.z;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / uRes.xy;

        // جبهه موج طبیعی: هنگام تغییر تدریجی حالت، بخش‌های مختلف آسمان با اختلاف فاز خیلی نامحسوس رنگ عوض می‌کنند
        float stormLag = fbm(vec2(uv.x * 1.35 - uTime * 0.007, uv.y * 0.85 + 3.7)) - 0.5;
        vec3 wBias = uWeights * (1.0 - uWeights) * (stormLag * 2.2);
        vec3 wRaw = max(vec3(0.0), uWeights + wBias);
        vec3 wLoc = wRaw / max(0.001, wRaw.x + wRaw.y + wRaw.z);

        // آسمان شب بسیار عمیق با ته‌رنگ بسیار ملایم و پیوسته
        vec3 skyTop0 = vec3(0.004, 0.012, 0.025);
        vec3 skyTop1 = vec3(0.007, 0.026, 0.024);
        vec3 skyTop2 = vec3(0.010, 0.022, 0.062);
        vec3 skyTop  = skyTop0 * wLoc.x + skyTop1 * wLoc.y + skyTop2 * wLoc.z;
        vec3 col = mix(vec3(0.001, 0.002, 0.004), skyTop, smoothstep(0.32, 0.98, uv.y));

        // تغییر بسیار جزئی و نرم در زاویه همگرایی و ارتفاع طبیعی پرده‌ها
        vec2 zenith = mix(mix(vec2(0.56, 1.42), vec2(0.40, 1.50), wLoc.y), vec2(0.46, 1.46), wLoc.z);
        float fBoost = wLoc.y * 0.72 + wLoc.z * 0.58;
        float driftB = sin(uTime * 0.011) * 0.025;

        // ۱. پرده اصلی
        float r1xS  = wLoc.x * 0.03 + wLoc.y * -0.02 + wLoc.z * 0.16;
        float r1xE  = wLoc.x * 0.97 + wLoc.y * 1.04 + wLoc.z * 1.05;
        float r1yS  = 0.62 + driftB - 0.12 * wLoc.y - 0.10 * wLoc.z;
        float r1yE  = 0.78 - driftB * 0.6 - 0.14 * wLoc.y - 0.04 * wLoc.z;
        float r1Amp = 0.13 - 0.045 * wLoc.y - 0.02 * wLoc.z;
        float r1H   = 1.25 + 0.62 * wLoc.y + 0.42 * wLoc.z;
        vec4 r1 = auroraCurtain(uv, r1xS, r1xE, r1yS, r1yE, r1Amp, 2.35, 0.016, uTime, 2.2, r1H, zenith, fBoost);
        vec3 col1 = evalAuroraPalette(r1.y, uv.x, r1.z, uTime, 1.0, wLoc);

        // ۲. پرده دوم
        float r2xS  = 0.12 - 0.14 * wLoc.y;
        float r2xE  = 0.94 - 0.14 * wLoc.y - 0.10 * wLoc.z;
        float r2yS  = 0.72 - 0.10 * wLoc.y - 0.16 * wLoc.z;
        float r2yE  = 0.88 - 0.12 * wLoc.y - 0.14 * wLoc.z;
        float r2Amp = 0.11 - 0.025 * wLoc.y;
        float r2H   = 1.12 + 0.48 * (wLoc.y + wLoc.z);
        vec4 r2 = auroraCurtain(uv, r2xS, r2xE, r2yS, r2yE, r2Amp, 2.70, -0.014, uTime, 6.4, r2H, zenith, fBoost + wLoc.y * 0.25);
        vec3 col2 = evalAuroraPalette(mix(r2.y, 1.0, 0.18), uv.x, r2.z, uTime + 4.0, 2.0, wLoc);

        // ۳. پرده سوم
        float r3xS  = 0.02 + 0.30 * wLoc.y - 0.06 * wLoc.z;
        float r3xE  = 0.62 + 0.38 * wLoc.y + 0.08 * wLoc.z;
        float r3yS  = 0.68 - 0.14 * wLoc.y - 0.18 * wLoc.z;
        float r3yE  = 0.80 - 0.08 * wLoc.y - 0.02 * wLoc.z;
        float r3Amp = 0.095 - 0.015 * wLoc.y;
        float r3H   = 1.05 + 0.40 * wLoc.y + 0.95 * wLoc.z;
        vec4 r3 = auroraCurtain(uv, r3xS, r3xE, r3yS, r3yE, r3Amp, 2.15, 0.012, uTime, 9.6, r3H, zenith, fBoost + wLoc.z * 0.25);
        vec3 col3 = evalAuroraPalette(mix(r3.y, 0.8, 0.15), uv.x, r3.z, uTime + 8.0, 3.0, wLoc);

        // پخش نور جوی نرم در بخش فعال آسمان
        float haloN = fbm(vec2(uv.x * 1.9 + uTime * 0.008, uv.y * 1.9));
        float haloMask = smoothstep(0.32, 0.76, uv.y) * smoothstep(1.04, 0.62, uv.y) * smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.70, uv.x);
        vec3 haloCol = evalAuroraPalette(0.40, uv.x, 0.5, uTime, 1.0, wLoc);
        col += haloCol * haloMask * haloN * (0.09 + 0.08 * (wLoc.y + wLoc.z));

        col += col1 * r1.x * (0.74 - 0.06 * wLoc.z);
        col += col2 * r2.x * (0.58 - 0.12 * (wLoc.y + wLoc.z));
        col += col3 * r3.x * (0.36 + 0.32 * wLoc.z + 0.12 * wLoc.y);

        col = col / (1.0 + col * 0.52);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compileShader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vertSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
    if (vs && fs) {
      glProg = gl.createProgram();
      gl.attachShader(glProg, vs);
      gl.attachShader(glProg, fs);
      gl.linkProgram(glProg);
      if (gl.getProgramParameter(glProg, gl.LINK_STATUS)) {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(glProg, "aPos");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        glResLoc = gl.getUniformLocation(glProg, "uRes");
        glTimeLoc = gl.getUniformLocation(glProg, "uTime");
        glWeightsLoc = gl.getUniformLocation(glProg, "uWeights");
      } else {
        glProg = null;
      }
    }
  }

  // Fallback Canvas2D ساده فقط در صورت نبودن WebGL
  const s2d = !glProg ? skyCanvas.getContext("2d") : null;

  // 2. میدان نویز گردابی ۲بعدی برای حرکت واقعی ذرات آتش و رشته‌های بخار
  function hashNoise(ix, iy) {
    const h = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
    return h - Math.floor(h);
  }

  function valueNoise2D(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hashNoise(ix, iy);
    const b = hashNoise(ix + 1, iy);
    const c = hashNoise(ix, iy + 1);
    const d = hashNoise(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function curlFlow(px, py, t) {
    const sc1 = 0.0023;
    const sc2 = 0.0082;
    const eps = 0.05;

    const x1 = px * sc1;
    const y1 = py * sc1 + t * 0.14;
    const x2 = px * sc2 + 11.7;
    const y2 = py * sc2 + t * 0.28;

    const p1 = valueNoise2D(x1, y1 + eps) + 0.42 * valueNoise2D(x2, y2 + eps);
    const p2 = valueNoise2D(x1, y1 - eps) + 0.42 * valueNoise2D(x2, y2 - eps);
    const p3 = valueNoise2D(x1 + eps, y1) + 0.42 * valueNoise2D(x2 + eps, y2);
    const p4 = valueNoise2D(x1 - eps, y1) + 0.42 * valueNoise2D(x2 - eps, y2);

    const drift = Math.sin(t * 0.24 + py * 0.0028) * 12;
    return {
      vx: ((p1 - p2) / (2 * eps)) * 56 + drift,
      vy: -((p3 - p4) / (2 * eps)) * 34,
    };
  }

  let width = 0;
  let height = 0;
  let eDpr = 1;
  let rafId = 0;
  let running = false;
  let stars = [];
  let embers = [];
  let embersWisps = [];
  let snowflakes = [];
  let lastTs = 0;
  let simTime = 0;

  // کنترل‌گر تغییر نامحسوس، تدریجی و کاملاً طبیعی بین ۳ حالت شفق قطبی (۲۴ تا ۴۰ ثانیه ماندگاری، ۲۴ تا ۳۸ ثانیه گذار نامحسوس)
  const auroraState = {
    curMode: Math.floor(Math.random() * 3),
    nextMode: 0,
    phase: "hold",
    elapsed: 0,
    duration: 24 + Math.random() * 16,
    weights: [0, 0, 0],
    manualOverride: null,
  };
  auroraState.nextMode = (auroraState.curMode + 1 + Math.floor(Math.random() * 2)) % 3;
  auroraState.weights[auroraState.curMode] = 1;

  function quinticSmooth(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * c * (c * (c * 6 - 15) + 10);
  }

  function advanceAuroraState(dt) {
    if (auroraState.manualOverride !== null) {
      auroraState.weights = [0, 0, 0];
      auroraState.weights[auroraState.manualOverride] = 1;
      return;
    }

    auroraState.elapsed += dt;
    if (auroraState.phase === "hold") {
      auroraState.weights = [0, 0, 0];
      auroraState.weights[auroraState.curMode] = 1;
      if (auroraState.elapsed >= auroraState.duration) {
        auroraState.phase = "fade";
        auroraState.elapsed = 0;
        auroraState.duration = 24 + Math.random() * 14;
      }
    } else {
      const blend = quinticSmooth(auroraState.elapsed / Math.max(0.1, auroraState.duration));
      auroraState.weights = [0, 0, 0];
      auroraState.weights[auroraState.curMode] = 1 - blend;
      auroraState.weights[auroraState.nextMode] = blend;
      if (auroraState.elapsed >= auroraState.duration) {
        auroraState.curMode = auroraState.nextMode;
        auroraState.nextMode = (auroraState.curMode + 1 + Math.floor(Math.random() * 2)) % 3;
        auroraState.phase = "hold";
        auroraState.elapsed = 0;
        auroraState.duration = 24 + Math.random() * 16;
        auroraState.weights = [0, 0, 0];
        auroraState.weights[auroraState.curMode] = 1;
      }
    }
  }

  function buildStars() {
    const count = Math.max(260, Math.min(420, Math.round((width * height) / 3400)));
    stars = Array.from({ length: count }, () => {
      const tier = Math.random();
      const bright = tier < 0.03;
      const mid = !bright && tier < 0.32;
      return {
        x: Math.random() * width,
        y: Math.pow(Math.random(), 1.38) * height * 0.84,
        r: bright ? 1.05 + Math.random() * 0.35 : mid ? 0.70 + Math.random() * 0.36 : 0.40 + Math.random() * 0.34,
        baseA: bright ? 0.82 + Math.random() * 0.18 : mid ? 0.54 + Math.random() * 0.34 : 0.32 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
        phase2: Math.random() * Math.PI * 2,
        spd: 0.45 + Math.random() * 1.35,
        spd2: 1.1 + Math.random() * 1.9,
        hue: Math.random() < 0.28 ? 202 : Math.random() < 0.55 ? 176 : 216,
        glint: bright,
      };
    });
  }

  function spawnEmber(prewarm = false) {
    const vaporHues = [152, 174, 196]; // سبز زمردی، فیروزه‌ای، آبی روشن
    const startY = prewarm
      ? height * (0.48 + Math.pow(Math.random(), 0.72) * 0.53)
      : height * (0.91 + Math.random() * 0.11);
    const initAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.35;
    const initSpd = 14 + Math.random() * 28;
    const x = Math.random() * width;
    const maxLife = 3.2 + Math.random() * 4.8;
    return {
      x,
      y: startY,
      vx: Math.cos(initAngle) * initSpd,
      vy: Math.sin(initAngle) * initSpd,
      buoyancy: 12 + Math.random() * 24,
      flutterAmp: 14 + Math.random() * 28,
      flutterFreq: 1.6 + Math.random() * 3.1,
      radius: 0.52 + Math.pow(Math.random(), 1.4) * 0.90,
      stretch: 0.75 + Math.random() * 0.70,
      seed: Math.random() * 100,
      flickFreq: 6.5 + Math.random() * 10.5,
      tumbleFreq: 2.0 + Math.random() * 4.2,
      life: prewarm ? Math.random() * maxLife * 0.55 : 0,
      maxLife,
      vaporHue: vaporHues[Math.floor(Math.random() * vaporHues.length)],
      wispTimer: Math.random() * 0.05,
      trail: [{ x, y: startY }],
    };
  }

  function advanceParticles(dt, tSec, allowWisps = true) {
    for (let i = embersWisps.length - 1; i >= 0; i--) {
      const w = embersWisps[i];
      w.life += dt;
      if (w.life >= w.maxLife) {
        embersWisps.splice(i, 1);
        continue;
      }
      const flow = curlFlow(w.x, w.y, tSec);
      w.vx += (flow.vx * 0.78 - w.vx) * dt * 2.5;
      w.vy += (flow.vy * 0.65 - 8.5 - w.vy) * dt * 2.2;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
    }

    for (let i = 0; i < embers.length; i++) {
      const em = embers[i];
      em.life += dt;
      const frac = em.life / em.maxLife;

      if (frac >= 1 || em.y < height * 0.30 || em.x < -36 || em.x > width + 36) {
        if (allowWisps && embersWisps.length < 240) {
          embersWisps.push({
            x: em.x,
            y: em.y,
            vx: em.vx * 0.35 + (Math.random() - 0.5) * 8,
            vy: em.vy * 0.30 - 4,
            r0: 0.9,
            rGrow: 2.8,
            alpha: 0.19,
            hue: em.vaporHue,
            life: 0,
            maxLife: 0.95 + Math.random() * 0.55,
          });
        }
        embers[i] = spawnEmber(false);
        continue;
      }

      // جریان گردابی چندمقیاسی + بال‌بال‌زدن آیرودینامیک خاکستر سبک در هوا
      const flow = curlFlow(em.x, em.y, tSec);
      const coolFactor = Math.max(0.18, 1 - frac * 0.76);
      const flutter = Math.sin(tSec * em.flutterFreq + em.seed) * em.flutterAmp;
      const targetVx = flow.vx + flutter;
      const targetVy = -em.buoyancy * coolFactor + flow.vy * 0.82;

      em.vx += (targetVx - em.vx) * dt * 2.3;
      em.vy += (targetVy - em.vy) * dt * 1.9;
      em.x += em.vx * dt;
      em.y += em.vy * dt;

      // ثبت مسیر واقعی برای دنباله بسیار ریز و ابریشمی بخار سبز/آبی/فیروزه‌ای
      const head = em.trail[0];
      if (!head || Math.hypot(em.x - head.x, em.y - head.y) >= 1.5) {
        em.trail.unshift({ x: em.x, y: em.y });
        if (em.trail.length > 9) em.trail.pop();
      }
      for (let k = 1; k < em.trail.length; k++) {
        const tf = curlFlow(em.trail[k].x, em.trail[k].y, tSec);
        em.trail[k].x += tf.vx * dt * 0.32;
        em.trail[k].y += (tf.vy * 0.25 - 2.6) * dt;
      }

      // ذرات بخار و دود بسیار ریز اطراف و پشت ذره در حال سوختن و خاموش‌شدن
      em.wispTimer -= dt;
      if (allowWisps && em.wispTimer <= 0 && frac > 0.14 && embersWisps.length < 240) {
        em.wispTimer = 0.055 + Math.random() * 0.075;
        const burnPeak = frac > 0.52 ? 1.35 : 0.85;
        embersWisps.push({
          x: em.x + (Math.random() - 0.5) * 3.8,
          y: em.y + (Math.random() - 0.5) * 3.8,
          vx: em.vx * 0.22 + (Math.random() - 0.5) * 11,
          vy: em.vy * 0.22 - 2.5,
          r0: 0.7 + Math.random() * 0.55,
          rGrow: 1.9 + Math.random() * 2.1,
          alpha: (0.11 + Math.random() * 0.10) * burnPeak,
          hue: em.vaporHue + (Math.random() - 0.5) * 18,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.65,
        });
      }
    }
  }

  function spawnSnowflake(prewarm = false) {
    const tierRoll = Math.random();
    const kind = tierRoll < 0.18 ? "crystal" : tierRoll < 0.36 ? "frost" : "flake";
    const radius =
      kind === "crystal"
        ? 0.65 + Math.random() * 0.55
        : kind === "frost"
          ? 0.45 + Math.random() * 0.40
          : 1.15 + Math.random() * 1.45;
    const baseFall =
      kind === "frost"
        ? 10 + Math.random() * 8
        : kind === "crystal"
          ? 20 + Math.random() * 12
          : 15 + Math.random() * 13;

    return {
      kind,
      x: Math.random() * width,
      y: prewarm ? Math.random() * height : -(8 + Math.random() * 16),
      vx: 8 + Math.random() * 6,
      vy: baseFall,
      baseFall,
      radius,
      alpha: kind === "frost" ? 0.20 + Math.random() * 0.18 : kind === "crystal" ? 0.42 + Math.random() * 0.30 : 0.24 + Math.random() * 0.24,
      flutterAmp: kind === "frost" ? 3 + Math.random() * 4 : 5 + Math.random() * 7,
      flutterFreq: 0.24 + Math.random() * 0.34,
      glintFreq: 0.55 + Math.random() * 0.95,
      seed: Math.random() * 100,
    };
  }

  function advanceSnow(dt, tSec) {
    const steadyBreeze = 10 + Math.sin(tSec * 0.08) * 5 + Math.cos(tSec * 0.03) * 3;
    for (let i = 0; i < snowflakes.length; i++) {
      const fl = snowflakes[i];
      const flow = curlFlow(fl.x, fl.y, tSec * 0.24);
      const swayPhase = tSec * fl.flutterFreq + fl.seed;
      const flutter = Math.sin(swayPhase) * fl.flutterAmp;

      const targetVx = steadyBreeze * (fl.kind === "frost" ? 0.65 : 1.0) + flow.vx * 0.16 + flutter;
      const targetVy = Math.max(8, fl.baseFall + flow.vy * 0.10);

      fl.vx += (targetVx - fl.vx) * dt * 1.1;
      fl.vy += (targetVy - fl.vy) * dt * 1.2;
      fl.x += fl.vx * dt;
      fl.y += fl.vy * dt;

      if (fl.x < -16) fl.x = width + 16;
      else if (fl.x > width + 16) fl.x = -16;

      if (fl.y > height + 16) {
        snowflakes[i] = spawnSnowflake(false);
      }
    }
  }

  function resize() {
    width = window.innerWidth || 1280;
    height = window.innerHeight || 720;

    // وضوح بالای شفق برای تیزی واقعی پرتوهای عمودی بدون افت نرخ فریم
    skyCanvas.width = Math.max(360, Math.min(1280, Math.round(width * 0.85)));
    skyCanvas.height = Math.max(220, Math.min(720, Math.round(height * 0.85)));
    if (gl) gl.viewport(0, 0, skyCanvas.width, skyCanvas.height);

    eDpr = Math.min(window.devicePixelRatio || 1, 1.85);
    emberCanvas.width = Math.round(width * eDpr);
    emberCanvas.height = Math.round(height * eDpr);
    if (eCtx) eCtx.setTransform(eDpr, 0, 0, eDpr, 0, 0);

    buildStars();
    const emberCount = Math.max(58, Math.min(108, Math.round(width / 14)));
    embers = Array.from({ length: emberCount }, () => spawnEmber(true));
    embersWisps = [];

    const snowCount = Math.max(34, Math.min(54, Math.round(width / 26)));
    snowflakes = Array.from({ length: snowCount }, () => spawnSnowflake(true));

    // پیش‌گرم‌سازی سریع (~۱.۱ ثانیه شبیه‌سازی) تا از اولین فریم دنباله‌های منحنی، بخار و ریزش طبیعی برف شکل گرفته باشند
    simTime = 3.2;
    for (let step = 0; step < 30; step++) {
      simTime += 0.036;
      advanceParticles(0.036, simTime, step >= 10);
      advanceSnow(0.036, simTime);
    }
  }

  function renderLightSnow(nowSec) {
    if (!eCtx) return;
    eCtx.clearRect(0, 0, width, height);

    for (let i = 0; i < snowflakes.length; i++) {
      const fl = snowflakes[i];
      const depthFade = fl.y < 36 ? fl.y / 36 : fl.y > height - 48 ? Math.max(0, (height - fl.y) / 48) : 1;
      const a = fl.alpha * Math.max(0, depthFade);
      if (a <= 0.02) continue;

      if (fl.kind === "crystal") {
        // درخشش بسیار ریز و ملایم ذره یخ در نور روز (بدون خطوط ضربدری مصنوعی)
        const glint = 0.30 + 0.70 * Math.pow(0.5 + 0.5 * Math.sin(nowSec * fl.glintFreq + fl.seed), 5);
        const cg = Math.min(1, a * glint * 1.15);
        if (cg <= 0.04) continue;
        const bloom = fl.radius * 3.0;
        const g = eCtx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, bloom);
        g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, cg * 1.35).toFixed(3)})`);
        g.addColorStop(0.32, `rgba(116, 174, 202, ${(cg * 0.56).toFixed(3)})`);
        g.addColorStop(1, "rgba(116, 174, 202, 0)");
        eCtx.fillStyle = g;
        eCtx.beginPath();
        eCtx.arc(fl.x, fl.y, bloom, 0, Math.PI * 2);
        eCtx.fill();
      } else if (fl.kind === "frost") {
        // غبار ریز یخی در دوردست
        eCtx.fillStyle = `rgba(112, 162, 186, ${(a * 0.78).toFixed(3)})`;
        eCtx.beginPath();
        eCtx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
        eCtx.fill();
      } else {
        // دانه برف نرم بدون کادر یا حباب مصنوعی
        const r = fl.radius * 1.95;
        const sg = eCtx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, r);
        sg.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.92, a * 1.4).toFixed(3)})`);
        sg.addColorStop(0.45, `rgba(134, 184, 206, ${(a * 0.74).toFixed(3)})`);
        sg.addColorStop(1, "rgba(134, 184, 206, 0)");
        eCtx.fillStyle = sg;
        eCtx.beginPath();
        eCtx.arc(fl.x, fl.y, r, 0, Math.PI * 2);
        eCtx.fill();
      }
    }
  }

  function renderFrame(ts) {
    const dt = lastTs ? Math.min(0.045, (ts - lastTs) * 0.001) : 0.016;
    lastTs = ts;
    simTime += dt;
    const nowSec = simTime;

    if (isLightMode()) {
      advanceSnow(dt, nowSec);
      renderLightSnow(nowSec);
      if (!reduceMotion && running) {
        rafId = requestAnimationFrame(renderFrame);
      }
      return;
    }

    advanceAuroraState(dt);
    advanceParticles(dt, nowSec, true);

    // 1. رندر آسمان شب و شفق قطبی با WebGL (با سوییچ تصادفی و روان بین ۳ حالت)
    if (gl && glProg) {
      gl.useProgram(glProg);
      gl.uniform2f(glResLoc, skyCanvas.width, skyCanvas.height);
      gl.uniform1f(glTimeLoc, nowSec);
      if (glWeightsLoc) {
        gl.uniform3f(glWeightsLoc, auroraState.weights[0], auroraState.weights[1], auroraState.weights[2]);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else if (s2d) {
      s2d.setTransform(1, 0, 0, 1, 0, 0);
      s2d.fillStyle = "#020408";
      s2d.fillRect(0, 0, skyCanvas.width, skyCanvas.height);
    }

    // 2. ستارگان تیز و چشمک‌زن + ذرات آتشی واقعی در جریان گردابی + بخار/دود خیلی ریز سبز/آبی
    if (eCtx) {
      eCtx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const tw = 0.62 + 0.38 * (0.65 * Math.sin(nowSec * st.spd + st.phase) + 0.35 * Math.sin(nowSec * st.spd2 + st.phase2));
        const a = st.baseA * tw;
        if (a <= 0.04) continue;
        if (st.glint) {
          const sg = eCtx.createRadialGradient(st.x, st.y, 0, st.x, st.y, st.r * 3.4);
          sg.addColorStop(0, `hsla(${st.hue}, 42%, 96%, ${(a * 0.48).toFixed(3)})`);
          sg.addColorStop(1, `hsla(${st.hue}, 42%, 90%, 0)`);
          eCtx.fillStyle = sg;
          eCtx.beginPath();
          eCtx.arc(st.x, st.y, st.r * 3.4, 0, Math.PI * 2);
          eCtx.fill();
        }
        eCtx.fillStyle = `hsla(${st.hue}, 34%, 96%, ${a.toFixed(3)})`;
        eCtx.beginPath();
        eCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        eCtx.fill();
        if (st.glint && a > 0.72) {
          eCtx.fillStyle = `rgba(220, 246, 255, ${(a * 0.16).toFixed(3)})`;
          eCtx.fillRect(st.x - st.r * 1.75, st.y - 0.22, st.r * 3.5, 0.44);
          eCtx.fillRect(st.x - 0.22, st.y - st.r * 1.75, 0.44, st.r * 3.5);
        }
      }

      // پفک‌ها و گرداب‌های بسیار ریز بخار سبز/فیروزه‌ای/آبی هنگام سوختن و محو شدن ذره
      for (let i = 0; i < embersWisps.length; i++) {
        const w = embersWisps[i];
        const wp = w.life / w.maxLife;
        const alpha = w.alpha * 0.72 * Math.sin(wp * Math.PI) * (1 - wp * 0.45);
        if (alpha <= 0.004) continue;

        const r = w.r0 + wp * w.rGrow;
        const angle = Math.atan2(w.vy, w.vx);
        eCtx.save();
        eCtx.translate(w.x, w.y);
        eCtx.rotate(angle);
        eCtx.scale(1.65, 0.72);
        const wg = eCtx.createRadialGradient(0, 0, 0, 0, 0, r);
        wg.addColorStop(0, `hsla(${w.hue}, 94%, 68%, ${alpha.toFixed(4)})`);
        wg.addColorStop(0.5, `hsla(${w.hue}, 88%, 54%, ${(alpha * 0.46).toFixed(4)})`);
        wg.addColorStop(1, `hsla(${w.hue}, 80%, 45%, 0)`);
        eCtx.fillStyle = wg;
        eCtx.beginPath();
        eCtx.arc(0, 0, r, 0, Math.PI * 2);
        eCtx.fill();
        eCtx.restore();
      }

      for (let i = 0; i < embers.length; i++) {
        const em = embers[i];
        const frac = em.life / em.maxLife;
        const env = frac < 0.07 ? frac / 0.07 : frac < 0.72 ? 1.0 - frac * 0.24 : Math.pow(Math.max(0, 1 - frac) / 0.28, 1.35);
        const tumble = 0.56 + 0.44 * Math.abs(Math.sin(nowSec * em.tumbleFreq + em.seed) * Math.cos(nowSec * em.flickFreq + em.seed * 1.7));
        const glow = Math.min(1, env * tumble * 1.08);
        if (glow <= 0.04) continue;

        // دنباله بخار/دود بسیار ظریف و مه آلود (سبز/آبی/فیروزه‌ای) پشت مسیر ذره
        if (em.trail.length >= 4 && frac > 0.10) {
          const tailStr = Math.min(0.20, (0.07 + Math.sin(frac * Math.PI) * 0.14) * env);
          const lastPt = em.trail[em.trail.length - 1];
          const lg = eCtx.createLinearGradient(em.x, em.y, lastPt.x, lastPt.y);
          lg.addColorStop(0, `hsla(${em.vaporHue}, 94%, 66%, ${tailStr.toFixed(4)})`);
          lg.addColorStop(0.5, `hsla(${em.vaporHue}, 88%, 56%, ${(tailStr * 0.42).toFixed(4)})`);
          lg.addColorStop(1, `hsla(${em.vaporHue}, 80%, 46%, 0)`);

          eCtx.save();
          eCtx.lineCap = "round";
          eCtx.lineJoin = "round";
          eCtx.beginPath();
          eCtx.moveTo(em.x, em.y);
          for (let k = 1; k < em.trail.length - 1; k++) {
            const xc = (em.trail[k].x + em.trail[k + 1].x) * 0.5;
            const yc = (em.trail[k].y + em.trail[k + 1].y) * 0.5;
            eCtx.quadraticCurveTo(em.trail[k].x, em.trail[k].y, xc, yc);
          }
          eCtx.strokeStyle = `hsla(${em.vaporHue}, 90%, 58%, ${(tailStr * 0.26).toFixed(4)})`;
          eCtx.lineWidth = 2.0 + frac * 0.8;
          eCtx.stroke();
          eCtx.strokeStyle = lg;
          eCtx.lineWidth = 0.65 + frac * 0.30;
          eCtx.stroke();
          eCtx.restore();
        }

        // شکل واقعی جرقه داغ آتشین (هسته زرد-سفید تا اخگر نارنجی و سرخ)
        const speed = Math.hypot(em.vx, em.vy);
        const angle = Math.atan2(em.vy, em.vx);
        const len = Math.min(2.15, Math.max(0.75, speed * 0.030 * em.stretch));
        const rad = em.radius;

        const redG = Math.round(182 - frac * 116);
        const coreColor = frac < 0.36 ? `rgba(255, 238, 178, ${glow.toFixed(3)})` : `rgba(255, ${redG}, 34, ${glow.toFixed(3)})`;
        const haloColor = `rgba(255, ${Math.max(55, Math.round(redG * 0.68))}, 12, ${(glow * 0.48).toFixed(3)})`;

        eCtx.save();
        eCtx.translate(em.x, em.y);
        eCtx.rotate(angle);

        eCtx.fillStyle = haloColor;
        eCtx.beginPath();
        eCtx.ellipse(0, 0, len * 1.9, rad * 2.55, 0, 0, Math.PI * 2);
        eCtx.fill();

        eCtx.fillStyle = coreColor;
        eCtx.beginPath();
        eCtx.ellipse(0, 0, len, rad * 0.92, 0, 0, Math.PI * 2);
        eCtx.fill();

        eCtx.restore();
      }
    }

    if (!reduceMotion && running) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function start() {
    if (running || document.hidden) return;
    running = true;
    lastTs = 0;
    if (reduceMotion) {
      renderFrame(performance.now());
      running = false;
      return;
    }
    rafId = requestAnimationFrame(renderFrame);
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
    if (reduceMotion) {
      renderFrame(performance.now());
    } else if (!running && !document.hidden) {
      start();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  window.__VALHALLA_SKY__ = {
    setAuroraMode(idx) {
      if (idx === null || idx === undefined) {
        auroraState.manualOverride = null;
        return;
      }
      const clamped = Math.max(0, Math.min(2, Number(idx) || 0));
      auroraState.manualOverride = clamped;
      auroraState.weights = [0, 0, 0];
      auroraState.weights[clamped] = 1;
    },
    getAuroraWeights() {
      return [...auroraState.weights];
    },
  };

  start();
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
              <img src="${book.cover}" alt="کاور آرت‌بوک ${book.title}" loading="lazy" decoding="async" />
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
  const setMobileMenuOpen = (open) => {
    const mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenu) mobileMenu.hidden = !open;
    document.getElementById("mobile-toggle")?.setAttribute("aria-expanded", String(open));
    document.getElementById("mobile-menu-fab")?.setAttribute("aria-expanded", String(open));
  };

  const mobileToggle = e.target.closest("#mobile-toggle, #mobile-menu-fab");
  if (mobileToggle) {
    const mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenu) setMobileMenuOpen(mobileMenu.hidden);
    return;
  }

  if (e.target.closest(".mobile-link")) {
    setMobileMenuOpen(false);
  }

  const openMobileMenu = document.getElementById("mobile-menu");
  if (openMobileMenu && !openMobileMenu.hidden && !e.target.closest("#mobile-menu, #mobile-toggle, #mobile-menu-fab")) {
    setMobileMenuOpen(false);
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
      document.getElementById("mobile-menu-fab")?.setAttribute("aria-expanded", "false");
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
    key: "mafia-2-definitive-edition",
    tabLabel: "Mafia II",
    titleFa: "مافیا 2",
    speaker: "VITO SCALETTA · MAFIA II",
    platform: "PC",
    img: "https://farsisaz.com/wp-content/uploads/2026/12/mafia2-cover.png",
    fallback: "assets/artbooks/01-god-of-war-ragnarok.jpg",
    link: "https://farsisaz.com/product/mafia-2-definitive-edition/",
    en: '"You live by the family, or you die alone."',
    fa: "«گاهی برای رسیدن به رؤیای آمریکایی، باید از مسیری عبور کنی که هیچ راه برگشتی ندارد.»",
  },
  {
    key: "grand-theft-auto-vi",
    tabLabel: "GTA VI",
    titleFa: "سرقت بزرگ اتومبیل 6",
    speaker: "LUCIA · GRAND THEFT AUTO VI",
    platform: "PC · PS4 / PS5",
    img: "https://farsisaz.com/wp-content/uploads/2026/11/GTA-Vi-gallery-1.jpg",
    fallback: "assets/artbooks/02-cyberpunk-2077.jpg",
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
    fallback: "assets/artbooks/05-the-witcher.jpg",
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
    fallback: "assets/artbooks/03-elden-ring.jpg",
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
    fallback: "assets/artbooks/07-ac-valhalla.jpg",
    link: "https://farsisaz.com/product/asassins-creed-origins/",
    en: '"Sleep? I never sleep. I just wait in the shadows."',
    fa: "«خواب؟ من هرگز نمی‌خوابم؛ فقط در میان سایه‌ها منتظر می‌مانم.»",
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

    tabsWrap.innerHTML = tabButtonsHtml;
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

  let farsisazSyncTimer = null;
  let farsisazLastSync = null;

  async function syncFarsisaz(force = false) {
    if (location.protocol === "file:") return;
    const sources = force
      ? [
          `https://valhalla-bazaar-api.knjhgbtbp9.workers.dev/farsisaz?force=1&_t=${Date.now()}`,
          `https://valhalla-bazaar-api.valhalla-hq.workers.dev/farsisaz?force=1&_t=${Date.now()}`,
        ]
      : [
          `https://valhalla-bazaar-api.knjhgbtbp9.workers.dev/farsisaz?_t=${Date.now()}`,
          `https://valhalla-bazaar-api.valhalla-hq.workers.dev/farsisaz`,
          `assets/farsisaz/live-games.json?ts=${Date.now()}`,
        ];
    for (const srcUrl of sources) {
      try {
        const res = await fetch(srcUrl, { cache: "no-store" });
        if (!res.ok) continue;
        const payload = await res.json();
        const incoming = Array.isArray(payload.games)
          ? payload.games.filter((g) => g && g.img && g.key).slice(0, 5)
          : [];
        if (incoming.length) {
          const sameAll =
            incoming.length === activeGames.length &&
            incoming.every(
              (g, idx) =>
                g.key === activeGames[idx]?.key &&
                g.img === activeGames[idx]?.img &&
                g.titleFa === activeGames[idx]?.titleFa &&
                g.platform === activeGames[idx]?.platform &&
                g.link === activeGames[idx]?.link
            );
          if (!sameAll || force) {
            renderTabs(incoming);
            startAuto();
          }
          farsisazLastSync = payload.updatedAt || new Date().toISOString();
          updateFarsisazSyncStatus({ ...payload, games: incoming });
          return true;
        }
      } catch {
        continue;
      }
    }
    return false;
  }

  function updateFarsisazSyncStatus(payload) {
    const stage = document.querySelector(".farsisaz-stage");
    if (!stage) return;
    let statusEl = stage.querySelector(".fs-sync-status");
    if (!statusEl) {
      statusEl = document.createElement("div");
      statusEl.className = "fs-sync-status";
      statusEl.style.cssText = "font-size:0.7rem;color:var(--text-muted);margin-top:8px;text-align:center;font-family:var(--font-mono),monospace;";
      const screen = stage.querySelector(".fs-cinema-screen");
      if (screen) screen.after(statusEl);
    }
    const updatedRel = payload.updatedAt ? formatRelativeFa(payload.updatedAt) : "هم‌اکنون";
    const updatedExact = payload.updatedAt ? formatExactDateFa(payload.updatedAt) : "";
    let html = `<span class="nav-status-dot${payload.fallbackUsed ? " is-error" : ""}" aria-hidden="true"></span>منبع: ${payload.fallbackUsed ? "نسخه پشتیبان محلی" : "فارسی‌ساز (۵ بازی اول کامپیوتر)"} · بروزرسانی: ${updatedRel}`;
    if (updatedExact && updatedExact !== updatedRel) {
      html += ` (${updatedExact})`;
    }
    if (payload.fallbackUsed) {
      html += ` ⚠ پشتیبان فعال`;
    }
    statusEl.innerHTML = html;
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

  function startFarsisazPeriodicSync() {
    stopFarsisazPeriodicSync();
    farsisazSyncTimer = setInterval(() => {
      if (!document.hidden) {
        syncFarsisaz(false);
      }
    }, 5 * 60 * 1000);
  }

  function stopFarsisazPeriodicSync() {
    if (farsisazSyncTimer) {
      clearInterval(farsisazSyncTimer);
      farsisazSyncTimer = null;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && farsisazLastSync) {
      const age = Date.now() - new Date(farsisazLastSync).getTime();
      if (age > 5 * 60 * 1000) {
        syncFarsisaz(false);
      }
    }
  });

  startFarsisazPeriodicSync();

  if (location.protocol !== "file:") {
    syncFarsisaz(false);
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
        const isFirst = idx === 0;
        return `
          <figure class="ava-slide ${isFirst ? "is-active" : ""}" data-ava-slide="${idx}">
            <img src="${safeImg}" alt="${safeTitle} — آوا مووی" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="if(this.dataset.retried!=='1'){this.dataset.retried='1';this.src='${safeFb}';}" />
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
      "https://valhalla-bazaar-api.valhalla-hq.workers.dev/avamovie",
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

let valhallaPetThreeLoaded = false;

async function loadValhallaPetThree() {
  if (valhallaPetThreeLoaded) return;
  try {
    await import("./valhalla-animations.js?v=20261218-perf-v1");
    valhallaPetThreeLoaded = true;
  } catch (err) {
    console.warn("Failed to load Valhalla Pet Three.js module:", err);
  }
}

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
    loadValhallaPetThree();
  });

  const stage = document.getElementById("pet-banner-stage");
  const videoEl = document.getElementById("valhalla-pet-video");
  const playBtn = document.getElementById("pet-play-btn");
  const exitBtn = document.getElementById("pet-exit-video-btn");

  if (stage && videoEl) {
    playBtn?.addEventListener("click", () => {
      const petSource = videoEl.querySelector("source[data-src]");
      if (petSource && !petSource.hasAttribute("src")) {
        petSource.src = petSource.dataset.src;
        videoEl.preload = "auto";
        videoEl.load();
      }
      stage.classList.add("is-playing");
      videoEl.play().catch(() => {});
      loadValhallaPetThree();
    });

    exitBtn?.addEventListener("click", () => {
      videoEl.pause();
      stage.classList.remove("is-playing");
    });

    videoEl.addEventListener("ended", () => {
      stage.classList.remove("is-playing");
    });
  }

  const petSection = document.getElementById("valhalla-pet");
  if (petSection && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            loadValhallaPetThree();
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "200px", threshold: 0.01 }
    );
    observer.observe(petSection);
  } else if (petSection) {
    setTimeout(loadValhallaPetThree, 3000);
  }

  renderPetFeatures("desktop-ui");
}

/* ---------- حذف پوستر هیرو در دسکتاپ (min-width: 1024px) ---------- */
function initHeroPosterDesktop() {
  const heroVideo = document.getElementById("hero-video");
  const preloadLink = document.querySelector('link[rel="preload"][href*="valhalla-hero-bg.webp"]');
  const mql = window.matchMedia("(min-width: 1024px)");

  const apply = (matches) => {
    if (matches) {
      heroVideo?.removeAttribute("poster");
      preloadLink?.remove();
    }
  };

  apply(mql.matches);
  mql.addEventListener?.("change", (e) => apply(e.matches));
}

/* ---------- نمایش تدریجی ویدیوی هیرو پس از آماده شدن ---------- */
function initHeroVideoReveal() {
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

  if (window.matchMedia("(max-width: 767px)").matches) {
    markLoaded();
    return;
  }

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

/* ---------- گالری خودکار تصاویر اسمبل Valhalla Forge ---------- */
function initForgeBuildGallery() {
  const stage = document.querySelector(".forge-visual-stage");
  const mainImage = stage?.querySelector("[data-forge-gallery-image]");
  const thumbnails = Array.from(stage?.querySelectorAll("[data-forge-slide-src]") || []);
  if (!stage || !mainImage || !thumbnails.length) return;

  const slides = [
    { src: mainImage.getAttribute("src"), alt: mainImage.alt },
    ...thumbnails.map((button) => ({ src: button.dataset.forgeSlideSrc, alt: button.dataset.forgeSlideAlt || "" })),
  ];
  let activeIndex = 0;
  let timer = null;
  let isVisible = false;
  let isHovered = false;
  let hasFocus = false;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;

  const stop = () => {
    if (timer) window.clearTimeout(timer);
    timer = null;
  };

  const show = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    const slide = slides[activeIndex];
    mainImage.classList.add("is-fading");
    const preload = new Image();
    preload.onload = () => {
      mainImage.src = slide.src;
      mainImage.alt = slide.alt;
      requestAnimationFrame(() => mainImage.classList.remove("is-fading"));
    };
    preload.onerror = () => mainImage.classList.remove("is-fading");
    preload.src = slide.src;

    thumbnails.forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", String(activeIndex === buttonIndex + 1));
    });
  };

  const schedule = () => {
    stop();
    if (reduceMotion || !isVisible || isHovered || hasFocus || document.hidden) return;
    timer = window.setTimeout(() => {
      show(activeIndex + 1);
      schedule();
    }, 4800);
  };

  thumbnails.forEach((button, index) => {
    const preload = new Image();
    preload.src = slides[index + 1].src;
    button.addEventListener("click", () => {
      show(index + 1);
      schedule();
    });
  });

  stage.addEventListener("mouseenter", () => { isHovered = true; stop(); });
  stage.addEventListener("mouseleave", () => { isHovered = false; schedule(); });
  stage.addEventListener("focusin", () => { hasFocus = true; stop(); });
  stage.addEventListener("focusout", (event) => {
    if (!stage.contains(event.relatedTarget)) {
      hasFocus = false;
      schedule();
    }
  });
  document.addEventListener("visibilitychange", schedule);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      schedule();
    }, { threshold: 0.15 });
    observer.observe(stage);
  } else {
    isVisible = true;
    schedule();
  }
}

let closeSortDeskModalFn = () => {};
let closeHaptiCoreModalFn = () => {};
let closeIryxModalFn = () => {};

function initIryxShowcase() {
  const modal = document.getElementById("iryx-modal");
  if (!modal) return;

  const closeBtn = document.getElementById("iryx-modal-close");
  const card = modal.querySelector(".sortdesk-modal-card");
  let lastTrigger = null;
  let closeTimer = null;

  function openModal(triggerEl) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.classList.add("sd-modal-open");
    if (card) card.scrollTop = 0;
    requestAnimationFrame(() => {
      void modal.offsetWidth;
      modal.classList.add("is-open");
      closeBtn?.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("sd-modal-open");
    const finalize = () => {
      modal.hidden = true;
      closeTimer = null;
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus({ preventScroll: true });
      }
      lastTrigger = null;
    };
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      finalize();
    } else {
      closeTimer = setTimeout(finalize, 260);
    }
  }

  closeIryxModalFn = closeModal;

  document.querySelectorAll("[data-open-iryx-modal]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn);
    });
  });

  modal.querySelectorAll("[data-close-iryx-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  closeBtn?.addEventListener("click", closeModal);

  modal.querySelectorAll("[data-iryx-copy-sha]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const hash = btn.dataset.iryxCopySha || "";
      const editionLabel = btn.dataset.iryxCopyLabel || "";
      if (!hash) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(hash);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (!copied) {
        const ta = document.createElement("textarea");
        ta.value = hash;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        ta.remove();
      }

      if (copied) {
        const labelSpan = btn.querySelector("span");
        const prevText = labelSpan ? labelSpan.textContent : btn.textContent;
        btn.classList.add("is-copied");
        if (labelSpan) labelSpan.textContent = "کپی شد ✓";
        else btn.textContent = "کپی شد ✓";
        showToast(`هش SHA-256 ${editionLabel} کپی شد ✓`, "success");
        setTimeout(() => {
          btn.classList.remove("is-copied");
          if (labelSpan) labelSpan.textContent = prevText;
          else btn.textContent = prevText;
        }, 2200);
      } else {
        showToast("کپی خودکار انجام نشد؛ لطفاً متن هش را دستی کپی کنید.", "error");
      }
    });
  });
}

function initHaptiCoreShowcase() {
  const modal = document.getElementById("hapticore-modal");
  if (!modal) return;

  const closeBtn = document.getElementById("hc-modal-close");
  const card = modal.querySelector(".sortdesk-modal-card");
  let lastTrigger = null;
  let closeTimer = null;

  function openModal(triggerEl) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.classList.add("sd-modal-open");
    if (card) card.scrollTop = 0;
    requestAnimationFrame(() => {
      void modal.offsetWidth;
      modal.classList.add("is-open");
      closeBtn?.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("sd-modal-open");
    const finalize = () => {
      modal.hidden = true;
      closeTimer = null;
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus({ preventScroll: true });
      }
      lastTrigger = null;
    };
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      finalize();
    } else {
      closeTimer = setTimeout(finalize, 260);
    }
  }

  closeHaptiCoreModalFn = closeModal;

  document.querySelectorAll("[data-open-hapticore-modal]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn);
    });
  });

  modal.querySelectorAll("[data-close-hapticore-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  closeBtn?.addEventListener("click", closeModal);

  modal.querySelectorAll("[data-hc-copy-sha]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const hash = btn.dataset.hcCopySha || "";
      const editionLabel = btn.dataset.hcCopyLabel || "";
      if (!hash) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(hash);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (!copied) {
        const ta = document.createElement("textarea");
        ta.value = hash;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        ta.remove();
      }

      if (copied) {
        const labelSpan = btn.querySelector("span");
        const prevText = labelSpan ? labelSpan.textContent : btn.textContent;
        btn.classList.add("is-copied");
        if (labelSpan) labelSpan.textContent = "کپی شد ✓";
        else btn.textContent = "کپی شد ✓";
        showToast(`هش SHA-256 ${editionLabel} کپی شد ✓`, "success");
        setTimeout(() => {
          btn.classList.remove("is-copied");
          if (labelSpan) labelSpan.textContent = prevText;
          else btn.textContent = prevText;
        }, 2200);
      } else {
        showToast("کپی خودکار انجام نشد؛ لطفاً متن هش را دستی کپی کنید.", "error");
      }
    });
  });
}

function initSortDeskShowcase() {
  const modal = document.getElementById("sortdesk-modal");
  if (!modal) return;

  const closeBtn = document.getElementById("sd-modal-close");
  const card = modal.querySelector(".sortdesk-modal-card");
  let lastTrigger = null;
  let closeTimer = null;

  function openModal(triggerEl) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.classList.add("sd-modal-open");
    // Reset scroll to top on every fresh open
    if (card) card.scrollTop = 0;
    requestAnimationFrame(() => {
      void modal.offsetWidth;
      modal.classList.add("is-open");
      closeBtn?.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("sd-modal-open");
    const finalize = () => {
      modal.hidden = true;
      closeTimer = null;
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus({ preventScroll: true });
      }
      lastTrigger = null;
    };
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      finalize();
    } else {
      closeTimer = setTimeout(finalize, 260);
    }
  }

  closeSortDeskModalFn = closeModal;

  document.querySelectorAll("[data-open-sortdesk-modal]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn);
    });
  });

  modal.querySelectorAll("[data-close-sortdesk-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  closeBtn?.addEventListener("click", closeModal);

  modal.querySelectorAll("[data-sd-copy-sha]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const hash = btn.dataset.sdCopySha || "";
      const editionLabel = btn.dataset.sdCopyLabel || "";
      if (!hash) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(hash);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (!copied) {
        const ta = document.createElement("textarea");
        ta.value = hash;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        ta.remove();
      }

      if (copied) {
        const labelSpan = btn.querySelector("span");
        const prevText = labelSpan ? labelSpan.textContent : btn.textContent;
        btn.classList.add("is-copied");
        if (labelSpan) labelSpan.textContent = "کپی شد ✓";
        else btn.textContent = "کپی شد ✓";
        showToast(`هش SHA-256 ${editionLabel} کپی شد ✓`, "success");
        setTimeout(() => {
          btn.classList.remove("is-copied");
          if (labelSpan) labelSpan.textContent = prevText;
          else btn.textContent = prevText;
        }, 2200);
      } else {
        showToast("کپی خودکار انجام نشد؛ لطفاً متن هش را دستی کپی کنید.", "error");
      }
    });
  });
}

/* ---------- راه‌اندازی اولیه ---------- */
function initValhallaApp() {
  initNightSkyCanvas();
  initHeroPosterDesktop();
  initHeroVideoReveal();
  initForgeHomeWidget();
  initForgeBuildGallery();
  syncPodcastPlayerTheme();
  initArtbooksGallery();
  initValhallaPetShowcase();
  initSortDeskShowcase();
  initHaptiCoreShowcase();
  initIryxShowcase();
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
      closeSortDeskModalFn();
      closeHaptiCoreModalFn();
      closeIryxModalFn();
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

/* =========================================================
   Account Modal Logic
   ========================================================= */
const AUTH_API = "https://valhalla-auth-api.knjhgbtbp9.workers.dev";
let currentSession = null;

async function initAccountModal() {
  const modal = document.getElementById("account-modal");
  const desktopBtn = document.getElementById("account-btn");
  const mobileBtn = document.getElementById("mobile-account-btn");
  const closeBtn = document.getElementById("account-modal-close");
  if (!modal || (!desktopBtn && !mobileBtn)) return;

  // Restore session from secure httpOnly cookie (handled by worker) or memory
  await restoreSession();

  // Button clicks
  [desktopBtn, mobileBtn].filter(Boolean).forEach(btn => {
    btn.addEventListener("click", () => openAccountModal());
  });

  // Close handlers
  closeBtn?.addEventListener("click", () => closeAccountModal());
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.hasAttribute("data-account-close")) closeAccountModal();
  });

  // Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeAccountModal();
  });

  // Tab switching (auth tabs)
  modal.querySelectorAll("[data-account-tab]").forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      switchAccountTab(e.currentTarget.dataset.accountTab);
    });
  });

  // Forgot password method switching
  modal.querySelectorAll("[data-forgot-method]").forEach((btn) => {
    btn.addEventListener("click", () => switchForgotMethod(btn.dataset.forgotMethod));
  });

  // Dashboard tabs
  modal.querySelectorAll("[data-dashboard-tab]").forEach((tab) => {
    tab.addEventListener("click", () => switchDashboardTab(tab.dataset.dashboardTab));
  });

  // Bookmark filters
  modal.querySelectorAll("[data-bookmark-filter]").forEach((btn) => {
    btn.addEventListener("click", () => filterBookmarks(btn.dataset.bookmarkFilter));
  });

  // Password toggles
  modal.querySelectorAll(".account-toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => togglePasswordVisibility(btn));
  });

  // Password strength meter
  const regPass = document.getElementById("register-password");
  const secNew = document.getElementById("sec-new");
  if (regPass) regPass.addEventListener("input", () => updatePasswordStrength(regPass, document.getElementById("register-password-strength")));
  if (secNew) secNew.addEventListener("input", () => updatePasswordStrength(secNew, secNew.nextElementSibling));

  // Form submissions
  document.getElementById("account-login-form")?.addEventListener("submit", handleLogin);
  document.getElementById("account-register-form")?.addEventListener("submit", handleRegister);
  document.getElementById("account-forgot-email-form")?.addEventListener("submit", handleForgotEmail);
  document.getElementById("account-otp-form")?.addEventListener("submit", handleOTP);
  document.getElementById("account-forgot-recovery-form")?.addEventListener("submit", handleRecoveryReset);
  document.getElementById("dashboard-profile-form")?.addEventListener("submit", handleProfileUpdate);
  document.getElementById("dashboard-security-form")?.addEventListener("submit", handlePasswordChange);
  document.getElementById("account-logout-btn")?.addEventListener("click", handleSecureLogout);
  document.getElementById("copy-recovery-code")?.addEventListener("click", copyRecoveryCode);

  // Check hash for direct tab access
  if (window.location.hash === "#account-login") switchAccountTab("login");
  else if (window.location.hash === "#account-register") switchAccountTab("register");
  else if (window.location.hash === "#account-forgot") switchAccountTab("forgot");
}

async function restoreSession() {
  try {
    const res = await fetch(`${AUTH_API}/session`, { credentials: "include" });
    if (res.ok) {
      currentSession = await res.json();
      updateAccountButton(true);
    } else {
      updateAccountButton(false);
    }
  } catch {
    updateAccountButton(false);
  }
}

function updateAccountButton(loggedIn) {
  const btn = document.getElementById("account-btn");
  const label = btn?.querySelector(".account-label");
  const dot = btn?.querySelector(".account-status-dot");
  if (!btn) return;

  if (loggedIn && currentSession?.user) {
    btn.classList.add("logged-in");
    if (label) label.textContent = currentSession.user.displayName || "کاربر";
    if (dot) { dot.style.background = "#16D0BA"; dot.style.opacity = "1"; }
    // Show dashboard tab
    const dashTab = document.querySelector('[data-account-tab="dashboard"]');
    if (dashTab) dashTab.hidden = false;
  } else {
    btn.classList.remove("logged-in");
    if (label) label.textContent = "حساب کاربری";
    if (dot) { dot.style.background = ""; dot.style.opacity = "0"; }
    const dashTab = document.querySelector('[data-account-tab="dashboard"]');
    if (dashTab) dashTab.hidden = true;
  }
}

function openAccountModal(tab = "login") {
  const modal = document.getElementById("account-modal");
  if (!modal) return;
  switchAccountTab(tab);
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("account-modal-close")?.focus();
  // Set hash for deep linking
  history.replaceState(null, "", tab === "dashboard" ? "#account-dashboard" : `#account-${tab}`);
}

function closeAccountModal() {
  const modal = document.getElementById("account-modal");
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  // Reset forms
  modal.querySelectorAll("form").forEach(f => f.reset());
  modal.querySelectorAll(".account-field-error").forEach(e => e.textContent = "");
  modal.querySelectorAll("input[aria-invalid]").forEach(i => i.removeAttribute("aria-invalid"));
  // Reset to login tab
  switchAccountTab("login");
  history.replaceState(null, "", window.location.pathname);
}

function switchAccountTab(tabName) {
  const modal = document.getElementById("account-modal");
  if (!modal) return;

  // Update tab buttons
  modal.querySelectorAll(".account-tab-btn").forEach((btn) => {
    const active = btn.dataset.accountTab === tabName;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active);
  });

  // Update panels
  modal.querySelectorAll(".account-panel").forEach((panel) => {
    const active = panel.id === `account-panel-${tabName}`;
    panel.hidden = !active;
    if (active) panel.classList.add("is-active"); else panel.classList.remove("is-active");
  });

  // Special handling for dashboard
  if (tabName === "dashboard" && currentSession?.user) {
    loadDashboardData();
  }
}

function switchForgotMethod(method) {
  const modal = document.getElementById("account-modal");
  if (!modal) return;

  modal.querySelectorAll(".account-forgot-method").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.forgotMethod === method);
  });
  modal.querySelectorAll(".account-forgot-form").forEach((form) => {
    form.hidden = form.dataset.forgotMethod !== method;
  });
}

function switchDashboardTab(tabName) {
  const modal = document.getElementById("account-modal");
  if (!modal) return;

  modal.querySelectorAll(".account-dashboard-tab").forEach((btn) => {
    const active = btn.dataset.dashboardTab === tabName;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active);
  });

  modal.querySelectorAll(".account-dashboard-panel").forEach((panel) => {
    panel.hidden = panel.id !== `dashboard-panel-${tabName}`;
  });
}

function filterBookmarks(filter) {
  const modal = document.getElementById("account-modal");
  if (!modal) return;

  modal.querySelectorAll(".account-bookmark-filter").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.bookmarkFilter === filter);
  });

  const grid = document.getElementById("dashboard-bookmarks-grid");
  if (!grid) return;

  const items = grid.querySelectorAll(".account-bookmark-card");
  let visible = 0;
  items.forEach((card) => {
    const type = card.dataset.bookmarkType;
    const match = filter === "all" || type === filter;
    card.hidden = !match;
    if (match) visible++;
  });

  const empty = document.getElementById("dashboard-bookmarks-empty");
  if (empty) empty.hidden = visible > 0;
}

function togglePasswordVisibility(btn) {
  const wrap = btn.closest(".account-password-wrap");
  const input = wrap?.querySelector("input");
  const pressed = btn.getAttribute("aria-pressed") === "true";
  btn.setAttribute("aria-pressed", String(!pressed));
  if (input) input.type = pressed ? "password" : "text";
}

function updatePasswordStrength(input, strengthEl) {
  const val = input.value;
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[a-z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  score = Math.min(score, 4);

  const bars = strengthEl?.querySelectorAll(".strength-bars i");
  const text = strengthEl?.querySelector(".strength-text");
  const labels = ["بسیار ضعیف", "ضعیف", "متوسط", "قوی", "بسیار قوی"];
  const colors = ["#ff4444", "#ffaa00", "#88cc00", "#16D0BA", "#00e676"];

  bars?.forEach((bar, i) => {
    bar.classList.toggle("active", i < score);
    if (i < score) bar.style.background = colors[i];
  });
  if (text) text.textContent = `قدرت رمز: ${labels[score]}`;
  strengthEl?.setAttribute("aria-valuenow", String(score));
}

/* ---- API Helpers ---- */
async function authFetch(endpoint, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  const res = await fetch(`${AUTH_API}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });
  let data = {};
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await res.json().catch(() => ({}));
  } else {
    const text = await res.text().catch(() => "");
    if (text) data = { message: text.slice(0, 500) };
  }
  if (!res.ok) throw { status: res.status, message: data.error || data.message || `HTTP ${res.status}`, ...data };
  return data;
}

function setFieldError(form, fieldName, message) {
  const errorEl = form.querySelector(`#${fieldName}-error`) || form.querySelector(`#register-${fieldName}-error`) || form.querySelector(`#login-${fieldName}-error`) || form.querySelector(`#forgot-${fieldName}-error`) || form.querySelector(`#otp-${fieldName}-error`);
  const input = form.querySelector(`[name="${fieldName}"]`);
  if (errorEl) errorEl.textContent = message || "";
  if (input && message) input.setAttribute("aria-invalid", "true"); else if (input) input.removeAttribute("aria-invalid");
}

function clearFormErrors(form) {
  form?.querySelectorAll(".account-field-error").forEach(e => e.textContent = "");
  form?.querySelectorAll("input[aria-invalid]").forEach(i => i.removeAttribute("aria-invalid"));
}

function setButtonLoading(btn, loading) {
  btn.classList.toggle("loading", loading);
  btn.disabled = loading;
}

/* ---- Form Handlers ---- */
async function handleLogin(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = document.getElementById("login-submit-btn");
  clearFormErrors(form);
  setButtonLoading(btn, true);

  try {
    const data = await authFetch("/login", {
      method: "POST",
      body: JSON.stringify({
        email: form.email.value.trim(),
        password: form.password.value,
        remember: form.remember?.checked,
      }),
    });
    currentSession = data;
    updateAccountButton(true);
    closeAccountModal();
    showToast("ورود با موفقیت انجام شد", "success");
  } catch (err) {
    if (err.status === 429) setFieldError(form, "email", "تعداد دفعات تلاش بیش از حد. بعداً تلاش کنید.");
    else if (err.status === 401) setFieldError(form, "password", "ایمیل یا رمز عبور نادرست است");
    else setFieldError(form, "email", err.message || "خطای سرور");
  } finally {
    setButtonLoading(btn, false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = document.getElementById("register-submit-btn");
  clearFormErrors(form);
  setButtonLoading(btn, true);

  const pass = form.password.value;
  if (pass !== form.confirmPassword.value) {
    setFieldError(form, "confirmPassword", "رمزهای عبور مطابقت ندارند");
    setButtonLoading(btn, false);
    return;
  }

  try {
    const data = await authFetch("/register", {
      method: "POST",
      body: JSON.stringify({
        displayName: form.displayName.value.trim(),
        email: form.email.value.trim(),
        telegramId: form.telegramId.value.trim() || null,
        password: pass,
      }),
    });
    currentSession = data;
    updateAccountButton(true);
    // Show recovery code
    const recoveryEl = document.getElementById("account-recovery-code");
    const codeEl = document.getElementById("recovery-code-value");
    if (recoveryEl && codeEl && data.recoveryCode) {
      codeEl.textContent = data.recoveryCode;
      recoveryEl.hidden = false;
    }
    switchAccountTab("dashboard");
    showToast("حساب کاربری با موفقیت ساخته شد", "success");
  } catch (err) {
    if (err.status === 409) setFieldError(form, "email", "این ایمیل قبلاً ثبت شده است");
    else if (err.status === 429) setFieldError(form, "email", "تعداد دفعات تلاش بیش از حد");
    else setFieldError(form, "email", err.message || "خطای سرور");
  } finally {
    setButtonLoading(btn, false);
  }
}

async function handleForgotEmail(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = document.getElementById("forgot-email-submit-btn");
  clearFormErrors(form);
  setButtonLoading(btn, true);

  try {
    await authFetch("/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: form.email.value.trim(), method: "email" }),
    });
    // Show OTP form
    form.hidden = true;
    const otpForm = document.getElementById("account-otp-form");
    if (otpForm) otpForm.hidden = false;
    showToast("کد تأیید به ایمیل شما ارسال شد", "success");
  } catch (err) {
    if (err.status === 404) setFieldError(form, "email", "حسابی با این ایمیل یافت نشد");
    else setFieldError(form, "email", err.message || "خطای سرور");
  } finally {
    setButtonLoading(btn, false);
  }
}

async function handleOTP(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = document.getElementById("otp-submit-btn");
  clearFormErrors(form);
  setButtonLoading(btn, true);

  if (form.newPassword.value !== form.confirmPassword.value) {
    setFieldError(form, "confirmPassword", "رمزهای عبور مطابقت ندارند");
    setButtonLoading(btn, false);
    return;
  }

  try {
    await authFetch("/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("forgot-email").value.trim(),
        otp: form.otp.value.trim(),
        newPassword: form.newPassword.value,
      }),
    });
    closeAccountModal();
    showToast("رمز عبور با موفقیت تغییر کرد", "success");
  } catch (err) {
    if (err.status === 400) setFieldError(form, "otp", "کد تأیید نامعتبر یا منقضی شده");
    else setFieldError(form, "otp", err.message || "خطای سرور");
  } finally {
    setButtonLoading(btn, false);
  }
}

async function handleRecoveryReset(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = document.getElementById("forgot-recovery-submit-btn");
  clearFormErrors(form);
  setButtonLoading(btn, true);

  if (form.newPassword.value !== form.confirmPassword.value) {
    setFieldError(form, "confirmPassword", "رمزهای عبور مطابقت ندارند");
    setButtonLoading(btn, false);
    return;
  }

  try {
    await authFetch("/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: currentSession?.user?.email || "", // would need to be entered
        recoveryCode: form.recoveryCode.value.trim().replace(/-/g, ""),
        newPassword: form.newPassword.value,
      }),
    });
    closeAccountModal();
    showToast("رمز عبور با کد بازیابی تغییر کرد", "success");
  } catch (err) {
    setFieldError(form, "recoveryCode", err.message || "کد بازیابی نامعتبر");
  } finally {
    setButtonLoading(btn, false);
  }
}

async function loadDashboardData() {
  if (!currentSession?.user) return;

  const u = currentSession.user;
  const displayNameEl = document.getElementById("dashboard-display-name");
  const emailEl = document.getElementById("dashboard-email");
  const nameEl = document.getElementById("dashboard-name");
  const telegramEl = document.getElementById("dashboard-telegram");
  const joinedEl = document.getElementById("dashboard-joined");
  const lastLoginEl = document.getElementById("dashboard-last-login");
  if (displayNameEl) displayNameEl.textContent = u.displayName || "—";
  if (emailEl) emailEl.textContent = u.email || "—";
  if (nameEl) nameEl.value = u.displayName || "";
  if (telegramEl) telegramEl.value = u.telegramId || "";
  if (joinedEl) joinedEl.textContent = u.createdAt ? new Date(u.createdAt).toLocaleDateString("fa-IR") : "—";
  if (lastLoginEl) lastLoginEl.textContent = u.lastLogin ? new Date(u.lastLogin).toLocaleDateString("fa-IR") : "—";

  // Load orders, bookmarks would be fetched here
  try {
    const orders = await authFetch("/orders");
    renderOrders(orders);
  } catch { /* ignore */ }
  try {
    const bookmarks = await authFetch("/bookmarks");
    renderBookmarks(bookmarks);
  } catch { /* ignore */ }
}

function renderOrders(orders) {
  const list = document.getElementById("dashboard-orders-list");
  const empty = document.getElementById("dashboard-orders-empty");
  if (!list) return;
  if (!orders?.length) { list.hidden = true; if (empty) empty.hidden = false; return; }
  if (empty) empty.hidden = true;
  list.hidden = false;
  list.innerHTML = orders.map(o => `
    <li class="account-order-item">
      <div class="account-order-thumb"><img src="${o.image || "assets/artbooks/01-god-of-war-ragnarok.jpg"}" alt="" loading="lazy" decoding="async"></div>
      <div class="account-order-info">
        <h4 class="account-order-title">${o.title}</h4>
        <p class="account-order-meta">${new Date(o.createdAt).toLocaleDateString("fa-IR")} · ${o.price.toLocaleString("fa-IR")} تومان</p>
      </div>
      <span class="account-order-status ${o.status}">${o.status === "pending" ? "در انتظار" : o.status === "completed" ? "تکمیل شده" : "لغو شده"}</span>
    </li>
  `).join("");
}

function renderBookmarks(bookmarks) {
  const grid = document.getElementById("dashboard-bookmarks-grid");
  const empty = document.getElementById("dashboard-bookmarks-empty");
  if (!grid) return;
  if (!bookmarks?.length) { grid.hidden = true; if (empty) empty.hidden = false; return; }
  if (empty) empty.hidden = true;
  grid.hidden = false;
  grid.innerHTML = bookmarks.map(b => `
    <article class="account-bookmark-card" data-bookmark-type="${b.type}">
      <div class="account-bookmark-thumb"><img src="${b.image || "assets/artbooks/01-god-of-war-ragnarok.jpg"}" alt="" loading="lazy" decoding="async"></div>
      <div class="account-bookmark-body">
        <h4 class="account-bookmark-title">${b.title}</h4>
        <div class="account-bookmark-meta">
          <span class="account-bookmark-type">${b.type === "news" ? "خبر" : "والپیپر"}</span>
          <span class="account-bookmark-date">${new Date(b.savedAt).toLocaleDateString("fa-IR")}</span>
        </div>
        <button type="button" class="account-bookmark-remove" data-id="${b.id}" aria-label="حذف از نشان‌ها">حذف</span>
      </div>
    </article>
  `).join("");
  // Attach remove handlers
  grid.querySelectorAll(".account-bookmark-remove").forEach(btn => {
    btn.addEventListener("click", () => removeBookmark(btn.dataset.id));
  });
}

async function removeBookmark(id) {
  try {
    await authFetch(`/bookmarks/${id}`, { method: "DELETE" });
    const bookmarks = await authFetch("/bookmarks");
    renderBookmarks(bookmarks);
    showToast("از نشان‌ها حذف شد", "success");
  } catch { showToast("خطا در حذف", "error"); }
}

async function handleProfileUpdate(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = form.querySelector(".account-submit-btn");
  clearFormErrors(form);
  setButtonLoading(btn, true);
  try {
    const data = await authFetch("/profile", {
      method: "PATCH",
      body: JSON.stringify({
        displayName: form.displayName.value.trim(),
        telegramId: form.telegramId.value.trim() || null,
      }),
    });
    currentSession.user = { ...currentSession.user, ...data.user };
    updateAccountButton(true);
    showToast("پروفایل به‌روزرسانی شد", "success");
  } catch (err) {
    setFieldError(form, "displayName", err.message || "خطای سرور");
  } finally { setButtonLoading(btn, false); }
}

async function handlePasswordChange(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = form.querySelector(".account-submit-btn");
  clearFormErrors(form);
  setButtonLoading(btn, true);
  if (form.newPassword.value !== form.confirmPassword.value) {
    setFieldError(form, "confirmPassword", "رمزهای عبور مطابقت ندارند");
    setButtonLoading(btn, false);
    return;
  }
  try {
    await authFetch("/change-password", {
      method: "POST",
      body: JSON.stringify({
        currentPassword: form.currentPassword.value,
        newPassword: form.newPassword.value,
      }),
    });
    form.reset();
    showToast("رمز عبور تغییر کرد. برای امنیت از همه دستگاه‌ها خارج شدید.", "success");
    await handleSecureLogout();
  } catch (err) {
    if (err.status === 401) setFieldError(form, "currentPassword", "رمز عبور فعلی نادرست است");
    else setFieldError(form, "currentPassword", err.message || "خطای سرور");
  } finally { setButtonLoading(btn, false); }
}

async function handleSecureLogout() {
  const btn = document.getElementById("account-logout-btn");
  setButtonLoading(btn, true);
  try {
    await authFetch("/logout", { method: "POST" });
    currentSession = null;
    updateAccountButton(false);
    closeAccountModal();
    showToast("با امنیت از حساب خارج شدید", "success");
  } catch { showToast("خطا در خروج", "error"); }
  finally { setButtonLoading(btn, false); }
}

function copyRecoveryCode() {
  const codeEl = document.getElementById("recovery-code-value");
  if (!codeEl) return;
  navigator.clipboard.writeText(codeEl.textContent.trim()).then(() => {
    const btn = document.getElementById("copy-recovery-code");
    const original = btn.textContent;
    btn.textContent = "کپی شد ✓";
    setTimeout(() => btn.textContent = original, 2000);
  });
}

/* ---- Toast Notification ---- */
function showToast(message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.style.cssText = "position:fixed;bottom:24px;left:24px;z-index:10100;display:flex;flex-direction:column;gap:8px;pointer-events:none;";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.style.cssText = `pointer-events:auto;min-width:240px;max-width:360px;padding:14px 18px;border-radius:12px;font-size:.85rem;font-weight:600;background:linear-gradient(145deg,rgba(18,24,27,.97),rgba(12,17,20,.99));border:1px solid ${type === "success" ? "rgba(22,208,186,.55)" : type === "error" ? "rgba(255,90,90,.55)" : "rgba(253,254,254,.2)"};color:#fdfefe;box-shadow:0 14px 36px rgba(0,0,0,.48);animation:toast-in .3s cubic-bezier(.22,1,.36,1);`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => { toast.style.animation = "toast-out .3s ease forwards"; setTimeout(() => toast.remove(), 300); }, 4000);
}

// Initialize account modal on DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAccountModal);
} else {
  initAccountModal();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initValhallaApp);
} else {
  initValhallaApp();
}
