#!/usr/bin/env python3
"""Scan assets/wallpapers/ and generate assets/wallpapers/manifest.json + thumbnails.

Usage:
  python3 scripts/sync_wallpapers.py
"""

from __future__ import annotations

import json
import os
import pathlib
import re
import shutil
import struct
import subprocess
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
WALLPAPERS_DIR = ROOT / "assets" / "wallpapers"
THUMBS_DIR = WALLPAPERS_DIR / "thumbs"
MANIFEST_PATH = WALLPAPERS_DIR / "manifest.json"
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}

CATEGORY_ALIASES = {
    "dark": "dark-amoled",
    "dark-amoled": "dark-amoled",
    "amoled": "dark-amoled",
    "mac": "mac-minimal",
    "mac-minimal": "mac-minimal",
    "minimal": "mac-minimal",
    "windows": "mac-minimal",
    "nature": "nature",
    "mountain": "nature",
    "mountains": "nature",
    "space": "space-abstract",
    "abstract": "space-abstract",
    "space-abstract": "space-abstract",
    "city": "city",
    "urban": "city",
    "architecture": "city",
}

CURATED_METADATA = {
    "alex-shuper-YWnLVmW7F4U-unsplash.jpg": {
        "titleFa": "چین‌خوردگی شیشه‌ای ۸K (سه‌بعدی گرم)",
        "titleEn": "Glass Folds 3D Render",
        "photographer": "Alex Shuper",
        "category": "mac-minimal",
        "secondaryCategories": ["space-abstract"],
        "platforms": ["mac", "windows"],
        "tags": ["8K", "3D", "Glass", "Minimal", "مک", "ویندوز", "مینیمال", "شیشه‌ای"],
        "descriptionFa": "رندر سه‌بعدی با وضوح فوق‌العاده ۸K و امواج شیشه‌ای گرم؛ فوق‌العاده شارپ روی مک‌بوک رتینا و مانیتورهای عریض.",
        "accent": "#d8b48a",
    },
    "philipp-dusel-mLf7yjh4cNE-unsplash.jpg": {
        "titleFa": "معماری شیشه‌ای اپل استور زیر باران",
        "titleEn": "Apple Store Rain Glass",
        "photographer": "Philipp Dusel",
        "category": "mac-minimal",
        "secondaryCategories": ["city"],
        "platforms": ["mac", "windows"],
        "tags": ["7.7K", "Apple", "Mac", "Architecture", "اپل", "مک", "باران", "مینیمال"],
        "descriptionFa": "نمای مینیمال و لوکس شیشه باران‌خورده اپل استور با نورپردازی طلایی پله‌ها؛ انتخابی ایده‌آل برای طرفداران دنیای اپل.",
        "accent": "#c8b391",
    },
    "sam-roy-HUsmIfNr92g-unsplash.jpg": {
        "titleFa": "امواج نوری منشوری روی زمینه مشکی ۴K",
        "titleEn": "Prismatic Dark Light Waves",
        "photographer": "Sam Roy",
        "category": "dark-amoled",
        "secondaryCategories": ["space-abstract"],
        "platforms": ["windows", "mac"],
        "tags": ["4K", "AMOLED", "Dark", "Abstract", "16:9", "تاریک", "سایبرپانک", "ویندوز"],
        "descriptionFa": "خطوط نوری نئونی و طیف منشوری روی بوم تمام‌تیره با نسبت دقیق ۱۶:۹؛ هماهنگ با تم تاریک ویندوز ۱۱ و نمایشگرهای OLED.",
        "accent": "#2d6cdf",
    },
    "greg-rakozy-oMpAz-DN-9I-unsplash.jpg": {
        "titleFa": "رصد کهکشان راه شیری در آسمان شب",
        "titleEn": "Milky Way Stargazer",
        "photographer": "Greg Rakozy",
        "category": "space-abstract",
        "secondaryCategories": ["dark-amoled", "nature"],
        "platforms": ["mac", "windows"],
        "tags": ["5.6K", "Space", "Galaxy", "Night", "کهکشان", "فضا", "ستاره", "شب"],
        "descriptionFa": "قاب حماسی از انسان در برابر آسمان پرستاره و قلب کهکشان راه شیری با طیف بنفش، طلایی و فیروزه‌ای.",
        "accent": "#b967c7",
    },
    "nasa-yZygONrUBe8-unsplash.jpg": {
        "titleFa": "مدار سیاره زمین از ایستگاه فضایی",
        "titleEn": "Earth Orbit Horizon",
        "photographer": "NASA",
        "category": "space-abstract",
        "secondaryCategories": ["nature"],
        "platforms": ["mac", "windows"],
        "tags": ["5K", "NASA", "Earth", "Space", "زمین", "فضا", "ناسا", "مدار"],
        "descriptionFa": "تصویر واقعی ناسا از اقیانوس‌ها، ابرهای سفید و انحنای جَو زمین در سکوت فضا.",
        "accent": "#4da6d6",
    },
    "jan-vlacuha-7cSLfi5mWOA-unsplash.jpg": {
        "titleFa": "مک‌بوک پرو در تاریکی با درخشش امبر",
        "titleEn": "MacBook Amber Shadow",
        "photographer": "Jan Vlacuha",
        "category": "dark-amoled",
        "secondaryCategories": ["mac-minimal"],
        "platforms": ["mac", "windows"],
        "tags": ["6K", "AMOLED", "MacBook", "Setup", "مک‌بوک", "تاریک", "مینیمال"],
        "descriptionFa": "ثبت مینیمال مک‌بوک پرو در تاریکی مطلق با بازتاب نور نارنجی صفحه؛ بی‌نظیر برای ستاپ‌های تاریک.",
        "accent": "#e57a3c",
    },
    "michal-kubalczyk-WecngmAT-KY-unsplash.jpg": {
        "titleFa": "ستاپ مینیمال مک‌بوک با هاله نئون",
        "titleEn": "Minimalist MacBook Glow",
        "photographer": "Michal Kubalczyk",
        "category": "mac-minimal",
        "secondaryCategories": ["dark-amoled"],
        "platforms": ["mac", "windows"],
        "tags": ["5K", "Mac", "Setup", "Dark", "Neon", "مک", "ستاپ", "نئون"],
        "descriptionFa": "نمای تقارنی از مک‌بوک روی صندلی مدرن با کنتراست نور فیروزه‌ای و نارنجی روی پس‌زمینه تیره.",
        "accent": "#16d0ba",
    },
    "andre-benz-e4xOmzd8vzg-unsplash.jpg": {
        "titleFa": "افق تاریک منهتن و رودخانه هادسون",
        "titleEn": "Midnight Manhattan Aerial",
        "photographer": "Andre Benz",
        "category": "dark-amoled",
        "secondaryCategories": ["city"],
        "platforms": ["windows", "mac"],
        "tags": ["4K", "NYC", "Night", "Dark", "City", "نیویورک", "شب", "تاریک"],
        "descriptionFa": "نمای هوایی شبانه و اتمسفریک از آسمان‌خراش‌های منهتن و آب‌های تیره اطراف آن.",
        "accent": "#3e6282",
    },
    "osman-rana-n61ur6rT_F8-unsplash.jpg": {
        "titleFa": "جت مونوکروم در آشیانه تاریک",
        "titleEn": "Stealth Jet Hangar Monochrome",
        "photographer": "Osman Rana",
        "category": "dark-amoled",
        "secondaryCategories": ["mac-minimal"],
        "platforms": ["windows", "mac"],
        "tags": ["5.3K", "AMOLED", "Monochrome", "Jet", "Minimal", "سیاه سفید", "تاریک"],
        "descriptionFa": "کادر مینیمال و سیاه‌وسفید از هواپیمای جت زیر خطوط نوری سقف؛ ایده‌آل برای نمایشگرهای AMOLED.",
        "accent": "#a5aeb3",
    },
    "arpad-czapp-SQ9GJ6vkuOM-unsplash.jpg": {
        "titleFa": "محیط کدنویسی پایتون با تم تیره",
        "titleEn": "Dark IDE Code Close-up",
        "photographer": "Arpad Czapp",
        "category": "dark-amoled",
        "secondaryCategories": ["mac-minimal"],
        "platforms": ["mac", "windows"],
        "tags": ["5K", "Code", "Developer", "Python", "Dark", "برنامه‌نویسی", "توسعه‌دهنده"],
        "descriptionFa": "نمای نزدیک سینمایی از کدهای پایتون با هایلایت فیروزه‌ای و طلایی برای دسکتاپ برنامه‌نویسان.",
        "accent": "#16d0ba",
    },
    "reinis-birznieks-lu5uhEAy2lI-unsplash.jpg": {
        "titleFa": "موج‌های فیروزه‌ای و ساحل شنی از بالا",
        "titleEn": "Turquoise Shore Top-Down",
        "photographer": "Reinis Birznieks",
        "category": "mac-minimal",
        "secondaryCategories": ["nature"],
        "platforms": ["mac", "windows"],
        "tags": ["5K", "Ocean", "Turquoise", "Aerial", "Mac", "فیروزه‌ای", "ساحل", "مک"],
        "descriptionFa": "ترکیب آرامش‌بخش امواج فیروزه‌ای والهالا با شن‌های طلایی از زاویه عمودی؛ هم‌تراز با والپیپرهای سری macOS.",
        "accent": "#16d0ba",
    },
    "braden-jarvis-prSogOoFmkw-unsplash.jpg": {
        "titleFa": "صخره‌های سبز و آب‌های فیروزه‌ای ناپالی",
        "titleEn": "Na Pali Coast Cliffs",
        "photographer": "Braden Jarvis",
        "category": "nature",
        "secondaryCategories": ["mac-minimal"],
        "platforms": ["mac", "windows"],
        "tags": ["5.7K", "Hawaii", "Mountains", "Ocean", "کوهستان", "طبیعت", "اقیانوس"],
        "descriptionFa": "منظره‌ای حیرت‌انگیز از رشته‌کوه‌های سرسبز ساحلی و خلیج فیروزه‌ای هاوایی با وضوح بالا.",
        "accent": "#18b5a4",
    },
    "cristina-gottardi-CSpjU6hYo_0-unsplash.jpg": {
        "titleFa": "قله‌های سنگی دولومیت در نور طلایی غروب",
        "titleEn": "Dolomites Golden Sunset",
        "photographer": "Cristina Gottardi",
        "category": "nature",
        "platforms": ["mac", "windows"],
        "tags": ["4.9K", "Dolomites", "Alps", "Sunset", "کوهستان", "غروب", "طبیعت"],
        "descriptionFa": "تابش گرم آخرین نور خورشید بر صخره‌های باشکوه دولومیت ایتالیا زیر آسمان فیروزه‌ای آرام.",
        "accent": "#d97543",
    },
    "florian-van-duyn-BR1WANLLpDU-unsplash.jpg": {
        "titleFa": "آبشار و صخره‌های مه‌آلود آلپ",
        "titleEn": "Misty Alpine Waterfall",
        "photographer": "Florian van Duyn",
        "category": "nature",
        "platforms": ["mac", "windows"],
        "tags": ["5.6K", "Alps", "Waterfall", "Fog", "آبشار", "کوه", "مه"],
        "descriptionFa": "طبیعت بکر کوهستان آلپ با ابرهای معلق بر صخره‌ها و آبشار بلند میان جنگل کاج.",
        "accent": "#8da9b6",
    },
    "kalen-emsley-Bkci_8qcdvQ-unsplash.jpg": {
        "titleFa": "دره باشکوه قله‌های برفی و جنگل کاج",
        "titleEn": "Alpine Valley & Pine Peaks",
        "photographer": "Kalen Emsley",
        "category": "nature",
        "platforms": ["mac", "windows"],
        "tags": ["5.7K", "Mountains", "Snow", "Pine", "کوهستان", "برفی", "طبیعت"],
        "descriptionFa": "چشم‌انداز وسیع از دره یخچالی، قله‌های برف‌گیر و درختان همیشه سبز با رنگ‌های طبیعی زنده.",
        "accent": "#4c89b5",
    },
    "jon-flobrant-YD1uvthZwg4-unsplash.jpg": {
        "titleFa": "جاده مینیمال در دشت برفی ایسلند",
        "titleEn": "Minimal Snowy Road Iceland",
        "photographer": "Jon Flobrant",
        "category": "mac-minimal",
        "secondaryCategories": ["nature"],
        "platforms": ["mac", "windows"],
        "tags": ["5.2K", "Minimal", "Snow", "Iceland", "برف", "مینیمال", "جاده"],
        "descriptionFa": "کادر روشن و فوق‌العاده تمیز از جاده‌ای پیچ‌درپیچ در میان برف‌های سفید ایسلند؛ مناسب دسکتاپ‌های خلوت.",
        "accent": "#dbe3ea",
    },
    "huzaifa-tariq-hYymUER1qnY-unsplash.jpg": {
        "titleFa": "میز کار دنج با مک‌بوک و نور چراغ مطالعه",
        "titleEn": "Cozy Minimal MacBook Desk",
        "photographer": "Huzaifa Tariq",
        "category": "mac-minimal",
        "platforms": ["mac", "windows"],
        "tags": ["6K", "Desk", "MacBook", "Minimal", "Cozy", "میزکار", "مک"],
        "descriptionFa": "فضای کاری گرم و منظم همراه با مک‌بوک، آیپد، هوم‌پاد مینی و کتاب‌های مرتب.",
        "accent": "#d7a95f",
    },
    "gabriel-izgi-cfQEO_1S0Rs-unsplash.jpg": {
        "titleFa": "هندسه راه‌پله نئونی نارنجی-طلایی",
        "titleEn": "Glowing Orange Staircase Geometry",
        "photographer": "Gabriel Izgi",
        "category": "space-abstract",
        "secondaryCategories": ["city"],
        "platforms": ["windows", "mac"],
        "tags": ["6K", "Neon", "Geometry", "Architecture", "نئون", "معماری", "هندسی"],
        "descriptionFa": "زاویه دید خلاقانه از راه‌پله مارپیچ مدرن با خطوط نورانی گرم و کنتراست چشم‌نواز.",
        "accent": "#ff6f1f",
    },
    "peter-john-maridable-C2a4RGapd8s-unsplash.jpg": {
        "titleFa": "چرخانده شدن حلقه آتش در دل تاریکی",
        "titleEn": "Ring of Fire in Darkness",
        "photographer": "Peter John Maridable",
        "category": "dark-amoled",
        "secondaryCategories": ["space-abstract"],
        "platforms": ["windows", "mac"],
        "tags": ["4.9K", "Fire", "Dark", "Light Painting", "آتش", "تاریک", "نور"],
        "descriptionFa": "عکاسی لانگ‌اکسپوژر خیره‌کننده از چرخش شعله‌های آتش بر بستر سیاه شب.",
        "accent": "#ff7c24",
    },
    "arto-marttinen-fHXP17AxOEk-unsplash.jpg": {
        "titleFa": "اقیانوس ابرهای آتشین هنگام طلوع",
        "titleEn": "Fiery Clouds Above the Storm",
        "photographer": "Arto Marttinen",
        "category": "nature",
        "secondaryCategories": ["dark-amoled"],
        "platforms": ["mac", "windows"],
        "tags": ["3.8K", "Clouds", "Sunset", "Dramatic", "ابر", "طلوع", "دراماتیک"],
        "descriptionFa": "شکافتن آسمان تیره طوفانی توسط نور طلایی خورشید بر فراز توده ابرها.",
        "accent": "#f59e0b",
    },
    "geranimo-bKhETeDV1WM-unsplash.jpg": {
        "titleFa": "پرتره سنجاب قرمز روی پس‌زمینه مشکی",
        "titleEn": "Red Squirrel Dark Portrait",
        "photographer": "Geranimo",
        "category": "dark-amoled",
        "secondaryCategories": ["nature"],
        "platforms": ["mac", "windows"],
        "tags": ["5.2K", "Wildlife", "Dark", "Portrait", "حیات‌وحش", "تاریک"],
        "descriptionFa": "پرتره دقیق و دوست‌داشتنی از سنجاب با پس‌زمینه کاملاً تیره؛ مناسب آیکون‌های سمت چپ یا راست دسکتاپ.",
        "accent": "#c86d2f",
    },
    "matteo-catanese-PI8Hk-3ZcCU-unsplash.jpg": {
        "titleFa": "غروب نیویورک و پل بروکلین پشت فنس",
        "titleEn": "Brooklyn Sunset Skyline",
        "photographer": "Matteo Catanese",
        "category": "city",
        "platforms": ["windows", "mac"],
        "tags": ["6K", "New York", "Bridge", "City", "نیویورک", "شهر", "غروب"],
        "descriptionFa": "کادربندی شهری مدرن از بزرگراه و آسمان‌خراش‌های منهتن در آسمان صورتی غروب.",
        "accent": "#e8886e",
    },
    "marc-kleen-Iafhn97wwvY-unsplash.jpg": {
        "titleFa": "گذرگاه سنگ‌فرش لیسبون از نمای بالا",
        "titleEn": "Lisbon Crosswalk Shadows",
        "photographer": "Marc Kleen",
        "category": "city",
        "platforms": ["windows", "mac"],
        "tags": ["6K", "Urban", "Street", "Shadows", "16:9", "شهر", "خیابان"],
        "descriptionFa": "سایه‌های کشیده و بافت هندسی خیابان سنگ‌فرش‌شده از زاویه دید پرنده.",
        "accent": "#b59b7d",
    },
    "zane-lee-YTeAiHWG-Gs-unsplash.jpg": {
        "titleFa": "شکوه شبانه کولوسئوم رم در گرگ‌ومیش",
        "titleEn": "Colosseum Rome Twilight",
        "photographer": "Zane Lee",
        "category": "city",
        "platforms": ["mac", "windows"],
        "tags": ["6K", "Rome", "Architecture", "History", "رم", "معماری", "تاریخی"],
        "descriptionFa": "طاق‌های نورپردازی‌شده کولوسئوم باستانی رم در ساعات طلایی و غروب آرام.",
        "accent": "#d98254",
    },
    "jatin-saini-t6K6cfcYDa8-unsplash.jpg": {
        "titleFa": "تندیس بودا در باغ سرسبز ذن",
        "titleEn": "Zen Garden Buddha Statue",
        "photographer": "Jatin Saini",
        "category": "city",
        "secondaryCategories": ["nature"],
        "platforms": ["mac", "windows"],
        "tags": ["6K", "Zen", "Garden", "Architecture", "ذن", "باغ", "آرامش"],
        "descriptionFa": "معماری آرامش‌بخش و تقارن تندیس سنگی تیره در میان گیاهان سرسبز.",
        "accent": "#6fa34d",
    },
    "massimo-virgilio-6opmL5-7AEE-unsplash.jpg": {
        "titleFa": "دیوار گرافیتی و استیکرهای استریت‌آرت",
        "titleEn": "Street Stickers Collage",
        "photographer": "Massimo Virgilio",
        "category": "city",
        "secondaryCategories": ["space-abstract"],
        "platforms": ["windows", "mac"],
        "tags": ["5.4K", "Street", "Urban", "Art", "گرافیتی", "شهری", "هنر"],
        "descriptionFa": "بافت پرانرژی و پرجزئیات از استیکرها و طراحی‌های خیابانی برای دسکتاپ‌های جسور و خاص.",
        "accent": "#f4c430",
    },
    "jack-anstey-XVoyX7l9ocY-unsplash.jpg": {
        "titleFa": "قطار بخار روی پل سنگی ارتفاعات اسکاتلند",
        "titleEn": "Glenfinnan Viaduct Steam Train",
        "photographer": "Jack Anstey",
        "category": "nature",
        "secondaryCategories": ["city"],
        "platforms": ["mac", "windows"],
        "tags": ["3.7K", "Scotland", "Train", "Green", "قطار", "اسکاتلند", "طبیعت"],
        "descriptionFa": "عبور کلاسیک قطار بخار از روی پل طاق‌دار گلنفینان در دل تپه‌های سبز اسکاتلند.",
        "accent": "#5f8c3c",
    },
    "qingbao-meng-01_igFr7hd4-unsplash.jpg": {
        "titleFa": "دشت‌های مخملی سبز در نور ملایم",
        "titleEn": "Rolling Green Highlands",
        "photographer": "Qingbao Meng",
        "category": "nature",
        "platforms": ["mac", "windows"],
        "tags": ["2.6K", "Hills", "Green", "Nature", "طبیعت", "تپه", "سبز"],
        "descriptionFa": "خطوط نرم و سایه‌روشن‌های چشم‌نواز دشت‌های سبز؛ شبیه والپیپرهای کلاسیک و آرام‌بخش.",
        "accent": "#76a832",
    },
    "aaron-burden-tb4wis6XoQk-unsplash.jpg": {
        "titleFa": "برگ افرای پاییزی با بوکه طلایی",
        "titleEn": "Autumn Maple Macro Bokeh",
        "photographer": "Aaron Burden",
        "category": "nature",
        "platforms": ["mac", "windows"],
        "tags": ["4.6K", "Autumn", "Macro", "Warm", "پاییز", "ماکرو", "طبیعت"],
        "descriptionFa": "عکاسی ماکرو با جزئیات رگبرگ و پس‌زمینه گرم و محو از برگ پاییزی.",
        "accent": "#d97724",
    },
    "vinicius-amnx-amano-OHPdgstNFGs-unsplash.jpg": {
        "titleFa": "سطح فلزی منشوری و هولوگرافیک ۶K",
        "titleEn": "Iridescent Foil Prism",
        "photographer": "Vinicius Amano",
        "category": "space-abstract",
        "platforms": ["mac", "windows"],
        "tags": ["6K", "Holographic", "Abstract", "Color", "هولوگرافیک", "انتزاعی", "رنگ"],
        "descriptionFa": "بازتاب نورهای نئونی آبی و طلایی روی سطح متالیک چین‌خورده زیر آسمان آبی.",
        "accent": "#28a9e0",
    },
}


