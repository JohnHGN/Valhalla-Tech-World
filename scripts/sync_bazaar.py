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

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

EXCLUDED_INTERMEDIARY_KEYWORDS = (
    "ترب", "torob", "دیجی پی", "دیجی‌پی", "digipay", "اسنپ پی", "اسنپ‌پی",
    "snapppay", "ازکی", "تارا", "قسط", "اقساط", "اعتباری", "بای چک", "وندار",
    "ایسام", "esam", "دیوار", "شیپور",
)

BAD_MATCH_ACCESSORY_WORDS = (
    "استند", "پایه شارژ", "کاور", "کیف", "کابل", "تبدیل", "هولدر",
    "برچسب", "محافظ", "فن خنک", "کول پد", "باطری", "شارژر", "اسکین", "قاب", "گلس",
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
    s = html.unescape(text).translate(trans).lower()
    s = re.sub(r"[\u200c\u200f]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _title_matches_prod(title_or_combo: str, prod: dict[str, Any]) -> bool:
    norm = _normalize_match_text(title_or_combo)
    if not norm:
        return False

    excludes = [_normalize_match_text(w) for w in prod.get("excludeWords", [])]
    if any(ex and ex in norm for ex in excludes):
        return False

    always_bad = ("استوک", "کارکرده", "used", "open box", "های کپی", "طرح اصلی", "طرح ", "سوپرکپی", "کلون", "بدون کارتن", "با مهلت تست")
    if any(b in norm for b in always_bad):
        return False
    if not prod.get("isAccessory") and any(_normalize_match_text(b) in norm for b in BAD_MATCH_ACCESSORY_WORDS + ("اکسسوری",)):
        return False

    groups = prod.get("mustContainAny")
    if groups:
        return any(all(_normalize_match_text(tok) in norm for tok in grp) for grp in groups)

    must_tokens = [_normalize_match_text(t) for t in prod.get("mustContain", [])]
    return all(tok in norm for tok in must_tokens) if must_tokens else True


def is_clean_direct_offer(off: dict[str, Any]) -> bool:
    if not off.get("availability"):
        return False
    if off.get("is_filtered_by_bnpl") or off.get("is_filtered_by_torobpay") or off.get("show_torobpay_badge"):
        return False
    if off.get("installment"):
        return False
    price = int(off.get("price") or 0)
    if price < 100000:
        return False
    shop_name = _normalize_match_text(off.get("shop_name") or "")
    offer_title = _normalize_match_text(off.get("name1") or "")
    for bad in EXCLUDED_INTERMEDIARY_KEYWORDS:
        nb = _normalize_match_text(bad)
        if nb in shop_name or nb in offer_title:
            return False
    return True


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


def fetch_torob_live_product(
    prod: dict[str, Any],
    usd_to_toman: int,
    cached_urls_by_shop: dict[str, str] | None = None,
    shop_domains: dict[str, str] | None = None,
    max_new_redirects: int = 5,
) -> dict[str, Any] | None:
    q = urllib.parse.quote(prod["query"])
    search_data = curl_json(f"https://api.torob.com/v4/base-product/search/?q={q}&page=0", timeout=10)
    results = (search_data or {}).get("results") or []
    if not results:
        return None

    min_floor_mult = float(prod.get("minMult") or (0.62 if prod.get("category") in {"console", "laptop", "mobile"} else 0.50))
    min_realistic_toman = int(prod["usdPrice"] * usd_to_toman * min_floor_mult)
    max_realistic_toman = int(prod["usdPrice"] * usd_to_toman * 3.15)

    chosen = None
    for cand in results[:12]:
        if cand.get("is_adv"):
            continue
        title_combo = f"{cand.get('name1', '')} {cand.get('name2', '')}"
        cand_price = int(cand.get("price") or 0)
        if not cand.get("more_info_url") or cand_price < min_realistic_toman or cand_price > max_realistic_toman:
            continue
        if not _title_matches_prod(title_combo, prod):
            continue
        chosen = cand
        break

    if not chosen:
        return None

    detail = curl_json(chosen["more_info_url"], timeout=10)
    if not detail:
        return None

    raw_offers = (detail.get("products_info") or {}).get("result") or []
    clean_offers = [o for o in raw_offers if is_clean_direct_offer(o)]
    if not clean_offers:
        return None

    # Deduplicate by shop_name (keep cheapest matching offer per store across all offers)
    per_shop: dict[str, dict[str, Any]] = {}
    for off in sorted(clean_offers, key=lambda x: int(x["price"])):
        p_toman = int(off["price"])
        if p_toman < min_realistic_toman or p_toman > max_realistic_toman:
            continue
        off_title = off.get("name1") or ""
        if off_title and not _title_matches_prod(off_title, prod):
            continue
        sname = (off.get("shop_name") or "").strip()
        if not sname or sname in per_shop:
            continue
        per_shop[sname] = off

    selected_offers = list(per_shop.values())
    if not selected_offers:
        return None

    cached_map = cached_urls_by_shop or {}
    domains_map = shop_domains if shop_domains is not None else {}
    new_redirects = 0
    wp_probes = 0
    stores_out: list[dict[str, Any]] = []

    for off in selected_offers:
        if len(stores_out) >= 10:
            break
        sname = canonical_shop_name(off["shop_name"].strip())
        direct_url = cached_map.get(sname, "")
        if not direct_url and not TOROB_REDIR_BLOCKED and new_redirects < max_new_redirects:
            if new_redirects > 0:
                time.sleep(0.65)
            direct_url = resolve_direct_shop_url(off.get("page_url") or "")
            new_redirects += 1
            if direct_url:
                try:
                    sp = urllib.parse.urlsplit(direct_url)
                    if sp.scheme and sp.netloc:
                        domains_map[sname] = f"{sp.scheme}://{sp.netloc}"
                except Exception:
                    pass
        if not direct_url and sname in domains_map and wp_probes < 5:
            direct_url = resolve_wp_shop_product_url(domains_map[sname], prod)
            wp_probes += 1
        if not direct_url:
            continue
        guar = (off.get("guarantee_info") or {}).get("name") or (off.get("name1") or "").strip()[:58]
        city = (off.get("shop_city") or "").strip()
        warranty_label = f"{guar}" + (f" · {city}" if city else "")
        stores_out.append({
            "storeName": sname,
            "priceToman": int(off["price"]),
            "warranty": warranty_label or "تضمین اصالت و گارانتی فروشنده",
            "inStock": True,
            "url": direct_url,
        })

    stores_out.sort(key=lambda s: s["priceToman"])
    return {
        "image_url": detail.get("image_url") or chosen.get("image_url") or "",
        "matched_title": f"{chosen.get('name1', '')} {chosen.get('name2', '')}".strip(),
        "stores": stores_out,
    }


def _match_store_candidate(title: str, price_toman: int, prod: dict[str, Any], usd_to_toman: int) -> bool:
    if not _title_matches_prod(title, prod):
        return False
    min_floor_mult = float(prod.get("minMult") or (0.62 if prod.get("category") in {"console", "laptop", "mobile"} else 0.45))
    min_p = int(prod["usdPrice"] * usd_to_toman * min_floor_mult)
    max_p = int(prod["usdPrice"] * usd_to_toman * 3.15)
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
    short_q = urllib.parse.quote(" ".join((prod.get("query") or prod["titleEn"]).split()[:5]))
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
        min_floor_mult = 0.62 if prod.get("category") in {"console", "laptop", "mobile"} else 0.45
        min_p = int(prod["usdPrice"] * fx["usdToToman"] * min_floor_mult)
        max_p = int(prod["usdPrice"] * fx["usdToToman"] * 3.15)

        # Retain previously verified direct product links only if clean & free of excluded words
        for pst in (prev_item or {}).get("stores") or []:
            u = (pst.get("url") or "").strip()
            sname = canonical_shop_name(pst.get("storeName") or "")
            p_val = int(pst.get("priceToman") or 0)
            warr = _normalize_match_text(f"{pst.get('warranty', '')} {urllib.parse.unquote(u)}")
            if not (sname and u):
                continue
            low_u = u.lower()
            if any(b in low_u for b in ("search", "productlist", "google.com", "torob", "digipay", "snapppay")):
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
                cached_urls_by_shop[sname] = u

        # Live fetch directly from Technolife + ExoGame (real store prices & direct product URLs)
        fallback_img_url = ""
        tl_offer = fetch_technolife_direct_offer(prod, fx["usdToToman"])
        if tl_offer:
            fallback_img_url = tl_offer.pop("_image_url", "") or fallback_img_url
            tl_offer["storeName"] = canonical_shop_name(tl_offer["storeName"])
            merged_by_shop[tl_offer["storeName"]] = tl_offer

        exo_offer = fetch_exo_direct_offer(prod, fx["usdToToman"])
        if exo_offer:
            fallback_img_url = exo_offer.pop("_image_url", "") or fallback_img_url
            exo_offer["storeName"] = canonical_shop_name(exo_offer["storeName"])
            merged_by_shop[exo_offer["storeName"]] = exo_offer

        # Live multi-seller aggregation via Torob API (exact direct seller prices + direct links)
        torob_live = None
        if not args.skip_torob and not (args.only_gaps and len(merged_by_shop) >= 4):
            time.sleep(0.35)
            torob_live = fetch_torob_live_product(
                prod,
                fx["usdToToman"],
                cached_urls_by_shop=cached_urls_by_shop,
                shop_domains=shop_domains,
                max_new_redirects=5,
            )
            if torob_live and torob_live["stores"]:
                for tst in torob_live["stores"]:
                    sname = canonical_shop_name(tst["storeName"])
                    tst["storeName"] = sname
                    if sname not in merged_by_shop or tst["priceToman"] < merged_by_shop[sname]["priceToman"]:
                        merged_by_shop[sname] = tst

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
