// app/core/navigation.js — pilha de navegação, tabs e aberturas
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.nav = HF.nav || {};


HF.nav.skipSplash = function (self) {
    const s = self.state;
    if (s.screen !== 'splash') return;
    self.setState({ screen: s.splashNext || 'home', tab: s.splashTab || 'home', splashNext: null });
    self.scrollTop();
  };


HF.nav.goPage = function (self, key) {
    const patch = { screen: key, stack: [] };
    // Un estado del cromo anterior que esta pantalla no declara la dejaría en blanco.
    const map = self.SCENARIOS[key] || {};
    if (Object.keys(map).length && !map[self.state.estado]) {
      patch.estado = self.baseEstado(key);
      Object.assign(patch, map[patch.estado] || {});
    }
    if (['home', 'purchases', 'holacoins', 'profile'].includes(key)) patch.tab = key;
    if (['country', 'esimDetail', 'checkout', 'processing', 'payError', 'confirm', 'receipt'].includes(key) && !self.state.dest) patch.dest = self.defaultDest();
    // Sin fechas no hay precio: cualquier pantalla del flujo de compra necesita rango.
    if (['checkout', 'processing', 'payError', 'confirm'].includes(key) && !self.hasDates()) { patch.calStart = '2026-08-03'; patch.calEnd = '2026-08-09'; }
    self.setState(patch);
  };

