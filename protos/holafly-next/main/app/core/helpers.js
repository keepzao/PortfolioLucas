// app/core/helpers.js — formatadores, moeda, calendário, catálogo e utilidades (Fase 2, extração verbatim)
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.helpers = HF.helpers || {};


// ============================================================
//  M01 · HERRAMIENTAS — copys y viñetas del flujo «[SB-7735] Adblocker / Virtual
//  location» (Agustina Goncalves, jun-2026). Ad blocker, Parental Control y Safe
//  Browsing son M01-vpn; Virtual location es M01-virtual-location.
// ============================================================
HF.helpers.TOOLS = {
    adblock: {
      label: 'Ad blocker', short: 'Ad blocker', icon: 'verified_user',
      body: 'Block ads and trackers for a faster, cleaner, and more private browsing. Keep in mind that some ad-reliant sites may not load correctly and may prompt you to turn off your blocker. If that happens, simply toggle it off with one tap.',
      bullets: [
        { pre: '', strong: 'Trackers blocked', post: ' before they collect your personal info.' },
        { pre: 'Pages load noticeably ', strong: 'faster', post: '.' },
        { pre: 'Battery lasts ', strong: 'longer', post: '.' },
        { pre: '', strong: 'No setup needed', post: ', works silently in the background.' },
      ],
    },
    parental: {
      label: 'Parental Control', short: 'Parental Control', icon: 'face',
      body: 'Protect your kids online at no extra cost. Enable this benefit, and travel with peace of mind knowing Holafly automatically blocks adult content on their connected devices.',
      bullets: [
        { pre: '', strong: 'Adult content blocked', post: ' before it appears.' },
        { pre: '', strong: 'SafeSearch', post: ' on all major engines.' },
        { pre: '', strong: 'YouTube Restricted Mode', post: ' locked.' },
        { pre: '', strong: 'No setup needed', post: ', works silently in the background.' },
      ],
    },
    safebrowse: {
      label: 'Safe Browsing', short: 'Safe Browser', icon: 'language',
      body: 'Malware and phishing sites are blocked before they reach you, so you can safely connect to unfamiliar networks, even public Wi-Fi. Turn on Safe Browsing at no extra cost.',
      bullets: [
        { pre: 'Malware and phishing ', strong: 'blocked while you browse', post: '.' },
        { pre: 'Safer browsing on ', strong: 'unfamiliar Wi-Fi', post: '.' },
        { pre: 'Phishing links in ', strong: 'bookings and confirmations', post: ' blocked before you click.' },
        { pre: '', strong: 'No setup needed', post: ', works silently in the background.' },
      ],
    },
    vlocation: {
      label: 'Virtual location', short: 'Virtual location', icon: 'location_on',
      body: 'Your browsing travels through a secure server in your selected country at no extra cost. Your speed remains the same, but the distance may result in slightly longer load times for pages and images. A brief wait for complete digital freedom.',
      bodyOn: 'Browse as if you were at home, or any other country you choose. Your connection goes through a secure server in that location. No extra fee. No restrictions. Just security.',
      bullets: [],
    },
  };

HF.helpers.VPN_TOOLS = ['adblock', 'parental', 'safebrowse'];


