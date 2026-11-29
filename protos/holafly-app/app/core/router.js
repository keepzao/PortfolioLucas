// app/core/router.js — deep links → estado inicial (chaves seladas screen/estado/version/user/dest/splash/embed/controller).
window.HF = window.HF || {};
HF.router = HF.router || {};
HF.router.userPatch = function (self, id) {
    // App recién descargada: nada guardado en el dispositivo → sin búsquedas recientes.
    if (id === 'first') return { anon: true, recentCodes: [] };
    if (id === 'anon') return { anon: true };
    if (id === 'new') return { anon: false, purchasesEmpty: true, orders: [], ezInstalled: [] };
    // Compró y no instaló: los pedidos del fixture existen, ninguno instalado y sin días
    // consumidos. El plan no se pone por delante, para que lo que manda sea la eSIM pendiente.
    if (id === 'pending') return { anon: false, noPlan: true, ezInstalled: [], ezDaysUsed: 0, planEsimInstalled: false };
    // «Logged in, active eSIMs»: la suscripción del fixture con la eSIM instalada y en uso.
    // La Home enseña lo que manda por prioridad (plan) y Purchases lo mismo: mismos datos.
    return { anon: false, planEsimInstalled: true, ezInstalled: ['*'], ezDaysUsed: 3, ao: true, aoPct: 10 };
  };

// Estado por defecto de una pantalla. No toda pantalla con escenarios declara 'base':
// sysError sólo tiene los cuatro errores, así que entrar con estado 'base' renderizaba
// la pantalla VACÍA. Sin 'base', manda el primer estado declarado.
HF.router.baseEstado = function (self, key) {
    const map = self.SCENARIOS[key] || {};
    if (!Object.keys(map).length) return 'base';
    return map.base ? 'base' : Object.keys(map)[0];
  };


HF.router.initialState = function (self) {
    const q = self.Q;
    const s = { ...self.BASE_STATE };
    // Censo direccionable = PAGES + las pantallas que AÑADEN features (`addsScreen`). El deep
    // link se lee antes de saber la versión, así que se admiten todas y el filtro por mes lo
    // sigue haciendo el selector: sin esto, una pantalla nacida en un mes no era enlazable.
    // `addsScreens` (plural) existe porque una feature puede nacer con más de una pantalla
    // (M02-payment-methods: lista + formulario de edición). `addsScreen` sigue valiendo.
    const screenKeys = [...self.PAGES.map(p => p[0]),
      ...(self.FEATURES || []).flatMap(f => (f.addsScreens || (f.addsScreen ? [f.addsScreen] : [])).map(a => a.key))];
    const screen = q.get('screen');
    if (screen && screenKeys.includes(screen)) {
      s.screen = screen;
      if (['home', 'purchases', 'holacoins', 'profile'].includes(screen)) s.tab = screen;
    }
    // La versión se acepta por ID ESTABLE ('prod', 'M01'…) y también por índice, por
    // compatibilidad. El handoff cita siempre el id: los índices se corren al insertar un mes.
    const vRaw = (q.get('version') || '').trim();
    if (vRaw) {
      const byId = self.VERSIONS.findIndex(x => x.id === vRaw);
      if (byId >= 0) s.version = byId;
      else {
        const v = Number(vRaw);
        if (Number.isInteger(v) && v >= 0 && v < self.VERSIONS.length) s.version = v;
      }
    }
    // Regla 7 del canon: una pantalla que NO ha nacido en la versión pedida no se abre — se
    // cae a Home, igual que hace el selector al cambiar de mes. El censo direccionable admite
    // todas las pantallas de features (para que sean enlazables desde su mes), así que el filtro
    // por versión tiene que correrse AQUÍ, ya resuelta `s.version`: sin esto un
    // ?screen=<pantalla de M02>&version=M01 dejaba el teléfono en blanco (ningún sc-if pintaba).
    if (!self.pagesFor(s.version, s.anon).some(p => p[0] === s.screen)) { s.screen = 'home'; s.tab = 'home'; }
    const map = self.SCENARIOS[s.screen] || {};
    const estado = q.get('estado');
    // 'base' es el estado por defecto de toda pantalla con escenarios: sin esto,
    // una URL sin &estado= entra con el carrito vacío y pinta importes en «—».
    if (Object.keys(map).length) {
      s.estado = (estado && map[estado]) ? estado : self.baseEstado(s.screen);
      Object.assign(s, map[s.estado] || {});
    }
    // Un deep link (?screen=) o una captura (&embed=1) saltan el launcher; abrir la
    // pantalla principal a pelo lo muestra. `?user=` fija el tipo de usuario.
    const deep = !!(screen && screenKeys.includes(screen)) || q.get('embed') === '1';
    s.launched = deep;
    s.luVersion = s.version;
    s.luScreen = s.screen;
    const u = (q.get('user') || '').trim();
    if (['anon', 'new', 'pending', 'active', 'first'].includes(u)) {
      s.luUser = u;
      if (deep) Object.assign(s, self.userPatch(u));
    } else if (s.anon) {
      s.luUser = 'anon';
    }
    // Deep link a una pantalla de sesión sin sesión: no existe, así que se cae a Home.
    if (s.anon && self.SESSION_ONLY.indexOf(s.screen) !== -1) {
      s.screen = 'home'; s.tab = 'home'; s.stack = []; s.estado = 'base'; s.luScreen = 'home';
    }
    // ?splash=1 → arranca por el splash y sigue a la pantalla pedida (vale con cualquier usuario)
    if (q.get('splash') === '1') {
      s.luSplash = true;
      if (deep) { s.splashNext = s.screen; s.splashTab = s.tab; s.screen = 'splash'; }
    }
    // Paso 1 · etapa por flujo, direccionable como &stage=flujo:etapa[,flujo2:etapa2] (misma
    // convención de coma que el Lab). Se lee DESPUÉS del escenario/usuario para que una etapa
    // pedida por URL mande sobre el fotograma por defecto. B1: sólo introduce el dato; ningún
    // escenario lo consume todavía, así que sin este parámetro nada cambia respecto a hoy.
    const stageRaw = (q.get('stage') || '').trim();
    if (stageRaw) {
      const st = {};
      stageRaw.split(',').forEach(pair => {
        const [flow, val] = pair.split(':').map(x => (x || '').trim());
        if (flow && val) st[flow] = val;
      });
      if (Object.keys(st).length) s.stage = { ...s.stage, ...st };
    }
    // Paso 3 (E1): el mapa alimenta los campos que el render ya sabe pintar. Con `stage` vacío
    // no hace nada; con una etapa activa, vuelca el patch de su nodo (resolviendo '*').
    HF.flowmaps.applyStages(self, s);
    // Gancho do Lab (FAIL-CLOSED): só existe quando o helmet do Lab carregou lab.js.
    // Na entrada oficial window.HOLAFLY_LAB é undefined e ?lab=1 é inerte.
    if (window.HOLAFLY_LAB) window.HOLAFLY_LAB.initState(this, s, q);
    return s;
  };
