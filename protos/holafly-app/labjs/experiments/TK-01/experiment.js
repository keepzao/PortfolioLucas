// TK-01 · Travel Kit — manifest (25-nov-2026). Innovation Lab idea based on the Claude Design study «Travel Kit v9».
// A new «Travel kit» tab in the bottom tab bar (same entrance pattern as Phone Number's «Numbers» tab) gathers the
// partner services Holafly already sells or plans to sell: travel insurance (Intermundial), flight & luggage protection
// (AirHelp), Instant Doctor (Meeting Doctors) and Online Vet, plus partner discounts. First visit = a short cinematic
// film that sells the idea; then the kit: add services, one checkout, one payment. Everything is simulated: no payment,
// no policy, no partner call. Lab only: the production entry never loads this file.
(function () {
  const reset = () => { const F = window.HOLAFLY_LAB && window.HOLAFLY_LAB.FLOWS && window.HOLAFLY_LAB.FLOWS['TK-01']; if (F) { F._tabAnim = 0; F._tabHide = 0; F._revealAt = 0; F._filmKey = ''; } };
  const T = (tk) => { reset(); return { screen: 'home', tab: 'home', tk: Object.assign({}, tk) }; };
  HOLAFLY_LAB.register({
    id: 'TK-01', slug: 'travel-kit', label: 'Travel Kit', status: 'experimental',
    baseline: 'prod', owner: 'Innovation Lab', targetMoment: 'pre-trip · after buying an eSIM',
    dataMode: 'SIMULATED', targetUser: 'Traveler with a Holafly eSIM for an upcoming trip (Japan, 12–26 March in the prototype)',
    experimentType: 'Concept test · cross-sell',
    hypothesis: 'Travelers who already trust Holafly for data will add protection and care to the same trip when it lives one tap away in the tab bar, is explained in seconds and is paid in a single checkout.',
    researchQuestion: 'Do travelers notice the new tab, understand what each service covers, and build a kit? Which services do they add, and does the single checkout feel safe?',
    participantTask: 'You have a Holafly eSIM for Japan. Explore the app and prepare anything else you would want for the trip.',
    primarySuccessSignal: 'Participant opens Travel kit from the tab bar, adds at least one service and reaches the payment step without help.',
    failureSignal: 'Participant ignores the tab, reads the services as ads, cannot tell what is covered, or thinks the eSIM price changed.',
    surfaces: ['home', 'tabbar'], devices: ['ios', 'android'], deviceAxis: false, dependencies: [],
    lastUpdated: '2026-11-26',
    // 26-nov · review with Ángel, Harsh and Mariana: intro in 2 steps · insurance opens the Holafly insurance page (no in-app
    // checkout yet) · top-2 hero products · grouped by purpose (card sorting). B = that layout, C = the 25-nov list.
    // 26-nov afternoon · A = v2 from the «Travel Kit discovery» deck: eSIM as step one done, card-sort families with our
    // names, open cards (anchor benefit · cover rule · who · trip total), «Recommended» by traveller type, Ultra included.
    variants: [{ id: 'control', label: 'Control (no tab)' }, { id: 'A', label: 'v2 · research' }, { id: 'B', label: 'Hero + groups' }, { id: 'C', label: 'List · all equal' }],
    defaultScenario: 'tk-home-first-visit',
    scenarios: [
      { id: 'tk-home-first-visit', label: 'Home · Travel kit tab appears', hint: 'Home settles, the Travel kit tab enters the tab bar and a callout points at it', patch: () => T({}) },
      { id: 'tk-film', label: 'First visit · Intro', hint: 'Two steps, «Next» to move on', patch: () => T({ open: true, view: 'film', shot: 0 }) },
      { id: 'tk-returning', label: 'Returning visit', hint: 'Intro already seen · the tab enters without the callout · tap it to open the kit', patch: () => T({ introDone: true, known: true }) },
      { id: 'tk-hub', label: 'Travel kit · Empty', hint: 'Nothing added yet', patch: () => T({ open: true, view: 'hub', introDone: true, known: true }) },
      { id: 'tk-two', label: 'Two services added', hint: 'Flight protection and Online Vet in the kit · cart bar visible', patch: () => T({ open: true, view: 'hub', introDone: true, known: true, added: { flight: true, vet: true } }) },
      { id: 'tk-three', label: 'Kit complete', hint: 'Flight protection, Instant Doctor and Online Vet in the kit', patch: () => T({ open: true, view: 'hub', introDone: true, known: true, added: { flight: true, doc: true, vet: true } }) },
      { id: 'tk-checkout', label: 'Checkout', hint: 'One payment for the kit · simulated', patch: () => T({ open: true, view: 'hub', introDone: true, known: true, added: { flight: true, doc: true }, people: { flight: 2 }, checkout: true }) },
      { id: 'tk-done', label: 'Kit ready', hint: 'After the simulated payment', patch: () => T({ open: true, view: 'done', introDone: true, known: true, added: {}, people: { flight: 2 }, bought: { flight: true, doc: true }, paidIds: ['flight', 'doc'] }) },
      { id: 'tk-frequent', label: 'Frequent traveller', hint: 'v2 · same structure, «Recommended» moves to VIP lounges', patch: () => T({ open: true, view: 'hub', introDone: true, known: true, traveller: 'frequent' }) },
      { id: 'tk-ultra', label: 'Ultra plan', hint: 'v2 · flight protection and Instant Doctor show «Included»', patch: () => T({ open: true, view: 'hub', introDone: true, known: true, ultra: true }) },
      { id: 'tk-active', label: 'Kit active', hint: 'Back in the kit after paying · services marked Active', patch: () => T({ open: true, view: 'hub', introDone: true, known: true, added: {}, bought: { flight: true, doc: true }, people: { flight: 2 } }) },
    ],
  });
})();

