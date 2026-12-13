/* =========================================================
   Valhalla Wallpaper Gallery Logic & Auto-Loader (gallery.js)
   ========================================================= */

const GALLERY_LIKES_KEY = "valhalla_liked_wallpapers_v1";
const GITHUB_CACHE_KEY = "valhalla_github_wallpapers_cache_v1";
const GITHUB_REPO = "johnhgn/Valhalla-Tech-World";
const GITHUB_BRANCH = "main";
const GITHUB_WALLPAPERS_PATH = "assets/wallpapers";
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

const CATEGORY_META = {
  all: {
    fa: "همهٔ تصاویر پس‌زمینه دسکتاپ",
    en: "ALL WALLPAPERS · OPTIMIZED FOR MAC & WINDOWS",
  },
  favorites: {
    fa: "پس‌زمینه‌های محبوب شما (علاقه‌مندی‌ها)",
    en: "YOUR LIKED COLLECTION · SAVED LOCALLY",
  },
  "dark-amoled": {
    fa: "تم تاریک، مشکی عمیق و AMOLED",
    en: "DARK & AMOLED EDITION · HIGH CONTRAST",
  },
  "mac-minimal": {
    fa: "مک‌بوک، ستاپ‌های مینیمال و کلین",
    en: "MAC RETINA & MINIMAL DESKTOP SETUPS",
  },
  nature: {
    fa: "طبیعت بکر، کوهستان، اقیانوس و آسمان",
    en: "EPIC LANDSCAPES & NATURE IN 4K–8K",
  },
  "space-abstract": {
    fa: "فضا، کهکشان، نورپردازی و انتزاعی",
    en: "COSMOS, NEON GEOMETRY & ABSTRACT ART",
  },
  city: {
    fa: "شهر، معماری مدرن و فرهنگ شهری",
    en: "URBAN SKYLINE, ARCHITECTURE & STREET",
  },
  gaming: { fa: "بازی‌ها و شخصیت‌های سینمایی", en: "GAMES, HEROES & CINEMATIC WORLDS" },
  cars: { fa: "خودروهای اسپرت و سوپراسپرت", en: "SPORTS CARS & AUTOMOTIVE WALLPAPERS" },
  wildlife: { fa: "حیات‌وحش و حیوانات", en: "WILDLIFE & ANIMAL PORTRAITS" },
  other: { fa: "تصاویر متنوع و موضوعی", en: "CURATED WALLPAPERS & OTHER THEMES" },
};

const FOLDER_ALIASES = {
  dark: "dark-amoled",
  "dark-amoled": "dark-amoled",
  amoled: "dark-amoled",
  night: "dark-amoled",
  mac: "mac-minimal",
  "mac-minimal": "mac-minimal",
  minimal: "mac-minimal",
  windows: "mac-minimal",
  setup: "mac-minimal",
  nature: "nature",
  mountain: "nature",
  mountains: "nature",
  landscape: "nature",
  space: "space-abstract",
  abstract: "space-abstract",
  "space-abstract": "space-abstract",
  neon: "space-abstract",
  city: "city",
  urban: "city",
  architecture: "city",
  gaming: "gaming", games: "gaming", cars: "cars", automotive: "cars", wildlife: "wildlife", animals: "wildlife", other: "other",
};

let allWallpapers = [];
let filteredWallpapers = [];
let currentCategory = "all";
let currentOsFilter = "all";
let currentSearch = "";
let activeLightboxIndex = -1;
let likedIds = loadLikedIds();

function toPersianDigits(value) {
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadLikedIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(GALLERY_LIKES_KEY) || "[]");
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
}

function saveLikedIds() {
  try {
    localStorage.setItem(GALLERY_LIKES_KEY, JSON.stringify([...likedIds]));
  } catch {
    // Ignore storage quota errors
  }
}

function hasImageExtension(name) {
  const idx = name.lastIndexOf(".");
  if (idx === -1) return false;
  return IMAGE_EXTENSIONS.has(name.slice(idx).toLowerCase());
}

function normalizeCategoryFromPath(relPath) {
  const clean = relPath.replace(/^assets\/wallpapers\/?/i, "");
  const parts = clean.split("/").filter(Boolean);
  if (parts.length > 1) {
    const folder = parts[0].toLowerCase();
    if (FOLDER_ALIASES[folder]) return FOLDER_ALIASES[folder];
  }
  const low = clean.toLowerCase();
  for (const [key, cat] of Object.entries(FOLDER_ALIASES)) {
    if (low.includes(key)) return cat;
  }
  return inferWallpaperCategory(clean);
}

