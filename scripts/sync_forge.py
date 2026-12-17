#!/usr/bin/env python3
"""Valhalla Forge Live Average Market Price Aggregator.

Fetches real-time Iranian retail prices & USD<->Toman exchange rates for every component
in Valhalla Forge (CPU, Motherboard, GPU, RAM, SSD, Cooler, PSU, Case, and Peripherals).
For each item, computes the trimmed average price (میانگین قیمت بازار ایران) in Million Toman
across verified direct retail listings (excluding BNPL/TorobPay/used/accessories), or
falls back transparently to live FX-indexed market estimation when locally out of stock.

Outputs:
  - assets/forge/catalog.json
  - assets/forge/catalog.js (window.__VALHALLA_FORGE_PRICES__ = ...)
"""

from __future__ import annotations

import concurrent.futures
import html
import json
import pathlib
import re
import subprocess
import urllib.parse
from datetime import datetime, timezone
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "forge"
OUT_JSON = OUT_DIR / "catalog.json"
OUT_JS = OUT_DIR / "catalog.js"
BAZAAR_CATALOG = ROOT / "assets" / "bazaar" / "catalog.json"

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

WORKER_SEARCH_URL = "https://valhalla-bazaar-api.valhalla-hq.workers.dev/search?q="

EXCLUDED_WORDS = (
    "ترب", "torob", "دیجی پی", "دیجی‌پی", "digipay", "اسنپ پی", "اسنپ‌پی",
    "snapppay", "ازکی", "تارا", "قسط", "اقساط", "اعتباری", "بای چک", "وندار",
    "استوک", "کارکرده", "used", "open box", "کپی", "طرح", "فیک", "با مهلت تست",
    "جعبه خالی", "کارتن خالی", "لپ تاپ", "laptop", "کیس اسمبل", "سیستم آماده",
    "ایسام", "esam", "میکرولس", "microless",
)

BAD_ACCESSORIES = (
    "کاور", "کابل ", "براکت", "هولدر", "پایه", "استیکر", "برچسب", "کیف",
    "محافظ", "گریپ", "سوییچ تکی", "کی کپ", "keycap", "پد ژله",
)

