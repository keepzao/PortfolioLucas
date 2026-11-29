/* Holafly Next — cinematic layer.
   The brand stage (Holafly's own dotted world mesh of Volare tints), word-by-word titles, scroll-revealed
   chapters, image parallax, a one-time slow push-in on photography, numbers that count, and photo cards that
   expand into the destination before Main's screen opens. Every movement runs once; nothing loops.
   Reduced motion and static renders show the final frame. */
(function () {
  const HR = window.HR, P = HR.App.prototype;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = app => app.o.static || app.reduced || app.o.reduced || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* stage: a living gradient drawn on a small canvas and scaled up (soft by construction).
     Five lights on slow, out-of-phase orbits; each state has its own palette (Volare tints). */
  /* Analogous palettes only (no complementary pairs → no muddy greys), ordered as a sweep. */
  const PAL = {
    plan: ['#FFD3DA', '#FFA4B0', '#F28CA6', '#E2BEE0', '#C9A0D8', '#BDD7FF', '#9CC0FF'],
    none: ['#FFD3DA', '#FFA4B0', '#F28CA6', '#E2BEE0', '#C9A0D8', '#BDD7FF', '#9CC0FF'],
    trip: ['#DCF4FF', '#BDD7FF', '#9CC0FF', '#C9C2F0', '#E2BEE0', '#FFC4CE', '#FFA4B0'],
    ao: ['#DCF4FF', '#BDD7FF', '#9CC0FF', '#B9C6F5', '#D6C3EE', '#E2BEE0', '#F0D4EC'],
    coins: ['#FFF7D1', '#FFE9A8', '#FFDFA0', '#FFE3B0', '#FFD3C2', '#FFC9D2', '#F3D3EC'],
    kit: ['#E9F3FF', '#C9DEFF', '#BDD7FF', '#D9CFF3', '#E2BEE0', '#FFC9D2', '#FFB3BF'],
    pending: ['#FFF1E6', '#FFE3D3', '#FFC9B8', '#FFB3BF', '#FFA4B0', '#E8B8D8', '#E2BEE0']
  };
  /* Destination palettes: the flag's colours as soft tints, ordered so neighbours stay harmonious. */
  const FLAGPAL = {
    FR: ['#E4ECFF', '#C3D3FA', '#A9C0F2', '#FFFFFF', '#FFE1E3', '#F9BCC1', '#F2A3AA'],
    JP: ['#FFFFFF', '#FFF3F4', '#FFD9DD', '#F9B3BA', '#F29AA3', '#FFD9DD', '#FFFFFF'],
    ES: ['#FFE3B0', '#FFD98A', '#FFE9A8', '#FFD2C4', '#F7B2A8', '#F2A09A', '#FFD98A'],
    IT: ['#CDEFD8', '#A9DFBC', '#E9F7EE', '#FFFFFF', '#FFE1E3', '#F9BCC1', '#F2A3AA'],
    MX: ['#CDEFD8', '#A9DFBC', '#E9F7EE', '#FFFFFF', '#FFE1E3', '#F9BCC1', '#F2A3AA'],
    DE: ['#E3E4E8', '#D5D7DC', '#FFD2C4', '#F7B2A8', '#FFE3B0', '#FFD98A', '#FFE9A8'],
    US: ['#C3D3FA', '#A9C0F2', '#E4ECFF', '#FFFFFF', '#FFE1E3', '#F9BCC1', '#F2A3AA'],
    GB: ['#C3D3FA', '#A9C0F2', '#E4ECFF', '#FFFFFF', '#FFE1E3', '#F9BCC1', '#C3D3FA'],
    CO: ['#FFE9A8', '#FFD98A', '#FFE3B0', '#C3D3FA', '#A9C0F2', '#F9BCC1', '#F2A3AA'],
    PT: ['#CDEFD8', '#A9DFBC', '#E9F7EE', '#FFE9A8', '#FFE1E3', '#F9BCC1', '#F2A3AA']
  };
  /* Contrast guard: every stop is lifted toward white until dark text (neutral-600) reads at ≥ 7:1. */
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const INK = lum([41, 43, 46]);
  const safe = c => { let k = 0, o = c; while ((lum(o) + .05) / (INK + .05) < 7 && k < 1) { k += .04; o = c.map(v => v + (255 - v) * k); } return o; };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  P.nxStage = function () { return '<canvas class="nx-canvas" aria-hidden="true"></canvas><i class="nx-grain" aria-hidden="true"></i>'; };
  /* A true mesh gradient: a 4 × 4 grid of colour points, each wandering along the palette on its own
     rhythm; pixels are blended bilinearly between them, so colours flow into each other cleanly. */
  P.nxMesh = function (cv0, scroller) {
    const key = cv0 ? '_meshStopKit' : '_meshStop';
    if (this[key]) this[key]();
    const cv = cv0 || (this.scrollEl && this.scrollEl.querySelector('.nx-canvas')); if (!cv) return;
    const sy = () => scroller ? scroller.scrollTop : (this._sy || 0);
    const env = cv.parentNode, tone = env.dataset.tone || (env.classList.contains('is-open') ? 'none' : 'plan');
    const ccs = (env.dataset.cc || '').split(',').filter(c => FLAGPAL[c]);
    const src = ccs.length > 1 ? FLAGPAL[ccs[0]].slice(0, 4).concat(FLAGPAL[ccs[1]].slice(-3)) : ccs.length ? FLAGPAL[ccs[0]] : (PAL[tone] || PAL.plan);
    const pal = src.map(rgb).map(safe), np = pal.length - 1;
    const W = 48, H = Math.max(40, Math.round(48 * (env.offsetHeight || 420) / (env.offsetWidth || 390)));
    cv.width = W; cv.height = H; const g = cv.getContext('2d'), img = g.createImageData(W, H), px = img.data;
    const C = 4, R = 4, pts = [];
    for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) pts.push({ b: (i / (C - 1)) * .55 + (j / (R - 1)) * .45, a: .16 + ((i * 7 + j * 3) % 5) * .03, w: (Math.PI * 2) / (7 + ((i * 3 + j * 5) % 6)), p: i * 1.9 + j * 2.7 });
    const sample = (x, out) => { x = Math.max(0, Math.min(1, x)) * np; const k = Math.min(np - 1, Math.floor(x)), f = x - k, A = pal[k], B = pal[k + 1]; out[0] = A[0] + (B[0] - A[0]) * f; out[1] = A[1] + (B[1] - A[1]) * f; out[2] = A[2] + (B[2] - A[2]) * f; };
    const col = pts.map(() => [0, 0, 0]);
    const draw = (time, intro) => {
      const shift = Math.min(1, sy() / 500) * .18;
      pts.forEach((q, n) => sample(q.b + shift + q.a * Math.sin(time * q.w + q.p), col[n]));
      for (let y = 0; y < H; y++) {
        const fy = y / (H - 1) * (R - 1), j = Math.min(R - 2, Math.floor(fy)), ty = fy - j, sy = ty * ty * (3 - 2 * ty);
        const fade = Math.max(0, (y / (H - 1) - .72) / .28);
        for (let x = 0; x < W; x++) {
          const fx = x / (W - 1) * (C - 1), i = Math.min(C - 2, Math.floor(fx)), tx = fx - i, sx = tx * tx * (3 - 2 * tx);
          const a = col[j * C + i], b = col[j * C + i + 1], c = col[(j + 1) * C + i], d = col[(j + 1) * C + i + 1], o = (y * W + x) * 4;
          for (let k = 0; k < 3; k++) {
            let v = (a[k] * (1 - sx) + b[k] * sx) * (1 - sy) + (c[k] * (1 - sx) + d[k] * sx) * sy;
            v = v + (255 - v) * Math.min(1, .22 + fade * .6 + (1 - intro) * .6);
            px[o + k] = v;
          }
          px[o + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
    };
    if (still(this)) { draw(5, 1); return; }
    let raf = 0, t0 = performance.now(), stop = false;
    const loop = now => {
      if (stop) return;
      const el = (now - t0) / 1000;
      if (sy() < (env.offsetHeight || 420) && !document.hidden && cv.isConnected && cv.offsetParent !== null) draw(el * 1.15 + 5, Math.min(1, el / 1.2));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    this[key] = () => { stop = true; cancelAnimationFrame(raf); };
  };

  /* chapters reveal as they arrive; the featured photograph pushes in once */
  P.nxCine = function () {
    if (this._io) { this._io.disconnect(); this._io = null; }
    const sc = this.scrollEl; if (!sc) return;
    const items = sc.querySelectorAll('.nx-sec, .nx-feat, .nx-rail, .nx-plans, .nx-ref, .nx-eco');
    items.forEach(el => el.classList.add('nx-rv'));
    sc.querySelectorAll('.nx-rail, .nx-plans, .nx-eco, .nx-quick, .nx-facts, .nx-re-list').forEach(g => Array.from(g.children).forEach((c, i) => c.style.setProperty('--n', i)));
    if (still(this) || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
    this._io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); this._io && this._io.unobserve(e.target); } }), { root: sc, rootMargin: '0px 0px -12% 0px', threshold: .08 });
    items.forEach(el => this._io.observe(el));
  };

  /* numbers count up to their value (data left, HolaCoins) */
  P.nxCount = function () {
    const nodes = this.scrollEl.querySelectorAll('.nx-data .nums b, .nx-w.coins .big');
    nodes.forEach(b => {
      const tn = b.firstChild; if (!tn || tn.nodeType !== 3) return;
      const to = parseFloat(tn.nodeValue); if (!isFinite(to)) return;
      const dec = (tn.nodeValue.split('.')[1] || '').length;
      if (still(this)) return;
      const t0 = performance.now(), dur = 820;
      const step = now => { const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); tn.nodeValue = (to * e).toFixed(dec); if (k < 1 && b.isConnected) requestAnimationFrame(step); };
      tn.nodeValue = (0).toFixed(dec); requestAnimationFrame(step);
    });
  };

  const reveal = P.nxReveal;
  P.nxReveal = function (anim) {
    reveal.call(this, anim);
    this._feat = null; this._map = null;
    this.nxCine();
    this.nxMesh();
    if (anim === 'enter' || anim === 'swap') this.nxCount();
    const env = this.scrollEl.querySelector('.nx-env');
    if (env && (anim === 'enter' || anim === 'swap') && !still(this)) { env.classList.remove('lit'); void env.offsetWidth; env.classList.add('lit'); }
    else if (env) env.classList.add('lit', 'done');
  };

  /* depth: the map drifts slower than the page; the featured photo slides inside its frame */
  const scroll = P.nxScroll;
  P.nxScroll = function (y) {
    scroll.call(this, y);
    if (still(this)) return;
    this._sy = y;
    if (!this._feat || !this._feat.isConnected) this._feat = this.scrollEl.querySelector('.nx-feat .ph img');
    if (this._feat) {
      const r = this._feat.parentNode.getBoundingClientRect(), vr = this.scrollEl.getBoundingClientRect();
      const c = (r.top + r.height / 2 - (vr.top + vr.height / 2)) / vr.height;
      if (c > -1.2 && c < 1.2) this._feat.style.setProperty('--py', (c * -34).toFixed(1) + 'px');
    }
  };

  /* photo cards expand into the destination, then Main's screen opens over it */
  const act = P.act;
  P.act = function (id, el) {
    if (this.o.concept === 'next' && id === 'days') { const v = this.vm(); return act.call(this, 'dest:' + (v.dest || 'France'), el); }
    if (this.o.concept === 'next' && id && id.indexOf('dest:') === 0 && el && el.matches && el.matches('.nx-feat, .nx-pc.ph') && !still(this) && !this._xp) {
      return this.nxExpand(el, () => act.call(this, id, el));
    }
    return act.call(this, id, el);
  };
  P.nxExpand = function (card, done) {
    const root = this.root, rr = root.getBoundingClientRect(), cr = card.getBoundingClientRect();
    const sx = rr.width / root.offsetWidth || 1;
    const img = card.querySelector('img'), title = card.querySelector('.tx b');
    const x = (cr.left - rr.left) / sx, y = (cr.top - rr.top) / sx, w = cr.width / sx, h = cr.height / sx;
    const W = root.offsetWidth, H = root.offsetHeight;
    const ov = document.createElement('div'); ov.className = 'nx-xp'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = `<img src="${img.getAttribute('src')}" alt=""><b>${title ? title.textContent : ''}</b>`;
    ov.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;clip-path:inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round 28px)`;
    root.appendChild(ov); this._xp = ov;
    const ease = 'cubic-bezier(.2,0,0,1)';
    ov.animate([{ clipPath: `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round 28px)` }, { clipPath: 'inset(0px 0px 0px 0px round 50px)' }], { duration: 520, easing: ease, fill: 'forwards' });
    ov.querySelector('img').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }], { duration: 1400, easing: ease, fill: 'forwards' });
    const b = ov.querySelector('b'); b.animate([{ transform: `translate(${x + 16}px, ${y + h - 64}px) scale(.8)`, opacity: .6 }, { transform: `translate(24px, ${H - 230}px) scale(1.6)`, opacity: 1 }], { duration: 520, easing: ease, fill: 'forwards' });
    setTimeout(() => { done(); }, 560);
    setTimeout(() => { const a = ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); a.onfinish = () => { ov.remove(); this._xp = null; }; }, 1100);
  };
  const destroy = P.destroy;
  P.destroy = function () { if (this._meshStop) this._meshStop(); if (this._meshStopKit) this._meshStopKit(); return destroy.apply(this, arguments); };
  /* touch: a soft ripple from the finger on round actions, pills and cards */
  P.nxRipple = function (e) {
    const el = e.target.closest && e.target.closest('.nx-q .c, .nx-pill, .nx-hv, .nx-gpill, .nx-feat, .nx-pc, .nx-ref, .nx-w, .nx-row, .nx-conn, .nx-search, .nx-orb');
    if (!el || still(this) || !this.root.contains(el)) return;
    const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, sc = r.width / (el.offsetWidth || r.width) || 1;
    const d = document.createElement('i'); d.className = 'nx-rip';
    d.style.cssText = `width:${s / sc}px;height:${s / sc}px;left:${(e.clientX - r.left) / sc - s / sc / 2}px;top:${(e.clientY - r.top) / sc - s / sc / 2}px`;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.overflow = el.matches('.nx-q .c, .nx-pill, .nx-orb, .nx-search') ? 'hidden' : el.style.overflow;
    el.appendChild(d); setTimeout(() => d.remove(), 650);
  };
  const reveal2 = P.nxReveal;
  P.nxReveal = function (anim) {
    reveal2.call(this, anim);
    if (!this._ripOn && this.root) { this._ripOn = true; this.root.addEventListener('pointerdown', e => this.o.concept === 'next' && this.nxRipple(e)); }
  };
})();
