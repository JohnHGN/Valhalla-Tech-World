/* Daily bilingual motivation: original micro-copy inspired by the linked collections. */
(() => {
  const NOTES = [
    { en: "Begin before the whole path is clear. One honest step can light the next.", fa: "پیش از آن‌که تمام مسیر روشن شود شروع کن؛ یک قدم واقعی، قدم بعدی را روشن می‌کند." },
    { en: "Consistency turns small efforts into a force you can feel.", fa: "تداوم، تلاش‌های کوچک را به نیرویی تبدیل می‌کند که می‌توانی اثرش را ببینی." },
    { en: "Make room for the difficult first draft. That is where momentum begins.", fa: "برای نسخه‌ی اولیه‌ی ناقص جا باز کن؛ حرکت از همان‌جا شکل می‌گیرد." },
    { en: "Your next chapter is built by the choices you repeat today.", fa: "فصل بعدی زندگی‌ات را انتخاب‌هایی می‌سازند که امروز تکرار می‌کنی." },
    { en: "Let curiosity lead. A better question can open a new direction.", fa: "بگذار کنجکاوی راه را نشان دهد؛ گاهی یک پرسش بهتر، مسیر تازه‌ای باز می‌کند." },
    { en: "Progress is allowed to be quiet. Keep showing up for it.", fa: "پیشرفت لازم نیست پرسر‌وصدا باشد؛ فقط هر روز برایش حاضر شو." },
    { en: "Use what you have, learn what you need, and keep moving.", fa: "از داشته‌هایت استفاده کن، آنچه لازم داری بیاموز و به حرکت ادامه بده." },
    { en: "A setback can change your route without taking away your destination.", fa: "یک مانع می‌تواند مسیرت را عوض کند، بی‌آن‌که مقصدت را از تو بگیرد." },
    { en: "Protect a little time for the work that matters most to you.", fa: "کمی از زمانت را برای کاری نگه دار که برایت از همه مهم‌تر است." },
    { en: "You do not need perfect conditions to make a meaningful start.", fa: "برای شروعی ارزشمند، به شرایط بی‌نقص نیاز نداری." },
    { en: "Choose a goal that makes today’s effort feel worthwhile.", fa: "هدفی انتخاب کن که تلاش امروزت را ارزشمند کند." },
    { en: "Practice is proof that you believe your future can grow.", fa: "تمرین کردن نشانه‌ی این است که به رشد آینده‌ات باور داری." },
    { en: "When the pace feels slow, remember how far steady steps travel.", fa: "وقتی سرعت کم به نظر می‌رسد، یادت باشد قدم‌های پیوسته چه مسافتی را طی می‌کنند." },
    { en: "Make your values visible in the way you spend your attention.", fa: "ارزش‌هایت را در جایی نشان بده که توجه و وقتت را صرف می‌کنی." },
    { en: "Rest with intention. Returning refreshed is part of the craft.", fa: "آگاهانه استراحت کن؛ بازگشتن با انرژی، بخشی از مسیر ساختن است." },
    { en: "Turn a big ambition into one small action you can finish today.", fa: "آرزوی بزرگت را به کاری کوچک تبدیل کن که امروز بتوانی تمامش کنی." },
    { en: "The courage to begin often arrives after you begin.", fa: "شجاعت شروع کردن، گاهی بعد از آن‌که شروع کردی از راه می‌رسد." },
    { en: "Keep the lesson. Release the story that says you cannot improve.", fa: "درس را نگه دار و روایتی را که می‌گوید بهتر نمی‌شوی رها کن." },
    { en: "Give your best energy to the next useful thing, not every thing.", fa: "بهترین انرژی‌ات را صرف قدم مفید بعدی کن، نه همه‌چیز باهم." },
    { en: "A clear intention makes ordinary time more powerful.", fa: "نیت روشن، زمان معمولی را به فرصتی پربار تبدیل می‌کند." },
    { en: "Build skill patiently; confidence follows the evidence of your practice.", fa: "مهارت را با حوصله بساز؛ اعتمادبه‌نفس از نتیجه‌ی تمرین‌هایت می‌آید." },
    { en: "Let today be a little braver than yesterday.", fa: "بگذار امروزت کمی شجاعانه‌تر از دیروز باشد." },
    { en: "Focus on the part you can shape, then give it your full attention.", fa: "روی بخشی تمرکز کن که می‌توانی تغییرش بدهی و تمام توجهت را به آن بده." },
    { en: "Good work grows when patience and action move together.", fa: "کار خوب زمانی رشد می‌کند که صبر و اقدام کنار هم حرکت کنند." },
    { en: "Your pace is allowed to be your own. Keep it sustainable.", fa: "سرعتت می‌تواند مخصوص خودت باشد؛ آن را ماندگار و قابل‌ادامه نگه دار." },
    { en: "Replace ‘someday’ with one small beginning on the calendar.", fa: "«یک روزی» را با یک شروع کوچک در تقویمت عوض کن." },
    { en: "Notice what is working, and give it room to grow.", fa: "ببین چه چیزی دارد جواب می‌دهد و برای رشدش جا باز کن." },
    { en: "You can start again without erasing everything you learned.", fa: "می‌توانی دوباره شروع کنی، بی‌آن‌که آموخته‌هایت را پاک کنی." },
    { en: "Make progress measurable, then celebrate the distance you cover.", fa: "پیشرفتت را قابل‌اندازه‌گیری کن و راهی را که طی می‌کنی به رسمیت بشناس." },
    { en: "Keep choosing the work that brings you closer to who you want to be.", fa: "کاری را انتخاب کن که تو را به انسانی که می‌خواهی باشی نزدیک‌تر می‌کند." }
  ];

  const dayNumberInTehran = () => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const part = (type) => Number(parts.find((item) => item.type === type)?.value);
    const today = Date.UTC(part("year"), part("month") - 1, part("day"));
    return Math.floor(today / 86400000);
  };

  function initDailyMotivation() {
    const quote = document.getElementById("daily-motivation-quote");
    if (!quote) return;

    const dateEl = document.getElementById("daily-motivation-date");
    const indexEl = document.getElementById("daily-motivation-index");
    const reading = document.getElementById("daily-motivation-reading");
    const progress = document.getElementById("daily-motivation-progress");
    const languageButton = document.getElementById("daily-motivation-language");
    const speakButton = document.getElementById("daily-motivation-speak");
    const speakLabel = document.getElementById("daily-motivation-speak-label");
    const copyButton = document.getElementById("daily-motivation-copy");
    const copyLabel = document.getElementById("daily-motivation-copy-label");
    const status = document.getElementById("daily-motivation-status");
    const day = dayNumberInTehran();
    const firstIndex = ((day % 10) * 3 + NOTES.length) % NOTES.length;
    const todayNotes = [0, 1, 2].map((offset) => NOTES[(firstIndex + offset) % NOTES.length]);
    let activeIndex = 0;
    let language = "en";
    let isSpeaking = false;
    let voices = [];

    try {
      dateEl.textContent = new Intl.DateTimeFormat("fa-IR", {
        timeZone: "Asia/Tehran", weekday: "long", month: "long", day: "numeric"
      }).format(new Date());
    } catch (_) {
      dateEl.textContent = new Date().toLocaleDateString();
    }

    const stopSpeech = () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      isSpeaking = false;
      speakButton?.setAttribute("aria-pressed", "false");
      if (speakLabel) speakLabel.textContent = "خوانش حماسی";
    };

    const render = () => {
      stopSpeech();
      const item = todayNotes[activeIndex];
      const text = item[language];
      reading?.classList.add("is-changing");
      window.setTimeout(() => {
        quote.textContent = text;
        quote.lang = language === "fa" ? "fa" : "en";
        quote.dir = language === "fa" ? "rtl" : "ltr";
        reading?.classList.remove("is-changing");
      }, 110);
      indexEl.textContent = `${String(activeIndex + 1).padStart(2, "0")} / 03`;
      languageButton.querySelector("b").textContent = language === "en" ? "فارسی" : "English";
      languageButton.setAttribute("aria-label", language === "en" ? "تغییر زبان متن به فارسی" : "Switch text language to English");
      if (language === "fa") {
        quote.classList.add("is-persian");
        if (speakLabel) speakLabel.textContent = "خوانش فارسی";
      } else {
        quote.classList.remove("is-persian");
        if (speakLabel) speakLabel.textContent = "خوانش حماسی";
      }
      [...progress.children].forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activeIndex);
        dot.setAttribute("aria-current", index === activeIndex ? "true" : "false");
      });
      if (copyLabel) copyLabel.textContent = "کپی متن";
    };

    [0, 1, 2].forEach((index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "daily-motivation-dot";
      dot.setAttribute("aria-label", `نمایش متن ${index + 1}`);
      dot.addEventListener("click", () => { activeIndex = index; render(); });
      progress.append(dot);
    });

    document.getElementById("daily-motivation-prev")?.addEventListener("click", () => {
      activeIndex = (activeIndex + todayNotes.length - 1) % todayNotes.length;
      render();
    });
    document.getElementById("daily-motivation-next")?.addEventListener("click", () => {
      activeIndex = (activeIndex + 1) % todayNotes.length;
      render();
    });
    languageButton?.addEventListener("click", () => {
      language = language === "en" ? "fa" : "en";
      render();
    });

    speakButton?.addEventListener("click", () => {
      if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
        status.textContent = "خوانش صوتی در این مرورگر در دسترس نیست.";
        return;
      }
      if (isSpeaking) { stopSpeech(); return; }
      window.speechSynthesis.cancel();
      voices = window.speechSynthesis.getVoices();
      const utterance = new SpeechSynthesisUtterance(todayNotes[activeIndex][language]);
      utterance.lang = language === "fa" ? "fa-IR" : "en-US";
      utterance.rate = language === "fa" ? 0.92 : 0.84;
      utterance.pitch = language === "fa" ? 1 : 0.72;
      utterance.volume = 1;
      const preferredVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith(language === "fa" ? "fa" : "en"));
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.onend = utterance.onerror = () => {
        isSpeaking = false;
        speakButton.setAttribute("aria-pressed", "false");
        if (speakLabel) speakLabel.textContent = language === "fa" ? "خوانش فارسی" : "خوانش حماسی";
      };
      isSpeaking = true;
      speakButton.setAttribute("aria-pressed", "true");
      if (speakLabel) speakLabel.textContent = "توقف خوانش";
      window.speechSynthesis.speak(utterance);
    });
    window.speechSynthesis?.addEventListener?.("voiceschanged", () => { voices = window.speechSynthesis.getVoices(); });

    copyButton?.addEventListener("click", async () => {
      const text = todayNotes[activeIndex][language];
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.append(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      if (copyLabel) copyLabel.textContent = "کپی شد ✓";
      status.textContent = language === "fa" ? "متن کپی شد." : "Text copied.";
      window.setTimeout(() => { if (copyLabel) copyLabel.textContent = "کپی متن"; }, 1700);
    });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initDailyMotivation, { once: true });
  else initDailyMotivation();
})();
