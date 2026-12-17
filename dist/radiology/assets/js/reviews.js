/* =========================================================
   تقييمات المرضى: لو الدكتور كتب تقييمات حقيقية من لوحة الإدارة،
   بتظهر هنا مكان الآراء التجريبية.
   ========================================================= */
(function () {
  "use strict";
  var store = window.ClinicStore;
  var box = document.querySelector("[data-reviews]");
  if (!store || !store.live || !box) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  store.settings().then(function (sc) {
    var list = (sc && sc.reviews) || [];
    list = list.filter(function (r) { return r && (r.text || "").trim(); });
    if (!list.length) return;

    var note = document.getElementById("reviewsNote");
    if (note) note.hidden = true;

    box.innerHTML = list.map(function (r) {
      var stars = Math.max(1, Math.min(5, parseInt(r.stars, 10) || 5));
      var mark = new Array(stars + 1).join("★");
      var name = (r.name || "").trim();
      return '<figure class="review reveal">' +
        '<div class="stars" aria-label="' + stars + '">' + mark + '</div>' +
        '<blockquote>' + esc(r.text) + '</blockquote>' +
        (name ? '<figcaption><span class="avatar avatar-sm">' + esc(name.slice(0, 1)) + '</span> ' + esc(name) + '</figcaption>' : '') +
        '</figure>';
    }).join("");
  }, function () {});
})();
