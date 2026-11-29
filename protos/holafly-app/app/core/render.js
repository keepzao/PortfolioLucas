// app/core/render.js — renderVals — valores de render de TODAS as telas (movido verbatim; dividir por tela é trabalho futuro, nunca reescrever)
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.render = HF.render || {};


HF.render.renderVals = function (self) {
    const s = self.state;
    const nav = {
      back: () => self.back(), support: () => self.go('support'), bell: () => self.go('notifications'),
      toCoinsHistory: () => self.go('coinsHistory'),
      toSearch: () => self.go('search'), toReferral: () => self.go('referral'),
      toPlans: () => { self.setState({ planIndex: 0 }); self.go('plans'); self.scrollPlansToActive(); },
      toPlansLight: () => { self.setState({ planIndex: 1 }); self.go('plans'); self.scrollPlansToActive(); },
      toCheckout: () => self.go('checkout'), toPurchases: () => self.goTab('purchases'),
      toSettings: () => self.go('settings'), toHistory: () => self.go('history'),
      toReceipt: () => self.go('receipt'), toPersonal: () => self.go('personalInfo'),
      // M02 · Update payment methods · la gestión vive en el perfil, no en el checkout (spec §8).
      toPayMethods: () => { self.setState({ pmSel: null, pmError: '' }); self.go('paymentMethods'); },
    };
    const days = self.daysCount();
    // Lab hook (13-nov · FA-01 multi-eSIM pricing): an ACTIVE Lab experiment may lower the eSIM subtotal so the PDP,
    // checkout, processing, confirmation and the order all show the same figure. Inert in production: the official entry
    // never loads HOLAFLY_LAB, and with no experiment adjusting the price adjustBase returns 0.
    const base = Math.max(0, self.baseTotal() - ((window.HOLAFLY_LAB && window.HOLAFLY_LAB.adjustBase) ? window.HOLAFLY_LAB.adjustBase(self) : 0));
    // Borrador de la hoja: mismo cálculo que el confirmado, sobre otro rango.
    const dr = self.dr();
    const draftHasRange = !!(dr.start && dr.end);
    const draftDays = draftHasRange ? Math.round((self.pd(dr.end) - self.pd(dr.start)) / 86400000) + 1 : 1;
    const draftDest = self.currentDest();
    // Pestaña Coverage: países cubiertos por la región. Hoy sólo Europe tiene lista
    // canónica (europaPaises + europaCodigos alineados); otras regiones degradan a
    // sólo Speed + Coverage sin rejilla de banderas.
    const coverageCountries = (draftDest && draftDest.region === 'europe')
      ? (((self.data() || {}).europaPaises) || []).map((name, i) => ({
          name, flag: self.flag((((self.data() || {}).europaCodigos) || [])[i] || 'EU'),
        }))
      : [];
    const draftTotal = (draftHasRange && draftDest) ? self.tripTotal(draftDest, draftDays) * s.esims : 0;
    // Extras: una unidad por eSIM. Se suman al total del checkout y viajan
    // a la confirmación; si no se compran, ni aparecen.
    const EXTRAS = ((self.data() || {}).pago || {}).extras || [];
    const extrasChosen = EXTRAS.filter(e => (s.extras || []).indexOf(e.id) !== -1);
    // porViajero se declara en EUR (acuerdo comercial): a la divisa activa con la
    // tasa fija, UNA vez y redondeado (reglas.importesEurConTasaFija).
    // Las unidades no son siempre el nº de eSIMs: AirHelp lleva su propio contador de
    // viajeros (no va atado al plan ni a los viajes de la eSIM), y el resto sigue la regla
    // anterior de una unidad por eSIM.
    const extrasTotal = extrasChosen.reduce((n, e) => n + self.eurToCur(e.porViajero) * window.HF.ah.unitsFor(self, e, s.esims), 0);
    const subtotal = self.rc(base + extrasTotal);
    // Descuento por código: PORCENTAJE del subtotal (reglas.codigoReferidoPorcentaje).
    // Antes esto era «si hay código, total 0»: un atajo de fixture, no una regla.
    const codPct = s.discountApplied ? self.regla('codigoReferidoPorcentaje', 5) : 0;
    const codDisc = self.rc(subtotal * codPct / 100);
    const subtotalConCodigo = Math.max(0, self.rc(subtotal - codDisc));
    // Canje de HolaCoins: 100 = 1 EUR (reglas.holaCoinsPorEuro), topado en el total
    // (reglas.holaCoinsTopeEsElTotal). El saldo es EUR: en otra divisa se convierte
    // con la tasa fija (reglas.importesEurConTasaFija) y se resta del subtotal.
    const coinsSaldo = (((self.data() || {}).usuario) || {}).holaCoins || 0;
    const coinsPorEuro = self.regla('holaCoinsPorEuro', 100);
    const coinsDisc = s.useCoins ? Math.min(self.eurToCur(coinsSaldo / coinsPorEuro), subtotalConCodigo) : 0;
    const total = Math.max(0, self.rc(subtotalConCodigo - coinsDisc));
    const featuredNames = ['Europe','United States','Spain','Mexico','United Kingdom','Colombia'];
    const all = self.allEntries();
    const featured = featuredNames.map(n => { const e = all.find(x => x.name === n); return { ...e, open: () => self.openDest(e) }; });

    // search
    const q = s.q.trim().toLowerCase();
    // Búsqueda por texto: además del país se ofrecen los productos que lo cubren:
    // su región (Europe vía europaPaises · North America = US/CA/MX) y el plan Global
    // (World cubre cualquier destino, así que se ofrece siempre que haya coincidencia).
    const nameHit = e => e.name.toLowerCase().includes(q);
    const EU = ((self.data() || {}).europaPaises) || [];
    const NA = ['United States', 'Canada', 'Mexico'];
    const regionCovers = (regionName, countryName) =>
      regionName === 'Europe' ? EU.indexOf(countryName) !== -1
      : regionName === 'North America' ? NA.indexOf(countryName) !== -1
      : false;
    const cMatched = all.filter(e => e.type === 'country' && nameHit(e));
    const cNames = cMatched.map(e => e.name);
    const rMatched = all.filter(e => e.type === 'regional' && (nameHit(e) || cNames.some(cn => regionCovers(e.name, cn))));
    const gMatched = all.filter(e => e.type === 'global' && nameHit(e));
    if (cMatched.length || rMatched.length) all.filter(e => e.type === 'global').forEach(g => { if (gMatched.indexOf(g) === -1) gMatched.push(g); });
    const mk = arr => arr.map(e => ({ ...e, open: () => self.openDest(e) }));
    const wants = t => s.filter === 'all' || s.filter === t;
    const resultGroups = [
      wants('country') && cMatched.length ? { label: 'Country', items: mk(cMatched) } : null,
      wants('regional') && rMatched.length ? { label: 'Regional', items: mk(rMatched) } : null,
      wants('global') && gMatched.length ? { label: 'Global', items: mk(gMatched) } : null,
    ].filter(Boolean);
    // Los raíles de filtros son FilterChipGroup del DS: opciones como datos, sin estilos a mano.
    // Sin búsqueda activa los tags se ven deshabilitados (o.disabled → Chip disabled).
    const filterOptions = [['all', 'All'], ['country', 'Country'], ['regional', 'Regional'], ['global', 'Global']].map(([value, label]) => ({ value, label, disabled: !q }));
    // Cuatro chips, como producción (captura 29-jul). «Annual plans» existe aunque el
    // fixture no tenga plan anual: ese caso es justo el que enseña el estado vacío.
    const historyFilterOptions = [['all', 'All'], ['short', 'Short trips'], ['monthly', 'Monthly plans'], ['annual', 'Annual plans']].map(([value, label]) => ({ value, label }));
    // Único nodo construido en JS: el Tag "New" que ListRow recibe por la prop `badge`.
    const DS = (typeof window !== 'undefined' && window.VolareFernandaTest_adbad3) || {};
    const newTag = DS.Tag ? React.createElement(DS.Tag, { tone: 'info', size: 'sm' }, 'New') : null;
    // AppHeader recibe sus acciones por prop, no superpuestas: así reserva su sitio en la caja
    // y un título largo nunca queda debajo de un botón.
    const hdrBtn = (icon, label, onClick) => React.createElement(DS.IconButton, { key: icon, icon, label, variant: 'outlined', onClick });
    const headerActions = DS.IconButton ? [hdrBtn('support_agent', 'Support', () => self.go('support'))] : null;
    // El DS pinta un solo slot de 48 (soporte); aquí la funcionalidad manda y mantenemos la
    // campana como entrada a Notificaciones, con el punto de aviso sobre ella.
    const D0 = self.data();
    const inboxAll = ((D0 && D0.notificaciones) || { general: [] }).general || [];
    const hasUnread = inboxAll.some(n => !n.leida && s.notifRead.indexOf(n.id) === -1 && s.notifDeleted.indexOf(n.id) === -1);
    // La campana DEPENDE DE LA SESIÓN: con sesión, campana + soporte; sin sesión, sólo soporte.
    // Revertido el 03-ago (cowork nº 46): Pedro lo ha zanjado con producción delante y `s.anon`
    // era correcto. El fallo no estuvo en el código sino en la autoridad — medí el PROTOTIPO para
    // concluir sobre PRODUCCIÓN, que es exactamente lo que prohíbe R-A2 (`ANCLA-PRODUCCION.md`).
    // Luego L1 tiene DOS variantes, no una: la anatomía la gobierna el estado de sesión.
    const homeSupport = () => hdrBtn('support_agent', 'Support', () => self.go('support'));
    const headerActionsHome = !DS.IconButton
      ? null
      : s.anon
        ? [homeSupport()]
        : [React.createElement(DS.IconButton, { key: 'bell', icon: 'notifications', label: 'Notifications', variant: 'outlined', dot: hasUnread, onClick: () => self.go('notifications') }),
           homeSupport()];
    const recent = s.recentCodes.map(c => { const e = all.find(x => x.type === 'country' && x.flag.includes(self.flag(c).split('/').pop())); return e; }).filter(Boolean).map(e => ({ ...e, open: () => self.openDest(e) }));

    // calendar cells
    const m = self.calMonth();
    const first = new Date(m.getFullYear(), m.getMonth(), 1);
    const lead = first.getDay();
    const dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push({ day: '', style: 'height:46px;border:none;background:none' });
    for (let d = 1; d <= dim; d++) {
      const dt = new Date(m.getFullYear(), m.getMonth(), d);
      const iso = self.iso(dt);
      const past = dt < self.TODAY;
      const drR = self.dr();
      const isStart = iso === drR.start, isEnd = iso === drR.end;
      const inRange = drR.start && drR.end && dt > self.pd(drR.start) && dt < self.pd(drR.end);
      const isToday = iso === self.iso(self.TODAY);
      let bg = 'transparent', col = past ? 'var(--text-disabled-subtle)' : 'var(--text-primary)', bd = 'none', fw = '400';
      if (inRange) { bg = 'var(--color-baby-blue-300)'; }
      if (isStart || isEnd) { bg = 'var(--color-baby-blue-600)'; col = '#fff'; fw = '700'; }
      if (isToday && !isStart && !isEnd) { bd = '1px solid var(--color-baby-blue-600)'; col = 'var(--color-baby-blue-600)'; }
      cells.push({
        day: d, iso,
        style: `height:46px;border:${bd};border-radius:999px;background:${bg};color:${col};font-size:var(--text-callout-mobile);font-weight:${fw};cursor:${past ? 'default' : 'pointer'};font-family:var(--font-sans)`,
        pick: past ? () => {} : () => self.pickDay(iso),
      });
    }

    // ---- panel (A y B comparten estado; sólo difieren en la versión) ----
    const paneOf = (side, vi, otherVi) => {
      const act = self.featuresUpTo(vi);
      // El glifo de HolaCoins es arte propio del DS (`assets/icons/holacoins.svg`, F15): se pinta
      // como máscara para que herede el color de la pestaña. `toll` no es sustituto. La barra
      // sigue siendo propia y no `BottomNav` (decisión 1): esto cambia el glifo, no el componente.
      const COIN = self.FLAG.replace('flags/', 'icons/') + 'holacoins.svg';
      const baseTabs = [['home','Home','home'],['purchases','Purchases','shopping_bag'],['holacoins','HolaCoins','toll',COIN],['profile','Profile','face']];
      act.filter(f => f.addsTab).forEach(f => {
        const t = [f.addsTab.key, f.addsTab.label, f.addsTab.icon];
        if (Number.isInteger(f.addsTab.at)) baseTabs.splice(f.addsTab.at, 0, t); else baseTabs.push(t);
      });
      const tabs = baseTabs.map(([k,l,ic,mask]) => {
        // la pestaña de origen sigue marcada mientras navegas en profundidad
        const active = s.tab === k;
        const col = active ? 'var(--color-magenta-400)' : 'var(--icon-secondary)';
        return { label: l, icon: ic, go: () => self.goTab(k),
          isMask: !!mask, isGlyph: !mask,
          maskStyle: mask ? `display:block;width:26px;height:26px;background:${col};-webkit-mask:url('${mask}') center/contain no-repeat;mask:url('${mask}') center/contain no-repeat` : '',
          iconStyle: `font-size:26px;color:${active ? 'var(--color-magenta-400)' : 'var(--icon-secondary)'}`,
          labelStyle: `font-size:var(--text-caption2-mobile);font-weight:${active ? '700' : '400'};color:${active ? 'var(--color-magenta-400)' : 'var(--icon-secondary)'}` };
      });
      const featMap = {}; act.forEach(f => { featMap[self.featKey(f.id)] = true; });
      const newMap = {};
      self.FEATURES.filter(f => f.version > Math.min(vi, otherVi) && f.version <= vi).forEach(f => { newMap[self.featKey(f.id)] = true; });
      const isB = side === 'B';
      return {
        side, version: vi, verLabel: self.VERSIONS[vi].label, tabs,
        rootScreens: baseTabs.map(t => t[0]), showNav: self.navScreens(baseTabs.map(t => t[0])).includes(s.screen),
        feat: featMap, newFeat: newMap, showHeader: s.compare,
        // ¿alguna herramienta nacida ya en esta versión? Decide la SECCIÓN (título + raíl),
        // que no es de ninguna feature: cada feature pone sólo sus tarjetas dentro.
        toolsAny: !!(featMap['M01_vpn'] || featMap['M01_virtual_location']),
        badgeStyle: `width:24px;height:24px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:var(--text-caption-mobile);font-weight:700;border:1px solid var(--border-subtle);background:${isB ? 'var(--color-magenta-100)' : 'var(--bg-primary)'};color:${isB ? 'var(--color-magenta-500)' : 'var(--text-primary)'}`,
        countLabel: act.length ? act.length + (act.length === 1 ? ' feature' : ' features') : 'base',
        countStyle: 'background:var(--bg-primary);border:1px solid var(--border-subtle);color:var(--text-secondary);font-size:var(--text-caption2-mobile);font-weight:500;padding:4px 10px;border-radius:999px',
      };
    };
    const paneA = paneOf('A', s.version, s.compare ? s.versionB : s.version);
    const paneB = paneOf('B', s.versionB, s.version);
    const panes = s.compare ? [paneA, paneB] : [paneA];
    const act = self.featuresUpTo(s.version);
    const rootScreens = paneA.rootScreens;

    // ---- purchases e history: fixture + LO QUE EL USUARIO HA COMPRADO ----
    // Nada quemado: un pedido creado en el flujo aparece aquí, en el historial,
    // en el recibo y en el detalle de la eSIM con sus propios importes.
    const showTips = () => self.setState({ showTips: true });
    // FIX (03-sep) · una compra hecha en el prototipo tiene que verse SIEMPRE. Dos causas la
    // hacían invisible: (1) el usuario «sin compras» filtraba la pantalla, no los datos, así
    // que su pedido nuevo caía en el estado vacío; (2) los pedidos del fixture reaparecían al
    // comprar. Ahora `purchasesEmpty` describe al USUARIO —no tiene pedidos de fixture— y lo
    // que él compra (`propio`) manda sobre el estado vacío.
    const propios = s.orders || [];
    // M02 · Reusable eSIM: sólo con la feature activa los pedidos reutilizables se agrupan en la
    // tarjeta «My eSIM»; sin ella son eSIMs normales (producción intacta). Se mide AQUÍ porque el
    // propio fixture cambia con la feature.
    const reusableActive = act.some(f => f.id === 'M02-reusable-esim');
    /* SEPTIEMBRE no arrastra la eSIM VIEJA de producción (18-sep): el fixture trae un pedido
     * pendiente (Europe 7d) que describe una eSIM de un mes anterior, y en septiembre aparecía
     * como tarjeta suelta al lado de «My eSIM» — una eSIM que el usuario no tiene en este mes.
     * Su HISTORIAL (usados y caducados) sí se queda: eso sí es pasado de la cuenta. */
    const fixtureTrips = ((s.noTrips || s.purchasesEmpty) ? [] : (self.data() ? self.data().pedidos : []))
      .filter(p => !(reusableActive && p.estado === 'pendiente-instalacion'));
    const pedidos = [...propios, ...fixtureTrips]
      .map(p => ({ ...p, entry: self.destByName(p.destino) })).filter(p => p.entry);
    // Instalación y días consumidos son estado del ESCENARIO (`ezInstalled: ['*']`,
    // `ezDaysUsed`): describen las eSIMs del fixture, no una eSIM que se acaba de comprar.
    // Un pedido propio nace pendiente de instalar y con 0 días usados hasta que se instala.
    const instalado = p => s.ezInstalled.indexOf(p.id) !== -1 || (!p.propio && s.ezInstalled.indexOf('*') !== -1);
    const diasUsados = p => (p.propio ? 0 : s.ezDaysUsed);
    // M02 · Online Doctor: el beneficio se anuncia en la tarjeta del trip EN USO (la consulta
    /* M02 · VOCABULARIO ÚNICO de estado (18-sep, Fernanda): lo que consume se dice «Active» y lo
     * instalado sin consumir «Ready to use». Home y Purchases tenían dos palabras para el mismo
     * estado («In use» en la tarjeta de Home, «Active» en la fila de Purchases), que es la
     * contradicción que prohíbe la regla del 30-jul. Producción se queda como está: la palabra
     * sólo cambia con la feature de septiembre activa. */
    const vocabActive = reusableActive ? 'Active' : 'In use';
    // M02 · Online Doctor: el beneficio se anuncia en la tarjeta del trip EN USO (la consulta
    // sólo existe en destino). Se lee aquí el flag, no con un sc-if dentro del bloque de la
    // eSIM reutilizable: un bloque de feature no se anida en otro (regla 10).
    const doctorFeatOn = act.some(f => f.id === 'M02-online-doctor');
    // M02 · Health Covered (optIn): con la feature, la fila estática del beneficio se vuelve la tarjeta del Figma.
    const hcOnEarly = act.some(f => f.id === 'M02-health-covered');
    /* Para que la feature se VEA al navegar September sin depender de un escenario, el fixture
     * lleva LA eSIM del tipo de usuario: UN viaje, no dos (18-sep). Dos destinos describían una
     * historia de compras que el usuario no ha hecho — y con el plan de regalo del fixture,
     * alguien con «eSIM pending to install» abría Purchases con dos viajes y una suscripción.
     * Lo que el tipo de usuario dice es «tengo UNA eSIM»: eso es lo que se siembra, y su estado
     * (pendiente / instalada / en uso) lo siguen poniendo `ezInstalled` y `ezDaysUsed`.
     * Producción no la ve y los escenarios reusable-* / my-esim-* mandan sobre ella. */
    if (reusableActive && !s.anon && !s.purchasesEmpty && !pedidos.some(p => p.reusable)) {
      const e = self.destByName('Japan');
      if (e) pedidos.push({ id: '#REUSEJAPAN', destino: 'Japan', dias: 5, esims: 1,
        fecha: '2026-07-29', estado: 'pendiente-instalacion', reusable: true, entry: e,
        iccid: '8935333070000000010', subtotal: 0, descuento: 0, impuestos: 0, total: 0, divisa: 'EUR' });
    }
    // Un pedido cerrado no se recalcula con el carrito: eSIM detail y Receipt
    // rinden del pedido seleccionado, con sus propios importes.
    // Pedidos de PLAN (captura 29-jul): el histórico mezcla viajes cortos y cargos del plan.
    // Un cargo de plan no tiene destino, así que no pasa por `destByName`: se construye aquí
    // con los importes del propio recibo, sin recalcular nada.
    const DPF = (self.data() || {}).planFlow || {};
    const DSUB = DPF.suscripcion || {};
    // Qué plan tiene el usuario: el del fixture, salvo que un escenario lo fuerce o lo quite.
    // Lo leen por igual la tarjeta de Home y la de Purchases: una sola verdad.
    const planId = s.planKind || DSUB.plan;
    /* `purchasesEmpty` describe al USUARIO: no tiene NADA comprado. El plan es una compra
     * (tiene recibos e historial de facturación), así que tampoco lo tiene — el fixture lo
     * traía igualmente y por eso un usuario sin compras veía un plan en Home mientras
     * Purchases decía «You don't have any purchases yet». Misma regla que los trips: lo que
     * él compra manda sobre el estado vacío (`planBought`, puesto al pagar el plan). */
    const hasPlan = !!planId && !s.noPlan && (!s.purchasesEmpty || !!s.planBought)
      /* SEPTIEMBRE: el plan tampoco viene de regalo (18-sep). El fixture trae una suscripción, así
       * que CUALQUIER usuario logueado abría «My eSIM» con un Unlimited Plan que no ha comprado.
       * Con la eSIM reutilizable el plan es una compra más: existe si el estado lo DECLARA —un
       * escenario de plan (`planKind`, `planCiclo`…), el flujo `plan`, o haberlo comprado en el
       * prototipo—. Producción sigue con el plan del fixture, que es su caso sellado. */
      && (!reusableActive || !!(s.planKind || s.planCiclo || s.planBought || s.planCancelled
        || s.planEnded || s.planPhoneSet || (s.stage || {}).plan));
    const planNombre = (((self.data() || {}).planes || []).find(p => p.id === planId) || {}).nombre || 'Unlimited Plan';
    const planPedidos = (DPF.recibos || []).map(r => ({
      id: r.id, plan: true, ciclo: s.planCiclo || DSUB.ciclo || 'monthly', nombre: planNombre,
      destino: planNombre, esims: 1, fecha: r.fecha, estado: 'plan',
      subtotal: r.total, descuento: 0, impuestos: 0, total: r.total,
    }));
    const order = pedidos.find(p => p.id === s.orderId)
      || planPedidos.find(p => p.id === s.orderId)
      || pedidos[0] || null;
    // Abrir el detalle: la hoja de tips se muestra UNA sola vez por eSIM (regla del Figma).
    const openOrder = p => {
      const pend = p.estado === 'pendiente-instalacion';
      // M02 · en un trip de la eSIM reutilizable no se instala desde el viaje (un solo Install
      // instala la eSIM entera), así que su ficha no abre la hoja de tips.
      const firstTime = pend && !(reusableActive && p.estado === 'pendiente-instalacion') && self.state.tipsSeen.indexOf(p.id) === -1;
      self.setState(x => ({
        orderId: p.id, dest: p.entry, ezMethod: 'auto', ezOpen: true, ezBlocked: false, ezLoading: true,
        showTips: firstTime || x.showTips,
        tipsSeen: firstTime ? x.tipsSeen.concat([p.id]) : x.tipsSeen,
      }));
      self.go('esimDetail');
      window.setTimeout(() => self.setState({ ezLoading: false }), 700);
    };
    const openReceipt = p => { self.setState({ orderId: p.id, dest: p.entry }); self.go('receipt'); };
    const fmtFecha = iso => {
      const dt = new Date(iso + 'T00:00:00');
      const hoy = self.data() ? self.data().meta.hoy : null;
      return iso === hoy ? 'Today' : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    /* ---- La SUSCRIPCIÓN vive en Purchases ----------------------------------------
     * Producción no tiene pantalla «My plan» aparte: el plan es la primera tarjeta de
     * Purchases y desde ahí se instala la eSIM, se copia el número local y se renueva.
     * Tres estados de la misma tarjeta: pendiente de instalar · instalada (En uso) ·
     * cancelada pero viva hasta la próxima factura.
     * ------------------------------------------------------------------------------*/
    /* Plan TERMINADO (flujo `plan`, etapa `ended`): la fecha de fin pasó. Los datos, el
     * número asignado y las herramientas se paran; el estado queda en gris («Ended») y lo
     * único que se ofrece es comprar plan otra vez. No es reversible en sitio. */
    const planEnded = !!s.planEnded;
    /* Periodicidad del plan: monthly · quarterly · annual (insumo del 14-sep). Vive aquí y la
     * leen las DOS superficies que dicen el ciclo —tarjeta de Producción y fila de «My eSIM»—
     * en vez de repetir el ternario: antes el trimestral se leía como «Monthly payment». */
    /* `planCiclo` deja al controlador fijar la periodicidad: el fixture es mensual, así que sin
     * él las caras trimestral y anual eran INALCANZABLES despues de comprar (auditoría 15-sep,
     * Fernanda: «los planes son Monthly, Quarterly y Annual y así deben leerse»). */
    const planCiclo = s.planCiclo || DSUB.ciclo || 'monthly';
    const planCicloPago = (planCiclo === 'annual' || planCiclo === 'yearly') ? 'Yearly payment'
      : (planCiclo === 'quarterly' ? 'Quarterly payment' : 'Monthly payment');
    /* El Light NO tiene número local: es una regla del PRODUCTO, no de pantalla (insumo del
     * 10-sep). Por eso vive aquí y la leen las cuatro superficies que hablan del número —fila
     * del plan en «My eSIM», tarjeta de producción, Home y planDetail— en vez de repetir el
     * `planId !== 'light'` en cada una. El número es del Unlimited. */
    const planPhoneAllowed = planId !== 'light';
    const planEsimDone = s.planEsimInstalled && !planEnded;
    const planPhoneOn = !!s.planPhoneSet && !planEnded && planPhoneAllowed;
    const planEndedText = iso => 'Your plan ended on ' + iso
      + '. Data, your phone number and your plan tools are no longer active.';
    const fmtLargo = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    const fmtLargoFull = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    /* Un plan TERMINADO no tiene tarjeta: pasa al historial y allí no lleva estado (decisión de
     * Fernanda, 15-sep — el estado «Ended» no existe para el usuario). Septiembre ya lo hacía
     * (`rePlan.show`); esta es la misma regla en la tarjeta de Producción. */
    const planCardEntry = (hasPlan && !planEnded) ? [{
      isPlan: true, isRegion: false, isCountry: false, src: '', region: '',
      isUnlimitedPlan: planId !== 'light', isLightPlan: planId === 'light',
      name: planNombre,
      /* Cancelado no borra el ciclo: cambia el VERBO (14-sep, misma regla que la fila de
       * «My eSIM»). La renovación es automática, así que «Renews →» es el estado normal y
       * «Cancels →» dice que el próximo cobro no se hará. */
      sub: planEnded ? 'Your plan ended' : planCicloPago,
      hasSub2: !planEnded, sub2: (s.planCancelled ? 'Cancels → ' : 'Renews → ') + fmtLargo(DSUB.proximaFactura),
      hasStatus: planEsimDone, statusLabel: 'Active',
      // M01 · las herramientas viven en la tarjeta sólo cuando el plan ya se está usando
      toolsRow: planEsimDone,
      installed: planEsimDone, pending: !planEsimDone, showRoaming: false,
      // Sin rama `planEnded`: ese plan ya no llega aquí (la tarjeta no se construye).
      tagTone: planEsimDone ? 'success' : 'warning',
      tagLabel: planEsimDone ? 'eSIM · Installed' : 'eSIM · Pending to install',
      tagIcon: planEsimDone ? 'check_circle' : 'sim_card',
      cancelWarn: s.planCancelled,
      cancelWarnText: planEnded
        ? planEndedText(fmtLargoFull(DSUB.proximaFactura))
        : (DPF.avisoCancelado || '').replace('{fecha}', fmtLargoFull(DSUB.proximaFactura)),
      hasPhone: planPhoneOn, phone: DSUB.numeroAsignado || '',
      phoneSrc: self.flag(s.planPhoneCountry || DSUB.pais || 'US'),
      copyPhone: () => { try { window.navigator.clipboard.writeText(DSUB.numeroAsignado || ''); } catch (e) {} flash('Phone number copied'); },
      canRenew: s.planCancelled,
      // Terminado NO se reactiva en sitio: «Renew your plan» lleva a comprar plan (regla de
      // negocio del 09-sep). En periodo de gracia sí revierte la cancelación.
      renew: () => {
        if (planEnded) { self.go('plans'); return; }
        self.setState({ planCancelled: false, planStep: 'reasons', planReason: null }); flash('Your plan has been renewed');
      },
      open: () => self.go('planDetail'),
      refresh: () => flash('eSIM status updated'),
      install: () => { self.setState({ installMethod: 'choose', iosStage: null }); self.go('esimInstall'); },
      tips: showTips,
    }] : [];
    // Con la eSIM reutilizable activa, los trips ya no se pintan sueltos (se calcula aquí
    // porque la lista de Purchases necesita saber si el plan se va dentro de «My eSIM»).
    /* Sólo los pedidos REUTILIZABLES entran en «My eSIM» (18-sep). Antes entraba cualquier pedido
     * pendiente, así que la eSIM Europe normal del fixture se colaba dentro de la card —y con un
     * escenario que trajera otro Europe salían DOS Europa indistinguibles en la hoja de
     * transferencia. Un pedido no reutilizable sigue pintándose como tarjeta suelta al lado
     * (flujo de Peter, declarado en la feature). */
    const reTrips = reusableActive ? pedidos.filter(p => p.estado === 'pendiente-instalacion' && p.reusable) : [];
    // M02 · el PLAN vive DENTRO de la eSIM reutilizable: si hay card «My eSIM», la tarjeta
    // suelta de suscripción desaparece de la lista y pasa a ser una fila de la eSIM.
    // NO depende de que haya viajes: la eSIM del plan ES la eSIM reutilizable, así que un
    // usuario de sólo plan también la tiene (09-sep: sin esto, comprar un plan sin viajes
    // caía en la tarjeta suelta de producción y septiembre no se aplicaba a nada).
    const planInsideEsim = reusableActive && hasPlan;
    const purchases = (planInsideEsim ? [] : planCardEntry).concat(pedidos.filter(p => p.estado === 'pendiente-instalacion' && !(reusableActive && p.reusable)).map(p => {
      const done = instalado(p);
      const usados = diasUsados(p);
      return {
        bg: p.entry.bg, src: p.entry.flag, name: p.entry.name,
        isRegion: p.entry.isRegion, isCountry: p.entry.isCountry, region: p.entry.region,
        sub: self.daysText(p.dias) + ' · Unlimited data',
        oid: p.id, // used only by Lab experiments to recognise an order; never rendered
        installed: done, pending: !done,
        tagTone: done ? 'success' : 'warning',
        tagLabel: (done && usados > 0) ? 'Active' : (done ? 'eSIM · Installed' : 'eSIM · Pending install'),
        tagIcon: (done && usados > 0) ? 'circle' : (done ? 'check_circle' : 'sim_card'),
        open: () => openOrder(p), refresh: () => flash('eSIM status updated'),
        install: () => openOrder(p), tips: showTips,
        showRoaming: done,
        // eSIM de viaje EN USO: la tarjeta pasa a «Active» y saca la barra de días. El aviso de
        // «por caducar» no es un banner: es la propia barra, que el DS pone en rojo a partir del
        // 70% consumido (DataUsageBar.toneFor). 4/5 días = 80% → rojo (captura 29-jul, 5.41 p.m.).
        inUse: done && usados > 0,
        // M02 · Online Doctor · la fila del beneficio sólo con el viaje EN CURSO.
        healthcare: doctorFeatOn && done && usados > 0 && !hcOnEarly,
        hcCard: hcOnEarly, hcActive: done && usados > 0, hcPending: !(done && usados > 0), openHc: () => { self.setState({ hcInTrip: done && usados > 0 }); self.go('healthCovered'); },
        toolsRow: done && usados > 0,
        usedDays: usados, totalDays: p.dias,
        usageLabel: usados + '/' + p.dias + ' days used',
        isPlan: false, isUnlimitedPlan: false, isLightPlan: false, hasSub2: false, sub2: '', hasStatus: false, statusLabel: '',
        cancelWarn: false, cancelWarnText: '', hasPhone: false, phone: '', phoneSrc: '',
        copyPhone: () => {}, canRenew: false, renew: () => {},
      };
    }));
    // ============================================================
    //  M02 · REUSABLE eSIM — una sola eSIM agrupa varios destinos (Figma SB-7397)
    //  Los pedidos con `reusable:true` no van a la lista individual: se juntan en
    //  la tarjeta «My eSIM». Estado por eSIM (reInstalled) + estado por trip.
    // ============================================================
    // Una sola eSIM abarca TODOS los trips: con la feature activa, ningún viaje se pinta como
    // tarjeta suelta — todos viven dentro de «My eSIM». Y el plan mensual/anual, también:
    // es la primera fila de la eSIM, por delante de los destinos (Figma SB-7397).
    // Septiembre + usuario «Logged in, active eSIMs»: la eSIM YA está instalada y un trip
    // (France) se está consumiendo — el estado que hay justo después de instalar. Sin este
    // defecto el mes entraba siempre en «Pending installation» y el tramo EN DESTINO del flujo
    // de Meeting Doctors no se podía ver. Es sólo el defecto del fixture: cualquier escenario
    // reusable-* que fije estado manda, y el Install de la app sigue mandando también.
    const reFixtureActive = reusableActive && s.ezInstalled.indexOf('*') !== -1 && s.ezDaysUsed > 0
      && !s.reInstalled && !(typeof s.reActive === 'number' && s.reActive >= 0) && !s.reDaysUsed;
    // El sujeto del fixture es el PRIMER viaje de la eSIM, no un destino con nombre: desde el
    // 18-sep se siembra un solo viaje, y atar el arranque a «France» dejaba al usuario de eSIM
    // activa con su único viaje sólo «Ready to use».
    const reFranceIdx = (reFixtureActive && reTrips.length) ? 0 : -1;
    const reInstalled = !!s.reInstalled || reFranceIdx >= 0;
    const reActiveIdx = (typeof s.reActive === 'number' && s.reActive >= 0) ? s.reActive : reFranceIdx;
    const reDaysUsedRaw = reFranceIdx >= 0 ? 2 : (s.reDaysUsed || 0);
    /* Flujo `trip` · viaje AGOTADO: los días del viaje se acabaron. Marca el viaje ACTIVO —
     * agotarse le pasa al que se estaba consumiendo, no a la eSIM entera. Con él el viaje
     * DESAPARECE de «My eSIM» (misma forma que el plan terminado, 11-sep) y sigue en el
     * historial de Purchases como «Expired». */
    /* Flujo `trip` · viaje AGOTADO: los días del viaje se acabaron. Dos formas de decirlo, una
     * sola verdad: el flujo lo DECLARA (`reSpent`, que no necesita saber cuántos días tenía el
     * viaje) y los escenarios que ya traían los días al tope lo CUMPLEN por medición
     * (`reDaysUsed >= dias`, p. ej. `my-esim-agotada`). Así la regla nueva vale para los dos y
     * no hay un agotado de flujo y otro de escenario (11-sep).
     * Marca el viaje ACTIVO — agotarse le pasa al que se estaba consumiendo, no a la eSIM. */
    const reStageTrip = (s.stage || {}).trip || '';
    /* ---- DÍAS POR VIAJE, no un contador global de la eSIM (18-sep) ------------------------
     * Antes había un único par (`reActive`, `reDaysUsed`) para toda la eSIM: con varios viajes
     * comprados, Home atribuía esos días a uno y Purchases a otro, y se leía «5/7 de Europa»
     * con Japón también en uso. Ahora los días son del VIAJE: `reTripDays` (id → días) es la
     * fuente, y el par global sigue valiendo como atajo para el viaje que gobierna el flujo.
     * Las dos superficies leen esta misma función, así que no pueden contradecirse. */
    const reDaysMap = s.reTripDays || {};
    const reRawDaysOf = (p, i) => (typeof reDaysMap[p.id] === 'number'
      ? reDaysMap[p.id]
      : (reActiveIdx === i ? reDaysUsedRaw : 0));
    /* Agotado, por viaje. Dos formas de decirlo y una sola verdad: el flujo lo DECLARA
     * (`reSpent`, sobre el viaje que gobierna) y un escenario con los días al tope lo CUMPLE por
     * medición. La etapa «in-use» manda sobre el cálculo (un viaje de 2 días con «3 días usados»
     * escritos por el flujo no está agotado), y sin eSIM instalada nada se consume (m3). */
    const reSpentOf = (p, i) => {
      if (!reInstalled) return false;
      if (reStageTrip === 'in-use' && reActiveIdx === i) return false;
      const raw = reRawDaysOf(p, i);
      return (!!s.reSpent && reActiveIdx === i) || (p.dias > 0 && raw >= p.dias);
    };
    // Días que se PINTAN: recortados a la longitud del viaje para que la barra diga algo posible
    // («1/2 days used», nunca «3/2»).
    const reDaysOf = (p, i) => {
      const raw = reRawDaysOf(p, i);
      return (!reSpentOf(p, i) && p.dias > 0) ? Math.min(raw, Math.max(1, p.dias - 1)) : raw;
    };
    const reSpentIds = reTrips.filter((p, i) => reSpentOf(p, i)).map(p => p.id);
    /* «Algo en uso», MEDIDO viaje a viaje: un viaje agotado no consume nada. Lo lee Always On,
     * cuya regla sellada es que el beneficio sólo corre cuando no se consume ni plan ni trip. */
    const reInUse = reTrips.some((p, i) => reDaysOf(p, i) > 0 && !reSpentOf(p, i));
    // Flowmap: '*' se resuelve AQUÍ (única lista real de trips) al trip transferible — el primer
    // no recibido; si no hubiera, el primero. Así el control de etapa funciona con el fixture
    // sembrado sin depender de ids fijos. Los ids concretos (transfer en vivo) pasan tal cual.
    const reTargetId = ((reTrips.find(p => !p.recibido) || reTrips[0]) || {}).id;
    const reProcessing = (s.reProcessing || []).map(x => (x === '*' ? reTargetId : x)).filter(Boolean);
    const reReturned = {};
    Object.keys(s.reReturned || {}).forEach(k => { const nk = (k === '*' ? reTargetId : k); if (nk) reReturned[nk] = s.reReturned[k]; });
    const reusableEsim = {
      // La eSIM existe si tiene contenido: viajes o el plan (su eSIM es esta misma).
      on: reTrips.length > 0 || planInsideEsim,
      installed: reInstalled,
      pending: !reInstalled,
      statusLabel: reInstalled ? 'Installed' : 'Pending installation',
      statusTone: reInstalled ? 'success' : 'info',
      subtitle: reInstalled ? 'Keep this eSIM installed to stay connected' : '',
      // M02 · con la eSIM instalada, sus herramientas se configuran desde la eSIM: entrada en la
      // card (chips de estado) y lista completa en eSIM settings. Las hojas siguen siendo de M01.
      toolsOn: reInstalled,
      trips: reTrips.map((p, i) => {
        const processing = reProcessing.indexOf(p.id) !== -1;
        const returnedTo = reReturned[p.id] || '';
        // Agotado (flujo `trip`, etapa `spent`): el viaje sale de la lista. No es un pill más:
        // es la ausencia, igual que el plan terminado (`rePlan.show`). Queda en el historial.
        if (reSpentOf(p, i)) return null;
        const tripDays = reDaysOf(p, i);
        const active = reInstalled && tripDays > 0 && !processing;
        const ready = reInstalled && !active && !processing;
        return {
          // El id viaja con la fila: Home empareja por id, no por índice (con una lista filtrada
          // el índice ya no alinea con `reTrips`).
          id: p.id,
          name: p.entry.name, src: p.entry.flag,
          isRegion: p.entry.isRegion, isCountry: p.entry.isCountry, region: p.entry.region,
          sub: active ? 'Unlimited Data' : (self.daysText(p.dias) + ' · Unlimited Data'),
          pending: !reInstalled && !processing, ready, active, processing,
          hasStatus: reInstalled || processing,
          statusLabel: processing ? 'Processing transfer' : (active ? 'Active' : 'Ready to use'),
          statusTone: processing ? 'warning' : (active ? 'success' : 'info'),
          // Nota ámbar del Figma para el trip en transferencia (SB-7397).
          note: processing ? 'Your contact has 24h to accept the transfer or the trip will be returned, if you need assistance contact support.' : '',
          // Transferencia NO aceptada: el trip vuelve tal cual (Ready to use, transferible de
          // nuevo) y lo único que cambia es este aviso, que nombra a quien no la aceptó.
          returned: !!returnedTo && !processing,
          returnedNote: returnedTo ? ('Trip returned: [' + returnedTo + "] didn't accept the transfer.") : '',
          // Transferir SÓLO con la eSIM pendiente de instalar o el trip Ready to use (regla Figma),
          // nunca en uso ni ya en transferencia. Y NUNCA un trip RECIBIDO por transferencia
          // (03-sep): la cadena acaba en quien lo acepta, así que ese trip no ofrece transferir.
          canTransfer: !active && !processing && !p.recibido,
          usedDays: tripDays, totalDays: p.dias,
          // M02 · Online Doctor · trip en uso = consulta disponible: se anuncia en su tarjeta.
          healthcare: doctorFeatOn && active && !hcOnEarly,
          hcCard: hcOnEarly, hcActive: !!active, hcPending: !active, openHc: () => { self.setState({ hcInTrip: !!active }); self.go('healthCovered'); },
          usageLabel: tripDays + '/' + p.dias + ' days used',
          open: () => openOrder(p),
          openTransfer: () => self.setState({ reXferStep: 'email', reXferIdx: i, reXferEmail: '' }),
        };
      }).filter(Boolean),
      connectHint: reInstalled && !reProcessing.length && !reInUse,
      // El Install de la card NO instala: lleva a «eSIM settings» en su cara de instalación
      // (método + Install eSIM), que es donde se instala. El gear lleva a la cara de identidad.
      install: () => { self.setState({ ezSettingsMode: 'install' }); self.go('esimSettings'); },
      // Instalar = el MISMO flujo de producción: pantalla `esimInstall` con la hoja del sistema
      // (Ready → Activating → Installed → Done). `reInstalling` es lo único que distingue esta
      // instalación de la de un pedido suelto: al terminar marca la eSIM reutilizable entera.
      doInstall: () => {
        self.setState({ installMethod: 'choose', iosStage: 'ready', reInstalling: true });
        self.go('esimInstall');
      },
      tips: showTips,
      settings: () => { self.setState({ ezSettingsMode: 'info' }); self.go('esimSettings'); },
      // Caras de la pantalla pendiente. Instalada, sólo hay una.
      pendingInstall: !reInstalled && s.ezSettingsMode === 'install',
      pendingInfo: !reInstalled && s.ezSettingsMode !== 'install',
      showIdentity: reInstalled || s.ezSettingsMode !== 'install',
      // Pantalla eSIM settings (Figma WIP | eSIM details & Bundle details)
      id: (reTrips[0] && reTrips[0].iccid) || '9721872393793',
      includes: [
        { icon: 'all_inclusive', label: 'Unlimited data' },
        { icon: 'speed', label: 'Fast and reliable internet' },
        { icon: 'money_off', label: 'No roaming charges' },
        { icon: 'bolt', label: 'Always On: Free monthly data refill' },
      ],
      copyId: () => { try { window.navigator.clipboard.writeText((reTrips[0] && reTrips[0].iccid) || '9721872393793'); } catch (e) {} flash('ICCID copied'); },
    };
    // El plan como FILA de «My eSIM» (no como tarjeta suelta). Misma anatomía que un trip:
    // marca del plan en vez de bandera, pill de estado, nombre y ciclo de cobro. Sus acciones
    // propias (activar número, aviso de cancelación, renovar) viajan con él; no se transfiere.
    /* Cupo del Light: sale del propio plan (su tagline), no de un literal de pantalla. Vive
     * aquí —y no dentro del bloque de Home— porque Purchases y Home pintan la MISMA barra y
     * tienen que leerla del mismo sitio (regla del 30-jul: si se contradicen es fallo de datos). */
    const planGb = (/(\d+)\s*GB/i.exec(((((self.data() || {}).planes || [])
      .find(x => x.id === planId) || {}).tagline) || '') || [null, '25'])[1];
    const rePlan = {
      // Terminado: el plan DESAPARECE de «My eSIM» (decisión de producto del 09-sep).
      show: planInsideEsim && !planEnded,
      isUnlimited: planId !== 'light', isLight: planId === 'light',
      name: planNombre,
      /* Cancelado NO cambia de frase, cambia de VERBO: el ciclo de cobro se sigue diciendo y
       * «Renews →» pasa a «Cancels →» (Figma «User cancel the light/Unlimited plan», 10-sep).
       * Antes decía «Plan ends on <fecha>», que borraba el ciclo y adelantaba el final. */
      sub: planCicloPago
        + (s.planCancelled ? ' · Cancels → ' : ' · Renews → ') + fmtLargo(DSUB.proximaFactura),
      // La eSIM del plan ES esta eSIM reutilizable: el estado del plan sigue al de la eSIM,
      // no al planEsimInstalled de producción (que describe una eSIM de plan propia).
      /* Y sigue ACTIVO durante el periodo de gracia: cancelar no para nada hasta la fecha de
       * fin, así que el pill no baja de «Active» (mismo Figma). Lo que avisa del final es el
       * banner ámbar, no el estado — el estado sólo cambia cuando el plan TERMINA. */
      active: reInstalled,
      open: () => self.go('planDetail'),
      // «Activate phone number» es magenta: no cobra (regla verde/magenta del 29-jul).
      showPhoneCta: reInstalled && planPhoneAllowed && !planPhoneOn && !s.planCancelled,
      activatePhone: () => self.go('planDetail'),
      hasPhone: reInstalled && planPhoneOn,
      phone: DSUB.numeroAsignado || '',
      phoneSrc: self.flag(s.planPhoneCountry || DSUB.pais || 'US'),
      copyPhone: () => { try { window.navigator.clipboard.writeText(DSUB.numeroAsignado || ''); } catch (e) {} flash('Phone number copied'); },
      /* Barra de consumo del Light, en las DOS caras (activo y cancelado): el Figma «User cancel
       * the light plan» la pinta antes y después de cancelar, porque en gracia no se para nada.
       * El Unlimited no la lleva (no tiene cupo). Home ya la pintaba y Purchases no: una sola
       * fuente aquí para las dos pantallas (10-sep). */
      bar: planId === 'light', barUsed: s.planDataPct || 0, barTotal: 100,
      barLabel: (s.planDataPct || 0) + '% of ' + planGb + 'GB',
      cancelWarn: s.planCancelled,
      cancelWarnText: (DPF.avisoCancelado || '').replace('{fecha}', fmtLargoFull(DSUB.proximaFactura)),
      canRenew: s.planCancelled,
      renew: () => { self.setState({ planCancelled: false, planStep: 'reasons', planReason: null }); flash('Your plan has been renewed'); },
    };
    // ---- Always On dentro de «My eSIM» (insumo del 10-sep, Figma «The plan finishes and user
    //      hasn't renewed the plan») ----------------------------------------------------------
    /* Cuando el plan TERMINA, la fila del plan no deja un hueco: la ocupa Always On, el beneficio
     * de 1GB de respaldo mensual, que empieza a consumirse justo ahí. Y la regla que lo gobierna
     * es una sola: Always On aparece cuando la eSIM está VACÍA — sin plan ni viaje que se esté
     * consumiendo. Así que no es «la cara del plan terminado», es «la cara de la eSIM sin nada en
     * uso», y el plan terminado es su caso más frecuente (insumo del 10-sep). Un viaje pendiente
     * de instalar no desplaza el beneficio: no se está consumiendo. Durante el periodo de gracia
     * el plan sigue vivo, así que Always On todavía no aparece. */
    /* CORRECCIÓN del 14-sep (insumo de producto). Always On no es «la cara de la eSIM sin nada
     * en uso»: es un respaldo PERMANENTE de la eSIM instalada —1GB cada 30 días— que se consume
     * automáticamente cuando ningún plan ni trip cubre dónde está el usuario (la escala en un
     * país que el trip no cubre es el caso que lo demuestra). Así que la fila existe siempre que
     * exista la eSIM reutilizable; lo que cambia es si se está CONSUMIENDO o sólo disponible de
     * respaldo. Antes se ocultaba con plan o viaje en uso y ese caso no se podía representar. */
    /* CORRECCIÓN del 14-sep: el beneficio exige la eSIM INSTALADA, también para VERSE. En una
     * primera compra con la eSIM pendiente, Always On no se anuncia todavía: no hay nada que
     * respaldar hasta que el perfil esté en el dispositivo. */
    /* CORRECCIÓN del 15-sep (decisión de Fernanda, que REVIERTE la del 14-sep): Always On es un
     * RESPALDO, y su tarjeta sólo se muestra cuando no hay plan ni viaje activo o en uso. Si algo
     * se está consumiendo, la fila NO aparece — antes se quedaba visible en modo «de respaldo». */
    const reAoBusy = reInUse || (hasPlan && !planEnded);
    const reAoIdle = reusableActive && !s.anon && reInstalled;
    const reAoPct = s.aoPct || 0;
    const reAlwaysOn = {
      // Dos condiciones, las dos medidas: eSIM instalada y nada consumiéndose.
      show: reAoIdle && !reAoBusy,
      /* El CONSUMO, en cambio, exige la eSIM instalada: una eSIM que nadie ha instalado no puede
       * haber gastado el 80% de su respaldo. Así que en una eSIM pendiente se ve la identidad del
       * beneficio (nombre, «Free», qué es) pero ni pill «Active», ni barra, ni «Renew plan» — lo
       * mismo que ya hacía Home, que hereda `pending` de su base (10-sep). */
      consuming: true,
      /* De respaldo: la eSIM tiene plan o viaje en uso, así que el 1GB está ahí pero no se está
       * gastando. Se dice para qué sirve en vez de pintar una barra que no se mueve. */
      // Ya no hay cara «de respaldo»: si hay algo en uso, la tarjeta no se pinta.
      backup: false,
      name: 'Always On', free: 'Free',
      sub: '1GB of monthly backup data',
      barUsed: reAoPct, barTotal: 100,
      barLabel: reAoPct + '% of 1GB used · Renews every 30 days',
      /* El CTA aparece a partir del 80% consumido, no siempre: por debajo el beneficio se está
       * usando con normalidad y no hay nada que pedirle al usuario (nota «Behavior» del Figma).
       * DECISIÓN SELLADA (10-sep): Purchases ofrece UN botón («Renew plan» → catálogo de planes)
       * y Home sigue ofreciendo DOS («Add new trip» + «Get monthly plan», Figma SB-12000). NO es
       * la contradicción que prohíbe la regla del 30-jul: las dos pantallas dicen el mismo ESTADO
       * (Always On consumiéndose), sólo difieren en la salida que proponen. No unificar. */
      showCta: reAoPct >= 80,
      renew: () => self.go('plans'),
      open: () => self.setState({ showAlwaysOn: true }),
    };
    // ============================================================
    //  M02 · MY eSIM EN HOME (Figma SB-12000 «UI Home section — Use cases»)
    //  Sustituye a la tarjeta de producto activo de producción, en su mismo sitio y con
    //  los MISMOS datos (`reusableEsim`, `rePlan`, Always On). La Home no inventa estado:
    //  elige QUÉ se está usando y lo pinta. Si Home y Purchases se contradicen es un
    //  fallo de datos, no de pantalla — la regla del 30-jul, ahora con la eSIM entera.
    //  Prioridad de septiembre: trip consumiéndose > plan > trip listo > Always On >
    //  trip agotado. Manda lo que está EN USO (declarado en el bloque de la feature).
    // ============================================================
    const rhFeatOn = act.some(f => f.id === 'M02-reusable-home');
    const rh = (() => {
      if (!rhFeatOn || s.anon || !reusableEsim.on) return { on: false };
      // Empareja por ID, no por índice: `trips` puede venir filtrada (un viaje agotado sale de
      // la lista) y entonces el índice ya no alinea con `reTrips` — «Add more days» abría el PDP
      // del destino equivocado.
      const pairs = reusableEsim.trips.map(t => ({ t, p: reTrips.find(x => x.id === t.id) })).filter(x => x.p);
      const activePair = pairs.find(x => x.t.active);
      const readyPair = pairs.find(x => x.t.ready);
      const base = {
        on: true,
        statusLabel: reusableEsim.statusLabel,
        // El Figma de Home pinta el pendiente en ámbar (en Purchases, SB-7397, es azul):
        // aquí es lo único que falta por hacer, así que se comporta como aviso.
        statusTone: reusableEsim.installed ? 'success' : 'warning',
        pending: reusableEsim.pending, installed: reusableEsim.installed,
        isTrip: false, isPlan: false, plan: '', flag: '', free: false,
        title: '', sub: '', pill: '', pillTone: 'info',
        bar: false, barUsed: 0, barTotal: 1, barLabel: '',
        warn: '', phone: '', phoneFlag: '', copyPhone: () => {},
        ctas: [], strip: false, seeAll: false,
        seeAllRun: () => self.goTab('purchases'),
        install: reusableEsim.install,
        link: 'At your destination but not connected?', linkIcon: 'help', linkRun: showTips,
        open: () => {},
        // §6 del spec: sincronización en segundo plano. El skeleton ocupa el sitio del
        // módulo (la geometría se conoce) y el fallo NO borra el último dato conocido.
        syncing: !!s.rhSync, failed: !!s.rhFailed && !s.rhSync, cardOn: !s.rhSync,
        retry: () => {
          self.setState({ rhFailed: false, rhSync: true });
          window.setTimeout(() => self.setState({ rhSync: false }), 1200);
        },
      };
      // ---- 1. eSIM pendiente de instalar: un solo Install para la eSIM entera ----
      /* Sólo si hay ALGO que nombrar: un viaje pendiente o el plan. Con el plan terminado la
       * eSIM se queda sin filas propias —lo único que le queda es Always On, que no se instala—
       * y esta rama se quedaba sin sujeto (`first` undefined → petaba en `first.t.src`, 10-sep).
       * Sin sujeto se cae a la rama de Always On, que es lo que esa eSIM tiene de verdad. */
      if (reusableEsim.pending && (pairs.length > 0 || rePlan.show)) {
        const pend = pairs.filter(x => x.t.pending);
        const first = pend[0] || pairs[0];
        const usePlan = rePlan.show;
        return { ...base,
          isPlan: usePlan, isTrip: !usePlan,
          plan: usePlan ? (rePlan.isLight ? 'light' : 'unlimited') : '',
          flag: usePlan ? '' : first.t.src,
          title: usePlan ? rePlan.name : first.t.name,
          sub: usePlan ? rePlan.sub : first.t.sub,
          strip: true,
          seeAll: (pend.length + (usePlan ? 1 : 0)) > 1,
          link: 'Check installation tips', linkIcon: '',
          open: usePlan ? rePlan.open : first.t.open,
        };
      }
      // ---- helper: tarjeta de un viaje (la usan las ramas 3 y la de cierre) ----
      const tripCard = x => ({ ...base,
        isTrip: true, flag: x.t.src, title: x.t.name, sub: 'Unlimited Data',
        pill: x.t.statusLabel, pillTone: x.t.statusTone,
        bar: true, barUsed: x.t.usedDays, barTotal: x.t.totalDays,
        barLabel: x.t.usedDays > 0 ? x.t.usageLabel : self.daysText(x.t.totalDays),
        ctas: [{ label: 'Add more days', icon: 'add_circle', variant: 'conversion',
          run: () => self.openDest(x.p.entry) }],
        open: x.t.open,
      });
      // ---- 2. Plan dentro de la eSIM: manda sobre el viaje (insumo del 14-sep) ----
      /* Con plan y viaje consumiéndose A LA VEZ —que ocurre: los dos consumen— la tarjeta de Home
       * pinta el PLAN. Antes ganaba el viaje en uso «porque es lo que se está gastando»; el
       * insumo del 14-sep lo invierte y vuelve a la prioridad de producción: plan > trip. La
       * tarjeta sigue siendo UNA: los dos no se muestran juntos. Sus acciones son las de la
       * fila de Purchases. */
      if (rePlan.show) return { ...base,
        isPlan: true, plan: rePlan.isLight ? 'light' : 'unlimited',
        title: rePlan.name, sub: rePlan.sub, pill: rePlan.active ? 'Active' : '', pillTone: 'success',
        bar: rePlan.bar, barUsed: rePlan.barUsed, barTotal: rePlan.barTotal,
        barLabel: rePlan.barLabel,
        warn: rePlan.cancelWarn ? rePlan.cancelWarnText : '',
        phone: rePlan.hasPhone ? rePlan.phone : '', phoneFlag: rePlan.phoneSrc,
        copyPhone: rePlan.copyPhone,
        ctas: rePlan.canRenew
          ? [{ label: 'Renew plan', icon: 'autorenew', variant: 'conversion', run: rePlan.renew }]
          : (rePlan.isLight
            ? [{ label: 'Upgrade to Unlimited', icon: 'workspace_premium', variant: 'conversion', run: () => self.go('plans') }]
            : (rePlan.showPhoneCta
              ? [{ label: 'Activate phone number', icon: 'phone_in_talk', variant: 'brand', run: rePlan.activatePhone }]
              : [])),
        open: rePlan.open,
      };
      // ---- 3. Trip: consumiéndose primero, listo después. «Add more days» abre su PDP ----
      if (activePair) return tripCard(activePair);
      /* Un viaje sólo LISTO ya no desplaza a Always On (18-sep): Purchases sólo apaga el
       * beneficio si algo se está consumiendo, y Home aplicaba un escalón más («trip listo»),
       * así que las dos pantallas decían cosas distintas del mismo estado. Si Always On no se
       * pinta —eSIM sin instalar, por ejemplo— el viaje listo sigue siendo el cierre de abajo. */
      // ---- 4. Always On ----
      /* La condición es la MISMA que en Purchases (`reAlwaysOn.show`), no un `s.ao` propio: las
       * dos pantallas tienen que decir el mismo estado o es fallo de datos (regla del 30-jul).
       * Antes Home pedía el flag y Purchases lo medía, así que un viaje agotado sin flag salía
       * como Always On en Purchases y como otra cosa en Home (11-sep).
       * Los DOS botones son deliberados y no se unifican con el único «Renew plan» de Purchases
       * (decisión del 10-sep): mismo estado, distinta salida propuesta. Ver `reAlwaysOn`. */
      if (reAlwaysOn.show) return { ...base,
        isPlan: true, plan: 'always-on', free: true,
        title: 'Always On', sub: '1GB of monthly backup data',
        pill: reAlwaysOn.consuming ? 'Active' : '', pillTone: 'success',
        bar: reAlwaysOn.consuming, barUsed: reAoPct, barTotal: 100,
        barLabel: reAoPct + '% of 1GB used · Renews every 30 days',
        ctas: [{ label: 'Add new trip', icon: 'add_circle', variant: 'conversion', run: () => self.go('search') },
               { label: 'Get monthly plan', icon: 'all_inclusive', variant: 'secondary', run: () => self.go('plans') }],
        open: () => self.go('planDetail'),
      };
      // ---- 5. Un viaje AGOTADO no llega hasta aquí ----
      /* Antes había una quinta rama con el pill «Expired» sobre la tarjeta del viaje. Ya no:
       * desde el 11-sep un viaje agotado SALE de la eSIM (`reusableEsim.trips` lo filtra), así
       * que nunca está en `pairs` y el fotograma cae —por prioridad— en Always On, que es lo que
       * esa eSIM tiene de verdad. La cara del viaje agotado vive en el historial de Purchases,
       * no en Home. */
      // Sin viajes y sin plan no hay tarjeta que pintar: el módulo se apaga en vez de petar.
      return (readyPair || pairs[0]) ? tripCard(readyPair || pairs[0]) : { on: false };
    })();
    // ---- M02 · TRIP DETAILS · ficha de un trip de la eSIM reutilizable (Figma «Trip details») ----
    // Sólo para TRIPS: la ficha del PLAN (planDetail) no cambia. Con la eSIM reutilizable la
    // instalación y el ICCID son de la eSIM, no del viaje, así que el detalle del viaje es
    // identidad + estado + cobertura + transferir + «About your order».
    const RE_REDES = {
      Japan: 'NTT Docomo / SoftBank / KDDI (au)',
      France: 'Orange / SFR / Bouygues Telecom',
      'United States': 'T-Mobile / AT&T',
      'United Kingdom': 'EE / Vodafone / Three',
      Europe: 'Orange / Vodafone / Telefónica',
      'Democratic Republic of Congo': 'Orange S.A / Airtel Networks Limited / MTN Communications Limited',
    };
    const reDetailIdx = order ? reTrips.findIndex(p => p.id === order.id) : -1;
    const reDetailTrip = reDetailIdx >= 0 ? reTrips[reDetailIdx] : null;
    const reDetailProcessing = !!reDetailTrip && reProcessing.indexOf(reDetailTrip.id) !== -1;
    const reDetailDays = reDetailTrip ? reDaysOf(reDetailTrip, reDetailIdx) : 0;
    const reDetailActive = !!reDetailTrip && reInstalled && reDetailDays > 0 && !reDetailProcessing;
    const reDetail = {
      on: !!reDetailTrip,
      name: reDetailTrip ? reDetailTrip.entry.name : '',
      src: reDetailTrip ? reDetailTrip.entry.flag : '',
      isRegion: !!reDetailTrip && reDetailTrip.entry.isRegion,
      isCountry: !!reDetailTrip && reDetailTrip.entry.isCountry,
      region: reDetailTrip ? reDetailTrip.entry.region : '',
      sub: reDetailTrip ? (self.daysText(reDetailTrip.dias) + ' · Unlimited data') : '',
      hasStatus: !!reDetailTrip && (reInstalled || reDetailProcessing),
      ready: !!reDetailTrip && reInstalled && !reDetailActive && !reDetailProcessing,
      active: reDetailActive,
      processing: reDetailProcessing,
      note: reDetailProcessing ? 'Your contact has 24h to accept the transfer or the trip will be returned, if you need assistance contact support.' : '',
      showUsage: reDetailActive,
      usedDays: reDetailDays, totalDays: reDetailTrip ? reDetailTrip.dias : 0,
      usageLabel: reDetailDays + '/' + (reDetailTrip ? reDetailTrip.dias : 0) + ' days used',
      // Redes del destino: dato de operador, no de diseño. Sin dato, se dice lo que sí es cierto.
      networks: (reDetailTrip && RE_REDES[reDetailTrip.entry.name]) || 'Holafly partner networks, assigned automatically for the best signal',
      // Misma regla en la ficha del trip que en la card: un trip recibido no se re-transfiere.
      canTransfer: !!reDetailTrip && !reDetailActive && !reDetailProcessing && !reDetailTrip.recibido,
      transfer: () => self.setState({ reXferStep: 'email', reXferIdx: reDetailIdx, reXferEmail: '' }),
    };
    // ---- M02 · Transfer eSIM (SB-7397, parte 2) · hojas del flujo emisor ----
    const emailOk = e => /\S+@\S+\.\S+/.test(e || '');
    const xTrip = reTrips[s.reXferIdx] || null;
    const reXfer = {
      open: !!s.reXferStep,
      isEmail: s.reXferStep === 'email',
      isConfirm: s.reXferStep === 'confirm',
      title: xTrip ? ('Transfer ' + xTrip.entry.name + ' (' + self.daysText(xTrip.dias) + ')') : '',
      email: s.reXferEmail || '',
      setEmail: v => self.setState({ reXferEmail: typeof v === 'string' ? v : ((v && v.target && v.target.value) || '') }),
      canContinue: emailOk(s.reXferEmail),
      disabled: !emailOk(s.reXferEmail),
      toConfirm: () => { if (emailOk(self.state.reXferEmail)) self.setState({ reXferStep: 'confirm' }); },
      editEmail: () => self.setState({ reXferStep: 'email' }),
      // Japan es el trip de guion para la rama NO ACEPTADA (SB-7397): a las 24h simuladas
      // (2,5 s aquí) el destinatario no acepta y el trip vuelve con su aviso. Los demás
      // destinos se quedan en «Processing transfer», que es la rama de espera.
      confirm: () => { const t = reTrips[self.state.reXferIdx];
        if (t && t.entry.name === 'Japan') {
          const mail = self.state.reXferEmail;
          window.setTimeout(() => self.setState(x => ({
            reProcessing: x.reProcessing.filter(id => id !== t.id),
            reReturned: { ...x.reReturned, [t.id]: mail },
          })), 2500);
        } self.setState(x => ({ reXferStep: '', reProcessing: (t && x.reProcessing.indexOf(t.id) === -1) ? x.reProcessing.concat([t.id]) : x.reProcessing })); flash('Transfer sent'); },
      keep: () => self.setState({ reXferStep: '' }),
      close: () => self.setState({ reXferStep: '' }),
    };
    // ============================================================
    //  TARJETA DE PRODUCTO ACTIVO EN HOME — derivada, nunca escrita
    //  Lee los MISMOS datos que las tarjetas de Purchases (pedidos, estado del plan,
    //  Always on) y aplica la prioridad sellada: plan > trip > Always on.
    //  Si Home y Purchases se contradicen, es un fallo de datos, no de pantalla.
    // ============================================================
    const gbOf = (txt, dflt) => { const m = /(\d+)\s*GB/i.exec(txt || ''); return m ? Number(m[1]) : dflt; };
    const planTagline = (((self.data() || {}).planes || []).find(p => p.id === planId) || {}).tagline;
    const tripRow = pedidos.filter(p => p.estado === 'pendiente-instalacion')[0] || null;
    const tripDone = tripRow && instalado(tripRow);
    const tripInUse = tripDone && diasUsados(tripRow) > 0;
    const hb = (() => {
      if (s.anon) return { on: false };
      const base = {
        on: true, isTrip: false, isPlan: false, plan: 'always-on', flag: '',
        title: '', sub: '', sub2: '', chevron: false, pill: '', free: false,
        pending: false, strip: '', bar: false, barUsed: 0, barTotal: 1, barLabel: undefined,
        toolsRow: false,
        warn: '', phone: '', phoneFlag: '', copyPhone: () => {},
        cta: '', ctaIcon: '', ctaVariant: 'conversion', ctaRun: () => {},
        link: 'Check installation tips', linkRun: showTips,
        install: () => {}, open: () => {},
        upcoming: '', upcomingSub: '', upcomingFlag: '', openUpcoming: () => {},
      };
      // ---- 1. Plan (manda sobre todo) ----
      /* …mientras el plan VIVA. Terminado ya no manda: desaparece de «My eSIM» y su sitio lo
       * ocupa Always On (regla sellada del 10-sep). Sin este filtro la tarjeta entraba aquí con
       * `done=false` y pintaba «Pending to install» + «Install your eSIM» sobre un plan que ya
       * había acabado — lo cazó la verificación del 11-sep en Home. */
      if (hasPlan && !planEnded) {
        const light = planId === 'light';
        const done = !!s.planEsimInstalled && !planEnded;
        const pct = s.planDataPct || 0;
        return { ...base,
          isPlan: true, plan: light ? 'light' : 'unlimited',
          title: planNombre,
          sub: planEnded ? 'Your plan ended'
            : (s.planCancelled ? 'Plan finishes ' + fmtLargo(DSUB.proximaFactura)
              : planCicloPago),
          sub2: (!s.planCancelled && !light && done) ? 'Renews → ' + fmtLargo(DSUB.proximaFactura) : '',
          chevron: !done, pill: done ? vocabActive : '',
          pending: !done, strip: 'Install and browse like at home',
          bar: light && done, barUsed: pct, barTotal: 100, toolsRow: done,
          barLabel: light && done
            ? pct + '% of ' + gbOf(planTagline, 25) + 'GB · Renews → ' + fmtLargo(DSUB.proximaFactura)
            : undefined,
          warn: planEnded ? planEndedText(fmtLargoFull(DSUB.proximaFactura))
            : (s.planCancelled ? (DPF.avisoCancelado || '').replace('{fecha}', fmtLargoFull(DSUB.proximaFactura)) : ''),
          phone: (done && planPhoneAllowed && s.planPhoneSet) ? (DSUB.numeroAsignado || '') : '',
          phoneFlag: self.flag(s.planPhoneCountry || DSUB.pais || 'US'),
          copyPhone: () => { try { window.navigator.clipboard.writeText(DSUB.numeroAsignado || ''); } catch (e) {} flash('Phone number copied'); },
          cta: planEnded ? 'Renew your plan'
            : (s.planCancelled ? 'Renew plan'
              : (!done ? '' : (light ? 'Upgrade to Unlimited' : (s.planPhoneSet ? '' : 'Activate phone number')))),
          ctaIcon: s.planCancelled ? '' : (light ? 'workspace_premium' : 'phone_in_talk'),
          // Renew y Upgrade cobran → verde. Activar el número no → magenta.
          ctaVariant: (!s.planCancelled && !light && !s.planPhoneSet) ? 'brand' : 'conversion',
          ctaRun: planEnded ? () => self.go('plans')
            : (s.planCancelled
              ? () => { self.setState({ planCancelled: false, planStep: 'reasons', planReason: null }); flash('Your plan has been renewed'); }
              : () => self.go(light ? 'plans' : 'planDetail')),
          install: () => { self.setState({ installMethod: 'choose', iosStage: null }); self.go('esimInstall'); },
          open: () => self.go('planDetail'),
        };
      }
      // ---- 2. Trip: se lleva la tarjeta si está instalado, o si no hay Always on.
      //      Un viaje aún sin instalar NO desplaza a Always on: se lista dentro como próximo
      //      (capturas «Always on - Upcoming trip»). Lo que manda es lo que está en uso.
      if (tripRow && (tripDone || !s.ao)) {
        return { ...base,
          isTrip: true, flag: tripRow.entry.flag,
          title: tripRow.entry.name,
          sub: tripDone ? 'Unlimited data' : self.daysText(tripRow.dias) + ' · Unlimited Data',
          chevron: !tripDone, pill: tripDone ? (tripInUse ? vocabActive : 'Ready to use') : '',
          pending: !tripDone, strip: 'Ready to go? Install to start the adventure',
          bar: tripDone, barUsed: diasUsados(tripRow), barTotal: tripRow.dias, toolsRow: tripInUse,
          link: tripDone ? 'Check installation tips' : 'Having trouble with your eSIM?',
          install: () => openOrder(tripRow),
          open: () => openOrder(tripRow),
        };
      }
      // ---- 3. Always on: sólo con una eSIM INSTALADA ----
      /* El beneficio exige la eSIM instalada, también en Producción (Fernanda, 15-sep): sin eSIM
       * comprada e instalada no se muestra. Se MIDE sobre los pedidos en vez de creerle al flag
       * `ao`, que no sabe nada de instalación. Cuenta también el viaje YA CONSUMIDO, que es el
       * caso canónico del beneficio («un Trip termina») y el único con eSIM instalada que llega
       * hasta aquí: un viaje vivo se lleva la tarjeta en la rama 2. */
      const aoEsimReady = planEsimDone || pedidos.some(p => instalado(p))
        || pedidos.some(p => p.estado === 'usado' || p.estado === 'caducado');
      if (s.ao && aoEsimReady) {
        const gb = gbOf((DPF.alwaysOn || {}).resumen, 1);
        const pct = s.aoPct || 0;
        const up = pedidos.filter(p => p.estado === 'pendiente-instalacion')[0] || null;
        /* Always On DESPUÉS de un plan terminado habla como en el Figma «The plan finishes and
         * user hasn't renewed»: beneficio mensual de respaldo, y el CTA «Renew plan» sólo a
         * partir del 80% consumido (por debajo no hay nada que pedirle al usuario). El resto de
         * escenarios de Always On siguen con su copy y su `aoCta` de siempre. */
        const endedAo = planEnded;
        return { ...base,
          isPlan: true, plan: 'always-on', free: true,
          title: endedAo ? 'Always On' : ((DPF.alwaysOn || {}).nombre || 'Always on'),
          sub: endedAo ? '1GB of monthly backup data' : gb + 'GB of extra data',
          pill: endedAo ? 'Active' : vocabActive,
          bar: true, barUsed: pct, barTotal: 100,
          barLabel: endedAo ? pct + '% of 1GB used · Resets every month'
            : pct + '% of ' + gb + 'GB · Unlimited data',
          cta: endedAo ? (pct >= 80 ? 'Renew plan' : '')
            : (s.aoCta === 'resubscribe' ? 'Resubscribe to Unlimited' : (s.aoCta === 'data' ? 'Add more data' : '')),
          ctaIcon: endedAo ? 'autorenew' : (s.aoCta === 'resubscribe' ? 'all_inclusive' : 'add_circle'),
          ctaRun: () => self.go('plans'),
          link: (endedAo || s.aoCta) ? '' : 'Check installation tips',
          open: () => self.go('planDetail'),
          upcoming: up ? up.entry.name : '',
          upcomingSub: up ? self.daysText(up.dias) + ' · Unlimited Data' : '',
          upcomingFlag: up ? up.entry.flag : '',
          openUpcoming: () => { if (up) openOrder(up); },
        };
      }
      return { on: false };
    })();

    // Histórico: viajes cortos + cargos de plan, filtrados por el mismo raíl de chips.
    // Una fila de plan lleva la marca de Holafly Plans en vez de bandera (no tiene destino).
    const histShort = pedidos.map(p => ({
      kind: 'short', tag: 'Short trip', date: fmtFecha(p.fecha), bg: p.entry.bg, src: p.entry.flag,
      isRegion: p.entry.isRegion, isCountry: p.entry.isCountry, region: p.entry.region, isPlan: false,
      title: p.entry.name + ' — ' + self.daysText(p.dias) + ', unlimited data',
      sub: 'x' + (p.esims || 1) + ' eSIM',
      // Viaje AGOTADO: sale de «My eSIM» pero sigue aquí, etiquetado (decisión de producto del
      // 11-sep). Gris neutro: el tono que el DS usa para lo terminado, como el plan «Ended».
      expired: reSpentIds.indexOf(p.id) !== -1,
      order: p.id, open: () => openReceipt(p),
    }));
    const histPlan = planPedidos.map(p => ({
      /* Tres periodicidades, tres etiquetas (15-sep). `kind` sigue siendo binario porque el raíl
       * de chips de Producción sólo tiene «Monthly plans» y «Annual plans»: un cargo trimestral
       * se lista bajo Monthly. Ese chip que falta es de Producto, no algo que inventemos aquí. */
      kind: p.ciclo === 'annual' ? 'annual' : 'monthly',
      tag: p.ciclo === 'annual' ? 'Annual plan' : (p.ciclo === 'quarterly' ? 'Quarterly plan' : 'Monthly plan'),
      date: fmtFecha(p.fecha), isRegion: false, isCountry: false, isPlan: true,
      title: p.nombre, sub: 'x' + p.esims + ' eSIM', expired: false,
      order: p.id,
      open: () => { self.setState({ orderId: p.id }); self.go('receipt'); },
    }));
    const histAll = [...histPlan, ...histShort];
    /* Sin sesión no hay historial: el de otro no se ve. Purchases ya está cerrada para un
     * invitado, pero la pantalla de historial era alcanzable por enlace y seguía pintando el
     * fixture — «apagar piezas» no es lo mismo que no tener datos (18-sep). */
    const history = s.anon ? [] : histAll.filter(h => s.historyFilter === 'all' || s.historyFilter === h.kind);

    // ---- monthly plans ----
    const DATA = self.data();
    const bill = (DATA && DATA.facturacion[s.planBilling]) || { factor: 1, nota: '' };
    const bf = bill.factor;
    const billNote = bill.nota;
    const HEADER_BG = { unlimited: 'var(--gradient-explorer)', light: 'var(--gradient-sunrise)' };
    const PLANS = (DATA ? DATA.planes : []).map(p => ({
      name: p.nombre, base: p.base, popular: p.popular, tagline: p.tagline,
      features: p.caracteristicas, headerBg: HEADER_BG[p.id] || 'var(--gradient-explorer)',
    }));
    // ============================================================
    //  HOLAFLY PLANS · flujo completo — Figma «[App] [PLANS]» (28-jul-2026)
    //  PDP (SB-1312) → checkout (SB-2835/4031) → TYP ok/fallo (SB-2893) →
    //  mi plan → cancelación (SB-2281) / número de teléfono / recibos.
    //  Un solo bloque: las siete pantallas leen de aquí y de holaflyData.planFlow.
    //  Los importes son del prototipo; los TEXTOS son literales del Figma.
    // ============================================================
    const PF = (DATA && DATA.planFlow) || {};
    const SUB = PF.suscripcion || {};
    // Sólo TRES países ofrecen número local (producción lo rotula: «3 countries»).
    const planPaises = PF.paisesNumero || [];
    const planCanales = PF.canalesSms || [];
    const yearly = !!s.planYearly;
    const yFactor = ((DATA && DATA.facturacion.annual) || { factor: 0.78 }).factor;
    const HEADER_BG2 = { unlimited: 'var(--gradient-explorer)', light: 'var(--gradient-sunrise)' };
    const RAW = (DATA ? DATA.planes : []) || [];
    // ---- ciclo de facturación: 3 segmentos, como producción ----
    const CICLOS = (DATA && DATA.ciclos) || [];
    const cycleKey = s.planBilling || 'monthly';
    const cop = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' $';
    const pickCycle = k => self.setState({ planBilling: k, planYearly: k === 'annual' });
    const planBillOptions = CICLOS.map(c => {
      const on = c.id === cycleKey;
      return {
        label: c.etiqueta, note: c.nota, pick: () => pickCycle(c.id),
        test: 'plans.cycle.' + c.id,
        style: 'flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border-radius:16px;cursor:pointer;font-family:var(--font-sans);color:var(--text-primary);'
          + (on ? 'background:var(--bg-primary);border:1px solid var(--border-subtle)' : 'background:transparent;border:1px solid transparent'),
        noteStyle: 'font-size:var(--text-footnote-mobile);line-height:18px;text-align:center;'
          + (c.recomendado ? 'font-weight:700;color:var(--color-green-600)' : 'color:var(--text-secondary)'),
      };
    });
    const priceFor = (p, k) => ((p.precios || {})[k] || (p.precios || {}).monthly || { mes: 0 });
    const priceOf = p => p.base * (yearly ? yFactor : 1);
    const sel = RAW[s.planIndex] || RAW[0] || { id: 'unlimited', nombre: '', base: 0, caracteristicas: [] };
    const planCards = RAW.map((p, i) => {
      const on = i === s.planIndex;
      return {
        name: p.nombre, badge: p.etiqueta, tagline: p.resumen, features: p.caracteristicas,
        popular: !!p.popular, test: 'plans.card.' + p.id, on: on,
        pick: () => self.setState({ planIndex: i }),
        featureItems: (p.caracteristicas || []).map(t => ({ title: t, icon: 'check' })),
        cardOuter: 'flex:0 0 auto;width:303px;scroll-snap-align:center;text-align:left;border-radius:24px;'
          + 'box-shadow:' + (on ? '0 6px 24px rgba(41,43,46,.10)' : '0 2px 8px rgba(41,43,46,.06)') + ';opacity:' + (on ? '1' : '.96'),
        headStyle: 'border-radius:16px;min-height:224px;padding:24px 12px;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:' + (HEADER_BG2[p.id] || 'var(--gradient-explorer)'),
      };
    });

    // ---- importes del checkout: el ciclo manda sobre el precio mostrado ----
    // El ciclo elegido en la PDP manda en el checkout: cobra `meses` de una vez con su factor.
    const CIC = ((DATA && DATA.facturacion) || {})[cycleKey] || { factor: 1, meses: 1, porCiclo: '/ Month' };
    const planCicloPalabra = { monthly: 'Monthly plan', quarterly: 'Quarterly plan', annual: 'Annual plan' }[cycleKey] || 'Monthly plan';
    const planPorCiclo = CIC.porCiclo || '/ Month';
    const planMonthly = sel.base || 0;
    const planSub = Math.round(planMonthly * (CIC.meses || 1) * (CIC.factor || 1) * 100) / 100;
    // El descuento se redondea half-up a 2 decimales ANTES de restar (reglas.
    // planDescuentoRedondeadoAntesDeRestar): así subtotal − descuento = total también
    // en pantalla. Épsilon IEEE-754 como en rc(): 5.995 → 6.00, no 5.99.
    const planDiscAmount = Math.round(Number((planSub * (s.planDiscPct || 0) / 100 * 100).toFixed(6))) / 100;
    const planTotal = Math.round(Number(((planSub - planDiscAmount) * 100).toFixed(6))) / 100;
    const taxPct = PF.impuestosPct || 21;
    const planTaxes = planTotal - planTotal / (1 + taxPct / 100);
    const fmtLong = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    const planName = sel.nombre + ' plan';
    // Gate del pago del plan: todos los campos obligatorios de facturación (+ email y su
    // confirmación cuando es invitado) completos. El botón exige esto ademas de los términos.
    const planBillingComplete = !!(s.payFirst && s.payLast && s.payAddr && s.payCity && s.payZip && s.payTel
      && (!s.anon || (s.payEmail && s.payEmailConfirm)));
    // Un código válido descuenta; uno inválido deja el importe intacto y avisa (Figma).
    const applyPlanDiscount = () => {
      const code = (s.planDiscCode || '').trim().toUpperCase();
      const hit = (PF.descuentos || []).find(d => d.codigo === code);
      self.setState(hit ? { planDiscPct: hit.pct, planDiscError: false, planDiscCode: code }
                        : { planDiscPct: 0, planDiscError: true });
    };
    const cancelReasons = (PF.razonesCancelacion || []).map((label, i) => {
      const on = s.planReason === i;
      return {
        label, pick: () => self.setState({ planReason: i }),
        icon: on ? 'check_circle' : 'arrow_forward',
        iconStyle: 'font-size:var(--text-title2-mobile);color:' + (on ? 'var(--color-green-500)' : 'var(--icon-secondary)'),
        style: 'width:100%;height:52px;padding:0 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);text-align:left;color:var(--text-primary);background:var(--bg-primary);border-radius:8px;'
          + 'border:1px solid ' + (on ? 'var(--text-primary)' : 'var(--border-subtle)'),
      };
    });
    const btn = (key, props, label) => DS.Button ? React.createElement(DS.Button, { key, fullWidth: true, ...props }, label) : null;
    const retentionFooter = DS.Button ? React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } }, [
      btn('keep', { variant: 'brand', leadingIcon: 'block', onClick: () => self.setState({ showRetention: false, planStep: 'reasons', planReason: null }) }, 'Keep benefits'),
      btn('go', { variant: 'secondary', onClick: () => self.setState({ showRetention: false, planStep: 'confirm' }) }, 'Cancel plan'),
    ]) : null;
    /* Estados VISIBLES del plan, sellados el 14-sep: sin estado mientras la eSIM no esté
     * instalada · Active con la eSIM instalada · sin estado cuando termina y pasa al historial.
     * «Cancelled» es interno y NO se pinta nunca: lo que se le dice al usuario es que su plan se
     * cancelará pronto (banner ámbar + «Cancels → fecha»), no un pill de estado. */
    const planVisibleActivo = planEsimDone || (reusableActive && reInstalled && hasPlan && !planEnded);
    const planStatus = (s.planEnded || !planVisibleActivo)
      ? { label: '', tone: 'neutral' }
      : { label: 'Active', tone: 'success' };
    const phoneOk = String(s.phoneDraft || '').replace(/\D/g, '').length >= 9 && s.phoneConsent;

    // ---- instalación de la eSIM ------------------------------------------------
    // El proceso lo ejecuta iOS (Apple, «Set up eSIM on iPhone», support.apple.com/118669):
    // eSIM Carrier Activation desde la app, código QR o datos manuales. Aquí sólo se SIMULA
    // para que el prototipo no se corte en el botón «Install eSIM». Todo lo que pinta la hoja
    // gris es sistema operativo: si iOS cambia, cambia solo, no es diseño de Holafly.
    const iosRow = (label, value, last) => ({
      label, value,
      style: 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;font-size:var(--text-subhead-mobile);'
        + (last ? '' : 'border-bottom:.5px solid #C6C6C8'),
    });
    const IOS = {
      ready: {
        title: 'Carrier Cellular Plan Ready to Be Installed',
        body: 'This plan will be added to this iPhone. Your other lines keep working.',
        // M02: lo que se instala es la eSIM reutilizable entera, no un plan suelto.
        rows: [iosRow('Carrier', 'Holafly'), iosRow('Plan', s.reInstalling ? 'My eSIM' : sel.nombre, true)],
        primary: 'Continue', cancel: true,
        onPrimary: () => {
          self.setState({ iosStage: 'activating' });
          window.setTimeout(() => self.setState({ iosStage: 'installed' }), 1800);
        },
      },
      activating: {
        title: 'Activating…',
        body: 'Keep your iPhone connected to Wi-Fi. This can take a couple of minutes.',
        rows: [iosRow('Carrier', 'Holafly', true)],
        primary: 'Activating…', cancel: false, disabled: true, onPrimary: () => {},
      },
      installed: {
        title: 'Cellular Plan Installed',
        body: 'The line was added to this iPhone. You can rename it in Settings › Cellular.',
        rows: [iosRow('Line', 'Holafly'), iosRow('Default line', 'Primary', true)],
        primary: 'Done', cancel: false,
        onPrimary: () => self.setState(x => ({ iosStage: null, installMethod: 'done',
          // M02: una sola instalación instala la eSIM reutilizable entera (todos sus trips).
          reInstalled: x.reInstalling ? true : x.reInstalled,
          ezInstalled: x.ezInstalled.indexOf(x.orderId) === -1 ? x.ezInstalled.concat([x.orderId]) : x.ezInstalled })),
      },
    };
    const ios = IOS[s.iosStage] || null;
    const iosBtnStyle = dis => 'width:100%;height:50px;border-radius:12px;border:none;font-family:inherit;font-size:var(--text-body-mobile);font-weight:600;'
      + (dis ? 'background:#E5E5EA;color:#8E8E93;cursor:default' : 'background:#007AFF;color:#fff;cursor:pointer');
    const installPrimaryByMethod = {
      choose: null,
      qr: { label: 'I scanned it', icon: 'check', variant: 'conversion', run: () => self.setState({ installMethod: 'done' }) },
      manual: { label: 'I entered the details', icon: 'check', variant: 'conversion', run: () => self.setState({ installMethod: 'done' }) },
      done: s.reInstalling
        ? { label: 'Go to my purchases', icon: 'shopping_bag', variant: 'brand',
            run: () => { self.setState({ reInstalling: false, ezSettingsMode: 'info' }); self.goTab('purchases'); } }
        : { label: 'Go to My Holafly', icon: 'home', variant: 'brand', run: () => self.go('planDetail') },
      error: { label: 'Contact support', icon: 'support_agent', variant: 'brand', run: () => self.go('support') },
    };
    const installCta = installPrimaryByMethod[s.installMethod] || null;

    // ---- controlador: contraer / desplegar (se recuerda entre recargas) ----
    const ctrlOpen = s.ctrlOpen !== undefined
      ? s.ctrlOpen
      : (() => { try { return window.localStorage.getItem('holafly.ctrlOpen') !== '0'; } catch (e) { return true; } })();
    // ---- controlador: dimensión de versión ----
    const newHere = self.featuresIn(s.version);
    const feat = {};
    act.forEach(f => { feat[self.featKey(f.id)] = true; });
    const newFeat = {};
    newHere.forEach(f => { newFeat[self.featKey(f.id)] = true; });
    const versionOptions = self.VERSIONS.map((v, i) => ({
      value: i,
      label: (self.featuresIn(i).length ? '• ' : '') + v.label + (v.draft ? ' (draft)' : ''),
    }));
    const between = self.FEATURES.filter(f => f.version > Math.min(s.version, s.versionB) && f.version <= Math.max(s.version, s.versionB));
    const ctlBtn = (on, icon) => ({
      style: `height:36px;padding:0 12px;border-radius:12px;border:1px solid ${on ? 'var(--color-neutrals-600)' : 'var(--border-subtle)'};background:${on ? 'var(--color-neutrals-600)' : 'var(--bg-primary)'};color:${on ? '#fff' : 'var(--text-primary)'};font-size:var(--text-footnote-mobile);font-weight:500;cursor:pointer;font-family:var(--font-sans);display:flex;align-items:center;gap:8px;flex-shrink:0;white-space:nowrap`,
      icon: on ? icon : 'check_box_outline_blank',
    });
    const cmpBtn = ctlBtn(s.compare, 'check_box');
    // Lista de bloques nuevos: features activas en las versiones a la vista (A, y B si compara).
    const featVs = s.compare ? [s.version, s.versionB] : [s.version];
    const featNew = [...new Map([].concat(...featVs.map(v => self.featuresUpTo(v))).map(f => [f.id, f])).values()];
    const featPresent = new Set([...document.querySelectorAll('[data-feat]')].map(e => e.getAttribute('data-feat')));
    const featPages = self.pagesFor(Math.max(...featVs));
    const warn = self.warnings();
    const pageList = self.pagesFor(s.version, s.anon);
    const pageIndex = Math.max(0, pageList.findIndex(p => p[0] === s.screen));
    const pageOptions = pageList.map(p => ({ value: p[0], label: p[1] }));

    // ---- launcher: opciones en borrador (no tocan el prototipo hasta «Enter») ----
    const luVer = self.VERSIONS[s.luVersion] || self.VERSIONS[0];
    const luAnon = s.luUser === 'anon' || s.luUser === 'first';
    const luPages = self.pagesFor(s.luVersion, luAnon);
    const luRow = on => `width:100%;min-height:56px;padding:12px 16px;border:none;border-bottom:1px solid var(--border-subtle);background:${on ? 'var(--color-magenta-100)' : 'var(--bg-primary)'};cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:var(--font-sans);color:var(--text-primary);text-align:left`;

    // ============================================================
    //  NOTIFICACIONES · Figma «notificaciones» (28-jul)
    //  El tap sólo marca como leída; «Select all» abre el modo selección.
    // ============================================================
    const USR = DATA ? DATA.usuario : {};
    const FAQ = (DATA && DATA.faqRewards) || [];
    const benefit = (s.benefit && self.BENEFITS[s.benefit]) || {};
    const NOT = (DATA && DATA.notificaciones) || { general: [], sms: [], telefono: '' };
    const inbox = (s.notifTab === 1 ? NOT.sms : NOT.general).filter(n => !s.notifDeleted.includes(n.id));
    const wasRead = n => n.leida || s.notifRead.includes(n.id);
    const visibles = s.notifEmpty ? [] : inbox.filter(n =>
      s.notifFilter === 'all' ? true : (s.notifFilter === 'unread' ? !wasRead(n) : wasRead(n)));
    const notifs = visibles.map(n => ({
      title: n.titulo, body: n.cuerpo, time: n.fecha, unread: !wasRead(n),
      // Anclas POR INSTANCIA (C-74 §1): una sonda anclada a la primera fila da verde para
      // siempre mientras el defecto está en la de al lado. El id es el de holaflyData.
      testRow: 'notif.row.' + n.id, testCheck: 'notif.check.' + n.id,
      selected: s.notifSelected.indexOf(n.id) !== -1,
      toggle: () => self.setState(x => ({ notifSelected: x.notifSelected.indexOf(n.id) !== -1 ? x.notifSelected.filter(i => i !== n.id) : x.notifSelected.concat([n.id]) })),
      tap: () => self.setState(x => (x.notifSelect
        ? { notifSelected: x.notifSelected.indexOf(n.id) !== -1 ? x.notifSelected.filter(i => i !== n.id) : x.notifSelected.concat([n.id]) }
        : { notifRead: x.notifRead.indexOf(n.id) !== -1 ? x.notifRead : x.notifRead.concat([n.id]) })),
    }));
    const flash = (msg, tone) => {
      self.setState({ toast: { msg, tone: tone || 'success' } });
      window.setTimeout(() => self.setState({ toast: null }), 2600);
    };

    // ============================================================
    //  M02 · HEALTH COVERED (Figma «New Services · Wireflows», optIn)
    //  Tarjeta en Purchases → hub «Health Covered» (antes de llegar / en destino) y hoja
    //  «Expand your coverage» con calendario de ida y vuelta. Sin la feature: nada cambia.
    // ============================================================
    const hcOn = act.some(f => f.id === 'M02-health-covered');
    const HC_MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const hcShort = iso => { const d = new Date(iso + 'T12:00:00Z'); return d.getUTCDate() + ' ' + HC_MON[d.getUTCMonth()].slice(0, 3); };
    const hcPick = s.hcPick || {};
    const hcFirst = new Date(Date.UTC(2026, 8 + (s.hcMonthOffset || 0), 1)); // mes del viaje del fixture (Brasil · sep 2026)
    const hcDays = [];
    for (let i = 0; i < hcFirst.getUTCDay(); i++) hcDays.push({ blank: true, label: '', test: 'hc.day.blank', style: 'height:44px;border:0;background:none;visibility:hidden', pick: () => {} });
    const hcLen = new Date(Date.UTC(hcFirst.getUTCFullYear(), hcFirst.getUTCMonth() + 1, 0)).getUTCDate();
    for (let d = 1; d <= hcLen; d++) {
      const iso = hcFirst.getUTCFullYear() + '-' + String(hcFirst.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const end = iso === hcPick.from || iso === hcPick.to;
      const mid = hcPick.from && hcPick.to && iso > hcPick.from && iso < hcPick.to;
      hcDays.push({ blank: false, label: d, test: 'hc.day.' + iso,
        style: 'height:44px;width:44px;margin:0 auto;border:0;border-radius:999px;font-family:var(--font-sans);font-size:var(--text-callout-mobile);cursor:pointer;transition:background .18s ease,color .18s ease;'
          + (end ? 'background:var(--color-baby-blue-600);color:#fff;font-weight:700' : mid ? 'background:var(--color-baby-blue-300);color:var(--color-baby-blue-600)' : 'background:transparent;color:var(--text-primary)'),
        pick: () => self.setState(x => { const p = x.hcPick || {}; return { hcPick: (!p.from || p.to || iso < p.from) ? { from: iso, to: null } : { from: p.from, to: iso } }; }) });
    }
    const hcRange = s.hcRange || null;
    const hcVals = {
      on: hcOn,
      inTrip: !!s.hcInTrip,
      beforeTrip: !s.hcInTrip,
      open: (inTrip) => { self.setState({ hcInTrip: !!inTrip }); self.go('healthCovered'); },
      benefitId: '190294SF244400923',
      coverage: hcRange ? 'Coverage: ' + hcShort(hcRange.from) + ' to ' + hcShort(hcRange.to) + ' 2026' : 'Coverage: 10 days from your arrival',
      ranged: !!hcRange,
      rangeLabel: hcRange ? 'Covered from ' + hcShort(hcRange.from) + ' to ' + hcShort(hcRange.to) : '',
      benefits: ['Unlimited doctor consultations, 24/7', 'Text, chat or video — your choice', 'Prescriptions sent directly to your pharmacy', 'Mental health support & therapy sessions'],
      services: [
        { key: 'emergency', icon: 'emergency_home', label: 'Emergency', sub: 'Tap for help', dark: true },
        { key: 'video', icon: 'video_call', label: 'Video Call', sub: '' },
        { key: 'chat', icon: 'chat', label: 'Chat now', sub: '' },
        { key: 'vet', icon: 'pets', label: 'Vet Service', sub: '' },
      ].map(x => ({ ...x, test: 'hc.service.' + x.key,
        style: 'flex:0 0 96px;height:96px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;font-family:var(--font-sans);text-align:center;'
          + (x.dark ? 'background:var(--bg-inverse);color:#fff;border:0' : 'background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-subtle)'),
        tap: () => flash(x.key === 'emergency' ? 'Connecting you with emergency assistance…' : x.label + ' · connecting you with a doctor…', 'info') })),
      consult: { doctor: 'Dr. Sarah Chen', speciality: 'General Practice', diagnosis: 'Respiratory infection' },
      openConsult: () => flash('Consultation summary · prescription sent to your pharmacy', 'info'),
      sheet: !!s.hcSheet,
      openSheet: () => self.setState(x => ({ hcSheet: true, hcPick: x.hcRange ? { from: x.hcRange.from, to: x.hcRange.to } : {} })),
      closeSheet: () => self.setState({ hcSheet: false }),
      monthLabel: HC_MON[hcFirst.getUTCMonth()] + ' ' + hcFirst.getUTCFullYear(),
      prevMonth: () => self.setState(x => ({ hcMonthOffset: (x.hcMonthOffset || 0) - 1 })),
      nextMonth: () => self.setState(x => ({ hcMonthOffset: (x.hcMonthOffset || 0) + 1 })),
      weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => ({ d, k: 'w' + i })),
      days: hcDays,
      pickLabel: hcPick.from ? 'Departure: ' + hcShort(hcPick.from) + (hcPick.to ? ' - Return: ' + hcShort(hcPick.to) : ' - Return: choose a date') : 'Choose your departure date',
      canApply: !!(hcPick.from && hcPick.to),
      applyDisabled: !(hcPick.from && hcPick.to),
      apply: () => { const p = s.hcPick || {}; if (!(p.from && p.to)) return; self.setState({ hcRange: { from: p.from, to: p.to }, hcSheet: false }); flash('Coverage extended · ' + hcShort(p.from) + ' to ' + hcShort(p.to)); },
    };

    // ============================================================
    //  M02 · AIRHELP · add-on del PEDIDO (bloque M02-airhelp)
    //  El mismo dato alimenta las cinco caras del spec §5. Sin la feature activa el
    //  filtro es la identidad y producción no cambia: `ahOn` es lo único que decide.
    // ============================================================
    const ahOn = act.some(f => f.id === 'M02-airhelp');
    const ahTabsOn = ahOn && window.HF.ah.tabsOn(self, ahOn, pedidos);
    const ahView = window.HF.ah.view(self, { tabsOn: ahTabsOn, purchases, reusableEsim, rePlan });
    const ah = window.HF.ah.vals(self, { on: ahOn, tabsOn: ahTabsOn, pedidos, order, flash, view: ahView });

    // ---- pagar: crea pedido real cuando el pago sale bien ----
    // El resultado se elige en el controlador (payOutcome). 'success' → pedido nuevo
    // en Purchases; cualquier otra clave → la pantalla de error de ese caso.
    const buildOrder = () => {
      const d = self.currentDest() || {};
      const desc = self.rc(codDisc + coinsDisc);
      return {
        id: '#E' + String(Math.floor(Math.random() * 90000000) + 10000000),
        destino: d.name, dias: days || 1, esims: s.esims || 1,
        fecha: '2026-07-29', estado: 'pendiente-instalacion',
        iccid: '893533307' + String(Date.now()).slice(-11),
        subtotal: self.rc(subtotal), descuento: desc, impuestos: 0,
        total: self.rc(total), divisa: self.cur().code, propio: true,
        /* Un viaje comprado en septiembre ES un viaje de la eSIM reutilizable: nace con el flag,
         * como los del fixture. Sin él quedaba fuera de «My eSIM» y se pintaba como tarjeta
         * suelta al lado de su propio destino (dos Japan en pantalla, 18-sep). En Producción el
         * flag no existe y el pedido sigue siendo una eSIM normal. */
        reusable: reusableActive,
        // M02 · AirHelp: los extras se SELLAN en el pedido con el importe cobrado. Un pedido
        // cerrado no se recalcula con el carrito (E8: cifra calculada al comprar).
        extras: extrasChosen.map(e => { const q = window.HF.ah.unitsFor(self, e, s.esims);
          return { id: e.id, importe: self.rc(self.eurToCur(e.porViajero) * q), cantidad: q }; }),
      };
    };
    const runPayment = () => {
      if (!s.agree) return;
      self.go('processing');
      window.setTimeout(() => {
        if ((s.payOutcome || 'success') === 'success') {
          const o = buildOrder();
          // El pago identifica al comprador (el checkout pide nombre y email): tras pagar ya
          // NO es un invitado. `purchasesEmpty`/`noTrips` NO se tocan: describen que el usuario
          // no tiene pedidos DE FIXTURE, y comprar no puede resucitar viajes que nunca compró.
          /* Comprar NO abre sesión (18-sep): un invitado sigue siendo invitado tras pagar, y
           * por eso «Go to my purchases» en la TYP lo lleva a Purchases con la opción de
           * loguearse (su compra vive en el email hasta que entra con ese correo). Antes se
           * ponía `anon: false` y el invitado aparecía logueado con el historial de otro. */
          self.setState(x => ({ orders: [o, ...(x.orders || [])], orderId: o.id, screen: 'confirm' }));
        } else {
          self.setState({ screen: 'payError', payErrorCase: s.payOutcome });
        }
      }, 1800);
    };

    // ============================================================
    //  M02 · ONLINE DOCTOR / MEETING DOCTORS (Figma SB-11892)
    //  El beneficio viaja con el TRIP comprado: la ficha existe desde que hay eSIM, y la
    //  consulta sólo EN DESTINO — antes del viaje la pantalla del servicio avisa en vez de
    //  ofrecer el formulario. Todo el contenido es del contrato con Meeting Doctors
    //  (estático): abre igual sin conexión.
    // ============================================================
    // Un trip EN TRANSFERENCIA ya no es de quien mira: mientras está en «Processing transfer»
    // el beneficio no se ofrece —si el destinatario acepta, la consulta es suya— y vuelve solo
    // si la transferencia se rechaza (el trip regresa Ready to use). Un trip RECIBIDO sí lo
    // lleva: el beneficio viaja con el trip, no con quien lo compró.
    const docTripOwned = !reDetailTrip || !reDetailProcessing;
    const docInTrip = reDetailTrip ? reDetailActive : (!!order && diasUsados(order) > 0);
    const DOC_SVC = {
      gp: { label: 'General medicine', hours: '24/7 · EN + ES', icon: 'stethoscope',
        body: 'Real-time consultation with a medical professional.' },
      vet: { label: 'Veterinary', hours: 'Daily · ES', icon: 'pets',
        body: 'Real-time consultation with a veterinary professional.' },
    };
    const docSvc = DOC_SVC[s.doctorSvc === 'vet' ? 'vet' : 'gp'];
    const docTile = 'display:flex;flex-direction:column;align-items:flex-start;background:var(--bg-primary);'
      + 'border:1px solid var(--border-subtle);border-radius:16px;padding:16px;cursor:pointer;'
      + 'text-align:start;font-family:var(--font-sans);color:var(--text-primary)';
    const docMark = (icon, color) => ({ icon, iconStyle: 'font-size:20px;color:' + color });
    const doctorVals = {
      open2: !!s.showDoctor,
      open: () => self.setState({ showDoctor: true }),
      close: () => self.setState({ showDoctor: false }),
      // Identificador del beneficio: es del contrato, no del pedido (no se recalcula).
      benefitId: '190294SF244400923',
      inTrip: docInTrip, beforeTrip: !docInTrip,
      tripOwned: docTripOwned,
      toBenefit: () => self.go('benefitDetails'),
      services: ['gp', 'vet'].map(k => ({
        label: DOC_SVC[k].label, hours: DOC_SVC[k].hours, icon: DOC_SVC[k].icon,
        test: 'doctor.service.' + k, style: docTile,
        // Se entra siempre: la restricción de destino la explica la ficha del servicio,
        // no un botón muerto (el beneficio ya está comprado).
        open: () => { self.setState({ doctorSvc: k, doctorTerms: false }); self.go('doctorConsult'); },
      })),
      svcLabel: docSvc.label, svcIcon: docSvc.icon, svcBody: docSvc.body,
      lang: s.doctorLang || 'English',
      langOptions: ['English', 'Spanish'],
      setLang: v => self.setState({ doctorLang: v }),
      loc: s.doctorLoc || (order && order.entry ? order.entry.name : 'Spain'),
      locOptions: ['Spain', 'France', 'Italy', 'Mexico', 'Brazil', 'United States'],
      setLoc: v => self.setState({ doctorLoc: v }),
      accepted: !!s.doctorTerms,
      toggleAccept: () => self.setState(x => ({ doctorTerms: !x.doctorTerms })),
      ctaDisabled: !s.doctorTerms,
      // PENDIENTE (siguiente tanda): lista de médicos disponibles, videollamada y chat.
      startConsult: () => { if (s.doctorTerms) flash('Connecting you with a doctor…', 'info'); },
      included: [
        { icon: 'chat', label: 'Real time chat', body: 'With a licensed doctor' },
        { icon: 'prescriptions', label: 'E-prescription', body: 'Availability varies by country' },
        { icon: 'description', label: 'Medical report', body: 'If needed it available' },
        { icon: 'translate', label: 'Multilingual', body: 'Available in Spanish and/or English' },
      ],
      presc: !!s.doctorPresc,
      openPresc: () => self.setState({ doctorPresc: true }),
      closePresc: () => self.setState({ doctorPresc: false }),
      openTerms: () => self.setState({ webUrl: 'https://esim.holafly.com/terms-and-conditions/', webTitle: 'Terms and Conditions', screen: 'webview', stack: [...(s.stack || []), s.screen] }),
      prescRegions: [
        { name: 'Europe', hasCountries: true,
          countries: 'Spain, France, Italy, Portugal, Finland, Estonia, Latvia, Lithuania, Poland, Czechia, Croatia, Greece, Cyprus.',
          marks: [{ ...docMark('check', 'var(--color-green-600)'), label: 'E-prescription and medical report available' }] },
        { name: 'LATAM', hasCountries: true,
          countries: 'Mexico, Colombia, Chile, Argentina, Brazil, Venezuela, Dominican Republic, Panama, Bolivia, Ecuador, Honduras, Uruguay, Paraguay, Peru.',
          marks: [{ ...docMark('check', 'var(--color-green-600)'), label: 'E-prescription and medical report available' }] },
        { name: 'Cuba · Nicaragua · Haiti', hasCountries: false, countries: '',
          marks: [{ ...docMark('warning', 'var(--color-amber-600)'), label: 'E-prescription request' },
            { ...docMark('check', 'var(--color-green-600)'), label: 'Report available' }] },
        { name: 'United States', hasCountries: false, countries: '',
          marks: [{ ...docMark('close', 'rgb(210,44,73)'), label: 'E-prescription request' },
            { ...docMark('check', 'var(--color-green-600)'), label: 'Report available' }] },
      ],
      openFaqs: () => self.go('doctorFaqs'),
      faqFilter: s.doctorFaqFilter || 'All',
      faqFilterOptions: ['All', 'Consultations', 'Wellbeing sessions', 'Prescriptions & reports'],
      setFaqFilter: v => self.setState({ doctorFaqFilter: v || 'All' }),
      faqGroups: (() => {
        const groups = [
          { name: 'Consultations', items: [
            { q: 'What specialties are available?', a: 'General medicine 24/7 and veterinary care daily. Your doctor can refer you to a specialist when the consultation needs one.' },
            { q: 'What languages are the doctors available in?', a: 'English and Spanish for general medicine; Spanish for veterinary consultations.' },
            { q: 'What are the availability hours?', a: 'General medicine is available 24/7 while your trip is active. Veterinary consultations run daily during working hours.' },
            { q: 'How many consultations can I have?', a: 'As many as you need while your trip is active — the benefit is included, with no per-consultation charge.' },
          ] },
          { name: 'Wellbeing sessions', items: [
            { q: 'How do I book a wellbeing session?', a: 'Open Health & wellbeing from your eSIM details and pick a session; you choose the language and confirm the time.' },
            { q: 'How far in advance do I need to book?', a: 'Sessions can be booked up to 24 hours before the slot, subject to availability.' },
            { q: 'Can I cancel or reschedule a session?', a: 'Yes, up to 2 hours before it starts, from the same screen where you booked it.' },
          ] },
          { name: 'Prescriptions & reports', items: [
            { q: 'Can I get a prescription through Meeting Doctors?', a: 'In most of Europe and LATAM, yes. Availability varies by country — see Prescription availability for the full list.' },
            { q: 'In which countries are e-prescriptions available?', a: 'E-prescription and medical report are available across Europe and LATAM. In Cuba, Nicaragua, Haiti and the United States only the medical report is issued.' },
            { q: 'What is a medical report and how do I get one?', a: 'A written summary of your consultation. Your doctor issues it when it is needed and you receive it right after the call.' },
          ] },
        ];
        const f = s.doctorFaqFilter || 'All';
        return f === 'All' ? groups : groups.filter(g => g.name === f);
      })(),
    };


    // ============================================================
    //  M02 · CANCELAR UN PEDIDO Y SU REEMBOLSO (Figma «Order cancellation flow»)
    //  Un pedido, seis caras: activo → cancelación iniciada → procesando → cancelado
    //  → reembolso pendiente → reembolso hecho. Todas salen del MISMO registro
    //  (`s.cxl[id]`, con '*' como comodín para los escenarios): la pantalla lee, no
    //  decide, y por eso no hay una pantalla por estado. El flujo NO toca el pedido
    //  hasta confirmar — hasta entonces vive en cxlStep/cxlReason/cxlMethod.
    // ============================================================
    const CXL_REASONS = ['Connectivity issues', 'Couldn\u2019t complete installation process',
      'My device is not compatible', 'I don\u2019t need an eSIM right now',
      'I\u2019m not satisfied with the service', 'Other'];
    const cxlFeat = !!feat.M02_cancel_order;
    const cxlId = order ? order.id : '';
    const cxlRec = (s.cxl || {})[cxlId] || (s.cxl || {})['*'] || null;
    const cxlStatus = cxlRec ? cxlRec.status : 'active';
    const cxlRefund = cxlRec ? (cxlRec.refund || 'none') : 'none';
    const cxlMoney = self.moneyIn(order ? order.total : 0, (order && order.divisa) || 'EUR');
    const cxlHoy = (self.data() && self.data().meta) ? self.data().meta.hoy : '2026-10-11';
    // El motivo que viaja al registro: con «Other» manda lo escrito, que es el dato real.
    const cxlReasonText = s.cxlReason === 'Other' ? ((s.cxlOther || '').trim() || 'Other') : (s.cxlReason || '');
    const cxlMethods = [
      { id: 'voucher', eta: 'Immediately', title: 'Get a voucher',
        body: 'Receive a voucher for ' + cxlMoney + ', which you can gift or save for later use.',
        review: 'Receive your voucher' },
      { id: 'money', eta: '5 - 10 business days', title: 'Get my money back',
        body: 'Receive a ' + cxlMoney + ' refund to the original payment method used for the purchase.',
        review: 'Receive the money in your account' },
    ];
    const cxlPicked = cxlMethods.find(m => m.id === (s.cxlMethod || 'money')) || cxlMethods[1];
    // Vuelta al pedido: se sale del flujo, no se apila otra pantalla encima.
    const cxlBackToOrder = patch => self.setState(x => ({ ...patch, screen: 'receipt', stack: (x.stack || []).slice(0, -1) }));
    const cxlBanner = {
      error: { tone: 'error', icon: 'error', text: 'Refund error. Please try again.', action: 'Retry' },
      none: { tone: 'error', icon: 'cancel', text: 'Order cancelled', action: 'Details' },
      pending: { tone: 'warning', icon: 'schedule', text: 'Processing refund', action: 'Details' },
      done: { tone: 'success', icon: 'currency_exchange', text: 'Refunded', action: 'Details' },
    }[cxlStatus === 'error' ? 'error' : cxlRefund];
    const cxlTag = {
      error: { tone: 'magenta', icon: 'cancel', label: 'Order cancelled' },
      none: { tone: 'magenta', icon: 'cancel', label: 'Order cancelled' },
      pending: { tone: 'warning', icon: 'schedule', label: 'Processing refund' },
      done: { tone: 'success', icon: 'currency_exchange', label: 'Refunded' },
    }[cxlStatus === 'error' ? 'error' : cxlRefund];
    const cxlBoxTone = cxlRefund === 'done'
      ? { bg: 'var(--color-green-100)', fg: 'var(--color-green-600)' }
      : { bg: 'var(--color-amber-100)', fg: 'var(--color-amber-600)' };
    const cxlVoucher = !!(cxlRec && cxlRec.method === 'voucher');
    const cxlVals = {
      // ---- Order summary: banner, fechas, desglose y disponibilidad de la acción ----
      banner: cxlStatus !== 'active',
      bannerTone: cxlBanner.tone, bannerIcon: cxlBanner.icon,
      bannerText: cxlBanner.text, bannerAction: cxlBanner.action,
      bannerGo: () => {
        // Un error no se «consulta»: se reintenta. Y reintentar vuelve al paso 3 con
        // motivo y método intactos, no al principio del flujo.
        if (cxlStatus === 'error') { self.setState({ cxlStep: 'review', cxlBusy: false }); self.go('cancelTrip'); return; }
        self.setState({ cxlSheet: true });
      },
      showCancelDate: cxlStatus === 'cancelled' || cxlStatus === 'error',
      cancelDate: cxlRec && cxlRec.on ? fmtLargo(cxlRec.on) : '',
      showRefundLine: cxlRefund !== 'none',
      refundLineValue: '+' + cxlMoney,
      // Producción manda a soporte; desde M02 la fila abre el flujo. Un pedido ya
      // cancelado no ofrece fila: no se deshabilita, no se pinta.
      rowLegacy: !cxlFeat,
      rowNew: cxlFeat && cxlStatus === 'active',
      start: () => { self.setState({ cxlStep: 'reasons', cxlOtherError: false, cxlBusy: false }); self.go('cancelTrip'); },
      // ---- hoja de estado (la abre «Details») ----
      sheetOpen: !!s.cxlSheet,
      closeSheet: () => self.setState({ cxlSheet: false }),
      sheetTitle: cxlRefund === 'none' ? 'Cancellation status' : 'Cancellation and Refund status',
      tagTone: cxlTag.tone, tagIcon: cxlTag.icon, tagLabel: cxlTag.label,
      reasonText: cxlRec ? cxlRec.reason : '',
      dateLabel: cxlRefund === 'none' ? 'Cancelled on:' : 'Requested on:',
      dateValue: cxlRec && cxlRec.on ? fmtLargo(cxlRec.on) : '',
      showBox: cxlRefund !== 'none',
      boxStyle: 'background:' + cxlBoxTone.bg + ';color:' + cxlBoxTone.fg + ';border-radius:12px;padding:18px 16px;text-align:center;display:flex;flex-direction:column;gap:6px',
      boxAmount: '+' + cxlMoney,
      boxNote: cxlRefund === 'pending'
        ? 'Requested to the payment method used for the purchase.'
        : (cxlVoucher ? 'Your voucher has been added to your HolaCoins balance.'
          : 'Your refund has been refunded to the original payment method.'),
      showCoinsLink: cxlRefund === 'done' && cxlVoucher,
      toCoins: () => { self.setState({ cxlSheet: false }); self.goTab('holacoins'); },
      // ---- flujo: motivo → elección → revisión ----
      isScreen: s.screen === 'cancelTrip',
      // ATRÁS RECORRE LOS PASOS, no sale del flujo: revisión → elección → motivo →
      // Order summary, conservando motivo, texto de «Other» y método (nada se limpia
      // aquí). Durante el envío no hay atrás: el botón está en carga y la petición ya
      // salió — dejar salir dejaría el pedido a medias.
      back: () => {
        if (s.cxlBusy) return;
        if (s.cxlStep === 'review') { self.setState({ cxlStep: 'refund' }); self.scrollTop(); return; }
        if (s.cxlStep === 'refund') { self.setState({ cxlStep: 'reasons', cxlOtherError: false }); self.scrollTop(); return; }
        self.back();
      },
      stepReasons: s.cxlStep !== 'refund' && s.cxlStep !== 'review',
      stepRefund: s.cxlStep === 'refund',
      stepReview: s.cxlStep === 'review',
      reasons: CXL_REASONS.map((r, i) => {
        const on = s.cxlReason === r;
        return {
          label: r, test: 'cxl.reason.' + i, on,
          // La fila es la superficie de toque; la marca es el `RadioButton` del DS
          // (no se redibuja: geometría, color y punto son suyos).
          rowStyle: 'width:100%;display:flex;align-items:center;gap:12px;padding:12px 16px;background:none;border:none;'
            + (i === CXL_REASONS.length - 1 ? '' : 'border-bottom:1px solid var(--border-subtle);')
            + 'cursor:pointer;font-family:var(--font-sans);font-size:var(--text-callout-mobile);color:var(--text-primary)',
          pick: () => self.setState({ cxlReason: r, cxlOtherError: false }),
        };
      }),
      otherShow: s.cxlReason === 'Other',
      otherText: s.cxlOther || '',
      otherMax: 35,
      setOther: v => self.setState({ cxlOther: typeof v === 'string' ? v : (v && v.target ? v.target.value : ''), cxlOtherError: false }),
      otherStatus: s.cxlOtherError ? 'error' : 'default',
      otherMessage: s.cxlOtherError ? 'Required field' : '',
      // Sin motivo no se continúa (el botón nace deshabilitado); con «Other» vacío el
      // error se muestra al INTENTAR continuar, no mientras se escribe.
      reasonsBlocked: !s.cxlReason,
      submitReasons: () => {
        if (!s.cxlReason) return;
        if (s.cxlReason === 'Other' && !(s.cxlOther || '').trim()) { self.setState({ cxlOtherError: true }); return; }
        self.setState({ cxlStep: 'refund' });
      },
      methods: cxlMethods.map(m => ({
        id: m.id, eta: m.eta, title: m.title, body: m.body,
        test: 'cxl.method.' + m.id,
        pick: () => self.setState({ cxlMethod: m.id, cxlStep: 'review' }),
      })),
      reviewTitle: cxlPicked.review,
      reviewEta: cxlPicked.eta, reviewName: cxlPicked.title, reviewBody: cxlPicked.body,
      // «Learn more» del voucher: el Figma no trae su contenido, así que hoy abre la
      // misma hoja (declarado como abierto para Design).
      openAbout: () => self.setState({ cxlAbout: true }),
      aboutOpen: !!s.cxlAbout,
      closeAbout: () => self.setState({ cxlAbout: false }),
      aboutFooter: btn('cxlGotIt', { variant: 'brand', onClick: () => self.setState({ cxlAbout: false }) }, 'Got it'),
      busy: !!s.cxlBusy,
      // El propio botón es el estado de carga: mientras dura, un segundo toque no
      // hace nada (no hay forma de enviar la petición dos veces).
      confirm: () => {
        if (s.cxlBusy) return;
        if (s.offline) { flash('You\u2019re offline. Try again when you\u2019re back online.', 'error'); return; }
        self.setState({ cxlBusy: true });
        window.setTimeout(() => {
          const ok = s.cxlOutcome !== 'error';
          const rec = {
            status: ok ? 'cancelled' : 'error',
            refund: ok ? (s.cxlMethod === 'voucher' ? 'done' : 'pending') : 'none',
            reason: cxlReasonText, method: s.cxlMethod || 'money', on: cxlHoy,
          };
          cxlBackToOrder({ cxlBusy: false, cxlSheet: ok, cxl: { ...(s.cxl || {}), [cxlId]: rec } });
        }, 1600);
      },
      toSupport: () => self.go('support'),
    };

    // ============================================================
    //  HISTORIAL DE HOLACOINS · Figma «historial-Holacoins»
    //  Saldo en la cabecera; las filas son movimientos, no saldos.
    // ============================================================
    const MOV = (DATA && DATA.movimientos) || { meses: [], paginaInicial: 2 };
    const coinMonths = s.coinsEmpty ? [] : MOV.meses.slice(0, s.coinsPage).map(g => ({
      month: g.mes,
      items: g.items.map(it => ({ label: it.concepto, amount: it.cantidad, type: it.tipo })),
    }));

    // ============================================================
    //  PAGO · Figma «checkout»
    //  Tarjeta y 3DS quedan fuera de alcance: los resuelve la hoja del proveedor.
    // ============================================================
    const PAY = (DATA && DATA.pago) || { metodos: [], errores: {}, metodo: {} };
    const errDef = PAY.errores[s.payErrorCase] || PAY.errores['tarjeta-rechazada'] || { titulo: '', sub: '', consejos: [] };
    const payErr = {
      title: errDef.titulo, sub: errDef.sub, hasMethod: !!errDef.conMetodo,
      tips: (errDef.consejos || []).map(c => ({ icon: c.icono, title: c.titulo, description: c.cuerpo })),
    };
    const payMethods = (PAY.metodos || []).map(m => ({
      label: m.label, icon: m.icono,
      choose: () => { self.setState({ payMethodId: m.id, showPayMethods: false }); runPayment(); },
    }));

    return {
      // ---- controlador ----
      ctrlOpen, ctrlClosed: !ctrlOpen,
      ctrlSummary: self.VERSIONS[s.version].label + (s.compare ? ' · ' + self.VERSIONS[s.versionB].label : ''),
      toggleController: () => {
        const next = !ctrlOpen;
        try { window.localStorage.setItem('holafly.ctrlOpen', next ? '1' : '0'); } catch (e) {}
        self.setState({ ctrlOpen: next });
      },
      version: s.version,
      versionOptions, pageOptions, page: pageList[pageIndex][0],
      setVersion: e => self.setVersion(Number(e.target.value)),
      prevVersion: () => self.setVersion(s.version - 1),
      nextVersion: () => self.setVersion(s.version + 1),
      setPage: e => self.goPage(e.target.value),
      prevPage: () => self.goPage(pageList[(pageIndex - 1 + pageList.length) % pageList.length][0]),
      nextPage: () => self.goPage(pageList[(pageIndex + 1) % pageList.length][0]),
      newLabel: s.compare
        ? (between.length ? 'Delta A→B: ' + between.map(f => f.id).join(' · ') : 'No changes between A and B')
        : (s.version === 0
          ? 'Production — the app as it is today'
          : (newHere.length ? 'New: ' + newHere.map(f => f.label).join(' · ') : 'Nothing new declared')),
      feat, newFeat,
      panes,
      // ---- entrada por URL ----
      // Visible por defecto: es la herramienta de trabajo. Se apaga con &embed=1,
      // &controller=0 o el tweak `controller`.
      showController: self.Q.get('embed') !== '1' && self.Q.get('controller') !== '0'
        && self.props.controller !== false,
      // ---- LAUNCHER ----
      showLauncher: !s.launched,
      showLaunchTab: s.launched && self.Q.get('embed') !== '1',
      // ---- Paso 4 · control flotante de ETAPA (F1: sólo el eje de tiempo · G2: global) ----
      // Herramienta del prototipo, no UI de la app. Sólo aparece si la pantalla actual tiene
      // flowmap y no estamos en el launcher ni en embed. Mueve `stage.<flujo>` por su eje de
      // tiempo; el resolutor (Paso 3) deriva el fotograma. Los desenlaces por toque (aceptar/
      // rechazar) NO están aquí (F1): se ven interactuando en el flujo del receptor.
      stageTool: (function () {
        // El sujeto de cada flujo: sin eSIM en la cuenta no se ofrece el ciclo de la eSIM, y sin
        // suscripción no se ofrece el del plan. Se MIDE del estado real, no se supone: `pedidos`
        // ya lleva los trips reutilizables sembrados, así que la cuenta de eSIMs es la lista de
        // pedidos — NO el flag de la feature M02 (tenerla activa no es tener una eSIM) — más la
        // eSIM DEL PLAN, que también es una eSIM con sus dos estados aunque no sea un pedido
        // (09-sep: comprar un plan sin viajes dejaba la pestaña oculta con una eSIM en pantalla).
        // Un invitado no tiene ninguna.
        const hasEsimSubject = !s.anon && (hasPlan || pedidos.some(p => p.estado === 'pendiente-instalacion'));
        /* La transferencia tiene OTRO sujeto, más estrecho: un trip reutilizable PROPIO y la
         * feature M02 activa, porque su fotograma sólo se pinta dentro de la tarjeta «My eSIM».
         * Con `needs: 'esim'` se le ofrecía a un usuario de sólo plan —y el plan no se transfiere—
         * y en Producción se ofrecía inerte incluso con viajes (09-sep). Sujetos separados.
         * El sujeto se mide sobre `reTrips` —la MISMA lista que pinta la tarjeta «My eSIM» y su
         * «Transfer this trip»—, no sobre el flag `p.reusable` del pedido: un viaje comprado en
         * el prototipo entra en «My eSIM» y ofrece transferir sin llevar ese flag, así que el
         * flag dejaba la pestaña oculta con el fotograma en pantalla (medido el 10-sep, plan +
         * trip comprados). Se excluye sólo el trip RECIBIDO, que no se re-transfiere (regla del
         * 03-sep); un trip ya en «Processing transfer» SÍ cuenta: es la etapa h0 del propio
         * flujo, y descontarlo escondería el control justo al usarlo. */
        const hasTripSubject = !s.anon && !!reusableActive && reTrips.some(p => !p.recibido);
        /* El ciclo de DÍAS tiene un sujeto aún más estrecho que el de transferencia: el viaje que
         * gobierna (`reActive`, o el primero) no puede estar EN TRANSFERENCIA. Mientras está en
         * «Processing transfer» no consume días —no es del usuario hasta que se resuelva—, así
         * que mover su eje a «In use» producía un fotograma que la fuente no puede dar (14-sep).
         * El flujo `transfer` sí sigue ofreciéndose: esa es su propia etapa h0. */
        const subjDaysTrip = reTrips[reActiveIdx >= 0 ? reActiveIdx : 0];
        const hasTripDaysSubject = hasTripSubject && !!subjDaysTrip
          && reProcessing.indexOf(subjDaysTrip.id) === -1;
        const flows = HF.flowmaps.forScreen(s.screen, { esim: hasEsimSubject, trip: hasTripSubject, tripDays: hasTripDaysSubject, plan: !s.anon && !!hasPlan,
          // Always On: su eje sólo se ofrece donde su tarjeta se pinta de verdad (mismo cálculo
          // que la tarjeta, no una copia: `reAlwaysOn.show`).
          alwaysOn: !!reAlwaysOn.show });
        const show = s.launched && self.Q.get('embed') !== '1' && flows.length > 0;
        return {
          show, open: !!s.stageToolOpen,
          toggle: () => self.setState(x => ({ stageToolOpen: !x.stageToolOpen })),
          flows: flows.map(({ flow, fm }) => {
            const stages = fm.stages || [];
            /* El SUJETO, dicho en el rótulo (11-sep). `trip` y `transfer` gobiernan UN viaje, no la
             * eSIM entera: con tres destinos en la misma eSIM, mover el eje a «In use» dejaba a
             * Japan y France en «Ready to use» —correcto, una eSIM consume un viaje a la vez— pero
             * el rótulo no decía sobre cuál actuaba. `trip`: el viaje activo (el que el patch pone
             * en `reActive`, 0 si aún no hay ninguno). `transfer`: el mismo trip que resuelve `'*'`. */
            const subjTrip = reTrips[reActiveIdx >= 0 ? reActiveIdx : 0];
            const subjXfer = reTrips.find(p => p.id === reTargetId);
            const subj = flow === 'trip' ? subjTrip : (flow === 'transfer' ? subjXfer : null);
            const label = (subj && subj.entry) ? fm.label + ' · ' + subj.entry.name : fm.label;
            const cur = (s.stage || {})[flow] || null;
            const nodeFor = st => { const id = Object.keys(fm.nodes).find(n => fm.nodes[n].stage === st); return id ? fm.nodes[id] : null; };
            const curNode = cur ? nodeFor(cur) : null;
            return {
              flow, label,
              hasStage: !!cur,
              curTitle: curNode ? curNode.label : 'Live · not overridden',
              curDesc: curNode ? curNode.desc : 'Pick a stage to walk the cycle through time.',
              steps: stages.map(st => {
                const on = cur === st;
                const node = nodeFor(st);
                return {
                  id: st, short: (node && node.chip) || st,
                  active: on,
                  btnStyle: `flex:1;min-width:0;height:40px;border-radius:10px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:700;border:1px solid ${on ? 'var(--color-magenta-400)' : 'var(--border-subtle)'};background:${on ? 'var(--color-magenta-400)' : 'var(--bg-primary)'};color:${on ? '#fff' : 'var(--text-primary)'}`,
                  pick: () => self.setStage(flow, st),
                };
              }),
              clear: () => self.setState(x => {
                const st = { ...(x.stage || {}) }; delete st[flow];
                const next = { ...x, stage: st };
                (fm.owns || []).forEach(k => { if (Array.isArray(next[k])) next[k] = []; else if (next[k] && typeof next[k] === 'object') next[k] = {}; });
                return next;
              }),
              clearStyle: `height:32px;padding:0 12px;border-radius:8px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-caption-mobile);font-weight:700;border:1px solid ${cur ? 'var(--border-subtle)' : 'var(--color-magenta-400)'};background:${cur ? 'var(--bg-primary)' : 'var(--color-magenta-100)'};color:var(--text-primary)`,
            };
          }),
        };
      })(),
      luVersionOpen: !!s.luVersionOpen,
      luScreenOpen: !!s.luScreenOpen,
      luVersionChevron: s.luVersionOpen ? 'expand_less' : 'expand_more',
      luScreenChevron: s.luScreenOpen ? 'expand_less' : 'expand_more',
      luVersionLabel: luVer.label + (luVer.draft ? ' · draft' : ''),
      luScreenLabel: (luPages.find(p => p[0] === s.luScreen) || ['', 'Home'])[1],
      toggleLuVersion: () => self.setState(x => ({ luVersionOpen: !x.luVersionOpen, luScreenOpen: false })),
      toggleLuScreen: () => self.setState(x => ({ luScreenOpen: !x.luScreenOpen, luVersionOpen: false })),
      luVersions: self.VERSIONS.map((v, i) => {
        const born = self.featuresIn(i);
        return {
          label: v.label + (v.draft ? ' · draft' : '') + (i === 0 ? ' · parent' : ''),
          hint: i === 0
            ? 'The app as it is today'
            : (born.length ? 'New: ' + born.map(f => f.label).join(' · ') : 'Nothing new declared yet'),
          checkOpacity: i === s.luVersion ? '1' : '0',
          rowStyle: luRow(i === s.luVersion),
          pick: () => self.setState({ luVersion: i, luVersionOpen: false, luScreen: self.pagesFor(i, luAnon).some(p => p[0] === self.state.luScreen) ? self.state.luScreen : 'home' }),
        };
      }),
      luUsers: self.USER_TYPES.map(u => {
        const on = u.id === s.luUser;
        return {
          label: u.label, hint: u.hint,
          checkOpacity: on ? '1' : '0',
          rowStyle: `width:100%;min-height:64px;padding:14px 16px;border:1px solid ${on ? 'var(--color-magenta-400)' : 'var(--border-subtle)'};border-radius:16px;background:${on ? 'var(--color-magenta-100)' : 'var(--bg-primary)'};cursor:pointer;display:flex;align-items:flex-start;gap:12px;font-family:var(--font-sans);color:var(--text-primary)`,
          dotStyle: `width:22px;height:22px;border-radius:999px;flex-shrink:0;margin-top:1px;display:flex;align-items:center;justify-content:center;border:1px solid ${on ? 'var(--color-magenta-400)' : 'var(--border-strong, #CCD0D7)'};background:${on ? 'var(--color-magenta-400)' : 'transparent'}`,
          // Cambiar a un usuario sin sesión retira las pantallas de sesión de la lista:
          // si la elegida era una de ellas, la elección cae a Home.
          pick: () => self.setState(x => {
            const anon = u.id === 'anon' || u.id === 'first';
            return { luUser: u.id, luScreen: (anon && self.SESSION_ONLY.indexOf(x.luScreen) !== -1) ? 'home' : x.luScreen };
          }),
        };
      }),
      luScreens: luPages.map(p => ({
        label: p[1],
        checkOpacity: p[0] === s.luScreen ? '1' : '0',
        rowStyle: luRow(p[0] === s.luScreen),
        pick: () => self.setState({ luScreen: p[0], luScreenOpen: false }),
      })),
      luFooter: 'Entering resets the prototype. Use the tab on the right edge to come back.',
      // ---- SPLASH ----
      isSplash: s.screen === 'splash',
      // El vídeo manda el tiempo: `muted` y `play()` se fuerzan por ref porque React no
      // aplica `muted` como atributo y sin él el navegador bloquea el autoplay.
      splashVideo: el => {
        if (!el || el.dataset.hfArmed) return;
        el.dataset.hfArmed = '1';
        el.muted = true;
        const p = el.play();
        if (p && p.catch) p.catch(() => {});
      },
      skipSplash: () => self.skipSplash(),
      luSplash: !!s.luSplash,
      luSplashStyle: `width:100%;min-height:64px;padding:14px 16px;border:1px solid ${s.luSplash ? 'var(--color-magenta-400)' : 'var(--border-subtle)'};border-radius:16px;background:${s.luSplash ? 'var(--color-magenta-100)' : 'var(--bg-primary)'};cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;font-family:var(--font-sans);color:var(--text-primary)`,
      luSplashTrackStyle: `width:46px;height:28px;border-radius:999px;flex-shrink:0;padding:3px;display:flex;justify-content:${s.luSplash ? 'flex-end' : 'flex-start'};background:${s.luSplash ? 'var(--color-magenta-400)' : 'var(--border-neutral)'};transition:background .12s`,
      luSplashKnobStyle: 'width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:var(--shadow-1)',
      toggleLuSplash: () => self.setState(x => ({ luSplash: !x.luSplash })),
      enterPrototype: () => self.enterPrototype(),
      exitToLauncher: () => self.exitToLauncher(),
      embedFlag: self.Q.get('embed') === '1' ? '1' : '0',
      // &motion=on: marco device-true de embed=1 pero con la animación viva (estudio interactivo). Las capturas no lo pasan.
      motionFlag: self.Q.get('motion') === 'on' ? 'on' : 'off',
      // Sello de versión a ojo (C-85 §2). Vive en el escritorio, nunca dentro del teléfono.
      protoStamp: 'Prototipo ' + self.PROTO_BUILD.id + ' · ' + (self.VERSIONS[s.version] || self.VERSIONS[0]).label,
      screenLabel: (self.PAGES.find(p => p[0] === s.screen) || ['', s.screen])[1] + ' · ' + s.estado,
      estado: s.estado,
      estadoOptions: Object.keys(self.SCENARIOS[s.screen] || {}).map(k => ({ value: k, label: k })),
      hasEstados: Object.keys(self.SCENARIOS[s.screen] || {}).length > 1,
      setEstadoSel: e => self.setEstado(e.target.value),
      copyLabel: s.urlCopied ? 'Copied' : 'URL',
      // Resultado del pago: 'success' crea pedido; el resto lleva a su pantalla de error.
      payOutcome: s.payOutcome || 'success',
      payOutcomeOptions: [
        { value: 'success', label: 'Payment: success' },
        { value: 'tarjeta-rechazada', label: 'Payment: card declined' },
        { value: 'fondos-insuficientes', label: 'Payment: insufficient funds' },
        { value: 'verificacion-pendiente', label: 'Payment: pending verification' },
        { value: 'pedido-fallido', label: 'Payment: order failed' },
      ],
      setPayOutcome: e => self.setState({ payOutcome: e.target.value }),
      // Reset: vuelve el prototipo a cero (pedidos, carrito, instalaciones, hojas),
      // manteniendo la versión y la pantalla que se están revisando.
      resetPrototype: () => {
        self.setState({ ...self.BASE_STATE, screen: 'home', tab: 'home', stack: [],
          version: s.version, versionB: s.versionB, compare: s.compare,
          ctrlOpen: s.ctrlOpen });
        self.scrollTop();
      },
      copyUrl: () => {
        const u = '?screen=' + s.screen + (Object.keys(self.SCENARIOS[s.screen] || {}).length ? '&estado=' + s.estado : '') + (s.version ? '&version=' + self.VERSIONS[s.version].id : '') + '&user=' + s.luUser + (s.luSplash ? '&splash=1' : '') + '&embed=1';
        try { window.navigator.clipboard.writeText(u); } catch (e) {}
        self.setState({ urlCopied: true });
        window.setTimeout(() => self.setState({ urlCopied: false }), 1400);
      },
      urlLabel: '?screen=' + s.screen + (Object.keys(self.SCENARIOS[s.screen] || {}).length ? '&estado=' + s.estado : '') + (s.version ? '&version=' + self.VERSIONS[s.version].id : '') + '&user=' + s.luUser + (s.luSplash ? '&splash=1' : '') + '&embed=1',
      compare: s.compare, versionB: s.versionB,
      toggleCompare: () => self.setState(x => ({ compare: !x.compare })),
      setVersionB: e => self.setState({ versionB: Number(e.target.value) }),
      swapVersions: () => self.setState(x => ({ version: x.versionB, versionB: x.version })),
      compareStyle: cmpBtn.style, compareIcon: cmpBtn.icon,
      hasFeats: featNew.length > 0, featCount: featNew.length, featListOpen: s.featListOpen,
      toggleFeatList: () => self.setState(x => ({ featListOpen: !x.featListOpen })),
      featBtnStyle: ctlBtn(s.featListOpen, '').style,
      featCountStyle: 'min-width:18px;height:18px;padding:0 5px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:var(--text-caption2-mobile);font-weight:700;'
        + (s.featListOpen ? 'background:rgba(255,255,255,.25);color:#fff' : 'background:var(--color-magenta-100);color:var(--color-magenta-500)'),
      featList: featNew.map(f => {
        const inDom = featPresent.has(f.id);
        const page = featPages.find(p => p[0] === f.screen);
        return {
          id: f.id, label: f.label,
          meta: (f.owner || '—') + ' · ' + (page ? page[1] : f.screen) + (f.screens && f.screens.length > 1 ? ' +' + (f.screens.length - 1) : '') + (inDom ? '' : ' · not on this screen/state'),
          dotStyle: 'width:8px;height:8px;border-radius:100%;flex-shrink:0;background:' + (inDom ? 'var(--color-magenta-400)' : 'var(--color-neutrals-300)'),
          go: () => self.goFeat(f),
        };
      }),
      warn: warn, hasWarn: !!warn,
      // Un solo status bar en todo el prototipo: el del DS, con estos props y ningún otro.
      // 9:41 es la hora canónica de iOS y el defecto del componente (30-jul).
      // ---- TARJETA DE PRODUCTO ACTIVO EN HOME (derivada arriba, junto a Purchases) ----
      // Un pill vacío no es un pill: sin etiqueta (plan con la eSIM pendiente) el Tag no se
      // pinta, en vez de dejar una píldora con sólo el punto (14-sep).
      hb, rh: rh.on ? { ...rh, hasPill: !!rh.pill } : rh,
      // La Home tiene UN sitio para el producto activo y dos superficies que lo ocupan:
      // la de producción y el módulo «My eSIM» de septiembre. Nunca las dos.
      hbCardOn: hb.on && !rh.on,
      homeCardAny: hb.on || rh.on,
      hbTagTone: hb.pending ? 'warning' : 'success',
      hbTagText: hb.pending ? 'eSIM · Pending to install' : 'eSIM · Installed',
      // Banners de «Included with Holafly»: swipe horizontal con puntos (captura 30-jul).
      bannerDots: [0, 1].map(i => ({
        style: 'height:4px;border-radius:999px;width:' + (i === (s.bannerIndex || 0) ? '26px' : '18px') +
          ';background:' + (i === (s.bannerIndex || 0) ? 'var(--text-primary)' : 'var(--border-neutral)'),
      })),
      onBannerScroll: e => {
        const el = e.currentTarget;
        const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
        if (i !== (s.bannerIndex || 0)) self.setState({ bannerIndex: i });
      },
      statusBarProps: { time: '9:41' },
      frameStatusBar: ['confirm','processing','payError','webview','planTyp','planFail'].indexOf(s.screen) !== -1,
      // screen flags
      isHome: s.screen === 'home', isSearch: s.screen === 'search', isCountry: s.screen === 'country',
      isCheckout: s.screen === 'checkout', isConfirm: s.screen === 'confirm',
      isPurchases: s.screen === 'purchases', isEsim: s.screen === 'esimDetail', isHistory: s.screen === 'history',
      isEsimSettings: s.screen === 'esimSettings',
      isBenefitDetails: s.screen === 'benefitDetails', isDoctorConsult: s.screen === 'doctorConsult',
      isDoctorFaqs: s.screen === 'doctorFaqs',
      isHealthCovered: s.screen === 'healthCovered',
      isReceipt: s.screen === 'receipt', isHolacoins: s.screen === 'holacoins', isReferral: s.screen === 'referral',
      isProfile: s.screen === 'profile', isPersonal: s.screen === 'personalInfo', isSettings: s.screen === 'settings',
      // M02 · Update payment methods (bloque M02-payment-methods)
      isPayMethods: s.screen === 'paymentMethods', isPayCardEdit: s.screen === 'paymentCardEdit',
      pm: window.HF.pm.vals(self),
      // M03 · Intermundial travel insurance (bloque M03-travel-insurance). Un solo estado
      // para el banner de la TYP, la landing, el quote form y la puerta de elegibilidad.
      isInsLanding: s.screen === 'insLanding', isInsQuote: s.screen === 'insQuote',
      isInsBlocked: s.screen === 'insBlocked',
      isInsCheckout: s.screen === 'insCheckout', isInsProcessing: s.screen === 'insProcessing',
      isInsSuccess: s.screen === 'insSuccess', isInsError: s.screen === 'insError',
      ins: window.HF.ins.vals(self),
      isPlans: s.screen === 'plans', isWebview: s.screen === 'webview',
      isHowItWorks: s.screen === 'howItWorks', isRefunds: s.screen === 'refunds', isAlwaysOnInfo: s.screen === 'alwaysOnInfo',
      isDiscounts: s.screen === 'discounts', isRewardsFaq: s.screen === 'rewardsFaq',
      isLogin: s.screen === 'login', isOtp: s.screen === 'otp',
      // M02 · Guest account creation sustituye el login de Producción desde Septiembre.
      // Producción no se toca: sólo gana la condición «…y M02 no activa».
      loginLegacy: s.screen === 'login' && !feat.M02_guest_account,
      loginGuest: s.screen === 'login' && !!feat.M02_guest_account,
      isSignup: s.screen === 'signup' && !!feat.M02_guest_account,
      isLanguage: s.screen === 'language', isInvoice: s.screen === 'invoice',
      // 1 GB/día es el límite de hotspot de producción; se declara aquí y no en la copia.
      hotspotLimit: '1 GB',
      showAlwaysOn: s.showAlwaysOn,
      // El sheet es overlay global; mientras se ve el webview (Términos abiertos desde
      // el propio sheet) NO se pinta, para no taparlo. Al volver del webview, back()
      // no cierra el sheet (guarda screen!=='webview'), así reaparece abierto.
      showAlwaysOnSheet: s.showAlwaysOn && s.screen !== 'webview',
      openAlwaysOn: () => self.setState({ showAlwaysOn: true }),
      closeAlwaysOn: () => self.setState({ showAlwaysOn: false }),
      // Always On · lista de destinos cubiertos (sheet sobre el sheet)
      showAoCountries: s.showAoCountries,
      openAoCountries: () => self.setState({ showAoCountries: true }),
      closeAoCountries: () => self.setState({ showAoCountries: false }),
      aoCountryList: (() => ((self.data() || {}).paises || [])
        .map(p => ({ name: p[0], flag: self.flag(p[1]) }))
        .sort((a, b) => a.name.localeCompare(b.name)))(),
      aoCountryCount: (((self.data() || {}).paises || []).length) + ' countries',
      openCompatibility: () => self.openLink('guides'),
      openRefundPolicy: () => self.openLink('refunds'),
      openTerms: () => self.openLink('terms'),
      openPrivacy: () => self.openLink('privacy'),
      openGuides: () => self.openLink('guides'),
      openFaq: () => self.openLink('faq'),
      // Soporte: la superficie del proveedor de chat, no un webview de la web
      openSupport: () => self.go('support'),
      isSupport: s.screen === 'support',
      supportEmpty: s.supportEmpty,
      supportRows: [
        { label: 'Messages', icon: 'chat', bold: true, open: () => self.setState(x => ({ supportEmpty: !x.supportEmpty })) },
        { label: 'Send us a message', icon: 'send', bold: true, open: () => flash('Chat is served by the support provider: outside the prototype', 'info') },
        { label: 'FAQs Help Center', icon: 'open_in_new', bold: false, open: () => self.openLink('faq') },
      ].map(r => ({ ...r,
        style: 'width:100%;background:var(--bg-primary);border:none;border-radius:16px;padding:22px 16px;display:flex;align-items:center;gap:12px;cursor:pointer;font-family:var(--font-sans);color:var(--text-primary);text-align:left;box-shadow:0 4px 16px rgba(41,43,46,.08);font-size:var(--text-body-mobile);'
          + (r.bold ? 'font-weight:700' : 'font-weight:400') })),
      webHost: (() => { try { return new URL(s.webUrl).host; } catch (e) { return 'esim.holafly.com'; } })(),
      webUrl: s.webUrl || 'https://esim.holafly.com/es/',
      openWebExternal: () => { try { window.open(s.webUrl || 'https://esim.holafly.com/es/', '_blank', 'noopener'); } catch (e) {} },
      // Última barrera: sin sesión el buzón no se pinta aunque el estado dijera lo contrario.
      isNotifications: s.screen === 'notifications' && !s.anon, isCoinsHistory: s.screen === 'coinsHistory',
      isProcessing: s.screen === 'processing', isPayError: s.screen === 'payError',
      nav,
      // home
      // O5-11: los tres discos a mano pasan a `FlagStack` del DS. 30 → 28 px (F27: 30 no está en la
      // rampa) y el brillo/anillo lo pinta el componente. Delta declarado como clasificación.
      featured, moreFlagCodes: ['US', 'BR', 'ES'], flagBase: self.FLAG,
      // search
      q: s.q, onSearch: e => self.setState({ q: e.target.value }), clearSearch: () => self.setState({ q: '' }),
      filterOptions, filterValue: s.filter, setFilter: v => self.setState({ filter: v || 'all' }),
      historyFilterOptions, historyFilter: s.historyFilter, setHistoryFilter: v => self.setState({ historyFilter: v || 'all' }),
      // Producción no pagina: cierra la lista con el recuento de lo que se está viendo.
      historyCount: history.length === 1 ? 'Showing all 1 order' : 'Showing all ' + history.length + ' orders',
      historyHasRows: !!history.length,
      historyEmpty: !history.length,
      historyEmptyTitle: s.historyFilter === 'annual' ? 'No annual plans yet' : (s.historyFilter === 'monthly' ? 'No monthly plans yet' : 'No purchases yet'),
      historyEmptyBody: s.historyFilter === 'all'
        ? 'Your eSIM purchases will show up here.'
        : 'Nothing under this filter yet. Try another one or explore destinations.',
      newTag, headerActions, headerActionsHome, resultGroups, noResults: q && !resultGroups.length,
      showRecent: !q && recent.length, recent, clearRecent: () => self.setState({ recentCodes: [] }),
      // country
      dest: self.currentDest(), days, esims: s.esims,
      // Topes por nombre (reglas.esimsMaximos / esimsMinimos / pasoEsims): al llegar
      // al extremo el toque no hace nada — no se avisa ni se deshabilita el botón.
      incEsim: () => self.setState(x => ({ esims: Math.min(self.regla('esimsMaximos', 200), x.esims + self.regla('pasoEsims', 1)) })),
      decEsim: () => self.setState(x => ({ esims: Math.max(self.regla('esimsMinimos', 1), x.esims - self.regla('pasoEsims', 1)) })),
      // Edición directa: el campo acepta escritura y se acota al rango sellado
      // (esimsMinimos/esimsMaximos). Vacío o no numérico cae al mínimo.
      setEsim: e => {
        const raw = String(e.target.value).replace(/[^0-9]/g, '');
        const min = self.regla('esimsMinimos', 1), max = self.regla('esimsMaximos', 200);
        const n = raw === '' ? min : Math.max(min, Math.min(max, parseInt(raw, 10)));
        self.setState({ esims: n });
      },
      isDetailsTab: s.countryTab === 'details', isCoverageTab: s.countryTab === 'coverage',
      countryTabs: ['eSIM details', 'Coverage'], zero: 0,
      countryTabIndex: s.countryTab === 'coverage' ? 1 : 0,
      setCountryTab: i => self.setState({ countryTab: i === 1 ? 'coverage' : 'details' }),
      // ---- precio y sus tres estados degradados (requisito 6 del gate) ----
      hasDates: self.hasDates(), noDates: !self.hasDates(),
      isDegraded: s.degraded, isOffline: s.offline,
      coverageOk: !s.degraded,
      coverageBodyIntro: 'Buy an eSIM for ' + (self.currentDest() ? self.currentDest().name : 'this destination'),
      coverageCountriesPreview: coverageCountries.slice(0, 6),
      coverageCountryList: coverageCountries,
      coverageCountryCount: coverageCountries.length + ' countries included',
      hasCoverageCountries: coverageCountries.length > 0,
      showCoverageCountries: s.showCoverageCountries,
      openCoverageCountries: () => self.setState({ showCoverageCountries: true }),
      closeCoverageCountries: () => self.setState({ showCoverageCountries: false }),
      // M02 · Online Doctor. `open2` es el booleano de la hoja (`open` es el handler que la
      // abren fila y tarjeta). Estado propio: cerrar no toca días, eSIMs, divisa ni pestaña.
      doctor: doctorVals,
      hc: hcVals,
      coverageErrorBody: "We couldn't load the network list for " + (self.currentDest() ? self.currentDest().name : 'this destination') + '. You can still browse other destinations.',
      currencyCode: self.cur().code,
      currencyLabel: self.cur().code + ' - ' + self.cur().symbol.trim(),
      settingsValue: self.cur().code + ' · English',
      totalStyle: `font-size:${s.degraded ? 'var(--text-subhead-mobile)' : 'var(--text-title2-mobile)'};font-weight:500;color:${s.degraded ? 'var(--text-secondary)' : 'var(--text-primary)'};max-width:150px;text-align:right`,
      priceUnavailable: s.degraded,
      totalLabel: s.degraded ? 'Price unavailable' : (self.hasDates() ? self.money(total) : '—'),
      notRetrying: !s.retrying,
      baseTotalLabel: self.money(base),
      perDayLabel: self.moneyShort(days ? total / days : 0) + '/day',
      daysText: self.daysText(days),
      // ---- pedido cerrado (eSIM detail · Receipt) ----
      orderId: order ? order.id : '',
      // Un cargo de plan no tiene destino: `entry` no existe y el nombre es el del plan.
      orderIsPlan: !!(order && order.plan),
      orderIsTrip: !!(order && !order.plan),
      orderDest: order ? (order.plan ? order.nombre : order.entry.name) : '',
      orderBg: order && !order.plan ? order.entry.bg : '',
      orderSrc: order && !order.plan ? order.entry.flag : '',
      orderIsRegion: !!order && !order.plan && order.entry.isRegion,
      orderIsCountry: !!order && !order.plan && order.entry.isCountry,
      orderRegion: order && !order.plan ? order.entry.region : '',
      orderEsims: order ? order.esims : 1,
      orderDaysText: order ? self.daysText(order.dias) : '',
      orderIccid: order ? order.iccid : '',
      // en el recibo la fecha es absoluta: «Today» sirve en la lista, no en un justificante
      orderDate: order ? new Date(order.fecha + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
      // Importes HISTÓRICOS: en la divisa de compra del pedido (EUR si no la declara),
      // literales — cambiar el selector no los reconvierte (reglas.pedidosEnDivisaDeCompra).
      orderSubtotal: self.moneyIn(order ? order.subtotal : 0, (order && order.divisa) || 'EUR'),
      orderDiscount: (order && order.descuento ? '-' : '') + self.moneyIn(order ? order.descuento : 0, (order && order.divisa) || 'EUR'),
      orderTaxes: self.moneyIn(order ? order.impuestos : 0, (order && order.divisa) || 'EUR'),
      orderTotal: self.moneyIn(order ? order.total : 0, (order && order.divisa) || 'EUR'),
      orderProductLabel: '(' + (order ? order.esims : 1) + ') x ' + (order ? (order.plan ? order.nombre : order.entry.name) : ''),
      // El subtotal del pedido YA incluye los extras de partner, así que la línea del
      // destino no puede llevárselo todo. Sin extras el valor es idéntico al subtotal.
      orderProductValue: self.moneyIn(order ? (order.subtotal - window.HF.ah.extrasAmount(self, order)) : 0, (order && order.divisa) || 'EUR'),
      orderHasDiscount: !!(order && order.descuento),
      orderDiscountPct: order && order.subtotal ? '-' + Math.round((order.descuento / order.subtotal) * 100) + '%' : '',
      // «In use» manda sobre el estado del pedido: si consume días, ya está viajando. Salvo que
      // se haya AGOTADO (flujo `trip`): entonces el recibo dice «Expired», no «In use» — un
      // viaje sin días no se está usando (11-sep).
      orderStatus: (order && reSpentIds.indexOf(order.id) !== -1) ? 'Expired'
        : ((order && diasUsados(order) > 0) ? 'In use' : (order ? ({ 'pendiente-instalacion': 'Install pending', usado: 'Used', caducado: 'Expired' }[order.estado] || '') : '')),
      orderStatusStyle: 'color:' + ((order && reSpentIds.indexOf(order.id) !== -1) ? 'var(--text-secondary)' : ((order && diasUsados(order) > 0) ? 'var(--text-information)' : (order && order.estado === 'pendiente-instalacion' ? 'var(--color-amber-600)' : 'var(--text-secondary)'))),
      daysLabel: self.hasDates() ? self.daysText(days) : 'Select dates',
      payDisabled: s.degraded || !self.hasDates(),
      payStyle: `width:100%;height:56px;border-radius:12px;border:none;font-size:var(--text-body-mobile);font-weight:700;font-family:var(--font-sans);cursor:${(s.degraded || !self.hasDates()) ? 'default' : 'pointer'};background:${(s.degraded || !self.hasDates()) ? 'var(--interaction-bg-disabled)' : 'var(--color-green-400)'};color:${(s.degraded || !self.hasDates()) ? 'var(--text-disabled)' : 'var(--text-primary)'}`,
      payAction: () => { if (!s.degraded && self.hasDates()) self.go('checkout'); },
      /* I11 · SELLADA por Design (29-jul, reparto v0.14): «Retry» re-solicita el precio.
         600 ms de spinner en la barra de precio y resuelve a ÉXITO: retira el banner y
         repinta el importe del dato. El degradado sólo se alcanza por URL. */
      retrying: s.retrying,
      retry: () => {
        if (s.retrying) return;
        self.setState({ retrying: true });
        clearTimeout(self._retryT);
        self._retryT = setTimeout(() => self.setState({ retrying: false, offline: false }), 600);
      },
      openCalendar: () => self.setState({ showCalendar: true, calDraft: { start: s.calStart, end: s.calEnd } }),
      // currency sheet
      showCurrency: s.showCurrency,
      openCurrency: () => self.setState({ showCurrency: true, curTab: 'popular' }),
      closeCurrency: () => self.setState({ showCurrency: false }),
      showPopularCur: () => self.setState({ curTab: 'popular' }),
      showMoreCur: () => self.setState({ curTab: 'more' }),
      curTabPopularStyle: self.curTabStyle(s.curTab !== 'more'),
      curTabMoreStyle: self.curTabStyle(s.curTab === 'more'),
      currencyList: self.divisas().filter(c => (s.curTab === 'more' ? !c.popular : c.popular)).map(c => {
        const sel = c.code === self.cur().code;
        return {
          code: c.code,
          label: c.name + ' (' + c.code + ') - ' + c.symbol.trim(),
          pick: () => self.setState({ currency: c.code, showCurrency: false }),
          radioStyle: 'width:26px;height:26px;flex:0 0 auto;border-radius:999px;display:flex;align-items:center;justify-content:center;background:' +
            (sel ? 'var(--color-green-500)' : 'transparent') + ';border:' + (sel ? 'none' : '1.5px solid var(--border-neutral)'),
          dotStyle: sel ? 'width:9px;height:9px;border-radius:999px;background:var(--bg-primary)' : 'display:none',
        };
      }),
      countryLinks: [
        { icon: 'memory', label: 'How it works', open: () => self.go('howItWorks') },
        { icon: '', leading: React.createElement('img', { src: 'assets/icon-gb.svg', alt: '', style: { width: '24px', height: '24px' } }), label: "What's the Always On benefit?", open: () => self.go('alwaysOnInfo') },
        { icon: 'currency_exchange', label: 'Refunds', open: () => self.go('refunds') },
      ],
      relatedPlans: self.upsellFor(self.currentDest())
        .map(n => self.destByName(n)).filter(Boolean)
        .map(e => ({ name: e.name, img: e.flag, count: e.count, open: () => self.openDest(e) })),
      // calendar
      // Cerrar descarta el borrador: es la salida de emergencia de la hoja.
      showCalendar: s.showCalendar, closeCalendar: () => self.setState({ showCalendar: false, calDraft: null }),
      prevMonth: () => self.prevMonth(), nextMonth: () => self.nextMonth(),
      monthLabel: self.calMonth().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      calCells: cells, applyCalendar: () => self.applyCalendar(),
      // Valores de DENTRO de la hoja: se calculan sobre el borrador, así que la hoja
      // recalcula en vivo mientras la barra de detrás no se mueve.
      rangeLabel: (dr.start && dr.end) ? self.fmtDay(dr.start) + ' - ' + self.fmtDay(dr.end) : (dr.start ? self.fmtDay(dr.start) + ' - …' : 'Select your dates'),
      sheetDaysText: self.daysText(draftDays),
      sheetTotalLabel: draftHasRange ? self.money(draftTotal) : '—',
      sheetPerDayLabel: self.moneyShort(draftDays ? draftTotal / draftDays : 0) + '/day',
      // checkout
      subscribe: s.subscribe, toggleSubscribe: () => self.setState(x => ({ subscribe: !x.subscribe })),
      extraOffers: EXTRAS.map(e => {
        const on = (s.extras || []).indexOf(e.id) !== -1;
        return {
          name: e.nombre, desc: e.desc, price: self.moneyEur(e.porViajero),
          logoStyle: "width:36px;height:36px;flex:0 0 auto;background:url('" + e.logo + "') center/contain no-repeat",
          btnLabel: on ? 'Added' : 'Add', btnIcon: on ? 'check' : 'add',
          btnStyle: 'display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:12px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-subhead-mobile);font-weight:700;background:' +
            (on ? 'var(--color-green-100)' : 'var(--bg-inverse)') + ';color:' + (on ? 'var(--text-primary)' : 'var(--text-onaction)') +
            ';border:' + (on ? '1.5px solid var(--color-green-400)' : 'none'),
          toggle: () => self.setState(x => ({ extras: (x.extras || []).indexOf(e.id) !== -1 ? x.extras.filter(v => v !== e.id) : (x.extras || []).concat(e.id) })),
        };
      }),
      hasBoughtExtras: extrasChosen.length > 0,
      boughtExtras: extrasChosen.map(e => ({
        name: e.nombre, desc: e.desc, qty: s.esims,
        logoStyle: "width:24px;height:24px;flex:0 0 auto;background:url('" + e.logo + "') center/contain no-repeat",
      })),
      showDisc: s.showDisc, toggleDiscOpen: open => self.setState({ showDisc: !!open }),
      discountApplied: s.discountApplied, discountCode: s.discountCode,
      // DiscountField cambia de objeto al aplicarse: deja de ser un campo y pasa a ser un hecho.
      appliedCode: s.discountApplied ? (s.discountCode || (((self.data() || {}).usuario || {}).codigoReferido || '')) : '',
      discountSaving: s.discountApplied ? 'You saved ' + self.money(codDisc) : '',
      // El único código válido es el DE REFERIDO del usuario (propuesta de la duda 33: 5%).
      // Cualquier otro deja el campo en error y NO toca el total: un código inválido no cambia
      // lo que se paga. OJO: la pantalla de Planes tiene su PROPIA tabla de códigos
      // (planFlow.descuentos: 20FORME −20%, WELCOME −10%), que es otra regla y otro handoff.
      discStatus: s.discountBad ? 'error' : (s.discountApplied ? 'success' : 'default'),
      // Sólo el error tiene mensaje: el DiscountField del DS, al aplicarse, conmuta a su bloque
      // «applied» (código + ahorro + Remove) y NO pinta `message`. Un mensaje de éxito aquí sería
      // una cadena muerta que viajaría a traducción sin que nadie la vea nunca.
      discMessage: s.discountBad ? "The discount code couldn't be applied correctly" : '',
      onDiscCode: e => self.setState({ discountCode: e.target.value, discountBad: false }),
      applyDiscount: () => self.setState(x => (String(x.discountCode || '').trim().toUpperCase() === String(((self.data() || {}).usuario || {}).codigoReferido || '').toUpperCase()
        ? { discountApplied: true, discountBad: false, showDisc: true }
        : { discountApplied: false, discountBad: true, showDisc: true })),
      removeDiscount: () => self.setState({ discountApplied: false, discountBad: false, discountCode: '' }),
      coFlag: self.cbg(self.flag('CO'), '150%'),
      coFlagSrc: self.flag('CO'),
      agree: s.agree, toggleAgree: () => self.setState(x => ({ agree: !x.agree })),
      continueStyle: `width:100%;height:56px;border-radius:16px;border:none;font-size:var(--text-body-mobile);font-weight:700;font-family:var(--font-sans);cursor:${s.agree?'pointer':'default'};background:${s.agree?'var(--color-green-400)':'var(--interaction-bg-disabled)'};color:${s.agree?'var(--text-primary)':'var(--text-disabled)'}`,
      confirmTips: [
        { icon: 'install_mobile', title: 'Install your new eSIM', body: 'You must have internet connection.' },
        { icon: 'toggle_on', title: "Don't delete your eSIM", body: 'Keep it installed. You can add trips or plans on the same eSIM.' },
        { icon: 'account_circle', title: 'Log in to your Holafly app account', body: 'To keep track of your data usage and personalize your experience.' },
      ],
      // purchases / history / plans
      // M02 · AirHelp: con las pestañas activas el MISMO dato se reparte entre «eSIM» y
      // «Plans»; sin la feature `ahView` devuelve las listas tal cual.
      purchases: ahView.purchases, history, reusableEsim: ahView.reusableEsim, rePlan: ahView.rePlan, reDetail,
      // M02 · AirHelp: la pestaña «Extras» apaga la eSIM entera, así que también su Always On.
      reAlwaysOn: (ahTabsOn && s.ahTab === 'extras') ? { ...reAlwaysOn, show: false } : reAlwaysOn,
      ah, isAhDetail: s.screen === 'airhelpDetail', isAhFaqs: s.screen === 'airhelpFaqs',
      // El detalle de producción se apaga sólo cuando el pedido abierto es un trip reutilizable.
      reDetailProd: !reDetail.on,
      reXfer,
      // ---- Holafly Plans ----
      isPlanCheckout: s.screen === 'planCheckout', isPlanTyp: s.screen === 'planTyp',
      isPlanFail: s.screen === 'planFail', isPlanDetail: s.screen === 'planDetail',
      isPlanCancel: s.screen === 'planCancel',
      isPlanReceipts: s.screen === 'planReceipts',
      isCancelOrder: s.screen === 'cancelOrder',
      toCancelOrder: () => self.go('cancelOrder'),
      // ---- instalación: elección de método en el detalle ----
      ...self.esimZone(s, order, flash),
      // ---- M02 · receptor de una transferencia ----
      ...window.HF.acceptTransfer.zone(self, s, flash),
      // ---- instalación (iOS) ----
      isEsimInstall: s.screen === 'esimInstall',
      toEsimInstall: () => { self.setState({ installMethod: 'choose', iosStage: null }); self.go('esimInstall'); },
      installChoose: s.installMethod === 'choose', installQrStep: s.installMethod === 'qr',
      installManualStep: s.installMethod === 'manual', installDone: s.installMethod === 'done',
      installFailed: s.installMethod === 'error',
      installDirect: () => self.setState({ iosStage: 'ready' }),
      installQr: () => self.setState({ installMethod: 'qr' }),
      installManual: () => self.setState({ installMethod: 'manual' }),
      installBackToMethods: () => self.setState({ installMethod: 'choose', iosStage: null }),
      installShowBack: ['qr', 'manual', 'error'].indexOf(s.installMethod) !== -1,
      installShowPrimary: !!installCta,
      installPrimaryLabel: installCta ? installCta.label : '',
      installPrimaryIcon: installCta ? installCta.icon : '',
      installPrimaryVariant: installCta ? installCta.variant : 'conversion',
      installPrimary: installCta ? installCta.run : () => {},
      installManualFields: [
        { label: 'SM-DP+ address', value: 'consumer.rsp.holafly.com' },
        { label: 'Activation code', value: 'K2-9QF4-7TXB-2M0A' },
      ].map(m => ({ ...m, copy: () => { try { window.navigator.clipboard.writeText(m.value); } catch (e) {} } })),
      // hoja del sistema
      installSystemSheet: !!ios,
      iosTitle: ios ? ios.title : '', iosBody: ios ? ios.body : '',
      iosRows: ios ? ios.rows : [], iosActivating: s.iosStage === 'activating',
      iosPrimaryLabel: ios ? ios.primary : '', iosPrimary: ios ? ios.onPrimary : () => {},
      iosPrimaryStyle: iosBtnStyle(!!(ios && ios.disabled)),
      iosCancel: !!(ios && ios.cancel),
      closeIos: () => self.setState({ iosStage: null }),
      planCards, planYearly: yearly,
      // ---- PDP: ciclo + importes de producción (los 6 casos de las capturas) ----
      planBillOptions,
      planHeroTitle: PF.heroTitulo || '', planHeroSub: PF.heroSub || '',
      planDockName: sel.nombre || '',
      /* La PDP y el checkout leen del MISMO precio. Antes la PDP pintaba los literales en
       * pesos de la captura LATAM y el checkout euros: dos verdades en un flujo. Los importes
       * en COP siguen declarados en `planes[].precios` como el otro mercado, sin usarse aquí. */
      planPriceMain: self.moneyShortEur(Math.round(sel.base * (CIC.factor || 1) * 100) / 100) + '/mo',
      planPriceOld: self.moneyShortEur(sel.base || 0),
      planShowOld: cycleKey !== 'monthly',
      planBilledNote: (() => {
        const c = ((DATA && DATA.facturacion) || {})[cycleKey] || {};
        return cycleKey === 'monthly'
          ? (c.nota || 'Billed monthly')
          : self.moneyShortEur(planSub) + ' ' + (c.nota || '').replace('Billed ', 'billed ');
      })(),
      togglePlanYearly: () => self.setState(x => ({ planYearly: !x.planYearly })),
      planCtaLabel: 'Get ' + sel.nombre,
      toPlanCheckout: () => self.go('planCheckout'),
      toPlanDetail: () => self.go('planDetail'),
      toPlanCancel: () => self.go('planCancel'),
      toPlanReceipts: () => self.go('planReceipts'),
      // ---- checkout «Pay» (capturas de producción, 29-jul-2026) ----
      planTitle: 'Holafly (' + sel.nombre + ') plan',
      // Título de la cabecera de Plans con el acento magenta de producción. `AppHeader title`
      // acepta nodo desde la ronda 3 (F16), así que deja de ser texto plano.
      plansHeaderTitle: React.createElement(React.Fragment, null, 'Holafly ',
        React.createElement('span', { style: { color: 'var(--color-magenta-500)' } }, 'Plans')),
      planShortTitle: sel.nombre,
      /* Marca oficial de Holafly Plans (arte entregado el 29-jul): el círculo con degradado y el
       * lockup ya vienen dentro del SVG, así que no se envuelve en nada. La ruta es LITERAL en
       * plantilla (un sc-if por plan): un src en un hueco arranca la petición antes de que haya
       * valor y pide «{{ planMarkSrc }}» como ruta. */
      planIsUnlimited: sel.id !== 'light', planIsLight: sel.id === 'light',
      planCycleLabel: planCicloPalabra + ' · Starts after purchase',
      planCycleWord: planCicloPalabra,
      planSubtotalLabel: self.moneyEur(planSub),
      planSubtotalStyle: (s.planDiscPct || 0) > 0
        ? 'color:var(--text-secondary);text-decoration:line-through'
        : 'color:var(--text-secondary)',
      planHasDiscount: (s.planDiscPct || 0) > 0,
      planDiscApplied: (s.planDiscPct || 0) > 0,
      planDiscNotApplied: !((s.planDiscPct || 0) > 0),
      discChevron: s.showDisc ? 'expand_less' : 'expand_more',
      // Producción muestra el descuento en POSITIVO junto al porcentaje, no como «-x».
      planDiscountAmount: self.moneyEur(planDiscAmount),
      planDiscountLabel: '-' + self.moneyEur(planDiscAmount),
      planDiscountPct: '-' + (s.planDiscPct || 0) + '%',
      planTotalLabel: self.moneyEur(planTotal),
      planPerCycle: planPorCiclo,
      planTaxNote: 'Includes ' + self.moneyEur(planTaxes) + ' in taxes',
      planNextBilling: 'Next payment date: ' + fmtLong(SUB.proximaFactura || '2026-08-29'),
      planPaidLabel: 'Total paid',
      // Datos de facturación: se piden aquí y el aviso ámbar aguanta hasta completarlos.
      payFirstName: s.payFirst, payLastName: s.payLast,
      payEmail: s.payEmail, setPayEmail: e => self.setState({ payEmail: e.target.value }),
      payEmailConfirm: s.payEmailConfirm, setPayEmailConfirm: e => self.setState({ payEmailConfirm: e.target.value }),
      setPayFirstName: e => self.setState({ payFirst: e.target.value }),
      setPayLastName: e => self.setState({ payLast: e.target.value }),
      payNews: s.payNews, togglePayNews: () => self.setState(x => ({ payNews: !x.payNews })),
      payCountry: s.pais || 'Country',
      payAddress: s.payAddr, setPayAddress: e => self.setState({ payAddr: e.target.value }),
      payCity: s.payCity, setPayCity: e => self.setState({ payCity: e.target.value }),
      payZip: s.payZip, setPayZip: e => self.setState({ payZip: e.target.value }),
      payDialCountry: 'CO', payDial: '+57',
      payPhone: s.payTel, setPayPhone: e => self.setState({ payTel: e.target.value }),
      // El aviso de facturación sólo aparece tras intentar pagar con campos vacíos, no al entrar.
      planBillingIncomplete: s.payTried && !planBillingComplete,
      planAgreeLabel: 'I agree with the Terms and Conditions and Privacy Policy',
      planPayBtnStyle: 'width:100%;height:56px;border:none;border-radius:0 0 16px 16px;font-family:var(--font-sans);'
        + 'font-size:var(--text-body-mobile);font-weight:700;'
        + (s.agree && planBillingComplete
          ? 'background:var(--color-green-400);color:var(--text-primary);cursor:pointer'
          : 'background:var(--bg-secondary);color:var(--text-secondary);cursor:default'),
      planDiscCode: s.planDiscCode,
      planAppliedCode: (s.planDiscPct || 0) > 0 ? s.planDiscCode : '',
      planDiscSaving: (s.planDiscPct || 0) > 0 ? 'You saved ' + self.moneyEur(planDiscAmount) : '',
      planDiscStatus: s.planDiscError ? 'error' : 'default',
      planDiscMessage: s.planDiscError ? "The discount code couldn't be applied correctly" : '',
      onPlanDiscCode: e => self.setState({ planDiscCode: e.target.value, planDiscError: false }),
      applyPlanDiscount,
      removePlanDiscount: () => self.setState({ planDiscPct: 0, planDiscCode: '', planDiscError: false }),
      discBanner: !!s.planDiscError || (s.planDiscPct || 0) > 0,
      discBannerTone: s.planDiscError ? 'error' : 'success',
      discBannerText: s.planDiscError
        ? "The discount code couldn't be applied correctly"
        : 'The discount code was applied correctly to the final price!',
      planPayBlocked: !(s.agree && planBillingComplete),
      payPlan: () => {
        if (!s.agree) return;
        if (!planBillingComplete) { self.setState({ payTried: true }); return; }
        // Pagar un plan ES tener un plan: manda sobre `purchasesEmpty` (igual que `orders`
        // para los viajes), y no toca `purchasesEmpty`, que describe al usuario.
        self.setState({ planBought: true });
        self.go('planTyp');
      },
      // TYP
      planOrderId: SUB.pedido || '#E2640135',
      planActiveLabel: (yearly ? 'Yearly' : 'Monthly') + ' plan · Your plan is now active',
      planPayMethod: SUB.metodo || '',
      // Las filas llevan separador entre sí (el Figma lo pinta); FeatureList del DS no lo trae,
      // así que aquí se compone la lista con el mismo escalado tipográfico que el componente.
      keepInMindRows: (PF.keepInMind || []).map((k, i, a) => ({
        icon: k.icono, title: k.titulo, description: k.cuerpo,
        style: 'display:flex;gap:12px;align-items:flex-start;padding:12px 0;'
          + (i < a.length - 1 ? 'border-bottom:1px solid var(--border-subtle)' : ''),
      })),
      planCardTitle: s.reInstalling ? 'My eSIM' : sel.nombre,
      planEsimPending: !s.planEsimInstalled, planEsimInstalled: s.planEsimInstalled,
      planFailTitle: (PF.fallo || {}).titulo || '',
      planFailSub: (PF.fallo || {}).sub || '',
      planFailRows: ((PF.fallo || {}).consejos || []).map((c, i, a) => ({
        icon: c.icono, title: c.titulo, description: c.cuerpo,
        style: 'display:flex;gap:12px;align-items:flex-start;padding:12px 0;'
          + (i < a.length - 1 ? 'border-bottom:1px solid var(--border-subtle)' : ''),
      })),
      retryPlanPayment: () => self.go('planCheckout'),
      // mi plan
      planEmpty: s.planEmptyState || !hasPlan, planHas: !s.planEmptyState && hasPlan,
      planCancelled: s.planCancelled, planActive: !s.planCancelled,
      // El plan terminado es la tercera cara: ni activo ni «cancelado pero vivo».
      planEnded: s.planEnded, planLive: !s.planEnded,
      /* El aviso del cuerpo es de TRES caras, no de dos: un plan cancelado sigue vivo hasta su
       * fecha de fin, pero NO se renueva — pintarle «renews automatically» contradecía su propia
       * píldora «Canceled» (lo cazó la verificación del 09-sep). Activo → ciclo; cancelado →
       * aviso ámbar «Plan ends on …»; terminado → bloque de terminado. */
      /* Y una CUARTA condición, del 14-sep: un plan cuya eSIM aún no está instalada no ha
       * empezado, así que no está «en el día 1 de 31» ni «se renueva automáticamente» — el ciclo
       * arranca con la instalación. En su sitio se dice lo que falta por hacer. */
      planRunning: !s.planCancelled && !s.planEnded && planVisibleActivo,
      planAwaitingInstall: !s.planCancelled && !s.planEnded && !planVisibleActivo,
      planAwaitingInstallText: 'Your plan starts as soon as you install your eSIM. Nothing is being consumed yet.',
      planGrace: s.planCancelled && !s.planEnded,
      planGraceText: (PF.avisoCancelado || '').replace('{fecha}', fmtLong(SUB.proximaFactura || '2026-08-29')),
      planEndedText: planEndedText(fmtLong(SUB.proximaFactura || '2026-08-29')),
      planStatusLabel: planStatus.label, planStatusTone: planStatus.tone,
      planSummaryLine: SUB.resumen || sel.resumen || '',
      planBillingLine: 'Billing: ' + planCicloPalabra.replace(' plan', '') + ' payment',
      planCycleDay: SUB.dia || 1, planCycleTotal: SUB.de || 31,
      planCycleText: 'You are on day ' + (SUB.dia || 1) + ' of ' + (SUB.de || 31)
        + ' → The plan renews automatically on ' + fmtLong(SUB.proximaFactura || '2026-08-29'),
      /* ---- Número local: se da de alta AQUÍ (producción no tiene pantalla aparte) ----
       * Reglas de negocio: sólo se puede fijar UNA vez; hacen falta país + canal de SMS +
       * consentimiento; el número lo asigna Holafly, el usuario no lo escribe. */
      planNeedsPhone: planPhoneAllowed && !s.planPhoneSet && !s.planCancelled && !s.planEnded,
      planHasPhone: planPhoneAllowed && s.planPhoneSet && !s.planEnded,
      planPhone: SUB.numeroAsignado || '',
      copyPlanPhone: () => { try { window.navigator.clipboard.writeText(SUB.numeroAsignado || ''); } catch (e) {} flash('Phone number copied'); },
      phoneJustActivated: s.planPhoneSet && !s.planCancelled && s.estado === 'numero-activado',
      phoneActError: !!s.phoneActError,
      phoneCardPre: ((PF.numeroBanner || {}).pretitulo) || '',
      phoneCardTitle: ((PF.numeroBanner || {}).titulo) || '',
      phoneOnceNote: PF.numeroAvisoUnaVez || '',
      phoneCountryPicked: !!s.planPhoneCountry, phoneCountryEmpty: !s.planPhoneCountry,
      phoneCountrySrc: self.flag(s.planPhoneCountry || SUB.pais || 'US'),
      phoneCountryLabel: (planPaises.find(p => p[1] === s.planPhoneCountry) || [])[0]
        ? (planPaises.find(p => p[1] === s.planPhoneCountry)[0] + ' (' + planPaises.find(p => p[1] === s.planPhoneCountry)[2] + ')')
        : '',
      smsPicked: !!s.planSmsChannel, smsEmptyPick: !s.planSmsChannel,
      smsIcon: (planCanales.find(c => c.id === s.planSmsChannel) || {}).icono || 'mail',
      smsLabel: (planCanales.find(c => c.id === s.planSmsChannel) || {}).etiqueta || '',
      openPhoneCountry: () => self.setState({ phoneCountrySheet: true, phoneSearch: '' }),
      closePhoneCountry: () => self.setState({ phoneCountrySheet: false }),
      showPhoneCountry: !!s.phoneCountrySheet,
      phoneCountryCount: planPaises.length + ' countries',
      phoneSearch: s.phoneSearch || '',
      onPhoneSearch: e => self.setState({ phoneSearch: e.target.value }),
      phoneCountries: planPaises
        .filter(p => p[0].toLowerCase().indexOf((s.phoneSearch || '').toLowerCase()) !== -1)
        .map(p => ({
          label: p[0] + ' (' + p[2] + ')', flag: self.flag(p[1]), on: s.planPhoneCountry === p[1],
          pick: () => self.setState({ planPhoneCountry: p[1], phoneCountrySheet: false }),
        })),
      openSmsSheet: () => self.setState({ smsSheet: true }),
      closeSmsSheet: () => self.setState({ smsSheet: false }),
      showSmsSheet: !!s.smsSheet,
      smsOptions: planCanales.map((c, i, a) => ({
        icon: c.icono, label: c.etiqueta, note: c.nota, hasNote: !!c.nota && s.planSmsChannel === c.id,
        on: s.planSmsChannel === c.id,
        rowStyle: 'display:flex;flex-direction:column;' + (i < a.length - 1 ? 'border-bottom:1px solid var(--border-subtle)' : ''),
        pick: () => self.setState({ planSmsChannel: c.id }),
      })),
      smsFooter: btn('sms-save', { variant: 'brand', disabled: !s.planSmsChannel, onClick: () => self.setState({ smsSheet: false }) }, 'Save'),
      activatePhone: () => {
        if (!(s.planPhoneCountry && s.planSmsChannel && s.phoneConsent)) return;
        self.setState({ planPhoneSet: true, phoneActError: false, estado: 'numero-activado' });
      },
      toggleGenInfo: () => self.setState(x => ({ genInfoOpen: !x.genInfoOpen })),
      genInfoOpen: !!s.genInfoOpen,
      genInfoChevron: s.genInfoOpen ? 'expand_less' : 'expand_more',
      planInfoRows: [
        { label: 'Order', value: (SUB.pedido || '').replace('#', '') },
        { label: 'ICCID', value: SUB.iccid || '' },
      ].map(r => ({ ...r, copy: () => { try { window.navigator.clipboard.writeText(r.value); } catch (e) {} flash('Copied'); } })),
      resubscribe: () => self.go('plans'),
      // cancelación
      cancelStepReasons: s.planStep === 'reasons', cancelStepConfirm: s.planStep === 'confirm',
      cancelStepDone: s.planStep === 'done', cancelFailed: s.cancelFailed,
      cancelReasons, cancelBlocked: s.planReason === null,
      cancelContinue: () => { if (s.planReason !== null) self.setState({ showRetention: true }); },
      showRetention: s.showRetention, closeRetention: () => self.setState({ showRetention: false }),
      retentionTitle: (PF.retencion || {}).titulo || '',
      retentionBody: (PF.retencion || {}).cuerpo || '',
      retentionFooter, planFeatures: sel.caracteristicas || [],
      cancelUntilText: "Even if you cancel now, you'll continue to enjoy your plan and all its benefits until " + fmtLong(SUB.proximaFactura || '2026-08-28') + '.',
      keepPlan: () => { self.setState({ planStep: 'reasons', planReason: null }); self.go('planDetail'); },
      confirmCancel: () => self.setState({ planStep: 'done', planCancelled: true, cancelFailed: false }),
      // Producción devuelve a Purchases, donde el plan ya aparece cancelado y con «Renew».
      cancelDoneGo: () => { self.setState({ planStep: 'reasons', planReason: null }); self.goTab('purchases'); },
      // teléfono: el CTA exige país + canal + consentimiento (producción lo deja gris si falta uno)
      phoneConsent: s.phoneConsent,
      togglePhoneConsent: () => self.setState(x => ({ phoneConsent: !x.phoneConsent })),
      phoneBlocked: !(s.planPhoneCountry && s.planSmsChannel && s.phoneConsent),
      // ---- Facturas y recibos: agrupados por año, como producción ----
      planReceiptYears: (() => {
        const rows = (PF.recibos || []).map(r => ({
          id: r.id, date: fmtLong(r.fecha), total: self.moneyEur(r.total),
          plan: sel.nombre, esims: 'x' + (r.esims || 1),
          year: String(new Date(r.fecha + 'T00:00:00').getFullYear()),
          download: () => flash('Receipt downloaded'),
          invoice: () => self.go('invoice'),
        }));
        const years = [];
        rows.forEach(r => {
          const g = years.find(y => y.year === r.year);
          if (g) g.items.push(r); else years.push({ year: r.year, items: [r] });
        });
        return years;
      })(),
      // ---- notificaciones ----
      notifTabs: ['General', 'SMS'], notifTab: s.notifTab,
      setNotifTab: i => self.setState({ notifTab: i, notifSelected: [] }),
      isSmsTab: s.notifTab === 1, smsPhone: NOT.telefono,
      notifFilterOptions: [['all', 'All'], ['unread', 'Unread'], ['read', 'Read']].map(([value, label]) => ({ value, label })),
      notifFilter: s.notifFilter, setNotifFilter: v => self.setState({ notifFilter: v || 'all' }),
      notifs, hasNotifs: notifs.length > 0, notifsEmpty: notifs.length === 0,
      notifRefreshing: s.notifRefreshing,
      notifEmptyTitle: s.notifTab === 1 ? 'No messages yet' : 'All clear for now!',
      notifEmptyBody: s.notifTab === 1
        ? 'Your local number receives SMS while your Unlimited Plan is active.'
        : "You'll see updates about your eSIMs, orders and offers here.",
      notifEmptyArt: 'empty-box',
      notifSelectMode: s.notifSelect,
      selectAllLabel: s.notifSelect ? 'Cancel' : 'Select all',
      toggleNotifSelect: () => self.setState(x => (x.notifSelect
        ? { notifSelect: false, notifSelected: [] }
        : { notifSelect: true, notifSelected: visibles.map(n => n.id) })),
      markNotifsRead: () => {
        const ids = s.notifSelected;
        self.setState(x => ({ notifRead: x.notifRead.concat(ids.filter(i => x.notifRead.indexOf(i) === -1)), notifSelect: false, notifSelected: [] }));
        flash(ids.length === 1 ? '1 notification marked as read' : ids.length + ' notifications marked as read');
      },
      deleteNotifs: () => {
        const ids = s.notifSelected;
        self.setState(x => ({ notifDeleted: x.notifDeleted.concat(ids), notifSelect: false, notifSelected: [] }));
        flash(ids.length === 1 ? '1 notification deleted' : ids.length + ' notifications deleted');
      },
      // ---- historial de HolaCoins ----
      // ---- HolaCoins / Rewards ----
      // Sin sesión la app no sabe tu nombre: producción saluda «Hi, Traveler!».
      greeting: s.anon ? 'Hi, Traveler!' : 'Hi, ' + (USR.nombre || '') + '!',
      // Lavado de HolaCoins: nivel (plata, banda de 377) con sesión · roaming a toda altura sin ella.
      coinsWash: s.anon ? 'var(--gradient-roaming)' : 'var(--gradient-silver)',
      coinsWashSize: s.anon ? '100% 100%' : '100% 377px',
      coinsBalance: USR.holaCoins || 0,
      tier: USR.nivel || 'Silver',
      tierImg: 'assets/tier-' + (USR.nivel || 'Silver').toLowerCase() + '.png',
      tierBg: "width:56px;height:56px;flex:0 0 auto;background:url('assets/tier-" + (USR.nivel || 'Silver').toLowerCase() + ".png') center/contain no-repeat",
      tierPoints: (USR.puntosNivel || 0) + ' / ' + (USR.puntosNivelSiguiente || 350) + ' Level Points',
      tierBarStyle: 'height:100%;border-radius:999px;background:var(--color-neutrals-600);width:' +
        Math.min(100, Math.round(((USR.puntosNivel || 0) / (USR.puntosNivelSiguiente || 350)) * 100)) + '%',
      referralLink: USR.enlaceReferido || '',
      referralReward: USR.recompensaReferido || 500,
      friendDiscount: USR.descuentoAmigo || '5%',
      coinActions: [
        { icon: 'toll', label: 'Earn', open: e => self.scrollToSection(e, 'earn') },
        { icon: 'sell', label: 'Redeem', open: e => self.scrollToSection(e, 'redeem') },
        { icon: 'percent', label: 'Benefits', open: e => self.scrollToSection(e, 'benefits') },
      ],
      earnTiles: [
        { label: 'Cashback', img: 'assets/refund.png', open: () => self.setState({ showCashback: true }),
          imgStyle: "width:56px;height:56px;background:url('assets/refund.png') center/contain no-repeat",
          tileStyle: 'width:80px;height:80px;border-radius:16px;background:var(--color-baby-blue-200);display:flex;align-items:center;justify-content:center' },
        { label: 'Refer friends', img: 'assets/refer-friends.png', open: () => self.go('referral'),
          imgStyle: "width:56px;height:56px;background:url('assets/refer-friends.png') center/contain no-repeat",
          tileStyle: 'width:80px;height:80px;border-radius:16px;background:var(--color-green-100);display:flex;align-items:center;justify-content:center' },
      ],
      // Los dos beneficios son de partners: la tarjeta abre su hoja, no una web.
      benefitTiles: Object.keys(self.BENEFITS).map(k => {
        const b = self.BENEFITS[k];
        return {
          label: b.label, tag: b.tag,
          logoStyle: "width:44px;height:44px;background:url('" + b.logo + "') center/contain no-repeat",
          open: () => self.setState({ benefit: k }),
        };
      }),
      showBenefit: !!s.benefit,
      closeBenefit: () => self.setState({ benefit: null }),
      benefitBrand: benefit.brand || '', benefitLabel: benefit.label || '', benefitTag: benefit.tag || '',
      benefitTitle: benefit.title || '', benefitBody1: benefit.body1 || '', benefitBody2: benefit.body2 || '',
      benefitCta: benefit.cta || '',
      benefitLogoStyle: "width:36px;height:36px;flex:0 0 auto;background:url('" + (benefit.logo || '') + "') center/contain no-repeat",
      benefitGo: () => { const t = benefit.brand; self.setState({ benefit: null }); self.openWeb(t); },
      // «About levels» no es una web: es la sección Levels de las FAQs de recompensas.
      openLevels: () => { self.setState({ faqFilter: 'Levels' }); self.go('rewardsFaq'); },
      openRewardsFaq: () => self.go('rewardsFaq'),
      openDiscounts: () => self.go('discounts'),
      // Tooltips: uno cada vez; el segundo toque en el mismo icono lo cierra.
      showCoinsTip: s.tip === 'coins', showLpTip: s.tip === 'lp',
      toggleCoinsTip: () => self.setState(x => ({ tip: x.tip === 'coins' ? null : 'coins' })),
      toggleLpTip: () => self.setState(x => ({ tip: x.tip === 'lp' ? null : 'lp' })),
      // Cashback: el porcentaje sale del nivel actual; la hoja muestra los siguientes.
      showCashback: s.showCashback,
      closeCashback: () => self.setState({ showCashback: false }),
      cashbackBuy: () => { self.setState({ showCashback: false }); self.go('search'); },
      cashbackPct: (self.CASHBACK[USR.nivel] || '5%'),
      cashbackTiers: Object.keys(self.CASHBACK).filter(n => n !== (USR.nivel || 'Silver')).map(n => ({
        name: n, pct: self.CASHBACK[n],
        badgeStyle: "width:38px;height:38px;flex:0 0 auto;background:url('assets/tier-" + n.toLowerCase() + ".png') center/contain no-repeat",
      })),
      // FAQs
      faqChips: ['All'].concat(FAQ.map(g => g.grupo)).map(label => ({
        label, active: s.faqFilter === label,
        pick: () => self.setState({ faqFilter: label }),
        style: 'display:flex;align-items:center;gap:6px;flex:0 0 auto;height:40px;padding:0 18px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-subhead-mobile);white-space:nowrap;background:' +
          (s.faqFilter === label ? 'var(--bg-inverse)' : 'var(--bg-primary)') + ';color:' + (s.faqFilter === label ? 'var(--text-onaction)' : 'var(--text-primary)') +
          ';border:1px solid ' + (s.faqFilter === label ? 'var(--bg-inverse)' : 'var(--border-subtle)'),
      })),
      faqGroups: FAQ.filter(g => s.faqFilter === 'All' || s.faqFilter === g.grupo).map(g => ({
        title: g.grupo,
        items: g.items.map(it => {
          const id = g.grupo + '|' + it.q;
          const open = s.faqOpen.indexOf(id) !== -1;
          return {
            q: it.q, open,
            chevStyle: 'font-size:var(--text-title2-mobile);color:var(--icon-secondary);transition:transform .2s var(--ease-standard);transform:rotate(' + (open ? '180deg' : '0deg') + ')',
            toggle: () => self.setState(x => ({ faqOpen: x.faqOpen.indexOf(id) !== -1 ? x.faqOpen.filter(v => v !== id) : x.faqOpen.concat(id) })),
            blocks: !open ? [] : it.bloques.map(b => ({
              isP: !!b.p, parts: self.faqParts(b.p),
              isList: !!b.lista, items: (b.lista || []).map((t, i) => ({ n: i + 1, parts: self.faqParts(t) })),
              isTiers: !!b.niveles,
              tiers: (b.niveles || []).map(t => ({
                level: t.nivel, name: t.nombre,
                headStyle: 'display:flex;align-items:center;gap:14px;padding:14px 16px;background:' + (self.TIER_BG[t.nombre] || 'var(--bg-secondary)'),
                badgeStyle: "width:48px;height:48px;flex:0 0 auto;background:url('assets/tier-" + t.nombre.toLowerCase() + ".png') center/contain no-repeat",
                hasBullets: !!t.bullets, bullets: (t.bullets || []).map(x => ({ icon: x.icono, strong: x.fuerte, rest: x.resto })),
                hasNote: !!t.nota, noteParts: self.faqParts(t.nota),
              })),
              isLink: !!b.enlace, label: b.enlace || '',
              go: () => { if (b.destino) self.go(b.destino); },
            })),
          };
        }),
      })),
      coinMonths, coinsHasRows: !s.coinsEmpty && !s.coinsLoading && coinMonths.length > 0,
      coinsEmpty: s.coinsEmpty && !s.coinsLoading, coinsLoading: s.coinsLoading,
      coinsSkeleton: [1, 2, 3, 4, 5, 6],
      coinsMore: !s.coinsEmpty && s.coinsPage < MOV.meses.length,
      loadMoreCoins: () => self.setState(x => ({ coinsPage: x.coinsPage + 1 })),
      // ---- Personal information ----
      // El formulario arranca con el fixture y «Save changes» inactivo: el gate es que algo
      // haya cambiado, no que los campos tengan valor.
      piName: (s.pi && 'nombre' in s.pi) ? s.pi.nombre : (USR.nombre || ''),
      piLast: (s.pi && 'apellido' in s.pi) ? s.pi.apellido : (USR.apellido || ''),
      piEmail: USR.email || '',
      piCountry: (s.pi && 'pais' in s.pi) ? s.pi.pais : (USR.pais || ''),
      piAddress: (s.pi && 'direccion' in s.pi) ? s.pi.direccion : (USR.direccion || ''),
      piCity: (s.pi && 'ciudad' in s.pi) ? s.pi.ciudad : (USR.ciudad || ''),
      piZip: (s.pi && 'codigoPostal' in s.pi) ? s.pi.codigoPostal : (USR.codigoPostal || ''),
      piPhone: (s.pi && 'telefono' in s.pi) ? s.pi.telefono : (USR.telefono || ''),
      piClean: !s.pi,
      setPiName: v => self.setPi('nombre', v),
      setPiLast: v => self.setPi('apellido', v),
      setPiAddress: v => self.setPi('direccion', v),
      setPiCity: v => self.setPi('ciudad', v),
      setPiZip: v => self.setPi('codigoPostal', v),
      setPiPhone: v => self.setPi('telefono', v),
      savePersonal: () => { if (self.state.pi) self.setState({ pi: null, toast: { msg: 'Your changes were saved', tone: 'success' } }); },

      // ---- pago ----
      // Sin sesión el checkout es el de invitado, con o sin el escenario `invitado`.
      isGuest: s.guest || s.anon, isLoggedIn: !(s.guest || s.anon),
      // K2 · saldo de HolaCoins en el checkout. El toggle cambia de estado; cuánto
      // descuenta NO se inventa hasta que la duda 2 esté cerrada.
      coins: USR.holaCoins || 0,
      useCoins: s.useCoins,
      coinsDiscLabel: self.money(coinsDisc),
      coinsDiscPct: '-' + (subtotalConCodigo ? Math.round((coinsDisc / subtotalConCodigo) * 100) : 0) + '%',
      // ---- código de descuento (propuesta duda 33: 5% del referido) ----
      codeDiscLabel: self.money(codDisc),
      codeDiscPct: '-' + codPct + '%',
      subtotalLabel: self.money(subtotal),
      toggleUseCoins: () => self.setState(x => ({ useCoins: !x.useCoins })),
      buyerName: (s.guest || s.anon) ? (s.gf.nombre || '') : (USR.nombre || ''),
      buyerLastName: (s.guest || s.anon) ? (s.gf.apellido || '') : (USR.apellido || ''),
      buyerEmail: (s.guest || s.anon) ? (s.gf.email || '') : (USR.email || ''),
      buyerEmail2: (s.guest || s.anon) ? (s.gf.email2 || '') : (USR.email || ''),
      buyerCountry: (s.guest || s.anon) ? (s.gf.pais || '') : (USR.pais || ''),
      buyerCountryCode: USR.paisCodigo || 'ES',
      buyerDial: USR.telefonoPrefijo || '+34',
      buyerPhone: (s.guest || s.anon) ? (s.gf.telefono || '') : (USR.telefono || ''),
      setGuestName: v => self.setGf('nombre', v),
      setGuestLast: v => self.setGf('apellido', v),
      setGuestEmail: v => self.setGf('email', v),
      setGuestEmail2: v => self.setGf('email2', v),
      setGuestPhone: v => self.setGf('telefono', v),
      // ---- SESIÓN (capturas 29-jul-2026) --------------------------------------
      // Reglas de negocio para el handoff:
      //  · Sin sesión la app es navegable y comprable: sólo se cierran Purchases,
      //    HolaCoins y los datos personales del perfil.
      //  · El login es por EMAIL DE COMPRA + código de 5 dígitos. No hay contraseña,
      //    así que tampoco hay «recuperar contraseña».
      //  · Apple y Google los resuelve el sistema; la app sólo lanza la hoja de iOS.
      //  · Tras verificar se vuelve a la pantalla desde la que se pidió el login.
      isAnon: s.anon, isSignedIn: !s.anon,
      openLogin: () => self.setState({ authEmail: '', otp: '' }, () => self.go('login')),
      authEmailValue: s.authEmail,
      setAuthEmail: v => self.setState({ authEmail: typeof v === 'string' ? v : (v && v.target ? v.target.value : '') }),
      authInvalid: !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.authEmail || ''),
      authContinue: () => { if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.authEmail || '')) { self.setState({ otp: '', otpTimer: 120 }); self.go('otp'); } },
      openGoogleSheet: () => self.setState({ googleSheet: true }),
      closeGoogleSheet: () => self.setState({ googleSheet: false }),
      showGoogleSheet: s.googleSheet,
      // M02 · Apple/Google: tras autenticar, se entra logueado a Home y se pide el
      // consentimiento de marketing (los sociales no ven el opt-in del alta por email).
      // Producción: comportamiento sin tocar (signIn directo).
      googleContinue: () => { self.setState({ googleSheet: false }); if (feat.M02_guest_account) { self.signIn('home'); self.setState({ suConsent: true }); } else self.signIn(); },
      appleLogin: () => { if (feat.M02_guest_account) { self.signIn('home'); self.setState({ suConsent: true }); } else self.signIn(); },
      // M02 · sheets nativos del proveedor (Figma SB-10339). Continue/elegir cuenta → Home + consentimiento.
      openAppleSheet: () => self.setState({ appleSheet: true }),
      closeAppleSheet: () => self.setState({ appleSheet: false }),
      showAppleSheet: !!s.appleSheet && !!feat.M02_guest_account,
      appleShareEmail: s.appleHide !== true,
      appleHideEmail: s.appleHide === true,
      pickAppleShare: () => self.setState({ appleHide: false }),
      pickAppleHide: () => self.setState({ appleHide: true }),
      appleContinue: () => { self.setState({ appleSheet: false }); self.signIn('home'); self.setState({ suConsent: true }); },
      openGoogleChooser: () => self.setState({ googleChooser: true }),
      closeGoogleChooser: () => self.setState({ googleChooser: false }),
      showGoogleChooser: !!s.googleChooser && !!feat.M02_guest_account,
      googleChoose: () => { self.setState({ googleChooser: false }); self.signIn('home'); self.setState({ suConsent: true }); },
      showConsent: !!s.suConsent && !!feat.M02_guest_account,
      consentGet: () => self.setState({ suConsent: false, suOffers: true }),
      consentDismiss: () => self.setState({ suConsent: false }),
      otpEmail: s.authEmail || (USR.email || ''),
      otpValue: s.otp,
      otpBoxes: [0, 1, 2, 3, 4].map(i => ({
        char: (s.otp || '')[i] || '',
        style: 'width:58px;height:70px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:var(--text-title2-mobile);font-family:var(--font-sans);' +
          'border:' + ((s.otp || '').length === i ? '2px solid var(--text-primary)' : '1px solid var(--border-subtle)') +
          ';color:' + ((s.otp || '')[i] ? 'var(--text-primary)' : 'var(--text-secondary)'),
      })),
      setOtp: e => {
        const v = String((e && e.target ? e.target.value : e) || '').replace(/\D/g, '').slice(0, 5);
        self.setState({ otp: v });
        // M02 · Guest account creation: 12345 = la cuenta existe (login); cualquier otro
        // código de 5 dígitos = no existe → alta (new user flow). En Producción, cualquier
        // código inicia sesión (comportamiento sin tocar).
        if (v.length === 5) window.setTimeout(() => {
          if (feat.M02_guest_account && v !== '12345') self.go('signup');
          else if (feat.M02_guest_account) self.signIn('home');
          else self.signIn();
        }, 450);
      },
      otpTimerLabel: s.otpTimer > 0 ? '0' + Math.floor(s.otpTimer / 60) + ':' + String(s.otpTimer % 60).padStart(2, '0') : '00:00',
      otpCanResend: s.otpTimer === 0,
      otpResendStyle: 'background:none;border:none;padding:0;font-family:var(--font-sans);font-size:var(--text-callout-mobile);text-decoration:underline;text-underline-offset:3px;' +
        (s.otpTimer === 0 ? 'color:var(--text-primary);cursor:pointer' : 'color:var(--text-disabled);cursor:default'),
      resendOtp: () => { if (s.otpTimer === 0) { self.setState({ otpTimer: 120, otp: '' }); flash('We sent you a new code'); } },
      // ---- M02 · Sign Up (new user flow) · [SB-10339] -------------------------
      suName: s.suName || '', suLast: s.suLast || '', suCountry: s.suCountry || '',
      suPhoneCode: s.suPhoneCode || '', suPhone: s.suPhone || '',
      suEmail: s.authEmail || (USR.email || ''),
      suOffers: s.suOffers !== false,
      suOffersOff: s.suOffers === false,
      setSuName: v => self.setState({ suName: typeof v === 'string' ? v : (v && v.target ? v.target.value : '') }),
      setSuLast: v => self.setState({ suLast: typeof v === 'string' ? v : (v && v.target ? v.target.value : '') }),
      setSuCountry: v => self.setState({ suCountry: typeof v === 'string' ? v : (v && v.target ? v.target.value : '') }),
      setSuPhoneCode: v => self.setState({ suPhoneCode: typeof v === 'string' ? v : (v && v.target ? v.target.value : '') }),
      setSuPhone: v => self.setState({ suPhone: typeof v === 'string' ? v : (v && v.target ? v.target.value : '') }),
      toggleSuOffers: () => self.setState(x => ({ suOffers: x.suOffers === false ? true : false })),
      exploreGuest: () => self.goTab('home'),
      suErrName: !!s.suSubmitted && !(s.suName || '').trim(),
      suErrLast: !!s.suSubmitted && !(s.suLast || '').trim(),
      suErrCountry: !!s.suSubmitted && !(s.suCountry || '').trim(),
      suErrCode: !!s.suSubmitted && !(s.suPhoneCode || '').trim(),
      suErrPhone: !!s.suSubmitted && !(s.suPhone || '').trim(),
      createAccount: () => {
        const ok = (s.suName || '').trim() && (s.suLast || '').trim() && (s.suCountry || '').trim()
          && (s.suPhoneCode || '').trim() && (s.suPhone || '').trim();
        if (!ok) { self.setState({ suSubmitted: true }); return; }
        /* Una cuenta RECÉN CREADA no tiene compras (18-sep): el fixture describe a un usuario
         * con historia, y arrastrarlo aquí dejaba a alguien que acaba de darse de alta con
         * pedidos, eSIM instalada y plan de otro. Lo que ÉL haya comprado como invitado
         * (`orders`) sí se queda: es suyo y manda sobre el estado vacío. */
        self.setState({
          suSubmitted: false,
          purchasesEmpty: true, noTrips: true, noPlan: true, planBought: false,
          ezInstalled: [], ezDaysUsed: 0, planEsimInstalled: false,
          reInstalled: false, reActive: -1, reDaysUsed: 0, reTripDays: {}, reSpent: false,
          ao: false, aoPct: 0,
        });
        self.signIn('home');
      },
      askLogout: () => self.setState({ showLogout: true }),
      showLogout: s.showLogout,
      cancelLogout: () => self.setState({ showLogout: false }),
      // Confirmar cierra sesión y devuelve a Home sin sesión: es la pantalla que sobrevive.
      // `estado` pasa a 'sin-sesion' para que el selector del controlador no siga
      // anunciando un escenario con sesión que ya no es cierto.
      confirmLogout: () => self.setState({
        showLogout: false, anon: true, screen: 'home', tab: 'home', stack: [],
        estado: 'sin-sesion', pi: null, authEmail: '', otp: '',
      }),

      // ---- IDIOMA (pantalla propia; la moneda usa la hoja compartida) ----------
      langLabel: s.lang,
      settingsLangValue: s.lang,
      openLanguage: () => self.go('language'),
      langTabPopular: s.langTab !== 'other',
      showPopularLang: () => self.setState({ langTab: 'popular' }),
      showOtherLang: () => self.setState({ langTab: 'other' }),
      langTabPopularStyle: self.curTabStyle(s.langTab !== 'other'),
      langTabOtherStyle: self.curTabStyle(s.langTab === 'other'),
      langList: (self.LANGS[s.langTab === 'other' ? 'other' : 'popular'] || []).map(([native, en, code]) => ({
        native, en, flag: self.flag(code),
        pick: () => { self.setState({ lang: en }); self.back(); flash('Language changed to ' + en); },
      })),

      // ---- ONBOARDING (capturas 29-jul) ---------------------------------------
      // Reglas de negocio para el handoff:
      //  · El onboarding es lo ÚNICO que se ve antes de decidir: la bienvenida ofrece las dos
      //    puertas — «I already have an eSIM» (login) y «Buy an eSIM» (búsqueda) — y el
      //    carrusel de 4 pasos es SALTABLE desde el primero.
      //  · El idioma se elige aquí, antes de todo, con la misma hoja que Settings.
      //  · Los dos permisos (rastreo y notificaciones) los pide iOS; la app sólo prepara el
      //    terreno con su propia pantalla antes de disparar el diálogo del sistema.
      //  · Terminar el onboarding deja la app SIN SESIÓN: comprar no exige cuenta.
      isOnboarding: s.screen === 'onboarding',
      obWelcome: s.obStep === 'welcome',
      obCarousel: typeof s.obStep === 'number',
      obImprove: s.obStep === 'improve',
      obNotify: s.obStep === 'notify',
      obLangLabel: s.lang === 'English' ? 'English' : s.lang,
      openObLang: () => self.setState({ obLangSheet: true }),
      closeObLang: () => self.setState({ obLangSheet: false, obTracking: false }),
      obLangSheet: s.obLangSheet,
      obTracking: s.obTracking,
      // iOS pide el permiso de rastreo encima de la hoja: la app no lo controla.
      obTrackAllow: () => self.setState({ obTracking: false }),
      obTrackDeny: () => self.setState({ obTracking: false }),
      obSlides: self.obSlides().map(x => ({ ...x, active: s.obStep === x.n })),
      obSlide: self.obSlides()[(typeof s.obStep === 'number' ? s.obStep : 1) - 1] || self.obSlides()[0],
      // El arte va como background y no como <img src>: un hueco sin resolver en `src`
      // dispara una petici\u00f3n al literal `{{ }}` durante el streaming (error de consola).
      obArtStyle: (() => { const sl = (self.obSlides()[(typeof s.obStep === 'number' ? s.obStep : 1) - 1] || self.obSlides()[0]); return 'background-image:url(\'' + sl.art + '\')' + (sl.flip ? ';transform:scaleX(-1)' : ''); })(),
      // Gesto: arrastre y trackpad horizontal, adelante y atrás (30-jul). «Next» se queda
      // porque el gesto no se anuncia; hacia atrás en el paso 1 vuelve a la bienvenida.
      obDragStyle: s.obDx ? 'transform:translateX(' + s.obDx + 'px);opacity:' + Math.max(0.45, 1 - Math.abs(s.obDx) / 320) : 'transition:transform .2s var(--ease-standard)',
      obDragStart: e => { self._obX = e.clientX; self._obDrag = true; },
      obDragMove: e => {
        if (!self._obDrag) return;
        const dx = e.clientX - self._obX;
        if (Math.abs(dx) > 2) self.setState({ obDx: dx });
      },
      obDragEnd: () => {
        if (!self._obDrag) return;
        self._obDrag = false;
        const dx = self.state.obDx || 0;
        self.setState({ obDx: 0 });
        if (dx <= -56) self.obGo(1);
        else if (dx >= 56) self.obGo(-1);
      },
      obWheel: e => {
        // Trackpad: dos dedos en horizontal. Un gesto = un paso (candado de 420 ms).
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        self._obAcc = (self._obAcc || 0) + e.deltaX;
        if (self._obLock || Math.abs(self._obAcc) < 42) return;
        const dir = self._obAcc > 0 ? 1 : -1;
        self._obAcc = 0; self._obLock = true;
        window.setTimeout(() => { self._obLock = false; }, 420);
        self.obGo(dir);
      },
      obDots: [1, 2, 3, 4].map(n => ({
        style: 'height:4px;border-radius:999px;width:26px;background:' +
          (n <= self.obIndex() ? 'var(--text-primary)' : 'var(--border-neutral)'),
      })),
      obStart: () => self.setState({ obStep: 1, obDx: 0 }),
      obNext: () => self.obGo(1),
      obSkip: () => self.setState({ obStep: 'improve', obDx: 0 }),
      obToLogin: () => { self.setState({ anon: true, obStep: 'welcome' }); self.go('login'); },
      // Ubicación: la misma lista de países, aquí CON buscador (así está en la captura).
      obCountry: s.obCountry,
      obCountryFlag: (() => {
        const p = ((self.data() || {}).paises || []).find(x => x[0] === s.obCountry);
        return self.flag(p ? p[1] : 'PA');
      })(),
      openObLoc: () => self.setState({ obLocSheet: true, obLocQuery: '' }),
      closeObLoc: () => self.setState({ obLocSheet: false }),
      obLocSheet: s.obLocSheet,
      obLocQuery: s.obLocQuery,
      setObLocQuery: v => self.setState({ obLocQuery: typeof v === 'string' ? v : '' }),
      obLocList: ((self.data() || {}).paises || [])
        .filter(p => !s.obLocQuery || p[0].toLowerCase().includes(String(s.obLocQuery).toLowerCase()))
        .slice(0, 60)
        .map(p => ({
          name: p[0], flag: self.flag(p[1]),
          pick: () => self.setState({ obCountry: p[0], obLocSheet: false }),
        })),
      // «Use this device's location» lo resuelve iOS; aquí sólo se declara el resultado.
      obUseDeviceLoc: () => { self.setState({ obCountry: 'Panama', obLocSheet: false }); flash('Location detected: Panama'); },
      obToNotify: () => self.setState({ obStep: 'notify' }),
      // Nuestra pantalla no concede el permiso: dispara el diálogo de iOS, que es el que decide.
      obAskNotif: () => self.setState({ obSysNotif: true }),
      obSysNotif: s.obSysNotif,
      obNotifAllow: () => self.finishOnboarding(),
      obNotifDeny: () => self.finishOnboarding(),
      obNotifLater: () => self.finishOnboarding(),

      // ---- PURCHASES VACÍO CON SESIÓN ----------------------------------------
      // Producción no ofrece «Log in» aquí (ya hay sesión) ni repite el título: sólo explica
      // que la información llegará con la primera compra y abre la búsqueda.
      /* `propios` (viajes comprados) y `planBought` (plan comprado) mandan sobre el estado
       * vacío por igual: comprar un plan es comprar. Sin `planBought` aquí, Home pintaba el
       * plan recién comprado y Purchases seguía en «You don't have any purchases yet» — las
       * dos pantallas contradiciéndose otra vez (medido el 09-sep). */
      purchasesEmpty: !s.anon && s.purchasesEmpty && !propios.length && !s.planBought,
      purchasesHasSignedIn: !s.anon && (!s.purchasesEmpty || propios.length > 0 || !!s.planBought)
        && !(ahTabsOn && s.ahTab === 'extras'),
      // Las tres banderas del botón «Explore destinations» (producción usa un FlagStack)
      exploreFlags: ['US', 'MX', 'ES'],

      // ---- ERRORES DE SISTEMA TRANSVERSALES -----------------------------------
      // Usan el ErrorState del DS (kind connection/system): no se dibuja nada nuevo.
      // Son interrupciones, así que tapan la pantalla entera y no llevan nav.
      sysErrorOn: !!s.sysError,
      sysErrorKind: s.sysError === 'offline' ? 'connection' : 'system',
      sysErrorTitle: {
        offline: 'No internet connection',
        session: 'Your session expired',
        maintenance: "We'll be right back",
        outdated: 'Update the app to continue',
      }[s.sysError] || '',
      sysErrorBody: {
        offline: "Check your connection and try again. You can still see your installed eSIMs, but buying and installing need internet.",
        session: 'For your security we signed you out. Log in again to manage your eSIMs.',
        maintenance: "We're doing scheduled maintenance. Your active eSIMs keep working while we finish.",
        outdated: 'This version is no longer supported. Update from the App Store to keep buying and installing eSIMs.',
      }[s.sysError] || '',
      sysErrorCta: {
        offline: 'Try again', session: 'Log in', maintenance: 'Try again', outdated: 'Go to the App Store',
      }[s.sysError] || '',
      sysErrorAction: () => {
        const k = s.sysError;
        self.setState({ sysError: '' });
        if (k === 'session') { self.setState({ anon: true }); self.go('login'); }
        else flash(k === 'outdated' ? 'The App Store is a system app' : 'Reconnected');
      },

      // ---- BAJA DE CUENTA (capturas 29-jul) -----------------------------------
      // Reglas de negocio para el handoff:
      //  · Son DOS confirmaciones: la pantalla y, encima, el diálogo final. Borrar una
      //    cuenta no se hace de un solo toque.
      //  · Si el usuario tiene eSIMs vivas, la pantalla las lista antes del aviso legal:
      //    es lo que pierde, y va arriba, no en letra pequeña.
      //  · Producción no borra en el acto: manda un email con los siguientes pasos.
      //  · Al confirmar, el CTA del diálogo se queda en espera (no se puede pulsar dos veces).
      //  · «Got it» cierra sesión: la cuenta ya no existe, así que la app vuelve a Home sin sesión.
      isDeleteAccount: s.screen === 'deleteAccount',
      isAccountDeleted: s.screen === 'accountDeleted',
      openDeleteAccount: () => self.setState({ delConfirm: false, delBusy: false }, () => self.go('deleteAccount')),
      delEsims: (purchases || []).map(p => ({ name: p.name, sub: p.sub, isRegion: p.isRegion, isCountry: p.isCountry, region: p.region, src: p.src })),
      delHasEsims: !!(purchases || []).length,
      askDeleteAccount: () => self.setState({ delConfirm: true }),
      delConfirm: s.delConfirm, delBusy: s.delBusy, delIdle: !s.delBusy,
      cancelDelete: () => self.setState({ delConfirm: false, delBusy: false }),
      confirmDelete: () => {
        if (s.delBusy) return;
        self.setState({ delBusy: true });
        window.setTimeout(() => {
          self.setState({ delConfirm: false, delBusy: false, screen: 'accountDeleted', stack: [] });
          self.scrollTop();
        }, 1800);
      },
      // La cuenta ya no existe: se sale a Home sin sesión, no al perfil.
      deletedDone: () => self.setState({
        anon: true, screen: 'home', tab: 'home', stack: [], estado: 'sin-sesion',
        pi: null, authEmail: '', otp: '',
      }),

      // ---- HOJA DE PAÍSES (captura 29-jul) ------------------------------------
      // Producción abre la lista COMPLETA, con bandera redonda y prefijo, sin buscador
      // y sin destacados. `countryPicker` guarda qué campo la abrió, así la misma hoja
      // sirve a Billing Address, al país del invitado y al de la factura.
      // Regla de negocio: elegir cierra la hoja y no toca el prefijo del teléfono ya
      // escrito — son dos campos distintos aunque compartan lista.
      showCountryPicker: !!s.countryPicker,
      openCountryPicker: () => self.setState({ countryPicker: 'billing' }),
      openCountryPickerGuest: () => self.setState({ countryPicker: 'guest' }),
      openCountryPickerInvoice: () => self.setState({ countryPicker: 'invoice' }),
      closeCountryPicker: () => self.setState({ countryPicker: '' }),
      countryList: ((self.data() || {}).paises || []).map(p => {
        const actual = (s.pi && 'pais' in s.pi) ? s.pi.pais : (USR.pais || '');
        const sel = p[0] === (s.pais || actual);
        return {
          name: p[0], code: p[1], dial: p[2],
          label: p[0] + ' (' + p[2] + ')',
          flag: self.flag(p[1]),
          selected: sel,
          rowStyle: 'width:100%;display:flex;align-items:center;gap:16px;padding:16px 16px;background:' +
            (sel ? 'var(--bg-secondary)' : 'none') + ';border:none;cursor:pointer;text-align:left;font-family:var(--font-sans);font-size:var(--text-body-mobile)',
          pick: () => {
            const dest = s.countryPicker;
            self.setState(x => {
              const patch = { countryPicker: '', pais: p[0] };
              if (dest === 'guest') patch.gf = { ...x.gf, pais: p[0] };
              if (dest === 'invoice') patch.inv = { ...x.inv, pais: p[0] };
              if (dest === 'billing') patch.pi = { ...(x.pi || {}), pais: p[0] };
              return patch;
            });
          },
        };
      }),

      // ---- ORDER SUMMARY: recibo, factura y cancelación -----------------------
      // Sin conexión ninguna de las tres se puede completar: el CTA queda inactivo y
      // se muestra el aviso de fuera de línea (regla para el handoff).
      receiptBusy: s.receiptBusy, receiptIdle: !s.receiptBusy,
      // `trailing` de ListRow admite nombre de icono o nodo (F23): la fila de descarga usa el
      // nombre en reposo y el Spinner del DS mientras descarga. Es adorno de cola, no maquetación.
      receiptTrailing: s.receiptBusy
        ? ((window.VolareFernandaTest_adbad3 || {}).Spinner
            ? React.createElement(window.VolareFernandaTest_adbad3.Spinner, { size: 22 })
            : 'none')
        : 'download',
      downloadReceipt: () => {
        if (s.receiptBusy) return;
        self.setState({ receiptBusy: true });
        window.setTimeout(() => { self.setState({ receiptBusy: false }); flash('Receipt saved to Files'); }, 1600);
      },
      openInvoice: () => self.go('invoice'),
      // M02 · Cancelación de pedido y reembolso: un solo namespace para las cuatro
      // superficies del pedido (banner, hoja de estado, desglose, fila de la acción)
      // y para el flujo de tres pasos. Ver roadmap/M02-2026-09/features/cancel-order.js.
      cxl: cxlVals,
      invTaxId: (s.inv && s.inv.taxId) || '',
      setInvTaxId: v => self.setState(x => ({ inv: { ...x.inv, taxId: typeof v === 'string' ? v : '' } })),
      invBlocked: !((s.inv && s.inv.taxId) || '').trim(),
      invoiceSent: s.invoiceSent,
      sendInvoice: () => {
        if (!((s.inv && s.inv.taxId) || '').trim()) return;
        self.setState({ invoiceSent: true });
        flash('Invoice sent to ' + (USR.email || ''));
      },
      invoiceEmail: USR.email || '',

      // ---- eSIM en uso: días consumidos del viaje ----
      ezInUse: !!order && diasUsados(order) > 0,
      ezDaysUsed: order ? diasUsados(order) : s.ezDaysUsed,
      ezDaysTotal: order ? order.dias : 0,
      ezDaysLabel: (order ? diasUsados(order) : s.ezDaysUsed) + '/' + (order ? order.dias : 0) + ' days used',

      noop: () => {},
      // ---- pago: el resultado lo fija el controlador, y una compra con éxito CREA pedido ----
      payBlocked: !s.agree,
      payNow: runPayment,
      confirmOrder: runPayment,
      openPayMethods: () => { if (s.agree) self.setState({ showPayMethods: true }); },
      closePayMethods: () => self.setState({ showPayMethods: false }),
      showPayMethods: s.showPayMethods, payMethods,
      payMethodLabel: PAY.metodo ? PAY.metodo.etiqueta : '',
      payErr, retryPayment: () => self.go('checkout'),
      openTips: () => self.setState({ showTips: true }),
      processingNext: [
        { icon: 'sim_card_download', title: 'eSIM available soon', description: 'Your eSIM will be available once the payment validation is complete. This usually takes just a few minutes.' },
        { icon: 'menu_book', title: 'Learn while you wait', description: 'Check our useful tips on how to use your new eSIM.' },
      ],
      // ---- compartir el código de referidos: hoja del SISTEMA (iOS) ----
      // La app no elige el canal: abre la hoja y iOS pone contactos y destinos.
      showShareSheet: s.shareSheet,
      openShareSheet: () => self.setState({ shareSheet: true }),
      closeShareSheet: () => self.setState({ shareSheet: false }),
      shareItemTitle: 'Holafly referral code 0WPDFV9WC0NG',
      shareItemSub: 'holafly.com/r/0WPDFV9WC0NG',
      shareContacts: [
        { initials: 'MG', name: 'Marta', bg: '#F0A6B4' },
        { initials: 'JL', name: 'Julián', bg: '#9FC7E8' },
        { initials: 'AR', name: 'Ana', bg: '#B9D8B1' },
        { initials: 'DP', name: 'Diego', bg: '#E8CE96' },
      ],
      shareApps: [
        { icon: 'wifi_tethering', label: 'AirDrop', bg: '#0A84FF' },
        { icon: 'chat_bubble', label: 'Messages', bg: '#34C759' },
        { icon: 'mail', label: 'Mail', bg: '#0A84FF' },
        { icon: 'sticky_note_2', label: 'Notes', bg: '#FFD60A' },
        { icon: 'more_horiz', label: 'More', bg: '#8E8E93' },
      ],
      shareActions: ['Copy', 'Add to Reading List', 'Save to Files'],
      hasToast: !!s.toast, toastMsg: s.toast ? s.toast.msg : '', toastTone: s.toast ? s.toast.tone : 'success',
      ...self.toolVals(s),
      // shared modals
      showTips: s.showTips, closeTips: () => self.setState({ showTips: false }),
      tipsMore: () => { self.setState({ showTips: false }); self.openLink('installTips'); },
      webTitle: s.webTitle,
    };
  };