# Master items with realistic USD MSRP & strict retail matching criteria
FORGE_PRICE_SPECS: list[dict[str, Any]] = [
    # --- CPUs ---
    {"id": "cpu_7600x", "usd": 199, "factor": 1.15, "q": "Ryzen 5 7600X", "must": [["7600x"]], "excl": ["7600gt", "مادربرد"]},
    {"id": "cpu_14600k", "usd": 259, "factor": 1.15, "q": "Core i5 14600K", "must": [["14600k"]], "excl": ["14600kf"]},
    {"id": "cpu_7800x3d", "usd": 419, "factor": 1.15, "q": "Ryzen 7 7800X3D", "must": [["7800x3d"]], "excl": []},
    {"id": "cpu_9800x3d", "usd": 479, "factor": 1.18, "q": "Ryzen 7 9800X3D", "must": [["9800x3d"]], "excl": []},
    {"id": "cpu_14900k", "usd": 489, "factor": 1.16, "q": "Core i9 14900K", "must": [["14900k"]], "excl": ["14900kf", "14900ks"]},
    {"id": "cpu_9950x", "usd": 599, "factor": 1.16, "q": "Ryzen 9 9950X", "must": [["9950x"]], "excl": ["9950x3d"]},

    # --- Motherboards ---
    {"id": "mobo_b650_rog", "usd": 249, "factor": 1.22, "q": "ROG STRIX B650E-F", "must": [["b650", "rog"], ["b650e-f"]], "excl": []},
    {"id": "mobo_x870e_rog", "usd": 449, "factor": 1.22, "q": "ROG STRIX X870E-E", "must": [["x870e", "rog"], ["x870e-e"]], "excl": []},
    {"id": "mobo_x870_msi", "usd": 439, "factor": 1.22, "q": "MSI X870E CARBON", "must": [["x870e", "carbon"], ["x870", "carbon"]], "excl": []},
    {"id": "mobo_b760_msi", "usd": 199, "factor": 1.22, "q": "MSI B760 TOMAHAWK DDR5", "must": [["b760", "tomahawk"]], "excl": ["ddr4"]},
    {"id": "mobo_z790_rog", "usd": 369, "factor": 1.22, "q": "ROG STRIX Z790-F", "must": [["z790-f", "rog"], ["z790", "strix"]], "excl": []},
    {"id": "mobo_z790_giga", "usd": 259, "factor": 1.22, "q": "Z790 AORUS ELITE AX", "must": [["z790", "aorus", "elite"]], "excl": ["ddr4"]},

    # --- GPUs ---
    {"id": "gpu_4060ti", "usd": 449, "factor": 1.38, "q": "RTX 4060 Ti", "must": [["4060", "ti"]], "excl": ["8gb"]},
    {"id": "gpu_5070", "usd": 599, "factor": 1.70, "q": "RTX 5070", "must": [["rtx", "5070"]], "excl": ["5070 ti", "5070ti"]},
    {"id": "gpu_4070s_msi", "usd": 629, "factor": 1.55, "q": "RTX 4070 Super", "must": [["4070", "super"]], "excl": ["4070 ti"]},
    {"id": "gpu_5070ti", "usd": 849, "factor": 2.10, "q": "RTX 5070 Ti", "must": [["5070", "ti"]], "excl": []},
    {"id": "gpu_4070tis_giga", "usd": 819, "factor": 1.65, "q": "RTX 4070 Ti Super", "must": [["4070", "ti", "super"]], "excl": []},
    {"id": "gpu_4080s_rog", "usd": 1099, "factor": 1.65, "q": "RTX 4080 Super ROG", "must": [["4080", "super", "rog"], ["4080", "super"]], "excl": []},
    {"id": "gpu_4080s_msi", "usd": 1059, "factor": 1.60, "q": "RTX 4080 Super", "must": [["4080", "super"]], "excl": []},
    {"id": "gpu_5080", "usd": 1199, "factor": 1.98, "q": "RTX 5080", "must": [["rtx", "5080"]], "excl": []},
    {"id": "gpu_4090_rog", "usd": 2099, "factor": 1.68, "q": "RTX 4090", "must": [["rtx", "4090"]], "excl": ["4090d"]},
    {"id": "gpu_5090_rog", "usd": 2499, "factor": 1.95, "q": "RTX 5090", "must": [["rtx", "5090"]], "excl": ["5090d"]},

    # --- RAM ---
    {"id": "ram_32_corsair", "usd": 124, "factor": 1.20, "q": "Corsair Vengeance RGB 32GB DDR5", "must": [["vengeance", "32", "ddr5"], ["32gb", "6000", "ddr5"]], "excl": ["64gb", "16gb"]},
    {"id": "ram_64_gskill", "usd": 229, "factor": 1.20, "q": "Trident Z5 64GB DDR5", "must": [["trident", "64", "ddr5"], ["64gb", "ddr5"]], "excl": ["32gb"]},
    {"id": "ram_64_corsair", "usd": 279, "factor": 1.20, "q": "Corsair Dominator 64GB DDR5", "must": [["dominator", "64"], ["64gb", "ddr5"]], "excl": ["32gb"]},
    {"id": "ram_128_kingston", "usd": 469, "factor": 1.22, "q": "رم 128GB DDR5", "must": [["128gb", "ddr5"], ["128", "ddr5"]], "excl": ["32gb", "64gb"]},

    # --- SSD ---
    {"id": "ssd_1tb", "usd": 99, "factor": 1.22, "q": "Samsung 990 PRO 1TB", "must": [["990", "pro", "1tb"], ["990", "1tb"]], "excl": ["2tb", "4tb", "990 evo"]},
    {"id": "ssd_2tb", "usd": 179, "factor": 1.22, "q": "Samsung 990 PRO 2TB", "must": [["990", "pro", "2tb"], ["990", "2tb"]], "excl": ["1tb", "4tb", "990 evo"]},
    {"id": "ssd_4tb", "usd": 339, "factor": 1.22, "q": "SSD 4TB NVMe", "must": [["4tb", "nvme"], ["renegade", "4tb"], ["990", "4tb"]], "excl": ["1tb", "2tb"]},

    # --- Coolers ---
    {"id": "cool_air_cm", "usd": 49, "factor": 1.25, "q": "Hyper 212 Halo", "must": [["hyper 212"]], "excl": []},
    {"id": "cool_air_pro", "usd": 119, "factor": 1.25, "q": "Cooler Master MA824", "must": [["ma824"]], "excl": []},
    {"id": "cool_aio_240_cor", "usd": 189, "factor": 1.25, "q": "Corsair H100i Elite 240", "must": [["h100i"], ["240", "corsair"]], "excl": ["360"]},
    {"id": "cool_aio_360_nzxt", "usd": 279, "factor": 1.25, "q": "NZXT Kraken Elite 360", "must": [["kraken", "360"]], "excl": ["240", "280"]},
    {"id": "cool_aio_360_msi", "usd": 269, "factor": 1.25, "q": "MSI CORELIQUID 360", "must": [["coreliquid", "360"]], "excl": ["240", "280"]},
    {"id": "cool_aio_360_rog", "usd": 349, "factor": 1.25, "q": "ROG Ryujin III 360", "must": [["ryujin", "360"]], "excl": ["240"]},

    # --- PSUs ---
    {"id": "psu_650", "usd": 89, "factor": 1.22, "q": "پاور 650W Gold", "must": [["rm650"], ["650w", "gold"]], "excl": ["750", "850", "1000"]},
    {"id": "psu_750", "usd": 109, "factor": 1.22, "q": "Corsair RM750", "must": [["rm750"], ["750w", "gold"]], "excl": ["650", "850", "1000"]},
    {"id": "psu_850", "usd": 149, "factor": 1.22, "q": "MSI A850G", "must": [["a850g"], ["850w", "pcie5"]], "excl": ["750", "1000"]},
    {"id": "psu_1000", "usd": 209, "factor": 1.24, "q": "Corsair RM1000", "must": [["rm1000"], ["1000w", "gold"]], "excl": ["850", "1200"]},
    {"id": "psu_1200", "usd": 349, "factor": 1.25, "q": "ROG Thor 1200W", "must": [["thor", "1200"], ["1200w", "platinum"]], "excl": ["1000", "850"]},

    # --- Cases ---
    {"id": "case_hyperion", "usd": 429, "factor": 1.28, "q": "ROG Hyperion GR701", "must": [["hyperion", "gr701"], ["gr701"]], "excl": []},
    {"id": "case_o11", "usd": 179, "factor": 1.28, "q": "Lian Li O11 Dynamic EVO", "must": [["o11", "dynamic", "evo"], ["o11", "evo"]], "excl": ["mini", "xl"]},
    {"id": "case_4000d", "usd": 109, "factor": 1.28, "q": "Corsair 4000D", "must": [["4000d"]], "excl": ["5000d", "7000d"]},
    {"id": "case_nr200p", "usd": 179, "factor": 1.26, "q": "Cooler Master NR200P", "must": [["nr200p"]], "excl": []},
    {"id": "case_conquer2", "usd": 329, "factor": 1.28, "q": "Cougar Conquer 2", "must": [["conquer", "2"]], "excl": []},

    # --- Peripherals: Monitors ---
    {"id": "mon_rog_32oled", "usd": 1249, "factor": 1.24, "q": "ROG Swift PG32UCDM", "must": [["pg32ucdm"]], "excl": []},
    {"id": "mon_rog_27ips", "usd": 289, "factor": 1.24, "q": "ROG Strix XG27ACS", "must": [["xg27acs"]], "excl": []},
    {"id": "mon_rog_360", "usd": 799, "factor": 1.24, "q": "ROG Swift PG27AQN", "must": [["pg27aqn"]], "excl": []},
    {"id": "mon_lg_27oled", "usd": 699, "factor": 1.24, "q": "LG UltraGear 27GS95QE", "must": [["27gs95qe"]], "excl": []},
    {"id": "mon_lg_32ips", "usd": 599, "factor": 1.24, "q": "LG UltraGear 32GR93U", "must": [["32gr93u"]], "excl": []},
    {"id": "mon_sam_g8", "usd": 1149, "factor": 1.24, "q": "Odyssey OLED G8 32", "must": [["g80sd"], ["oled", "g8", "32"]], "excl": ["34"]},
    {"id": "mon_sam_g7", "usd": 429, "factor": 1.24, "q": "Samsung Odyssey G7 27", "must": [["odyssey", "g7", "27"]], "excl": []},
    {"id": "mon_benq_360", "usd": 549, "factor": 1.24, "q": "ZOWIE XL2566K", "must": [["xl2566k"]], "excl": []},
    {"id": "mon_msi_oled", "usd": 949, "factor": 1.24, "q": "MSI MPG 321URX", "must": [["321urx"]], "excl": []},
    {"id": "mon_msi_1080", "usd": 169, "factor": 1.25, "q": "MSI G244F E2", "must": [["g244f"]], "excl": []},

    # --- Peripherals: Keyboards ---
    {"id": "kb_rog_azoth", "usd": 239, "factor": 1.24, "q": "ASUS ROG Azoth", "must": [["rog", "azoth"]], "excl": ["extreme"]},
    {"id": "kb_rog_scope", "usd": 179, "factor": 1.24, "q": "ROG Strix Scope II 96", "must": [["scope", "ii", "96"]], "excl": []},
    {"id": "kb_logi_g915", "usd": 199, "factor": 1.24, "q": "Logitech G915 X TKL", "must": [["g915", "tkl"]], "excl": []},
    {"id": "kb_razer_hunts", "usd": 219, "factor": 1.24, "q": "Huntsman V3 Pro TKL", "must": [["huntsman", "v3", "tkl"]], "excl": []},
    {"id": "kb_cor_k70", "usd": 209, "factor": 1.24, "q": "Corsair K70 MAX", "must": [["k70", "max"]], "excl": []},
    {"id": "kb_ss_apex", "usd": 239, "factor": 1.24, "q": "SteelSeries Apex Pro TKL Wireless", "must": [["apex", "pro", "tkl"]], "excl": []},
    {"id": "kb_key_q1", "usd": 219, "factor": 1.24, "q": "Keychron Q1 HE", "must": [["q1", "he"]], "excl": []},
    {"id": "kb_key_k6", "usd": 99, "factor": 1.24, "q": "Keychron K6 Pro", "must": [["k6", "pro"]], "excl": []},

    # --- Peripherals: Mice ---
    {"id": "ms_rog_harpe", "usd": 129, "factor": 1.24, "q": "ROG Harpe Ace", "must": [["harpe", "ace"]], "excl": []},
    {"id": "ms_logi_gpx2", "usd": 149, "factor": 1.24, "q": "Logitech G Pro X Superlight 2", "must": [["superlight", "2"]], "excl": ["superlight 1"]},
    {"id": "ms_logi_g502", "usd": 139, "factor": 1.24, "q": "Logitech G502 X Plus", "must": [["g502", "x", "plus"]], "excl": []},
    {"id": "ms_razer_vv3", "usd": 159, "factor": 1.24, "q": "Razer Viper V3 Pro", "must": [["viper", "v3", "pro"]], "excl": ["hyperspeed"]},
    {"id": "ms_cor_m75", "usd": 119, "factor": 1.24, "q": "Corsair M75 AIR", "must": [["m75", "air"]], "excl": []},
    {"id": "ms_benq_ec2", "usd": 79, "factor": 1.24, "q": "ZOWIE EC2-C", "must": [["ec2-c"]], "excl": []},

    # --- Peripherals: Headsets ---
    {"id": "hs_rog_delta", "usd": 199, "factor": 1.24, "q": "ROG Delta II", "must": [["delta", "ii"]], "excl": []},
    {"id": "hs_logi_prox2", "usd": 229, "factor": 1.24, "q": "Logitech G PRO X 2 LIGHTSPEED", "must": [["pro", "x", "2", "lightspeed"]], "excl": ["موس", "ماوس"]},
    {"id": "hs_razer_bsv2", "usd": 189, "factor": 1.24, "q": "Razer BlackShark V2 Pro", "must": [["blackshark", "v2", "pro"]], "excl": ["hyperspeed"]},
    {"id": "hs_ss_nova", "usd": 319, "factor": 1.24, "q": "Arctis Nova Pro Wireless", "must": [["arctis", "nova", "pro", "wireless"]], "excl": []},
    {"id": "hs_cor_virt", "usd": 169, "factor": 1.24, "q": "Corsair Virtuoso PRO", "must": [["virtuoso", "pro"]], "excl": []},

    # --- Peripherals: Desk Gear ---
    {"id": "dk_benq_bar", "usd": 169, "factor": 1.25, "q": "BenQ ScreenBar Halo", "must": [["screenbar", "halo"]], "excl": [], "acc": True},
    {"id": "dk_rog_mat", "usd": 69, "factor": 1.25, "q": "ROG Balteus Qi", "must": [["balteus"]], "excl": [], "acc": True},
    {"id": "dk_cor_mat", "usd": 59, "factor": 1.25, "q": "Corsair MM700 RGB", "must": [["mm700"]], "excl": [], "acc": True},
    {"id": "dk_lg_arm", "usd": 69, "factor": 1.25, "q": "بازوی نگهدارنده مانیتور", "must": [["بازو", "مانیتور"], ["monitor", "arm"]], "excl": [], "acc": True},
    {"id": "dk_razer_mic", "usd": 129, "factor": 1.25, "q": "Razer Seiren V3 Chroma", "must": [["seiren", "v3", "chroma"]], "excl": [], "acc": True},
]

