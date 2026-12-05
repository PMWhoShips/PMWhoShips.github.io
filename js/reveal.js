function initReveal(root) {
  const scope = root || document;
  const targets = scope.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  targets.forEach((el) => observer.observe(el));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initReveal };
} else {
  document.addEventListener('DOMContentLoaded', () => initReveal(document));
}
