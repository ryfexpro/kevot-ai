(function () {
  const sec = document.getElementById("settori-wheel");
  if (!sec) return;
  const sticky = sec.querySelector(".wheel-sticky");
  const svg = sec.querySelector(".wheel-svg");
  const g = document.getElementById("wheelSectors");
  const grad = document.getElementById("wg");
  const items = [...sec.querySelectorAll(".wheel-item")];
  const n = items.length, STEP = 360 / n, MIN_W = 901;
  const NS = "http://www.w3.org/2000/svg";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  const paths = items.map(() => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("fill", "url(#wg)");
    p.setAttribute("stroke", "rgba(143,176,255,0.3)");
    p.setAttribute("stroke-width", "1");
    g.appendChild(p);
    return p;
  });
  const disc = document.createElementNS(NS, "circle");
  disc.setAttribute("fill", "#05050a");
  disc.setAttribute("stroke", "rgba(143,176,255,0.28)");
  svg.appendChild(disc);

  let enabled = false, pos = 0, W = 0, H = 0, cx = 0, cy = 0, r1 = 0, r2 = 0;
  const P = (r, deg) => { const t = (deg * Math.PI) / 180; return [cx + r * Math.sin(t), cy + r * Math.cos(t)]; };
  const sector = (a) => {
    const [x0, y0] = P(r2, a - STEP / 2), [x1, y1] = P(r2, a + STEP / 2), [x2, y2] = P(r1, a + STEP / 2), [x3, y3] = P(r1, a - STEP / 2);
    return `M${x0} ${y0} A${r2} ${r2} 0 0 0 ${x1} ${y1} L${x2} ${y2} A${r1} ${r1} 0 0 1 ${x3} ${y3} Z`;
  };

  function layout() {
    W = sticky.clientWidth; H = sticky.clientHeight;
    r2 = Math.max(W * 0.5, H * 0.62); r1 = Math.min(W * 0.2, r2 * 0.42);
    cx = W / 2; cy = -H * 0.1;
    grad.setAttribute("cx", cx); grad.setAttribute("cy", cy); grad.setAttribute("r", r2);
    disc.setAttribute("cx", cx); disc.setAttribute("cy", cy); disc.setAttribute("r", r1);
    const rm = r1 + (r2 - r1) * 0.46;
    items.forEach((el, i) => {
      const a = (((i - pos) * STEP + 540) % 360) - 180, abs = Math.abs(a);
      const op = abs <= 60 ? 1 - (0.35 * abs) / 60 : Math.max(0, 0.65 * (1 - (abs - 60) / 55));
      paths[i].setAttribute("d", sector(a));
      paths[i].setAttribute("fill-opacity", (0.18 + 0.82 * Math.max(0, 1 - abs / 95)).toFixed(3));
      paths[i].style.display = abs > 150 ? "none" : "";
      const [x, y] = P(rm, a);
      const sc = 1 - Math.min(abs, 100) / 100 * 0.12;
      el.style.transform = `translate(${x - 150}px, ${y - 48}px) scale(${sc})`;
      el.style.opacity = op.toFixed(3);
      el.style.pointerEvents = op > 0.2 ? "auto" : "none";
      el.classList.toggle("active", abs < 1);
    });
  }

  let target = 0, animating = false;
  function step() {
    const d = target - pos;
    pos += d * 0.09;
    if (Math.abs(d) < 0.002) { pos = target; animating = false; }
    layout();
    if (animating) requestAnimationFrame(step);
  }
  function update() {
    if (!enabled) return;
    const r = sec.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    const raw = clamp((p - 0.06) / 0.88) * (n - 1);
    const b = Math.floor(raw);
    target = Math.min(n - 1, b + smooth(0.3, 0.7, raw - b));
    if (!animating) { animating = true; requestAnimationFrame(step); }
  }

  function scrollToPos(target) {
    target = clamp(target, 0, n - 1);
    const p = 0.06 + 0.88 * (target / (n - 1));
    const top = sec.getBoundingClientRect().top + window.scrollY;
    const y = top + p * (sec.offsetHeight - innerHeight);
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" });
  }

  const fallback = () => document.getElementById("settori") || document.getElementById("settori-grid");
  function setEnabled(on) {
    if (on === enabled) return;
    enabled = on;
    document.body.classList.toggle("wheel-on", on);
    const fb = fallback();
    if (on) { sec.id = "settori"; if (fb && fb !== sec) fb.id = "settori-grid"; update(); }
    else { sec.id = "settori-wheel"; if (fb && fb !== sec) fb.id = "settori"; }
  }
  const check = () => setEnabled(window.innerWidth >= MIN_W);

  sec.querySelector("[data-prev]").addEventListener("click", () => scrollToPos(Math.round(pos) - 1));
  sec.querySelector("[data-next]").addEventListener("click", () => scrollToPos(Math.round(pos) + 1));
  items.forEach((el, i) => el.addEventListener("click", (e) => {
    if (!el.classList.contains("active")) { e.preventDefault(); scrollToPos(i); }
  }));
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", () => { check(); if (enabled) update(); });
  check();
})();
