// app/screens/airhelp/airhelp.js
// M02 · AirHelp add-on de la eSIM REUTILIZABLE (Septiembre 2026) · dueño: Fernanda
// Nace del Figma «eSIM reusible - Airhelp + Reusable eSIM - septiembre 2026» (sección
// «Airhelp», user story: «Grace purchases 2 destinations of the same country for her reusable
// eSIM and also add an AIRHELP service») + spec funcional «AirHelp Add-on for Reusable eSIM».
//
// UNA SOLA VERDAD: el add-on es del PEDIDO, no del destino y no de la pantalla. Cada pedido
// lleva su propio `extras` (sellado al pagar, con su importe), así que:
//  · un pedido reutilizable con varios destinos tiene UNA AirHelp, nunca una por destino (§1);
//  · ver la información no añade nada — sólo «Add» escribe en `s.extras` (§2);
//  · navegar atrás no reinicia la elección, porque vive en el estado global del carrito (§3);
//  · tras pagar, el add-on viaja EN el pedido y todas las caras post-compra lo leen de ahí (§4).
// Nada de esto pinta literales por pantalla: las cinco caras del modelo de estados (§5) son
// ramas de estos mismos datos.
window.HF = window.HF || {};
HF.ah = HF.ah || {};

HF.ah.ID = 'airhelp';
// Wordmark: bitmap del propio .fig (no se redibuja una marca de partner).
HF.ah.LOGO = 'assets/M02-airhelp/airhelp-logo.png';
// Marca cuadrada: la que el checkout y la confirmación ya usan para el extra.
HF.ah.MARK = 'assets/partner-airhelp.png';

// Nombre del producto por superficie, LITERAL del Figma: la tarjeta de Purchases y el detalle
// dicen «Flight and luggage protection»; la línea del recibo dice «Flight and luggage
// assistance». No se unifican: son dos literales del diseño, cada uno en su sitio.
HF.ah.NAME = 'Airhelp';
HF.ah.CLAIM = 'Flight and luggage protection';
HF.ah.RECEIPT = 'Airhelp+ Flight and luggage assistance';

// Cobertura del detalle. Los títulos 2 y 4 son LITERALES del Figma; el 1 y el 3 son
// redacción NUESTRA (el .fig no expone su texto) y necesitan validación de contenido,
// igual que las respuestas de las FAQs. Queda declarado en `notes`.
HF.ah.COVERAGE = [
  { icon: 'flight', title: 'Claims handled for you',
    desc: 'AirHelp files the claim with the airline on your behalf — no paperwork on your side.' },
  { icon: 'payments', title: 'Compensation support up to €600',
    desc: 'For flights delayed over 3 hours, cancelled or overbooked. You keep 100% of what is recovered.' },
  { icon: 'luggage', title: 'Delayed or lost luggage cover',
    desc: 'Report your bag through AirHelp and follow the claim from the same place.' },
  { icon: 'bolt', title: 'Fast €150 payout per lost or delayed bag',
    desc: 'Paid without waiting for the airline to close your file.' },
];
HF.ah.TERMS = 'Check the Terms and Conditions of AirHelp and the Luggage Terms for more info.';
// Oferta del checkout, literal del Figma «Show Airhelp add-on on eSIM checkout».
HF.ah.OFFER_TAG = 'Flight and luggage protection';
HF.ah.OFFER_LEAD = 'Protect your trip:';
HF.ah.OFFER_BODY = ' Get up to €650 for flight disruptions and €150 if your luggage is delayed.';
HF.ah.OFFER_LINK = 'What does it include?';
HF.ah.SUMMARY_LABEL = 'Flight & luggage protection';
// Beneficios de la hoja «Airhelp benefits:». El add-on NO va atado al plan ni a los viajes de
// la eSIM (última fila): es personal y por eso su cantidad es propia, no el nº de eSIMs.
HF.ah.BENEFITS = [
  { icon: 'flight_land', bold: 'Compensation for eligible', rest: ' flight delays, eligible flight cancellation or missed connections.*' },
  { icon: 'luggage', bold: 'If your checked luggage', rest: ' is delayed, damaged, or lost, you get a fast €150 payout to cover your essentials.*' },
  { icon: 'attach_money', bold: '', rest: 'Compensations can reach up to €600, depending on the distance of your flight.*' },
  { icon: 'support_agent', bold: 'Support 24/7', rest: ' in 19+ languages.' },
  { icon: 'health_and_safety', bold: '', rest: 'No paperwork. No follow-ups. AirHelp handles everything, so you get paid.' },
  { icon: 'travel_explore', bold: 'This service is not attached to your eSIM\u2019s', rest: ' plan or trips. It is personal, and you or your family can use it on any trip.' },
];
// Tope de viajeros del add-on (Figma: el «+» queda inactivo en 5).
HF.ah.MAXQTY = 5;
// Cantidad del add-on: es PROPIA, no el número de eSIMs del carrito.
HF.ah.qty = function (self) { const n = Number(self.state.ahQty || 1); return Math.max(1, Math.min(HF.ah.MAXQTY, n)); };
// Unidades que cobra un extra: AirHelp las suyas, el resto una por eSIM (regla anterior).
HF.ah.unitsFor = function (self, e, esims) { return (e && e.id === HF.ah.ID) ? HF.ah.qty(self) : (esims || 1); };
HF.ah.NOTE = '*All claims are subject to review and approval by AirHelp.';

