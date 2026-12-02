/* PRATAMA SPACE — shared page entry and bottom-menu navigation. */
(() => {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const resetPageScroll = () => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  };

  const revealNavigation = () => {
    const section = document.getElementById("bottomNavigation");
    if (!section) return;

    if (!("IntersectionObserver" in window)) {
      section.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        section.classList.add("is-visible");
        observer.disconnect();
      }
    }, { threshold: 0.01, rootMargin: "0px 0px 140px 0px" });

    observer.observe(section);
  };

  // Use one delegated handler so every card works consistently on all pages.
  // Native anchor behavior remains available when JavaScript is unavailable.
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element
      ? event.target.closest("#bottomNavigation a.bottom-nav-card")
      : null;

    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const href = link.getAttribute("href");
    if (!href) return;

    let destination;
    try {
      destination = new URL(href, window.location.href);
    } catch {
      return;
    }

    if (destination.origin !== window.location.origin) return;

    event.preventDefault();

    if (destination.pathname === window.location.pathname &&
        destination.search === window.location.search) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      sessionStorage.setItem("pratama-space-navigation", "1");
    } catch {
      // Navigation must still work when storage is unavailable.
    }

    window.location.assign(destination.href);
  }, true);

  const enterPage = () => {
    resetPageScroll();
    revealNavigation();
    requestAnimationFrame(() => {
      resetPageScroll();
      requestAnimationFrame(resetPageScroll);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enterPage, { once: true });
  } else {
    enterPage();
  }

  window.addEventListener("pageshow", enterPage);
})();