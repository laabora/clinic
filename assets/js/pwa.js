/* تسجيل service worker — يخلي الموقع يتثبت على الموبايل ويفتح من غير نت */
(function () {
  "use strict";
  if (!("serviceWorker" in navigator)) return;
  var link = document.querySelector('link[rel="manifest"]');
  var href = link ? link.getAttribute("href") : "";
  var base = href ? href.replace("manifest.webmanifest", "") : "";
  window.addEventListener("load", function () {
    navigator.serviceWorker.register(base + "sw.js", { scope: base || "./" }).catch(function () {});
  });
})();