// Valores de las herramientas. Un solo modelo para las cuatro superficies donde
// aparecen: tarjeta de Home, tarjeta de Purchases, ficha de la eSIM / del plan y PDP.
HF.helpers.toolVals = function (self, s) {
    const on = k => !!(s.tools || {})[k];
    const T = self.TOOLS;
    const openSheet = k => () => self.setState({ toolSheet: k, toolSearch: '' });
    const setTool = (k, v) => {
      // Sin conexión el estado no cambia: es la rama «EVERYTHING IS OK? NO» del flujo.
      if (s.offline) { self.flashToast('Something went wrong. Please, check your connection and try again.', 'error'); return; }
      self.setState(x => ({ tools: { ...x.tools, [k]: v } }));
    };
    const card = k => ({
      label: T[k].label, icon: T[k].icon,
      tagTone: on(k) ? 'success' : 'neutral',
      tagText: on(k) ? 'Active' : 'Inactive',
      open: openSheet(k),
    });
    const chip = k => ({ label: T[k].short, tone: on(k) ? 'success' : 'neutral' });
    const sheetKey = ['adblock', 'parental', 'safebrowse'].indexOf(s.toolSheet) !== -1 ? s.toolSheet : '';
    const sheet = sheetKey ? T[sheetKey] : { label: '', icon: '', body: '', bullets: [] };
    const paises = (self.data() || {}).paises || [];
    const vlq = (s.toolSearch || '').toLowerCase();
    const vlCode = p => self.flag(p[1]);
    return {
      vpnCards: self.VPN_TOOLS.map(card),
      vpnChips: self.VPN_TOOLS.map(chip),
      // M02 · superficie de la eSIM reutilizable: las cuatro herramientas en UNA lista, en el
      // orden del Figma (Ad blocker · Virtual location · Parental control · Safe browsing).
      // Mismo modelo que las demás superficies: aquí sólo cambia el agrupamiento.
      esimToolCards: ['adblock', 'vlocation', 'parental', 'safebrowse'].map(card),
      esimToolChips: ['adblock', 'vlocation', 'parental', 'safebrowse'].map(k => ({
        label: T[k].label, icon: T[k].icon, on: on(k), off: !on(k),
      })),
      vlCard: card('vlocation'),
      vlChipTone: on('vlocation') ? 'success' : 'neutral',
      vlChipLabel: 'Virtual location',
      openVlSheet: openSheet('vlocation'),
      closeToolSheet: () => self.setState({ toolSheet: '' }),
      // La ficha del plan enseña herramientas cuando su eSIM ya está instalada y viva.
      toolsPlanOn: !!s.planEsimInstalled && !s.planCancelled && !s.planEnded,
      // DUDA: destino real de «Learn more» sin decidir; de momento va al FAQ de producción.
      toolLearnMore: () => { self.setState({ toolSheet: '' }); self.openLink('faq'); },

      // ---- hoja genérica de las tres herramientas de la VPN ----
      vpnSheetOn: !!sheetKey,
      toolSheetIcon: sheet.icon, toolSheetTitle: sheet.label,
      toolSheetBody: sheet.body, toolSheetBullets: sheet.bullets,
      toolSheetOn: on(sheetKey),
      toolSheetToggleLabel: (on(sheetKey) ? 'Turn Off ' : 'Turn On ') + (sheet.label || ''),
      toggleToolSheet: () => setTool(sheetKey, !on(sheetKey)),

      // ---- hoja de Virtual location ----
      vlSheetOn: s.toolSheet === 'vlocation',
      vlOn: on('vlocation'),
      vlBody: on('vlocation') ? T.vlocation.bodyOn : T.vlocation.body,
      vlCountry: s.vlCountry || '',
      vlCountrySrc: self.flag(((paises.find(p => p[0] === s.vlCountry) || [])[1]) || 'AL'),
      vlSearch: s.toolSearch || '',
      onVlSearch: v => self.setState({ toolSearch: typeof v === 'string' ? v : (v && v.target ? v.target.value : '') }),
      turnVlOff: () => setTool('vlocation', false),
      vlList: paises
        .filter(p => !vlq || p[0].toLowerCase().indexOf(vlq) !== -1)
        .slice(0, 60)
        .map(p => ({
          name: p[0], flag: vlCode(p),
          pick: () => {
            if (s.offline) { self.flashToast('Something went wrong. Please, check your connection and try again.', 'error'); return; }
            // Elegir país ACTIVA y CIERRA la hoja: el flujo devuelve a la pantalla de debajo
            // (en M02, «eSIM settings»), donde el tag pasa a Active. Reabrirla enseña el
            // país elegido arriba con su conmutador (referencia «Safety tools 2», sep-2026).
            self.setState(x => ({ vlCountry: p[0], tools: { ...x.tools, vlocation: true }, toolSheet: '', toolSearch: '' }));
          },
        })),
    };
  };