FORGE_JS_PATH = ROOT / "forge.js"


def load_merged_specs() -> list[dict[str, Any]]:
    """Combine curated specs with any additional items defined in forge.js."""
    merged: dict[str, dict[str, Any]] = {s["id"]: dict(s) for s in FORGE_PRICE_SPECS}
    if not FORGE_JS_PATH.exists():
        return list(merged.values())

    js_text = FORGE_JS_PATH.read_text(encoding="utf-8")
    # Match single-line item objects inside HARDWARE_DB and PERIPHERALS_LIST
    row_re = re.compile(
        r'\{\s*id:\s*"([^"]+)"[^}]*?\bprice:\s*([0-9]+(?:\.[0-9]+)?)'
    )
    q_re = re.compile(r'\bsearchQuery:\s*"([^"]+)"')
    n_re = re.compile(r'\bname:\s*[\'"]([^\'"]+)[\'"]')

    stop_words = {"with", "for", "and", "the", "edition", "gaming", "pro", "wifi", "rgb", "argb", "ddr5", "ddr4"}
    for m in row_re.finditer(js_text):
        line = m.group(0)
        item_id = m.group(1)
        base_m = float(m.group(2))
        if item_id == "none" or base_m <= 0 or item_id in merged:
            continue
        qm = q_re.search(line)
        nm = n_re.search(line)
        q_str = (qm.group(1) if qm else (nm.group(1) if nm else item_id)).strip()
        # Derive conservative search tokens (numbers/model codes >=2 chars)
        raw_toks = [t for t in normalize_text(q_str).split() if len(t) >= 2 and t not in stop_words]
        must_toks = raw_toks[:2] if len(raw_toks) >= 2 else raw_toks
        usd_est = max(15, round((base_m * 1_000_000) / (300000 * 1.24)))
        merged[item_id] = {
            "id": item_id,
            "usd": usd_est,
            "factor": 1.24,
            "q": q_str,
            "must": [must_toks] if must_toks else [],
            "excl": [],
            "acc": item_id.startswith(("dk_", "ms_", "kb_", "hs_")),
        }
    return list(merged.values())


