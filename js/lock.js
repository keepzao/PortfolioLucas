/* Private cases on the home (Holafly, Nubank): the visuals are blurred behind a lock until the visitor types the
   case password. The password is checked on Netlify (edge function case-gate.js, env CASE_PASSWORD) and the
   cookie it sets also opens the case pages, so it is one login for everything. Once open, the home unlocks in place.
   The login is a liquid-glass card that grows out of where you clicked, with 9 slots: every character lands
   with its own little animation. Local preview has no edge function: there any 9 characters work (only on
   localhost), so the flow can be tested. */
(() => {
  const scenes = ['s1', 's2', 's3', 's4'].map(id => document.getElementById(id)).filter(Boolean);
  if (!scenes.length) return;
  const root = document.documentElement;
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = (root.lang || 'en').slice(0, 2);
  const t = s => ((window.I18N_DICT || {})[lang] || {})[s] || s;
  const store = (k, v) => { try { v === undefined ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const hint = (() => { try { return localStorage.getItem('lr-open') === '1'; } catch (e) { return false; } })();
  const N = 9;                                   // the password has 9 characters
  const rnd = (a, b) => a + Math.random() * (b - a);

  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="lk-sh" d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><rect x="4.5" y="11" width="15" height="10.5" rx="2.6" fill="currentColor"/><circle cx="12" cy="16" r="1.6" class="lk-kh"/></svg>';

  // locked until the server says otherwise (a visitor who already unlocked skips the blur while we ask)
  let mode = 'fn';                 // fn: the Netlify function answers · demo: local preview · off: no answer (links go to the gate page)
  let isOpen = false;
  const lockAll = () => { scenes.forEach(s => { s.classList.add('lk'); s.style.setProperty('--lk', 1); }); root.classList.add('lk-on'); };
  if (!hint) lockAll();

  scenes.forEach(s => {
    const chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'lk-chip'; chip.setAttribute('data-cursor', 'unlock');
    chip.innerHTML = `<span class="lk-ico">${LOCK}</span><span class="lk-t"><b>${t('Private case')}</b><small>${t('Not public yet · unlock')}</small></span>`;
    s.appendChild(chip);
    chip.addEventListener('click', e => openModal(s, chip, e));
  });

  // ---------- the login card
  const m = document.createElement('div');
  m.className = 'lkm'; m.hidden = true;
  m.innerHTML = `<div class="lkm-bg"></div>
    <form class="lkm-card" role="dialog" aria-modal="true" aria-labelledby="lkmT" novalidate>
      <button type="button" class="lkm-x" aria-label="Close">×</button>
      <div class="lkm-lock">${LOCK}</div>
      <span class="mono lkm-k">Private work</span>
      <h3 id="lkmT">These cases aren't public yet</h3>
      <p class="lkm-p">The Holafly and Nubank projects are still under wraps. Type the password to see them.</p>
      <label class="lkm-slots">
        <input type="password" name="password" maxlength="${N}" autocomplete="current-password" spellcheck="false" autocapitalize="off" aria-label="Password, ${N} characters">
        ${'<span class="lkm-s"><i></i></span>'.repeat(N)}
      </label>
      <p class="lkm-msg" aria-live="polite"></p>
      <span class="mono lkm-ask">No password? <a href="https://www.linkedin.com/in/lucasxr/" target="_blank" rel="noopener">Ask me</a></span>
    </form>`;
  document.body.appendChild(m);
  const card = m.querySelector('.lkm-card'), input = m.querySelector('input'), msg = m.querySelector('.lkm-msg'),
    mLock = m.querySelector('.lkm-lock'), slots = [...m.querySelectorAll('.lkm-s')], dots = slots.map(s => s.querySelector('i')),
    bg = m.querySelector('.lkm-bg');
  const lenis = () => window.SITE && SITE.lenis;
  let fromEl = null, busy = false, shown = 0;

  // the glass catches the light where the pointer is
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    card.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  });

  // a few sparks out of a slot
  const sparks = (slot, n = 6, color) => {
    for (let k = 0; k < n; k++) {
      const p = document.createElement('b'); p.className = 'lkm-sp'; if (color) p.style.background = color; slot.appendChild(p);
      const a = rnd(0, Math.PI * 2), d = rnd(18, 34);
      gsap.fromTo(p, { x: 0, y: 0, scale: 1, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, scale: 0, opacity: 0, duration: rnd(.4, .6), ease: 'power3.out', onComplete: () => p.remove() });
    }
  };
  const ring = slot => {
    const r = document.createElement('b'); r.className = 'lkm-rg'; slot.appendChild(r);
    gsap.fromTo(r, { scale: .3, opacity: .9 }, { scale: 1.9, opacity: 0, duration: .55, ease: 'expo.out', onComplete: () => r.remove() });
  };
  // things that happen on the whole screen, born at a slot
  const at = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const fx = (cls, p) => { const e = document.createElement('b'); e.className = cls; e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; m.appendChild(e); return e; };
  const COLORS = ['#FF4F9A', '#FF8CC0', '#7B5CFF', '#FBC105', '#F6EFEA'];
  const shock = (slot, color = 'var(--pink)', size = 1) => { const e = fx('lkm-shock', at(slot)); e.style.borderColor = color;
    gsap.fromTo(e, { scale: .1, opacity: 1 }, { scale: 14 * size, opacity: 0, duration: 1.1, ease: 'expo.out', onComplete: () => e.remove() }); };
  const confetti = (slot, n = 26) => { const p = at(slot); for (let k = 0; k < n; k++) { const e = fx('lkm-cf', p); e.style.background = COLORS[k % COLORS.length];
    const a = rnd(-Math.PI, 0), d = rnd(140, Math.max(innerWidth, innerHeight) * .55);
    gsap.timeline({ onComplete: () => e.remove() })
      .fromTo(e, { x: 0, y: 0, rotation: 0, scale: rnd(.6, 1.3) }, { x: Math.cos(a) * d, y: Math.sin(a) * d, rotation: rnd(-540, 540), duration: rnd(.7, 1.1), ease: 'power3.out' })
      .to(e, { y: '+=' + rnd(120, 260), opacity: 0, duration: .7, ease: 'power1.in' }, '-=.25'); } };
  const comet = (slot, d) => { const p = at(slot), side = Math.random() < .5 ? -1 : 1, e = fx('lkm-comet', p);
    gsap.fromTo(e, { x: side * innerWidth * .6, y: -innerHeight * .4, rotation: side > 0 ? 215 : -35, scaleX: 3, opacity: 1 },
      { x: 0, y: 0, scaleX: 1, duration: .45, ease: 'power3.in', onComplete: () => { e.remove(); gsap.fromTo(d, { scale: 1.8, opacity: 1 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }); shock(slot, '#F6EFEA', .5); } }); };
  const blobJump = () => {};
  // every character paints a new world behind the glass: a sheet of colour opens from the slot, a giant glyph bursts out
  const WORLDS = ['#FF4F9A', '#0B0A0B', '#F6EFEA', '#FFD3E6', '#1E1D22', '#FF8CC0', '#E8E2DC', '#2B1420', '#FF4F9A'];
  const INK = ['#0B0A0B', '#FF4F9A', '#FF4F9A', '#0B0A0B', '#FF8CC0', '#0B0A0B', '#FF4F9A', '#FF8CC0', '#F6EFEA'];
  const GLYPHS = ['✳', '●', '◆', '▲', '■', '✦', '✕', '♥', '✺'];
  const sheets = [];
  const reach = p => Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y)) + 30;
  const addWorld = (i, slot) => {
    const p = at(slot), sh = document.createElement('div'); sh.className = 'lkm-sheet'; sh.style.background = WORLDS[i];
    m.insertBefore(sh, card); sheets.push(sh);
    if (reduce) return;
    gsap.fromTo(sh, { clipPath: `circle(0px at ${p.x}px ${p.y}px)` }, { clipPath: `circle(${reach(p)}px at ${p.x}px ${p.y}px)`, duration: .8, ease: 'expo.out' });
    const g = document.createElement('span'); g.className = 'lkm-glyph'; g.textContent = GLYPHS[i]; g.style.color = INK[i];
    m.insertBefore(g, card);
    const size = Math.min(innerWidth, innerHeight) * rnd(.55, .9);
    gsap.set(g, { left: p.x, top: p.y, xPercent: -50, yPercent: -50, fontSize: size, scale: 0, rotation: rnd(-90, 90) });
    gsap.timeline({ onComplete: () => g.remove() })
      .to(g, { scale: 1, rotation: '+=' + rnd(-60, 60), x: rnd(-innerWidth * .32, innerWidth * .32), y: rnd(-innerHeight * .28, innerHeight * .28), duration: .8, ease: 'expo.out' })
      .to(g, { opacity: 0, scale: 1.3, duration: .5, ease: 'power2.in' }, '-=.3');
    while (sheets.length > 3) sheets.shift().remove();       // older ones are hidden under the new one anyway
  };
  const dropWorld = (i, slot) => {
    const top = sheets.pop(); if (!top) return;
    if (!sheets.length && i > 0) { const under = document.createElement('div'); under.className = 'lkm-sheet'; under.style.background = WORLDS[i - 1]; m.insertBefore(under, top); sheets.push(under); }
    if (reduce) { top.remove(); return; }
    const p = at(slot);
    gsap.to(top, { clipPath: `circle(0px at ${p.x}px ${p.y}px)`, duration: .5, ease: 'expo.in', onComplete: () => top.remove() });
  };
  const clearWorlds = (fade) => { const all = sheets.splice(0); all.forEach(sh => fade ? gsap.to(sh, { opacity: 0, duration: .4, onComplete: () => sh.remove() }) : sh.remove()); };
  const flash = () => { const e = fx('lkm-flash', { x: 0, y: 0 }); gsap.fromTo(e, { opacity: .55 }, { opacity: 0, duration: .5, ease: 'power2.out', onComplete: () => e.remove() }); };

  // nine characters, nine different moves: each one lands in its slot and shakes the whole screen in its own way
  const IN = [
    (s, d) => { // 1 · drops from the top of the screen and the card dips under the weight
      gsap.fromTo(d, { y: -innerHeight * .5, scale: 1.6, opacity: 1 }, { y: 0, scale: 1, duration: .6, ease: 'bounce.out' });
      gsap.fromTo(card, { y: 0 }, { keyframes: { y: [10, -4, 0] }, duration: .5, ease: 'none', delay: .2 }); },
    (s, d) => { // 2 · a square spins in and the card turns with it
      gsap.fromTo(d, { rotation: -540, scale: 3, borderRadius: '3px', opacity: 1 }, { rotation: 0, scale: 1, borderRadius: '50%', duration: .7, ease: 'back.out(1.8)' });
      gsap.fromTo(card, { rotation: 0 }, { keyframes: { rotation: [-4, 2.5, -1, 0] }, duration: .8, ease: 'none' }); },
    (s, d) => { // 3 · pops, and a shock wave crosses the whole screen
      gsap.fromTo(d, { scale: 0, opacity: 1 }, { scale: 1, duration: .8, ease: 'elastic.out(1.2,.3)' }); ring(s); shock(s); blobJump(); },
    (s, d) => { // 4 · comes in from the side of the screen, stretched like a streak
      gsap.fromTo(d, { x: -innerWidth * .5, scaleX: 8, scaleY: .4, opacity: 1 }, { x: 0, scaleX: 1, scaleY: 1, duration: .55, ease: 'expo.out' });
      gsap.fromTo(card, { skewX: 0 }, { keyframes: { skewX: [-6, 3, -1, 0] }, duration: .6, ease: 'none', delay: .1 }); },
    (s, d) => { // 5 · the whole card flips around it in 3D
      gsap.fromTo(card, { rotationY: 0 }, { keyframes: { rotationY: [22, -10, 4, 0], rotationX: [-6, 3, 0, 0] }, duration: .9, ease: 'none' });
      gsap.fromTo(s, { rotationY: -180 }, { rotationY: 0, duration: .6, ease: 'back.out(1.6)' }); gsap.fromTo(d, { opacity: 0, scale: 1 }, { opacity: 1, duration: .1, delay: .25 }); },
    (s, d) => { // 6 · the glass turns to jelly
      gsap.fromTo(card, { scaleX: 1, scaleY: 1 }, { keyframes: { scaleX: [1.08, .94, 1.03, .99, 1], scaleY: [.9, 1.06, .97, 1.01, 1] }, duration: .8, ease: 'none' });
      gsap.fromTo(d, { scale: 0, opacity: 1 }, { scale: 1, duration: .35, ease: 'back.out(3)' }); blobJump(); blobJump(); },
    (s, d) => { // 7 · slams from huge, a flash, the screen shakes
      gsap.fromTo(d, { scale: 18, opacity: 0 }, { scale: 1, opacity: 1, duration: .38, ease: 'power4.in', onComplete: () => {
        flash(); sparks(s, 8); gsap.fromTo(card, { x: 0 }, { keyframes: { x: [-12, 10, -6, 3, 0] }, duration: .35, ease: 'none' }); } }); },
    (s, d) => { // 8 · rises in a burst of confetti all over the screen
      gsap.fromTo(d, { y: 50, opacity: 0, scale: .4 }, { y: 0, opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)' }); confetti(s); },
    (s, d) => { // 9 · a comet crosses the screen and lands; all nine slots answer in a wave
      gsap.set(d, { opacity: 0 }); comet(s, d);
      gsap.fromTo(slots, { y: 0 }, { keyframes: { y: [-10, 0] }, duration: .45, ease: 'none', stagger: { each: .04, from: 'end' }, delay: .45 }); blobJump(); }
  ];
  const paint = () => {
    const n = Math.min(input.value.length, N);
    for (let i = shown; i < n; i++) {
      slots[i].classList.add('on');
      addWorld(i, slots[i]);
      if (reduce) gsap.set(dots[i], { opacity: 1, scale: 1 }); else IN[i](slots[i], dots[i]);
      if (!reduce) gsap.fromTo(card, { '--glow': 1 }, { '--glow': 0, duration: .6 });
    }
    for (let i = shown - 1; i >= n; i--) {
      slots[i].classList.remove('on');
      dropWorld(i, slots[i]);
      gsap.killTweensOf([dots[i], slots[i]]);
      gsap.to(dots[i], { scale: 0, opacity: 0, y: 0, x: 0, rotation: 0, duration: .18, ease: 'power2.in' });
      gsap.set(slots[i], { clearProps: 'transform' });
    }
    shown = n;
    slots.forEach((s, i) => s.classList.toggle('now', i === n && document.activeElement === input));
  };
  const reset = () => { clearWorlds(false); input.value = ''; shown = 0; slots.forEach(s => { s.classList.remove('on', 'now'); gsap.set(s, { clearProps: 'all' }); }); gsap.set(dots, { opacity: 0, scale: 0, x: 0, y: 0, rotation: 0 }); };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\s/g, '').slice(0, N);
    msg.textContent = ''; card.classList.remove('bad');
    paint();
    if (input.value.length === N) setTimeout(() => card.requestSubmit(), 750);
  });
  input.addEventListener('focus', paint); input.addEventListener('blur', () => slots.forEach(s => s.classList.remove('now')));

  function openModal(scene, el, ev) {
    if (isOpen || !m.hidden) return;
    fromEl = el || document.activeElement;
    m.hidden = false; root.classList.add('lkm-on'); lenis() && lenis().stop();
    reset(); msg.textContent = ''; card.classList.remove('bad', 'ok');
    gsap.set(mLock.querySelector('.lk-sh'), { clearProps: 'all' }); gsap.set(mLock, { clearProps: 'all' });
    gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .35 });
    // the glass is born where you clicked: a droplet that wobbles out into the card
    const r = el ? el.getBoundingClientRect() : null;
    const ox = ev && ev.clientX ? ev.clientX - innerWidth / 2 : r ? r.left + r.width / 2 - innerWidth / 2 : 0;
    const oy = ev && ev.clientY ? ev.clientY - innerHeight / 2 : r ? r.top + r.height / 2 - innerHeight / 2 : 0;
    const inner = card.querySelectorAll('.lkm-lock, .lkm-k, h3, .lkm-p, .lkm-msg, .lkm-ask, .lkm-x');
    if (reduce) { gsap.set(card, { opacity: 1 }); }
    else {
      gsap.timeline()
        .fromTo(card, { x: ox, y: oy, scale: .2, rotation: ox > 0 ? 8 : -8, opacity: 0 },
          { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: .75, ease: 'elastic.out(1,.62)' })
        .fromTo(card, { scaleX: 1, scaleY: 1 }, { keyframes: { scaleX: [1.06, .97, 1.01, 1], scaleY: [.94, 1.03, .99, 1] }, duration: .6, ease: 'none' }, .25)
        .fromTo(inner, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .04, ease: 'power3.out' }, '-=.75')
        .fromTo(slots, { y: 22, opacity: 0, scale: .6 }, { y: 0, opacity: 1, scale: 1, duration: .55, stagger: { each: .035, from: 'center' }, ease: 'back.out(2.2)', clearProps: 'transform' }, '-=.6');
    }
    setTimeout(() => { input.focus({ preventScroll: true }); paint(); }, 120);
  }
  function closeModal(done) {
    clearWorlds(true);
    gsap.to(card, { scaleX: .9, scaleY: .86, y: 20, opacity: 0, duration: .28, ease: 'power2.in' });
    gsap.to(bg, { opacity: 0, duration: .32, delay: .05, onComplete: () => {
      m.hidden = true; root.classList.remove('lkm-on'); lenis() && lenis().start();
      gsap.set(card, { clearProps: 'transform,opacity' });
      if (fromEl && fromEl.isConnected && !done) fromEl.focus({ preventScroll: true });
      done && done();
    } });
  }
  m.querySelector('.lkm-x').addEventListener('click', () => !busy && closeModal());
  bg.addEventListener('click', () => !busy && closeModal());
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden && !busy) closeModal(); });

  const check = async pw => {
    if (mode === 'demo') { await new Promise(r => setTimeout(r, 650)); return pw.length === N; }
    const fd = new FormData(); fd.append('password', pw);
    const r = await fetch('/_case/unlock', { method: 'POST', body: fd, credentials: 'same-origin', cache: 'no-store' });
    return r.ok;
  };
  card.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    if (!input.value) { input.focus(); return; }
    busy = true; card.classList.add('wait'); msg.textContent = t('Checking…');
    // while the server checks, the dots breathe in a wave
    const wave = reduce ? null : gsap.to(dots.slice(0, shown), { y: -6, duration: .3, ease: 'sine.inOut', stagger: { each: .06, repeat: -1, yoyo: true } });
    let ok = false;
    try { ok = await check(input.value); } catch (err) { ok = false; }
    wave && wave.kill(); gsap.to(dots, { y: 0, duration: .15 });
    busy = false; card.classList.remove('wait');
    if (!ok) {
      msg.textContent = t('Wrong password. Try again.');
      card.classList.add('bad');
      gsap.fromTo(card, { x: 0 }, { keyframes: { x: [-16, 13, -9, 6, -3, 0] }, duration: .45, ease: 'none' });
      // the dots fall out of their slots, then the slots are ready again
      gsap.to(dots.slice(0, shown), { y: 34, rotation: () => rnd(-90, 90), opacity: 0, duration: .45, stagger: { each: .04, from: 'end' }, ease: 'power2.in', delay: .25,
        onComplete: () => { reset(); input.focus({ preventScroll: true }); paint(); } });
      return;
    }
    msg.textContent = t('Unlocked'); card.classList.add('ok');
    store('lr-open', '1'); if (mode === 'demo') try { sessionStorage.setItem('lr-demo-open', '1'); } catch (e) {}
    // the slots turn green in a wave, the lock springs open, green light floods the screen and the glass dissolves
    const lp = at(mLock), GREEN = '#34C759';
    gsap.timeline()
      .to(slots, { keyframes: { scale: [1.2, 1] }, duration: .35, stagger: .04, ease: 'none' })
      .to(mLock, { backgroundColor: GREEN, color: '#fff', scale: 1.25, duration: .3, ease: 'back.out(3)' }, .25)
      .to(mLock.querySelector('.lk-sh'), { y: -4, rotation: -40, svgOrigin: '16.5 11', duration: .4, ease: 'back.out(3)' }, .3)
      .add(() => {
        shock(mLock, GREEN, 1.2); setTimeout(() => shock(mLock, '#fff', .9), 90);
        // green and white sparks from the lock
        for (let k = 0; k < 34; k++) { const e = fx('lkm-cf', lp); e.style.background = k % 3 ? GREEN : '#fff'; e.style.borderRadius = '50%'; e.style.width = e.style.height = rnd(5, 10) + 'px';
          const ang = rnd(0, Math.PI * 2), d = rnd(120, Math.max(innerWidth, innerHeight) * .5);
          gsap.fromTo(e, { x: 0, y: 0, opacity: 1 }, { x: Math.cos(ang) * d, y: Math.sin(ang) * d, opacity: 0, scale: .3, duration: rnd(.8, 1.3), ease: 'expo.out', onComplete: () => e.remove() }); }
        // a green world opens from the lock, then lets the home through
        const sh = document.createElement('div'); sh.className = 'lkm-sheet lkm-go'; m.insertBefore(sh, card); sheets.push(sh);
        gsap.fromTo(sh, { clipPath: `circle(0px at ${lp.x}px ${lp.y}px)` }, { clipPath: `circle(${reach(lp)}px at ${lp.x}px ${lp.y}px)`, duration: .9, ease: 'expo.out' });
      }, .45)
      .to(card, { scale: 1.08, opacity: 0, filter: 'blur(14px)', duration: .55, ease: 'power2.in' }, 1.05)
      .add(() => { gsap.set(card, { clearProps: 'filter' }); closeModal(() => unlockAll(true)); }, 1.5);
  });

  // the unlock: the lock on screen springs open and bursts, the blur melts away, the visuals settle in
  function unlockAll(animate) {
    isOpen = true;
    const visible = scenes.filter(s => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    const finish = () => {
      scenes.forEach(s => { s.classList.remove('lk'); s.style.removeProperty('--lk'); });
      root.classList.remove('lk-on'); root.classList.add('lk-done');
    };
    if (!animate || reduce) { finish(); return; }
    scenes.filter(s => !visible.includes(s)).forEach(s => s.style.setProperty('--lk', 0));
    visible.forEach(s => {
      const chip = s.querySelector('.lk-chip'), sh = chip.querySelector('.lk-sh');
      const rg = document.createElement('i'); rg.className = 'lk-ring ok'; s.appendChild(rg);
      gsap.timeline({ onComplete: () => rg.remove() })
        .to(sh, { y: -3.5, rotation: -38, svgOrigin: '16.5 11', duration: .3, ease: 'back.out(3)' })
        .to(chip.querySelector('.lk-ico'), { backgroundColor: '#34C759', duration: .2 }, 0)
        .to(chip, { scale: 1.12, duration: .18, ease: 'power2.out' }, 0)
        .to(chip, { scale: .2, opacity: 0, y: -30, duration: .35, ease: 'back.in(2)' }, .38)
        .fromTo(rg, { scale: .2, opacity: 1 }, { scale: 9, opacity: 0, duration: 1.1, ease: 'expo.out' }, .5)
        .to(s, { '--lk': 0, duration: 1.3, ease: 'expo.out' }, .5)
        .fromTo(s.querySelectorAll('.L'), { scale: .96 }, { scale: 1, duration: 1.2, ease: 'elastic.out(1,.6)', stagger: .04, clearProps: 'scale' }, .5)
        .fromTo(s.querySelector('.open-case'), { scale: 1 }, { keyframes: { scale: [1.12, .97, 1] }, duration: .6, ease: 'none', clearProps: 'scale' }, .7);
    });
    setTimeout(finish, visible.length ? 1900 : 0);
  }

  // Open case on a locked scene: the login first
  document.addEventListener('click', e => {
    const a = e.target.closest('.scene.lk .open-case');
    if (!a || isOpen || mode === 'off') return;
    e.preventDefault(); openModal(a.closest('.scene'), a, e);
  }, true);

  // ask the server
  fetch('/_case/status', { cache: 'no-store', credentials: 'same-origin' })
    .then(r => (r.ok && /json/.test(r.headers.get('content-type') || '')) ? r.json() : null)
    .catch(() => null)
    .then(st => {
      if (!st) {
        if (LOCAL) { mode = 'demo'; let d = false; try { d = sessionStorage.getItem('lr-demo-open') === '1'; } catch (e) {} if (d) return unlockAll(false); }
        else mode = 'off';
        if (hint) lockAll();
        return;
      }
      if (st.open) { store('lr-open', '1'); unlockAll(false); }
      else { store('lr-open'); if (hint) lockAll(); }
    });
})();
