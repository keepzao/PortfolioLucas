/* Holafly Next — Purchases as a wallet.
   Content and rules from Main's Purchases: one card per eSIM with its installation state and a Refresh,
   the product (plan: billing and renewal; trip: days and data), Install + installation tips while pending,
   the purchase history, and «Traveling somewhere else? Discover plans and short trips». */
(function () {
  const HR = window.HR, P = HR.App.prototype, I = (n, c) => HR.icon(n, c);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const still = app => app.o.static || app.reduced || app.o.reduced || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  HR.PURX = {
    en: { title: 'Purchases', sum: { a: '{n} active', p: '{n} pending install' }, inst: 'eSIM · Installed', pend: 'eSIM · Pending install', refresh: 'Refresh', refreshed: 'Up to date', billing: 'Monthly payment', renews: 'Renews → {d}', finishes: 'Finishes → {d}',
      before: 'Before installing this eSIM <b>check the installation tips</b>', install: 'Install', tips: 'See installation tips', hist: 'History', view: 'View history', used: 'Used', expired: 'Expired',
      other: 'Traveling somewhere else?', otherC: 'Discover plans and short trips', empty: 'No purchases yet', emptyC: 'Your eSIMs and plans will live here.', on: 'On this eSIM' },
    pt: { title: 'Compras', sum: { a: '{n} ativa', p: '{n} com instalação pendente' }, inst: 'eSIM · Instalada', pend: 'eSIM · Instalação pendente', refresh: 'Atualizar', refreshed: 'Tudo atualizado', billing: 'Pagamento mensal', renews: 'Renova → {d}', finishes: 'Termina → {d}',
      before: 'Antes de instalar esta eSIM, <b>confira as dicas de instalação</b>', install: 'Instalar', tips: 'Ver dicas de instalação', hist: 'Histórico', view: 'Ver histórico', used: 'Usada', expired: 'Expirada',
      other: 'Vai viajar para outro lugar?', otherC: 'Descubra planos e viagens curtas', empty: 'Nenhuma compra ainda', emptyC: 'Suas eSIMs e planos vão aparecer aqui.', on: 'Nesta eSIM' },
    es: { title: 'Compras', sum: { a: '{n} activa', p: '{n} pendiente de instalar' }, inst: 'eSIM · Instalada', pend: 'eSIM · Pendiente de instalar', refresh: 'Actualizar', refreshed: 'Todo actualizado', billing: 'Pago mensual', renews: 'Se renueva → {d}', finishes: 'Termina → {d}',
      before: 'Antes de instalar esta eSIM, <b>revisa los consejos de instalación</b>', install: 'Instalar', tips: 'Ver consejos de instalación', hist: 'Historial', view: 'Ver historial', used: 'Usada', expired: 'Caducada',
      other: '¿Viajas a otro sitio?', otherC: 'Descubre planes y viajes cortos', empty: 'Aún no hay compras', emptyC: 'Aquí aparecerán tus eSIMs y planes.', on: 'En esta eSIM' }
  };
  const f = (s, v) => Object.keys(v || {}).reduce((a, k) => a.split('{' + k + '}').join(v[k]), s);

  P.nxPurchases = function () {
    const Pn = this.root.querySelector('[data-screen="purchases"] .hr-scroll'); if (!Pn) return;
    const L = HR.PURX[this.o.lang] || HR.PURX.en, vm = this.vm(), F = HR.FIX, t = this.t.bind(this);
    const d = HR.stateById(this.o.state).d, date = HR.fmtDate(F.renew);
    const pending = vm.phase === 'pending';
    const cc = vm.kind === 'trip' || vm.kind === 'reusable' ? (vm.code || '') : '';
    let card = '';
    if (vm.kind !== 'none' && !vm.anon) {
      const m = vm.metric || {};
      const meter = m.type === 'days' && !pending
        ? `<div class="pw-meter"><div class="nx-days"><div class="tr">${Array.from({ length: m.total }, (_, i) => `<i class="${i < m.used ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div></div><small>${esc(vm.headline)} · ${esc(vm.lines[0])}</small></div>`
        : m.type === 'data' ? `<div class="pw-meter"><div class="pw-bar ${m.pct >= 80 ? 'hi' : m.pct >= 50 ? 'mid' : ''}"><i style="--p:${m.pct}%"></i></div><small>${esc(t('of_gb', { p: m.pct, gb: m.gb }))}</small></div>`
          : m.type === 'unlimited' ? `<div class="pw-meter inf"><svg viewBox="0 0 64 30" aria-hidden="true"><path pathLength="1" d="M18 24c-5.5 0-10-4-10-9s4.5-9 10-9c9.5 0 18.5 18 28 18 5.5 0 10-4 10-9s-4.5-9-10-9c-9.5 0-18.5 18-28 18z"/></svg><small>${esc(t('unlimited'))}</small></div>` : '';
      const sub = vm.kind === 'plan' ? `${esc(L.billing)}<br>${esc(f(vm.phase === 'cancelled' ? L.finishes : L.renews, { d: date }))}` : esc(vm.sub);
      const trips = vm.re ? `<div class="pw-trips"><small>${esc(L.on)}</small>${vm.re.trips.map(x => `<span><img src="${x.flag}" alt="">${esc(x.title)}</span>`).join('')}</div>` : '';
      card = `<article class="pw-card ${pending ? 'is-pending' : ''}" data-cc="${esc(cc)}" data-kind="${vm.kind}">
        <div class="pw-glow" aria-hidden="true"></div>
        <div class="pw-top"><span class="pw-state ${pending ? 'warn' : 'ok'}">${I(pending ? 'download' : 'check')}${esc(pending ? L.pend : L.inst)}</span><button class="pw-refresh" data-pw="refresh" aria-label="${esc(L.refresh)}">${I('history')}<span>${esc(L.refresh)}</span></button></div>
        <button class="pw-main" data-act="details">
          <span class="pw-art ${vm.flag ? 'flag' : ''}"><img src="${vm.flag || vm.art}" alt=""></span>
          <span class="pw-tx"><b>${esc(vm.kind === 'reusable' ? t('re_myesim') : vm.title)}</b><span>${sub}</span></span>
          ${vm.status && !pending ? `<span class="pw-badge ${vm.status.tone}"><i class="sd ${vm.status.tone}"></i>${esc(vm.status.label)}</span>` : ''}
          <span class="pw-chev">${I('chevron')}</span>
        </button>
        ${trips}${meter}
        ${pending ? `<p class="pw-note">${I('bulb')}<span>${L.before}</span></p><button class="hx-btn brand nx-pill" data-act="install">${I('download')}<span>${esc(L.install)}</span></button><button class="nx-link" data-act="tips">${esc(L.tips)}${I('arrow')}</button>` : ''}
      </article>`;
    }
    const hist = F.history.map((h, i) => `<button class="pw-h" data-act="bridge:purchases" style="--n:${i}"><span class="pw-flag"><img src="${HR.FLAG(h.code)}" alt=""></span><span class="pw-tx"><b>${esc(HR.dn(h.dest))} · ${esc(t('days_total', { n: h.days }))}</b><span>${esc(HR.fmtDate(h.date))}</span></span><span class="pw-st ${h.status}">${esc(h.status === 'used' ? L.used : L.expired)}</span></button>`);
    const years = {}; F.history.forEach((h, i) => { const y = h.date.slice(0, 4); (years[y] = years[y] || []).push(hist[i]); });
    const active = vm.kind !== 'none' && !pending ? 1 : 0, pend = pending ? 1 : 0;
    const sum = [active ? f(L.sum.a, { n: active }) : '', pend ? f(L.sum.p, { n: pend }) : ''].filter(Boolean).join(' · ');
    Pn.innerHTML = `<div class="pw">
      <section class="nx-env is-purch" data-tone="${pending ? 'pending' : 'plan'}" data-cc="${esc(cc)}">${this.nxStage()}
        <h1 class="pw-title">${L.title.split(' ').map((w, i) => `<span class="w"><span style="--w:${i}">${esc(w)}</span></span>`).join(' ')}</h1>
        ${sum ? `<p class="pw-sum">${esc(sum)}</p>` : ''}
      </section>
      <section class="pw-sheet">
        ${vm.anon ? `<div class="pw-empty"><img src="main/ds/assets/illustrations/things/empty-box.svg" alt=""><b>${esc(t('p_login'))}</b><button class="hx-btn brand nx-pill" data-act="login">${esc(t('login'))}</button></div>`
          : vm.kind === 'none' ? `<div class="pw-empty"><img src="main/ds/assets/illustrations/things/empty-box.svg" alt=""><b>${esc(L.empty)}</b><p>${esc(L.emptyC)}</p></div>`
          : `<div class="pw-wallet">${card}</div>`}
        ${vm.anon ? '' : `<div class="pw-hh"><h2>${esc(L.hist)}</h2><button class="pw-view" data-act="bridge:purchases">${esc(L.view)}${I('chevron')}</button></div>
        ${Object.keys(years).sort().reverse().map(y => `<p class="pw-year">${y}</p><div class="pw-list">${years[y].join('')}</div>`).join('')}`}
        <button class="pw-other" data-act="search"><span class="pw-iso" aria-hidden="true"><img src="main/assets/isotype-coral.svg" alt=""></span><span class="pw-tx"><b>${esc(L.other)}</b><span>${esc(L.otherC)}</span></span><span class="pw-go">${I('external')}</span></button>
      </section>
    </div>`;
    if (!Pn._pw) {
      Pn._pw = true;
      const scr = Pn.closest('[data-screen]');
      Pn.addEventListener('scroll', () => scr.classList.toggle('kx-scrolled', Pn.scrollTop > 24), { passive: true });
      Pn.addEventListener('click', e => {
        const r = e.target.closest('[data-pw="refresh"]'); if (!r) return;
        const c = r.closest('.pw-card'); if (!c || c.classList.contains('syncing')) return;
        c.classList.add('syncing');
        setTimeout(() => { c.classList.remove('syncing'); c.classList.add('synced'); this.toast((HR.PURX[this.o.lang] || HR.PURX.en).refreshed); setTimeout(() => c.classList.remove('synced'), 900); }, still(this) ? 0 : 1100);
      });
    }
    const root = Pn.querySelector('.pw');
    this.nxMesh(Pn.querySelector('.nx-canvas'), Pn);
    if (!still(this)) root.classList.add('play');
  };

  const goTab = P.goTab;
  P.goTab = function (k) { const r = goTab.apply(this, arguments); if (this.o.concept === 'next' && k === 'purchases') this.nxPurchases(); return r; };
  const renderTabs = P.renderTabs;
  P.renderTabs = function () { const r = renderTabs.apply(this, arguments); if (this.o.concept === 'next') { if (this.tab === 'purchases') this.nxPurchases(); else { const o = this.o.static; this.o.static = true; this.nxPurchases(); this.o.static = o; } } return r; };
})();
