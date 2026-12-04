/* =========================================================
   Valhalla Solar-Adaptive Theme & Palette Studio (theme.js)
   - Auto Light Mode: Sunrise -> Sunset (astronomical solar math)
   - Auto Dark Mode: Sunset -> Sunrise
   - User Overrides: Auto / Light / Dark + 9 WCAG-calibrated palettes
   ========================================================= */
(function () {
  "use strict";

  const MODE_KEY = "valhalla_theme_mode_v1";
  const ACCENT_KEY = "valhalla_theme_accent_v1";

  const PALETTES = {
    aurora: {
      id: "aurora",
      labelFa: "فیروزه‌ای والهالا",
      shortFa: "فیروزه‌ای",
      swatch: "#16D0BA",
      dark: {
        accent: "#16D0BA",
        hover: "#26E6CF",
        bright: "#67F7E5",
        rgb: "22, 208, 186",
        onAccent: "#111314",
      },
      light: {
        accent: "#0A8E81",
        hover: "#077469",
        bright: "#16D0BA",
        rgb: "10, 142, 129",
        onAccent: "#FDFEFE",
      },
    },
    sapphire: {
      id: "sapphire",
      labelFa: "آبی یخی نوردیک",
      shortFa: "آبی یخی",
      swatch: "#38BDF8",
      dark: {
        accent: "#38BDF8",
        hover: "#60CEFA",
        bright: "#A5E8FF",
        rgb: "56, 189, 248",
        onAccent: "#0B1319",
      },
      light: {
        accent: "#0277BD",
        hover: "#015D94",
        bright: "#0EA5E9",
        rgb: "2, 119, 189",
        onAccent: "#FDFEFE",
      },
    },
    amber: {
      id: "amber",
      labelFa: "طلایی خورشیدی",
      shortFa: "طلایی",
      swatch: "#F59E0B",
      dark: {
        accent: "#F59E0B",
        hover: "#FBBF24",
        bright: "#FDE68A",
        rgb: "245, 158, 11",
        onAccent: "#16120B",
      },
      light: {
        accent: "#B45309",
        hover: "#92400E",
        bright: "#F59E0B",
        rgb: "180, 83, 9",
        onAccent: "#FDFEFE",
      },
    },
    violet: {
      id: "violet",
      labelFa: "بنفش سایبری",
      shortFa: "بنفش",
      swatch: "#A855F7",
      dark: {
        accent: "#A855F7",
        hover: "#C084FC",
        bright: "#E9D5FF",
        rgb: "168, 85, 247",
        onAccent: "#130B1B",
      },
      light: {
        accent: "#7E22CE",
        hover: "#6B21A8",
        bright: "#A855F7",
        rgb: "126, 34, 206",
        onAccent: "#FDFEFE",
      },
    },
    emerald: {
      id: "emerald",
      labelFa: "زمرد افسانه‌ای",
      shortFa: "زمرد",
      swatch: "#10B981",
      dark: {
        accent: "#10B981",
        hover: "#34D399",
        bright: "#6EE7B7",
        rgb: "16, 185, 129",
        onAccent: "#0A1612",
      },
      light: {
        accent: "#047857",
        hover: "#065F46",
        bright: "#10B981",
        rgb: "4, 120, 87",
        onAccent: "#FDFEFE",
      },
    },
    hotpink: {
      id: "hotpink",
      labelFa: "هات پینک نئونی",
      shortFa: "هات پینک",
      swatch: "#FF3EA5",
      dark: {
        accent: "#FF3EA5",
        hover: "#FF6BC0",
        bright: "#FFA8D8",
        rgb: "255, 62, 165",
        onAccent: "#180A12",
      },
      light: {
        accent: "#C21872",
        hover: "#9D125B",
        bright: "#EC4899",
        rgb: "194, 24, 114",
        onAccent: "#FDFEFE",
      },
    },
    rose: {
      id: "rose",
      labelFa: "رز شیشه‌ای",
      shortFa: "رز",
      swatch: "#FB7185",
      dark: {
        accent: "#FB7185",
        hover: "#FDA4AF",
        bright: "#FFE4E6",
        rgb: "251, 113, 133",
        onAccent: "#1A0B0E",
      },
      light: {
        accent: "#BE2E53",
        hover: "#9B2040",
        bright: "#F43F5E",
        rgb: "190, 46, 83",
        onAccent: "#FDFEFE",
      },
    },
    garnet: {
      id: "garnet",
      labelFa: "گارنت یاقوتی",
      shortFa: "گارنت",
      swatch: "#C81E3A",
      dark: {
        accent: "#F24455",
        hover: "#FF6675",
        bright: "#FF9CA6",
        rgb: "242, 68, 85",
        onAccent: "#19080A",
      },
      light: {
        accent: "#981629",
        hover: "#780F1E",
        bright: "#D92642",
        rgb: "152, 22, 41",
        onAccent: "#FDFEFE",
      },
    },
    phosphor: {
      id: "phosphor",
      labelFa: "سبز فسفری سایبری",
      shortFa: "سبز فسفری",
      swatch: "#7FFF24",
      dark: {
        accent: "#7FFF24",
        hover: "#A1FF5C",
        bright: "#C8FF9E",
        rgb: "127, 255, 36",
        onAccent: "#081403",
      },
      light: {
        accent: "#3A7A00",
        hover: "#2B5C00",
        bright: "#65A30D",
        rgb: "58, 122, 0",
        onAccent: "#FDFEFE",
      },
    },
  };

  const TZ_COORDS = {
    "Asia/Tehran": [35.6892, 51.389],
    "Asia/Dubai": [25.2048, 55.2708],
    "Europe/Istanbul": [41.0082, 28.9784],
    "Europe/London": [51.5072, -0.1276],
    "Europe/Berlin": [52.52, 13.405],
    "Europe/Paris": [48.8566, 2.3522],
    "America/New_York": [40.7128, -74.006],
    "America/Los_Angeles": [34.0522, -118.2437],
    "America/Toronto": [43.6532, -79.3832],
    "Asia/Tokyo": [35.6762, 139.6503],
  };

  function getEstimatedCoords(now) {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz && TZ_COORDS[tz]) {
        return { lat: TZ_COORDS[tz][0], lon: TZ_COORDS[tz][1] };
      }
    } catch {
      // Fallback below
    }
    // Derive approximate longitude from local UTC offset; default mid-northern latitude
    const utcOffsetHours = -now.getTimezoneOffset() / 60;
    return { lat: 35.6892, lon: utcOffsetHours * 15 };
  }

  /* محاسبه نجومی دقیق طلوع و غروب خورشید (معادله NOAA Solar Position) */
  function getSolarSchedule(date = new Date()) {
    const { lat, lon } = getEstimatedCoords(date);
    const startOfYear = new Date(date.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((date - startOfYear) / 86400000);
    const tzOffsetMin = -date.getTimezoneOffset();

    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;

    function calcEventMinutes(isSunrise) {
      const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + ((isSunrise ? 6 : 18) - 12) / 24);
      const eqTime =
        229.18 *
        (0.000075 +
          0.001868 * Math.cos(gamma) -
          0.032077 * Math.sin(gamma) -
          0.014615 * Math.cos(2 * gamma) -
          0.040849 * Math.sin(2 * gamma));

      const decl =
        0.006918 -
        0.399912 * Math.cos(gamma) +
        0.070257 * Math.sin(gamma) -
        0.006758 * Math.cos(2 * gamma) +
        0.000907 * Math.sin(2 * gamma) -
        0.002697 * Math.cos(3 * gamma) +
        0.00148 * Math.sin(3 * gamma);

      const zenith = 90.833 * rad;
      const cosHA =
        Math.cos(zenith) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl);

      const clamped = Math.max(-0.99, Math.min(0.99, cosHA));
      const haDeg = Math.acos(clamped) * deg * (isSunrise ? 1 : -1);
      const utcMinutes = 720 - 4 * (lon + haDeg) - eqTime;
      return Math.round(utcMinutes + tzOffsetMin);
    }

    const sunriseMin = calcEventMinutes(true);
    const sunsetMin = calcEventMinutes(false);
    const nowMin = date.getHours() * 60 + date.getMinutes();
    const isDaylight = nowMin >= sunriseMin && nowMin < sunsetMin;

    return {
      sunriseMin,
      sunsetMin,
      nowMin,
      isDaylight,
      theme: isDaylight ? "light" : "dark",
    };
  }

  function formatPersianTime(totalMinutes) {
    const mins = ((totalMinutes % 1440) + 1440) % 1440;
    const h = String(Math.floor(mins / 60)).padStart(2, "0");
    const m = String(mins % 60).padStart(2, "0");
    return `${h}:${m}`.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  }

  function getStoredMode() {
    try {
      const m = localStorage.getItem(MODE_KEY);
      return m === "light" || m === "dark" || m === "auto" ? m : "auto";
    } catch {
      return "auto";
    }
  }

  function getStoredAccent() {
    try {
      const a = localStorage.getItem(ACCENT_KEY);
      return a && PALETTES[a] ? a : "aurora";
    } catch {
      return "aurora";
    }
  }

  function applyTheme(modeOverride, accentOverride, persist = true) {
    const mode = modeOverride || getStoredMode();
    const accentId = accentOverride && PALETTES[accentOverride] ? accentOverride : getStoredAccent();

    if (persist) {
      try {
        localStorage.setItem(MODE_KEY, mode);
        localStorage.setItem(ACCENT_KEY, accentId);
      } catch {
        // Ignore private browsing quota issues
      }
    }

    const solar = getSolarSchedule(new Date());
    const effectiveTheme = mode === "auto" ? solar.theme : mode;
    const palette = PALETTES[accentId] || PALETTES.aurora;
    const tone = palette[effectiveTheme];

    const root = document.documentElement;
    root.dataset.theme = effectiveTheme;
    root.dataset.themeMode = mode;
    root.dataset.accent = accentId;
    root.style.colorScheme = effectiveTheme;

    root.style.setProperty("--accent", tone.accent);
    root.style.setProperty("--accent-hover", tone.hover);
    root.style.setProperty("--accent-bright", tone.bright);
    root.style.setProperty("--accent-text", tone.accent);
    root.style.setProperty("--accent-rgb", tone.rgb);
    root.style.setProperty("--on-accent", tone.onAccent);
    root.style.setProperty("--accent-surface", `rgba(${tone.rgb}, ${effectiveTheme === "light" ? 0.1 : 0.11})`);
    root.style.setProperty("--accent-surface-hover", `rgba(${tone.rgb}, ${effectiveTheme === "light" ? 0.16 : 0.18})`);
    root.style.setProperty("--accent-border", `rgba(${tone.rgb}, ${effectiveTheme === "light" ? 0.34 : 0.38})`);
    root.style.setProperty("--glass-edge-strong", `rgba(${tone.rgb}, 0.54)`);

    syncUIControls(mode, accentId, effectiveTheme, solar);
    syncEmbeddedFrames(effectiveTheme, tone);
  }

  function syncEmbeddedFrames(effectiveTheme, tone) {
    document.querySelectorAll("iframe").forEach((frame) => {
      try {
        if (frame.contentDocument) {
          const docRoot = frame.contentDocument.documentElement;
          docRoot.dataset.theme = effectiveTheme;
          docRoot.style.setProperty("--vp-accent", tone.accent);
          docRoot.style.setProperty("--vp-accent-hover", tone.hover);
          docRoot.style.setProperty("--vp-accent-bright", tone.bright);
          docRoot.style.setProperty("--vp-accent-text", tone.accent);
          docRoot.style.setProperty("--vp-on-accent", tone.onAccent);
          docRoot.style.setProperty("--vp-accent-surface", `rgba(${tone.rgb}, 0.12)`);
          docRoot.style.setProperty("--vp-accent-border", `rgba(${tone.rgb}, 0.36)`);
        }
      } catch {
        // Cross-origin frame
      }
      try {
        frame.contentWindow?.postMessage(
          { type: "valhalla-theme-update", theme: effectiveTheme, tone },
          "*"
        );
      } catch {
        // Ignore postMessage restriction
      }
    });
  }

  function syncUIControls(mode, accentId, effectiveTheme, solar) {
    const toggleBtn = document.getElementById("theme-studio-toggle");
    const statusText = document.getElementById("theme-solar-status");
    if (toggleBtn) {
      toggleBtn.dataset.effective = effectiveTheme;
      const sunIcon = toggleBtn.querySelector(".theme-ico-sun");
      const moonIcon = toggleBtn.querySelector(".theme-ico-moon");
      if (sunIcon && moonIcon) {
        sunIcon.style.display = effectiveTheme === "light" ? "block" : "none";
        moonIcon.style.display = effectiveTheme === "dark" ? "block" : "none";
      }
    }

    if (statusText) {
      const sr = formatPersianTime(solar.sunriseMin);
      const ss = formatPersianTime(solar.sunsetMin);
      const stateLabel =
        mode === "auto"
          ? effectiveTheme === "light"
            ? "حالت روز (طلوع تا غروب)"
            : "حالت شب (غروب تا طلوع)"
          : mode === "light"
            ? "انتخاب دستی: روشن"
            : "انتخاب دستی: تیره";
      statusText.textContent = `${stateLabel} · طلوع ${sr} · غروب ${ss}`;
    }

    document.querySelectorAll("[data-theme-mode-opt]").forEach((btn) => {
      const active = btn.dataset.themeModeOpt === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll("[data-theme-swatch]").forEach((btn) => {
      const active = btn.dataset.themeSwatch === accentId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function injectThemeStudioUI() {
    const leftActions = document.querySelector(".nav-actions-left");
    const mobileToggle = document.getElementById("mobile-toggle");
    if (!leftActions || document.getElementById("theme-studio-toggle")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "theme-studio-toggle";
    btn.className = "btn btn-hud theme-studio-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "theme-studio-popover");
    btn.setAttribute("aria-label", "تنظیم رنگ و حالت روشن/تیره سایت");
    btn.title = "تم روز و شب + رنگ اختصاصی";
    btn.innerHTML = `
      <span class="hud-btn-frame" aria-hidden="true">
        <span class="cta-corner cta-tl"></span>
        <span class="cta-corner cta-br"></span>
      </span>
      <svg class="theme-ico-sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
      </svg>
      <svg class="theme-ico-moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
      </svg>
    `;

    if (mobileToggle && mobileToggle.parentElement === leftActions) {
      leftActions.insertBefore(btn, mobileToggle);
    } else {
      leftActions.appendChild(btn);
    }

    const navInner = document.querySelector(".nav-inner");
    if (navInner && !document.getElementById("theme-studio-popover")) {
      const pop = document.createElement("div");
      pop.id = "theme-studio-popover";
      pop.className = "theme-studio-popover";
      pop.hidden = true;
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", "تنظیمات تم و رنگ سایت");

      const swatchesHtml = Object.values(PALETTES)
        .map(
          (p) => `
          <button
            type="button"
            class="theme-swatch-btn"
            data-theme-swatch="${p.id}"
            title="${p.labelFa}"
            aria-label="رنگ ${p.labelFa}"
            aria-pressed="false"
            style="--swatch-color:${p.swatch}"
          >
            <span class="swatch-dot" aria-hidden="true"></span>
            <small>${p.shortFa || p.labelFa.split(" ")[0]}</small>
          </button>`
        )
        .join("");

      pop.innerHTML = `
        <div class="theme-pop-head">
          <strong>شخصی‌سازی تم و رنگ والهالا</strong>
          <button type="button" class="search-close theme-pop-close" id="theme-pop-close" aria-label="بستن پنل تم">&times;</button>
        </div>
        <p class="theme-solar-status" id="theme-solar-status"></p>

        <div class="theme-pop-group">
          <span class="theme-pop-label">چرخه نور (طلوع تا غروب)</span>
          <div class="theme-mode-row" role="group" aria-label="انتخاب حالت روشن یا تیره">
            <button type="button" class="btn btn-hud btn-sm" data-theme-mode-opt="auto" aria-pressed="false">خودکار ☀🌙</button>
            <button type="button" class="btn btn-hud btn-sm" data-theme-mode-opt="light" aria-pressed="false">روشن ☀</button>
            <button type="button" class="btn btn-hud btn-sm" data-theme-mode-opt="dark" aria-pressed="false">تیره 🌙</button>
          </div>
        </div>

        <div class="theme-pop-group">
          <span class="theme-pop-label">پالت رنگ تاکیدی</span>
          <div class="theme-swatch-grid">${swatchesHtml}</div>
        </div>
      `;

      navInner.appendChild(pop);

      const setOpen = (open) => {
        pop.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
      };

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const searchPanel = document.getElementById("site-search");
        if (searchPanel && !searchPanel.hidden) {
          searchPanel.hidden = true;
          document.getElementById("search-toggle")?.setAttribute("aria-expanded", "false");
        }
        setOpen(pop.hidden);
      });

      pop.addEventListener("click", (e) => {
        const closeBtn = e.target.closest("#theme-pop-close");
        if (closeBtn) {
          setOpen(false);
          return;
        }
        const modeBtn = e.target.closest("[data-theme-mode-opt]");
        if (modeBtn) {
          applyTheme(modeBtn.dataset.themeModeOpt, null, true);
          return;
        }
        const swBtn = e.target.closest("[data-theme-swatch]");
        if (swBtn) {
          applyTheme(null, swBtn.dataset.themeSwatch, true);
        }
      });

      document.addEventListener("click", (e) => {
        if (!pop.hidden && !e.target.closest("#theme-studio-popover, #theme-studio-toggle")) {
          setOpen(false);
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !pop.hidden) setOpen(false);
      });
    }

    const mode = getStoredMode();
    const accent = getStoredAccent();
    const solar = getSolarSchedule(new Date());
    syncUIControls(mode, accent, mode === "auto" ? solar.theme : mode, solar);
  }

  // اعمال فوری پیش از رندر بدنه برای جلوگیری از پرش رنگ
  applyTheme(null, null, false);

  document.addEventListener("DOMContentLoaded", () => {
    injectThemeStudioUI();
    applyTheme(null, null, false);
    document.querySelectorAll("iframe").forEach((frame) => {
      frame.addEventListener("load", () => applyTheme(null, null, false));
    });
  });

  // بروزرسانی خودکار دقیق سرِ تغییر طلوع/غروب (هر ۱ دقیقه)
  setInterval(() => {
    if (getStoredMode() === "auto") {
      applyTheme("auto", null, false);
    }
  }, 60000);

  // همگام‌سازی فوری در صورت تغییر تم در تب دیگر
  window.addEventListener("storage", (e) => {
    if (e.key === MODE_KEY || e.key === ACCENT_KEY) {
      applyTheme(null, null, false);
    }
  });

  window.ValhallaTheme = {
    apply: applyTheme,
    getSolarSchedule,
  };
})();
