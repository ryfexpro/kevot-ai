(function () {
  "use strict";

  if (document.getElementById("kevot-live-chat")) return;
  const banner = document.getElementById("cookieBanner");
  const launcher = document.createElement("button");
  launcher.id = "kevot-live-chat";
  launcher.type = "button";
  const icon = document.createElement("img");
  icon.src = "/apple-touch-icon.png";
  icon.alt = "";
  icon.width = 40;
  icon.height = 40;
  icon.style.borderRadius = "9px";
  launcher.append(icon);
  Object.assign(launcher.style, {
    position: "fixed", left: "20px", bottom: "20px", zIndex: "76", width: "58px", height: "58px",
    borderRadius: "16px", background: "#0A0A0F", border: "1px solid #2563FF", color: "#F8F9FA",
    boxShadow: "0 8px 24px #0006", display: "grid", placeItems: "center", cursor: "pointer"
  });
  const label = () => document.documentElement.lang.toLowerCase().startsWith("it") ? "Apri la chat live KEVOT" : "Open KEVOT live chat";
  function sync() {
    launcher.title = label();
    launcher.setAttribute("aria-label", label());
    const height = banner?.classList.contains("show") ? banner.getBoundingClientRect().height : 0;
    launcher.style.bottom = (height ? Math.ceil(height) + 30 : 20) + "px";
  }
  const observer = new MutationObserver(sync);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (banner) observer.observe(banner, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", sync);
  sync();
  document.body.append(launcher);

  launcher.addEventListener("click", () => {
    if (launcher.disabled) return;
    launcher.disabled = true;
    launcher.setAttribute("aria-busy", "true");
    const loader = document.createElement("script");
    loader.id = "kevot-salechat-loader";
    loader.src = "https://app.salechat.app/widget/loader.js";
    loader.async = true;
    loader.dataset.widget = "b7780557-c4a6-4b12-9e15-0890a4dae392";
    loader.dataset.lang = "it";
    const lastExisting = document.body.lastElementChild;
    function fallback() {
      loader.remove();
      launcher.disabled = false;
      launcher.removeAttribute("aria-busy");
      const failure = document.getElementById("kevot-chat-unavailable") || document.createElement("a");
      failure.id = "kevot-chat-unavailable";
      failure.href = "/contatti.html";
      failure.textContent = document.documentElement.lang.toLowerCase().startsWith("it") ? "Chat non disponibile? Contattaci" : "Chat unavailable? Contact us";
      Object.assign(failure.style, { position: "fixed", left: "86px", bottom: launcher.style.bottom, padding: "10px", borderRadius: "8px", zIndex: "76", background: "#0A0A0F", color: "#F8F9FA" });
      document.body.append(failure);
    }
    loader.onerror = fallback;
    loader.onload = () => {
      let node = lastExisting?.nextElementSibling;
      let nativeButton;
      while (node && !nativeButton) {
        nativeButton = node.shadowRoot?.querySelector('button[aria-controls="salechat-conversation"]');
        node = node.nextElementSibling;
      }
      if (!nativeButton) { fallback(); return; }
      observer.disconnect();
      window.removeEventListener("resize", sync);
      document.getElementById("kevot-chat-unavailable")?.remove();
      launcher.remove();
      if (nativeButton.getAttribute("aria-expanded") === "false") nativeButton.click();
    };
    document.body.append(loader);
  });
})();
