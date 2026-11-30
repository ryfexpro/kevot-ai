(function () {
  const g = document.querySelector(".demo-gallery");
  if (!g) return;
  const rows = [...g.querySelectorAll(".demo-row")];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  function update() {
    const r = g.getBoundingClientRect();
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
    rows.forEach((row) => {
      const X = Math.max(0, row.scrollWidth - innerWidth + 80);
      const dir = +row.dataset.dir;
      row.style.transform = `translateX(${dir < 0 ? -p * X : -(1 - p) * X}px)`;
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
