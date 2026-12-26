/**
 * Home page glass cards: start as a fanned hand and straighten when they
 * scroll into view (on phones, one card at a time). Without JS, or with
 * reduced motion, the cards simply stand in their row.
 */
(() => {
  const fan = document.querySelector('.dfan');
  if (!fan || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = Array.from(fan.children);
  fan.classList.add('is-fanned');
  cards.forEach((card) => card.classList.add('is-waiting'));

  const fanObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    fanObserver.disconnect();
    fan.classList.add('is-opening');
    fan.classList.remove('is-fanned');
    setTimeout(() => fan.classList.remove('is-opening'), 1200);
  }, { threshold: 0.4 });
  // Phone layout is taller than the screen, so 40% of it may never fit
  const phone = window.matchMedia('(max-width: 700px)');
  if (phone.matches) fan.classList.remove('is-fanned');
  else fanObserver.observe(fan);

  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('is-waiting');
      cardObserver.unobserve(entry.target);
    });
  }, { threshold: 0.25 });
  cards.forEach((card) => cardObserver.observe(card));
})();
