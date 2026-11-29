/* Holafly Next — the consolidated visual language (round 3).
   Extends HR.App with the "next" concept. Everything functional (view model, rules, sheets, search,
   bridges to Main, simulators) is the existing engine; this file only owns composition and behaviour. */
(function () {
  const HR = window.HR, P = HR.App.prototype, I = (n, c, x) => HR.icon(n, c, x);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const N = k => HR.NX[HR.lang] && HR.NX[HR.lang][k] !== undefined ? HR.NX[HR.lang][k] : (HR.NX.en[k] !== undefined ? HR.NX.en[k] : k);
  const QI = { install: 'download', tips: 'bulb', support: 'support', details: 'sim', phone: 'phone', plan: 'tune', dest: 'send', country: 'plane', alwayson: 'shield', plans: 'calendar', trip: 'plus', upcoming: 'luggage' };

  /* ---------- the header overlay: one element that interpolates from expanded to compact ---------- */
  P.nxTop = function (vm) {
    const t = this.t.bind(this);
    const dot = vm.status ? `<i class="sd ${vm.status.tone}"></i>` : '';
    return `<div class="nx-top" data-r="top">
      <div class="nx-mat" aria-hidden="true"></div>
      <button class="nx-av" data-act="tab:profile" aria-label="${esc(t('profile'))}">${vm.anon ? I('person') : '<img class="ph" src="assets/avatar-lucas.jpg" alt="">'}</button>
      <div class="nx-mid"><div class="nx-ct" aria-hidden="true"><b>${esc(vm.anon ? vm.greeting : (vm.kind !== 'none' ? vm.title : vm.greeting))}</b>${vm.status ? `<span>${dot}${esc(vm.status.label)}${vm.headline && vm.metric && vm.metric.type !== 'unlimited' ? ' · ' + esc(vm.headline) : ''}</span>` : ''}</div></div>
      <div class="nx-caps">${vm.anon ? '' : `<button data-act="notifications" aria-label="${esc(t('notifications'))}${vm.unread ? ', ' + esc(t('unread')) : ''}">${I('bell')}${vm.unread ? '<i class="ud"></i>' : ''}</button><span class="sep" aria-hidden="true"></span>`}<button data-act="support" aria-label="${esc(t('support'))}">${I('support')}</button></div>
    </div>`;
  };

  /* ---------- Layer 02 indicators: one per kind of information ---------- */
  function indicator(vm, d) {
    const m = vm.metric || {}, F = HR.FIX;
    if (vm.phase === 'pending') return '';
    if (m.type === 'days') {
      const segs = Array.from({ length: m.total }, (_, i) => `<i class="${i < m.used ? 'on' : ''} ${vm.phase === 'ending' && i === m.used - 1 ? 'last' : ''}" style="--i:${i}"></i>`).join('');
      return `<div class="nx-days" role="img" aria-label="${esc(vm.headline)}"><div class="tr">${segs}</div><div class="lb"><span>${esc(N('day'))} 1</span><span>${esc(N('day'))} ${m.total}</span></div></div>`;
    }
    if (m.type === 'data') {
      const used = +(m.gb * m.pct / 100).toFixed(1), left = +(m.gb - used).toFixed(1);
      const tone = m.pct >= 80 ? 'hi' : m.pct >= 50 ? 'mid' : 'ok';
      return `<div class="nx-data ${tone}" role="img" aria-label="${esc(HR.t('of_gb', { p: m.pct, gb: m.gb }))}"><div class="nums"><b>${left}<small> GB</small></b><span>${esc(N('left'))}</span><em>${esc(N('of'))} ${m.gb} GB</em></div><div class="bar"><i data-w="${m.pct}"></i></div><div class="lb"><span>${used} GB ${esc(N('used'))}</span><span>${m.pct}%</span></div></div>`;
    }
    return '';
  }
  function facts(vm, d) {
    const t = HR.t, F = HR.FIX, date = HR.fmtDate(F.renew);
    const f = [];
    if (d.kind === 'plan' && d.plan === 'unlimited') {
      f.push([N('hotspot'), N('included')], d.phase === 'cancelled' ? [N('finishes'), date] : [N('renews'), date]);
    } else if (d.kind === 'plan') f.push([N('billing'), N('monthly')], [N('hotspot'), N('included')], [N('renews'), date]);
    else if (d.kind === 'ao') f.push([N('price'), t('st_free')], [N('coverage'), N('global')], [N('cycle'), N('monthly')]);
    else if (d.kind === 'trip') f.push([N('data'), t('unlimited')], [N('validity'), t('days_total', { n: F.trip.days })], [N('coverage'), HR.dn(F.trip.dest)]);
    if (!f.length || vm.phase === 'pending') return '';
    return `<dl class="nx-facts" style="--n:${f.length}">${f.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>`;
  }
  function display(vm, d) {
    const t = HR.t, F = HR.FIX;
    if (d.kind === 'plan' && d.plan === 'unlimited') return `<h2 class="nx-disp"><span>${esc(N('unl1'))}</span><span class="l2">${esc(N('unl2'))}<svg class="inf" viewBox="0 0 64 30" aria-hidden="true"><path pathLength="1" d="M18 24c-5.5 0-10-4-10-9s4.5-9 10-9c9.5 0 18.5 18 28 18 5.5 0 10-4 10-9s-4.5-9-10-9c-9.5 0-18.5 18-28 18z"/></svg></span></h2><p class="nx-sub">${esc(N('global_plan'))}</p>`;
    if (d.kind === 'plan') return `<h2 class="nx-disp"><span>${esc(N('light1'))}</span><span class="l2 soft">${esc(N('light2'))}</span></h2>`;
    if (d.kind === 'ao') return `<h2 class="nx-disp"><span>Always On</span></h2><p class="nx-sub">${esc(N('ao_sub'))}</p>`;
    if (d.kind === 'trip') return `<h2 class="nx-disp"><span>${esc(HR.dn(F.trip.dest))}</span></h2><p class="nx-sub">${esc(vm.phase === 'pending' ? t('trip_days', { d: F.trip.days }) : vm.headline + ' · ' + vm.lines[0])}</p>`;
    return '';
  }

  /* ---------- the hero value: the one thing that matters, set big (Revolut's balance, Holafly's connection) ---------- */
  function heroValue(vm, d) {
    const t = HR.t, F = HR.FIX, m = vm.metric || {};
    const eyeTitle = vm.kind === 'reusable' ? t('re_myesim') : vm.kind === 'ao' && vm.upcoming ? t('plan_ao') : vm.kind === 'plan' || vm.kind === 'ao' ? vm.title : N('your_esim');
    const eye = eyeTitle + ' · ' + (vm.status ? vm.status.label : '');
    if (vm.re && !vm.re.installed && vm.re.trips.length > 1) return { eye, big: vm.re.trips.map(x => x.title).join(' + '), unit: '', cap: vm.re.trips[0].sub };
    if (m.type === 'data') { const left = +(m.gb - m.gb * m.pct / 100).toFixed(1); return { eye, big: String(left), unit: 'GB', cap: t('of_gb', { p: m.pct, gb: m.gb }) }; }
    if (m.type === 'unlimited' || (vm.kind === 'plan' && vm.plan !== 'light')) return { eye, big: N('unl1') === 'Unlimited' ? 'Unlimited' : N('unl1') + ' ' + N('unl2'), unit: '', inf: true, cap: vm.phase === 'cancelled' ? t('finishes', { date: HR.fmtDate(F.renew) }) : vm.phase === 'pending' ? N('global_plan') : t('renews', { date: HR.fmtDate(F.renew) }) };
    if (vm.kind === 'trip' || vm.kind === 'reusable') return { eye, big: vm.title, unit: '', cap: vm.phase === 'pending' || vm.phase === 'ready' ? t('trip_days', { d: m.total || F.trip.days }) : vm.headline + ' · ' + vm.lines[0] };
    return { eye, big: vm.title || '', unit: '', cap: vm.lines[0] || '' };
  }

  /* ---------- the Home ---------- */
  P.hNext = function (vm) {
    const t = this.t.bind(this), F = HR.FIX, d = HR.stateById(this.o.state).d;
    const ctx = vm.status ? '' : `<p class="nx-ctx">${esc(vm.anon ? N('guest_ctx') : N('new_ctx'))}</p>`;
    const qs = vm.quick.filter(q => q.id !== 'support');
    const quick = qs.length ? `<div class="nx-quick" data-r="quick">${qs.map((q, i) => `<button class="nx-q ${i === 0 && vm.phase === 'pending' ? 'pri' : ''}" data-act="${q.id}"><span class="c">${I(QI[q.id] || 'chevron')}</span><span class="l">${esc(q.label)}</span></button>`).join('')}</div>` : '';
    const split = s => s.split(' ').map((w, i) => `<span class="w" aria-hidden="true"><span style="--w:${i}">${esc(w)}</span></span>`).join(' ');
    const greet = vm.greeting.replace(/^¡/, '').replace(/!$/, '');
    const env = vm.kind === 'none'
      ? `<section class="nx-env is-open" data-a>${this.nxStage()}
          <p class="nx-hello"><span class="dot" aria-hidden="true"></span>${esc(greet)}</p>
          <h1 class="nx-hi" aria-label="${esc(vm.headline)}">${split(vm.headline)}</h1>
          <p class="nx-lede">${esc(vm.lines[0])}</p>
          <button class="nx-search glass" data-act="search" data-search>${I('search')}<span>${esc(t('where'))}</span><i class="go" aria-hidden="true">${I('arrow')}</i></button>
        </section>`
      : (() => {
        const h = heroValue(vm, d), tone = vm.phase === 'pending' ? 'pending' : (vm.kind === 'reusable' ? 'trip' : vm.kind);
        const cc = (vm.kind === 'trip' || vm.kind === 'reusable') ? (vm.re ? vm.re.trips.map(x => (x.flag.match(/\/([a-z]{2})\.[a-z]+$/i) || [])[1] || '').join(',') : (vm.code || '')) : '';
        return `<section class="nx-env is-hero" data-tone="${tone}" data-cc="${esc(cc.toUpperCase())}" data-a>${this.nxStage()}
        <h1 class="nx-hello2">${split(greet)}</h1>
        <button class="nx-hv" data-act="details" aria-label="${esc(h.eye + '. ' + h.big + (h.unit ? ' ' + h.unit : '') + '. ' + h.cap + '. ' + t('details'))}">
          <span class="nx-eye" aria-hidden="true"><i class="sd ${vm.status.tone}"></i>${esc(h.eye)}</span>
          <span class="nx-big nx-hi ${h.big.length > 9 ? 'long' : ''}" aria-hidden="true">${h.big.split(' ').map((w, wi, arr) => `<span class="wd">${[...w].map((ch, ci) => `<span class="ch" style="--c:${arr.slice(0, wi).join('').length + ci}">${esc(ch)}</span>`).join('')}</span>`).join(' ')}${h.unit ? `<small>${esc(h.unit)}</small>` : ''}${h.inf ? '<svg class="inf" viewBox="0 0 64 30"><path pathLength="1" d="M18 24c-5.5 0-10-4-10-9s4.5-9 10-9c9.5 0 18.5 18 28 18 5.5 0 10-4 10-9s-4.5-9-10-9c-9.5 0-18.5 18-28 18z"/></svg>' : ''}</span>
          <span class="nx-cap" aria-hidden="true">${esc(h.cap)}${I('chevron')}</span>
        </button>
        ${quick}
      </section>`; })();
    let dash;
    if (vm.kind === 'none') {
      dash = '';
    } else if (vm.re) {
      const ic = vm.primary && vm.primary.id === 'install' ? I('download') : vm.primary && vm.primary.id === 'days' ? I('plus') : '';
      const rows = vm.re.trips.map(x => `<button class="nx-conn" data-act="details"><span class="art flag"><img src="${x.flag}" alt=""></span><span class="tx"><b>${esc(x.title)}</b><span>${esc(x.sub)}</span></span><span class="st ${vm.re.installed ? 'ok' : 'warn'}"><i class="sd ${vm.re.installed ? 'ok' : 'warn'}"></i>${esc(vm.re.installed ? t('re_active') : t('st_pending'))}</span></button>`).join('');
      dash = `<section class="nx-dash nx-re" data-r="hero" data-a>
          ${vm.re.installed
            ? `<div data-sw>${indicator(vm, d)}${facts(vm, { kind: 'trip' })}</div>`
            : `<h2 class="nx-re-h" style="margin-top:0">${esc(t('re_on'))}<i>${vm.re.trips.length}</i></h2><div class="nx-re-list">${rows}</div>${vm.strip ? `<p class="nx-steer">${esc(vm.strip)}</p>` : ''}`}
          ${vm.primary ? `<button class="hx-btn ${vm.primary.variant} nx-pill" data-act="${vm.primary.id}" data-r="cta">${ic}<span>${esc(vm.primary.label)}</span></button>` : ''}
          ${vm.link ? `<button class="nx-link" data-act="${vm.link.id}">${esc(vm.link.label)}${I('arrow')}</button>` : ''}
        </section>`;
    } else if (vm.upcoming) {
      dash = `<section class="nx-dash" data-r="hero" data-a>
          <h2 class="nx-eyebrow">${esc(N('connections'))}</h2>
          <button class="nx-conn" data-act="details"><span class="art" data-orb><img src="${vm.art}" alt=""></span><span class="tx"><b>Always On</b><span>${esc(t('of_gb', { p: vm.metric.pct, gb: 1 }))}</span><i class="mb ${vm.metric.pct >= 80 ? 'hi' : vm.metric.pct >= 50 ? 'mid' : ''}"><i data-w="${vm.metric.pct}"></i></i></span><span class="st ok"><i class="sd ok"></i>${esc(t('st_active'))}</span></button>
          <button class="nx-conn" data-act="upcoming"><span class="art flag"><img src="${vm.upcoming.flag}" alt=""></span><span class="tx"><b>${esc(vm.upcoming.title)}</b><span>${esc(vm.upcoming.sub)}</span></span><span class="st warn"><i class="sd warn"></i>${esc(t('st_pending'))}</span></button>
          ${vm.primary ? `<button class="hx-btn ${vm.primary.variant} nx-pill" data-act="${vm.primary.id}" data-r="cta"><span>${esc(vm.primary.label)}</span></button>` : ''}
          ${vm.link ? `<button class="nx-link" data-act="${vm.link.id}">${esc(vm.link.label)}${I('arrow')}</button>` : ''}</section>`;
    } else {
      const art = vm.flag ? `<span class="art flag" data-orb><img src="${vm.flag}" alt=""></span>` : `<span class="art" data-orb><img src="${vm.art}" alt=""></span>`;
      const phoneBlock = vm.primary && vm.primary.id === 'phone'
        ? `<div class="nx-offer"><span class="ic">${I('phone')}</span><div class="tx"><b>${esc(N('num_t'))}</b><span>${esc(N('num_c'))}</span></div><button class="hx-btn brand nx-pill" data-act="phone" data-r="cta">${esc(vm.primary.label)}</button></div>` : '';
      const other = vm.primary && vm.primary.id !== 'phone'
        ? `<button class="hx-btn ${vm.primary.variant} nx-pill" data-act="${vm.primary.id}" data-r="cta">${vm.primary.id === 'install' ? I('download') : ''}<span>${esc(vm.primary.label)}</span></button>` : '';
      dash = `<section class="nx-dash ${vm.phase === 'pending' ? 'is-pending' : ''}" data-r="hero" data-a>
          <div data-sw>${indicator(vm, d)}${facts(vm, d)}</div>
          ${vm.offline ? `<div class="nx-note">${I('cloudoff')}<span><b>${esc(t('offline_t'))}</b> ${esc(t('offline_c'))}</span></div>` : ''}
          ${vm.strip ? `<p class="nx-steer">${esc(vm.strip)}</p>` : ''}
          ${vm.warn ? `<div class="nx-note warn">${I('warning')}<span>${esc(vm.warn)}</span></div>` : ''}
          ${vm.phone ? `<button class="nx-phone" data-act="copy"><span class="flag"><img src="${vm.phone.flag}" alt=""></span><span class="tx"><small>${esc(t('phone_label'))}</small><b>${esc(vm.phone.number)}</b></span><span class="cp">${I('copy')}<span class="sr">${esc(t('copy'))}</span></span></button>` : ''}
          ${phoneBlock}${other}
          ${vm.link ? `<button class="nx-link" data-act="${vm.link.id}">${esc(vm.link.label)}${I('arrow')}</button>` : ''}
        </section>`;
    }
    return `<div class="nx-page">${env}${dash}${this.nxPlans(vm, vm.kind === 'none')}${this.nxEco(vm)}${this.nxDiscover(vm)}</div>`;
  };
  P.nxSearch = function () { return `<button class="nx-search" data-act="search" data-search>${I('search')}<span>${esc(this.t('where'))}</span></button>`; };

  /* ---------- Layer 04: travel and discovery ---------- */
  P.nxDiscover = function (vm) {
    const t = this.t.bind(this), F = HR.FIX;
    const photo = { Europe: ['assets/dest/europe-alfama.jpg', 'Arne Müseler · CC BY-SA 3.0 de'], Mexico: ['assets/dest/mexico-bellas.jpg', 'X. Q. Contreras Castillo · CC BY-SA 3.0'] };
    const feat = F.featured.find(f => photo[f.name]);
    const featured = feat ? `<button class="nx-feat" data-act="dest:${esc(feat.name)}"><span class="ph"><img src="${photo[feat.name][0]}" alt="" loading="lazy"></span><span class="tx"><b>${esc(HR.dn(feat.name))}</b><span>${esc(N('dest_sub'))}</span></span><span class="go" aria-hidden="true">${I('arrow')}</span><small class="cr" aria-hidden="true">${esc(photo[feat.name][1])}</small></button>` : '';
    const cards = F.featured.filter(f => f !== feat).sort((a, b) => (photo[b.name] ? 1 : 0) - (photo[a.name] ? 1 : 0)).map(f => {
      const ph = photo[f.name];
      if (ph) return `<button class="nx-pc ph" data-act="dest:${esc(f.name)}"><img src="${ph[0]}" alt="" loading="lazy"><span class="tx"><b>${esc(HR.dn(f.name))}</b><span>${esc(N('dest_sub'))}</span><small class="cr" aria-hidden="true">${esc(ph[1])}</small></span></button>`;
      return `<button class="nx-pc fl" data-act="dest:${esc(f.name)}"><img class="flag" src="${HR.FLAG(f.code)}" alt=""><span class="tx"><b>${esc(HR.dn(f.name))}</b><span>${esc(N('dest_sub'))}</span></span></button>`;
    }).join('');
    return `<section class="nx-sec" data-r="dest" data-a>
        <div class="nx-sh"><h2>${esc(vm.kind !== 'none' ? t('add_dest') : t('discover'))}</h2></div>
        ${vm.kind !== 'none' ? this.nxSearch() : ''}
        ${featured}
        <div class="nx-rail">${cards}<button class="nx-pc more" data-act="search">${I('globe')}<b>${esc(t('more_dest'))}</b>${I('arrow')}</button></div>
      </section>`;
  };
  /* ---------- Holafly Plans: the strategic product, given its own stage ---------- */
  P.nxPlans = function (vm, first) {
    const L = HR.PLANX[this.o.lang] || HR.PLANX.en, d = HR.stateById(this.o.state).d;
    if (vm.kind === 'plan' && d.plan === 'unlimited') return '';
    const onlyUnl = vm.kind === 'plan' && d.plan === 'light';
    const card = (k) => {
      const p = L.p[k], unl = k === 'unlimited';
      return `<button class="nx-plan ${unl ? 'unl' : 'lgt'}" data-act="plans">
        ${unl ? `<span class="pop">${esc(L.popular)}</span>` : ''}
        <span class="pa"><img src="${HR.PLAN_ART[k]}" alt=""></span>
        <b class="pn">${esc(p.name)}</b>
        <span class="pt">${esc(p.tag)}</span>
        <span class="pp"><b>${esc(p.price)}</b><small>${esc(L.month)}</small></span>
        <ul>${p.f.map(x => `<li>${I('check')}${esc(x)}</li>`).join('')}</ul>
        <span class="pg">${esc(L.cta)}${I('arrow')}</span>
      </button>`;
    };
    return `<section class="nx-sec nx-plansx ${first ? 'nx-first' : ''}" data-r="plans" data-a>
      <p class="px-ey"><img src="main/assets/isotype-coral.svg" alt="">${esc(L.ey)}</p>
      <h2 class="px-h">${esc(onlyUnl ? L.up : L.h)}</h2>
      <p class="px-sub">${esc(L.sub)}</p>
      <div class="px-cards ${onlyUnl ? 'one' : ''}">${card('unlimited')}${onlyUnl ? '' : card('light')}</div>
      <button class="px-all" data-act="plans">${esc(L.all)}${I('chevron')}</button>
    </section>`;
  };
  /* ---------- Layer 05: the Holafly ecosystem ---------- */
  P.nxEco = function (vm) {
    const t = this.t.bind(this), F = HR.FIX;
    const ao = `<button class="nx-w ao" data-act="alwayson"><span class="ic">${I('shield')}</span><b>${esc(t('ao_t'))}</b><p>${esc(vm.anon ? t('ao_anon') : t('ao_c'))}</p><span class="free">${esc(t('st_free'))}</span></button>`;
    if (vm.anon) return `<section class="nx-sec" data-r="benefits" data-a><div class="nx-sh"><h2>${esc(t('included'))}</h2></div><div class="nx-eco one">${ao}</div></section>`;
    return `<section class="nx-sec" data-r="benefits" data-a><div class="nx-sh"><h2>${esc(t('included'))}</h2></div>
      <button class="nx-ref" data-act="referral"><span class="tx"><span class="ey">${I('gift')}${esc(N('refer_ey'))}</span><b>${esc(t('refer_t'))}</b><span>${esc(t('refer_c'))}</span><span class="go">${esc(N('invite'))}${I('arrow')}</span></span><img src="main/assets/refer-friends.png" alt=""></button>
      <div class="nx-eco"><button class="nx-w coins" data-act="tab:holacoins"><span class="ey"><i class="coin" aria-hidden="true"></i>${esc(t('coins_t'))}</span><b class="big">${F.coins}</b><p>${esc(t('c_level', { tier: F.tier }))} · ${esc(t('c_points', { a: F.points, b: F.nextPoints }))}</p></button>${ao}</div>
    </section>`;
  };

  /* ---------- floating navigation: one capsule, a lens that travels, progressive wash ---------- */
  /* tab icons with a fill layer: outline at rest, filled when selected (the fill grows from the centre) */
  const TABI = {
    home: ['<path d="M4.5 10.2 12 4l7.5 6.2V19a1.5 1.5 0 0 1-1.5 1.5h-3.25v-5.25h-5.5v5.25H6A1.5 1.5 0 0 1 4.5 19z"/>', '<path d="M4.5 10.2 12 4l7.5 6.2V19a1.5 1.5 0 0 1-1.5 1.5h-3.25v-5.25h-5.5v5.25H6A1.5 1.5 0 0 1 4.5 19z"/>', ''],
    bag: ['<path d="M5.6 8.5h12.8l-.95 10.6a1.6 1.6 0 0 1-1.6 1.4H8.15a1.6 1.6 0 0 1-1.6-1.4z"/>', '<path d="M5.6 8.5h12.8l-.95 10.6a1.6 1.6 0 0 1-1.6 1.4H8.15a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M9 8.5V7.4a3 3 0 0 1 6 0v1.1"/>', ''],
    phone: ['<path d="M7.3 4.2h2.4l1.6 3.9-2 1.5a10.4 10.4 0 0 0 5.1 5.1l1.5-2 3.9 1.6v2.4a2.7 2.7 0 0 1-2.9 2.7A14 14 0 0 1 4.6 7.1a2.7 2.7 0 0 1 2.7-2.9z"/>', '<path d="M7.3 4.2h2.4l1.6 3.9-2 1.5a10.4 10.4 0 0 0 5.1 5.1l1.5-2 3.9 1.6v2.4a2.7 2.7 0 0 1-2.9 2.7A14 14 0 0 1 4.6 7.1a2.7 2.7 0 0 1 2.7-2.9z"/>', ''],
    luggage: ['<rect x="6.2" y="7.2" width="11.6" height="12.6" rx="2.4"/>', '<rect x="6.2" y="7.2" width="11.6" height="12.6" rx="2.4"/><path d="M9.6 7.2V4.6h4.8v2.6M9.4 19.8v1.2M14.6 19.8v1.2"/>', '<path d="M10 11v5M14 11v5"/>']
  };
  const tabIcon = n => `<svg class="ni tabi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><g class="fl" stroke="none" fill="currentColor">${TABI[n][0]}</g><g class="ol">${TABI[n][1]}</g><g class="in">${TABI[n][2]}</g></svg>`;
  P.nxNav = function () {
    const t = this.t.bind(this);
    const tabs = [['home', 'home', t('tab_home')], ['purchases', 'bag', t('tab_purchases')], ['numbers', 'phone', t('tab_numbers')], ['kit', 'luggage', t('tab_kit')]];
    const cur = k => this.tab === k ? 'aria-current="page"' : '';
    return `<div class="nx-wash" aria-hidden="true"><i></i></div><nav class="nav-slot nx-dock" data-r="tabbar" aria-label="${esc(t('nav'))}"><div class="nx-nav"><span class="lens" aria-hidden="true"></span>${tabs.map(([k, i, l], n) => `<button class="tab" style="--n:${n}" data-tab="${k}" ${cur(k)} aria-label="${esc(l)}">${TABI[i] ? tabIcon(i) : I(i)}<span class="lbl" aria-hidden="true">${esc(k === 'kit' ? N('kit_short') : l)}</span></button>`).join('')}</div><button class="nx-orb" data-tab="holacoins" ${cur('holacoins')} aria-label="${esc(t('tab_coins'))}"><span class="coin" aria-hidden="true"></span></button></nav>`;
  };

  /* ---------- scroll choreography (expanded → compact header, compact nav) ---------- */
  P.nxScroll = function (y) {
    const r = this.root, k = clamp(y / 96, 0, 1);
    if (!this._nxEls || !this._nxEls.top || !this._nxEls.top.isConnected || !this._nxEls.hi || !this._nxEls.hi.isConnected) this._nxEls = { top: r.querySelector('.nx-top'), hi: this.scrollEl.querySelector('.nx-hi'), ctx: this.scrollEl.querySelector('.nx-ctx'), ct: r.querySelector('.nx-ct') };
    const E = this._nxEls; if (this._nxRM == null) this._nxRM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); const rm = this.reduced || this.o.reduced || this._nxRM;
    if (E.top) E.top.style.setProperty('--k', k.toFixed(3));
    if (E.hi) { E.hi.style.transform = rm ? '' : `translateY(${(y * .12).toFixed(1)}px) scale(${(1 - k * .06).toFixed(3)})`; E.hi.style.opacity = String(1 - clamp((y - 4) / 40, 0, 1)); }
    if (E.ctx) E.ctx.style.opacity = String(1 - clamp(y / 48, 0, 1));
    const cmp = k > .98; if (cmp !== this._nxCmp) { this._nxCmp = cmp; if (E.top) E.top.classList.toggle('is-compact', cmp); if (E.ct) E.ct.setAttribute('aria-hidden', String(!cmp)); }
    const dy = y - (this._ny || 0);
    if (Math.abs(dy) > 6 || y < 40) r.classList.toggle('nav-compact', y > 120 && (dy > 0 || (r.classList.contains('nav-compact') && Math.abs(dy) <= 6)));
    this._ny = y;
  };
  /* lens follows the tab with a spring on its index — tabs never move to make room */
  P.nxLens = function (instant) {
    const nav = this.root.querySelector('.nx-nav'); if (!nav) return;
    const order = ['home', 'purchases', 'numbers', 'kit'], i = order.indexOf(this.tab);
    const lens = nav.querySelector('.lens'); if (!lens) return;
    if (i < 0) { lens.style.opacity = 0; return; } lens.style.opacity = 1;
    const from = this._lensI == null ? i : this._lensI;
    if (this._lensStop) this._lensStop();
    const set = v => { this._lensI = v; lens.style.setProperty('--li', v.toFixed(4)); const s = 1 + Math.min(.12, Math.abs(v - Math.round(v)) * .3); lens.style.setProperty('--ls', s.toFixed(3)); };
    if (instant || this.reduced) return set(i);
    this._lensStop = HR.spring(from, i, { stiffness: 420, damping: 40, onUpdate: set });
  };
  /* consumption bars and the infinity mark draw in when the state appears */
  P.nxReveal = function (anim) {
    const els = this.scrollEl;
    els.querySelectorAll('.nx-data .bar i, .nx-conn .mb > i').forEach(b => { const w = b.dataset.w + '%'; if (this.o.static || this.reduced) b.style.width = w; else { b.style.width = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.width = w; })); } });
    const seg = els.querySelector('.nx-days'); if (seg) seg.classList.toggle('go', true);
    const inf = els.querySelector('.nx-disp .inf'); if (inf && !this.o.static && !this.reduced && anim) { inf.classList.remove('draw'); void inf.getBoundingClientRect(); inf.classList.add('draw'); }
  };
})();
