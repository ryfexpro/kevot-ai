(function () {
  const root = document.getElementById("roi");
  if (!root) return;
  const $ = (id) => document.getElementById(id);
  const inputs = { req: $("roiReq"), min: $("roiMin"), cost: $("roiCost"), share: $("roiShare") };
  const fmt = (n, d = 0) => n.toLocaleString((window.KevotI18n && window.KevotI18n.locale) || "it-IT", { maximumFractionDigits: d, minimumFractionDigits: d });
  const arc = root.querySelector(".arc");
  const LEN = 377;

  function paint(el) {
    const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
    el.style.setProperty("--fill", pct + "%");
  }

  function calc() {
    const req = +inputs.req.value, min = +inputs.min.value, cost = +inputs.cost.value, share = +inputs.share.value;
    Object.values(inputs).forEach(paint);
    $("roiReqV").textContent = fmt(req);
    $("roiMinV").textContent = min + " min";
    $("roiCostV").textContent = "€" + fmt(cost);
    $("roiShareV").textContent = share + "%";

    const hoursNow = (req * min) / 60;
    const saved = hoursNow * (share / 100);
    const eurYear = saved * cost * 12;
    arc.style.strokeDashoffset = String(LEN * (1 - share / 100));
    $("roiEuro").textContent = "€" + fmt(Math.round(eurYear / 10) * 10);
    $("roiHours").textContent = fmt(saved, 0);
    $("roiAuto").textContent = fmt(Math.round(req * share / 100));
    $("roiNow").textContent = fmt(hoursNow, 0);
    $("roiDays").textContent = fmt((saved * 12) / 8, 0);
  }

  Object.values(inputs).forEach((el) => el.addEventListener("input", calc));
  calc();
})();
