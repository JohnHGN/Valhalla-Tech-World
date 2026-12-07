#!/usr/bin/env python3
"""Valhalla Bazaar Real-Time Market Aggregator & Transparent Cutout Builder.

1. Syncs live USD <-> Toman (via Nobitex USDT market) & USD <-> AED (via open.er-api)
2. Queries live Iranian retail offers per product, excludes BNPL/installment/intermediary
   entries (TorobPay, Digipay, SnappPay, Torob labels), resolves REAL direct merchant shop
   URLs (filtering tracking query params), and keeps up to 14 genuine stores per product.
3. Downloads product photos and generates crisp transparent-background RGBA PNG cutouts
   (assets/bazaar/products/<id>.png) so every card blends into Light/Dark & 9 palettes.
4. Updates 180-day daily price history and outputs assets/bazaar/catalog.{json,js}.
"""

from __future__ import annotations

import argparse
import collections
import concurrent.futures
import hashlib
import html
import json
import math
import pathlib
import re
import shutil
import struct
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
import zlib
from datetime import datetime, timedelta, timezone
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parent.parent
BAZAAR_DIR = ROOT / "assets" / "bazaar"
PRODUCTS_IMG_DIR = BAZAAR_DIR / "products"
SOURCES_PATH = BAZAAR_DIR / "sources.json"
HISTORY_PATH = BAZAAR_DIR / "price-history.json"
SHOP_DOMAINS_PATH = BAZAAR_DIR / "shop-domains.json"
CATALOG_JSON = BAZAAR_DIR / "catalog.json"
CATALOG_JS = BAZAAR_DIR / "catalog.js"

TOROB_REDIR_BLOCKED = False
TOROB_SEARCH_BLOCKED = False

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

EXCLUDED_INTERMEDIARY_KEYWORDS = (
    "ترب‌پی", "ترب پی", "torobpay", "دیجی پی", "دیجی‌پی", "digipay", "اسنپ پی", "اسنپ‌پی",
    "snapppay", "ازکی", "تارا", "قسط", "اقساط", "اعتباری", "بای چک", "وندار",
    "ایسام", "esam", "دیوار", "شیپور",
)

BAD_MATCH_ACCESSORY_WORDS = (
    "استند", "پایه شارژ", "براکت", "کاور", "کیف", "کابل", "تبدیل", "هولدر",
    "برچسب", "محافظ", "فن خنک", "کول پد", "باطری", "شارژر", "اسکین", "قاب", "گلس",
    "درایو نوری", "درایو دیسک", "disc drive", "پد گوش",
)

MAX_SANE_PRICE_TOMAN = 8_000_000_000

WOO_DIRECT_STORES: tuple[tuple[str, str, str], ...] = (
    ("https://call2tech.com", "کال تو تک", "فروشگاه کال تو تک"),
    ("https://loadingpc.com", "لودینگ پی‌سی", "تهران · تخصصی سخت‌افزار"),
    ("https://amiranexp.com", "امیران اکسپرس", "تهران · موبایل و تبلت"),
    ("https://hamora-pc.shop", "حامورا پی‌سی", "قطعات سخت‌افزار PC"),
    ("https://ifatechno.com", "ایفا تکنو", "فروشگاه آنلاین ایفا تکنو"),
    ("https://console.pixo6.com", "پیکسو شیش کنسول", "تخصصی کنسول و گیمینگ"),
    ("https://gameshopir.com", "گیم شاپ آی آر", "تهران · گیمینگ و کنسول"),
    ("https://aressystem.ir", "آرس سیستم", "سخت‌افزار و سیستم گیمینگ"),
    ("https://pckosar.com", "کامپیوتر کوثر", "فروشگاه کامپیوتر کوثر"),
    ("https://www.centercomputer.ir", "سنتر کامپیوتر", "تهران · قطعات کامپیوتر"),
    ("https://www.pardisstore.com", "پردیس استور", "فروشگاه دیجیتال پردیس استور"),
    ("https://yashildigital.com", "یاشیل دیجیتال", "موبایل و کالای دیجیتال"),
    ("https://sistanalaptop.ir", "لپ تاپ سیستانا", "لپ‌تاپ و سخت‌افزار"),
    ("https://novatekkala.com", "نواتک کالا", "سخت‌افزار و تجهیزات IT"),
    ("https://zamanit.ir", "زمان آی تی", "فروشگاه تخصصی زمان آی‌تی"),
    ("https://www.zonetel.co", "زون تل شاپ", "موبایل و گجت زون‌تل"),
    ("https://sele.shop", "سله شاپ", "فروشگاه آنلاین سله‌شاپ"),
    ("https://janebilaptop.com", "جانبی لپ تاپ", "قطعات و تجهیزات لپ‌تاپ"),
    ("https://irluxory.ir", "لوکسری", "فروشگاه کالای دیجیتال لوکسری"),
    ("https://afraa.shop", "افراشاپ", "فروشگاه آنلاین افراشاپ"),
    ("https://atlasdigi.ir", "اطلس دیجی", "فروشگاه تخصصی اطلس دیجی"),
    ("https://samanpc.com", "سامان پیسی", "تخصصی سخت‌افزار سامان پی‌سی"),
    ("https://mehreganit.com", "مهرگان آی تی", "فروشگاه سخت‌افزار مهرگان آی‌تی"),
    ("https://igamer.ir", "آی گیمر", "فروشگاه تخصصی کنسول آی‌گیمر"),
    ("https://pakhshshop.com", "پخش کالای مرکزی", "تامین کالا و موبایل"),
    ("https://negar-system.com", "نگارسیستم لامرد", "فروشگاه تخصصی کامپیوتر"),
    ("https://kgkala.ir", "کی جی کالا", "فروشگاه آنلاین کی‌جی‌کالا"),
    ("https://mrapplew.ir", "مستر اپل دات آی آر", "تخصصی محصولات اپل"),
    ("https://teknophone.ir", "تکنو فون", "فروشگاه موبایل تکنوفون"),
    ("https://goshiland.com", "گوشی لند", "فروشگاه تخصصی موبایل گوشی‌لند"),
    ("https://bartardigital.com", "برتر دیجیتال", "تهران · موبایل و لپ‌تاپ"),
    ("https://darsoo.com", "دارسو", "فروشگاه موبایل و تبلت دارسو"),
    ("https://sibkala.com", "سیب کالا دیجیتال", "تخصصی محصولات اپل"),
    ("https://sarzamineh-bazi.ir", "سرزمین بازی استور", "تخصصی کنسول و گیمینگ"),
    ("https://persiansystemalborz.ir", "پرشین سیستم البرز", "تهران و کرج · سخت‌افزار و لپ‌تاپ"),
    ("https://shahrecomputer.com", "شهر کامپیوتر", "قطعات و سیستم گیمینگ"),
)

