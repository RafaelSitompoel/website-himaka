const TARGETS = "main > *:not(.grid), main > .grid > *";

export function initScrollAnimations() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const main = document.querySelector("main");
  if (!main || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

  function observeTargets() {
    main.querySelectorAll(TARGETS).forEach((target) => {
      if (target.classList.contains("scroll-reveal")) return;
      const index = Array.prototype.indexOf.call(target.parentElement.children, target);
      target.style.setProperty("--scroll-delay", `${Math.min(index * 65, 260)}ms`);
      target.classList.add("scroll-reveal");
      observer.observe(target);
    });
  }

  observeTargets();

  new MutationObserver(observeTargets).observe(main, { childList: true, subtree: true });
}
