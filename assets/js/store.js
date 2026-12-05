/* =========================================================
   تخزين الحجوزات
   - وضع العرض: المتصفح (localStorage)
   - وضع حقيقي: Supabase (لما تحط url و anonKey في site-config.js)
   ========================================================= */
(function () {
  "use strict";
  var cfg = window.CLINIC || {};
  var SB = cfg.supabase || {};
  var LIVE = !!(SB.url && SB.anonKey);
  var KEY = "clinic_bookings_v1";

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function writeLocal(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function headers(extra) {
    var h = { "apikey": SB.anonKey, "Authorization": "Bearer " + SB.anonKey, "Content-Type": "application/json" };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  var Store = {
    live: LIVE,
    list: function () {
      if (!LIVE) return Promise.resolve(readLocal());
      return fetch(SB.url.replace(/\/$/, "") + "/rest/v1/bookings?select=*&order=date.asc,time.asc", { headers: headers() })
        .then(function (r) { return r.ok ? r.json() : []; })
        .catch(function () { return []; });
    },
    add: function (b) {
      b.id = b.id || "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      b.createdAt = new Date().toISOString();
      b.status = b.status || "new";
      if (!LIVE) {
        var list = readLocal(); list.push(b); writeLocal(list);
        return Promise.resolve(b);
      }
      return fetch(SB.url.replace(/\/$/, "") + "/rest/v1/bookings", {
        method: "POST",
        headers: headers({ "Prefer": "return=representation" }),
        body: JSON.stringify(b)
      }).then(function (r) { return r.ok ? r.json() : b; });
    },
    update: function (id, patch) {
      if (!LIVE) {
        var list = readLocal().map(function (x) { return x.id === id ? Object.assign({}, x, patch) : x; });
        writeLocal(list);
        return Promise.resolve(list);
      }
      return fetch(SB.url.replace(/\/$/, "") + "/rest/v1/bookings?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: headers({ "Prefer": "return=minimal" }),
        body: JSON.stringify(patch)
      });
    },
    remove: function (id) {
      if (!LIVE) {
        writeLocal(readLocal().filter(function (x) { return x.id !== id; }));
        return Promise.resolve();
      }
      return fetch(SB.url.replace(/\/$/, "") + "/rest/v1/bookings?id=eq." + encodeURIComponent(id), {
        method: "DELETE", headers: headers()
      });
    }
  };

  window.ClinicStore = Store;
})();