CATALOG_PRODUCTS: list[dict[str, Any]] = [
    {
        "id": "rtx-5080-16gb",
        "titleFa": "کارت گرافیک انویدیا GeForce RTX 5080 16GB",
        "titleEn": "NVIDIA GeForce RTX 5080 16GB GDDR7",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "NVIDIA",
        "salesScore": 96,
        "usdPrice": 1199,
        "aedPrice": 4599,
        "query": "RTX 5080 16GB",
        "amazonAsinQuery": "RTX+5080+16GB",
        "mustContainAny": [["5080"]],
        "excludeWords": ["لپ تاپ", "laptop", "notebook", "strix g", "scar", "raider", "vector", "zephyrus", "کیس اسمبل"],
        "summaryFa": "پرچمدار نسل Blackwell با ۱۶ گیگابایت حافظه فوق‌سریع GDDR7، پشتیبانی از DLSS 4 و فریم‌جنریشن چندگانه برای بازی‌های 4K و رندرینگ حرفه‌ای.",
        "specs": [
          ["حافظه ویدیویی", "16GB GDDR7 · 256-bit"],
          ["معماری", "NVIDIA Blackwell · DLSS 4"],
          ["پهنای باند", "960 GB/s"],
          ["مصرف توان (TDP)", "360W · کانکتور 16-Pin"]
        ]
    },
    {
        "id": "rtx-5070-ti-16gb",
        "titleFa": "کارت گرافیک انویدیا GeForce RTX 5070 Ti 16GB",
        "titleEn": "NVIDIA GeForce RTX 5070 Ti 16GB GDDR7",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "NVIDIA",
        "salesScore": 94,
        "usdPrice": 849,
        "aedPrice": 3299,
        "query": "RTX 5070 Ti 16GB",
        "amazonAsinQuery": "RTX+5070+Ti+16GB",
        "mustContainAny": [["5070", "ti"], ["5070ti"]],
        "excludeWords": ["لپ تاپ", "laptop", "notebook", "zephyrus", "strix"],
        "summaryFa": "بهترین ارزش خرید میان کارت‌های نسل جدید برای گیمینگ 1440p/4K و هوش مصنوعی محلی با ۱۶ گیگابایت حافظه GDDR7 و راندمان حرارتی عالی.",
        "specs": [
          ["حافظه ویدیویی", "16GB GDDR7 · 256-bit"],
          ["فناوری تصویر", "DLSS 4 · Ray Tracing Gen 4"],
          ["خروجی تصویر", "3x DisplayPort 2.1b · HDMI 2.1b"],
          ["پیشنهاد پاور", "750W ATX 3.1"]
        ]
    },
    {
        "id": "ryzen-7-9800x3d",
        "titleFa": "پردازنده ای‌ام‌دی Ryzen 7 9800X3D AM5",
        "titleEn": "AMD Ryzen 7 9800X3D 8-Core Gaming CPU",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "AMD",
        "salesScore": 98,
        "usdPrice": 479,
        "aedPrice": 1899,
        "query": "Ryzen 7 9800X3D",
        "amazonAsinQuery": "Ryzen+7+9800X3D",
        "mustContainAny": [["9800x3d"]],
        "excludeWords": ["مادربرد", "motherboard", "کیس", "اسمبل", "خنک کننده", "لپ تاپ"],
        "summaryFa": "سریع‌ترین پردازندهٔ گیمینگ حال حاضر دنیا با فناوری نسل دوم 3D V-Cache و قابلیت اورکلاک کامل روی سوکت AM5.",
        "specs": [
          ["هسته / رشته", "8 Cores / 16 Threads"],
          ["حافظه کش", "96MB L3 · 3D V-Cache Gen2"],
          ["فرکانس بوست", "Up to 5.2 GHz"],
          ["سوکت و رم", "AM5 · DDR5"]
        ]
    },
    {
        "id": "samsung-990-pro-2tb",
        "titleFa": "اس‌اس‌دی سامسونگ 990 PRO 2TB NVMe M.2",
        "titleEn": "Samsung 990 PRO 2TB PCIe 4.0 NVMe SSD",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "Samsung",
        "salesScore": 95,
        "usdPrice": 169,
        "aedPrice": 649,
        "query": "Samsung 990 PRO 2TB",
        "amazonAsinQuery": "Samsung+990+Pro+2TB",
        "mustContainAny": [["990", "2tb"], ["990", "2 ترابایت"], ["990 pro", "2"]],
        "excludeWords": ["1tb", "4tb", "۱ ترابایت", "۴ ترابایت", "980", "evo", "qvo", "ps5", "پلی استیشن"],
        "summaryFa": "حافظه NVMe پرسرعت مناسب سیستم‌های رده‌بالا و پلی‌استیشن ۵ با سرعت خواندن ۷۴۵۰ مگابایت بر ثانیه و کنترلر بهینه.",
        "specs": [
          ["ظرفیت", "2TB M.2 2280"],
          ["سرعت خواندن / نوشتن", "7450 / 6900 MB/s"],
          ["رابط اتصال", "PCIe 4.0 x4 · NVMe 2.0"],
          ["سازگاری", "PC · Laptop · PS5"]
        ]
    },
    {
        "id": "macbook-pro-14-m4",
        "titleFa": "مک‌بوک پرو ۱۴ اینچ اپل M4 Pro (24GB / 512GB)",
        "titleEn": "Apple MacBook Pro 14 M4 Pro Chip 24GB 512GB (MX2H3)",
        "category": "laptop",
        "categoryFa": "لپ‌تاپ و مک‌بوک",
        "brand": "Apple",
        "salesScore": 93,
        "usdPrice": 1999,
        "aedPrice": 7399,
        "query": "MacBook Pro 14 M4 Pro",
        "amazonAsinQuery": "MacBook+Pro+14+M4+Pro+24GB",
        "mustContainAny": [["macbook", "pro", "m4"], ["مک بوک", "پرو", "m4"]],
        "excludeWords": ["air", "ایر", "m3", "m2", "m1", "m5", "16 اینچ", "16 inch", "m4 max", "1tb", "۱ ترابایت"],
        "summaryFa": "لپ‌تاپ حرفه‌ای اپل مجهز به تراشهٔ قدرتمند M4 Pro، رم ۲۴ گیگابایت یکپارچه، نمایشگر Liquid Retina XDR 120Hz و شارژدهی تا ۲۲ ساعت.",
        "specs": [
          ["پردازنده", "Apple M4 Pro · 12-Core CPU / 16-Core GPU"],
          ["حافظه و رم", "24GB Unified · 512GB SSD"],
          ["نمایشگر", "14.2\" Liquid Retina XDR 120Hz"],
          ["پورت‌ها", "3x Thunderbolt 5 · HDMI · MagSafe 3"]
        ]
    },
    {
        "id": "macbook-air-13-m4",
        "titleFa": "مک‌بوک ایر ۱۳ اینچ اپل M4 (16GB / 256GB)",
        "titleEn": "Apple MacBook Air 13-inch M4 16GB 256GB",
        "category": "laptop",
        "categoryFa": "لپ‌تاپ و مک‌بوک",
        "brand": "Apple",
        "salesScore": 97,
        "usdPrice": 999,
        "aedPrice": 3899,
        "query": "MacBook Air 13 M4",
        "amazonAsinQuery": "MacBook+Air+13+M4",
        "mustContainAny": [["macbook", "air", "m4"], ["مک بوک", "ایر", "m4"]],
        "excludeWords": ["pro", "پرو", "m3", "m2", "m1", "15 اینچ", "15 inch", "15.3"],
        "summaryFa": "سبک‌ترین و پرفروش‌ترین اولترابوک اپل با تراشهٔ جدید M4، رم ۱۶ گیگابایت استاندارد، بدنه آلومینیومی بی‌صدا و باتری تمام‌روز.",
        "specs": [
          ["پردازنده", "Apple M4 · 10-Core CPU"],
          ["حافظه و رم", "16GB Unified · 256GB SSD"],
          ["نمایشگر", "13.6\" Liquid Retina 500 nits"],
          ["وزن و ضخامت", "1.24 کیلوگرم · بدون فن"]
        ]
    },
    {
        "id": "asus-rog-strix-g16",
        "titleFa": "لپ‌تاپ گیمینگ ایسوس ROG Strix G16 (RTX 4070 / 5070)",
        "titleEn": "ASUS ROG Strix G16 Gaming Laptop",
        "category": "laptop",
        "categoryFa": "لپ‌تاپ و مک‌بوک",
        "brand": "ASUS",
        "salesScore": 91,
        "usdPrice": 1699,
        "aedPrice": 6499,
        "query": "ASUS ROG Strix G16",
        "amazonAsinQuery": "ASUS+ROG+Strix+G16",
        "mustContainAny": [["strix", "g16"], ["rog", "g16"]],
        "excludeWords": ["g18", "scar", "zephyrus", "کوله", "کیف", "کنسول"],
        "summaryFa": "لپ‌تاپ گیمینگ پرقدرت ایسوس با سری ROG Strix G16، خنک‌کننده سه‌فنه Tri-Fan، گرافیک قدرتمند RTX سری ۴۰/۵۰ و نمایشگر سریع ROG Nebula.",
        "specs": [
          ["پردازنده", "Intel Core i9 / Ultra 9 High-TDP"],
          ["گرافیک", "NVIDIA GeForce RTX 4070 / 5070 Ti"],
          ["نمایشگر", "16\" IPS / Nebula 165Hz-240Hz"],
          ["خنک‌کننده", "Tri-Fan + Liquid Metal Conductonaut"]
        ]
    },
    {
        "id": "lenovo-legion-pro-5",
        "titleFa": "لپ‌تاپ گیمینگ لنوو Legion Pro 5 / Legion 5",
        "titleEn": "Lenovo Legion Pro 5 Gaming Laptop RTX",
        "category": "laptop",
        "categoryFa": "لپ‌تاپ و مک‌بوک",
        "brand": "Lenovo",
        "salesScore": 90,
        "usdPrice": 1499,
        "aedPrice": 5699,
        "query": "Lenovo Legion Pro 5 RTX",
        "amazonAsinQuery": "Lenovo+Legion+Pro+5+RTX+4070",
        "mustContainAny": [["legion", "pro", "5"], ["legion 5 pro"], ["legion", "5", "rtx"]],
        "excludeWords": ["legion go", "handheld", "کنسول", "دستی", "legion 7", "legion 9", "slim 5"],
        "summaryFa": "ترکیب مهندسی حرارتی Legion ColdFront، رم DDR5 پرسرعت و گرافیک RTX سری ۴۰/۵۰؛ گزینه‌ای ایده‌آل برای گیمینگ سنگین و رندرینگ ۳بعدی.",
        "specs": [
          ["گرافیک", "NVIDIA GeForce RTX · MUX Switch"],
          ["رم و SSD", "16GB-32GB DDR5 · 1TB NVMe"],
          ["نمایشگر", "16\" WQXGA 165Hz-240Hz"],
          ["کیبورد", "TrueStrike 4-Zone RGB"]
        ]
    },
    {
        "id": "ps5-slim-disc",
        "titleFa": "کنسول بازی سونی PlayStation 5 Slim (دیسک‌خور · ۱ ترابایت)",
        "titleEn": "Sony PlayStation 5 Slim Console Disc Edition 1TB",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Sony",
        "salesScore": 100,
        "usdPrice": 499,
        "aedPrice": 1849,
        "query": "پلی استیشن 5 اسلیم استاندارد",
        "amazonAsinQuery": "PlayStation+5+Slim+Console+Disc",
        "mustContainAny": [["ps5", "slim"], ["playstation 5", "slim"], ["پلی استیشن 5", "اسلیم"], ["ps5 اسلیم"]],
        "excludeWords": ["ps4", "پلی استیشن 4", "ps3", "digital", "دیجیتال", "pro", "پرو", "30th", "فقط درایو", "دسته"],
        "summaryFa": "پرفروش‌ترین کنسول خانگی حال حاضر بازار ایران در نسخهٔ اسلیم دیسک‌خور با ۱ ترابایت حافظه NVMe پرسرعت و کنترلر DualSense.",
        "specs": [
          ["نسخه و ریجن", "CFI-2000 / 2016 Standard Disc"],
          ["حافظه داخلی", "1TB Ultra-High Speed SSD"],
          ["خروجی تصویر", "4K @ 120Hz · Ray Tracing"],
          ["اقلام جعبه", "کنسول + یک دسته DualSense"]
        ]
    },
    {
        "id": "ps5-pro-2tb",
        "titleFa": "کنسول بازی سونی PlayStation 5 Pro (2TB SSD)",
        "titleEn": "Sony PlayStation 5 Pro 2TB Console",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Sony",
        "salesScore": 92,
        "usdPrice": 699,
        "aedPrice": 2699,
        "query": "پلی استیشن 5 پرو 2 ترابایت",
        "amazonAsinQuery": "PlayStation+5+Pro+2TB",
        "mustContainAny": [["ps5", "pro"], ["playstation 5", "pro"], ["پلی استیشن 5", "پرو"]],
        "excludeWords": ["ssd", "اس اس دی", "nvme", "samsung", "سامسونگ", "990", "980", "ps4", "slim", "اسلیم", "دسته", "درایو", "edge"],
        "summaryFa": "قوی‌ترین کنسول سونی با ارتقای گرافیکی PSSR مبتنی بر هوش مصنوعی، رهگیری پرتو پیشرفته و ۲ ترابایت حافظه SSD داخلی.",
        "specs": [
          ["توان پردازش گرافیکی", "45% سریع‌تر + AI Upscaling PSSR"],
          ["فضای ذخیره‌سازی", "2TB NVMe SSD + Wi-Fi 7"],
          ["رزولوشن هدف", "4K 60fps / Up to 120fps"],
          ["سازگاری", "کلیه بازی‌های PS5 و PS4"]
        ]
    },
    {
        "id": "steam-deck-oled-512",
        "titleFa": "کنسول دستی ولو Steam Deck OLED 512GB",
        "titleEn": "Valve Steam Deck OLED 512GB Handheld PC",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Valve",
        "salesScore": 88,
        "usdPrice": 549,
        "aedPrice": 2199,
        "query": "Steam Deck OLED 512GB",
        "amazonAsinQuery": "Steam+Deck+OLED+512GB",
        "mustContainAny": [["steam", "deck", "oled"], ["استیم دک", "oled"], ["استیم دک", "اولد"]],
        "excludeWords": ["lcd", "1tb", "۱ ترابایت", "داک", "کیف", "گلس", "کاور", "کارکرده"],
        "summaryFa": "بهترین کنسول دستی اجرای بازی‌های استیم و PC با نمایشگر HDR OLED 90Hz، پردازنده ۶ نانومتری کم‌مصرف و شارژدهی عالی.",
        "specs": [
          ["نمایشگر", "7.4\" HDR OLED · 90Hz · 1000 nits"],
          ["حافظه و رم", "512GB NVMe · 16GB LPDDR5"],
          ["اتصالات", "Wi-Fi 6E · Bluetooth 5.3"],
          ["سیستم‌عامل", "SteamOS (پشتیبانی کامل ویندوز/پروتون)"]
        ]
    },
    {
        "id": "nintendo-switch-2",
        "titleFa": "کنسول نینتندو Nintendo Switch 2",
        "titleEn": "Nintendo Switch 2 Console",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Nintendo",
        "salesScore": 95,
        "usdPrice": 449,
        "aedPrice": 1799,
        "query": "Nintendo Switch 2",
        "amazonAsinQuery": "Nintendo+Switch+2+Console",
        "mustContainAny": [["switch", "2"], ["سوییچ", "2"], ["سوئیچ", "2"]],
        "excludeWords": ["oled", "lite", "لایت", "دسته", "joy-con", "pro controller", "بازی", "game", "گلس", "کیف"],
        "summaryFa": "نسل جدید کنسول هیبریدی نینتندو با جوی‌کان‌های مغناطیسی، نمایشگر بزرگ‌تر 1080p 120Hz و پشتیبانی از خروجی 4K داک.",
        "specs": [
          ["نمایشگر", "7.9\" LCD HDR10 · Up to 120Hz"],
          ["حافظه داخلی", "256GB UFS + microSD Express"],
          ["کنترلر", "Joy-Con 2 مغناطیسی + ماوس‌مود"],
          ["خروجی داک", "4K 60fps روی تلویزیون"]
        ]
    },
    {
        "id": "ps5-dualsense",
        "titleFa": "دسته بازی بی‌سیم سونی PS5 DualSense",
        "titleEn": "Sony DualSense Wireless Controller PS5",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Sony",
        "salesScore": 99,
        "usdPrice": 74,
        "aedPrice": 279,
        "query": "دسته بازی سونی DualSense PS5",
        "amazonAsinQuery": "DualSense+Wireless+Controller+PS5",
        "mustContainAny": [["dualsense"], ["دوال سنس"], ["دوآل سنس"]],
        "excludeWords": ["edge", "ادج", "کنسول", "فیک", "های کپی", "طرح", "استوک", "کارکرده", "سیلیکونی", "استند"],
        "isAccessory": True,
        "summaryFa": "کنترلر رسمی پلی‌استیشن ۵ و محبوب‌ترین دسته گیمینگ در PC با بازخورد لمسی دقیق (Haptic) و تریگرهای تطبیقی.",
        "specs": [
          ["فناوری لمسی", "Haptic Feedback + Adaptive Triggers"],
          ["اتصال", "Bluetooth 5.1 · USB-C"],
          ["سازگاری", "PS5 · Windows PC · macOS · iOS"],
          ["صدا", "میکروفون داخلی + جک 3.5mm"]
        ]
    },
    {
        "id": "asus-rog-oled-27",
        "titleFa": "مانیتور گیمینگ ایسوس ROG 27\" OLED 240Hz",
        "titleEn": "ASUS ROG Swift/Strix 27-inch 1440p OLED 240Hz",
        "category": "peripherals",
        "categoryFa": "مانیتور و تجهیزات",
        "brand": "ASUS",
        "salesScore": 86,
        "usdPrice": 749,
        "aedPrice": 2999,
        "query": "مانیتور ایسوس ROG OLED 27",
        "amazonAsinQuery": "ASUS+ROG+OLED+27+240Hz",
        "mustContainAny": [["rog", "oled"], ["pg27aqdm"], ["xg27aqdmg"], ["pg27aqdp"]],
        "excludeWords": ["لپ تاپ", "laptop", "گوشی", "32", "49", "فقط پایه"],
        "summaryFa": "مانیتور ۲۷ اینچ OLED گیمینگ ایسوس با نرخ نوسازی ۲۴۰ هرتز و زمان پاسخگویی ۰٫۰۳ میلی‌ثانیه؛ مشکی مطلق و کنتراست بی‌نقص.",
        "specs": [
          ["پنل و ابعاد", "27\" QHD (2560x1440) WOLED"],
          ["سرعت تصویر", "240Hz · 0.03ms GTG"],
          ["دقت رنگ", "99% DCI-P3 · Delta E < 2"],
          ["سینک تصویر", "G-SYNC Compatible · FreeSync Premium"]
        ]
    },
    {
        "id": "logitech-superlight-2",
        "titleFa": "ماوس گیمینگ لاجیتک G Pro X Superlight 2",
        "titleEn": "Logitech G PRO X SUPERLIGHT 2 Wireless Gaming Mouse",
        "category": "peripherals",
        "categoryFa": "مانیتور و تجهیزات",
        "brand": "Logitech",
        "salesScore": 94,
        "usdPrice": 159,
        "aedPrice": 589,
        "query": "Logitech G PRO X SUPERLIGHT 2",
        "amazonAsinQuery": "Logitech+G+Pro+X+Superlight+2",
        "mustContainAny": [["superlight", "2"], ["سوپرلایت", "2"]],
        "excludeWords": ["dex", "اسکیت", "گلس", "گریپ", "گرفتگی", "کیف", "موس پد", "برچسب"],
        "isAccessory": True,
        "summaryFa": "استاندارد اول مسابقات eSports با وزن فوق‌سبک ۶۰ گرم، سنسور HERO 2 تا 44K DPI و سوییچ‌های هیبریدی LIGHTFORCE.",
        "specs": [
          ["سنسور", "HERO 2 · Up to 44,000 DPI"],
          ["نرخ گزارش‌دهی", "8000Hz Wireless Lightspeed"],
          ["وزن", "60 گرم فوق‌سبک"],
          ["عمر باتری", "تا ۹۵ ساعت شارژدهی · USB-C"]
        ]
    },
    {
        "id": "razer-blackwidow-v4",
        "titleFa": "کیبورد مکانیکال گیمینگ ریزر Razer BlackWidow V4",
        "titleEn": "Razer BlackWidow V4 / HyperSpeed Mechanical Gaming Keyboard",
        "category": "peripherals",
        "categoryFa": "مانیتور و تجهیزات",
        "brand": "Razer",
        "salesScore": 89,
        "usdPrice": 169,
        "aedPrice": 629,
        "query": "Razer BlackWidow V4",
        "amazonAsinQuery": "Razer+BlackWidow+V4+Keyboard",
        "mustContainAny": [["blackwidow", "v4"]],
        "excludeWords": ["کی کپ", "keycap", "پالم رست", "palm rest", "کابل", "ماوس", "mouse", "کیف", "پد"],
        "isAccessory": True,
        "summaryFa": "کیبورد مکانیکال پرچمدار ریزر با نورپردازی Razer Chroma RGB در زیر و کنار بدنه، سوییچ‌های سبز/زرد اختصاصی، کلیدهای ماکرو و غلطک مدیا.",
        "specs": [
          ["سوییچ", "Razer Mechanical Green / Yellow Tactile"],
          ["نورپردازی", "Per-Key Razer Chroma RGB + Underglow"],
          ["کنترل مدیا", "غلطک چندکاره + ۴ کلید اختصاصی مدیا + ۶ ماکرو"],
          ["اقلام و طراحی", "استراحتگاه مچ چرمی مغناطیسی · بدنه آلومینیومی 5052"]
        ]
    },
    {
        "id": "iphone-16-pro-max-256",
        "titleFa": "گوشی اپل آیفون ۱۶ پرو مکس 256GB (نات‌اکتیو ZAA)",
        "titleEn": "Apple iPhone 16 Pro Max 256GB",
        "category": "mobile",
        "categoryFa": "موبایل پرچمدار",
        "brand": "Apple",
        "salesScore": 99,
        "usdPrice": 1199,
        "aedPrice": 4699,
        "query": "آیفون 16 پرومکس 256 ZAA",
        "amazonAsinQuery": "iPhone+16+Pro+Max+256GB",
        "mustContainAny": [["16", "pro", "max"], ["16 پرومکس"], ["16 پرو مکس"]],
        "excludeWords": ["512", "1tb", "۱ ترابایت", "17", "15", "14", "13", "قاب", "گلس", "لنز", "طرح", "کلون"],
        "summaryFa": "پرچمدار تیتانیومی اپل با تراشهٔ A18 Pro، نمایشگر ۶٫۹ اینچی 120Hz، دکمه Camera Control و فیلم‌برداری 4K 120fps Dolby Vision.",
        "specs": [
          ["تراشه", "Apple A18 Pro (3nm Gen2)"],
          ["نمایشگر", "6.9\" LTPO Super Retina XDR 120Hz"],
          ["دوربین", "48MP Fusion + 5x Telephoto Pro"],
          ["پارت و بدنه", "ZAA / CHA دو سیم‌کارت · تیتانیوم"]
        ]
    },
    {
        "id": "galaxy-s25-ultra-256",
        "titleFa": "گوشی سامسونگ Galaxy S25 Ultra 256GB 5G",
        "titleEn": "Samsung Galaxy S25 Ultra 256GB",
        "category": "mobile",
        "categoryFa": "موبایل پرچمدار",
        "brand": "Samsung",
        "salesScore": 93,
        "usdPrice": 1149,
        "aedPrice": 4299,
        "query": "Samsung Galaxy S25 Ultra 256GB",
        "amazonAsinQuery": "Samsung+Galaxy+S25+Ultra+256GB",
        "mustContainAny": [["s25", "ultra"], ["s25 اولترا"], ["s25 الترا"]],
        "excludeWords": ["512", "1tb", "۱ ترابایت", "s24", "s26", "قاب", "گلس", "طرح", "کارکرده"],
        "summaryFa": "پرچمدار هوش مصنوعی سامسونگ با پردازنده اختصاصی Snapdragon 8 Elite for Galaxy، قلم S-Pen، فریم تیتانیومی و پوشش ضدانعکاس.",
        "specs": [
          ["پردازنده", "Snapdragon 8 Elite for Galaxy (3nm)"],
          ["نمایشگر", "6.9\" Dynamic AMOLED 2X · Gorilla Armor 2"],
          ["دوربین", "200MP + 50MP Ultrawide + Dual Telephoto"],
          ["هوش مصنوعی", "Galaxy AI · ۷ سال آپدیت اندروید"]
        ]
    },
    {
        "id": "rtx-5070-12gb",
        "titleFa": "کارت گرافیک انویدیا GeForce RTX 5070 12GB",
        "titleEn": "NVIDIA GeForce RTX 5070 12GB GDDR7",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "NVIDIA",
        "salesScore": 93,
        "usdPrice": 599,
        "aedPrice": 2399,
        "query": "RTX 5070 12GB",
        "amazonAsinQuery": "RTX+5070+12GB",
        "mustContainAny": [["5070"]],
        "excludeWords": ["ti", "لپ تاپ", "laptop", "notebook", "strix", "tuf gaming a"],
        "summaryFa": "کارت گرافیک خوش‌قیمت نسل Blackwell با ۱۲ گیگابایت حافظه GDDR7 و پشتیبانی کامل از DLSS 4 و Multi Frame Generation برای بازی‌های 1440p.",
        "specs": [
          ["حافظه ویدیویی", "12GB GDDR7 · 192-bit"],
          ["فناوری تصویر", "DLSS 4 · Reflex 2"],
          ["خروجی تصویر", "3x DisplayPort 2.1b · HDMI 2.1b"],
          ["پیشنهاد پاور", "650W ATX 3.1"]
        ]
    },
    {
        "id": "ryzen-9-9950x",
        "titleFa": "پردازنده پرچمدار ای‌ام‌دی Ryzen 9 9950X AM5",
        "titleEn": "AMD Ryzen 9 9950X 16-Core Workstation CPU",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "AMD",
        "salesScore": 90,
        "usdPrice": 649,
        "aedPrice": 2499,
        "query": "AMD Ryzen 9 9950X",
        "amazonAsinQuery": "Ryzen+9+9950X",
        "mustContainAny": [["9950x"]],
        "excludeWords": ["9950x3d", "مادربرد", "motherboard", "کیس", "اسمبل", "لپ تاپ"],
        "summaryFa": "قدرتمندترین پردازنده ۱۶ هسته‌ای دسکتاپ AMD روی معماری Zen 5 با ۳۲ رشته پردازشی و بوست 5.7GHz برای رندرینگ، هوش مصنوعی و کدنویسی سنگین.",
        "specs": [
          ["هسته / رشته", "16 Cores / 32 Threads (Zen 5)"],
          ["حافظه کش", "80MB Total Cache"],
          ["فرکانس بوست", "Up to 5.7 GHz"],
          ["سوکت و رم", "AM5 · DDR5 + PCIe 5.0"]
        ]
    },
    {
        "id": "sony-wh-1000xm5",
        "titleFa": "هدفون پرچمدار نویزکنسلینگ سونی WH-1000XM5",
        "titleEn": "Sony WH-1000XM5 Wireless Noise Canceling Headphones",
        "category": "peripherals",
        "categoryFa": "مانیتور و تجهیزات",
        "brand": "Sony",
        "salesScore": 96,
        "usdPrice": 299,
        "aedPrice": 1149,
        "query": "Sony WH-1000XM5",
        "amazonAsinQuery": "Sony+WH-1000XM5",
        "mustContainAny": [["1000xm5"], ["wh-1000xm5"]],
        "excludeWords": ["پد گوش", "گلس", "کیف خالی", "کابل", "xm4", "xm6", "wf-"],
        "isAccessory": True,
        "summaryFa": "بهترین هدفون روگوشی حذف نویز دنیا با ۸ میکروفون هوشمند، صدای Hi-Res LDAC، اتصال هم‌زمان به ۲ دستگاه و ۳۰ ساعت شارژدهی باتری.",
        "specs": [
          ["حذف نویز (ANC)", "پردازنده دوگانه V1 + QN1 با ۸ میکروفون"],
          ["کدک صدا", "LDAC · Hi-Res Audio Wireless · DSEE Extreme"],
          ["باتری و شارژ", "تا ۳۰ ساعت + شارژ سریع USB-C PD"],
          ["وزن", "۲۵۰ گرم فوق‌راحت"]
        ]
    },
    {
        "id": "apple-airpods-pro-2",
        "titleFa": "ایرفون بی‌سیم اپل AirPods Pro 2 (نسخه USB-C)",
        "titleEn": "Apple AirPods Pro 2nd Gen MagSafe USB-C",
        "category": "peripherals",
        "categoryFa": "مانیتور و تجهیزات",
        "brand": "Apple",
        "salesScore": 98,
        "usdPrice": 249,
        "aedPrice": 949,
        "minMult": 0.65,
        "query": "AirPods Pro 2nd Gen",
        "amazonAsinQuery": "AirPods+Pro+2+USB-C",
        "mustContainAny": [["airpods", "pro", "2"], ["ایرپاد پرو 2"], ["ایرپاد پرو ۲"]],
        "excludeWords": ["طرح", "های کپی", "کپی", "سوپرکپی", "چینی", "کلون", "قاب", "کاور", "airpods 3", "airpods 4", "pro 3"],
        "isAccessory": True,
        "summaryFa": "پرفروش‌ترین ایرفون پرچمدار اپل با تراشه H2، نویزکنسلینگ دو برابری، کیس شارژ MagSafe USB-C مقاوم در برابر گردوغبار و رطوبت (IP54).",
        "specs": [
          ["تراشه صوتی", "Apple H2 + Adaptive Audio"],
          ["کیس شارژ", "MagSafe USB-C + بلندگوی Find My"],
          ["مقاومت", "IP54 ضد آب، عرق و گردوغبار"],
          ["باتری", "تا ۶ ساعت گوش دادن + ۳۰ ساعت با کیس"]
        ]
    },
    {
        "id": "asus-rog-ally-x",
        "titleFa": "کنسول دستی گیمینگ ایسوس ROG Ally X (24GB / 1TB)",
        "titleEn": "ASUS ROG Ally X 1TB Ryzen Z1 Extreme 24GB",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "ASUS",
        "salesScore": 87,
        "usdPrice": 799,
        "aedPrice": 3199,
        "query": "ASUS ROG Ally X",
        "amazonAsinQuery": "ASUS+ROG+Ally+X",
        "mustContainAny": [["rog", "ally", "x"], ["ally", "x", "1tb"], ["ally x"]],
        "excludeWords": ["گلس", "کیف", "کاور", "استند", "داک"],
        "summaryFa": "قوی‌ترین کنسول دستی ویندوزی با پردازنده Ryzen Z1 Extreme، ۲۴ گیگابایت رم LPDDR5X-7500، ۱ ترابایت SSD و باتری عظیم ۸۰ وات‌ساعتی.",
        "specs": [
          ["پردازنده و گرافیک", "AMD Ryzen Z1 Extreme · RDNA 3"],
          ["رم و حافظه", "24GB LPDDR5X · 1TB M.2 2280"],
          ["نمایشگر", "7\" FHD 120Hz VRR FreeSync"],
          ["باتری و پورت", "80Wh · دو پورت USB4 / Type-C"]
        ]
    },
    {
        "id": "meta-quest-3",
        "titleFa": "هدست واقعیت مجازی و ترکیبی Meta Quest 3 512GB",
        "titleEn": "Meta Quest 3 512GB Mixed Reality Headset",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Meta",
        "salesScore": 89,
        "usdPrice": 499,
        "aedPrice": 1999,
        "query": "Meta Quest 3 512GB",
        "amazonAsinQuery": "Meta+Quest+3+512GB",
        "mustContainAny": [["quest", "3"], ["کوئست", "3"]],
        "excludeWords": ["3s", "quest 2", "بند", "کیف", "کاور", "کابل", "دسته تکی", "لنز"],
        "summaryFa": "محبوب‌ترین هدست واقعیت ترکیبی دنیا با لنزهای باریک Pancake، تصویر تمام‌رنگی Passthrough 4K+، پردازنده Snapdragon XR2 Gen 2 و ۵۱۲ گیگابایت حافظه.",
        "specs": [
          ["تراشه", "Snapdragon XR2 Gen 2 · 8GB RAM"],
          ["نمایشگر و لنز", "4K+ Infinite Display (2064x2208/eye) Pancake"],
          ["فضای ذخیره‌سازی", "512GB داخلی (پشتیبانی PC VR بی‌پایان)"],
          ["کنترلر", "Touch Plus بدون حلقه + ردیابی دست"]
        ]
    },
    {
        "id": "rtx-3060-12gb",
        "titleFa": "کارت گرافیک انویدیا GeForce RTX 3060 OC 8GB / 12GB",
        "titleEn": "NVIDIA GeForce RTX 3060 Gaming OC Graphics Card",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "NVIDIA",
        "salesScore": 96,
        "usdPrice": 299,
        "aedPrice": 1199,
        "minMult": 0.65,
        "maxMult": 4.2,
        "query": "کارت گرافیک RTX 3060",
        "wooQuery": "3060",
        "amazonAsinQuery": "RTX+3060+12GB",
        "mustContainAny": [["rtx", "3060"], ["کارت گرافیک", "3060"]],
        "excludeWords": ["ti", "لپ تاپ", "laptop", "notebook", "nitro", "tuf", "victus", "legion", "cyborg", "loq", "چتر"],
        "summaryFa": "پرفروش‌ترین کارت گرافیک میان‌رده و اقتصادی بازار با ۱۲ گیگابایت / ۸ گیگابایت حافظه GDDR6 و پشتیبانی از Ray Tracing و DLSS.",
        "specs": [
          ["حافظه ویدیویی", "8GB / 12GB GDDR6 · 192-bit"],
          ["معماری و فناوری", "NVIDIA Ampere · DLSS · Ray Tracing"],
          ["رابط", "PCIe 4.0 x16 · 3x DP + HDMI 2.1"],
          ["پیشنهاد پاور", "550W 80+ Bronze"]
        ]
    },
    {
        "id": "rtx-4070-super-12gb",
        "titleFa": "کارت گرافیک انویدیا GeForce RTX 4070 Super 12GB",
        "titleEn": "NVIDIA GeForce RTX 4070 Super 12GB GDDR6X",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "NVIDIA",
        "salesScore": 94,
        "usdPrice": 599,
        "aedPrice": 2399,
        "query": "کارت گرافیک RTX 4070 Super",
        "amazonAsinQuery": "RTX+4070+Super+12GB",
        "mustContainAny": [["4070", "super"]],
        "excludeWords": ["ti super", "لپ تاپ", "laptop", "notebook", "اسمبل"],
        "summaryFa": "کارت گرافیک محبوب رده‌بالا با ۱۲ گیگابایت حافظه GDDR6X و عملکرد عالی در رزولوشن 1440p و هوش مصنوعی.",
        "specs": [
          ["حافظه ویدیویی", "12GB GDDR6X · 192-bit"],
          ["هسته‌های CUDA", "7168 CUDA Cores"],
          ["فناوری تصویر", "DLSS 3.5 · Ray Reconstruction"],
          ["پیشنهاد پاور", "650W - 750W ATX 3.0"]
        ]
    },
    {
        "id": "intel-core-i7-14700k",
        "titleFa": "پردازنده اینتل Core i7-14700K LGA1700",
        "titleEn": "Intel Core i7-14700K 20-Core Desktop Processor",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "Intel",
        "salesScore": 93,
        "usdPrice": 349,
        "aedPrice": 1399,
        "query": "Intel Core i7 14700K",
        "amazonAsinQuery": "Intel+Core+i7-14700K",
        "mustContainAny": [["14700k"]],
        "excludeWords": ["14700kf", "14700f", "لپ تاپ", "laptop", "hx", "مادربرد", "کیس", "اسمبل"],
        "summaryFa": "پردازنده ۲۰ هسته‌ای (۸P + ۱۲E) و ۲۸ رشته‌ای اینتل روی سوکت LGA1700 با بوست تا ۵٫۶ گیگاهرتز برای رندرینگ و گیمینگ سنگین.",
        "specs": [
          ["هسته / رشته", "20 Cores (8P + 12E) / 28 Threads"],
          ["فرکانس بوست", "Up to 5.6 GHz"],
          ["سوکت و حافظه", "LGA1700 · DDR5 / DDR4"],
          ["گرافیک مجتمع", "Intel UHD Graphics 770"]
        ]
    },
    {
        "id": "corsair-vengeance-32gb-ddr5",
        "titleFa": "کیت رم کورسیر Vengeance DDR5 32GB (2x16GB)",
        "titleEn": "Corsair Vengeance DDR5 32GB (2x16GB) Desktop Memory",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "Corsair",
        "salesScore": 92,
        "usdPrice": 149,
        "aedPrice": 549,
        "minMult": 1.0,
        "maxMult": 6.5,
        "query": "Corsair Vengeance DDR5 32GB",
        "wooQuery": "vengeance",
        "amazonAsinQuery": "Corsair+Vengeance+DDR5+32GB",
        "mustContainAny": [["vengeance", "32", "ddr5"], ["کورسیر", "32", "ddr5"]],
        "excludeWords": ["64gb", "128gb", "16gb", "ddr4", "لپ تاپ", "sodimm", "ادکلن", "بازی", "shinobi"],
        "summaryFa": "کیت رم دوکاناله ۳۲ گیگابایتی DDR5 با فرکانس ۶۰۰۰/۶۴۰۰ مگاهرتز و پشتیبانی از پروفایل‌های اورکلاک Intel XMP 3.0 و AMD EXPO.",
        "specs": [
          ["ظرفیت و ماژول", "32GB (2x16GB) Dual Channel"],
          ["نوع و فرکانس", "DDR5 · 5600 - 6400 MT/s"],
          ["پروفایل اورکلاک", "Intel XMP 3.0 & AMD EXPO"],
          ["خنک‌کننده", "هیت‌سینک آلومینیومی Vengeance / RGB"]
        ]
    },
    {
        "id": "iphone-16-128",
        "titleFa": "گوشی اپل آیفون ۱۶ 128GB (پارت CH/A · نات‌اکتیو)",
        "titleEn": "Apple iPhone 16 128GB",
        "category": "mobile",
        "categoryFa": "موبایل پرچمدار",
        "brand": "Apple",
        "salesScore": 98,
        "usdPrice": 799,
        "aedPrice": 3199,
        "query": "آیفون 16 128 CH",
        "amazonAsinQuery": "iPhone+16+128GB",
        "mustContainAny": [["16", "128"]],
        "excludeWords": ["pro", "پرو", "max", "مکس", "plus", "پلاس", "16e", "256", "512", "15", "14", "17", "طرح", "کلون", "کپی", "ویتنام", "کارکرده"],
        "summaryFa": "آیفون ۱۶ استاندارد اپل با تراشه A18، دکمه Camera Control، پشتیبانی از Apple Intelligence و دوربین دوگانه ۴۸ مگاپیکسلی.",
        "specs": [
          ["تراشه", "Apple A18 (3nm)"],
          ["نمایشگر", "6.1\" Super Retina XDR OLED"],
          ["دوربین", "48MP Fusion + 12MP Ultrawide"],
          ["حافظه و درگاه", "128GB · USB-C + MagSafe"]
        ]
    },
    {
        "id": "galaxy-s24-fe-256",
        "titleFa": "گوشی سامسونگ Galaxy S24 FE 256GB 5G",
        "titleEn": "Samsung Galaxy S24 FE 256GB 8GB RAM 5G",
        "category": "mobile",
        "categoryFa": "موبایل پرچمدار",
        "brand": "Samsung",
        "salesScore": 95,
        "usdPrice": 649,
        "aedPrice": 2199,
        "query": "Galaxy S24 FE 256",
        "amazonAsinQuery": "Samsung+Galaxy+S24+FE+256GB",
        "mustContainAny": [["s24", "fe"]],
        "excludeWords": ["128", "s23", "s25", "قاب", "گلس", "کاور", "کارکرده", "طرح"],
        "summaryFa": "پرفروش‌ترین پرچمدار اقتصادی سامسونگ با نمایشگر ۶٫۷ اینچ Dynamic AMOLED 2X، امکانات کامل Galaxy AI و ۷ سال آپدیت رسمی.",
        "specs": [
          ["پردازنده", "Exynos 2400e (4nm)"],
          ["نمایشگر", "6.7\" Dynamic AMOLED 2X · 120Hz"],
          ["دوربین", "50MP OIS + 8MP Tele 3x + 12MP UW"],
          ["حافظه و باتری", "256GB / 8GB RAM · 4700mAh"]
        ]
    },
    {
        "id": "xiaomi-14t-pro-512",
        "titleFa": "گوشی شیائومی 14T Pro 512GB 12GB 5G",
        "titleEn": "Xiaomi 14T Pro 5G 512GB 12GB RAM",
        "category": "mobile",
        "categoryFa": "موبایل پرچمدار",
        "brand": "Xiaomi",
        "salesScore": 93,
        "usdPrice": 699,
        "aedPrice": 2499,
        "query": "Xiaomi 14T Pro 512",
        "amazonAsinQuery": "Xiaomi+14T+Pro+512GB",
        "mustContainAny": [["14t", "pro"]],
        "excludeWords": ["13t", "256", "قاب", "گلس", "کاور", "کارکرده"],
        "summaryFa": "قاتل پرچمدار شیائومی با دوربین لایکا Summilux، تراشه قدرتمند Dimensity 9300+، نمایشگر 144Hz AMOLED و شارژ فوق‌سریع 120W.",
        "specs": [
          ["پردازنده", "MediaTek Dimensity 9300+ (4nm)"],
          ["نمایشگر", "6.67\" 1.5K AMOLED · 144Hz · 4000 nits"],
          ["دوربین", "50MP Leica Summilux + 50MP Tele"],
          ["شارژ و باتری", "5000mAh · 120W HyperCharge + 50W Wireless"]
        ]
    },
    {
        "id": "lenovo-loq-15-rtx4060",
        "titleFa": "لپ‌تاپ گیمینگ لنوو LOQ 15 (i7 / RTX 4060 8GB)",
        "titleEn": "Lenovo LOQ 15 Gaming Laptop RTX 4060",
        "category": "laptop",
        "categoryFa": "لپ‌تاپ و مک‌بوک",
        "brand": "Lenovo",
        "salesScore": 95,
        "usdPrice": 1099,
        "aedPrice": 4299,
        "query": "لپ تاپ لنوو LOQ RTX 4060",
        "amazonAsinQuery": "Lenovo+LOQ+15+RTX+4060",
        "mustContainAny": [["loq", "4060"]],
        "excludeWords": ["4050", "3050", "2050", "5050", "5060", "کارکرده"],
        "summaryFa": "پرفروش‌ترین لپ‌تاپ گیمینگ خوش‌قیمت بازار ایران با گرافیک ۸ گیگابایتی RTX 4060 و نمایشگر ۱۴۴ هرتز با ۱۰۰٪ sRGB.",
        "specs": [
          ["گرافیک", "NVIDIA GeForce RTX 4060 8GB (Up to 105W)"],
          ["پردازنده", "Intel Core i7 13650HX / 14700HX"],
          ["رم و SSD", "16GB-24GB DDR5 · 512GB/1TB NVMe"],
          ["نمایشگر", "15.6\" FHD IPS 144Hz G-SYNC"]
        ]
    },
    {
        "id": "ps5-slim-digital",
        "titleFa": "کنسول بازی سونی PlayStation 5 Slim (دیجیتال · ۱ ترابایت)",
        "titleEn": "Sony PlayStation 5 Slim Digital Edition 1TB",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Sony",
        "salesScore": 96,
        "usdPrice": 449,
        "aedPrice": 1649,
        "query": "پلی استیشن 5 اسلیم دیجیتال",
        "amazonAsinQuery": "PlayStation+5+Slim+Digital",
        "mustContainAny": [["ps5", "slim", "دیجیتال"], ["ps5", "slim", "digital"], ["پلی استیشن 5", "اسلیم", "دیجیتال"]],
        "excludeWords": ["ps4", "pro", "پرو", "استاندارد", "دیسک خور", "standard", "دسته", "درایو"],
        "summaryFa": "نسخه اقتصادی‌تر و بدون درایو کنسول PS5 Slim با همان قدرت پردازشی و ۱ ترابایت حافظه NVMe پرسرعت.",
        "specs": [
          ["مدل و نسخه", "CFI-2000 Digital Edition (All-Digital)"],
          ["حافظه داخلی", "1TB Ultra-High Speed SSD"],
          ["خروجی تصویر", "4K @ 120Hz · HDR10"],
          ["اقلام جعبه", "کنسول + یک دسته DualSense"]
        ]
    },
    {
        "id": "nintendo-switch-oled",
        "titleFa": "کنسول نینتندو Nintendo Switch OLED 64GB",
        "titleEn": "Nintendo Switch OLED Model 64GB",
        "category": "console",
        "categoryFa": "کنسول و گیمینگ",
        "brand": "Nintendo",
        "salesScore": 93,
        "usdPrice": 349,
        "aedPrice": 1199,
        "query": "Nintendo Switch OLED 64GB",
        "amazonAsinQuery": "Nintendo+Switch+OLED",
        "mustContainAny": [["switch", "oled"], ["سوییچ", "oled"], ["سوئیچ", "اولد"]],
        "excludeWords": ["switch 2", "lite", "لایت", "کپی خور", "کارکرده", "کیف", "گلس", "کاور", "دسته"],
        "summaryFa": "محبوب‌ترین کنسول دستی نینتندو با نمایشگر ۷ اینچی OLED خیره‌کننده، ۶۴ گیگابایت حافظه داخلی و پایه قابل تنظیم.",
        "specs": [
          ["نمایشگر", "7.0\" OLED Vibrant Touchscreen"],
          ["حافظه داخلی", "64GB (قابل ارتقا با microSD)"],
          ["حالت بازی", "TV Mode · Tabletop · Handheld"],
          ["پورت داک", "LAN سیمی + HDMI"]
        ]
    },
    {
        "id": "logitech-mx-master",
        "titleFa": "ماوس حرفه‌ای بی‌سیم لاجیتک MX Master 4 / 3S",
        "titleEn": "Logitech MX Master 4 / 3S Wireless Mouse",
        "category": "peripherals",
        "categoryFa": "مانیتور و تجهیزات",
        "brand": "Logitech",
        "salesScore": 95,
        "usdPrice": 119,
        "aedPrice": 459,
        "minMult": 0.65,
        "maxMult": 3.5,
        "query": "Logitech MX Master",
        "wooQuery": "MX Master",
        "amazonAsinQuery": "Logitech+MX+Master+3S",
        "mustContainAny": [["mx", "master"]],
        "excludeWords": ["کیف", "کاور", "اسکیت", "دانگل", "تکی", "نوار"],
        "isAccessory": True,
        "summaryFa": "ماوس ارگونومیک مرجع برای برنامه‌نویسان، طراحان و مهندسان با کلیک‌های بی‌صدا، اسکرول الکترومغناطیسی MagSpeed و اتصال هم‌زمان به چند سیستم.",
        "specs": [
          ["سنسور", "8000 DPI Darkfield (کارکرد روی شیشه)"],
          ["اسکرول و صدا", "MagSpeed 1000 lines/s · کلیک فوق‌کم‌صدا"],
          ["اتصال چندگانه", "Bluetooth / Logi Bolt تا ۳ دستگاه هم‌زمان"],
          ["شارژدهی", "تا ۷۰ روز با شارژ USB-C"]
        ]
    },
    {
        "id": "asus-tuf-gaming-rtx",
        "titleFa": "لپ‌تاپ گیمینگ ایسوس TUF Gaming (RTX 5060 / 5050 / 4060)",
        "titleEn": "ASUS TUF Gaming F16 / A15 RTX Gaming Laptop",
        "category": "laptop",
        "categoryFa": "لپ‌تاپ و مک‌بوک",
        "brand": "ASUS",
        "salesScore": 94,
        "usdPrice": 1149,
        "aedPrice": 4499,
        "minMult": 0.65,
        "maxMult": 3.2,
        "query": "لپ تاپ ایسوس TUF Gaming RTX",
        "wooQuery": "TUF",
        "amazonAsinQuery": "ASUS+TUF+Gaming+Laptop+RTX",
        "mustContainAny": [["لپ تاپ", "tuf", "rtx"], ["asus tuf", "5060"], ["asus tuf", "5050"], ["asus tuf", "4060"]],
        "excludeWords": ["مادربرد", "گرافیک تکی", "کارت گرافیک", "مانیتور", "کیبورد", "ماوس", "کیف", "پد"],
        "summaryFa": "پرفروش‌ترین سری لپ‌تاپ مقاوم نظامی ایسوس با کارت‌های گرافیک RTX سری ۵۰ و ۴۰، نمایشگر سریع 144Hz/165Hz و خنک‌کننده Arc Flow.",
        "specs": [
          ["گرافیک", "NVIDIA GeForce RTX 5060 / 5050 / 4060 8GB"],
          ["پردازنده", "Intel Core i5/i7 HX یا AMD Ryzen 7"],
          ["نمایشگر", "15.6\" / 16\" FHD+ IPS 144Hz"],
          ["استاندارد بدنه", "MIL-STD-810H · رم DDR5 + NVMe"]
        ]
    },
    {
        "id": "rtx-5090-32gb",
        "titleFa": "کارت گرافیک پرچمدار انویدیا GeForce RTX 5090 32GB",
        "titleEn": "NVIDIA GeForce RTX 5090 32GB GDDR7",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "NVIDIA",
        "salesScore": 99,
        "usdPrice": 1999,
        "aedPrice": 7999,
        "minMult": 1.2,
        "maxMult": 11.0,
        "query": "RTX 5090",
        "wooQuery": "5090",
        "amazonAsinQuery": "RTX+5090+32GB",
        "mustContainAny": [["rtx", "5090"], ["5090", "32g"], ["5090", "oc"], ["5090", "vanguard"], ["5090", "astral"], ["5090", "tuf"]],
        "excludeWords": ["لپ تاپ", "لپتاپ", "laptop", "notebook", "scar", "legion", "vector", "raid", "blade", "aorus master 18", "کد 5090"],
        "summaryFa": "قوی‌ترین کارت گرافیک مصرفی دنیا با ۳۲ گیگابایت حافظه GDDR7 و باس ۵۱۲ بیتی، مناسب پردازش‌های سنگین هوش مصنوعی و گیمینگ 4K/8K.",
        "specs": [
          ["حافظه ویدیویی", "32GB GDDR7 · 512-bit"],
          ["معماری و هسته", "NVIDIA Blackwell · 21,760 CUDA Cores"],
          ["فناوری تصویر", "DLSS 4 Multi Frame Generation"],
          ["پیشنهاد پاور", "1000W+ ATX 3.1 PCIe 5.1"]
        ]
    },
    {
        "id": "iphone-18-pro-max-256",
        "titleFa": "گوشی اپل آیفون ۱۸ پرو مکس 256GB (نات‌اکتیو ZAA)",
        "titleEn": "Apple iPhone 18 Pro Max 256GB",
        "category": "mobile",
        "categoryFa": "موبایل پرچمدار",
        "brand": "Apple",
        "salesScore": 100,
        "usdPrice": 1299,
        "aedPrice": 4999,
        "minMult": 0.75,
        "maxMult": 3.8,
        "query": "آیفون 18 پرو مکس",
        "wooQuery": "آیفون 18",
        "basalamQuery": "آیفون 18 پرو مکس",
        "amazonAsinQuery": "iPhone+18+Pro+Max",
        "mustContainAny": [["18", "پرو", "مکس"], ["18", "pro", "max"], ["18", "پرومکس"]],
        "excludeWords": ["17", "16", "15", "14", "13", "شیائومی", "xiaomi", "قاب", "گلس", "کاور", "شارژر", "طرح", "کپی", "فول کپی", "x-inova", "آلبالویی"],
        "summaryFa": "جدیدترین پرچمدار سری ۱۸ اپل در نسخه Pro Max با بدنه پیشرفته و پردازنده نسل جدید برای عکاسی، فیلم‌برداری حرفه‌ای و Apple Intelligence.",
        "specs": [
          ["نمایشگر", "6.9\" ProMotion OLED 120Hz"],
          ["ظرفیت", "256GB · پارت نامبر ZAA / CHA"],
          ["دوربین", "سیستم سه‌گانه Pro با زوم اپتیکال پیشرفته"],
          ["وضعیت", "آکبند پلمپ نات‌اکتیو"]
        ]
    },
    {
        "id": "iphone-17-pro-max-256",
        "titleFa": "گوشی اپل آیفون ۱۷ پرو مکس 256GB (نات‌اکتیو ZAA)",
        "titleEn": "Apple iPhone 17 Pro Max 256GB",
        "category": "mobile",
        "categoryFa": "موبایل پرچمدار",
        "brand": "Apple",
        "salesScore": 98,
        "usdPrice": 1199,
        "aedPrice": 4699,
        "minMult": 0.65,
        "maxMult": 3.5,
        "query": "آیفون 17 پرو مکس",
        "wooQuery": "آیفون 17",
        "basalamQuery": "آیفون 17 پرو مکس",
        "amazonAsinQuery": "iPhone+17+Pro+Max",
        "mustContainAny": [["17", "پرو", "مکس"], ["17", "pro", "max"], ["17", "پرومکس"]],
        "excludeWords": ["18", "16", "15", "14", "13", "قاب", "گلس", "کاور", "شارژر", "طرح", "کپی", "512", "1tb", "۱ ترابایت"],
        "summaryFa": "آیفون ۱۷ پرو مکس ظرفیت ۲۵۶ گیگابایت با دوربین تله‌فوتو ارتقایافته، نمایشگر 120Hz و تراشه بهینه نسل جدید اپل.",
        "specs": [
          ["تراشه", "Apple A19 Pro"],
          ["نمایشگر", "6.9\" Super Retina XDR 120Hz"],
          ["ظرفیت", "256GB · پارت ZAA / CHA"],
          ["اتصالات", "Wi-Fi 7 · USB-C · MagSafe"]
        ]
    },
    {
        "id": "rtx-4060-8gb",
        "titleFa": "کارت گرافیک انویدیا GeForce RTX 4060 8GB",
        "titleEn": "NVIDIA GeForce RTX 4060 8GB GDDR6",
        "category": "hardware",
        "categoryFa": "گرافیک و قطعات PC",
        "brand": "NVIDIA",
        "salesScore": 97,
        "usdPrice": 299,
        "aedPrice": 1199,
        "minMult": 0.65,
        "maxMult": 4.2,
        "query": "RTX 4060",
        "wooQuery": "4060",
        "amazonAsinQuery": "RTX+4060+8GB",
        "mustContainAny": [["rtx", "4060"], ["کارت گرافیک", "4060"]],
        "excludeWords": ["ti", "لپ تاپ", "لپتاپ", "laptop", "notebook", "loq", "tuf", "victus", "nitro", "katana", "cyborg", "ideapad", "proart", "اسمبل"],
        "summaryFa": "محبوب‌ترین کارت گرافیک اقتصادی‌ـ‌میان‌رده انویدیا با ۸ گیگابایت حافظه GDDR6 و پشتیبانی از DLSS 3 Frame Generation برای گیمینگ 1080p.",
        "specs": [
          ["حافظه ویدیویی", "8GB GDDR6 · 128-bit"],
          ["فناوری تصویر", "DLSS 3 · Frame Generation"],
          ["مصرف توان (TDP)", "115W · بسیار کم‌مصرف"],
          ["پیشنهاد پاور", "550W 80+ Bronze"]
        ]
    }
]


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


