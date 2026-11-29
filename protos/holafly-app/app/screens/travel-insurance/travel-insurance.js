// app/screens/travel-insurance/travel-insurance.js
// M02 · Intermundial travel insurance (Septiembre 2026) · dueña: Fernanda
//
// UN SOLO ESTADO para las tres pantallas (spec §9). Ninguna pantalla guarda datos propios:
// el banner de la TYP, la landing, el quote form y la puerta de elegibilidad son caras de
// esta misma configuración. Por eso navegar atrás no reinicia nada.
//
// FRONTERA: el seguro es de un PARTNER (Intermundial) y se cobra en su tienda Shopify. Aquí
// vive el descubrimiento y la cotización; el cobro es tanda 2.
window.HF = window.HF || {};
HF.ins = HF.ins || {};

HF.ins.ART = 'assets/M03-travel-insurance/';

// Tarifas LITERALES del Figma, en EUR por día y viajero. Un importe de partner denominado en
// EUR se convierte con la tasa fija ya sellada (reglas.importesEurConTasaFija), que es
// exactamente el caso de uso para el que se declaró esa regla.
HF.ins.PLANS = [
  { id: 'premium', name: 'Premium', rate: 2.42, popular: true,
    covers: [
      'Medical assistance: up to €600.000.',
      'Unlimited repatriation (you and companions).',
      'Luggage and electronic devices up to €750, theft included.',
      'Personal liability protection up to €30.000 +26 additional incidents or situations covered.',
    ] },
  { id: 'essential', name: 'Essential', rate: 1.48, popular: false,
    covers: [
      'Medical assistance up to €50,000.',
      'Unlimited medical repatriation.',
      'Luggage and electronic devices up to €750, theft included.',
      'Personal liability protection up to €30,000 +5 additional incidents or situations covered.',
    ] },
];

// Puerta de elegibilidad: el rombo del Figma pregunta por Europa O Latinoamérica. La lista es
// la del catálogo del prototipo, no la lista contractual de Intermundial (declarado en notes).
HF.ins.ELIGIBLE = [
  'Spain', 'Portugal', 'France', 'Italy', 'Germany', 'Netherlands', 'Belgium', 'Ireland',
  'Switzerland', 'Austria', 'Greece', 'Croatia', 'Poland', 'Iceland', 'Denmark', 'Sweden',
  'Norway', 'Finland', 'Czechia', 'Hungary', 'Romania', 'Luxembourg', 'United Kingdom',
  'Mexico', 'Colombia', 'Argentina', 'Chile', 'Peru', 'Brazil', 'Uruguay', 'Ecuador',
  'Panama', 'Costa Rica', 'Dominican Republic', 'Guatemala', 'Bolivia', 'Paraguay',
];

HF.ins.DOC_TYPES = ['Passport', 'National ID', 'Residence permit', 'Driving licence'];

HF.ins.VALUE_PROPS = [
  { icon: 'support_agent', title: 'Real people, ready to help', body: '24/7 assistance from anywhere in the world, in your language whenever you need it.' },
  { icon: 'checklist', title: 'Your policy, right on your phone', body: 'Download it in seconds and have it ready whenever you need it, from airports to hospitals.' },
  { icon: 'public', title: 'Worldwide coverage you can trust', body: 'Travel with confidence across 190 countries with clear terms and transparent coverage.' },
  { icon: 'bolt', title: "You buy it. You're covered.", body: 'Get your policy in minutes, with coverage starting as soon as your purchase is complete.' },
  { icon: 'monetization_on', title: 'Protection from just €1.05 a day', body: 'Complete travel coverage at a price that fits your budget.' },
  { icon: 'sim_card', title: 'Connected and protected', body: 'Add travel insurance to your Holafly eSIM and enjoy connectivity and protection wherever you go.' },
];