// FAQs: las 9 PREGUNTAS son literales del Figma. La primera respuesta también (con una
// frase recompuesta: en el Figma empieza a media oración, «helps you claim…»). Las otras
// ocho son nuestras y van a validación de contenido.
HF.ah.FAQS = [
  { q: 'What is AirHelp+?',
    a: 'AirHelp+ protects your upcoming flights and helps you get compensation, assistance and comfort when travel doesn\u2019t go to plan.\n\n'
      + 'It claims compensation directly from airlines on your behalf. AirHelp normally charges a 30% to 50% success fee when a claim is approved; when you add AirHelp+ to your Holafly purchase (available with Trip eSIMs and daily eSIMs), you keep 100% of any eligible compensation recovered.\n\n'
      + 'Please note: although you purchase this add-on through Holafly, all support and claims related to your AirHelp+ coverage are managed directly by AirHelp.' },
  { q: 'What does AirHelp cover?',
    a: 'Flight delays over 3 hours, cancellations and denied boarding, plus a fast payout for delayed or lost luggage. All claims are subject to review and approval by AirHelp.' },
  { q: 'When can I contact AirHelp?',
    a: 'Any time, 24/7, from the moment your order is confirmed until your coverage ends.' },
  { q: 'About AirHelp service',
    a: 'AirHelp is an independent partner. Holafly sells the add-on with your eSIM; AirHelp reviews, approves and pays every claim.' },
  { q: 'How do I file a claim?',
    a: 'Open your AirHelp+ product in Purchases \u203A Extras and tap Claim coverage. Have your flight number and your booking reference at hand.' },
  { q: 'How does baggage compensation work?',
    a: 'Report the bag to the airline first, then file it with AirHelp. Approved claims are paid at €150 per delayed or lost bag.' },
  { q: 'Can I cancel or get a refund for AirHelp+?',
    a: 'AirHelp+ is refunded separately from your eSIM, so cancelling a trip does not cancel your coverage. Ask AirHelp for a refund before your first covered flight.' },
  { q: 'How to access your flight insurance details in the Holafly app?',
    a: 'Go to Purchases \u203A Extras. Every AirHelp+ you bought is listed there with its ID, the travelers it covers and its coverage.' },
  { q: 'How to add AirHelp to your Holafly order?',
    a: 'Add it at checkout, before paying. One AirHelp+ covers the travelers of that order, and it cannot be added once the order is paid.' },
];

