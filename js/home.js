/* HOME · scroll-driven film
   opening phrase builds with scroll → six project scenes, each made of layers from the real prototypes */
(() => {
  gsap.registerPlugin(MotionPathPlugin);
  const { reduce, $, $$, lerp, M } = SITE;
  const rnd = gsap.utils.random;

  /* ---------- mouse layer: parallax on every floating layer + glow ---------- */
  const P = { x: .5, y: .5 }, G = { x: 50, y: 60 };
  const layers = $$('.L, .frag').map(el => ({ el, d: +el.dataset.d || 1, c: el.classList.contains('L') }));
  // on phones, keep every floating card fully inside the screen (positions were set for wide screens)
  const fitLayers = () => {
    $$('.L').forEach(el => {
      if (el.dataset.left == null) el.dataset.left = el.style.left;
      if (innerWidth > 860) { el.style.left = el.dataset.left; return; }
      const W = el.offsetParent ? el.offsetParent.clientWidth : innerWidth, w = el.offsetWidth, m = 10;
      const want = parseFloat(el.dataset.left) / 100 * W;
      el.style.left = (w + 2 * m >= W ? W / 2 : Math.min(W - m - w / 2, Math.max(m + w / 2, want))) + 'px';
    });
  };
  fitLayers(); addEventListener('resize', fitLayers); addEventListener('load', fitLayers);
  gsap.ticker.add(() => {
    P.x = lerp(P.x, M.x / innerWidth, .07); P.y = lerp(P.y, M.y / innerHeight, .07);
    const dx = (P.x - .5), dy = (P.y - .5);
    layers.forEach(l => { const x = -dx * l.d * 26, y = -dy * l.d * 18; l.el.style.transform = (l.c ? 'translate(-50%,-50%) ' : '') + `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
    G.x = lerp(G.x, P.x * 100, .05); G.y = lerp(G.y, P.y * 100, .05);
    const g = $('#glow'); g.style.setProperty('--gx', G.x + '%'); g.style.setProperty('--gy', G.y + '%');
  });

  /* ---------- scroll-scrubbed videos (loaded as blobs so seeking always works) ---------- */
  const vids = [];
  const scrubVideo = v => {
    const o = { v, target: 0, shown: 0 };
    SITE.loadVideo(v);
    vids.push(o); return o;
  };
  gsap.ticker.add(() => vids.forEach(o => {
    if (!o.v.duration || o.v.readyState < 1) return;
    o.shown = lerp(o.shown, o.target * (o.v.duration - .05), .2);
    if (Math.abs(o.v.currentTime - o.shown) > .03) o.v.currentTime = o.shown;
  }));

  /* =====================================================================
     LOADING · a little Lucas pushes the night in, then the opening
     ===================================================================== */
  const hudEl = $('#hud'); const hud = on => gsap.to(hudEl, { autoAlpha: on ? 1 : 0, duration: .4 });
  // shared state read by the WebGL scene (js/hero-glass.js): text lines, curve, shards
  const HS = window.HERO_STATE = { p: 0, tint: 0, intro: 0, curve: 0, active: false };   // the 3D scene sleeps during the loader
  // each line has two layers: .lt (intro) and .lt2 (scroll), so the two animations never fight
  $$('.hl .lt').forEach(lt => { const w = document.createElement('span'); w.className = 'lt2'; w.style.display = 'inline-block'; while (lt.firstChild) w.appendChild(lt.firstChild); lt.appendChild(w); });
  const lines1 = $$('#hl1 .lt'), in1 = $$('#hl1 .lt2'), in2 = $$('#hl2 .lt2');
  gsap.set(lines1, { yPercent: 115 }); gsap.set(in2, { yPercent: 115 });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0); SITE.lenis && SITE.lenis.stop(); document.documentElement.style.overflow = 'hidden';
  const guy = $('#ldGuy'), panel = $('#ldPanel'), pct = $('#ldPct');
  const frames = $$('img', guy);
  // the screen starts black; he comes in from the left edge with his hands on the panel and pushes it all the way out.
  // L.x = where the panel's edge is, in % of the screen (his hands are always on it)
  const START = 6;
  let GW = 25;                                                     // his width, % of the screen
  const measureGuy = () => { GW = guy.offsetWidth / innerWidth * 100; };
  measureGuy(); addEventListener('resize', measureGuy);
  const END = () => 100 + GW + 2;                                  // he and the panel have just left the screen
  const L = { x: START };
  const placeLoader = () => {
    panel.style.left = L.x + '%'; guy.style.left = L.x + '%';
    pct.textContent = String(Math.round(Math.max(0, Math.min(1, (L.x - START) / (END() - START))) * 100)).padStart(3, '0');
  };
  placeLoader();

  const loaded = Promise.all([document.fonts.ready, new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))]);
  let isLoaded = false; loaded.then(() => isLoaded = true);
  const unlock = () => { document.documentElement.style.overflow = ''; SITE.lenis && SITE.lenis.start(); ScrollTrigger.refresh(); };
  const finishLoader = () => {
    // the screen breaks and its pieces become the glass (WebGL); otherwise the loader simply slides up
    if (!reduce && window.HERO_GLASS) { window.HERO_GLASS.break(() => { const l = $('#loader'); l && l.remove(); }, () => intro()).then(unlock); return; }
    const tl = gsap.timeline({ onComplete: () => { $('#loader').remove(); unlock(); intro(); } });
    tl.to('#loader', { yPercent: -100, duration: reduce ? 0 : .9, ease: 'expo.inOut' }, reduce ? 0 : .1);
  };
  if (reduce) { L.x = END(); placeLoader(); loaded.then(finishLoader); }
  else {
    // the push follows the character's own take (116 frames at 30 fps, his effort marked per frame):
    // light steps with two shoves (0–1.2 s), then he gets stuck and strains at full force (1.3–2.9 s, the face changes),
    // then the panel gives and flies out. The full stop is also where it waits for the page.
    const K = [[0, 2], [.1, 9.3], [.2, 17.6], [.3, 27], [.4, 29.7], [.5, 29.9], [.6, 29.9], [.7, 30], [.8, 31.3], [.9, 34.3],
      [1, 45.9], [1.1, 52.9], [1.2, 58.6], [1.3, 60.1], [1.6, 60.2], [2, 60.3], [2.3, 60.6], [2.5, 61.3], [2.7, 62.6], [2.85, 64.5],
      [2.95, 68], [3.05, 76], [3.15, 90]];
    K.push([3.15 + (END() - 90) / 150, END()]);
    // smooth curve through the samples that never goes backwards (monotone cubic, Fritsch–Carlson)
    const n = K.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) { if (!d[i]) { m[i] = m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
    const at = u => {
      let i = 0; while (i < n - 2 && u > K[i + 1][0]) i++;
      const h = K[i + 1][0] - K[i][0], s = Math.max(0, Math.min(1, (u - K[i][0]) / h)), s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * K[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * K[i + 1][1] + (s3 - s2) * h * m[i + 1];
    };
    // like the reference, the character only moves while the panel moves: when the panel stops, he freezes in his pose
    // (and stays frozen there if the page is still loading), then picks up again. His frame is a running total of the
    // panel's speed (capped, so the shoves don't race), scaled so the last frame lands at the end of the push.
    const T = K[n - 1][0], NF = frames.length, PU = { u: 0 };
    const STEP = .01, CUM = [0];
    for (let u = STEP; u <= T + STEP / 2; u += STEP) {
      const v = Math.abs(at(u) - at(u - STEP)) / STEP;                           // panel speed, % of the screen per second
      CUM.push(CUM[CUM.length - 1] + Math.min(1.4, v / 40) * STEP);
    }
    const frameAt = u => { const i = Math.max(0, Math.min(CUM.length - 1, Math.round(u / STEP))); return Math.min(NF - 1, Math.floor(CUM[i] / CUM[CUM.length - 1] * (NF - 1))); };
    let cur = 0;
    // a frame that hasn't arrived yet is skipped (the previous one stays), so a slow connection never shows a blank
    const show = i => { if (i === cur || !frames[i].complete) return; frames[cur].classList.remove('on'); frames[i].classList.add('on'); cur = i; };
    const walk = () => show(frameAt(PU.u));
    gsap.ticker.add(walk);
    const tl = gsap.timeline({ onComplete: () => { gsap.ticker.remove(walk); finishLoader(); } });
    const run = (from, to) => tl.fromTo(PU, { u: from }, { u: to, duration: to - from, ease: 'none', immediateRender: false, onUpdate: () => { L.x = at(PU.u); placeLoader(); } });
    run(0, 2);
    tl.add(() => { if (!isLoaded) { tl.pause(); loaded.then(() => tl.play()); } });   // the full stop waits for the page (he stays frozen)
    run(2, T);
  }

  /* =====================================================================
     OPENING · giant type, liquid-glass shards in front; a pink world rises; then night again
     ===================================================================== */
  const intro = () => {
    if (reduce) { gsap.set(lines1, { yPercent: 0 }); HS.intro = 1; return; }
    gsap.to(lines1, { yPercent: 0, duration: 1.3, stagger: .1, ease: 'expo.out' });
    gsap.to(HS, { intro: 1, duration: 2.2, ease: 'power3.out' });
    gsap.from('.badge', { opacity: 0, y: 30, duration: 1, delay: .5 });
  };
  if (!reduce) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#open', start: 'top top', end: '+=400%', pin: true, scrub: 1,
      onUpdate: s => HS.active = s.progress < .995, onLeave: () => hud(true), onEnterBack: () => hud(false) } });
    tl.fromTo(in1, { yPercent: 0 }, { yPercent: -115, duration: .5, stagger: .08, ease: 'power2.in', immediateRender: false }, 0)
      .to(HS, { p: .4, duration: 1.1, ease: 'none' }, 0)
      .fromTo('#curveP', { top: '100%' }, { top: '-40vh', duration: .9, ease: 'power2.inOut' }, .25)
      .fromTo(HS, { curve: 0 }, { curve: 1, duration: .9, ease: 'power2.inOut', immediateRender: false }, .25)
      .to(HS, { tint: 1, duration: .6 }, .55)
      .fromTo(in2, { yPercent: 115 }, { yPercent: 0, duration: .55, stagger: .09, ease: 'power3.out', immediateRender: false }, .85)
      .to({}, { duration: .5 })
      .to(in2, { yPercent: -115, duration: .45, stagger: .06, ease: 'power2.in' })
      .fromTo('#curveB', { top: '100%' }, { top: '-40vh', duration: .85, ease: 'power2.inOut' }, '<.1')
      .to(HS, { p: 1, tint: 0, duration: .85 }, '<')
      .to('.badge', { opacity: 0, duration: .3 }, '<');
  }

  /* =====================================================================
     SCENES · generic enter / exit + a specific middle act
     ===================================================================== */
  const hudLinks = $$('#hud a');
  const scene = (id, i, mid) => {
    const s = $('#' + id);
    const info = $$('.info > *', s), big = $('.big', s);
    if (reduce) { mid && mid(null, s); return; }
    const pre = mid ? mid.prep && mid.prep(s) : null;
    const ins = $$('.L > .in', s).filter(el => !el.hasAttribute('data-pop'));
    gsap.fromTo(big, { x: '35vw' }, { x: () => -(big.offsetWidth - innerWidth * .45), ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom+=230% top', scrub: true, invalidateOnRefresh: true } });
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: s, start: 'top top', end: '+=230%', pin: true, scrub: 1,
      onToggle: st => hudLinks.forEach((a, k) => a.classList.toggle('on', st.isActive && k === i)) } });
    tl.addLabel('in')
      .from(ins, { y: (k, el) => 140 + (+el.parentElement.dataset.d || 1) * 60, opacity: 0, scale: .75, rotation: () => rnd(-10, 10), duration: .5, stagger: .06 }, 'in')
      .from(info, { y: 40, opacity: 0, duration: .4, stagger: .06 }, 'in+=.15')
      .addLabel('mid', '>');
    mid && mid(tl, s);
    tl.addLabel('out', '+=.1')
      .to(ins, { y: (k, el) => -120 - (+el.parentElement.dataset.d || 1) * 70, opacity: 0, scale: 1.08, duration: .45, stagger: .03, ease: 'power2.in' }, 'out')
      .to(info, { y: -30, opacity: 0, duration: .3 }, 'out');
    return tl;
  };
  const pop = (...els) => els.forEach(e => e.setAttribute('data-pop', ''));

  // 01 · Holafly Next: today wipes into Next, then the new app scrolls inside the phone
  scene('s1', 0, (tl, s) => {
    if (!tl) return;
    const before = $('.before', s), tall = $('.nx-tall', s), bar = $('.nx-bar', s), wipe = $('.nx-wipe', s), scr = $('.scr', s);
    const lang = (window.I18N && I18N.lang) || 'en';
    $$('img[data-en]', s).forEach(im => { if (im.dataset[lang]) im.src = im.dataset[lang]; });
    // how far the Next home scrolls: down to the destinations, never past the end
    const travel = () => -Math.max(0, Math.min(tall.offsetHeight - scr.offsetHeight, tall.offsetHeight * .62));
    tl.fromTo(before, { clipPath: 'inset(0 0% 0 0)' }, { clipPath: 'inset(0 0 0 100%)', duration: .6, ease: 'power2.inOut' }, 'mid')
      .fromTo(wipe, { left: '0%', opacity: 1 }, { left: '100%', duration: .6, ease: 'power2.inOut' }, 'mid')
      .to(wipe, { opacity: 0, duration: .1 }, 'mid+=.55')
      .fromTo(tall, { scale: 1.06, transformOrigin: '50% 0%' }, { scale: 1, duration: .6, ease: 'power3.out' }, 'mid+=.1')
      .to(tall, { y: travel, duration: 1.3, ease: 'power1.inOut' }, 'mid+=.7')
      .to(bar, { opacity: 1, duration: .12, ease: 'none' }, 'mid+=.82');
  });

  // 02 · Get Ready: the route draws, the plane flies, the checklist ticks itself
  pop($('#readyPill'));
  gsap.set('#readyPill', { scale: 0, opacity: 0 });
  const plane = gsap.to('#readyPlane', { motionPath: { path: '#readyRoute', align: '#readyRoute', alignOrigin: [.5, .5], autoRotate: true }, ease: 'none', paused: true });
  plane.progress(0);
  scene('s2', 1, (tl, s) => {
    const its = $$('.it', s), n = $('#chkN', s);
    if (!tl) { its.forEach(i => i.classList.add('done')); gsap.set('#readyPill', { scale: 1, opacity: 1 }); plane.progress(1); return; }
    const o = { p: 0 };
    tl.to('#readyRoute', { strokeDashoffset: 0, duration: 1.1, ease: 'none' }, 'mid')
      .to(o, { p: 1, duration: 1.1, ease: 'none', onUpdate: () => { plane.progress(o.p); const k = Math.min(4, Math.floor(o.p * 4.4)); its.forEach((it, j) => it.classList.toggle('done', j < k)); n.textContent = `${k}/4`; } }, 'mid')
      .to('#readyPill', { scale: 1, opacity: 1, duration: .3, ease: 'back.out(2.5)' }, '>-.05');
  });

  // 03 · Agents: the card moves to Validation, a new one is created, APPROVED
  const k45 = document.createElement('div'); k45.className = 'kc new'; k45.innerHTML = '<small>LAB-45</small>Run Travel Kit test · Mariana'; $('#s3 [data-c="todo"]').appendChild(k45);
  pop($('#stamp')); gsap.set('#stamp', { opacity: 0 }); gsap.set(k45, { opacity: 0, scale: .6 });
  scene('s3', 2, (tl, s) => {
    if (!tl) return;
    const k31 = $('#kc31', s), valid = $('[data-c="valid"]', s), first = valid.querySelector('.kc');
    tl.to(k31, { x: () => valid.offsetLeft - k31.parentElement.offsetLeft, y: () => (first.offsetTop + first.offsetHeight + 8) - k31.offsetTop, rotation: 3, duration: .6, ease: 'power3.inOut' }, 'mid+=.1')
      .to(k31, { rotation: 0, duration: .15 })
      .to(k45, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, '+=.05')
      .fromTo('#stamp', { scale: 3, opacity: 0, rotation: -30 }, { scale: 1, opacity: 1, rotation: -8, duration: .3, ease: 'power4.in' }, '+=.05')
      .to({}, { duration: .3 });
  });

  // 04 · Nu Travel: the real prototype plays with scroll; price line draws; numbers and coins pop
  const nuV = scrubVideo($('#nuVid'));
  // a 5-second clip of the prototype (cashback on the flight → used at the hotel), spread over the whole scene so it moves slowly
  const slowScrub = (o, sel) => ScrollTrigger.create({ trigger: sel, start: 'top bottom', end: 'bottom+=230% top', onUpdate: st => o.target = st.progress });
  slowScrub(nuV, '#s4');
  const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push([t * 1000, 80 + Math.sin(i * .5) * 18 + Math.sin(i * .17) * 26 + t * t * 160]); }
  $('#nuLine').setAttribute('d', pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '));
  const NL = $('#nuLine').getTotalLength(); gsap.set('#nuLine', { strokeDasharray: NL, strokeDashoffset: NL });
  const nuPops = ['#nuA', '#nuB', '#nuC', '#nuD'].map(q => $(q)); pop(...nuPops); gsap.set(nuPops, { opacity: 0, scale: .5 }); $('#nuD').parentElement.style.display = 'none';
  const coins = (s, target) => {
    if (reduce) return;
    const box = s.getBoundingClientRect(), dev = $('.device', s).getBoundingClientRect(), t = target.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const c = document.createElement('i'); c.className = 'coin'; s.appendChild(c);
      const sx = dev.left - box.left + dev.width / 2, sy = dev.top - box.top + dev.height * .4, ex = t.left - box.left + t.width / 2, ey = t.top - box.top + t.height / 2;
      gsap.set(c, { x: sx, y: sy, scale: 0 });
      gsap.timeline({ delay: i * .04, onComplete: () => c.remove() }).to(c, { scale: 1, duration: .12 })
        .to(c, { duration: .8, ease: 'power2.inOut', motionPath: { path: [{ x: sx, y: sy }, { x: (sx + ex) / 2 + rnd(-60, 60), y: Math.min(sy, ey) - rnd(80, 180) }, { x: ex, y: ey }], curviness: 1.4 } }, 0)
        .to(c, { scale: 0, duration: .15 }, '-=.1');
    }
  };
  scene('s4', 3, (tl, s) => {
    if (!tl) { gsap.set(nuPops, { opacity: 1, scale: 1 }); return; }
    const o = { p: 0 }; let burst = 0;
    tl.to(o, { p: 1, duration: 1.6, ease: 'none', onUpdate: () => {
        if (o.p > .5 && burst < 1) { burst = 1; coins(s, nuPops[1]); }   // the cashback travels to the hotel
        if (o.p < .4) burst = 0;
      } }, 'mid')
      .to('#nuLine', { strokeDashoffset: 0, duration: 1.6, ease: 'none' }, 'mid')
      .to(nuPops[0], { opacity: 1, scale: 1, duration: .2, ease: 'back.out(3)' }, 'mid+=.05')
      .to(nuPops[1], { opacity: 1, scale: 1, duration: .2, ease: 'back.out(3)' }, 'mid+=.85')
      .to(nuPops[2], { opacity: 1, scale: 1, duration: .2, ease: 'back.out(3)' }, 'mid+=1.15')
      .to(nuPops.slice(0, 3), { opacity: 0, y: -40, duration: .3 }, 'mid+=1.65');
  });

  // 05 · Cartão XP: the real Investback film plays with scroll
  const xpVid = $('#xpVid'); xpVid.muted = true; xpVid.playsInline = true; xpVid.setAttribute('playsinline', ''); xpVid.src = 'assets/xp-investback.mp4'; xpVid.loop = true;
  ScrollTrigger.create({ trigger: '#s5', start: 'top bottom', end: 'bottom+=230% top', onToggle: st => st.isActive ? xpVid.play().catch(() => {}) : xpVid.pause() });
  scene('s5', 4, (tl, s) => {
    if (!tl) return;
    const fr = $('.frame.vid', s);
    tl.fromTo(fr, { rotateY: -14, rotateX: 6, transformPerspective: 1400 }, { rotateY: 10, rotateX: -4, duration: 1.4, ease: 'none' }, 'mid')
      .fromTo($('.frame.cards', s), { y: 40, rotate: -4 }, { y: -60, rotate: 3, duration: 1.4, ease: 'none' }, 'mid');
  });

  // 06 · Soma: the semantic-driven film plays with scroll; tokens pop
  const somaV = scrubVideo($('#somaVid'));
  slowScrub(somaV, '#s6');   // a 4-second clip, over the whole scene
  const toks = $$('#s6 .token'); pop(...toks); gsap.set(toks, { scale: 0 });
  // the iF Design Award seal: falls on the screen like a stamp, the scene shakes, waves and rays go out, a shine crosses it
  const ifB = $('#ifBadge'), ifShine = $('.if-shine', ifB), ifWaves = $$('.if-wave', ifB), ifRays = $$('.if-rays i', ifB);
  pop(ifB); gsap.set(ifB, { opacity: 0 });
  scene('s6', 5, (tl, s) => {
    if (!tl) { gsap.set(toks, { scale: 1 }); gsap.set(ifB, { opacity: 1, rotation: -8 }); return; }
    tl.to(toks, { scale: 1, duration: .25, stagger: .25, ease: 'back.out(3)' }, 'mid+=.1')
      .fromTo(ifB, { opacity: 0, scale: 3.4, rotation: -38, y: -60 }, { opacity: 1, scale: 1, rotation: -8, y: 0, duration: .32, ease: 'power4.in' }, 'mid+=.2')
      .addLabel('land')
      .fromTo($('.frame.vid', s), { x: 0 }, { keyframes: { x: [-9, 7, -4, 2, 0] }, duration: .2, ease: 'none' }, 'land')
      .fromTo(ifB, { scale: 1 }, { keyframes: { scale: [.9, 1.06, 1] }, duration: .22, ease: 'none', immediateRender: false }, 'land')
      .fromTo(ifWaves, { scale: 1, opacity: .9 }, { scale: i => 1.9 + i * .5, opacity: 0, duration: .45, stagger: .08, ease: 'power2.out', immediateRender: false }, 'land')
      .fromTo(ifRays, { '--d': '70px', '--s': 0, opacity: 1 }, { '--d': '128px', '--s': 1, opacity: 0, duration: .4, stagger: { each: .01, from: 'random' }, ease: 'power3.out', immediateRender: false }, 'land')
      .fromTo(ifShine, { '--sx': '0%' }, { '--sx': '420%', duration: .4, ease: 'power2.inOut', immediateRender: false }, 'land+=.15')
      .to(ifB, { rotation: 4, y: -12, duration: .8, ease: 'none' }, 'land+=.2')
      .to(toks, { scale: 0, duration: .2 }, 'mid+=1.4')
      .to(ifB, { opacity: 0, scale: .6, y: -120, rotation: 20, duration: .3, ease: 'power2.in' }, 'mid+=1.45');
  });

  SITE.reveal('.more h3, .ref');
  // the About frame is clean like the reference: the scene index steps aside while it is on screen
  // (created last, so its position accounts for every pinned scene above it)
  ScrollTrigger.create({ trigger: '#about', start: 'top 60%', end: 'bottom 40%', onToggle: st => gsap.to(hudEl, { autoAlpha: st.isActive ? 0 : 1, duration: .3, overwrite: true }) });
})();