// El Figma dejó las 5 FAQs con el texto por defecto del componente. La primera es la suya; las
// otras cuatro son redacción nuestra y están declaradas como pendientes de contenido.
HF.ins.FAQS = [
  { q: 'What is a Travel Insurance?',
    a: 'A travel insurance policy covers you for medical care, repatriation and incidents such as theft, accidents or luggage problems while you are away from your country of residence.' },
  { q: 'When does my coverage start?',
    a: 'As soon as your purchase is complete. You get your policy in minutes and it is valid for the number of days you selected.' },
  { q: 'Who can be covered by the same policy?',
    a: 'Anyone travelling with you. Add one traveller per person and each of them is covered under the same trip.' },
  { q: 'What do I do if I need assistance during my trip?',
    a: 'Open the policy on your phone and call the 24/7 assistance number. You will be guided in your language and the care is arranged for you.' },
  { q: 'Can I buy insurance if I already bought my eSIM?',
    a: 'Yes. The insurance is an independent product from Intermundial, so you can add it right after your eSIM purchase or later.' },
];

HF.ins.plan = function (self) {
  const id = self.state.insPlan || 'premium';
  return HF.ins.PLANS.find(p => p.id === id) || HF.ins.PLANS[0];
};

// La lista de viajeros se dimensiona con el contador: subirlo añade filas vacías, bajarlo
// quita las ÚLTIMAS. Es la misma lista, no una por pantalla.
HF.ins.travellers = function (self) {
  const s = self.state;
  const n = Math.max(1, s.insPax || 1);
  const list = Array.isArray(s.insTravellers) ? s.insTravellers.slice(0, n) : [];
  while (list.length < n) list.push(null);
  return list;
};

HF.ins.complete = function (t) {
  if (!t) return false;
  return ['first', 'last', 'docType', 'docNum', 'birth', 'nat'].every(k => String(t[k] || '').trim().length > 1);
};