// Código de activación determinista: mismo ICCID → mismo código, distinto ICCID → otro.
HF.helpers.activationCode = function (self, iccid) {
    const src = String(iccid || '0');
    const abc = '0123456789ABCDEF';
    let h = 7;
    let out = '';
    for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) % 4294967291;
    for (let i = 0; i < 32; i++) { h = (h * 1103515245 + 12345) % 4294967291; out += abc[h % 16]; }
    return out;
  };


// Zona de cada país: es lo que hace lógico el upselling de la PDP (viendo Ireland,
// lo que sigue es Europe y World, no un plan al azar).
HF.helpers.COUNTRY_ZONE = {
    'Spain': 'Europe', 'United Kingdom': 'Europe', 'France': 'Europe', 'Italy': 'Europe',
    'Germany': 'Europe', 'Portugal': 'Europe', 'Greece': 'Europe', 'Netherlands': 'Europe',
    'Switzerland': 'Europe', 'Ireland': 'Europe', 'Croatia': 'Europe', 'Poland': 'Europe',
    'Iceland': 'Europe',
    'United States': 'North America', 'Canada': 'North America',
    'Mexico': 'Latin America & Caribbean', 'Colombia': 'Latin America & Caribbean',
    'Brazil': 'Latin America & Caribbean', 'Argentina': 'Latin America & Caribbean',
    'Chile': 'Latin America & Caribbean', 'Peru': 'Latin America & Caribbean',
    'Ecuador': 'Latin America & Caribbean', 'Uruguay': 'Latin America & Caribbean',
    'Panama': 'Central America', 'Costa Rica': 'Central America',
    'Dominican Republic': 'Caribbean',
  };


// Upselling coherente con lo que se está viendo: país → su región + World;
// región → World + otras regiones; World → las regiones canónicas.
HF.helpers.upsellFor = function (self, e) {
    if (!e) return [];
    const names = [];
    if (e.isCountry) {
      const z = self.COUNTRY_ZONE[e.name];
      if (z) names.push(z);
      names.push('World');
    } else if (e.type === 'global') {
      names.push('Europe', 'Latin America & Caribbean', 'North America');
    } else {
      names.push('World');
      ['Europe', 'Latin America & Caribbean', 'Central America', 'Caribbean', 'North America']
        .forEach(r => { if (r !== e.name && names.length < 3) names.push(r); });
    }
    return names.filter(n => n !== e.name);
  };


// El destino nunca es nulo: sin elección previa, el fixture canónico es Europe
// (coincide con las capturas de producción del 27-jul).
HF.helpers.destFor = function (self, key) {
    const all = self.allEntries();
    const norm = x => String(x).toLowerCase().replace(/[^a-z]/g, '');
    if (key) { const hit = all.find(e => norm(e.name) === norm(key)); if (hit) return hit; }
    return all.find(e => e.name === 'Europe') || all[0];
  };

HF.helpers.currentDest = function (self) { return self.state.dest || self.destFor(self.Q.get('dest')); };

HF.helpers.defaultDest = function (self) { return self.destFor(self.Q.get('dest')); };


HF.helpers.TODAY = new Date(2026, 6, 23);

// Arte oficial del DS: set de banderas SVG de Holafly (no twemoji).
HF.helpers.FLAG = 'ds/assets/flags/';


HF.helpers.flag = function (self, cc) { return self.FLAG + cc.toUpperCase() + '.svg'; };


// ============================================================
//  DATOS CANÓNICOS — holaflyData.js (cargado en <helmet>).
//  Nada de catálogo, precios ni identidad vive ya en esta clase.
// ============================================================
HF.helpers.data = function (self) { return (typeof window !== 'undefined' && window.HOLAFLY_DATA) || null; };


HF.helpers.cbg = function (self, url, zoom) { return `#fff url('${url}') center/${zoom} no-repeat`; };