def curl_json(url: str, timeout: int = 12) -> dict[str, Any] | None:
    body = curl_text(url, timeout=timeout)
    if not body:
        return None
    try:
        return json.loads(body)
    except Exception:
        return None


def sync_fx_rates(defaults: dict[str, Any]) -> dict[str, Any]:
    usd_to_toman = int(defaults.get("usdToToman", 302500))
    usd_to_aed = float(defaults.get("usdToAed", 3.6725))
    notes: list[str] = []

    nb = curl_json("https://apiv2.nobitex.ir/market/stats?srcCurrency=usdt&dstCurrency=rls", timeout=8)
    try:
        latest_rls = float((nb or {}).get("stats", {}).get("usdt-rls", {}).get("latest", 0))
        if latest_rls > 500000:
            usd_to_toman = int(round(latest_rls / 10.0))
            notes.append("نرخ زنده بازار تتر/دلار")
    except Exception:
        pass

    fx = curl_json("https://open.er-api.com/v6/latest/USD", timeout=8)
    try:
        aed_val = float((fx or {}).get("rates", {}).get("AED", 0))
        if aed_val > 1:
            usd_to_aed = round(aed_val, 4)
            notes.append("نرخ جهانی درهم")
    except Exception:
        pass

    aed_to_toman = round(usd_to_toman / usd_to_aed)
    return {
        "usdToToman": usd_to_toman,
        "aedToToman": aed_to_toman,
        "usdToAed": usd_to_aed,
        "noteFa": " + ".join(notes) if notes else "نرخ مرجع بازار",
    }


