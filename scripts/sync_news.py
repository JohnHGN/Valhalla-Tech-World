#!/usr/bin/env python3
"""Valhalla Real-Time News Aggregator, Deduplicator & Persian Localizer.

Fetches live RSS/Atom feeds defined in assets/news/sources.json for both:
  1. Valhalla Tech News (9 tech publishers)
  2. Valhalla Gaming News (9 gaming publishers)

Features:
  - Per-source independent management & health reporting
  - Strict recency window (drops stale/old articles so old stories never pose as fresh)
  - Multi-layer deduplication (canonical URL + token Jaccard + SequenceMatcher + seen history)
  - Automatic RSS image & og:image extraction
  - Topic categorization for Tech & Gaming
  - Cached Persian translation + exclusive editorial summary (no full-article scraping)
  - Emits JSON & JS bundles cleanly consumed by index.html, tech-news.html, and gaming-news.html
"""

from __future__ import annotations

import argparse
import concurrent.futures
import difflib
import email.utils
import hashlib
import html
import json
import pathlib
import re
import subprocess
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parent.parent
NEWS_DIR = ROOT / "assets" / "news"
SOURCES_PATH = NEWS_DIR / "sources.json"
CACHE_PATH = NEWS_DIR / "translation-cache.json"
SEEN_PATH = NEWS_DIR / "seen-index.json"

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

STOPWORDS = {
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of",
    "with", "by", "from", "as", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
    "may", "might", "can", "into", "over", "under", "about", "after", "before",
    "new", "now", "here", "this", "that", "these", "those", "its", "it", "you",
    "your", "our", "their", "out", "up", "off", "how", "why", "what", "when",
    "who", "which", "all", "more", "most", "just", "first", "says", "said",
    "report", "reports", "review", "news", "update", "official", "reveals",
}

TECH_CATEGORY_RULES: dict[str, list[str]] = {
    "ai": [
        "ai", "artificial intelligence", "openai", "chatgpt", "gpt", "claude",
        "anthropic", "gemini", "llm", "machine learning", "neural", "copilot",
        "deepseek", "mistral", "perplexity", "midjourney", "robot", "robotics",
        "model", "inference", "agentic", "grok", "xai", "sora",
        "هوش مصنوعی", "چت‌جی‌پی‌تی", "چت جی پی تی", "جمینای", "اوپن‌ای‌آی", "مدل زبانی", "ربات",
    ],
    "hardware": [
        "cpu", "gpu", "nvidia", "geforce", "rtx", "amd", "radeon", "ryzen",
        "intel", "core ultra", "processor", "chip", "chipset", "tsmc", "ram",
        "ddr5", "ssd", "nvme", "motherboard", "pc build", "benchmark", "overclock",
        "quantum", "silicon", "snapdragon", "m4", "m5", "arm", "oled monitor",
        "کارت گرافیک", "پردازنده", "تراشه", "سخت‌افزار", "مادربرد", "انویدیا", "اینتل", "کوانتومی",
    ],
    "gadgets": [
        "iphone", "ipad", "macbook", "pixel", "galaxy", "samsung", "laptop",
        "smartphone", "phone", "tablet", "watch", "earbuds", "headphones",
        "camera", "tv", "foldable", "wearable", "vision pro", "drone", "usb-c",
        "speaker", "smart home", "display", "router",
        "گوشی", "موبایل", "آیفون", "گلکسی", "شیائومی", "لپ‌تاپ", "لپ تاپ", "ساعت هوشمند", "تبلت", "نمایشگر", "گجت",
    ],
    "software": [
        "windows", "macos", "ios", "android", "linux", "browser", "chrome",
        "safari", "firefox", "security", "vulnerability", "zero-day", "malware",
        "ransomware", "breach", "hack", "privacy", "encryption", "vpn", "cloud",
        "aws", "azure", "open source", "github", "app", "update", "patch",
        "ویندوز", "اندروید", "امنیت", "هک", "آسیب‌پذیری", "باج‌افزار", "لینوکس", "اینترنت", "اپلیکیشن",
    ],
}

GAMING_CATEGORY_RULES: dict[str, list[str]] = {
    "pc": [
        "steam", "pc gamer", "pc", "valve", "epic games", "gog", "steam deck",
        "handheld", "mod", "mods", "indie", "early access", "geforce", "dlss",
        "fsr", "proton", "windows", "mouse", "keyboard", "frame rate", "fps",
        "استیم", "پی‌سی", "کامپیوتر", "ماد", "مستقل", "فریم",
    ],
    "console": [
        "playstation", "ps5", "ps4", "psvr", "sony", "xbox", "game pass",
        "nintendo", "switch", "switch 2", "mario", "zelda", "metroid",
        "dualsense", "controller", "exclusive", "console",
        "پلی‌استیشن", "پلی استیشن", "سونی", "ایکس‌باکس", "ایکس باکس", "گیم‌پس", "نینتندو", "سوییچ", "کنسول",
    ],
    "releases": [
        "trailer", "reveal", "announced", "announce", "release date", "launch",
        "launches", "gameplay", "showcase", "demo", "beta", "dlc", "expansion",
        "sequel", "remake", "remaster", "gta", "elden ring", "monster hunter",
        "death stranding", "doom", "witcher", "assassin", "cyberpunk", "resident evil",
        "تریلر", "رونمایی", "تاریخ انتشار", "گیم‌پلی", "ريمیک", "ریمیک", "معرفی", "به‌روزرسانی",
    ],
    "industry": [
        "studio", "layoff", "layoffs", "acquisition", "acquired", "publisher",
        "ceo", "developer", "sales", "earnings", "union", "strike", "cancel",
        "delayed", "delay", "esports", "award", "bafta", "tga", "gdc", "sony",
        "microsoft", "ubisoft", "ea", "take-two", "capcom", "sega", "square enix",
        "rockstar", "blizzard", "cd projekt", "fromsoftware", "activision",
        "استودیو", "راک‌استار", "راک استار", "یوبی‌سافت", "یوبی سافت", "بلیزارد", "فروش", "تأخیر", "صنعت",
    ],
}

