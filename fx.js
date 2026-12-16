// Анимации по месту (черновик): журнал защиты в разделе «Безопасность» и сканер по картинкам проектов.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- 1. Журнал защиты ----------
  // Пример того, как приложение отвечает на типовые атаки. Не настоящие логи — подпись это говорит.
  const EVENTS = [
    ["GET /api/users/42 — another user's row", "DENIED · RLS", "denied"],
    ["POST /login  email=' OR 1=1 --", "BLOCKED · SQLi", "blocked"],
    ['comment: <script>alert(1)</script>', "ESCAPED · XSS", "safe"],
    ["120 req/s from 185.220.x.x", "429 · RATE LIMIT", "denied"],
    ["POST /api/payments  no CSRF token", "BLOCKED · CSRF", "blocked"],
    ["GET /.env", "404 · NOT EXPOSED", "safe"],
    ["GET /admin  role=student", "403 · RBAC", "denied"],
    ["upload: invoice.pdf.exe", "REJECTED · FILE", "blocked"],
    ["Authorization: Bearer <expired JWT>", "401 · RE-LOGIN", "denied"],
  ];
  const bento = document.querySelector("#security .bento");
  if (bento) {
    const box = document.createElement("div");
    box.className = "sec-log";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML =
      '<div class="sec-log__bar"><span data-i18n="seclog.label">пример: как мои приложения отвечают на атаки</span>' +
      '<span class="sec-log__live">live</span></div><div class="sec-log__body"></div>';
    bento.after(box);
    const body = box.querySelector(".sec-log__body");
    const pad = (n) => String(n).padStart(2, "0");
    let idx = 0;
    const addRow = () => {
      const [req, verdict, kind] = EVENTS[idx % EVENTS.length];
      idx += 1;
      const d = new Date();
      const row = document.createElement("div");
      row.className = "sec-log__row";
      const time = document.createElement("span");
      time.className = "sec-log__time";
      time.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      const what = document.createElement("span");
      what.textContent = req;
      const v = document.createElement("span");
      v.className = `sec-log__verdict sec-log__verdict--${kind}`;
      v.textContent = verdict;
      row.append(time, what, v);
      body.appendChild(row);
      while (body.children.length > 6) body.firstElementChild.remove();
    };
    if (reduce) {
      for (let i = 0; i < 6; i++) addRow();
    } else {
      let timer = null;
      const start = () => {
        if (timer) return;
        if (!body.children.length) {
          addRow();
          setTimeout(addRow, 220);
          setTimeout(addRow, 440);
        }
        timer = setInterval(addRow, 1300);
      };
      const stop = () => { clearInterval(timer); timer = null; };
      new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? start() : stop()));
      }, { threshold: 0.3 }).observe(box);
    }
  }

  // ---------- 2. Сканер по картинкам проектов ----------
  const links = [...document.querySelectorAll(".proj-media-link")];
  const setHeights = () => links.forEach((a) => a.style.setProperty("--scan-h", a.offsetHeight + "px"));
  setHeights();
  window.addEventListener("resize", setHeights, { passive: true });
  window.addEventListener("load", setHeights);
  // на телефоне наведения нет — линия проходит один раз, когда картинка появилась на экране
  if (!reduce && matchMedia("(hover: none)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty("--scan-h", e.target.offsetHeight + "px");
        e.target.classList.add("is-scanned");
        io.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    links.forEach((a) => io.observe(a));
  }
})();
