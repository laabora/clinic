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
    window.ClinicStore.list().then(function (rows) {
      taken = {};
      (rows || []).forEach(function (r) { if (r && r.date && r.time) taken[r.date + " " + r.time] = true; });
      renderSlots();
    });
  }

  renderDays();
  loadTaken();
  if (DEMO && modeNote) {
    modeNote.hidden = false;
    modeNote.textContent = document.documentElement.lang === "en"
      ? "Demo: your booking is saved in this browser only and is not sent to anyone."
      : "نسخة تجريبية: الحجز بيتحفظ على المتصفح ده بس ومش بيتبعت لأي حد.";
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

    var done = function () {
      var box = document.createElement("div");
      box.className = "booking-done";
      box.innerHTML = (L
        ? "<strong>Request saved (demo).</strong> "
        : "<strong>تم تسجيل الطلب (نسخة تجريبية).</strong> ") +
        data.date + " — " + data.time + (DEMO ? (L ? " · nothing was sent anywhere." : " · مفيش حاجة اتبعتت لأي جهة.") : "");
      form.replaceWith(box);
      if (!DEMO) {
        var msg = (L ? "New appointment request: " : "طلب حجز جديد: ") + data.name + " · " + data.phone + " · " + data.date + " " + data.time;
        window.open("https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
      }
    };

    if (window.ClinicStore) window.ClinicStore.add(data).then(done, done);
    else done();
  });
})();