// Marcas de región del DS (Destination/Regions). El DS prohíbe usar Flag para regiones.
// 'Latin America & Caribbean' ya tiene clave y arte propios en el set (DS, 28-jul).
HF.helpers.REGION_KEY = {
    'Europe': 'europe', 'Latin America & Caribbean': 'latin-america',
    'Central America': 'central-america', 'Caribbean': 'caribbean',
    'North America': 'north-america', 'World': 'global',
  };

HF.helpers.entry = function (self, d) {
    const isCountry = d.tipo === 'pais';
    const url = isCountry ? self.flag(d.codigo) : d.imagen;
    return {
      name: d.nombre,
      type: isCountry ? 'country' : (d.tipo === 'global' ? 'global' : 'regional'),
      flag: url, count: d.paises || 0,
      isCountry, isRegion: !isCountry, region: self.REGION_KEY[d.nombre] || '',
      bg: self.cbg(url, isCountry ? '150%' : 'cover'),
    };
  };

HF.helpers.allEntries = function (self) { const d = self.data(); return d ? d.destinos.map(x => self.entry(x)) : []; };

HF.helpers.destByName = function (self, n) { return self.allEntries().find(e => e.name === n) || null; };


// ---- precio ----
// v1.2 (PRECIOS-REALES.md): TOTAL literal de la tabla real POR DIVISA
// (holaflyPrecios.js, export Strapi 28-jul). Sin fórmula, sin tramos y SIN
// conversión: cambiar de divisa cambia de COLUMNA, nunca multiplica por tasa
// (reglas.monedaPrecioPorDivisa). Fuera de tabla → 0, que cae en
// «Price unavailable» + CTA inactivo (reglas.degradadoDesactivaCta).
HF.helpers.precios = function (self) { return (typeof window !== 'undefined' && window.HOLAFLY_PRECIOS) || null; };

HF.helpers.priceTable = function (self, dest) {
    const p = self.precios();
    const e = p && dest && p.tabla[dest.name];
    if (!e) return null;
    return e.precios[self.cur().code] || e.precios[p.monedaBase] || null;
  };

HF.helpers.tripTotal = function (self, dest, days) {
    const t = self.priceTable(dest);
    return (t && days >= 1 && days <= t.length) ? t[days - 1] : 0;
  };

// Máximo vendible POR DESTINO = longitud de su tabla (reglas.diasMaximosPorDestino),
// topado por el techo global reglas.diasMaximos.
HF.helpers.maxDaysFor = function (self, dest) {
    const techo = self.regla('diasMaximos', 90);
    const t = self.priceTable(dest);
    return t ? Math.min(techo, t.length) : techo;
  };

HF.helpers.hasDates = function (self) { return !!(self.state.calStart && self.state.calEnd); };

// Pluralización en un único sitio: nadie concatena ' days' por su cuenta.
HF.helpers.daysText = function (self, n) { return n + (n === 1 ? ' day' : ' days'); };

HF.helpers.daysCount = function (self) {
    if (self.state.calStart && self.state.calEnd) {
      return Math.round((self.pd(self.state.calEnd) - self.pd(self.state.calStart)) / 86400000) + 1;
    }
    return 1;
  };

HF.helpers.baseTotal = function (self) {
    const dest = self.currentDest();
    if (!dest || !self.hasDates()) return 0;
    const d = self.daysCount();
    return self.tripTotal(dest, d) * self.state.esims;
  };

