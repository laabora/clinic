/* إضافات الديمو في main.js */
(function () {
  "use strict";
  var cfg = window.CLINIC || {};
  if (!cfg.demo) return;
  var L = document.documentElement.lang === "en";

  function toast(text) {
    var el = document.getElementById("demoToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "demoToast";
      el.className = "demo-toast";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("is-on");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("is-on"); }, 3200);
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest(".js-wa");
    if (!a) return;
    e.preventDefault();
    toast(L
      ? "Demo template: WhatsApp is disabled here. A real clinic's own number is connected after purchase."
      : "نسخة تجريبية: الواتساب مش مفعّل هنا. رقم العيادة الحقيقي بيتوصل بعد الشراء.");
  }, true);
})();
