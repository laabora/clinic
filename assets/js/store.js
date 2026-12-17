/* =========================================================
   تخزين الحجوزات + تسجيل دخول العيادة
   - وضع العرض (من غير قاعدة بيانات): localStorage
   - الوضع الحقيقي: Supabase (REST + Auth) لما تحط url و anonKey
   ========================================================= */
(function () {
  "use strict";
  var cfg = window.CLINIC || {};
  var SB = cfg.supabase || {};
  var LIVE = !!(SB.url && SB.anonKey);
  var BASE = LIVE ? SB.url.replace(/\/$/, "") : "";
  var KEY = "clinic_bookings_v1";
  var SESS = "clinic_session_v1";
  var NO_DOCTOR_COL = false; // لو قاعدة البيانات القديمة مفيهاش عمود الطبيب

  /* ---------- تخزين محلي (وضع العرض) ---------- */
  function readLocal() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function writeLocal(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  /* ---------- تحويل بين شكل التطبيق وأعمدة الجدول ---------- */
  function rowToBooking(r) {
    return {
      id: r.id, name: r.name, phone: r.phone, service: r.service,
      doctor: r.doctor || "", date: r.appt_date, time: r.appt_time, notes: r.notes,
      status: r.status, createdAt: r.created_at
    };
  }
  function bookingToRow(b) {
    return {
      name: b.name,
      phone: b.phone,
      service: b.service || null,
      appt_date: b.date,
      appt_time: b.time,
      notes: b.notes || null,
      doctor: b.doctor || null,
      status: b.status || "new",
      locale: b.locale || (document.documentElement.lang === "en" ? "en" : "ar")
    };
  }

  /* ---------- الجلسة ---------- */
  function session() {
    try { return JSON.parse(localStorage.getItem(SESS) || "null"); } catch (e) { return null; }
  }
  function setSession(s) {
    try {
      if (s && s.access_token) localStorage.setItem(SESS, JSON.stringify(s));
      else localStorage.removeItem(SESS);
    } catch (e) {}
  }
  function headers(tok, extra) {
    var h = {
      "apikey": SB.anonKey,
      "Authorization": "Bearer " + (tok || SB.anonKey),
      "Content-Type": "application/json"
    };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function refresh() {
    var s = session();
    if (!s || !s.refresh_token) { setSession(null); return Promise.resolve(null); }
    return fetch(BASE + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { "apikey": SB.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.access_token) { setSession(d); return d; }
        setSession(null); return null;
      })
      .catch(function () { return null; });
  }
  // ينفّذ الطلب بتوكن المستخدم، ولو التوكن انتهى يجدده مرة واحدة ويعيد المحاولة
  function withAuth(makeReq) {
    var s = session();
    if (!s || !s.access_token) return Promise.reject(new Error("no_session"));
    return makeReq(s.access_token).then(function (res) {
      if (res.status !== 401) return res;
      return refresh().then(function (n) {
        if (!n) return res;
        return makeReq(n.access_token);
      });
    });
  }

  var Store = {
    live: LIVE,

    /* ---- دخول/خروج ---- */
    login: function (email, password) {
      if (!LIVE) return Promise.reject(new Error("no_db"));
      return fetch(BASE + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { "apikey": SB.anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
      }).then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok || !d.access_token) {
            var msg = (d && (d.error_description || d.msg || d.error)) || "login_failed";
            throw new Error(msg);
          }
          setSession(d);
          return d;
        });
      });
    },
    logout: function () { setSession(null); return Promise.resolve(); },
    session: session,
    signedIn: function () { var s = session(); return !!(s && s.access_token); },
    refresh: refresh,

    /* ---- المواعيد المحجوزة (بدون أي بيانات مرضى) ---- */
    taken: function (from, to) {
      if (!LIVE) {
        var out = {};
        readLocal().forEach(function (r) {
          if (r && r.date && r.time && r.status !== "cancelled") out[r.date + " " + r.time] = true;
        });
        return Promise.resolve(out);
      }
      return fetch(BASE + "/rest/v1/rpc/taken_slots", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ p_from: from, p_to: to })
      }).then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) {
          var out = {};
          (rows || []).forEach(function (r) { if (r && r.appt_date) out[r.appt_date + " " + r.appt_time] = true; });
          return out;
        })
        .catch(function () { return {}; });
    },

    /* ---- التذكير التلقائي: حالة عامة بس (متوصل ولا لأ) — مفيش أي أسرار ---- */
    reminderStatus: function () {
      if (!LIVE) return Promise.resolve(null);
      return fetch(BASE + "/rest/v1/rpc/reminder_status", {
        method: "POST",
        headers: headers(),
        body: "{}"
      }).then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    },
    reminderLog: function () {
      if (!LIVE) return Promise.resolve([]);
      return withAuth(function (tok) {
        return fetch(BASE + "/rest/v1/reminder_log?select=booking_id,status,updated_at", { headers: headers(tok) });
      }).then(function (r) { return r.ok ? r.json() : []; })
        .catch(function () { return []; });
    },

    /* ---- حجز جديد (زائر) ---- */
    add: function (b) {
      if (!LIVE) {
        b.id = b.id || "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        b.createdAt = new Date().toISOString();
        b.status = b.status || "new";
        var list = readLocal(); list.push(b); writeLocal(list);
        return Promise.resolve(b);
      }
      function send(row) {
        return fetch(BASE + "/rest/v1/bookings", {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(row)
        });
      }
      var row = bookingToRow(b);
      if (NO_DOCTOR_COL) delete row.doctor;
      return send(row).then(function (r) {
        // قاعدة بيانات قديمة من غير عمود doctor: بنبعت الحجز من غيره بدل ما الحجز يضيع
        if (!r.ok && r.status === 400 && row.doctor) {
          // مش بنضيّع الطبيب: بنكتبه في أول خانة الملاحظات لحد ما العمود يتضاف
          NO_DOCTOR_COL = true;
          var docTag = (row.locale === "en" ? "Doctor: " : "الطبيب: ") + row.doctor;
          row.notes = row.notes ? docTag + " — " + row.notes : docTag;
          delete row.doctor;
          return send(row).then(function (r2) {
            if (!r2.ok) return r2.text().then(function (t) { throw new Error(t || ("HTTP " + r2.status)); });
            return b;
          });
        }
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ("HTTP " + r.status)); });
        return b;
      });
    },

    /* ---- لوحة الإدارة (بعد تسجيل الدخول) ---- */
    list: function () {
      if (!LIVE) return Promise.resolve(readLocal());
      return withAuth(function (tok) {
        return fetch(BASE + "/rest/v1/bookings?select=*&order=appt_date.asc,appt_time.asc", { headers: headers(tok) });
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ("HTTP " + r.status)); });
        return r.json();
      }).then(function (rows) { return (rows || []).map(rowToBooking); });
    },
    update: function (id, patch) {
      if (!LIVE) {
        var list = readLocal().map(function (x) { return x.id === id ? Object.assign({}, x, patch) : x; });
        writeLocal(list);
        return Promise.resolve(list);
      }
      var row = {};
      if (patch.status) row.status = patch.status;
      if (patch.notes !== undefined) row.notes = patch.notes;
      if (patch.date) row.appt_date = patch.date;
      if (patch.time) row.appt_time = patch.time;
      return withAuth(function (tok) {
        return fetch(BASE + "/rest/v1/bookings?id=eq." + encodeURIComponent(id), {
          method: "PATCH",
          headers: headers(tok, { "Prefer": "return=minimal" }),
          body: JSON.stringify(row)
        });
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ("HTTP " + r.status)); });
        return true;
      });
    },
    remove: function (id) {
      if (!LIVE) {
        writeLocal(readLocal().filter(function (x) { return x.id !== id; }));
        return Promise.resolve();
      }
      return withAuth(function (tok) {
        return fetch(BASE + "/rest/v1/bookings?id=eq." + encodeURIComponent(id), {
          method: "DELETE", headers: headers(tok)
        });
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ("HTTP " + r.status)); });
        return true;
      });
    },

    /* ---- إعدادات العيادة (ساعات العمل) ---- */
    settings: function () {
      if (!LIVE) {
        try { return Promise.resolve(JSON.parse(localStorage.getItem("clinic_content_v1") || "{}")); } catch (e) { return Promise.resolve({}); }
      }
      return fetch(BASE + "/rest/v1/clinic_settings?select=data&id=eq.1", { headers: headers() })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) { return (rows && rows[0] && rows[0].data) || {}; })
        .catch(function () { return {}; });
    },
    saveSettings: function (data) {
      if (!LIVE) {
        try { localStorage.setItem("clinic_content_v1", JSON.stringify(data)); } catch (e) {}
        return Promise.resolve(true);
      }
      return withAuth(function (tok) {
        return fetch(BASE + "/rest/v1/clinic_settings?id=eq.1", {
          method: "PATCH",
          headers: headers(tok, { "Prefer": "return=minimal" }),
          body: JSON.stringify({ data: data, updated_at: new Date().toISOString() })
        });
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ("HTTP " + r.status)); });
        return true;
      });
    }
  };

  window.ClinicStore = Store;
})();
