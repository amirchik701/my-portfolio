// Сборка PDF-резюме: node cv/build.js [путь_к_фото]
// Нужен Playwright (берётся из ~/PROJECTS/spectrum/node_modules). Результат — в корне сайта.
const path = require("path");
const { chromium } = require(process.env.PW || path.join(process.env.HOME, "PROJECTS/spectrum/node_modules/playwright"));
(async () => {
  const photo = process.argv[2] ? "file://" + path.resolve(process.argv[2]) : "";
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const lang of ["en", "ru"]) {
    const url = "file://" + path.join(__dirname, "cv.html") + "?lang=" + lang + (photo ? "&photo=" + encodeURIComponent(photo) : "");
    await page.goto(url, { waitUntil: "networkidle" });
    const out = path.join(__dirname, "..", `cv-amirjon-tursunov-${lang}.pdf`);
    await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
    console.log("ok", out);
  }
  await browser.close();
})();
