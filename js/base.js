/* shared: smooth scroll, cursor, progress, reveals, magnetic, marquee */
window.SITE = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const M = { x: innerWidth / 2, y: innerHeight / 2, speed: 0 };
  addEventListener('pointermove', e => {
    M.speed = Math.min(80, Math.hypot(e.clientX - M.x, e.clientY - M.y));
    M.x = e.clientX; M.y = e.clientY;
  }, { passive: true });

  // cursor
  const cur = document.createElement('div'); cur.className = 'cur'; cur.innerHTML = '<span></span>'; document.body.appendChild(cur);
  if (fine) {
    document.documentElement.classList.add('cc');
    const C = { x: M.x, y: M.y };
    gsap.ticker.add(() => { C.x = lerp(C.x, M.x, .22); C.y = lerp(C.y, M.y, .22); cur.style.transform = `translate(${C.x}px,${C.y}px) translate(-50%,-50%)`; });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor]');
      cur.classList.toggle('big', !!t);
      cur.classList.toggle('link', !t && !!e.target.closest('a,button,input'));
      cur.querySelector('span').textContent = t ? t.dataset.cursor : '';
    });
  }

  // progress
  const prog = $('.prog'); if (prog) gsap.to(prog, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  // reveals
  const reveal = sel => { if (reduce) return; $$(sel).forEach(el => gsap.from(el, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } })); };

  // split a heading into lines-of-words for masked reveals
  const splitWords = el => {
    const words = el.innerHTML.split(/(<em>.*?<\/em>|\s+)/).filter(Boolean);
    el.innerHTML = words.map(w => /^\s+$/.test(w) ? ' ' : `<span style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em"><span class="wd" style="display:inline-block">${w}</span></span>`).join('');
    return $$('.wd', el);
  };
  const revealWords = sel => $$(sel).forEach(el => {
    const w = splitWords(el); if (reduce) return;
    gsap.from(w, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: .04, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  // counters
  const counters = () => $$('[data-count]').forEach(b => {
    const to = +b.dataset.count, d = +b.dataset.dec || 0, pre = b.dataset.pre || '', suf = b.dataset.suf || '';
    const o = { v: reduce ? to : 0 }, draw = () => b.textContent = pre + o.v.toFixed(d).replace('.', b.dataset.comma ? ',' : '.') + suf; draw();
    if (!reduce) gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', onUpdate: draw, scrollTrigger: { trigger: b, start: 'top 90%' } });
  });

  // magnetic
  if (fine && !reduce) $$('.mag').forEach(m => {
    const qx = gsap.quickTo(m, 'x', { duration: .5, ease: 'power3' }), qy = gsap.quickTo(m, 'y', { duration: .5, ease: 'power3' });
    m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .4); qy((e.clientY - r.top - r.height / 2) * .4); });
    m.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });

  // marquee (scroll-direction aware)
  $$('.marquee .track').forEach(tr => {
    tr.innerHTML += tr.innerHTML;
    if (reduce) return;
    const tw = gsap.to(tr, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ onUpdate: s => gsap.to(tw, { timeScale: s.direction * Math.min(4, 1 + Math.abs(s.getVelocity()) / 600), duration: .3, overwrite: true }) });
  });

  addEventListener('load', () => ScrollTrigger.refresh());

  /* menu + scroll badge: black over light/pink backgrounds, white over dark ones */
  const toned = [...document.querySelectorAll('.bar > *, .badge')];
  if (toned.length) {
    const lin = v => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
    const lum = c => { const m = c.match(/[\d.]+/g); if (!m || (m[3] != null && +m[3] < .5)) return null; return .2126 * lin(+m[0]) + .7152 * lin(+m[1]) + .0722 * lin(+m[2]); };
    const behind = (x, y) => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (toned.some(t => t.contains(el))) continue;
        const l = lum(getComputedStyle(el).backgroundColor); if (l != null) return l;
      }
      return lum(getComputedStyle(document.body).backgroundColor) || 0;
    };
    let last = 0;
    const tone = now => {
      requestAnimationFrame(tone); if (now - last < 110) return; last = now;
      toned.forEach(t => { const r = t.getBoundingClientRect(); if (!r.width) return;
        const v = behind(r.left + r.width / 2, r.top + r.height / 2) > .2 ? 'light' : 'dark';
        if (t.dataset.tone !== v) t.dataset.tone = v; });
    };
    requestAnimationFrame(tone);
  }

  /* videos that follow the scroll.
     Online (Netlify serves byte ranges) the file loads directly, which is what iPhones need.
     Only the local preview server can't seek, so there the video is loaded whole as a blob.
     iOS Safari draws no frame of a paused video until it has played once: play + pause right away (muted, inline). */
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const loadVideo = (v, src) => {
    src = src || v.dataset.src; if (!v || !src) return;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto';
    v.addEventListener('loadedmetadata', () => { const p = v.play(); if (p && p.then) p.then(() => v.pause()).catch(() => {}); else v.pause(); }, { once: true });
    if (LOCAL) fetch(src).then(r => r.blob()).then(b => { v.src = URL.createObjectURL(b); }).catch(() => { v.src = src; });
    else { v.src = src; v.load(); }
  };

  /* anchors (top menu, scene index): a real trip down the page.
     The scroll eases in and out (longer trips take a little longer), a pink tag at the top says where you are going
     and fills up on the way, and the section you land on gives a small welcome. The menu underlines where you are. */
  const expo = t => t === 0 ? 0 : t === 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
  let trip = null;
  const jumpTag = (() => {
    const el = document.createElement('div'); el.className = 'jump'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="jump-arrow">↓</span><span class="jump-name"></span><i class="jump-bar"></i>';
    document.body.appendChild(el); return el;
  })();
  const arrive = target => {
    target.dispatchEvent(new CustomEvent('section:arrive', { bubbles: true }));
    const head = target.querySelector('h2, h3, .ab-word, .ab-facts');
    if (head && !reduce) gsap.fromTo(head, { y: 26, opacity: .35 }, { y: 0, opacity: 1, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity' });
  };
  const goTo = (target, label) => {
    const y = target.getBoundingClientRect().top + scrollY, dist = Math.abs(y - scrollY);
    if (!lenis || reduce) { scrollTo(0, y); arrive(target); return; }
    const dur = Math.min(2.6, 1.05 + Math.sqrt(dist / innerHeight) * .32);
    jumpTag.querySelector('.jump-name').textContent = label;
    jumpTag.querySelector('.jump-arrow').textContent = y < scrollY ? '↑' : '↓';
    if (trip) trip.kill();
    trip = gsap.timeline()
      .fromTo(jumpTag, { autoAlpha: 0, y: -14, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .35, ease: 'back.out(2.2)' })
      .fromTo(jumpTag.querySelector('.jump-bar'), { scaleX: 0 }, { scaleX: 1, duration: dur, ease: 'expo.inOut' }, 0);
    lenis.scrollTo(y, { duration: dur, easing: expo, lock: true, force: true, onComplete: () => {
      gsap.to(jumpTag, { autoAlpha: 0, y: -10, duration: .3, delay: .15, ease: 'power2.in' }); arrive(target); } });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href').slice(1); const target = id && document.getElementById(id); if (!target) return;
    e.preventDefault(); history.replaceState(null, '', '#' + id);
    goTo(target, (a.querySelector('span') || a).textContent.trim());
  });
  // the menu shows where you are
  const navLinks = $$('.bar nav a[href^="#"]');
  const spots = navLinks.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  if (spots.some(Boolean)) {
    const mark = () => {
      const mid = scrollY + innerHeight * .4; let on = null;
      spots.forEach((s, i) => { if (s && s.getBoundingClientRect().top + scrollY <= mid) on = navLinks[i]; });
      navLinks.forEach(a => a.classList.toggle('on', a === on));
    };
    ScrollTrigger.addEventListener('refresh', mark);
    if (lenis) lenis.on('scroll', mark); else addEventListener('scroll', mark, { passive: true });
    mark();
  }

  return { reduce, fine, $, $$, lerp, M, lenis, reveal, revealWords, counters, loadVideo, goTo };
})();
