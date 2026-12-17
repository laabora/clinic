// ============================================================
//  build.mjs — يبني صفحات الموقع من data.mjs
//  التشغيل:  node build.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";
// نسخة التخصص: node build.mjs  (أسنان، يكتب في الجذر)
//               VARIANT=pharmacy node build.mjs  (يكتب في dist/pharmacy)
const VARIANT = process.env.VARIANT || "";
const dataMod = VARIANT ? await import(`./variants/${VARIANT}.mjs`) : await import("./data.mjs");
const { site, ui, hero, why, services, doctors, reviews, faq, beforeAfter, articles } = dataMod;

const ORIGIN = site.base || "https://laabora.github.io/clinic/";
const OUT = VARIANT ? `dist/${VARIANT}` : ".";

/* ---------- أدوات ---------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wa = (t, msg) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
const waHref = (msg) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;

function write(file, html) {
  const full = path.join(OUT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
  console.log("  " + file);
}

/* ---------- أيقونات ---------- */
const LOGO_MARK = '<path d="M12 20.6S4.4 15.7 4.4 10.4A4.5 4.5 0 0 1 12 7.3a4.5 4.5 0 0 1 7.6 3.1c0 5.3-7.6 10.2-7.6 10.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 9.4v4.4M9.8 11.6h4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
const ICONS = {
  logo: LOGO_MARK,
  tooth: '<path d="M12 3.2c-1.5 0-2.2.7-3.4.7-1.1 0-1.7-.6-3-.3C3.9 4.2 3 6.5 3 8.6c0 2.2.9 3.6 1.4 5.6.4 1.6.5 3.4.9 4.7.3 1 .8 1.9 1.6 1.9.9 0 1.2-1 1.5-2.3.3-1.3.5-2.9 1.4-2.9s1.1 1.6 1.4 2.9c.3 1.3.6 2.3 1.5 2.3.8 0 1.3-.9 1.6-1.9.4-1.3.5-3.1.9-4.7.5-2 1.4-3.4 1.4-5.6 0-2.1-.9-4.4-2.6-5-1.3-.3-1.9.3-3 .3-1.2 0-1.9-.7-3.4-.7Z"/>',
  implant: '<path d="M12 2v6m0 0-2.5 3M12 8l2.5 3M6 14h12M8 14v6a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-6"/>',
  braces: '<path d="M4 8h16M4 8v4m16-4v4M4 16h16M4 16v-4m16 4v-4M8 8v8m8-8v8"/>',
  whitening: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3"/>',
  heart: '<path d="M12 21s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.4-7 10-7 10Z"/>',
  clean: '<path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="16" r="3"/>',
  phone: '<path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.3 0 .7-.2 1l-2.2 2.3Z" fill="currentColor"/>',
  pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
  pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9.5 6.5 6.5 9.5"/>',
  flask: '<path d="M9 3h6M10 3v6l-4.6 8.4A2 2 0 0 0 7.2 21h9.6a2 2 0 0 0 1.8-3.6L14 9V3"/><path d="M7.5 15h9"/>',
  scan: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M8 4v16"/>',
  paw: '<circle cx="7" cy="9" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="17" cy="9" r="2"/><path d="M12 12c-2.5 0-4.5 2-4.5 4.2 0 1.6 1.2 2.8 2.8 2.8.9 0 1.2-.4 1.7-.4s.8.4 1.7.4c1.6 0 2.8-1.2 2.8-2.8C16.5 14 14.5 12 12 12Z"/>',
  drop: '<path d="M12 3s6 6.2 6 10.2A6 6 0 0 1 6 13.2C6 9.2 12 3 12 3Z"/>',
  shield: '<path d="M12 3 5 6v6c0 4.2 3 7.4 7 9 4-1.6 7-4.8 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  syringe: '<path d="M14 3l7 7M17 6l-9 9-3 1-1 3 3-1 1-3 9-9"/>'
};
const WA_PATH = '<path d="M17.5 14.4c-.3-.2-1.8-.9-2-.9-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.4.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3M12.1 21.8h-.1c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2 0-5.4 4.4-9.9 9.9-9.9 2.6 0 5.1 1 7 2.9 1.9 1.9 2.9 4.4 2.9 7 0 5.5-4.4 9.9-9.9 9.9m8.4-18.3C18.4 1.3 15.4 0 12.1 0 5.5 0 .2 5.3.2 11.9c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.7c1.7.9 3.7 1.4 5.7 1.4h.1c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.4" fill="currentColor"/>';
const ico = (name, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
const waIco = (cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${WA_PATH}</svg>`;
// نسخ التخصصات اللي مش عندها صور حقيقية: بنعرض لوحة أيقونة بدل صورة عيادة أسنان
const PHOTOS = site.photos !== false;
const HERO_ICON = site.heroIcon || "heart";
const HERO_SRC = site.heroImg !== undefined ? site.heroImg : (PHOTOS ? "clinic-hero.jpg" : "");
const TOOLS_SRC = site.toolsImg !== undefined ? site.toolsImg : (PHOTOS ? "clinic-tools.jpg" : "");
const SIDE_SRC = site.sideImg !== undefined ? site.sideImg : HERO_SRC;
const artPanel = (cls = "") => `<div class="hero-frame hero-frame-icon ${cls}">${ico(HERO_ICON, "hero-ico")}</div>`;

/* ---------- مسارات ---------- */
function hrefs(lang, depth) {
  const base = VARIANT ? "../".repeat(depth + 2) : (depth === 0 ? "" : "../".repeat(depth));
  const inLang = lang === "ar" ? "" : "en/";
  return {
    base,
    home: base + "index.html",
    services: base + "services/",
    service: (slug) => `${base}services/${slug}.html`,
    articles: base + "articles/",
    article: (slug) => `${base}articles/${slug}.html`,
    admin: base + "admin.html",
    other: lang === "ar" ? base + "en/index.html" : base + "../index.html",
    enHome: base + "en/index.html",
    css: base + "assets/css/style.css?v=10",
    js: base + "assets/js/",
    img: base + "assets/img/"
  };
}

/* ---------- الهيدر والفوتر ---------- */
function header(t, h, lang, active) {
  const b = site.brand[lang];
  const nav = [
    ["services", t.nav.services, h.base + "index.html#services"],
    ["why", t.nav.why, h.base + "index.html#why"],
    ["doctors", t.nav.doctors, h.base + "index.html#doctors"],
    ["articles", t.nav.articles, h.articles + "index.html"],
    ["book", t.nav.book, h.base + "index.html#book"]
  ];
  return `<header class="site-header" id="top">
  <div class="wrap header-inner">
    <a class="brand" href="${h.home}">
      <span class="brand-mark" aria-hidden="true">${ico("logo")}</span>
      <span class="brand-text"><strong>${esc(b.name)}</strong><small>${esc(b.tagline)}</small></span>
    </a>
    <nav class="nav" id="nav" aria-label="القائمة الرئيسية">
      ${nav.map(([k, label, href]) => `<a href="${href}"${k === active ? ' class="is-active"' : ""}>${esc(label)}</a>`).join("\n      ")}
    </nav>
    <div class="header-actions">
      <a class="lang-switch" href="${h.other}" hreflang="${lang === "ar" ? "en" : "ar"}">${esc(t.otherLang)}</a>
      <a class="btn btn-wa btn-sm js-wa" data-msg="${lang === "ar" ? "السلام عليكم، عايز أحجز موعد" : "Hello, I would like to book an appointment"}" href="${waHref(lang === "ar" ? "السلام عليكم، عايز أحجز موعد" : "Hello, I would like to book an appointment")}" target="_blank" rel="noopener">${waIco()}<span class="hide-sm">${esc(t.book)}</span></a>
      <button class="nav-toggle" id="navToggle" aria-label="القائمة" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

function footer(t, h, lang) {
  const b = site.brand[lang];
  const L = lang === "ar";
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <a class="brand brand-light" href="${h.home}">
        <span class="brand-mark" aria-hidden="true">${ico("logo")}</span>
        <span class="brand-text"><strong>${esc(b.name)}</strong><small>${esc(b.tagline)}</small></span>
      </a>
      <p class="footer-about">${esc(site.about ? site.about[L ? "ar" : "en"] : (L ? "عيادة أسنان متخصصة في التجميل والزراعة والتقويم، هدفها إن الزيارة تبقى سهلة ومريحة من أول تليفون لآخر متابعة." : "A dental clinic focused on cosmetic work, implants and orthodontics, built so a visit is easy from the first call to the last follow-up."))}</p>
    </div>
    <div>
      <h4>${esc(t.quickLinks)}</h4>
      <ul class="footer-links">
        <li><a href="${h.base}index.html#services">${esc(t.nav.services)}</a></li>
        <li><a href="${h.base}index.html#doctors">${esc(t.nav.doctors)}</a></li>
        <li><a href="${h.articles}index.html">${esc(t.nav.articles)}</a></li>
        <li><a href="${h.base}index.html#book">${esc(t.nav.book)}</a></li>
        <li><a href="${h.admin}">${L ? "لوحة الإدارة" : "Admin panel"}</a></li>
      </ul>
    </div>
    <div>
      <h4>${esc(t.contact)}</h4>
      <ul class="footer-links">
        <li><a class="js-tel" href="tel:${site.phone}" dir="ltr">${esc(site.phoneDisplay)}</a></li>
        <li><a class="js-wa" href="${waHref(L ? "السلام عليكم" : "Hello")}" target="_blank" rel="noopener">${esc(t.whatsappLine)}</a></li>
        <li>${esc(site.address[lang])}</li>
        <li>${L ? "السبت – الخميس: 10 ص – 9 م" : "Sat – Thu: 10 am – 9 pm"}</li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-bottom"><p>© <span id="year">2026</span> ${esc(b.name)}. ${esc(t.rights)}.</p></div>
</footer>
<div class="mobile-bar">
  <a class="mb-btn mb-call js-tel" href="tel:${site.phone}">${ico("phone")}${esc(t.callShort)}</a>
  <a class="mb-btn mb-wa js-wa" data-msg="${L ? "السلام عليكم، عايز أحجز موعد" : "Hello, I would like to book an appointment"}" href="${waHref(L ? "السلام عليكم، عايز أحجز موعد" : "Hello, I would like to book an appointment")}" target="_blank" rel="noopener">${waIco()}${esc(t.bookWa)}</a>
</div>
<a class="wa-float js-wa" data-msg="${L ? "السلام عليكم، عايز أحجز موعد" : "Hello, I would like to book an appointment"}" href="${waHref(L ? "السلام عليكم" : "Hello")}" target="_blank" rel="noopener" aria-label="WhatsApp">${waIco("")}</a>`;
}

/* ---------- شريط النسخة التجريبية ---------- */
function demoBar(lang) {
  const L = lang === "ar";
  if (!site.demo) return "";
  return `<div class="demo-bar" role="note">
  <div class="wrap demo-inner">
    <strong>${L ? "نسخة تجريبية (قالب)" : "Demo template"}</strong>
    <span>${L ? "ده قالب موقع للعرض بمحتوى وهمي — مش عيادة حقيقية. الأسماء والأرقام والتقييمات كلها نماذج، والحجز بيتسجل في قاعدة بيانات تجريبية مش عيادة حقيقية، فمفيش ميعاد محجوز فعلاً." : "This is a demo template with sample content, not a real clinic. Names, numbers and ratings are placeholders, and bookings go to a demo database that no real clinic reads."}</span>
  </div>
</div>`;
}

/* ---------- الصفحة ---------- */
function page({ lang, t, h, title, desc, canonical, body, extraHead = "", bodyClass = "" }) {
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}" data-skin="${site.skin || "dental"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#0C4A42" />
<title>${site.demo ? (lang === "ar" ? "[نسخة تجريبية] " : "[Demo] ") : ""}${esc(title)}</title>
<meta name="description" content="${esc((site.demo ? (lang === "ar" ? "نسخة تجريبية (قالب موقع) بمحتوى وهمي للعرض — " : "Demo template with sample content — ") : "") + desc)}" />
${site.demo ? '<meta name="robots" content="noindex" />' : ""}
<link rel="canonical" href="${ORIGIN}${canonical}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="${lang === "ar" ? "ar_EG" : "en_US"}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:image" content="${ORIGIN}assets/img/${PHOTOS ? "clinic-hero.jpg" : "favicon.svg"}" />
<meta property="og:url" content="${ORIGIN}${canonical}" />
<link rel="alternate" hreflang="${lang === "ar" ? "en" : "ar"}" href="${ORIGIN}${lang === "ar" ? "en/" + canonical.replace(/^en\//, "") : canonical.replace(/^en\//, "")}" />
<link rel="icon" href="${h.base}assets/img/favicon.svg" type="image/svg+xml" />
<link rel="manifest" href="${h.base}manifest.webmanifest" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-title" content="${esc(site.brand[lang].name)}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Tajawal:wght@500;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${h.css}" />
${extraHead}
</head>
<body class="${bodyClass}">
${demoBar(lang)}
${header(t, h, lang, "")}
${body}
${footer(t, h, lang)}
<script src="${h.js}site-config.js?v=10"></script>
<script src="${h.js}store.js?v=10"></script>
<script src="${h.js}main.js?v=10"></script>
<script src="${h.js}pwa.js?v=10"></script>
${site.demo ? `<script src="${h.js}demo-guard.js?v=10"></script>` : ""}
${body.includes("data-reviews") ? `<script src="${h.js}reviews.js?v=10"></script>` : ""}
${body.includes("data-booking") ? `<script src="${h.js}booking.js?v=10"></script>` : ""}
</body>
</html>`;
}

/* ---------- مكوّنات ---------- */
function bookingBlock(t, lang, preselect) {
  const L = lang === "ar";
  const A = (ar, en) => (L ? ar : en);
  const steps = [[1, A("الخدمة", "Treatment")], [2, A("الطبيب", "Doctor")], [3, A("الموعد", "Time")], [4, A("بياناتك", "Details")], [5, A("تأكيد", "Confirm")]];
  const dow = L ? ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `<section class="section booking-section" id="book" data-booking data-preselect="${preselect || ""}">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow"><span class="dot"></span> ${A("الحجز", "Booking")}</p>
      <h2>${A("احجز موعدك في ٤ خطوات", "Book your visit in four steps")}</h2>
      <p class="sub">${A("اختار الخدمة والطبيب، شوف المواعيد الفاضية فعلًا، وأكد حجزك في أقل من دقيقة.", "Pick a treatment and a doctor, see the times that are actually free, and confirm in under a minute.")}</p>
    </header>
    <div class="book-shell">
      <div class="book-card" id="bookCard">
        <ol class="stepper" id="stepper">
          ${steps.map(([n, label], i) => `<li class="${i === 0 ? "is-active" : ""}" data-step="${n}"><button type="button"${i > 0 ? " disabled" : ""}><span class="s-num">${n}</span><span class="s-label">${esc(label)}</span></button></li>`).join("\n          ")}
        </ol>
        <form class="booking-form" id="bkForm" novalidate>
          <div class="step-pane is-active" data-pane="1">
            <h3 class="step-title">${A("إيه اللي محتاجه؟", "What do you need?")}</h3>
            <p class="step-hint">${A("اختار الخدمة اللي جاي عشانها.", "Pick the treatment you are coming for.")}</p>
            <div class="pick-grid">
              ${services.map((s) => `<label class="pick">
                <input type="radio" name="service" value="${s.slug}"${s.slug === preselect ? " checked" : ""} />
                <span class="p-ico">${ico(s.icon)}</span>
                <span class="p-body"><strong>${esc(s[lang].title)}</strong><small>${esc(s[lang].short)}</small></span>
                <span class="p-check" aria-hidden="true"></span>
              </label>`).join("\n              ")}
            </div>
          </div>
          <div class="step-pane" data-pane="2">
            <h3 class="step-title">${A("تحب تحجز مع مين؟", "Who would you like to see?")}</h3>
            <p class="step-hint">${A("اختار طبيب معين، أو سيبها للعيادة تختار المتاح.", "Choose a doctor, or leave it to the clinic.")}</p>
            <div class="pick-grid">
              <label class="pick">
                <input type="radio" name="doctor" value="any" checked />
                <span class="p-ico">${ico("heart")}</span>
                <span class="p-body"><strong>${A("أي طبيب متاح", "Any available doctor")}</strong><small>${A("أول ميعاد فاضي، أسرع اختيار.", "The first free slot, fastest option.")}</small></span>
                <span class="p-check" aria-hidden="true"></span>
              </label>
              ${doctors.map((d, i) => `<label class="pick">
                <input type="radio" name="doctor" value="doc-${i + 1}" />
                <span class="p-ico">${ico("user")}</span>
                <span class="p-body"><strong>${esc(d[lang].name)}</strong><small>${esc(d[lang].role)}</small></span>
                <span class="p-check" aria-hidden="true"></span>
              </label>`).join("\n              ")}
            </div>
          </div>
          <div class="step-pane" data-pane="3">
            <h3 class="step-title">${A("اختار اليوم والساعة", "Pick a day and a time")}</h3>
            <p class="step-hint">${A("المواعيد الفاضية بس اللي بتظهر. المواعيد المحجوزة بتتشطب.", "Only the times that are actually free are shown. Booked times are crossed out.")}</p>
            <div class="cal">
              <div class="cal-box">
                <div class="cal-head">
                  <strong id="calMonth"></strong>
                  <div class="cal-nav">
                    <button type="button" id="calPrev" aria-label="${A("الشهر اللي فات", "Previous month")}">›</button>
                    <button type="button" id="calNext" aria-label="${A("الشهر الجاي", "Next month")}">‹</button>
                  </div>
                </div>
                <div class="cal-dow">${dow.map((d) => `<span>${esc(d)}</span>`).join("")}</div>
                <div class="cal-days" id="calDays"></div>
              </div>
              <div class="slots-box" id="slotsBox"></div>
            </div>
            <p class="slot-msg" id="slotMsg" hidden></p>
          </div>
          <div class="step-pane" data-pane="4">
            <h3 class="step-title">${A("بياناتك", "Your details")}</h3>
            <p class="step-hint">${A("عشان العيادة تأكد الميعاد معاك.", "So the clinic can confirm the appointment with you.")}</p>
            <div class="form-grid">
              <label class="field full" id="fName"><span>${A("الاسم بالكامل", "Full name")}</span>
                <input type="text" id="bkName" name="name" autocomplete="name" placeholder="${A("اسمك", "Your name")}" />
                <span class="err"></span>
              </label>
              <label class="field full" id="fPhone"><span>${A("رقم الموبايل", "Mobile number")}</span>
                <input type="tel" id="bkPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr" />
                <span class="err"></span>
              </label>
              <label class="field full"><span>${A("ملاحظات (اختياري)", "Notes (optional)")}</span>
                <input type="text" id="bkNotes" name="notes" placeholder="${A("أي حاجة تحب تقولها للعيادة؟", "Anything we should know?")}" />
              </label>
            </div>
            <p class="consent"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v6c0 4.2 3 7.4 7 9 4-1.6 7-4.8 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
              <span>${A("اسمك ورقمك بيستخدموا لتأكيد الميعاد ده بس، ومش بيتشاركوا مع أي جهة تانية.", "Your name and number are used to confirm this appointment only, and are not shared with anyone else.")}</span></p>
          </div>
          <div class="step-pane" data-pane="5">
            <h3 class="step-title">${A("راجع حجزك", "Review your booking")}</h3>
            <p class="step-hint">${A("اتأكد من التفاصيل وبعدين أكد.", "Check the details, then confirm.")}</p>
            <div class="summary-list" id="reviewList"></div>
          </div>
          <div class="book-nav">
            <button type="button" class="btn btn-ghost" id="bkBack" hidden>${A("السابق", "Back")}</button>
            <span class="spacer"></span>
            <button type="button" class="btn btn-brand" id="bkNext">${A("التالي", "Next")}</button>
          </div>
          <p class="book-note" id="modeNote" hidden></p>
        </form>
      </div>
      <aside class="book-aside">
        <div class="aside-card">
          <h3>${A("ملخص حجزك", "Your booking")}</h3>
          <div class="pick-sum">
            <div><span>${A("الخدمة", "Treatment")}</span><strong id="sumService">—</strong></div>
            <div><span>${A("الطبيب", "Doctor")}</span><strong id="sumDoctor">—</strong></div>
            <div><span>${A("اليوم", "Day")}</span><strong id="sumDate">—</strong></div>
            <div><span>${A("الساعة", "Time")}</span><strong id="sumTime">—</strong></div>
          </div>
        </div>
        <div class="aside-info">
          <h3>${esc(t.hours)}</h3>
          <ul class="hours">
            <li><span>${A("السبت – الخميس", "Sat – Thu")}</span><strong>${A("10 ص – 9 م", "10 am – 9 pm")}</strong></li>
            <li><span>${A("الجمعة", "Friday")}</span><strong class="closed">${A("مغلق", "Closed")}</strong></li>
          </ul>
          <hr />
          <h3>${esc(t.address)}</h3>
          <p class="addr">${esc(site.address[lang])}</p>
          <a class="btn btn-ghost btn-block" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(site.mapQuery)}" target="_blank" rel="noopener">${ico("pin")}${esc(t.map)}</a>
          <hr />
          <p class="contact-line"><a class="js-tel" href="tel:${site.phone}" dir="ltr">${esc(site.phoneDisplay)}</a></p>
          <p class="contact-line"><a class="js-wa" href="${waHref(L ? "السلام عليكم" : "Hello")}" target="_blank" rel="noopener">${esc(t.whatsappLine)}</a></p>
        </div>
      </aside>
    </div>
  </div>
</section>`;
}

function serviceCard(s, t, h, lang) {
  return `<a class="service reveal" href="${h.service(s.slug)}">
      <span class="service-icon">${ico(s.icon)}</span>
      <h3>${esc(s[lang].title)}</h3>
      <p>${esc(s[lang].short)}</p>
      <span class="card-link">${esc(t.readMore)} ←</span>
    </a>`;
}

/* ---------- الصفحة الرئيسية ---------- */
function home(lang, depth) {
  const t = ui[lang], h = hrefs(lang, depth), H = hero[lang], W = why[lang];
  const L = lang === "ar";
  const canon = lang === "ar" ? "" : "en/";
  const body = `
<main>
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow"><span class="dot"></span> ${esc(H.eyebrow)}</p>
      <h1>${esc(H.h1a)}<br /><span class="hl">${esc(H.h1b)}</span></h1>
      <p class="lead">${esc(H.lead)}</p>
      <div class="hero-cta">
        <a class="btn btn-brand" href="#book">${L ? "احجز موعدك دلوقتي" : "Book your visit"}</a>
        <a class="btn btn-ghost js-tel" href="tel:${site.phone}">${ico("phone")}${esc(t.call)}</a>
      </div>
      <ul class="hero-points">${H.points.map((p) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>${esc(p)}</li>`).join("")}</ul>
    </div>
    <div class="hero-visual">
      ${HERO_SRC ? `<div class="hero-frame"><img src="${h.img}${HERO_SRC}" alt="${esc(L ? "من داخل المكان" : "Inside the place")}" width="1200" height="900" fetchpriority="high" /></div>` : artPanel()}
      <div class="float-card float-rating"><div class="stars" aria-label="4.9">★★★★★</div><strong>4.9 ${L ? "من 5" : "of 5"}</strong><small>${L ? "تقييم تجريبي (نموذج)" : "sample rating"}</small></div>
      <div class="float-card float-open"><span class="live-dot"></span><div><strong data-open-state>${L ? "مفتوح دلوقتي" : "Open now"}</strong><small data-open-note>${L ? "لحد 9 بالليل" : "until 9 pm"}</small></div></div>
    </div>
  </div>
  <div class="wrap stats-wrap"><ul class="stats">${H.stats.map(([n, l]) => `<li><strong>${esc(n)}</strong><span>${esc(l)}</span></li>`).join("")}</ul>${L ? '<p class="sample-tag">أرقام تجريبية للعرض</p>' : '<p class="sample-tag">Sample figures for the demo</p>'}</div>
</section>

<section class="section" id="services">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow"><span class="dot"></span> ${esc(t.nav.services)}</p>
      <h2>${L ? "كل اللي أسنانك محتاجاه في مكان واحد" : "Everything your teeth need, in one place"}</h2>
      <p class="sub">${esc(t.servicesSub)}</p>
    </header>
    <div class="cards">${services.map((s) => serviceCard(s, t, h, lang)).join("\n      ")}</div>
  </div>
</section>

<section class="section section-alt" id="why">
  <div class="wrap why-grid">
    <div class="why-visual${TOOLS_SRC ? "" : " hero-frame-icon"}">${TOOLS_SRC ? `<img src="${h.img}${TOOLS_SRC}" alt="${esc(L ? "من داخل المكان" : "Inside the place")}" width="1200" height="800" loading="lazy" />` : ico(HERO_ICON, "hero-ico")}</div>
    <div class="why-copy">
      <p class="eyebrow"><span class="dot"></span> ${esc(W.eyebrow)}</p>
      <h2>${esc(W.h2)}</h2>
      <ul class="why-list">${W.items.map(([title, text], i) => `<li><span class="why-num">0${i + 1}</span><div><h3>${esc(title)}</h3><p>${esc(text)}</p></div></li>`).join("")}</ul>
    </div>
  </div>
</section>

<section class="section" id="doctors">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow"><span class="dot"></span> ${L ? "فريق العيادة" : "The team"}</p>
      <h2>${L ? "أطباء تثق فيهم" : "Doctors you can trust"}</h2>
      <p class="sub">${L ? "كل طبيب متخصص في مجاله، وبتقدر تحجز معاه مباشرة." : "Each doctor is a specialist in their field, and you can book with them directly."} <span class="sample-tag">${L ? "(أسماء وبيانات تجريبية)" : "(sample names and data)"}</span></p>
    </header>
    <div class="doctors">${doctors.map((d) => `<article class="doctor reveal">
        <span class="avatar" aria-hidden="true">${esc(d[lang].name.replace("د. ", "").split(" ").map((w) => w[0]).join("."))}</span>
        <h3>${esc(d[lang].name)}</h3>
        <p class="role">${esc(d[lang].role)}</p>
        <p class="bio">${esc(d[lang].bio)}</p>
        <a class="btn btn-soft" href="#book" data-book-doctor="doc-${doctors.indexOf(d) + 1}">${esc(t.bookDoctor(d[lang].name.split(" ").slice(0, 3).join(" ")))}</a>
      </article>`).join("\n      ")}</div>
  </div>
</section>

<section class="section section-alt" id="before-after">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow"><span class="dot"></span> ${esc(t.beforeAfter)}</p>
      <h2>${L ? "نتايج حقيقية" : "Real results"}</h2>
      <p class="sub">${esc(t.illustrative)}</p>
    </header>
    <div class="ba-grid">${beforeAfter.map((b) => `<figure class="ba-card reveal">
        <div class="ba-pair ba-empty">
          <div class="ba-half"><span class="ba-ph">${esc(t.before)}</span></div>
          <div class="ba-half"><span class="ba-ph">${esc(t.after)}</span></div>
        </div>
        <figcaption>${esc(b[lang])} · <span class="muted">${L ? "مكان مخصص لصور العيادة الحقيقية بعد موافقة المرضى" : "reserved for the clinic's own consented photos"}</span></figcaption>
      </figure>`).join("")}</div>
  </div>
</section>

<section class="section" id="reviews">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow"><span class="dot"></span> ${esc(t.nav.reviews)}</p>
      <h2>${L ? "كلامهم أحسن من كلامنا" : "In their words"}</h2>
      <p class="sub sample-tag" id="reviewsNote">${L ? "آراء تجريبية للعرض — تتغير لآراء المرضى الحقيقية" : "Sample reviews for the demo — replaced with real patient reviews"}</p>
    </header>
    <div class="reviews" data-reviews>${reviews.map((r) => `<figure class="review reveal">
        <div class="stars" aria-label="5">★★★★★</div>
        <blockquote>${esc(r[lang].text)}</blockquote>
        <figcaption><span class="avatar avatar-sm">${esc(r[lang].name[0])}</span> ${esc(r[lang].name)}</figcaption>
      </figure>`).join("")}</div>
  </div>
</section>

<section class="section" id="articles">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow"><span class="dot"></span> ${esc(t.articlesTitle)}</p>
      <h2>${L ? "مقالات تفيدك" : "Worth reading"}</h2>
      <p class="sub">${esc(t.articlesSub)}</p>
    </header>
    <div class="cards cards-3">${articles.map((a) => `<a class="article-card reveal" href="${h.article(a.slug)}">
        <h3>${esc(a[lang].title)}</h3>
        <p>${esc(a[lang].excerpt)}</p>
        <span class="card-link">${esc(t.readMore)} ←</span>
      </a>`).join("")}</div>
  </div>
</section>

${bookingBlock(t, lang, "")}

<section class="section" id="faq">
  <div class="wrap faq-wrap">
    <header class="section-head">
      <p class="eyebrow"><span class="dot"></span> ${esc(t.faqTitle)}</p>
      <h2>${L ? "أسئلة بييسألها معظم المرضى" : "What patients ask most"}</h2>
    </header>
    ${faq.map((f) => `<details class="faq"><summary>${esc(f[lang][0])}</summary><p>${esc(f[lang][1])}</p></details>`).join("\n    ")}
  </div>
</section>
</main>`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: site.brand[lang].name,
    image: ORIGIN + (HERO_SRC ? "assets/img/" + HERO_SRC : "assets/img/favicon.svg"),
    telephone: site.phone,
    url: ORIGIN + canon,
    priceRange: "EGP",
    address: { "@type": "PostalAddress", streetAddress: site.address[lang], addressLocality: site.city[lang], addressCountry: "EG" },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: site.hours.open, closes: site.hours.close }]
  };

  return page({
    lang, t, h,
    title: site.seo ? site.seo.title[L ? "ar" : "en"] : (L ? "عيادة سما للأسنان | تجميل وزراعة وتقويم الأسنان" : "Sama Dental | Cosmetic, implant and orthodontic care"),
    desc: site.seo ? site.seo.desc[L ? "ar" : "en"] : (L ? "عيادة سما للأسنان — تجميل وزراعة وتقويم الأسنان بأحدث الأجهزة، تعقيم كامل، وحجز مواعيد أونلاين. احجز على واتساب في دقيقة." : "Sama Dental — cosmetic dentistry, implants and orthodontics with modern equipment, full sterilisation and online booking. Book on WhatsApp in a minute."),
    canonical: canon,
    extraHead: `<script type="application/ld+json">${JSON.stringify(schema)}</script>`,
    body
  });
}

/* ---------- صفحة خدمة ---------- */
function servicePage(lang, depth, s) {
  const t = ui[lang], h = hrefs(lang, depth), L = lang === "ar";
  const c = s[lang];
  const canon = (L ? "" : "en/") + `services/${s.slug}.html`;
  const body = `
<main>
<section class="page-hero">
  <div class="wrap">
    <nav class="crumbs" aria-label="breadcrumb"><a href="${h.home}">${esc(t.home)}</a> / <a href="${h.base}index.html#services">${esc(t.nav.services)}</a></nav>
    <p class="eyebrow"><span class="dot"></span> ${esc(s[lang].title)}</p>
    <h1>${esc(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    <div class="hero-cta">
      <a class="btn btn-wa js-wa" data-msg="${esc((L ? "السلام عليكم، عايز أحجز: " : "Hello, I would like to book: ") + c.title)}" href="${waHref((L ? "السلام عليكم، عايز أحجز: " : "Hello, I would like to book: ") + c.title)}" target="_blank" rel="noopener">${waIco()}${esc(t.bookWa)}</a>
      <a class="btn btn-ghost js-tel" href="tel:${site.phone}">${ico("phone")}${esc(t.call)}</a>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap detail-grid">
    <div>
      <h2>${L ? "إيه اللي بنعمله" : "What we do"}</h2>
      <ul class="check-list">${c.bullets.map((b) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>${esc(b)}</li>`).join("")}</ul>
      <h2 class="mt">${L ? "خطوات العلاج" : "How treatment goes"}</h2>
      <ol class="steps">${c.steps.map(([title, text], i) => `<li><span class="why-num">0${i + 1}</span><div><h3>${esc(title)}</h3><p>${esc(text)}</p></div></li>`).join("")}</ol>
    </div>
    <aside class="side-card">
      ${SIDE_SRC ? `<img src="${h.img}${SIDE_SRC}" alt="" width="1200" height="900" loading="lazy" />` : ""}
      <div class="side-body">
        <h3>${esc(site.brand[lang].name)}</h3>
        <p>${esc(site.address[lang])}</p>
        <a class="btn btn-wa btn-block js-wa" href="${waHref((L ? "السلام عليكم، عايز أحجز: " : "Hello, I would like to book: ") + c.title)}" target="_blank" rel="noopener">${waIco()}${esc(t.book)}</a>
        <a class="btn btn-ghost btn-block js-tel" href="tel:${site.phone}">${ico("phone")}${esc(site.phoneDisplay)}</a>
      </div>
    </aside>
  </div>
</section>

<section class="section section-alt">
  <div class="wrap faq-wrap">
    <header class="section-head"><h2>${esc(t.faqTitle)}</h2></header>
    ${c.faq.map((f) => `<details class="faq"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("\n    ")}
  </div>
</section>

${bookingBlock(t, lang, s.slug)}

<section class="section">
  <div class="wrap">
    <header class="section-head"><h2>${esc(t.allServices)}</h2></header>
    <div class="cards">${services.filter((x) => x.slug !== s.slug).map((x) => serviceCard(x, t, h, lang)).join("")}</div>
  </div>
</section>
</main>`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: c.h1,
    description: c.meta,
    procedureType: "https://schema.org/NoninvasiveProcedure",
    provider: { "@type": "Dentist", name: site.brand[lang].name, telephone: site.phone, address: site.address[lang] }
  };

  return page({
    lang, t, h, title: `${c.title} | ${site.brand[lang].name}`,
    desc: c.meta, canonical: canon,
    extraHead: `<script type="application/ld+json">${JSON.stringify(schema)}</script>`,
    body
  });
}

/* ---------- صفحة مقال ---------- */
function articlePage(lang, depth, a) {
  const t = ui[lang], h = hrefs(lang, depth), L = lang === "ar";
  const c = a[lang];
  const canon = (L ? "" : "en/") + `articles/${a.slug}.html`;
  const words = c.sections.reduce((n, [, text]) => n + text.split(/\s+/).length, 0);
  const mins = Math.max(2, Math.round(words / 180));
  const body = `
<main>
<article class="article">
  <div class="wrap article-wrap">
    <nav class="crumbs" aria-label="breadcrumb"><a href="${h.home}">${esc(t.home)}</a> / <a href="${h.articles}index.html">${esc(t.articlesTitle)}</a></nav>
    <h1>${esc(c.title)}</h1>
    <p class="article-meta">${mins} ${esc(t.minRead)} · ${esc(site.brand[lang].name)}</p>
    <p class="lead">${esc(c.excerpt)}</p>
    ${c.sections.map(([title, text]) => `<h2>${esc(title)}</h2><p>${esc(text)}</p>`).join("\n    ")}
    <div class="article-cta">
      <h2>${L ? "عندك سؤال عن حالتك؟" : "A question about your own case?"}</h2>
      <p>${L ? "احجز استشارة، وهنشرحلك الخيارات والتكلفة قبل أي علاج." : "Book a consultation and we will explain the options and cost before any treatment."}</p>
      <a class="btn btn-wa js-wa" href="${waHref((L ? "السلام عليكم، قريت مقال " : "Hello, I read the article ") + c.title)}" target="_blank" rel="noopener">${waIco()}${esc(t.bookWa)}</a>
    </div>
    <p class="back"><a href="${h.articles}index.html">← ${esc(t.articlesTitle)}</a></p>
  </div>
</article>
</main>`;

  const schema = {
    "@context": "https://schema.org", "@type": "MedicalWebPage",
    headline: c.title, description: c.meta,
    inLanguage: t.lang,
    publisher: { "@type": "Organization", name: site.brand[lang].name },
    about: { "@type": "MedicalCondition", name: c.title }
  };

  return page({
    lang, t, h, title: `${c.title} | ${site.brand[lang].name}`,
    desc: c.meta, canonical: canon,
    extraHead: `<script type="application/ld+json">${JSON.stringify(schema)}</script>`,
    body
  });
}

/* ---------- فهرس المقالات ---------- */
function articlesIndex(lang, depth) {
  const t = ui[lang], h = hrefs(lang, depth), L = lang === "ar";
  const canon = (L ? "" : "en/") + "articles/index.html";
  const body = `
<main>
<section class="page-hero">
  <div class="wrap">
    <nav class="crumbs" aria-label="breadcrumb"><a href="${h.home}">${esc(t.home)}</a></nav>
    <h1>${esc(t.articlesTitle)}</h1>
    <p class="lead">${esc(t.articlesSub)}</p>
  </div>
</section>
<section class="section">
  <div class="wrap cards cards-3">${articles.map((a) => `<a class="article-card reveal" href="${h.article(a.slug)}">
      <h3>${esc(a[lang].title)}</h3>
      <p>${esc(a[lang].excerpt)}</p>
      <span class="card-link">${esc(t.readMore)} ←</span>
    </a>`).join("")}</div>
</section>
</main>`;
  return page({ lang, t, h, title: `${t.articlesTitle} | ${site.brand[lang].name}`, desc: t.articlesSub, canonical: canon, body });
}

/* ---------- لوحة الإدارة ---------- */
function adminPage() {
  const t = ui.ar, h = hrefs("ar", 0);
  const body = `
<main class="admin">
  <div class="wrap">
    <section class="admin-login" id="adminLogin" hidden>
      <h2>تسجيل دخول العيادة</h2>
      <p class="sub">اللوحة دي مربوطة بقاعدة بيانات العيادة، فمحتاجة حساب العيادة (إيميل وباسورد) عشان تشوف الحجوزات.</p>
      <form id="loginForm" class="login-form" autocomplete="on">
        <label><span>الإيميل</span><input type="email" id="loginEmail" autocomplete="username" required /></label>
        <label><span>الباسورد</span><input type="password" id="loginPassword" autocomplete="current-password" required /></label>
        <button class="btn" type="submit" id="loginBtn">دخول</button>
        <p class="login-err" id="loginErr" hidden></p>
      </form>
    </section>
    <div id="adminApp" hidden>
    <header class="admin-head">
      <div>
        <h1>لوحة إدارة العيادة</h1>
        <p class="sub">الحجوزات، والخدمات، والأطباء، والمواعيد — من غير كود.</p>
      </div>
      <div class="admin-actions">
        <span class="mode-pill" id="modePill">وضع العرض</span>
        <a class="btn btn-ghost btn-sm" href="index.html">الموقع</a>
        <button class="btn btn-ghost btn-sm" id="logoutBtn" hidden>خروج</button>
      </div>
    </header>

    <p class="admin-note" id="modeNote">وضع العرض: البيانات محفوظة على الجهاز ده بس (المتصفح). لتشغيل اللوحة للدكتور على موبايله وعلى أجهزة مختلفة، محتاجة قاعدة بيانات — التفاصيل في README.</p>

    <nav class="tabs" role="tablist">
      <button class="tab is-active" data-tab="bookings" role="tab">الحجوزات</button>
      <button class="tab" data-tab="report" role="tab">التقرير الشهري</button>
      <button class="tab" data-tab="services" role="tab">الخدمات</button>
      <button class="tab" data-tab="doctors" role="tab">الأطباء</button>
      <button class="tab" data-tab="reviews" role="tab">التقييمات</button>
      <button class="tab" data-tab="hours" role="tab">المواعيد</button>
      <button class="tab" data-tab="data" role="tab">نسخ البيانات</button>
    </nav>

    <section class="tab-panel is-active" data-panel="bookings">
      <div class="panel-head">
        <h2>الحجوزات</h2>
        <div class="panel-tools">
          <select id="bookingFilter"><option value="upcoming">الجاية</option><option value="all">كلها</option><option value="past">اللي فاتت</option></select>
          <button class="btn btn-ghost btn-sm" id="refreshBookings">تحديث</button>
        </div>
      </div>
      <div id="bookingsList" class="bookings"></div>
    </section>

    <section class="tab-panel" data-panel="report">
      <div class="panel-head">
        <h2>التقرير الشهري</h2>
        <div class="panel-tools">
          <select id="reportMonth" aria-label="الشهر"></select>
          <button class="btn btn-ghost btn-sm" id="reportPrint">طباعة / PDF</button>
          <button class="btn btn-soft btn-sm" id="reportShare">مشاركة</button>
        </div>
      </div>
      <p class="admin-note">ملخص الشهر اللي تختاره: عدد الحجوزات، الخدمات الأكثر طلباً، وأكثر الأيام والأوقات ازدحاماً. اطبعه أو احفظه PDF وابعته للدكتور في آخر الشهر.</p>
      <div id="reportBody" class="report"></div>
    </section>

    <section class="tab-panel" data-panel="services">
      <div class="panel-head"><h2>الخدمات</h2><button class="btn btn-soft btn-sm" id="addService">+ خدمة</button></div>
      <div id="servicesList" class="edit-list"></div>
    </section>

    <section class="tab-panel" data-panel="doctors">
      <div class="panel-head"><h2>الأطباء</h2><button class="btn btn-soft btn-sm" id="addDoctor">+ طبيب</button></div>
      <div id="doctorsList" class="edit-list"></div>
    </section>

    <section class="tab-panel" data-panel="reviews">
      <div class="panel-head"><h2>تقييمات المرضى</h2><button class="btn btn-soft btn-sm" id="addReview">+ تقييم</button></div>
      <p class="admin-note">اكتب التقييمات الحقيقية اللي المرضى قالوها (من جوجل أو من العيادة). اللي تكتبه هنا بيظهر على الموقع مكان الآراء التجريبية.</p>
      <div id="reviewsList" class="edit-list"></div>
    </section>

    <section class="tab-panel" data-panel="hours">
      <div class="panel-head"><h2>المواعيد</h2></div>
      <div class="edit-card">
        <label><span>بداية العمل</span><input type="time" id="hoursOpen" /></label>
        <label><span>آخر موعد</span><input type="time" id="hoursClose" /></label>
        <label><span>مدة الجلسة (دقيقة)</span><input type="number" id="slotMinutes" min="15" max="120" step="15" /></label>
        <label class="check"><input type="checkbox" id="closedFriday" /> <span>الجمعة مقفول</span></label>
        <button class="btn btn-soft btn-sm" id="saveHours">حفظ</button>
      </div>
    </section>

    <section class="tab-panel" data-panel="data">
      <div class="panel-head"><h2>نسخ البيانات</h2></div>
      <p class="sub">نزّل نسخة من بيانات العيادة، أو استورد نسخة قديمة.</p>
      <div class="panel-tools">
        <button class="btn btn-soft btn-sm" id="exportData">تنزيل JSON</button>
        <label class="btn btn-ghost btn-sm file-btn">استيراد JSON<input type="file" id="importData" accept="application/json" hidden /></label>
      </div>
      <pre class="json-view" id="dataView"></pre>
    </section>
    </div>
  </div>
</main>`;
  return page({
    lang: "ar", t, h,
    title: "لوحة إدارة العيادة",
    desc: "لوحة إدارة حجوزات وخدمات وأطباء العيادة.",
    canonical: "admin.html",
    body,
    bodyClass: "admin-body",
    extraHead: `<meta name="robots" content="noindex" />`
  }).replace(`<script src="${h.js}pwa.js?v=10"></script>`, `<script src="${h.js}pwa.js?v=10"></script>
<script src="${h.js}admin.js?v=10"></script>`);
}

/* ---------- التشغيل ---------- */
console.log("بناء الموقع…");
write("index.html", home("ar", 0));
write("en/index.html", home("en", 1));
write("articles/index.html", articlesIndex("ar", 1));
write("en/articles/index.html", articlesIndex("en", 2));
services.forEach((s) => {
  write(`services/${s.slug}.html`, servicePage("ar", 1, s));
  write(`en/services/${s.slug}.html`, servicePage("en", 2, s));
});
articles.forEach((a) => {
  write(`articles/${a.slug}.html`, articlePage("ar", 1, a));
  write(`en/articles/${a.slug}.html`, articlePage("en", 2, a));
});
write("admin.html", adminPage());

/* site-config.js */
write("assets/js/site-config.js", `/* إعدادات العيادة — مولّد من data.mjs */
window.CLINIC = ${JSON.stringify({
  demo: !!site.demo,
  whatsapp: site.whatsapp,
  phone: site.phone,
  name: site.brand.ar.name,
  nameEn: site.brand.en.name,
  address: site.address.ar,
  hours: site.hours,
  slotMinutes: site.slotMinutes,
  supabase: site.supabase
}, null, 2)};
`);

/* PWA: manifest + service worker */
write("manifest.webmanifest", JSON.stringify({
  name: site.brand.ar.name + " — " + site.brand.ar.tagline,
  short_name: site.brand.ar.name,
  description: (site.seo ? site.seo.desc.ar : site.brand.ar.tagline),
  lang: "ar",
  dir: "rtl",
  start_url: "./",
  scope: "./",
  display: "standalone",
  background_color: "#FBFAF6",
  theme_color: "#0C4A42",
  icons: [
    { src: "assets/img/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    { src: "assets/img/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
  ]
}, null, 2));

write("sw.js", `/* service worker — قالب العيادة */
const CACHE = "clinic-v10";
const CORE = ["./", "index.html", "manifest.webmanifest", "assets/css/style.css", "assets/js/site-config.js", "assets/js/main.js", "assets/img/favicon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
    return res;
  })));
});
`);

/* sitemap */
const urls = [
  "", "en/", "articles/", "en/articles/", "admin.html",
  ...services.map((s) => `services/${s.slug}.html`),
  ...services.map((s) => `en/services/${s.slug}.html`),
  ...articles.map((a) => `articles/${a.slug}.html`),
  ...articles.map((a) => `en/articles/${a.slug}.html`)
];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${ORIGIN}${u}</loc><lastmod>2026-12-05</lastmod></url>`).join("\n")}
</urlset>
`);
console.log("تم.");
