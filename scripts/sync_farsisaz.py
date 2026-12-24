#!/usr/bin/env python3
"""Fetch live featured games & covers from https://farsisaz.com/ into assets/farsisaz/live-games.{json,js}.

Keeps the exact 5-game showcase count matching Valhalla's interactive Farsisaz simulator while
ensuring titles, platforms, and cover artwork stay synced with https://farsisaz.com/.
"""

from __future__ import annotations

import html
import json
import pathlib
import re
import subprocess
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "farsisaz"
JSON_PATH = OUT_DIR / "live-games.json"
JS_PATH = OUT_DIR / "live-games.js"
FARSISAZ_API = "https://farsisaz.com/wp-json/wc/store/v1/products?category=41&per_page=12&orderby=date&order=desc"
FARSISAZ_PC_CATEGORY_ID = 41
FARSISAZ_URL = "https://farsisaz.com/"

LOCAL_FALLBACKS = [
    "assets/artbooks/01-god-of-war-ragnarok.jpg",
    "assets/artbooks/02-cyberpunk-2077.jpg",
    "assets/artbooks/05-the-witcher.jpg",
    "assets/artbooks/03-elden-ring.jpg",
    "assets/artbooks/07-ac-valhalla.jpg",
]

# Bilingual subtitle preview enrichment for popular & newly featured Farsisaz titles
KNOWN_META: dict[str, dict[str, str]] = {
    "mafia-2-definitive-edition": {
        "tabLabel": "Mafia II",
        "speaker": "VITO SCALETTA · MAFIA II",
        "en": '"You live by the family, or you die alone."',
        "fa": "«گاهی برای رسیدن به رؤیای آمریکایی، باید از مسیری عبور کنی که هیچ راه برگشتی ندارد.»",
    },
    "grand-theft-auto-vi": {
        "tabLabel": "GTA VI",
        "speaker": "LUCIA · GRAND THEFT AUTO VI",
        "en": '"The only way we get through this is by sticking together."',
        "fa": "«تنها راهی که از این وضعیت بیرون بیاییم این است که پشت هم بایستیم.»",
    },
    "zero-parades-for-dead-spies": {
        "tabLabel": "Zero Parades",
        "speaker": "HERSHEL · ZERO PARADES",
        "en": '"The hardest mission is facing the past that never lets you go."',
        "fa": "«سخت‌ترین مأموریت، روبه‌رو شدن با گذشته‌ای است که هنوز رهایت نمی‌کند.»",
    },
    "metro-exodus": {
        "tabLabel": "Metro Exodus",
        "speaker": "ARTYOM · METRO EXODUS",
        "en": '"If not us, then who?"',
        "fa": "«اگر ما برای آینده نجنگیم، پس چه کسی می‌جنگد؟»",
    },
    "asassins-creed-origins": {
        "tabLabel": "AC Origins",
        "speaker": "BAYEK · ASSASSIN'S CREED ORIGINS",
        "en": '"Sleep? I never sleep. I just wait in the shadows."',
        "fa": "«خواب؟ من هرگز نمی‌خوابم؛ فقط در میان سایه‌ها منتظر می‌مانم.»",
    },
    "ace-combat-8-wings-of-theve": {
        "tabLabel": "Ace Combat 8",
        "speaker": "PILOT · ACE COMBAT 8",
        "en": '"When the sky falls, only one wing can reclaim it."',
        "fa": "«وقتی آسمان سقوط می‌کند، فقط یک خلبان می‌تواند دوباره آن را پس بگیرد.»",
    },
    "asassins-creed-unity": {
        "tabLabel": "AC Unity",
        "speaker": "ARNO DORIAN · ASSASSIN'S CREED UNITY",
        "en": '"Everything we do, everything we are, begins and ends with us."',
        "fa": "«هر کاری که می‌کنیم و هرچه هستیم، با خود ما آغاز می‌شود و به پایان می‌رسد.»",
    },
    "walking-dead-the-telltale-definitive-series": {
        "tabLabel": "The Walking Dead",
        "speaker": "CLEMENTINE · THE WALKING DEAD",
        "en": '"Keep moving forward. That is how we survive."',
        "fa": "«فقط به حرکت ادامه بده؛ این تنها راه زنده ماندن ماست.»",
    },
    "dark-souls-2": {
        "tabLabel": "Dark Souls II",
        "speaker": "EMERALD HERALD · DARK SOULS II",
        "en": '"Bearer of the curse, seek souls. Larger, more powerful souls."',
        "fa": "«ای حامل نفرین، در پی ارواح نیرومندتر از دل تاریکی بگذر.»",
    },
    "dark-souls-3": {
        "tabLabel": "Dark Souls III",
        "speaker": "FIRE KEEPER · DARK SOULS III",
        "en": '"Ashen One, hearest thou my voice still?"',
        "fa": "«ای خاکستر برگزیده، آیا هنوز صدای مرا می‌شنوی؟»",
    },
    "fatal-frame-ii-crimson-butterfly-remake": {
        "tabLabel": "Fatal Frame II",
        "speaker": "MIO AMAKURA · FATAL FRAME II",
        "en": '"Look through the lens, before the shadows claim us."',
        "fa": "«از پشت لنز نگاه کن، پیش از آنکه سایه‌ها ما را در خود ببلعند.»",
    },
    "wolf-among-us-remastered": {
        "tabLabel": "Wolf Among Us",
        "speaker": "BIGBY WOLF · THE WOLF AMONG US",
        "en": '"Every fable has a secret hiding in plain sight."',
        "fa": "«پشت هر افسانه، رازی پنهان شده که هیچ‌کس جرات گفتنش را ندارد.»",
    },
    "phantom-blade-zero": {
        "tabLabel": "Phantom Blade 0",
        "speaker": "SOUL · PHANTOM BLADE ZERO",
        "en": '"Sixty-six days remain before the blade finds truth."',
        "fa": "«تنها شصت‌و‌شش روز فرصت داری تا حقیقت را با لبهٔ شمشیر پیدا کنی.»",
    },
    "sekiro-shadows-die-twice": {
        "tabLabel": "Sekiro",
        "speaker": "WOLF · SEKIRO: SHADOWS DIE TWICE",
        "en": '"Hesitation is defeat."',
        "fa": "«درنگ کردن، به معنای شکست است.»",
    },
    "god-of-war-ragnarok": {
        "tabLabel": "God of War",
        "speaker": "KRATOS · GOD OF WAR RAGNARÖK",
        "en": '"Death can have me, when it earns me."',
        "fa": "«مرگ زمانی سراغ من می‌آید که لیاقتش را داشته باشد.»",
    },
    "god-of-war": {
        "tabLabel": "God of War",
        "speaker": "KRATOS · GOD OF WAR",
        "en": '"Do not be sorry. Be better."',
        "fa": "«عذرخواهی نکن؛ بهتر از قبل باش.»",
    },
    "cyberpunk-2077-phantom-liberty": {
        "tabLabel": "Cyberpunk 2077",
        "speaker": "JOHNNY SILVERHAND · CYBERPUNK 2077",
        "en": '"Wake up, Samurai. We have a city to burn."',
        "fa": "«بیدار شو سامورایی؛ یک شهر برای سوزاندن داریم.»",
    },
    "elden-ring": {
        "tabLabel": "Elden Ring",
        "speaker": "MELINA · ELDEN RING",
        "en": '"I offer you an accord, Tarnished."',
        "fa": "«من به تو یک پیمان پیشنهاد می‌دهم، ای تارنیشد.»",
    },
    "ghost-of-tsushima": {
        "tabLabel": "Ghost of Tsushima",
        "speaker": "JIN SAKAI · GHOST OF TSUSHIMA",
        "en": '"Honor died on the beach."',
        "fa": "«شرافتِ دیروز، در همان ساحل دفن شد.»",
    },
    "detroit-become-human": {
        "tabLabel": "Detroit",
        "speaker": "KARA · DETROIT: BECOME HUMAN",
        "en": '"We are alive. And now, we are free."',
        "fa": "«ما زنده‌ایم؛ و از این لحظه به بعد آزاد هستیم.»",
    },
}

