/* Blogs page: topic filter and pages. Without this script every article is listed. */
(() => {
  const PER_PAGE = 6;
  const cards = [...document.querySelectorAll('.bl-card')];
  const head = document.getElementById('articles');
  const heading = document.getElementById('blHeading');
  const filters = [...document.querySelectorAll('.bl-filters button')];
  const arrows = [...document.querySelectorAll('.bl-arrow')];
  const pages = document.querySelector('.bl-pages');
  const numbers = document.querySelector('.bl-page-numbers');
  if (!cards.length || !head || !pages) return;

  let topic = 'all';
  let page = 1;
  let count = 1;

  const draw = () => {
    // "All" leaves out the five posts already shown at the top of the page
    const list = cards.filter(c => (topic === 'all' ? !c.hasAttribute('data-top') : c.dataset.category === topic));
    count = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = Math.min(Math.max(page, 1), count);
    const shown = new Set(list.slice((page - 1) * PER_PAGE, page * PER_PAGE));
    cards.forEach(c => { c.hidden = !shown.has(c); });

    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === topic)));
    heading.textContent = topic === 'all' ? 'More articles' : filters.find(b => b.dataset.filter === topic).textContent;
    arrows.forEach(b => { b.disabled = b.dataset.step === '-1' ? page === 1 : page === count; });
    document.querySelector('.bl-arrows').hidden = count === 1;
    pages.hidden = count === 1;
    numbers.replaceChildren(...Array.from({ length: count }, (_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = i + 1;
      b.setAttribute('aria-label', `Page ${i + 1}`);
      if (i + 1 === page) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => go(i + 1, true));
      return b;
    }));
  };

  const go = (to, scroll) => {
    page = to;
    draw();
    if (scroll) {
      head.scrollIntoView({ block: 'start' });
      numbers.querySelector('[aria-current]')?.focus({ preventScroll: true });
    }
  };

  filters.forEach(b => b.addEventListener('click', () => { topic = b.dataset.filter; go(1); }));
  arrows.forEach(b => b.addEventListener('click', () => go(page + Number(b.dataset.step), !!b.closest('.bl-pages'))));

  document.querySelector('.bl-filters').hidden = false;
  draw();
})();