BRAND_HINTS_FA: dict[str, str] = {
    "ai": "هوش مصنوعی",
    "hardware": "سخت‌افزار",
    "gadgets": "گجت و محصولات دیجیتال",
    "software": "نرم‌افزار و امنیت",
    "pc": "بازی‌های PC و استیم",
    "console": "کنسول‌ها و عناوین انحصاری",
    "releases": "معرفی و تریلر بازی‌ها",
    "industry": "صنعت گیم و استودیوها",
}

BAD_IMAGE_PATTERNS = (
    "pixel.", "tracker", "1x1", "spacer", "blank.gif", "gravatar.com",
    "favicon", "logo-small", "sprite", "doubleclick", "scorecardresearch",
)


def clean_text(raw: str | None) -> str:
    if not raw:
        return ""
    txt = html.unescape(raw)
    txt = re.sub(r"<script[^>]*>.*?</script>", " ", txt, flags=re.I | re.S)
    txt = re.sub(r"<style[^>]*>.*?</style>", " ", txt, flags=re.I | re.S)
    txt = re.sub(r"<[^>]+>", " ", txt)
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt


def has_persian_script(text: str | None) -> bool:
    return len(re.findall(r"[\u0600-\u06FF]", text or "")) >= 4


def fetch_url(url: str, timeout: int = 12, accept: str = "*/*") -> tuple[str, str]:
    """Return (body_text, error_msg). Uses urllib with bounded curl fallback."""
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": accept,
        "Accept-Language": "fa-IR,fa;q=0.9,en-US;q=0.9,en;q=0.8",
    }
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read(1_500_000)
            if resp.headers.get("Content-Encoding", "").lower() == "gzip":
                import gzip
                raw = gzip.decompress(raw)
            charset = resp.headers.get_content_charset() or "utf-8"
            return raw.decode(charset, errors="replace"), ""
    except urllib.error.HTTPError as exc:
        if exc.code in (400, 401, 404, 406, 410, 451):
            return "", f"HTTP {exc.code}"
        err_primary = str(exc)
    except Exception as exc:
        err_primary = str(exc)

    # Fallback via curl (handles macOS cert bundles & gzip cleanly if needed)
    try:
        proc = subprocess.run(
            [
                "curl", "-fsSL", "--compressed",
                "--connect-timeout", "5",
                "--max-time", str(timeout),
                "-A", USER_AGENT,
                "-H", f"Accept: {accept}",
                url,
            ],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout + 3,
            check=True,
        )
        return proc.stdout, ""
    except Exception as exc2:
        err_msg = f"{err_primary} | curl: {exc2}"
        return "", err_msg[:220]


def canonicalize_url(url: str) -> str:
    if not url:
        return ""
    try:
        parsed = urllib.parse.urlsplit(url.strip())
        scheme = "https"
        netloc = parsed.netloc.lower()
        if netloc.startswith("www."):
            netloc = netloc[4:]
        qs = urllib.parse.parse_qsl(parsed.query, keep_blank_values=False)
        filtered = [
            (k, v)
            for k, v in qs
            if not k.lower().startswith("utm_")
            and k.lower() not in {"ref", "source", "fbclid", "gclid", "mc_cid", "mc_eid", "taid", "ocid", "cmpid", "guccounter", "guce_referrer"}
        ]
        path = parsed.path.rstrip("/") or "/"
        query = urllib.parse.urlencode(filtered)
        return urllib.parse.urlunsplit((scheme, netloc, path, query, ""))
    except Exception:
        return url.strip()