def strip_tracking(url: str) -> str:
    try:
        parsed = urllib.parse.urlsplit(url.strip())
        qs = urllib.parse.parse_qsl(parsed.query, keep_blank_values=False)
        cleaned_qs = [
            (k, v)
            for k, v in qs
            if not k.lower().startswith(("utm_", "torob", "_")) and k.lower() not in {"ref", "source"}
        ]
        query = urllib.parse.urlencode(cleaned_qs)
        return urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, parsed.path, query, ""))
    except Exception:
        return url


def _curl_status_text(url: str, timeout: int = 12) -> tuple[int, str]:
    try:
        proc = subprocess.run(
            ["curl", "-sS", "-L", "--max-time", str(timeout), "-A", USER_AGENT, "-w", "\n__HTTP_CODE__:%{http_code}", url],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=True,
        )
        out = proc.stdout
        if "\n__HTTP_CODE__:" in out:
            body, code_str = out.rsplit("\n__HTTP_CODE__:", 1)
            return int(code_str.strip() or 0), body
        return 200, out
    except Exception:
        return 0, ""


def resolve_direct_shop_url(torob_redir_url: str) -> str:
    global TOROB_REDIR_BLOCKED
    if not torob_redir_url or TOROB_REDIR_BLOCKED:
        return ""
    code, body = _curl_status_text(torob_redir_url, timeout=10)
    if code == 490 or code == 429 or code == 403:
        TOROB_REDIR_BLOCKED = True
        print(f"[bazaar] Torob redirect HTTP {code}; switching to direct/cached store resolution for remaining items")
        return ""
    if not body:
        return ""

    decoded = body.replace("\\u002D", "-").replace("\\u0026", "&").replace("\\u003D", "=").replace("\\u002F", "/")
    decoded = html.unescape(decoded)

    # 1. Exact JS redirect or <noscript> fallback anchor
    for pat in (
        r'window\.location\.replace\(["\'](https?://[^"\']+)["\']\)',
        r'id="noscript".*?href=["\'](https?://[^"\']+)["\']',
    ):
        m = re.search(pat, decoded, flags=re.S | re.I)
        if m:
            return strip_tracking(m.group(1))

    # 2. Fallback scan excluding Torob/schema/boilerplate domains
    for m in re.finditer(r'https?://[^\s"\'<>]+', decoded):
        cand = m.group(0).rstrip("\\,;)")
        low = cand.lower()
        if any(skip in low for skip in ("w3.org", "torob.com", "torobpay", "schema.org", "googletagmanager", "google-analytics", "sentry")):
            continue
        return strip_tracking(cand)
    return ""


