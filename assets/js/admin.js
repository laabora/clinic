/* =========================================================
   لوحة الإدارة
   - وضع حقيقي: تسجيل دخول بحساب العيادة + قاعدة بيانات
   - وضع العرض: من غير حساب، الحفظ على المتصفح
   ========================================================= */
(function () {
  "use strict";
  var cfg = window.CLINIC || {};
  var store = window.ClinicStore;
  var CONTENT_KEY = "clinic_content_v1";

  var SERVICE_NAMES = {
    implants: "زراعة الأسنان",
    veneers: "فينير وتجميل",
    orthodontics: "تقويم الأسنان",
    whitening: "تبييض الأسنان",
    "root-canal": "علاج العصب",
    cleaning: "تنظيف الجير"
  };

  var loginBox = document.getElementById("adminLogin");
  var appBox = document.getElementById("adminApp");
  var logoutBtn = document.getElementById("logoutBtn");

  /* ---------- محتوى العيادة (في الذاكرة + حفظ) ---------- */
  var content = {};
  function loadContent() {
    if (!store) {
      try { content = JSON.parse(localStorage.getItem(CONTENT_KEY) || "{}"); } catch (e) { content = {}; }
      return Promise.resolve(content);
    }
    return store.settings().then(function (d) { content = d || {}; return content; });
  }
  function saveContent() {
    if (!store) {
      try { localStorage.setItem(CONTENT_KEY, JSON.stringify(content)); } catch (e) {}
      return Promise.resolve(true);
    }
    return store.saveSettings(content);
  }

  /* ---------- تبويبات ---------- */
  function initTabs() {
    var tabs = document.querySelectorAll(".tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("is-active"); });
        document.querySelectorAll(".tab-panel").forEach(function (p) { p.classList.remove("is-active"); });
        tab.classList.add("is-active");
        var panel = document.querySelector('[data-panel="' + tab.dataset.tab + '"]');
        if (panel) panel.classList.add("is-active");
      });
    });
  }

  /* ---------- الحجوزات ---------- */
  var listEl = document.getElementById("bookingsList");
  var filterEl = document.getElementById("bookingFilter");
  var rows = [];
  var renderReport = null;
  // حالة التذكير التلقائي: متوصل ولا لأ + الحجوزات اللي اتبعتلها تذكير
  var reminderState = { configured: false, hoursBefore: 24, sent: {} };

  function fmtDate(d) {
    if (!d) return "";
    var p = String(d).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : d;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function errBox(msg) {
    if (!listEl) return;
    listEl.innerHTML = '<p class="empty">' + esc(msg) + "</p>";
  }

  function renderBookings() {
    if (!listEl) return;
    var today = new Date().toISOString().slice(0, 10);
    var mode = filterEl ? filterEl.value : "upcoming";
    var list = rows.filter(function (r) {
      if (mode === "upcoming") return r.date >= today && r.status !== "cancelled";
      if (mode === "past") return r.date < today;
      return true;
    }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });

    if (!list.length) {
      listEl.innerHTML = '<p class="empty">مفيش حجوزات هنا لسه.</p>';
      return;
    }

    listEl.innerHTML = list.map(function (r) {
      var reminderText = "تذكير: ميعادك في " + (cfg.name || "العيادة") + " يوم " + fmtDate(r.date) + " الساعة " + r.time +
        ". لو محتاج تغيّره كلمنا على الواتساب.";
      var link = "https://wa.me/" + String(r.phone || "").replace(/[^0-9]/g, "") + "?text=" + encodeURIComponent(reminderText);
      var svc = SERVICE_NAMES[r.service] || r.service || "";
      var done = r.status === "done";
      var sentAuto = !!reminderState.sent[r.id];
      return '<article class="booking-row' + (done ? " is-done" : "") + '">' +
        '<div class="bk-main"><strong>' + esc(r.name) + '</strong>' +
        '<span class="bk-meta" dir="ltr">' + esc(r.phone) + '</span>' +
        '<span class="bk-meta">' + fmtDate(r.date) + ' · ' + esc(r.time) + '</span>' +
        '<span class="bk-service">' + esc(svc) + (r.doctor ? ' · ' + esc(r.doctor) : '') + (r.notes ? ' · ' + esc(r.notes) : '') + (done ? ' · <b>تم</b>' : '') +
        (sentAuto ? ' · <b class="bk-auto">تذكير تلقائي اتبعت ✓</b>' : '') + '</span></div>' +
        '<div class="bk-actions">' +
        '<a class="btn btn-wa btn-sm" href="' + link + '" target="_blank" rel="noopener">' + (reminderState.configured ? "تذكير يدوي" : "تذكير واتساب") + '</a>' +
        '<button class="btn btn-ghost btn-sm" data-act="done" data-id="' + esc(r.id) + '">' + (done ? "إرجاع" : "تم") + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="del" data-id="' + esc(r.id) + '">حذف</button>' +
        '</div></article>';
    }).join("");

    listEl.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.dataset.id;
        var row = rows.filter(function (x) { return x.id === id; })[0];
        b.disabled = true;
        var job = b.dataset.act === "del"
          ? store.remove(id)
          : store.update(id, { status: row && row.status === "done" ? "new" : "done" });
        job.then(loadBookings, function (err) {
          b.disabled = false;
          errBox("مش قادرين نحفظ التغيير: " + (err && err.message ? err.message : err));
        });
      });
    });
  }

  function loadBookings() {
    if (!store) return;
    store.list().then(function (r) { rows = r || []; renderBookings(); if (renderReport) renderReport(); },
      function (err) { errBox("مش قادرين نجيب الحجوزات: " + (err && err.message ? err.message : err)); });
  }
  if (filterEl) filterEl.addEventListener("change", renderBookings);
  var refresh = document.getElementById("refreshBookings");
  if (refresh) refresh.addEventListener("click", loadBookings);

  /* ---------- التذكير التلقائي: بنقول الحقيقة بس ---------- */
  function renderReminderNote() {
    if (!listEl) return;
    var el = document.getElementById("reminderNote");
    if (!el) {
      el = document.createElement("p");
      el.id = "reminderNote";
      el.className = "admin-note";
      listEl.parentNode.insertBefore(el, listEl);
    }
    if (!store || !store.live) { el.hidden = true; return; }
    el.hidden = false;
    if (reminderState.configured) {
      el.className = "admin-note is-ok";
      el.textContent = "التذكير التلقائي شغال: بيتبعت واتساب للمريض من رقم العيادة قبل الميعاد بـ" +
        reminderState.hoursBefore + " ساعة، من غير أي تدخل. زرار التذكير اليدوي لسه موجود لو حبيت تبعت برضه.";
    } else {
      el.className = "admin-note";
      el.textContent = "التذكير التلقائي مش متوصل على الموقع ده، والتذكير دلوقتي يدوي: دوس زرار واتساب جنب كل حجز. " +
        "خطوات توصيل رقم العيادة في README (قسم التذكير التلقائي).";
    }
  }

  function loadReminder() {
    if (!store || !store.live || !store.reminderStatus) { renderReminderNote(); return; }
    store.reminderStatus().then(function (s) {
      reminderState.configured = !!(s && s.enabled);
      reminderState.hoursBefore = (s && s.hours_before) || 24;
      if (!store.reminderLog) return [];
      return store.reminderLog();
    }).then(function (log) {
      var sent = {};
      (log || []).forEach(function (r) { if (r && r.status === "sent") sent[r.booking_id] = true; });
      reminderState.sent = sent;
    }, function () {
      reminderState.configured = false;
      reminderState.sent = {};
    }).then(function () {
      renderReminderNote();
      renderBookings();
    });
  }

  /* ---------- الخدمات والأطباء ---------- */
  function renderList(container, items, kind) {
    if (!container) return;
    container.innerHTML = items.map(function (it, i) {
      return '<div class="edit-card">' +
        '<label><span>الاسم</span><input data-k="' + kind + '" data-i="' + i + '" data-f="title" value="' + esc(it.title) + '" /></label>' +
        '<label><span>الوصف</span><input data-k="' + kind + '" data-i="' + i + '" data-f="desc" value="' + esc(it.desc) + '" /></label>' +
        '<button class="btn btn-ghost btn-sm" data-del="' + kind + '" data-i="' + i + '">حذف</button>' +
        '</div>';
    }).join("");
    container.querySelectorAll("[data-f]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        items[inp.dataset.i][inp.dataset.f] = inp.value;
        content[kind] = items;
        saveContent();
        refreshDataView();
      });
    });
    container.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        items.splice(+b.dataset.i, 1);
        content[kind] = items;
        saveContent();
        renderList(container, items, kind);
        refreshDataView();
      });
    });
  }

  var DEFAULT_SERVICES = [
    { title: "تجميل الأسنان", desc: "فينير وحشوات تجميلية" },
    { title: "زراعة الأسنان", desc: "زراعة بغرسات معتمدة" },
    { title: "تقويم الأسنان", desc: "معدني وشفاف" },
    { title: "تبييض", desc: "جلسة واحدة" },
    { title: "علاج العصب", desc: "بدون ألم" },
    { title: "تنظيف الجير", desc: "وتلميع" }
  ];
  var DEFAULT_DOCTORS = [
    { title: "د. أحمد سامي", desc: "تجميل وتقويم" },
    { title: "د. مريم عبد الرحمن", desc: "علاج جذور" },
    { title: "د. يوسف الشريف", desc: "زراعة وجراحة" }
  ];

  function initContent() {
    var svc = (content.services && content.services.length) ? content.services : DEFAULT_SERVICES.slice();
    var doc = (content.doctors && content.doctors.length) ? content.doctors : DEFAULT_DOCTORS.slice();
    renderList(document.getElementById("servicesList"), svc, "services");
    renderList(document.getElementById("doctorsList"), doc, "doctors");

    var addS = document.getElementById("addService");
    if (addS) addS.addEventListener("click", function () {
      svc.push({ title: "خدمة جديدة", desc: "" });
      content.services = svc; saveContent();
      renderList(document.getElementById("servicesList"), svc, "services");
      refreshDataView();
    });
    var addD = document.getElementById("addDoctor");
    if (addD) addD.addEventListener("click", function () {
      doc.push({ title: "طبيب جديد", desc: "" });
      content.doctors = doc; saveContent();
      renderList(document.getElementById("doctorsList"), doc, "doctors");
      refreshDataView();
    });

    /* المواعيد */
    var h = content.hours || cfg.hours || { open: "10:00", close: "21:00", closedDays: [5] };
    var o = document.getElementById("hoursOpen"), c = document.getElementById("hoursClose");
    var sm = document.getElementById("slotMinutes"), cf = document.getElementById("closedFriday");
    if (o) o.value = h.open; if (c) c.value = h.close;
    if (sm) sm.value = content.slotMinutes || cfg.slotMinutes || 30;
    if (cf) cf.checked = (h.closedDays || []).indexOf(5) > -1;
    var saveH = document.getElementById("saveHours");
    if (saveH) saveH.addEventListener("click", function () {
      content.hours = { open: o.value, close: c.value, closedDays: cf.checked ? [5] : [] };
      content.slotMinutes = +sm.value || 30;
      saveContent().then(function () {
        saveH.textContent = "تم الحفظ ✓";
        setTimeout(function () { saveH.textContent = "حفظ"; }, 1600);
      }, function (err) {
        saveH.textContent = "مش اتحفظ";
        setTimeout(function () { saveH.textContent = "حفظ"; }, 2000);
      });
      refreshDataView();
    });
  }

  /* ---------- تقييمات المرضى ---------- */
  function initReviews() {
    var box = document.getElementById("reviewsList");
    if (!box) return;
    var list = (content.reviews || []).slice();

    function render() {
      if (!list.length) {
        box.innerHTML = '<p class="empty">مفيش تقييمات مكتوبة. الموقع بيعرض الآراء التجريبية لحد ما تكتب تقييمات حقيقية.</p>';
        return;
      }
      box.innerHTML = list.map(function (r, i) {
        return '<div class="edit-card">' +
          '<label><span>اسم المريض</span><input data-r="' + i + '" data-f="name" value="' + esc(r.name) + '" /></label>' +
          '<label><span>التقييم</span><input data-r="' + i + '" data-f="text" value="' + esc(r.text) + '" /></label>' +
          '<label><span>النجوم</span><select data-r="' + i + '" data-f="stars">' +
            [5, 4, 3, 2, 1].map(function (n) {
              return '<option value="' + n + '"' + (parseInt(r.stars, 10) === n ? " selected" : "") + '>' + n + ' \u2605</option>';
            }).join("") +
          '</select></label>' +
          '<button class="btn btn-ghost btn-sm" data-rdel="' + i + '">حذف</button>' +
          '</div>';
      }).join("");
      box.querySelectorAll("[data-r]").forEach(function (inp) {
        inp.addEventListener("change", function () {
          var i = +inp.dataset.r, f = inp.dataset.f;
          list[i][f] = f === "stars" ? +inp.value : inp.value;
          content.reviews = list;
          saveContent().then(refreshDataView, function () {});
        });
      });
      box.querySelectorAll("[data-rdel]").forEach(function (b) {
        b.addEventListener("click", function () {
          list.splice(+b.dataset.rdel, 1);
          content.reviews = list;
          saveContent().then(refreshDataView, function () {});
          render();
        });
      });
    }
    render();

    var add = document.getElementById("addReview");
    if (add) add.addEventListener("click", function () {
      list.push({ name: "", text: "", stars: 5 });
      content.reviews = list;
      render();
    });
  }

  /* ---------- نسخ البيانات ---------- */
  var view = document.getElementById("dataView");
  function refreshDataView() {
    if (!view) return;
    view.textContent = JSON.stringify(content, null, 2);
  }

  function initDataTools() {
    refreshDataView();
    var exp = document.getElementById("exportData");
    if (exp) exp.addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "clinic-data.json";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    });

    var imp = document.getElementById("importData");
    if (imp) imp.addEventListener("change", function () {
      var file = imp.files && imp.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          content = JSON.parse(reader.result);
          saveContent();
          refreshDataView();
          location.reload();
        } catch (e) { alert("الملف مش JSON صحيح"); }
      };
      reader.readAsText(file);
    });
  }


  /* ---------- التقرير الشهري ---------- */
  var AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  function monthKey(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
  }
  function monthLabel(key) {
    var parts = String(key).split("-");
    var m = parseInt(parts[1], 10) - 1;
    return (AR_MONTHS[m] || parts[1]) + " " + parts[0];
  }
  function tally(list, fn) {
    var out = {};
    list.forEach(function (x) { var k = fn(x); if (!k) return; out[k] = (out[k] || 0) + 1; });
    return Object.keys(out).map(function (k) { return { key: k, n: out[k] }; })
      .sort(function (a, b) { return b.n - a.n; });
  }
  function bars(items, labelFn, empty) {
    if (!items.length) return '<p class="empty">' + empty + "</p>";
    var max = items[0].n || 1;
    return items.map(function (it) {
      var pct = Math.max(6, Math.round((it.n / max) * 100));
      return '<div class="rep-bar"><span class="rep-bar-label">' + esc(labelFn(it.key)) + "</span>" +
        '<span class="rep-bar-track"><i style="width:' + pct + '%"></i></span>' +
        '<b class="rep-bar-n">' + it.n + "</b></div>";
    }).join("");
  }

  function initReport() {
    var body = document.getElementById("reportBody");
    var sel = document.getElementById("reportMonth");
    var printBtn = document.getElementById("reportPrint");
    var shareBtn = document.getElementById("reportShare");
    if (!body || !sel) return;
    var current = monthKey(new Date());
    var month = current;

    function months() {
      var seen = {};
      rows.forEach(function (r) { var k = String(r.date || "").slice(0, 7); if (k) seen[k] = 1; });
      seen[current] = 1;
      return Object.keys(seen).sort().reverse();
    }

    function dataFor(m) {
      var all = rows.filter(function (r) { return String(r.date || "").slice(0, 7) === m; });
      var live = all.filter(function (r) { return r.status !== "cancelled"; });
      var phones = tally(live, function (r) { return String(r.phone || "").replace(/[^0-9]/g, ""); });
      return {
        all: all,
        live: live,
        done: live.filter(function (r) { return r.status === "done"; }).length,
        fresh: live.filter(function (r) { return r.status !== "done"; }).length,
        cancelled: all.length - live.length,
        patients: phones.length,
        repeat: phones.filter(function (p) { return p.n > 1; }).length,
        services: tally(live, function (r) { return SERVICE_NAMES[r.service] || r.service || "غير محدد"; }),
        days: tally(live, function (r) {
          var d = new Date(r.date + "T00:00:00");
          return isNaN(d) ? "" : AR_DAYS[d.getDay()];
        }).sort(function (a, b) {
          return b.n - a.n || AR_DAYS.indexOf(a.key) - AR_DAYS.indexOf(b.key);
        }),
        hours: tally(live, function (r) { return String(r.time || "").slice(0, 2); })
          .sort(function (a, b) { return a.key.localeCompare(b.key); })
      };
    }

    function render() {
      var d = dataFor(month);
      var clinic = (cfg && cfg.name) || "العيادة";
      var head = '<div class="rep-head"><div><strong>' + esc(clinic) + "</strong>" +
        '<span class="rep-period">تقرير شهر ' + monthLabel(month) + "</span></div>" +
        '<span class="rep-badge">ملخص الحجوزات</span></div>';
      var stats = '<div class="rep-stats">' +
        '<div class="rs"><b>' + d.live.length + "</b><span>حجز الشهر</span></div>" +
        '<div class="rs"><b>' + d.done + "</b><span>زيارة تمت</span></div>" +
        '<div class="rs"><b>' + d.fresh + "</b><span>لسه جاي</span></div>" +
        '<div class="rs"><b>' + d.patients + "</b><span>مريض مختلف</span></div>" +
        '<div class="rs"><b>' + d.repeat + "</b><span>مريض متكرر</span></div>" +
        "</div>";
      var empty = "مفيش حجوزات في الشهر ده.";
      var blocks =
        '<div class="rep-block"><h3>الخدمات الأكثر طلباً</h3>' + bars(d.services, function (k) { return k; }, empty) + "</div>" +
        '<div class="rep-block"><h3>أكثر الأيام ازدحاماً</h3>' + bars(d.days, function (k) { return k; }, empty) + "</div>" +
        '<div class="rep-block"><h3>توزيع المواعيد على اليوم</h3>' + bars(d.hours, function (k) { return k + ":00"; }, empty) + "</div>";
      var foot = '<p class="rep-foot">اتولد من لوحة إدارة ' + esc(clinic) + " — " + esc(fmtDate(new Date().toISOString().slice(0, 10))) + "</p>";
      body.innerHTML = '<div class="rep-card">' + head + stats + blocks + foot + "</div>";
    }

    function fillMonths() {
      var list = months();
      sel.innerHTML = list.map(function (k) {
        return '<option value="' + k + '"' + (k === month ? " selected" : "") + ">" + monthLabel(k) + "</option>";
      }).join("");
    }

    function summaryText() {
      var d = dataFor(month);
      return "تقرير " + ((cfg && cfg.name) || "العيادة") + " — " + monthLabel(month) + "\n" +
        "حجوزات: " + d.live.length + " | زيارات تمت: " + d.done + " | لسه جاي: " + d.fresh + " | ملغية: " + d.cancelled + "\n" +
        "مرضى مختلفين: " + d.patients + " | متكررين: " + d.repeat + "\n" +
        "أكثر خدمة: " + (d.services[0] ? d.services[0].key + " (" + d.services[0].n + ")" : "—") + "\n" +
        "أكثر يوم: " + (d.days[0] ? d.days[0].key + " (" + d.days[0].n + ")" : "—");
    }

    sel.addEventListener("change", function () { month = sel.value; render(); });
    if (printBtn) printBtn.addEventListener("click", function () {
      document.body.classList.add("print-report");
      window.print();
      setTimeout(function () { document.body.classList.remove("print-report"); }, 800);
    });
    if (shareBtn) shareBtn.addEventListener("click", function () {
      var text = summaryText();
      if (navigator.share) {
        navigator.share({ title: "تقرير " + monthLabel(month), text: text }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () { shareBtn.textContent = "اتنسخ ✓"; setTimeout(function () { shareBtn.textContent = "مشاركة"; }, 1600); });
      } else {
        alert(text);
      }
    });

    renderReport = function () { fillMonths(); render(); };
    renderReport();
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    if (loginBox) loginBox.hidden = true;
    if (appBox) appBox.hidden = false;
    if (logoutBtn) logoutBtn.hidden = !(store && store.live);

    var pill = document.getElementById("modePill");
    var note = document.getElementById("modeNote");
    if (store && store.live) {
      if (pill) { pill.textContent = "متصل بقاعدة البيانات"; pill.classList.add("is-live"); }
      if (note) note.hidden = true;
    }

    initTabs();
    initReport();
    loadBookings();
    loadReminder();
    loadContent().then(function () {
      initContent();
      initReviews();
      initDataTools();
    }, function () {
      initContent();
      initReviews();
      initDataTools();
    });
  }

  function showLogin() {
    if (loginBox) loginBox.hidden = false;
    if (appBox) appBox.hidden = true;
    if (logoutBtn) logoutBtn.hidden = true;
    var form = document.getElementById("loginForm");
    var err = document.getElementById("loginErr");
    var btn = document.getElementById("loginBtn");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("loginEmail").value.trim();
      var pass = document.getElementById("loginPassword").value;
      if (err) { err.hidden = true; err.textContent = ""; }
      if (btn) { btn.disabled = true; btn.textContent = "بيدخل..."; }
      store.login(email, pass).then(function () {
        boot();
      }, function (e2) {
        if (btn) { btn.disabled = false; btn.textContent = "دخول"; }
        if (err) {
          err.hidden = false;
          err.textContent = "الإيميل أو الباسورد مش صح، أو الحساب مش متأكد. (" + (e2 && e2.message ? e2.message : "خطأ") + ")";
        }
      });
    });
  }

  if (logoutBtn) logoutBtn.addEventListener("click", function () {
    store.logout().then(function () { location.reload(); });
  });

  if (!store || !store.live) { boot(); return; }

  if (store.signedIn()) {
    store.refresh().then(function (s) { if (s) boot(); else showLogin(); });
  } else {
    showLogin();
  }
})();
