/* =========================================================
   الحجز: أيام + أوقات متاحة + إرسال
   ========================================================= */
(function () {
  "use strict";
  var cfg = window.CLINIC || {};
  var H = cfg.hours || { open: "10:00", close: "21:00", closedDays: [5] };
  var STEP = cfg.slotMinutes || 30;
  var DEMO = !!cfg.demo;
  var DAYS_AHEAD = 14;

  function toMin(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hhmm(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }

  var root = document.querySelector("[data-booking]");
  if (!root) return;

  var dayStrip = root.querySelector("#dayStrip");
  var slotGrid = root.querySelector("#slotGrid");
  var slotMsg = root.querySelector("#slotMsg");
  var form = root.querySelector("#bookingForm");
  var modeNote = root.querySelector("#modeNote");
  var selected = { date: null, time: null };
  var taken = {};

  var LOCALE = document.documentElement.lang === "en" ? "en-GB" : "ar-EG";

  function days() {
    var out = [], now = new Date();
    for (var i = 0; i < DAYS_AHEAD; i++) {
      var d = new Date(now.getTime() + i * 86400000);
      if ((H.closedDays || []).indexOf(d.getDay()) > -1) continue;
      out.push(d);
    }
    return out;
  }

  function renderDays() {
    dayStrip.innerHTML = "";
    days().forEach(function (d, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "day-chip" + (i === 0 ? " is-selected" : "");
      b.dataset.date = iso(d);
      b.innerHTML = '<span>' + d.toLocaleDateString(LOCALE, { weekday: "short" }) + '</span><strong>' + d.getDate() + "</strong>";
      b.addEventListener("click", function () {
        dayStrip.querySelectorAll(".day-chip").forEach(function (x) { x.classList.remove("is-selected"); });
        b.classList.add("is-selected");
        selected.date = b.dataset.date; selected.time = null;
        renderSlots();
      });
      dayStrip.appendChild(b);
      if (i === 0) selected.date = iso(d);
    });
  }

  function renderSlots() {
    slotGrid.innerHTML = "";
    slotMsg.hidden = true;
    if (!selected.date) return;
    var open = toMin(H.open), close = toMin(H.close), now = new Date();
    var isToday = selected.date === iso(now);
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var any = false;

    for (var m = open; m + STEP <= close; m += STEP) {
      var t = hhmm(m);
      var key = selected.date + " " + t;
      var past = isToday && m <= nowMin + 30;
      var busy = !!taken[key];
      var b = document.createElement("button");
      b.type = "button";
      b.className = "slot" + (past || busy ? " is-off" : "");
      b.textContent = t;
      b.disabled = past || busy;
      if (!past && !busy) {
        any = true;
        b.addEventListener("click", function () {
          slotGrid.querySelectorAll(".slot").forEach(function (x) { x.classList.remove("is-selected"); });
          this.classList.add("is-selected");
          selected.time = this.textContent;
        });
      }
      slotGrid.appendChild(b);
    }
    if (!any) { slotMsg.hidden = false; slotMsg.textContent = (cfg.name ? "" : "") + (document.documentElement.lang === "en" ? "No free times that day. Try another day." : "مفيش مواعيد فاضية في اليوم ده، جرّب يوم تاني."); }
  }

  function loadTaken() {
    if (!window.ClinicStore) { renderSlots(); return; }
    var from = iso(new Date());
    var to = iso(new Date(Date.now() + (DAYS_AHEAD + 1) * 86400000));
    window.ClinicStore.taken(from, to).then(function (map) {
      taken = map || {};
      renderSlots();
    });
  }

  renderDays();
  loadTaken();
  // ساعات العمل المعدّلة من لوحة الإدارة (لو فيه قاعدة بيانات)
  if (window.ClinicStore && window.ClinicStore.live) {
    window.ClinicStore.settings().then(function (sc) {
      if (sc && sc.hours && sc.hours.open && sc.hours.close) {
        H = sc.hours;
        if (sc.slotMinutes) STEP = +sc.slotMinutes;
        renderDays();
        loadTaken();
      }
    }, function () {});
  }
  var LIVE = !!(window.ClinicStore && window.ClinicStore.live);
  if (DEMO && modeNote) {
    modeNote.hidden = false;
    modeNote.textContent = document.documentElement.lang === "en"
      ? (LIVE
        ? "Demo template: your booking goes to a demo database that no real clinic reads, so nothing is actually reserved."
        : "Demo: your booking is saved in this browser only and is not sent to anyone.")
      : (LIVE
        ? "نسخة تجريبية: الحجز بيتسجل في قاعدة بيانات تجريبية مش عيادة حقيقية، فمفيش ميعاد محجوز فعلاً."
        : "نسخة تجريبية: الحجز بيتحفظ على المتصفح ده بس ومش بيتبعت لأي حد.");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var L = document.documentElement.lang === "en";
    if (!selected.date || !selected.time) {
      slotMsg.hidden = false;
      slotMsg.textContent = L ? "Pick a day and a time first." : "اختار اليوم والساعة الأول.";
      slotMsg.scrollIntoView({ block: "center" });
      return;
    }
    var f = form.elements;
    var data = {
      name: (f.name.value || "").trim(),
      phone: (f.phone.value || "").trim(),
      service: f.service.value,
      notes: (f.notes.value || "").trim(),
      date: selected.date,
      time: selected.time
    };
    if (!data.name || !data.phone) {
      slotMsg.hidden = false;
      slotMsg.textContent = L ? "Name and mobile number are needed." : "الاسم ورقم الموبايل مطلوبين.";
      return;
    }

    function showBox(html) {
      var box = document.createElement("div");
      box.className = "booking-done";
      box.innerHTML = html;
      form.replaceWith(box);
      box.scrollIntoView({ block: "center" });
    }

    var live = !!(window.ClinicStore && window.ClinicStore.live);
    var done = function () {
      if (live) {
        showBox((L
          ? "<strong>Request received.</strong> "
          : "<strong>تم استلام طلب الحجز.</strong> ") + data.date + " — " + data.time +
          (DEMO
            ? (L ? " · Demo template: no real clinic sees this and no appointment is held." : " · نسخة تجريبية: مفيش عيادة حقيقية بتشوف الطلب ومفيش ميعاد محجوز فعلاً.")
            : (L ? " · The clinic will call you to confirm." : " · العيادة هتكلمك لتأكيد الميعاد.")));
        return;
      }
      showBox((L
        ? "<strong>Request saved (demo).</strong> "
        : "<strong>تم تسجيل الطلب (نسخة تجريبية).</strong> ") +
        data.date + " — " + data.time + (L ? " · nothing was sent anywhere." : " · مفيش حاجة اتبعتت لأي جهة."));
      if (!DEMO) {
        var msg = (L ? "New appointment request: " : "طلب حجز جديد: ") + data.name + " · " + data.phone + " · " + data.date + " " + data.time;
        window.open("https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
      }
    };

    var fail = function (err) {
      slotMsg.hidden = false;
      slotMsg.textContent = (L ? "Could not send the request. Please try again or call the clinic." : "مش قادرين نسجل الطلب. جرّب تاني أو كلم العيادة.")
        + (err && err.message ? " (" + err.message.slice(0, 80) + ")" : "");
      slotMsg.scrollIntoView({ block: "center" });
    };

    if (window.ClinicStore) window.ClinicStore.add(data).then(done, fail);
    else done();
  });
})();