// Importe denominado en EUR llevado a la divisa DEL PEDIDO —no a la activa—, con la tasa fija
// y el redondeo de esa divisa (misma regla que `eurToCur`/`rc`: reglas.importesEurConTasaFija).
// Un pedido cerrado se muestra en su divisa de compra y no se reconvierte.
HF.ah.eurIn = function (self, n, code) {
  const c = (self.divisas() || []).find(x => x.code === code) || { rate: 1, code: code || 'EUR' };
  const f = Math.pow(10, self.decFor(c.code));
  return Math.round(Number(((n || 0) * (c.rate || 1) * f).toFixed(6))) / f;
};

HF.ah.catalog = function (self) { return (((self.data() || {}).pago || {}).extras) || []; };

// Extras de UN pedido, normalizados. Se aceptan dos formas: el id suelto (fixtures y
// escenarios) y el registro sellado al pagar `{ id, importe }` — que es el que manda, porque
// es el importe que se cobró (E8: cifra calculada al comprar, no ilustrada después).
HF.ah.linesOf = function (self, p) {
  if (!p) return [];
  const cat = HF.ah.catalog(self);
  return ((p.extras) || []).map(e => {
    const id = typeof e === 'string' ? e : (e && e.id);
    const def = cat.find(c => c.id === id) || {};
    const qty = (e && e.cantidad) || p.esims || 1;
    const code = p.divisa || 'EUR';
    const amount = (e && typeof e.importe === 'number') ? e.importe : HF.ah.eurIn(self, def.porViajero, code) * qty;
    return { id, qty, code, amount, nombre: def.nombre || 'Airhelp+', desc: def.desc || HF.ah.CLAIM };
  }).filter(x => x.id);
};

HF.ah.hasAh = function (self, p) { return HF.ah.linesOf(self, p).some(l => l.id === HF.ah.ID); };

// Importe de extras de un pedido (para partir la línea de producto del recibo: el
// subtotal del pedido YA los incluye, así que el destino no puede llevárselo todo).
HF.ah.extrasAmount = function (self, p) {
  return HF.ah.linesOf(self, p).reduce((n, l) => n + l.amount, 0);
};

HF.ah.travelersText = function (n) { return (n || 1) + (Number(n) === 1 ? ' traveler covered' : ' travelers covered'); };

// ID de cobertura: se DERIVA del pedido (hash determinista), no es aleatorio, así que no
// cambia entre renders ni entre capturas. Formato UUID como en el Figma.
HF.ah.refId = function (p) {
  const seed = String((p && (p.id + '|' + (p.iccid || ''))) || 'airhelp');
  const hex = [];
  let h = 0x811c9dc5;
  for (let i = 0; i < 32; i++) {
    h ^= seed.charCodeAt(i % seed.length) + i * 131;
    h = (h * 0x01000193) >>> 0;
    hex.push('0123456789abcdef'[h % 16]);
  }
  const s = hex.join('');
  return s.slice(0, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12, 16) + '-' + s.slice(16, 20) + '-' + s.slice(20, 32);
};

// DOS pestañas, no tres. El Figma dibuja un tercer segmento sin nombrar, pero separar el PLAN
// de la eSIM contradice lo que M02 selló —UNA eSIM que contiene todos los viajes Y el plan—,
// así que la pestaña «eSIM» es Purchases tal cual, con el plan dentro de «My eSIM».
HF.ah.TABS = ['eSIM', 'Extras'];

// ---------------------------------------------------------------------------
//  Valores de la feature. `ctx` lo pasa render.js: si la feature no está activa
//  todo sale apagado y producción no cambia ni un píxel.
// ---------------------------------------------------------------------------
// Las pestañas SÓLO existen si el usuario compró AirHelp (nota del Figma: «THIS TABS ARE
// ONLY AVAILABLE WHEN THE USER BUYS THE AIRHELP SERVICE»). Sin add-on, Purchases es la de
// producción, sin cabecera de pestañas.
HF.ah.owned = function (self, on, pedidos) { return on ? (pedidos || []).filter(p => HF.ah.hasAh(self, p)) : []; };
HF.ah.tabsOn = function (self, on, pedidos) { return HF.ah.owned(self, on, pedidos).length > 0 && !self.state.anon; };