HF.ins.vals = function (self) {
  const s = self.state;
  const d = self.data() || {};
  const paises = d.paises || [];
  const plan = HF.ins.plan(self);
  const days = Math.max(1, s.insDays || 5);
  const pax = Math.max(1, s.insPax || 1);
  const list = HF.ins.travellers(self);
  const rate = self.eurToCur(plan.rate);
  const total = self.rc(rate * days * pax);
  const cur = self.cur();
  const money = n => cur.symbol + self.fmt(n, self.decFor(cur.code));

  const billing = s.insBilling || ((d.usuario || {}).pais || 'Spain');
  const eligible = HF.ins.ELIGIBLE.indexOf(billing) !== -1;

  const set = (k, v) => self.setState({ [k]: v });
  const sheet = s.insSheet || '';
  const draft = s.insDraft || null;
  const openSheet = k => self.setState({ insSheet: k, insSearch: '' });
  const closeSheet = () => self.setState({ insSheet: '', insSearch: '' });

  // Puerta de elegibilidad: se cruza al PEDIR cobertura, no al pintar la landing.
  const getCoverage = id => {
    if (id) self.setState({ insPlan: id });
    if (!eligible) { self.go('insBlocked'); return; }
    self.go('insQuote');
  };

  const q = (s.insSearch || '').trim().toLowerCase();
  const pickerFor = sheet === 'origin' ? 'origin' : 'dest';
  // Bandera como FONDO, no como componente por fila: 80 montajes anidados en una hoja son
  // caros y el navegador ya pide el literal del hueco mientras no resuelve. Mismo patrón que
  // las marcas de tarjeta en payment-methods.
  const all = paises.filter(p => !q || p[0].toLowerCase().includes(q));
  // Se pintan 60 filas como máximo — la misma cota que la lista de países de las herramientas
  // (helpers.js) sobre estos mismos 240 países. El recuento dice el total real y el pie invita
  // a buscar cuando quedan países fuera.
  const results = all
    .slice(0, 60)
    .map(p => ({
      name: p[0], bg: self.cbg(self.flag(p[1]), 'cover'),
      pick: () => self.setState({ [pickerFor === 'origin' ? 'insOrigin' : 'insDest']: p[0], insSheet: '', insSearch: '' }),
    }));

  const dayOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 20, 25, 30, 45, 60, 90]
    .map(n => ({ n, label: n + (n === 1 ? ' day' : ' days'), on: n === days, pick: () => self.setState({ insDays: n }) }));

  // Hoja de viajero: alta y edición son la MISMA hoja. Cancelar descarta sólo el borrador.
  const draftOk = HF.ins.complete(draft);
  const setDraft = (k, v) => self.setState(x => ({
    insDraft: { ...(x.insDraft || {}), [k]: typeof v === 'string' ? v : (v && v.target ? v.target.value : v) },
  }));
  const saveDraft = () => {
    if (!draftOk) return;
    const i = s.insDraftIdx == null ? 0 : s.insDraftIdx;
    const next = HF.ins.travellers(self).slice();
    next[i] = { ...draft };
    self.setState({ insTravellers: next, insSheet: '', insDraft: null, insDraftIdx: null, insNatPick: false });
  };

  const ready = !!s.insDest && !!s.insOrigin && days >= 1 && pax >= 1 && list.every(HF.ins.complete);

  // ---- TANDA 2 · checkout Shopify ---------------------------------------------------------
  // FRONTERA: la tienda es de Intermundial sobre Shopify, no de Holafly, y por eso el checkout
  // tiene cromo propio (migas Information/Payment, «Show order summary», pie legal). Lo que NO
  // cambia es el DINERO: el total es el mismo que cotizó el formulario, sin recalcular.
  const step = s.insStep === 'pay' ? 'pay' : 'info';
  const email = s.insEmail || '';
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const bill = {
    country: s.insBillCountry || billing, first: s.insBillFirst || '', last: s.insBillLast || '',
    addr: s.insBillAddr || '', prov: s.insBillProv || '', city: s.insBillCity || '',
    zip: s.insBillZip || '', phone: s.insBillPhone || '',
  };
  const infoOk = emailOk && ['first', 'last', 'addr', 'prov', 'city'].every(k => bill[k].trim().length > 1);
  const card = { num: s.insCardNum || '', exp: s.insCardExp || '', cvc: s.insCardCvc || '', name: s.insCardName || '' };
  // PRUEBA DE PROTOTIPO (decisión 04-sep): los campos de tarjeta NO se validan contra una
  // tarjeta real — sólo se les aplica FORMATO (dígitos o letras, agrupación, longitud máxima).
  // Basta con que estén rellenos para poder pagar: aquí se prueba el flujo, no la pasarela.
  const cardOk = ['num', 'exp', 'cvc', 'name'].every(k => card[k].trim().length > 0);
  const fmtCardNum = v => String(v).replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
  const fmtExp = v => {
    const d = String(v).replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  };
  const fmtCvc = v => String(v).replace(/\D/g, '').slice(0, 4);
  const fmtName = v => String(v).replace(/[^\p{L}\s.'-]/gu, '').slice(0, 40);
  const paying = !!s.insPaying;
  const setB = (k, v) => self.setState({ [k]: typeof v === 'string' ? v : (v && v.target ? v.target.value : v) });

  // El resultado lo fija el MISMO mando del controlador que el checkout de eSIM (`payOutcome`):
  // un seguro que falla y una eSIM que falla se prueban con la misma palanca.
  const runPayment = () => {
    if (paying || !cardOk) return;
    if (s.offline) { self.flashToast('Something went wrong. Please, check your connection and try again.', 'error'); return; }
    // Estado de proceso: el botón queda inactivo, así que un segundo toque no manda otra vez.
    self.setState({ insPaying: true });
    self.go('insProcessing');
    window.setTimeout(() => {
      if ((s.payOutcome || 'success') === 'success') {
        self.setState({ insPaying: false, insPurchased: true, screen: 'insSuccess', stack: [] });
      } else {
        self.setState({ insPaying: false, screen: 'insError', stack: [] });
      }
    }, 1900);
  };

  const cont = () => {
    if (!ready) return;
    if (s.offline) { self.flashToast('Something went wrong. Please, check your connection and try again.', 'error'); return; }
    self.setState({ insStep: 'info' });
    self.go('insCheckout');
  };

  return {
    // --- banner de la TYP -------------------------------------------------------------
    logo: HF.ins.ART + 'intermundial-logo.png',
    logoBg: self.cbg(HF.ins.ART + 'intermundial-logo.png', 'contain'),
    poweredBg: self.cbg(HF.ins.ART + 'intermundial-powered.png', 'contain'),
    avatarBg: 'url(' + HF.ins.ART + 'testimonial-luis.png) center/cover no-repeat',
    // «€1.50» es el DESDE de marketing del Figma, no la tarifa cotizada. No se recalcula.
    teaser: '€1.50',
    bannerCopy: 'This insurance covers you for medical care, unlimited repatriation, and protection against theft, accidents, and more.',
    // Entrar desde la TYP es lo que personaliza el héroe (spec §2).
    // El flujo de la app TERMINA en la Thank You Page (decisión de Fernanda, 04-sep): «Add»
    // entrega el enlace a la web de Intermundial y ya. No se simula navegador: la app no
    // construye ese tramo, y fingirlo dentro del marco haría creer que es pantalla nuestra.
    // El toast nombra el destino — un aviso que no dice adónde va es una animación, no un aviso.
    addFromTyp: () => {
      self.setState({ insEntry: 'typ' });
      self.flashToast('Opening Intermundial to get your coverage.', 'info');
    },

    // --- landing ----------------------------------------------------------------------
    fromTyp: s.insEntry === 'typ',
    generic: s.insEntry !== 'typ',
    heroName: ((d.usuario || {}).nombre || 'there') + ', travel protected your way',
    heroSub: 'Add travel insurance to your trip and explore the world with confidence.',
    plans: HF.ins.PLANS.map(p => ({
      id: p.id, name: p.name, popular: p.popular, covers: p.covers,
      price: money(self.rc(self.eurToCur(p.rate))),
      on: p.id === plan.id,
      cta: 'Get ' + p.name,
      // Premium es la tarjeta destacada del Figma: relleno secundario, borde coral y sombra.
      cardStyle: p.popular
        ? 'border-radius:24px;padding:32px 20px;background:var(--bg-secondary);border:1px solid var(--color-magenta-500);box-shadow:var(--shadow-2);display:flex;flex-direction:column;gap:24px;position:relative'
        : 'border-radius:24px;padding:32px 20px;background:var(--bg-primary);border:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:24px;position:relative',
      get: () => getCoverage(p.id),
    })),
    footnote: '*Price from €10.39 / €16.84 for 7 days of coverage, Spain rate, VAT and taxes included. The final price varies depending on the insured\u2019s country of residence and the duration of the trip.',
    props: HF.ins.VALUE_PROPS,
    quote: '"I fell while skiing in Switzerland and had to go to the emergency room. The insurance covered the €3,200 for the care without any problem. I will never travel without it again."',
    author: 'Luis Pelletier',
    authorTrip: 'Trip to Switzerland · January 2025',
    // Todas cerradas al entrar y sólo una abierta a la vez (spec §2).
    faqs: HF.ins.FAQS.map((f, i) => ({
      q: f.q, a: f.a, open: s.insFaq === i,
      toggle: next => self.setState({ insFaq: next ? i : -1 }),
    })),
    getCoverage: () => getCoverage(),

    // --- puerta de elegibilidad --------------------------------------------------------
    eligible, billing,
    blockedBody: 'Travel insurance from Intermundial is only available for customers whose billing country is in Europe or Latin America. Yours is set to ' + billing + '.',

    // --- quote form ---------------------------------------------------------------------
    planName: 'Plan ' + plan.name,
    planId: plan.id,
    isPremium: plan.id === 'premium',
    switchLabel: plan.id === 'premium' ? 'Switch to Essential' : 'Switch to Premium',
    // Cambiar de plan RECALCULA; no reinicia viaje ni viajeros (spec §4).
    switchPlan: () => self.setState({ insPlan: plan.id === 'premium' ? 'essential' : 'premium' }),
    dest: s.insDest || '', destFlag: s.insDest ? self.flag((paises.find(p => p[0] === s.insDest) || ['', 'ES'])[1]) : '',
    hasDest: !!s.insDest,
    origin: s.insOrigin || '', originFlag: s.insOrigin ? self.flag((paises.find(p => p[0] === s.insOrigin) || ['', 'ES'])[1]) : '',
    hasOrigin: !!s.insOrigin,
    days, pax,
    daysLabel: days + (days === 1 ? ' day' : ' days'),
    setDays: n => set('insDays', Math.max(1, Math.min(90, n))),
    setPax: n => self.setState(x => {
      const v = Math.max(1, Math.min(10, n));
      const cur2 = Array.isArray(x.insTravellers) ? x.insTravellers : [];
      return { insPax: v, insTravellers: cur2.slice(0, v) };
    }),
    travellers: list.map((t, i) => ({
      idx: i,
      label: HF.ins.complete(t) ? (t.first + ' ' + t.last) : ('Traveler ' + (i + 1)),
      done: HF.ins.complete(t),
      action: HF.ins.complete(t) ? 'Edit' : 'Add',
      open: () => self.setState({ insSheet: 'traveler', insNatPick: false, insSearch: '', insDraft: t ? { ...t } : { docType: HF.ins.DOC_TYPES[0] }, insDraftIdx: i }),
      remove: () => self.setState(x => {
        const next = HF.ins.travellers(self).slice();
        next[i] = null;
        return { insTravellers: next };
      }),
    })),
    // Tarifa VISIBLE: es cálculo, no copy. Aparece con más de un día o más de un viajero.
    showRate: days > 1 || pax > 1,
    rateLabel: money(self.rc(rate)) + '/day/Traveller',
    totalLabel: money(total) + ' ' + cur.code,
    currency: cur.code,
    currencyLabel: cur.code + ' (' + cur.symbol.trim() + ')',
    currencies: self.divisas().filter(c => c.popular).map(c => ({ value: c.code, label: c.code + ' (' + c.symbol.trim() + ')' })),
    setCurrency: code => self.setState({ currency: code }),
    ready, contOff: !ready,
    cont,

    // --- sub-estados (hojas) --------------------------------------------------------------
    sheetDest: sheet === 'dest', sheetOrigin: sheet === 'origin',
    sheetCountry: sheet === 'dest' || sheet === 'origin',
    countryTitle: sheet === 'origin' ? 'Origins' : 'Destinations',
    sheetDays: sheet === 'days',
    sheetTraveler: sheet === 'traveler',
    openDest: () => openSheet('dest'), openOrigin: () => openSheet('origin'),
    openDays: () => openSheet('days'),
    closeSheet,
    search: s.insSearch || '',
    onSearch: v => set('insSearch', typeof v === 'string' ? v : (v && v.target ? v.target.value : '')),
    results,
    truncated: all.length > results.length,
    truncatedLabel: 'Showing the first ' + results.length + ' of ' + all.length + '. Search to narrow the list.',
    resultsLabel: all.length + (all.length === 1 ? ' result' : ' results'),
    dayOptions,
    // hoja de viajero
    draftTitle: (s.insDraftIdx != null && HF.ins.complete(list[s.insDraftIdx])) ? 'Edit traveller' : 'Travellers information',
    draftCta: (s.insDraftIdx != null && HF.ins.complete(list[s.insDraftIdx])) ? 'Save' : 'Add',
    first: (draft || {}).first || '', last: (draft || {}).last || '',
    docType: (draft || {}).docType || '', docNum: (draft || {}).docNum || '',
    birth: (draft || {}).birth || '', nat: (draft || {}).nat || '',
    docTypes: HF.ins.DOC_TYPES,
    // Nacionalidad: NO es un desplegable. Son 240 países, y un menú sin buscador deja la
    // lista cortada en la D. Reusa la misma cara de búsqueda dentro de la hoja del viajero,
    // así el borrador sigue intacto mientras se elige.
    natPicking: !!s.insNatPick,
    natForm: !s.insNatPick,
    openNat: () => self.setState({ insNatPick: true, insSearch: '' }),
    closeNat: () => self.setState({ insNatPick: false, insSearch: '' }),
    natResults: all.slice(0, 60).map(p => ({
      name: p[0], bg: self.cbg(self.flag(p[1]), 'cover'),
      pick: () => self.setState(x => ({ insDraft: { ...(x.insDraft || {}), nat: p[0] }, insNatPick: false, insSearch: '' })),
    })),
    setFirst: v => setDraft('first', v), setLast: v => setDraft('last', v),
    setDocType: v => setDraft('docType', v), setDocNum: v => setDraft('docNum', v),
    setBirth: v => setDraft('birth', v),
    draftOk, draftOff: !draftOk,
    saveDraft,
    // Cancelar descarta SÓLO el viajero en curso, nunca los ya añadidos (spec §3).
    cancelDraft: () => self.setState({ insSheet: '', insDraft: null, insDraftIdx: null, insNatPick: false, insSearch: '' }),

    // --- checkout Shopify (tanda 2) -------------------------------------------------------
    stepInfo: step === 'info', stepPay: step === 'pay',
    // El importe NO se recalcula en el checkout: es el que cotizó el formulario.
    orderTotal: money(total) + ' ' + cur.code,
    orderShort: money(total),
    orderPlan: 'Plan ' + plan.name,
    orderTrip: (s.insDest || '—') + ' · ' + days + (days === 1 ? ' day' : ' days') + ' · ' + pax + (pax === 1 ? ' traveller' : ' travellers'),
    summaryOpen: !!s.insSummary,
    toggleSummary: () => self.setState({ insSummary: !s.insSummary }),
    email, emailOk,
    emailErr: email !== '' && !emailOk ? 'Enter a valid email address.' : '',
    emailStatus: email !== '' && !emailOk ? 'error' : 'default',
    setEmail: v => setB('insEmail', v),
    news: !!s.insNews, toggleNews: () => self.setState({ insNews: !s.insNews }),
    billCountry: bill.country, billFirst: bill.first, billLast: bill.last, billAddr: bill.addr,
    billProv: bill.prov, billCity: bill.city, billZip: bill.zip, billPhone: bill.phone,
    setBillCountry: v => self.setState({ insBillCountry: v }),
    setBillFirst: v => setB('insBillFirst', v), setBillLast: v => setB('insBillLast', v),
    setBillAddr: v => setB('insBillAddr', v), setBillProv: v => setB('insBillProv', v),
    setBillCity: v => setB('insBillCity', v), setBillZip: v => setB('insBillZip', v),
    setBillPhone: v => setB('insBillPhone', v),
    billCountries: HF.ins.ELIGIBLE.slice(0, 24),
    infoOff: !infoOk,
    toPayment: () => { if (infoOk) self.setState({ insStep: 'pay' }); },
    toInfo: () => self.setState({ insStep: 'info' }),
    cardNum: card.num, cardExp: card.exp, cardCvc: card.cvc, cardName: card.name,
    setCardNum: v => setB('insCardNum', fmtCardNum(typeof v === 'string' ? v : (v && v.target ? v.target.value : ''))),
    setCardExp: v => setB('insCardExp', fmtExp(typeof v === 'string' ? v : (v && v.target ? v.target.value : ''))),
    setCardCvc: v => setB('insCardCvc', fmtCvc(typeof v === 'string' ? v : (v && v.target ? v.target.value : ''))),
    setCardName: v => setB('insCardName', fmtName(typeof v === 'string' ? v : (v && v.target ? v.target.value : ''))),
    // Marcas de cartera: la del DS. Google Pay se sirve con su PNG real porque el nombre que
    // el bundle apunta por defecto (`google-pay-button.svg`) no existe en el set y sale rota.
    gpayMark: 'payment/google-pay.png',
    remember: !!s.insRemember, toggleRemember: () => self.setState({ insRemember: !s.insRemember }),
    payOff: !cardOk || paying,
    paying,
    payNow: runPayment,

    // --- resultado ------------------------------------------------------------------------
    purchased: !!s.insPurchased,
    notPurchased: !s.insPurchased,
    // El seguro comprado se ve como un EXTRA más del pedido, no como una confirmación suelta.
    extraLine: 'Intermundial · Travel insurance',
    extraQty: 'x' + pax,
    // Sin cobro no hay póliza: el error mantiene el importe SIN cobrar y la configuración viva.
    notCharged: 'Amount not charged',
    recover: [
      { icon: 'account_balance', title: 'Check your bank balance', body: 'Ensure there are enough funds.' },
      { icon: 'credit_card', title: 'Double-check your card details', body: 'And try again.' },
      { icon: 'credit_score', title: 'Try a different card', body: 'if needed.' },
    ],
    // Reintentar vuelve al PAGO con todo puesto: no se rehace la cotización (spec §6).
    retry: () => self.setState({ insStep: 'pay', screen: 'insCheckout', stack: [] }),
    toPurchases: () => self.goTab('purchases'),
  };
};
