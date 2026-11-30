(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.__lenis = lenis;
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }

  const $ = (s) => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  const snap = (raw) => { const b = Math.floor(raw); return b + smooth(0.28, 0.72, raw - b); };

  document.querySelectorAll(".ui-wave").forEach((w) => {
    const n = parseInt(w.dataset.bars || "22", 10);
    for (let i = 0; i < n; i++) {
      const b = document.createElement("i");
      b.style.animationDelay = (-Math.random() * 1.2).toFixed(2) + "s";
      b.style.animationDuration = (0.9 + Math.random() * 0.7).toFixed(2) + "s";
      w.appendChild(b);
    }
  });

  /* ---------- hero ---------- */
  const pin = $(".hero-pin"), stage = $(".orb-stage"), center = $(".orb-center"), bottom = $(".orb-bottom"), cue = $(".scroll-cue");
  const outline = $(".hero-outline"), orows = [...document.querySelectorAll(".hero-outline-row")];

  /* ---------- story ---------- */
  const story = $(".story");
  const cards = story ? [...story.querySelectorAll(".story-card")] : [];
  const caps = story ? [...story.querySelectorAll(".story-cap")] : [];
  const rows = story ? [...story.querySelectorAll(".story-row")] : [];
  const intro = story ? story.querySelector(".story-intro") : null;
  const head = story ? story.querySelector(".story-head") : null;
  const countEl = story ? story.querySelector(".story-count b") : null;
  const N = cards.length;

  /* ---------- clients ---------- */
  const clients = $(".clients"), titleEl = $("#clientsTitle");
  const logos = clients ? [...clients.querySelectorAll(".client-logo")] : [];
  const words = [];
  if (titleEl) {
    (function walk(node) {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(" ")); return; }
            const sp = document.createElement("span");
            sp.className = "w"; sp.textContent = t; frag.appendChild(sp); words.push(sp);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    })(titleEl);
  }

  /* ---------- method (infinity) ---------- */
  const method = $(".method"), mPath = $("#mPath"), mNodes = $("#mNodes"), mDot = $("#mDot"), mProg = $("#mProg");
  const mSteps = method ? [...method.querySelectorAll(".m-step")] : [];
  const NS = "http://www.w3.org/2000/svg";
  const mFr = [0.09, 0.29, 0.5, 0.71, 0.91];
  const mNames = ["Analyze", "Design", "Build", "Automate", "Optimize"];
  let mLen = 0, mCircles = [], mLabels = [], mActive = -1;
  if (mPath && mNodes) {
    mLen = mPath.getTotalLength();
    mPath.style.strokeDasharray = mLen;
    mPath.style.strokeDashoffset = mLen;
    mFr.forEach((f, i) => {
      const pt = mPath.getPointAtLength(mLen * f);
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.setAttribute("r", 9);
      c.setAttribute("fill", "#0a0a14"); c.setAttribute("stroke", "rgba(143,176,255,0.5)"); c.setAttribute("stroke-width", 2);
      c.classList.add("m-node");
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", pt.x); t.setAttribute("y", pt.y + (pt.y < 145 ? -20 : 32));
      t.setAttribute("text-anchor", "middle"); t.classList.add("m-label"); t.textContent = mNames[i];
      mNodes.appendChild(c); mNodes.appendChild(t); mCircles.push(c); mLabels.push(t);
    });
  }

  let sPos = -1, sT = -1, sAnim = false;
  function renderCards() {
    const W = innerWidth;
    cards.forEach((c, i) => {
      const off = i - sPos, a = Math.abs(off);
      const x = Math.max(-1.6, Math.min(1.6, off)) * W * 0.5;
      const op = clamp(1 - a * 0.82);
      c.style.transform = `translate(-50%, -50%) translateX(${x}px) rotate(${off * 9}deg) rotateY(${off * -14}deg) scale(${1 - Math.min(a, 1) * 0.14})`;
      c.style.opacity = String(op);
      c.style.visibility = op < 0.02 ? "hidden" : "visible";
      c.style.zIndex = String(10 - Math.round(a * 3));
      const cap = caps[i];
      if (cap) {
        const cop = clamp(1 - a * 1.25);
        cap.style.transform = `translateX(calc(-50% + ${x * 0.8}px)) rotate(${off * 2}deg)`;
        cap.style.opacity = String(cop);
        cap.style.visibility = cop < 0.02 ? "hidden" : "visible";
      }
    });
    if (countEl) countEl.textContent = String(clamp(Math.round(sPos) + 1, 1, N)).padStart(2, "0");
  }
  function stepCards() {
    const d = sT - sPos;
    sPos += d * 0.11;
    if (Math.abs(d) < 0.002) { sPos = sT; sAnim = false; }
    renderCards();
    if (sAnim) requestAnimationFrame(stepCards);
  }

  function update() {
    const W = innerWidth, H = innerHeight;

    if (pin && stage) {
      const p = progress(pin);
      stage.style.transform = `scale(${1 + p * p * 3.2})`;
      stage.style.opacity = String(1 - smooth(0.35, 0.8, p));
      if (center) center.style.opacity = String(1 - smooth(0, 0.3, p));
      if (bottom) { bottom.style.transform = `translateY(${-p * 90}px)`; bottom.style.opacity = String(1 - smooth(0.04, 0.5, p)); }
      if (cue) cue.style.opacity = String(1 - smooth(0, 0.12, p));
      if (outline) {
        outline.style.opacity = String(smooth(0.28, 0.62, p));
        if (orows[0]) orows[0].style.transform = `translateX(${-p * 70}vw)`;
        if (orows[1]) orows[1].style.transform = `translateX(${-70 + p * 70}vw)`;
      }
    }

    if (story && N) {
      const p = progress(story);
      const t = clamp((p - 0.1) / 0.9);
      sT = Math.min(N - 1, Math.max(-1, -1 + snap(t * N)));
      if (!sAnim) { sAnim = true; requestAnimationFrame(stepCards); }
      if (intro) {
        const io = 1 - smooth(0.03, 0.12, p);
        intro.style.opacity = String(io);
        intro.style.transform = `translate(-50%, calc(-50% + ${(1 - io) * -40}px))`;
        intro.style.visibility = io < 0.02 ? "hidden" : "visible";
        intro.style.pointerEvents = io < 0.5 ? "none" : "auto";
      }
      if (head) head.style.opacity = String(smooth(0.08, 0.16, p));
      const rowShift = 0.15 + p * 0.85;
      if (rows[0]) rows[0].style.transform = `translateX(${-rowShift * 120}vw)`;
      if (rows[1]) rows[1].style.transform = `translateX(${-120 + rowShift * 120}vw)`;
    }

    if (clients && titleEl) {
      const p = progress(clients), K = words.length || 1;
      words.forEach((w, k) => {
        const a = 0.04 + (k / K) * 0.48;
        const e = smooth(a, a + 0.14, p);
        w.style.opacity = String(e);
        w.style.filter = `blur(${((1 - e) * 10).toFixed(1)}px)`;
        w.style.transform = `translateY(${((1 - e) * 16).toFixed(1)}px)`;
      });
      const K2 = logos.length || 1;
      logos.forEach((l, i) => {
        const e = smooth(0.12 + i * 0.05, 0.42 + i * 0.05, p);
        const ang = (i / K2) * Math.PI * 2 - Math.PI / 2 + p * Math.PI * 0.9;
        const rx = W * 0.34, ry = Math.min(H * 0.36, W * 0.22);
        const sn = (Math.sin(ang) + 1) / 2;
        const sc = (0.55 + 0.45 * e) * (0.78 + 0.22 * sn);
        l.style.transform = `translate(-50%, -50%) translate(${(Math.cos(ang) * rx * e).toFixed(1)}px, ${(Math.sin(ang) * ry * e).toFixed(1)}px) scale(${sc.toFixed(3)})`;
        l.style.opacity = String((e * (0.5 + 0.5 * sn)).toFixed(3));
        l.style.zIndex = Math.sin(ang) > 0 ? "4" : "2";
      });
    }

    if (method && mLen) {
      const p = progress(method);
      const f = 0.03 + 0.91 * clamp((p - 0.04) / 0.9);
      mPath.style.strokeDashoffset = String(mLen * (1 - f));
      const dp = mPath.getPointAtLength(mLen * f);
      mDot.setAttribute("cx", dp.x); mDot.setAttribute("cy", dp.y);
      let active = 0;
      mFr.forEach((fr, i) => {
        const lit = f >= fr - 0.012;
        if (lit) active = i;
        mCircles[i].setAttribute("fill", lit ? "#2563ff" : "#0a0a14");
        mCircles[i].setAttribute("stroke", lit ? "#ffffff" : "rgba(143,176,255,0.5)");
        mCircles[i].setAttribute("r", lit ? 11 : 9);
        mLabels[i].classList.toggle("on", lit);
      });
      if (active !== mActive) { mActive = active; mSteps.forEach((s, i) => s.classList.toggle("on", i === active)); }
      if (mProg) mProg.style.width = (clamp((p - 0.04) / 0.9) * 100) + "%";
    }
  }

  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
