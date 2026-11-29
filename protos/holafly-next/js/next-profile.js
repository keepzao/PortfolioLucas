/* Holafly Next — Profile.
   Items and grouping from Main's Profile: invite banner (give 5 %, get €5), Profile (Personal information,
   Purchase receipts), Preferences (Settings · currency and language), Help center (Guides, FAQ — New —,
   Contact support), Legal (Terms and conditions, Privacy policy), Log out. Identity for this demo: Lucas Reis. */
(function () {
  const HR = window.HR, P = HR.App.prototype, I = (n, c) => HR.icon(n, c);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const still = app => app.o.static || app.reduced || app.o.reduced || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  HR.ME = { name: 'Lucas Reis', email: 'lucas.reis@holafly.com', photo: 'assets/avatar-lucas.jpg' };

  HR.PROFX = {
    en: { title: 'Profile', invite: 'Invite friends. Give 5%, get €5.', g: ['Profile', 'Preferences', 'Help center', 'Legal'], info: 'Personal information', receipts: 'Purchase receipts', settings: 'Settings', setV: 'EUR · English', lang: 'Language', langV: 'English',
      guides: 'Guides', faq: 'FAQ', support: 'Contact support', terms: 'Terms and conditions', privacy: 'Privacy policy', out: 'Log out', isNew: 'New', level: 'Silver level', coins: '{n} HolaCoins', web: 'Opens on holafly.com (outside the prototype).', bye: 'Concept · logging out is not simulated here.' },
    pt: { title: 'Perfil', invite: 'Indique amigos. Dê 5%, ganhe €5.', g: ['Perfil', 'Preferências', 'Central de ajuda', 'Legal'], info: 'Informações pessoais', receipts: 'Recibos de compra', settings: 'Configurações', setV: 'EUR · Português', lang: 'Idioma', langV: 'Português',
      guides: 'Guias', faq: 'Perguntas frequentes', support: 'Falar com o suporte', terms: 'Termos e condições', privacy: 'Política de privacidade', out: 'Sair', isNew: 'Novo', level: 'Nível Silver', coins: '{n} HolaCoins', web: 'Abre em holafly.com (fora do protótipo).', bye: 'Conceito · sair da conta não é simulado aqui.' },
    es: { title: 'Perfil', invite: 'Invita amigos. Regala 5%, gana 5 €.', g: ['Perfil', 'Preferencias', 'Centro de ayuda', 'Legal'], info: 'Información personal', receipts: 'Recibos de compra', settings: 'Ajustes', setV: 'EUR · Español', lang: 'Idioma', langV: 'Español',
      guides: 'Guías', faq: 'Preguntas frecuentes', support: 'Contactar con soporte', terms: 'Términos y condiciones', privacy: 'Política de privacidad', out: 'Cerrar sesión', isNew: 'Nuevo', level: 'Nivel Silver', coins: '{n} HolaCoins', web: 'Se abre en holafly.com (fuera del prototipo).', bye: 'Concepto · cerrar sesión no se simula aquí.' }
  };

  P.nxProfile = function () {
    const R = this.root.querySelector('[data-screen="profile"] .hr-scroll'); if (!R) return;
    const L = HR.PROFX[this.o.lang] || HR.PROFX.en, vm = this.vm(), F = HR.FIX;
    if (vm.anon) return;
    const row = (ic, label, act, extra, tone) => `<button class="pf-row" ${act}><span class="pf-ic ${tone || ''}">${I(ic)}</span><span class="pf-l">${esc(label)}</span>${extra || ''}${I('chevron', 'pf-ch')}</button>`;
    const isNew = `<span class="pf-new">${esc(L.isNew)}</span>`;
    const groups = [
      [L.g[0], row('person', L.info, 'data-act="bridge:personalInfo"', '', 'pk') + row('history', L.receipts, 'data-act="tab:purchases"', '', 'pk')],
      [L.g[1], row('tune', L.settings, 'data-act="bridge:settings"', `<span class="pf-v">${esc(L.setV)}</span>`, 'bl') + row('globe', L.lang, 'data-act="bridge:language"', `<span class="pf-v">${esc(L.langV)}</span>`, 'bl')],
      [L.g[2], row('bulb', L.guides, 'data-pf="web"', isNew, 'gr') + row('help', L.faq, 'data-pf="web"', isNew, 'gr') + row('support', L.support, 'data-act="bridge:support"', '', 'gr')],
      [L.g[3], row('shield', L.terms, 'data-pf="web"', '', 'nt') + row('external', L.privacy, 'data-pf="web"', '', 'nt')]
    ];
    R.innerHTML = `<div class="pf">
      <section class="nx-env is-prof" data-tone="plan">${this.nxStage()}<button class="pf-back" data-act="tab:home" aria-label="${esc(this.t('back') !== 'back' ? this.t('back') : 'Back')}">${I('back')}</button>
        <div class="pf-av"><svg class="pf-ring" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="pfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF5A6F"/><stop offset=".5" stop-color="#BD78B8"/><stop offset="1" stop-color="#62A0FF"/></linearGradient></defs><circle cx="60" cy="60" r="56" pathLength="1"/></svg><img src="${HR.ME.photo}" alt="${esc(HR.ME.name)}"></div>
        <h1 class="pf-name">${HR.ME.name.split(' ').map((w, i) => `<span class="w"><span style="--w:${i}">${esc(w)}</span></span>`).join(' ')}</h1>
        <p class="pf-mail">${esc(HR.ME.email)}</p>
        <div class="pf-chips"><button class="pf-chip" data-act="tab:holacoins"><span class="cx-medal sm m-silver" aria-hidden="true"><i></i><b>H</b></span>${esc(L.level)}</button><button class="pf-chip" data-act="tab:holacoins"><span class="pf-coin" aria-hidden="true"></span>${esc(L.coins.replace('{n}', F.coins))}</button></div>
      </section>
      <section class="pf-sheet">
        <button class="pf-invite" data-act="referral"><img src="main/assets/coins-stack.png" alt=""><b>${esc(L.invite)}</b>${I('chevron')}</button>
        ${groups.map((g, i) => `<h2 class="pf-gh" style="--n:${i}">${esc(g[0])}</h2><div class="pf-group" style="--n:${i}">${g[1]}</div>`).join('')}
        <button class="pf-out" data-pf="out">${I('logout')}<span>${esc(L.out)}</span></button>
      </section>
    </div>`;
    if (!R._pf) {
      R._pf = true;
      const scr = R.closest('[data-screen]');
      R.addEventListener('scroll', () => scr.classList.toggle('kx-scrolled', R.scrollTop > 24), { passive: true });
      R.addEventListener('click', e => {
        const b = e.target.closest('[data-pf]'); if (!b) return;
        const L2 = HR.PROFX[this.o.lang] || HR.PROFX.en;
        this.toast(b.dataset.pf === 'out' ? L2.bye : L2.web);
      });
    }
    this.nxMesh(R.querySelector('.nx-canvas'), R);
    if (!still(this)) R.querySelector('.pf').classList.add('play');
  };

  const goTab = P.goTab;
  P.goTab = function (k) { const r = goTab.apply(this, arguments); if (this.o.concept === 'next' && k === 'profile') this.nxProfile(); return r; };
  const renderTabs = P.renderTabs;
  P.renderTabs = function () { const r = renderTabs.apply(this, arguments); if (this.o.concept === 'next') { if (this.tab === 'profile') this.nxProfile(); else { const o = this.o.static; this.o.static = true; this.nxProfile(); this.o.static = o; } } return r; };
})();
