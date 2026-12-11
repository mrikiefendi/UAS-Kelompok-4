(() => {
  const revealTargets = document.querySelectorAll(
    ".sec, .hero > div:first-child",
  );
  const cards = document.querySelectorAll(".stack .c");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reducedMotion) {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
    cards.forEach((card) => card.classList.add("is-visible"));
    return;
  }

  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
    cards.forEach((card) => card.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 },
  );

  revealTargets.forEach((element) => {
    element.classList.add("reveal-on-scroll");
    observer.observe(element);
  });

  cards.forEach((card, index) => {
    window.setTimeout(() => card.classList.add("is-visible"), index * 180);
  });
})();
