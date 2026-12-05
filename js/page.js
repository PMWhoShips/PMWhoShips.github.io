// Optional images (photo, signature): remove the slot if the file is missing.
// Runs right away (not on DOMContentLoaded) so an image that already failed is caught too.
document.querySelectorAll('[data-optional] img').forEach((img) => {
  const drop = () => { const slot = img.closest('[data-optional]'); if (slot) slot.remove(); };
  if (img.complete && img.naturalWidth === 0) drop();
  else img.addEventListener('error', drop);
});

// Page chrome: Work tabs (Programs | How I work), section dock (shown after
// the hero, highlights the section in view) and bento tile animations (hover on desktop,
// once on scroll-in on touch screens).
document.addEventListener('DOMContentLoaded', () => {
  // Work tabs. #how in the address bar (or any link to it) opens the How I work tab.
  const tabs = Array.from(document.querySelectorAll('[data-tabs] [role="tab"]'));
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  const tabFor = (id) => tabs.find((t) => t.getAttribute('aria-controls') === id);
  const openFromHash = () => {
    const id = location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const panel = target.closest('[role="tabpanel"]');
    const tab = panel && tabFor(panel.id);
    if (tab && tab.getAttribute('aria-selected') !== 'true') {
      select(tab);
      requestAnimationFrame(() => (id === panel.id ? document.getElementById('work') : target).scrollIntoView());
    }
  };
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  if (!('IntersectionObserver' in window)) return;

  const links = Array.from(document.querySelectorAll('[data-dock-for]'));
  const targets = links.map((a) => document.getElementById(a.dataset.dockFor)).filter(Boolean);
  const dockIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => {
        const on = a.dataset.dockFor === e.target.id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach((t) => dockIo.observe(t));

  const dock = document.querySelector('[data-dock]');
  const hero = document.getElementById('top');
  const finale = document.getElementById('contact');
  let pastHero = false;
  let atEnd = false;
  const nav = document.querySelector('.nav');
  const showDock = () => { if (dock) dock.classList.toggle('is-shown', pastHero && !atEnd); if (nav) nav.classList.toggle('is-solid', pastHero); };
  if (hero) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting || e.intersectionRatio < 0.5; showDock(); }, { threshold: [0, 0.5] }).observe(hero);
  if (finale) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; showDock(); }, { threshold: 0.25 }).observe(finale);

  // Tiles animate on hover (CSS). Touch screens have no hover, so play each once as it scrolls in.
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
    const tileIo = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-live'); tileIo.unobserve(e.target); }
    }), { threshold: 0.5 });
    document.querySelectorAll('[data-tile]').forEach((t) => tileIo.observe(t));
  }
});
