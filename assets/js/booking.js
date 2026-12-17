/* =========================================================
   حجز المواعيد — خطوات: الخدمة ← الطبيب ← اليوم والوقت ← بياناتك ← تأكيد
   المواعيد المتاحة بتيجي من قاعدة البيانات (Supabase) أو من المتصفح في وضع العرض.
   ========================================================= */
(function () {
  "use strict";
  var cfg = window.CLINIC || {};
  var root = document.querySelector("[data-booking]");
  if (!root) return;

  var L = document.documentElement.lang === "en";
  var T = {
    service: L ? "Treatment" : "الخدمة",
    doctor: L ? "Doctor" : "الطبيب",
    date: L ? "Date" : "اليوم",
    time: L ? "Time" : "الساعة",
    anyDoctor: L ? "Any available doctor" : "أي طبيب متاح",
    morning: L ? "Morning" : "صباحًا",
    evening: L ? "Evening" : "مساءً",
    pickDay: L ? "Pick a day" : "اختار اليوم",
    pickTime: L ? "Pick a time" : "اختار الساعة",
    noSlots: L ? "No free times that day. Try another day." : "مفيش مواعيد فاضية في اليوم ده، جرّب يوم تاني.",
    fullDay: L ? "Fully booked" : "مكتمل",
    closed: L ? "Closed" : "مغلق",
    needService: L ? "Pick a treatment first." : "اختار الخدمة الأول.",
    needSlot: L ? "Pick a day and a time." : "اختار اليوم والساعة.",
    needName: L ? "Please write your name." : "اكتب اسمك.",
    needPhone: L ? "Please write your mobile number." : "اكتب رقم الموبايل.",
    badPhone: L ? "That mobile number does not look right (11 digits, starting 010/011/012/015)." : "رقم الموبايل مش مظبوط (11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015).",
    confirm: L ? "Confirm booking" : "تأكيد الحجز",
    sending: L ? "Sending…" : "بنأكد الحجز…",
    fail: L ? "We could not save the booking. Please try again or call the clinic." : "مش قادرين نسجل الحجز. جرّب تاني أو كلم العيادة.",
    notPicked: L ? "Not chosen yet" : "لسه متحددش",
    weekdays: L ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] : ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"],
    doneTitle: L ? "Your appointment is booked" : "ميعادك محجوز",
    doneSub: L ? "We saved your request. The clinic will call you on this number to confirm." : "سجلنا طلبك. العيادة هتكلمك على الرقم ده لتأكيد الميعاد.",
    addCal: L ? "Add to calendar" : "أضف للتقويم",
    waClinic: L ? "Message the clinic" : "كلم العيادة على واتساب",
    again: L ? "Book another visit" : "احجز موعد تاني",
    ref: L ? "Booking code" : "كود الحجز",
    status: L ? "Status" : "الحالة",
    pending: L ? "Waiting for the clinic to confirm" : "بانتظار تأكيد العيادة",
    demoNoteLive: L ? "Demo template: the booking goes to a demo database that no real clinic reads, so nothing is actually reserved." : "نسخة تجريبية: الحجز بيتسجل في قاعدة بيانات تجريبية مش عيادة حقيقية، فمفيش ميعاد محجوز فعلاً.",
    demoNoteLocal: L ? "Demo: the booking is saved in this browser only and is not sent to anyone." : "نسخة تجريبية: الحجز بيتحفظ على المتصفح ده بس ومش بيتبعت لأي حد."
  };

  var H = cfg.hours || { open: "10:00", close: "21:00", closedDays: [5] };
  var SLOT = cfg.slotMinutes || 30;
  var DEMO = !!cfg.demo;
  var DAYS_AHEAD = 45;
  var LIVE = !!(window.ClinicStore && window.ClinicStore.live);

  var state = { step: 1, service: root.dataset.preselect || "", doctor: "any", date: null, time: null, name: "", phone: "", notes: "" };
  var taken = {};
  var calMonth = null;
  var noDoctorColumn = false;

  /* ---------- أدوات ---------- */
  function $(s, c) { return (c || root).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function toMin(t) { var p = String(t).split(":"); return (+p[0]) * 60 + (+p[1] || 0); }
  function hhmm(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function sameDay(a, b) { return iso(a) === iso(b); }
  function isClosed(d) { return (H.closedDays || []).indexOf(d.getDay()) > -1; }
  function maxDate() { var d = today(); d.setDate(d.getDate() + DAYS_AHEAD); return d; }

  function daySlots(d) {
    var out = [], open = toMin(H.open), close = toMin(H.close);
    var now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    var isToday = sameDay(d, now);
    for (var m = open; m + SLOT <= close; m += SLOT) {
      var t = hhmm(m), key = iso(d) + " " + t;
      if (isToday && m <= nowMin + 45) continue;
      out.push({ time: t, min: m, free: !taken[key] });
    }
    return out;
  }
  function dayFreeCount(d) {
    if (isClosed(d) || d < today()) return 0;
    return daySlots(d).filter(function (s) { return s.free; }).length;
  }

  /* ---------- الخطوات ---------- */
  var panes = $$(".step-pane");
  var stepItems = $$("#stepper li");
  var nextBtn = $("#bkNext");
  var backBtn = $("#bkBack");

  function canLeave(step) {
    if (step === 1) return !!state.service;
    if (step === 2) return !!state.doctor;
    if (step === 3) return !!(state.date && state.time);
    if (step === 4) return validName() && validPhone();
    return true;
  }
  function validName() { return state.name.trim().length >= 2; }
  function validPhone() { return /^01[0125][0-9]{8}$/.test(state.phone.replace(/[^0-9]/g, "")); }

  function go(step, scroll) {
    state.step = step;
    panes.forEach(function (p) { p.classList.toggle("is-active", +p.dataset.pane === step); });
    stepItems.forEach(function (li) {
      var n = +li.dataset.step;
      li.classList.toggle("is-active", n === step);
      li.classList.toggle("is-done", n < step);
      var btn = li.querySelector("button");
      if (btn) btn.disabled = n > step;
    });
    nextBtn.textContent = step === 5 ? T.confirm : (L ? "Next" : "التالي");
    nextBtn.disabled = !canLeave(step);
    backBtn.hidden = step === 1;
    if (step === 5) renderReview();
    updateSummary();
    if (scroll !== false) {
      var top = root.getBoundingClientRect().top + window.scrollY - 90;
      if (Math.abs(window.scrollY - top) > 160) window.scrollTo({ top: top, behavior: "smooth" });
    }
  }

  stepItems.forEach(function (li) {
    var btn = li.querySelector("button");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var n = +li.dataset.step;
      if (n < state.step) go(n);
    });
  });

  nextBtn.addEventListener("click", function () {
    if (state.step === 5) { submit(); return; }
    if (!canLeave(state.step)) { showStepError(); return; }
    go(state.step + 1);
  });
  backBtn.addEventListener("click", function () { if (state.step > 1) go(state.step - 1); });

  function showStepError() {
    if (state.step === 4) {
      if (!validName()) fieldError("#fName", T.needName);
      if (!validPhone()) fieldError("#fPhone", state.phone ? T.badPhone : T.needPhone);
    }
    if (state.step === 3) { slotMsg(T.needSlot); }
  }
  function fieldError(sel, msg) {
    var f = $(sel).closest(".field");
    f.classList.add("has-error");
    var e = f.querySelector(".err");
    if (e) e.textContent = msg;
  }
  function clearError(sel) {
    var f = $(sel).closest(".field");
    if (f) f.classList.remove("has-error");
  }

  /* ---------- الخطوة 1 و2: الاختيار ---------- */
  $$('input[name="service"]').forEach(function (r) {
    if (r.value === state.service) r.checked = true;
    r.addEventListener("change", function () {
      state.service = r.value;
      var opt = r.closest(".pick").querySelector("strong");
      state.serviceLabel = opt ? opt.textContent.trim() : r.value;
      nextBtn.disabled = false;
      updateSummary();
    });
  });
  $$('input[name="doctor"]').forEach(function (r) {
    if (r.value === state.doctor) r.checked = true;
    r.addEventListener("change", function () {
      state.doctor = r.value;
      var pick = r.closest(".pick");
      state.doctorLabel = r.value === "any" ? T.anyDoctor : (pick.querySelector("strong").textContent.trim());
      nextBtn.disabled = false;
      updateSummary();
    });
  });

  function initLabels() {
    var svc = $('input[name="service"]:checked');
    if (svc) { state.service = svc.value; state.serviceLabel = svc.closest(".pick").querySelector("strong").textContent.trim(); }
    var doc = $('input[name="doctor"]:checked');
    state.doctorLabel = doc && doc.value !== "any" ? doc.closest(".pick").querySelector("strong").textContent.trim() : T.anyDoctor;
  }

  /* ---------- الخطوة 3: التقويم ---------- */
  var calDays = $("#calDays"), calMonthEl = $("#calMonth"), calPrev = $("#calPrev"), calNext = $("#calNext"), slotsBox = $("#slotsBox"), msgEl = $("#slotMsg");

  function slotMsg(text) { if (!msgEl) return; msgEl.hidden = !text; if (text) msgEl.textContent = text; }

  function renderCalendar() {
    if (!calMonth) { var n = today(); calMonth = new Date(n.getFullYear(), n.getMonth(), 1); }
    calMonthEl.textContent = calMonth.toLocaleDateString(L ? "en-GB" : "ar-EG", { month: "long", year: "numeric" });
    var thisMonth = new Date(today().getFullYear(), today().getMonth(), 1);
    calPrev.disabled = calMonth <= thisMonth;
    var last = maxDate();
    calNext.disabled = calMonth.getFullYear() > last.getFullYear() || (calMonth.getFullYear() === last.getFullYear() && calMonth.getMonth() >= last.getMonth());

    var first = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1);
    var daysInMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
    var html = "";
    for (var i = 0; i < first.getDay(); i++) html += '<button class="is-empty" tabindex="-1" aria-hidden="true"></button>';
    for (var d = 1; d <= daysInMonth; d++) {
      var date = new Date(calMonth.getFullYear(), calMonth.getMonth(), d);
      var past = date < today();
      var beyond = date > last;
      var closed = isClosed(date);
      var free = (!past && !beyond && !closed) ? dayFreeCount(date) : 0;
      var off = past || beyond || closed || free === 0;
      var cls = "cal-day" + (sameDay(date, new Date()) ? " is-today" : "") + (state.date === iso(date) ? " is-selected" : "") + (free === 0 && !past && !beyond && !closed ? " is-full" : "");
      var label = date.toLocaleDateString(L ? "en-GB" : "ar-EG", { weekday: "long", day: "numeric", month: "long" });
      var title = closed ? T.closed
        : (sameDay(date, new Date()) && free === 0 ? (L ? "Day is over" : "اليوم خلص")
        : (free === 0 && !past && !beyond ? T.fullDay : (free > 0 ? (L ? free + " free" : free + " ميعاد فاضي") : "")));
      html += '<button type="button" class="' + cls + '" data-date="' + iso(date) + '"' + (off ? " disabled" : "") +
        ' aria-label="' + esc(label + (title ? " — " + title : "")) + '" title="' + esc(title) + '">' + d + "</button>";
    }
    calDays.innerHTML = html;
    $$(".cal-day", calDays).forEach(function (b) {
      if (b.disabled) return;
      b.addEventListener("click", function () {
        state.date = b.dataset.date;
        state.time = null;
        renderCalendar();
        renderSlots();
        updateSummary();
      });
    });
  }
  if (calPrev) calPrev.addEventListener("click", function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); renderCalendar(); });
  if (calNext) calNext.addEventListener("click", function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); renderCalendar(); });

  function renderSlots() {
    slotMsg("");
    if (!state.date) {
      slotsBox.innerHTML = '<div class="slot-empty">' + esc(T.pickDay) + "</div>";
      return;
    }
    var d = new Date(state.date + "T00:00:00");
    var slots = daySlots(d);
    if (!slots.length) { slotsBox.innerHTML = '<div class="slot-empty">' + esc(T.noSlots) + "</div>"; return; }
    var groups = [
      { key: "morning", label: T.morning, items: slots.filter(function (s) { return s.min < 14 * 60; }) },
      { key: "evening", label: T.evening, items: slots.filter(function (s) { return s.min >= 14 * 60; }) }
    ];
    var html = "";
    groups.forEach(function (g) {
      if (!g.items.length) return;
      html += '<div class="slot-group"><h4>' + esc(g.label) + "</h4><div class=\"slot-grid\">";
      g.items.forEach(function (s) {
        html += '<button type="button" class="slot' + (state.time === s.time ? " is-selected" : "") + '" data-time="' + s.time + '"' +
          (s.free ? "" : " disabled") + ' aria-pressed="' + (state.time === s.time) + '">' + s.time + "</button>";
      });
      html += "</div></div>";
    });
    slotsBox.innerHTML = html;
    $$(".slot", slotsBox).forEach(function (b) {
      if (b.disabled) return;
      b.addEventListener("click", function () {
        state.time = b.dataset.time;
        $$(".slot", slotsBox).forEach(function (x) { x.classList.remove("is-selected"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("is-selected");
        b.setAttribute("aria-pressed", "true");
        slotMsg("");
        nextBtn.disabled = false;
        updateSummary();
      });
    });
    if (!slots.filter(function (s) { return s.free; }).length) slotMsg(T.noSlots);
  }

  /* ---------- الخطوة 4: البيانات ---------- */
  var nameEl = $("#bkName"), phoneEl = $("#bkPhone"), notesEl = $("#bkNotes");
  if (nameEl) {
    nameEl.addEventListener("input", function () {
      state.name = nameEl.value;
      if (validName()) clearError("#fName");
      if (state.step === 4) nextBtn.disabled = !canLeave(4);
      updateSummary();
    });
  }
  if (phoneEl) {
    phoneEl.addEventListener("input", function () {
      state.phone = phoneEl.value;
      if (validPhone()) clearError("#fPhone");
      if (state.step === 4) nextBtn.disabled = !canLeave(4);
    });
    phoneEl.addEventListener("blur", function () {
      if (state.phone && !validPhone()) fieldError("#fPhone", T.badPhone);
    });
  }
  if (notesEl) notesEl.addEventListener("input", function () { state.notes = notesEl.value; });

  /* ---------- الملخص الجانبي ---------- */
  function fmtDate(dstr) {
    if (!dstr) return T.notPicked;
    var d = new Date(dstr + "T00:00:00");
    return d.toLocaleDateString(L ? "en-GB" : "ar-EG", { weekday: "long", day: "numeric", month: "long" });
  }
  function updateSummary() {
    var s1 = $("#sumService"), s2 = $("#sumDoctor"), s3 = $("#sumDate"), s4 = $("#sumTime");
    if (s1) s1.textContent = state.serviceLabel || T.notPicked;
    if (s2) s2.textContent = state.doctorLabel || T.notPicked;
    if (s3) s3.textContent = state.date ? fmtDate(state.date) : T.notPicked;
    if (s4) s4.textContent = state.time || T.notPicked;
  }

  /* ---------- الخطوة 5: المراجعة ---------- */
  function row(icon, label, value, step) {
    return '<div class="summary-row"><span class="s-ico">' + icon + '</span><div><span class="s-label">' + esc(label) +
      "</span><strong>" + esc(value || T.notPicked) + '</strong></div>' +
      '<button type="button" class="s-edit" data-edit="' + step + '">' + (L ? "Edit" : "تعديل") + "</button></div>";
  }
  var ICO = {
    svc: '<svg viewBox="0 0 24 24"><path d="M12 3.2c-1.5 0-2.2.7-3.4.7-1.1 0-1.7-.6-3-.3C3.9 4.2 3 6.5 3 8.6c0 2.2.9 3.6 1.4 5.6.4 1.6.5 3.4.9 4.7.3 1 .8 1.9 1.6 1.9.9 0 1.2-1 1.5-2.3.3-1.3.5-2.9 1.4-2.9s1.1 1.6 1.4 2.9c.3 1.3.6 2.3 1.5 2.3.8 0 1.3-.9 1.6-1.9.4-1.3.5-3.1.9-4.7.5-2 1.4-3.4 1.4-5.6 0-2.1-.9-4.4-2.6-5-1.3-.3-1.9.3-3 .3-1.2 0-1.9-.7-3.4-.7Z"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.4"/><path d="M4.5 20c.6-3.6 3.6-5.6 7.5-5.6s6.9 2 7.5 5.6"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.4"/><path d="M4.5 20c.6-3.6 3.6-5.6 7.5-5.6s6.9 2 7.5 5.6"/></svg>'
  };
  function renderReview() {
    var list = $("#reviewList");
    if (!list) return;
    var html = row(ICO.svc, T.service, state.serviceLabel, 1) +
      row(ICO.doc, T.doctor, state.doctorLabel, 2) +
      row(ICO.cal, T.date, state.date ? fmtDate(state.date) : "", 3) +
      row(ICO.clock, T.time, state.time, 3) +
      row(ICO.user, L ? "Name" : "الاسم", state.name, 4);
    list.innerHTML = html;
    $$("[data-edit]", list).forEach(function (b) {
      b.addEventListener("click", function () { go(+b.dataset.edit); });
    });
  }

  /* ---------- الإرسال ---------- */
  function submit() {
    if (!canLeave(1)) { go(1); return; }
    if (!canLeave(2)) { go(2); return; }
    if (!canLeave(3)) { go(3); return; }
    if (!canLeave(4)) { go(4); showStepError(); return; }

    var payload = {
      name: state.name.trim(),
      phone: state.phone.replace(/[^0-9]/g, ""),
      service: state.service,
      doctor: state.doctor === "any" ? "" : state.doctorLabel,
      notes: state.notes.trim(),
      date: state.date,
      time: state.time,
      status: "new"
    };
    nextBtn.disabled = true;
    var old = nextBtn.textContent;
    nextBtn.textContent = T.sending;
    slotMsg("");

    function ok(saved) { showDone(saved || payload); }
    function bad(err) {
      nextBtn.disabled = false;
      nextBtn.textContent = old;
      slotMsg(T.fail + (err && err.message ? " (" + String(err.message).slice(0, 70) + ")" : ""));
    }
    if (window.ClinicStore) window.ClinicStore.add(payload).then(ok, bad);
    else ok(payload);
  }

  function icsLink() {
    var d = state.date.replace(/-/g, "");
    var start = toMin(state.time), end = start + SLOT;
    var t1 = pad(Math.floor(start / 60)) + pad(start % 60) + "00";
    var t2 = pad(Math.floor(end / 60)) + pad(end % 60) + "00";
    var name = (cfg.name || "Clinic");
    var body = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Clinic//Booking//AR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + d + "T" + t1 + "@clinic",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART;TZID=Africa/Cairo:" + d + "T" + t1,
      "DTEND;TZID=Africa/Cairo:" + d + "T" + t2,
      "SUMMARY:" + (L ? "Dental appointment — " : "ميعاد أسنان — ") + name,
      "DESCRIPTION:" + (state.serviceLabel || "") + (state.doctor !== "any" ? " · " + state.doctorLabel : ""),
      "LOCATION:" + (cfg.address || ""),
      "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:" + (L ? "Appointment reminder" : "تذكير بالميعاد"), "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    try {
      var blob = new Blob([body], { type: "text/calendar;charset=utf-8" });
      return URL.createObjectURL(blob);
    } catch (e) { return "data:text/calendar;charset=utf-8," + encodeURIComponent(body); }
  }

  function showDone(saved) {
    var card = $("#bookCard");
    if (!card) return;
    var wa = "https://wa.me/" + (cfg.whatsapp || "") + "?text=" + encodeURIComponent(
      (L ? "Hello, I booked an appointment: " : "السلام عليكم، حجزت ميعاد: ") +
      (state.serviceLabel || "") + " · " + fmtDate(state.date) + " · " + state.time + " · " + state.name
    );
    var ref = saved && saved.id ? String(saved.id).replace(/-/g, "").slice(-6).toUpperCase() : "";
    card.innerHTML =
      '<div class="book-done">' +
        '<div class="done-mark"><svg viewBox="0 0 24 24"><path d="m5 13 4.5 4.5L19 7"/></svg></div>' +
        "<h3>" + esc(T.doneTitle) + "</h3><p>" + esc(T.doneSub) + "</p>" +
        '<div class="done-card">' +
          (ref ? '<div class="done-row"><span>' + esc(T.ref) + '</span><strong class="done-ref">' + esc(ref) + "</strong></div>" : "") +
          '<div class="done-row"><span>' + esc(T.service) + "</span><strong>" + esc(state.serviceLabel) + "</strong></div>" +
          '<div class="done-row"><span>' + esc(T.doctor) + "</span><strong>" + esc(state.doctorLabel) + "</strong></div>" +
          '<div class="done-row"><span>' + esc(T.date) + "</span><strong>" + esc(fmtDate(state.date)) + "</strong></div>" +
          '<div class="done-row"><span>' + esc(T.time) + "</span><strong>" + esc(state.time) + "</strong></div>" +
          '<div class="done-row"><span>' + esc(T.status) + "</span><strong>" + esc(T.pending) + "</strong></div>" +
        "</div>" +
        '<div class="done-actions">' +
          '<a class="btn btn-soft" id="bkIcs" download="appointment.ics" href="#">' + esc(T.addCal) + "</a>" +
          '<a class="btn btn-wa" href="' + wa + '" target="_blank" rel="noopener">' + esc(T.waClinic) + "</a>" +
          '<button class="btn btn-ghost" type="button" id="bkAgain">' + esc(T.again) + "</button>" +
        "</div>" +
        (DEMO ? '<p class="done-note">' + esc(LIVE ? T.demoNoteLive : T.demoNoteLocal) + "</p>" : "") +
      "</div>";
    var ics = $("#bkIcs");
    if (ics) ics.href = icsLink();
    var again = $("#bkAgain");
    if (again) again.addEventListener("click", function () { window.location.reload(); });
    card.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  /* ---------- التشغيل ---------- */
  function loadTaken() {
    if (!window.ClinicStore) { renderCalendar(); renderSlots(); return; }
    var from = iso(today()), to = iso(maxDate());
    window.ClinicStore.taken(from, to).then(function (map) {
      taken = map || {};
      renderCalendar();
      renderSlots();
    }, function () { renderCalendar(); renderSlots(); });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("[data-book-doctor]") : null;
    if (!a) return;
    var val = a.getAttribute("data-book-doctor");
    var radio = root.querySelector('input[name="doctor"][value="' + val + '"]');
    if (!radio) return;
    e.preventDefault();
    radio.checked = true;
    state.doctor = val;
    state.doctorLabel = radio.closest(".pick").querySelector("strong").textContent.trim();
    if (!state.service) { go(1); }
    else { go(3); }
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
  });

  var bkForm = $("#bkForm");
  if (bkForm) bkForm.addEventListener("submit", function (e) { e.preventDefault(); });

  var modeNote = $("#modeNote");
  if (DEMO && modeNote) {
    modeNote.hidden = false;
    modeNote.textContent = LIVE ? T.demoNoteLive : T.demoNoteLocal;
  }

  initLabels();
  renderCalendar();
  renderSlots();
  updateSummary();
  go(state.service ? 2 : 1, false);
  loadTaken();

  if (window.ClinicStore && window.ClinicStore.live) {
    window.ClinicStore.settings().then(function (sc) {
      if (sc && sc.hours && sc.hours.open && sc.hours.close) {
        H = sc.hours;
        if (sc.slotMinutes) SLOT = +sc.slotMinutes;
        renderCalendar();
        loadTaken();
      }
    }, function () {});
  }
})();