function inferWallpaperCategory(value = "") {
  const text = String(value).toLowerCase();
  const matches = (pattern) => pattern.test(text);
  if (matches(/call[-_ ]of[-_ ]duty|battlefield|delta[-_ ]force|mortal[-_ ]shell|black[-_ ]myth|sun[-_ ]wukong|gears[-_ ]of[-_ ]war|red[-_ ]dead|cyberpunk|grand[-_ ]theft[-_ ]auto|gta[-_ ]|spider[-_ ]?man|spiderman|marvel|devil[-_ ]may[-_ ]cry|witcher|warhammer|pubg|jinx|kratos|thor|wonder[-_ ]woman|hulk|joker|harley[-_ ]quinn/)) return "gaming";
  if (matches(/porsche|\\bbmw\\b|ford[-_ ]mustang|ferrari|lamborghini|bugatti|automotive/)) return "cars";
  if (matches(/deer|duck|retriever|rabbit|wildlife|animals?/)) return "wildlife";
  if (matches(/nasa|cosmic|cosmos|galaxy|space|planet|abstract|neon[-_ ]laser|geometric/)) return "space-abstract";
  if (matches(/\\bcity\\b|urban|architecture|skyline|new[-_ ]york|eiffel|paris|tokyo|street|apple[-_ ]store|church|canal|riverboat/)) return "city";
  if (matches(/nature|landscape|forest|mountains?|waterfall|falls|sunrise|sunset|ocean|sea|island|lake|desert|flowers?|trees?|valley|cliff|coast|dolomites|faroe|iceland|skye|queensland/)) return "nature";
  if (matches(/noir|midnight|dark[-_ ]|amoled/)) return "dark-amoled";
  if (matches(/minimal|macbook|desktop[-_ ]setup|computer[-_ ]setup|apple[-_ ]store/)) return "mac-minimal";
  return "other";
}

function formatAutoTitle(filename) {
  const base = filename.replace(/\.[^.]+$/, "").replace(/[-_]+unsplash$/i, "");
  const clean = base.replace(/[-_]+/g, " ").trim();
  return clean ? clean.replace(/\b\w/g, (c) => c.toUpperCase()) : filename;
}

function createAutoWallpaperEntry(relSrc, sizeBytes = 0) {
  const file = relSrc.split("/").pop();
  const titleEn = formatAutoTitle(file);
  const category = normalizeCategoryFromPath(relSrc);
  return {
    id: file.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    file,
    src: relSrc,
    thumb: relSrc,
    titleFa: titleEn,
    titleEn,
    photographer: "Valhalla Collection",
    category,
    secondaryCategories: [],
    platforms: ["mac", "windows"],
    tags: ["جدید", "Desktop", "Mac", "Windows"],
    descriptionFa: "پس‌زمینه باکیفیت دسکتاپ؛ هماهنگ با نمایشگرهای مک و ویندوز.",
    accent: "#16d0ba",
    width: 3840,
    height: 2160,
    resolution: "کیفیت اصلی",
    resBadge: "AUTO HD",
    aspect: "Desktop Wallpaper",
    sizeMB: sizeBytes ? Number((sizeBytes / (1024 * 1024)).toFixed(2)) : null,
    source: "auto-detected",
    isNew: true,
  };
}

