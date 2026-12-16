// показать запрошенный адрес (как текст, без HTML) и проиграть «глитч» дважды
var path = location.pathname;
try { path = decodeURIComponent(path); } catch (e) {}
document.getElementById("path").textContent = path.slice(0, 80);
var b = document.body;
function glitch() { b.classList.remove("glitch"); void b.offsetWidth; b.classList.add("glitch"); }
setTimeout(glitch, 150);
setTimeout(glitch, 2600);