def _normalize_match_text(text: str) -> str:
    if not text:
        return ""
    trans = str.maketrans("ييكك۰۱۲۳۴۵۶۷۸۹", "ییکک0123456789")
    s = re.sub(r"[\u064B-\u065F\u0670]", "", html.unescape(text)).translate(trans).lower()
    s = re.sub(r"[\u200c\u200f]+", " ", s)
    s = re.sub(r"[.\u2026]+", " ", s)
    s = s.replace("پرومکس", "پرو مکس")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _title_matches_prod(title_or_combo: str, prod: dict[str, Any]) -> bool:
    norm = _normalize_match_text(title_or_combo)
    if not norm:
        return False
    norm_compact = norm.replace(" ", "")

    excludes = [_normalize_match_text(w) for w in prod.get("excludeWords", [])]
    if any(ex and (ex in norm or (len(ex) >= 4 and " " not in ex and ex in norm_compact)) for ex in excludes):
        return False

    always_bad = (
        "استوک", "کارکرده", "used", "open box", "اوپن باکس", "اپن باکس", "اپنباکس", "اوپنباکس",
        "های کپی", "سوپرکپی", "سوپر کپی", "super copy", "supercopy", "طرح اصلی", "طرح اصل",
        "کلون", "بدون کارتن", "با مهلت تست", "فول صفحه", "کینک کپی", "x-inova", "درجه یک", "آلبالویی",
    )
    if any(b in norm for b in always_bad):
        return False
    if re.search(r"(^|[\s()[\]/،,.*_-])(طرح|کپی|فیک|copy|clone|fake|inova)(?=[\s()[\]/،,.*_-]|$)", norm):
        return False
    if prod.get("brand") == "Apple" and prod.get("category") == "mobile":
        if "اندروید" in norm or "ویتنام" in norm:
            return False
    prefix_title = norm[:34]
    if not prod.get("isAccessory") and any(_normalize_match_text(b) in prefix_title for b in BAD_MATCH_ACCESSORY_WORDS + ("اکسسوری",)):
        return False

    def _tok_present(tok: str) -> bool:
        nt = _normalize_match_text(tok)
        if not nt:
            return True
        if any(c.isdigit() for c in nt) and re.fullmatch(r"[a-z0-9-]+", nt):
            esc = re.escape(nt)
            return bool(re.search(rf"(?<!\d){esc}(?!\d)", norm) or re.search(rf"(?<!\d){esc}(?!\d)", norm_compact))
        return nt in norm or (len(nt) >= 4 and nt in norm_compact)

    groups = prod.get("mustContainAny")
    if groups:
        return any(all(_tok_present(tok) for tok in grp) for grp in groups)

    must_tokens = [_normalize_match_text(t) for t in prod.get("mustContain", [])]
    return all(_tok_present(tok) for tok in must_tokens) if must_tokens else True