HF.ah.vals = function (self, ctx) {
  const s = self.state;
  const on = !!(ctx && ctx.on);
  const pedidos = (ctx && ctx.pedidos) || [];
  const order = (ctx && ctx.order) || null;
  const flash = (ctx && ctx.flash) || function () {};
  const view = (ctx && ctx.view) || {};
  const owned = HF.ah.owned(self, on, pedidos);
  const tabsOn = !!(ctx && ctx.tabsOn);
  const isExtras = tabsOn && s.ahTab === 'extras';

  const openDetail = p => { self.setState({ ahOpen: p.id }); self.go('airhelpDetail'); };
  const opened = (on && (owned.find(p => p.id === s.ahOpen) || owned[0])) || null;
  const openedLine = opened ? HF.ah.linesOf(self, opened).find(l => l.id === HF.ah.ID) : null;
  // Fuera de la app: el claim, la asistencia y los términos son de AirHelp, no nuestros.
  // Igual que el seguro de Intermundial, se avisa y la app no navega a ninguna parte.
  // SIN CONEXIÓN no se sale: un enlace que no puede abrirse no se anuncia como abierto.
  const off = !!s.offline;
  const out = msg => (off ? flash('No connection. Try again when you are back online.', 'error') : flash(msg, 'success'));

  // Oferta del checkout. El toggle es la ÚNICA forma de añadirlo; «What's covered» abre la
  // hoja informativa y no toca el carrito (§2 y §6 del spec: ver no es añadir).
  const def = HF.ah.catalog(self).find(c => c.id === HF.ah.ID) || {};
  const added = (s.extras || []).indexOf(HF.ah.ID) !== -1;

  const qty = HF.ah.qty(self);
  const unit = def.porViajero || 0;

  return {
    on, tabsOn, isExtras,
    tabs: HF.ah.TABS, tab: isExtras ? 1 : 0,
    setTab: i => self.setState({ ahTab: i === 1 ? 'extras' : 'esim' }),
    // ---- pestaña Extras: un producto por pedido con AirHelp ----
    items: owned.map(p => {
      const l = HF.ah.linesOf(self, p).find(x => x.id === HF.ah.ID) || {};
      return {
        id: p.id, brand: HF.ah.NAME, desc: HF.ah.CLAIM,
        travelers: HF.ah.travelersText(l.qty || p.esims || 1),
        open: () => openDetail(p),
      };
    }),
    // ---- detalle del producto ----
    detail: {
      on: !!opened,
      title: HF.ah.CLAIM,
      travelers: HF.ah.travelersText(openedLine ? openedLine.qty : (opened ? opened.esims : 1)),
      refId: 'ID: ' + HF.ah.refId(opened),
      // §4/§5: el pedido pagado deja la cobertura ACTIVA, y la pantalla lo dice. Delta
      // declarado frente al Figma, que no dibuja el estado.
      statusLabel: 'Active',
      claim: () => out('Opening AirHelp to manage your claim.'),
    },
    coverage: HF.ah.COVERAGE, terms: HF.ah.TERMS, note: HF.ah.NOTE,
    benefits: HF.ah.BENEFITS, sheetTitle: 'Airhelp benefits:',
    openTerms: () => out('Opening the AirHelp Terms and Conditions.'),
    openLuggage: () => out('Opening the AirHelp Luggage Terms.'),
    toFaqs: () => self.go('airhelpFaqs'),
    assist: () => out('Opening AirHelp 24/7 assistance.'),
    aboutOrder: () => { if (opened) { self.setState({ orderId: opened.id, dest: opened.entry || null }); self.go('receipt'); } },
    faqs: HF.ah.FAQS,
    faqIntro: 'If you have any questions about Airhelp+, check out these channels.',
    // ---- checkout ----
    offer: {
      on: on,
      added, notAdded: !added,
      tag: HF.ah.OFFER_TAG, lead: HF.ah.OFFER_LEAD, body: HF.ah.OFFER_BODY, link: HF.ah.OFFER_LINK,
      // El precio grande es el TOTAL del add-on (tarifa × viajeros) y debajo la tarifa
      // unitaria, exactamente como el Figma: 1 viajero €9.50 · 2 viajeros €19.00.
      price: self.moneyEur(unit * qty),
      unitNote: self.moneyEur(unit) + ' per traveler',
      qty, atMax: qty >= HF.ah.MAXQTY, atMin: qty <= 1, canLess: qty > 1,
      moreOpacity: qty >= HF.ah.MAXQTY ? 0.35 : 1,
      // Bajar de 1 no existe: el botón es una PAPELERA y quita el add-on (Figma).
      less: () => { if (off) { flash('No connection. We couldn\u2019t update your order right now.', 'error'); return; }
        if (qty <= 1) { self.setState(x => ({ extras: (x.extras || []).filter(v => v !== HF.ah.ID), ahQty: 1 })); return; }
        self.setState({ ahQty: qty - 1 }); },
      more: () => { if (off) { flash('No connection. We couldn\u2019t update your order right now.', 'error'); return; }
        if (qty >= HF.ah.MAXQTY) return; self.setState({ ahQty: qty + 1 }); },
      lineLabel: HF.ah.NAME + ' \u00b7 ' + HF.ah.SUMMARY_LABEL + ' x' + qty,
      lineLabelBrand: HF.ah.NAME,
      lineLabelRest: ' \u00b7 ' + HF.ah.SUMMARY_LABEL + ' x' + qty,
      lineValue: self.moneyEur(unit * qty),
      // Sin conexión el add-on no se escribe: un extra que no ha salido del dispositivo no
      // se anuncia como comprado. El estado queda intacto y el aviso es de error.
      add: () => { if (off) { flash('No connection. We couldn\u2019t add Airhelp+ right now.', 'error'); return; } self.setState(x => ({ extras: (x.extras || []).indexOf(HF.ah.ID) !== -1 ? x.extras : (x.extras || []).concat(HF.ah.ID) })); flash('Airhelp+ added to your order'); },
      remove: () => { if (off) { flash('No connection. We couldn\u2019t update your order right now.', 'error'); return; } self.setState(x => ({ extras: (x.extras || []).filter(v => v !== HF.ah.ID) })); },
      info: () => self.setState({ ahSheet: true }),
    },
    sheetOpen: on && !!s.ahSheet,
    closeSheet: () => self.setState({ ahSheet: false }),
    // ---- recibo: una línea por extra comprado, con el importe del propio pedido ----
    orderLines: on ? HF.ah.linesOf(self, order).map(l => ({
      label: '(' + l.qty + ') x ' + (l.id === HF.ah.ID ? HF.ah.RECEIPT : l.nombre + ' ' + l.desc),
      value: self.moneyIn(l.amount, l.code),
    })) : [],
    hasOrderLines: on && HF.ah.linesOf(self, order).length > 0,
  };
};

// ---------------------------------------------------------------------------
//  Filtro de las pestañas. El MISMO dato se reparte entre eSIM y Plans; no se
//  duplica ninguna tarjeta y no se toca ningún bloque ajeno (reglas 2 y 10).
//  Sin la feature —o sin AirHelp comprado— devuelve las listas tal cual.
// ---------------------------------------------------------------------------
HF.ah.view = function (self, ctx) {
  const parts = { purchases: ctx.purchases, reusableEsim: ctx.reusableEsim, rePlan: ctx.rePlan };
  if (!ctx.tabsOn) return parts;
  // «eSIM» NO filtra nada: es Purchases tal cual, con el plan como primera fila de «My eSIM»
  // (lo que M02 selló). Lo único que la pestaña hace es apagar la lista en «Extras».
  if ((self.state.ahTab || 'esim') !== 'extras') return parts;
  return { purchases: [], reusableEsim: { ...parts.reusableEsim, on: false }, rePlan: { ...parts.rePlan, show: false } };
};
