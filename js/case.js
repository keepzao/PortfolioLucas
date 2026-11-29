/* shared behaviour for case pages */
(() => {
  const { reduce, $, $$ } = SITE;
  const t = $('#title');
  if (t && !reduce) {
    t.innerHTML = [...t.textContent].map(c => c === ' ' ? ' ' : `<span class="ch">${c}</span>`).join('');
    gsap.from('#title .ch', { yPercent: 100, rotate: 8, opacity: 0, duration: 1.2, stagger: .05, ease: 'power4.out', delay: .1 });
    gsap.from('.c-hero .lede > *, .c-hero .crumb', { opacity: 0, y: 30, duration: 1, stagger: .1, delay: .5, ease: 'power3.out' });
  }
  const cover = $('#cover');
  if (cover && !reduce) gsap.fromTo(cover, { yPercent: -8, scale: 1.08 }, { yPercent: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: cover.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  SITE.revealWords('.words');
  SITE.counters();
  SITE.reveal('.c-sec .body > *, .media, .stat-row, .pill-list');
})();