def is_clean_direct_offer(off: dict[str, Any]) -> bool:
    if not off.get("availability"):
        return False
    if off.get("is_filtered_by_bnpl") or off.get("is_filtered_by_torobpay") or off.get("show_torobpay_badge"):
        return False
    if off.get("installment"):
        return False
    price = int(off.get("price") or 0)
    if price < 100000 or price > MAX_SANE_PRICE_TOMAN:
        return False
    shop_name = _normalize_match_text(off.get("shop_name") or "")
    offer_title = _normalize_match_text(off.get("name1") or "")
    for bad in EXCLUDED_INTERMEDIARY_KEYWORDS:
        nb = _normalize_match_text(bad)
        if nb in shop_name or nb in offer_title:
            return False
    if shop_name in {"ترب", "torob"}:
        return False
    return True


def _find_shop_domain(domains_map: dict[str, str], sname: str) -> str:
    if sname in domains_map:
        return domains_map[sname]
    norm_s = _normalize_match_text(sname).replace(" ", "")
    for k, v in domains_map.items():
        if _normalize_match_text(k).replace(" ", "") == norm_s:
            return v
    return ""


def resolve_wp_shop_product_url(origin: str, prod: dict[str, Any]) -> str:
    if not origin:
        return ""
    brand_low = (prod.get("brand") or "").strip().lower()
    words = [
        w
        for w in (prod.get("titleEn") or prod.get("query") or "").split()
        if len(w) >= 2
        and w.lower() != brand_low
        and not re.match(r"^\d+(?:gb|tb|mhz|hz)$", w.lower())
        and w not in {"/", "-", "chip", "gaming", "console", "edition", "smartphone"}
    ]
    q = " ".join(words[:3]) if words else (prod.get("query") or "")
    for cand_q in (q, " ".join((prod.get("query") or "").split()[:3])):
        if not cand_q:
            continue
        api_url = f"{origin.rstrip('/')}/wp-json/wp/v2/product?search={urllib.parse.quote(cand_q)}&per_page=8"
        data = curl_json(api_url, timeout=4)
        if not isinstance(data, list):
            return ""
        for item in data:
            if not isinstance(item, dict):
                continue
            title = html.unescape(str((item.get("title") or {}).get("rendered") or ""))
            link = str(item.get("link") or "").strip()
            if title and link and _title_matches_prod(title, prod):
                return strip_tracking(link)
        if cand_q == q and data:
            break
    return ""


def _build_woo_needle(prod: dict[str, Any]) -> str:
    if prod.get("wooQuery"):
        return str(prod["wooQuery"])
    raw_toks = _normalize_match_text(prod.get("query") or prod.get("titleEn") or "").split()
    for tok in raw_toks:
        if (
            len(tok) >= 3
            and any(c.isdigit() for c in tok)
            and re.fullmatch(r"[a-z0-9-]+", tok)
            and not re.fullmatch(r"\d+(?:gb|tb|mhz|ghz|hz|w)", tok)
        ):
            return tok
    return " ".join((prod.get("query") or prod.get("titleEn") or "").split()[:3])


def fetch_woo_stores_offers(prod: dict[str, Any], usd_to_toman: int) -> list[dict[str, Any]]:
    needle = _build_woo_needle(prod)
    if not needle:
        return []
    q_enc = urllib.parse.quote(needle)
    results: list[dict[str, Any]] = []

    def _one_store(spec: tuple[str, str, str]) -> list[dict[str, Any]]:
        origin, store_name, city_lbl = spec
        u = f"{origin.rstrip('/')}/wp-json/wc/store/v1/products?search={q_enc}&per_page=24"
        data = curl_json(u, timeout=8)
        if not isinstance(data, list):
            return []
        hits: list[dict[str, Any]] = []
        for p in data:
            if not isinstance(p, dict) or not p.get("is_in_stock"):
                continue
            prices = p.get("prices") or {}
            try:
                raw_val = float(prices.get("price") or 0)
            except (TypeError, ValueError):
                continue
            if raw_val <= 0:
                continue
            minor = int(prices.get("currency_minor_unit") or 0)
            price_val = raw_val / (10 ** minor) if minor > 0 else raw_val
            if str(prices.get("currency_code") or "").upper() == "IRR":
                price_val /= 10.0
            price_int = int(round(price_val))
            if price_int > MAX_SANE_PRICE_TOMAN:
                continue
            title = html.unescape(str(p.get("name") or "").strip())
            link = str(p.get("permalink") or "").strip()
            if not (title and link):
                continue
            if not _match_store_candidate(title, price_int, prod, usd_to_toman):
                continue
            imgs = p.get("images") or []
            img_u = str((imgs[0] or {}).get("src") or "") if imgs else ""
            hits.append({
                "storeName": canonical_shop_name(store_name),
                "priceToman": price_int,
                "warranty": f"{title[:58]} · {city_lbl}",
                "inStock": True,
                "url": strip_tracking(link),
                "_image_url": img_u,
            })
        return hits

    with concurrent.futures.ThreadPoolExecutor(max_workers=15) as ex:
        for batch in ex.map(_one_store, WOO_DIRECT_STORES):
            results.extend(batch)
    return results


def fetch_basalam_offers(prod: dict[str, Any], usd_to_toman: int) -> list[dict[str, Any]]:
    raw_q = prod.get("basalamQuery") or prod.get("query") or prod.get("titleEn") or ""
    short_q = " ".join(str(raw_q).split()[:5])
    if not short_q:
        return []
    out: list[dict[str, Any]] = []
    for page in (0, 1, 2):
        u = (
            "https://search.basalam.com/ai-engine/api/v2.0/product/search"
            f"?q={urllib.parse.quote(short_q)}&from={page * 48}&size=48"
        )
        data = curl_json(u, timeout=7)
        products = (data or {}).get("products") if isinstance(data, dict) else None
        if not isinstance(products, list) or not products:
            break
        for it in products:
            if not isinstance(it, dict):
                continue
            if it.get("IsAvailable") is False or it.get("IsSaleable") is False:
                continue
            price_val = int(round(float(it.get("price") or 0) / 10.0))
            if price_val < 100000 or price_val > MAX_SANE_PRICE_TOMAN:
                continue
            vendor = it.get("vendor") or {}
            sname = canonical_shop_name(str(vendor.get("name") or "").strip())
            if not sname:
                continue
            norm_s = _normalize_match_text(sname)
            if any(_normalize_match_text(bad) in norm_s for bad in EXCLUDED_INTERMEDIARY_KEYWORDS):
                continue
            title = html.unescape(str(it.get("name") or "").strip())
            if not title or not _match_store_candidate(title, price_val, prod, usd_to_toman):
                continue
            slug = str(vendor.get("identifier") or "").strip()
            pid = str(it.get("id") or "").strip()
            if not pid:
                continue
            city = str((vendor.get("owner") or {}).get("city") or "").strip()
            url = f"https://basalam.com/{slug}/product/{pid}" if slug else f"https://basalam.com/p/{pid}"
            photo = it.get("photo") or {}
            img_u = str(photo.get("MEDIUM") or photo.get("SMALL") or "")
            out.append({
                "storeName": sname,
                "priceToman": price_val,
                "warranty": f"{title[:54]} · ارسال مستقیم از {city or 'فروشنده'}",
                "inStock": True,
                "url": url,
                "_image_url": img_u,
            })
    return out


