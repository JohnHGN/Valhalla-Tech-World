/* ==========================================================================
   Valhalla Forge — اسمبل هوشمند، شبیه‌ساز کیس دو‌بعدی و تحلیلگر سخت‌افزار
   قیمت قطعات بر پایه میانگین لحظه‌ای فروشگاه‌های ایران و برآورد تقریبی کل سیستم
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- ۱. دیتابیس قطعات اصلی و جانبی (همگام‌سازی خودکار قیمت از بازار ایران) ---------- */
  const HARDWARE_DB = {
    cpu: {
      label: "پردازنده (CPU)",
      icon: "⚡",
      filters: [
        { key: "brand", label: "برند", opts: ["AMD", "Intel"] },
        { key: "socket", label: "سوکت", opts: ["AM5", "LGA1700", "LGA1851"] },
        { key: "tierLabel", label: "کاربری", opts: ["گیمینگ 3D", "رندر و مهندسی", "اقتصادی و متوازن"] },
      ],
      items: [
        { id: "cpu_7500f", brand: "AMD", name: "AMD Ryzen 5 7500F", searchQuery: "Ryzen 5 7500F", spec: "6 هسته / 5.0GHz / AM5 / DDR5 • اقتصادی محبوب", socket: "AM5", ddr: "DDR5", tierLabel: "اقتصادی و متوازن", price: 32.5, watts: 88, score: 71, scores: { gaming: 76, render: 58, ai: 56, eng: 64 } },
        { id: "cpu_7600x", brand: "AMD", name: "AMD Ryzen 5 7600X", searchQuery: "Ryzen 5 7600X", spec: "6 هسته / 5.3GHz / AM5 / DDR5", socket: "AM5", ddr: "DDR5", tierLabel: "اقتصادی و متوازن", price: 45.1, watts: 105, score: 74, scores: { gaming: 78, render: 62, ai: 60, eng: 68 } },
        { id: "cpu_9600x", brand: "AMD", name: "AMD Ryzen 5 9600X", searchQuery: "Ryzen 5 9600X", spec: "6 هسته Zen 5 / 5.4GHz / AM5 / DDR5 • بهینه", socket: "AM5", ddr: "DDR5", tierLabel: "اقتصادی و متوازن", price: 49.0, watts: 88, score: 79, scores: { gaming: 83, render: 68, ai: 66, eng: 73 } },
        { id: "cpu_7700x", brand: "AMD", name: "AMD Ryzen 7 7700X", searchQuery: "Ryzen 7 7700X", spec: "8 هسته / 5.4GHz / AM5 / DDR5", socket: "AM5", ddr: "DDR5", tierLabel: "رندر و مهندسی", price: 61.5, watts: 105, score: 82, scores: { gaming: 84, render: 76, ai: 72, eng: 79 } },
        { id: "cpu_9700x", brand: "AMD", name: "AMD Ryzen 7 9700X", searchQuery: "Ryzen 7 9700X", spec: "8 هسته Zen 5 / 5.5GHz / AM5 • مصرف پایین", socket: "AM5", ddr: "DDR5", tierLabel: "رندر و مهندسی", price: 69.0, watts: 88, score: 86, scores: { gaming: 87, render: 80, ai: 77, eng: 83 } },
        { id: "cpu_7800x3d", brand: "AMD", name: "AMD Ryzen 7 7800X3D", searchQuery: "Ryzen 7 7800X3D", spec: "8 هسته / 3D V-Cache / AM5 / DDR5", socket: "AM5", ddr: "DDR5", tierLabel: "گیمینگ 3D", price: 80.7, watts: 120, score: 92, scores: { gaming: 97, render: 76, ai: 75, eng: 81 } },
        { id: "cpu_9800x3d", brand: "AMD", name: "AMD Ryzen 7 9800X3D", searchQuery: "Ryzen 7 9800X3D", spec: "8 هسته / Zen 5 3D V-Cache / پادشاه گیمینگ", socket: "AM5", ddr: "DDR5", tierLabel: "گیمینگ 3D", price: 115.1, watts: 120, score: 96, scores: { gaming: 100, render: 83, ai: 80, eng: 86 } },
        { id: "cpu_7950x3d", brand: "AMD", name: "AMD Ryzen 9 7950X3D", searchQuery: "Ryzen 9 7950X3D", spec: "16 هسته / 3D V-Cache / گیم و رندر هم‌زمان", socket: "AM5", ddr: "DDR5", tierLabel: "گیمینگ 3D", price: 118.0, watts: 162, score: 97, scores: { gaming: 96, render: 96, ai: 93, eng: 96 } },
        { id: "cpu_9950x", brand: "AMD", name: "AMD Ryzen 9 9950X", searchQuery: "Ryzen 9 9950X", spec: "16 هسته Zen 5 / 5.7GHz / AM5 / DDR5", socket: "AM5", ddr: "DDR5", tierLabel: "رندر و مهندسی", price: 131.3, watts: 170, score: 99, scores: { gaming: 94, render: 100, ai: 96, eng: 99 } },
        { id: "cpu_9950x3d", brand: "AMD", name: "AMD Ryzen 9 9950X3D", searchQuery: "Ryzen 9 9950X3D", spec: "16 هسته Zen 5 + 3D V-Cache / پرچمدار مطلق AMD", socket: "AM5", ddr: "DDR5", tierLabel: "گیمینگ 3D", price: 148.0, watts: 170, score: 100, scores: { gaming: 100, render: 100, ai: 98, eng: 100 } },
        { id: "cpu_13400f", brand: "Intel", name: "Intel Core i5-13400F", searchQuery: "Core i5 13400F", spec: "10 هسته / 4.6GHz / LGA1700 / DDR4 & DDR5", socket: "LGA1700", ddr: "DDR5", tierLabel: "اقتصادی و متوازن", price: 31.0, watts: 118, score: 69, scores: { gaming: 72, render: 62, ai: 58, eng: 66 } },
        { id: "cpu_14400f", brand: "Intel", name: "Intel Core i5-14400F", searchQuery: "Core i5 14400F", spec: "10 هسته / 4.7GHz / LGA1700 / DDR4 & DDR5", socket: "LGA1700", ddr: "DDR5", tierLabel: "اقتصادی و متوازن", price: 36.0, watts: 120, score: 72, scores: { gaming: 75, render: 66, ai: 61, eng: 70 } },
        { id: "cpu_14600k", brand: "Intel", name: "Intel Core i5-14600K", searchQuery: "Core i5 14600K", spec: "14 هسته / 5.3GHz / LGA1700 / DDR5", socket: "LGA1700", ddr: "DDR5", tierLabel: "اقتصادی و متوازن", price: 64.4, watts: 181, score: 82, scores: { gaming: 84, render: 78, ai: 72, eng: 80 } },
        { id: "cpu_14700k", brand: "Intel", name: "Intel Core i7-14700K", searchQuery: "Core i7 14700K", spec: "20 هسته / 5.6GHz / LGA1700 / DDR5 • محبوب رندر", socket: "LGA1700", ddr: "DDR5", tierLabel: "رندر و مهندسی", price: 86.0, watts: 253, score: 91, scores: { gaming: 90, render: 92, ai: 85, eng: 91 } },
        { id: "cpu_14900k", brand: "Intel", name: "Intel Core i9-14900K", searchQuery: "Core i9 14900K", spec: "24 هسته / 6.0GHz / LGA1700 / DDR5", socket: "LGA1700", ddr: "DDR5", tierLabel: "رندر و مهندسی", price: 126.1, watts: 253, score: 96, scores: { gaming: 94, render: 97, ai: 91, eng: 96 } },
        { id: "cpu_u5_245k", brand: "Intel", name: "Intel Core Ultra 5 245K", searchQuery: "Core Ultra 5 245K", spec: "14 هسته Arrow Lake + NPU / سوکت LGA1851", socket: "LGA1851", ddr: "DDR5", tierLabel: "اقتصادی و متوازن", price: 68.0, watts: 159, score: 84, scores: { gaming: 82, render: 83, ai: 82, eng: 84 } },
        { id: "cpu_u7_265k", brand: "Intel", name: "Intel Core Ultra 7 265K", searchQuery: "Core Ultra 7 265K", spec: "20 هسته Arrow Lake + NPU / سوکت LGA1851", socket: "LGA1851", ddr: "DDR5", tierLabel: "رندر و مهندسی", price: 89.0, watts: 200, score: 92, scores: { gaming: 88, render: 94, ai: 90, eng: 93 } },
        { id: "cpu_u9_285k", brand: "Intel", name: "Intel Core Ultra 9 285K", searchQuery: "Core Ultra 9 285K", spec: "24 هسته پرچمدار Arrow Lake + NPU / سوکت LGA1851", socket: "LGA1851", ddr: "DDR5", tierLabel: "رندر و مهندسی", price: 132.0, watts: 250, score: 98, scores: { gaming: 92, render: 99, ai: 96, eng: 99 } },
      ],
    },
    mobo: {
      label: "مادربرد (Motherboard)",
      icon: "🔌",
      filters: [
        { key: "brand", label: "برند", opts: ["ASUS ROG", "ASUS TUF", "MSI", "Gigabyte", "Fater", "ASRock"] },
        { key: "socket", label: "سوکت", opts: ["AM5", "LGA1700", "LGA1851"] },
        { key: "ddr", label: "نسل رم", opts: ["DDR5", "DDR4"] },
        { key: "form", label: "فرم‌فکتور", opts: ["ATX", "mATX"] },
      ],
      items: [
        { id: "mobo_fater_b650", brand: "Fater", name: "Fater B650M PRO WiFi", searchQuery: "مادربرد B650M", spec: "AM5 / DDR5 / mATX • اقتصادی و کارراه‌انداز", socket: "AM5", ddr: "DDR5", form: "mATX", price: 33.5, watts: 40 },
        { id: "mobo_asrock_b650m", brand: "ASRock", name: "ASRock B650M Pro RS WiFi", searchQuery: "ASRock B650M Pro RS", spec: "AM5 / DDR5 / mATX / PCIe 5.0 M.2", socket: "AM5", ddr: "DDR5", form: "mATX", price: 43.0, watts: 42 },
        { id: "mobo_tuf_b650", brand: "ASUS TUF", name: "ASUS TUF GAMING B650-PLUS WiFi", searchQuery: "TUF B650-PLUS WiFi", spec: "AM5 / DDR5 / ATX / دوام نظامی Aura Sync", socket: "AM5", ddr: "DDR5", form: "ATX", price: 54.0, watts: 46 },
        { id: "mobo_b650_giga", brand: "Gigabyte", name: "Gigabyte B650 AORUS ELITE AX V2", searchQuery: "B650 AORUS ELITE AX", spec: "AM5 / DDR5 / ATX / 12+2+2 Phase VRM", socket: "AM5", ddr: "DDR5", form: "ATX", price: 58.0, watts: 46 },
        { id: "mobo_b650_msi", brand: "MSI", name: "MSI MAG B650 TOMAHAWK WiFi", searchQuery: "MSI B650 TOMAHAWK", spec: "AM5 / DDR5 / ATX / WiFi 6E / 2.5G LAN", socket: "AM5", ddr: "DDR5", form: "ATX", price: 56.0, watts: 46 },
        { id: "mobo_b650_rog", brand: "ASUS ROG", name: "ASUS ROG STRIX B650E-F Gaming WiFi", searchQuery: "ROG STRIX B650E-F", spec: "AM5 / DDR5 / ATX / PCIe 5.0 / Aura Sync", socket: "AM5", ddr: "DDR5", form: "ATX", price: 69.6, watts: 48 },
        { id: "mobo_b850_rog", brand: "ASUS ROG", name: "ASUS ROG STRIX B850-F Gaming WiFi", searchQuery: "ROG STRIX B850-F", spec: "AM5 / DDR5 / ATX / WiFi 7 / نسل جدید 2025", socket: "AM5", ddr: "DDR5", form: "ATX", price: 82.0, watts: 52 },
        { id: "mobo_x870_aorus", brand: "Gigabyte", name: "Gigabyte X870E AORUS MASTER", searchQuery: "X870E AORUS MASTER", spec: "AM5 / DDR5 / ATX / USB4 + WiFi 7 + VRM پرچمدار", socket: "AM5", ddr: "DDR5", form: "ATX", price: 138.0, watts: 60 },
        { id: "mobo_x870_msi", brand: "MSI", name: "MSI MPG X870E CARBON WiFi", searchQuery: "MSI X870E CARBON", spec: "AM5 / DDR5 / ATX / WiFi 7 / Mystic Light", socket: "AM5", ddr: "DDR5", form: "ATX", price: 146.4, watts: 58 },
        { id: "mobo_x870e_rog", brand: "ASUS ROG", name: "ASUS ROG STRIX X870E-E Gaming WiFi", searchQuery: "ROG STRIX X870E-E", spec: "AM5 / DDR5 / ATX / WiFi 7 / Aura Sync", socket: "AM5", ddr: "DDR5", form: "ATX", price: 143.4, watts: 60 },
        { id: "mobo_x870e_hero", brand: "ASUS ROG", name: "ASUS ROG CROSSHAIR X870E HERO", searchQuery: "ROG CROSSHAIR X870E HERO", spec: "AM5 / DDR5 / ATX / پرچمدار کلکسیونی اورکلاک", socket: "AM5", ddr: "DDR5", form: "ATX", price: 198.0, watts: 68 },
        { id: "mobo_fater_h610", brand: "Fater", name: "Fater H610M-K DDR4", searchQuery: "مادربرد H610M DDR4", spec: "LGA1700 / DDR4 / mATX • اقتصادی اسمبل", socket: "LGA1700", ddr: "DDR4", form: "mATX", price: 19.5, watts: 35 },
        { id: "mobo_asus_b760_d4", brand: "ASUS TUF", name: "ASUS TUF GAMING B760M-PLUS WiFi D4", searchQuery: "TUF B760M-PLUS D4", spec: "LGA1700 / DDR4 / mATX / WiFi 6", socket: "LGA1700", ddr: "DDR4", form: "mATX", price: 42.0, watts: 42 },
        { id: "mobo_b760_msi", brand: "MSI", name: "MSI MAG B760 TOMAHAWK WiFi DDR5", searchQuery: "MSI B760 TOMAHAWK DDR5", spec: "LGA1700 / DDR5 / ATX / WiFi 6E / Mystic Light", socket: "LGA1700", ddr: "DDR5", form: "ATX", price: 57.3, watts: 45 },
        { id: "mobo_z790_giga", brand: "Gigabyte", name: "Gigabyte Z790 AORUS ELITE AX", searchQuery: "Z790 AORUS ELITE AX", spec: "LGA1700 / DDR5 / ATX / RGB Fusion", socket: "LGA1700", ddr: "DDR5", form: "ATX", price: 94.1, watts: 52 },
        { id: "mobo_z790_rog", brand: "ASUS ROG", name: "ASUS ROG STRIX Z790-F Gaming II", searchQuery: "ROG STRIX Z790-F II", spec: "LGA1700 / DDR5 / ATX / WiFi 7 / Aura Sync", socket: "LGA1700", ddr: "DDR5", form: "ATX", price: 112.0, watts: 58 },
        { id: "mobo_z790_aorus_m", brand: "Gigabyte", name: "Gigabyte Z790 AORUS MASTER X", searchQuery: "Z790 AORUS MASTER", spec: "LGA1700 / DDR5 / ATX / VRM 20+1+2 پرچمدار", socket: "LGA1700", ddr: "DDR5", form: "ATX", price: 145.0, watts: 62 },
        { id: "mobo_z890_msi_tom", brand: "MSI", name: "MSI MAG Z890 TOMAHAWK WiFi", searchQuery: "MSI Z890 TOMAHAWK", spec: "LGA1851 / DDR5 / ATX / Thunderbolt 4 + WiFi 7", socket: "LGA1851", ddr: "DDR5", form: "ATX", price: 88.0, watts: 52 },
        { id: "mobo_z890_rog", brand: "ASUS ROG", name: "ASUS ROG STRIX Z890-F Gaming WiFi", searchQuery: "ROG STRIX Z890-F", spec: "LGA1851 / DDR5 / ATX / NPU Boost + WiFi 7", socket: "LGA1851", ddr: "DDR5", form: "ATX", price: 124.0, watts: 58 },
        { id: "mobo_z890_aorus", brand: "Gigabyte", name: "Gigabyte Z890 AORUS MASTER AI TOP", searchQuery: "Z890 AORUS MASTER", spec: "LGA1851 / DDR5 / ATX / DUAL 10G LAN + WiFi 7", socket: "LGA1851", ddr: "DDR5", form: "ATX", price: 158.0, watts: 64 },
        { id: "mobo_z890_carbon", brand: "MSI", name: "MSI MPG Z890 CARBON WiFi", searchQuery: "MSI Z890 CARBON", spec: "LGA1851 / DDR5 / ATX / Mystic Light + Dual TB4", socket: "LGA1851", ddr: "DDR5", form: "ATX", price: 149.0, watts: 60 },
        { id: "mobo_z890_hero", brand: "ASUS ROG", name: "ASUS ROG MAXIMUS Z890 HERO", searchQuery: "ROG MAXIMUS Z890 HERO", spec: "LGA1851 / DDR5 / ATX / پرچمدار مطلق Intel Arrow Lake", socket: "LGA1851", ddr: "DDR5", form: "ATX", price: 210.0, watts: 68 },
      ],
    },
    gpu: {
      label: "کارت گرافیک (GPU)",
      icon: "🎮",
      filters: [
        { key: "brand", label: "برند", opts: ["ASUS ROG", "ASUS TUF", "MSI", "Gigabyte", "Zotac", "Sapphire", "XFX"] },
        { key: "series", label: "سری تراشه", opts: ["RTX 50", "RTX 40", "RTX 30", "Radeon RX"] },
        { key: "vramBucket", label: "حافظه VRAM", opts: ["8-12GB", "16GB", "24GB", "32GB"] },
      ],
      items: [
        { id: "gpu_3060_12", brand: "ASUS TUF", name: "ASUS Dual RTX 3060 V2 OC 12GB", searchQuery: "RTX 3060 12GB", spec: "12GB GDDR6 • طول 200mm • دو فن اقتصادی", series: "RTX 30", vramBucket: "8-12GB", vram: 12, lengthMm: 200, fans: 2, price: 82.0, watts: 170, score: 58, tier: 1, fpsBase: { cp: 46, cs: 195, aw: 40 }, scores: { gaming: 58, render: 58, ai: 62, eng: 55 } },
        { id: "gpu_4060_giga", brand: "Gigabyte", name: "Gigabyte RTX 4060 WINDFORCE OC 8GB", searchQuery: "RTX 4060 8GB", spec: "8GB GDDR6 • طول 192mm • کم‌مصرف و جمع‌وجور", series: "RTX 40", vramBucket: "8-12GB", vram: 8, lengthMm: 192, fans: 2, price: 96.0, watts: 115, score: 63, tier: 1, fpsBase: { cp: 52, cs: 220, aw: 45 }, scores: { gaming: 64, render: 60, ai: 60, eng: 58 } },
        { id: "gpu_4060ti", brand: "ASUS ROG", name: "ASUS Dual RTX 4060 Ti 16GB OC", searchQuery: "RTX 4060 Ti 16GB", spec: "16GB GDDR6 • طول 227mm • دو فن", series: "RTX 40", vramBucket: "16GB", vram: 16, lengthMm: 227, fans: 2, price: 161.6, watts: 165, score: 70, tier: 1, fpsBase: { cp: 62, cs: 245, aw: 54 }, scores: { gaming: 70, render: 68, ai: 74, eng: 66 } },
        { id: "gpu_rx7700xt", brand: "Sapphire", name: "Sapphire PULSE Radeon RX 7700 XT 12GB", searchQuery: "RX 7700 XT", spec: "12GB GDDR6 • طول 280mm • دو فن قوی 1440p", series: "Radeon RX", vramBucket: "8-12GB", vram: 12, lengthMm: 280, fans: 2, price: 132.0, watts: 245, score: 75, tier: 2, fpsBase: { cp: 74, cs: 295, aw: 64 }, scores: { gaming: 77, render: 62, ai: 58, eng: 64 } },
        { id: "gpu_rx7800xt", brand: "XFX", name: "XFX Speedster QICK 319 RX 7800 XT 16GB", searchQuery: "RX 7800 XT", spec: "16GB GDDR6 • طول 335mm • سه فن خنک", series: "Radeon RX", vramBucket: "16GB", vram: 16, lengthMm: 335, fans: 3, price: 158.0, watts: 263, score: 80, tier: 2, fpsBase: { cp: 83, cs: 320, aw: 71 }, scores: { gaming: 82, render: 66, ai: 63, eng: 68 } },
        { id: "gpu_5060ti", brand: "Zotac", name: "Zotac Gaming RTX 5060 Ti 16GB Twin Edge", searchQuery: "RTX 5060 Ti 16GB", spec: "16GB GDDR7 • طول 221mm • DLSS 4 + دو فن", series: "RTX 50", vramBucket: "16GB", vram: 16, lengthMm: 221, fans: 2, price: 195.0, watts: 180, score: 77, tier: 2, fpsBase: { cp: 76, cs: 285, aw: 68 }, scores: { gaming: 78, render: 76, ai: 80, eng: 74 } },
        { id: "gpu_4070s_msi", brand: "MSI", name: "MSI RTX 4070 SUPER 12GB Gaming X Slim", searchQuery: "RTX 4070 SUPER", spec: "12GB GDDR6X • طول 307mm • سه فن", series: "RTX 40", vramBucket: "8-12GB", vram: 12, lengthMm: 307, fans: 3, price: 230.2, watts: 220, score: 80, tier: 2, fpsBase: { cp: 84, cs: 310, aw: 72 }, scores: { gaming: 82, render: 79, ai: 72, eng: 76 } },
        { id: "gpu_5070", brand: "ASUS ROG", name: "GeForce RTX 5070 12GB GDDR7", searchQuery: "RTX 5070 12GB", spec: "12GB GDDR7 • طول 304mm • Blackwell", series: "RTX 50", vramBucket: "8-12GB", vram: 12, lengthMm: 304, fans: 3, price: 306.0, watts: 250, score: 83, tier: 2, fpsBase: { cp: 90, cs: 335, aw: 78 }, scores: { gaming: 84, render: 82, ai: 80, eng: 79 } },
        { id: "gpu_rx9070xt", brand: "ASUS TUF", name: "ASUS TUF Gaming RX 9070 XT 16GB OC", searchQuery: "RX 9070 XT", spec: "16GB GDDR6 • طول 330mm • RDNA 4 FSR 4", series: "Radeon RX", vramBucket: "16GB", vram: 16, lengthMm: 330, fans: 3, price: 285.0, watts: 304, score: 89, tier: 3, fpsBase: { cp: 103, cs: 380, aw: 89 }, scores: { gaming: 90, render: 78, ai: 74, eng: 78 } },
        { id: "gpu_4070tis_giga", brand: "Gigabyte", name: "Gigabyte RTX 4070 Ti SUPER 16GB AERO", searchQuery: "RTX 4070 Ti SUPER", spec: "16GB GDDR6X • طول 300mm • سه فن سفید", series: "RTX 40", vramBucket: "16GB", vram: 16, lengthMm: 300, fans: 3, price: 299.7, watts: 285, score: 88, tier: 3, fpsBase: { cp: 98, cs: 365, aw: 86 }, scores: { gaming: 89, render: 86, ai: 84, eng: 84 } },
        { id: "gpu_5070ti", brand: "MSI", name: "MSI RTX 5070 Ti 16GB GAMING TRIO GDDR7", searchQuery: "RTX 5070 Ti 16GB", spec: "16GB GDDR7 • طول 325mm • DLSS 4 سه فن", series: "RTX 50", vramBucket: "16GB", vram: 16, lengthMm: 325, fans: 3, price: 568.0, watts: 300, score: 92, tier: 3, fpsBase: { cp: 112, cs: 405, aw: 98 }, scores: { gaming: 93, render: 91, ai: 90, eng: 88 } },
        { id: "gpu_4080s_msi", brand: "MSI", name: "MSI RTX 4080 SUPER 16GB SUPRIM X", searchQuery: "RTX 4080 SUPER SUPRIM", spec: "16GB GDDR6X • طول 336mm • سه فن لوکس", series: "RTX 40", vramBucket: "16GB", vram: 16, lengthMm: 336, fans: 3, price: 310.0, watts: 320, score: 94, tier: 4, fpsBase: { cp: 116, cs: 420, aw: 102 }, scores: { gaming: 95, render: 93, ai: 90, eng: 91 } },
        { id: "gpu_4080s_rog", brand: "ASUS ROG", name: "ASUS ROG STRIX RTX 4080 SUPER 16GB", searchQuery: "ROG STRIX RTX 4080 SUPER", spec: "16GB GDDR6X • طول 357mm • سه فن", series: "RTX 40", vramBucket: "16GB", vram: 16, lengthMm: 357, fans: 3, price: 408.8, watts: 320, score: 94, tier: 4, fpsBase: { cp: 116, cs: 420, aw: 102 }, scores: { gaming: 95, render: 93, ai: 90, eng: 91 } },
        { id: "gpu_rx7900xtx", brand: "Sapphire", name: "Sapphire NITRO+ RX 7900 XTX 24GB Vapor-X", searchQuery: "RX 7900 XTX 24GB", spec: "24GB GDDR6 • طول 320mm • 24 گیگابایت VRAM", series: "Radeon RX", vramBucket: "24GB", vram: 24, lengthMm: 320, fans: 3, price: 335.0, watts: 355, score: 93, tier: 4, fpsBase: { cp: 112, cs: 410, aw: 95 }, scores: { gaming: 94, render: 80, ai: 78, eng: 82 } },
        { id: "gpu_5080", brand: "ASUS ROG", name: "ASUS TUF / ROG RTX 5080 16GB GDDR7", searchQuery: "RTX 5080 16GB", spec: "16GB GDDR7 • طول 350mm • DLSS 4 پرچمدار", series: "RTX 50", vramBucket: "16GB", vram: 16, lengthMm: 350, fans: 3, price: 716.0, watts: 360, score: 97, tier: 4, fpsBase: { cp: 130, cs: 455, aw: 114 }, scores: { gaming: 97, render: 96, ai: 95, eng: 94 } },
        { id: "gpu_5080_aorus", brand: "Gigabyte", name: "Gigabyte AORUS MASTER RTX 5080 16GB", searchQuery: "AORUS RTX 5080", spec: "16GB GDDR7 • طول 360mm • LCD Edge View", series: "RTX 50", vramBucket: "16GB", vram: 16, lengthMm: 360, fans: 3, price: 745.0, watts: 365, score: 97, tier: 4, fpsBase: { cp: 131, cs: 460, aw: 115 }, scores: { gaming: 97, render: 96, ai: 95, eng: 94 } },
        { id: "gpu_4090_rog", brand: "ASUS ROG", name: "ASUS ROG STRIX RTX 4090 24GB OC", searchQuery: "ROG STRIX RTX 4090", spec: "24GB GDDR6X • طول 358mm • غول گرافیکی", series: "RTX 40", vramBucket: "24GB", vram: 24, lengthMm: 358, fans: 3, price: 780.7, watts: 450, score: 99, tier: 5, fpsBase: { cp: 142, cs: 485, aw: 128 }, scores: { gaming: 99, render: 98, ai: 98, eng: 97 } },
        { id: "gpu_5090_msi", brand: "MSI", name: "MSI RTX 5090 32GB SUPRIM SOC", searchQuery: "MSI RTX 5090 SUPRIM", spec: "32GB GDDR7 • طول 359mm • پرچمدار مهندسی و AI", series: "RTX 50", vramBucket: "32GB", vram: 32, lengthMm: 359, fans: 3, price: 1410.0, watts: 575, score: 100, tier: 5, fpsBase: { cp: 168, cs: 520, aw: 148 }, scores: { gaming: 100, render: 100, ai: 100, eng: 100 } },
        { id: "gpu_5090_rog", brand: "ASUS ROG", name: "ASUS ROG Astral RTX 5090 32GB GDDR7", searchQuery: "RTX 5090 32GB", spec: "32GB GDDR7 • طول 358mm • چهار فن پرچمدار 2026", series: "RTX 50", vramBucket: "32GB", vram: 32, lengthMm: 358, fans: 3, price: 959.5, watts: 575, score: 100, tier: 5, fpsBase: { cp: 168, cs: 520, aw: 148 }, scores: { gaming: 100, render: 100, ai: 100, eng: 100 } },
      ],
    },
    ram: {
      label: "حافظه رم (RAM)",
      icon: "🧠",
      filters: [
        { key: "ddr", label: "نسل رم", opts: ["DDR5", "DDR4"] },
        { key: "capLabel", label: "ظرفیت (حجم)", opts: ["16GB", "32GB", "48GB", "64GB", "96GB", "128GB"] },
        { key: "speedBucket", label: "فرکانس (سرعت)", opts: ["3200-3600MHz", "5200-5600MHz", "6000-6400MHz", "7200-8000MHz"] },
        { key: "brand", label: "برند", opts: ["Corsair", "G.Skill", "Kingston", "TeamGroup", "Lexar", "Crucial", "Fater"] },
      ],
      items: [
        { id: "ram_16_fater_d4", brand: "Fater", name: "Fater 16GB (2x8) DDR4 3200MHz CL16", searchQuery: "رم 16GB DDR4 3200", spec: "DDR4 • 16GB (2x8) • سرعت 3200MHz CL16", ddr: "DDR4", capLabel: "16GB", speedBucket: "3200-3600MHz", gb: 16, sticks: 2, price: 9.8, watts: 6, score: 56, bonus: { ai: 0, render: 0, eng: 0 } },
        { id: "ram_16_cor_d4", brand: "Corsair", name: "Corsair Vengeance LPX 16GB (2x8) 3200", searchQuery: "Corsair Vengeance LPX 16GB DDR4", spec: "DDR4 • 16GB (2x8) • سرعت 3200MHz CL16", ddr: "DDR4", capLabel: "16GB", speedBucket: "3200-3600MHz", gb: 16, sticks: 2, price: 13.5, watts: 6, score: 58, bonus: { ai: 0, render: 0, eng: 0 } },
        { id: "ram_32_gskill_d4", brand: "G.Skill", name: "G.Skill Ripjaws V 32GB (2x16) 3600", searchQuery: "Ripjaws V 32GB DDR4 3600", spec: "DDR4 • 32GB (2x16) • سرعت 3600MHz CL18", ddr: "DDR4", capLabel: "32GB", speedBucket: "3200-3600MHz", gb: 32, sticks: 2, price: 25.0, watts: 9, score: 66, bonus: { ai: 0, render: 2, eng: 2 } },
        { id: "ram_64_cor_d4", brand: "Corsair", name: "Corsair Vengeance RGB RS 64GB (2x32) 3600", searchQuery: "Corsair Vengeance 64GB DDR4", spec: "DDR4 • 64GB (2x32) • سرعت 3600MHz CL18", ddr: "DDR4", capLabel: "64GB", speedBucket: "3200-3600MHz", gb: 64, sticks: 2, price: 49.0, watts: 14, score: 74, bonus: { ai: 4, render: 5, eng: 6 } },
        { id: "ram_16_crucial_d5", brand: "Crucial", name: "Crucial Pro 16GB (1x16) DDR5 5600MHz", searchQuery: "Crucial 16GB DDR5 5600", spec: "DDR5 • 16GB (1x16) • سرعت 5600MHz CL46", ddr: "DDR5", capLabel: "16GB", speedBucket: "5200-5600MHz", gb: 16, sticks: 1, price: 18.5, watts: 7, score: 65, bonus: { ai: 0, render: 0, eng: 0 } },
        { id: "ram_32_kingston_56", brand: "Kingston", name: "Kingston Fury Beast 32GB (2x16) 5600", searchQuery: "Kingston Fury Beast 32GB DDR5", spec: "DDR5 • 32GB (2x16) • سرعت 5600MHz CL36", ddr: "DDR5", capLabel: "32GB", speedBucket: "5200-5600MHz", gb: 32, sticks: 2, price: 36.0, watts: 12, score: 74, bonus: { ai: 0, render: 2, eng: 2 } },
        { id: "ram_32_corsair", brand: "Corsair", name: "Corsair Vengeance RGB 32GB (2x16) 6000", searchQuery: "Corsair Vengeance RGB 32GB DDR5", spec: "DDR5 • 32GB (2x16) • فرکانس 6000MHz CL30 • iCUE", ddr: "DDR5", capLabel: "32GB", speedBucket: "6000-6400MHz", gb: 32, sticks: 2, price: 44.6, watts: 12, score: 78, bonus: { ai: 0, render: 2, eng: 2 } },
        { id: "ram_32_tforce_60", brand: "TeamGroup", name: "TeamGroup T-Force Delta RGB 32GB 6000", searchQuery: "T-Force Delta RGB 32GB DDR5", spec: "DDR5 • 32GB (2x16) • فرکانس 6000MHz CL30 • EXPO/XMP", ddr: "DDR5", capLabel: "32GB", speedBucket: "6000-6400MHz", gb: 32, sticks: 2, price: 41.0, watts: 12, score: 79, bonus: { ai: 0, render: 2, eng: 2 } },
        { id: "ram_32_lexar_64", brand: "Lexar", name: "Lexar ARES RGB 32GB (2x16) DDR5 6400", searchQuery: "Lexar ARES RGB 32GB DDR5", spec: "DDR5 • 32GB (2x16) • فرکانس 6400MHz CL32", ddr: "DDR5", capLabel: "32GB", speedBucket: "6000-6400MHz", gb: 32, sticks: 2, price: 43.0, watts: 12, score: 80, bonus: { ai: 0, render: 2, eng: 3 } },
        { id: "ram_32_gskill_72", brand: "G.Skill", name: "G.Skill Trident Z5 RGB 32GB (2x16) 7200", searchQuery: "Trident Z5 32GB DDR5 7200", spec: "DDR5 • 32GB (2x16) • فرکانس 7200MHz CL34 فوق‌سریع", ddr: "DDR5", capLabel: "32GB", speedBucket: "7200-8000MHz", gb: 32, sticks: 2, price: 54.0, watts: 14, score: 84, bonus: { ai: 1, render: 3, eng: 3 } },
        { id: "ram_48_cor_64", brand: "Corsair", name: "Corsair Vengeance RGB 48GB (2x24) 6400", searchQuery: "Corsair 48GB DDR5", spec: "DDR5 • 48GB (2x24) • فرکانس 6400MHz CL32 • میانی", ddr: "DDR5", capLabel: "48GB", speedBucket: "6000-6400MHz", gb: 48, sticks: 2, price: 66.0, watts: 14, score: 88, bonus: { ai: 4, render: 4, eng: 5 } },
        { id: "ram_48_gskill_80", brand: "G.Skill", name: "G.Skill Trident Z5 CK 48GB (2x24) 8000", searchQuery: "Trident Z5 48GB DDR5 8000", spec: "DDR5 CU-DIMM • 48GB • فرکانس 8000MHz مخصوص Z890", ddr: "DDR5", capLabel: "48GB", speedBucket: "7200-8000MHz", gb: 48, sticks: 2, price: 89.0, watts: 16, score: 94, bonus: { ai: 5, render: 6, eng: 6 } },
        { id: "ram_64_crucial_56", brand: "Crucial", name: "Crucial Pro 64GB (2x32) DDR5 5600MHz", searchQuery: "Crucial Pro 64GB DDR5", spec: "DDR5 • 64GB (2x32) • فرکانس 5600MHz • بی‌نور کاری", ddr: "DDR5", capLabel: "64GB", speedBucket: "5200-5600MHz", gb: 64, sticks: 2, price: 69.0, watts: 16, score: 89, bonus: { ai: 5, render: 5, eng: 6 } },
        { id: "ram_64_gskill", brand: "G.Skill", name: "G.Skill Trident Z5 RGB 64GB (2x32) 6400", searchQuery: "Trident Z5 64GB DDR5", spec: "DDR5 • 64GB (2x32) • فرکانس 6400MHz CL32", ddr: "DDR5", capLabel: "64GB", speedBucket: "6000-6400MHz", gb: 64, sticks: 2, price: 82.4, watts: 16, score: 92, bonus: { ai: 6, render: 6, eng: 7 } },
        { id: "ram_64_corsair", brand: "Corsair", name: "Corsair Dominator Titanium 64GB (2x32) 6400", searchQuery: "Corsair Dominator 64GB DDR5", spec: "DDR5 • 64GB (2x32) • فرکانس 6400MHz • iCUE پرچمدار", ddr: "DDR5", capLabel: "64GB", speedBucket: "6000-6400MHz", gb: 64, sticks: 2, price: 100.4, watts: 16, score: 94, bonus: { ai: 7, render: 7, eng: 7 } },
        { id: "ram_96_cor_64", brand: "Corsair", name: "Corsair Titanium 96GB (2x48) DDR5 6400", searchQuery: "Corsair 96GB DDR5", spec: "DDR5 • 96GB (2x48) • سرعت 6400MHz پایدار با 2 ماژول", ddr: "DDR5", capLabel: "96GB", speedBucket: "6000-6400MHz", gb: 96, sticks: 2, price: 145.0, watts: 20, score: 97, bonus: { ai: 9, render: 9, eng: 10 } },
        { id: "ram_128_kingston", brand: "Kingston", name: "Kingston Fury Beast 128GB (4x32) DDR5", searchQuery: "رم 128GB DDR5", spec: "DDR5 • 128GB (4x32) • سرعت 5600MHz • ورک‌استیشن LLM", ddr: "DDR5", capLabel: "128GB", speedBucket: "5200-5600MHz", gb: 128, sticks: 4, price: 171.6, watts: 26, score: 100, bonus: { ai: 12, render: 11, eng: 13 } },
      ],
    },
    ssd: {
      label: "حافظه ذخیره‌سازی (SSD / HDD)",
      icon: "💾",
      filters: [
        { key: "iface", label: "نوع و رابط", opts: ["NVMe Gen5", "NVMe Gen4", "SATA 2.5\"", "HDD 3.5\"", "اکسترنال USB-C"] },
        { key: "capLabel", label: "ظرفیت", opts: ["1TB", "2TB", "4TB", "8TB"] },
        { key: "speedBucket", label: "سرعت انتقال", opts: ["فوق‌سریع +12GB/s", "پرسرعت 7GB/s", "سریع 2-5GB/s", "استاندارد / آرشیو"] },
        { key: "brand", label: "برند", opts: ["Samsung", "WD", "Kingston", "Crucial", "Lexar", "Corsair", "SanDisk", "ADATA", "Seagate"] },
      ],
      items: [
        { id: "ssd_gen5_t705_2tb", brand: "Crucial", name: "Crucial T705 2TB PCIe Gen5 M.2 NVMe", searchQuery: "Crucial T705 2TB", spec: "NVMe Gen5 x4 • 2TB • سرعت 14,500 MB/s فوق‌سریع", iface: "NVMe Gen5", capLabel: "2TB", speedBucket: "فوق‌سریع +12GB/s", price: 128.0, watts: 11, score: 99 },
        { id: "ssd_gen5_9100_2tb", brand: "Samsung", name: "Samsung 9100 PRO 2TB PCIe Gen5 NVMe", searchQuery: "Samsung 9100 PRO 2TB", spec: "NVMe Gen5 • 2TB • سرعت 14,700 MB/s پرچمدار 2025", iface: "NVMe Gen5", capLabel: "2TB", speedBucket: "فوق‌سریع +12GB/s", price: 142.0, watts: 10, score: 100 },
        { id: "ssd_gen5_mp700_4tb", brand: "Corsair", name: "Corsair MP700 PRO SE 4TB PCIe Gen5", searchQuery: "Corsair MP700 4TB", spec: "NVMe Gen5 • 4TB • سرعت 14,000 MB/s", iface: "NVMe Gen5", capLabel: "4TB", speedBucket: "فوق‌سریع +12GB/s", price: 215.0, watts: 12, score: 100 },
        { id: "ssd_1tb", brand: "Samsung", name: "Samsung 990 PRO 1TB M.2 NVMe Gen4", searchQuery: "Samsung 990 PRO 1TB", spec: "NVMe Gen4 • 1TB • سرعت 7,450 MB/s • سیستم و بازی", iface: "NVMe Gen4", capLabel: "1TB", speedBucket: "پرسرعت 7GB/s", price: 81.0, watts: 6, score: 82 },
        { id: "ssd_wd_1tb", brand: "WD", name: "WD Black SN850X 1TB M.2 NVMe Gen4", searchQuery: "WD Black SN850X 1TB", spec: "NVMe Gen4 • 1TB • سرعت 7,300 MB/s", iface: "NVMe Gen4", capLabel: "1TB", speedBucket: "پرسرعت 7GB/s", price: 42.0, watts: 6, score: 81 },
        { id: "ssd_2tb", brand: "Samsung", name: "Samsung 990 PRO 2TB M.2 NVMe Gen4", searchQuery: "Samsung 990 PRO 2TB", spec: "NVMe Gen4 • 2TB • سرعت 7,450 MB/s • پروژه و مدل‌ها", iface: "NVMe Gen4", capLabel: "2TB", speedBucket: "پرسرعت 7GB/s", price: 112.0, watts: 8, score: 92 },
        { id: "ssd_wd_2tb", brand: "WD", name: "WD Black SN850X 2TB M.2 NVMe Gen4", searchQuery: "WD Black SN850X 2TB", spec: "NVMe Gen4 • 2TB • سرعت 7,300 MB/s + Heatsink", iface: "NVMe Gen4", capLabel: "2TB", speedBucket: "پرسرعت 7GB/s", price: 78.0, watts: 8, score: 91 },
        { id: "ssd_lexar_2tb", brand: "Lexar", name: "Lexar NM790 2TB M.2 NVMe Gen4", searchQuery: "Lexar NM790 2TB", spec: "NVMe Gen4 • 2TB • سرعت 7,400 MB/s • ارزش خرید بالا", iface: "NVMe Gen4", capLabel: "2TB", speedBucket: "پرسرعت 7GB/s", price: 59.0, watts: 6, score: 89 },
        { id: "ssd_4tb", brand: "Kingston", name: "Kingston Fury Renegade 4TB NVMe Gen4", searchQuery: "Fury Renegade 4TB", spec: "NVMe Gen4 • 4TB • سرعت 7,300 MB/s", iface: "NVMe Gen4", capLabel: "4TB", speedBucket: "پرسرعت 7GB/s", price: 124.1, watts: 10, score: 100 },
        { id: "ssd_990_4tb", brand: "Samsung", name: "Samsung 990 PRO 4TB M.2 NVMe Gen4", searchQuery: "Samsung 990 PRO 4TB", spec: "NVMe Gen4 • 4TB • سرعت 7,450 MB/s • سنگین‌کار", iface: "NVMe Gen4", capLabel: "4TB", speedBucket: "پرسرعت 7GB/s", price: 165.0, watts: 9, score: 100 },
        { id: "ssd_sata_evo_1tb", brand: "Samsung", name: "Samsung 870 EVO 1TB 2.5\" SATA III", searchQuery: "Samsung 870 EVO 1TB", spec: "SATA 2.5\" داخلی • 1TB • سرعت 560 MB/s بادوام", iface: "SATA 2.5\"", capLabel: "1TB", speedBucket: "استاندارد / آرشیو", price: 34.0, watts: 4, score: 66 },
        { id: "ssd_sata_evo_2tb", brand: "Samsung", name: "Samsung 870 EVO 2TB 2.5\" SATA III", searchQuery: "Samsung 870 EVO 2TB", spec: "SATA 2.5\" داخلی • 2TB • سرعت 560 MB/s", iface: "SATA 2.5\"", capLabel: "2TB", speedBucket: "استاندارد / آرشیو", price: 68.0, watts: 4, score: 72 },
        { id: "ssd_sata_mx_4tb", brand: "Crucial", name: "Crucial MX500 4TB 2.5\" SATA III", searchQuery: "Crucial MX500 4TB", spec: "SATA 2.5\" داخلی • 4TB • آرشیو سریع بی‌صدا", iface: "SATA 2.5\"", capLabel: "4TB", speedBucket: "استاندارد / آرشیو", price: 112.0, watts: 5, score: 76 },
        { id: "hdd_wd_4tb", brand: "WD", name: "WD Black Performance 4TB 3.5\" HDD", searchQuery: "WD Black 4TB", spec: "HDD 3.5\" داخلی • 4TB • 7200RPM آرشیو پروژه", iface: "HDD 3.5\"", capLabel: "4TB", speedBucket: "استاندارد / آرشیو", price: 46.0, watts: 9, score: 60 },
        { id: "hdd_seagate_8tb", brand: "Seagate", name: "Seagate IronWolf / BarraCuda 8TB HDD", searchQuery: "Seagate 8TB HDD", spec: "HDD 3.5\" داخلی • 8TB • آرشیو عظیم ویدیو و دیتاست", iface: "HDD 3.5\"", capLabel: "8TB", speedBucket: "استاندارد / آرشیو", price: 78.0, watts: 10, score: 64 },
        { id: "ext_adata_1tb", brand: "ADATA", name: "ADATA SE880 1TB External USB-C", searchQuery: "ADATA SE880 1TB", spec: "اکسترنال USB 3.2 • 1TB • سرعت 2,000 MB/s", iface: "اکسترنال USB-C", capLabel: "1TB", speedBucket: "سریع 2-5GB/s", price: 32.0, watts: 5, score: 74 },
        { id: "ext_sam_t9_2tb", brand: "Samsung", name: "Samsung T9 Portable 2TB USB-C SSD", searchQuery: "Samsung T9 2TB", spec: "اکسترنال USB 3.2 Gen2x2 • 2TB • سرعت 2,000 MB/s", iface: "اکسترنال USB-C", capLabel: "2TB", speedBucket: "سریع 2-5GB/s", price: 82.0, watts: 5, score: 82 },
        { id: "ext_sandisk_4tb", brand: "SanDisk", name: "SanDisk Extreme PRO 4TB External SSD", searchQuery: "SanDisk Extreme PRO 4TB", spec: "اکسترنال مقاوم IP65 • 4TB • سرعت 2,000 MB/s", iface: "اکسترنال USB-C", capLabel: "4TB", speedBucket: "سریع 2-5GB/s", price: 138.0, watts: 5, score: 86 },
      ],
    },
    cooler: {
      label: "خنک‌کننده (Cooler)",
      icon: "❄️",
      filters: [
        { key: "cTypeLabel", label: "نوع کولر", opts: ["واترکولر 360mm", "واترکولر 240mm", "ایرکولر"] },
        { key: "brand", label: "برند", opts: ["ASUS ROG", "NZXT", "Lian Li", "Corsair", "MSI", "Arctic", "DeepCool", "Noctua", "Cooler Master", "Fater"] },
      ],
      items: [
        { id: "cool_air_cm", brand: "Cooler Master", name: "Cooler Master Hyper 212 Halo Air", searchQuery: "Hyper 212 Halo", spec: "ایرکولر • ارتفاع 154mm • ظرفیت 220W", type: "air", cTypeLabel: "ایرکولر", heightMm: 154, radMm: 0, capacityW: 220, price: 8.9, watts: 6, tempOffset: 7 },
        { id: "cool_air_pa120", brand: "Fater", name: "Thermalright / Fater Dual-Tower 120 ARGB", searchQuery: "خنک کننده بادی Dual Tower", spec: "ایرکولر دوبرجه • ارتفاع 157mm • ظرفیت 260W", type: "air", cTypeLabel: "ایرکولر", heightMm: 157, radMm: 0, capacityW: 260, price: 14.5, watts: 8, tempOffset: 3 },
        { id: "cool_air_pro", brand: "Cooler Master", name: "Cooler Master MA824 Stealth Dual-Tower", searchQuery: "Cooler Master MA824", spec: "ایرکولر دوبرجه • ارتفاع 166mm • ظرفیت 280W", type: "air", cTypeLabel: "ایرکولر", heightMm: 166, radMm: 0, capacityW: 280, price: 20.8, watts: 9, tempOffset: 2 },
        { id: "cool_air_noctua", brand: "Noctua", name: "Noctua NH-D15 G2 chromax.black", searchQuery: "Noctua NH-D15", spec: "ایرکولر مرجع بی‌صدا • ارتفاع 168mm • ظرفیت 300W", type: "air", cTypeLabel: "ایرکولر", heightMm: 168, radMm: 0, capacityW: 300, price: 54.0, watts: 9, tempOffset: -1 },
        { id: "cool_aio_fater240", brand: "Fater", name: "Fater FC-240 ARGB Liquid Cooler", searchQuery: "واتر کولر 240 فاطر", spec: "واترکولر 240mm • ظرفیت 270W • اقتصادی", type: "aio", cTypeLabel: "واترکولر 240mm", heightMm: 54, radMm: 240, capacityW: 270, price: 22.0, watts: 12, tempOffset: -1 },
        { id: "cool_aio_240_cor", brand: "Corsair", name: "Corsair iCUE H100i ELITE LCD 240mm", searchQuery: "Corsair H100i Elite 240", spec: "واترکولر 240mm • نمایشگر LCD • ظرفیت 280W", type: "aio", cTypeLabel: "واترکولر 240mm", heightMm: 60, radMm: 240, capacityW: 280, price: 70.9, watts: 14, tempOffset: -2 },
        { id: "cool_aio_240_nzxt", brand: "NZXT", name: "NZXT Kraken 240 RGB LCD", searchQuery: "NZXT Kraken 240", spec: "واترکولر 240mm • نمایشگر LCD • ظرفیت 290W", type: "aio", cTypeLabel: "واترکولر 240mm", heightMm: 58, radMm: 240, capacityW: 290, price: 58.0, watts: 14, tempOffset: -3 },
        { id: "cool_aio_360_arctic", brand: "Arctic", name: "Arctic Liquid Freezer III 360 A-RGB", searchQuery: "Liquid Freezer III 360", spec: "واترکولر 360mm رادیاتور ضخیم • فن VRM • 360W", type: "aio", cTypeLabel: "واترکولر 360mm", heightMm: 66, radMm: 360, capacityW: 360, price: 46.0, watts: 18, tempOffset: -9 },
        { id: "cool_aio_360_dc", brand: "DeepCool", name: "DeepCool LT720 / MYSTIQUE 360 LCD", searchQuery: "DeepCool LT720 360", spec: "واترکولر 360mm • بلاک آینه‌ای/LCD • 330W", type: "aio", cTypeLabel: "واترکولر 360mm", heightMm: 60, radMm: 360, capacityW: 330, price: 52.0, watts: 17, tempOffset: -7 },
        { id: "cool_aio_360_lian", brand: "Lian Li", name: "Lian Li HydroShift LCD 360TL", searchQuery: "Lian Li HydroShift 360", spec: "واترکولر 360mm لوله مخفی • فن‌های TL • 350W", type: "aio", cTypeLabel: "واترکولر 360mm", heightMm: 62, radMm: 360, capacityW: 350, price: 89.0, watts: 20, tempOffset: -9 },
        { id: "cool_aio_360_msi", brand: "MSI", name: "MSI MEG CORELIQUID S360 LCD", searchQuery: "MSI CORELIQUID 360", spec: "واترکولر 360mm • Mystic Light • ظرفیت 340W", type: "aio", cTypeLabel: "واترکولر 360mm", heightMm: 62, radMm: 360, capacityW: 340, price: 47.6, watts: 18, tempOffset: -7 },
        { id: "cool_aio_360_nzxt", brand: "NZXT", name: "NZXT Kraken Elite 360 RGB LCD", searchQuery: "NZXT Kraken Elite 360", spec: "واترکولر 360mm با LCD • ظرفیت 340W", type: "aio", cTypeLabel: "واترکولر 360mm", heightMm: 60, radMm: 360, capacityW: 340, price: 143.0, watts: 18, tempOffset: -7 },
        { id: "cool_aio_360_rog", brand: "ASUS ROG", name: "ASUS ROG Ryujin III 360 ARGB LCD", searchQuery: "ROG Ryujin III 360", spec: "واترکولر 360mm پرچمدار • Aura Sync • 360W", type: "aio", cTypeLabel: "واترکولر 360mm", heightMm: 65, radMm: 360, capacityW: 360, price: 97.2, watts: 22, tempOffset: -10 },
      ],
    },
    psu: {
      label: "منبع تغذیه (PSU)",
      icon: "🔋",
      filters: [
        { key: "wattBucket", label: "توان خروجی", opts: ["650-750W", "800-850W", "1000-1050W", "1200-1600W"] },
        { key: "brand", label: "برند", opts: ["ASUS ROG", "Corsair", "MSI", "Cooler Master", "Green", "Fater"] },
      ],
      items: [
        { id: "psu_650", brand: "Corsair", name: "Corsair RM650 80+ Gold", searchQuery: "پاور Corsair 650W", spec: "650W • تمام‌ماژولار", wattBucket: "650-750W", capacity: 650, price: 32.6, watts: 0 },
        { id: "psu_750", brand: "Corsair", name: "Corsair RM750e ATX 3.0 Gold", searchQuery: "Corsair RM750", spec: "750W • کابل PCIe 5.0", wattBucket: "650-750W", capacity: 750, price: 25.0, watts: 0 },
        { id: "psu_green_800", brand: "Green", name: "Green GP800B-HP EVO Overclocking", searchQuery: "پاور گرین 800 وات", spec: "800W • 80+ Gold نیمه‌ماژولار • گارانتی گرین", wattBucket: "800-850W", capacity: 800, price: 22.0, watts: 0 },
        { id: "psu_fater_850", brand: "Fater", name: "Fater VS-850W 80+ Gold ATX 3.0", searchQuery: "پاور 850 فاطر", spec: "850W • تمام‌ماژولار + 12VHPWR", wattBucket: "800-850W", capacity: 850, price: 24.5, watts: 0 },
        { id: "psu_cm_850", brand: "Cooler Master", name: "Cooler Master V850 Gold V2 ATX 3.0", searchQuery: "Cooler Master 850W Gold", spec: "850W • 80+ Gold تمام‌ماژولار PCIe 5.0", wattBucket: "800-850W", capacity: 850, price: 34.0, watts: 0 },
        { id: "psu_850", brand: "MSI", name: "MSI MPG A850G PCIE5 Gold", searchQuery: "MSI A850G", spec: "850W • تمام‌ماژولار ATX 3.0", wattBucket: "800-850W", capacity: 850, price: 30.1, watts: 0 },
        { id: "psu_1000", brand: "Corsair", name: "Corsair RM1000x SHIFT ATX 3.0", searchQuery: "Corsair RM1000", spec: "1000W • 80+ Gold پرچمدار", wattBucket: "1000-1050W", capacity: 1000, price: 60.0, watts: 0 },
        { id: "psu_green_1050", brand: "Green", name: "Green GP1050B-OCDG 80+ Platinum", searchQuery: "پاور گرین 1050 وات", spec: "1050W • پلاتینیوم تمام‌ماژولار ایرانی", wattBucket: "1000-1050W", capacity: 1050, price: 39.0, watts: 0 },
        { id: "psu_1200", brand: "ASUS ROG", name: "ASUS ROG Thor 1200W Platinum II", searchQuery: "ROG Thor 1200W", spec: "1200W • 80+ Platinum با OLED", wattBucket: "1200-1600W", capacity: 1200, price: 107.9, watts: 0 },
        { id: "psu_msi_1300", brand: "MSI", name: "MSI MEG Ai1300P PCIe 5 Platinum", searchQuery: "MSI Ai1300P", spec: "1300W • پلاتینیوم هوشمند + دو 12VHPWR", wattBucket: "1200-1600W", capacity: 1300, price: 118.0, watts: 0 },
        { id: "psu_cor_1500", brand: "Corsair", name: "Corsair HX1500i Platinum ATX 3.1", searchQuery: "Corsair HX1500i", spec: "1500W • 80+ Platinum مخصوص Dual-GPU / 5090", wattBucket: "1200-1600W", capacity: 1500, price: 129.0, watts: 0 },
      ],
    },
    case: {
      label: "قاب کیس (Case)",
      icon: "🖥️",
      filters: [
        { key: "archName", label: "سبک و معماری", opts: ["دوال‌چمبر شیشه‌ای", "میدتاور مش", "فول‌تاور مش", "فشرده SFF", "اوپن‌فریم"] },
        { key: "brand", label: "برند", opts: ["ASUS ROG", "ASUS", "Lian Li", "Corsair", "NZXT", "Hyte", "Fractal", "DeepCool", "Cooler Master", "Cougar", "Fater", "Green"] },
      ],
      items: [
        { id: "case_fater_760", brand: "Fater", name: "Fater FG-760M MESH ARGB", searchQuery: "کیس فاطر FG-760", spec: "میدتاور مش • 4 فن ARGB + شیشه سکوریت • GPU تا 360mm", arch: "mesh-mid", archName: "میدتاور مش", archLabel: "AIRFLOW MID-TOWER", intakeFans: 3, exhaustFans: 2, maxGpuMm: 360, maxCoolerMm: 165, maxRadMm: 360, price: 11.5, watts: 10 },
        { id: "case_green_striker", brand: "Green", name: "Green Striker ARGB Full-Tower", searchQuery: "کیس گرین Striker", spec: "فول‌تاور مش • 4 فن ARGB + کنترلر • GPU تا 400mm", arch: "mesh-tower", archName: "فول‌تاور مش", archLabel: "MESH FULL-TOWER", intakeFans: 3, exhaustFans: 3, maxGpuMm: 400, maxCoolerMm: 175, maxRadMm: 360, price: 16.5, watts: 12 },
        { id: "case_deepcool_ch560", brand: "DeepCool", name: "DeepCool CH560 Digital Mesh", searchQuery: "DeepCool CH560 Digital", spec: "میدتاور مش + نمایشگر دما • GPU تا 380mm", arch: "mesh-mid", archName: "میدتاور مش", archLabel: "DIGITAL MESH TOWER", intakeFans: 3, exhaustFans: 2, maxGpuMm: 380, maxCoolerMm: 175, maxRadMm: 360, price: 29.0, watts: 12 },
        { id: "case_4000d", brand: "Corsair", name: "Corsair 4000D Airflow", searchQuery: "Corsair 4000D Airflow", spec: "میدتاور مش • 3x120 جلو + 2x سقف (رادیاتور 240mm) • GPU تا 360mm", arch: "mesh-mid", archName: "میدتاور مش", archLabel: "AIRFLOW MID-TOWER", intakeFans: 3, exhaustFans: 3, maxGpuMm: 360, maxCoolerMm: 170, maxRadMm: 240, price: 41.9, watts: 12 },
        { id: "case_fractal_north", brand: "Fractal", name: "Fractal Design North XL Charcoal Mesh", searchQuery: "Fractal North XL", spec: "فول‌تاور چوب گردو و مش • GPU تا 413mm", arch: "mesh-tower", archName: "فول‌تاور مش", archLabel: "WALNUT MESH XL", intakeFans: 3, exhaustFans: 3, maxGpuMm: 413, maxCoolerMm: 185, maxRadMm: 360, price: 62.0, watts: 12 },
        { id: "case_tuf_gt502", brand: "ASUS", name: "ASUS TUF Gaming GT502 Dual-Chamber", searchQuery: "ASUS GT502", spec: "دوال‌چمبر شیشه‌ای با دسته حمل • GPU تا 400mm", arch: "dual-chamber", archName: "دوال‌چمبر شیشه‌ای", archLabel: "DUAL-CHAMBER GLASS", intakeFans: 6, exhaustFans: 4, maxGpuMm: 400, maxCoolerMm: 163, maxRadMm: 360, price: 54.0, watts: 16 },
        { id: "case_o11", brand: "Lian Li", name: "Lian Li O11 Dynamic EVO", searchQuery: "Lian Li O11 Dynamic EVO", spec: "دوال‌چمبر شیشه‌ای • 3x بغل + 3x کف + 3x سقف • GPU تا 422mm", arch: "dual-chamber", archName: "دوال‌چمبر شیشه‌ای", archLabel: "DUAL-CHAMBER GLASS", intakeFans: 6, exhaustFans: 4, maxGpuMm: 422, maxCoolerMm: 167, maxRadMm: 360, price: 60.9, watts: 18 },
        { id: "case_o11_vision", brand: "Lian Li", name: "Lian Li O11 Vision Compact", searchQuery: "Lian Li O11 Vision", spec: "دوال‌چمبر ۳ طرف شیشه پانوراما • GPU تا 408mm", arch: "dual-chamber", archName: "دوال‌چمبر شیشه‌ای", archLabel: "PANORAMIC GLASS", intakeFans: 6, exhaustFans: 2, maxGpuMm: 408, maxCoolerMm: 167, maxRadMm: 360, price: 52.0, watts: 16 },
        { id: "case_nzxt_h6", brand: "NZXT", name: "NZXT H6 Flow RGB Dual-Chamber", searchQuery: "NZXT H6 Flow", spec: "دوال‌چمبر زاویه‌دار • 3x120 + 2x140 کف • GPU تا 365mm", arch: "dual-chamber", archName: "دوال‌چمبر شیشه‌ای", archLabel: "ANGLED DUAL-CHAMBER", intakeFans: 5, exhaustFans: 3, maxGpuMm: 365, maxCoolerMm: 163, maxRadMm: 360, price: 46.0, watts: 14 },
        { id: "case_nzxt_h9", brand: "NZXT", name: "NZXT H9 Flow / Elite Dual-Chamber", searchQuery: "NZXT H9", spec: "دوال‌چمبر بزرگ • GPU تا 435mm • رادیاتور 360mm", arch: "dual-chamber", archName: "دوال‌چمبر شیشه‌ای", archLabel: "DUAL-CHAMBER GLASS", intakeFans: 6, exhaustFans: 4, maxGpuMm: 435, maxCoolerMm: 165, maxRadMm: 360, price: 68.0, watts: 16 },
        { id: "case_cor_6500x", brand: "Corsair", name: "Corsair 6500X Dual-Chamber iCUE LINK", searchQuery: "Corsair 6500X", spec: "دوال‌چمبر پشتیبانی مادربرد Back-Connect • GPU تا 400mm", arch: "dual-chamber", archName: "دوال‌چمبر شیشه‌ای", archLabel: "BACK-CONNECT GLASS", intakeFans: 6, exhaustFans: 4, maxGpuMm: 400, maxCoolerMm: 190, maxRadMm: 360, price: 72.0, watts: 16 },
        { id: "case_hyte_y70", brand: "Hyte", name: "HYTE Y70 Touch Infinite Showcase", searchQuery: "HYTE Y70", spec: "دوال‌چمبر لوکس + نمایشگر لمسی 4K گوشه • GPU تا 422mm", arch: "dual-chamber", archName: "دوال‌چمبر شیشه‌ای", archLabel: "Y70 TOUCH SHOWCASE", intakeFans: 6, exhaustFans: 4, maxGpuMm: 422, maxCoolerMm: 180, maxRadMm: 360, price: 118.0, watts: 24 },
        { id: "case_ap201", brand: "ASUS", name: "ASUS Prime AP201 Mesh SFF", searchQuery: "ASUS AP201", spec: "فشرده mATX مش • 2x کف + 3x سقف (360mm) • GPU تا 338mm", arch: "compact-sff", archName: "فشرده SFF", archLabel: "MATX MESH SFF", intakeFans: 2, exhaustFans: 3, maxGpuMm: 338, maxCoolerMm: 170, maxRadMm: 360, price: 24.5, watts: 8 },
        { id: "case_nr200p", brand: "Cooler Master", name: "Cooler Master NR200P Max", searchQuery: "Cooler Master NR200P", spec: "فشرده SFF دودکشی • 2x کف + 2x سقف (280mm) • GPU تا 336mm", arch: "compact-sff", archName: "فشرده SFF", archLabel: "COMPACT SFF CHIMNEY", intakeFans: 2, exhaustFans: 3, maxGpuMm: 336, maxCoolerMm: 155, maxRadMm: 280, price: 111.2, watts: 10 },
        { id: "case_hyperion", brand: "ASUS ROG", name: "ASUS ROG Hyperion GR701", searchQuery: "ROG Hyperion GR701", spec: "فول‌تاور مش پرچمدار • 3x140 جلو + 3x سقف + 1x پشت • GPU تا 460mm", arch: "mesh-tower", archName: "فول‌تاور مش", archLabel: "MESH FULL-TOWER", intakeFans: 3, exhaustFans: 4, maxGpuMm: 460, maxCoolerMm: 190, maxRadMm: 360, price: 117.3, watts: 16 },
        { id: "case_conquer2", brand: "Cougar", name: "Cougar Conquer 2 Showcase", searchQuery: "Cougar Conquer 2", spec: "فریم باز فضایی (Open-Frame) • 2x جلو + 3x سقف • GPU تا 400mm", arch: "open-showcase", archName: "اوپن‌فریم", archLabel: "OPEN-FRAME AEROSPACE", intakeFans: 2, exhaustFans: 3, maxGpuMm: 400, maxCoolerMm: 175, maxRadMm: 360, price: 185.5, watts: 14 },
      ],
    },
  };

  const PERIPH_CATS = {
    monitor: {
      label: "مانیتور",
      icon: "🖥️",
      filters: [
        { key: "res", label: "رزولوشن", opts: ["1080p", "1440p", "UWQHD", "4K"] },
        { key: "hz", label: "نرخ نوسازی", opts: ["60-144Hz", "165-180Hz", "240Hz", "360Hz+"] },
        { key: "panel", label: "نوع پنل", opts: ["QD-OLED", "WOLED", "Fast IPS", "Mini-LED", "VA"] },
        { key: "sizeInch", label: "سایز صفحه", opts: ["24-25\"", "27\"", "32-34\"", "49\""] },
        { key: "use", label: "کاربری", opts: ["گیمینگ رقابتی", "گیمینگ 4K و HDR", "طراحی و تدوین رنگ", "برنامه‌نویسی و اداری"] },
        { key: "connSpec", label: "درگاه و قابلیت", opts: ["HDMI 2.1 + USB-C", "DisplayPort + KVM", "استاندارد"] },
      ],
    },
    keyboard: {
      label: "کیبورد",
      icon: "⌨️",
      filters: [
        { key: "size", label: "ابعاد", opts: ["Full 100%", "TKL 80%", "75%", "65%", "60%"] },
        { key: "sw", label: "فناوری سوئیچ", opts: ["Magnetic Hall-Effect", "Optical", "Mechanical Linear", "Mechanical Tactile", "Low-Profile"] },
        { key: "conn", label: "اتصال", opts: ["Wireless Tri-Mode", "Wired سیمی"] },
        { key: "mount", label: "بدنه و ساختار", opts: ["آلومینیوم CNC + Gasket", "Gasket Hot-Swap", "استاندارد گیمینگ"] },
        { key: "use", label: "کاربری", opts: ["Esports Rapid Trigger", "تایپ و برنامه‌نویسی", "گیمینگ و همه‌کاره"] },
      ],
    },
    mouse: {
      label: "ماوس",
      icon: "🖱️",
      filters: [
        { key: "use", label: "کاربری", opts: ["FPS رقابتی", "همه‌کاره و گیمینگ", "ارگونومیک و اداری", "MMO و ماکرو"] },
        { key: "dpi", label: "حسگر و DPI", opts: ["تا 18K DPI", "25K-26K DPI", "30K-36K+ DPI"] },
        { key: "polling", label: "نرخ پولینگ", opts: ["1000Hz", "4000Hz", "8000Hz"] },
        { key: "wt", label: "وزن", opts: ["فوق‌سبک <60g", "متعادل 60-85g", "ارگونومیک >85g"] },
        { key: "conn", label: "اتصال", opts: ["Wireless 2.4GHz", "Tri-Mode Wireless", "Wired سیمی"] },
      ],
    },
    headset: {
      label: "هدست و صدا",
      icon: "🎧",
      filters: [
        { key: "aType", label: "نوع تجهیز", opts: ["هدست گیمینگ بی‌سیم", "هدفون استودیویی", "میکروفون و اسپیکر"] },
        { key: "conn", label: "اتصال", opts: ["Wireless Tri-Mode", "Studio Wired", "USB-C / XLR"] },
        { key: "driver", label: "درایور صدا", opts: ["Planar Magnetic", "Graphene / Hi-Res", "داینامیک استاندارد"] },
        { key: "feat", label: "قابلیت کلیدی", opts: ["Active ANC", "میکروفون حذف نویز", "Open-Back استودیو"] },
      ],
    },
    desk: {
      label: "میز، صندلی و نورپردازی",
      icon: "💡",
      filters: [
        { key: "dtype", label: "نوع تجهیز", opts: ["صندلی ارگونومیک", "میز گیمینگ / برقی", "نورپردازی و استریم", "بازوی مانیتور", "ماوس‌پد RGB"] },
        { key: "use", label: "کاربری", opts: ["ارگونومی و سلامت", "استریم و تولید محتوا", "نورپردازی و ستاپ"] },
        { key: "eco", label: "هماهنگی", opts: ["Aura / iCUE / Chroma", "مستقل / مکانیکی"] },
      ],
    },
  };

  const PERIPHERALS_LIST = [
    // --- Monitors (16) ---
    { id: "mon_rog_32oled", cat: "monitor", brand: "ASUS ROG", name: 'ASUS ROG Swift PG32UCDM (32")', searchQuery: "ROG Swift PG32UCDM", spec: "4K QD-OLED • 240Hz • 0.03ms • USB-C 90W + KVM", res: "4K", hz: "240Hz", panel: "QD-OLED", sizeInch: "32-34\"", use: "گیمینگ 4K و HDR", connSpec: "HDMI 2.1 + USB-C", price: 751.3 },
    { id: "mon_rog_27ips", cat: "monitor", brand: "ASUS ROG", name: 'ASUS ROG Strix XG27ACS (27")', searchQuery: "ROG Strix XG27ACS", spec: "1440p Fast IPS • 180Hz • 1ms • USB-C Display", res: "1440p", hz: "165-180Hz", panel: "Fast IPS", sizeInch: "27\"", use: "گیمینگ رقابتی", connSpec: "HDMI 2.1 + USB-C", price: 160.2 },
    { id: "mon_rog_360", cat: "monitor", brand: "ASUS ROG", name: 'ASUS ROG Swift PG27AQN (27")', searchQuery: "ROG Swift PG27AQN", spec: "1440p Ultrafast IPS • 360Hz • NVIDIA Reflex", res: "1440p", hz: "360Hz+", panel: "Fast IPS", sizeInch: "27\"", use: "گیمینگ رقابتی", connSpec: "DisplayPort + KVM", price: 297.2 },
    { id: "mon_lg_27oled", cat: "monitor", brand: "LG", name: 'LG UltraGear 27GS95QE (27")', searchQuery: "LG UltraGear 27GS95QE", spec: "1440p WOLED • 240Hz • 0.03ms • ضد انعکاس", res: "1440p", hz: "240Hz", panel: "WOLED", sizeInch: "27\"", use: "گیمینگ رقابتی", connSpec: "HDMI 2.1 + USB-C", price: 260.0 },
    { id: "mon_lg_32ips", cat: "monitor", brand: "LG", name: 'LG UltraGear 32GR93U (32")', searchQuery: "LG 32GR93U", spec: "4K Fast IPS • 144Hz • HDMI 2.1 • DCI-P3 95%", res: "4K", hz: "60-144Hz", panel: "Fast IPS", sizeInch: "32-34\"", use: "گیمینگ 4K و HDR", connSpec: "HDMI 2.1 + USB-C", price: 222.8 },
    { id: "mon_sam_g8", cat: "monitor", brand: "Samsung", name: 'Samsung Odyssey OLED G8 G80SD (32")', searchQuery: "Samsung Odyssey OLED G8 32", spec: "4K QD-OLED • 240Hz • روکش Glare-Free", res: "4K", hz: "240Hz", panel: "QD-OLED", sizeInch: "32-34\"", use: "گیمینگ 4K و HDR", connSpec: "HDMI 2.1 + USB-C", price: 427.4 },
    { id: "mon_sam_g9_49", cat: "monitor", brand: "Samsung", name: 'Samsung Odyssey OLED G9 (49" DQHD)', searchQuery: "Samsung Odyssey OLED G9", spec: "49 اینچ 32:9 سوپراولترواید • QD-OLED • 240Hz", res: "UWQHD", hz: "240Hz", panel: "QD-OLED", sizeInch: "49\"", use: "گیمینگ 4K و HDR", connSpec: "DisplayPort + KVM", price: 465.0 },
    { id: "mon_sam_g7", cat: "monitor", brand: "Samsung", name: 'Samsung Odyssey G7 (27" Curved)', searchQuery: "Samsung Odyssey G7 27", spec: "1440p VA خمیده 1000R • 240Hz • G-Sync", res: "1440p", hz: "240Hz", panel: "VA", sizeInch: "27\"", use: "گیمینگ رقابتی", connSpec: "DisplayPort + KVM", price: 159.6 },
    { id: "mon_aw_34oled", cat: "monitor", brand: "Alienware", name: 'Alienware AW3423DWF (34" UWQHD)', searchQuery: "Alienware AW3423DWF", spec: "34 اینچ 21:9 • QD-OLED • 165Hz • طراحی + گیم", res: "UWQHD", hz: "165-180Hz", panel: "QD-OLED", sizeInch: "32-34\"", use: "گیمینگ 4K و HDR", connSpec: "DisplayPort + KVM", price: 295.0 },
    { id: "mon_msi_oled", cat: "monitor", brand: "MSI", name: 'MSI MPG 321URX QD-OLED (32")', searchQuery: "MSI MPG 321URX", spec: "4K QD-OLED • 240Hz • KVM Switch + USB-C 90W", res: "4K", hz: "240Hz", panel: "QD-OLED", sizeInch: "32-34\"", use: "گیمینگ 4K و HDR", connSpec: "DisplayPort + KVM", price: 365.0 },
    { id: "mon_msi_miniled", cat: "monitor", brand: "MSI", name: 'MSI MAG 274UPF E2 / Mini-LED 4K', searchQuery: "MSI MAG 274UPF", spec: "4K Fast IPS • 160Hz • 27 اینچ فشرده دقیق", res: "4K", hz: "165-180Hz", panel: "Mini-LED", sizeInch: "27\"", use: "طراحی و تدوین رنگ", connSpec: "HDMI 2.1 + USB-C", price: 175.0 },
    { id: "mon_benq_360", cat: "monitor", brand: "BenQ", name: 'BenQ ZOWIE XL2566K / XL2586X (24.5")', searchQuery: "BenQ ZOWIE XL2566K", spec: "1080p Esports • 360Hz-540Hz • DyAc+ / DyAc 2", res: "1080p", hz: "360Hz+", panel: "Fast IPS", sizeInch: "24-25\"", use: "گیمینگ رقابتی", connSpec: "استاندارد", price: 241.1 },
    { id: "mon_giga_fo32u2", cat: "monitor", brand: "Gigabyte", name: 'Gigabyte AORUS FO32U2P (32" DP 2.1)', searchQuery: "AORUS FO32U2P", spec: "4K QD-OLED • 240Hz • DisplayPort 2.1 UHBR20", res: "4K", hz: "240Hz", panel: "QD-OLED", sizeInch: "32-34\"", use: "گیمینگ 4K و HDR", connSpec: "HDMI 2.1 + USB-C", price: 435.0 },
    { id: "mon_dell_u2723", cat: "monitor", brand: "Dell", name: 'Dell UltraSharp U2723QE / U3223QE', searchQuery: "Dell UltraSharp U2723QE", spec: "4K IPS Black • 60Hz • کالیبره رنگ + هاب USB-C 90W", res: "4K", hz: "60-144Hz", panel: "Fast IPS", sizeInch: "27\"", use: "طراحی و تدوین رنگ", connSpec: "DisplayPort + KVM", price: 192.0 },
    { id: "mon_fater_27", cat: "monitor", brand: "Fater", name: 'Fater FM-2765G (27" QHD 180Hz)', searchQuery: "مانیتور گیمینگ 27 فاطر", spec: "1440p IPS • 180Hz • اقتصادی گارانتی داخل", res: "1440p", hz: "165-180Hz", panel: "Fast IPS", sizeInch: "27\"", use: "گیمینگ رقابتی", connSpec: "استاندارد", price: 48.0 },
    { id: "mon_msi_1080", cat: "monitor", brand: "MSI", name: 'MSI G244F E2 (24")', searchQuery: "MSI G244F", spec: "1080p Rapid IPS • 180Hz • 1ms", res: "1080p", hz: "165-180Hz", panel: "Fast IPS", sizeInch: "24-25\"", use: "برنامه‌نویسی و اداری", connSpec: "استاندارد", price: 80.9 },

    // --- Keyboards (14) ---
    { id: "kb_wooting_80he", cat: "keyboard", brand: "Wooting", name: "Wooting 80HE Rapid Trigger (80%)", searchQuery: "Wooting 80HE", spec: "80% TKL • سوئیچ مگنتی Lekker • 8000Hz Rapid Trigger", size: "TKL 80%", sw: "Magnetic Hall-Effect", conn: "Wired سیمی", mount: "Gasket Hot-Swap", use: "Esports Rapid Trigger", price: 86.0 },
    { id: "kb_wooting_60he", cat: "keyboard", brand: "Wooting", name: "Wooting 60HE+ Rapid Trigger (60%)", searchQuery: "Wooting 60HE", spec: "60% • مرجع Esports و والورانت • Hall-Effect", size: "60%", sw: "Magnetic Hall-Effect", conn: "Wired سیمی", mount: "استاندارد گیمینگ", use: "Esports Rapid Trigger", price: 78.0 },
    { id: "kb_rog_azoth", cat: "keyboard", brand: "ASUS ROG", name: "ASUS ROG Azoth 75% OLED", searchQuery: "ASUS ROG Azoth", spec: "75% • گسکت‌مونت + نمایشگر OLED + هات‌سواپ", size: "75%", sw: "Mechanical Linear", conn: "Wireless Tri-Mode", mount: "آلومینیوم CNC + Gasket", use: "گیمینگ و همه‌کاره", price: 68.0 },
    { id: "kb_rog_azoth_ext", cat: "keyboard", brand: "ASUS ROG", name: "ASUS ROG Azoth Extreme Carbon/Alu", searchQuery: "ROG Azoth Extreme", spec: "75% • شاسی CNC کامل + فیبرکربن • Wireless 8K", size: "75%", sw: "Mechanical Linear", conn: "Wireless Tri-Mode", mount: "آلومینیوم CNC + Gasket", use: "تایپ و برنامه‌نویسی", price: 148.0 },
    { id: "kb_rog_scope", cat: "keyboard", brand: "ASUS ROG", name: "ASUS ROG Strix Scope II 96 Wireless", searchQuery: "ROG Scope II 96", spec: "Full-Size فشرده (96%) • سوئیچ NX • نام‌پد دار", size: "Full 100%", sw: "Optical", conn: "Wireless Tri-Mode", mount: "استاندارد گیمینگ", use: "گیمینگ و همه‌کاره", price: 47.7 },
    { id: "kb_logi_g915", cat: "keyboard", brand: "Logitech G", name: "Logitech G915 X LIGHTSPEED TKL", searchQuery: "Logitech G915 TKL", spec: "TKL 80% • کم‌ارتفاع Low-Profile • Tri-Mode", size: "TKL 80%", sw: "Low-Profile", conn: "Wireless Tri-Mode", mount: "آلومینیوم CNC + Gasket", use: "تایپ و برنامه‌نویسی", price: 49.3 },
    { id: "kb_razer_hunts", cat: "keyboard", brand: "Razer", name: "Razer Huntsman V3 Pro TKL", searchQuery: "Razer Huntsman V3 Pro TKL", spec: "TKL 80% • اپتیکال آنالوگ Rapid Trigger", size: "TKL 80%", sw: "Optical", conn: "Wired سیمی", mount: "استاندارد گیمینگ", use: "Esports Rapid Trigger", price: 61.1 },
    { id: "kb_razer_bw_pro", cat: "keyboard", brand: "Razer", name: "Razer BlackWidow V4 Pro 75% Wireless", searchQuery: "BlackWidow V4 Pro 75", spec: "75% • OLED + گسکت + بی‌سیم 4000Hz", size: "75%", sw: "Mechanical Tactile", conn: "Wireless Tri-Mode", mount: "Gasket Hot-Swap", use: "گیمینگ و همه‌کاره", price: 94.0 },
    { id: "kb_cor_k70", cat: "keyboard", brand: "Corsair", name: "Corsair K70 MAX Magnetic MGX", searchQuery: "Corsair K70 MAX", spec: "Full 100% • مگنتی قابل تنظیم 0.4–3.6mm • 8KHz", size: "Full 100%", sw: "Magnetic Hall-Effect", conn: "Wired سیمی", mount: "استاندارد گیمینگ", use: "Esports Rapid Trigger", price: 77.7 },
    { id: "kb_ss_apex", cat: "keyboard", brand: "SteelSeries", name: "SteelSeries Apex Pro TKL Gen 3 Wireless", searchQuery: "SteelSeries Apex Pro TKL Wireless", spec: "TKL 80% • مگنتی OmniPoint 3.0 • نمایشگر OLED", size: "TKL 80%", sw: "Magnetic Hall-Effect", conn: "Wireless Tri-Mode", mount: "استاندارد گیمینگ", use: "Esports Rapid Trigger", price: 112.8 },
    { id: "kb_key_q1", cat: "keyboard", brand: "Keychron", name: "Keychron Q1 HE Magnetic CNC (75%)", searchQuery: "Keychron Q1 HE", spec: "75% • بدنه تمام‌فلزی CNC • مگنتی Gateron + بی‌سیم", size: "75%", sw: "Magnetic Hall-Effect", conn: "Wireless Tri-Mode", mount: "آلومینیوم CNC + Gasket", use: "تایپ و برنامه‌نویسی", price: 49.5 },
    { id: "kb_key_k6", cat: "keyboard", brand: "Keychron", name: "Keychron K6 Pro 65% QMK/VIA", searchQuery: "Keychron K6 Pro", spec: "65% • مکانیکی تاکتایل • سازگار مک و ویندوز", size: "65%", sw: "Mechanical Tactile", conn: "Wireless Tri-Mode", mount: "Gasket Hot-Swap", use: "تایپ و برنامه‌نویسی", price: 36.8 },
    { id: "kb_akko_5075", cat: "keyboard", brand: "Akko", name: "Akko 5075B Plus V2 Custom RGB (75%)", searchQuery: "Akko 5075B", spec: "75% • Gasket Hot-Swap • کلیدهای PBT ولوم‌دار", size: "75%", sw: "Mechanical Linear", conn: "Wireless Tri-Mode", mount: "Gasket Hot-Swap", use: "تایپ و برنامه‌نویسی", price: 34.0 },
    { id: "kb_fater_fk580", cat: "keyboard", brand: "Fater", name: "Fater FK-580M / GK-900 Mechanical Full", searchQuery: "کیبورد مکانیکی فاطر", spec: "Full 100% • سوئیچ مکانیکی + نور RGB اقتصادی", size: "Full 100%", sw: "Mechanical Linear", conn: "Wired سیمی", mount: "استاندارد گیمینگ", use: "گیمینگ و همه‌کاره", price: 9.5 },

    // --- Mice (14) ---
    { id: "ms_rog_harpe", cat: "mouse", brand: "ASUS ROG", name: "ASUS ROG Harpe Ace Aim Lab Edition", searchQuery: "ROG Harpe Ace", spec: "Wireless • وزن 54g فوق‌سبک • 36K DPI • 4K/8K Ready", use: "FPS رقابتی", dpi: "30K-36K+ DPI", polling: "4000Hz", wt: "فوق‌سبک <60g", conn: "Tri-Mode Wireless", price: 30.7 },
    { id: "ms_rog_keris2", cat: "mouse", brand: "ASUS ROG", name: "ASUS ROG Keris II Ace (54g Ergonomic)", searchQuery: "ROG Keris II Ace", spec: "Wireless ارگونومیک راست‌دست • 42K DPI • 8KHz Dongle", use: "FPS رقابتی", dpi: "30K-36K+ DPI", polling: "8000Hz", wt: "فوق‌سبک <60g", conn: "Tri-Mode Wireless", price: 48.0 },
    { id: "ms_logi_gpx2", cat: "mouse", brand: "Logitech G", name: "Logitech G Pro X Superlight 2", searchQuery: "Logitech Pro X Superlight 2", spec: "Wireless • وزن 60g • سنسور HERO 2 تا 44K DPI • 8KHz", use: "FPS رقابتی", dpi: "30K-36K+ DPI", polling: "8000Hz", wt: "فوق‌سبک <60g", conn: "Wireless 2.4GHz", price: 50.8 },
    { id: "ms_logi_g502", cat: "mouse", brand: "Logitech G", name: "Logitech G502 X Plus LIGHTSPEED RGB", searchQuery: "Logitech G502 X Plus", spec: "Wireless • 13 کلید قابل برنامه‌ریزی + اسکرول آزاد • 25K DPI", use: "MMO و ماکرو", dpi: "25K-26K DPI", polling: "1000Hz", wt: "ارگونومیک >85g", conn: "Wireless 2.4GHz", price: 40.7 },
    { id: "ms_logi_mx3s", cat: "mouse", brand: "Logitech", name: "Logitech MX Master 3S Silent Pro", searchQuery: "Logitech MX Master 3S", spec: "کار حرفه‌ای، کدنویسی و تدوین • اسکرول مگنتی MagSpeed", use: "ارگونومیک و اداری", dpi: "تا 18K DPI", polling: "1000Hz", wt: "ارگونومیک >85g", conn: "Tri-Mode Wireless", price: 32.5 },
    { id: "ms_razer_vv3", cat: "mouse", brand: "Razer", name: "Razer Viper V3 Pro 8K Wireless", searchQuery: "Razer Viper V3 Pro", spec: "Wireless • وزن 54g • Focus Pro 35K DPI • دانگل 8000Hz", use: "FPS رقابتی", dpi: "30K-36K+ DPI", polling: "8000Hz", wt: "فوق‌سبک <60g", conn: "Wireless 2.4GHz", price: 44.9 },
    { id: "ms_razer_dav3", cat: "mouse", brand: "Razer", name: "Razer DeathAdder V3 Pro ارگونومیک", searchQuery: "Razer DeathAdder V3 Pro", spec: "Wireless ارگونومیک • 63g • Focus Pro 30K DPI", use: "همه‌کاره و گیمینگ", dpi: "30K-36K+ DPI", polling: "4000Hz", wt: "متعادل 60-85g", conn: "Wireless 2.4GHz", price: 43.0 },
    { id: "ms_razer_basilisk", cat: "mouse", brand: "Razer", name: "Razer Basilisk V3 Pro 35K Chroma", searchQuery: "Razer Basilisk V3 Pro", spec: "Wireless • 11 دکمه + شارژ بی‌سیم + 35K DPI", use: "MMO و ماکرو", dpi: "30K-36K+ DPI", polling: "4000Hz", wt: "ارگونومیک >85g", conn: "Tri-Mode Wireless", price: 49.0 },
    { id: "ms_lamzu_maya", cat: "mouse", brand: "Lamzu", name: "Lamzu MAYA X 8K Cloud-Light (47g)", searchQuery: "Lamzu Maya X", spec: "Wireless • وزن 47g پر • PAW3950 30K DPI • 8000Hz", use: "FPS رقابتی", dpi: "30K-36K+ DPI", polling: "8000Hz", wt: "فوق‌سبک <60g", conn: "Wireless 2.4GHz", price: 37.5 },
    { id: "ms_pulsar_x2h", cat: "mouse", brand: "Pulsar", name: "Pulsar X2H eS / CrazyLight OLED 4K", searchQuery: "Pulsar X2H", spec: "Wireless • وزن 65g • نمایشگر تنظیم زیر بدنه • 4000Hz", use: "FPS رقابتی", dpi: "25K-26K DPI", polling: "4000Hz", wt: "متعادل 60-85g", conn: "Wireless 2.4GHz", price: 41.0 },
    { id: "ms_cor_m75", cat: "mouse", brand: "Corsair", name: "Corsair M75 AIR Wireless", searchQuery: "Corsair M75 AIR", spec: "Wireless • 60g • سنسور Marksman 26K DPI • iCUE", use: "همه‌کاره و گیمینگ", dpi: "25K-26K DPI", polling: "1000Hz", wt: "متعادل 60-85g", conn: "Tri-Mode Wireless", price: 44.3 },
    { id: "ms_ss_aerox3", cat: "mouse", brand: "SteelSeries", name: "SteelSeries Aerox 3 Wireless 2022", searchQuery: "SteelSeries Aerox 3 Wireless", spec: "Wireless مشبک سبک 68g • مقاوم آب IP54 • 18K DPI", use: "همه‌کاره و گیمینگ", dpi: "تا 18K DPI", polling: "1000Hz", wt: "متعادل 60-85g", conn: "Tri-Mode Wireless", price: 31.0 },
    { id: "ms_benq_ec2", cat: "mouse", brand: "BenQ", name: "BenQ ZOWIE EC2-C Esports", searchQuery: "ZOWIE EC2-C", spec: "Wired سیمی • 73g • سنسور 3360 دقیق بدون نیاز درایور", use: "FPS رقابتی", dpi: "تا 18K DPI", polling: "1000Hz", wt: "متعادل 60-85g", conn: "Wired سیمی", price: 29.4 },
    { id: "ms_benq_u2", cat: "mouse", brand: "BenQ", name: "BenQ ZOWIE U2 Wireless Claw-Grip", searchQuery: "ZOWIE U2 Wireless", spec: "Wireless 60g • داک گیرنده رومیزی • مخصوص Claw", use: "FPS رقابتی", dpi: "تا 18K DPI", polling: "1000Hz", wt: "فوق‌سبک <60g", conn: "Wireless 2.4GHz", price: 46.0 },

    // --- Headsets & Audio (10) ---
    { id: "hs_rog_delta", cat: "headset", brand: "ASUS ROG", name: "ASUS ROG Delta II Wireless", searchQuery: "ROG Delta II", spec: "Tri-Mode Wireless • باتری 110h • میکروفون سوپرویدبند", aType: "هدست گیمینگ بی‌سیم", conn: "Wireless Tri-Mode", driver: "Graphene / Hi-Res", feat: "میکروفون حذف نویز", price: 67.4 },
    { id: "hs_logi_prox2", cat: "headset", brand: "Logitech G", name: "Logitech G PRO X 2 LIGHTSPEED", searchQuery: "Logitech PRO X 2 LIGHTSPEED", spec: "Wireless • درایور گرافن 50mm • فوم راحت Esports", aType: "هدست گیمینگ بی‌سیم", conn: "Wireless Tri-Mode", driver: "Graphene / Hi-Res", feat: "میکروفون حذف نویز", price: 75.5 },
    { id: "hs_razer_bsv2", cat: "headset", brand: "Razer", name: "Razer BlackShark V2 Pro (2023)", searchQuery: "BlackShark V2 Pro", spec: "Wireless • میکروفون استودیویی جداشدنی • باتری 70h", aType: "هدست گیمینگ بی‌سیم", conn: "Wireless Tri-Mode", driver: "داینامیک استاندارد", feat: "میکروفون حذف نویز", price: 62.2 },
    { id: "hs_ss_nova", cat: "headset", brand: "SteelSeries", name: "SteelSeries Arctis Nova Pro Wireless", searchQuery: "Arctis Nova Pro Wireless", spec: "Wireless • Active ANC + 2 باتری تعویض‌شونده داغ", aType: "هدست گیمینگ بی‌سیم", conn: "Wireless Tri-Mode", driver: "Graphene / Hi-Res", feat: "Active ANC", price: 113.7 },
    { id: "hs_audeze_max", cat: "headset", brand: "Audeze", name: "Audeze Maxwell Planar Wireless", searchQuery: "Audeze Maxwell", spec: "Wireless • درایور 90mm Planar Magnetic • بهترین صدای گیمینگ", aType: "هدست گیمینگ بی‌سیم", conn: "Wireless Tri-Mode", driver: "Planar Magnetic", feat: "میکروفون حذف نویز", price: 115.0 },
    { id: "hs_hx_cloud3", cat: "headset", brand: "HyperX", name: "HyperX Cloud III Wireless DTS:X", searchQuery: "HyperX Cloud III Wireless", spec: "Wireless • باتری رکوردشکن 120h • فوق‌العاده راحت", aType: "هدست گیمینگ بی‌سیم", conn: "Wireless Tri-Mode", driver: "داینامیک استاندارد", feat: "میکروفون حذف نویز", price: 54.0 },
    { id: "hs_cor_virt", cat: "headset", brand: "Corsair", name: "Corsair Virtuoso PRO Open-Back", searchQuery: "Corsair Virtuoso PRO", spec: "Studio Wired • پشت‌باز گرافن 50mm • استریم و میکس", aType: "هدفون استودیویی", conn: "Studio Wired", driver: "Graphene / Hi-Res", feat: "Open-Back استودیو", price: 62.9 },
    { id: "hs_beyer_dt900", cat: "headset", brand: "Beyerdynamic", name: "Beyerdynamic DT 900 PRO X Studio", searchQuery: "Beyerdynamic DT 900 PRO X", spec: "Studio Wired 48 Ohm • ساخت آلمان • دقیق‌ترین تفکیک صدا", aType: "هدفون استودیویی", conn: "Studio Wired", driver: "Graphene / Hi-Res", feat: "Open-Back استودیو", price: 89.0 },
    { id: "hs_sony_xm5", cat: "headset", brand: "Sony", name: "Sony WH-1000XM5 Wireless ANC", searchQuery: "Sony WH-1000XM5", spec: "Bluetooth / سیمی Hi-Res • قوی‌ترین حذف نویز ANC دنیا", aType: "هدفون استودیویی", conn: "Wireless Tri-Mode", driver: "داینامیک استاندارد", feat: "Active ANC", price: 108.0 },
    { id: "hs_shure_mv7p", cat: "headset", brand: "Shure", name: "Shure MV7+ Podcast XLR / USB-C Mic", searchQuery: "Shure MV7", spec: "میکروفون حرفه‌ای پادکست و استریم + حذف نویز DSP داخلی", aType: "میکروفون و اسپیکر", conn: "USB-C / XLR", driver: "داینامیک استاندارد", feat: "میکروفون حذف نویز", price: 96.0 },

    // --- Desk & Setup Gear (10) ---
    { id: "dk_benq_bar", cat: "desk", brand: "BenQ", name: "BenQ ScreenBar Halo LED", searchQuery: "BenQ ScreenBar Halo", spec: "چراغ بالای مانیتور بی‌سیم با دیمر رومیزی + نور پشت", dtype: "نورپردازی و استریم", use: "نورپردازی و ستاپ", eco: "مستقل / مکانیکی", price: 63.0 },
    { id: "dk_rog_mat", cat: "desk", brand: "ASUS ROG", name: "ASUS ROG Balteus Qi RGB Desk Mat", searchQuery: "ROG Balteus Qi", spec: "پد ماوس با شارژ بی‌سیم Qi موبایل + Aura Sync", dtype: "ماوس‌پد RGB", use: "نورپردازی و ستاپ", eco: "Aura / iCUE / Chroma", price: 25.9 },
    { id: "dk_cor_mat", cat: "desk", brand: "Corsair", name: "Corsair MM700 RGB Extended 3XL", searchQuery: "Corsair MM700", spec: "ماوس‌پد غول‌پیکر سرتاسری با نورپردازی iCUE", dtype: "ماوس‌پد RGB", use: "نورپردازی و ستاپ", eco: "Aura / iCUE / Chroma", price: 22.1 },
    { id: "dk_lg_arm", cat: "desk", brand: "LG", name: "Ergo / Ergotron Heavy-Duty Gas Monitor Arm", searchQuery: "بازوی نگهدارنده مانیتور", spec: "بازوی گازی سنگین‌وزن تا 34-49 اینچ (VESA)", dtype: "بازوی مانیتور", use: "ارگونومی و سلامت", eco: "مستقل / مکانیکی", price: 26.0 },
    { id: "dk_razer_mic", cat: "desk", brand: "Razer", name: "Razer Seiren V3 Chroma USB Mic", searchQuery: "Razer Seiren V3 Chroma", spec: "میکروفون استریم با نورپردازی واکنش‌گرا + تاچ میوت", dtype: "نورپردازی و استریم", use: "استریم و تولید محتوا", eco: "Aura / iCUE / Chroma", price: 34.3 },
    { id: "dk_elgato_sd", cat: "desk", brand: "Elgato", name: "Elgato Stream Deck MK.2 (15 LCD Keys)", searchQuery: "Elgato Stream Deck MK2", spec: "کنترلر ۱۵ کلید LCD برای تدوین، استریم، AI و میانبرها", dtype: "نورپردازی و استریم", use: "استریم و تولید محتوا", eco: "مستقل / مکانیکی", price: 54.0 },
    { id: "dk_sl_titan", cat: "desk", brand: "Secretlab", name: "Secretlab TITAN Evo SoftWeave / Leather", searchQuery: "صندلی گیمینگ ارگونومیک", spec: "صندلی گیمینگ/ارگونومیک با پشتیبانی کمری 4D مگنتی", dtype: "صندلی ارگونومیک", use: "ارگونومی و سلامت", eco: "مستقل / مکانیکی", price: 195.0 },
    { id: "dk_fater_chair", cat: "desk", brand: "Fater", name: "Fater Ergonomic Pro Mesh / Gaming Chair", searchQuery: "صندلی گیمینگ فاطر", spec: "صندلی ارگونومیک توری و گیمینگ با قیمت مناسب ایران", dtype: "صندلی ارگونومیک", use: "ارگونومی و سلامت", eco: "مستقل / مکانیکی", price: 42.0 },
    { id: "dk_sl_desk", cat: "desk", brand: "Secretlab", name: "Secretlab MAGNUS Pro Motorized Metal Desk", searchQuery: "میز گیمینگ برقی", spec: "میز فلزی تمام‌مگنتی برقی تنظیم ارتفاع + مخزن مخفی سیم", dtype: "میز گیمینگ / برقی", use: "ارگونومی و سلامت", eco: "Aura / iCUE / Chroma", price: 265.0 },
  ];

  /* ---------- ۲. پریست‌های هوشمند و ۴ سطح بودجه ---------- */
  const BUDGET_TIERS = ["budget", "mid", "pro", "flagship"];
  const BUDGET_LABELS = { budget: "اقتصادی", mid: "میان‌رده", pro: "حرفه‌ای", flagship: "پرچمدار" };

  const PRESETS = {
    gaming4k: {
      budget: { cpu: "cpu_7600x", mobo: "mobo_b650_rog", gpu: "gpu_4060ti", ram: "ram_32_corsair", ssd: "ssd_1tb", cooler: "cool_air_cm", psu: "psu_650", case: "case_4000d", lighting: "orange" },
      mid: { cpu: "cpu_7800x3d", mobo: "mobo_b650_rog", gpu: "gpu_4070s_msi", ram: "ram_32_corsair", ssd: "ssd_2tb", cooler: "cool_aio_240_cor", psu: "psu_750", case: "case_4000d", lighting: "orange" },
      pro: { cpu: "cpu_9800x3d", mobo: "mobo_x870e_rog", gpu: "gpu_4080s_rog", ram: "ram_64_gskill", ssd: "ssd_2tb", cooler: "cool_aio_360_rog", psu: "psu_1000", case: "case_o11", lighting: "orange" },
      flagship: { cpu: "cpu_9800x3d", mobo: "mobo_x870e_rog", gpu: "gpu_5090_rog", ram: "ram_64_corsair", ssd: "ssd_4tb", cooler: "cool_aio_360_rog", psu: "psu_1200", case: "case_hyperion", lighting: "orange" },
    },
    ai: {
      budget: { cpu: "cpu_7600x", mobo: "mobo_b650_rog", gpu: "gpu_4060ti", ram: "ram_64_gskill", ssd: "ssd_2tb", cooler: "cool_air_cm", psu: "psu_750", case: "case_4000d", lighting: "teal" },
      mid: { cpu: "cpu_14600k", mobo: "mobo_b760_msi", gpu: "gpu_4070tis_giga", ram: "ram_64_gskill", ssd: "ssd_2tb", cooler: "cool_aio_240_cor", psu: "psu_850", case: "case_4000d", lighting: "teal" },
      pro: { cpu: "cpu_9950x", mobo: "mobo_x870_msi", gpu: "gpu_4080s_msi", ram: "ram_128_kingston", ssd: "ssd_2tb", cooler: "cool_aio_360_msi", psu: "psu_1000", case: "case_o11", lighting: "teal" },
      flagship: { cpu: "cpu_9950x", mobo: "mobo_x870e_rog", gpu: "gpu_5090_rog", ram: "ram_128_kingston", ssd: "ssd_4tb", cooler: "cool_aio_360_rog", psu: "psu_1200", case: "case_hyperion", lighting: "teal" },
    },
    render: {
      budget: { cpu: "cpu_14600k", mobo: "mobo_b760_msi", gpu: "gpu_4060ti", ram: "ram_64_gskill", ssd: "ssd_2tb", cooler: "cool_air_pro", psu: "psu_750", case: "case_4000d", lighting: "purple" },
      mid: { cpu: "cpu_14600k", mobo: "mobo_z790_rog", gpu: "gpu_4070tis_giga", ram: "ram_64_gskill", ssd: "ssd_2tb", cooler: "cool_aio_360_nzxt", psu: "psu_850", case: "case_o11", lighting: "purple" },
      pro: { cpu: "cpu_14900k", mobo: "mobo_z790_rog", gpu: "gpu_4080s_rog", ram: "ram_64_corsair", ssd: "ssd_2tb", cooler: "cool_aio_360_rog", psu: "psu_1000", case: "case_o11", lighting: "orange" },
      flagship: { cpu: "cpu_9950x", mobo: "mobo_x870e_rog", gpu: "gpu_5090_rog", ram: "ram_128_kingston", ssd: "ssd_4tb", cooler: "cool_aio_360_rog", psu: "psu_1200", case: "case_conquer2", lighting: "purple" },
    },
    engineering: {
      budget: { cpu: "cpu_14600k", mobo: "mobo_b760_msi", gpu: "gpu_4060ti", ram: "ram_64_gskill", ssd: "ssd_1tb", cooler: "cool_air_pro", psu: "psu_750", case: "case_4000d", lighting: "off" },
      mid: { cpu: "cpu_14900k", mobo: "mobo_z790_giga", gpu: "gpu_4070s_msi", ram: "ram_64_gskill", ssd: "ssd_2tb", cooler: "cool_aio_360_nzxt", psu: "psu_850", case: "case_o11", lighting: "ice" },
      pro: { cpu: "cpu_9950x", mobo: "mobo_x870_msi", gpu: "gpu_4070tis_giga", ram: "ram_128_kingston", ssd: "ssd_2tb", cooler: "cool_aio_360_msi", psu: "psu_1000", case: "case_hyperion", lighting: "teal" },
      flagship: { cpu: "cpu_9950x", mobo: "mobo_x870e_rog", gpu: "gpu_4090_rog", ram: "ram_128_kingston", ssd: "ssd_4tb", cooler: "cool_aio_360_rog", psu: "psu_1200", case: "case_hyperion", lighting: "teal" },
    },
    balanced: {
      budget: { cpu: "cpu_7600x", mobo: "mobo_b650_rog", gpu: "gpu_4060ti", ram: "ram_32_corsair", ssd: "ssd_1tb", cooler: "cool_air_cm", psu: "psu_650", case: "case_nr200p", lighting: "teal" },
      mid: { cpu: "cpu_14600k", mobo: "mobo_b760_msi", gpu: "gpu_4070s_msi", ram: "ram_32_corsair", ssd: "ssd_2tb", cooler: "cool_aio_240_cor", psu: "psu_750", case: "case_nr200p", lighting: "ice" },
      pro: { cpu: "cpu_7800x3d", mobo: "mobo_b650_rog", gpu: "gpu_5070", ram: "ram_64_gskill", ssd: "ssd_2tb", cooler: "cool_aio_240_cor", psu: "psu_850", case: "case_4000d", lighting: "teal" },
      flagship: { cpu: "cpu_9950x", mobo: "mobo_x870e_rog", gpu: "gpu_4080s_msi", ram: "ram_64_corsair", ssd: "ssd_4tb", cooler: "cool_aio_240_cor", psu: "psu_1000", case: "case_nr200p", lighting: "ice" },
    },
  };

  /* ---------- ۳. تزریق قیمت میانگین بازار زنده ---------- */
  let priceMeta = { usdToToman: 300000, updatedAt: "", liveAverageItems: 0, totalItems: 0 };

  function hydratePrices(payload) {
    if (!payload || !payload.items) return;
    priceMeta = {
      usdToToman: payload.usdToToman || 300000,
      updatedAt: payload.updatedAt || "",
      liveAverageItems: payload.liveAverageItems || 0,
      totalItems: payload.totalItems || 0,
    };

    Object.keys(HARDWARE_DB).forEach((cat) => {
      HARDWARE_DB[cat].items.forEach((item) => {
        const live = payload.items[item.id];
        if (!live) return;
        if (Number(live.price) > 0) item.price = Number(live.price);
        item.minPrice = live.minPrice;
        item.maxPrice = live.maxPrice;
        item.sampleCount = live.sampleCount || 0;
        item.sourceMode = live.sourceMode || "fx_est";
        item.storesPreview = live.storesPreview || [];
        item.searchQuery = live.query || item.name;
      });
    });

    PERIPHERALS_LIST.forEach((item) => {
      const live = payload.items[item.id];
      if (!live) return;
      if (Number(live.price) > 0) item.price = Number(live.price);
      item.minPrice = live.minPrice;
      item.maxPrice = live.maxPrice;
      item.sampleCount = live.sampleCount || 0;
      item.sourceMode = live.sourceMode || "fx_est";
      item.searchQuery = live.query || item.name;
    });

    const metaEl = document.getElementById("forge-sync-meta");
    if (metaEl) {
      const fxText = Number(priceMeta.usdToToman).toLocaleString("fa-IR");
      metaEl.textContent = `نمای زنده دو‌بعدی کیس، بررسی سازگاری و گلوگاه · میانگین لحظه‌ای قیمت از فروشگاه‌های ایران (${priceMeta.liveAverageItems} قطعه با دیتای مستقیم + نرخ مرجع دلار ${fxText} ت)`;
    }
  }

  /* ---------- ۴. وضعیت برنامه و اسلات‌های A/B ---------- */
  function createSlotState(preset, budget, overrides = {}) {
    const p = PRESETS[preset][budget];
    return {
      preset,
      budget,
      parts: {
        cpu: p.cpu, mobo: p.mobo, gpu: p.gpu, ram: p.ram,
        ssd: p.ssd, cooler: p.cooler, psu: p.psu, case: p.case,
      },
      owned: { cpu: false, mobo: false, gpu: false, ram: false, ssd: false, cooler: false, psu: false, case: false },
      peripherals: { monitor: "mon_rog_27ips", keyboard: "kb_rog_azoth", mouse: "ms_rog_harpe", headset: "none", desk: "none" },
      ownedPeripherals: { monitor: false, keyboard: false, mouse: false, headset: false, desk: false },
      includePeripherals: false,
      style: {
        caseColor: "black",
        lighting: p.lighting || "orange",
        customColor: "#f97316",
        effect: "breathe",
        cables: "orange",
        lcdMode: "temp",
      },
      ...overrides,
    };
  }

  const appState = {
    activeSlot: "A",
    activeTab: "hardware",
    expandedCategory: "case",
    hwFilters: {},
    hwSearch: {},
    benchRes: "1440p",
    activePeriphCat: "monitor",
    periphFilterBrand: "ALL",
    periphFilterSpecs: {},
    periphSearch: "",
    viewport: {
      glass: true,
      room: "dark",
      airflow: true,
      zoom: false,
    },
    slots: {
      A: createSlotState("gaming4k", "pro"),
      B: createSlotState("ai", "flagship", {
        style: { caseColor: "gunmetal", lighting: "teal", customColor: "#14b8a6", effect: "pulse", cables: "teal", lcdMode: "logo" },
        peripherals: { monitor: "mon_rog_32oled", keyboard: "kb_logi_g915", mouse: "ms_logi_gpx2", headset: "hs_ss_nova", desk: "dk_benq_bar" },
      }),
    },
  };

  function getSlot(key = appState.activeSlot) {
    return appState.slots[key];
  }

  function getPart(cat, slotKey = appState.activeSlot) {
    const id = getSlot(slotKey).parts[cat];
    return HARDWARE_DB[cat].items.find((i) => i.id === id) || HARDWARE_DB[cat].items[0];
  }

  function getPeriph(cat, slotKey = appState.activeSlot) {
    const id = getSlot(slotKey).peripherals[cat];
    if (!id || id === "none") return { id: "none", name: "انتخاب نشده", brand: null, price: 0 };
    return PERIPHERALS_LIST.find((i) => i.id === id) || { id: "none", name: "انتخاب نشده", brand: null, price: 0 };
  }

  function formatPrice(n) {
    return Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }

  function bazaarSearchHref(item) {
    const q = item.searchQuery || item.name || "";
    return `bazaar.html?q=${encodeURIComponent(q)}&open=sellers`;
  }

  function formatPriceSourceHint(item) {
    if (item.sourceMode === "live_avg" && item.sampleCount > 0) {
      return `میانگین ${item.sampleCount.toLocaleString("fa-IR")} فروشگاه (${formatPrice(item.minPrice)}–${formatPrice(item.maxPrice)})`;
    }
    return "برآورد هم‌گام با نرخ روز دلار";
  }

  /* ---------- ۵. توست و کلیپ‌بورد ایمن ---------- */
  function showToast(msg, tone = "teal") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    const colorMap = { orange: "#f97316", red: "#ef4444", teal: "var(--accent)" };
    el.className = "forge-toast";
    el.style.borderColor = colorMap[tone] || "var(--accent)";
    el.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${colorMap[tone] || "var(--accent)"};flex-shrink:0"></span><span>${msg}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      setTimeout(() => el.remove(), 280);
    }, 3200);
  }

  function copyTextSafe(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => successMsg && showToast(successMsg, "teal"),
        () => fallbackCopy(text, successMsg)
      );
      return;
    }
    fallbackCopy(text, successMsg);
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (successMsg) showToast(successMsg, "teal");
    } catch {
      showToast("کپی خودکار انجام نشد؛ لطفاً دستی کپی کنید.", "orange");
    }
    document.body.removeChild(ta);
  }

  /* ---------- ۶. موتور سازگاری، گلوگاه و اکوسیستم برند ---------- */
  function analyzeSlot(slotKey = appState.activeSlot) {
    const slot = getSlot(slotKey);
    const cpu = getPart("cpu", slotKey);
    const mobo = getPart("mobo", slotKey);
    const gpu = getPart("gpu", slotKey);
    const ram = getPart("ram", slotKey);
    const ssd = getPart("ssd", slotKey);
    const cooler = getPart("cooler", slotKey);
    const psu = getPart("psu", slotKey);
    const pcCase = getPart("case", slotKey);

    const rawWatts = cpu.watts + mobo.watts + gpu.watts + ram.watts + ssd.watts + cooler.watts + pcCase.watts;
    const requiredWithHeadroom = Math.round(rawWatts * 1.25);

    let fullPartsPrice = 0;
    let payablePartsPrice = 0;
    let ownedSavings = 0;
    Object.keys(HARDWARE_DB).forEach((cat) => {
      const p = getPart(cat, slotKey).price;
      fullPartsPrice += p;
      if (slot.owned[cat]) ownedSavings += p;
      else payablePartsPrice += p;
    });

    let periphPayable = 0;
    Object.keys(PERIPH_CATS).forEach((cat) => {
      const item = getPeriph(cat, slotKey);
      if (item.id !== "none" && !slot.ownedPeripherals[cat]) periphPayable += item.price;
    });
    const grandTotal = payablePartsPrice + (slot.includePeripherals ? periphPayable : 0);

    const errors = [];
    const warnings = [];

    if (cpu.socket !== mobo.socket) {
      errors.push({ code: "socket", msg: `ناسازگاری سوکت: پردازنده (${cpu.socket}) با مادربرد (${mobo.socket}) سازگار نیست.` });
    }
    if (ram.ddr !== mobo.ddr) {
      errors.push({ code: "ddr", msg: `ناسازگاری رم: نوع حافظه (${ram.ddr}) با مادربرد (${mobo.ddr}) همخوانی ندارد.` });
    }
    if (psu.capacity < rawWatts + 40) {
      errors.push({ code: "psu", msg: `کمبود توان پاور: پاور ${psu.capacity}W برای سیستم (${rawWatts}W) کافی نیست.` });
    } else if (psu.capacity < requiredWithHeadroom) {
      warnings.push({ code: "psu_headroom", msg: `حاشیه امن پاور کم است (حداقل ${requiredWithHeadroom}W توصیه می‌شود).` });
    }

    const gpuClearanceOk = gpu.lengthMm <= pcCase.maxGpuMm;
    if (!gpuClearanceOk) {
      errors.push({ code: "gpu_len", msg: `طول گرافیک (${gpu.lengthMm}mm) از فضای داخلی کیس ${pcCase.name} (${pcCase.maxGpuMm}mm) بیشتر است!` });
    }

    const coolerHeightOk = cooler.type !== "air" || cooler.heightMm <= pcCase.maxCoolerMm;
    if (!coolerHeightOk) {
      errors.push({ code: "cooler_h", msg: `ارتفاع ایرکولر (${cooler.heightMm}mm) در کیس ${pcCase.name} (حداکثر ${pcCase.maxCoolerMm}mm) جا نمی‌شود!` });
    }

    const radOk = cooler.radMm === 0 || cooler.radMm <= pcCase.maxRadMm;
    if (!radOk) {
      errors.push({ code: "rad", msg: `کیس ${pcCase.name} حداکثر از رادیاتور ${pcCase.maxRadMm}mm پشتیبانی می‌کند (کولر انتخابی ${cooler.radMm}mm است).` });
    }

    if (cpu.watts >= 200 && cooler.capacityW < 280) {
      warnings.push({ code: "thermal", msg: `برای پردازنده پرمصرف ${cpu.name} (${cpu.watts}W)، واترکولر 360mm پیشنهاد می‌شود.` });
    }

    // اکوسیستم برند
    const hwBrands = [mobo.brand, gpu.brand, cooler.brand, pcCase.brand];
    const periphBrands = ["monitor", "keyboard", "mouse", "headset"]
      .map((c) => getPeriph(c, slotKey).brand)
      .filter(Boolean);

    const hwCounts = {};
    hwBrands.forEach((b) => {
      hwCounts[b] = (hwCounts[b] || 0) + 1;
    });
    const topHwBrand = Object.entries(hwCounts).sort((a, b) => b[1] - a[1])[0];
    const hwHarmony = Math.round((topHwBrand[1] / hwBrands.length) * 100);

    let periphHarmony = 100;
    let topPeriphBrand = ["بدون جانبی", 0];
    if (periphBrands.length > 0) {
      const pCounts = {};
      periphBrands.forEach((b) => {
        pCounts[b] = (pCounts[b] || 0) + 1;
      });
      topPeriphBrand = Object.entries(pCounts).sort((a, b) => b[1] - a[1])[0];
      periphHarmony = Math.round((topPeriphBrand[1] / periphBrands.length) * 100);
    }

    const uniqueSoftwareSet = new Set([...hwBrands, ...periphBrands]);
    const ecoScore = periphBrands.length > 0 ? Math.round(hwHarmony * 0.62 + periphHarmony * 0.38) : hwHarmony;
    const softwareMap = {
      "ASUS ROG": "Armoury Crate / Aura Sync",
      "ASUS TUF": "Armoury Crate / Aura Sync",
      ASUS: "Armoury Crate / Aura Sync",
      MSI: "MSI Center / Mystic Light",
      Corsair: "Corsair iCUE",
      "Logitech G": "Logitech G Hub",
      Razer: "Razer Synapse / Chroma",
      SteelSeries: "SteelSeries GG",
      NZXT: "NZXT CAM",
      "Lian Li": "L-Connect 3",
      Gigabyte: "GCC / RGB Fusion",
      DeepCool: "DeepCool Digital",
      Hyte: "HYTE Nexus",
      Fater: "Fater / مادربرد ARGB Sync",
      ASRock: "Polychrome SYNC",
      Green: "Green ARGB Controller",
      Arctic: "مادربرد PWN / A-RGB",
      Noctua: "بی‌صدا بدون نرم‌افزار",
      "Cooler Master": "MasterPlus+",
      Cougar: "Cougar UIX / مادربرد",
      Sapphire: "SAPPHIRE TriXX",
      XFX: "AMD Adrenalin Edition",
      Zotac: "ZOTAC FireStorm",
    };
    const dominantSuite = softwareMap[topHwBrand[0]] || topHwBrand[0];

    const pressureStatus =
      pcCase.intakeFans > pcCase.exhaustFans
        ? `فشار مثبت بهینه • ورود ${pcCase.intakeFans} فن / خروج ${pcCase.exhaustFans} فن`
        : pcCase.intakeFans === pcCase.exhaustFans
        ? `فشار متعادل • ورود ${pcCase.intakeFans} فن / خروج ${pcCase.exhaustFans} فن`
        : `فشار منفی (مکش بالا) • ورود ${pcCase.intakeFans} فن / خروج ${pcCase.exhaustFans} فن`;

    const ramSsdScore = Math.round(ram.score * 0.65 + ssd.score * 0.35);
    const coolingScore = Math.min(100, Math.max(48, Math.round((cooler.capacityW / (cpu.watts * 1.15)) * 76) + (pcCase.intakeFans >= 3 ? 6 : 0)));
    const psuRatio = psu.capacity / requiredWithHeadroom;
    const psuScore = psu.capacity < rawWatts ? 30 : Math.min(100, Math.round(Math.min(1.15, psuRatio) * 86));
    const powerEcoScore = Math.round(psuScore * 0.72 + ecoScore * 0.28);

    const radar = { cpu: cpu.score, gpu: gpu.score, ramSsd: ramSsdScore, cooling: coolingScore, powerEco: powerEcoScore };
    const overallScore = Math.round((radar.cpu + radar.gpu + radar.ramSsd + radar.cooling + radar.powerEco) / 5);

    const cpuFactor = cpu.scores.gaming;
    const gpuFactor = gpu.scores.gaming;
    function calcBottleneck(res) {
      const diff = res === "1080p" ? gpuFactor - cpuFactor + 6 : res === "1440p" ? gpuFactor - cpuFactor : gpuFactor - cpuFactor - 10;
      if (diff > 14) return { status: "گلوگاه پردازنده", kind: "cpu", tone: "orange", pct: Math.min(28, Math.round(diff * 0.85)) };
      if (diff < -16) return { status: "محدودیت گرافیک", kind: "gpu", tone: "orange", pct: Math.min(26, Math.round(Math.abs(diff) * 0.8)) };
      return { status: "توازن عالی (بدون گلوگاه)", kind: "ok", tone: "teal", pct: Math.max(1, Math.round(Math.abs(diff) * 0.35)) };
    }

    const cpuMult1080 = 0.72 + (cpuFactor / 100) * 0.34;
    const cpuMult1440 = 0.84 + (cpuFactor / 100) * 0.19;
    const cpuMult4k = 0.93 + (cpuFactor / 100) * 0.09;
    const fps = {
      "1080p": { cp: Math.round(gpu.fpsBase.cp * 1.28 * cpuMult1080), cs: Math.round(gpu.fpsBase.cs * 1.22 * cpuMult1080), aw: Math.round(gpu.fpsBase.aw * 1.25 * cpuMult1080) },
      "1440p": { cp: Math.round(gpu.fpsBase.cp * 1.0 * cpuMult1440), cs: Math.round(gpu.fpsBase.cs * 0.96 * cpuMult1440), aw: Math.round(gpu.fpsBase.aw * 0.98 * cpuMult1440) },
      "4K": { cp: Math.round(gpu.fpsBase.cp * 0.61 * cpuMult4k), cs: Math.round(gpu.fpsBase.cs * 0.68 * cpuMult4k), aw: Math.round(gpu.fpsBase.aw * 0.58 * cpuMult4k) },
    };

    const renderScore = Math.min(100, Math.round(gpu.scores.render * 0.56 + cpu.scores.render * 0.44 + (ram.bonus?.render || 0)));
    const videoScore = Math.min(100, Math.round(gpu.scores.render * 0.45 + cpu.scores.render * 0.45 + (ram.gb >= 64 ? 10 : 4)));
    const engScore = Math.min(100, Math.round(cpu.scores.eng * 0.62 + gpu.scores.eng * 0.3 + (ram.bonus?.eng || 0)));
    const aiScore = Math.min(100, Math.round(gpu.scores.ai * 0.72 + cpu.scores.ai * 0.22 + (ram.bonus?.ai || 0)));

    let llmText = "";
    if (gpu.vram >= 32 && ram.gb >= 64) llmText = "اجرای پرسرعت مدل‌های تا 70B (Q4 با offload ناچیز) و فاین‌تیونینگ سبک مدل‌های بومی با 32GB GDDR7";
    else if (gpu.vram >= 24 && ram.gb >= 64) llmText = "اجرای روان مدل‌های 32B کاملاً روی VRAM و مدل‌های 70B (Q4 هیبریدی GPU+RAM)";
    else if (gpu.vram >= 24) llmText = "اجرای سریع مدل‌های 24B تا 32B (Q4) کاملاً داخل VRAM کارت گرافیک";
    else if (gpu.vram >= 16 && ram.gb >= 64) llmText = "اجرای روان 14B روی GPU و مدل‌های 32B (Q4) با کمک رم سیستم";
    else if (gpu.vram >= 16) llmText = "اجرای بسیار سریع مدل‌های 8B تا 14B (Q4/Q6) روی VRAM";
    else llmText = "مناسب مدل‌های 7B تا 8B (Q4) — برای LLM سنگین‌تر 16GB+ VRAM پیشنهاد می‌شود";

    const estTemp = Math.max(31, 45 + Math.round((cpu.watts - 110) * 0.085) + (cooler.tempOffset || 0) - (pcCase.intakeFans >= 6 ? 2 : 0));

    return {
      rawWatts,
      requiredWithHeadroom,
      psuCapacity: psu.capacity,
      fullPartsPrice,
      payablePartsPrice,
      ownedSavings,
      periphPayable,
      grandTotal,
      errors,
      warnings,
      clearance: {
        gpuClearanceOk,
        coolerHeightOk,
        radOk,
        gpuLen: gpu.lengthMm,
        caseGpu: pcCase.maxGpuMm,
        coolH: cooler.heightMm,
        caseCool: pcCase.maxCoolerMm,
        radMm: cooler.radMm,
        maxRad: pcCase.maxRadMm,
      },
      ecosystem: {
        score: ecoScore,
        hwHarmony,
        periphHarmony,
        topHwBrand: topHwBrand[0],
        topPeriphBrand: topPeriphBrand[0],
        uniqueApps: uniqueSoftwareSet.size,
        dominantSuite,
      },
      pressureStatus,
      radar,
      overallScore,
      bottlenecks: { "1080p": calcBottleneck("1080p"), "1440p": calcBottleneck("1440p"), "4K": calcBottleneck("4K") },
      fps,
      renderScore,
      videoScore,
      engScore,
      aiScore,
      llmText,
      estTemp,
    };
  }

  function autoFixCompatibility() {
    const slot = getSlot();
    const cpu = getPart("cpu");
    const mobo = getPart("mobo");

    if (cpu.socket !== mobo.socket) {
      const matchMobo = HARDWARE_DB.mobo.items.find((m) => m.socket === cpu.socket && m.ddr === getPart("ram").ddr) || HARDWARE_DB.mobo.items.find((m) => m.socket === cpu.socket);
      if (matchMobo) slot.parts.mobo = matchMobo.id;
    }

    const updatedMobo = getPart("mobo");
    if (getPart("ram").ddr !== updatedMobo.ddr) {
      const curGb = getPart("ram").gb;
      const matchRam = HARDWARE_DB.ram.items.find((r) => r.ddr === updatedMobo.ddr && r.gb === curGb) || HARDWARE_DB.ram.items.find((r) => r.ddr === updatedMobo.ddr);
      if (matchRam) slot.parts.ram = matchRam.id;
    }

    const gpu = getPart("gpu");
    const cooler = getPart("cooler");
    const pcCase = getPart("case");
    if (gpu.lengthMm > pcCase.maxGpuMm || (cooler.type === "air" && cooler.heightMm > pcCase.maxCoolerMm) || cooler.radMm > pcCase.maxRadMm) {
      const validCase =
        HARDWARE_DB.case.items.find(
          (c) => gpu.lengthMm <= c.maxGpuMm && (cooler.type !== "air" || cooler.heightMm <= c.maxCoolerMm) && cooler.radMm <= c.maxRadMm
        ) || HARDWARE_DB.case.items[0];
      slot.parts.case = validCase.id;
    }

    if (cpu.watts >= 200 && getPart("cooler").capacityW < 280) {
      slot.parts.cooler = "cool_aio_360_rog";
      if (getPart("case").maxRadMm < 360) slot.parts.case = "case_o11";
    }

    const pre = analyzeSlot();
    if (pre.psuCapacity < pre.requiredWithHeadroom) {
      const goodPsu = HARDWARE_DB.psu.items.find((p) => p.capacity >= pre.requiredWithHeadroom) || HARDWARE_DB.psu.items[HARDWARE_DB.psu.items.length - 1];
      slot.parts.psu = goodPsu.id;
    }

    updateAll();
    showToast("تمامی خطاهای سازگاری و ابعاد فیزیکی به‌صورت هوشمند برطرف شدند!", "teal");
  }

  function optimizeBottleneck(kind) {
    const slot = getSlot();
    if (kind === "cpu") {
      const curCpu = getPart("cpu");
      const upgrade = HARDWARE_DB.cpu.items.find((c) => c.scores.gaming > curCpu.scores.gaming + 8) || HARDWARE_DB.cpu.items.find((c) => c.id === "cpu_9800x3d");
      if (upgrade) {
        slot.parts.cpu = upgrade.id;
        autoFixCompatibility();
        showToast(`پردازنده به ${upgrade.name} برای حذف گلوگاه ارتقا یافت!`, "teal");
      }
    } else if (kind === "gpu") {
      const curGpu = getPart("gpu");
      const upgrade = HARDWARE_DB.gpu.items.find((g) => g.scores.gaming > curGpu.scores.gaming + 8) || HARDWARE_DB.gpu.items.find((g) => g.id === "gpu_4080s_msi");
      if (upgrade) {
        slot.parts.gpu = upgrade.id;
        autoFixCompatibility();
        showToast(`گرافیک به ${upgrade.name} برای تعادل کامل ارتقا یافت!`, "teal");
      }
    }
  }

  function harmonizeEcosystem(brand) {
    const slot = getSlot();
    const cpu = getPart("cpu");
    if (brand === "ASUS ROG") {
      slot.parts.mobo = cpu.socket === "AM5" ? "mobo_x870e_rog" : "mobo_z790_rog";
      slot.parts.gpu = getPart("gpu").tier >= 5 ? "gpu_5090_rog" : "gpu_4080s_rog";
      slot.parts.cooler = "cool_aio_360_rog";
      slot.parts.case = "case_hyperion";
      slot.parts.psu = "psu_1200";
      slot.peripherals.monitor = "mon_rog_32oled";
      slot.peripherals.keyboard = "kb_rog_azoth";
      slot.peripherals.mouse = "ms_rog_harpe";
      slot.peripherals.headset = "hs_rog_delta";
      slot.style.lighting = "orange";
    } else if (brand === "MSI") {
      slot.parts.mobo = cpu.socket === "AM5" ? "mobo_x870_msi" : "mobo_b760_msi";
      slot.parts.gpu = "gpu_4080s_msi";
      slot.parts.cooler = "cool_aio_360_msi";
      slot.parts.psu = "psu_850";
      slot.peripherals.monitor = "mon_msi_oled";
      slot.style.lighting = "orange";
    } else if (brand === "Corsair") {
      slot.parts.ram = "ram_64_corsair";
      slot.parts.cooler = "cool_aio_240_cor";
      slot.parts.psu = "psu_1000";
      slot.parts.case = "case_4000d";
      slot.peripherals.keyboard = "kb_cor_k70";
      slot.peripherals.mouse = "ms_cor_m75";
      slot.peripherals.headset = "hs_cor_virt";
      slot.peripherals.desk = "dk_cor_mat";
      slot.style.lighting = "teal";
    }
    updateAll();
    showToast(`اکوسیستم یکپارچه «${brand}» روی کانفیگ ${appState.activeSlot} اعمال شد!`, "teal");
  }

  function harmonizePeripherals(brand) {
    const slot = getSlot();
    if (brand === "Logitech G") {
      slot.peripherals.keyboard = "kb_logi_g915";
      slot.peripherals.mouse = "ms_logi_gpx2";
      slot.peripherals.headset = "hs_logi_prox2";
    } else if (brand === "Razer") {
      slot.peripherals.keyboard = "kb_razer_hunts";
      slot.peripherals.mouse = "ms_razer_vv3";
      slot.peripherals.headset = "hs_razer_bsv2";
      slot.peripherals.desk = "dk_razer_mic";
    }
    updateAll();
    showToast(`ست جانبی یکپارچه «${brand}» انتخاب شد!`, "teal");
  }

  /* ---------- ۷. رندرر SVG نمای دو‌بعدی کیس و جریان هوا ---------- */
  function getLightingHex(style) {
    const map = { orange: "#f97316", teal: "#14b8a6", purple: "#a855f7", ice: "#e0f2fe", off: "#475569", custom: style.customColor || "#f97316" };
    return map[style.lighting] || "#f97316";
  }

  function renderRigSVG(analysis) {
    const svg = document.getElementById("pc-rig-svg");
    const stage = document.getElementById("visualizer-stage");
    const glowEl = document.getElementById("rig-ambient-glow");
    if (!svg || !stage || !glowEl) return;

    const { style } = getSlot();
    const gpu = getPart("gpu");
    const ram = getPart("ram");
    const cooler = getPart("cooler");
    const psu = getPart("psu");
    const pcCase = getPart("case");
    const arch = pcCase.arch;

    const isDay = appState.viewport.room === "day";
    const isOff = style.lighting === "off";
    const ledHex = getLightingHex(style);
    const ledAnimClass = isOff ? "" : style.effect === "breathe" ? "led-breathe" : style.effect === "pulse" ? "led-pulse" : "";

    stage.classList.toggle("stage-dark", !isDay);
    stage.classList.toggle("stage-day", isDay);
    svg.classList.toggle("zoomed-internal", appState.viewport.zoom);
    glowEl.style.background = isOff || isDay ? "none" : `radial-gradient(circle at 50% 50%, ${ledHex}48 0%, transparent 66%)`;

    document.getElementById("hud-case-arch").textContent = pcCase.archLabel;
    document.getElementById("hud-case-name").textContent = pcCase.name;
    document.getElementById("hud-temp").textContent = `CPU ~${analysis.estTemp}°C`;
    document.getElementById("hud-gpu-label").textContent = `${gpu.name} (${gpu.lengthMm}mm)`;
    const pBadge = document.getElementById("hud-pressure-badge");
    pBadge.hidden = !appState.viewport.airflow;
    pBadge.textContent = analysis.pressureStatus;

    const caseColors =
      {
        black: { frame: "#111620", inner: "#070a0f", border: "#2a3547", accent: "#1e2736", text: "#94a3b8" },
        gunmetal: { frame: "#2a3444", inner: "#131924", border: "#4c5d75", accent: "#374459", text: "#cbd5e1" },
        white: { frame: "#eef2f6", inner: "#d5dee8", border: "#94a3b8", accent: "#cbd5e1", text: "#334155" },
        silver: { frame: "#94a3b8", inner: "#1e293b", border: "#cbd5e1", accent: "#64748b", text: "#f1f5f9" },
      }[style.caseColor] || { frame: "#111620", inner: "#070a0f", border: "#2a3547", accent: "#1e2736", text: "#94a3b8" };

    const cableHex = { black: "#27303f", orange: "#f97316", teal: "#14b8a6", white: "#f1f5f9" }[style.cables] || "#f97316";

    const drawFan = (cx, cy, r) => `
      <g transform="translate(${cx},${cy})">
        <circle r="${r}" fill="#080c12" stroke="${isOff ? "#334155" : ledHex}" stroke-width="${isOff ? 1.3 : 2.2}" class="${ledAnimClass}"/>
        <g class="fan-blades">
          <path d="M0,0 L${(r * 0.76).toFixed(1)},-${(r * 0.24).toFixed(1)} A${(r * 0.8).toFixed(1)},${(r * 0.8).toFixed(1)} 0 0,1 ${(r * 0.24).toFixed(1)},${(r * 0.76).toFixed(1)} Z" fill="${isOff ? "#334155" : ledHex}" opacity="${isOff ? 0.45 : 0.75}"/>
          <path d="M0,0 L-${(r * 0.76).toFixed(1)},${(r * 0.24).toFixed(1)} A${(r * 0.8).toFixed(1)},${(r * 0.8).toFixed(1)} 0 0,1 -${(r * 0.24).toFixed(1)},-${(r * 0.76).toFixed(1)} Z" fill="${isOff ? "#334155" : ledHex}" opacity="${isOff ? 0.45 : 0.75}"/>
          <path d="M0,0 L${(r * 0.24).toFixed(1)},${(r * 0.76).toFixed(1)} A${(r * 0.8).toFixed(1)},${(r * 0.8).toFixed(1)} 0 0,1 -${(r * 0.76).toFixed(1)},${(r * 0.24).toFixed(1)} Z" fill="${isOff ? "#1e293b" : ledHex}" opacity="${isOff ? 0.35 : 0.45}"/>
        </g>
        <circle r="${(r * 0.28).toFixed(1)}" fill="#161f2c" stroke="#64748b" stroke-width="1"/>
      </g>
    `;

    const d = {
      "mesh-tower": { x: 52, y: 20, w: 356, h: 294 },
      "dual-chamber": { x: 46, y: 22, w: 368, h: 290 },
      "mesh-mid": { x: 74, y: 32, w: 312, h: 270 },
      "compact-sff": { x: 108, y: 54, w: 244, h: 226 },
      "open-showcase": { x: 58, y: 26, w: 344, h: 282 },
    }[arch];

    let chassisShellSvg = "";
    let caseFansSvg = "";
    let psuSvg = "";
    let glassSvg = "";

    if (arch === "open-showcase") {
      chassisShellSvg = `
        <polygon points="${d.x + 24},${d.y} ${d.x + d.w - 32},${d.y} ${d.x + d.w},${d.y + 48} ${d.x + d.w - 16},${d.y + d.h - 24} ${d.x + d.w - 64},${d.y + d.h} ${d.x + 32},${d.y + d.h} ${d.x},${d.y + d.h - 44} ${d.x + 14},${d.y + 34}" fill="${caseColors.frame}" stroke="${caseColors.border}" stroke-width="3"/>
        <polygon points="${d.x + 34},${d.y + 16} ${d.x + d.w - 42},${d.y + 16} ${d.x + d.w - 14},${d.y + 54} ${d.x + d.w - 28},${d.y + d.h - 30} ${d.x + d.w - 68},${d.y + d.h - 14} ${d.x + 38},${d.y + d.h - 14} ${d.x + 16},${d.y + d.h - 48} ${d.x + 26},${d.y + 40}" fill="${caseColors.inner}" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.2" opacity="0.9"/>
        <line x1="${d.x + d.w - 42}" y1="${d.y + 16}" x2="${d.x + d.w}" y2="${d.y + 48}" stroke="#f97316" stroke-width="3"/>
        <line x1="${d.x}" y1="${d.y + d.h - 44}" x2="${d.x + 32}" y2="${d.y + d.h}" stroke="#14b8a6" stroke-width="3"/>
      `;
      caseFansSvg = `
        ${drawFan(d.x + d.w - 34, d.y + 92, 16)}
        ${drawFan(d.x + d.w - 40, d.y + 152, 16)}
        <rect x="${d.x + 72}" y="${d.y + 18}" width="58" height="8" rx="2" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.3" class="${ledAnimClass}"/>
        <rect x="${d.x + 138}" y="${d.y + 18}" width="58" height="8" rx="2" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.3" class="${ledAnimClass}"/>
        <rect x="${d.x + 204}" y="${d.y + 18}" width="58" height="8" rx="2" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.3" class="${ledAnimClass}"/>
      `;
      psuSvg = `<rect x="${d.x + 42}" y="${d.y + d.h - 44}" width="110" height="28" rx="4" fill="${caseColors.accent}" stroke="${caseColors.border}" stroke-width="1"/><text x="${d.x + 52}" y="${d.y + d.h - 26}" fill="${caseColors.text}" font-family="JetBrains Mono" font-size="8.5" font-weight="800">PSU ${psu.capacity}W</text>`;
    } else {
      chassisShellSvg = `
        <rect x="${d.x + 22}" y="${d.y + d.h - 1}" width="32" height="9" rx="2.5" fill="#0f172a" stroke="${caseColors.border}" stroke-width="1"/>
        <rect x="${d.x + d.w - 54}" y="${d.y + d.h - 1}" width="32" height="9" rx="2.5" fill="#0f172a" stroke="${caseColors.border}" stroke-width="1"/>
        <rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="12" fill="${caseColors.frame}" stroke="${caseColors.border}" stroke-width="2.6"/>
        <rect x="${d.x + 11}" y="${d.y + 11}" width="${d.w - 22}" height="${d.h - 22}" rx="7" fill="${caseColors.inner}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      `;
      if (arch === "mesh-tower") {
        chassisShellSvg += `<path d="M ${d.x + d.w - 10} ${d.y + 18} L ${d.x + d.w} ${d.y + d.h / 2} L ${d.x + d.w - 10} ${d.y + d.h - 18}" fill="none" stroke="${isOff ? "#475569" : ledHex}" stroke-width="2.5" opacity="0.85"/>`;
        caseFansSvg = `${drawFan(d.x + d.w - 30, d.y + 66, 17)}${drawFan(d.x + d.w - 30, d.y + 126, 17)}${drawFan(d.x + d.w - 30, d.y + 186, 17)}${drawFan(d.x + 30, d.y + 74, 15)}`;
        psuSvg = `<rect x="${d.x + 13}" y="${d.y + d.h - 44}" width="${d.w - 26}" height="31" rx="5" fill="${caseColors.frame}" stroke="${caseColors.border}" stroke-width="1"/><text x="${d.x + 28}" y="${d.y + d.h - 25}" fill="${caseColors.text}" font-family="JetBrains Mono" font-size="9" font-weight="800">ROG HYPERION // ${psu.capacity}W</text>`;
      } else if (arch === "dual-chamber") {
        chassisShellSvg += `<line x1="${d.x + d.w - 11}" y1="${d.y + 12}" x2="${d.x + d.w - 11}" y2="${d.y + d.h - 12}" stroke="rgba(255,255,255,0.22)" stroke-width="2"/><rect x="${d.x + d.w - 58}" y="${d.y + 36}" width="38" height="176" rx="5" fill="#090d14" stroke="#1e293b" stroke-width="1.2"/>`;
        caseFansSvg = `${drawFan(d.x + d.w - 39, d.y + 68, 15)}${drawFan(d.x + d.w - 39, d.y + 124, 15)}${drawFan(d.x + d.w - 39, d.y + 180, 15)}
          <rect x="${d.x + 78}" y="${d.y + d.h - 24}" width="66" height="9" rx="2.5" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.4" class="${ledAnimClass}"/>
          <rect x="${d.x + 152}" y="${d.y + d.h - 24}" width="66" height="9" rx="2.5" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.4" class="${ledAnimClass}"/>
          <rect x="${d.x + 226}" y="${d.y + d.h - 24}" width="66" height="9" rx="2.5" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.4" class="${ledAnimClass}"/>
          ${drawFan(d.x + 30, d.y + 74, 14)}`;
        psuSvg = `<text x="${d.x + 24}" y="${d.y + d.h - 16}" fill="#475569" font-family="JetBrains Mono" font-size="7.5" font-weight="700">REAR PSU CHAMBER (${psu.capacity}W)</text>`;
      } else if (arch === "mesh-mid") {
        let slats = "";
        for (let y = d.y + 22; y < d.y + d.h - 24; y += 11) {
          slats += `<line x1="${d.x + d.w - 7}" y1="${y}" x2="${d.x + d.w - 1}" y2="${y + 4}" stroke="#64748b" stroke-width="1.8" opacity="0.7"/>`;
        }
        chassisShellSvg += slats;
        caseFansSvg = `${drawFan(d.x + d.w - 28, d.y + 62, 14.5)}${drawFan(d.x + d.w - 28, d.y + 112, 14.5)}${drawFan(d.x + d.w - 28, d.y + 162, 14.5)}${drawFan(d.x + 28, d.y + 68, 13.5)}`;
        psuSvg = `<rect x="${d.x + 13}" y="${d.y + d.h - 40}" width="${d.w - 26}" height="27" rx="4" fill="${caseColors.frame}" stroke="${caseColors.border}" stroke-width="1"/><text x="${d.x + 24}" y="${d.y + d.h - 23}" fill="${caseColors.text}" font-family="JetBrains Mono" font-size="8.5" font-weight="800">4000D // ${psu.capacity}W</text>`;
      } else {
        caseFansSvg = `<rect x="${d.x + 42}" y="${d.y + d.h - 22}" width="72" height="8" rx="2" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.4" class="${ledAnimClass}"/><rect x="${d.x + 126}" y="${d.y + d.h - 22}" width="72" height="8" rx="2" fill="#0f172a" stroke="${isOff ? "#334155" : ledHex}" stroke-width="1.4" class="${ledAnimClass}"/>${drawFan(d.x + 26, d.y + 66, 12)}`;
        psuSvg = `<rect x="${d.x + d.w - 64}" y="${d.y + 36}" width="46" height="58" rx="4" fill="${caseColors.accent}" stroke="${caseColors.border}" stroke-width="1.2"/><text x="${d.x + d.w - 41}" y="${d.y + 63}" text-anchor="middle" fill="${caseColors.text}" font-family="JetBrains Mono" font-size="7.5" font-weight="800">SFX</text><text x="${d.x + d.w - 41}" y="${d.y + 74}" text-anchor="middle" fill="#14b8a6" font-family="JetBrains Mono" font-size="7.5" font-weight="700">${psu.capacity}W</text>`;
      }
    }

    const mbX = d.x + (arch === "compact-sff" ? 24 : 30);
    const mbY = d.y + (arch === "compact-sff" ? 36 : 42);
    const mbW = arch === "compact-sff" ? 132 : arch === "dual-chamber" ? 186 : 178;
    const mbH = arch === "compact-sff" ? 112 : 148;

    const ramX = mbX + mbW * 0.65;
    const ramY = mbY + 14;
    let ramSvg = "";
    for (let i = 0; i < ram.sticks; i++) {
      ramSvg += `<rect x="${ramX + i * 7.5}" y="${ramY}" width="5" height="${arch === "compact-sff" ? 38 : 48}" rx="1.4" fill="#1e293b" stroke="#334155" stroke-width="0.8"/><rect x="${ramX + i * 7.5 + 1}" y="${ramY + 2}" width="3" height="${arch === "compact-sff" ? 34 : 44}" rx="1" fill="${isOff ? "#475569" : ledHex}" class="${ledAnimClass}" opacity="${isOff ? 0.4 : 0.95}"/>`;
    }

    const cpuX = mbX + mbW * 0.42;
    const cpuY = mbY + (arch === "compact-sff" ? 36 : 46);
    let coolerSvg = "";
    if (cooler.type === "aio") {
      const radW = cooler.radMm === 360 ? Math.min(d.w - 86, 232) : arch === "compact-sff" ? 148 : 162;
      const radStroke = !analysis.clearance.radOk ? "#ef4444" : "#475569";
      let lcdInner = "";
      if (style.lcdMode === "temp") lcdInner = `<text x="${cpuX}" y="${cpuY + 3}" text-anchor="middle" fill="${isOff ? "#cbd5e1" : ledHex}" font-family="JetBrains Mono" font-size="8" font-weight="800">${analysis.estTemp}°C</text>`;
      else if (style.lcdMode === "logo") lcdInner = `<path d="M${cpuX - 6},${cpuY - 4} L${cpuX},${cpuY + 6} L${cpuX + 6},${cpuY - 4} L${cpuX + 3},${cpuY - 4} L${cpuX},${cpuY + 1.5} L${cpuX - 3},${cpuY - 4} Z" fill="${isOff ? "#cbd5e1" : ledHex}"/>`;

      coolerSvg = `
        <rect x="${d.x + 38}" y="${d.y + 12}" width="${radW}" height="14" rx="3" fill="#1a2230" stroke="${radStroke}" stroke-width="${!analysis.clearance.radOk ? 2.2 : 1.2}"/>
        <line x1="${d.x + 44}" y1="${d.y + 19}" x2="${d.x + 32 + radW}" y2="${d.y + 19}" stroke="${isOff ? "#334155" : ledHex}" stroke-width="2" opacity="0.7" class="${ledAnimClass}"/>
        <path d="M ${cpuX + 14} ${cpuY - 5} C ${cpuX + 48} ${cpuY - 34}, ${d.x + radW + 10} ${d.y + 48}, ${d.x + radW + 10} ${d.y + 26}" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
        <path d="M ${cpuX + 17} ${cpuY + 3} C ${cpuX + 58} ${cpuY - 20}, ${d.x + radW + 20} ${d.y + 52}, ${d.x + radW + 20} ${d.y + 26}" fill="none" stroke="#1e293b" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="${cpuX}" cy="${cpuY}" r="${arch === "compact-sff" ? 18 : 21}" fill="#0d131d" stroke="${isOff ? "#475569" : ledHex}" stroke-width="2.5" class="${ledAnimClass}"/>
        <circle cx="${cpuX}" cy="${cpuY}" r="${arch === "compact-sff" ? 12.5 : 15}" fill="#05070b"/>
        ${lcdInner}
      `;
    } else {
      const w = cooler.heightMm >= 164 ? 46 : 36;
      const warnStroke = !analysis.clearance.coolerHeightOk ? "#ef4444" : "#475569";
      coolerSvg = `
        <rect x="${cpuX - w / 2}" y="${cpuY - w / 2}" width="${w}" height="${w}" rx="5" fill="#1e293b" stroke="${warnStroke}" stroke-width="${!analysis.clearance.coolerHeightOk ? 2.4 : 1.5}"/>
        <rect x="${cpuX - 13}" y="${cpuY - 6.5}" width="26" height="13" rx="2.5" fill="#07090d" stroke="${isOff ? "#475569" : ledHex}" stroke-width="1.2"/>
        <text x="${cpuX}" y="${cpuY + 2.5}" text-anchor="middle" fill="${isOff ? "#cbd5e1" : ledHex}" font-family="JetBrains Mono" font-size="6.8" font-weight="700">${analysis.estTemp}°C</text>
      `;
    }

    const gpuScale = Math.min(0.74, Math.max(0.45, gpu.lengthMm / 440));
    const gpuW = Math.min(d.w - (arch === "compact-sff" ? 42 : 76), d.w * gpuScale + 18);
    const gpuX = mbX + 4;
    const gpuY = d.y + (arch === "compact-sff" ? d.h - 68 : d.h * 0.57);
    const gpuBorder = !analysis.clearance.gpuClearanceOk ? "#ef4444" : "#3b485c";

    if (appState.viewport.glass && arch !== "open-showcase") {
      glassSvg = `
        <g pointer-events="none">
          <rect x="${d.x + 11}" y="${d.y + 11}" width="${d.w - 22}" height="${d.h - 22}" rx="7" fill="${isDay ? "rgba(255,255,255,0.14)" : "rgba(148,163,184,0.035)"}" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
          <polygon points="${d.x + 14},${d.y + 14} ${d.x + 125},${d.y + 14} ${d.x + 14},${d.y + 150}" fill="rgba(255,255,255,0.065)"/>
        </g>
      `;
    }

    let airflowSvg = "";
    if (appState.viewport.airflow) {
      let paths = [];
      if (arch === "dual-chamber") {
        paths = [
          `M ${d.x + 110} ${d.y + d.h + 10} C ${d.x + 110} ${gpuY + 50}, ${gpuX + 50} ${gpuY - 10}, ${cpuX - 10} ${d.y - 12}`,
          `M ${d.x + 188} ${d.y + d.h + 10} C ${d.x + 188} ${gpuY + 30}, ${cpuX + 20} ${cpuY + 20}, ${cpuX + 45} ${d.y - 12}`,
          `M ${d.x + d.w - 38} ${d.y + 72} C ${d.x + d.w - 105} ${d.y + 72}, ${cpuX + 25} ${cpuY}, ${d.x - 14} ${d.y + 74}`,
          `M ${d.x + d.w - 38} ${d.y + 154} C ${d.x + d.w - 115} ${d.y + 154}, ${cpuX + 40} ${cpuY + 16}, ${cpuX + 85} ${d.y - 12}`,
        ];
      } else if (arch === "compact-sff") {
        paths = [
          `M ${d.x + 78} ${d.y + d.h + 12} C ${d.x + 78} ${gpuY + 18}, ${cpuX - 16} ${cpuY + 12}, ${cpuX - 12} ${d.y - 14}`,
          `M ${d.x + 158} ${d.y + d.h + 12} C ${d.x + 158} ${gpuY + 14}, ${cpuX + 28} ${cpuY + 16}, ${cpuX + 34} ${d.y - 14}`,
          `M ${d.x + 118} ${d.y + d.h + 12} C ${d.x + 118} ${cpuY + 30}, ${d.x + 52} ${d.y + 72}, ${d.x - 14} ${d.y + 66}`,
        ];
      } else if (arch === "open-showcase") {
        paths = [
          `M ${d.x + d.w + 14} ${d.y + 96} C ${d.x + d.w - 60} ${d.y + 96}, ${cpuX + 30} ${cpuY - 6}, ${cpuX + 20} ${d.y - 12}`,
          `M ${d.x + d.w + 10} ${d.y + 156} C ${d.x + d.w - 70} ${d.y + 156}, ${gpuX + 80} ${gpuY}, ${d.x - 14} ${d.y + 90}`,
          `M ${d.x + d.w + 10} ${d.y + 128} C ${d.x + d.w - 80} ${d.y + 128}, ${cpuX + 50} ${cpuY + 15}, ${cpuX + 85} ${d.y - 12}`,
        ];
      } else {
        paths = [
          `M ${d.x + d.w + 16} ${d.y + 66} C ${d.x + d.w - 65} ${d.y + 66}, ${cpuX + 35} ${cpuY - 4}, ${d.x - 16} ${d.y + 72}`,
          `M ${d.x + d.w + 16} ${d.y + 122} C ${d.x + d.w - 75} ${d.y + 122}, ${cpuX + 18} ${cpuY + 10}, ${cpuX + 22} ${d.y - 14}`,
          `M ${d.x + d.w + 16} ${d.y + 178} C ${d.x + d.w - 85} ${d.y + 178}, ${gpuX + 85} ${gpuY + 8}, ${cpuX + 82} ${d.y - 14}`,
        ];
      }
      const gradCoords = arch === "compact-sff" ? 'x1="0%" y1="100%" x2="0%" y2="0%"' : 'x1="100%" y1="75%" x2="0%" y2="0%"';
      airflowSvg = `
        <defs>
          <linearGradient id="thermalFlowGrad" ${gradCoords}>
            <stop offset="0%" stop-color="#06b6d4"/>
            <stop offset="38%" stop-color="#38bdf8"/>
            <stop offset="72%" stop-color="#fb923c"/>
            <stop offset="100%" stop-color="#ef4444"/>
          </linearGradient>
          <filter id="fluidGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <g pointer-events="none">
          ${paths
            .map(
              (p, idx) => `
            <path d="${p}" fill="none" stroke="url(#thermalFlowGrad)" stroke-width="8" stroke-linecap="round" opacity="0.22" filter="url(#fluidGlow)"/>
            <path d="${p}" fill="none" stroke="url(#thermalFlowGrad)" stroke-width="2.6" stroke-linecap="round" class="fluid-stream" opacity="0.92"/>
            <path d="${p}" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" class="fluid-stream-fast" opacity="0.65"/>
            <circle r="3.4" fill="#ffffff" filter="url(#fluidGlow)">
              <animateMotion dur="${(1.7 + idx * 0.28).toFixed(2)}s" repeatCount="indefinite" path="${p}"/>
            </circle>
          `
            )
            .join("")}
        </g>
      `;
    }

    svg.innerHTML = `
      ${chassisShellSvg}
      <rect x="${mbX}" y="${mbY}" width="${mbW}" height="${mbH}" rx="4" fill="#0c121c" stroke="#1e293b" stroke-width="1.3"/>
      <rect x="${mbX + 7}" y="${mbY + 10}" width="14" height="${mbH * 0.42}" rx="2" fill="#1b2434" stroke="#334155" stroke-width="0.8"/>
      <rect x="${mbX + 26}" y="${mbY + 6}" width="${mbW * 0.36}" height="10" rx="2" fill="#1b2434" stroke="#334155" stroke-width="0.8"/>
      ${caseFansSvg}
      <path d="M ${ramX + 32} ${ramY + 12} C ${ramX + 46} ${ramY + 12}, ${ramX + 48} ${ramY + 32}, ${ramX + 38} ${ramY + 46}" fill="none" stroke="${cableHex}" stroke-width="5" stroke-linecap="round"/>
      ${ramSvg}
      ${coolerSvg}
      <g>
        <rect x="${gpuX}" y="${gpuY}" width="${gpuW}" height="32" rx="4.5" fill="#171f2c" stroke="${gpuBorder}" stroke-width="${!analysis.clearance.gpuClearanceOk ? 2.4 : 1.5}"/>
        <rect x="${gpuX + 8}" y="${gpuY + 5}" width="${gpuW - 16}" height="3.5" rx="1.5" fill="${isOff ? "#475569" : ledHex}" class="${ledAnimClass}"/>
        <text x="${gpuX + 12}" y="${gpuY + 21}" fill="#e2e8f0" font-family="JetBrains Mono" font-size="7.8" font-weight="800">${gpu.series === "Radeon RX" ? "RX" : "RTX"} ${gpu.fans === 3 ? "/// 3X" : "// 2X"} (${gpu.lengthMm}mm)</text>
        <path d="M ${gpuX + gpuW - 22} ${gpuY + 32} C ${gpuX + gpuW - 22} ${gpuY + 46}, ${gpuX + gpuW - 8} ${gpuY + 50}, ${gpuX + gpuW - 2} ${d.y + d.h - 38}" fill="none" stroke="${cableHex}" stroke-width="4" stroke-linecap="round"/>
      </g>
      ${psuSvg}
      ${glassSvg}
      ${airflowSvg}
    `;
  }

  /* ---------- ۸. رندرر تب‌ها ---------- */
  function renderHardwareTab() {
    const container = document.getElementById("panel-hardware");
    if (!container) return;
    const slot = getSlot();
    container.innerHTML = "";

    Object.keys(HARDWARE_DB).forEach((cat) => {
      const group = HARDWARE_DB[cat];
      const selected = getPart(cat);
      const isOwned = !!slot.owned[cat];
      const isOpen = appState.expandedCategory === cat;

      const card = document.createElement("div");
      card.className = `forge-part-card${isOpen ? " is-open" : ""}${isOwned ? " is-owned" : ""}`;

      const filtersMeta = group.filters || [];
      const activeFilters = appState.hwFilters[cat] || {};
      const searchVal = (appState.hwSearch[cat] || "").trim();
      const searchLower = searchVal.toLowerCase();

      const filteredItems = group.items.filter((item) => {
        for (const f of filtersMeta) {
          const fv = activeFilters[f.key];
          if (fv && fv !== "ALL" && item[f.key] !== fv) return false;
        }
        if (searchLower) {
          const hay = `${item.name} ${item.brand || ""} ${item.spec || ""}`.toLowerCase();
          if (!hay.includes(searchLower)) return false;
        }
        return true;
      });

      const hasActiveFilter = Boolean(searchVal) || Object.values(activeFilters).some((v) => v && v !== "ALL");
      const filterBarHtml = filtersMeta.length
        ? `
          <div class="forge-hw-filters">
            <div class="forge-hw-filter-top">
              <input type="search" class="forge-hw-search" data-hw-search="${cat}" value="${searchVal.replace(/"/g, "&quot;")}" placeholder="جست‌وجوی سریع در ${group.label}..." aria-label="جست‌وجو در ${group.label}" />
              <div class="forge-hw-filter-meta">
                <span>نمایش <strong class="ltr-num">${filteredItems.length}</strong> از <strong class="ltr-num">${group.items.length}</strong> مدل</span>
                ${hasActiveFilter ? `<button type="button" class="forge-hw-reset-btn" data-hw-reset="${cat}">پاک‌سازی فیلتر</button>` : ""}
              </div>
            </div>
            ${filtersMeta
              .map((f) => {
                const curVal = activeFilters[f.key] || "ALL";
                return `
                  <div class="forge-filter-row">
                    <span class="forge-filter-label">${f.label}:</span>
                    <button type="button" data-hw-filter="${cat}:${f.key}:ALL" class="forge-filter-btn${curVal === "ALL" ? " is-active" : ""}">همه</button>
                    ${f.opts
                      .map((opt) => `<button type="button" data-hw-filter="${cat}:${f.key}:${opt}" class="forge-filter-btn${curVal === opt ? " is-active" : ""}">${opt}</button>`)
                      .join("")}
                  </div>
                `;
              })
              .join("")}
          </div>
        `
        : "";

      const optionsHtml =
        filteredItems.length === 0
          ? `<div style="text-align:center;padding:18px;color:var(--text-muted);font-size:0.78rem;">مدلی با این فیلتر پیدا نشد؛ فیلترها را پاک یا تغییر دهید.</div>`
          : filteredItems
              .map((item) => {
                const isSel = item.id === selected.id;
                return `
            <div class="forge-option-row${isSel ? " is-selected" : ""}">
              <button type="button" class="forge-option-select" data-select-part="${cat}:${item.id}">
                <div class="forge-option-title">
                  <span class="forge-option-dot"></span>
                  <span dir="ltr">${item.name}</span>
                  <span class="forge-chip-mini">${item.brand}</span>
                </div>
                <p class="forge-option-spec">${item.spec}${item.watts ? ` • ${item.watts}W` : ""}</p>
              </button>
              <div class="forge-option-pricing">
                <div class="forge-option-price-val">
                  <strong><span class="ltr-num">${formatPrice(item.price)}</span> م‌ت</strong>
                  <small>${formatPriceSourceHint(item)}</small>
                </div>
                <a class="forge-bazaar-link" href="${bazaarSearchHref(item)}" target="_blank" rel="noopener noreferrer" title="مشاهده فروشندگان و قیمت در بازارگردی">بازارگردی ↗</a>
              </div>
            </div>
          `;
              })
              .join("");

      card.innerHTML = `
        <div class="forge-part-head">
          <button type="button" class="forge-part-trigger" data-toggle-cat="${cat}">
            <div class="forge-part-icon">${group.icon}</div>
            <div class="forge-part-meta">
              <div class="forge-part-cat-row">
                <span>${group.label}</span>
                <span class="forge-chip-mini">${selected.brand}</span>
                <span class="forge-chip-mini forge-chip-avg">${selected.sampleCount > 0 ? `میانگین ${selected.sampleCount} فروشگاه` : "برآورد ارزی"}</span>
                ${isOwned ? '<span class="forge-chip-mini forge-chip-owned">موجود</span>' : ""}
              </div>
              <p class="forge-part-name" dir="ltr">${selected.name}</p>
            </div>
          </button>

          <div class="forge-part-right">
            <div class="forge-part-price">
              ${
                isOwned
                  ? `<span class="is-struck ltr-num">${formatPrice(selected.price)}</span><strong style="color:var(--accent-text)">۰ تومان</strong>`
                  : `<strong><span class="ltr-num">${formatPrice(selected.price)}</span> م‌ت</strong><small>${formatPriceSourceHint(selected)}</small>`
              }
            </div>

            <label class="forge-owned-label">
              <input type="checkbox" ${isOwned ? "checked" : ""} data-toggle-owned="${cat}" />
              <span>این قطعه رو دارم</span>
            </label>

            <button type="button" class="forge-chevron-btn" data-toggle-cat="${cat}" aria-label="باز و بسته کردن لیست ${group.label}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </button>
          </div>
        </div>
        <div class="forge-part-body">${filterBarHtml}${optionsHtml}</div>
      `;

      container.appendChild(card);
    });
  }

  function renderAestheticsTab() {
    const { style } = getSlot();
    const picker = document.getElementById("custom-rgb-picker");
    if (picker) picker.value = style.customColor || "#f97316";

    const caseOpts = [
      { id: "black", label: "مشکی مات", swatch: "#111620" },
      { id: "gunmetal", label: "گانمتال", swatch: "#2a3444" },
      { id: "white", label: "سفید یخی", swatch: "#eef2f6" },
      { id: "silver", label: "نقره‌ای متالیک", swatch: "#94a3b8" },
    ];
    document.getElementById("style-caseColor").innerHTML = caseOpts
      .map(
        (c) => `
      <button type="button" data-style="caseColor:${c.id}" class="forge-swatch-btn${style.caseColor === c.id ? " is-active-orange" : ""}">
        <span class="forge-swatch-dot" style="background:${c.swatch}"></span>
        <span>${c.label}</span>
      </button>
    `
      )
      .join("");

    const lightOpts = [
      { id: "orange", label: "نارنجی مذاب", hex: "#f97316" },
      { id: "teal", label: "فیروزه‌ای", hex: "#14b8a6" },
      { id: "purple", label: "بنفش نئون", hex: "#a855f7" },
      { id: "ice", label: "سفید یخی", hex: "#e0f2fe" },
      { id: "off", label: "خاموش", hex: "#334155" },
    ];
    document.getElementById("style-lighting").innerHTML = lightOpts
      .map(
        (l) => `
      <button type="button" data-style="lighting:${l.id}" class="forge-swatch-btn forge-swatch-btn--col${style.lighting === l.id ? " is-active-teal" : ""}">
        <span class="forge-swatch-dot" style="background:${l.hex}"></span>
        <span>${l.label}</span>
      </button>
    `
      )
      .join("");

    const effectOpts = [
      { id: "static", label: "نور ثابت" },
      { id: "breathe", label: "تنفس ملایم" },
      { id: "pulse", label: "پالس ریتمیک" },
    ];
    document.getElementById("style-effect").innerHTML = effectOpts
      .map(
        (e) =>
          `<button type="button" data-style="effect:${e.id}" class="forge-pill-btn${style.effect === e.id ? " is-active-orange" : ""}" style="justify-content:center">${e.label}</button>`
      )
      .join("");

    const cableOpts = [
      { id: "black", label: "مشکی", hex: "#1e293b" },
      { id: "orange", label: "نارنجی", hex: "#f97316" },
      { id: "teal", label: "فیروزه‌ای", hex: "#14b8a6" },
      { id: "white", label: "سفید", hex: "#f1f5f9" },
    ];
    document.getElementById("style-cables").innerHTML = cableOpts
      .map(
        (c) => `
      <button type="button" data-style="cables:${c.id}" class="forge-swatch-btn${style.cables === c.id ? " is-active-orange" : ""}">
        <span class="forge-swatch-dot" style="width:14px;height:14px;background:${c.hex}"></span>
        <span>${c.label}</span>
      </button>
    `
      )
      .join("");

    const lcdOpts = [
      { id: "temp", label: "نمایش زنده دمای پردازنده (°C)" },
      { id: "logo", label: "لوگوی مینیمال والهالا (V)" },
      { id: "off", label: "حالت خاموش و مینیمال" },
    ];
    document.getElementById("style-lcdMode").innerHTML = lcdOpts
      .map(
        (m) =>
          `<button type="button" data-style="lcdMode:${m.id}" class="forge-pill-btn${style.lcdMode === m.id ? " is-active-teal" : ""}">${m.label}</button>`
      )
      .join("");
  }

  function renderPeripheralsTab() {
    const slot = getSlot();
    document.getElementById("toggle-include-periph").checked = slot.includePeripherals;

    const mon = getPeriph("monitor");
    const gpu = getPart("gpu");
    const banner = document.getElementById("monitor-match-banner");
    if (mon.id === "none") {
      banner.hidden = true;
    } else {
      banner.hidden = false;
      if (mon.res === "1080p" && gpu.tier >= 4) {
        banner.className = "forge-alert forge-alert--orange";
        banner.innerHTML = `<span>⚠️ <strong>هشدار تطابق مانیتور:</strong> گرافیک قدرتمند <strong>${gpu.name}</strong> برای 1080p بیش از حد قوی است؛ مانیتور <strong>1440p OLED</strong> یا <strong>4K</strong> پیشنهاد می‌شود.</span>`;
      } else if (mon.res === "4K" && gpu.tier <= 2) {
        banner.className = "forge-alert forge-alert--orange";
        banner.innerHTML = `<span>⚠️ <strong>نکته فنی:</strong> برای بازی روان روی 4K، کارت گرافیک حداقل <strong>RTX 4080 SUPER / 5070 Ti</strong> توصیه می‌شود.</span>`;
      } else {
        banner.className = "forge-alert forge-alert--teal";
        banner.innerHTML = `<span>✅ <strong>تطابق عالی مانیتور و گرافیک:</strong> مانیتور ${mon.res} (${mon.hz}) با قدرت ${gpu.name} کاملاً هم‌تراز است.</span>`;
      }
    }

    document.getElementById("selected-periphs-strip").innerHTML = Object.keys(PERIPH_CATS)
      .map((cat) => {
        const meta = PERIPH_CATS[cat];
        const sel = getPeriph(cat);
        const owned = slot.ownedPeripherals[cat];
        const isActive = appState.activePeriphCat === cat;
        return `
        <div class="forge-periph-mini${isActive ? " is-active" : ""}" data-periph-cat="${cat}">
          <div class="forge-periph-mini-top">
            <span>${meta.icon} ${meta.label}</span>
            ${sel.id !== "none" ? `<input type="checkbox" ${owned ? "checked" : ""} data-owned-periph="${cat}" title="این قطعه رو دارم" style="accent-color:var(--accent)"/>` : ""}
          </div>
          <div class="forge-periph-mini-name" dir="ltr">${sel.id === "none" ? "انتخاب نشده" : sel.name}</div>
          <div class="forge-periph-mini-price">${sel.id !== "none" ? (owned ? "موجود (۰)" : `${formatPrice(sel.price)} م‌ت`) : "—"}</div>
        </div>
      `;
      })
      .join("");

    const curCat = appState.activePeriphCat;
    document.getElementById("periph-cat-tabs").innerHTML = Object.keys(PERIPH_CATS)
      .map(
        (cat) => `
      <button type="button" data-periph-cat="${cat}" class="forge-pill-btn${curCat === cat ? " is-active-orange" : ""}">
        ${PERIPH_CATS[cat].icon} ${PERIPH_CATS[cat].label}
      </button>
    `
      )
      .join("");

    const catItems = PERIPHERALS_LIST.filter((i) => i.cat === curCat);
    const brands = ["ALL", ...Array.from(new Set(catItems.map((i) => i.brand)))];
    if (!brands.includes(appState.periphFilterBrand)) appState.periphFilterBrand = "ALL";

    document.getElementById("periph-brand-chips").innerHTML = brands
      .map(
        (b) => `
      <button type="button" data-periph-brand="${b}" class="forge-pill-btn${appState.periphFilterBrand === b ? " is-active-teal" : ""}">
        ${b === "ALL" ? "همه برندها" : b}
      </button>
    `
      )
      .join("");

    const filtersMeta = PERIPH_CATS[curCat].filters;
    document.getElementById("periph-spec-filters").innerHTML = filtersMeta
      .map((f) => {
        const curVal = appState.periphFilterSpecs[f.key] || "ALL";
        return `
        <div class="forge-filter-row">
          <span class="forge-filter-label">${f.label}:</span>
          <button type="button" data-periph-spec="${f.key}:ALL" class="forge-filter-btn${curVal === "ALL" ? " is-active" : ""}">همه</button>
          ${f.opts
            .map(
              (opt) => `<button type="button" data-periph-spec="${f.key}:${opt}" class="forge-filter-btn${curVal === opt ? " is-active" : ""}">${opt}</button>`
            )
            .join("")}
        </div>
      `;
      })
      .join("");

    const filtered = catItems.filter((item) => {
      if (appState.periphFilterBrand !== "ALL" && item.brand !== appState.periphFilterBrand) return false;
      for (const f of filtersMeta) {
        const fv = appState.periphFilterSpecs[f.key];
        if (fv && fv !== "ALL" && item[f.key] !== fv) return false;
      }
      const pq = (appState.periphSearch || "").trim().toLowerCase();
      if (pq) {
        const hay = `${item.name} ${item.brand || ""} ${item.spec || ""}`.toLowerCase();
        if (!hay.includes(pq)) return false;
      }
      return true;
    });

    const pSearchEl = document.getElementById("periph-search-input");
    if (pSearchEl && pSearchEl.value !== (appState.periphSearch || "")) {
      pSearchEl.value = appState.periphSearch || "";
    }

    document.getElementById("periph-match-count").textContent = filtered.length;
    const curSelId = slot.peripherals[curCat];
    const grid = document.getElementById("periph-results-grid");
    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--text-muted);font-size:0.78rem;">مدلی با این ترکیب فیلتر پیدا نشد؛ یکی از فیلترها را روی «همه» بگذارید.</div>`;
    } else {
      grid.innerHTML = filtered
        .map((item) => {
          const isSel = item.id === curSelId;
          return `
          <div class="forge-option-row${isSel ? " is-selected" : ""}">
            <button type="button" class="forge-option-select" data-select-periph="${curCat}:${item.id}">
              <div class="forge-option-title">
                <span class="forge-chip-mini">${item.brand}</span>
                <span dir="ltr">${item.name}</span>
              </div>
              <p class="forge-option-spec">${item.spec}</p>
            </button>
            <div class="forge-option-pricing">
              <div class="forge-option-price-val">
                <strong><span class="ltr-num">${formatPrice(item.price)}</span> م‌ت</strong>
                <small>${formatPriceSourceHint(item)}</small>
              </div>
              <a class="forge-bazaar-link" href="${bazaarSearchHref(item)}" target="_blank" rel="noopener noreferrer" title="مشاهده فروشندگان و قیمت در بازارگردی">بازارگردی ↗</a>
            </div>
          </div>
        `;
        })
        .join("");
    }
  }

  function renderAnalysisTab(analysis) {
    const eco = analysis.ecosystem;
    document.getElementById("eco-score-badge").textContent = `SYNERGY: ${eco.score}%`;
    document.getElementById("eco-score-bar").style.width = `${eco.score}%`;
    document.getElementById("eco-details-box").innerHTML = `
      <p style="margin:0 0 6px;"><strong>وضعیت فعلی:</strong> برند غالب سخت‌افزار شما <strong style="color:var(--forge-hot)">${eco.topHwBrand}</strong> (${eco.hwHarmony}% هماهنگی) با نرم‌افزار کنترل <span class="forge-mono" style="color:var(--accent-text)">${eco.dominantSuite}</span> است. تعداد اپلیکیشن‌های پس‌زمینه: <strong class="forge-mono">${eco.uniqueApps}</strong>.</p>
      <p style="margin:0;font-size:0.74rem;color:var(--text-muted)">💡 فریم‌ریت خام به سیلیکون CPU و GPU وابسته است؛ اما یکپارچگی اکوسیستم برند باعث حذف نرم‌افزارهای متعدد پس‌زمینه، پایداری 1% Low FPS و کنترل هماهنگ فن‌ها و نورپردازی می‌شود.</p>
    `;

    document.getElementById("radar-overall-score").textContent = `SCORE: ${analysis.overallScore}/100`;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const axisLabelColor = isLight ? "#334155" : "#cbd5e1";
    const gridStrokeColor = isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(255, 255, 255, 0.12)";

    const cx = 160;
    const cy = 148;
    const maxR = 96;
    const axes = [
      { key: "cpu", label: "پردازنده" },
      { key: "gpu", label: "گرافیک" },
      { key: "ramSsd", label: "رم و SSD" },
      { key: "cooling", label: "خنک‌سازی/ایرفلو" },
      { key: "powerEco", label: "پاور و اکوسیستم" },
    ];
    const getPt = (idx, pct) => {
      const angle = -Math.PI / 2 + idx * ((2 * Math.PI) / 5);
      const r = (pct / 100) * maxR;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    };

    let gridSvg = "";
    let spokesSvg = "";
    [25, 50, 75, 100].forEach((lv) => {
      gridSvg += `<polygon points="${axes.map((_, i) => getPt(i, lv).map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${gridStrokeColor}" stroke-width="1"/>`;
    });
    axes.forEach((a, i) => {
      const [x, y] = getPt(i, 100);
      const [lx, ly] = getPt(i, 122);
      spokesSvg += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${gridStrokeColor}" stroke-width="1"/>`;
      spokesSvg += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="${axisLabelColor}" font-family="Vazirmatn" font-size="10.5" font-weight="700">${a.label}</text>`;
    });

    const pts = axes.map((a, i) => getPt(i, analysis.radar[a.key]));
    document.getElementById("radar-svg").innerHTML = `
      ${gridSvg}${spokesSvg}
      <polygon points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="rgba(20, 184, 166, 0.25)" stroke="#14b8a6" stroke-width="2.5" stroke-linejoin="round"/>
      ${pts.map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#f97316" stroke="#ffffff" stroke-width="1.5"/>`).join("")}
    `;

    document.getElementById("bottleneck-resolutions").innerHTML = ["1080p", "1440p", "4K"]
      .map((res) => {
        const b = analysis.bottlenecks[res];
        const color = b.tone === "teal" ? "var(--accent-text)" : "var(--forge-hot)";
        return `
        <div class="forge-bottleneck-item">
          <span class="forge-mono" style="font-weight:800">${res}</span>
          <span style="color:${color};font-weight:700">${b.status} (~${b.pct}%)</span>
        </div>
      `;
      })
      .join("");

    const bnCur = analysis.bottlenecks[appState.benchRes] || analysis.bottlenecks["1440p"];
    const fixHintEl = document.getElementById("bottleneck-fix-hint");
    if (bnCur.kind !== "ok") {
      fixHintEl.hidden = false;
      fixHintEl.className = "forge-alert forge-alert--orange";
      fixHintEl.innerHTML = `
        <span>در رزولوشن ${appState.benchRes} ${bnCur.status} دیده می‌شود.</span>
        <button type="button" data-optimize-bottleneck="${bnCur.kind}" class="forge-filter-btn is-active">حذف گلوگاه ⚡</button>
      `;
    } else {
      fixHintEl.hidden = true;
    }

    document.getElementById("axis-numeric-grid").innerHTML = axes
      .map(
        (a) => `
      <div class="forge-axis-item" style="display:flex;justify-content:space-between;align-items:center;">
        <span style="color:var(--text-secondary)">${a.label}:</span>
        <strong class="forge-mono">${analysis.radar[a.key]}/100</strong>
      </div>
    `
      )
      .join("");

    ["1080p", "1440p", "4K"].forEach((r) => {
      document.getElementById(`res-btn-${r}`).classList.toggle("is-active", appState.benchRes === r);
    });

    const curFps = analysis.fps[appState.benchRes];
    const games = [
      { name: "Cyberpunk 2077 (Ultra + RT)", val: curFps.cp, max: 190 },
      { name: "Counter-Strike 2 (Competitive)", val: curFps.cs, max: 540 },
      { name: "Alan Wake 2 (High / RT Ready)", val: curFps.aw, max: 170 },
    ];
    document.getElementById("gaming-fps-container").innerHTML = games
      .map(
        (g) => `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:5px;">
          <span style="font-weight:600">${g.name}</span>
          <strong class="forge-mono">${g.val} <span style="color:var(--accent-text)">FPS</span></strong>
        </div>
        <div class="forge-meter-track">
          <div class="forge-meter-fill" style="width:${Math.min(100, Math.round((g.val / g.max) * 100))}%"></div>
        </div>
      </div>
    `
      )
      .join("");

    const gpu = getPart("gpu");
    const ram = getPart("ram");
    document.getElementById("productivity-grid").innerHTML = `
      <div class="forge-prod-card">
        <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:6px;"><span>🎨 رندرینگ سه‌بعدی (Blender / V-Ray)</span><strong class="forge-mono" style="color:var(--accent-text)">${analysis.renderScore}%</strong></div>
        <div class="forge-meter-track"><div class="forge-meter-fill" style="width:${analysis.renderScore}%"></div></div>
      </div>
      <div class="forge-prod-card">
        <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:6px;"><span>🎬 تدوین ویدیو 4K (Premiere / DaVinci)</span><strong class="forge-mono" style="color:var(--forge-hot)">${analysis.videoScore}%</strong></div>
        <div class="forge-meter-track"><div class="forge-meter-fill" style="width:${analysis.videoScore}%"></div></div>
      </div>
      <div class="forge-prod-card">
        <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:6px;"><span>📐 شبیه‌سازی مهندسی (CFD / FEA)</span><strong class="forge-mono" style="color:var(--accent-text)">${analysis.engScore}%</strong></div>
        <div class="forge-meter-track"><div class="forge-meter-fill" style="width:${analysis.engScore}%"></div></div>
      </div>
      <div class="forge-prod-card" style="grid-column:1/-1;border-color:rgba(var(--accent-rgb),0.36);background:rgba(var(--accent-rgb),0.08);">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;margin-bottom:4px;">
          <strong>🧠 توان هوش مصنوعی محلی (Local AI / LLM)</strong>
          <span class="forge-mono" style="color:var(--accent-text);font-weight:800">${gpu.vram}GB VRAM + ${ram.gb}GB RAM • ${analysis.aiScore}%</span>
        </div>
        <p style="margin:0;font-size:0.76rem;color:var(--text-secondary)">${analysis.llmText}</p>
      </div>
    `;
  }

  function renderDiagnosticsAndFooter(analysis) {
    const slot = getSlot();
    const banner = document.getElementById("compat-banner");
    if (analysis.errors.length > 0) {
      banner.className = "forge-alert forge-alert--red";
      banner.innerHTML = `
        <div style="flex:1;min-width:180px;"><strong>⛔ خطای سازگاری یا ابعاد فیزیکی (${analysis.errors.length}):</strong> ${analysis.errors[0].msg}</div>
        <button type="button" id="auto-fix-btn" class="forge-filter-btn is-active">رفع هوشمند</button>
      `;
    } else if (analysis.warnings.length > 0) {
      banner.className = "forge-alert forge-alert--orange";
      banner.innerHTML = `
        <div style="flex:1;min-width:180px;"><strong>⚠️ هشدار مهندسی:</strong> ${analysis.warnings[0].msg}</div>
        <button type="button" id="auto-fix-btn" class="forge-filter-btn is-active">بهینه‌سازی</button>
      `;
    } else {
      banner.className = "forge-alert forge-alert--teal";
      banner.innerHTML = `<span>✅ تمامی قطعات، پاور و ابعاد فیزیکی ۱۰۰٪ سازگارند</span><span class="forge-mono" style="font-size:0.68rem;">CLEARANCE OK</span>`;
    }

    const c = analysis.clearance;
    document.getElementById("clr-gpu").className = `forge-clr-box${c.gpuClearanceOk ? "" : " is-bad"}`;
    document.getElementById("clr-gpu").innerHTML = `<span style="color:var(--text-muted);display:block">طول گرافیک</span><strong class="forge-mono" style="color:${c.gpuClearanceOk ? "var(--accent-text)" : "#ef4444"}">${c.gpuLen}/${c.caseGpu}mm</strong>`;

    document.getElementById("clr-cooler").className = `forge-clr-box${c.coolerHeightOk ? "" : " is-bad"}`;
    document.getElementById("clr-cooler").innerHTML = `<span style="color:var(--text-muted);display:block">ارتفاع کولر</span><strong class="forge-mono" style="color:${c.coolerHeightOk ? "var(--accent-text)" : "#ef4444"}">${c.coolH}/${c.caseCool}mm</strong>`;

    document.getElementById("clr-rad").className = `forge-clr-box${c.radOk ? "" : " is-bad"}`;
    document.getElementById("clr-rad").innerHTML = `<span style="color:var(--text-muted);display:block">رادیاتور سقف</span><strong class="forge-mono" style="color:${c.radOk ? "var(--accent-text)" : "#ef4444"}">${c.radMm ? `${c.radMm}mm` : "Air"} / ${c.maxRad}mm</strong>`;

    document.getElementById("power-draw").textContent = `${analysis.rawWatts}W`;
    document.getElementById("power-capacity").textContent = `${analysis.psuCapacity}W`;
    const pRatio = Math.min(100, Math.round((analysis.rawWatts / analysis.psuCapacity) * 100));
    const pBar = document.getElementById("power-bar");
    pBar.style.width = `${pRatio}%`;
    pBar.className = `forge-meter-fill${pRatio > 82 ? " forge-meter-fill--warn" : ""}`;

    const totalStr = formatPrice(analysis.grandTotal);
    document.getElementById("total-price").textContent = totalStr;
    const mobTotal = document.getElementById("mobile-total-price");
    if (mobTotal) mobTotal.textContent = totalStr;

    const tomanExact = Math.round(analysis.grandTotal * 1_000_000).toLocaleString("fa-IR");
    document.getElementById("total-price-toman").textContent = `معادل تقریبی: حدود ${tomanExact} تومان`;

    const savEl = document.getElementById("owned-savings-line");
    savEl.hidden = analysis.ownedSavings === 0;
    if (analysis.ownedSavings > 0) savEl.textContent = `💰 صرفه‌جویی از قطعات موجود شما: ${formatPrice(analysis.ownedSavings)} میلیون تومان`;

    const perEl = document.getElementById("periph-subtotal-line");
    perEl.hidden = analysis.periphPayable === 0;
    if (analysis.periphPayable > 0) {
      perEl.textContent = slot.includePeripherals
        ? `شامل ~${formatPrice(analysis.periphPayable)} م‌ت میانگین قطعات جانبی`
        : `قطعات جانبی (~${formatPrice(analysis.periphPayable)} م‌ت) در جمع تقریبی کل لحاظ نشده`;
    }
  }

  function updateChromeControls() {
    const slot = getSlot();
    ["A", "B"].forEach((k) => {
      const btn = document.getElementById(`slot-btn-${k}`);
      btn.className = `forge-slot-btn${appState.activeSlot === k ? (k === "A" ? " is-active-a" : " is-active-b") : ""}`;
    });
    document.getElementById("copy-slot-label").textContent = appState.activeSlot === "A" ? "کپی به B" : "کپی به A";
    document.getElementById("active-slot-badge").textContent = `(${appState.activeSlot})`;
    document.getElementById("active-slot-badge").style.color = appState.activeSlot === "A" ? "var(--forge-hot)" : "var(--accent-text)";
    document.getElementById("active-slot-dot").style.background = appState.activeSlot === "A" ? "var(--forge-hot)" : "var(--accent)";

    document.querySelectorAll("[data-preset]").forEach((b) => {
      b.classList.toggle("is-active-teal", b.dataset.preset === slot.preset);
    });

    const bIdxRaw = BUDGET_TIERS.indexOf(slot.budget);
    const bIdx = bIdxRaw >= 0 ? bIdxRaw : 2;
    const sliderEl = document.getElementById("budget-slider");
    if (sliderEl) {
      sliderEl.value = bIdx;
      sliderEl.style.setProperty("--budget-pct", `${(bIdx / 3) * 100}%`);
    }
    document.getElementById("budget-slider-label").textContent = BUDGET_LABELS[slot.budget] || "حرفه‌ای";
    document.querySelectorAll("[data-budget-step]").forEach((stp) => {
      stp.classList.toggle("is-active", Number(stp.dataset.budgetStep) === bIdx);
    });

    ["hardware", "aesthetic", "peripherals", "analysis"].forEach((t) => {
      const btn = document.getElementById(`tab-${t}`);
      const panel = document.getElementById(`panel-${t}`);
      const active = appState.activeTab === t;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      panel.hidden = !active;
    });

    document.getElementById("vp-glass").classList.toggle("is-active-teal", appState.viewport.glass);
    document.getElementById("vp-room").classList.toggle("is-active-orange", appState.viewport.room === "day");
    document.getElementById("vp-room-label").textContent = appState.viewport.room === "day" ? "اتاق روشن" : "اتاق تاریک";
    document.getElementById("vp-airflow").classList.toggle("is-active-teal", appState.viewport.airflow);
    document.getElementById("vp-zoom").classList.toggle("is-active-orange", appState.viewport.zoom);
  }

  function updateAll() {
    const analysis = analyzeSlot();
    updateChromeControls();
    renderHardwareTab();
    renderAestheticsTab();
    renderPeripheralsTab();
    renderAnalysisTab(analysis);
    renderRigSVG(analysis);
    renderDiagnosticsAndFooter(analysis);
  }

  /* ---------- ۹. کنترل‌کننده‌ها و مودال‌ها ---------- */
  function applyPreset(presetKey, silent = false) {
    const slot = getSlot();
    slot.preset = presetKey;
    const p = PRESETS[presetKey][slot.budget];
    Object.keys(slot.parts).forEach((k) => {
      if (p[k]) slot.parts[k] = p[k];
    });
    slot.style.lighting = p.lighting || "orange";
    updateAll();
    if (!silent) showToast(`کانفیگ هوشمند روی اسلات ${appState.activeSlot} اعمال شد.`, "teal");
  }

  function runAIExpertReview() {
    const scanEl = document.getElementById("ai-scan-state");
    const outEl = document.getElementById("ai-review-output");
    scanEl.hidden = false;
    outEl.hidden = true;
    setTimeout(() => {
      const a = analyzeSlot();
      const gpu = getPart("gpu");
      const ram = getPart("ram");
      const cooler = getPart("cooler");
      const pcCase = getPart("case");
      const pts = [
        `⚖️ <strong>تحلیل گلوگاه:</strong> در رزولوشن 1440p وضعیت سیستم <strong>${a.bottlenecks["1440p"].status} (~${a.bottlenecks["1440p"].pct}%)</strong> است.`,
        `🌊 <strong>معماری جریان هوای کیس (${pcCase.name}):</strong> ${a.pressureStatus}. دمای تخمینی پردازنده با ${cooler.name} حدود <strong>${a.estTemp}°C</strong> خواهد بود.`,
        a.errors.length > 0
          ? `⛔ <strong>خطای ابعاد فیزیکی:</strong> ${a.errors.map((e) => e.msg).join(" | ")}`
          : `📏 <strong>فضای مونتاژ:</strong> ${pcCase.maxGpuMm - gpu.lengthMm}mm فضای آزاد جلوی کارت گرافیک برای گردش هوا وجود دارد.`,
        `🔗 <strong>هم‌افزایی اکوسیستم برند:</strong> امتیاز یکپارچگی <strong>${a.ecosystem.score}%</strong> (${a.ecosystem.uniqueApps} نرم‌افزار کنترل).`,
        `🧠 <strong>هوش مصنوعی محلی:</strong> با ${gpu.vram}GB VRAM و ${ram.gb}GB رم، آماده برای ${a.llmText}.`,
        `💰 <strong>برآورد تقریبی بازار:</strong> جمع کل بر پایه میانگین فروشگاه‌های ایران حدود <strong>${formatPrice(a.grandTotal)} میلیون تومان</strong> است.`,
      ];
      outEl.innerHTML = `<ul>${pts.map((p) => `<li>${p}</li>`).join("")}</ul>`;
      scanEl.hidden = true;
      outEl.hidden = false;
    }, 750);
  }

  function shareBuildLink() {
    const s = getSlot();
    try {
      const payload = JSON.stringify({ p: s.parts, o: s.owned, pr: s.peripherals, ip: s.includePeripherals, st: s.style, u: s.preset, b: s.budget });
      const b64 = btoa(unescape(encodeURIComponent(payload)));
      const url = `${window.location.href.split("#")[0].split("?")[0]}#build=${b64}`;
      try {
        window.history.replaceState(null, "", `#build=${b64}`);
      } catch {
        // file:// compatibility
      }
      copyTextSafe(url, "لینک اختصاصی این کانفیگ ساخته و کپی شد!");
    } catch {
      showToast("خطا در ساخت لینک اشتراک.", "red");
    }
  }

  function loadInitialConfig() {
    const h = window.location.hash || "";
    if (h.startsWith("#build=")) {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob(h.slice(7)))));
        const s = appState.slots.A;
        if (d.p) s.parts = { ...s.parts, ...d.p };
        if (d.o) s.owned = { ...s.owned, ...d.o };
        if (d.pr) s.peripherals = { ...s.peripherals, ...d.pr };
        if (typeof d.ip === "boolean") s.includePeripherals = d.ip;
        if (d.st) s.style = { ...s.style, ...d.st };
        if (d.u && PRESETS[d.u]) s.preset = d.u;
        if (d.b && BUDGET_TIERS.includes(d.b)) s.budget = d.b;
        return true;
      } catch {
        return false;
      }
    }
    const params = new URLSearchParams(window.location.search);
    const pKey = params.get("preset");
    if (pKey && PRESETS[pKey]) {
      const slot = appState.slots.A;
      slot.preset = pKey;
      const p = PRESETS[pKey][slot.budget];
      Object.keys(slot.parts).forEach((k) => {
        if (p[k]) slot.parts[k] = p[k];
      });
      slot.style.lighting = p.lighting || "orange";
      return true;
    }
    return false;
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add("is-open");
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove("is-open");
  }

  function openCompareModal() {
    const a = analyzeSlot("A");
    const b = analyzeSlot("B");
    const rows = Object.keys(HARDWARE_DB)
      .map((cat) => {
        const pA = getPart(cat, "A");
        const pB = getPart(cat, "B");
        return `
        <tr>
          <td style="font-weight:700;color:var(--text-secondary)">${HARDWARE_DB[cat].label.split(" ")[0]}</td>
          <td dir="ltr" style="font-family:var(--font-en)">${pA.name} <small style="color:var(--forge-hot)">(${formatPrice(pA.price)}M)</small></td>
          <td dir="ltr" style="font-family:var(--font-en)">${pB.name} <small style="color:var(--accent-text)">(${formatPrice(pB.price)}M)</small></td>
        </tr>
      `;
      })
      .join("");

    document.getElementById("compare-modal-body").innerHTML = `
      <div class="forge-grid-3">
        <div class="forge-panel forge-panel--hot" style="text-align:center;">
          <small style="color:var(--text-secondary)">کانفیگ A (قیمت تقریبی)</small>
          <div style="font-size:1.35rem;font-weight:900;margin:4px 0;"><span class="ltr-num">${formatPrice(a.grandTotal)}</span> م‌ت</div>
          <small style="color:var(--text-muted)">امتیاز: ${a.overallScore} • اکوسیستم: ${a.ecosystem.score}%</small>
        </div>
        <div class="forge-panel" style="text-align:center;">
          <small style="color:var(--text-secondary)">تفاوت تقریبی قیمت</small>
          <div style="font-size:1.25rem;font-weight:900;color:var(--accent-text);margin:4px 0;"><span class="ltr-num">${formatPrice(Math.abs(a.grandTotal - b.grandTotal))}</span> م‌ت</div>
          <small style="color:var(--text-secondary)">1440p FPS: A=${a.fps["1440p"].cp} | B=${b.fps["1440p"].cp}</small>
        </div>
        <div class="forge-panel forge-panel--accent" style="text-align:center;">
          <small style="color:var(--text-secondary)">کانفیگ B (قیمت تقریبی)</small>
          <div style="font-size:1.35rem;font-weight:900;margin:4px 0;"><span class="ltr-num">${formatPrice(b.grandTotal)}</span> م‌ت</div>
          <small style="color:var(--text-muted)">امتیاز: ${b.overallScore} • اکوسیستم: ${b.ecosystem.score}%</small>
        </div>
      </div>
      <div style="overflow-x:auto;border:1px solid var(--border);border-radius:14px;">
        <table class="forge-table">
          <thead><tr><th>قطعه</th><th style="color:var(--forge-hot)">کانفیگ A</th><th style="color:var(--accent-text)">کانفیگ B</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
    openModal("compare-modal");
  }

  let emblemImg = null;
  function getForgeEmblemImage() {
    if (!emblemImg) {
      emblemImg = new Image();
      emblemImg.src = "assets/forge/logo/forge-emblem.png";
    }
    return emblemImg;
  }

  function renderStoryCanvas() {
    const canvas = document.getElementById("story-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 1080;
    const H = 1920;
    const a = analyzeSlot();
    const slot = getSlot();
    const ledHex = getLightingHex(slot.style);
    const title = (document.getElementById("story-build-title").value || "VALHALLA BEAST").trim();

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#07090d");
    bg.addColorStop(0.5, "#0d1117");
    bg.addColorStop(1, "#05070b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(42, 42, W - 84, H - 84, 48);
    ctx.stroke();

    const logo = getForgeEmblemImage();
    if (logo.complete && logo.naturalWidth > 0) {
      ctx.drawImage(logo, W / 2 - 58, 76, 116, 116);
    }

    ctx.direction = "ltr";
    ctx.textAlign = "center";
    ctx.fillStyle = "#14b8a6";
    ctx.font = '800 30px "JetBrains Mono", monospace';
    ctx.fillText("VALHALLA FORGE", W / 2, 234);

    ctx.fillStyle = "#ffffff";
    ctx.font = '900 54px "Vazirmatn", sans-serif';
    ctx.fillText(title, W / 2, 310);

    ctx.fillStyle = "rgba(15, 21, 32, 0.88)";
    ctx.strokeStyle = ledHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(100, 358, W - 200, 268, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.fillText(getPart("case").name, W / 2, 444);

    ctx.direction = "rtl";
    ctx.fillStyle = "#14b8a6";
    ctx.font = '700 26px "Vazirmatn", sans-serif';
    ctx.fillText(a.pressureStatus, W / 2, 508);

    ctx.direction = "ltr";
    ctx.fillStyle = "#f97316";
    ctx.font = '800 28px "JetBrains Mono", monospace';
    ctx.fillText(`ECOSYSTEM SYNERGY: ${a.ecosystem.score}%`, W / 2, 574);

    [
      { t: "گیمینگ 1440p", v: `${a.fps["1440p"].cp} FPS`, c: "#f97316" },
      { t: "امتیاز AI", v: `${a.aiScore}%`, c: "#14b8a6" },
      { t: "مصرف توان", v: `${a.rawWatts}W`, c: "#a855f7" },
    ].forEach((b, i) => {
      const bx = 100 + i * 300;
      ctx.fillStyle = "rgba(255,255,255,0.04)";
      ctx.strokeStyle = b.c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, 668, 280, 128, 24);
      ctx.fill();
      ctx.stroke();
      ctx.direction = "rtl";
      ctx.fillStyle = "#94a3b8";
      ctx.font = '600 24px "Vazirmatn", sans-serif';
      ctx.fillText(b.t, bx + 140, 716);
      ctx.direction = "ltr";
      ctx.fillStyle = "#ffffff";
      ctx.font = '800 38px "JetBrains Mono", monospace';
      ctx.fillText(b.v, bx + 140, 772);
    });

    ctx.fillStyle = "rgba(15, 21, 32, 0.74)";
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(100, 832, W - 200, 680, 32);
    ctx.fill();
    ctx.stroke();

    ["cpu", "gpu", "mobo", "ram", "ssd", "cooler", "psu", "case"].forEach((k, idx) => {
      const y = 906 + idx * 78;
      const part = getPart(k);
      ctx.direction = "rtl";
      ctx.textAlign = "right";
      ctx.fillStyle = "#14b8a6";
      ctx.font = '700 26px "Vazirmatn", sans-serif';
      ctx.fillText(`${HARDWARE_DB[k].label.split(" ")[0]}:`, W - 140, y);

      ctx.direction = "ltr";
      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText(part.name.length > 33 ? `${part.name.slice(0, 32)}…` : part.name, 140, y);
    });

    ctx.fillStyle = "rgba(249, 115, 22, 0.22)";
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(100, 1552, W - 200, 168, 28);
    ctx.fill();
    ctx.stroke();

    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde68a";
    ctx.font = '700 26px "Vazirmatn", sans-serif';
    ctx.fillText("برآورد قیمت تقریبی کل سیستم (میانگین بازار ایران)", W / 2, 1612);

    ctx.fillStyle = "#ffffff";
    ctx.font = '900 52px "Vazirmatn", sans-serif';
    ctx.fillText(`حدود ${formatPrice(a.grandTotal)} میلیون تومان`, W / 2, 1684);

    ctx.direction = "ltr";
    ctx.fillStyle = "#14b8a6";
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.fillText("@Valhalla_HQ  •  VALHALLA FORGE", W / 2, 1802);
  }

  function openStoryModal() {
    openModal("story-modal");
    const logo = getForgeEmblemImage();
    const waitLogo = logo.complete ? Promise.resolve() : new Promise((res) => { logo.onload = res; logo.onerror = res; });
    Promise.all([document.fonts?.ready || Promise.resolve(), waitLogo]).then(() => renderStoryCanvas());
  }

  function openInvoiceModal() {
    const a = analyzeSlot();
    const slot = getSlot();
    const code = `VH-FORGE-${appState.activeSlot}-${Math.floor(1000 + Math.random() * 9000)}`;
    let rowNum = 1;
    let rowsHtml = Object.keys(HARDWARE_DB)
      .map((cat) => {
        const p = getPart(cat);
        const owned = slot.owned[cat];
        return `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px;text-align:center;">${rowNum++}</td><td style="padding:8px;font-weight:700;">${HARDWARE_DB[cat].label.split(" ")[0]}</td><td style="padding:8px;text-align:left;font-family:monospace;" dir="ltr">${p.name}</td><td style="padding:8px;text-align:center;">${owned ? "موجود" : "میانگین بازار"}</td><td style="padding:8px;text-align:left;font-family:monospace;font-weight:700;">${owned ? "0" : formatPrice(p.price)}</td></tr>`;
      })
      .join("");

    if (slot.includePeripherals) {
      Object.keys(PERIPH_CATS).forEach((cat) => {
        const item = getPeriph(cat);
        if (item.id !== "none") {
          const owned = slot.ownedPeripherals[cat];
          rowsHtml += `<tr style="border-bottom:1px solid #e2e8f0;background:#f8fafc;"><td style="padding:8px;text-align:center;">${rowNum++}</td><td style="padding:8px;font-weight:700;">${PERIPH_CATS[cat].label}</td><td style="padding:8px;text-align:left;font-family:monospace;" dir="ltr">${item.name}</td><td style="padding:8px;text-align:center;">${owned ? "موجود" : "جانبی"}</td><td style="padding:8px;text-align:left;font-family:monospace;font-weight:700;">${owned ? "0" : formatPrice(item.price)}</td></tr>`;
        }
      });
    }

    document.getElementById("print-invoice-area").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:16px;margin-bottom:18px;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="assets/forge/logo/forge-emblem.png" alt="Valhalla Forge" style="width:46px;height:46px;" loading="lazy" decoding="async" />
          <div>
            <h2 style="margin:0;font-size:1.35rem;font-weight:900;font-family:monospace;">VALHALLA <span style="color:#ea580c;">FORGE</span></h2>
            <p style="margin:2px 0 0;font-size:0.75rem;color:#475569;">برگهٔ برآورد تقریبی و مشخصات فنی اسمبل • @Valhalla_HQ</p>
          </div>
        </div>
        <div style="text-align:left;font-size:0.76rem;color:#334155;">
          <div>کد برآورد: <strong dir="ltr">${code}</strong></div>
          <div>توان مصرفی: <strong dir="ltr">${a.rawWatts}W / ${a.psuCapacity}W</strong></div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:0.78rem;margin-bottom:18px;">
        <thead style="background:#0f172a;color:#ffffff;">
          <tr><th style="padding:9px 8px;">#</th><th style="padding:9px 8px;text-align:right;">دسته</th><th style="padding:9px 8px;text-align:left;">مدل دقیق</th><th style="padding:9px 8px;">مأخذ قیمت</th><th style="padding:9px 8px;text-align:left;">برآورد (م‌ت)</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;background:#f1f5f9;border-radius:12px;padding:16px;">
        <div style="font-size:0.76rem;color:#475569;line-height:1.7;">
          <div>هم‌افزایی اکوسیستم: <strong>${a.ecosystem.score}%</strong> • ${a.pressureStatus}</div>
          <div>⚠️ قیمت قطعات برابر <strong>میانگین بازار ایران</strong> است و جمع نهایی <strong>قیمت تقریبی</strong> محسوب می‌شود.</div>
        </div>
        <div style="text-align:left;">
          <span style="display:block;font-size:0.72rem;color:#64748b;">قیمت تقریبی کل:</span>
          <strong style="font-size:1.5rem;font-weight:900;color:#ea580c;" dir="ltr">~${formatPrice(a.grandTotal)}</strong>
          <span style="font-size:0.78rem;font-weight:700;">میلیون تومان</span>
        </div>
      </div>
    `;
    openModal("invoice-modal");
  }

  function openOrderModal() {
    const a = analyzeSlot();
    const slot = getSlot();
    const lines = [
      "سلام تیم والهالا 👋",
      `درخواست استعلام قیمت دقیق روز و مشاوره اسمبل از Valhalla Forge (کانفیگ ${appState.activeSlot}):`,
      "━━━━━━━━━━━━━━━━━━━━",
      ...Object.keys(HARDWARE_DB).map((cat) => `• ${HARDWARE_DB[cat].label.split(" ")[0]}: ${getPart(cat).name}${slot.owned[cat] ? " [✅ خودم دارم]" : ""}`),
    ];
    Object.keys(PERIPH_CATS).forEach((cat) => {
      const it = getPeriph(cat);
      if (it.id !== "none") lines.push(`• ${PERIPH_CATS[cat].label}: ${it.name}${slot.ownedPeripherals[cat] ? " [✅ خودم دارم]" : ""}`);
    });
    lines.push(
      "━━━━━━━━━━━━━━━━━━━━",
      `🌊 جریان هوای کیس: ${a.pressureStatus}`,
      `🔗 هم‌افزایی اکوسیستم: ${a.ecosystem.score}%`,
      `⚡ توان مصرفی: ${a.rawWatts}W / پاور ${a.psuCapacity}W`,
      `💰 برآورد قیمت تقریبی (میانگین بازار): حدود ${formatPrice(a.grandTotal)} میلیون تومان`
    );
    document.getElementById("order-message-text").value = lines.join("\n");
    openModal("order-modal");
  }

  /* ---------- ۱۰. اتصال رویدادها و بوت اولیه ---------- */
  function bindEvents() {
    document.getElementById("slot-btn-A").addEventListener("click", () => {
      appState.activeSlot = "A";
      updateAll();
      showToast("فعال‌سازی «کانفیگ A»", "orange");
    });
    document.getElementById("slot-btn-B").addEventListener("click", () => {
      appState.activeSlot = "B";
      updateAll();
      showToast("فعال‌سازی «کانفیگ B»", "teal");
    });
    document.getElementById("copy-slot-btn").addEventListener("click", () => {
      const src = appState.activeSlot;
      const dst = src === "A" ? "B" : "A";
      appState.slots[dst] = JSON.parse(JSON.stringify(appState.slots[src]));
      showToast(`کانفیگ ${src} روی کانفیگ ${dst} کپی شد.`, "teal");
    });
    document.getElementById("open-compare-btn").addEventListener("click", openCompareModal);

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    document.getElementById("budget-slider").addEventListener("input", (e) => {
      const tier = BUDGET_TIERS[Number(e.target.value)] || "pro";
      getSlot().budget = tier;
      applyPreset(getSlot().preset, true);
      showToast(`سطح بودجه روی «${BUDGET_LABELS[tier]}» تنظیم شد.`, "orange");
    });

    document.querySelectorAll("[data-budget-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tier = BUDGET_TIERS[Number(btn.dataset.budgetStep)] || "pro";
        getSlot().budget = tier;
        applyPreset(getSlot().preset, true);
        showToast(`سطح بودجه روی «${BUDGET_LABELS[tier]}» تنظیم شد.`, "orange");
      });
    });

    document.querySelectorAll("[data-forge-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.activeTab = btn.dataset.forgeTab;
        updateChromeControls();
      });
    });

    document.getElementById("panel-hardware").addEventListener("click", (e) => {
      const rst = e.target.closest("[data-hw-reset]");
      if (rst) {
        const c = rst.dataset.hwReset;
        appState.hwFilters[c] = {};
        appState.hwSearch[c] = "";
        renderHardwareTab();
        return;
      }
      const flt = e.target.closest("[data-hw-filter]");
      if (flt) {
        const parts = flt.dataset.hwFilter.split(":");
        const c = parts[0];
        const fk = parts[1];
        const fv = parts.slice(2).join(":");
        appState.hwFilters[c] = appState.hwFilters[c] || {};
        appState.hwFilters[c][fk] = fv;
        renderHardwareTab();
        return;
      }
      const tog = e.target.closest("[data-toggle-cat]");
      if (tog) {
        const c = tog.dataset.toggleCat;
        appState.expandedCategory = appState.expandedCategory === c ? null : c;
        renderHardwareTab();
        return;
      }
      const sel = e.target.closest("[data-select-part]");
      if (sel) {
        const [cat, id] = sel.dataset.selectPart.split(":");
        getSlot().parts[cat] = id;
        updateAll();
      }
    });

    document.getElementById("panel-hardware").addEventListener("input", (e) => {
      const inp = e.target.closest("[data-hw-search]");
      if (!inp) return;
      const c = inp.dataset.hwSearch;
      const cursor = inp.selectionStart;
      appState.hwSearch[c] = inp.value;
      renderHardwareTab();
      const refreshed = document.querySelector(`[data-hw-search="${c}"]`);
      if (refreshed) {
        refreshed.focus();
        try {
          refreshed.setSelectionRange(cursor, cursor);
        } catch {}
      }
    });

    document.getElementById("panel-hardware").addEventListener("change", (e) => {
      const cb = e.target.closest("[data-toggle-owned]");
      if (!cb) return;
      getSlot().owned[cb.dataset.toggleOwned] = cb.checked;
      updateAll();
    });

    document.getElementById("panel-aesthetic").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-style]");
      if (!btn) return;
      const [k, v] = btn.dataset.style.split(":");
      getSlot().style[k] = v;
      updateAll();
    });

    document.getElementById("custom-rgb-picker").addEventListener("input", (e) => {
      getSlot().style.customColor = e.target.value;
      getSlot().style.lighting = "custom";
      updateAll();
    });

    document.getElementById("toggle-include-periph").addEventListener("change", (e) => {
      getSlot().includePeripherals = e.target.checked;
      updateAll();
    });

    document.getElementById("reset-periph-filters").addEventListener("click", () => {
      appState.periphFilterBrand = "ALL";
      appState.periphFilterSpecs = {};
      appState.periphSearch = "";
      renderPeripheralsTab();
    });

    const pSearchInput = document.getElementById("periph-search-input");
    if (pSearchInput) {
      pSearchInput.addEventListener("input", () => {
        appState.periphSearch = pSearchInput.value || "";
        renderPeripheralsTab();
      });
    }

    document.getElementById("clear-cur-periph-btn").addEventListener("click", () => {
      const cat = appState.activePeriphCat;
      getSlot().peripherals[cat] = "none";
      getSlot().ownedPeripherals[cat] = false;
      updateAll();
    });

    document.getElementById("panel-peripherals").addEventListener("click", (e) => {
      if (e.target.closest("[data-owned-periph]")) return;
      const catEl = e.target.closest("[data-periph-cat]");
      if (catEl) {
        appState.activePeriphCat = catEl.dataset.periphCat;
        appState.periphFilterBrand = "ALL";
        appState.periphFilterSpecs = {};
        appState.periphSearch = "";
        renderPeripheralsTab();
        return;
      }
      const brandEl = e.target.closest("[data-periph-brand]");
      if (brandEl) {
        appState.periphFilterBrand = brandEl.dataset.periphBrand;
        renderPeripheralsTab();
        return;
      }
      const specEl = e.target.closest("[data-periph-spec]");
      if (specEl) {
        const [k, v] = specEl.dataset.periphSpec.split(":");
        appState.periphFilterSpecs[k] = v;
        renderPeripheralsTab();
        return;
      }
      const selEl = e.target.closest("[data-select-periph]");
      if (selEl) {
        const [cat, id] = selEl.dataset.selectPeriph.split(":");
        getSlot().peripherals[cat] = id;
        if (id === "none") getSlot().ownedPeripherals[cat] = false;
        updateAll();
      }
    });

    document.getElementById("panel-peripherals").addEventListener("change", (e) => {
      const cb = e.target.closest("[data-owned-periph]");
      if (!cb) return;
      getSlot().ownedPeripherals[cb.dataset.ownedPeriph] = cb.checked;
      updateAll();
    });

    document.getElementById("panel-analysis").addEventListener("click", (e) => {
      const harm = e.target.closest("[data-harmonize]");
      if (harm) return harmonizeEcosystem(harm.dataset.harmonize);
      const hp = e.target.closest("[data-harmonize-periph]");
      if (hp) return harmonizePeripherals(hp.dataset.harmonizePeriph);
      const resBtn = e.target.closest("[data-bench-res]");
      if (resBtn) {
        appState.benchRes = resBtn.dataset.benchRes;
        renderAnalysisTab(analyzeSlot());
        return;
      }
      const optBtn = e.target.closest("[data-optimize-bottleneck]");
      if (optBtn) return optimizeBottleneck(optBtn.dataset.optimizeBottleneck);
    });

    document.getElementById("run-ai-review-btn").addEventListener("click", runAIExpertReview);

    document.querySelectorAll("[data-vp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prop = btn.dataset.vp;
        if (prop === "room") appState.viewport.room = appState.viewport.room === "dark" ? "day" : "dark";
        else appState.viewport[prop] = !appState.viewport[prop];
        updateAll();
      });
    });

    document.getElementById("compat-banner").addEventListener("click", (e) => {
      if (e.target.closest("#auto-fix-btn")) autoFixCompatibility();
    });

    document.getElementById("share-link-btn").addEventListener("click", shareBuildLink);
    document.getElementById("open-story-btn").addEventListener("click", openStoryModal);
    document.getElementById("story-build-title").addEventListener("input", renderStoryCanvas);
    document.getElementById("download-story-btn").addEventListener("click", () => {
      const link = document.createElement("a");
      link.download = `Valhalla-Forge-${appState.activeSlot}.png`;
      link.href = document.getElementById("story-canvas").toDataURL("image/png");
      link.click();
      showToast("تصویر استوری PNG با موفقیت دانلود شد!", "teal");
    });

    document.getElementById("open-invoice-btn").addEventListener("click", openInvoiceModal);
    document.getElementById("print-invoice-btn").addEventListener("click", () => window.print());
    document.getElementById("open-order-btn").addEventListener("click", openOrderModal);
    document.getElementById("copy-order-btn").addEventListener("click", () => {
      copyTextSafe(document.getElementById("order-message-text").value, "متن سفارش با موفقیت کپی شد!");
    });
    document.getElementById("send-telegram-order-link").addEventListener("click", () => {
      copyTextSafe(document.getElementById("order-message-text").value, "متن سفارش کپی شد؛ در حال باز کردن تلگرام...");
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".forge-modal").forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal(modal.id);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".forge-modal.is-open").forEach((m) => m.classList.remove("is-open"));
      }
    });

    new MutationObserver(() => {
      renderAnalysisTab(analyzeSlot());
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.__VALHALLA_FORGE_PRICES__) hydratePrices(window.__VALHALLA_FORGE_PRICES__);
    const loadedFromUrl = loadInitialConfig();
    bindEvents();
    updateAll();
    if (loadedFromUrl) showToast("پیکربندی انتخاب‌شده بارگذاری شد!", "teal");

    if (location.protocol !== "file:") {
      try {
        const res = await fetch(`assets/forge/catalog.json?ts=${Date.now()}`, { cache: "no-store" });
        if (res.ok) {
          const fresh = await res.json();
          if (fresh && fresh.items) {
            hydratePrices(fresh);
            updateAll();
          }
        }
      } catch {
        // Fallback smoothly to preloaded catalog.js data
      }
    }
  });
})();
