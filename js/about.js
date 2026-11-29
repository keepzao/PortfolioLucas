/* About · "since 1996"
   Closed: a small head floats in the middle of 1996, blinking (and winking now and then); it looks up when the mouse
   comes near and a bubble asks if you want to see inside.
   Click: it grows into the frame, squashes, pops open (star eyes) and everything it holds bursts out, each object on
   its own arc and spin, with a puff and twinkling sparks; then the objects float, follow the mouse a little and react
   when touched. Click again: they get sucked back in, the head closes and shrinks back into 1996.
   Keyboard: Enter / Space. Phones: no shrinking, the layout is stacked. */
(() => {
  const root = document.getElementById('abHead');
  if (!root || !window.gsap) return;
  const gsap = window.gsap;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('about');
  const stage = root.querySelector('.ab-stage'), out = root.querySelector('.ab-out'), bubble = root.querySelector('.ab-bubble');
  const tag = root.querySelector('.ab-tag');
  const layers = {}; root.querySelectorAll('[data-face]').forEach(i => { layers[i.dataset.face] = i; });
  const items = [...root.querySelectorAll('.ab-it')], sparks = [...root.querySelectorAll('.ab-sp')];
  const rnd = (a, b) => a + Math.random() * (b - a);

  let shown = layers['01'], open = false, busy = false, near = false;
  const face = k => { const n = layers[k]; if (!n || n === shown) return; n.classList.add('on'); shown.classList.remove('on'); shown = n; };
  const rest = () => open ? '18' : (near ? '07' : '01');          // open: always star eyes
  layers['01'].classList.add('on');

  /* ---------- closed: small, centred in 1996 ---------- */
  const HEAD_TOP = .41, HEAD_MID = .705;                          // the closed face inside the stage (share of its height)
  const wide = () => innerWidth > 860;
  const closedPose = () => {
    if (!wide()) return { x: 0, y: 0, scale: 1 };
    const sec = section.getBoundingClientRect(), yrs = section.querySelector('.ab-years').getBoundingClientRect();
    const y1 = section.querySelector('.ab-years .y1').getBoundingClientRect(), y2 = section.querySelector('.ab-years .y2').getBoundingClientRect();
    const H = sec.height, s = Math.max(.32, Math.min(1, (yrs.height * 1.12) / ((1 - HEAD_TOP) * H)));
    const cx = (y1.right + y2.left) / 2 - sec.left, cy = yrs.top + yrs.height / 2 - sec.top;
    return { x: cx - sec.width * .47, y: cy - H * (1 - (1 - HEAD_MID) * s), scale: s };
  };
  const setInv = s => root.style.setProperty('--inv', (1 / s).toFixed(3));   // the bubble keeps its size
  const place = () => { if (open || busy) return; const p = closedPose(); gsap.set(root, { xPercent: wide() ? -50 : 0, transformOrigin: '50% 100%', ...p }); setInv(p.scale); };
  place();
  addEventListener('resize', () => { clearTimeout(place.t); place.t = setTimeout(place, 120); });
  document.fonts && document.fonts.ready.then(place); addEventListener('load', place);

  let bob = null;
  const float = on => {
    if (bob) { bob.kill(); bob = null; }
    if (on && !reduce) bob = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
      .to(stage, { y: -16, rotation: -1.5, duration: 1.9 }).to(stage, { y: 6, rotation: 1.2, duration: 2.1 });
    else gsap.to(stage, { y: 0, rotation: 0, duration: .35, ease: 'power2.out' });
  };
  float(true);

  /* ---------- blinking ---------- */
  const blink = () => {
    if (busy || open) return;                                     // open: star eyes, no blinking
    if (!near && Math.random() < .18) { face('06'); setTimeout(() => !busy && !open && face(rest()), 260); return; }   // a wink
    [['02', 0], ['03', 45], ['04', 110], ['05', 160]].forEach(([k, t]) => setTimeout(() => !busy && !open && face(k), t));
    setTimeout(() => !busy && !open && face(rest()), 210);
  };
  const loop = () => { blink(); setTimeout(loop, rnd(2200, 4600)); };
  if (!reduce) setTimeout(loop, 1800);

  /* ---------- the bubble and the look up ---------- */
  gsap.set(bubble, { autoAlpha: 0, y: 12, scale: .9, transformOrigin: '100% 100%' });
  const showBubble = on => gsap.to(bubble, on ? { autoAlpha: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(2)' } : { autoAlpha: 0, y: 8, scale: .94, duration: .2, ease: 'power2.in' });
  root.addEventListener('pointerenter', () => { near = true; if (!busy) { face(rest()); if (!open) showBubble(true); } });
  root.addEventListener('pointerleave', () => { near = false; if (!busy) { face(rest()); showBubble(false); } });

  /* ---------- geometry: where an object sits inside the head (hidden under the rim) ---------- */
  const inHead = el => {
    const cx = out.clientWidth * .5, cy = out.clientHeight + el.offsetHeight * .35;
    return { x: cx - (el.offsetLeft + el.offsetWidth / 2), y: cy - (el.offsetTop + el.offsetHeight / 2) };
  };
  let floats = [];
  const puff = () => {                                             // a little cloud bursting from the opening
    const ox = out.clientWidth / 2, oy = out.clientHeight * .93;
    for (let i = 0; i < 12; i++) {
      const p = document.createElement('i'); p.className = 'ab-puff'; out.appendChild(p);
      const a = rnd(-Math.PI * .95, -Math.PI * .05), d = rnd(40, 150), s = rnd(.5, 1.3);
      gsap.fromTo(p, { left: ox, top: oy, scale: .2, opacity: 1 },
        { left: ox + Math.cos(a) * d, top: oy + Math.sin(a) * d * .7, scale: s, opacity: 0, duration: rnd(.5, .9), ease: 'power2.out', onComplete: () => p.remove() });
    }
  };

  /* ---------- open: grow into the frame, squash, pop, burst ---------- */
  const openHead = () => {
    busy = true; open = true; root.setAttribute('aria-expanded', 'true'); root.dataset.cursor = 'close'; showBubble(false); float(false);
    const tl = gsap.timeline({ onComplete: () => { busy = false; face(rest()); startFloat(); } });
    if (reduce) { gsap.set(root, { x: 0, y: 0, scale: 1 }); setInv(1); face('18'); root.classList.add('is-open'); gsap.set([...items, ...sparks], { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0 }); return tl; }
    tl.to(root, { x: 0, y: 0, scale: 1, duration: .75, ease: 'power3.inOut', onUpdate: () => setInv(gsap.getProperty(root, 'scale')) })
      .call(() => face('08'), null, '-=.25')
      .to(stage, { scaleY: .92, scaleX: 1.05, duration: .16, ease: 'power2.in', transformOrigin: '50% 100%' })
      .call(() => { face('18'); root.classList.add('is-open'); puff(); })
      .to(stage, { scaleY: 1, scaleX: 1, duration: .9, ease: 'elastic.out(1, .32)' });
    const t0 = tl.duration() - .9;
    // every object on its own arc: sideways eased out, up with an overshoot, spinning into place
    items.slice().sort(() => Math.random() - .5).forEach((el, i) => {
      const from = inHead(el), cap = el.classList.contains('is-cap'), t = t0 + .02 + i * .05, d = rnd(.95, 1.3);
      tl.set(el, { autoAlpha: 1, x: from.x, y: from.y, scale: .35, rotation: rnd(-160, 160) }, t)
        .to(el, { x: 0, duration: d, ease: 'power3.out' }, t)
        .to(el, { y: 0, duration: d, ease: cap ? 'back.out(3.2)' : 'back.out(2.1)' }, t)
        .to(el, { scale: 1, duration: d * .7, ease: 'back.out(2.5)' }, t)
        .to(el, { rotation: 0, duration: d * 1.15, ease: 'elastic.out(1, .5)' }, t);
      if (cap) tl.fromTo(el, { rotation: -540 }, { rotation: 0, duration: d * 1.2, ease: 'power3.out', immediateRender: false }, t);
    });
    sparks.forEach((el, i) => tl.fromTo(el, { autoAlpha: 0, scale: 0, rotation: -90 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: .5, ease: 'back.out(3)' }, t0 + .4 + i * .035));
    return tl;
  };

  /* ---------- idle when open: floating, twinkling, a little parallax ---------- */
  const startFloat = () => {
    if (reduce) return;
    items.forEach((el, i) => floats.push(gsap.to(el.firstElementChild, { y: rnd(-9, -4), rotation: rnd(-4, 4), duration: rnd(1.6, 2.6), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .12 })));
    sparks.forEach(el => floats.push(gsap.to(el, { scale: rnd(.45, .7), opacity: .55, duration: rnd(.5, 1.1), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: rnd(0, .8) })));
  };
  const stopFloat = () => { floats.forEach(t => t.kill()); floats = []; items.forEach(el => gsap.set(el.firstElementChild, { y: 0, rotation: 0, x: 0 })); };
  const depth = items.map(() => rnd(6, 18));
  root.addEventListener('pointermove', e => {
    if (!open || busy || reduce) return;
    const r = root.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5;
    items.forEach((el, i) => gsap.to(el.firstElementChild, { x: -mx * depth[i], duration: .8, ease: 'power3.out', overwrite: 'auto' }));
    gsap.to(sparks, { x: -mx * 22, y: -my * 14, duration: 1, ease: 'power3.out', overwrite: 'auto' });
  });

  /* ---------- touching an object: it hops and says what it is ---------- */
  items.forEach(el => {
    el.addEventListener('pointerenter', () => {
      if (!open || busy) return;
      gsap.fromTo(el, { scale: 1 }, { scale: 1.12, duration: .35, ease: 'back.out(3)', overwrite: 'auto' });
      gsap.fromTo(el, { rotation: 0 }, { keyframes: { rotation: [8, -6, 3, 0] }, duration: .55, ease: 'power1.out' });
      tag.textContent = el.dataset.label;
      const r = el.getBoundingClientRect(), s = root.getBoundingClientRect();
      gsap.set(tag, { left: r.left - s.left + r.width / 2, top: r.top - s.top - 6 });
      gsap.fromTo(tag, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .25, ease: 'power2.out' });
    });
    el.addEventListener('pointerleave', () => { gsap.to(el, { scale: 1, duration: .5, ease: 'elastic.out(1, .4)' }); gsap.to(tag, { autoAlpha: 0, duration: .15 }); });
    el.addEventListener('click', e => {                            // a flick: the object spins and lands again
      if (!open || busy) return; e.stopPropagation();
      gsap.fromTo(el.firstElementChild, { rotation: 0 }, { rotation: 360 * (Math.random() < .5 ? -1 : 1), duration: .8, ease: 'power3.out' });
      gsap.fromTo(el, { y: 0 }, { y: -40, duration: .3, ease: 'power2.out', yoyo: true, repeat: 1 });
    });
  });

  /* ---------- close: everything back inside, then the head shrinks back into 1996 ---------- */
  const closeHead = () => {
    busy = true; stopFloat(); gsap.to(tag, { autoAlpha: 0, duration: .1 });
    const done = () => { busy = false; open = false; root.setAttribute('aria-expanded', 'false'); root.dataset.cursor = 'open'; face(rest()); float(true); if (near) showBubble(true); };
    const tl = gsap.timeline({ onComplete: done });
    if (reduce) { gsap.set([...items, ...sparks], { autoAlpha: 0 }); root.classList.remove('is-open'); face('01'); const p = closedPose(); gsap.set(root, p); setInv(p.scale); return tl; }
    tl.to(sparks, { scale: 0, autoAlpha: 0, duration: .25, stagger: .015, ease: 'power2.in' }, 0);
    items.slice().reverse().forEach((el, i) => {
      const to = inHead(el);
      tl.to(el, { x: to.x, y: to.y, scale: .35, rotation: rnd(-200, 200), duration: .5, ease: 'back.in(1.4)' }, .05 + i * .045);
    });
    tl.set(items, { autoAlpha: 0 })
      .call(() => { root.classList.remove('is-open'); face('03'); })
      .fromTo(stage, { scaleY: 1.06, scaleX: .97 }, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1, .35)', transformOrigin: '50% 100%' })
      .call(() => face('01'), null, '-=.4');
    const p = closedPose();
    tl.to(root, { ...p, duration: .8, ease: 'power3.inOut', onUpdate: () => setInv(gsap.getProperty(root, 'scale')) }, '-=.45');
    return tl;
  };

  const toggle = () => { if (busy) return; open ? closeHead() : openHead(); };
  root.addEventListener('click', toggle);
  root.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  gsap.set([...items, ...sparks], { autoAlpha: 0 });
})();
