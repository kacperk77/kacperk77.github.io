// Marks the section in view in the header pill (aria-current), like a tab bar.
(() => {
  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const map = new Map();
  for (const a of links) {
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (el) map.set(el, a);
  }
  if (!map.size || !('IntersectionObserver' in window)) return;
  const visible = new Set();
  const update = () => {
    let best = null;
    for (const el of map.keys()) if (visible.has(el) && (!best || el.offsetTop < best.offsetTop)) best = el;
    for (const [el, a] of map) {
      if (el === best) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    update();
  }, { rootMargin: '-35% 0px -55% 0px' });
  for (const el of map.keys()) io.observe(el);
})();

// Reveals blocks as they scroll into view (styles live under .js .reveal).
(() => {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: .12 });
  els.forEach((el) => io.observe(el));
})();
