/* Shared by every page: film player, navigation bar, highlighted words, preview videos */
const TT = (() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = (v) => { if (!calm) { const p = v.play(); if (p) p.catch(() => {}); } };

  const dlg = $('film'), fv = $('filmV');
  const film = (id, title) => { fv.src = `/assets/video/${id}.mp4`; dlg.setAttribute('aria-label', title); dlg.showModal(); fv.play().catch(() => {}); };
  document.querySelectorAll('[data-film]').forEach((b) => b.addEventListener('click', () => film(b.dataset.film, b.dataset.title)));
  $('filmX').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { fv.pause(); fv.removeAttribute('src'); fv.load(); });

  const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -22% 0px' });
  document.querySelectorAll('mark').forEach((m) => io.observe(m));

  // the bar leaves while you scroll down and comes back as soon as you scroll up
  const nav = $('nav'), home = document.body.classList.contains('p-home');
  let seen = 0;
  const drawNav = () => {
    const y = scrollY, top = y < innerHeight * 0.12;
    nav.classList.toggle('past', !home || !top);
    if (top) nav.classList.remove('away');
    else if (Math.abs(y - seen) > 6) nav.classList.toggle('away', y > seen);
    if (Math.abs(y - seen) > 6) seen = y;
  };
  addEventListener('scroll', drawNav, { passive: true }); drawNav();

  // a card shows its still, and plays its preview while it is pointed at, focused or picked.
  // Touch screens have no pointer to hover with, so there the card in the middle of the screen plays.
  const cards = (list) => {
    const on = (c) => { const v = c.querySelector('video'); if (calm) return; if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('live'), { once: true }); } play(v); };
    const off = (c) => { if (!c.querySelector('input:checked')) c.querySelector('video').pause(); };
    if (matchMedia('(hover: hover)').matches) list.forEach((c) => { c.addEventListener('pointerenter', () => on(c)); c.addEventListener('pointerleave', () => off(c)); c.addEventListener('focusin', () => on(c)); c.addEventListener('focusout', () => off(c)); });
    else { const mid = new IntersectionObserver((xs) => xs.forEach((x) => (x.isIntersecting ? on : off)(x.target)), { rootMargin: '-32% 0px -32% 0px' }); list.forEach((c) => mid.observe(c)); }
    return { on, off };
  };
  return { $, calm, play, film, cards };
})();
