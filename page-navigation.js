/* PRATAMA SPACE — reliable page entry on mobile Safari and other browsers.
   The site uses separate HTML documents; always start each destination at the top. */
(() => {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  const resetPageScroll = () => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  };

  window.addEventListener("pageshow", () => {
    resetPageScroll();
    requestAnimationFrame(() => {
      resetPageScroll();
      requestAnimationFrame(resetPageScroll);
    });
  });

  document.addEventListener("DOMContentLoaded", resetPageScroll, { once: true });
})();