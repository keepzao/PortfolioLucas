// prototype/launcher.js — launcher do protótipo (tipos de usuário, entrada/saída)
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.launcher = HF.launcher || {};


// ============================================================
//  TIPOS DE USUARIO DEL LAUNCHER
//  Un tipo es un parche de estado, no un set de pantallas aparte.
//  Reglas de negocio para el handoff:
//  - anon: comprar no exige cuenta; el checkout es el de invitado.
//  - new: sesión abierta y cero pedidos → Purchases en estado vacío.
//  - active: sesión abierta con los pedidos del fixture (eSIMs vivas).
// ============================================================



// Entrar = estado limpio + versión + tipo de usuario + pantalla de entrada.
// Nunca arrastra lo hecho en una entrada anterior (decisión 30-jul).
HF.launcher.enterPrototype = function (self) {
    const s = self.state;
    // 'first open' entra por el onboarding: es el único camino real de una app recién instalada…
    // …salvo que se pida una pantalla concreta, que es lo que hace un ENLACE (una transferencia
    // recibida, por ejemplo): el deep link salta el onboarding, igual que en la app real.
    const wanted = (s.luUser === 'first' && (!s.luScreen || s.luScreen === 'home')) ? 'onboarding' : s.luScreen;
    const wantsAnon = s.luUser === 'anon' || s.luUser === 'first';
    const screen = self.pagesFor(s.luVersion, wantsAnon).some(p => p[0] === wanted) ? wanted : 'home';
    const map = self.SCENARIOS[screen] || {};
    // El tipo de usuario elige el escenario cuando la pantalla tiene uno para ese caso: así
    // «first open» entra en 'sin-cuenta' y «eSIM pending to install» en 'esim-sin-instalar' sin
    // que haya que tocar el desplegable de estado (que es lo que hacía fingir otro usuario).
    // «Logged in, active eSIMs» entra en el escenario de receptor CON eSIM instalada y en uso
    // (18-sep): el caso 2 del feature. Así los tres flujos del receptor se alcanzan eligiendo
    // usuario, sin tocar el desplegable de estado.
    const byUser = { first: ['sin-sesion', 'sin-cuenta'], anon: ['sin-sesion', 'sin-cuenta'], pending: ['esim-sin-instalar'], active: ['esim-activa'] }[s.luUser] || [];
    const userEstado = byUser.find(k => map[k]);
    const estado = Object.keys(map).length
      ? (userEstado || self.baseEstado(screen))
      : 'base';
    const next = {
      ...self.BASE_STATE,
      launched: true, luVersion: s.luVersion, luUser: s.luUser, luScreen: s.luScreen,
      luVersionOpen: false, luScreenOpen: false, luSplash: s.luSplash,
      version: s.luVersion, versionB: s.versionB, compare: false,
      screen, stack: [], estado,
      dest: self.defaultDest(),
    };
    if (['home', 'purchases', 'holacoins', 'profile'].includes(screen)) next.tab = screen;
    Object.assign(next, map[estado] || {}, self.userPatch(s.luUser));
    // Sin fechas no hay precio: el flujo de compra necesita rango.
    if (['checkout', 'processing', 'payError', 'confirm'].includes(screen) && !next.calStart) {
      next.calStart = '2026-08-03'; next.calEnd = '2026-08-09';
    }
    // El splash es del arranque, no de la sesión: vale para cualquier tipo de usuario.
    // El vídeo decide cuándo entra la app (onEnded); esto es sólo el respaldo por si el
    // navegador bloquea el autoplay.
    if (s.luSplash) {
      next.splashNext = screen; next.splashTab = next.tab;
      next.screen = 'splash';
      window.setTimeout(() => {
        if (self.state.screen === 'splash') self.skipSplash();
      }, 9000);
    }
    self.setState(next);
    self.scrollTop();
  };


// Volver al launcher: reset total. Se conservan sólo las elecciones del launcher.
HF.launcher.exitToLauncher = function (self) {
    const s = self.state;
    self.setState({
      ...self.BASE_STATE,
      launched: false, luVersion: s.luVersion, luUser: s.luUser, luScreen: s.luScreen,
      luSplash: s.luSplash,
      versionB: s.versionB,
    });
    self.scrollTop();
  };

HF.launcher.pagesFor = function (self, v, anon) {
    const extra = self.featuresUpTo(v)
      .flatMap(f => (f.addsScreens || (f.addsScreen ? [f.addsScreen] : [])))
      .map(a => [a.key, a.label]);
    const list = [...self.PAGES, ...extra];
    return anon ? list.filter(p => self.SESSION_ONLY.indexOf(p[0]) === -1) : list;
  };
