/* Holafly Reimagined — review environment. Controls live outside the devices. */
{
  const HR = window.HR;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem('hr-' + k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('hr-' + k, v); } catch (e) { } } };
  const VIEWS = ['overview', 'compare', 'final', 'states', 'components', 'rationale', 'explore'];
  const G = { lang: store.get('lang', 'en'), state: store.get('state', 'plan-phone'), concept: 'fluid', reduced: false, view: 'overview', apps: [], timers: [] };
  if (!HR.SHELL[G.lang]) G.lang = 'en';
  const S = () => HR.SHELL[G.lang];
  const X = () => HR.NXS[G.lang] || HR.NXS.en;
  const BEFORE_URL = q => 'main/Holafly%20App.dc.html?' + (/^version=/.test(q) ? '' : 'version=prod&') + 'embed=1&motion=on&' + q;
  const REGIONS = ['top', 'hero', 'cta', 'quick', 'dest', 'benefits', 'tabbar'];

  /* ---------------- devices ---------------- */
  function deviceHTML(inner) { return `<div class="dev-wrap"><div class="device"><div class="scr">${inner}<span class="island" aria-hidden="true"></span></div></div></div>`; }
  function makeAfter(host, o) {
    host.innerHTML = deviceHTML('<div class="app-root"></div><div class="spot"></div>');
    const root = $('.app-root', host);
    const app = new HR.App(root, Object.assign({ concept: 'next', state: G.state, lang: G.lang, reduced: G.reduced }, o || {}));
    G.apps.push(app);
    return app;
  }
  function makeBefore(host, stateId) {
    const st = HR.stateById(stateId);
    host.innerHTML = deviceHTML(`<iframe title="${esc(S().cmp.before)}" src="${BEFORE_URL(st.before)}"></iframe><div class="loading">${esc(S().cmp.loading)}</div><div class="spot"></div>`);
    const f = $('iframe', host), ld = $('.loading', host);
    f.addEventListener('load', () => setTimeout(() => { ld.style.opacity = 0; setTimeout(() => ld.remove(), 300); }, 700));
    return f;
  }
  function fit() {
    const vh = window.innerHeight, vw = Math.min(window.innerWidth, 1480);
    $$('.dev-wrap').forEach(w => {
      const mode = w.closest('[data-fit]') ? w.closest('[data-fit]').dataset.fit : 'one';
      let s;
      if (mode === 'two') s = Math.min((vh - 300) / 868, (vw - 140) / (2 * 414 + 120));
      else if (mode === 'three') s = Math.min(.62, (vw - 160) / (3 * 414 + 120));
      else if (mode === 'hero') s = Math.min((vh - 220) / 868, .82);
      else if (mode === 'lab') s = Math.min((vh - 160) / 868, .8);
      else s = Math.min((vh - 150) / 868, 1);
      if (window.innerWidth < 900) s = Math.min(1, (window.innerWidth - 40) / 414);
      s = Math.max(.42, Math.min(1, s));
      w.style.setProperty('--s', s.toFixed(3));
    });
  }
  window.addEventListener('resize', () => { fit(); updateCompareOverlays(); });

  /* ---------------- shell chrome ---------------- */
  function chrome() {
    const s = S();
    document.documentElement.lang = G.lang === 'pt' ? 'pt-BR' : G.lang;
    $('#tag').textContent = X().tag;
    $('#tabs').innerHTML = VIEWS.map(v => `<a href="#${v}" ${v === G.view ? 'aria-current="page"' : ''}${v === 'explore' ? ' class="arch"' : ''}>${esc(X().nav[v])}</a>`).join('');
    $$('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === G.lang));
    $('#foot').textContent = s.foot; $('#skip').textContent = s.skip;
  }
  $('#lang').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; G.lang = b.dataset.l; store.set('lang', G.lang); chrome(); render(); });

  function stateOptions(sel) {
    const s = S(), groups = {};
    HR.STATES.forEach(x => (groups[x.group] = groups[x.group] || []).push(x));
    return Object.keys(groups).map(g => `<optgroup label="${esc(s.st.grp[g])}">${groups[g].map(x => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(s.stateNames[x.id][0])}</option>`).join('')}</optgroup>`).join('');
  }
  function stateRail(sel, attr) {
    const s = S(), groups = {};
    HR.STATES.forEach(x => (groups[x.group] = groups[x.group] || []).push(x));
    return Object.keys(groups).map(g => `<h2 class="rg">${esc(s.st.grp[g])}</h2>` + groups[g].map(x => `<button class="st" ${attr}="${x.id}" aria-pressed="${x.id === sel}"><b>${esc(s.stateNames[x.id][0])}</b><span>${esc(s.stateNames[x.id][1])}</span></button>`).join('')).join('');
  }
  const tog = (id, label, on) => `<button type="button" class="tog" id="${id}" aria-pressed="${!!on}"><span class="sw" aria-hidden="true"></span>${esc(label)}</button>`;

  /* ---------------- views ---------------- */
  function clearAll() {
    G.timers.forEach(clearInterval); G.timers = [];
    G.apps.forEach(a => { try { a.destroy(); } catch (e) { } }); G.apps = []; G.cmp = null;
    (G.obs || []).forEach(o => o.disconnect()); G.obs = [];
    VIEWS.forEach(v => { const el = $('#v-' + v); if (v !== G.view) { el.hidden = true; el.innerHTML = ''; } });
  }
  function render() {
    clearAll();
    const el = $('#v-' + G.view); el.hidden = false;
    ({ overview: vOverview, compare: vCompare, explore: vExplore, final: vFinal, components: vComponents, states: vStates, rationale: vRationale })[G.view](el);
    fit();
  }
  function route() {
    const h = (location.hash || '').slice(1);
    const v = VIEWS.includes(h) ? h : 'overview';
    G.view = v; chrome(); render();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ===== Overview ===== */
  function vOverview(el) {
    const s = S(), o = X().ov;
    const quickStates = ['plan-phone', 'trip-active', 're-active', 're-multi', 'light-active', 'ao-low', 'guest'];
    if (!quickStates.includes(G.state)) G.state = 'plan-phone';
    el.innerHTML = `
      <div class="duo-head"><div class="kick">${esc(o.kicker)}</div><h1>${esc(o.h)}</h1><p class="lead">${esc(o.p)}</p></div>
      <div class="duo-ctl" role="group" aria-label="${esc(o.pick)}">${quickStates.map(id => `<button type="button" data-s="${id}" aria-pressed="${id === G.state}">${esc(s.stateNames[id][0])}</button>`).join('')}</div>
      <div class="duo" data-fit="two">
        <figure class="col"><figcaption>${esc(o.cur)}</figcaption><div class="host b"></div></figure>
        <figure class="col"><figcaption class="nx">${esc(o.next)}</figcaption><div class="host a"></div></figure>
      </div>
      <div class="duo-notes">${o.notes.map((n, i) => `<div><i>0${i + 1}</i><b>${esc(n[0])}</b><span>${esc(n[1])}</span></div>`).join('')}</div>
      <div class="duo-go"><a class="btn pri" href="#final">${esc(o.more)} <span class="ms" aria-hidden="true">arrow_forward</span></a><a class="btn" href="#compare">${esc(o.cmp)}</a></div>`;
    let frame = makeBefore($('.host.b', el), G.state);
    const app = makeAfter($('.host.a', el), { state: G.state });
    $('.duo-ctl', el).addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; G.state = b.dataset.s; store.set('state', G.state); $$('.duo-ctl button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); app.goTab('home', true); app.scroller().scrollTop = 0; app.setState(G.state); frame = makeBefore($('.host.b', el), G.state); fit(); });
  }

  /* ===== Before & After ===== */
  function vCompare(el) {
    const s = S(), c = s.cmp;
    G.cmp = { focus: 'full', sync: true, notes: false };
    el.innerHTML = `
      <div class="vh"><div><h1>${esc(c.h)}</h1><p>${esc(c.p)}</p></div></div>
      <div class="ctrls">
        <span class="ctl"><label for="c-state">${esc(c.state)}</label><select id="c-state">${stateOptions(G.state)}</select></span>
        <span class="ctl"><label for="c-focus">${esc(c.view)}</label><select id="c-focus"><option value="full">${esc(c.full)}</option>${REGIONS.map(r => `<option value="${r}">${esc(s.regions[r])}</option>`).join('')}</select></span>
        ${tog('c-sync', c.sync, true)}${tog('c-notes-t', c.notes, false)}${tog('c-rm', c.rm, G.reduced)}
        <button type="button" class="btn" id="c-reset"><span class="ms" aria-hidden="true">restart_alt</span>${esc(c.reset)}</button>
      </div>
      <div class="stage" data-fit="two">
        <div class="col" id="c-b"><div class="dev-cap b"><span class="dot"></span>${esc(c.before)}</div><div class="host"></div><div class="pins" aria-hidden="true"></div></div>
        <div class="col" id="c-a"><div class="dev-cap a"><span class="dot"></span>${esc(c.after)}</div><div class="host"></div><div class="pins" aria-hidden="true"></div></div>
      </div>
      <div id="c-msg"></div>
      <div class="notes" id="c-notes" hidden></div>`;
    const load = () => {
      const st = HR.stateById(G.state);
      G.cmp.frame = makeBefore($('#c-b .host', el), G.state);
      G.cmp.frame.addEventListener('load', () => { setTimeout(() => { hookBefore(); updateCompareOverlays(); }, 900); });
      $('#c-msg').innerHTML = st.concept ? `<p class="cmsg">${esc(c.concept)}</p>` : '';
    };
    G.cmp.app = makeAfter($('#c-a .host', el), { state: G.state, onEvent: e => { if (e.type === 'scroll') onAfterScroll(e); if (e.type === 'state') { G.state = e.id; $('#c-state').value = e.id; load(); } if (e.type === 'tab' || e.type === 'bridge') setTimeout(updateCompareOverlays, 400); } });
    load();
    $('#c-state').addEventListener('change', e => { G.state = e.target.value; store.set('state', G.state); load(); G.cmp.app.setState(G.state, { keepScroll: false }); G.cmp.app.scroller().scrollTop = 0; setTimeout(updateCompareOverlays, 200); });
    $('#c-focus').addEventListener('change', e => { G.cmp.focus = e.target.value; focusRegion(); });
    const flip = (id, fn) => $('#' + id).addEventListener('click', e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); fn(on); });
    flip('c-sync', on => G.cmp.sync = on);
    flip('c-notes-t', on => { G.cmp.notes = on; $('#c-notes').hidden = !on; renderNotes(); updateCompareOverlays(); });
    flip('c-rm', on => { G.reduced = on; G.cmp.app.setReduced(on); });
    $('#c-reset').addEventListener('click', () => {
      G.cmp.focus = 'full'; $('#c-focus').value = 'full'; G.cmp.sync = true; G.cmp.notes = false; G.reduced = false; G.cmp.app.setReduced(false);
      $('#c-sync').setAttribute('aria-pressed', 'true'); $('#c-notes-t').setAttribute('aria-pressed', 'false'); $('#c-rm').setAttribute('aria-pressed', 'false'); $('#c-notes').hidden = true;
      load(); G.cmp.app.goTab('home', true); G.cmp.app.setState(G.state, { keepScroll: false }); G.cmp.app.scroller().scrollTop = 0; });
  }
  function beforeDoc() { try { return G.cmp && G.cmp.frame && G.cmp.frame.contentDocument; } catch (e) { return null; } }
  function beforeScroller() { const d = beforeDoc(); if (!d) return null; return $$('.scroll', d).sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || null; }
  function beforeEl(name) {
    const d = beforeDoc(); if (!d) return null;
    const q = s => d.querySelector(s);
    if (name === 'top') return q('[data-ds="AppHeader"]');
    if (name === 'hero') return q('[data-test="home.bundle"]');
    if (name === 'cta') return q('[data-test="home.bundle.cta"], [data-test="home.bundle.install"]');
    if (name === 'dest') return q('[data-test="home.search"]');
    if (name === 'benefits') return q('[data-test="home.alwaysOn.anon"], [data-ds="PromoCard"]');
    if (name === 'tabbar') {
      const lbl = $$('span, div', d).find(e => e.textContent.trim() === 'Purchases' && e.getBoundingClientRect().top > 700);
      let p = lbl; while (p && p.getBoundingClientRect().width < 370) p = p.parentElement;
      return p;
    }
    return null;
  }
  function afterEl(name) { return G.cmp && G.cmp.app ? G.cmp.app.region(name) : null; }
  function rectIn(el, rootRect, scale) {
    if (!el) return null; const r = el.getBoundingClientRect(); if (!r.width) return null;
    return { x: (r.left - rootRect.left) / scale, y: (r.top - rootRect.top) / scale, w: r.width / scale, h: r.height / scale };
  }
  function regionRects(name) {
    const out = {};
    const bd = beforeDoc(); const be = beforeEl(name);
    if (be) { const r = be.getBoundingClientRect(); out.b = { x: r.left, y: r.top, w: r.width, h: r.height }; }
    const ae = afterEl(name), root = G.cmp && G.cmp.app && G.cmp.app.root;
    if (ae && root) { const rr = root.getBoundingClientRect(); out.a = rectIn(ae, rr, rr.width / 390); }
    return out;
  }
  function focusRegion() {
    if (!G.cmp) return;
    syncLock = Date.now() + 600;
    const name = G.cmp.focus;
    if (name !== 'full' && name !== 'top' && name !== 'tabbar') {
      const be = beforeEl(name), bs = beforeScroller();
      if (be && bs) bs.scrollTop += be.getBoundingClientRect().top - 150;
      const ae = afterEl(name), as = G.cmp.app.scroller();
      if (ae) { const rr = G.cmp.app.root.getBoundingClientRect(); const y = (ae.getBoundingClientRect().top - rr.top) / (rr.width / 390); as.scrollTop += y - 150; }
    }
    setTimeout(updateCompareOverlays, 60);
  }
  function updateCompareOverlays() {
    if (!G.cmp || G.view !== 'compare') return;
    const name = G.cmp.focus, r = name === 'full' ? {} : regionRects(name);
    ['b', 'a'].forEach(k => {
      const spot = $(`#c-${k} .spot`);
      if (!spot) return;
      const R = r[k];
      spot.innerHTML = name === 'full' ? '' : R ? `<i style="left:${R.x - 6}px;top:${R.y - 6}px;width:${R.w + 12}px;height:${R.h + 12}px"></i>` : `<i style="left:195px;top:422px;width:0;height:0"></i>`;
    });
    // annotation pins in the gutters
    ['b', 'a'].forEach(k => { const p = $(`#c-${k} .pins`); if (p) p.innerHTML = ''; });
    if (!G.cmp.notes) return;
    REGIONS.forEach((name, i) => {
      const rr = regionRects(name);
      ['b', 'a'].forEach(k => {
        const col = $(`#c-${k}`), host = $('.dev-wrap', col); if (!host) return;
        const sc = parseFloat(getComputedStyle(host).getPropertyValue('--s')) || 1;
        const R = rr[k]; const pins = $('.pins', col);
        const top = host.offsetTop + (12 + (R ? Math.max(20, Math.min(830, R.y + R.h / 2)) : 422)) * sc;
        const left = k === 'b' ? host.offsetLeft - 34 : host.offsetLeft + 414 * sc + 8;
        pins.insertAdjacentHTML('beforeend', `<span class="pin ${R ? '' : 'off'}" style="top:${top}px;left:${left}px">${i + 1}</span>`);
      });
    });
  }
  function renderNotes() {
    const s = S();
    $('#c-notes').innerHTML = REGIONS.map((r, i) => `<div class="nt"><span class="n">${i + 1}</span><div><b>${esc(s.regions[r])}</b><dl><dt>${esc(s.comp.b)}</dt><dd>${esc(s.notes[r][0])}</dd><dt>${esc(s.comp.a)}</dt><dd>${esc(s.notes[r][1])}</dd></dl></div></div>`).join('');
  }
  let syncLock = 0;
  function onAfterScroll(e) {
    if (G.cmp && G.cmp.notes || (G.cmp && G.cmp.focus !== 'full')) updateCompareOverlays();
    if (!G.cmp || !G.cmp.sync || Date.now() < syncLock) return;
    const bs = beforeScroller(); if (!bs) return;
    syncLock = Date.now() + 80;
    const ratio = e.max > 0 ? e.top / e.max : 0;
    bs.scrollTop = ratio * (bs.scrollHeight - bs.clientHeight);
  }
  function hookBefore() {
    const bs = beforeScroller(); if (!bs || bs._hr) return; bs._hr = 1;
    bs.addEventListener('scroll', () => {
      if (G.cmp && (G.cmp.notes || G.cmp.focus !== 'full')) updateCompareOverlays();
      if (!G.cmp || !G.cmp.sync || Date.now() < syncLock) return;
      syncLock = Date.now() + 80;
      const as = G.cmp.app.scroller(), ratio = bs.scrollTop / Math.max(1, bs.scrollHeight - bs.clientHeight);
      as.scrollTop = ratio * (as.scrollHeight - as.clientHeight);
    }, { passive: true });
  }

  /* ===== Explorations ===== */
  function vExplore(el) {
    const s = S(), x = s.ex, xa = X().ex;
    const cs = ['fluid', 'modular', 'horizon'];
    if (!['fluid', 'modular', 'horizon', 'all', 'final'].includes(G.concept)) G.concept = 'fluid';
    el.innerHTML = `
      <div class="vh"><div><h1>${esc(xa.h)}</h1><p>${esc(xa.p)}</p></div></div>
      <div class="ia-note"><b>${esc(xa.ia)}</b><span>${esc(xa.iaP)}</span></div>
      <div class="ctrls"><div class="seg" role="group" id="x-c">${cs.map(c => `<button type="button" data-c="${c}" aria-pressed="${c === G.concept}">${esc(x.c[c].name)}</button>`).join('')}<button type="button" data-c="all" aria-pressed="${G.concept === 'all'}">${esc(x.all)}</button><button type="button" data-c="final" aria-pressed="${G.concept === 'final'}">${esc(X().ex.ia)}</button></div>
        <span class="ctl"><label for="x-state">${esc(s.cmp.state)}</label><select id="x-state">${stateOptions(G.state)}</select></span></div>
      <div id="x-body"></div>
      <h2 class="h2">${esc(x.verdictH)}</h2><div class="verd">${x.verdict.map(v => `<div><b>${esc(v[0])}</b><span>${esc(v[1])}</span></div>`).join('')}</div>`;
    const body = $('#x-body', el);
    const draw = () => {
      G.apps = [];
      if (G.concept === 'all') {
        body.innerHTML = `<div class="trio" data-fit="three">${cs.map(c => `<div class="col"><b>${esc(x.c[c].name)}</b><div class="host" data-c="${c}"></div></div>`).join('')}</div>`;
        $$('.host', body).forEach(h => makeAfter(h, { concept: h.dataset.c, state: G.state }));
      } else {
        const d = x.c[G.concept] || { name: xa.ia, idea: xa.iaP, from: '—', what: '—', plus: '—', minus: '—', dev: '—' };
        body.innerHTML = `<div class="ex-grid" data-fit="one"><div class="host"></div><article class="ex-card"><h2>${esc(d.name)}</h2><p class="idea">${esc(d.idea)}</p><dl>
          <div><dt>${esc(x.from)}</dt><dd>${esc(d.from)}</dd></div><div><dt>${esc(x.what)}</dt><dd>${esc(d.what)}</dd></div>
          <div><dt>${esc(x.plus)}</dt><dd>${esc(d.plus)}</dd></div><div><dt>${esc(x.minus)}</dt><dd>${esc(d.minus)}</dd></div><div><dt>${esc(x.dev)}</dt><dd>${esc(d.dev)}</dd></div></dl></article></div>`;
        makeAfter($('.host', body), { concept: G.concept, state: G.state });
      }
      fit();
    };
    draw();
    $('#x-c', el).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; G.concept = b.dataset.c; $$('#x-c button').forEach(y => y.setAttribute('aria-pressed', y === b)); draw(); });
    $('#x-state', el).addEventListener('change', e => { G.state = e.target.value; store.set('state', G.state); G.apps.forEach(a => a.setState(G.state)); });
  }

  /* ===== Final experience ===== */
  function vFinal(el) {
    const s = S(), f = s.fin, fx = X().fin;
    el.innerHTML = `
      <div class="vh"><div><h1>${esc(fx.h)}</h1><p>${esc(fx.p)}</p></div></div>
      <div class="fin-grid" data-fit="one">
        <nav class="rail" aria-label="${esc(f.states)}" id="f-rail">${stateRail(G.state, 'data-s')}</nav>
        <div class="host"></div>
        <div class="side">
          <div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn pri" id="f-j"><span class="ms" aria-hidden="true">play_arrow</span>${esc(f.journey)}</button><button type="button" class="btn" id="f-r"><span class="ms" aria-hidden="true">replay</span>${esc(f.replay)}</button>${tog('f-rm', f.rm, G.reduced)}</div><div class="steps" id="f-steps">${f.jsteps.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>
          <div class="card"><ol>${f.hints.map(h => `<li>${esc(h)}</li>`).join('')}</ol></div>
          <div class="card now" id="f-now" hidden></div>
        </div>
      </div>`;
    const app = makeAfter($('.host', el), { state: G.state, onEvent: e => {
      if (e.type === 'state') { G.state = e.id; mark(); }
      if (e.type === 'bridge') { const n = $('#f-now'); n.hidden = !e.screen; if (e.screen) n.innerHTML = `${esc(f.opened)} <b>${esc(e.screen)}</b><br><small>${esc(f.fixture)}</small>`; }
    } });
    const mark = () => $$('#f-rail .st').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === G.state));
    $('#f-rail').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; stopJ(); G.state = b.dataset.s; store.set('state', G.state); mark(); app.goTab('home', true); app.setState(G.state); });
    $('#f-r').addEventListener('click', () => app.replay());
    $('#f-rm').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); G.reduced = on; app.setReduced(on); });
    const seq = ['trip-pending', 'trip-ready', 'trip-active', 'trip-ending'];
    let jt = null;
    const stopJ = () => { if (jt) { clearInterval(jt); jt = null; } $('#f-j').innerHTML = `<span class="ms" aria-hidden="true">play_arrow</span>${esc(f.journey)}`; $$('#f-steps span').forEach(x => x.classList.remove('on')); };
    $('#f-j').addEventListener('click', () => {
      if (jt) return stopJ();
      let i = 0; const go = () => { G.state = seq[i]; mark(); app.goTab('home', true); app.scroller().scrollTop = 0; app.setState(seq[i]); $$('#f-steps span').forEach((x, k) => x.classList.toggle('on', k === i)); i = (i + 1) % seq.length; };
      go(); jt = setInterval(go, 2800); G.timers.push(jt);
      $('#f-j').innerHTML = `<span class="ms" aria-hidden="true">stop</span>${esc(f.stop)}`;
    });
  }

  /* ===== Components ===== */
  const COMP = ['top', 'tabbar', 'hero', 'status', 'cta', 'quick', 'dest', 'benefits'];
  const COMP_TXT = {
    en: { top: ['Top Bar', 'Avatar (Profile), greeting with a live status line, notifications + support in one capsule; after 230 px a compact translucent bar keeps the status.'], tabbar: ['Tab Bar', 'Five tabs (Home · Purchases · HolaCoins · Numbers · Travel kit), floating 24 px above the home indicator; selection slides on a spring; steps back while scrolling down; content keeps 132 px of bottom space.'], hero: ['eSIM Card → Connection Ring', 'The ring draws in with a spring while the value counts up and the marker travels to where you are; scrolling shrinks and fades it; tap opens the detail sheet.'], status: ['Connection status', 'One vocabulary (Pending to install · Ready to use · In use · Ending soon · Cancels…), always icon + word; the orb ripples three times when in use, then rests.'], cta: ['Primary Button', 'At most one filled button per card; 52 px; press scales to .97; magenta when free, green when it charges (Main\'s rule).'], quick: ['Quick Actions', 'Max 4, chosen by the state; 56 px circles, 12.5 px labels; the first is highlighted when something is pending.'], dest: ['Destination Search', 'The field morphs into the search screen; live filtering; destination chips and monthly plans below.'], benefits: ['Benefits', 'Asymmetric bento: Refer friends (2 rows), HolaCoins balance, Always On (Free) — no promotional banners.'] },
    pt: { top: ['Top Bar', 'Avatar (Perfil), saudação com linha de status ao vivo, notificações + suporte numa cápsula; após 230 px uma barra compacta translúcida mantém o status.'], tabbar: ['Tab Bar', 'Cinco abas (Início · Compras · HolaCoins · Números · Kit de viagem), flutuante 24 px acima do home indicator; a seleção desliza com spring; recua ao rolar para baixo; o conteúdo mantém 132 px de respiro.'], hero: ['Card da eSIM → Connection Ring', 'O anel se desenha com spring enquanto o valor conta e o marcador viaja até onde você está; o scroll encolhe e esmaece o anel; o toque abre a sheet de detalhes.'], status: ['Status da conexão', 'Um vocabulário (Instalação pendente · Pronta para usar · Em uso · Termina em breve · Cancela…), sempre ícone + palavra; o orbe pulsa três vezes quando em uso e para.'], cta: ['Botão principal', 'No máximo um botão preenchido por card; 52 px; pressionado escala para .97; magenta quando é grátis, verde quando cobra (regra do Main).'], quick: ['Ações rápidas', 'Máx. 4, escolhidas pelo estado; círculos de 56 px, labels de 12,5 px; a primeira é destacada quando há algo pendente.'], dest: ['Busca de destinos', 'O campo se transforma na tela de busca; filtro ao vivo; chips de destinos e planos mensais abaixo.'], benefits: ['Benefícios', 'Bento assimétrico: Indique amigos (2 linhas), saldo de HolaCoins, Always On (Grátis) — sem banners promocionais.'] },
    es: { top: ['Top Bar', 'Avatar (Perfil), saludo con línea de estado en vivo, notificaciones + soporte en una cápsula; tras 230 px una barra compacta translúcida conserva el estado.'], tabbar: ['Tab Bar', 'Cinco pestañas (Inicio · Compras · HolaCoins · Números · Kit de viaje), flotante 24 px sobre el home indicator; la selección se desliza con spring; se repliega al bajar; el contenido conserva 132 px de margen.'], hero: ['Tarjeta eSIM → Connection Ring', 'El anillo se dibuja con spring mientras el valor cuenta y el marcador viaja hasta donde estás; el scroll lo encoge y difumina; el toque abre la hoja de detalles.'], status: ['Estado de la conexión', 'Un vocabulario (Pendiente de instalar · Lista para usar · En uso · Termina pronto · Se cancela…), siempre icono + palabra; el orbe pulsa tres veces en uso y se detiene.'], cta: ['Botón principal', 'Como máximo un botón relleno por tarjeta; 52 px; al pulsar escala a .97; magenta si es gratis, verde si cobra (regla de Main).'], quick: ['Acciones rápidas', 'Máx. 4, elegidas por el estado; círculos de 56 px, etiquetas de 12,5 px; la primera destacada si hay algo pendiente.'], dest: ['Búsqueda de destinos', 'El campo se convierte en la pantalla de búsqueda; filtrado en vivo; chips de destinos y planes mensuales debajo.'], benefits: ['Beneficios', 'Bento asimétrico: Invita amigos (2 filas), saldo de HolaCoins, Always On (Gratis) — sin banners promocionales.'] }
  };
  const MOTION = {
    en: [['tab', 'swap_horiz', 'Tab selection', 'Spring 520 / 38 · settles ≈ 300 ms'], ['shared', 'open_in_full', 'Shared element: hero → sheet', 'Spring 260 / 30 · ≈ 450 ms'], ['sheet', 'expand_less', 'Bottom sheet with drag', 'Spring 300 / 32 · velocity-aware dismiss'], ['scroll', 'unfold_less', 'Header expand / collapse', 'Scroll-linked · 200–280 ms'], ['morph', 'data_usage', 'eSIM state transition', 'Arc 1000 ms · text crossfade 420 ms'], ['search', 'search', 'Search field → search screen', 'Spring 340 / 34'], ['stagger', 'view_agenda', 'Staggered entrance', '500 ms · 45 ms per item'], ['live', 'cell_tower', 'Connectivity indicator', '2.4 s × 3, then rests']],
    pt: [['tab', 'swap_horiz', 'Seleção de abas', 'Spring 520 / 38 · assenta em ≈ 300 ms'], ['shared', 'open_in_full', 'Shared element: hero → sheet', 'Spring 260 / 30 · ≈ 450 ms'], ['sheet', 'expand_less', 'Bottom sheet com arraste', 'Spring 300 / 32 · fecha pela velocidade'], ['scroll', 'unfold_less', 'Header expande / contrai', 'Ligado ao scroll · 200–280 ms'], ['morph', 'data_usage', 'Transição de estado da eSIM', 'Arco 1000 ms · crossfade 420 ms'], ['search', 'search', 'Campo → tela de busca', 'Spring 340 / 34'], ['stagger', 'view_agenda', 'Entrada escalonada', '500 ms · 45 ms por item'], ['live', 'cell_tower', 'Indicador de conectividade', '2,4 s × 3, depois para']],
    es: [['tab', 'swap_horiz', 'Selección de pestañas', 'Spring 520 / 38 · se asienta en ≈ 300 ms'], ['shared', 'open_in_full', 'Shared element: hero → hoja', 'Spring 260 / 30 · ≈ 450 ms'], ['sheet', 'expand_less', 'Bottom sheet con arrastre', 'Spring 300 / 32 · cierre por velocidad'], ['scroll', 'unfold_less', 'Header expande / contrae', 'Ligado al scroll · 200–280 ms'], ['morph', 'data_usage', 'Transición de estado de la eSIM', 'Arco 1000 ms · fundido 420 ms'], ['search', 'search', 'Campo → pantalla de búsqueda', 'Spring 340 / 34'], ['stagger', 'view_agenda', 'Entrada escalonada', '500 ms · 45 ms por elemento'], ['live', 'cell_tower', 'Indicador de conectividad', '2,4 s × 3, luego reposa']]
  };
  function vComponents(el) {
    const s = S(), cx = X().comp, T = cx.items;
    const row = k => `<article class="cmp-row"><h3>${esc(T[k][0])}</h3>
      <div class="shot"><span class="lb">${esc(cx.b)}</span>${k === 'quick' ? `<p class="na">${esc(s.notes.quick[0])}</p>` : `<img src="assets/before/${k}.png" alt="${esc(cx.b)}: ${esc(T[k][0])}" loading="lazy">`}</div>
      <div class="shot"><span class="lb">${esc(cx.a)}</span><img src="assets/after/${k}.png" alt="${esc(cx.a)}: ${esc(T[k][0])}" loading="lazy"></div>
      <div class="txt"><div>${esc(T[k][1])}</div></div></article>`;
    const tbl = rows => `<table>${rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`;
    el.innerHTML = `<div class="vh"><div><h1>${esc(cx.h)}</h1><p>${esc(cx.p)}</p></div></div>
      ${COMP.map(row).join('')}
      <div class="spec" style="margin-top:44px;grid-template-columns:1fr 1fr;max-width:none"><div><h2 class="h2" style="margin-top:0">${esc(cx.typeH)}</h2>${tbl(cx.typeRows)}</div><div><h2 class="h2" style="margin-top:0">${esc(cx.geoH)}</h2>${tbl(cx.geoRows)}</div></div>
      <h2 class="h2">${esc(cx.motionH)}</h2><p class="lede">${esc(cx.motionP)}</p>
      <div class="lab" data-fit="lab"><div class="host"></div><div class="mp">${cx.motion.map(m => `<button type="button" data-m="${m[0]}"><span class="ms" aria-hidden="true">${({ scroll: 'unfold_less', tab: 'swap_horiz', shared: 'open_in_full', sheet: 'expand_less', morph: 'data_usage', search: 'search', stagger: 'view_agenda', expand: 'open_in_full', stage: 'public' })[m[0]]}</span><span><b>${esc(m[1])}</b><span class="d">${esc(m[2])}</span></span><span class="ms" aria-hidden="true" style="background:none;width:auto;height:auto;color:var(--mut)">play_arrow</span></button>`).join('')}</div></div>`;
    const app = makeAfter($('.lab .host', el), { state: 'trip-active' }); app.root.dataset.lab = '1';
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const run = async m => {
      app.closeSheet(true); app.closeSearch(true); app.closeBridge(true);
      if (m !== 'tab') app.goTab('home', true);
      if (m === 'tab') { for (const t of ['purchases', 'holacoins', 'profile', 'home']) { app.goTab(t); await wait(650); } }
      if (m === 'scroll') { const sc = app.scroller(); sc.scrollTo({ top: 300, behavior: 'smooth' }); await wait(1100); sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (m === 'shared') { app.scroller().scrollTop = 0; app.setState('trip-active', { animate: false }); await wait(100); app.act('details', app.region('hero').querySelector('[data-act="details"]')); await wait(1700); app.closeSheet(); }
      if (m === 'sheet') { app.openTips(); await wait(1600); app.closeSheet(); }
      if (m === 'scroll') { const sc = app.scroller(); sc.scrollTo({ top: 420, behavior: 'smooth' }); await wait(1300); sc.scrollTo({ top: 0, behavior: 'smooth' }); }
      if (m === 'morph') { app.scroller().scrollTop = 0; app.setState('trip-ready'); await wait(1300); app.setState('trip-active'); await wait(1300); app.setState('trip-ending'); await wait(1300); app.setState('trip-active'); }
      if (m === 'search') { app.scroller().scrollTop = 0; await wait(50); const f = app.root.querySelector('[data-search]'); f && f.scrollIntoView({ block: 'center' }); await wait(300); app.openSearch(f); await wait(1800); app.closeSearch(); }
      if (m === 'stagger' || m === 'stage') app.replay();
      if (m === 'expand') { const f = app.root.querySelector('.nx-feat'); if (f) { f.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(900); app.act(f.dataset.act, f); await wait(2800); app.closeBridge(); app.scroller().scrollTo({ top: 0, behavior: 'smooth' }); } }
      if (m === 'live') { app.scroller().scrollTop = 0; app.setState('trip-ready'); await wait(1200); app.setState('trip-active'); }
    };
    $('.mp', el).addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) run(b.dataset.m); });
  }

  /* ===== States ===== */
  function vStates(el) {
    const s = S(), st = s.st;
    el.innerHTML = `<div class="vh"><div><h1>${esc(st.h)}</h1><p>${esc(st.p)}</p></div></div><p class="note" style="margin-bottom:18px">${esc(s.stNote)}</p>
      <div class="st-grid">${HR.STATES.map(x => `<article class="st-tile"><div><b>${esc(s.stateNames[x.id][0])}</b>${x.concept ? `<span class="tag">${esc(st.grp.concept)}</span>` : ''}${x.roadmap ? `<span class="tag">Roadmap ${x.roadmap}</span>` : ''}<br><span>${esc(s.stateNames[x.id][1])}</span></div>
        <div class="lbl"><span>${esc(X().comp.b)}</span><span>${esc(X().comp.a)}</span></div>
        <div class="pair"><div class="mini"><img src="assets/states/${x.id}.jpg" alt="${esc(s.cmp.before)} — ${esc(s.stateNames[x.id][0])}" loading="lazy"></div><div class="mini" data-mini="${x.id}"></div></div>
        <a class="btn" href="#compare" data-open="${x.id}">${esc(st.open)} <span class="ms" aria-hidden="true">compare</span></a></article>`).join('')}</div>`;
    $$('[data-mini]', el).forEach(m => {
      const r = document.createElement('div'); m.appendChild(r);
      G.apps.push(new HR.App(r, { concept: 'next', state: m.dataset.mini, lang: G.lang, interactive: false, static: true }));
      const sc = () => { r.style.transform = `scale(${m.clientWidth / 390})`; };
      sc(); const ro = new ResizeObserver(sc); ro.observe(m); (G.obs = G.obs || []).push(ro);
      r.setAttribute('aria-hidden', 'true'); r.inert = true;
    });
    el.onclick = e => { const a = e.target.closest('[data-open]'); if (a) { G.state = a.dataset.open; store.set('state', G.state); } };
  }

  /* ===== Rationale ===== */
  function vRationale(el) {
    const s = S(), r = s.ra;
    const rev = (HR.REVIEW[G.lang] || HR.REVIEW.en || []);
    const nr = X().ra, NR = (HR.NXREV && (HR.NXREV[G.lang] || HR.NXREV.en)) || [];
    el.innerHTML = `<div class="vh"><div><h1>${esc(r.h)}</h1><p>${esc(r.p)}</p></div></div>
      <h2 class="h2" style="margin-top:8px">${esc(nr.nextH)}</h2>
      <div class="dec">${nr.dec.map((d, i) => `<article class="dc"><h3><i>${i + 1}</i>${esc(d[0])}</h3><p style="margin:8px 0 0;color:var(--mut);font-size:15px;line-height:1.5">${esc(d[1])}</p></article>`).join('')}</div>
      ${NR.length ? `<h2 class="h2">${esc(nr.reviewH)}</h2><div class="rev">${NR.map(v => `<div class="rv"><div><b>${esc(v[0])}</b></div><div>${esc(v[1])}</div><div>${esc(v[2])}</div></div>`).join('')}</div>` : ''}
      <h2 class="h2">${esc(X().nav.explore)} · ${esc(r.h)}</h2>
      <div class="dec">${s.decisions.map((d, i) => `<article class="dc"><h3><i>${i + 1}</i>${esc(d[0])}</h3><dl>${r.f.map((f, k) => `<div><dt>${esc(f)}</dt><dd>${esc(d[k + 1])}</dd></div>`).join('')}</dl></article>`).join('')}</div>
      <h2 class="h2">${esc(r.mapH)}</h2>
      <table class="tbl"><thead><tr><th>${esc(r.mapC[0])}</th><th>${esc(r.mapC[1])}</th></tr></thead><tbody>${s.map.map(m => `<tr><td>${esc(m[0])}</td><td>${esc(m[1])}</td></tr>`).join('')}</tbody></table>
      <div class="cols2" style="margin-top:12px">
        <div><h2 class="h2" style="margin-top:44px">${esc(r.devH)}</h2><ol class="lst">${s.devs.map(d => `<li>${esc(d)}</li>`).join('')}</ol></div>
        <div><h2 class="h2" style="margin-top:44px">${esc(r.hypH)}</h2><ol class="lst">${s.hyps.map(d => `<li>${esc(d)}</li>`).join('')}</ol></div>
      </div>
      ${rev.length ? `<h2 class="h2">${esc(r.revH)}</h2><p class="lede">${esc(r.revP)}</p><div class="rev">${rev.map(v => `<div class="rv"><div><b>${esc(v[0])}</b></div><div><small>${esc(v[1][0])}</small>${esc(v[1][1])}</div><div><small>${esc(v[2][0])}</small>${esc(v[2][1])}</div></div>`).join('')}</div>` : ''}
      <h2 class="h2">${esc(r.nextH)}</h2><ol class="lst">${s.open.map(d => `<li>${esc(d)}</li>`).join('')}</ol>`;
  }

  chrome(); route();
}
