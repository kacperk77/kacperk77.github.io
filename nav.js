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

// Phones and tablets: fold the section links into a menu behind a button,
// and on phones keep a floating "book a call" pill in reach (styles in menu.css).
(() => {
  const header = document.querySelector('header.top');
  const nav = header && header.querySelector('.nav');
  const links = nav && nav.querySelector('.nav-links');
  if (!links) return;
  const en = (document.documentElement.lang || '').startsWith('en');
  const cta = nav.querySelector('.btn-primary');
  const lang = nav.querySelector('.lang');

  if (!links.id) links.id = 'site-menu';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle';
  toggle.setAttribute('aria-controls', links.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', en ? 'Open menu' : 'Otwórz menu');
  toggle.innerHTML = '<span></span><span></span>';
  nav.appendChild(toggle);

  if (lang || cta) {
    const extra = document.createElement('div');
    extra.className = 'menu-extra';
    if (lang) extra.appendChild(lang.cloneNode(true));
    if (cta) {
      const c = cta.cloneNode(true);
      c.classList.remove('btn-sm');
      extra.appendChild(c);
    }
    links.appendChild(extra);
  }

  const setOpen = (open) => {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? (en ? 'Close menu' : 'Zamknij menu') : (en ? 'Open menu' : 'Otwórz menu'));
    if (floatCta) floatCta.hidden = open || !shouldShow;
  };
  const isOpen = () => header.classList.contains('menu-open');
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => { if (isOpen() && !header.contains(e.target)) setOpen(false); });
  const wide = window.matchMedia('(min-width: 901px)');
  const onWide = () => { if (wide.matches) setOpen(false); };
  wide.addEventListener ? wide.addEventListener('change', onWide) : wide.addListener(onWide);

  // Floating CTA: shows once the hero is scrolled past, hides near the contact section
  let floatCta = null;
  let shouldShow = false;
  const hero = document.querySelector('main > section, main > .hero');
  const contactHref = cta && cta.getAttribute('href');
  const contact = contactHref && contactHref.startsWith('#') ? document.getElementById(contactHref.slice(1)) : null;
  if (!cta || !hero || !('IntersectionObserver' in window)) return;
  floatCta = cta.cloneNode(true);
  floatCta.classList.remove('btn-sm');
  floatCta.classList.add('float-cta');
  floatCta.hidden = true;
  document.body.appendChild(floatCta);
  const hiding = new Set([hero]);
  const update = () => {
    shouldShow = hiding.size === 0;
    floatCta.hidden = !shouldShow || isOpen();
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? hiding.add(e.target) : hiding.delete(e.target);
    update();
  });
  io.observe(hero);
  if (contact) io.observe(contact);
  document.querySelectorAll('.final, footer').forEach((el) => io.observe(el));
})();