STOP_WORDS = {"farsisaz", "com", "for", "the", "and", "of", "part", "remastered", "directors", "cut"}


def fetch_json(url: str) -> list[dict]:
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126.0 Safari/537.36",
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8", errors="ignore"))
    except Exception:
        out = subprocess.check_output(
            ["curl", "-sL", "--max-time", "20", "-A", "Mozilla/5.0", url],
            text=True,
            encoding="utf-8",
            errors="ignore",
        )
        return json.loads(out)


def slug_to_title(slug: str) -> str:
    clean = slug.replace("asassins-", "assassins-")
    words = [w for w in clean.split("-") if w]
    formatted = []
    for w in words:
        if w.lower() in {"gta", "vi", "iv", "ii", "iii", "dlc", "hd", "007"}:
            formatted.append(w.upper())
        elif w.lower() == "assassins":
            formatted.append("Assassin's")
        else:
            formatted.append(w.capitalize())
    return " ".join(formatted)


def shorten_tab_label(en_title: str, slug: str) -> str:
    if slug in KNOWN_META:
        return KNOWN_META[slug]["tabLabel"]
    base = re.sub(r"\s*[:\-–].*$", "", en_title).strip()
    if 3 <= len(base) <= 20:
        return base
    words = base.split()
    out = []
    for w in words:
        if sum(len(x) + 1 for x in out) + len(w) <= 18:
            out.append(w)
    return " ".join(out) if out else slug_to_title(slug)[:18]


