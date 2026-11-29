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

/* iPhone mockups: scale the 390 × 844 screen to the frame, load the prototype only when it gets close */
(() => {
  const lang = (window.I18N && window.I18N.lang) || 'en';
  const fit = el => { const scr = el.querySelector('.scr'); el.style.setProperty('--s', (scr.clientWidth / 390).toFixed(4)); };
  const phones = [...document.querySelectorAll('.iph')];
  const load = (el, src) => {
    const f = el.querySelector('iframe'); if (!f) return;
    el.classList.remove('is-live');
    src = src || el.dataset.src; if (!src) return;
    f.src = src + (src.includes('?') ? '&' : '?') + 'lang=' + lang;
    f.onload = () => setTimeout(() => el.classList.add('is-live'), 350);
  };
  phones.forEach(el => {
    fit(el);
    el.load = src => load(el, src);
    el.send = msg => { const f = el.querySelector('iframe'); f && f.contentWindow && f.contentWindow.postMessage(msg, location.origin); };
  });
  addEventListener('resize', () => phones.forEach(fit));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }), { rootMargin: '600px 0px' });
  phones.filter(el => el.dataset.src).forEach(el => io.observe(el));
})();
