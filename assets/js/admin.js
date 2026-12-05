/* =========================================================
   لوحة الإدارة (وضع العرض: حفظ على المتصفح)
   ========================================================= */
(function () {
  "use strict";
  var cfg = window.CLINIC || {};
  var CONTENT_KEY = "clinic_content_v1";
  var store = window.ClinicStore;

  var pill = document.getElementById("modePill");
  var note = document.getElementById("modeNote");
  if (store && store.live) {
    if (pill) { pill.textContent = "متصل بقاعدة البيانات"; pill.classList.add("is-live"); }
    if (note) note.hidden = true;
  }

  /* ---------- تبويبات ---------- */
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

  /* ---------- الحجوزات ---------- */
  var listEl = document.getElementById("bookingsList");
  var filterEl = document.getElementById("bookingFilter");
  var rows = [];

  function fmtDate(d) {
    if (!d) return "";
    var p = d.split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
  }

  function renderBookings() {
    if (!listEl) return;
    var today = new Date().toISOString().slice(0, 10);
    var mode = filterEl ? filterEl.value : "upcoming";
    var list = rows.filter(function (r) {
      if (mode === "upcoming") return r.date >= today;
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
      var link = "https://wa.me/" + (r.phone || "").replace(/[^0-9]/g, "") + "?text=" + encodeURIComponent(reminder);
      return '<article class="booking-row">' +
        '<div class="bk-main"><strong>' + r.name + '</strong>' +
        '<span class="bk-meta" dir="ltr">' + (r.phone || "") + '</span>' +
        '<span class="bk-meta">' + fmtDate(r.date) + ' · ' + r.time + '</span>' +
        '<span class="bk-service">' + (r.service || "") + (r.notes ? ' · ' + r.notes : '') + '</span></div>' +
        '<div class="bk-actions">' +
        '<a class="btn btn-wa btn-sm" href="' + link + '" target="_blank" rel="noopener">تذكير واتساب</a>' +
        '<button class="btn btn-ghost btn-sm" data-act="done" data-id="' + r.id + '">تم</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="del" data-id="' + r.id + '">حذف</button>' +
        '</div></article>';
    }).join("");

    listEl.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.dataset.id;
        if (b.dataset.act === "del") {
          store.remove(id).then(loadBookings);
        } else {
          store.update(id, { status: "done" }).then(loadBookings);
        }
      });
    });
  }

  function loadBookings() {
    if (!store) return;
    store.list().then(function (r) { rows = r || []; renderBookings(); });
  }
  loadBookings();
  if (filterEl) filterEl.addEventListener("change", renderBookings);
  var refresh = document.getElementById("refreshBookings");
  if (refresh) refresh.addEventListener("click", loadBookings);

  /* ---------- محتوى (خدمات/أطباء) ---------- */
  function readContent() {
    try { return JSON.parse(localStorage.getItem(CONTENT_KEY) || "{}"); } catch (e) { return {}; }
  }
  function writeContent(o) {
    try { localStorage.setItem(CONTENT_KEY, JSON.stringify(o)); } catch (e) {}
  }

  function renderList(container, items, kind) {
    if (!container) return;
    container.innerHTML = items.map(function (it, i) {
      return '<div class="edit-card">' +
        '<label><span>الاسم</span><input data-k="' + kind + '" data-i="' + i + '" data-f="title" value="' + (it.title || "") + '" /></label>' +
        '<label><span>الوصف</span><input data-k="' + kind + '" data-i="' + i + '" data-f="desc" value="' + (it.desc || "") + '" /></label>' +
        '<button class="btn btn-ghost btn-sm" data-del="' + kind + '" data-i="' + i + '">حذف</button>' +
        '</div>';
    }).join("");
    container.querySelectorAll("[data-f]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        var c = readContent();
        c[kind] = c[kind] || items;
        c[kind][inp.dataset.i][inp.dataset.f] = inp.value;
        writeContent(c);
        refreshDataView();
      });
    });
    container.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        items.splice(+b.dataset.i, 1);
        var c = readContent(); c[kind] = items; writeContent(c);
        renderList(container, items, kind); refreshDataView();
      });
    });
  }

  var c0 = readContent();
  var svc = c0.services || [
    { title: "تجميل الأسنان", desc: "فينير وحشوات تجميلية" },
    { title: "زراعة الأسنان", desc: "زراعة بغرسات معتمدة" },
    { title: "تقويم الأسنان", desc: "معدني وشفاف" },
    { title: "تبييض", desc: "جلسة واحدة" },
    { title: "علاج العصب", desc: "بدون ألم" },
    { title: "تنظيف الجير", desc: "وتلميع" }
  ];
  var doc = c0.doctors || [
    { title: "د. أحمد سامي", desc: "تجميل وتقويم" },
    { title: "د. مريم عبد الرحمن", desc: "علاج جذور" },
    { title: "د. يوسف الشريف", desc: "زراعة وجراحة" }
  ];
  renderList(document.getElementById("servicesList"), svc, "services");
  renderList(document.getElementById("doctorsList"), doc, "doctors");

  var addS = document.getElementById("addService");
  if (addS) addS.addEventListener("click", function () {
    svc.push({ title: "خدمة جديدة", desc: "" });
    var c = readContent(); c.services = svc; writeContent(c);
    renderList(document.getElementById("servicesList"), svc, "services");
  });
  var addD = document.getElementById("addDoctor");
  if (addD) addD.addEventListener("click", function () {
    doc.push({ title: "طبيب جديد", desc: "" });
    var c = readContent(); c.doctors = doc; writeContent(c);
    renderList(document.getElementById("doctorsList"), doc, "doctors");
  });

  /* ---------- المواعيد ---------- */
  var h = cfg.hours || { open: "10:00", close: "21:00", closedDays: [5] };
  var o = document.getElementById("hoursOpen"), c = document.getElementById("hoursClose");
  var sm = document.getElementById("slotMinutes"), cf = document.getElementById("closedFriday");
  if (o) o.value = h.open; if (c) c.value = h.close;
  if (sm) sm.value = cfg.slotMinutes || 30;
  if (cf) cf.checked = (h.closedDays || []).indexOf(5) > -1;
  var saveH = document.getElementById("saveHours");
  if (saveH) saveH.addEventListener("click", function () {
    var cc = readContent();
    cc.hours = { open: o.value, close: c.value, closedDays: cf.checked ? [5] : [] };
    cc.slotMinutes = +sm.value || 30;
    writeContent(cc); refreshDataView();
    saveH.textContent = "تم الحفظ ✓";
    setTimeout(function () { saveH.textContent = "حفظ"; }, 1600);
  });

  /* ---------- نسخ البيانات ---------- */
  var view = document.getElementById("dataView");
  function refreshDataView() {
    if (!view) return;
    view.textContent = JSON.stringify(readContent(), null, 2);
  }
  refreshDataView();

  var exp = document.getElementById("exportData");
  if (exp) exp.addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(readContent(), null, 2)], { type: "application/json" });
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
        writeContent(JSON.parse(reader.result));
        refreshDataView();
        location.reload();
      } catch (e) { alert("الملف مش JSON صحيح"); }
    };
    reader.readAsText(file);
  });
})();
