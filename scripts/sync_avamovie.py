#!/usr/bin/env python3
"""Fetch live banners from avamovie.shop into assets/avamovie/live-banners.{json,js}."""

import json
import pathlib
import re
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "avamovie"
JSON_PATH = OUT_DIR / "live-banners.json"
JS_PATH = OUT_DIR / "live-banners.js"
AVAMOVIE_URL = "https://avamovie.shop/"

FALLBACKS = [
    "assets/avamovie/slide-thriller.jpg",
    "assets/avamovie/slide-action.jpg",
    "assets/avamovie/slide-scifi.jpg",
    "assets/avamovie/slide-epic.jpg",
    "assets/avamovie/slide-drama.jpg",
]


def fetch_html(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
            "Accept-Language": "fa-IR,fa;q=0.9,en-US;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def decode_html_entities(text: str) -> str:
    import html
    return html.unescape(text)


def parse_slides(html: str) -> list[dict]:
    # Split by s-item blocks
    delimiter = 'class="s-item item-'
    parts = html.split(delimiter)
    # First part is before first s-item, skip it
    blocks = parts[1:11]  # Max 10 items

    slides = []
    for idx, blk in enumerate(blocks):
        bg_match = re.search(r'bg desktop" style="background-image: url\(([^)]+)\)', blk)
        title_match = re.search(r'class="title"[^>]*>([^<]+)<', blk)
        href_match = re.search(r'<a href="([^"]+)"[^>]*class="title"', blk)
        imdb_match = re.search(r'f-item imdb[\s\S]*?<strong>([^<]+)</strong>', blk)
        genre_matches = [g.strip() for g in re.findall(r'class="gitem">([^<]+)</a>', blk)]

        img_url = bg_match.group(1).strip() if bg_match else ""
        title = decode_html_entities(title_match.group(1).strip()) if title_match else ""

        if not img_url or not title:
            continue

        slides.append({
            "title": title,
            "year": "",
            "imdb": imdb_match.group(1).strip() if imdb_match else "",
            "genres": genre_matches[:3],
            "image": img_url,
            "fallback": FALLBACKS[idx % len(FALLBACKS)],
            "link": href_match.group(1).strip() if href_match else AVAMOVIE_URL,
        })

    return slides


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    html = fetch_html(AVAMOVIE_URL)
    slides = parse_slides(html)

    if not slides:
        raise SystemExit("No slides parsed from avamovie.shop")

    payload = {
        "source": AVAMOVIE_URL,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "total": len(slides),
        "slides": slides,
    }

    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    JSON_PATH.write_text(json_str + "\n", encoding="utf-8")
    JS_PATH.write_text("window.__VALHALLA_AVAMOVIE__ = " + json_str + ";\n", encoding="utf-8")
    print(f"Synced {len(slides)} AvaMovie slides -> {JSON_PATH}")


if __name__ == "__main__":
    main()