;
// TK-01 · Travel Kit — flow. Namespace `tk`. Own markup (data-lab="TK-01-*"), own events (tk_*), own CSS (#tk-css).
//
//   Home ── tab bar «Travel kit» enters (like «Numbers») ──► first time: Film (3 shots) ──► Kit
//                                                            later: Kit
//   Kit: hero (trip + kit slots) · 4 services (accordion, add/remove) · Japan guide · partner discounts
//        └ cart bar ─► Checkout sheet ─► (simulated payment) ─► «Your kit is ready» ─► Kit (Active)
//
// Copy lives in COPY (EN/ES/PT) and follows the prototype language (window.HOLAFLY_LANG). The block carries
// translate="no" so the DOM i18n layer leaves it alone. Prices are the study's (v9), in EUR, simulated.
HOLAFLY_LAB.registerFlow('TK-01', (function () {
  const flow = {};
  const A = 'lab/experiments/TP-01/assets/'; // reuses the Lab's own Japan photography (credits in TP-01/assets/CREDITS.json)
  flow.PHOTOS = { dusk: A + 'shibuyasky.jpg', fuji: A + 'tokyo-cover.jpg', lake: A + 'tokyo/hakone.jpg', city: A + 'tokyo/shibuya.jpg' };
  const DAYS = 14;
  const TIER = { premium: 37.54, essential: 20.18 }; // v9 tier for a 14-day trip, per traveler
  const FROM = { premium: 2.41, essential: 1.48 };
  const PRICE = { flight: 9.99, doc: 7.99, vet: 7.99 };
  const ORDER = ['ins', 'flight', 'doc', 'vet'];
  const KIT = ['flight', 'doc', 'vet']; // 26-nov · what can go in the kit; insurance is sold on the Holafly insurance page for now
  const ICON = { ins: 'health_and_safety', flight: 'flight', doc: 'stethoscope', vet: 'pets' };

  // ---------------- copy ----------------
  const COPY = {
    en: {
      tab: 'Travel kit', title: 'Travel kit', trip: 'Japan · 12–26 Mar', heroA: 'More than data.', heroB: 'Travel worry-free.',
      heroSub: '', coins: 'Earn HolaCoins with every service.',
      meter0: 'Your kit is empty', meterN: (n) => n + ' of 3 in your kit',
      insCta: 'Get insurance', insNote: 'Opens the Holafly insurance page', tInsPage: 'Opening the Holafly insurance page…',
      gProt: 'Protection', gProtS: 'For the unexpected.', gCare: 'More care', gExp: 'Experiences', gExpS: 'Partner discounts.', gDig: 'Digital safety', gDigS: 'Browse safely abroad.',
      aAdd: (t) => 'Add ' + t, aRemove: (t) => 'Remove ' + t, meterDone: 'Your trip is protected',
      recommended: 'Recommended', popular: 'Most popular', inKit: 'In your kit', active: 'Active', add: 'Add to kit', remove: 'Remove', coverage: 'See full coverage',
      travelers: 'Travelers', who: 'Who is traveling?', tv: (n) => n + (n === 1 ? ' traveler' : ' travelers'), days: DAYS + ' days', perTrip: 'Per trip', total: ' total',
      from: (p) => 'From ' + p, rateUnit: ' · ' + DAYS + ' days',
      svc: {
        ins: { title: 'Travel insurance', unit: 'per day', partner: 'With Intermundial', desc: 'From departure to return home.',
          premium: ['Medical up to €600,000', 'Unlimited repatriation', 'Luggage up to €750', '+27 more covers'],
          essential: ['Medical up to €50,000', 'Medical repatriation', 'Luggage up to €300', '+6 more covers'] },
        flight: { title: 'Flight & luggage protection', unit: 'per person', partner: 'With AirHelp', desc: 'No fees. You keep 100% of the payout.',
          inc: ['Up to €6,000 for cancellations', '€150 in 24 h for a late bag', '24/7 chat'] },
        doc: { title: 'Instant Doctor', unit: 'per trip', partner: 'With Meeting Doctors', desc: 'A doctor by chat or video, 24/7.',
          inc: ['Unlimited consultations', 'Pediatrics and more'],
          included: 'Included', includedUnit: 'with your insurance', needs: 'Already included in your insurance.' },
        vet: { title: 'Online Vet', unit: 'per trip', partner: '', desc: 'A vet by chat or video.',
          inc: ['Whether your pet travels or stays home'] },
      },
      guideH: 'Exclusive for you', guideT: 'Japan travel guide', guideS: 'Transport, money and tips. Free.',
      benH: 'Travel benefits', benS: 'Partner discounts.',
      ben: [['Save 10%', 'Luggage storage', 'Bounce'], ['Save 32%', 'Airport lounge', 'Dragonpass'], ['Save 10%', 'Airport transfers', 'Mozio'], ['€1 per month', 'VPN for 3 months', 'Proton']],
      cart: (n) => n + (n === 1 ? ' service in your kit' : ' services in your kit'), cont: 'Continue',
      sheetT: 'Your travel kit', idT: 'One more step', idS: 'After paying, add each traveler\'s ID. About 3 min.',
      summary: 'Summary', totalL: 'Total', pay: (p) => 'Pay ' + p, paying: 'Paying…', payNote: 'One payment for everything.', proto: 'Prototype · no real payment',
      doneT: 'Your kit is ready', doneS: 'You\'re covered in Japan, 12–26 Mar.', confirmed: 'Confirmed',
      coinsEarned: (n) => '+' + n + ' HolaCoins with this purchase', idCta: 'Add travelers\' IDs · 3 min', back: 'Back to Travel kit',
      skip: 'Skip', film: [
        { k: 'Japan · 12 Mar', a: 'Your eSIM is ready.', b: 'And the rest of your trip?' },
        { k: 'Things happen', rows: ['Flight cancelled', 'Bag lost', 'Doctor at 2 a.m.'], ok: 'Covered' },
        { k: 'New in Holafly', a: 'More than data.', b: 'Travel worry-free.', s: 'Insurance, flights and a doctor. One payment.', cta: 'Build my kit', later: 'Not now' },
      ],
      next: 'Next', calloutNew: 'New', callout: 'Protect your trip',
      tGuide: 'Japan guide (simulated)', tPartner: (p) => 'Opens ' + p + '\'s website (simulated)', tId: 'Traveler details (simulated)', tSupport: 'Support (simulated)',
      aDec: 'Remove traveler', aInc: 'Add traveler', aClose: 'Close', aFilm: 'Travel kit introduction',
    },
    es: {
      tab: 'Kit de viaje', title: 'Kit de viaje', trip: 'Japón · 12–26 mar', heroA: 'Más que datos.', heroB: 'Viaja sin preocupaciones.',
      heroSub: '', coins: 'Gana HolaCoins con cada servicio.',
      meter0: 'Tu kit está vacío', meterN: (n) => n + ' de 3 en tu kit',
      insCta: 'Contratar seguro', insNote: 'Abre la página de seguros de Holafly', tInsPage: 'Abriendo la página de seguros de Holafly…',
      gProt: 'Protección', gProtS: 'Para los imprevistos.', gCare: 'Más cuidado', gExp: 'Experiencias', gExpS: 'Descuentos de partners.', gDig: 'Seguridad digital', gDigS: 'Navega seguro fuera.',
      aAdd: (t) => 'Añadir ' + t, aRemove: (t) => 'Quitar ' + t, meterDone: 'Tu viaje está protegido',
      recommended: 'Recomendado', popular: 'Más popular', inKit: 'En tu kit', active: 'Activo', add: 'Añadir al kit', remove: 'Quitar', coverage: 'Ver cobertura completa',
      travelers: 'Viajeros', who: '¿Quién viaja?', tv: (n) => n + (n === 1 ? ' viajero' : ' viajeros'), days: DAYS + ' días', perTrip: 'Por viaje', total: ' en total',
      from: (p) => 'Desde ' + p, rateUnit: ' · ' + DAYS + ' días',
      svc: {
        ins: { title: 'Seguro de viaje', unit: 'por día', partner: 'Con Intermundial', desc: 'Desde que sales hasta que vuelves.',
          premium: ['Médico hasta 600.000 €', 'Repatriación ilimitada', 'Equipaje hasta 750 €', '+27 coberturas más'],
          essential: ['Médico hasta 50.000 €', 'Repatriación médica', 'Equipaje hasta 300 €', '+6 coberturas más'] },
        flight: { title: 'Protección de vuelo y equipaje', unit: 'por persona', partner: 'Con AirHelp', desc: 'Sin comisión. Te quedas el 100%.',
          inc: ['Hasta 6.000 € por cancelaciones', '150 € en 24 h si tu maleta se retrasa', 'Chat 24/7'] },
        doc: { title: 'Instant Doctor', unit: 'por viaje', partner: 'Con Meeting Doctors', desc: 'Un médico por chat o vídeo, 24/7.',
          inc: ['Consultas ilimitadas', 'Pediatría y más'],
          included: 'Incluido', includedUnit: 'con tu seguro', needs: 'Ya incluido en tu seguro.' },
        vet: { title: 'Veterinario online', unit: 'por viaje', partner: '', desc: 'Un veterinario por chat o vídeo.',
          inc: ['Viaje tu mascota o se quede en casa'] },
      },
      guideH: 'Exclusivo para ti', guideT: 'Guía de viaje de Japón', guideS: 'Transporte, dinero y consejos. Gratis.',
      benH: 'Beneficios de viaje', benS: 'Descuentos de partners.',
      ben: [['Ahorra 10%', 'Consigna de equipaje', 'Bounce'], ['Ahorra 32%', 'Sala VIP del aeropuerto', 'Dragonpass'], ['Ahorra 10%', 'Traslados al aeropuerto', 'Mozio'], ['1 € al mes', 'VPN por 3 meses', 'Proton']],
      cart: (n) => n + (n === 1 ? ' servicio en tu kit' : ' servicios en tu kit'), cont: 'Continuar',
      sheetT: 'Tu kit de viaje', idT: 'Un paso más', idS: 'Tras pagar, añade el documento de cada viajero. Unos 3 min.',
      summary: 'Resumen', totalL: 'Total', pay: (p) => 'Pagar ' + p, paying: 'Pagando…', payNote: 'Un solo pago para todo.', proto: 'Prototipo · sin pago real',
      doneT: 'Tu kit está listo', doneS: 'Estás cubierto en Japón, 12–26 mar.', confirmed: 'Confirmado',
      coinsEarned: (n) => '+' + n + ' HolaCoins con esta compra', idCta: 'Añadir documentos · 3 min', back: 'Volver al kit de viaje',
      skip: 'Saltar', film: [
        { k: 'Japón · 12 mar', a: 'Tu eSIM está lista.', b: '¿Y el resto de tu viaje?' },
        { k: 'Las cosas pasan', rows: ['Vuelo cancelado', 'Maleta perdida', 'Médico a las 2 a. m.'], ok: 'Cubierto' },
        { k: 'Nuevo en Holafly', a: 'Más que datos.', b: 'Viaja sin preocupaciones.', s: 'Seguro, vuelos y médico. Un pago.', cta: 'Armar mi kit', later: 'Ahora no' },
      ],
      next: 'Siguiente', calloutNew: 'Nuevo', callout: 'Protege tu viaje',
      tGuide: 'Guía de Japón (simulada)', tPartner: (p) => 'Abre la web de ' + p + ' (simulado)', tId: 'Datos de los viajeros (simulado)', tSupport: 'Soporte (simulado)',
      aDec: 'Quitar viajero', aInc: 'Añadir viajero', aClose: 'Cerrar', aFilm: 'Presentación del kit de viaje',
    },
    pt: {
      tab: 'Kit de viagem', title: 'Kit de viagem', trip: 'Japão · 12–26 mar', heroA: 'Mais que dados.', heroB: 'Viaje sem preocupação.',
      heroSub: '', coins: 'Ganhe HolaCoins a cada serviço.',
      meter0: 'Seu kit está vazio', meterN: (n) => n + ' de 3 no seu kit',
      insCta: 'Contratar seguro', insNote: 'Abre a página de seguro da Holafly', tInsPage: 'Abrindo a página de seguro da Holafly…',
      gProt: 'Proteção', gProtS: 'Para os imprevistos.', gCare: 'Mais cuidado', gExp: 'Experiências', gExpS: 'Descontos de parceiros.', gDig: 'Segurança digital', gDigS: 'Navegue seguro fora.',
      aAdd: (t) => 'Adicionar ' + t, aRemove: (t) => 'Remover ' + t, meterDone: 'Sua viagem está protegida',
      recommended: 'Recomendado', popular: 'Mais popular', inKit: 'No seu kit', active: 'Ativo', add: 'Adicionar ao kit', remove: 'Remover', coverage: 'Ver cobertura completa',
      travelers: 'Viajantes', who: 'Quem vai viajar?', tv: (n) => n + (n === 1 ? ' viajante' : ' viajantes'), days: DAYS + ' dias', perTrip: 'Por viagem', total: ' no total',
      from: (p) => 'A partir de ' + p, rateUnit: ' · ' + DAYS + ' dias',
      svc: {
        ins: { title: 'Seguro viagem', unit: 'por dia', partner: 'Com Intermundial', desc: 'Da ida até a volta para casa.',
          premium: ['Médico até € 600.000', 'Repatriação ilimitada', 'Bagagem até € 750', '+27 coberturas'],
          essential: ['Médico até € 50.000', 'Repatriação médica', 'Bagagem até € 300', '+6 coberturas'] },
        flight: { title: 'Proteção de voo e bagagem', unit: 'por pessoa', partner: 'Com AirHelp', desc: 'Sem taxa. Você fica com 100%.',
          inc: ['Até € 6.000 por cancelamentos', '€ 150 em 24 h se a mala atrasar', 'Chat 24/7'] },
        doc: { title: 'Instant Doctor', unit: 'por viagem', partner: 'Com Meeting Doctors', desc: 'Um médico por chat ou vídeo, 24/7.',
          inc: ['Consultas ilimitadas', 'Pediatria e mais'],
          included: 'Incluído', includedUnit: 'com seu seguro', needs: 'Já incluído no seu seguro.' },
        vet: { title: 'Veterinário online', unit: 'por viagem', partner: '', desc: 'Um veterinário por chat ou vídeo.',
          inc: ['Seu pet viajando ou em casa'] },
      },
      guideH: 'Exclusivo para você', guideT: 'Guia de viagem do Japão', guideS: 'Transporte, dinheiro e dicas. Grátis.',
      benH: 'Benefícios de viagem', benS: 'Descontos de parceiros.',
      ben: [['Economize 10%', 'Guarda-volumes', 'Bounce'], ['Economize 32%', 'Sala VIP do aeroporto', 'Dragonpass'], ['Economize 10%', 'Transfer do aeroporto', 'Mozio'], ['€ 1 por mês', 'VPN por 3 meses', 'Proton']],
      cart: (n) => n + (n === 1 ? ' serviço no seu kit' : ' serviços no seu kit'), cont: 'Continuar',
      sheetT: 'Seu kit de viagem', idT: 'Mais um passo', idS: 'Depois de pagar, adicione o documento de cada viajante. Uns 3 min.',
      summary: 'Resumo', totalL: 'Total', pay: (p) => 'Pagar ' + p, paying: 'Pagando…', payNote: 'Um só pagamento para tudo.', proto: 'Protótipo · sem pagamento real',
      doneT: 'Seu kit está pronto', doneS: 'Você está coberto no Japão, 12–26 mar.', confirmed: 'Confirmado',
      coinsEarned: (n) => '+' + n + ' HolaCoins com esta compra', idCta: 'Adicionar documentos · 3 min', back: 'Voltar ao kit de viagem',
      skip: 'Pular', film: [
        { k: 'Japão · 12 mar', a: 'Seu eSIM está pronto.', b: 'E o resto da viagem?' },
        { k: 'Imprevistos acontecem', rows: ['Voo cancelado', 'Mala perdida', 'Médico às 2h'], ok: 'Coberto' },
        { k: 'Novo na Holafly', a: 'Mais que dados.', b: 'Viaje sem preocupação.', s: 'Seguro, voos e médico. Um pagamento.', cta: 'Montar meu kit', later: 'Agora não' },
      ],
      next: 'Próximo', calloutNew: 'Novo', callout: 'Proteja sua viagem',
      tGuide: 'Guia do Japão (simulado)', tPartner: (p) => 'Abre o site da ' + p + ' (simulado)', tId: 'Dados dos viajantes (simulado)', tSupport: 'Suporte (simulado)',
      aDec: 'Remover viajante', aInc: 'Adicionar viajante', aClose: 'Fechar', aFilm: 'Apresentação do kit de viagem',
    },
  };
  const lang = () => { const l = (window.HOLAFLY_LANG || 'en').slice(0, 2); return COPY[l] ? l : 'en'; };
  flow.copy = () => COPY[lang()];
  // 26-nov · v2 copy (variant A), from the «Travel Kit discovery» deck (UXR0223, UXR0234, EX0040, UXR0198 + market research)
  const V2 = {
    en: { ready: (n, t) => n + ' of ' + t + ' ready', esim: 'eSIM', flight: 'Flight & bag', doc: 'Doctor',
      guideB: 'Free with your eSIM', guideS: 'Transport, money and tips.',
      gProt: 'Trip protection', gProtS: 'For when things go wrong.', gAir: 'Airport & destination', gAirS: 'Partner deals · opens their site',
      gDig: 'Digital tools', gDigS: 'Already in your app: ad blocker and safe browsing.', gMore: 'More services',
      insA: 'Medical cover up to €600,000', insR: 'From departure to return · 12–26 Mar', insW: 'For you and your companions',
      fromTotal: (p) => 'From ' + p, for14: 'for 14 days', daily: (p) => p + ' a day', seePlans: 'See plans', insNote: 'On the Holafly insurance page',
      flA: '€150 in 24 h if your bag is late', flR: 'Your flights to and from Japan, 12–26 Mar', flTop: 'Works on top of your card or policy.',
      docA: 'Chat with a doctor, 24/7', vetA: 'A vet by chat or video', vetW: 'For travellers with pets',
      forTrip: 'for your trip', perPerson: (p) => p + ' per traveller', coins: (n) => '+' + n + ' HolaCoins',
      included: 'Included', inPlan: 'In your Ultra plan', who: 'Travellers',
      air: [['Save 32%', 'VIP lounges', 'Dragonpass'], ['Save 10%', 'Airport transfers', 'Mozio'], ['Save 10%', 'Luggage storage', 'Bounce']],
      dig: [['€1 a month', 'VPN · 3 months', 'Proton']], opens: (p) => 'Opens ' + p,
      bar: (n) => n + (n === 1 ? ' extra' : ' extras'), confirm: 'Confirm', payWith: 'Visa •••• 4242 · saved card', names: 'Next, add your travellers\' names.',
      doneS: 'Each service sends its own confirmation.', namesCta: 'Add travellers\' names · 1 min',
      activeH: 'Active on this trip', claim: 'Report a delay or lost bag', chat: 'Chat with a doctor', tClaim: 'AirHelp claim (simulated)', tChat: 'Doctor chat (simulated)', tNames: 'Travellers\' names (simulated)' },
    es: { ready: (n, t) => n + ' de ' + t + ' listos', esim: 'eSIM', flight: 'Vuelo y maleta', doc: 'Médico',
      guideB: 'Gratis con tu eSIM', guideS: 'Transporte, dinero y consejos.',
      gProt: 'Protección del viaje', gProtS: 'Para cuando algo sale mal.', gAir: 'Aeropuerto y destino', gAirS: 'Ofertas de partners · abre su web',
      gDig: 'Herramientas digitales', gDigS: 'Ya en tu app: bloqueador de anuncios y navegación segura.', gMore: 'Más servicios',
      insA: 'Cobertura médica hasta 600.000 €', insR: 'Desde que sales hasta que vuelves · 12–26 mar', insW: 'Para ti y tus acompañantes',
      fromTotal: (p) => 'Desde ' + p, for14: 'por 14 días', daily: (p) => p + ' al día', seePlans: 'Ver planes', insNote: 'En la página de seguros de Holafly',
      flA: '150 € en 24 h si tu maleta llega tarde', flR: 'Tus vuelos de ida y vuelta a Japón, 12–26 mar', flTop: 'Suma a tu tarjeta o seguro.',
      docA: 'Chat con un médico, 24/7', vetA: 'Un veterinario por chat o vídeo', vetW: 'Para quien viaja con mascota',
      forTrip: 'por tu viaje', perPerson: (p) => p + ' por viajero', coins: (n) => '+' + n + ' HolaCoins',
      included: 'Incluido', inPlan: 'En tu plan Ultra', who: 'Viajeros',
      air: [['Ahorra 32%', 'Salas VIP', 'Dragonpass'], ['Ahorra 10%', 'Traslados al aeropuerto', 'Mozio'], ['Ahorra 10%', 'Consigna de equipaje', 'Bounce']],
      dig: [['1 € al mes', 'VPN · 3 meses', 'Proton']], opens: (p) => 'Abre ' + p,
      bar: (n) => n + (n === 1 ? ' extra' : ' extras'), confirm: 'Confirmar', payWith: 'Visa •••• 4242 · tarjeta guardada', names: 'Luego, añade los nombres de los viajeros.',
      doneS: 'Cada servicio envía su confirmación.', namesCta: 'Añadir nombres · 1 min',
      activeH: 'Activo en este viaje', claim: 'Reclamar retraso o maleta', chat: 'Hablar con un médico', tClaim: 'Reclamación AirHelp (simulada)', tChat: 'Chat médico (simulado)', tNames: 'Nombres de los viajeros (simulado)' },
    pt: { ready: (n, t) => n + ' de ' + t + ' prontos', esim: 'eSIM', flight: 'Voo e mala', doc: 'Médico',
      guideB: 'Grátis com seu eSIM', guideS: 'Transporte, dinheiro e dicas.',
      gProt: 'Proteção da viagem', gProtS: 'Para quando algo dá errado.', gAir: 'Aeroporto e destino', gAirS: 'Ofertas de parceiros · abre o site deles',
      gDig: 'Ferramentas digitais', gDigS: 'Já no seu app: bloqueador de anúncios e navegação segura.', gMore: 'Mais serviços',
      insA: 'Cobertura médica até € 600.000', insR: 'Da ida até a volta · 12–26 mar', insW: 'Para você e seus acompanhantes',
      fromTotal: (p) => 'A partir de ' + p, for14: 'por 14 dias', daily: (p) => p + ' por dia', seePlans: 'Ver planos', insNote: 'Na página de seguro da Holafly',
      flA: '€ 150 em 24 h se sua mala atrasar', flR: 'Seus voos de ida e volta ao Japão, 12–26 mar', flTop: 'Soma ao seu cartão ou seguro.',
      docA: 'Chat com um médico, 24/7', vetA: 'Um veterinário por chat ou vídeo', vetW: 'Para quem viaja com pet',
      forTrip: 'pela viagem', perPerson: (p) => p + ' por viajante', coins: (n) => '+' + n + ' HolaCoins',
      included: 'Incluído', inPlan: 'No seu plano Ultra', who: 'Viajantes',
      air: [['Economize 32%', 'Salas VIP', 'Dragonpass'], ['Economize 10%', 'Transfer do aeroporto', 'Mozio'], ['Economize 10%', 'Guarda-volumes', 'Bounce']],
      dig: [['€ 1 por mês', 'VPN · 3 meses', 'Proton']], opens: (p) => 'Abre ' + p,
      bar: (n) => n + (n === 1 ? ' extra' : ' extras'), confirm: 'Confirmar', payWith: 'Visa •••• 4242 · cartão salvo', names: 'Depois, adicione os nomes dos viajantes.',
      doneS: 'Cada serviço envia a própria confirmação.', namesCta: 'Adicionar nomes · 1 min',
      activeH: 'Ativo nesta viagem', claim: 'Reclamar atraso ou mala', chat: 'Falar com um médico', tClaim: 'Reclamação AirHelp (simulada)', tChat: 'Chat médico (simulado)', tNames: 'Nomes dos viajantes (simulado)' },
  };
  flow.v2 = () => V2[lang()];
  const money = (n) => {
    const l = lang(); const s = n.toFixed(2);
    if (l === 'en') return '€' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const c = s.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return l === 'es' ? c + ' €' : '€ ' + c;
  };
  flow.money = money;

  // ---------------- state ----------------
  flow.defaultState = function () { return { tk: {
    open: false,      // the Travel kit tab is the current destination
    view: 'hub',      // 'film' · 'hub' · 'done'
    shot: 0,          // film shot 0..2
    introDone: false, // the film was seen or skipped in this session
    known: false,     // returning visitor: no «New» marker on the tab
    sec: 'ins',       // expanded service
    plan: 'premium',
    people: { ins: 1, flight: 1 },
    traveller: 'tourist', // v2 · 'tourist' | 'frequent' (EX0040): changes which service carries «Recommended»
    ultra: false,         // v2 · Ultra plan: AirHelp+ and Meeting Doctors already included
    added: {},        // in the kit, not paid
    bought: {},       // paid in this prototype session (simulated)
    checkout: false, sheetOut: false, paying: false,
    bump: 0,          // restarts the cart micro-animations
    hubIn: 0,         // restarts the kit entrance
  } }; };
  const D = () => flow.defaultState().tk;
  const get = self => Object.assign(D(), (self.state && self.state.tk) || {});
  const set = (self, patch) => self.setState(x => { const cur = Object.assign(D(), x.tk || {}); return { tk: Object.assign({}, cur, typeof patch === 'function' ? patch(cur) : patch) }; });
  const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const capture = self => { try { return self.Q.get('embed') === '1' && self.Q.get('motion') !== 'on'; } catch (e) { return false; } };
  const still = self => reduce() || capture(self);
  flow.counts = {};
  let ctx = { variant: 'A', scenario: '' };
  const track = (self, name, extra) => {
    const n = (flow.counts[name] = (flow.counts[name] || 0) + 1);
    HOLAFLY_LAB.log(self, name, Object.assign({ experiment: 'TK-01', variant: ctx.variant, scenario: ctx.scenario || '', n, first: n === 1 }, extra || {}));
  };

  // ---------------- pricing ----------------
  const docCovered = () => false; // 26-nov · insurance is bought outside the kit, so Instant Doctor is always sold on its own here
  const amount = (g, id) => id === 'ins' ? TIER[g.plan] * (g.people.ins || 1) : id === 'flight' ? PRICE.flight * (g.people.flight || 1) : PRICE[id];
  const cartIds = g => KIT.filter(id => g.added[id] && !g.bought[id]);

  // ---------------- actions ----------------
  const openKit = (self, from) => {
    const g = get(self);
    const film = !g.introDone && !g.known;
    track(self, 'tk_tab_opened', { from, first: film });
    flow.cleanTab();
    set(self, x => ({ open: true, view: film ? 'film' : 'hub', shot: 0, hubIn: x.hubIn + 1 }));
  };
  const closeKit = (self) => set(self, { open: false, checkout: false, sheetOut: false });
  flow.closeKit = closeKit;
  // 26-nov · interim (Ángel): insurance links out to the page where Holafly sells it today. In the prototype that page is
  // the app's own travel-insurance screen.
  const insGo = (self) => { const C = flow.copy(); track(self, 'tk_insurance_page_opened', {}); self.flashToast && self.flashToast(C.tInsPage); closeKit(self); setTimeout(() => { try { self.go('insLanding'); } catch (e) {} }, 60); };
  const toHub = (self, via) => { track(self, 'tk_film_finished', { via }); set(self, x => ({ view: 'hub', introDone: true, known: true, hubIn: x.hubIn + 1 })); };
  const flyToCart = (self, id) => {
    if (still(self)) return;
    setTimeout(() => {
      try {
        const phone = document.querySelector('[data-lab="TK-01-tab"]'); if (!phone) return;
        const src = phone.querySelector('[data-tk-svc="' + id + '"] .tk-svc-ic');
        const dst = phone.querySelector('.tk-cart-ic') || phone.querySelector('.tk-hero');
        if (!src || !dst) return;
        const host = phone; const hr = host.getBoundingClientRect(); const zf = (hr.width / (host.offsetWidth || hr.width)) || 1;
        const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
        const el = document.createElement('span'); el.className = 'tk-fly'; el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<span class="msr">' + ICON[id] + '</span>';
        el.style.left = ((a.left - hr.left) / zf) + 'px'; el.style.top = ((a.top - hr.top) / zf) + 'px';
        host.appendChild(el);
        const dx = ((b.left + b.width / 2) - (a.left + a.width / 2)) / zf, dy = ((b.top + b.height / 2) - (a.top + a.height / 2)) / zf;
        const anim = el.animate([
          { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
          { transform: 'translate(' + dx * .45 + 'px,' + (dy * .45 - 90) + 'px) scale(1.25) rotate(-14deg)', opacity: 1, offset: .45 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.35) rotate(8deg)', opacity: .2 },
        ], { duration: 720, easing: 'cubic-bezier(.45,0,.2,1)' });
        anim.onfinish = () => { el.remove(); const t = host.querySelector('.tk-cart-ic'); if (t && t.animate) t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28) rotate(-8deg)' }, { transform: 'scale(.94)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' }); };
      } catch (e) {}
    }, 40);
  };
  const toggleAdd = (self, id) => {
    const g = get(self); const now = !g.added[id];
    track(self, now ? 'tk_service_added' : 'tk_service_removed', { service: id, plan: id === 'ins' ? g.plan : '' });
    set(self, x => ({ added: Object.assign({}, x.added, { [id]: now }), sec: now ? '' : x.sec, bump: x.bump + 1 }));
    if (now) flyToCart(self, id);
  };
  const openCheckout = (self) => { track(self, 'tk_checkout_opened', { services: cartIds(get(self)).join(',') }); set(self, { checkout: true, sheetOut: false }); };
  const closeCheckout = (self) => {
    if (still(self)) { set(self, { checkout: false, sheetOut: false }); return; }
    set(self, { sheetOut: true }); setTimeout(() => set(self, { checkout: false, sheetOut: false }), 300);
  };
  const pay = (self) => {
    const g = get(self); if (g.paying) return;
    const ids = cartIds(g); track(self, 'tk_pay_clicked', { services: ids.join(','), total: ids.reduce((a, id) => a + amount(g, id), 0) });
    set(self, { paying: true });
    setTimeout(() => {
      set(self, x => { const b = Object.assign({}, x.bought); ids.forEach(id => { b[id] = true; }); return { paying: false, checkout: false, sheetOut: false, bought: b, added: {}, view: 'done', paidIds: ids, paidTotal: ids.reduce((a, id) => a + amount(x, id), 0) }; });
      track(self, 'tk_kit_purchased', { services: ids.join(',') });
    }, still(self) ? 0 : 1400);
  };

  // ---------------- tab bar: entrance like «Numbers» (PN-01) ----------------
  flow.REVEAL_DWELL = 1500;
  // 25-nov · plays ONCE per page load. The Lab re-mounts the app shortly after boot (labjs/resync.js re-applies the
  // template at ~1.2 s and ~3 s); each mount re-runs the scenario patch. Before, every mount replayed the entrance and
  // the first one was cut mid-way (it painted a component that no longer existed), so it looked stuck and repeated.
  // Now: wait until the boot re-mounts are over, always paint/animate the CURRENT component (flow._self), and ignore
  // replays for 15 s after it played. Picking the scenario again later still replays it.
  flow.reveal = function () {
    if (flow._revealPending) return;
    if (flow._playedAt && Date.now() - flow._playedAt < 15000) { flow._tabHide = 0; return; }
    flow._revealPending = 1;
    const cur = () => flow._self;
    const paint = () => { const me = cur(); if (!me) return; try { me.forceUpdate(); } catch (e) { try { me.setState({}); } catch (e2) {} } };
    if (capture(cur())) { setTimeout(() => { flow._revealPending = 0; flow._tabHide = 0; flow._shown = 1; paint(); }, 0); return; }
    const show = () => { flow._revealPending = 0; flow._tabHide = 0; flow._shown = 1; flow._playedAt = Date.now(); paint(); requestAnimationFrame(() => requestAnimationFrame(() => flow.animateTab(cur()))); };
    const settle = () => Math.max(flow.REVEAL_DWELL, 3500 - ((window.performance && performance.now()) || 0));
    const wait = n => { if (document.getElementById('lab013-cover') && n < 80) { setTimeout(() => wait(n + 1), 250); return; } setTimeout(show, settle()); };
    wait(0);
  };
  flow.cleanTab = function () {
    clearInterval(flow._guard);
    [].slice.call(document.querySelectorAll('[data-tk-deco]')).forEach(x => x.remove());
    const t = flow._tabEls; flow._tabEls = null;
    if (t) { [t.btn, t.ic].forEach(el => { try { el.getAnimations().forEach(a => a.cancel()); } catch (e) {} }); try { t.btn.style.overflow = ''; t.ic.style.position = ''; t.ic.style.zIndex = ''; } catch (e) {} }
  };
  flow.animateTab = function (self, tries) {
    tries = tries || 0;
    try {
      if (reduce()) return;
      const btn = [].slice.call(document.querySelectorAll('[data-phone] button')).filter(b => { const ic = b.querySelector('.msr'); return ic && ic.textContent.trim() === 'luggage' && b.parentElement && b.parentElement.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom < 20 && b.getBoundingClientRect().height > 40; })[0];
      if (!btn || !btn.animate) { if (tries < 30) requestAnimationFrame(() => flow.animateTab(self, tries + 1)); return; }
      const E = 'cubic-bezier(.16,1,.3,1)';
      flow.cleanTab();
      const W = Math.round(btn.offsetWidth) || 78;
      btn.style.overflow = 'hidden';
      const ic = btn.querySelector('.msr'); if (!ic) return;
      const host = ic.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const ox = ic.offsetLeft, oy = ic.offsetTop, iw = ic.offsetWidth || 26, ih = ic.offsetHeight || 26;
      const cx = ox + iw / 2, cy = oy + ih / 2;
      const gone = el => () => { if (el.parentNode) el.parentNode.removeChild(el); };
      const blob = (size, css) => { const el = document.createElement('span'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('data-tk-deco', '1'); el.style.cssText = 'position:absolute;pointer-events:none;border-radius:999px;width:' + size + 'px;height:' + size + 'px;left:' + (cx - size / 2) + 'px;top:' + (cy - size / 2) + 'px;' + css; host.insertBefore(el, host.firstChild); return el; };
      // 1 · the bar makes room for the new tab
      const enter = btn.animate([{ maxWidth: '0px', minWidth: '0px', paddingLeft: '0px', paddingRight: '0px', opacity: 0 }, { maxWidth: W + 'px', minWidth: '0px', opacity: 1 }], { duration: 760, easing: E, fill: 'backwards' });
      enter.onfinish = () => { btn.style.overflow = ''; };
      ic.style.position = 'relative'; ic.style.zIndex = '1';
      flow._tabEls = { btn, ic };
      // guard: if this button stops being the kit tab (re-render, tabs reordered), every effect leaves with it
      clearInterval(flow._guard);
      const t0 = Date.now();
      flow._guard = setInterval(() => {
        const ok = btn.isConnected && ic.isConnected && ic.textContent.trim() === 'luggage';
        if (!ok) { flow.cleanTab(); return; }
        if (Date.now() - t0 > 11000 && !document.querySelector('[data-tk-new-dot]')) clearInterval(flow._guard);
      }, 200);
      // 2 · halo + the suitcase drops in from above and lands with a squash
      const halo = blob(44, 'background:var(--color-magenta-100,#FDE3E6)');
      halo.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .12 }, { transform: 'scale(1)', opacity: 1, offset: .2 }, { transform: 'scale(1)', opacity: 1, offset: .85 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 4400, delay: 380, easing: E, fill: 'both' }).onfinish = gone(halo);
      ic.animate([{ transform: 'translateY(-46px) rotate(-12deg)', opacity: 0 }, { transform: 'translateY(2px) scale(1.18,.82)', opacity: 1, offset: .55 }, { transform: 'translateY(-7px) scale(.94,1.08)', offset: .74 }, { transform: 'translateY(0) scale(1.04,.96)', offset: .88 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 300, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'backwards' });
      ic.animate([{ color: 'var(--color-magenta-500,#D23A4E)' }, { color: 'var(--color-magenta-500,#D23A4E)', offset: .85 }, { color: getComputedStyle(ic).color }], { duration: 4400, delay: 380, fill: 'backwards' });
      // 3 · packing: the services pop out of the suitcase and fall back in, then two ripples
      [['health_and_safety', -30, -44], ['flight', 0, -54], ['stethoscope', 30, -44]].forEach(([g, x, y], i) => {
        const s = document.createElement('span'); s.className = 'msr'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('data-tk-deco', '1'); s.textContent = g;
        s.style.cssText = 'position:absolute;z-index:3;pointer-events:none;font-size:18px;width:18px;height:18px;overflow:hidden;color:var(--color-magenta-500,#D23A4E);font-variation-settings:\'FILL\' 1;left:' + (cx - 9) + 'px;top:' + (cy - 9) + 'px;opacity:0';
        host.appendChild(s);
        s.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 0 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1.1)', opacity: 1, offset: .38 }, { transform: 'translate(' + x * .9 + 'px,' + (y - 6) + 'px) scale(1)', opacity: 1, offset: .6 }, { transform: 'translate(0,0) scale(.2)', opacity: 0 }], { duration: 1300, delay: 1250 + i * 110, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = gone(s);
      });
      ic.animate([{ transform: 'none' }, { transform: 'scale(1.22,.86)', offset: .5 }, { transform: 'none' }], { duration: 360, delay: 2380, easing: 'ease-out' });
      [0, 1].forEach(i => { const r = blob(44, 'border:2px solid var(--color-magenta-400,#E6485C)'); r.animate([{ transform: 'scale(.8)', opacity: .9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 1300, delay: 2450 + i * 380, easing: 'cubic-bezier(.2,.6,.2,1)', fill: 'both' }).onfinish = gone(r); });
      if (flow._tabNew === false) return; // returning visitor: entrance only
      // 4 · «New» dot until the first tap
      [].slice.call(document.querySelectorAll('[data-tk-new-dot]')).forEach(x => x.remove());
      const dot = document.createElement('span'); dot.setAttribute('aria-hidden', 'true'); dot.setAttribute('data-tk-new-dot', '1'); dot.setAttribute('data-tk-deco', '1');
      dot.style.cssText = 'position:absolute;z-index:2;width:10px;height:10px;border-radius:999px;background:var(--color-magenta-400,#E6485C);box-shadow:0 0 0 2px var(--bg-primary,#fff);pointer-events:none;left:' + (cx + iw / 2 - 7) + 'px;top:' + (cy - ih / 2 - 2) + 'px';
      host.appendChild(dot);
      dot.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.4)', offset: .6 }, { transform: 'scale(1)' }], { duration: 520, delay: 1200, easing: E, fill: 'backwards' });
      btn.addEventListener('click', () => { gone(dot)(); }, { once: true });
      // 5 · a callout points at the tab for a few seconds (tap = open the kit)
      const C = flow.copy();
      const phone = btn.closest('[data-phone]') || document.body;
      if (phone !== document.body && getComputedStyle(phone).position === 'static') phone.style.position = 'relative';
      [].slice.call(document.querySelectorAll('[data-test="lab.tk.tab-callout"]')).forEach(x => x.remove());
      const tip = document.createElement('button'); tip.type = 'button'; tip.setAttribute('data-test', 'lab.tk.tab-callout'); tip.setAttribute('data-tk-deco', '1'); tip.setAttribute('translate', 'no');
      tip.style.cssText = 'position:absolute;z-index:90;display:flex;align-items:center;gap:8px;padding:10px 14px;border:none;border-radius:14px;background:var(--bg-primary,#fff);box-shadow:0 8px 24px rgba(41,43,46,.16);cursor:pointer;white-space:nowrap;font-family:var(--font-sans);color:var(--text-primary,#292B2E);transform-origin:50% 100%';
      tip.innerHTML = '<span style="padding:3px 8px;border-radius:999px;background:var(--color-magenta-400,#E6485C);color:#fff;font-size:11px;font-weight:700;letter-spacing:.04em">' + C.calloutNew + '</span><span style="font-size:14px;font-weight:700">' + C.callout + '</span><span aria-hidden="true" style="position:absolute;bottom:-6px;width:12px;height:12px;margin-left:-6px;background:inherit;transform:rotate(45deg);border-radius:2px"></span>';
      phone.appendChild(tip);
      const place = () => {
        const pr = phone.getBoundingClientRect(), br = btn.getBoundingClientRect(); const zf = (pr.width / (phone.offsetWidth || pr.width)) || 1;
        const mid = (br.left + br.width / 2 - pr.left) / zf; const w = tip.offsetWidth; const pw = phone.clientWidth || 390;
        const left = Math.max(10, Math.min(pw - w - 10, mid - w / 2));
        tip.style.left = left + 'px'; tip.style.bottom = ((pr.bottom - br.top) / zf + 10) + 'px'; tip.lastChild.style.left = (mid - left) + 'px';
      };
      place(); setTimeout(place, 800);
      const close = () => { if (!tip.parentNode || tip._closing) return; tip._closing = 1; const out = tip.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px) scale(.92)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); out.onfinish = gone(tip); };
      tip.animate([{ opacity: 0, transform: 'translateY(14px) scale(.6)' }, { opacity: 1, transform: 'translateY(-3px) scale(1.04)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 2700, easing: E, fill: 'backwards' });
      tip.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }], { duration: 1400, delay: 3400, iterations: 3, easing: 'ease-in-out' });
      tip.addEventListener('click', () => { close(); btn.click(); });
      setTimeout(close, 9200);
      btn.addEventListener('click', close, { once: true });
      const watch = setInterval(() => { if (!tip.parentNode) { clearInterval(watch); return; } if (!btn.isConnected || !btn.offsetParent) { clearInterval(watch); close(); } }, 300);
      track(self, 'tk_tab_revealed', { callout: true });
    } catch (e) {}
  };

  // scroll: the hero photo drifts slower than the page (parallax). One listener for the page.
  if (typeof document !== 'undefined' && !window.__tkScroll) {
    window.__tkScroll = true;
    document.addEventListener('scroll', (e) => {
      const sc = e.target; if (!sc || !sc.classList || !sc.classList.contains('tk-scroll')) return;
      sc.style.setProperty('--tky', String(Math.round(Math.min(260, sc.scrollTop))));
    }, true);
  }

  // ================= render values =================
  flow.vals = function (self, x, base) {
    const s = self.state; const g = get(self); const v = {}; const C = flow.copy();
    flow._self = self;
    ctx = { variant: (x && x.variant) || 'A', scenario: (x && x.scenario) || '' };
    const on = ctx.variant !== 'control';
    const st = still(self);
    v.tkOn = on;
    if (!on) { v.tkHubOn = false; v.tkFilmOn = false; v.tkDoneOn = false; v.tkSheetOn = false; return v; }
    const open = !!g.open;

    // ---------- tab bar ----------
    const home = s.screen === 'home' && !s.luSplash;
    if (!open && home && !flow._tabAnim) { flow._tabAnim = 1; if (!flow._shown) flow._tabHide = 1; flow._tabNew = !g.known; flow.reveal(); }
    if (open) { flow._tabHide = 0; flow._shown = 1; flow._tabAnim = 1; }
    const hide = !!flow._tabHide && !open;
    const offStyle = { iconStyle: 'font-size:26px;color:var(--icon-secondary)', labelStyle: 'font-size:var(--text-caption2-mobile);font-weight:400;color:var(--icon-secondary)' };
    const col = open ? 'var(--color-magenta-400)' : 'var(--icon-secondary)';
    v.panes = ((base && base.panes) || []).map(pane => {
      const tabs = (pane.tabs || []).map(t => {
        const go0 = t.go;
        const go = () => { if (get(self).open) closeKit(self); go0(); };
        if (!open) return Object.assign({}, t, { go });
        const ms = t.isMask ? String(t.maskStyle || '').replace(/background:[^;]+;/, 'background:var(--icon-secondary);') : t.maskStyle;
        return Object.assign({}, t, offStyle, { maskStyle: ms, go });
      });
      if (hide) return Object.assign({}, pane, { tabs });
      const at = tabs.findIndex(t => t.label === 'HolaCoins');
      tabs.splice(at < 0 ? tabs.length : at, 0, {
        label: C.tab, icon: 'luggage', isMask: false, isGlyph: true, maskStyle: '',
        iconStyle: 'font-size:26px;color:' + col + (open ? ';font-variation-settings:\'FILL\' 1' : ''),
        labelStyle: 'font-size:var(--text-caption2-mobile);font-weight:' + (open ? '700' : '400') + ';color:' + col + ';white-space:nowrap',
        go: () => { if (!get(self).open) openKit(self, 'tab'); },
      });
      return Object.assign({}, pane, { tabs, showNav: pane.showNav || open });
    });

    // ---------- copy shared by the views ----------
    v.tkC = C;
    v.tkTitle = C.title;

    // ---------- film ----------
    v.tkFilmOn = open && g.view === 'film';
    const shot = Math.max(0, Math.min(1, g.shot || 0)); // 26-nov · 2 steps (screens 2 and 3 combined)
    v.tkFilmCls = 'tk-film' + (st ? ' still' : '') + ' at' + shot;
    v.tkShot0 = shot === 0; v.tkShot1 = shot === 1; v.tkShot2 = false;
    v.tkF0 = C.film[0]; v.tkF2 = C.film[2];
    v.tkF1 = Object.assign({}, C.film[1], { k: C.film[2].k, a: C.film[2].a, b: C.film[2].b, cta: C.film[2].cta, later: C.film[2].later });
    v.tkF1Rows = C.film[1].rows.map((r, i) => ({ text: r, icon: ['flight', 'luggage', 'stethoscope'][i], style: '--d:' + (0.75 + i * 0.16) + 's' }));
    v.tkProg = [0, 1].map(i => ({ cls: 'tk-seg' + (i < shot ? ' done' : i === shot ? ' now' : ''), style: '' }));
    v.tkShotImg0 = 'background-image:url("' + flow.PHOTOS.dusk + '")';
    v.tkShotImg1 = 'background-image:url("' + flow.PHOTOS.fuji + '")';
    v.tkShotImg2 = 'background-image:url("' + flow.PHOTOS.fuji + '")';
    v.tkKitIcons = ORDER.map((id, i) => ({ icon: ICON[id], style: '--a:' + (i * 90 - 135) + 'deg;--i:' + i }));
    // 25-nov · step by step: no timers, the traveler moves on with «Next» (or a tap; left third = back)
    if (v.tkFilmOn && !flow._filmLogged) { flow._filmLogged = true; track(self, 'tk_film_viewed', {}); }
    if (!v.tkFilmOn) flow._filmLogged = false;
    const step = (d) => { const n = get(self); const to = Math.max(0, Math.min(1, (n.shot || 0) + d)); if (to !== n.shot) { track(self, 'tk_film_step', { to, dir: d > 0 ? 'next' : 'back' }); set(self, { shot: to }); } };
    v.tkFilmNext = () => step(1);
    v.tkFilmTap = (e) => {
      const t = e && e.target; if (t && t.closest && t.closest('button,[data-ds="Button"]')) return;
      const el = e && e.currentTarget; const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      step(r && e.clientX - r.left < r.width / 3 ? -1 : 1);
    };
    v.tkFilmSkip = () => toHub(self, 'skip');
    v.tkFilmGo = () => toHub(self, 'cta');
    v.tkFilmLater = () => { track(self, 'tk_film_finished', { via: 'later' }); set(self, { open: false, introDone: true, known: true }); };

    // ---------- kit (hub) ----------
    v.tkHubOn = open && g.view === 'hub';
    v.tkTabCls = 'tk-hub' + (st ? ' still' : '') + ' in' + (g.hubIn % 2);
    v.tkHeroStyle = 'background-image:url("' + flow.PHOTOS.fuji + '")';
    v.tkFlag = (self.flag && self.flag('JP')) || 'ds/assets/flags/JP.svg';
    const cov = id => !!(g.added[id] || g.bought[id]);
    const nCov = KIT.filter(cov).length;
    const allBought = KIT.some(id => g.bought[id]);
    v.tkSlots = KIT.map((id, i) => ({ icon: ICON[id], cls: 'tk-slot' + (cov(id) ? ' on' : '') + (g.bought[id] ? ' paid' : ''), style: '--i:' + i }));
    v.tkMeter = nCov === 0 ? C.meter0 : allBought && !cartIds(g).length ? C.meterDone : C.meterN(nCov);
    v.tkMeterCls = 'tk-meter' + (nCov ? ' some' : '') + ' b' + (g.bump % 2);
    v.tkMeterStyle = '--p:' + (nCov / 3);
    // A = v2 (research, 26-nov) · B = hero + groups (26-nov morning) · C = the 25-nov list
    v.tkLayoutV2 = ctx.variant === 'A'; v.tkLayoutHero = ctx.variant === 'B'; v.tkLayoutList = ctx.variant === 'C';
    v.tkHeroV1 = !v.tkLayoutV2;
    const S = C.svc;
    v.tkServices = ORDER.map((id, i) => {
      const d = S[id]; const isOpen = g.sec === id; const covered = id === 'doc' && docCovered(g);
      const added = !!g.added[id] && !covered; const paid = !!g.bought[id];
      const incl = id === 'ins' ? d[g.plan] : d.inc;
      return {
        id, icon: ICON[id], title: d.title, desc: d.desc, partner: d.partner,
        price: covered ? S.doc.included : id === 'ins' ? C.from(money(FROM.essential)) : money(PRICE[id]),
        unit: covered ? S.doc.includedUnit : d.unit,
        cls: 'tk-svc tk-rv' + (isOpen ? ' open' : '') + (added ? ' added' : '') + (paid ? ' paid' : '') + (covered ? ' covered' : ''),
        style: '--i:' + (i + 3),
        openStr: isOpen ? 'true' : 'false',
        toggle: () => { track(self, isOpen ? 'tk_service_collapsed' : 'tk_service_expanded', { service: id }); set(self, x => ({ sec: x.sec === id ? '' : id })); },
        recommended: id === 'ins' && !paid,
        tagOn: added || paid || (covered && !!g.bought.ins), tag: paid || (covered && g.bought.ins) ? C.active : C.inKit, tagCls: 'tk-tag' + (paid || (covered && g.bought.ins) ? ' paid' : ''),
        incs: (incl || []).slice(0, id === 'ins' ? 3 : 4).map((t, k) => ({ text: t, style: '--k:' + k })),
        hasPlans: false,
        insOn: id === 'ins', insGo: () => insGo(self),
        plans: ['premium', 'essential'].map(p => ({
          name: p === 'premium' ? 'Premium' : 'Essential', popular: p === 'premium', popularL: C.popular,
          rate: money(TIER[p] * (g.people.ins || 1)), unit: C.rateUnit,
          cls: 'tk-plan' + (g.plan === p ? ' on' : ''), checked: g.plan === p ? 'true' : 'false',
          radio: g.plan === p ? 'radio_button_checked' : 'radio_button_unchecked',
          pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); track(self, 'tk_plan_selected', { plan: p }); set(self, { plan: p }); },
        })),
        needsOn: covered, needs: covered ? S.doc.needs : '',
        perPerson: id === 'flight' && !paid,
        whoL: C.who, travelersL: C.travelers, count: String(g.people[id] || 1),
        lineTotal: id === 'ins' ? money(amount(g, 'ins')) + C.total : id === 'flight' ? money(amount(g, 'flight')) + C.total : '',
        decCls: 'tk-step' + ((g.people[id] || 1) <= 1 ? ' off' : ''),
        dec: () => set(self, x => ({ people: Object.assign({}, x.people, { [id]: Math.max(1, (x.people[id] || 1) - 1) }) })),
        inc: () => set(self, x => ({ people: Object.assign({}, x.people, { [id]: Math.min(9, (x.people[id] || 1) + 1) }) })),
        aDec: C.aDec, aInc: C.aInc,
        ctaOn: id !== 'ins' && !paid && !covered,
        cta: added ? C.remove : C.add, ctaVariant: added ? 'secondary' : 'conversion', ctaIcon: added ? '' : 'add',
        add: () => toggleAdd(self, id),
        coverageOn: false, coverageL: C.coverage,
        coverage: () => { track(self, 'tk_full_coverage_opened', {}); closeKit(self); try { self.go('insLanding'); } catch (e) { self.flashToast(C.coverage); } },
      };
    });
    // ---------- A · hero + groups (26-nov) ----------
    const svc = (id) => v.tkServices[ORDER.indexOf(id)];
    v.tkIns = svc('ins');
    const fl = svc('flight');
    v.tkFl = Object.assign({}, fl, { cls: 'tk-hc' + (g.added.flight && !g.bought.flight ? ' added' : '') + (g.bought.flight ? ' paid' : '') });
    v.tkMinis = ['doc', 'vet'].map((id, i) => {
      const m = svc(id); const added = !!g.added[id]; const paid = !!g.bought[id];
      return { id, icon: m.icon, title: m.title, desc: m.desc, price: m.price, unit: m.unit, paid, tag: C.active, canAdd: !paid,
        cls: 'tk-mini' + (added ? ' added' : '') + (paid ? ' paid' : ''), style: '--i:' + i,
        addIcon: added ? 'check' : 'add', pressed: added ? 'true' : 'false', aria: added ? C.aRemove(m.title) : C.aAdd(m.title),
        add: () => toggleAdd(self, id) };
    });
    v.tkInsGo = () => insGo(self);
    v.tkBenExp = C.ben.slice(0, 3).map((b, i) => ({ deal: b[0], title: b[1], partner: b[2], style: '--i:' + i, go: () => { track(self, 'tk_benefit_opened', { partner: b[2] }); self.flashToast(C.tPartner(b[2])); } }));
    v.tkBenDig = C.ben.slice(3).map((b, i) => ({ deal: b[0], title: b[1], partner: b[2], style: '--i:' + i, go: () => { track(self, 'tk_benefit_opened', { partner: b[2] }); self.flashToast(C.tPartner(b[2])); } }));
    v.tkCoinIcon = 'assets/holacoin.png';
    v.tkGuideGo = () => { track(self, 'tk_guide_opened', {}); self.flashToast(C.tGuide); };
    v.tkBenefits = C.ben.map((b, i) => ({ deal: b[0], title: b[1], partner: b[2], style: '--i:' + i, go: () => { track(self, 'tk_benefit_opened', { partner: b[2] }); self.flashToast(C.tPartner(b[2])); } }));

    // ---------- A · v2 (research) ----------
    const W = flow.v2();
    const ultra = !!g.ultra; const frequent = g.traveller === 'frequent';
    const inc = id => ultra && (id === 'flight' || id === 'doc'); // Ultra already includes AirHelp+ and Meeting Doctors
    const coinsFor = eur => Math.round(eur * 5); // 5% back · 100 HolaCoins = €1
    const v2ids = ['flight', 'doc'];
    const done2 = 1 + v2ids.filter(id => g.added[id] || g.bought[id] || inc(id)).length;
    v.tkV2Ready = W.ready(done2, 3);
    v.tkV2Steps = [{ k: 'esim', l: W.esim, icon: 'sim_card', on: true }].concat(v2ids.map(id => ({ k: id, l: W[id], icon: ICON[id], on: !!(g.added[id] || g.bought[id] || inc(id)) })))
      .map((x, i) => ({ label: x.l, icon: x.on ? 'check' : x.icon, cls: 'tk-v2step' + (x.on ? ' on' : '') + (x.k === 'esim' ? ' esim' : ''), style: '--i:' + i }));
    v.tkV2MeterStyle = '--p:' + (done2 / 3);
    v.tkW = W;
    const insTotal = TIER.essential;
    v.tkV2Ins = { rec: !frequent, price: W.fromTotal(money(insTotal)), sub: W.for14 + ' · ' + W.daily(money(insTotal / DAYS)) };
    const flPaid = !!g.bought.flight, flAdded = !!g.added.flight && !flPaid, nP = g.people.flight || 1;
    v.tkV2Fl = { cls: 'tk-hc v2' + (flAdded ? ' added' : '') + (flPaid ? ' paid' : '') + (inc('flight') ? ' paid' : ''),
      price: inc('flight') ? W.included : money(PRICE.flight * nP), sub: inc('flight') ? W.inPlan : W.forTrip + (nP > 1 ? ' · ' + W.perPerson(money(PRICE.flight)) : ''),
      coins: inc('flight') ? '' : W.coins(coinsFor(PRICE.flight * nP)), coinsOn: !inc('flight') && !flPaid,
      stepper: !flPaid && !inc('flight'), count: String(nP), decCls: 'tk-step' + (nP <= 1 ? ' off' : ''), dec: v.tkFl.dec, inc: v.tkFl.inc, aDec: C.aDec, aInc: C.aInc,
      ctaOn: !flPaid && !inc('flight'), cta: flAdded ? C.remove : C.add, ctaVariant: flAdded ? 'secondary' : 'conversion', ctaIcon: flAdded ? '' : 'add', add: () => toggleAdd(self, 'flight'),
      tagOn: flAdded || flPaid || inc('flight'), tag: inc('flight') ? W.included : flPaid ? C.active : C.inKit, tagCls: 'tk-tag' + (flPaid || inc('flight') ? ' paid' : '') };
    const mini2 = (id, anchor, extra) => { const added = !!g.added[id] && !g.bought[id]; const paid = !!g.bought[id]; const free = inc(id);
      return { id, icon: ICON[id], title: S[id].title, desc: anchor, extra: extra || '', price: free ? W.included : money(PRICE[id]), unit: free ? W.inPlan : W.forTrip,
        canAdd: !paid && !free, paid: paid || free, tag: free ? W.included : C.active,
        cls: 'tk-mini' + (added ? ' added' : '') + (paid || free ? ' paid' : ''), style: '--i:0', addIcon: added ? 'check' : 'add', pressed: added ? 'true' : 'false',
        aria: added ? C.aRemove(S[id].title) : C.aAdd(S[id].title), add: () => toggleAdd(self, id) }; };
    v.tkV2Doc = [mini2('doc', W.docA)];
    v.tkV2Vet = [mini2('vet', W.vetA)];
    const deal = (b, i, grp) => ({ deal: b[0], title: b[1], partner: W.opens(b[2]), style: '--i:' + i, rec: grp === 'air' && i === 0 && frequent,
      go: () => { track(self, 'tk_benefit_opened', { partner: b[2] }); self.flashToast(C.tPartner(b[2])); } });
    v.tkV2Air = W.air.map((b, i) => deal(b, i, 'air'));
    v.tkV2Dig = W.dig.map((b, i) => deal(b, i, 'dig'));
    // after paying: what is active goes on top, with its action (the «at destination» state of the deck)
    const act = [];
    if (g.bought.flight) act.push({ icon: 'flight', title: S.flight.title, action: W.claim, go: () => { track(self, 'tk_claim_opened', {}); self.flashToast(W.tClaim); } });
    if (g.bought.doc || inc('doc')) act.push({ icon: 'stethoscope', title: S.doc.title, action: W.chat, go: () => { track(self, 'tk_doctor_chat_opened', {}); self.flashToast(W.tChat); } });
    v.tkV2Active = act.map((a, i) => Object.assign(a, { style: '--i:' + i }));
    v.tkV2ActiveOn = act.length > 0;

    // ---------- cart + checkout ----------
    const ids = cartIds(g);
    const total = ids.reduce((a, id) => a + amount(g, id), 0);
    v.tkCartOn = v.tkHubOn && ids.length > 0;
    v.tkCount = String(ids.length);
    v.tkCountCls = 'tk-count b' + (g.bump % 2);
    v.tkCartLabel = v.tkLayoutV2 ? W.bar(ids.length) : C.cart(ids.length);
    v.tkContL = v.tkLayoutV2 ? W.confirm : C.cont;
    v.tkV2PayOn = v.tkLayoutV2;
    v.tkV2NamesOn = v.tkLayoutV2 && ids.indexOf('flight') !== -1 && (g.people.flight || 1) > 1;
    v.tkCartTotal = money(total);
    v.tkTotalCls = 'tk-num tk-tick b' + (g.bump % 2);
    v.tkOpenCheckout = () => openCheckout(self);
    v.tkSheetOn = open && !!g.checkout;
    v.tkSheetCls = 'tk-sheet' + (st ? ' still' : '') + (g.sheetOut ? ' out' : '');
    v.tkCloseCheckout = () => closeCheckout(self);
    v.tkInsInCart = ids.indexOf('ins') !== -1;
    const detail = id => id === 'ins' ? (g.plan === 'premium' ? 'Premium' : 'Essential') + ' · ' + C.days + ' · ' + C.tv(g.people.ins || 1) : id === 'flight' ? C.tv(g.people.flight || 1) : C.perTrip;
    v.tkCartItems = ids.map((id, i) => ({ icon: ICON[id], title: S[id].title, detail: detail(id), amount: money(amount(g, id)), style: '--i:' + i }));
    v.tkPayLabel = g.paying ? C.paying : C.pay(money(total));
    v.tkPaying = !!g.paying;
    v.tkPay = () => pay(self);

    // ---------- kit ready ----------
    v.tkDoneOn = open && g.view === 'done';
    v.tkDoneCls = 'tk-done' + (st ? ' still' : '');
    const paidIds = (g.paidIds && g.paidIds.length) ? g.paidIds : KIT.filter(id => g.bought[id]);
    const paidTotal = g.paidTotal || paidIds.reduce((a, id) => a + amount(g, id), 0);
    v.tkDoneItems = paidIds.map((id, i) => ({ icon: ICON[id], title: S[id].title, partner: S[id].partner, style: '--i:' + i }));
    v.tkDoneCoins = C.coinsEarned(coinsFor(paidTotal));
    v.tkDoneS = v.tkLayoutV2 ? W.doneS : C.doneS;
    v.tkDoneNames = v.tkLayoutV2 && paidIds.indexOf('flight') !== -1 && (g.people.flight || 1) > 1;
    v.tkDoneNamesGo = () => { track(self, 'tk_names_opened', {}); self.flashToast(W.tNames); };
    v.tkDoneIns = paidIds.indexOf('ins') !== -1;
    v.tkDoneId = () => { track(self, 'tk_id_step_opened', {}); self.flashToast(C.tId); };
    v.tkDoneBack = () => { track(self, 'tk_done_back', {}); set(self, x => ({ view: 'hub', hubIn: x.hubIn + 1 })); };
    v.tkConfetti = Array.from({ length: 18 }, (_, i) => ({ style: '--x:' + (Math.round(Math.cos(i * 2.4) * (90 + (i % 5) * 26))) + 'px;--y:' + (Math.round(Math.sin(i * 2.4) * (70 + (i % 4) * 30)) - 40) + 'px;--r:' + (i * 47 % 360) + 'deg;--d:' + (0.45 + (i % 6) * 0.04) + 's;--c:' + ['#E6485C', '#BFEBFF', '#FFD66B', '#48EC86', '#FDA4B4', '#8FD5FF'][i % 6] }));
    v.tkOrbit = paidIds.length ? paidIds.map((id, i) => ({ icon: ICON[id], style: '--a:' + (i * (360 / paidIds.length) - 90) + 'deg;--i:' + i })) : [];
    return v;
  };

  // ---------------- CSS (injected once; TK-01 classes only; Volare tokens) ----------------
  if (typeof document !== 'undefined' && !document.getElementById('tk-css')) {
    const st = document.createElement('style'); st.id = 'tk-css';
    st.textContent = `
[data-lab^="TK-01"]{--tk-e:cubic-bezier(.16,1,.3,1);--tk-spring:cubic-bezier(.34,1.56,.64,1);--tk-m:var(--color-magenta-400,#E6485C);--tk-m5:var(--color-magenta-500,#D23A4E);--tk-m1:var(--color-magenta-100,#FDE3E6);font-family:var(--font-sans);color:var(--text-primary)}
[data-lab^="TK-01"] button{font-family:inherit}
[data-lab^="TK-01"] button:focus-visible{outline:2px solid var(--border-focus,#111);outline-offset:2px}
[data-lab^="TK-01"] .msr{width:1em;height:1em;overflow:hidden;display:inline-block;line-height:1}
.tk-num{font-variant-numeric:tabular-nums}
/* =================== kit (hub) =================== */
.tk-hub{position:absolute;top:0;left:0;right:0;bottom:88px;z-index:64;background:var(--bg-primary);display:flex;flex-direction:column}
.tk-hub.in0,.tk-hub.in1{animation:tkFade .25s ease both}
.tk-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;--tky:0}
.tk-body{padding:4px 16px 120px;display:flex;flex-direction:column;gap:26px}
.tk-rv{animation:tkUp .8s calc(var(--i,0)*70ms + 60ms) var(--tk-e) both}
.tk-hub.in1 .tk-rv{animation-name:tkUp2}
/* hero: Fuji photo, slow push-in + parallax, kinetic headline, kit slots */
.tk-hero{position:relative;height:338px;border-radius:28px;overflow:hidden;isolation:isolate;background:#2a2230;box-shadow:0 22px 40px -22px rgba(41,20,40,.55)}
.tk-hero-par{position:absolute;inset:0;transform:translateY(calc(var(--tky) * .32px))}
.tk-hero-img{position:absolute;inset:-8% -4%;background-size:cover;background-position:50% 40%;transform:scale(1.06);animation:tkPush 14s ease-out both;will-change:transform}
.tk-hero::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(20,10,24,.0) 18%,rgba(20,10,24,.18) 42%,rgba(20,10,24,.78) 100%)}
.tk-hero-sweep{position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.28) 48%,transparent 66%);transform:translateX(-120%);animation:tkSweep 2.4s 1.1s cubic-bezier(.4,0,.2,1) both}
.tk-hero-tx{position:absolute;left:18px;right:18px;bottom:76px;z-index:3;color:#fff;display:flex;flex-direction:column;gap:10px;opacity:calc(1 - var(--tky) / 220)}
.tk-chip{align-self:flex-start;display:inline-flex;align-items:center;gap:7px;height:28px;padding:0 11px 0 6px;border-radius:999px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.36);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-size:12px;font-weight:700;letter-spacing:.04em;animation:tkUp .7s .25s var(--tk-e) both}
.tk-chip img{width:18px;height:18px;border-radius:999px;object-fit:cover}
.tk-h{margin:0;font-size:29px;line-height:1.08;font-weight:500;letter-spacing:-.01em;text-wrap:balance}
.tk-h .ln{display:block;overflow:hidden;padding-bottom:2px}
.tk-h .ln>span{display:block;animation:tkLine .95s var(--tk-e) both}
.tk-h .ln:nth-child(1)>span{animation-delay:.35s}
.tk-h .ln:nth-child(2)>span{animation-delay:.5s;color:#FFC2CC}
.tk-kit{position:absolute;left:12px;right:12px;bottom:12px;z-index:3;display:flex;align-items:center;gap:10px;padding:8px 12px 8px 8px;border-radius:20px;background:rgba(255,255,255,.94);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:tkUp .8s .65s var(--tk-e) both}
.tk-slots{display:flex;gap:6px}
.tk-slot{position:relative;width:34px;height:34px;border-radius:12px;display:flex;align-items:center;justify-content:center;border:1.5px dashed var(--border-strong,#C9CDD3);color:var(--icon-secondary);transition:background .3s,border-color .3s,color .3s}
.tk-slot .msr{font-size:18px}
.tk-slot.on{border:1.5px solid transparent;background:var(--tk-m);color:#fff;animation:tkPop .6s var(--tk-spring) both}
.tk-slot.on .msr{font-variation-settings:'FILL' 1}
.tk-slot.paid{background:var(--color-green-500,#1DB954)}
.tk-meter{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;font-size:var(--text-caption-mobile);font-weight:700;color:var(--text-primary)}
.tk-meter i{display:block;height:4px;border-radius:999px;background:var(--bg-secondary,#EEF0F4);overflow:hidden}
.tk-meter i::after{content:"";display:block;height:100%;width:calc(var(--p) * 100%);border-radius:inherit;background:linear-gradient(90deg,var(--tk-m),#FF8FA8);transition:width .7s var(--tk-e)}
.tk-meter.b0 b,.tk-meter.b1 b{display:block;animation:tkTick .45s var(--tk-e) both}
.tk-meter.b1 b{animation-name:tkTick2}
.tk-sub{margin:-12px 2px 0;font-size:var(--text-body-mobile);color:var(--text-secondary);text-wrap:pretty}
.tk-coins{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:18px;background:linear-gradient(100deg,#FFF6D6,#FDE3E6);font-size:var(--text-caption-mobile);font-weight:700;line-height:1.3;text-wrap:pretty}
.tk-coins img{width:30px;height:30px;flex-shrink:0;animation:tkCoin 3.6s 1.2s ease-in-out infinite}
/* services */
.tk-list{display:flex;flex-direction:column;gap:10px}
.tk-svc{border:1px solid var(--border-subtle);border-radius:22px;background:var(--bg-primary);overflow:hidden;transition:border-color .3s,box-shadow .3s,background .3s}
.tk-svc.open{border-color:var(--text-primary);box-shadow:0 14px 28px -18px rgba(41,43,46,.35)}
.tk-svc.added{border-color:var(--tk-m);box-shadow:0 0 0 3px var(--tk-m1)}
.tk-svc.covered,.tk-svc.paid{background:var(--bg-secondary,#F8F8FB)}
.tk-svc-head{width:100%;display:flex;align-items:center;gap:12px;padding:14px 14px 14px 14px;border:none;background:none;cursor:pointer;text-align:start;color:inherit}
.tk-svc-ic{position:relative;width:46px;height:46px;border-radius:16px;background:var(--tk-m1);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--tk-m5);transition:transform .4s var(--tk-spring),background .3s,color .3s}
.tk-svc-ic .msr{font-size:24px}
.tk-svc.open .tk-svc-ic{transform:rotate(-6deg) scale(1.06)}
.tk-svc.added .tk-svc-ic{background:var(--tk-m);color:#fff}
.tk-svc.added .tk-svc-ic .msr,.tk-svc.paid .tk-svc-ic .msr{font-variation-settings:'FILL' 1}
.tk-svc.paid .tk-svc-ic{background:var(--color-green-100,#DFF9E8);color:var(--color-green-700,#0E7A3A)}
.tk-svc-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.tk-svc-tx b{font-size:var(--text-body-mobile);font-weight:700;line-height:1.25}
.tk-svc-tx small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-svc-tx small .tk-num{color:var(--text-primary);font-weight:700}
.tk-rec{align-self:flex-start;margin-bottom:3px;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:var(--tk-m);border-radius:999px;padding:3px 8px;position:relative;overflow:hidden}
.tk-rec::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.6) 50%,transparent 70%);transform:translateX(-120%);animation:tkSweep 2.6s 1.6s ease-in-out infinite}
.tk-tag{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 9px;border-radius:999px;background:var(--tk-m1);color:var(--tk-m5);font-size:12px;font-weight:700;white-space:nowrap;flex-shrink:0;animation:tkPop .5s var(--tk-spring) both}
.tk-tag.paid{background:var(--color-green-100,#DFF9E8);color:var(--color-green-700,#0E7A3A)}
.tk-tag .msr{font-size:14px}
.tk-chev{font-size:24px;color:var(--icon-secondary);transition:transform .35s var(--tk-e);flex-shrink:0}
.tk-svc.open .tk-chev{transform:rotate(180deg);color:var(--text-primary)}
.tk-svc-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--tk-e)}
.tk-svc.open .tk-svc-body{grid-template-rows:1fr}
.tk-svc-in{min-height:0;overflow:hidden}
.tk-svc-pad{display:flex;flex-direction:column;gap:14px;padding:0 14px 16px}
.tk-svc-pad>hr{margin:0;border:none;height:1px;background:var(--border-subtle)}
.tk-svc-pad p{margin:0;font-size:var(--text-body-mobile);line-height:1.4;text-wrap:pretty}
.tk-plans{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tk-plan{position:relative;display:flex;flex-direction:column;gap:4px;padding:13px 12px 12px;border-radius:16px;border:1px solid var(--border-subtle);background:var(--bg-primary);cursor:pointer;text-align:start;color:inherit;transition:border-color .25s,background .25s,transform .25s var(--tk-spring)}
.tk-plan.on{border-color:var(--text-primary);background:var(--bg-secondary,#F8F8FB)}
.tk-plan:active{transform:scale(.97)}
.tk-plan-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:var(--text-body-mobile);font-weight:700}
.tk-plan-top .msr{font-size:20px;color:var(--icon-secondary)}
.tk-plan.on .tk-plan-top .msr{color:var(--text-primary)}
.tk-plan small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-plan small b{color:var(--text-primary)}
.tk-pop{align-self:flex-start;margin-top:4px;font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;background:#BFEBFF;border-radius:999px;padding:3px 8px}
.tk-incs{display:flex;flex-direction:column;gap:9px;margin:0;padding:0;list-style:none}
.tk-incs li{display:flex;align-items:flex-start;gap:9px;font-size:var(--text-caption-mobile);line-height:1.35;text-wrap:pretty}
.tk-incs li .msr{font-size:18px;color:var(--color-green-600,#14A44D);flex-shrink:0;margin-top:-1px}
.tk-svc.open .tk-incs li{animation:tkInc .5s calc(var(--k)*55ms + 120ms) var(--tk-e) both}
.tk-needs{display:flex;gap:10px;padding:12px;border-radius:14px;background:#E6F7FF;font-size:var(--text-caption-mobile);line-height:1.35;text-wrap:pretty}
.tk-needs .msr{font-size:20px;flex-shrink:0}
.tk-who{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 8px 8px 12px;border:1px solid var(--border-subtle);border-radius:14px}
.tk-who-tx{display:flex;flex-direction:column;min-width:0;font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-who-tx b{font-size:var(--text-body-mobile);color:var(--text-primary);font-weight:500}
.tk-steps{display:flex;align-items:center;gap:4px}
.tk-step{width:42px;height:42px;border-radius:999px;border:1px solid var(--border-subtle);background:var(--bg-primary);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--text-primary);transition:transform .2s var(--tk-spring)}
.tk-step:active{transform:scale(.88)}
.tk-step.off{opacity:.4}
.tk-step .msr{font-size:20px}
.tk-steps b{width:26px;text-align:center;font-size:17px;font-weight:700}
.tk-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px}
.tk-foot small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-link{align-self:flex-start;border:none;background:none;padding:2px 0;font-size:var(--text-caption-mobile);font-weight:700;color:var(--text-primary);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
/* 26-nov · A · grouped by purpose, top-2 hero products, the rest compact */
.tk-group{display:flex;flex-direction:column;gap:12px}
.tk-gh{display:flex;align-items:center;gap:12px}
.tk-gh-ic{width:40px;height:40px;border-radius:14px;background:var(--text-primary);color:var(--bg-primary);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.tk-gh-ic .msr{font-size:22px;font-variation-settings:'FILL' 1}
.tk-gh .tk-h2s{margin:0}
.tk-hc{position:relative;display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:26px;background:var(--bg-primary);border:1px solid var(--border-subtle);box-shadow:0 18px 36px -24px rgba(41,43,46,.35);overflow:hidden;animation:tkUp .8s calc(var(--i,0)*90ms + 200ms) var(--tk-e) both;transition:border-color .3s,box-shadow .3s}
.tk-hc.ins{border:none;background:linear-gradient(150deg,#FDE3E6 0%,#FFF4F5 55%,#E6F7FF 100%)}
.tk-hc.ins::after{content:"";position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:999px;background:radial-gradient(circle,rgba(230,72,92,.18),transparent 70%);pointer-events:none}
.tk-hc.added{border-color:var(--tk-m);box-shadow:0 0 0 3px var(--tk-m1),0 18px 36px -24px rgba(230,72,92,.5)}
.tk-hc.paid{background:var(--bg-secondary,#F8F8FB)}
.tk-hc-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.tk-hc .tk-svc-ic{width:52px;height:52px;border-radius:18px}
.tk-hc.ins .tk-svc-ic{background:var(--tk-m);color:#fff}
.tk-hc.ins .tk-svc-ic .msr{font-variation-settings:'FILL' 1}
.tk-hc.added .tk-svc-ic{background:var(--tk-m);color:#fff}
.tk-hc-t{font-size:22px;line-height:1.15;font-weight:500;letter-spacing:-.01em}
.tk-hc-d{margin:-6px 0 0;font-size:var(--text-body-mobile);color:var(--text-secondary);line-height:1.35}
.tk-hc .tk-incs li{animation:tkInc .5s calc(var(--k)*60ms + 450ms) var(--tk-e) both}
.tk-hc-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.tk-hc-price{display:flex;flex-direction:column;min-width:0}
.tk-hc-price b{font-size:22px;font-weight:700;line-height:1.1}
.tk-hc-price small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-hc-note{display:flex;align-items:center;gap:5px;margin-top:-4px;font-size:12px;color:var(--text-secondary)}
.tk-hc-note .msr{font-size:14px}
.tk-minis{display:flex;flex-direction:column;gap:8px;margin-top:4px}
.tk-mini-h{font-size:var(--text-caption-mobile);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--text-secondary);margin:4px 2px 0}
.tk-mini{display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:18px;border:1px solid var(--border-subtle);background:var(--bg-primary);animation:tkUp .7s calc(var(--i)*70ms + 520ms) var(--tk-e) both;transition:border-color .3s,box-shadow .3s}
.tk-mini.added{border-color:var(--tk-m);box-shadow:0 0 0 3px var(--tk-m1)}
.tk-mini.paid{background:var(--bg-secondary,#F8F8FB)}
.tk-mini .tk-svc-ic{width:40px;height:40px;border-radius:13px}
.tk-mini .tk-svc-ic .msr{font-size:21px}
.tk-mini.added .tk-svc-ic{background:var(--tk-m);color:#fff}
.tk-mini.paid .tk-svc-ic{background:var(--color-green-100,#DFF9E8);color:var(--color-green-700,#0E7A3A)}
.tk-mini-tx{flex:1;min-width:0;display:flex;flex-direction:column}
.tk-mini-tx b{font-size:var(--text-body-mobile);font-weight:700;line-height:1.25}
.tk-mini-tx small{font-size:var(--text-caption-mobile);color:var(--text-secondary);line-height:1.3}
.tk-mini-p{font-size:var(--text-body-mobile);font-weight:700;white-space:nowrap}
.tk-mini-add{width:44px;height:44px;border-radius:999px;border:1.5px solid var(--text-primary);background:var(--bg-primary);color:var(--text-primary);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background .25s,color .25s,border-color .25s,transform .25s var(--tk-spring)}
.tk-mini-add:active{transform:scale(.88)}
.tk-mini-add .msr{font-size:22px}
.tk-mini.added .tk-mini-add{background:var(--tk-m);border-color:var(--tk-m);color:#fff;animation:tkPop .45s var(--tk-spring)}
.tk-bens.one{grid-template-columns:1fr}
.tk-ben.row{flex-direction:row;align-items:center}
.tk-ben.row b{flex:1}
/* 26-nov · v2 (research) */
.tk-hero:has(.tk-v2ready) .tk-hero-tx{bottom:104px}
.tk-hero:has(.tk-v2ready){height:356px}
.tk-v2ready{position:absolute;left:12px;right:12px;bottom:12px;z-index:3;display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:20px;background:rgba(255,255,255,.95);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:tkUp .8s .65s var(--tk-e) both}
.tk-v2ready b{font-size:var(--text-body-mobile);font-weight:700}
.tk-v2steps{display:flex;gap:6px}
.tk-v2step{flex:1;min-width:0;display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:12px;border:1.5px dashed var(--border-strong,#C9CDD3);font-size:12px;font-weight:700;color:var(--text-secondary);white-space:nowrap;overflow:hidden;transition:background .3s,border-color .3s,color .3s}
.tk-v2step .msr{font-size:16px;flex-shrink:0}
.tk-v2step.on{border:1.5px solid transparent;background:var(--color-green-100,#DFF9E8);color:var(--color-green-700,#0E7A3A);animation:tkPop .5s var(--tk-spring) both}
.tk-v2step.on .msr{font-variation-settings:'FILL' 1}
.tk-anchor{display:flex;align-items:center;gap:8px;margin:-4px 0 0;font-size:17px;font-weight:700;line-height:1.25}
.tk-anchor .msr{font-size:20px;color:var(--tk-m5);flex-shrink:0;font-variation-settings:'FILL' 1}
.tk-facts{display:flex;flex-direction:column;gap:7px;margin:0;padding:0;list-style:none}
.tk-facts li{display:flex;align-items:flex-start;gap:8px;font-size:var(--text-caption-mobile);line-height:1.35;color:var(--text-primary)}
.tk-facts li .msr{font-size:17px;color:var(--text-secondary);flex-shrink:0}
.tk-coinpill{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:#8A5A00;background:#FFF4D1;border-radius:999px;padding:3px 8px 3px 4px;margin-top:4px;align-self:flex-start}
.tk-coinpill img{width:16px;height:16px}
.tk-guide.v2{margin-top:0;background:linear-gradient(110deg,#FFF4D1,#FDE3E6)}
.tk-guide .free{align-self:flex-start;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:var(--color-green-600,#14A44D);border-radius:999px;padding:3px 8px;margin-bottom:2px}
.tk-ben .tk-rec{margin:0 0 -4px}
.tk-act{display:flex;flex-direction:column;gap:8px}
.tk-act-it{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:18px;background:var(--color-green-100,#DFF9E8);cursor:pointer;text-align:start;color:inherit;animation:tkUp .6s calc(var(--i)*80ms + 150ms) var(--tk-e) both}
.tk-act-it .tk-line-ic{background:#fff;color:var(--color-green-700,#0E7A3A)}
.tk-act-it div{flex:1;min-width:0;display:flex;flex-direction:column}
.tk-act-it div small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-act-it div span{font-size:var(--text-body-mobile);font-weight:700}
.tk-paywith{display:flex;align-items:center;gap:8px;font-size:var(--text-caption-mobile);color:var(--text-secondary);justify-content:center}
.tk-paywith .msr{font-size:18px}
.tk-v2note{display:flex;gap:8px;padding:10px 12px;border-radius:12px;background:var(--bg-secondary,#F8F8FB);font-size:var(--text-caption-mobile);line-height:1.35}
.tk-v2note .msr{font-size:18px;flex-shrink:0}
/* guide + benefits */
.tk-h2{margin:0;font-size:var(--text-title3-mobile,20px);font-weight:500;line-height:1.25}
.tk-h2s{margin:2px 0 0;font-size:var(--text-caption-mobile);color:var(--text-secondary);text-wrap:pretty}
.tk-guide{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:14px;border:none;border-radius:20px;background:linear-gradient(110deg,#E6F7FF,#FDE3E6);cursor:pointer;text-align:start;color:inherit}
.tk-guide img{width:38px;height:38px;border-radius:999px;object-fit:cover;flex-shrink:0;box-shadow:0 0 0 3px #fff}
.tk-guide span.tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.tk-guide b{font-size:var(--text-body-mobile)}
.tk-guide small{font-size:var(--text-caption-mobile);line-height:1.35;text-wrap:pretty}
.tk-bens{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.tk-ben{display:flex;flex-direction:column;gap:10px;padding:14px;border:1px solid var(--border-subtle);border-radius:20px;background:var(--bg-primary);cursor:pointer;text-align:start;color:inherit;min-width:0;transition:transform .25s var(--tk-spring),box-shadow .25s;animation:tkUp .7s calc(var(--i)*60ms + 500ms) var(--tk-e) both}
.tk-ben:active{transform:scale(.97)}
.tk-deal{align-self:flex-start;display:flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:#B3243A;background:#FDECEE;border-radius:999px;padding:4px 9px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tk-deal .msr{font-size:15px}
.tk-ben b{flex:1;font-size:var(--text-body-mobile);line-height:1.25;text-wrap:pretty}
.tk-ben small{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-ben small .msr{font-size:16px;color:var(--text-primary)}
/* cart bar */
.tk-cart{position:absolute;left:10px;right:10px;bottom:10px;z-index:5;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:22px;background:var(--bg-primary);box-shadow:0 18px 40px -12px rgba(41,43,46,.38),0 0 0 1px var(--border-subtle);animation:tkCart .6s var(--tk-spring) both}
.tk-cart-ic{position:relative;width:44px;height:44px;border-radius:15px;background:var(--tk-m);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.tk-cart-ic .msr{font-size:24px;font-variation-settings:'FILL' 1}
.tk-count{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:var(--text-primary);color:#fff;font-size:11px;font-weight:700;font-style:normal;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px var(--bg-primary)}
.tk-count.b0{animation:tkPop .5s var(--tk-spring) both}.tk-count.b1{animation:tkPop2 .5s var(--tk-spring) both}
.tk-cart-tx{flex:1;min-width:0;display:flex;flex-direction:column;font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-cart-tx b{font-size:19px;color:var(--text-primary);font-weight:700;display:block;overflow:hidden}
.tk-tick.b0{animation:tkTick .45s var(--tk-e) both}.tk-tick.b1{animation:tkTick2 .45s var(--tk-e) both}
.tk-fly{position:absolute;z-index:200;width:46px;height:46px;border-radius:16px;background:var(--tk-m);color:#fff;display:flex;align-items:center;justify-content:center;pointer-events:none;box-shadow:0 12px 24px -8px rgba(230,72,92,.6)}
.tk-fly .msr{font-size:24px;width:1em;height:1em;overflow:hidden;font-variation-settings:'FILL' 1}
/* =================== film =================== */
.tk-film{position:absolute;inset:0;z-index:96;overflow:hidden;background:#120c16;color:#fff;cursor:pointer;-webkit-user-select:none;user-select:none}
.tk-shot{position:absolute;inset:0;animation:tkShotIn .7s ease both}
.tk-shot-img{position:absolute;inset:-4%;background-size:cover;background-position:center;animation:tkKen 7.5s cubic-bezier(.25,.6,.3,1) both;will-change:transform}
.tk-shot::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 35%,transparent 40%,rgba(10,6,14,.55) 100%),linear-gradient(180deg,rgba(10,6,14,.5) 0%,transparent 20%,transparent 44%,rgba(10,6,14,.86) 100%)}
.tk-bars{display:none} /* 25-nov · full-bleed: the photo fills the whole screen, no letterbox */
.tk-prog{position:absolute;top:54px;left:16px;right:16px;z-index:6;display:flex;gap:5px}
.tk-seg{flex:1;height:3px;border-radius:999px;background:rgba(255,255,255,.3);overflow:hidden}
.tk-seg i{display:block;height:100%;width:0;background:#fff;border-radius:inherit}
.tk-seg.done i{width:100%}
.tk-seg.now i{animation:tkProg .5s var(--tk-e) both}
.tk-skip{position:absolute;top:66px;right:12px;z-index:7;height:34px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.14);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;font-size:13px;font-weight:700;cursor:pointer}
.tk-cap{position:absolute;left:22px;right:22px;bottom:96px;z-index:5;display:flex;flex-direction:column;gap:12px}
.tk-k{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.82);animation:tkBlur .9s .2s ease both}
.tk-big{margin:0;font-size:34px;line-height:1.05;font-weight:500;letter-spacing:-.015em;text-wrap:balance}
.tk-big .ln{display:block;overflow:hidden;padding-bottom:3px}
.tk-big .ln>span{display:block;animation:tkLine 1s var(--tk-e) both}
.tk-big .ln:nth-child(1)>span{animation-delay:.25s}
.tk-big .ln:nth-child(2)>span{animation-delay:.55s;color:#FFC2CC}
.tk-rows{display:flex;flex-direction:column;gap:10px}
.tk-row{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 12px;border-radius:18px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:tkRowIn .7s var(--d) var(--tk-e) both}
.tk-row-ic{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;flex-shrink:0;animation:tkRowIc .5s calc(var(--d) + .35s) var(--tk-e) both}
.tk-row-ic .msr{font-size:21px}
.tk-row span.t{flex:1;min-width:0;font-size:16px;font-weight:500;line-height:1.25}
.tk-ok{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 9px;border-radius:999px;background:#48EC86;color:#0A3B1E;font-size:12px;font-weight:700;flex-shrink:0;animation:tkStamp .55s calc(var(--d) + .35s) var(--tk-spring) both}
.tk-ok .msr{font-size:15px}
.tk-emblem{position:relative;width:150px;height:150px;margin:0 auto 6px;animation:tkUp .8s .1s var(--tk-e) both}
.tk-em-core{position:absolute;inset:38px;border-radius:30px;background:var(--tk-m);display:flex;align-items:center;justify-content:center;box-shadow:0 20px 40px -10px rgba(230,72,92,.7);animation:tkCore 1.4s .2s var(--tk-spring) both}
.tk-em-core .msr{font-size:40px;font-variation-settings:'FILL' 1}
.tk-em-ring{position:absolute;inset:20px;border-radius:999px;border:2px solid rgba(255,255,255,.5);animation:tkRing 2.4s 1.5s ease-out infinite}
.tk-em-ic{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:14px;background:#fff;color:var(--tk-m5);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px -6px rgba(0,0,0,.4);animation:tkOrbitIn 1.1s calc(var(--i)*.12s + .5s) var(--tk-e) both}
.tk-em-ic{transform:rotate(var(--a)) translateX(var(--rad,62px)) rotate(calc(var(--a) * -1))}
.tk-em-ic .msr{font-size:21px;font-variation-settings:'FILL' 1}
.tk-film .tk-sub2{margin:0;font-size:15px;line-height:1.4;color:rgba(255,255,255,.86);animation:tkUp .8s .7s var(--tk-e) both;text-wrap:pretty}
.tk-acts{display:flex;flex-direction:column;gap:8px;margin-top:6px;animation:tkUp .8s .85s var(--tk-e) both}
.tk-nextw{display:flex;justify-content:flex-end;margin-top:8px;animation:tkUp .7s .9s var(--tk-e) both}
.tk-later{height:44px;border:none;background:none;color:#fff;font-size:15px;font-weight:700;cursor:pointer;opacity:.85}
.tk-film .tk-cap.c2{bottom:44px;text-align:center;align-items:stretch}
.tk-film .tk-cap.c2 .tk-row{text-align:start}
.tk-film.still *,.tk-hub.still *,.tk-sheet.still *,.tk-done.still *{animation:none!important;transition:none!important}
/* =================== checkout sheet =================== */
.tk-sheet{position:absolute;inset:0;z-index:98;display:flex;flex-direction:column;justify-content:flex-end}
.tk-scrim{position:absolute;inset:0;border:none;padding:0;background:rgba(41,43,46,.32);cursor:pointer;animation:tkFade .3s ease both}
.tk-panel{position:relative;max-height:88%;display:flex;flex-direction:column;background:var(--bg-primary);border-radius:28px 28px 0 0;box-shadow:0 -10px 40px rgba(41,43,46,.18);animation:tkSheet .55s var(--tk-e) both}
.tk-sheet.out .tk-panel{animation:tkSheetOut .3s ease-in both}.tk-sheet.out .tk-scrim{animation:tkFadeOut .3s ease both}
.tk-grab{display:flex;justify-content:center;padding-top:8px}.tk-grab i{width:36px;height:4px;border-radius:999px;background:var(--border-subtle)}
.tk-sh-head{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 4px 18px}
.tk-sh-head b{font-size:20px;font-weight:500}
.tk-x{width:40px;height:40px;border-radius:999px;border:none;background:var(--bg-secondary,#F3F4F6);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--text-primary)}
.tk-x .msr{font-size:20px}
.tk-sh-body{flex:1;min-height:0;overflow-y:auto;padding:8px 18px 16px;display:flex;flex-direction:column;gap:18px}
.tk-id{display:flex;gap:10px;padding:12px;border-radius:14px;background:var(--bg-secondary,#F8F8FB);animation:tkUp .6s .15s var(--tk-e) both}
.tk-id .msr{font-size:20px;flex-shrink:0}
.tk-id div{display:flex;flex-direction:column;gap:2px;font-size:var(--text-caption-mobile);line-height:1.35;text-wrap:pretty}
.tk-id b{font-size:var(--text-body-mobile)}
.tk-lines{display:flex;flex-direction:column;gap:12px}
.tk-lines>b{font-size:var(--text-body-mobile)}
.tk-line{display:flex;align-items:center;gap:12px;animation:tkUp .55s calc(var(--i)*80ms + 200ms) var(--tk-e) both}
.tk-line-ic{width:36px;height:36px;border-radius:12px;background:var(--tk-m1);color:var(--tk-m5);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.tk-line-ic .msr{font-size:20px}
.tk-line div{flex:1;min-width:0;display:flex;flex-direction:column}
.tk-line div span{font-size:var(--text-body-mobile)}
.tk-line div small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-tot{display:flex;align-items:baseline;justify-content:space-between;padding-top:12px;border-top:1px solid var(--border-subtle)}
.tk-tot span{font-size:17px;font-weight:700}.tk-tot b{font-size:24px;font-weight:700}
.tk-sh-foot{padding:12px 18px 26px;border-top:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:8px}
.tk-note{font-size:12px;color:var(--text-secondary);text-align:center;line-height:1.35}
.tk-proto{align-self:center;display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--text-secondary);background:var(--bg-secondary,#F3F4F6);border-radius:999px;padding:4px 10px}
.tk-proto .msr{font-size:14px}
/* =================== kit ready =================== */
.tk-done{position:absolute;inset:0;z-index:96;overflow:hidden;background:linear-gradient(170deg,#E6F7FF 0%,#FDE3E6 62%,#FFF 100%);display:flex;flex-direction:column}
.tk-done-sc{flex:1;min-height:0;overflow-y:auto;padding:84px 22px 24px;display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center}
.tk-burst{position:relative;width:190px;height:190px;flex-shrink:0}
.tk-burst-core{position:absolute;inset:55px;border-radius:30px;background:var(--tk-m);display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 24px 44px -12px rgba(230,72,92,.65);animation:tkCore 1.2s .15s var(--tk-spring) both}
.tk-burst-core .msr{font-size:40px;font-variation-settings:'FILL' 1}
.tk-burst-ok{position:absolute;right:46px;bottom:46px;width:34px;height:34px;border-radius:999px;background:#48EC86;color:#0A3B1E;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #fff;animation:tkStamp .6s 1.05s var(--tk-spring) both}
.tk-burst-ok .msr{font-size:20px}
.tk-burst-ring{position:absolute;inset:40px;border-radius:999px;border:2px solid var(--tk-m);opacity:0;animation:tkRingOnce 1.4s .5s ease-out both}
.tk-burst-ring.r2{animation-delay:.75s}
.tk-burst .tk-em-ic{animation:tkOrbitIn 1.1s calc(var(--i)*.12s + .35s) var(--tk-e) both}
.tk-burst .tk-em-ic{--rad:82px}
.tk-cf{position:absolute;left:50%;top:50%;width:8px;height:12px;margin:-6px 0 0 -4px;border-radius:2px;background:var(--c);opacity:0;animation:tkConf 1.3s var(--d) cubic-bezier(.2,.7,.3,1) both}
.tk-done h1{margin:0;font-size:30px;font-weight:500;line-height:1.1;animation:tkUp .7s .9s var(--tk-e) both}
.tk-done p{margin:-8px 0 0;font-size:var(--text-body-mobile);line-height:1.4;color:var(--text-secondary);text-wrap:pretty;animation:tkUp .7s 1s var(--tk-e) both}
.tk-done-list{width:100%;display:flex;flex-direction:column;gap:8px;text-align:start}
.tk-done-it{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:rgba(255,255,255,.86);box-shadow:0 8px 20px -14px rgba(41,43,46,.4);animation:tkUp .6s calc(var(--i)*90ms + 1.15s) var(--tk-e) both}
.tk-done-it div{flex:1;min-width:0;display:flex;flex-direction:column}
.tk-done-it div span{font-size:var(--text-body-mobile);font-weight:700}.tk-done-it div small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.tk-coins2{display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;background:#fff;font-size:var(--text-caption-mobile);font-weight:700;animation:tkPop .6s 1.5s var(--tk-spring) both}
.tk-coins2 img{width:24px;height:24px}
.tk-done-foot{padding:12px 18px 28px;display:flex;flex-direction:column;gap:8px;animation:tkUp .7s 1.6s var(--tk-e) both}
/* =================== keyframes =================== */
@keyframes tkFade{from{opacity:0}to{opacity:1}}
@keyframes tkFadeOut{to{opacity:0}}
@keyframes tkUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes tkUp2{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes tkLine{from{transform:translateY(110%)}to{transform:none}}
@keyframes tkPush{from{transform:scale(1.22)}to{transform:scale(1.06)}}
@keyframes tkSweep{to{transform:translateX(120%)}}
@keyframes tkPop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.18);opacity:1}100%{transform:none;opacity:1}}
@keyframes tkPop2{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.18);opacity:1}100%{transform:none;opacity:1}}
@keyframes tkTick{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:1}}
@keyframes tkTick2{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:1}}
@keyframes tkCoin{0%,70%,100%{transform:none}78%{transform:rotateY(180deg) scale(1.08)}86%{transform:rotateY(360deg)}}
@keyframes tkInc{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
@keyframes tkCart{from{transform:translateY(130%) scale(.9);opacity:0}to{transform:none;opacity:1}}
@keyframes tkShotIn{from{opacity:0}to{opacity:1}}
@keyframes tkKen{from{transform:scale(1.22) translate(2.5%,1.5%)}to{transform:scale(1.04) translate(0,0)}}
@keyframes tkProg{from{width:0}to{width:100%}}
@keyframes tkBlur{from{opacity:0;filter:blur(8px);letter-spacing:.4em}to{opacity:1;filter:none}}
@keyframes tkRowIn{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
@keyframes tkRowIc{from{background:rgba(255,255,255,.16)}to{background:#48EC86;color:#0A3B1E}}
@keyframes tkStamp{0%{opacity:0;transform:scale(2.2) rotate(-14deg)}60%{opacity:1;transform:scale(.9) rotate(3deg)}100%{opacity:1;transform:none}}
@keyframes tkCore{0%{transform:scale(0) rotate(-30deg)}60%{transform:scale(1.12) rotate(6deg)}100%{transform:none}}
@keyframes tkRing{0%{transform:scale(.8);opacity:.9}100%{transform:scale(1.6);opacity:0}}
@keyframes tkRingOnce{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.9);opacity:0}}
@keyframes tkOrbitIn{0%{opacity:0;transform:rotate(var(--a)) translateX(calc(var(--rad,62px) * 2.6)) rotate(calc(var(--a) * -1)) scale(.4)}100%{opacity:1;transform:rotate(var(--a)) translateX(var(--rad,62px)) rotate(calc(var(--a) * -1))}}
@keyframes tkConf{0%{opacity:1;transform:translate(0,0) rotate(0) scale(.6)}70%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}}
@keyframes tkSheet{from{transform:translateY(100%)}to{transform:none}}
@keyframes tkSheetOut{to{transform:translateY(100%)}}
@media (prefers-reduced-motion: reduce){[data-lab^="TK-01"] *{animation:none!important;transition:none!important}}
`;
    document.head.appendChild(st);
  }
  return flow;
})());