/* ---------- خواندن لیست اولیه از manifest.json / manifest.js ---------- */
async function loadBaseManifest() {
  let items = [];
  if (location.protocol !== "file:") {
    try {
      const res = await fetch(`assets/wallpapers/manifest.json?ts=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) items = data.items;
      }
    } catch {
      // Fall back to manifest.js global below
    }
  }
  if (!items.length && window.__VALHALLA_WALLPAPERS__ && Array.isArray(window.__VALHALLA_WALLPAPERS__.items)) {
    items = window.__VALHALLA_WALLPAPERS__.items;
  }
  return items.map((item) => ({ ...item }));
}

/* ---------- اسکن خودکار پوشه لوکال در سرور توسعه (http-server / nginx / python) ---------- */
async function scanLocalDirectory(knownFiles) {
  if (location.protocol === "file:") return [];
  const discovered = [];
  const foldersToCheck = ["assets/wallpapers/"];

  for (const folder of foldersToCheck) {
    try {
      const res = await fetch(folder, { cache: "no-store" });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("text/html")) continue;
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const links = [...doc.querySelectorAll("a[href]")];

      for (const a of links) {
        const rawHref = decodeURIComponent(a.getAttribute("href") || "").split("?")[0];
        if (!rawHref || rawHref.startsWith("..") || rawHref.startsWith("http") || rawHref.includes("thumbs")) continue;

        if (rawHref.endsWith("/") && !rawHref.startsWith("/")) {
          const sub = `${folder}${rawHref}`;
          if (!foldersToCheck.includes(sub) && foldersToCheck.length < 12) {
            foldersToCheck.push(sub);
          }
          continue;
        }

        const cleanName = rawHref.split("/").pop();
        if (!cleanName || cleanName.startsWith(".") || !hasImageExtension(cleanName)) continue;
        const relSrc = rawHref.startsWith("assets/") ? rawHref : `${folder}${cleanName}`;
        if (!knownFiles.has(cleanName.toLowerCase()) && !knownFiles.has(relSrc.toLowerCase())) {
          knownFiles.add(cleanName.toLowerCase());
          discovered.push(createAutoWallpaperEntry(relSrc));
        }
      }
    } catch {
      // Directory listing disabled on static host, skip quietly
    }
  }
  return discovered;
}

/* ---------- اسکن خودکار مخزن گیت‌هاب (برای آپلود مستقیم تصاویر جدید) ---------- */
async function scanGitHubFolder(knownFiles, forceRefresh = false) {
  if (location.protocol === "file:") return [];

  try {
    if (!forceRefresh) {
      const cachedRaw = sessionStorage.getItem(GITHUB_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.ts < 5 * 60 * 1000 && Array.isArray(cached.items)) {
          return cached.items.filter(
            (item) => !knownFiles.has(item.file.toLowerCase()) && !knownFiles.has(item.src.toLowerCase())
          );
        }
      }
    }

    const discovered = [];
    const queue = [GITHUB_WALLPAPERS_PATH];
    let scannedDirs = 0;

    while (queue.length && scannedDirs < 10) {
      const dirPath = queue.shift();
      scannedDirs += 1;
      const apiUrl = `https://api.github.com/repos/${GITHUB_REPO}/contents/${dirPath}?ref=${GITHUB_BRANCH}`;
      const res = await fetch(apiUrl, { headers: { Accept: "application/vnd.github.v3+json" } });
      if (!res.ok) break;
      const entries = await res.json();
      if (!Array.isArray(entries)) continue;

      for (const entry of entries) {
        if (entry.type === "dir" && entry.name !== "thumbs" && !entry.name.startsWith(".")) {
          queue.push(entry.path);
        } else if (entry.type === "file" && hasImageExtension(entry.name) && !entry.name.startsWith(".")) {
          const relSrc = entry.path;
          if (!knownFiles.has(entry.name.toLowerCase()) && !knownFiles.has(relSrc.toLowerCase())) {
            knownFiles.add(entry.name.toLowerCase());
            const autoItem = createAutoWallpaperEntry(relSrc, entry.size || 0);
            // If file isn't yet deployed to Pages cache, download_url guarantees immediate preview!
            if (entry.download_url) autoItem.fallbackSrc = entry.download_url;
            discovered.push(autoItem);
          }
        }
      }
    }

    sessionStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: discovered }));
    return discovered;
  } catch {
    return [];
  }
}

async function loadAllWallpapers(forceRefresh = false) {
  const syncStatusEl = document.getElementById("telemetry-sync-status");
  if (syncStatusEl && forceRefresh) {
    syncStatusEl.textContent = "در حال بروزرسانی کلکسیون...";
  }

  const baseItems = await loadBaseManifest();
  const knownFiles = new Set();
  baseItems.forEach((item) => {
    if (item.file) knownFiles.add(item.file.toLowerCase());
    if (item.src) knownFiles.add(item.src.toLowerCase());
  });

  const [localNew, ghNew] = await Promise.all([
    scanLocalDirectory(knownFiles),
    scanGitHubFolder(knownFiles, forceRefresh),
  ]);

  const extraItems = [...localNew, ...ghNew];
  allWallpapers = [...extraItems, ...baseItems];

  const totalEl = document.getElementById("telemetry-total");
  if (totalEl) totalEl.textContent = toPersianDigits(allWallpapers.length);

  if (syncStatusEl) {
    syncStatusEl.textContent =
      extraItems.length > 0
        ? `${toPersianDigits(extraItems.length)} والپیپر جدید اضافه شد ✦`
        : "۴K تا ۸K · مناسب مک و ویندوز";
  }

  updateCategoryCounts();
  applyFilters();
}

