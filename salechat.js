(function () {
  "use strict";

  const id = "kevot-salechat-loader";
  if (document.getElementById(id)) return;
  const banner = document.getElementById("cookieBanner");
  const loader = document.createElement("script");
  loader.id = id;
  loader.src = "https://app.salechat.app/widget/loader.js";
  loader.async = true;
  loader.dataset.widget = "b7780557-c4a6-4b12-9e15-0890a4dae392";
  loader.dataset.lang = "it";
  const known = new Set(document.body.children);
  let widget, fallbackLink;

  function syncPosition() {
    const lift = banner?.classList.contains("show") ? Math.ceil(banner.getBoundingClientRect().height) + 8 : 0;
    if (widget) widget.style.setProperty("--kevot-cookie-lift", lift + "px");
    if (fallbackLink) fallbackLink.style.bottom = lift + 20 + "px";
  }

  function onLoad() {
    for (const node of document.body.children) {
      if (known.has(node) || node === loader || !node.shadowRoot?.getElementById("salechat-conversation")) continue;
      widget = node;
      const style = document.createElement("style");
      style.textContent = `
        :host{--kevot-lift:min(var(--kevot-cookie-lift,0px),35dvh);--kevot-widget-gap:20px}
        .launch{bottom:calc(var(--kevot-widget-gap) + var(--kevot-lift));width:58px!important;height:58px!important;padding:0!important;display:grid!important;place-items:center!important;background:#0A0A0F!important;color:#F8F9FA!important;border:1px solid #2563FF!important;border-radius:16px!important;box-shadow:0 8px 24px #0006!important;font-size:0!important}
        .launch::before{content:"";width:40px;height:40px;border-radius:9px;background:center/contain no-repeat url("/apple-touch-icon.png")}
        .launch>img,.launch>svg,.launch>.salechat-brand-mark{display:none!important}
        .launch:focus-visible{outline:2px solid #F8F9FA;outline-offset:3px}
        .launcher-prompt{display:none!important}
        .launcher-prompt{bottom:calc(var(--kevot-widget-gap) + 6px + var(--kevot-lift))}
        .panel{bottom:calc(var(--kevot-widget-gap) + 68px + var(--kevot-lift));height:min(640px,calc(100dvh - var(--kevot-widget-gap) - 80px - var(--kevot-lift)))}
        @media(max-width:480px){:host{--kevot-widget-gap:12px}}
      `;
      node.shadowRoot.append(style);
      syncPosition();
      return;
    }
    onFailure();
  }

  function onFailure() {
    if (fallbackLink) return;
    fallbackLink = document.createElement("a");
    fallbackLink.href = "/contatti.html";
    const it = document.documentElement.lang.toLowerCase().startsWith("it");
    fallbackLink.textContent = it ? "Contattaci" : "Contact us";
    Object.assign(fallbackLink.style, {position:"fixed",left:"20px",padding:"10px 15px",borderRadius:"12px",zIndex:"76",background:"#0A0A0F",color:"#F8F9FA",border:"1px solid #2563FF"});
    document.body.append(fallbackLink);
    syncPosition();
  }

  if (banner) {
    new MutationObserver(syncPosition).observe(banner,{attributes:true,attributeFilter:["class","hidden"]});
    if ("ResizeObserver" in window) new ResizeObserver(syncPosition).observe(banner);
  }
  window.addEventListener("resize",syncPosition);
  loader.addEventListener("load",onLoad,{once:true});
  loader.addEventListener("error",onFailure,{once:true});
  document.body.append(loader);
})();