// Las acciones de la cabecera de HolaCoins no navegan: llevan a su sección en la
// misma pantalla. Se busca dentro del teléfono pulsado (en modo comparar hay dos).
// «New blocks» del controlador: navega a la pantalla de la feature si su bloque no está a la
// vista y le da un destello transitorio. En reposo no pinta nada sobre el diseño (30-jul).
HF.nav.goFeat = function (self, f) {
    const flash = () => {
      const els = [...document.querySelectorAll('[data-feat="' + f.id + '"]')];
      if (!els.length) return false;
      els.forEach(el => {
        let sc = el.parentElement;
        while (sc && !(sc.scrollHeight > sc.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
        if (sc) sc.scrollTo({ top: sc.scrollTop + el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 90, behavior: 'smooth' });
        el.classList.remove('hf-feat-flash'); void el.offsetWidth; el.classList.add('hf-feat-flash');
        window.setTimeout(() => el.classList.remove('hf-feat-flash'), 3200);
      });
      return true;
    };
    if (flash()) { self.setState({ featListOpen: false }); return; }
    // Salto a la feature: una pantalla de sesión no se abre sin sesión.
    if (self.state.anon && self.SESSION_ONLY.indexOf(f.screen) !== -1) { self.setState({ featListOpen: false }); return; }
    const patch = { screen: f.screen, stack: [], estado: 'base', featListOpen: false };
    if (['home', 'purchases', 'holacoins', 'profile'].includes(f.screen)) patch.tab = f.screen;
    self.setState(patch);
    window.setTimeout(flash, 450);
  };

HF.nav.scrollToSection = function (self, e, key) {
    const phone = e && e.currentTarget && e.currentTarget.closest('[data-phone]');
    const target = phone && phone.querySelector('[data-hc-section="' + key + '"]');
    if (!target) return;
    let sc = target.parentElement;
    while (sc && !(sc.scrollHeight > sc.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    if (!sc) return;
    const top = sc.scrollTop + target.getBoundingClientRect().top - sc.getBoundingClientRect().top - 16;
    sc.scrollTo({ top, behavior: 'smooth' });
  };

// Verificado el código: se abre sesión y se vuelve a la pantalla que pidió el login
// (Purchases, HolaCoins o Profile). Nunca al login, que ya no tiene sentido.
HF.nav.signIn = function (self, dest) {
    const st = (self.state.stack || []).filter(k => k !== 'login' && k !== 'otp' && k !== 'signup');
    dest = dest || (st.length ? st[st.length - 1] : 'purchases');
    self.setState({ anon: false, otp: '', googleSheet: false, estado: 'base', screen: dest, tab: ['home', 'purchases', 'holacoins', 'profile'].includes(dest) ? dest : self.state.tab, stack: [] });
    self.scrollTop();
  };


// ---- navigation ----
HF.nav.go = function (self, screen) {
    // Sin sesión, una pantalla de sesión no se abre por ningún camino (ni por enlace interno).
    if (self.state.anon && self.SESSION_ONLY.indexOf(screen) !== -1) return;
    self.setState(s => ({ stack: [...s.stack, s.screen], screen })); self.scrollTop();
  };

HF.nav.goTab = function (self, tab) { self.setState({ tab, screen: tab, stack: [], showCalendar: false, showTips: false, showAlwaysOn: false, showCurrency: false }); self.scrollTop(); };

HF.nav.back = function (self) {
    self.setState(s => {
      if (s.showCalendar) return { showCalendar: false };
      if (s.showCoverageCountries) return { showCoverageCountries: false };
      if (s.showDoctor) return { showDoctor: false };
      if (s.doctorPresc) return { doctorPresc: false };
      if (s.showAoCountries) return { showAoCountries: false };
      if (s.showAlwaysOn && s.screen !== 'webview') return { showAlwaysOn: false };
      if (s.benefit) return { benefit: null };
      if (s.showCashback) return { showCashback: false };
      if (s.tip) return { tip: null };
      if (s.shareSheet) return { shareSheet: false };
      if (s.delConfirm && !s.delBusy) return { delConfirm: false };
      if (s.obTracking) return { obTracking: false };
      if (s.obSysNotif) return { obSysNotif: false };
      if (s.obLocSheet) return { obLocSheet: false };
      if (s.obLangSheet) return { obLangSheet: false };
      if (s.countryPicker) return { countryPicker: '' };
      if (s.googleSheet) return { googleSheet: false };
      if (s.showLogout) return { showLogout: false };
      if (s.showCurrency) return { showCurrency: false };
      if (s.showTips) return { showTips: false };
      // M02 · seguro: las hojas del quote form son sub-estados, no pantallas — atrás las cierra
      // sin tocar la configuración de debajo (spec §3).
      if (s.insNatPick) return { insNatPick: false, insSearch: '' };
      if (s.insSheet) return { insSheet: '', insSearch: '', insDraft: null, insDraftIdx: null };
      if (s.cxlAbout) return { cxlAbout: false };
      if (s.cxlSheet) return { cxlSheet: false };
      const st = [...s.stack]; const prev = st.pop();
      return { screen: prev || s.tab, stack: st };
    });
    self.scrollTop();
  };

HF.nav.scrollTop = function (self) { requestAnimationFrame(() => { document.querySelectorAll('.scroll').forEach(el => { if (el.scrollTop) el.scrollTop = 0; }); }); };

// Al entrar a Plans, el carril horizontal se posiciona en la tarjeta activa (planIndex),
// así «Light» desde Home muestra su plan directamente y no arranca en Unlimited.
HF.nav.scrollPlansToActive = function (self) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const rail = document.querySelector('[data-plan-rail]');
      const card = rail && rail.querySelector('[data-plan-card-on="true"]');
      if (rail && card) rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.clientWidth) / 2, behavior: 'auto' });
    }));
  };

// Entrar a una PDP nunca bloquea la compra: se abre con 1 día (hoy) y 1 eSIM ya elegidos,
// así hay precio y el CTA está activo desde el primer segundo. El caso sin fechas sigue
// existiendo como escenario declarado («vacío»), no como estado por defecto.
HF.nav.openDest = function (self, e) { const hoy = self.iso(self.TODAY); self.setState({ dest: e, esims: 1, calStart: hoy, calEnd: hoy, countryTab: 'details' }); self.go('country'); };

HF.nav.openWeb = function (self, title, url) { self.setState({ webTitle: title, webUrl: url || '' }); self.go('webview'); };

HF.nav.openLink = function (self, key) { const l = self.WEB_LINKS[key]; if (l) self.openWeb(l.title, l.url); };
