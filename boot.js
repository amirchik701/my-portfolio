// Загружается в <head> до отрисовки страницы. Вынесен в файл, чтобы политика CSP
// запрещала любой встроенный JS (script-src без 'unsafe-inline').
(function () {
  var r = document.documentElement;

  // 1. Тема и язык — до первой отрисовки, чтобы светлая тема не «вспыхивала» тёмной.
  try {
    var theme = localStorage.getItem("theme") || "dark";
    r.classList.toggle("dark", theme === "dark");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#050505" : "#f6f6f4";
    if (localStorage.getItem("lang") === "en") r.lang = "en";
  } catch (e) {}

  // 2. Вступительная анимация «Доступ разрешён»: один раз за визит. ?intro — показать снова.
  try {
    var force = /[?&]intro\b/.test(location.search);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches &&
        (force || !sessionStorage.getItem("introSeen"))) {
      sessionStorage.setItem("introSeen", "1");
      r.classList.add("intro");
      // страховка: если скрипт анимации не загрузился, шторка исчезнет сама
      setTimeout(function () { r.classList.add("intro-ready", "intro-done"); }, 3000);
    }
  } catch (e) {}

  // 3. Google Analytics 4
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", "G-TM1ZPD66BM");
})();