function itemMatchesCategory(item, cat) {
  if (cat === "all") return true;
  if (cat === "favorites") return likedIds.has(item.id);
  if (item.category === cat) return true;
  return Array.isArray(item.secondaryCategories) && item.secondaryCategories.includes(cat);
}

function updateCategoryCounts() {
  document.querySelectorAll("[data-cat-count]").forEach((badge) => {
    const cat = badge.dataset.catCount;
    const count = allWallpapers.filter((item) => itemMatchesCategory(item, cat)).length;
    badge.textContent = toPersianDigits(count);
  });

  const favShortcutCount = document.getElementById("gallery-fav-count");
  if (favShortcutCount) favShortcutCount.textContent = toPersianDigits(likedIds.size);
}

function applyFilters() {
  const q = currentSearch.trim().toLowerCase();

  filteredWallpapers = allWallpapers.filter((item) => {
    if (!itemMatchesCategory(item, currentCategory)) return false;

    if (currentOsFilter !== "all") {
      const platforms = Array.isArray(item.platforms) ? item.platforms : ["mac", "windows"];
      if (!platforms.includes(currentOsFilter)) return false;
    }

    if (q) {
      const haystack = [
        item.titleFa,
        item.titleEn,
        item.photographer,
        item.category,
        item.resBadge,
        item.descriptionFa,
        ...(item.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const catInfo = CATEGORY_META[currentCategory] || CATEGORY_META.all;
  const activeTitleEl = document.getElementById("gallery-active-title");
  const activeSubEl = document.getElementById("gallery-active-sub");
  const shownEl = document.getElementById("gallery-shown-count");

  if (activeTitleEl) activeTitleEl.textContent = catInfo.fa;
  if (activeSubEl) activeSubEl.textContent = catInfo.en;
  if (shownEl) shownEl.textContent = `نمایش ${toPersianDigits(filteredWallpapers.length)} تصویر`;

  renderGrid();
}

function formatPlatformLabel(platforms = []) {
  const hasMac = platforms.includes("mac");
  const hasWin = platforms.includes("windows");
  if (hasMac && hasWin) return "Mac · Windows";
  if (hasMac) return "Mac Retina";
  if (hasWin) return "Windows";
  return "Desktop";
}

function renderGrid() {
  const grid = document.getElementById("wallpaper-grid");
  const emptyEl = document.getElementById("gallery-empty");
  if (!grid || !emptyEl) return;

  if (!filteredWallpapers.length) {
    grid.innerHTML = "";
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;
  grid.innerHTML = filteredWallpapers
    .map((item, idx) => {
      const liked = likedIds.has(item.id);
      const osTag = formatPlatformLabel(item.platforms);
      const thumbSrc = escapeHtml(item.thumb || item.src);
      const fullSrc = escapeHtml(item.src);
      const fallbackSrc = escapeHtml(item.fallbackSrc || item.src);

      return `
        <article class="wallpaper-card" data-wp-index="${idx}" data-wp-id="${escapeHtml(item.id)}">
          <div class="wp-corner-actions">
            <button
              type="button"
              class="wp-corner-btn wp-like-btn ${liked ? "is-liked" : ""}"
              data-like-id="${escapeHtml(item.id)}"
              aria-label="${liked ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}"
              aria-pressed="${liked}"
              title="پسندیدن تصویر"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            <a
              class="wp-corner-btn wp-download-btn"
              href="${fullSrc}"
              download="${escapeHtml(item.file)}"
              aria-label="دانلود ${escapeHtml(item.titleFa)}"
              title="دانلود کیفیت اصلی (${escapeHtml(item.resolution || "")})"
              data-wp-download
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>دانلود</span>
            </a>
          </div>

          <div
            class="wallpaper-media"
            role="button"
            tabindex="0"
            data-open-lightbox="${idx}"
            aria-label="پیش‌نمایش تمام‌صفحه ${escapeHtml(item.titleFa)}"
          >
            <img
              src="${thumbSrc}"
              alt="${escapeHtml(item.titleFa)}"
              loading="lazy"
              onerror="if(this.dataset.retried!=='1'){this.dataset.retried='1';this.src='${fallbackSrc}';}"
            />
            <div class="wallpaper-scrim" aria-hidden="true"></div>
          </div>

          <div class="wp-bottom-info">
            <div class="wp-badges-row">
              <span class="wp-res-badge" dir="ltr">${escapeHtml(item.resBadge || "4K")}</span>
              ${item.isNew ? '<span class="wp-new-pill">جدید ✦</span>' : ""}
              <span class="wp-os-tag" dir="ltr">${escapeHtml(osTag)}</span>
            </div>
            <h3 class="wp-title-fa">${escapeHtml(item.titleFa)}</h3>
            <div class="wp-sub-meta">
              <span dir="ltr">${escapeHtml(item.photographer || "Valhalla")}</span>
              <span dir="ltr">${escapeHtml(item.resolution || "")}${item.sizeMB ? ` · ${item.sizeMB} MB` : ""}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function toggleLike(id) {
  if (!id) return;
  if (likedIds.has(id)) {
    likedIds.delete(id);
  } else {
    likedIds.add(id);
  }
  saveLikedIds();
  updateCategoryCounts();

  document.querySelectorAll(`[data-like-id="${CSS.escape(id)}"]`).forEach((btn) => {
    const liked = likedIds.has(id);
    btn.classList.toggle("is-liked", liked);
    btn.setAttribute("aria-pressed", String(liked));
  });

  if (activeLightboxIndex >= 0 && filteredWallpapers[activeLightboxIndex]?.id === id) {
    syncLightboxLikeButton(id);
  }

  if (currentCategory === "favorites") {
    applyFilters();
  }
}

function syncLightboxLikeButton(id) {
  const btn = document.getElementById("lb-like-btn");
  const label = document.getElementById("lb-like-label");
  if (!btn || !label) return;
  const liked = likedIds.has(id);
  btn.classList.toggle("is-liked", liked);
  btn.setAttribute("aria-pressed", String(liked));
  label.textContent = liked ? "پسندیده شد ♥" : "پسندیدن";
}

function openLightbox(index) {
  const item = filteredWallpapers[index];
  if (!item) return;
  activeLightboxIndex = index;

  const modal = document.getElementById("wallpaper-lightbox");
  const img = document.getElementById("lb-image");
  const title = document.getElementById("lb-title");
  const titleEn = document.getElementById("lb-title-en");
  const desc = document.getElementById("lb-desc");
  const badges = document.getElementById("lb-badges");
  const dlBtn = document.getElementById("lb-download-btn");

  if (img) {
    img.src = item.src;
    img.alt = item.titleFa;
    img.onerror = () => {
      if (item.fallbackSrc && img.src !== item.fallbackSrc) img.src = item.fallbackSrc;
    };
  }
  if (title) title.textContent = item.titleFa;
  if (titleEn) titleEn.textContent = `${item.titleEn} · by ${item.photographer}`;
  if (desc) desc.textContent = item.descriptionFa || "";

  if (badges) {
    badges.innerHTML = `
      <span class="wp-res-badge" dir="ltr">${escapeHtml(item.resolution || item.resBadge)}</span>
      <span class="wp-os-tag" dir="ltr">${escapeHtml(formatPlatformLabel(item.platforms))}</span>
      ${item.sizeMB ? `<span class="wp-os-tag" dir="ltr">${item.sizeMB} MB</span>` : ""}
      <span class="wp-os-tag">${escapeHtml((CATEGORY_META[item.category] || CATEGORY_META.all).fa)}</span>
    `;
  }

  if (dlBtn) {
    dlBtn.href = item.src;
    dlBtn.setAttribute("download", item.file);
  }

  syncLightboxLikeButton(item.id);
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  const modal = document.getElementById("wallpaper-lightbox");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  activeLightboxIndex = -1;
  document.body.style.overflow = "";
}

function stepLightbox(delta) {
  if (!filteredWallpapers.length) return;
  const next = (activeLightboxIndex + delta + filteredWallpapers.length) % filteredWallpapers.length;
  openLightbox(next);
}

function setCategory(cat) {
  currentCategory = cat;
  document.querySelectorAll("[data-cat-filter]").forEach((tab) => {
    const active = tab.dataset.catFilter === cat;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  const favShortcut = document.getElementById("fav-filter-shortcut");
  if (favShortcut) {
    const favActive = cat === "favorites";
    favShortcut.classList.toggle("is-active", favActive);
    favShortcut.setAttribute("aria-pressed", String(favActive));
  }
  applyFilters();
}

function setupGalleryEvents() {
  document.addEventListener("click", (e) => {
    const catBtn = e.target.closest("[data-cat-filter]");
    if (catBtn) {
      setCategory(catBtn.dataset.catFilter);
      return;
    }

    const osBtn = e.target.closest("[data-os-filter]");
    if (osBtn) {
      currentOsFilter = osBtn.dataset.osFilter;
      document.querySelectorAll("[data-os-filter]").forEach((btn) => {
        const active = btn === osBtn;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      applyFilters();
      return;
    }

    const likeBtn = e.target.closest("[data-like-id]");
    if (likeBtn) {
      e.stopPropagation();
      toggleLike(likeBtn.dataset.likeId);
      return;
    }

    if (e.target.closest("[data-wp-download]")) {
      e.stopPropagation();
      return;
    }

    const openTrigger = e.target.closest("[data-open-lightbox]");
    if (openTrigger) {
      openLightbox(Number(openTrigger.dataset.openLightbox));
      return;
    }

    const modeBtn = e.target.closest("[data-preview-mode]");
    if (modeBtn) {
      const stage = document.getElementById("lb-stage");
      if (stage) stage.dataset.preview = modeBtn.dataset.previewMode;
      document.querySelectorAll("[data-preview-mode]").forEach((b) => {
        b.classList.toggle("is-active", b === modeBtn);
      });
      return;
    }

    if (e.target.closest("[data-close-lightbox]") || e.target.closest("#lb-close-btn")) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("[data-open-lightbox]")) {
      e.preventDefault();
      openLightbox(Number(e.target.dataset.openLightbox));
      return;
    }

    const modal = document.getElementById("wallpaper-lightbox");
    if (!modal || modal.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(1);
    if (e.key === "ArrowRight") stepLightbox(-1);
    if ((e.key === "l" || e.key === "L") && activeLightboxIndex >= 0) {
      toggleLike(filteredWallpapers[activeLightboxIndex]?.id);
    }
  });

  document.getElementById("lb-prev-btn")?.addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lb-next-btn")?.addEventListener("click", () => stepLightbox(1));
  document.getElementById("lb-like-btn")?.addEventListener("click", () => {
    if (activeLightboxIndex >= 0) {
      toggleLike(filteredWallpapers[activeLightboxIndex]?.id);
    }
  });

  document.getElementById("fav-filter-shortcut")?.addEventListener("click", () => {
    setCategory(currentCategory === "favorites" ? "all" : "favorites");
  });

  document.getElementById("gallery-random-btn")?.addEventListener("click", () => {
    if (!filteredWallpapers.length) return;
    const randIdx = Math.floor(Math.random() * filteredWallpapers.length);
    openLightbox(randIdx);
  });

  document.getElementById("gallery-sync-btn")?.addEventListener("click", () => {
    loadAllWallpapers(true);
  });

  document.getElementById("gallery-search-input")?.addEventListener("input", (e) => {
    currentSearch = e.target.value || "";
    applyFilters();
  });

  document.getElementById("gallery-reset-filters")?.addEventListener("click", () => {
    currentSearch = "";
    currentOsFilter = "all";
    const searchEl = document.getElementById("gallery-search-input");
    if (searchEl) searchEl.value = "";
    document.querySelectorAll("[data-os-filter]").forEach((btn) => {
      const active = btn.dataset.osFilter === "all";
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    setCategory("all");
  });

  window.addEventListener(
    "scroll",
    () => {
      const bar = document.getElementById("gallery-scroll-progress");
      if (!bar) return;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${docH > 0 ? Math.min(window.scrollY / docH, 1) : 0})`;
    },
    { passive: true }
  );
}

document.addEventListener("DOMContentLoaded", () => {
  setupGalleryEvents();
  loadAllWallpapers(false);
});