def is_pc_game(categories: list[dict]) -> bool:
    return any(
        c.get("id") == FARSISAZ_PC_CATEGORY_ID or "کامپیوتر" in str(c.get("name") or "")
        for c in (categories or [])
    )


def derive_platform(categories: list[dict]) -> str:
    names = " ".join(c.get("name", "") for c in categories)
    has_pc = "کامپیوتر" in names
    has_console = "کنسول" in names
    if has_pc and has_console:
        return "PC · PS4 / PS5"
    if has_console:
        return "PS4 / PS5"
    return "PC"


def first_fa_sentence(raw_desc: str, title_fa: str) -> str:
    text = html.unescape(re.sub(r"<[^>]+>", "\n", raw_desc or ""))
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines() if line.strip()]
    for line in lines:
        if re.search(r"[\u0600-\u06FF]", line) and len(line) >= 24:
            first = re.split(r"[.؟!]", line)[0].strip()
            if len(first) > 110:
                first = first[:107].rsplit(" ", 1)[0] + "…"
            return f"«{first}»"
    return f"«تجربهٔ کامل داستان {title_fa} با زیرنویس فارسی روان»"


def build_games(products: list[dict], limit: int = 5) -> list[dict]:
    games: list[dict] = []
    for prod in products:
        if len(games) >= limit:
            break
        categories = prod.get("categories") or []
        if not is_pc_game(categories):
            continue
        images = prod.get("images") or []
        img_url = (images[0].get("src") if images else "") or ""
        slug = str(prod.get("slug") or "").strip()
        title_fa = html.unescape(str(prod.get("name") or "")).strip()
        if not img_url or not slug or not title_fa:
            continue

        known = KNOWN_META.get(slug, {})
        desc_raw = prod.get("description") or ""
        en_matches = re.findall(r"[A-Za-z][A-Za-z0-9:'’\- ]{3,44}", re.sub(r"<[^>]+>", " ", desc_raw))
        en_title = next((m.strip() for m in en_matches if m.strip().lower() not in STOP_WORDS), "") or slug_to_title(slug)

        tab_label = known.get("tabLabel") or shorten_tab_label(en_title, slug)
        speaker = known.get("speaker") or f"{en_title.upper()} · {title_fa}"
        en_quote = known.get("en") or f'"{en_title} — Full Persian Story Experience."'
        fa_quote = known.get("fa") or first_fa_sentence(desc_raw, title_fa)

        games.append(
            {
                "key": slug,
                "tabLabel": tab_label,
                "titleFa": title_fa,
                "speaker": speaker,
                "platform": derive_platform(categories),
                "img": img_url,
                "fallback": LOCAL_FALLBACKS[len(games) % len(LOCAL_FALLBACKS)],
                "link": str(prod.get("permalink") or FARSISAZ_URL).strip(),
                "en": en_quote,
                "fa": fa_quote,
            }
        )
    return games


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    products = fetch_json(FARSISAZ_API)
    games = build_games(products, limit=5)
    if not games:
        raise SystemExit("No live games parsed from Farsisaz Store API")

    payload = {
        "source": FARSISAZ_URL,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "total": len(games),
        "games": games,
    }
    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    JSON_PATH.write_text(json_str + "\n", encoding="utf-8")
    JS_PATH.write_text(f"window.__VALHALLA_FARSISAZ__ = {json_str};\n", encoding="utf-8")
    print(f"Synced {len(games)} live Farsisaz games -> {JSON_PATH}")


if __name__ == "__main__":
    main()