// Divisas: el PRECIO DEL VIAJE es literal por divisa (holaflyPrecios). La tasa
// fija de holaflyData.divisas queda SÓLO para importes denominados en EUR —
// extras de partner y saldo HolaCoins (reglas.importesEurConTasaFija).
HF.helpers.CURRENCIES = [
    { code: 'EUR', symbol: '€', name: 'Euro', rate: 1, popular: true },
    { code: 'USD', symbol: '$', name: 'United States dollar', rate: 1.08, popular: true },
    { code: 'GBP', symbol: '£', name: 'Pound sterling', rate: 0.85, popular: true },
    { code: 'AUD', symbol: '$', name: 'Australian dollar', rate: 1.65, popular: true },
    { code: 'CAD', symbol: '$', name: 'Canadian dollar', rate: 1.48, popular: true },
    { code: 'JPY', symbol: '¥', name: 'Japanese yen', rate: 170, popular: true },
    { code: 'MXN', symbol: '$', name: 'Mexican peso', rate: 19.6 },
    { code: 'BRL', symbol: 'R$', name: 'Brazilian real', rate: 5.9 },
    { code: 'CHF', symbol: 'CHF ', name: 'Swiss franc', rate: 0.96 },
    { code: 'SEK', symbol: 'kr ', name: 'Swedish krona', rate: 11.4 },
    { code: 'COP', symbol: '$', name: 'Colombian peso', rate: 4300 },
    { code: 'AED', symbol: 'د.إ ', name: 'UAE dirham', rate: 3.97 },
  ];

// Duraciones de referencia para el calendario (no son planes precreados: el usuario
// elige el rango y el total sale de la tabla real de holaflyPrecios.js).
HF.helpers.PLAN_DAYS = [5, 7, 10, 15, 20, 30];

// Las tasas son fixture sellado, así que viven en holaflyData.divisas. CURRENCIES
// queda sólo como respaldo si el fichero de datos no cargara.
HF.helpers.divisas = function (self) { return ((self.data() || {}).divisas || {}).lista || self.CURRENCIES; };

HF.helpers.cur = function (self) {
    const d = self.data();
    const list = self.divisas();
    const code = self.state.currency || (d ? d.meta.moneda : 'EUR');
    return list.find(c => c.code === code) || list[0];
  };

// Una regla de comportamiento se lee de holaflyData.reglas, nunca como literal
// suelto en el código: es lo que Swift implementa y testea con el mismo nombre.
HF.helpers.regla = function (self, nombre, porDefecto) {
    const r = (self.data() || {}).reglas || {};
    return (nombre in r) ? r[nombre] : porDefecto;
  };

// Formato de producción: «€3.79 EUR». La versión corta («€3.79») se usa
// donde producción no repite la divisa: el pill de precio por día.
// Sin separador de miles (meta.separadorMiles): «€3591.00 EUR». toLocaleString
// lo añade por defecto, así que se desactiva explícitamente — es lo que hace
// que el caso golden de topes cuadre con NumberFormatter en Swift.
// Decimales POR DIVISA (HOLAFLY_PRECIOS.decimales, generados del CSV — duda 26
// cerrada): JPY, COP y AED cotizan en enteros; el resto con 2.
HF.helpers.decFor = function (self, code) {
    const p = self.precios();
    const dd = p && p.decimales ? p.decimales[code] : null;
    return (dd === 0 || dd) ? dd : (((self.data() || {}).meta || {}).decimales || 2);
  };

HF.helpers.fmt = function (self, n, dec) {
    const d = self.data();
    const grouping = d ? !!d.meta.separadorMiles : false;
    const dd = (dec === 0 || dec) ? dec : 2;
    return (n || 0).toLocaleString('en-US', { minimumFractionDigits: dd, maximumFractionDigits: dd, useGrouping: grouping });
  };

// v1.2: money() YA NO multiplica por tasa — recibe importes que ya están en la
// divisa activa (el precio de viaje sale literal de la tabla). Lo denominado
// en EUR pasa antes por eurToCur()/moneyEur().
HF.helpers.money = function (self, n) {
    const c = self.cur();
    return c.symbol + self.fmt(n || 0, self.decFor(c.code)) + ' ' + c.code;
  };

HF.helpers.moneyShort = function (self, n) {
    const c = self.cur();
    return c.symbol + self.fmt(n || 0, self.decFor(c.code));
  };

