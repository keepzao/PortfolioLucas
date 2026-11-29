/* Holafly Reimagined — prototype engine (vanilla JS, no dependencies).
   new HR.App(rootEl, { concept, state, lang, reduced, interactive, onEvent })
   One engine, four art directions (fluid | modular | horizon | final). Every action either opens a
   redesigned representation (sheet, search, tab) or the REAL Main screen inside the device. */
(function () {
  const HR = window.HR;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ms = (n, cls) => `<span class="ms ${cls || ''}" aria-hidden="true">${n}</span>`;
  const prefersReduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  /* ---------------- spring (semi-implicit Euler, stiffness/damping) ---------------- */
  HR.spring = function (from, to, o) {
    o = o || {};
    const k = o.stiffness || 420, c = o.damping || 40, m = 1;
    let x = from, v = o.velocity || 0, raf = 0, last = 0, done = false;
    const eps = Math.max(0.0005, Math.abs(to - from) * 0.002);
    if (o.reduced) { o.onUpdate && o.onUpdate(to); o.onDone && o.onDone(); return () => {}; }
    const step = now => {
      if (!last) last = now;
      let dt = Math.min(0.032, (now - last) / 1000); last = now;
      const sub = 4; dt /= sub;
      for (let i = 0; i < sub; i++) { const a = (-k * (x - to) - c * v) / m; v += a * dt; x += v * dt; }
      if (Math.abs(v) < eps * 10 && Math.abs(x - to) < eps) { x = to; done = true; }
      o.onUpdate && o.onUpdate(x);
      if (done) { o.onDone && o.onDone(); return; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  };

  /* ---------------- the connection orb ---------------- */
  HR.orb = function (vm, o) {
    o = o || {};
    const R = 44, C = 2 * Math.PI * R, sw = o.sw || 6;
    const band = !!o.onBand;
    const brand = band ? '#fff' : 'var(--color-magenta-500)';
    const m = vm.metric || {};
    let rings = '', badge = '', live = vm.phase === 'active' && !vm.offline && !o.static && !o.still;
    const tone = p => p >= 80 ? 'var(--color-red-500)' : p >= 50 ? 'var(--color-amber-500)' : 'var(--color-green-500)';
    const track = `<circle class="trk" cx="50" cy="50" r="${R}" stroke-width="${sw}" ${band ? 'style="stroke:rgba(255,255,255,.3)"' : ''}/>`;
    if (vm.phase === 'pending') {
      badge = `<span class="badge">${ms('download')}</span>`;
    } else if (m.type === 'days') {
      const n = m.total, gap = 7, segLen = C / n - gap;
      for (let i = 0; i < n; i++) {
        const on = i < m.used, last = vm.phase === 'ending' && i === m.used - 1;
        const col = !on ? (band ? 'rgba(255,255,255,.3)' : 'var(--color-neutral-300)') : last ? (band ? '#fff' : 'var(--color-amber-500)') : brand;
        rings += `<circle class="seg" cx="50" cy="50" r="${R}" stroke-width="${sw}" stroke="${col}" stroke-dasharray="${segLen.toFixed(2)} ${(C - segLen).toFixed(2)}" stroke-dashoffset="${(-(i * C / n) - gap / 2).toFixed(2)}" transform="rotate(-90 50 50)" style="opacity:${on ? 1 : .9}"/>`;
      }
      if (vm.phase === 'ready') badge = `<span class="badge">${ms('check', 'f')}</span>`;
    } else if (m.type === 'unlimited') {
      rings = `<circle class="arc" cx="50" cy="50" r="${R}" stroke-width="${sw}" stroke="${band ? '#fff' : 'url(#hxg' + (o.uid || '') + ')'}" stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 50 50)"/>`;
      badge = `<span class="badge inf" aria-hidden="true">∞</span>`;
    } else if (m.type === 'data') {
      const off = C * (1 - m.pct / 100), from = o.fromPct != null ? C * (1 - o.fromPct / 100) : C;
      rings = `<circle class="arc" data-to="${off.toFixed(2)}" cx="50" cy="50" r="${R}" stroke-width="${sw}" stroke="${band ? '#fff' : tone(m.pct)}" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(o.static ? off : from).toFixed(2)}" transform="rotate(-90 50 50)"/>`;
    }
    const ripples = live ? `<circle class="ripple" cx="50" cy="50" r="${R + 2}" stroke-width="2" ${band ? 'style="stroke:#fff"' : ''}/><circle class="ripple r2" cx="50" cy="50" r="${R + 2}" stroke-width="2" ${band ? 'style="stroke:#fff"' : ''}/>` : '';
    const core = vm.flag ? `<span class="core"><img src="${vm.flag}" alt=""></span>` : vm.art ? `<span class="core art"><img src="${vm.art}" alt=""></span>` : `<span class="core">${ms('public')}</span>`;
    const defs = `<defs><linearGradient id="hxg${o.uid || ''}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E12B57"/><stop offset="1" stop-color="#C8094E"/></linearGradient></defs>`;
    return `<span class="hx-orb ${vm.phase === 'pending' ? 'pending' : ''} ${live ? 'live' : ''}" data-orb style="--os:${o.size || 112}px" role="img" aria-label="${esc(orbLabel(vm))}"><svg viewBox="0 0 100 100" aria-hidden="true">${defs}${ripples}${track}${rings}</svg>${core}${badge}</span>`;
  };
  /* The Final hero ring: label / big value / small line in the centre, a marker (flag or plan art)
     riding the ring to where you are. Progress is drawn by JS so arc, marker and number move together. */
  HR.ring = function (vm, o) {
    o = o || {};
    const S = o.size || 236, R = 104, sw = 12, C = 2 * Math.PI * R, m = vm.metric || {}, c = vm.center || {};
    const pending = vm.phase === 'pending';
    let p = 0, col = 'url(#hxr' + (o.uid || '') + ')';
    if (m.type === 'days') p = pending ? 0 : m.used / m.total;
    else if (m.type === 'data') { p = m.pct / 100; col = m.pct >= 80 ? 'var(--color-red-500)' : m.pct >= 50 ? 'var(--color-amber-500)' : 'var(--color-green-500)'; }
    else if (m.type === 'unlimited') p = 1;
    const gaps = m.type === 'days' ? Array.from({ length: m.total }, (_, i) => `<line x1="120" y1="${120 - R - 9}" x2="120" y2="${120 - R + 9}" stroke="var(--hx-stage, #fff)" stroke-width="5" transform="rotate(${i / m.total * 360} 120 120)"/>`).join('') : '';
    const live = vm.phase === 'active' && !vm.offline && !o.static;
    const mk = vm.flag ? `<img src="${vm.flag}" alt="">` : vm.art ? `<img src="${vm.art}" alt="" style="object-fit:contain;padding:4px">` : '';
    const badge = pending ? `<i class="mb">${ms('download')}</i>` : '';
    return `<span class="f-ring ${pending ? 'pending' : ''} ${live ? 'live' : ''}" data-ring data-p="${p}" style="--rs:${S}px" role="img" aria-label="${esc(orbLabel(vm))}">
      <svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="hxr${o.uid || ''}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E12B57"/><stop offset="1" stop-color="#C8094E"/></linearGradient></defs>
        <circle class="rp" cx="120" cy="120" r="${R + 8}"/><circle class="rp r2" cx="120" cy="120" r="${R + 8}"/>
        <circle class="tr" cx="120" cy="120" r="${R}" stroke-width="${sw}"/>
        <circle class="pa" cx="120" cy="120" r="${R}" stroke-width="${sw}" stroke="${col}" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}" transform="rotate(-90 120 120)" data-c="${C.toFixed(2)}"/>${gaps}</svg>
      ${mk ? `<span class="mk" data-mk style="--a:0deg">${mk}${badge}</span>` : ''}
      <span class="ctr"><small>${esc(c.label || '')}</small><b>${c.pre ? `<em>${esc(c.pre)}</em>` : ''}<span data-count="${c.count != null ? c.count : ''}">${esc(c.big || '')}</span>${c.unit ? `<em>${esc(c.unit)}</em>` : ''}</b><span class="sm">${esc(c.small || '')}</span></span>
    </span>`;
  };
  function orbLabel(vm) {
    if (!vm.status) return vm.title || '';
    return [vm.title, vm.status.label, vm.headline].filter(Boolean).join('. ');
  }

  /* ================================================================== */
  class App {
    constructor(root, opts) {
      this.root = root; this.o = Object.assign({ concept: 'final', state: 'trip-active', lang: 'en', reduced: false, interactive: true, static: false }, opts || {});
      this.tab = 'home'; this.lastPct = null; this.uid = Math.random().toString(36).slice(2, 7);
      this.mount();
    }
    get reduced() { return this.o.reduced || prefersReduced(); }
    emit(e) { try { this.o.onEvent && this.o.onEvent(e); } catch (x) { } }
    t(k, v) { HR.lang = this.o.lang; return HR.t(k, v); }

    mount() {
      HR.lang = this.o.lang;
      const r = this.root;
      r.classList.add('hr');
      r.dataset.concept = this.o.concept;
      r.classList.toggle('rm', !!this.o.reduced);
      r.classList.toggle('static', !!this.o.static);
      r.setAttribute('lang', this.o.lang === 'pt' ? 'pt-BR' : this.o.lang);
      r.innerHTML = `
        <div class="hr-sb" aria-hidden="true"><span>9:41</span><span class="ic">${ms('signal_cellular_alt')}${ms('wifi')}${ms('battery_full')}</span></div>
        <div class="chead-slot"></div>
        <div class="hr-screens">
          <section class="hr-screen" data-screen="home"><div class="hr-scroll" data-scroll></div></section>
          <section class="hr-screen" data-screen="purchases" hidden><div class="hr-scroll"></div></section>
          <section class="hr-screen" data-screen="holacoins" hidden><div class="hr-scroll"></div></section>
          <section class="hr-screen" data-screen="numbers" hidden><div class="hr-scroll"></div></section>
          <section class="hr-screen" data-screen="kit" hidden><div class="hr-scroll"></div></section>
          <section class="hr-screen" data-screen="profile" hidden><div class="hr-scroll"></div></section>
        </div>
        <nav class="nav-slot"></nav>
        <div class="hr-layer"><div class="hr-scrim"></div></div>
        <div class="hr-toast" role="status" aria-live="polite"></div>
        <div class="hr-hi"></div>`;
      this.scrollEl = r.querySelector('[data-scroll]');
      this.layer = r.querySelector('.hr-layer');
      this.scrim = r.querySelector('.hr-scrim');
      this.scrim.addEventListener('click', () => this.closeSheet());
      this.iconSwap();
      this.renderAll(true);
      if (this.o.interactive) this.bind();
    }
    /* In Holafly Next every glyph comes from one family (js/icons.js); Material ligatures are swapped as they appear. */
    iconSwap() {
      if (this._mo) { this._mo.disconnect(); this._mo = null; }
      if (this.o.concept !== 'next' || !HR.ICON_MAP) return;
      const swap = root => root.querySelectorAll && root.querySelectorAll('span.ms').forEach(sp => {
        const n = HR.ICON_MAP[sp.textContent.trim()]; if (!n) return;
        const fs = parseFloat(getComputedStyle(sp).fontSize) || 22;
        sp.innerHTML = HR.icon(n); const svg = sp.firstChild; sp.classList.add('nx-ms');
        svg.style.width = svg.style.height = fs + 'px'; svg.style.flex = 'none';
      });
      this._swap = swap;
      this._mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.matches && n.matches('span.ms') ? swap(n.parentNode || this.root) : swap(n)))));
      this._mo.observe(this.root, { childList: true, subtree: true });
    }

    destroy() {
      this._dead = true; clearInterval(this._pushPoll); clearTimeout(this._tt);
      if (this._onKey) window.removeEventListener('keydown', this._onKey);
      [this._ringStop, this._indStop, this._sheetStop, this._flyStop, this._lensStop].forEach(f => f && f());
      if (this._mo) this._mo.disconnect();
      this.root.innerHTML = '';
    }
    /* ---------------- public API ---------------- */
    setState(id, o) {
      o = o || {};
      const prev = HR.vm(this.o.state);
      this.lastPct = prev.metric && prev.metric.type === 'data' ? prev.metric.pct : null;
      this.o.state = id;
      this.closeSheet(true); this.killFly(); this.closeSearch(true); this.closeBridge(true);
      const keep = this.scrollEl.scrollTop;
      this.renderHome(o.animate !== false ? 'swap' : '');
      if (o.keepScroll !== false) this.scrollEl.scrollTop = keep;
      this.renderTabs();
      this.onScroll();
    }
    setConcept(c) { this.o.concept = c; this.root.dataset.concept = c; this.iconSwap(); this.renderAll(true); }
    setLang(l) { this.o.lang = l; this.root.setAttribute('lang', l === 'pt' ? 'pt-BR' : l); this.renderAll(false); }
    setReduced(b) { this.o.reduced = b; this.root.classList.toggle('rm', !!b); }
    replay() { this.scrollEl.scrollTop = 0; this.goTab('home', true); this.renderHome('enter'); this.onScroll(); }
    region(name) { return this.root.querySelector(`[data-r="${name}"]`); }
    scroller() { return this.scrollEl; }

    /* ---------------- render ---------------- */
    renderAll(enter) {
      HR.lang = this.o.lang;
      this.renderHome(enter ? 'enter' : '');
      this.renderNav();
      this.renderTabs();
      if (this._swap) this._swap(this.root);
      this.onScroll();
    }
    vm() { HR.lang = this.o.lang; return HR.vm(this.o.state); }

    renderHome(anim) {
      const vm = this.vm(), c = this.o.concept;
      const html = c === 'next' ? this.hNext(vm) : c === 'fluid' ? this.hFluid(vm) : c === 'modular' ? this.hModular(vm) : c === 'horizon' ? this.hHorizon(vm) : this.hFinal(vm);
      this.scrollEl.innerHTML = html;
      // compact header (final + fluid + horizon)
      const slot = this.root.querySelector('.chead-slot');
      slot.innerHTML = c === 'next' ? this.nxTop(vm) : c === 'modular' ? '' : this.cHead(vm);
      if (anim === 'enter' && !this.o.static) {
        let i = 0; this.scrollEl.querySelectorAll('[data-a]').forEach(el => { el.classList.add('enter'); el.style.setProperty('--i', i++); });
      } else if (anim === 'swap' && !this.o.static) {
        this.scrollEl.querySelectorAll('[data-sw]').forEach(el => el.classList.add('swap'));
      }
      // animate data arcs from the previous value
      if (this.o.static) this.root.querySelectorAll('.arc[data-to]').forEach(a => a.style.strokeDashoffset = a.dataset.to);
      else requestAnimationFrame(() => requestAnimationFrame(() => {
        this.root.querySelectorAll('.arc[data-to]').forEach(a => a.style.strokeDashoffset = a.dataset.to);
      }));
      this.root.dataset.sb = c === 'fluid' ? 'light' : 'dark';
      this.animRing(anim);
      if (c === 'next') this.nxReveal(anim);
      this.lastPct = null;
    }

    animRing(anim) {
      const r = this.scrollEl.querySelector('[data-ring]'); if (!r) { this._ringP = 0; return; }
      const pa = r.querySelector('.pa'), mk = r.querySelector('[data-mk]'), num = r.querySelector('[data-count]');
      const C = +pa.dataset.c, to = +r.dataset.p, target = num && num.dataset.count !== '' ? +num.dataset.count : null;
      const from = anim === 'enter' || this._ringP == null ? 0 : this._ringP;
      const fromN = target != null ? (anim === 'enter' || this._ringN == null ? 0 : this._ringN) : null;
      const set = k => {
        const p = from + (to - from) * k;
        pa.style.strokeDashoffset = String(C * (1 - p));
        pa.style.opacity = p > 0.001 ? 1 : 0;
        if (mk) mk.style.setProperty('--a', (p * 360) + 'deg');
        if (num && target != null) num.textContent = String(Math.round(fromN + (target - fromN) * Math.min(1, k)));
      };
      if (this._ringStop) this._ringStop();
      if (this.o.static || this.reduced || anim === '' && from === to) { set(1); }
      else { set(0); this._ringStop = HR.spring(0, 1, { stiffness: 120, damping: 22, onUpdate: set }); }
      this._ringP = to; this._ringN = target;
    }

    /* ----- shared fragments ----- */
    headerBtns(vm, cls) {
      const bell = vm.anon ? '' : `<button class="hx-iconbtn ${cls || ''}" data-act="notifications" aria-label="${esc(this.t('notifications'))}${vm.unread ? ', ' + esc(this.t('unread')) : ''}">${ms('notifications')}${vm.unread ? '<span class="dot"></span>' : ''}</button>`;
      return `<div class="acts">${bell}<button class="hx-iconbtn ${cls || ''}" data-act="support" aria-label="${esc(this.t('support'))}">${ms('support_agent')}</button></div>`;
    }
    ctxChip(vm) {
      if (!vm.status) return '';
      const txt = (vm.title + vm.status.label).length > 26 ? vm.status.label : vm.title + ' · ' + vm.status.label;
      return `<div class="ctx ${vm.status.tone}" data-sw>${ms(vm.status.icon)}<span>${esc(txt)}</span></div>`;
    }
    cta(vm, cls) {
      let h = '';
      if (vm.primary) h += `<button class="hx-btn ${vm.primary.variant} ${cls || ''}" data-act="${vm.primary.id}" data-r="cta">${ms(vm.primary.icon)}<span>${esc(vm.primary.label)}</span></button>`;
      if (vm.link) h += `<button class="hx-link" data-act="${vm.link.id}">${ms('help')}<span>${esc(vm.link.label)}</span></button>`;
      return h ? `<div class="hx-actions" data-sw>${h}</div>` : '';
    }
    phoneRow(vm) {
      if (!vm.phone) return '';
      return `<div class="hx-phone" data-sw><img class="hx-flag" src="${vm.phone.flag}" alt="" width="28" height="28" style="width:28px;height:28px"><div class="t"><small>${esc(this.t('phone_label'))}</small><b>${esc(vm.phone.number)}</b></div><button class="hx-iconbtn" data-act="copy" aria-label="${esc(this.t('copy'))} ${esc(vm.phone.number)}">${ms('content_copy')}</button></div>`;
    }
    warnRow(vm) { return vm.warn ? `<div class="hx-warn" data-sw role="note">${ms('warning')}<span>${esc(vm.warn)}</span></div>` : ''; }
    upNext(vm) {
      if (!vm.upcoming) return '';
      return `<button class="hx-upnext" data-act="upcoming" data-sw><img class="hx-flag" src="${vm.upcoming.flag}" alt="" style="width:40px;height:40px"><span class="t"><small>${esc(this.t('upcoming_trip'))} · ${esc(this.t('st_pending'))}</small><b>${esc(vm.upcoming.title)}</b><small>${esc(vm.upcoming.sub)}</small></span>${ms('chevron_right')}</button>`;
    }
    offlineRow(vm) {
      if (!vm.offline) return '';
      return `<div class="hx-warn" style="background:var(--bg-secondary);color:var(--text-primary)" role="status" data-sw>${ms('cloud_off')}<span><b>${esc(this.t('offline_t'))}</b><br>${esc(this.t('offline_c'))}</span></div>`;
    }
    quick(vm, variant) {
      if (!vm.quick.length) return '';
      if (variant === 'square') return `<div class="sq" data-r="quick" data-a>${vm.quick.map(q => `<button data-act="${q.id}">${ms(q.icon)}<span>${esc(q.label)}</span></button>`).join('')}</div>`;
      if (variant === 'pills') return `<div class="pills" data-r="quick" data-a>${vm.quick.map((q, i) => `<button class="${i === 0 && vm.phase === 'pending' ? 'first' : ''}" data-act="${q.id}">${ms(q.icon)}<span>${esc(q.label)}</span></button>`).join('')}</div>`;
      return `<div class="hx-quick">${vm.quick.map((q, i) => `<button class="hx-q ${i === 0 && vm.phase === 'pending' ? 'first' : ''}" data-act="${q.id}"><span class="c">${ms(q.icon)}</span><span>${esc(q.label)}</span></button>`).join('')}</div>`;
    }
    searchBtn() { return `<button class="hx-search" data-act="search" data-search>${ms('search')}<span>${esc(this.t('where'))}</span></button>`; }
    chips() {
      return `<div class="hx-chips">${HR.FIX.featured.map(f => `<button class="hx-chip" data-act="dest:${esc(f.name)}"><img class="hx-flag" src="${f.region ? 'main/assets/region-europe.png' : HR.FLAG(f.code)}" alt="">${esc(HR.dn(f.name))}</button>`).join('')}<button class="hx-chip" data-act="search">${ms('travel_explore')}${esc(this.t('more_dest'))}</button></div>`;
    }
    plansTiles() {
      return `<div class="hx-plans"><button class="hx-plan unl" data-act="plans"><img src="${HR.PLAN_ART.unlimited}" alt=""><b>${esc(this.t('plan_unl'))}</b><span>${esc(this.t('unl_meta'))}</span></button><button class="hx-plan lit" data-act="plans"><img src="${HR.PLAN_ART.light}" alt=""><b>${esc(this.t('plan_light'))}</b><span>${esc(this.t('light_meta'))}</span></button></div>`;
    }
    bento(vm) {
      const t = this.t.bind(this);
      if (vm.anon) return `<div class="hx-bento"><button class="hx-tile ao wide" data-act="alwayson" style="min-height:120px"><span><b>${esc(t('ao_t'))}</b><p>${esc(t('ao_anon'))}</p></span><span class="hx-tag free">${esc(t('st_free'))}</span></button></div>`;
      return `<div class="hx-bento">
        <button class="hx-tile big" data-act="referral"><span><b>${esc(t('refer_t'))}</b><p style="margin-top:6px">${esc(t('refer_c'))}</p></span><img src="main/assets/coins-stack.png" alt=""></button>
        <button class="hx-tile coins" data-act="tab:holacoins"><span class="n"><i aria-hidden="true"></i>${HR.FIX.coins}</span><p>${esc(t('coins_t'))} · ${esc(t('c_level', { tier: HR.FIX.tier }))}</p></button>
        <button class="hx-tile ao" data-act="alwayson"><span class="hx-tag free">${esc(t('st_free'))}</span><b>${esc(t('ao_t'))}</b><p>${esc(t('ao_c'))}</p></button>
      </div>`;
    }
    discovery(vm) {
      const t = this.t.bind(this), any = vm.kind !== 'none';
      return `<section class="hr-sec" data-r="dest" data-a><h2 class="hr-h">${esc(any ? t('add_dest') : t('discover'))}</h2>${any ? this.searchBtn() : ''}${this.chips()}${this.plansTiles()}</section>`;
    }
    benefitsSec(vm) { return `<section class="hr-sec" data-r="benefits" data-a><h2 class="hr-h">${esc(this.t('included'))}</h2>${this.bento(vm)}</section>`; }

    /* ----- FINAL ----- */
    hFinal(vm) {
      const t = this.t.bind(this), F = HR.FIX;
      const head = `<div class="f-head" data-a>
          <button class="f-av" data-act="profile" aria-label="${esc(t('profile'))}">${vm.anon ? ms('person') : esc(F.name[0])}</button>
          <div class="f-who"><b>${esc(vm.greeting)}</b>${vm.status ? `<small class="${vm.status.tone}">${ms(vm.status.icon)}${esc(vm.context)}</small>` : `<small>${esc(t('where'))}</small>`}</div>
          <div class="f-caps">${vm.anon ? '' : `<button data-act="notifications" aria-label="${esc(t('notifications'))}${vm.unread ? ', ' + esc(t('unread')) : ''}">${ms('notifications')}${vm.unread ? '<i class="dot"></i>' : ''}</button><span class="sep" aria-hidden="true"></span>`}<button data-act="support" aria-label="${esc(t('support'))}">${ms('support_agent')}</button></div>
        </div>`;
      let stage;
      if (vm.kind === 'none') {
        stage = `<div class="f-empty" data-a><img src="main/ds/assets/illustrations/connectivity/girl-shopping-phone.svg" alt=""><h2>${esc(vm.headline)}</h2><p>${esc(vm.lines[0])}</p>${this.searchBtn()}</div>`;
      } else {
        stage = `<button class="f-ringbtn" data-act="details" data-a aria-label="${esc(orbLabel(vm))}. ${esc(t('details'))}">${HR.ring(vm, { uid: this.uid })}</button>
          <div class="f-tags" data-sw>${vm.status ? `<span class="hx-tag ${vm.status.tone}">${ms(vm.status.icon)}${esc(vm.status.label)}</span>` : ''}${vm.free ? `<span class="hx-tag free">${esc(t('st_free'))}</span>` : ''}</div>
          <div class="f-body" data-a>${this.offlineRow(vm)}${vm.strip ? `<div class="hx-strip" data-sw>${esc(vm.strip)}</div>` : ''}${this.warnRow(vm)}${this.cta(vm)}</div>
          ${vm.quick.length ? `<div class="f-quick" data-r="quick" data-a>${this.quick(vm)}</div>` : ''}`;
      }
      const tiles = [];
      if (vm.phone) tiles.push(`<button class="f-tile" data-act="copy" data-a><span class="k">${ms('call')}${esc(t('phone_label'))}</span><b>${esc(vm.phone.number)}</b><span class="s">${ms('content_copy')}${esc(t('copy'))}</span></button>`);
      if (vm.upcoming) tiles.push(`<button class="f-tile" data-act="upcoming" data-a><span class="k">${ms('luggage')}${esc(t('upcoming_trip'))}</span><b><img class="hx-flag" src="${vm.upcoming.flag}" alt="" style="width:22px;height:22px;display:inline-block;vertical-align:-4px;margin-right:6px">${esc(vm.upcoming.title)}</b><span class="s">${esc(vm.upcoming.sub)}</span></button>`);
      if (vm.kind === 'plan' && !vm.phone && vm.phase !== 'pending') tiles.push(`<button class="f-tile" data-act="plan" data-a><span class="k">${ms('autorenew')}${esc(t('d_renewal'))}</span><b>${esc(HR.fmtDate(F.renew))}</b><span class="s">${esc(t('plan_monthly'))}</span></button>`);

      return `<section class="f-stage" data-r="hero"><div class="dots"></div><div data-r="top">${head}</div>${stage}</section>
        ${tiles.length ? `<div class="f-tiles" style="${tiles.length === 1 ? 'grid-template-columns:1fr' : ''}">${tiles.slice(0, 2).join('')}</div>` : ''}
        ${this.discovery(vm)}
        ${this.benefitsSec(vm)}`;
    }
    cHead(vm) {
      const sub = vm.status ? `<small class="${vm.status.tone}">${ms(vm.status.icon)}${esc(vm.status.label)}${vm.headline ? ' · ' + esc(vm.headline) : ''}</small>` : `<small>${esc(vm.greeting)}</small>`;
      const orb = vm.kind !== 'none' ? HR.orb(vm, { size: 36, sw: 9, uid: this.uid + 'c', static: true }) : '';
      if (this.o.concept === 'final') return `<div class="chead" inert><button class="who" data-act="top">${orb}<span style="min-width:0"><b>${esc(vm.kind !== 'none' ? vm.title : vm.greeting)}</b>${sub}</span></button><div class="f-caps">${vm.anon ? '' : `<button data-act="notifications" aria-label="${esc(this.t('notifications'))}">${ms('notifications')}</button><span class="sep" aria-hidden="true"></span>`}<button data-act="support" aria-label="${esc(this.t('support'))}">${ms('support_agent')}</button></div></div>`;
      return `<div class="chead" inert><button class="who" data-act="${vm.kind !== 'none' ? 'top' : 'search'}">${orb}<span style="min-width:0"><b>${esc(vm.kind !== 'none' ? vm.title : vm.greeting)}</b>${sub}</span></button>${this.headerBtns(vm)}</div>`;
    }

    /* ----- A · FLUID ----- */
    hFluid(vm) {
      const t = this.t.bind(this);
      const hero = vm.kind === 'none'
        ? `<div class="fl-hero" data-r="hero" data-sw><div class="big" style="font-size:32px">${esc(vm.headline)}</div><div class="ln" style="max-width:300px">${esc(vm.lines[0])}</div></div><div class="fl-cta">${this.searchBtn()}</div>`
        : `<button class="fl-hero" data-r="hero" data-act="details" aria-label="${esc(orbLabel(vm))}">
            ${HR.orb(vm, { size: 148, onBand: true, uid: this.uid + 'f', fromPct: this.lastPct })}
            <span class="ttl" data-sw>${esc(vm.title)}${vm.free ? ' · ' + esc(t('st_free')) : ''}</span>
            <span class="big" data-sw>${esc(vm.headline)}</span>
            <span class="ln" data-sw>${esc(vm.lines.join(' · '))}</span>
            ${vm.status ? `<span class="stat ${vm.status.tone}" data-sw>${ms(vm.status.icon)}${esc(vm.status.label)}</span>` : ''}
          </button>
          ${vm.primary || vm.link ? `<div class="fl-cta">${this.cta(vm, vm.primary && vm.primary.variant === 'brand' ? 'white' : '')}</div>` : ''}`;
      return `
        <div class="band" data-r="top">
          <div class="dots"></div>
          <div class="greet" data-a><div><h1>${esc(vm.greeting)}</h1></div>${this.headerBtns(vm)}</div>
          <div data-a>${hero}</div>
          ${vm.quick.length ? `<div class="fl-q" data-r="quick" data-a>${this.quick(vm)}</div>` : ''}
          <div style="height:22px"></div>
        </div>
        <div class="fl-sheet">
          ${vm.offline ? `<div style="margin:18px 16px 0">${this.offlineRow(vm)}</div>` : ''}
          ${vm.strip ? `<div style="margin:18px 16px 0">${`<div class="hx-strip" style="margin:0" data-sw>${esc(vm.strip)}</div>`}</div>` : ''}
          ${this.warnRow(vm)}${this.phoneRow(vm)}${this.upNext(vm)}
          ${this.discovery(vm)}${this.benefitsSec(vm)}
        </div>`;
    }

    /* ----- B · MODULAR ----- */
    hModular(vm) {
      const t = this.t.bind(this), F = HR.FIX;
      const head = `<div class="mo-head" data-r="top"><span class="av" aria-hidden="true">${esc(vm.anon ? 'H' : F.name[0])}</span><span class="t"><b>${esc(vm.greeting)}</b><small>${vm.status ? esc(vm.context) : esc(t('where'))}</small></span>${this.headerBtns(vm).replace('class="acts"', 'class="acts" style="display:flex;gap:8px"')}</div>`;
      let main;
      if (vm.kind === 'none') {
        main = `<div class="w main x2" data-r="hero" data-a><div class="big">${esc(vm.headline)}</div><div class="ttl">${esc(vm.lines[0])}</div>${this.searchBtn()}</div>`;
      } else {
        const m = vm.metric || {};
        const bar = m.type === 'days' ? `<div class="bar" aria-hidden="true">${Array.from({ length: m.total }, (_, i) => `<i class="${i < m.used ? 'on' : ''}"></i>`).join('')}</div>` : '';
        main = `<div class="w main x2" data-r="hero" data-a>
          <button class="row" data-act="details" aria-label="${esc(orbLabel(vm))}">${HR.orb(vm, { size: 84, uid: this.uid + 'm', fromPct: this.lastPct })}
            <span class="t" data-sw>${vm.status ? `<span class="hx-tag ${vm.status.tone}">${ms(vm.status.icon)}${esc(vm.status.label)}</span>` : ''}<span class="big">${esc(vm.headline)}</span><span class="ttl">${esc(vm.title)}${vm.free ? ' · ' + esc(t('st_free')) : ''}</span></span></button>
          ${bar}${this.offlineRow(vm)}${vm.strip ? `<div class="hx-strip" style="margin:0" data-sw>${esc(vm.strip)}</div>` : ''}${vm.warn ? this.warnRow(vm).replace('hx-warn', 'hx-warn" style="margin:0') : ''}${this.cta(vm).replace('hx-actions', 'hx-actions" style="margin:0')}
        </div>`;
      }
      const small = [];
      if (vm.kind === 'trip') small.push({ k: t('d_validity'), i: 'event', v: t('days_total', { n: F.trip.days }), s: t('d_coverage') + ': ' + vm.title, act: 'details' });
      if (vm.kind === 'plan') small.push({ k: t('d_renewal'), i: 'autorenew', v: HR.fmtDate(F.renew), s: vm.phase === 'cancelled' ? t('st_cancelled', { date: HR.fmtDate(F.renew) }) : t('plan_monthly'), act: 'plan' });
      if (vm.kind === 'ao') small.push({ k: t('d_renewal'), i: 'autorenew', v: '30', s: t('resets'), act: 'alwayson' });
      if (vm.phone) small.push({ k: t('phone_label'), i: 'call', v: vm.phone.number.replace('+1 ', '+1 '), s: t('copy'), act: 'copy' });
      if (vm.upcoming) small.push({ k: t('upcoming_trip'), i: 'luggage', v: vm.upcoming.title, s: vm.upcoming.sub, act: 'upcoming' });
      small.push({ k: t('q_help'), i: 'tips_and_updates', v: t('q_tips'), s: t('l_tips'), act: 'tips' });
      const smalls = small.slice(0, 2).map(w => `<button class="w" data-act="${w.act}" data-a><span class="k">${ms(w.i)}${esc(w.k)}</span><span class="v" data-sw>${esc(w.v)}<small>${esc(w.s)}</small></span></button>`).join('');
      return `${head}<div class="grid">${main}${smalls}</div>${this.quick(vm, 'square')}
        <section class="hr-sec" data-r="dest" data-a><h2 class="hr-h">${esc(vm.kind !== 'none' ? t('add_dest') : t('discover'))}</h2>${vm.kind !== 'none' ? this.searchBtn() : ''}
          <div class="mo-flags">${F.featured.map(f => `<button data-act="dest:${esc(f.name)}"><img class="hx-flag" src="${f.region ? 'main/assets/region-europe.png' : HR.FLAG(f.code)}" alt="">${esc(HR.dn(f.name))}</button>`).join('')}</div>${this.plansTiles()}</section>
        ${this.benefitsSec(vm)}`;
    }

    /* ----- C · HORIZON ----- */
    hHorizon(vm) {
      const t = this.t.bind(this), F = HR.FIX;
      const isTrip = vm.kind === 'trip';
      const map = `<div class="hz-map" aria-hidden="true"><svg viewBox="0 0 390 150" preserveAspectRatio="none">
          ${vm.kind !== 'none' ? `<path class="rt ghost" d="M40 128 C 140 20, 260 10, ${isTrip ? 300 : 350} ${isTrip ? 70 : 60}"/>` : ''}
          ${isTrip && vm.phase !== 'pending' ? `<path class="rt" d="M40 128 C 140 20, 260 10, 300 70" style="stroke-dasharray:420;stroke-dashoffset:${vm.phase === 'ready' ? 300 : 0};transition:stroke-dashoffset 1.2s cubic-bezier(.22,.8,.25,1)"/>` : ''}
          ${vm.kind !== 'none' ? '<circle cx="40" cy="128" r="5" fill="var(--color-neutral-600)"/>' : ''}</svg>
          ${isTrip ? `<span class="hz-pin" style="left:${300 / 390 * 100}%;top:${70 / 150 * 100}%"><span>${esc(vm.code)}</span><img class="hx-flag" src="${vm.flag}" alt=""><i></i></span>` : vm.kind !== 'none' ? `<span class="hz-pin" style="left:${350 / 390 * 100}%;top:${60 / 150 * 100}%"><img class="hx-flag" src="main/assets/region-global.png" alt=""><i></i></span>` : ''}
        </div>`;
      let ticket = '';
      if (vm.kind === 'none') {
        ticket = `<div class="ticket" data-r="hero" data-a style="--cut:-40px"><div class="tk-a" style="display:grid"><div class="big" style="font-size:24px;font-weight:700">${esc(vm.headline)}</div><div class="ln" style="font-size:14.5px;color:var(--text-secondary)">${esc(vm.lines[0])}</div>${this.searchBtn()}</div></div>`;
      } else {
        const m = vm.metric || {};
        const days = m.type === 'days' ? `<div class="days" aria-hidden="true">${Array.from({ length: m.total }, (_, i) => { const st = i < m.used - (vm.phase === 'pending' ? 0 : 1) ? 'done' : (i === m.used - 1 ? 'now' : ''); return (i ? `<span class="l ${i < m.used ? 'done' : ''}"></span>` : '') + `<span class="d ${st}">${i + 1}</span>`; }).join('')}</div>` : '';
        ticket = `<div class="ticket" data-r="hero" data-a>
          <button class="tk-a" data-act="details" aria-label="${esc(orbLabel(vm))}">
            ${isTrip ? `<span class="code" aria-hidden="true">${esc(vm.code)}</span>` : HR.orb(vm, { size: 76, uid: this.uid + 'z', fromPct: this.lastPct })}
            <span class="t" data-sw><span class="ttl">${esc(vm.title)}</span><span class="ln">${esc(vm.sub)}</span>${vm.status ? `<span class="hx-tag ${vm.status.tone}">${ms(vm.status.icon)}${esc(vm.status.label)}</span>` : ''}</span>
            ${isTrip ? HR.orb(vm, { size: 64, sw: 8, uid: this.uid + 'z' }) : ''}
          </button>
          <div class="tk-b">${days}<div class="big" data-sw>${esc(vm.headline)}</div><div class="sub" data-sw>${esc(vm.lines.join(' · '))}</div>
            ${this.offlineRow(vm)}${vm.strip ? `<div class="hx-strip" data-sw>${esc(vm.strip)}</div>` : ''}${this.warnRow(vm)}${this.phoneRow(vm)}${this.cta(vm)}</div>
        </div>`;
      }
      const pcs = F.featured.map(f => `<button class="pc" data-act="dest:${esc(f.name)}">${f.region ? `<img class="g" src="main/assets/region-europe.png" alt="">` : `<img class="f hx-flag" src="${HR.FLAG(f.code)}" alt="">`}<b>${esc(HR.dn(f.name))}</b></button>`).join('');
      return `<div class="hz-sky" data-r="top"><div class="dots"></div><div class="greet" data-a><div><h1>${esc(vm.greeting)}</h1></div>${this.headerBtns(vm)}</div>${map}</div>
        ${ticket}${vm.upcoming ? `<div class="hr-pad">${this.upNext(vm)}</div>` : ''}${this.quick(vm, 'pills')}
        <section class="hr-sec" data-r="dest" data-a><h2 class="hr-h">${esc(vm.kind !== 'none' ? t('add_dest') : t('discover'))}</h2>${vm.kind !== 'none' ? this.searchBtn() : ''}<div class="cards" style="margin-top:12px">${pcs}</div>${this.plansTiles()}</section>
        <section class="hr-sec" data-r="benefits" data-a><h2 class="hr-h">${esc(t('included'))}</h2><div class="list">
          ${vm.anon ? '' : `<button class="li" data-act="referral" style="background:var(--gradient-roaming)"><img src="main/assets/refer-friends.png" alt=""><span class="t"><b>${esc(t('refer_t'))}</b><small>${esc(t('refer_c'))}</small></span>${ms('chevron_right')}</button>`}
          <button class="li" data-act="alwayson" style="background:var(--bg-accent-baby-blue-medium)"><img src="main/assets/plans/always-on.svg" alt=""><span class="t"><b>${esc(t('ao_t'))}</b><small>${esc(vm.anon ? t('ao_anon') : t('ao_c'))}</small></span>${ms('chevron_right')}</button>
          ${vm.anon ? '' : `<button class="li" data-act="tab:holacoins" style="background:var(--color-yellow-300)"><img src="main/assets/coins-stack.png" alt=""><span class="t"><b>${HR.FIX.coins} ${esc(t('coins_t'))}</b><small>${esc(t('c_level', { tier: HR.FIX.tier }))}</small></span>${ms('chevron_right')}</button>`}
        </div></section>`;
    }

    /* ----- navigation bar per concept ----- */
    renderNav() {
      const c = this.o.concept, t = this.t.bind(this);
      const tabs = [['home', 'home', t('tab_home')], ['purchases', 'shopping_bag', t('tab_purchases')], ['holacoins', 'coin', t('tab_coins')], ['numbers', 'dialpad', t('tab_numbers')], ['kit', 'luggage', t('tab_kit')]];
      const ic = (i) => i === 'coin' ? '<span class="coin" aria-hidden="true"></span>' : ms(i);
      const btns = tabs.map(([k, i, l]) => `<button class="tab" data-tab="${k}" ${this.tab === k ? 'aria-current="page"' : ''} aria-label="${esc(l)}">${ic(i)}<span class="lbl" aria-hidden="true">${esc(l)}</span></button>`).join('');
      const slot = this.root.querySelector('.nav-slot');
      this.root.querySelectorAll('.nx-wash').forEach(w => w.remove());
      if (c === 'next') { slot.outerHTML = this.nxNav(); this.nav = this.root.querySelector('.nav-slot'); this.ind = null; requestAnimationFrame(() => this.nxLens(true)); return; }
      const cls = c === 'modular' ? 'dock' : c === 'horizon' ? 'navbar' : 'tabbar';
      const extra = c === 'horizon' ? '<span class="ind" aria-hidden="true"></span>' : c === 'modular' ? '' : '<span class="blob" aria-hidden="true"></span>';
      slot.outerHTML = `<nav class="nav-slot ${cls}" data-r="tabbar" aria-label="${esc(t('nav'))}">${extra}${btns}</nav>`;
      this.nav = this.root.querySelector('.nav-slot');
      this.ind = this.nav.querySelector('.blob, .ind');
      requestAnimationFrame(() => this.moveInd(true));
    }
    moveInd(instant) {
      if (!this.ind || !this.nav) return;
      const b = this.nav.querySelector(`[data-tab="${this.tab}"]`); if (!b) return;
      const isLine = this.ind.classList.contains('ind');
      const tx = b.offsetLeft + (isLine ? b.offsetWidth * .3 : 0), w = isLine ? b.offsetWidth * .4 : b.offsetWidth;
      const from = this._indX == null ? tx : this._indX;
      this.ind.style.width = w + 'px';
      if (this._indStop) this._indStop();
      if (instant || this.reduced) { this.ind.style.transform = `translateX(${tx}px)`; this._indX = tx; return; }
      // springy but critically damped enough to settle without visible bounce
      this._indStop = HR.spring(from, tx, { stiffness: 520, damping: 46, onUpdate: x => { this._indX = x; this.ind.style.transform = `translateX(${x}px)`; } });
    }
    goTab(k, silent) {
      if (k === this.tab && !silent) { if (k === 'home') this.smoothTop(); return; }
      this.closeSheet(true); this.closeSearch(true); this.closeBridge(true);
      const prev = this.tab; this.tab = k;
      this.root.querySelectorAll('.hr-screen').forEach(s => { s.hidden = s.dataset.screen !== k; });
      this.nav.querySelectorAll('[data-tab]').forEach(b => { if (b.dataset.tab === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      if (this.o.concept === 'next') this.nxLens(!!silent); else this.moveInd(!!silent);
      const scr = this.root.querySelector(`.hr-screen[data-screen="${k}"]`);
      if (!silent && !this.reduced && prev !== k) {
        const order = this.o.concept === 'next' ? ['home', 'purchases', 'numbers', 'kit', 'holacoins', 'profile'] : ['home', 'purchases', 'holacoins', 'numbers', 'kit', 'profile'], dir = order.indexOf(k) > order.indexOf(prev) ? 1 : -1;
        scr.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,0,0,1)' });
      }
      this.root.classList.toggle('scrolled', false);
      this.root.dataset.sb = k === 'home' && this.o.concept === 'fluid' ? 'light' : 'dark';
      if (this.o.concept === 'next') { this.root.classList.toggle('off-home', k !== 'home'); this.root.classList.remove('nav-compact'); }
      if (k === 'home') this.onScroll();
      this.emit({ type: 'tab', tab: k });
    }
    smoothTop() { this.scrollEl.scrollTo({ top: 0, behavior: this.reduced ? 'auto' : 'smooth' }); }

    /* ----- tab screens ----- */
    renderTabs() {
      const t = this.t.bind(this), vm = this.vm(), F = HR.FIX;
      const P = this.root.querySelector('[data-screen="purchases"] .hr-scroll');
      const cur = vm.kind !== 'none' ? `<div class="list-card" style="margin-bottom:22px"><button class="lrow" data-act="details">${vm.flag ? `<img class="hx-flag" src="${vm.flag}" alt="" style="width:40px;height:40px">` : `<img src="${vm.art}" alt="" style="width:40px;height:40px">`}<span class="t">${esc(vm.title)}<small>${esc(vm.sub)}</small></span>${vm.status ? `<span class="hx-tag ${vm.status.tone}">${ms(vm.status.icon)}${esc(vm.status.label)}</span>` : ''}</button></div>` : '';
      P.innerHTML = `<div class="pg-h"><h1>${esc(t('p_title'))}</h1></div><div class="hr-pad">` + (vm.anon
        ? `<div class="empty-st"><img src="main/ds/assets/illustrations/things/empty-box.svg" alt=""><b>${esc(t('p_login'))}</b><button class="hx-btn brand" data-act="login">${esc(t('login'))}</button></div>`
        : vm.kind === 'none' ? `<div class="empty-st"><img src="main/ds/assets/illustrations/things/empty-box.svg" alt=""><b>${esc(t('p_empty'))}</b><p>${esc(t('no_esim_c'))}</p>${this.searchBtn()}</div>`
          : `<h2 class="hr-h">${esc(t('p_my'))}</h2>${cur}<h2 class="hr-h">${esc(t('p_history'))}</h2><div class="list-card">${F.history.map(h => `<button class="lrow" data-act="bridge:purchases"><img class="hx-flag" src="${HR.FLAG(h.code)}" alt="" style="width:40px;height:40px"><span class="t">${esc(HR.dn(h.dest))} · ${esc(t('days_total', { n: h.days }))}<small>${esc(HR.fmtDate(h.date))}</small></span><span class="hx-tag" style="background:var(--bg-secondary)">${esc(h.status === 'used' ? t('p_used') : t('p_expired'))}</span></button>`).join('')}</div>`) + '</div>';
      const C = this.root.querySelector('[data-screen="holacoins"] .hr-scroll');
      C.innerHTML = `<div class="pg-h"><h1>${esc(t('c_title'))}</h1></div>` + (vm.anon
        ? `<div class="empty-st"><img src="main/assets/coins-stack.png" alt=""><b>${esc(t('c_how'))}</b><p>${esc(t('pr_guest'))}</p><button class="hx-btn brand" data-act="login">${esc(t('login'))}</button></div>`
        : `<div class="coins-hero"><small>${esc(t('c_balance'))}</small><div class="n"><i aria-hidden="true"></i>${F.coins}</div><b>${esc(t('c_level', { tier: F.tier }))}</b><small>${esc(t('c_points', { a: F.points, b: F.nextPoints }))}</small><div class="pb"></div></div>
           <div class="hr-sec"><div class="list-card"><button class="lrow" data-act="referral">${ms('group_add')}<span class="t">${esc(t('c_refer'))}<small>${esc(t('refer_c'))}</small></span>${ms('chevron_right', 'ch')}</button><button class="lrow" data-act="bridge:coinsHistory">${ms('history')}<span class="t">${esc(t('c_history'))}</span>${ms('chevron_right', 'ch')}</button><button class="lrow" data-act="bridge:rewardsFaq">${ms('help')}<span class="t">${esc(t('c_how'))}</span>${ms('chevron_right', 'ch')}</button></div></div>`);
      const R = this.root.querySelector('[data-screen="profile"] .hr-scroll');
      const rows = [['person', 'pr_info', 'personalInfo'], ['settings', 'pr_settings', 'settings'], ['translate', 'pr_lang', 'language'], ['support_agent', 'support', 'support'], ['logout', 'pr_logout', 'profile']];
      this.renderNumbers(vm); this.renderKit(vm);
      R.innerHTML = `<div class="pg-h"><button class="hx-iconbtn" data-act="back" aria-label="${esc(t('back'))}" style="margin:-6px 0 6px -10px">${ms('arrow_back')}</button><h1>${esc(t('pr_title'))}</h1></div><div class="hr-pad">` + (vm.anon
        ? `<div class="empty-st"><img src="main/ds/assets/illustrations/actions/man-walking-backpack.svg" alt=""><p>${esc(t('pr_guest'))}</p><button class="hx-btn brand" data-act="login">${esc(t('login'))}</button></div>`
        : `<div class="list-card" style="margin-bottom:16px"><div class="lrow"><span class="ms" aria-hidden="true" style="background:var(--color-magenta-500);color:#fff;font-family:var(--font-sans);font-weight:700;font-size:18px">L</span><span class="t"><b>Lucas Martinez</b><small>lucas.martinez@gmail.com</small></span></div></div><div class="list-card">${rows.map(([i, k, s]) => `<button class="lrow" data-act="bridge:${s}">${ms(i)}<span class="t">${esc(t(k))}</span>${ms('chevron_right', 'ch')}</button>`).join('')}</div>`) + '</div>';
    }

    renderNumbers(vm) {
      const t = this.t.bind(this), L = HR.KIT[this.o.lang] || HR.KIT.en, F = HR.FIX;
      const N = this.root.querySelector('[data-screen="numbers"] .hr-scroll');
      const d = HR.stateById(this.o.state).d, unl = d.kind === 'plan' && d.plan === 'unlimited';
      let mine;
      if (vm.phone) mine = `<div class="num-card"><span class="k">${esc(L.yours)}</span><div class="n"><img class="hx-flag" src="${vm.phone.flag}" alt="" style="width:32px;height:32px">${esc(vm.phone.number)}</div><span class="s">${esc(L.inc)}</span><div class="r"><button class="hx-btn ghost" data-act="copy">${ms('content_copy')}${esc(t('copy'))}</button><button class="hx-btn ghost" data-act="bridge:notifications">${ms('sms')}${esc(L.sms)}</button></div></div>`;
      else if (unl && vm.phase !== 'pending') mine = `<div class="num-card"><span class="k">${esc(L.yours)}</span><div class="n" style="font-size:20px">${esc(L.ready)}</div><span class="s">${esc(L.inc)}</span><button class="hx-btn brand" data-act="phone">${ms('phone_in_talk')}${esc(t('a_phone'))}</button></div>`;
      else mine = `<div class="num-card"><span class="k">${esc(L.yours)}</span><div class="n" style="font-size:20px">${esc(L.none)}</div><span class="s">${esc(L.noneC)}</span><button class="hx-btn ghost" data-act="plans">${ms('event_repeat')}${esc(t('q_plans'))}</button></div>`;
      N.innerHTML = `<div class="pg-h"><h1>${esc(t('tab_numbers'))}</h1></div><div class="hr-pad">${mine}
        <h2 class="hr-h" style="margin-top:26px">${esc(L.explore)}</h2>
        <button class="lab-card" data-act="lab:pn"><span class="lt">${esc(t('lab'))} · PN-01</span><b>${esc(L.pn[0])}</b><p>${esc(L.pn[1])}</p>${ms('arrow_forward')}</button></div>`;
    }
    renderKit(vm) {
      const t = this.t.bind(this), L = HR.KIT[this.o.lang] || HR.KIT.en;
      const K = this.root.querySelector('[data-screen="kit"] .hr-scroll');
      const prod = `<div class="list-card"><button class="lrow" data-act="tips">${ms('tips_and_updates')}<span class="t">${esc(t('tips_t'))}</span>${ms('chevron_right', 'ch')}</button><button class="lrow" data-act="bridge:howItWorks">${ms('help')}<span class="t">${esc(L.how)}</span>${ms('chevron_right', 'ch')}</button><button class="lrow" data-act="alwayson">${ms('all_inclusive')}<span class="t">${esc(t('ao_t'))}</span><span class="hx-tag free">${esc(t('st_free'))}</span></button></div>`;
      K.innerHTML = `<div class="pg-h"><h1>${esc(t('tab_kit'))}</h1><p style="margin:6px 0 0;color:var(--text-secondary)">${esc(L.kitC)}</p></div><div class="hr-pad">${prod}
        <h2 class="hr-h" style="margin-top:26px">${esc(L.explore)}</h2><div class="kit-grid">
        ${L.items.map(([id, code, ic, ti, de, tag]) => `<button class="kit" data-act="lab:${id}"><span class="ic">${ms(ic)}</span><b>${esc(ti)}</b><p>${esc(de)}</p><span class="lt">${esc(tag || t('lab'))} · ${code}</span></button>`).join('')}</div></div>`;
    }
    openLab(id) {
      const L = HR.KIT[this.o.lang] || HR.KIT.en, t = this.t.bind(this);
      const it = id === 'pn' ? ['pn', 'PN-01', 'dialpad', L.pn[0], L.pn[1]] : L.items.find(x => x[0] === id);
      if (!it) return;
      this.sheet(`<div style="display:flex;gap:14px;align-items:center"><span class="ms" aria-hidden="true" style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:var(--color-magenta-100);color:var(--color-magenta-600);font-size:28px">${it[2]}</span><h2 style="margin:0">${esc(it[3])}</h2></div>
        <p style="margin-top:14px">${esc(it[4])}</p><span class="hx-tag warn">${ms('science')}${esc(it[5] || t('lab'))} · ${it[1]} · ${esc(t('notprod'))}</span>
        <div style="margin-top:18px"><button class="hx-btn ghost" data-act="close">${esc(t('close'))}</button></div>`, { label: it[3] });
    }

    /* ---------------- interactions ---------------- */
    bind() {
      const r = this.root;
      r.addEventListener('click', e => {
        const tb = e.target.closest('[data-tab]'); if (tb && r.contains(tb)) { this.goTab(tb.dataset.tab); return; }
        const a = e.target.closest('[data-act]'); if (!a || !r.contains(a)) return;
        this.act(a.dataset.act, a);
      });
      this.scrollEl.addEventListener('scroll', () => this.onScroll(), { passive: true });
    }
    onScroll() {
      if (this.tab !== 'home') return;
      const y = this.scrollEl.scrollTop, c = this.o.concept;
      if (c === 'next') { this.nxScroll(y); this.emit({ type: 'scroll', top: y, max: this.scrollEl.scrollHeight - this.scrollEl.clientHeight }); return; }
      const lim = c === 'fluid' ? 330 : c === 'horizon' ? 200 : 230;
      const sc = c !== 'modular' && y > lim;
      this.root.classList.toggle('scrolled', sc);
      const ch = this.root.querySelector('.chead'); if (ch) ch.inert = !sc;
      if (c === 'fluid') this.root.dataset.sb = sc ? 'dark' : 'light';
      if (c === 'final') { const r = this.scrollEl.querySelector('.f-ringbtn'); if (r) { const k = Math.min(1, y / 260); r.style.transform = `translateY(${y * .25}px) scale(${1 - k * .18})`; r.style.opacity = String(1 - k * .9); } }
      const dy = y - (this._lastY || 0);
      if ((c === 'final' || c === 'fluid') && Math.abs(dy) > 4) this.root.classList.toggle('tb-min', dy > 0 && y > 200);
      this._lastY = y;
      this.emit({ type: 'scroll', top: y, max: this.scrollEl.scrollHeight - this.scrollEl.clientHeight });
    }
    toast(msg) {
      const el = this.root.querySelector('.hr-toast');
      el.innerHTML = ms('check_circle') + `<span>${esc(msg)}</span>`;
      el.classList.add('on'); clearTimeout(this._tt); this._tt = setTimeout(() => el.classList.remove('on'), 2200);
    }
    act(id, el) {
      const vm = this.vm();
      if (id.startsWith('tab:')) return this.goTab(id.slice(4));
      if (id.startsWith('dest:')) return this.bridge('country', 'dest=' + encodeURIComponent(id.slice(5)));
      if (id.startsWith('bridge:')) return this.bridge(id.slice(7));
      if (id.startsWith('lab:')) return this.openLab(id.slice(4));
      switch (id) {
        case 'details': case 'top':
          if (id === 'top') { this.smoothTop(); return; }
          return this.openDetail(el);
        case 'search': case 'dest': case 'trip': return this.openSearch(el);
        case 'install': return vm.kind === 'trip' ? this.bridge('esimDetail') : this.bridge('esimInstall');
        case 'phone': if (vm.phone) return this.act('copy'); return this.bridge('planDetail');
        case 'copy': try { navigator.clipboard.writeText(HR.FIX.phone).catch(() => { }); } catch (x) { } return this.toast(this.t('copied'));
        case 'upgrade': case 'data': case 'plans': return this.bridge('plans');
        case 'renew': this.toast(this.t('renewed')); this.setState('plan-active'); this.emit({ type: 'state', id: 'plan-active' }); return;
        case 'plan': return this.bridge('planDetail');
        case 'tips': case 'help': return this.openTips();
        case 'support': return this.bridge('support');
        case 'notifications': return this.bridge('notifications');
        case 'referral': return this.bridge('referral');
        case 'alwayson': return this.openAO();
        case 'country': return this.bridge('country', 'dest=' + encodeURIComponent(HR.FIX.trip.dest));
        case 'upcoming': return this.bridge('esimDetail');
        case 'login': return this.bridge('login');
        case 'full': return this.bridge(vm.kind === 'trip' ? 'esimDetail' : 'planDetail');
        case 'tipsMore': return this.bridge('howItWorks');
        case 'close': return this.closeSheet();
        case 'profile': return this.goTab('profile');
        case 'back': return this.goTab('home');
      }
    }

    /* ---------------- modal helpers: inert background, focus trap, focus return ---------------- */
    modalOn(el) {
      this._ret = document.activeElement && this.root.contains(document.activeElement) ? document.activeElement : this._ret;
      this.root.querySelectorAll('.hr-screens, .nav-slot, .chead-slot').forEach(n => n.inert = true);
      el._trap = e => {
        if (e.key !== 'Tab') return;
        const f = [...el.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && x.offsetParent !== null);
        if (!f.length) return; const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      };
      el.addEventListener('keydown', el._trap);
    }
    modalOff() {
      if (this._sheet || this._search) return;
      this.root.querySelectorAll('.hr-screens, .nav-slot, .chead-slot').forEach(n => n.inert = false);
      const ch = this.root.querySelector('.chead'); if (ch) ch.inert = !this.root.classList.contains('scrolled');
      const r = this._ret; this._ret = null;
      if (r && r.isConnected) r.focus({ preventScroll: true });
    }

    /* ---------------- sheets (spring + drag to dismiss) ---------------- */
    killFly() { if (this._flyStop) this._flyStop(); this._flyStop = null; if (this._ghost) { this._ghost.remove(); this._ghost = null; } this.root.querySelectorAll('[data-orb]').forEach(o => o.style.visibility = ''); }
    sheet(html, opts) {
      opts = opts || {};
      this.closeSheet(true); this.killFly();
      const sh = document.createElement('div');
      sh.className = 'hr-sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
      if (opts.label) sh.setAttribute('aria-label', opts.label);
      sh.innerHTML = `<div class="grab" data-grab><i></i></div><div class="body">${html}</div>`;
      this.modalOn(sh);
      this.layer.appendChild(sh); this._sheet = sh;
      this.scrim.classList.add('on');
      sh.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a) { e.stopPropagation(); this.act(a.dataset.act, a); } });
      const H = sh.offsetHeight;
      let y = H * 1.05; sh.style.transform = `translateY(${y}px)`;
      const set = v => { y = v; sh.style.transform = `translateY(${v}px)`; this.scrim.style.opacity = String(Math.max(0, 1 - v / H)); };
      this._sheetStop = HR.spring(y, 0, { stiffness: 300, damping: 32, reduced: this.reduced, onUpdate: set });
      // drag
      let sy = 0, sv = 0, lt = 0, ly = 0, drag = false;
      const down = e => { if (!e.target.closest('[data-grab]') && sh.querySelector('.body').scrollTop > 0) return; drag = true; sy = e.clientY - y; ly = e.clientY; lt = performance.now(); this._sheetStop && this._sheetStop(); sh.setPointerCapture(e.pointerId); };
      const move = e => { if (!drag) return; const ny = Math.max(-20, e.clientY - sy); const now = performance.now(); sv = (e.clientY - ly) / Math.max(1, now - lt) * 1000; ly = e.clientY; lt = now; set(ny < 0 ? ny * .3 : ny); };
      const up = () => { if (!drag) return; drag = false; if (y > H * .3 || sv > 900) this.closeSheet(false, sv); else this._sheetStop = HR.spring(y, 0, { velocity: sv, stiffness: 380, damping: 34, reduced: this.reduced, onUpdate: set }); };
      sh.addEventListener('pointerdown', down); sh.addEventListener('pointermove', move); sh.addEventListener('pointerup', up); sh.addEventListener('pointercancel', up);
      this._sheetSet = set; this._sheetH = H;
      setTimeout(() => { const f = sh.querySelector('button, [tabindex]'); f && f.focus({ preventScroll: true }); }, 50);
      this._onKey = e => { if (e.key === 'Escape') this.closeSheet(); };
      window.addEventListener('keydown', this._onKey);
      return sh;
    }
    closeSheet(instant, v) {
      const sh = this._sheet; if (!sh) return;
      this._sheet = null; this._sheetStop && this._sheetStop();
      window.removeEventListener('keydown', this._onKey);
      const fin = () => { sh.remove(); this.scrim.classList.remove('on'); this.scrim.style.opacity = ''; if (this._ghostBack) this._ghostBack(); };
      setTimeout(() => this.modalOff(), 0);
      if (instant || this.reduced) { this.killFly(); fin(); return; }
      if (this._shared) this.sharedBack();
      const cur = new DOMMatrix(getComputedStyle(sh).transform).m42;
      const H = this._sheetH;
      HR.spring(cur, H * 1.05, { velocity: v || 0, stiffness: 340, damping: 36, onUpdate: x => { sh.style.transform = `translateY(${x}px)`; const o = Math.max(0, 1 - x / H); this.scrim.style.opacity = String(o); if (o < .05) { this.scrim.classList.remove('on'); sh.style.pointerEvents = 'none'; } }, onDone: fin });
    }
    openTips() {
      const t = this.t.bind(this);
      this.sheet(`<h2>${esc(t('tips_t'))}</h2>
        <div class="tip">${ms('sim_card_download')}<span>${esc(t('tip1'))}</span></div>
        <div class="tip">${ms('wifi')}<span>${esc(t('tip2'))}</span></div>
        <div class="tip">${ms('data_usage')}<span>${esc(t('tip3'))}</span></div>
        <div style="display:grid;gap:4px;margin-top:10px;justify-items:center"><button class="hx-btn brand" data-act="close">${esc(t('got_it'))}</button><button class="hx-link" data-act="tipsMore">${ms('open_in_new')}<span>${esc(t('tips_more'))}</span></button></div>`, { label: t('tips_t') });
    }
    openAO() {
      const t = this.t.bind(this);
      this.sheet(`<div style="display:flex;gap:16px;align-items:center"><img src="main/assets/plans/always-on.svg" alt="" style="width:64px;height:64px"><h2 style="margin:0">${esc(t('ao_sheet_t'))} <span class="hx-tag free" style="vertical-align:middle">${esc(t('st_free'))}</span></h2></div>
        <p style="margin-top:14px">${esc(t('ao_sheet_c'))}</p>
        <div style="display:grid;gap:4px;margin-top:10px;justify-items:center"><button class="hx-btn brand" data-act="close">${esc(t('got_it'))}</button><button class="hx-link" data-act="bridge:alwaysOnInfo">${ms('open_in_new')}<span>${esc(t('learn'))}</span></button></div>`, { label: t('ao_sheet_t') });
    }
    /* eSIM detail with a shared-element orb */
    openDetail(src) {
      const vm = this.vm(), t = this.t.bind(this);
      if (vm.kind === 'none') return this.openSearch();
      const rows = [];
      if (vm.status) rows.push([t('d_status'), vm.status.label]);
      if (vm.kind === 'trip') { rows.push([t('d_validity'), t('days_total', { n: HR.FIX.trip.days })]); rows.push([t('d_coverage'), vm.title]); rows.push([t('d_data'), t('unlimited')]); }
      if (vm.kind === 'plan') { rows.push([t('d_renewal'), vm.phase === 'cancelled' ? t('finishes', { date: HR.fmtDate(HR.FIX.renew) }) : t('renews', { date: HR.fmtDate(HR.FIX.renew) })]); rows.push([t('d_data'), vm.metric.type === 'data' ? t('of_gb', { p: vm.metric.pct, gb: vm.metric.gb }) : t('unlimited')]); }
      if (vm.kind === 'ao') { rows.push([t('d_data'), t('of_gb', { p: vm.metric.pct, gb: 1 })]); rows.push([t('d_renewal'), t('resets')]); }
      const nxArt = this.o.concept === 'next' ? (vm.flag ? `<span class="nx-sart flag" data-orb><img src="${vm.flag}" alt=""></span>` : `<span class="nx-sart" data-orb><img src="${vm.art}" alt=""></span>`) : null;
      const sh = this.sheet(`<div class="sh-head">${nxArt || HR.orb(vm, { size: 92, uid: this.uid + 's', static: true })}<div><h2 style="margin:0">${esc(vm.title)}</h2><div style="font-size:14.5px;color:var(--text-secondary);margin-top:2px">${esc(vm.sub)}</div></div></div>
        <div style="font-size:26px;font-weight:700;letter-spacing:-.02em;margin:10px 0 0">${esc(vm.headline)}</div>
        <div class="hx-rows">${rows.map(r => `<div class="hx-row"><span>${esc(r[0])}</span><span>${esc(r[1])}</span></div>`).join('')}</div>
        ${this.phoneRow(vm)}${this.cta(vm)}
        <div style="display:grid;justify-items:center;margin-top:4px"><button class="hx-link" data-act="full">${ms('open_in_new')}<span>${esc(t('d_full'))}</span></button><button class="hx-btn ghost" data-act="close" style="margin-top:6px">${esc(t('close'))}</button></div>`, { label: t('detail_t') });
      // shared element: fly the hero orb into the sheet header
      const from = src && src.querySelector('[data-orb]');
      const to = sh.querySelector('[data-orb]');
      if (from && to && !this.reduced) this.sharedFly(from, to);
    }
    sharedFly(from, to) {
      const L = this.root.getBoundingClientRect();
      const scale = L.width / this.root.offsetWidth || 1;
      const a = from.getBoundingClientRect();
      // measure the target at its resting place
      const sh = this._sheet, prevT = sh.style.transform; sh.style.transform = 'translateY(0)';
      const b = to.getBoundingClientRect(); sh.style.transform = prevT;
      const ghost = from.cloneNode(true); ghost.classList.remove('live'); this._ghost = ghost;
      Object.assign(ghost.style, { visibility: 'visible', position: 'absolute', zIndex: 95, margin: 0, left: (a.left - L.left) / scale + 'px', top: (a.top - L.top) / scale + 'px', width: a.width / scale + 'px', height: a.height / scale + 'px', '--os': a.width / scale + 'px', transformOrigin: '0 0', pointerEvents: 'none' });
      this.root.appendChild(ghost);
      from.style.visibility = 'hidden'; to.style.visibility = 'hidden';
      const dx = (b.left - a.left) / scale, dy = (b.top - a.top) / scale, s = b.width / a.width;
      this._flyStop = HR.spring(0, 1, { stiffness: 300, damping: 35, onUpdate: p => { ghost.style.transform = `translate(${dx * p}px, ${dy * p}px) scale(${1 + (s - 1) * p})`; }, onDone: () => { to.style.visibility = ''; ghost.remove(); this._ghost = null; this._flyStop = null; } });
      this._shared = { from, to, a, b, scale };
      this._ghostBack = () => { from.style.visibility = ''; this._shared = null; this._ghostBack = null; };
    }
    sharedBack() {
      const S = this._shared; if (!S) return;
      const L = this.root.getBoundingClientRect();
      const b = S.to.getBoundingClientRect(), a = S.from.getBoundingClientRect();
      const ghost = S.to.cloneNode(true);
      Object.assign(ghost.style, { position: 'absolute', zIndex: 95, margin: 0, left: (b.left - L.left) / S.scale + 'px', top: (b.top - L.top) / S.scale + 'px', '--os': b.width / S.scale + 'px', transformOrigin: '0 0', pointerEvents: 'none', visibility: 'visible' });
      this.root.appendChild(ghost); S.to.style.visibility = 'hidden';
      const dx = (a.left - b.left) / S.scale, dy = (a.top - b.top) / S.scale, s = a.width / b.width;
      HR.spring(0, 1, { stiffness: 300, damping: 32, onUpdate: p => { ghost.style.transform = `translate(${dx * p}px, ${dy * p}px) scale(${1 + (s - 1) * p})`; }, onDone: () => { ghost.remove(); S.from.style.visibility = ''; } });
      this._shared = null; this._ghostBack = null;
    }

    /* ---------------- search (morphs out of the field) ---------------- */
    openSearch(src) {
      const t = this.t.bind(this);
      this.closeSearch(true);
      const ov = document.createElement('div'); ov.className = 'hr-search';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t('where'));
      ov.innerHTML = `<div class="bar"><label class="hx-search">${ms('search')}<input type="search" autocomplete="off" placeholder="${esc(t('search_ph'))}" aria-label="${esc(t('search_ph'))}"></label><button class="hx-link" data-x style="text-decoration:none">${esc(t('cancel'))}</button></div><div class="res"></div>`;
      this.modalOn(ov);
      this.layer.appendChild(ov); this._search = ov;
      const input = ov.querySelector('input'), res = ov.querySelector('.res');
      const list = q => {
        const all = HR.FIX.catalogue;
        const f = q ? all.filter(n => (n + ' ' + HR.dn(n)).toLowerCase().includes(q.toLowerCase())) : HR.FIX.featured.map(x => x.name);
        res.innerHTML = `<h3>${esc(q ? t('results') : t('popular'))}</h3>` + (f.length ? f.map(n => `<button data-d="${esc(n)}"><img class="hx-flag" src="${n === 'Europe' ? 'main/assets/region-europe.png' : HR.FLAG(HR.FIX.codes[n] || 'EU')}" alt="">${esc(HR.dn(n))}</button>`).join('') : `<p style="color:var(--text-secondary)">${esc(t('no_results', { q }))}</p>`);
      };
      list('');
      input.addEventListener('input', () => list(input.value.trim()));
      ov.addEventListener('click', e => { if (e.target.closest('[data-x]')) return this.closeSearch(); const d = e.target.closest('[data-d]'); if (d) { this.closeSearch(true); this.bridge('country', 'dest=' + encodeURIComponent(d.dataset.d)); } });
      ov.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeSearch(); });
      // FLIP from the tapped field
      const field = src && src.matches && src.matches('[data-search]') ? src : this.root.querySelector('[data-search]');
      const bar = ov.querySelector('.bar');
      if (field && !this.reduced) {
        const L = this.root.getBoundingClientRect(), sc = L.width / this.root.offsetWidth || 1;
        const a = field.getBoundingClientRect(), b = bar.getBoundingClientRect();
        const dy = (a.top - b.top) / sc;
        HR.spring(0, 1, { stiffness: 340, damping: 34, onUpdate: p => { bar.style.transform = `translateY(${dy * (1 - p)}px)`; ov.style.opacity = String(Math.min(1, p * 1.6)); res.style.transform = `translateY(${(1 - p) * 24}px)`; } });
      } else ov.style.opacity = 1;
      setTimeout(() => input.focus({ preventScroll: true }), 60);
    }
    closeSearch(instant) {
      const ov = this._search; if (!ov) return; this._search = null;
      setTimeout(() => this.modalOff(), 0);
      if (instant || this.reduced) return ov.remove();
      ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out' }).onfinish = () => ov.remove();
    }

    /* ---------------- bridge to the REAL Main screen ---------------- */
    bridge(screen, extra) {
      this.closeSheet(true); this.closeSearch(true); this.closeBridge(true);
      if (!this.o.interactive) return;
      const p = document.createElement('div'); p.className = 'hr-push';
      p.innerHTML = `<div class="ld">${esc(this.t('loading'))}</div>`;
      const f = document.createElement('iframe');
      f.title = 'Holafly — ' + screen;
      const st = HR.stateById(this.o.state);
      const user = st.d.anon ? '&user=anon' : '';
      f.src = `main/Holafly%20App.dc.html?version=prod&embed=1&motion=${this.reduced ? 'off' : 'on'}&screen=${encodeURIComponent(screen)}${extra ? '&' + extra : ''}${user}`;
      p.appendChild(f); this.layer.appendChild(p); this._push = p;
      if (this.reduced) p.style.transform = 'none';
      else HR.spring(100, 0, { stiffness: 300, damping: 34, onUpdate: x => p.style.transform = `translateX(${x}%)` });
      this.emit({ type: 'bridge', screen });
      // when Main navigates back to its own Home (its back button / tab), return to the Reimagined Home
      let seenOther = false;
      this._pushPoll = setInterval(() => {
        try {
          const d = f.contentDocument; if (!d || !d.querySelector('[data-ds]')) return;
          const home = d.querySelector('[data-test="home.search"], [data-test="home.bundle"]');
          if (!home) seenOther = true; else if (seenOther) this.closeBridge();
        } catch (e) { }
      }, 350);
    }
    closeBridge(instant) {
      const p = this._push; if (!p) return; this._push = null; clearInterval(this._pushPoll);
      if (instant || this.reduced) { p.remove(); this.emit({ type: 'bridge', screen: null }); return; }
      HR.spring(0, 100, { stiffness: 320, damping: 36, onUpdate: x => p.style.transform = `translateX(${x}%)`, onDone: () => p.remove() });
      this.emit({ type: 'bridge', screen: null });
    }
  }
  HR.App = App;
})();