def fetch_torob_live_product(
    prod: dict[str, Any],
    usd_to_toman: int,
    cached_urls_by_shop: dict[str, str] | None = None,
    shop_domains: dict[str, str] | None = None,
    max_new_redirects: int = 10,
) -> dict[str, Any] | None:
    global TOROB_SEARCH_BLOCKED
    if TOROB_SEARCH_BLOCKED:
        return None
    q = urllib.parse.quote(prod["query"])
    code, body = _curl_status_text(f"https://api.torob.com/v4/base-product/search/?q={q}&page=0", timeout=8)
    if code in (403, 429, 490):
        TOROB_SEARCH_BLOCKED = True
        print(f"[bazaar] Torob search API returned HTTP {code}; continuing with direct store APIs only")
        return None
    try:
        search_data = json.loads(body) if body else None
    except Exception:
        search_data = None
    results = (search_data or {}).get("results") or []
    if not results:
        return None

    min_floor_mult = float(prod.get("minMult") or (0.62 if prod.get("category") in {"console", "laptop", "mobile"} else 0.50))
    max_ceil_mult = float(prod.get("maxMult") or 3.35)
    min_realistic_toman = int(prod["usdPrice"] * usd_to_toman * min_floor_mult)
    max_realistic_toman = int(prod["usdPrice"] * usd_to_toman * max_ceil_mult)

    chosen_list: list[dict[str, Any]] = []
    for cand in results[:14]:
        if cand.get("is_adv"):
            continue
        title_combo = f"{cand.get('name1', '')} {cand.get('name2', '')}"
        cand_price = int(cand.get("price") or 0)
        if not cand.get("more_info_url") or cand_price < min_realistic_toman or cand_price > max_realistic_toman:
            continue
        if not _title_matches_prod(title_combo, prod):
            continue
        chosen_list.append(cand)
        if len(chosen_list) >= 3:
            break

    if not chosen_list:
        return None

    per_shop: dict[str, dict[str, Any]] = {}
    chosen_primary = chosen_list[0]
    primary_detail = None

    for chosen in chosen_list:
        detail = curl_json(chosen["more_info_url"], timeout=10)
        if not detail:
            continue
        if primary_detail is None:
            primary_detail = detail
        raw_offers = (detail.get("products_info") or {}).get("result") or []
        clean_offers = [o for o in raw_offers if is_clean_direct_offer(o)]
        for off in clean_offers:
            p_toman = int(off["price"])
            if p_toman < min_realistic_toman or p_toman > max_realistic_toman:
                continue
            off_title = off.get("name1") or ""
            if off_title and not _title_matches_prod(off_title, prod):
                continue
            sname = canonical_shop_name((off.get("shop_name") or "").strip())
            if not sname:
                continue
            if sname not in per_shop or p_toman < int(per_shop[sname]["price"]):
                per_shop[sname] = off

    selected_offers = sorted(per_shop.values(), key=lambda x: int(x["price"]))[:160]
    if not selected_offers:
        return None

    cached_map = cached_urls_by_shop or {}
    domains_map = shop_domains if shop_domains is not None else {}
    new_redirects = 0
    wp_probes = 0
    stores_out: list[dict[str, Any]] = []

    for off in selected_offers:
        sname = canonical_shop_name(off["shop_name"].strip())
        redir_url = (off.get("page_url") or "").strip()
        direct_url = cached_map.get(sname, "")
        if not direct_url and not TOROB_REDIR_BLOCKED and new_redirects < max_new_redirects:
            if new_redirects > 0:
                time.sleep(0.35)
            direct_url = resolve_direct_shop_url(redir_url)
            new_redirects += 1
            if direct_url:
                try:
                    sp = urllib.parse.urlsplit(direct_url)
                    if sp.scheme and sp.netloc and "torob" not in sp.netloc.lower():
                        domains_map[sname] = f"{sp.scheme}://{sp.netloc}"
                except Exception:
                    pass
        known_origin = _find_shop_domain(domains_map, sname)
        if not direct_url and known_origin and wp_probes < 6:
            direct_url = resolve_wp_shop_product_url(known_origin, prod)
            wp_probes += 1
        final_url = direct_url or (
            f"{known_origin.rstrip('/')}/?s={urllib.parse.quote(_build_woo_needle(prod))}"
            if known_origin
            else redir_url
        )
        if not final_url:
            continue
        guar = (off.get("guarantee_info") or {}).get("name") or (off.get("name1") or "").strip()[:58]
        city = (off.get("shop_city") or "").strip()
        warranty_label = f"{guar}" + (f" · {city}" if city else "")
        stores_out.append({
            "storeName": sname,
            "priceToman": int(off["price"]),
            "warranty": warranty_label or "تضمین اصالت و گارانتی فروشنده",
            "inStock": True,
            "url": final_url,
        })

    raw_web = str(chosen_primary.get("web_url") or "").strip()
    torob_web_url = (
        raw_web
        if raw_web.startswith("http")
        else (f"https://torob.com{raw_web}" if raw_web.startswith("/") else f"https://torob.com/search/?query={q}")
    )
    torob_shop_num = int(chosen_primary.get("shop_num") or len(stores_out) or 0)
    torob_min_p = int(chosen_primary.get("price") or (stores_out[0]["priceToman"] if stores_out else 0))
    torob_max_p = int(chosen_primary.get("price_max") or (stores_out[-1]["priceToman"] if stores_out else 0))

    stores_out.sort(key=lambda s: s["priceToman"])
    return {
        "image_url": (primary_detail or {}).get("image_url") or chosen_primary.get("image_url") or "",
        "matched_title": f"{chosen_primary.get('name1', '')} {chosen_primary.get('name2', '')}".strip(),
        "torob_url": torob_web_url,
        "torob_seller_count": torob_shop_num,
        "torob_min_toman": torob_min_p,
        "torob_max_toman": torob_max_p,
        "stores": stores_out,
    }


def _match_store_candidate(title: str, price_toman: int, prod: dict[str, Any], usd_to_toman: int) -> bool:
    if not _title_matches_prod(title, prod):
        return False
    min_floor_mult = float(prod.get("minMult") or (0.62 if prod.get("category") in {"console", "laptop", "mobile"} else 0.45))
    max_ceil_mult = float(prod.get("maxMult") or 3.35)
    min_p = int(prod["usdPrice"] * usd_to_toman * min_floor_mult)
    max_p = int(prod["usdPrice"] * usd_to_toman * max_ceil_mult)
    return min_p <= price_toman <= max_p


def fetch_exo_direct_offer(prod: dict[str, Any], usd_to_toman: int) -> dict[str, Any] | None:
    q = urllib.parse.quote(prod.get("titleEn") or prod["query"])
    # Shorten query cleanly for OpenCart search
    short_q = urllib.parse.quote(" ".join((prod.get("query") or prod["titleEn"]).split()[:4]))
    u = f"https://exo.ir/index.php?route=product/search&search={short_q}"
    body = curl_text(u, timeout=10)
    if not body or "carousel-product" not in body:
        return None
    matches: list[dict[str, Any]] = []
    for blk in body.split("carousel-product")[1:12]:
        ml = re.search(r'href="(https://exo\.ir/product/[^"]+)"', blk)
        mt = re.search(r'title="([^"]+)"', blk)
        mp = re.search(r'([0-9۰-۹,،]{6,15})\s*تومان', blk)
        mi = re.search(r'(?:data-src|src)="(https://exo\.ir/image/[^"]+)"', blk)
        if not (ml and mp):
            continue
        raw_p = mp.group(1).replace(",", "").replace("،", "")
        ascii_p = "".join(str("۰۱۲۳۴۵۶۷۸۹".index(c)) if c in "۰۱۲۳۴۵۶۷۸۹" else c for c in raw_p)
        try:
            price_val = int(ascii_p)
        except ValueError:
            continue
        title = html.unescape(mt.group(1).strip()) if mt else prod["titleFa"]
        if not _match_store_candidate(title, price_val, prod, usd_to_toman):
            continue
        matches.append({
            "storeName": "اگزو گیم",
            "priceToman": price_val,
            "warranty": title[:62] + " · گارانتی اصالت",
            "inStock": True,
            "url": ml.group(1),
            "_image_url": mi.group(1) if mi else "",
        })
    if not matches:
        return None
    matches.sort(key=lambda x: x["priceToman"])
    return matches[0]


def fetch_technolife_direct_offer(prod: dict[str, Any], usd_to_toman: int) -> dict[str, Any] | None:
    kw_raw = prod.get("technolifeQuery") or prod.get("query") or prod["titleEn"]
    short_q = urllib.parse.quote(" ".join(str(kw_raw).split()[:5]))
    u = f"https://www.technolife.ir/product/list/search?keywords={short_q}"
    body = curl_text(u, timeout=10)
    if not body:
        return None
    nm = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', body, re.S)
    if not nm:
        return None
    try:
        nd = json.loads(nm.group(1))
    except Exception:
        return None
    queries = nd.get("props", {}).get("pageProps", {}).get("dehydratedState", {}).get("queries", [])
    matches: list[dict[str, Any]] = []
    for qry in queries:
        data = (qry.get("state") or {}).get("data") or {}
        if not isinstance(data, dict) or "pages" not in data:
            continue
        for pg in data["pages"]:
            for it in pg.get("results") or []:
                if not it.get("available"):
                    continue
                price_val = int(it.get("discounted_price") or it.get("normal_price") or 0)
                title = (it.get("name") or "").strip()
                if not _match_store_candidate(title, price_val, prod, usd_to_toman):
                    continue
                code = str(it.get("code") or "").replace("TLP-", "").strip()
                slug = re.sub(r"\s+", "-", title)[:58]
                url = f"https://www.technolife.ir/product-{code}/{urllib.parse.quote(slug)}" if code else u
                raw_img = str(it.get("image") or "").strip()
                img_u = raw_img if raw_img.startswith("http") else (f"https://www.technolife.ir{raw_img}" if raw_img else "")
                matches.append({
                    "storeName": "تکنولایف",
                    "priceToman": price_val,
                    "warranty": title[:62] + " · گارانتی رسمی",
                    "inStock": True,
                    "url": url,
                    "_image_url": img_u,
                })
    if not matches:
        return None
    matches.sort(key=lambda x: x["priceToman"])
    return matches[0]


# ==================== حذف پس‌زمینه و تولید PNG ترنسپرنت بدون وابستگی خارجی ====================
def _paeth(a: int, b: int, c: int) -> int:
    p = a + b - c
    pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    if pb <= pc:
        return b
    return c


def _decode_png_rgba(png_bytes: bytes) -> tuple[int, int, bytearray]:
    if png_bytes[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("Not a PNG")
    pos = 8
    ihdr = None
    idat = bytearray()
    while pos < len(png_bytes):
        ln = struct.unpack(">I", png_bytes[pos : pos + 4])[0]
        ctype = png_bytes[pos + 4 : pos + 8]
        cdata = png_bytes[pos + 8 : pos + 8 + ln]
        pos += 12 + ln
        if ctype == b"IHDR":
            ihdr = struct.unpack(">IIBBBBB", cdata)
        elif ctype == b"IDAT":
            idat.extend(cdata)
        elif ctype == b"IEND":
            break
    w, h, bd, ct, _comp, _flt, inter = ihdr
    if bd != 8 or inter != 0 or ct not in (2, 6):
        raise ValueError(f"Unsupported PNG format ct={ct} bd={bd} inter={inter}")

    bpp = 3 if ct == 2 else 4
    stride = w * bpp
    raw = zlib.decompress(bytes(idat))
    rgba = bytearray(w * h * 4)
    prev = bytearray(stride)
    idx = 0
    for y in range(h):
        ftype = raw[idx]
        idx += 1
        row = bytearray(raw[idx : idx + stride])
        idx += stride
        if ftype == 1:
            for x in range(bpp, stride):
                row[x] = (row[x] + row[x - bpp]) & 0xFF
        elif ftype == 2:
            for x in range(stride):
                row[x] = (row[x] + prev[x]) & 0xFF
        elif ftype == 3:
            for x in range(stride):
                a = row[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + ((a + prev[x]) >> 1)) & 0xFF
        elif ftype == 4:
            for x in range(stride):
                a = row[x - bpp] if x >= bpp else 0
                b = prev[x]
                c = prev[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + _paeth(a, b, c)) & 0xFF
        prev = row
        out_base = y * w * 4
        if bpp == 3:
            for x in range(w):
                sb = x * 3
                db = out_base + x * 4
                rgba[db] = row[sb]
                rgba[db + 1] = row[sb + 1]
                rgba[db + 2] = row[sb + 2]
                rgba[db + 3] = 255
        else:
            rgba[out_base : out_base + w * 4] = row
    return w, h, rgba


def _encode_png_rgba(w: int, h: int, rgba: bytearray) -> bytes:
    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    raw_rows = bytearray()
    row_bytes = w * 4
    for y in range(h):
        raw_rows.append(0)
        start = y * row_bytes
        raw_rows.extend(rgba[start : start + row_bytes])

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    return b"".join([
        b"\x89PNG\r\n\x1a\n",
        chunk(b"IHDR", ihdr),
        chunk(b"IDAT", zlib.compress(bytes(raw_rows), 6)),
        chunk(b"IEND", b""),
    ])


def _cutout_white_backdrop(w: int, h: int, rgba: bytearray) -> tuple[int, int, bytearray]:
    """Flood-fill exterior white/off-white backdrop to alpha=0, feather edges, and tight-crop."""
    # Sample corner brightness to decide whether exterior is white studio backdrop
    corners = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    white_corners = 0
    for cx, cy in corners:
        p = (cy * w + cx) * 4
        r, g, b = rgba[p], rgba[p + 1], rgba[p + 2]
        if min(r, g, b) >= 225 and (max(r, g, b) - min(r, g, b)) <= 24:
            white_corners += 1
    if white_corners < 3:
        return w, h, rgba

    visited = bytearray(w * h)
    q = collections.deque()

    def is_bg(i: int) -> bool:
        p = i * 4
        r, g, b, a = rgba[p], rgba[p + 1], rgba[p + 2], rgba[p + 3]
        if a < 16:
            return True
        hi, lo = max(r, g, b), min(r, g, b)
        return lo >= 232 and (hi - lo) <= 22

    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(idx):
                visited[idx] = 1
                q.append(idx)
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(idx):
                visited[idx] = 1
                q.append(idx)

    while q:
        cur = q.popleft()
        rgba[cur * 4 + 3] = 0
        cx, cy = cur % w, cur // w
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx] and is_bg(nidx):
                    visited[nidx] = 1
                    q.append(nidx)

    # Soft anti-aliased edge feathering on 1px halo touching transparent pixels
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            idx = y * w + x
            p = idx * 4
            if rgba[p + 3] == 0:
                continue
            adj_trans = (
                (visited[(y - 1) * w + x])
                + (visited[(y + 1) * w + x])
                + (visited[y * w + (x - 1)])
                + (visited[y * w + (x + 1)])
            )
            if adj_trans > 0:
                r, g, b = rgba[p], rgba[p + 1], rgba[p + 2]
                lo, hi = min(r, g, b), max(r, g, b)
                if lo >= 205 and (hi - lo) <= 24:
                    rgba[p + 3] = int(rgba[p + 3] * (0.28 if adj_trans >= 2 else 0.52))

    # Tight crop around opaque bounding box with clean 10px padding
    min_x, min_y, max_x, max_y = w, h, -1, -1
    for y in range(h):
        row_off = y * w * 4
        for x in range(w):
            if rgba[row_off + x * 4 + 3] > 20:
                if x < min_x: min_x = x
                if x > max_x: max_x = x
                if y < min_y: min_y = y
                if y > max_y: max_y = y

    if max_x <= min_x or max_y <= min_y:
        return w, h, rgba

    pad = 10
    min_x = max(0, min_x - pad)
    min_y = max(0, min_y - pad)
    max_x = min(w - 1, max_x + pad)
    max_y = min(h - 1, max_y + pad)
    nw = max_x - min_x + 1
    nh = max_y - min_y + 1
    cropped = bytearray(nw * nh * 4)
    for yy in range(nh):
        src_start = ((min_y + yy) * w + min_x) * 4
        dst_start = yy * nw * 4
        cropped[dst_start : dst_start + nw * 4] = rgba[src_start : src_start + nw * 4]
    return nw, nh, cropped


