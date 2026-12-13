(function () {
  "use strict";

  function install() {
    if (document.getElementById("kevot-salechat-loader")) return;
    const loader = document.createElement("script");
    loader.id = "kevot-salechat-loader";
    loader.src = "https://app.salechat.app/widget/loader.js";
    loader.async = true;
    loader.dataset.widget = "b7780557-c4a6-4b12-9e15-0890a4dae392";
    loader.dataset.lang = "it";
    document.body.appendChild(loader);
  }

  // Keep the existing cookie notice unobstructed on a first visit.
  const dismiss = document.getElementById("cookieAccept");
  let noticeRead = false;
  try { noticeRead = !!localStorage.getItem("kevot_cookie_ok"); } catch {}
  if (dismiss && !noticeRead) {
    dismiss.addEventListener("click", install, { once: true });
  } else {
    install();
  }
})();