def get_image_dimensions(path: pathlib.Path) -> tuple[int, int]:
    """Read pixel dimensions without external Python dependencies."""
    ext = path.suffix.lower()
    data = path.read_bytes()

    if ext == ".png" and len(data) >= 24 and data[:8] == b"\x89PNG\r\n\x1a\n":
        w, h = struct.unpack(">II", data[16:24])
        return int(w), int(h)

    if ext in {".jpg", ".jpeg"}:
        i = 0
        if data[:2] == b"\xff\xd8":
            i = 2
            while i < len(data) - 9:
                if data[i] != 0xFF:
                    i += 1
                    continue
                marker = data[i + 1]
                i += 2
                if marker in {0xD8, 0xD9, 0x01} or 0xD0 <= marker <= 0xD7:
                    continue
                if i + 2 > len(data):
                    break
                seg_len = struct.unpack(">H", data[i : i + 2])[0]
                if marker in {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}:
                    h, w = struct.unpack(">HH", data[i + 3 : i + 7])
                    return int(w), int(h)
                i += seg_len

    # Fallback on macOS via sips
    if shutil.which("sips"):
        try:
            out = subprocess.check_output(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)], text=True)
            w = int([line.split(":")[-1].strip() for line in out.splitlines() if "pixelWidth" in line][0])
            h = int([line.split(":")[-1].strip() for line in out.splitlines() if "pixelHeight" in line][0])
            return w, h
        except Exception:
            pass

    return 3840, 2160