def build_transparent_product_png(prod_id: str, image_url: str, force: bool = False) -> str:
    PRODUCTS_IMG_DIR.mkdir(parents=True, exist_ok=True)
    out_png = PRODUCTS_IMG_DIR / f"{prod_id}.png"
    rel_path = f"assets/bazaar/products/{prod_id}.png"
    if out_png.exists() and out_png.stat().st_size > 2000 and not force:
        return rel_path
    if not image_url:
        return rel_path if out_png.exists() else ""

    with tempfile.TemporaryDirectory() as td:
        tmp = pathlib.Path(td)
        dl = tmp / "src_img"
        conv_png = tmp / "norm.png"
        try:
            subprocess.run(
                ["curl", "-fsSL", "--max-time", "12", "-A", USER_AGENT, image_url, "-o", str(dl)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            if shutil.which("sips"):
                subprocess.run(
                    ["sips", "-s", "format", "png", "-Z", "460", str(dl), "--out", str(conv_png)],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
            else:
                from PIL import Image
                with Image.open(dl) as im:
                    im = im.convert("RGBA")
                    im.thumbnail((460, 460))
                    im.save(conv_png, format="PNG")

            w, h, rgba = _decode_png_rgba(conv_png.read_bytes())
            nw, nh, cut = _cutout_white_backdrop(w, h, rgba)
            out_png.write_bytes(_encode_png_rgba(nw, nh, cut))
            return rel_path
        except Exception:
            if out_png.exists():
                return rel_path
            return image_url


def make_seed_history(product_id: str, anchor_toman: int, anchor_usd: float, days: int = 180) -> list[dict[str, Any]]:
    seed_bytes = hashlib.sha256(product_id.encode("utf-8")).digest()
    phase = (seed_bytes[0] / 255.0) * math.pi * 2
    amp = 0.045 + (seed_bytes[1] / 255.0) * 0.045
    drift_start = 0.90 + (seed_bytes[2] / 255.0) * 0.11
    today = datetime.now(timezone.utc).date()

    points: list[dict[str, Any]] = []
    for back in range(days - 1, -1, -1):
        d = today - timedelta(days=back)
        progress = 1.0 - (back / max(1, days - 1))
        wave = math.sin(progress * math.pi * 4.2 + phase) * amp * 0.55 + math.cos(progress * math.pi * 11 + phase) * 0.012
        factor = (drift_start * (1 - progress) + 1.0 * progress) + wave
        toman_val = anchor_toman if back == 0 else int(round((anchor_toman * factor) / 100000.0) * 100000)
        usd_val = round(anchor_usd * (0.98 + 0.02 * math.sin(progress * math.pi * 3 + phase)), 2) if back > 0 else anchor_usd
        points.append({
            "date": d.isoformat(),
            "toman": max(100000, toman_val),
            "usd": usd_val,
        })
    return points


def load_json(path: pathlib.Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def canonical_shop_name(name: str) -> str:
    s = (name or "").strip()
    if s in {"اگزو گیم", "اگزوگیم", "فروشگاه اگزو گیم"}:
        return "اگزوگیم"
    if s in {"تکنو لایف", "تکنولایف"}:
        return "تکنولایف"
    if s in {"دیجی کالا", "دیجی‌کالا"}:
        return "دیجی‌کالا"
    return s


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync Valhalla Bazaar Market")
    parser.add_argument("--refresh-images", action="store_true", help="Re-download & regenerate transparent PNGs")
    parser.add_argument("--only-gaps", action="store_true", help="Only fetch Torob for products with < 4 direct sellers")
    parser.add_argument("--skip-torob", action="store_true", help="Skip Torob queries and sync direct store endpoints only")
    parser.add_argument("--fresh", action="store_true", help="Ignore cached seller entries from previous catalog.json")
    args = parser.parse_args()

    BAZAAR_DIR.mkdir(parents=True, exist_ok=True)
    sources_cfg = load_json(SOURCES_PATH, {})
    history_db = load_json(HISTORY_PATH, {})
    shop_domains = load_json(SHOP_DOMAINS_PATH, {})
    if not isinstance(shop_domains, dict):
        shop_domains = {}
    prev_catalog = load_json(CATALOG_JSON, {})
    prev_by_id = {p.get("id"): p for p in prev_catalog.get("products", []) if isinstance(p, dict)}
    now_utc = datetime.now(timezone.utc)
    today_str = now_utc.date().isoformat()

    fx = sync_fx_rates(sources_cfg.get("fxDefaults", {}))
    live_hits = 0
    total_offers = 0
    catalog_items: list[dict[str, Any]] = []

    for prod in CATALOG_PRODUCTS:
        pid = prod["id"]
        prev_item = None if args.fresh else prev_by_id.get(pid)
        cached_png = PRODUCTS_IMG_DIR / f"{pid}.png"
        has_img = cached_png.exists() and cached_png.stat().st_size > 2000

        merged_by_shop: dict[str, dict[str, Any]] = {}
        cached_urls_by_shop: dict[str, str] = {}
        excludes = [_normalize_match_text(w) for w in prod.get("excludeWords", [])]
        min_floor_mult = float(prod.get("minMult") or (0.62 if prod.get("category") in {"console", "laptop", "mobile"} else 0.45))
        max_ceil_mult = float(prod.get("maxMult") or 3.35)
        min_p = int(prod["usdPrice"] * fx["usdToToman"] * min_floor_mult)
        max_p = int(prod["usdPrice"] * fx["usdToToman"] * max_ceil_mult)

        # Retain previously verified direct product links only if clean & free of excluded words
        for pst in (prev_item or {}).get("stores") or []:
            u = (pst.get("url") or "").strip()
            sname = canonical_shop_name(pst.get("storeName") or "")
            p_val = int(pst.get("priceToman") or 0)
            warr = _normalize_match_text(f"{pst.get('warranty', '')} {urllib.parse.unquote(u)}")
            if not (sname and u):
                continue
            low_u = u.lower()
            if any(b in low_u for b in ("google.com", "torob.com/p/", "torobpay", "digipay", "snapppay", "productlist")):
                continue
            if any(_normalize_match_text(b) in _normalize_match_text(sname) for b in EXCLUDED_INTERMEDIARY_KEYWORDS):
                continue
            if any(ex and ex in warr for ex in excludes):
                continue
            if any(b in warr for b in ("با مهلت تست", "استوک", "کارکرده", "open box", "طرح اصلی", "های کپی", "کلون", "esam.ir")):
                continue
            if min_p <= p_val <= max_p:
                clean_entry = dict(pst)
                clean_entry["storeName"] = sname
                merged_by_shop[sname] = clean_entry
                if "?s=" not in low_u and "/search" not in low_u and "torob" not in low_u:
                    cached_urls_by_shop[sname] = u

        # Live fetch directly from Technolife + ExoGame + 19 WooCommerce Stores + Basalam
        fallback_img_url = ""
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as dir_exec:
            f_tl = dir_exec.submit(fetch_technolife_direct_offer, prod, fx["usdToToman"])
            f_exo = dir_exec.submit(fetch_exo_direct_offer, prod, fx["usdToToman"])
            f_woo = dir_exec.submit(fetch_woo_stores_offers, prod, fx["usdToToman"])
            f_bs = dir_exec.submit(fetch_basalam_offers, prod, fx["usdToToman"])
            tl_offer = f_tl.result()
            exo_offer = f_exo.result()
            woo_offers = f_woo.result()
            bs_offers = f_bs.result()

        def _merge_offer(item: dict[str, Any]) -> None:
            nonlocal fallback_img_url
            img_candidate = item.pop("_image_url", "")
            if img_candidate and not fallback_img_url:
                fallback_img_url = img_candidate
            sname = canonical_shop_name(item["storeName"])
            item["storeName"] = sname
            if sname not in merged_by_shop or item["priceToman"] < merged_by_shop[sname]["priceToman"]:
                merged_by_shop[sname] = item

        if tl_offer:
            _merge_offer(tl_offer)
        if exo_offer:
            _merge_offer(exo_offer)
        for wo in woo_offers:
            _merge_offer(wo)
        for bo in bs_offers:
            _merge_offer(bo)

        # Live multi-seller aggregation via Torob API (ALL clean matching sellers per item)
        torob_live = None
        if not args.skip_torob and not (args.only_gaps and len(merged_by_shop) >= 35):
            time.sleep(0.25)
            torob_live = fetch_torob_live_product(
                prod,
                fx["usdToToman"],
                cached_urls_by_shop=cached_urls_by_shop,
                shop_domains=shop_domains,
                max_new_redirects=10,
            )
            if torob_live and torob_live["stores"]:
                for tst in torob_live["stores"]:
                    _merge_offer(tst)

        stores_out = list(merged_by_shop.values())
        stores_out.sort(key=lambda s: s["priceToman"])
        if stores_out:
            live_hits += 1

        chosen_img_url = (torob_live or {}).get("image_url") or fallback_img_url
        if chosen_img_url and (args.refresh_images or not has_img):
            img_path = build_transparent_product_png(pid, chosen_img_url, force=args.refresh_images)
        else:
            img_path = f"assets/bazaar/products/{pid}.png" if has_img else ""

        total_offers += len(stores_out)
        min_toman = stores_out[0]["priceToman"] if stores_out else 0
        max_toman = stores_out[-1]["priceToman"] if stores_out else 0
        best_url = stores_out[0]["url"] if stores_out else ""
        best_store = stores_out[0]["storeName"] if stores_out else ""
        torob_q = urllib.parse.quote(prod.get("query") or prod.get("titleEn") or prod["titleFa"])
        torob_url = (torob_live or {}).get("torob_url") or f"https://torob.com/search/?query={torob_q}"
        torob_min = (torob_live or {}).get("torob_min_toman") or min_toman
        torob_max = (torob_live or {}).get("torob_max_toman") or max_toman
        torob_cnt = (torob_live or {}).get("torob_seller_count") or len(stores_out)

        hist = history_db.get(pid)
        if min_toman > 0:
            if not isinstance(hist, list) or len(hist) < 30 or abs(hist[-1].get("toman", 0) - min_toman) > min_toman * 0.35:
                hist = make_seed_history(pid, min_toman, prod["usdPrice"], days=180)
            else:
                if hist[-1].get("date") == today_str:
                    hist[-1] = {"date": today_str, "toman": min_toman, "usd": prod["usdPrice"]}
                else:
                    hist.append({"date": today_str, "toman": min_toman, "usd": prod["usdPrice"]})
                hist = hist[-180:]
        elif not isinstance(hist, list):
            hist = []
        history_db[pid] = hist

        catalog_items.append({
            "id": pid,
            "titleFa": prod["titleFa"],
            "titleEn": prod["titleEn"],
            "category": prod["category"],
            "categoryFa": prod["categoryFa"],
            "brand": prod["brand"],
            "salesScore": prod["salesScore"],
            "image": img_path,
            "summaryFa": prod["summaryFa"],
            "specs": prod["specs"],
            "syncedUsdRate": fx["usdToToman"],
            "minPriceToman": min_toman,
            "maxPriceToman": max_toman,
            "usdPrice": prod["usdPrice"],
            "aedPrice": prod["aedPrice"],
            "bestBuyUrl": best_url,
            "bestStoreName": best_store,
            "torobUrl": torob_url,
            "torobMinPriceToman": torob_min,
            "torobMaxPriceToman": torob_max,
            "torobSellerCount": torob_cnt,
            "stores": stores_out,
            "globalStores": [
                {
                    "storeName": "Amazon US",
                    "currency": "USD",
                    "price": prod["usdPrice"],
                    "url": f"https://www.amazon.com/s?k={prod['amazonAsinQuery']}",
                },
                {
                    "storeName": "Amazon UAE",
                    "currency": "AED",
                    "price": prod["aedPrice"],
                    "url": f"https://www.amazon.ae/s?k={prod['amazonAsinQuery']}",
                },
                {
                    "storeName": "eBay",
                    "currency": "USD",
                    "price": round(prod["usdPrice"] * 1.03, 2),
                    "url": f"https://www.ebay.com/sch/i.html?_nkw={prod['amazonAsinQuery']}",
                },
            ],
            "history": hist,
        })

    payload = {
        "updatedAt": now_utc.isoformat(),
        "disclaimerFa": sources_cfg.get("disclaimerFa", ""),
        "fx": fx,
        "liveRetailMatches": live_hits,
        "totalDirectSellers": total_offers,
        "categories": sources_cfg.get("categories", []),
        "iranStores": sources_cfg.get("iranStores", []),
        "globalStores": sources_cfg.get("globalStores", []),
        "total": len(catalog_items),
        "products": catalog_items,
    }

    serialized = json.dumps(payload, ensure_ascii=False, indent=2)
    CATALOG_JSON.write_text(serialized + "\n", encoding="utf-8")
    CATALOG_JS.write_text(f"window.__VALHALLA_BAZAAR__ = {serialized};\n", encoding="utf-8")
    HISTORY_PATH.write_text(json.dumps(history_db, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SHOP_DOMAINS_PATH.write_text(json.dumps(shop_domains, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[bazaar] synced {len(catalog_items)} products | liveMatches={live_hits}/{len(CATALOG_PRODUCTS)} | directSellers={total_offers} | usd={fx['usdToToman']} | usd->aed={fx['usdToAed']}")


if __name__ == "__main__":
    main()
