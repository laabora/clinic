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
      var reminder = "تذكير: ميعادك في " + (cfg.name || "العيادة") + " يوم " + fmtDate(r.date) + " الساعة " + r.time +
        ". لو محتاج تغيّره كلمنا على الواتساب.";
      var link = "https://wa.me/" + String(r.phone || "").replace(/[^0-9]/g, "") + "?text=" + encodeURIComponent(reminder);
      var svc = SERVICE_NAMES[r.service] || r.service || "";
      var done = r.status === "done";
      return '<article class="booking-row' + (done ? " is-done" : "") + '">' +
        '<div class="bk-main"><strong>' + esc(r.name) + '</strong>' +
        '<span class="bk-meta" dir="ltr">' + esc(r.phone) + '</span>' +
        '<span class="bk-meta">' + fmtDate(r.date) + ' · ' + esc(r.time) + '</span>' +
        '<span class="bk-service">' + esc(svc) + (r.notes ? ' · ' + esc(r.notes) : '') + (done ? ' · <b>تم</b>' : '') + '</span></div>' +
        '<div class="bk-actions">' +
        '<a class="btn btn-wa btn-sm" href="' + link + '" target="_blank" rel="noopener">تذكير واتساب</a>' +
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
    store.list().then(function (r) { rows = r || []; renderBookings(); },
      function (err) { errBox("مش قادرين نجيب الحجوزات: " + (err && err.message ? err.message : err)); });
  }
  if (filterEl) filterEl.addEventListener("change", renderBookings);
  var refresh = document.getElementById("refreshBookings");
  if (refresh) refresh.addEventListener("click", loadBookings);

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
    loadBookings();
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