def parse_datetime(raw: str | None) -> datetime | None:
    if not raw:
        return None
    s = raw.strip()
    try:
        dt = email.utils.parsedate_to_datetime(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception:
        pass
    try:
        iso = s.replace("Z", "+00:00")
        dt = datetime.fromisoformat(iso)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception:
        return None


def local_tag(el: ET.Element) -> str:
    return el.tag.split("}", 1)[-1].lower() if "}" in el.tag else el.tag.lower()


def is_valid_image_url(url: str | None) -> bool:
    if not url:
        return False
    low = url.strip().lower()
    if not (low.startswith("https://") or low.startswith("http://")):
        return False
    return not any(bad in low for bad in BAD_IMAGE_PATTERNS)


def extract_image_from_html(snippet_html: str) -> str:
    if not snippet_html:
        return ""
    for m in re.finditer(r'<img[^>]+(?:src|data-src)=["\']([^"\']+)["\'][^>]*>', snippet_html, flags=re.I):
        candidate = html.unescape(m.group(1).strip())
        if is_valid_image_url(candidate):
            return candidate
    return ""


def extract_item_image(item: ET.Element, raw_html_blocks: list[str]) -> str:
    # 1. Inspect media:content / media:thumbnail / enclosure / image
    best_url = ""
    best_score = -1
    for child in item.iter():
        tag = local_tag(child)
        if tag in ("content", "thumbnail"):
            url = (child.attrib.get("url") or "").strip()
            media_type = (child.attrib.get("type") or "").lower()
            medium = (child.attrib.get("medium") or "").lower()
            if url and (not media_type or media_type.startswith("image/") or medium == "image") and is_valid_image_url(url):
                try:
                    w = int(child.attrib.get("width", "0") or 0)
                except ValueError:
                    w = 0
                score = w if w > 0 else (700 if tag == "content" else 500)
                if score > best_score:
                    best_score = score
                    best_url = url
        elif tag == "enclosure":
            url = (child.attrib.get("url") or "").strip()
            etype = (child.attrib.get("type") or "").lower()
            if url and etype.startswith("image/") and is_valid_image_url(url):
                if 650 > best_score:
                    best_score = 650
                    best_url = url
        elif tag == "link" and child.attrib.get("rel") == "enclosure":
            url = (child.attrib.get("href") or "").strip()
            etype = (child.attrib.get("type") or "").lower()
            if url and etype.startswith("image/") and is_valid_image_url(url):
                if 620 > best_score:
                    best_score = 620
                    best_url = url

    if best_url:
        return best_url

    # 2. Scan description/content HTML for embedded <img>
    for blk in raw_html_blocks:
        found = extract_image_from_html(blk)
        if found:
            return found

    return ""


def fetch_og_image(article_url: str) -> str:
    if not article_url or "news.google.com" in article_url:
        return ""
    body, err = fetch_url(article_url, timeout=6, accept="text/html,application/xhtml+xml")
    if err or not body:
        return ""
    head_chunk = body[:45000]
    patterns = [
        r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']',
        r'<meta[^>]+name=["\']twitter:image(?::src)?["\'][^>]+content=["\']([^"\']+)["\']',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']twitter:image(?::src)?["\']',
    ]
    for pat in patterns:
        m = re.search(pat, head_chunk, flags=re.I)
        if m:
            candidate = html.unescape(m.group(1).strip())
            if candidate.startswith("//"):
                candidate = "https:" + candidate
            if is_valid_image_url(candidate):
                return candidate
    return ""


def parse_feed_xml(xml_text: str, source: dict[str, Any], max_age_days: int, now_utc: datetime) -> list[dict[str, Any]]:
    # Strip leading BOM/whitespace
    cleaned = xml_text.lstrip("\ufeff \t\r\n")
    root = ET.fromstring(cleaned)
    root_name = local_tag(root)

    raw_entries: list[ET.Element] = []
    if root_name == "rss" or root_name == "rdf":
        raw_entries = [el for el in root.iter() if local_tag(el) == "item"]
    elif root_name == "feed":
        raw_entries = [el for el in root if local_tag(el) == "entry"]
    else:
        raw_entries = [el for el in root.iter() if local_tag(el) in ("item", "entry")]

    cutoff = now_utc - timedelta(days=max_age_days)
    items: list[dict[str, Any]] = []

    for entry in raw_entries[:35]:
        title = ""
        link = ""
        pub_dt: datetime | None = None
        summary_html = ""
        content_html = ""
        categories: list[str] = []

        for child in entry:
            tag = local_tag(child)
            if tag == "title" and not title:
                title = clean_text("".join(child.itertext()))
            elif tag == "link":
                href = (child.attrib.get("href") or "").strip()
                rel = (child.attrib.get("rel") or "alternate").lower()
                text_link = (child.text or "").strip()
                if href and rel == "alternate" and not link:
                    link = href
                elif text_link and not link:
                    link = text_link
                elif href and not link and rel != "enclosure":
                    link = href
            elif tag in ("pubdate", "published", "updated", "date") and pub_dt is None:
                pub_dt = parse_datetime((child.text or "").strip())
            elif tag in ("description", "summary") and not summary_html:
                summary_html = "".join(child.itertext())
            elif tag in ("encoded", "content") and not content_html:
                content_html = "".join(child.itertext())
            elif tag == "category":
                cat_val = (child.attrib.get("term") or child.text or "").strip()
                if cat_val:
                    categories.append(clean_text(cat_val))

        if not title or not link:
            continue
        if pub_dt is None:
            continue
        if pub_dt < cutoff:
            continue
        if pub_dt > now_utc + timedelta(minutes=15):
            pub_dt = now_utc

        if src_clean_suffix := source.get("cleanGoogleSuffix"):
            title = re.sub(r"\s+-\s+[^-]{2,45}$", "", title).strip()

        desc_clean = clean_text(summary_html)
        cont_clean = clean_text(content_html)
        raw_excerpt = cont_clean if len(cont_clean) > len(desc_clean) + 40 else (desc_clean or cont_clean)
        if src_clean_suffix and ("http" in raw_excerpt or raw_excerpt.count("  ") > 1 or len(raw_excerpt) < 40):
            # خوراک Google News فهرست لینک HTML دارد، خلاصهٔ تمیز تحریریه جایگزین می‌شود
            raw_excerpt = ""
        # Keep excerpt rich (3-5 lines / up to ~620 chars / ~4 sentences) while still a concise summary
        if len(raw_excerpt) > 640:
            sentences = re.split(r"(?<=[.!?])\s+", raw_excerpt)
            clipped = " ".join(sentences[:4]).strip()
            raw_excerpt = clipped[:620].rsplit(" ", 1)[0] + "..." if len(clipped) > 620 else clipped

        # Source keyword include / exclude rules (keep automotive or cinema-only stories out)
        hay_filter = f"{title} {raw_excerpt}".lower()
        ex_words = [str(w).lower() for w in source.get("excludeKeywords", [])]
        req_words = [str(w).lower() for w in source.get("requireAnyKeywords", [])]
        if ex_words and any(w in hay_filter for w in ex_words):
            continue
        if req_words and not any(w in hay_filter for w in req_words):
            continue

        img_url = extract_item_image(entry, [content_html, summary_html])
        canon_url = canonicalize_url(link)

        items.append({
            "sourceId": source["id"],
            "sourceName": source["name"],
            "sourceLanguage": source.get("language") or ("fa" if has_persian_script(title) else "en"),
            "sourceHomepage": source["homepage"],
            "sourcePriority": int(source.get("priority", 5)),
            "defaultCategory": source.get("defaultCategory", ""),
            "titleEn": title,
            "excerptEn": raw_excerpt,
            "url": link.strip(),
            "canonicalUrl": canon_url,
            "publishedAt": pub_dt.isoformat(),
            "publishedTs": pub_dt.timestamp(),
            "image": img_url,
            "feedCategories": categories[:5],
        })

    return items


def normalize_title_tokens(title: str) -> tuple[str, set[str], set[str]]:
    clean_tit = re.sub(r"[^\w\u0600-\u06FF\s]", " ", title.lower())
    clean_tit = clean_tit.replace("ي", "ی").replace("ك", "ک").replace("\u200c", " ")
    words = [w for w in clean_tit.split() if len(w) >= 2 and w not in STOPWORDS]
    entities = {w for w in words if any(ch.isdigit() for ch in w) or len(w) >= 5}
    return " ".join(words), set(words), entities


def are_duplicate_stories(a: dict[str, Any], b: dict[str, Any], window_hours: int) -> bool:
    if a["canonicalUrl"] == b["canonicalUrl"]:
        return True
    if abs(a["publishedTs"] - b["publishedTs"]) > window_hours * 3600:
        return False

    norm_a, tok_a, ent_a = a["_norm"]
    norm_b, tok_b, ent_b = b["_norm"]
    if not tok_a or not tok_b:
        return False

    ratio = difflib.SequenceMatcher(None, norm_a, norm_b).ratio()
    if ratio >= 0.66:
        return True

    union = len(tok_a | tok_b)
    inter = len(tok_a & tok_b)
    jaccard = inter / union if union else 0.0
    if jaccard >= 0.52:
        return True

    shared_entities = len(ent_a & ent_b)
    if shared_entities >= 2 and jaccard >= 0.34:
        return True

    return False


def deduplicate_articles(
    candidates: list[dict[str, Any]],
    window_hours: int,
    max_articles: int,
    max_per_source: int = 5,
) -> tuple[list[dict[str, Any]], int]:
    """Keep highest-quality story per cluster; enforce per-source cap so all outlets & studios appear."""
    for item in candidates:
        item["_norm"] = normalize_title_tokens(item["titleEn"])

    # Prefer newest, then with image, then higher priority
    ordered = sorted(
        candidates,
        key=lambda x: (
            int(x["publishedTs"] // 1800),
            1 if x["image"] else 0,
            x["sourcePriority"],
            x["publishedTs"],
        ),
        reverse=True,
    )

    kept: list[dict[str, Any]] = []
    seen_urls: set[str] = set()
    dup_count = 0

    for item in ordered:
        c_url = item["canonicalUrl"]
        if c_url in seen_urls:
            dup_count += 1
            continue

        matched_primary = None
        for existing in kept:
            if are_duplicate_stories(item, existing, window_hours):
                matched_primary = existing
                break

        if matched_primary is not None:
            dup_count += 1
            also = matched_primary.setdefault("alsoReportedBy", [])
            if item["sourceName"] != matched_primary["sourceName"] and item["sourceName"] not in also:
                also.append(item["sourceName"])
            if not matched_primary["image"] and item["image"]:
                matched_primary["image"] = item["image"]
            continue

        seen_urls.add(c_url)
        item.setdefault("alsoReportedBy", [])
        kept.append(item)

    # First pass: round-robin by source (newest first per source) so official studios and Iranian outlets always appear alongside high-frequency blogs
    by_source: dict[str, list[dict[str, Any]]] = {}
    kept.sort(key=lambda x: x["publishedTs"], reverse=True)
    for item in kept:
        by_source.setdefault(item["sourceId"], []).append(item)

    # Order sources by their freshest article timestamp
    source_order = sorted(by_source.keys(), key=lambda sid: by_source[sid][0]["publishedTs"], reverse=True)
    diverse_picked: list[dict[str, Any]] = []
    overflow: list[dict[str, Any]] = []

    for round_idx in range(max_per_source):
        for sid in source_order:
            lst = by_source[sid]
            if round_idx < len(lst):
                if len(diverse_picked) < max_articles:
                    diverse_picked.append(lst[round_idx])
                else:
                    overflow.append(lst[round_idx])

    for sid in source_order:
        if len(by_source[sid]) > max_per_source:
            overflow.extend(by_source[sid][max_per_source:])

    if len(diverse_picked) < max_articles and overflow:
        overflow.sort(key=lambda x: x["publishedTs"], reverse=True)
        diverse_picked.extend(overflow[: max_articles - len(diverse_picked)])

    diverse_picked.sort(key=lambda x: x["publishedTs"], reverse=True)
    for item in diverse_picked:
        item.pop("_norm", None)

    return diverse_picked[:max_articles], dup_count


def classify_category(channel_id: str, item: dict[str, Any]) -> str:
    rules = TECH_CATEGORY_RULES if channel_id == "tech" else GAMING_CATEGORY_RULES
    haystack = " ".join([
        item["titleEn"],
        item["excerptEn"],
        " ".join(item.get("feedCategories", [])),
    ]).lower().replace("ي", "ی").replace("ك", "ک")

    best_cat = item.get("defaultCategory") or next(iter(rules))
    best_score = 0
    for cat_id, keywords in rules.items():
        score = 0
        for kw in keywords:
            is_fa_kw = has_persian_script(kw) or any("\u0600" <= ch <= "\u06FF" for ch in kw)
            matched = (kw in haystack) if is_fa_kw else bool(re.search(r"\b" + re.escape(kw) + r"\b", haystack))
            if matched:
                score += 2 if kw in item["titleEn"].lower() else 1
        if score > best_score:
            best_score = score
            best_cat = cat_id

    return best_cat


def load_json_file(path: pathlib.Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


_TRANSLATE_CACHE_LOCK = threading.Lock()


def translate_text_to_fa(text: str, cache: dict[str, str]) -> str:
    clean = (text or "").strip()
    if not clean:
        return ""
    key = hashlib.md5(clean.encode("utf-8")).hexdigest()
    with _TRANSLATE_CACHE_LOCK:
        cached = cache.get(key, "")
    if cached:
        return cached

    # Try Google Translate public endpoint first
    q = urllib.parse.quote(clean[:1200])
    url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fa&dt=t&q={q}"
    body, err = fetch_url(url, timeout=6, accept="application/json")
    if not err and body:
        try:
            data = json.loads(body)
            translated = "".join(part[0] for part in data[0] if part and part[0]).strip()
            if translated:
                with _TRANSLATE_CACHE_LOCK:
                    cache[key] = translated
                return translated
        except Exception:
            pass

    # Fallback: MyMemory API
    mm_url = f"https://api.mymemory.translated.net/get?q={urllib.parse.quote(clean[:480])}&langpair=en|fa"
    body2, err2 = fetch_url(mm_url, timeout=6, accept="application/json")
    if not err2 and body2:
        try:
            data2 = json.loads(body2)
            translated2 = (data2.get("responseData", {}) or {}).get("translatedText", "").strip()
            if translated2 and "MYMEMORY WARNING" not in translated2.upper():
                with _TRANSLATE_CACHE_LOCK:
                    cache[key] = translated2
                return translated2
        except Exception:
            pass

    return ""


def build_persian_localization(
    channel_id: str,
    item: dict[str, Any],
    category_id: str,
    cat_label_fa: str,
    cache: dict[str, str],
) -> tuple[str, str, list[str]]:
    raw_title = item["titleEn"]
    raw_excerpt = item["excerptEn"]
    is_fa = item.get("sourceLanguage") == "fa" or has_persian_script(raw_title)

    if is_fa:
        title_fa = raw_title
        excerpt_fa = raw_excerpt
    else:
        title_fa = translate_text_to_fa(raw_title, cache) or raw_title
        excerpt_fa = translate_text_to_fa(raw_excerpt, cache) if raw_excerpt else ""

    source_name = item["sourceName"]
    topic_phrase = BRAND_HINTS_FA.get(category_id, cat_label_fa)

    if excerpt_fa:
        excerpt_fa = excerpt_fa.rstrip(" .،؛") + "."
        if len(excerpt_fa) < 220:
            summary_fa = (
                f"{excerpt_fa} "
                f"این گزارش در حوزهٔ {topic_phrase} توسط رسانهٔ معتبر {source_name} منتشر شده و جزئیات تازه‌ای از روند تحولات، واکنش کاربران و پیامدهای فنی آن را پوشش می‌دهد. "
                f"برای مطالعهٔ متن کامل، تصاویر بیشتر و مستندات اصلی می‌توانید مستقیماً وارد لینک مرجع خبر شوید."
            )
        else:
            summary_fa = (
                f"{excerpt_fa} "
                f"این گزارش در حوزهٔ {topic_phrase} توسط رسانهٔ معتبر {source_name} منتشر شده است."
            )
    else:
        summary_fa = (
            f"گزارش جدید {source_name} دربارهٔ «{title_fa}» در بخش {topic_phrase} منتشر شد که جنبه‌های فنی و تازه‌ترین جزئیات این رویداد را بررسی می‌کند. "
            f"برای مطالعهٔ متن کامل، تحلیل‌ها و جزئیات اصلی می‌توانید از طریق لینک مرجع اقدام کنید."
        )

    highlights = [
        f"دسته‌بندی موضوعی: {cat_label_fa} ({topic_phrase})",
        f"منبع اصلی انتشار: {source_name}" + (
            f" · بازتاب هم‌زمان در {', '.join(item['alsoReportedBy'][:3])}"
            if item.get("alsoReportedBy")
            else ""
        ),
    ]
    return title_fa, summary_fa, highlights


def make_article_id(channel_id: str, canonical_url: str, title_en: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title_en.lower()).strip("-")[:42].strip("-") or channel_id
    digest = hashlib.sha1(canonical_url.encode("utf-8")).hexdigest()[:8]
    return f"{channel_id}-{slug}-{digest}"


def _parse_iso_ts(value: str) -> float:
    if not value:
        return 0.0
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.timestamp()
    except Exception:
        return 0.0


def merge_articles_no_loss(
    existing: list[dict[str, Any]],
    incoming: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Merge existing and incoming articles without deleting older items."""
    by_key: dict[str, dict[str, Any]] = {}
    url_to_key: dict[str, str] = {}

    def _upsert(art: dict[str, Any], prefer_incoming: bool) -> None:
        if not isinstance(art, dict):
            return
        aid = str(art.get("id") or "").strip()
        curl = canonicalize_url(str(art.get("url") or ""))
        if not aid and not curl:
            return
        existing_key = aid if aid in by_key else (url_to_key.get(curl) if curl else None)
        if existing_key is None:
            key = aid or curl
            by_key[key] = dict(art)
            if curl:
                url_to_key[curl] = key
            return

        prev = by_key[existing_key]
        if prefer_incoming:
            merged = dict(prev)
            merged.update(art)
            if not art.get("image") and prev.get("image"):
                merged["image"] = prev["image"]
            if not art.get("summaryFa") and prev.get("summaryFa"):
                merged["summaryFa"] = prev["summaryFa"]
            if not art.get("titleFa") and prev.get("titleFa"):
                merged["titleFa"] = prev["titleFa"]
            prev_also = prev.get("alsoReportedBy") or []
            new_also = art.get("alsoReportedBy") or []
            if prev_also or new_also:
                seen_src: list[str] = []
                for name in [*new_also, *prev_also]:
                    if name and name not in seen_src and name != merged.get("sourceName"):
                        seen_src.append(name)
                merged["alsoReportedBy"] = seen_src
            by_key[existing_key] = merged
        else:
            if not prev.get("image") and art.get("image"):
                prev["image"] = art["image"]
        if curl:
            url_to_key[curl] = existing_key

    for art in existing or []:
        _upsert(art, prefer_incoming=False)
    for art in incoming or []:
        _upsert(art, prefer_incoming=True)

    merged_list = list(by_key.values())
    merged_list.sort(key=lambda a: _parse_iso_ts(str(a.get("publishedAt") or "")), reverse=True)
    return merged_list


def sync_channel(
    channel_cfg: dict[str, Any],
    cache: dict[str, str],
    seen_index: dict[str, Any],
    now_utc: datetime,
    skip_og_scrape: bool = False,
) -> tuple[dict[str, Any], dict[str, Any]]:
    channel_id = channel_cfg["id"]
    max_age_days = int(channel_cfg.get("maxAgeDays", 10))
    window_hours = int(channel_cfg.get("dedupeWindowHours", 48))
    max_articles = int(channel_cfg.get("maxArticles", 60))
    max_per_source = int(channel_cfg.get("maxPerSource", 5))
    cat_map = {c["id"]: c["labelFa"] for c in channel_cfg.get("categories", [])}

    enabled_sources = [s for s in channel_cfg.get("sources", []) if s.get("enabled", True)]

    def fetch_one_source(src: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        t0 = time.monotonic()
        last_err = ""
        for feed_url in src.get("feeds", []):
            xml_body, err = fetch_url(
                feed_url,
                timeout=16,
                accept="application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
            )
            if err or not xml_body:
                last_err = err or "Empty response"
                continue
            try:
                parsed = parse_feed_xml(xml_body, src, max_age_days, now_utc)
                latency_ms = int((time.monotonic() - t0) * 1000)
                return {
                    "id": src["id"],
                    "name": src["name"],
                    "homepage": src["homepage"],
                    "status": "ok",
                    "feedUsed": feed_url,
                    "count": len(parsed),
                    "latencyMs": latency_ms,
                    "noteFa": src.get("noteFa", ""),
                }, parsed
            except Exception as exc:
                last_err = f"XML parse failed ({feed_url}): {exc}"

        latency_ms = int((time.monotonic() - t0) * 1000)
        return {
            "id": src["id"],
            "name": src["name"],
            "homepage": src["homepage"],
            "status": "error",
            "feedUsed": (src.get("feeds") or [""])[0],
            "count": 0,
            "latencyMs": latency_ms,
            "error": last_err[:180],
            "noteFa": src.get("noteFa", ""),
        }, []

    raw_items: list[dict[str, Any]] = []
    source_reports: list[dict[str, Any]] = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        for report, items in pool.map(fetch_one_source, enabled_sources):
            source_reports.append(report)
            raw_items.extend(items)

    ok_sources = sum(1 for r in source_reports if r["status"] == "ok")

    # Preserve existing live feed and full permanent archive
    out_json = NEWS_DIR / f"{channel_id}-news.json"
    archive_json = NEWS_DIR / f"{channel_id}-archive.json"
    existing_live = load_json_file(out_json, {})
    existing_archive = load_json_file(archive_json, {})
    existing_live_articles = existing_live.get("articles") or []
    existing_archive_articles = existing_archive.get("articles") or []

    if not raw_items and (existing_live_articles or existing_archive_articles):
        preserved_archive = merge_articles_no_loss(existing_archive_articles, existing_live_articles)
        if existing_live:
            existing_live["sourceReports"] = source_reports
            existing_live["lastAttemptAt"] = now_utc.isoformat()
            existing_live["syncWarning"] = "همگام‌سازی زنده موقتاً با خطای شبکه مواجه شد؛ آرشیو معتبر اخیر حفظ شده است."
            existing_live.setdefault("stats", {})["archiveTotal"] = len(preserved_archive)
        archive_payload = {
            "channel": channel_id,
            "titleFa": channel_cfg["titleFa"],
            "titleEn": channel_cfg["titleEn"],
            "subtitleFa": channel_cfg["subtitleFa"],
            "updatedAt": (existing_live.get("updatedAt") or now_utc.isoformat()),
            "isArchive": True,
            "categories": channel_cfg["categories"],
            "stats": {
                "published": len(preserved_archive),
                "archiveTotal": len(preserved_archive),
                "sourcesOk": ok_sources,
                "sourcesTotal": len(enabled_sources),
            },
            "sourceReports": source_reports,
            "articles": preserved_archive,
        }
        return existing_live or archive_payload, archive_payload

    deduped, removed_dups = deduplicate_articles(raw_items, window_hours, max_articles, max_per_source=max_per_source)

    # Fetch og:image concurrently for top direct items missing RSS thumbnails
    missing_img_items = [
        it for it in deduped
        if not it["image"] and "news.google.com" not in it.get("url", "")
    ][:20]
    if missing_img_items and not skip_og_scrape:
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            og_urls = list(pool.map(lambda it: fetch_og_image(it["url"]), missing_img_items))
        for it, og in zip(missing_img_items, og_urls):
            if og:
                it["image"] = og

    # Update persistent seen-index and localize concurrently
    channel_seen = seen_index.setdefault(channel_id, {})
    final_articles: list[dict[str, Any]] = []

    def _localize_one(it: dict[str, Any]) -> tuple[str, str, str, list[str]]:
        cat_id = classify_category(channel_id, it)
        cat_label_fa = cat_map.get(cat_id, cat_id)
        title_fa, summary_fa, highlights_fa = build_persian_localization(
            channel_id, it, cat_id, cat_label_fa, cache
        )
        return cat_id, cat_label_fa, title_fa, summary_fa, highlights_fa

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as loc_pool:
        localized_rows = list(loc_pool.map(_localize_one, deduped))

    for idx, (it, (cat_id, cat_label_fa, title_fa, summary_fa, highlights_fa)) in enumerate(zip(deduped, localized_rows)):
        article_id = make_article_id(channel_id, it["canonicalUrl"], it["titleEn"])

        # Maintain firstSeenAt so an already-seen item keeps its original publication anchor
        seen_rec = channel_seen.get(it["canonicalUrl"])
        if not seen_rec:
            channel_seen[it["canonicalUrl"]] = {
                "id": article_id,
                "firstSeenAt": now_utc.isoformat(),
                "publishedAt": it["publishedAt"],
            }

        final_articles.append({
            "id": article_id,
            "channel": channel_id,
            "category": cat_id,
            "categoryFa": cat_label_fa,
            "titleFa": title_fa,
            "titleEn": "" if it.get("sourceLanguage") == "fa" else it["titleEn"],
            "isPersianSource": it.get("sourceLanguage") == "fa",
            "summaryFa": summary_fa,
            "highlightsFa": highlights_fa,
            "image": it["image"],
            "sourceId": it["sourceId"],
            "sourceName": it["sourceName"],
            "sourceHomepage": it["sourceHomepage"],
            "url": it["url"],
            "publishedAt": it["publishedAt"],
            "alsoReportedBy": it.get("alsoReportedBy", []),
            "featured": idx < 3,
        })

    # Merge with prior live articles so temporary source failures never drop recent items
    live_articles = merge_articles_no_loss(existing_live_articles, final_articles)[:max_articles]
    for idx, art in enumerate(live_articles):
        art["featured"] = idx < 3

    # Build permanent non-destructive archive (zero deletions, no maxAgeDays/maxArticles cap)
    archive_articles = merge_articles_no_loss(
        merge_articles_no_loss(existing_archive_articles, existing_live_articles),
        final_articles,
    )
    for idx, art in enumerate(archive_articles):
        art["featured"] = idx < 3

    # Track published counts per source alongside raw fetched counts
    live_pub_counts: dict[str, int] = {}
    for a in live_articles:
        live_pub_counts[a["sourceId"]] = live_pub_counts.get(a["sourceId"], 0) + 1
    archive_pub_counts: dict[str, int] = {}
    for a in archive_articles:
        archive_pub_counts[a["sourceId"]] = archive_pub_counts.get(a["sourceId"], 0) + 1

    live_reports = []
    archive_reports = []
    seen_report_ids: set[str] = set()
    for rep in source_reports:
        rid = rep["id"]
        seen_report_ids.add(rid)
        live_rep = dict(rep)
        live_rep["publishedCount"] = live_pub_counts.get(rid, 0)
        live_reports.append(live_rep)
        arch_rep = dict(rep)
        arch_rep["publishedCount"] = archive_pub_counts.get(rid, 0)
        archive_reports.append(arch_rep)

    # Ensure retired/historical sources that still have archived articles appear in archive filters
    for a in archive_articles:
        sid = a.get("sourceId")
        if sid and sid not in seen_report_ids:
            seen_report_ids.add(sid)
            archive_reports.append({
                "id": sid,
                "name": a.get("sourceName") or sid,
                "homepage": a.get("sourceHomepage") or "",
                "status": "ok",
                "count": 0,
                "publishedCount": archive_pub_counts.get(sid, 0),
                "noteFa": "موجود در آرشیو",
            })

    # Prune seen index entries older than 30 days (archive itself stays permanent)
    cutoff_30 = (now_utc - timedelta(days=30)).isoformat()
    seen_index[channel_id] = {
        k: v for k, v in channel_seen.items() if (v.get("publishedAt") or "") >= cutoff_30
    }

    live_payload = {
        "channel": channel_id,
        "titleFa": channel_cfg["titleFa"],
        "titleEn": channel_cfg["titleEn"],
        "subtitleFa": channel_cfg["subtitleFa"],
        "updatedAt": now_utc.isoformat(),
        "maxAgeDays": max_age_days,
        "categories": channel_cfg["categories"],
        "stats": {
            "totalFetched": len(raw_items),
            "duplicatesRemoved": removed_dups,
            "published": len(live_articles),
            "archiveTotal": len(archive_articles),
            "sourcesOk": ok_sources,
            "sourcesTotal": len(enabled_sources),
        },
        "sourceReports": live_reports,
        "articles": live_articles,
    }
    archive_payload = {
        "channel": channel_id,
        "titleFa": channel_cfg["titleFa"],
        "titleEn": channel_cfg["titleEn"],
        "subtitleFa": channel_cfg["subtitleFa"],
        "updatedAt": now_utc.isoformat(),
        "isArchive": True,
        "categories": channel_cfg["categories"],
        "stats": {
            "totalFetched": len(raw_items),
            "duplicatesRemoved": removed_dups,
            "published": len(archive_articles),
            "archiveTotal": len(archive_articles),
            "sourcesOk": ok_sources,
            "sourcesTotal": len(enabled_sources),
        },
        "sourceReports": archive_reports,
        "articles": archive_articles,
    }
    return live_payload, archive_payload


def write_channel_outputs(
    channel_id: str,
    payload: dict[str, Any],
    archive_payload: dict[str, Any] | None = None,
) -> None:
    json_path = NEWS_DIR / f"{channel_id}-news.json"
    js_path = NEWS_DIR / f"{channel_id}-news.js"
    archive_path = NEWS_DIR / f"{channel_id}-archive.json"
    global_var = "__VALHALLA_TECH_NEWS__" if channel_id == "tech" else "__VALHALLA_GAMING_NEWS__"
    serialized = json.dumps(payload, ensure_ascii=False, indent=2)
    json_path.write_text(serialized + "\n", encoding="utf-8")
    js_path.write_text(f"window.{global_var} = {serialized};\n", encoding="utf-8")
    if archive_payload is not None:
        compact = json.dumps(archive_payload, ensure_ascii=False, separators=(",", ":"))
        archive_path.write_text(compact + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync Valhalla Tech & Gaming News")
    parser.add_argument("--channel", choices=["all", "tech", "gaming"], default="all")
    parser.add_argument("--skip-og", action="store_true", help="Skip og:image scraping pass")
    args = parser.parse_args()

    NEWS_DIR.mkdir(parents=True, exist_ok=True)
    config = load_json_file(SOURCES_PATH, {})
    channels = config.get("channels", {})
    if not channels:
        raise SystemExit(f"Missing channels config in {SOURCES_PATH}")

    cache = load_json_file(CACHE_PATH, {})
    seen_index = load_json_file(SEEN_PATH, {})
    now_utc = datetime.now(timezone.utc)

    target_ids = ["tech", "gaming"] if args.channel == "all" else [args.channel]
    for cid in target_ids:
        if cid not in channels:
            continue
        payload, archive_payload = sync_channel(
            channels[cid],
            cache=cache,
            seen_index=seen_index,
            now_utc=now_utc,
            skip_og_scrape=args.skip_og,
        )
        write_channel_outputs(cid, payload, archive_payload)
        st = payload["stats"]
        print(
            f"[{cid}] synced {st['sourcesOk']}/{st['sourcesTotal']} sources | "
            f"fetched={st['totalFetched']} | deduped=-{st['duplicatesRemoved']} | "
            f"live={st['published']} | archive={st.get('archiveTotal', st['published'])}"
        )

    # Cap translation cache neatly at ~600 latest entries
    if len(cache) > 600:
        trimmed = list(cache.items())[-600:]
        cache = dict(trimmed)

    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SEEN_PATH.write_text(json.dumps(seen_index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