def resolution_label(w: int, h: int) -> str:
    max_dim = max(w, h)
    if max_dim >= 7400:
        return "8K UHD"
    if max_dim >= 5800:
        return "6K Retina"
    if max_dim >= 4800:
        return "5K Retina"
    if max_dim >= 3700:
        return "4K UHD"
    return f"{w}×{h}"


def ensure_thumbnail(src: pathlib.Path, rel_posix: str) -> str:
    """Create a 720px thumbnail if sips is available; otherwise reuse original."""
    if not shutil.which("sips"):
        return rel_posix
    safe_name = rel_posix.replace("/", "__")
    thumb_file = THUMBS_DIR / (pathlib.Path(safe_name).stem + ".jpg")
    if rel_posix.startswith(("assets/wallpapers/")) and "/" not in rel_posix[len("assets/wallpapers/"):]:
        # Keep top-level thumb names simple
        thumb_file = THUMBS_DIR / (src.stem + ".jpg")
    THUMBS_DIR.mkdir(parents=True, exist_ok=True)
    if not thumb_file.exists() or thumb_file.stat().st_mtime < src.stat().st_mtime:
        subprocess.run(
            ["sips", "-Z", "720", "-s", "format", "jpeg", "-s", "formatOptions", "80", str(src), "--out", str(thumb_file)],
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    if thumb_file.exists():
        return thumb_file.relative_to(ROOT).as_posix()
    return rel_posix


def infer_auto_meta(path: pathlib.Path, rel_posix: str) -> dict:
    parts = rel_posix.split("/")
    category = "nature"
    if len(parts) > 3:
        folder = parts[2].lower()
        category = CATEGORY_ALIASES.get(folder, "nature")
    else:
        low = path.stem.lower()
        for key, mapped in CATEGORY_ALIASES.items():
            if key in low:
                category = mapped
                break

    clean_name = re.sub(r"[-_]+unsplash$", "", path.stem, flags=re.I)
    clean_name = re.sub(r"[-_]+", " ", clean_name).strip().title() or path.stem
    return {
        "titleFa": f"والپیپر دسکتاپ {clean_name}",
        "titleEn": clean_name,
        "photographer": "Valhalla Library",
        "category": category,
        "secondaryCategories": [],
        "platforms": ["mac", "windows"],
        "tags": ["Desktop", "HD", "Mac", "Windows"],
        "descriptionFa": "پس‌زمینه باکیفیت بارگذاری‌شده در پوشه گالری والهالا؛ مناسب نمایشگرهای مک و ویندوز.",
        "accent": "#16d0ba",
    }


def main() -> None:
    items = []
    if not WALLPAPERS_DIR.exists():
        raise SystemExit(f"Directory not found: {WALLPAPERS_DIR}")

    for path in sorted(WALLPAPERS_DIR.rglob("*")):
        if not path.is_file():
            continue
        if "thumbs" in path.parts or path.name.startswith("."):
            continue
        if path.suffix.lower() not in IMAGE_EXTS:
            continue

        rel_posix = path.relative_to(ROOT).as_posix()
        w, h = get_image_dimensions(path)
        size_mb = round(path.stat().st_size / (1024 * 1024), 2)
        thumb_posix = ensure_thumbnail(path, rel_posix)

        meta = CURATED_METADATA.get(path.name) or infer_auto_meta(path, rel_posix)
        res_badge = resolution_label(w, h)
        aspect = "16:9 Widescreen" if abs((w / max(h, 1)) - (16 / 9)) < 0.08 else ("Portrait" if h > w else "3:2 · Retina")

        items.append({
            "id": re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-"),
            "file": path.name,
            "src": rel_posix,
            "thumb": thumb_posix,
            "titleFa": meta["titleFa"],
            "titleEn": meta["titleEn"],
            "photographer": meta["photographer"],
            "category": meta["category"],
            "secondaryCategories": meta.get("secondaryCategories", []),
            "platforms": meta.get("platforms", ["mac", "windows"]),
            "tags": meta.get("tags", []),
            "descriptionFa": meta["descriptionFa"],
            "accent": meta.get("accent", "#16d0ba"),
            "width": w,
            "height": h,
            "resolution": f"{w}×{h}",
            "resBadge": res_badge,
            "aspect": aspect,
            "sizeMB": size_mb,
            "source": "curated" if path.name in CURATED_METADATA else "auto-folder",
        })

    # Keep curated items ordered nicely by curated priority, then any auto items
    curated_order = list(CURATED_METADATA.keys())
    items.sort(key=lambda item: (0, curated_order.index(item["file"])) if item["file"] in curated_order else (1, item["file"].lower()))

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "total": len(items),
        "items": items,
    }
    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    MANIFEST_PATH.write_text(json_str + "\n", encoding="utf-8")
    manifest_js = WALLPAPERS_DIR / "manifest.js"
    manifest_js.write_text(f"window.__VALHALLA_WALLPAPERS__ = {json_str};\n", encoding="utf-8")
    print(f"Wrote {len(items)} wallpapers to {MANIFEST_PATH} and {manifest_js}")


if __name__ == "__main__":
    main()