// Importe en una divisa CONCRETA: pedidos históricos, que se muestran en su
// divisa de compra sin reconvertir (reglas.pedidosEnDivisaDeCompra).
HF.helpers.moneyIn = function (self, n, code) {
    const c = self.divisas().find(x => x.code === code) || { symbol: '€', code: code || 'EUR' };
    return c.symbol + self.fmt(n || 0, self.decFor(c.code)) + ' ' + c.code;
  };

// Redondeo half-up a los decimales de la divisa activa (meta.redondeo v1.2).
// Épsilon IEEE-754 antes del half-up: 25.50×5/100 = 1.2749999… debe redondear
// como 1.275 → 1.28 (golden codigo-referido-7d). Swift con Decimal no lo sufre.
HF.helpers.rc = function (self, n) { const f = Math.pow(10, self.decFor(self.cur().code)); return Math.round(Number(((n || 0) * f).toFixed(6))) / f; };

// Conversión de importes denominados en EUR (extras, HolaCoins) con la tasa
// fija — lo ÚNICO que sigue usando tasa (reglas.importesEurConTasaFija).
HF.helpers.eurToCur = function (self, n) { return self.rc((n || 0) * (self.cur().rate || 1)); };

HF.helpers.moneyEur = function (self, n) { return self.money(self.eurToCur(n)); };

HF.helpers.moneyShortEur = function (self, n) { return self.moneyShort(self.eurToCur(n)); };

// Beneficios de partner. La marca y el importe viven aquí porque son acuerdo comercial,
// no copy de pantalla: si cambia el partner cambia esta tabla y nada más.
// Cashback por nivel (acuerdo de negocio, no copy).
HF.helpers.CASHBACK = { Silver: '5%', Gold: '6%', Platinum: '7%' };

HF.helpers.TIER_BG = { Silver: 'var(--bg-secondary)', Gold: 'var(--color-yellow-100)', Platinum: 'var(--color-baby-blue-200)' };

HF.helpers.BENEFITS = {
    airhelp: {
      brand: 'AirHelp', label: 'Flight claims', tag: 'Up to €600', logo: 'assets/partner-airhelp.png',
      title: 'Flight claims for delays and cancellations',
      body1: 'AirHelp manages your compensation for flight disruptions. Claim up to €600 for trips taken in the last 3 years.',
      body2: 'Go to AirHelp and start your request in minutes — all you need is your flight number.',
      cta: 'Go to AirHelp',
    },
    vpn: {
      brand: 'VPN', label: 'VPN for 3 months', tag: '€1 EUR', logo: 'assets/partner-vpn.png',
      title: '3 months of VPN for €1',
      body1: 'Browse on public Wi-Fi with an encrypted connection and reach your usual apps and services while you travel.',
      body2: 'Activate the offer with your Holafly account and cancel whenever you want.',
      cta: 'Get the VPN',
    },
  };

// «*negrita*» en el contenido de FAQs → partes con estilo. El contenido se escribe
// legible en holaflyData y se convierte aquí, no al revés.
HF.helpers.faqParts = function (self, text) {
    return String(text || '').split('*').map((t, i) => ({
      t, style: i % 2 ? 'font-weight:700;color:var(--text-primary)' : '',
    })).filter(p => p.t !== '');
  };

HF.helpers.curTabStyle = function (self, active) {
    return 'height:44px;padding:0 16px;border-radius:999px;cursor:pointer;white-space:nowrap;font-family:var(--font-sans);font-size:var(--text-subhead-mobile);background:' +
      (active ? 'var(--bg-inverse)' : 'var(--bg-primary)') + ';color:' + (active ? 'var(--text-onaction)' : 'var(--text-primary)') +
      ';border:1px solid ' + (active ? 'var(--bg-inverse)' : 'var(--border-subtle)');
  };


