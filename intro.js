// Вступительные анимации первого экрана. Черновик: вариант выбирается через ?intro=1..4.
// Класс html.intro-N ставит скрипт в <head>. Клик, клавиша, колесо или касание сразу пропускают анимацию.
(() => {
  const root = document.documentElement;
  const cls = [...root.classList].find((c) => /^intro-\d$/.test(c));
  if (!cls) return;
  const variant = Number(cls.slice(6));
  const title = document.querySelector(".hero-logo__title");
  const tagline = document.querySelector(".hero-tagline");
  const hero = document.querySelector(".hero");
  if (!title || !tagline || !hero) { root.classList.add("intro-ready", "intro-done"); return; }

  let finished = false;
  const timers = [];
  const cleanups = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"];

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    cleanups.forEach((fn) => fn());
    skipEvents.forEach((e) => window.removeEventListener(e, finish));
    root.classList.add("intro-ready", "intro-done");
  }
  skipEvents.forEach((e) => window.addEventListener(e, finish, { passive: true }));

  // Открыли не с начала страницы — анимацию не показываем.
  if (window.scrollY > 80 || location.hash) { finish(); return; }

  const titleText = title.textContent;
  const tagText = tagline.textContent;

  // ---------- 1. Расшифровка ----------
  function decrypt() {
    const glyphs = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&@<>/";
    const rand = () => glyphs[Math.floor(Math.random() * glyphs.length)];
    title.setAttribute("aria-label", titleText);
    cleanups.push(() => {
      title.textContent = titleText;
      title.removeAttribute("aria-label");
      tagline.textContent = tagText;
      tagline.classList.remove("intro-caret");
    });
    root.classList.add("intro-ready");
    const start = performance.now();
    const tick = () => {
      if (finished) return;
      const t = performance.now() - start;
      let html = "";
      let done = true;
      for (let i = 0; i < titleText.length; i++) {
        if (t >= 250 + i * 110) html += titleText[i];
        else { done = false; html += `<span class="intro-glyph">${rand()}</span>`; }
      }
      title.innerHTML = html;
      if (done) typeTagline();
      else later(tick, 45);
    };
    const typeTagline = () => {
      root.classList.add("intro-tag");
      tagline.style.opacity = "1";
      tagline.classList.add("intro-caret");
      let i = 0;
      const step = () => {
        if (finished) return;
        i += 2;
        tagline.textContent = tagText.slice(0, i);
        if (i < tagText.length) later(step, 22);
        else later(() => { tagline.style.opacity = ""; finish(); }, 250);
      };
      step();
    };
    cleanups.push(() => { tagline.style.opacity = ""; });
    tick();
  }

  // ---------- 2. Доступ разрешён ----------
  function terminal() {
    const box = document.createElement("div");
    box.className = "intro-term";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<div class="intro-term__half intro-term__half--top"></div><div class="intro-term__half intro-term__half--bottom"></div><div class="intro-term__seam"></div><div class="intro-term__log"></div>';
    document.body.appendChild(box);
    root.classList.add("intro-ready");
    cleanups.push(() => box.remove());
    const log = box.querySelector(".intro-term__log");
    const cmd = "$ ssh guest@amirjondev.uz";
    let i = 0;
    const typeCmd = () => {
      i += 1;
      log.innerHTML = cmd.slice(0, i) + "<br>";
      if (i < cmd.length) later(typeCmd, 16);
      else later(lines, 80);
    };
    const lines = () => {
      log.innerHTML += '&gt; verifying key ........ <span class="ok">ok</span><br>';
      later(() => { log.innerHTML += '&gt; loading portfolio ..... <span class="ok">ok</span><br>'; }, 140);
      later(() => { log.innerHTML += '<span class="granted">ACCESS GRANTED</span>'; }, 300);
      later(() => box.classList.add("is-seam"), 620);
      later(() => { box.classList.add("is-open"); root.classList.add("intro-done"); }, 900);
      later(finish, 1700);
    };
    later(typeCmd, 60);
  }

  // ---------- 3. Сканер ----------
  function scanner() {
    const line = document.createElement("div");
    line.className = "intro-scanline";
    line.setAttribute("aria-hidden", "true");
    hero.appendChild(line);
    cleanups.push(() => line.remove());
    later(finish, 1450);
  }

  // ---------- 4. Полёт имени ----------
  function fly() {
    const run = () => {
      if (finished) return;
      const r = title.getBoundingClientRect();
      const cs = getComputedStyle(title);
      const bg = document.createElement("div");
      bg.className = "intro-fly-bg";
      const clone = document.createElement("div");
      clone.className = "hero-logo__title intro-fly";
      clone.setAttribute("aria-hidden", "true");
      clone.textContent = titleText;
      Object.assign(clone.style, {
        left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px",
        fontSize: cs.fontSize, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, textAlign: "center",
      });
      document.body.append(bg, clone);
      root.classList.add("intro-ready");
      cleanups.push(() => { bg.remove(); clone.remove(); });
      const dx = innerWidth / 2 - (r.left + r.width / 2);
      const dy = innerHeight / 2 - (r.top + r.height / 2);
      const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
      clone.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(2.8)`, backgroundPosition: "100% 0", opacity: 0, filter: "blur(12px)" },
          { opacity: 1, filter: "blur(0px)", offset: 0.25 },
          { transform: "translate(0, 0) scale(1)", backgroundPosition: "0% 0", opacity: 1, filter: "blur(0px)" },
        ],
        { duration: 1400, easing: ease, fill: "forwards" }
      );
      bg.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 1300, easing: "ease-out", fill: "forwards" });
      later(() => {
        root.classList.add("intro-done");
        clone.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" });
      }, 1400);
      later(finish, 1800);
    };
    // ждём шрифт Syne, чтобы размер клона совпал с настоящим заголовком (не дольше 700 мс)
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 250))]).then(run);
  }

  ({ 1: decrypt, 2: terminal, 3: scanner, 4: fly }[variant] || finish)();
  later(finish, 4000); // страховка: контент виден в любом случае
})();