def curl_text(url: str, timeout: int = 12) -> str:
    try:
        proc = subprocess.run(
            ["curl", "-fsSL", "--max-time", str(timeout), "-A", USER_AGENT, url],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=True,
        )
        return proc.stdout
    except Exception:
        return ""


def curl_json(url: str, timeout: int = 12) -> Any:
    body = curl_text(url, timeout=timeout)
    if not body:
        return None
    try:
        return json.loads(body)
    except Exception:
        return None


def normalize_text(text: str) -> str:
    if not text:
        return ""
    trans = str.maketrans("ييكك۰۱۲۳۴۵۶۷۸۹", "ییکک0123456789")
    s = html.unescape(text).translate(trans).lower()
    s = re.sub(r"[\u200c\u200f]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def matches_spec(title: str, spec: dict[str, Any]) -> bool:
    norm = normalize_text(title)
    if not norm:
        return False
    if any(normalize_text(b) in norm for b in EXCLUDED_WORDS):
        return False
    if any(normalize_text(ex) in norm for ex in spec.get("excl", [])):
        return False
    if not spec.get("acc") and any(normalize_text(acc) in norm for acc in BAD_ACCESSORIES):
        return False
    must = spec.get("must") or []
    return any(all(normalize_text(tok) in norm for tok in grp) for grp in must) if must else True


def fetch_live_usd_toman() -> int:
    fallback = 300000
    if BAZAAR_CATALOG.exists():
        try:
            fx = json.loads(BAZAAR_CATALOG.read_text(encoding="utf-8")).get("fx", {})
            if int(fx.get("usdToToman", 0)) > 100000:
                fallback = int(fx["usdToToman"])
        except Exception:
            pass
    nb = curl_json("https://apiv2.nobitex.ir/market/stats?srcCurrency=usdt&dstCurrency=rls", timeout=8)
    try:
        latest_rls = float((nb or {}).get("stats", {}).get("usdt-rls", {}).get("latest", 0))
        if latest_rls > 500000:
            return int(round(latest_rls / 10.0))
    except Exception:
        pass
    return fallback


TOROB_BLOCKED = False


def load_bazaar_offers_index() -> list[dict[str, Any]]:
    if not BAZAAR_CATALOG.exists():
        return []
    try:
        products = json.loads(BAZAAR_CATALOG.read_text(encoding="utf-8")).get("products") or []
        out = []
        for prod in products:
            title = f"{prod.get('titleFa', '')} {prod.get('titleEn', '')}".strip()
            for st in prod.get("stores") or []:
                p = int(st.get("priceToman") or 0)
                sname = str(st.get("storeName") or "").strip()
                if p > 100000 and sname and not any(normalize_text(b) in normalize_text(sname) for b in EXCLUDED_WORDS):
                    out.append({"title": title, "store": sname, "price": p})
        return out
    except Exception:
        return []


def collect_part_offers(
    spec: dict[str, Any],
    usd_to_toman: int,
    bazaar_offers: list[dict[str, Any]],
    prev_items: dict[str, Any],
) -> dict[str, Any]:
    global TOROB_BLOCKED
    prices_toman: list[int] = []
    store_names: list[str] = []
    seen_stores: set[str] = set()

    min_toman = int(spec["usd"] * usd_to_toman * 0.50)
    max_toman = int(spec["usd"] * usd_to_toman * 3.10)

    # 1. Verified Valhalla Bazaar synced store offers
    for bo in bazaar_offers:
        if min_toman <= bo["price"] <= max_toman and matches_spec(bo["title"], spec):
            if bo["store"] not in seen_stores:
                seen_stores.add(bo["store"])
                store_names.append(bo["store"])
                prices_toman.append(bo["price"])

    # 2. Live multi-store Worker search (Technolife, Basalam, ExoGame, FafaIT, Call2Tech, LoadingPC, Hamora)
    try:
        wdata = curl_json(f"{WORKER_SEARCH_URL}{urllib.parse.quote(spec['q'])}", timeout=10)
        for off in (wdata or {}).get("offers") or []:
            sname = str(off.get("storeName") or "").strip()
            otitle = str(off.get("title") or "").strip()
            p = int(off.get("priceToman") or 0)
            if p < min_toman or p > max_toman:
                continue
            if any(normalize_text(b) in normalize_text(sname) for b in EXCLUDED_WORDS):
                continue
            if otitle and not matches_spec(otitle, spec):
                continue
            if sname and sname not in seen_stores:
                seen_stores.add(sname)
                store_names.append(sname)
                prices_toman.append(p)
    except Exception:
        pass

    # 3. Torob product aggregate fallback only when < 2 direct offers and Torob isn't rate-limiting
    if len(prices_toman) < 2 and not TOROB_BLOCKED:
        try:
            search_url = f"https://api.torob.com/v4/base-product/search/?q={urllib.parse.quote(spec['q'])}&page=0"
            proc = subprocess.run(
                ["curl", "-sS", "--max-time", "8", "-A", USER_AGENT, "-w", "\n__HTTP:%{http_code}", search_url],
                capture_output=True, text=True, encoding="utf-8", errors="replace",
            )
            body, _, code_line = proc.stdout.rpartition("\n__HTTP:")
            if code_line.strip() in {"403", "429", "490"}:
                TOROB_BLOCKED = True
            else:
                sdata = json.loads(body) if body.startswith("{") else {}
                for cand in (sdata or {}).get("results") or []:
                    if cand.get("is_adv"):
                        continue
                    title_combo = f"{cand.get('name1', '')} {cand.get('name2', '')}"
                    cand_p = int(cand.get("price") or 0)
                    if not cand.get("more_info_url") or cand_p < min_toman or cand_p > max_toman:
                        continue
                    if not matches_spec(title_combo, spec):
                        continue
                    detail = curl_json(cand["more_info_url"], timeout=8)
                    raw_offers = ((detail or {}).get("products_info") or {}).get("result") or []
                    for off in raw_offers:
                        if not off.get("availability") or off.get("installment") or off.get("is_filtered_by_bnpl") or off.get("is_filtered_by_torobpay"):
                            continue
                        sname = str(off.get("shop_name") or "").strip()
                        otitle = str(off.get("name1") or "").strip()
                        p = int(off.get("price") or 0)
                        if p < min_toman or p > max_toman:
                            continue
                        if any(normalize_text(b) in normalize_text(sname) for b in EXCLUDED_WORDS):
                            continue
                        if otitle and not matches_spec(otitle, spec):
                            continue
                        if sname and sname not in seen_stores:
                            seen_stores.add(sname)
                            store_names.append(sname)
                            prices_toman.append(p)
                    if prices_toman:
                        break
        except Exception:
            pass

    if prices_toman:
        prices_toman.sort()
        trimmed = prices_toman[1:-1] if len(prices_toman) >= 5 else prices_toman
        avg_toman = sum(trimmed) / len(trimmed)
        avg_m = round(avg_toman / 1_000_000, 1)
        min_m = round(prices_toman[0] / 1_000_000, 1)
        max_m = round(prices_toman[-1] / 1_000_000, 1)
        return {
            "id": spec["id"],
            "query": spec["q"],
            "usdPrice": spec["usd"],
            "price": avg_m,
            "minPrice": min_m,
            "maxPrice": max_m,
            "sampleCount": len(prices_toman),
            "sourceMode": "live_avg",
            "storesPreview": store_names[:6],
        }

    # Retain recent live_avg only if upstream rate-limited a fresh check
    prev = prev_items.get(spec["id"])
    if prev and prev.get("sourceMode") == "live_avg" and min_toman <= prev.get("price", 0) * 1_000_000 <= max_toman:
        return prev

    est_toman = spec["usd"] * usd_to_toman * float(spec.get("factor", 1.24))
    est_m = round(est_toman / 1_000_000, 1)
    return {
        "id": spec["id"],
        "query": spec["q"],
        "usdPrice": spec["usd"],
        "price": est_m,
        "minPrice": round(est_m * 0.94, 1),
        "maxPrice": round(est_m * 1.08, 1),
        "sampleCount": 0,
        "sourceMode": "fx_est",
        "storesPreview": [],
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    usd_to_toman = fetch_live_usd_toman()
    bazaar_offers = load_bazaar_offers_index()
    prev_items = {}
    if OUT_JSON.exists():
        try:
            prev_items = json.loads(OUT_JSON.read_text(encoding="utf-8")).get("items") or {}
        except Exception:
            prev_items = {}
    specs = load_merged_specs()
    print(f"[forge-sync] Live USD rate: {usd_to_toman:,} Toman | Bazaar seed offers: {len(bazaar_offers)} — querying {len(specs)} items...")

    results: dict[str, dict[str, Any]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futs = {pool.submit(collect_part_offers, spec, usd_to_toman, bazaar_offers, prev_items): spec["id"] for spec in specs}
        for fut in concurrent.futures.as_completed(futs):
            item = fut.result()
            results[item["id"]] = item

    ordered = {spec["id"]: results[spec["id"]] for spec in specs if spec["id"] in results}
    live_count = sum(1 for v in ordered.values() if v["sourceMode"] == "live_avg")

    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "usdToToman": usd_to_toman,
        "totalItems": len(ordered),
        "liveAverageItems": live_count,
        "fxEstimateItems": len(ordered) - live_count,
        "noteFa": "قیمت تک‌تک قطعات بر پایه میانگین لحظه‌ای فروشگاه‌های معتبر ایران (یا برآورد هم‌گام با نرخ روز دلار در صورت ناموجودی) محاسبه شده و جمع نهایی یک برآورد تقریبی است.",
        "items": ordered,
    }
    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    OUT_JSON.write_text(json_str + "\n", encoding="utf-8")
    OUT_JS.write_text(f"window.__VALHALLA_FORGE_PRICES__ = {json_str};\n", encoding="utf-8")
    print(f"[forge-sync] Done: {live_count}/{len(ordered)} live market averages -> {OUT_JSON}")


if __name__ == "__main__":
    main()
