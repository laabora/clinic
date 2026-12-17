/* =========================================================
   سلوك الموقع
   ========================================================= */
(function () {
  "use strict";

  var cfg = window.CLINIC || {};
  var EN = document.documentElement.lang === "en";
  var waNumber = (cfg.whatsapp || "").replace(/[^0-9]/g, "");
  var phone = (cfg.phone || "").replace(/[^0-9+]/g, "");

  /* ---------- 1. روابط واتساب والتليفون ---------- */
  function waLink(msg) {
    var base = "https://wa.me/" + waNumber;
    return msg ? base + "?text=" + encodeURIComponent(msg) : base;
  }

  document.querySelectorAll(".js-wa").forEach(function (el) {
    var msg = el.getAttribute("data-msg") || "";
    if (waNumber) el.setAttribute("href", waLink(msg));
  });

  document.querySelectorAll(".js-tel").forEach(function (el) {
    if (phone) el.setAttribute("href", "tel:" + phone);
  });

  /* ---------- 2. قائمة الموبايل ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "فتح القائمة");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "قفل القائمة" : "فتح القائمة");
    });

    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
    });
  }

  /* ---------- 3. حالة العيادة (مفتوح / مغلق) ---------- */
  var openCard = document.querySelector(".float-open");
  if (openCard) {
    var OPEN_HOUR = 10;
    var CLOSE_HOUR = 21;
    var FRIDAY = 5;
    var DAYS = EN ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] : ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];
    var now = new Date();
    var h = now.getHours() + now.getMinutes() / 60;
    var isOpen = now.getDay() !== FRIDAY && h >= OPEN_HOUR && h < CLOSE_HOUR;

    var strongEl = openCard.querySelector("strong");
    var smallEl = openCard.querySelector("small");

    if (isOpen) {
      strongEl.textContent = EN ? "Open now" : "مفتوح دلوقتي";
      smallEl.textContent = EN ? "until 9 pm" : "لحد 9 بالليل";
    } else {
      var label = "";
      for (var i = 0; i < 8; i++) {
        var d = new Date(now.getTime() + i * 86400000);
        if (d.getDay() === FRIDAY) continue;
        if (i === 0 && h >= OPEN_HOUR) continue;
        label = EN
          ? (i === 0 ? "We open at 10 am" : i === 1 ? "Open tomorrow at 10 am" : "Open " + DAYS[d.getDay()] + " at 10 am")
          : (i === 0 ? "نفتح 10 الصبح" : i === 1 ? "نفتح بكرة 10 الصبح" : "نفتح " + DAYS[d.getDay()] + " 10 الصبح");
        break;
      }
      openCard.classList.add("is-closed");
      strongEl.textContent = EN ? "Closed now" : "مغلق دلوقتي";
      smallEl.textContent = label;
    }
  }

  /* ---------- 4. خط تحت الهيدر عند النزول ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 5. نموذج الحجز → رسالة واتساب ---------- */
  var form = document.getElementById("bookingForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var name = (d.get("name") || "").toString().trim();
      var tel = (d.get("phone") || "").toString().trim();
      var service = (d.get("service") || "").toString().trim();
      var day = (d.get("day") || "").toString().trim();

      var lines = [
        "السلام عليكم، عايز أحجز موعد في " + (cfg.name || "العيادة"),
        "الاسم: " + name,
        "الموبايل: " + tel,
        "الخدمة: " + service
      ];
      if (day) lines.push("اليوم المفضل: " + day);

      var url = waLink(lines.join("\n"));
      var win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
    });
  }

  /* ---------- 6. ظهور تدريجي للعناصر ---------- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- 7. السنة في الفوتر ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
