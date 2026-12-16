// Вступительная анимация «Доступ разрешён». Показывается один раз за визит (класс html.intro ставит скрипт в <head>).
// Клик, клавиша, колесо или касание сразу пропускают её.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("intro")) return;

  let finished = false;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"];
  let box = null;

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    skipEvents.forEach((e) => window.removeEventListener(e, finish));
    if (box) box.remove();
    root.classList.add("intro-ready", "intro-done");
  }
  skipEvents.forEach((e) => window.addEventListener(e, finish, { passive: true }));

  // Открыли не с начала страницы — анимацию не показываем.
  if (window.scrollY > 80 || location.hash) { finish(); return; }

  const en = localStorage.getItem("lang") === "en";
  box = document.createElement("div");
  box.className = "intro-term";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML =
    '<div class="intro-term__half intro-term__half--top"></div>' +
    '<div class="intro-term__half intro-term__half--bottom"></div>' +
    '<div class="intro-term__seam"></div>' +
    '<div class="intro-term__log"></div>' +
    `<div class="intro-term__skip">${en ? "press any key to skip" : "нажмите, чтобы пропустить"}</div>`;
  document.body.appendChild(box);
  root.classList.add("intro-ready");

  const log = box.querySelector(".intro-term__log");
  const cmd = "$ ssh guest@amirjondev.uz";
  let i = 0;
  const typeCmd = () => {
    i += 1;
    log.innerHTML = cmd.slice(0, i) + "<br>";
    if (i < cmd.length) later(typeCmd, 14);
    else later(lines, 70);
  };
  const lines = () => {
    log.innerHTML += '&gt; verifying key ........ <span class="ok">ok</span><br>';
    later(() => { log.innerHTML += '&gt; loading portfolio ..... <span class="ok">ok</span><br>'; }, 120);
    later(() => { log.innerHTML += '<span class="granted">ACCESS GRANTED</span>'; }, 250);
    later(() => box.classList.add("is-seam"), 520);
    later(() => { box.classList.add("is-open"); root.classList.add("intro-done"); }, 780);
    later(finish, 1550);
  };
  later(typeCmd, 40);
  later(finish, 3500); // страховка: контент виден в любом случае
})();