// URLs REALES de producción (confirmadas el 29-jul-2026). El webview del prototipo
// muestra la URL y permite abrirla; no se inventan contenidos de esas páginas.
HF.helpers.WEB_LINKS = {
    guides: { title: 'Guía de configuración de eSIM', url: 'https://esim.holafly.com/es/faq/guia-de-configuracion-de-esim/' },
    faq: { title: 'Preguntas frecuentes', url: 'https://esim.holafly.com/es/faq/' },
    terms: { title: 'Términos y condiciones', url: 'https://esim.holafly.com/es/terminos-y-condiciones/' },
    privacy: { title: 'Política de privacidad', url: 'https://esim.holafly.com/es/politica-de-privacidad/' },
    // «More installation tips» de la hoja de instalación (URL dada por Pedro, 29-jul-2026)
    installTips: { title: 'eSIM installation and activation', url: 'https://esim.holafly.com/esim-installation-and-activation-instructions/' },
    // Política de reembolso (URL dada por Pedro, 29-jul-2026)
    refunds: { title: 'Refund policy', url: 'https://esim.holafly.com/refund-policy/' },
  };


// Idiomas de producción (captura 29-jul: Popular = 3, Other = lista larga alfabética).
HF.helpers.LANGS = {
    popular: [['Español', 'Spanish', 'ES'], ['日本語', 'Japanese', 'JP'], ['Português', 'Portuguese', 'BR']],
    other: [['العربية', 'Arabic', 'SA'], ['Dansk', 'Danish', 'DK'], ['Deutsch', 'German', 'DE'],
      ['English (Ireland)', 'English (Ireland)', 'IE'], ['Français', 'French', 'FR'],
      ['עברית', 'Hebrew', 'IL'], ['Italiano', 'Italian', 'IT'], ['한국어', 'Korean', 'KR'],
      ['Nederlands', 'Dutch', 'NL'], ['Polski', 'Polish', 'PL'], ['Türkçe', 'Turkish', 'TR']],
  };


// ---- calendar ----
HF.helpers.pd = function (self, iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };

HF.helpers.calMonth = function (self) { return self.pd(self.state.calMonthISO); };

HF.helpers.prevMonth = function (self) { const m = self.calMonth(); m.setMonth(m.getMonth() - 1); self.setState({ calMonthISO: self.iso(m) }); };

HF.helpers.nextMonth = function (self) { const m = self.calMonth(); m.setMonth(m.getMonth() + 1); self.setState({ calMonthISO: self.iso(m) }); };

HF.helpers.iso = function (self, d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

// Selección de rango. Las tres salidas «reinicia el inicio aquí» son reglas con
// nombre: toqueAnteriorAlInicioReinicia y rangoExcedidoReinicia. Nunca invierte
// el rango ni lo recorta al tope: reinicia, que es lo que el usuario espera.
// Rango que dibuja y calcula la HOJA: el borrador si existe, y si no el confirmado.
// Lo que pinta la pantalla de detrás sigue siendo calStart/calEnd, siempre.
HF.helpers.dr = function (self) {
    const s = self.state;
    return s.calDraft ? s.calDraft : { start: s.calStart, end: s.calEnd };
  };

HF.helpers.pickDay = function (self, dISO) {
    const maxDias = self.maxDaysFor(self.currentDest());
    const { start, end } = self.dr();
    let next;
    if (!start || (start && end)) next = { start: dISO, end: null };
    else if (self.pd(dISO) < self.pd(start)) next = { start: dISO, end: null };
    else if ((self.pd(dISO) - self.pd(start)) / 86400000 > maxDias - 1) next = { start: dISO, end: null };
    else next = { start, end: dISO };
    self.setState({ calDraft: next });
  };

// Apply es el único gesto que mueve el rango confirmado. Un borrador con inicio y
// sin fin se cierra en el mismo día: rangoUnDiaPermitido.
HF.helpers.applyCalendar = function (self) {
    const { start, end } = self.dr();
    if (!start) { self.setState({ showCalendar: false, calDraft: null }); return; }
    self.setState({ calStart: start, calEnd: end || start, calDraft: null, showCalendar: false });
  };

HF.helpers.fmtDay = function (self, iso) { return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
