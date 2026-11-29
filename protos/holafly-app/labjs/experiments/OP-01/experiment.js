// OP-01 · Offline Pack — manifest (v4, 17-set: metodologia ER-01 · Your bookings · Your documents · Added by Holafly · Profile group)
HOLAFLY_LAB.register({
  id: 'OP-01', slug: 'offline-pack', label: 'Offline Pack', status: 'test-ready',
  baseline: 'prod', baseBuild: 'P-2026.08.08', owner: 'Design', targetMoment: 'arrival',
  dataMode: 'SIMULATED', targetUser: 'Traveller landing without connection',
  hypothesis: 'Automatically preparing critical trip/support/recovery information for offline access makes the traveller recover faster from a no-connection moment.',
  researchQuestion: 'Can a traveller find their hotel address and understand recovery steps offline in under 30 seconds?',
  participantTask: 'You just landed with no internet. Find your hotel address and how to recover your connection.',
  primarySuccessSignal: 'Hotel address + recovery found in <30s without help.',
  failureSignal: 'Participant hunts through the app or gives up.',
  surfaces: ['home'], devices: ['ios', 'android'], deviceAxis: false, dependencies: [],
  lastUpdated: '2026-09-17',
  variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'Offline Pack' }],
  defaultScenario: 'offline-home',
  scenarios: [
    // INSIDE GET READY (06-out): OP-01 as a capability of ER-01's Offline step. Neutral patch: never adds a trip,
    // never opens the Pack, never touches er. Every Get Ready state composes with this one, so the ER-01 scenario alone
    // decides what Home and the wizard show (pack-not-ready used to inject er.trips and turned a clean Home into a trip Home).
    { id: 'in-get-ready', label: 'Inside Get Ready (state from ER-01)', hint: 'Offline step capability; no standalone Pack entry', patch: { op: { tripId: 'brazil' } } },
    // STATE A · online · not configured
    { id: 'op-not-configured', label: 'A · Online · not set up (Home)', aliases: ['pack-not-ready'], hint: 'Profile → Offline Pack opens the intro', patch: { er: { trips: ['brazil'] }, op: { tripId: 'brazil' } } },
    { id: 'op-intro', label: 'A · Intro (first entry)', patch: { er: { trips: ['brazil'] }, op: { view: 'intro', tripId: 'brazil' } } },
    // STATE B · online · setup in progress
    { id: 'op-dashboard-setup', label: 'B · Dashboard · setup in progress', aliases: ['op-review', 'op-setup-final'], hint: 'Trip + passport reused from Entry Ready; stay added; not saved yet', patch: { er: { trips: ['brazil'], docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' } }, op: { view: 'pack', tripId: 'brazil', packs: { brazil: { status: 'none', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'op-dashboard-empty', label: 'B · Dashboard · nothing added yet', patch: { er: { trips: ['brazil'] }, op: { view: 'pack', tripId: 'brazil', packs: { brazil: { status: 'none', started: true, stay: null, staleDays: 0, justBack: false } } } } },
    { id: 'op-setup-stay', label: 'B · Add your stay (import first)', patch: { er: { trips: ['brazil'] }, op: { view: 'setup', tripId: 'brazil', setup: { step: 'stay', mode: '', imported: false, hotel: '', address: '', checkin: '2026-09-12', checkout: '', ref: '', phone: '', dest: '', start: '', end: '', editing: false } } } },
    { id: 'op-setup-docs', label: 'B · Your documents (open)', patch: { er: { trips: ['brazil'], docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' } }, op: { view: 'pack', ogOpen: { docs: true }, tripId: 'brazil', packs: { brazil: { status: 'none', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'op-bookings', label: 'B · Your bookings (open)', hint: 'v4: stay · flight · boarding pass inside one accordion', patch: { er: { trips: ['brazil'] }, op: { view: 'pack', ogOpen: { bookings: true }, tripId: 'brazil', packs: { brazil: { status: 'none', started: true, stay: null, staleDays: 0, justBack: false } } } } },
    { id: 'op-boarding-pass', label: 'B · Boarding pass (scan / file)', patch: { er: { trips: ['brazil'] }, op: { view: 'pack', ogOpen: { bookings: true }, tripId: 'brazil', docSheet: { k: 'boarding', stage: 'pick', cat: '' }, packs: { brazil: { status: 'none', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'op-add-document', label: 'B · Anything else (add a document)', patch: { er: { trips: ['brazil'] }, op: { view: 'pack', ogOpen: { docs: true }, tripId: 'brazil', docSheet: { k: 'other', stage: 'category', cat: '' }, packs: { brazil: { status: 'none', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'op-setup-trip', label: 'B · Standalone · which trip', hint: 'ER off/unused: the pack creates its own trip', patch: { op: { view: 'setup', setup: { step: 'trip', hotel: '', address: '', checkin: '', ref: '', phone: '', dest: '', start: '', end: '', editing: false } } } },
    { id: 'op-standalone-fresh', label: 'B · Standalone · no trip yet', patch: { op: {} } },
    { id: 'op-success', label: 'B → C · Saved (success)', patch: { er: { trips: ['brazil'], docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' } }, op: { view: 'success', tripId: 'brazil', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    // STATE C · online · configured
    { id: 'pack-ready', label: 'C · Online · configured (Home)', hint: 'Profile row reads “Brazil · Available offline”', patch: { er: { trips: ['brazil'], docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    { id: 'op-configured-open', label: 'C · Online · configured (open)', patch: { er: { trips: ['brazil'], docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' } }, op: { view: 'pack', tripId: 'brazil', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    { id: 'stale-pack', label: 'C · Needs update (12 days)', patch: { er: { trips: ['brazil'] }, op: { view: 'pack', tripId: 'brazil', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 12, justBack: false } } } } },
    { id: 'back-online', label: 'C · Connection restored', patch: { er: { trips: ['brazil'] }, labConn: 'online', op: { view: 'pack', tripId: 'brazil', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: true } } } } },
    { id: 'op-multi-trips', label: 'C · Multiple trips', hint: 'Brazil ready · Portugal not set up', patch: { er: { trips: ['brazil', 'portugal'] }, op: { packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    // STATE D · offline · configured
    { id: 'offline-home', label: 'D · Offline · configured (Home) ★', hint: 'Home surfaces the Offline Pack card', patch: { er: { trips: ['brazil'], docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' } }, labConn: 'offline', op: { tripId: 'brazil', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    { id: 'offline-arrival', label: 'D · Offline · pack open', hint: 'Key task: hotel + recovery <30s', patch: { er: { trips: ['brazil'], docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' } }, labConn: 'offline', op: { tripId: 'brazil', view: 'pack', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    { id: 'offline-hotel', label: 'D · Offline · stay', patch: { er: { trips: ['brazil'] }, labConn: 'offline', op: { tripId: 'brazil', view: 'stay', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    { id: 'offline-recovery', label: 'D · Offline · connection help', patch: { er: { trips: ['brazil'] }, labConn: 'offline', op: { tripId: 'brazil', view: 'recovery', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    { id: 'offline-emergency', label: 'D · Offline · maps & safety', patch: { er: { trips: ['brazil'] }, labConn: 'offline', op: { tripId: 'brazil', view: 'safety', packs: { brazil: { status: 'ready', started: true, stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', ref: 'HB-48213', phone: '+55 21 2121-2100' }, staleDays: 0, justBack: false } } } } },
    // STATE E · offline · not configured
    { id: 'offline-not-prepared', label: 'E · Offline · not set up (Home)', hint: 'Never says “you’re covered”', patch: { er: { trips: ['brazil'] }, labConn: 'offline', op: { tripId: 'brazil' } } },
  ],
});

;
// OP-01 · flow — Offline Pack como produto INDEPENDENTE (31-ago) · refator v3 (16-set): dashboard.
// Modelo: intro (1ª entrada) → dashboard «Your Offline Pack · N of 4 ready» com 4 grupos
// (Your trip · Your stay · Documents · Maps & safety) → Save → saving → success → pack.
// Regra central: reusar só o que EXISTE (er.*, entradas do próprio pack); nunca inventar.
// Stay só aparece se o usuário deu (ou confirmou o endereço do entry card). Mapa, emergência,
// embaixada e recovery são «Added by Holafly». Packs por viagem em op.packs[key].
// Contrato ER↔OP intacto: opPackStateFor · opHubPromptOn/Calloutt · opNudge* · opOpen/opOpenFor ·
// opProfileStatus · view 'review' (legado do ER) resolve para intro/pack.
HOLAFLY_LAB.registerFlow('OP-01', (function () {
  const FX = () => window.HOLAFLY_LAB_FIXTURES;
  const flow = {};
  const P0 = () => ({ status: 'none', stay: null, staleDays: 0, justBack: false, started: false, dirty: false });
  flow.defaultState = function () {
    return { op: {
      view: '', tripId: '', packs: {}, customTrip: null, localDocs: {},
      setup: { step: '', mode: '', imported: false, hotel: '', address: '', checkin: '', checkout: '', ref: '', phone: '', dest: '', start: '', end: '', editing: false }, docSheet: null, bulk: null,
      progress: 0, prepStages: [], nudge: '', hubNudge: '', ogOpen: { bookings: true },
    } };
  };
  const set = (self, patch) => self.setState(x => ({ op: Object.assign({}, x.op, patch) }));
  flow.vals = function (self) {
    const s = self.state; const op = s.op || flow.defaultState().op;
    const er = s.er || {};
    const flags = HOLAFLY_LAB.resolve(self).flags;
    const erOn = !!flags.ER_01 && !!s.er;
    const v = {};
    const log = (n, e) => HOLAFLY_LAB.log(self, n, e || {});
    const fmtIso = d => { const p = String(d || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : d; };
    // ---- viagens visíveis ao pack (do ER quando existe; senão a viagem própria do pack)
    const tripKeys = (er.trips || []).slice();
    if (op.customTrip && !tripKeys.length) tripKeys.push('custom');
    const tripFx = k => k === 'custom' ? op.customTrip : (k === 'portugal' ? FX().trip2 : FX().trip);
    const activeKey = (op.tripId && tripKeys.includes(op.tripId)) ? op.tripId : (tripKeys[0] || '');
    const trip = activeKey ? tripFx(activeKey) : null;
    const pack = Object.assign(P0(), (op.packs || {})[activeKey] || {});
    const setPack = patch => self.setState(x => {
      const o = x.op; const cur = Object.assign(P0(), (o.packs || {})[activeKey] || {}, patch);
      return { op: Object.assign({}, o, { packs: Object.assign({}, o.packs, { [activeKey]: cur }) }) };
    });
    const setSetup = patch => set(self, { setup: Object.assign({}, op.setup, patch) });
    // ---- o que Holafly SABE de verdade (nunca fabricar)
    const LD = op.localDocs || {};
    const erDoc = k => erOn && (er.docs || {})[k] === 'added';
    const fromEr = { passport: erDoc('passport'), insurance: erDoc('insurance'), health: erDoc('vaccination') || erDoc('health'), boarding: erOn && er.bp === 'added' };
    const otherDocs = Array.isArray(LD.other) ? LD.other : [];
    const docAvail = k => k === 'other' ? otherDocs.length > 0 : (!!fromEr[k] || !!LD[k]);
    const bpAvail = docAvail('boarding');
    const docSource = k => fromEr[k] ? 'Added from your trip' : LD[k] ? 'Imported' : '';
    const stayObj = (pack.stay && pack.stay !== 'skipped') ? pack.stay : null;
    const staySkipped = pack.stay === 'skipped';
    const ecAddress = (erOn && er.entryCard === 'added' && (er.ec || {}).address) ? er.ec.address : '';
    const cc = trip ? trip.cc : 'JP';
    const dest = trip ? trip.destination : '';
    const safety = (FX().safetyByCc || {})[cc] || FX().safety;
    const hasEntryQr = erOn && er.entryCard === 'added';
    const docsCount = ['passport', 'boarding', 'insurance', 'health'].filter(docAvail).length + otherDocs.length + (hasEntryQr ? 1 : 0);
    // v4 (17-set, metodologia ER-01): «What you'll have offline · N of 5 ready» = stay · boarding pass · passport · insurance · Added by Holafly.
    // Saúde e «anything else» são opcionais e não contam. Nunca se finge conclusão.
    const OG_TOTAL = 5;
    const readyCount = (stayObj ? 1 : 0) + (docAvail('boarding') ? 1 : 0) + (docAvail('passport') ? 1 : 0) + (docAvail('insurance') ? 1 : 0) + 1;
    const packReady = pack.status === 'ready';
    const offline = (s.labConn || 'online') === 'offline';
    // view legado 'review' (ER abre assim quando o pack não está pronto) → intro ou dashboard
    const rawView = op.view || '';
    const view = rawView === 'review' ? (pack.started ? 'pack' : 'intro') : rawView;
    const st = op.setup || {};
    v.opReady = packReady; v.opNone = pack.status === 'none'; v.opPreparing = pack.status === 'preparing';
    v.opStale = packReady && (pack.staleDays || 0) > 7;
    v.opStaleDays = pack.staleDays || 0;
    v.opJustBack = !!pack.justBack && !offline;
    v.opDirty = packReady && !!pack.dirty;
    v.opView = view;
    v.opOverlayOn = !!view;
    v.opOffline = offline;
    v.opOnline = !offline;
    v.opTrip = trip || { destination: 'your trip', city: '', cc: '', flight: '' };
    v.opHasTrip = !!trip;
    v.opTripFlag = trip ? self.flag(trip.cc) : self.flag('JP');
    v.opTripDates = trip ? fmtIso(trip.start) + ' – ' + fmtIso(trip.end) : '';
    v.opTripFlightOn = !!(trip && trip.flight);
    const arrival = trip && trip.cc === 'BR' ? FX().arrival : null;
    v.opTripArrivalOn = !!arrival;
    v.opTripArrival = arrival || { airport: '', terminal: '', time: '' };
    v.opTripCity = trip ? trip.city : '';
    // ---- abrir o pack (de qualquer entrada)
    const openFor = key => {
      const p2 = Object.assign(P0(), (op.packs || {})[key] || {});
      const patch = { tripId: key, view: p2.status === 'ready' || p2.started ? 'pack' : 'intro' };
      set(self, patch);
      log('op_pack_opened', { trip: key, state: p2.status });
    };
    v.opOpen = () => {
      if (!tripKeys.length) { set(self, { view: 'setup', setup: Object.assign({}, op.setup, { step: 'trip', editing: false }) }); log('op_setup_started', { from: 'no-trip' }); return; }
      if (tripKeys.length > 1) { set(self, { view: 'tripPick' }); return; }
      openFor(tripKeys[0]);
    };
    v.opOpenFor = openFor;
    v.opClose = () => set(self, { view: '', setup: Object.assign({}, op.setup, { step: '', editing: false }) });
    v.opBack = () => set(self, { view: 'pack', setup: Object.assign({}, op.setup, { step: '', editing: false }) });
    v.opIntroView = view === 'intro'; v.opPackView = view === 'pack'; v.opSetupView = view === 'setup'; v.opTripPickView = view === 'tripPick';
    v.opSavingView = view === 'saving'; v.opSuccessView = view === 'success';
    v.opStayView = view === 'stay'; v.opDocsView = view === 'docs'; v.opSafetyView = view === 'safety'; v.opRecoveryView = view === 'recovery';
    v.opStepTrip = st.step === 'trip'; v.opStepStay = st.step === 'stay'; v.opStepDocs = st.step === 'docs';
    const setupStep = view === 'setup' ? (st.step || '') : '';
    v.opHeaderClose = ['intro', 'pack', 'tripPick', 'success'].includes(view) || setupStep === 'trip';
    v.opSubView = !v.opHeaderClose && view !== 'saving';
    v.opHeaderTitle = ({ intro: 'Offline Pack', pack: 'Offline Pack', tripPick: 'Offline Pack', saving: 'Offline Pack', success: 'Offline Pack', stay: 'Your stay', docs: 'Documents', safety: 'Maps & safety', recovery: 'Get back online', tips: dest + ' essentials', setup: setupStep === 'trip' ? 'Your trip' : setupStep === 'stay' ? 'Your stay' : 'Documents' })[view] || 'Offline Pack';
    // v4: cabeçalho standalone compacto «Offline Pack · Brazil · Sep 12 → Sep 21» (nunca o stepper do Get Ready)
    v.opHeaderDest = '';
    const tripSpan = trip ? dest + ' · ' + fmtIso(trip.start) + ' → ' + fmtIso(trip.end) : '';
    v.opHeaderSub = ['intro', 'pack', 'saving', 'success', 'tripPick'].includes(view) ? (offline && view === 'pack' && packReady ? 'Works entirely without connection' : tripSpan) : offline ? 'Works entirely without connection' : view === 'setup' ? 'Nothing is saved until you choose to' : packReady ? 'Saved on this phone' : 'Not saved yet';
    v.opHeaderSubOn = !!v.opHeaderSub;
    v.opHeaderTagOn = offline || packReady || view === 'intro';
    v.opHeaderTagLabel = offline ? 'Offline' : packReady ? 'Available offline' : 'Works offline';
    v.opHeaderTagTone = offline ? 'neutral' : packReady ? 'success' : 'info';
    // ---- escolha de viagem (múltiplas viagens: cada uma tem o SEU pack)
    v.opTripPickRows = tripKeys.map(k => {
      const t = tripFx(k); const p2 = Object.assign(P0(), (op.packs || {})[k] || {});
      return { flag: self.flag(t.cc), dest: t.destination, dates: fmtIso(t.start) + ' – ' + fmtIso(t.end),
        statusLabel: p2.status === 'ready' ? 'Available offline' : 'Not set up', statusTone: p2.status === 'ready' ? 'success' : 'neutral',
        pick: () => openFor(k) };
    });
    // ---- intro (1ª entrada): benefício em 3 segundos + prévia dos 4 grupos
    v.opIntroGroups = [
      { icon: 'flight_takeoff', label: 'Your trip' }, { icon: 'hotel', label: 'Your stay' },
      { icon: 'description', label: 'Documents' }, { icon: 'map', label: 'Maps & safety' },
    ];
    v.opIntroGo = () => { setPack({ started: true }); set(self, { view: 'pack' }); log('op_setup_started', { from: 'intro' }); };
    const DOCS_LABEL = { passport: 'Passport', boarding: 'Boarding pass', insurance: 'Travel insurance' };
    // ---- dashboard: 4 grupos, estado honesto em cada um
    const chip = (label, tone) => ({ label, tone });
    const offlineChip = packReady ? chip(offline ? 'Saved offline' : 'Available offline', 'success') : null;
    v.opReadyCount = readyCount;
    v.opProgressLabel = readyCount + ' of ' + OG_TOTAL + ' ready';
    v.opProgressStyle = 'height:100%;width:' + Math.round((readyCount / OG_TOTAL) * 100) + '%;border-radius:999px;background:var(--color-green-500, #1a9c66);transition:width .45s var(--ease-standard, ease)';
    v.opGroups = [
      { k: 'trip', icon: 'flight_takeoff', label: 'Your trip', title: dest, lines: [v.opTripDates + (trip && trip.flight ? ' · Flight ' + trip.flight : '')],
        ready: !!trip, chip: trip ? chip('Ready', 'success') : chip('Not added', 'neutral'), offlineChip, action: '', go: null },
      { k: 'stay', icon: 'hotel', label: 'Your stay', title: stayObj ? stayObj.hotel : 'Not added yet', lines: stayObj ? [stayObj.address, (stayObj.checkin ? fmtIso(stayObj.checkin) + (stayObj.checkout ? ' – ' + fmtIso(stayObj.checkout) : '') : '') + (stayObj.ref ? ' · Ref ' + stayObj.ref : '')].filter(Boolean) : ['Import your booking or add it by hand'],
        ready: !!stayObj, chip: stayObj ? chip('Ready', 'success') : chip('Needs attention', 'warning'), offlineChip: stayObj ? offlineChip : null, action: stayObj ? 'Edit' : 'Add', go: () => stayObj ? set(self, { view: 'stay' }) : v.opStayEdit() },
      { k: 'docs', icon: 'description', label: 'Documents', title: docsCount > 0 ? docsCount + ' saved' : 'None added', lines: [docsCount > 0 ? ['passport', 'boarding', 'insurance'].filter(docAvail).map(k => DOCS_LABEL[k]).join(', ') + (['passport', 'boarding', 'insurance'].some(k => !docAvail(k)) ? ' · more to add' : '') : 'Passport, boarding pass, insurance'],
        ready: docsCount > 0, chip: docsCount > 0 ? chip('Ready', 'success') : chip('Optional', 'neutral'), offlineChip: docsCount > 0 ? offlineChip : null, action: docsCount > 0 ? 'Review' : 'Add', go: () => set(self, { view: 'docs' }) },
      { k: 'safety', icon: 'map', label: 'Maps & safety', title: dest + ' offline essentials', lines: [stayObj ? 'Hotel saved on offline map · emergency numbers, embassy, connection help' : 'Map, emergency numbers, embassy, connection help'],
        ready: true, chip: chip('Added by Holafly', 'info'), offlineChip, action: '', go: () => set(self, { view: 'safety' }) },
    ].map(g => ({ ...g, actionOn: !!g.action, tappable: !!g.go, offlineChipOn: !!g.offlineChip, offlineChipLabel: (g.offlineChip || {}).label || '' }));
    v.opGroupsOnline = v.opGroups;
    // ---- rodapé fixo de PÁGINA
    v.opFootIntro = view === 'intro';
    v.opFootSave = view === 'pack' && !!trip && !packReady && !offline;
    v.opFootUpdate = view === 'pack' && packReady && !!pack.dirty && !offline;
    v.opFootTrip = setupStep === 'trip'; v.opFootDocs = false; v.opFootStay = setupStep === 'stay' && ['review', 'manual'].includes(st.mode || '');
    v.opFootSuccess = view === 'success';
    v.opFooterOn = v.opFootIntro || v.opFootSave || v.opFootUpdate || v.opFootTrip || v.opFootStay || v.opFootDocs || v.opFootSuccess;
    // trip (só standalone sem viagem): sugestão da compra do eSIM, nunca digitação primeiro
    v.opSugFlag = self.flag('BR');
    v.opSugDates = fmtIso(FX().trip.start) + ' – ' + fmtIso(FX().trip.end);
    v.opUseSuggested = () => { set(self, { customTrip: Object.assign({}, FX().trip), tripId: 'custom', view: 'pack', setup: Object.assign({}, st, { step: '', checkin: FX().trip.start }), packs: Object.assign({}, op.packs, { custom: Object.assign(P0(), op.packs.custom || {}, { started: true }) }) }); log('op_trip_confirmed', { detected: true }); };
    v.opTripDest = st.dest || ''; v.opTripStart = st.start || ''; v.opTripEnd = st.end || '';
    v.opSetTripDest = e => setSetup({ dest: e.target.value });
    v.opSetTripStart = e => setSetup({ start: e.target.value });
    v.opSetTripEnd = e => setSetup({ end: e.target.value });
    const ccGuess = d => { const m = { brazil: 'BR', japan: 'JP', portugal: 'PT', spain: 'ES', france: 'FR', italy: 'IT', turkey: 'TR', 'united states': 'US', usa: 'US' }; const key = Object.keys(m).find(k => String(d).toLowerCase().includes(k)); return key ? m[key] : 'JP'; };
    v.opTripManualOk = !!(st.dest && st.start && st.end);
    v.opTripManualDisabled = !v.opTripManualOk;
    v.opTripManualGo = () => { if (!v.opTripManualOk) return; set(self, { customTrip: { id: 'TRIP-OP-01', destination: st.dest, city: '', country: st.dest, cc: ccGuess(st.dest), start: st.start, end: st.end }, tripId: 'custom', view: 'pack', setup: Object.assign({}, st, { step: '', checkin: st.start }), packs: Object.assign({}, op.packs, { custom: Object.assign(P0(), op.packs.custom || {}, { started: true }) }) }); log('op_trip_created', { manual: true }); };
    // ---- STAY (v3.1, 16-set): importar primeiro, digitar como fallback. Simulação de leitura de reserva.
    const BOOKING = (FX().bookingByCc || {})[cc] || FX().booking;
    const mode = st.mode || '';
    v.opStayEcOn = !!ecAddress && !stayObj && mode === '';
    v.opStayEcAddress = ecAddress;
    v.opStayChoose = setupStep === 'stay' && mode === '';
    v.opStayFiles = setupStep === 'stay' && mode === 'files';
    v.opStayReading = setupStep === 'stay' && mode === 'reading';
    v.opStayReview = setupStep === 'stay' && mode === 'review';
    v.opStayFail = setupStep === 'stay' && mode === 'fail';
    v.opStayManual = setupStep === 'stay' && mode === 'manual';
    v.opStayForm = v.opStayReview || v.opStayManual;
    v.opStayImported = !!st.imported;
    v.opStayTitle = mode === 'review' ? 'Does this look right?' : mode === 'manual' ? 'Enter your stay' : 'Add your stay';
    const afterStaySave = () => {
      if (packReady) { setPack({ staleDays: 0, dirty: true }); self.flashToast('Stay updated, save to keep it offline'); log('op_pack_edited', { what: 'stay' }); }
      set(self, { view: 'pack', setup: Object.assign({}, st, { step: '', mode: '', imported: false, editing: false }) });
    };
    v.opStayUseEc = () => { setPack({ stay: { hotel: 'Your accommodation', address: ecAddress, checkin: trip ? trip.start : '', source: 'entry-card' } }); log('op_stay_saved', { source: 'entry-card' }); afterStaySave(); };
    v.opStayGoManual = () => { setSetup({ mode: 'manual', imported: false }); log('op_stay_manual', {}); };
    v.opStayGoFiles = () => setSetup({ mode: 'files' });
    v.opStayBackChoose = () => setSetup({ mode: '' });
    const readBooking = (via, ok) => {
      setSetup({ mode: 'reading' });
      log('op_booking_read_started', { via });
      window.setTimeout(() => self.setState(x => {
        const s2 = x.op.setup || {};
        if (!ok) { HOLAFLY_LAB.log(self, 'op_booking_read_failed', { via }); return { op: Object.assign({}, x.op, { setup: Object.assign({}, s2, { mode: 'fail' }) }) }; }
        HOLAFLY_LAB.log(self, 'op_booking_read_ok', { via });
        return { op: Object.assign({}, x.op, { setup: Object.assign({}, s2, { mode: 'review', imported: true, hotel: BOOKING.hotel, address: BOOKING.address, checkin: trip ? trip.start : BOOKING.checkin, checkout: trip ? trip.end : BOOKING.checkout, ref: BOOKING.ref, phone: BOOKING.phone }) }) };
      }), 1300);
    };
    v.opStayFileRows = [
      { name: BOOKING.file, meta: 'PDF · ' + BOOKING.fileMeta, icon: 'picture_as_pdf', pick: () => readBooking('file', true) },
      { name: 'scan-receipt.jpg', meta: 'JPG · blurry photo', icon: 'image', pick: () => readBooking('file', false) },
    ];
    v.opStayPhoto = () => readBooking('camera', true);
    v.opStayHotel = st.hotel || ''; v.opStayAddress = st.address || ''; v.opStayCheckin = st.checkin || ''; v.opStayCheckout = st.checkout || ''; v.opStayRef = st.ref || ''; v.opStayPhone = st.phone || '';
    v.opSetStayHotel = e => setSetup({ hotel: e.target.value });
    v.opSetStayAddress = e => setSetup({ address: e.target.value });
    v.opSetStayCheckin = e => setSetup({ checkin: e.target.value });
    v.opSetStayCheckout = e => setSetup({ checkout: e.target.value });
    v.opSetStayRef = e => setSetup({ ref: e.target.value });
    v.opSetStayPhone = e => setSetup({ phone: e.target.value });
    v.opStayOk = !!(st.hotel && st.address);
    v.opStayDisabled = !v.opStayOk;
    v.opStaySave = () => { if (!v.opStayOk) return; setPack({ stay: { hotel: st.hotel, address: st.address, checkin: st.checkin || (trip ? trip.start : ''), checkout: st.checkout || '', ref: st.ref || '', phone: st.phone || '', source: st.imported ? 'imported' : 'manual' } }); log('op_stay_saved', { source: st.imported ? 'imported' : 'manual' }); afterStaySave(); };
    v.opStaySkip = () => { setPack({ stay: 'skipped' }); log('op_stay_skipped', {}); set(self, { view: 'pack', setup: Object.assign({}, st, { step: '', mode: '', editing: false }) }); };
    v.opStayEdit = () => set(self, { view: 'setup', setup: Object.assign({}, st, { step: 'stay', mode: stayObj ? 'manual' : '', imported: false, editing: true, hotel: (stayObj || {}).hotel || '', address: (stayObj || {}).address || ecAddress || '', checkin: (stayObj || {}).checkin || (trip ? trip.start : ''), checkout: (stayObj || {}).checkout || '', ref: (stayObj || {}).ref || '', phone: (stayObj || {}).phone || '' }) });
    v.opStaySourceLabel = stayObj ? (stayObj.source === 'imported' ? 'Imported from your booking' : stayObj.source === 'entry-card' ? 'Added from your trip' : '') : '';
    v.opStaySourceOn = !!v.opStaySourceLabel;
    // ---- DOCUMENTS (v3.1): área real. Passaporte do ER nunca se pede de novo; cada doc com métodos de captura.
    v.opErOn = erOn;
    const ds = op.docSheet || null;
    const openDoc = (k, stage) => { set(self, { docSheet: { k, stage: stage || 'pick', cat: '' } }); log('op_doc_sheet_opened', { doc: k }); };
    const closeDoc = () => set(self, { docSheet: null });
    const DOCS = {
      passport: { icon: 'badge', label: 'Passport', why: 'Shown at check-in and border control. Add only the documents you want available offline.', methods: [['photo_camera', 'Take photo'], ['upload_file', 'Choose file']], file: 'passport-scan.pdf' },
      boarding: { icon: 'airplane_ticket', label: 'Boarding pass', why: 'Your flight details, available even with no signal at the gate.', methods: [['qr_code_scanner', 'Scan boarding pass'], ['upload_file', 'Choose file']], file: 'boarding-pass.pdf' },
      insurance: { icon: 'verified_user', label: 'Travel insurance', why: 'Keep your insurance details available if you need them during your trip.', methods: [['photo_camera', 'Take photo'], ['upload_file', 'Choose PDF / file']], file: 'travel-insurance.pdf' },
      health: { icon: 'vaccines', label: 'Travel health document', why: 'Vaccination certificate or another health document you may need during your trip. Optional.', methods: [['photo_camera', 'Take photo'], ['upload_file', 'Choose file']], file: 'vaccination-certificate.pdf' },
      other: { icon: 'note_add', label: 'Add travel document', why: 'Visa, driving licence, ID, transport ticket or another travel document.', methods: [['photo_camera', 'Take photo'], ['upload_file', 'Choose file']], file: 'travel-document.pdf' },
    };
    const BP = Object.assign({ airline: 'Air France', route: 'CDG → GIG', flight: trip ? trip.flight : 'AF443', seat: '14A', when: (trip ? fmtIso(trip.start) : 'Sep 12') + ' · ' + ((FX().arrival || {}).time || '17:45') }, FX().boardingPass || {});
    const INS = FX().insuranceDoc || { provider: 'AXA Travel', policy: '•••• 8421', until: trip ? fmtIso(trip.end) : 'Sep 22' };
    const FILES = { passport: 'passport-scan.pdf', insurance: 'travel-insurance.pdf', health: 'vaccination-certificate.pdf' };
    const commitDoc = (k, cat, raw) => self.setState(x => {
      const o = x.op; const ld = Object.assign({}, o.localDocs);
      if (k === 'other') ld.other = (Array.isArray(ld.other) ? ld.other : []).concat([{ cat: cat || 'Other travel document', file: (o.docSheet || {}).file || 'travel-document.pdf' }]);
      else if (k === 'boarding') ld.boarding = raw ? { raw: true, file: (o.docSheet || {}).file || 'boarding-pass.pdf' } : BP; else ld[k] = { file: (o.docSheet || {}).file || FILES[k] || 'document.pdf', raw: !!raw };
      const packs = Object.assign({}, o.packs);
      if (packReady) packs[activeKey] = Object.assign(P0(), packs[activeKey] || {}, { dirty: true });
      HOLAFLY_LAB.log(self, 'op_doc_added', { doc: k, cat: cat || '' });
      return { op: Object.assign({}, o, { localDocs: ld, packs, docSheet: null }) };
    });
    const removeDoc = (k, i) => self.setState(x => {
      const o = x.op; const ld = Object.assign({}, o.localDocs);
      if (k === 'other') ld.other = (Array.isArray(ld.other) ? ld.other : []).filter((_, j) => j !== i); else delete ld[k];
      const packs = Object.assign({}, o.packs);
      if (packReady) packs[activeKey] = Object.assign(P0(), packs[activeKey] || {}, { dirty: true });
      HOLAFLY_LAB.log(self, 'op_doc_removed', { doc: k });
      return { op: Object.assign({}, o, { localDocs: ld, packs, docSheet: null }) };
    });
    const readDoc = (k, via, ok, file) => {
      set(self, { docSheet: Object.assign({}, ds || { k }, { k, stage: 'reading', via, cat: (ds || {}).cat || '', file: file || '' }) });
      window.setTimeout(() => self.setState(x => {
        if (!x.op.docSheet || x.op.docSheet.k !== k) return {};
        return { op: Object.assign({}, x.op, { docSheet: Object.assign({}, x.op.docSheet, { stage: ok ? 'done' : 'fail' }) }) };
      }), k === 'boarding' && via === 'camera' ? 1500 : 1200);
    };
    const docRow = k => {
      const d = DOCS[k]; const avail = docAvail(k);
      const bp = k === 'boarding' && LD.boarding && typeof LD.boarding === 'object' && !LD.boarding.raw ? LD.boarding : null;
      return { k, icon: d.icon, label: d.label, avail, source: docSource(k), sourceOn: !!docSource(k),
        detail: avail ? (k === 'passport' && fromEr.passport ? FX().traveller.name + ' · •••• ' + String(FX().traveller.passport).slice(-4) : bp ? bp.flight + ' · ' + bp.route : k === 'insurance' && LD.insurance && !LD.insurance.raw ? INS.provider : k === 'boarding' ? (trip && trip.flight ? 'Flight ' + trip.flight : 'Saved with your trip') : (offline ? 'Saved offline' : packReady ? 'Available offline' : 'Ready to save')) : '',
        optional: k === 'health' || k === 'other',
        status: avail ? (offline ? 'Saved offline' : 'Available offline') : (k === 'health' ? 'Optional' : 'Not added'), statusTone: avail ? 'success' : 'neutral',
        addOn: !avail && !offline, addLabel: k === 'boarding' ? 'Scan' : 'Add', add: () => openDoc(k),
        open: () => avail ? openDoc(k, 'detail') : (offline ? openDoc(k, 'offline') : openDoc(k)) };
    };
    v.opDocRows = ['passport', 'boarding', 'insurance', 'health'].map(docRow);
    v.opOtherDocs = otherDocs.map((o, i) => ({ label: o.cat, i, icon: 'note', file: o.file || '', open: () => set(self, { docSheet: { k: 'other', stage: 'detail', cat: o.cat, i, file: o.file || '' } }) }));
    v.opOtherDocsOn = otherDocs.length > 0;
    v.opAddOtherDoc = () => offline ? openDoc('other', 'offline') : openDoc('other', 'category');
    v.opDocRowsSaved = v.opDocRows.filter(r => r.avail).concat(v.opOtherDocs.map(o => ({ k: 'other', icon: 'note', label: o.label, avail: true, open: o.open })));
    v.opDocsSavedAny = v.opDocRowsSaved.length > 0 || hasEntryQr;
    v.opDocsNext = () => set(self, { view: 'pack', setup: Object.assign({}, st, { step: '', editing: false }) });
    v.opAddDocs = () => set(self, { view: 'docs' });
    v.opHasPassport = docAvail('passport'); v.opHasInsurance = docAvail('insurance'); v.opHasBp = bpAvail; v.opHasOther = otherDocs.length > 0;
    v.opHasEntryQr = hasEntryQr;
    v.opDocsEmpty = docsCount === 0;
    v.opDocsCount = docsCount;
    v.opBpPreview = LD.boarding && typeof LD.boarding === 'object' && !LD.boarding.raw ? LD.boarding : BP;
    v.opBpPreviewOn = !!(LD.boarding && typeof LD.boarding === 'object' && !LD.boarding.raw);
    // doc sheet (bottom sheet dentro do overlay)
    const dsd = ds ? DOCS[ds.k] : null;
    v.opDocSheetOn = !!ds;
    v.opDocSheetClose = closeDoc;
    v.opDocSheetIcon = dsd ? dsd.icon : ''; v.opDocSheetLabel = dsd ? dsd.label : ''; v.opDocSheetWhy = dsd ? dsd.why : '';
    v.opDocSheetPick = !!ds && ds.stage === 'pick'; v.opDocSheetFiles = !!ds && ds.stage === 'files'; v.opDocSheetReading = !!ds && ds.stage === 'reading';
    v.opDocSheetDone = !!ds && ds.stage === 'done'; v.opDocSheetFail = !!ds && ds.stage === 'fail'; v.opDocSheetCategory = !!ds && ds.stage === 'category';
    v.opDocSheetDetail = !!ds && ds.stage === 'detail'; v.opDocSheetOffline = !!ds && ds.stage === 'offline'; v.opDocSheetConfirm = !!ds && ds.stage === 'confirm';
    v.opDocSheetLabel = ds && ds.k === 'other' && ds.cat ? ds.cat : v.opDocSheetLabel;
    // detail (saved document): facts come from ER (passport) or the simulated read; nothing beyond the fixtures
    const savedObj = ds ? (ds.k === 'boarding' ? LD.boarding : LD[ds.k]) : null;
    const tr = FX().traveller;
    v.opDocDetailRows = !ds ? [] : ds.k === 'passport' ? (fromEr.passport || (savedObj && !savedObj.raw) ? [['Name', tr.name], ['Nationality', tr.nationality], ['Passport number', '•••• ' + String(tr.passport).slice(-4)], ['Expiration', '12 Sep 2031']] : [['File', (savedObj || {}).file || FILES.passport]])
      : ds.k === 'boarding' ? (savedObj && !savedObj.raw ? [['Airline', BP.airline], ['Flight', BP.flight + ' · ' + BP.route], ['Date', BP.when], ['Seat', BP.seat], ['Passenger', tr.name]] : [['File', (savedObj || {}).file || 'boarding-pass.pdf']])
      : ds.k === 'insurance' ? (savedObj && !savedObj.raw ? [['Provider', INS.provider], ['Policy', INS.policy], ['Valid until', INS.until]] : [['File', (savedObj || {}).file || FILES.insurance]])
      : ds.k === 'health' ? [['File', (savedObj || {}).file || FILES.health]]
      : [['Category', ds.cat || 'Other travel document'], ['File', ds.file || 'travel-document.pdf']];
    v.opDocDetailRows = v.opDocDetailRows.map(r => ({ k: r[0], val: r[1] }));
    v.opDocDetailSource = ds && ds.k === 'passport' && fromEr.passport ? 'Added from your trip' : ds && ds.k === 'boarding' && fromEr.boarding ? 'Added from your trip' : 'Imported';
    v.opDocDetailStatus = offline ? 'Saved offline' : 'Available offline';
    v.opDocDetailFromEr = !!ds && !!fromEr[ds.k];
    v.opDocDetailCanEdit = !offline;
    v.opDocView = () => self.flashToast('Opens the saved document (simulated viewer)');
    v.opDocReplace = () => ds && set(self, { docSheet: Object.assign({}, ds, { stage: ds.k === 'other' ? 'pick' : 'pick', replacing: true }) });
    v.opDocRemoveAsk = () => ds && set(self, { docSheet: Object.assign({}, ds, { stage: 'confirm' }) });
    v.opDocRemoveCancel = () => ds && set(self, { docSheet: Object.assign({}, ds, { stage: 'detail' }) });
    v.opDocRemove = () => ds && removeDoc(ds.k, ds.i);
    v.opDocSaveRaw = () => ds && commitDoc(ds.k, ds.cat, true);
    v.opDocFoundRows = !ds ? [] : ds.k === 'passport' ? [['Name', tr.name], ['Nationality', tr.nationality], ['Passport number', '•••• ' + String(tr.passport).slice(-4)], ['Expiration', '12 Sep 2031']] : ds.k === 'insurance' ? [['Provider', INS.provider], ['Policy', INS.policy], ['Valid until', INS.until]] : [];
    v.opDocFoundRows = v.opDocFoundRows.map(r => ({ k: r[0], val: r[1] }));
    v.opDocFoundRowsOn = v.opDocFoundRows.length > 0;
    v.opDocOtherName = ds ? (ds.name || '') : '';
    v.opDocSetOtherName = e => ds && set(self, { docSheet: Object.assign({}, ds, { name: e.target.value }) });
    v.opDocOtherIsOther = !!ds && ds.cat === 'Other travel document';
    v.opDocSheetReadingLabel = ds && ds.via === 'camera' ? (ds.k === 'boarding' ? 'Scanning boarding pass…' : 'Reading photo…') : 'Reading document…';
    v.opDocSheetIsBp = !!ds && ds.k === 'boarding';
    v.opDocSheetMethods = dsd ? dsd.methods.map(m => ({ icon: m[0], label: m[1], go: () => m[0] === 'upload_file' ? set(self, { docSheet: Object.assign({}, ds, { stage: 'files' }) }) : readDoc(ds.k, 'camera', true, ds.k === 'other' ? 'photo.jpg' : (dsd.file || '').replace('.pdf', '.jpg')) })) : [];
    v.opDocSheetFileRows = dsd ? [
      { name: dsd.file, meta: 'PDF · 1 page', icon: 'picture_as_pdf', pick: () => readDoc(ds.k, 'file', true, dsd.file) },
      { name: 'scan-blurry.jpg', meta: 'JPG · blurry photo', icon: 'image', pick: () => readDoc(ds.k, 'file', false, 'scan-blurry.jpg') },
    ] : [];
    v.opDocSheetRetryFile = () => set(self, { docSheet: Object.assign({}, ds, { stage: 'files' }) });
    v.opDocSheetRetryPhoto = () => ds && readDoc(ds.k, 'camera', true, 'photo.jpg');
    v.opDocSheetSave = () => ds && commitDoc(ds.k, ds.k === 'other' && ds.name ? ds.name : ds.cat);
    v.opDocCatNext = () => ds && ds.cat && set(self, { docSheet: Object.assign({}, ds, { stage: 'pick' }) });
    v.opDocCats = ['Visa', 'Driving licence', 'ID card', 'Train / transport ticket', 'Other travel document'].map(c => ({ label: c, active: !!ds && ds.cat === c, style: 'height:36px;padding:0 14px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-caption-mobile);font-weight:500;' + (!!ds && ds.cat === c ? 'border:1px solid var(--color-magenta-500);background:var(--color-magenta-100);color:var(--color-magenta-500)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary)'), pick: () => set(self, { docSheet: Object.assign({}, ds, { cat: c }) }) }));
    v.opDocCatDisabled = !(ds && ds.cat);
    // ---- v4 (17-set): grupos da metodologia ER-01 · Your bookings · Your documents · Added by Holafly.
    // Acordeão que expande NO LUGAR (fundo cinza + borda forte + cabeçalho separado quando aberto); cada linha abre o fluxo real.
    const ogOpen = op.ogOpen || { bookings: true };
    const savedLabel = packReady ? (offline ? 'Saved offline' : 'Available offline') : 'Ready';
    const bookingRows = [
      { k: 'stay', icon: 'hotel', label: "Where you're staying", sub: stayObj ? stayObj.hotel + (stayObj.checkin ? ' · ' + fmtIso(stayObj.checkin) + (stayObj.checkout ? ' – ' + fmtIso(stayObj.checkout) : '') : '') : 'Address and check-in, ready for the taxi', state: stayObj ? savedLabel : 'Not added', done: !!stayObj, go: () => stayObj ? set(self, { view: 'stay' }) : (offline ? self.flashToast('Connect to the internet to add your stay') : v.opStayEdit()) },
    ].concat(trip && trip.flight ? [{ k: 'flight', icon: 'travel', label: 'Flight', sub: trip.flight + ' · ' + fmtIso(trip.start) + (arrival && arrival.time ? ' · lands ' + arrival.time : ''), state: 'Tracked', done: true, counts: false, go: () => self.flashToast('Flight details come from your Holafly trip') }] : [])
      .concat([{ k: 'boarding', icon: 'airplane_ticket', label: 'Boarding pass', sub: bpAvail ? (v.opBpPreviewOn ? BP.flight + ' · ' + BP.route + ' · Seat ' + BP.seat : 'Saved with your trip') : 'Board without searching through email', state: bpAvail ? savedLabel : 'Add', done: bpAvail, go: () => bpAvail ? openDoc('boarding', 'detail') : (offline ? openDoc('boarding', 'offline') : openDoc('boarding')) }]);
    const DOC_SUB = { passport: 'A copy if the original goes missing', insurance: 'Policy and emergency line, one tap away', health: 'Vaccination certificate or travel health document' };
    const docRows2 = ['passport', 'insurance', 'health'].map(k => { const r = docRow(k); return { k, icon: r.icon, label: r.label, sub: r.avail ? (r.detail || savedLabel) : DOC_SUB[k], state: r.avail ? savedLabel : (k === 'health' ? 'Optional' : 'Add'), done: r.avail, optional: k === 'health', go: r.open }; });
    const entryQrRows = hasEntryQr ? [{ k: 'ecqr', icon: 'qr_code_2', label: 'Entry card confirmation', sub: 'Added from your trip', state: savedLabel, done: true, counts: false, go: () => {} }] : [];
    const otherRows = v.opOtherDocs.map(o => ({ k: 'other-' + o.i, icon: 'note', label: o.label, sub: o.file || 'Saved with your trip', state: savedLabel, done: true, counts: false, go: o.open }));
    const anythingElse = { k: 'more', icon: 'note_add', label: 'Anything else', sub: 'Visa, driving licence, tickets', state: '', done: false, counts: false, go: v.opAddOtherDoc };
    const autoRows = [
      { k: 'map', icon: 'map', label: 'Offline map', sub: (trip ? (trip.city || dest) : 'Destination') + (stayObj ? ' · your stay pinned' : ' · works with no signal'), go: () => set(self, { view: 'safety' }) },
      { k: 'emergency', icon: 'emergency', label: 'Emergency numbers', sub: 'Police, ambulance, hospital and your consulate', go: () => set(self, { view: 'safety' }) },
      { k: 'connection', icon: 'sim_card', label: 'Get back online', sub: 'Fix your connection step by step, offline', go: () => set(self, { view: 'recovery' }) },
      { k: 'tips', icon: 'travel_explore', label: dest + ' essentials', sub: 'Transport, money, safety and useful phrases', go: () => set(self, { view: 'tips' }) },
    ].map(a => ({ ...a, state: 'Ready', done: true }));
    const countable = r => r.counts !== false && !r.optional;
    v.opSections = [
      { k: 'bookings', icon: 'hotel', title: 'Your bookings', why: "The details you'll need when you arrive.", rows: bookingRows },
      { k: 'docs', icon: 'description', title: 'Your documents', why: 'Copies that are there if the originals get lost.', rows: docRows2.concat(entryQrRows, otherRows, [anythingElse]) },
      { k: 'auto', icon: 'map', title: 'Added by Holafly', why: 'Map, emergency information and useful destination tools already prepared for you.', rows: autoRows, auto: true },
    ].map(sct => {
      const open = !!ogOpen[sct.k];
      const pend = sct.auto ? 0 : sct.rows.filter(r => !r.done && countable(r)).length;
      const rows = sct.rows.map(r => ({ ...r, hasState: !!r.state, stateTone: r.done ? 'success' : 'neutral' }));
      return { ...sct, open, rows: open ? rows : [], allRows: rows,
        state: sct.auto ? rows.length + ' ready' : (pend ? pend + ' to add' : (packReady ? (offline ? 'Saved offline' : 'Available offline') : 'Ready')), tone: (sct.auto || !pend) ? 'success' : 'neutral',
        chev: open ? 'expand_less' : 'expand_more',
        iconBg: sct.auto ? 'var(--color-green-100, #e2f6ec)' : 'var(--bg-secondary)', iconColor: sct.auto ? 'var(--color-green-500, #1a9c66)' : 'var(--color-magenta-500)',
        cardBg: open ? 'var(--bg-secondary)' : (sct.auto ? 'var(--color-green-100, #e2f6ec)' : 'var(--bg-primary)'),
        cardBorder: open ? 'var(--border-neutral, #c9ccd3)' : 'var(--border-subtle)',
        headBorder: open ? '1px solid var(--border-subtle)' : '1px solid transparent',
        headBg: open ? 'var(--bg-primary)' : 'transparent',
        toggle: () => { set(self, { ogOpen: Object.assign({}, ogOpen, { [sct.k]: !open }) }); log(open ? 'op_section_collapsed' : 'op_section_expanded', { section: sct.k }); } };
    });
    v.opTipsView = view === 'tips';
    v.opTipsRows = [
      { icon: 'directions_bus', label: 'Transport', value: 'Airport to the city, metro, taxis and ride apps' },
      { icon: 'payments', label: 'Money', value: 'Local currency, cards and typical tipping' },
      { icon: 'health_and_safety', label: 'Safety', value: 'Areas, night-time advice, what to keep on you' },
      { icon: 'translate', label: 'Useful phrases', value: 'Greetings, directions and asking for help' },
    ];
    // ---- IMPORT DOCUMENTS (atalho opcional do dashboard): vários ficheiros → encaminhados aos grupos certos
    const bk = op.bulk || null;
    v.opBulkShortcutOn = view === 'pack' && !offline && !!trip && (!stayObj || !docAvail('boarding') || !docAvail('insurance'));
    v.opBulkOpen = () => { set(self, { bulk: { stage: 'pick', sel: { booking: !stayObj, boarding: !docAvail('boarding'), insurance: !docAvail('insurance') }, progress: 0 } }); log('op_bulk_opened', {}); };
    v.opBulkClose = () => set(self, { bulk: null });
    v.opBulkOn = !!bk; v.opBulkPick = !!bk && bk.stage === 'pick'; v.opBulkPreparing = !!bk && bk.stage === 'preparing'; v.opBulkDone = !!bk && bk.stage === 'done';
    const BULK = [
      { id: 'booking', name: BOOKING.file, meta: 'PDF · hotel booking', icon: 'hotel', route: 'Your stay', have: !!stayObj },
      { id: 'boarding', name: 'boarding-pass.pdf', meta: 'PDF · airline', icon: 'airplane_ticket', route: 'Documents · Boarding pass', have: docAvail('boarding') },
      { id: 'insurance', name: 'travel-insurance.pdf', meta: 'PDF · policy', icon: 'verified_user', route: 'Documents · Travel insurance', have: docAvail('insurance') },
    ];
    v.opBulkFiles = BULK.map(f => ({ ...f, on: !!(bk && bk.sel && bk.sel[f.id]), off: !(bk && bk.sel && bk.sel[f.id]), haveLabel: f.have ? 'Already added' : '', toggle: () => set(self, { bulk: Object.assign({}, bk, { sel: Object.assign({}, bk.sel, { [f.id]: !bk.sel[f.id] }) }) }) }));
    const bulkSel = BULK.filter(f => bk && bk.sel && bk.sel[f.id]);
    v.opBulkCount = bulkSel.length;
    v.opBulkCta = 'Import ' + bulkSel.length + (bulkSel.length === 1 ? ' file' : ' files');
    v.opBulkDisabled = bulkSel.length === 0;
    v.opBulkRows = bulkSel.map((f, i) => ({ ...f, icon: i < (bk.progress || 0) ? 'check_circle' : i === (bk.progress || 0) ? 'progress_activity' : 'radio_button_unchecked', iconStyle: i === (bk.progress || 0) ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : i < (bk.progress || 0) ? 'color:var(--color-green-500, #1a9c66)' : 'color:var(--icon-secondary)' }));
    v.opBulkGo = () => {
      if (!bulkSel.length) return;
      const ids = bulkSel.map(f => f.id);
      set(self, { bulk: Object.assign({}, bk, { stage: 'preparing', progress: 0, ids }) });
      log('op_bulk_started', { files: ids });
      let i = 0;
      const tick = () => {
        i++;
        if (i < ids.length) { self.setState(x => ({ op: Object.assign({}, x.op, { bulk: Object.assign({}, x.op.bulk, { progress: i }) }) })); window.setTimeout(tick, 650); return; }
        self.setState(x => {
          const o = x.op; const ld = Object.assign({}, o.localDocs); const packs = Object.assign({}, o.packs);
          const cur = Object.assign(P0(), packs[activeKey] || {});
          if (ids.includes('booking')) cur.stay = { hotel: BOOKING.hotel, address: BOOKING.address, checkin: trip ? trip.start : BOOKING.checkin, checkout: trip ? trip.end : BOOKING.checkout, ref: BOOKING.ref, phone: BOOKING.phone, source: 'imported' };
          if (ids.includes('boarding')) ld.boarding = BP;
          if (ids.includes('insurance')) ld.insurance = { file: 'travel-insurance.pdf' };
          if (cur.status === 'ready') cur.dirty = true;
          packs[activeKey] = cur;
          HOLAFLY_LAB.log(self, 'op_bulk_done', { files: ids });
          return { op: Object.assign({}, o, { localDocs: ld, packs, bulk: Object.assign({}, o.bulk, { stage: 'done', progress: ids.length }) }) };
        });
      };
      window.setTimeout(tick, 650);
    };
    v.opBulkDoneRows = (bk && bk.ids ? BULK.filter(f => bk.ids.includes(f.id)) : []).map(f => ({ ...f, value: f.id === 'booking' ? BOOKING.hotel : f.id === 'boarding' ? BP.airline + ' ' + BP.flight : 'Policy saved' }));
    v.opTraveller = FX().traveller;
    // ---- salvar: confirmação curta (4 grupos, ~450 ms cada) → success
    const summaryRows = () => [
      { label: 'Your bookings', ok: !!stayObj || bpAvail, note: stayObj ? stayObj.hotel : bpAvail ? 'Boarding pass' : 'Not added' },
      { label: 'Your documents', ok: docsCount > 0, note: docsCount > 0 ? docsCount + ' saved' : 'None added' },
      { label: 'Added by Holafly', ok: true, note: 'Map, emergency, essentials' },
    ];
    v.opSave = () => {
      if (!trip) return;
      const stages = summaryRows();
      setPack({ status: packReady ? 'ready' : 'preparing', started: true });
      set(self, { view: 'saving', progress: 0, prepStages: stages, updating: packReady });
      log(packReady ? 'op_update_started' : 'op_prepare_started', { trip: activeKey });
      let i = 0;
      const tick = () => {
        i++;
        if (i < stages.length) { set(self, { progress: i }); window.setTimeout(tick, 450); }
        else self.setState(x => {
          const o = x.op; const cur = Object.assign(P0(), (o.packs || {})[activeKey] || {}, { status: 'ready', staleDays: 0, justBack: false, dirty: false, started: true });
          HOLAFLY_LAB.log(self, 'op_pack_ready', { trip: activeKey });
          return { op: Object.assign({}, o, { view: 'success', progress: stages.length, packs: Object.assign({}, o.packs, { [activeKey]: cur }), setup: Object.assign({}, o.setup, { step: '', editing: false }) }) };
        });
      };
      window.setTimeout(tick, 450);
    };
    v.opSavingTitle = op.updating ? 'Updating your Offline Pack…' : 'Saving your Offline Pack…';
    v.opSuccessTitle = op.updating ? 'Offline Pack updated' : "You're covered offline";
    v.opPrepRows = (op.prepStages || []).map((r, i) => {
      const done = i < (op.progress || 0), now = i === (op.progress || 0);
      return { label: r.label, note: r.note,
        icon: done ? (r.ok ? 'check_circle' : 'remove_circle_outline') : now ? 'progress_activity' : 'radio_button_unchecked',
        iconStyle: now ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : done ? (r.ok ? 'color:var(--color-green-500, #1a9c66);animation:labcheckin .35s var(--ease-standard) both' : 'color:var(--icon-secondary)') : 'color:var(--icon-secondary)',
        color: done || now ? 'var(--text-primary)' : 'var(--text-secondary)' };
    });
    v.opSuccessRows = summaryRows().map(r => ({ ...r, icon: r.ok ? 'check_circle' : 'remove_circle_outline', iconColor: r.ok ? 'var(--color-green-500, #1a9c66)' : 'var(--icon-secondary)' }));
    v.opSuccessViewPack = () => { set(self, { view: 'pack' }); log('op_success_view_pack', {}); };
    v.opSuccessDone = () => { set(self, { view: '' }); log('op_success_done', {}); };
    v.opUpdate = () => { setPack({ staleDays: 0, justBack: false, dirty: false }); self.flashToast('Offline Pack updated'); log('op_pack_updated', {}); };
    // ---- pack: dados das seções
    v.opStayObj = stayObj || { hotel: '', address: '', checkin: '', ref: '', phone: '' };
    v.opStayCheckinLabel = stayObj && stayObj.checkin ? fmtIso(stayObj.checkin) : '';
    v.opStayRefOn = !!(stayObj && stayObj.ref); v.opStayCheckoutOn = !!(stayObj && stayObj.checkout); v.opStayCheckoutLabel = stayObj && stayObj.checkout ? fmtIso(stayObj.checkout) : ''; v.opStayPhoneOn = !!(stayObj && stayObj.phone); v.opStayCheckinOn = !!(stayObj && stayObj.checkin);
    v.opStayKnown = !!stayObj;
    v.opStayMissing = !stayObj;
    v.opSafety = safety; v.opRecovery = FX().recovery;
    v.opMapLabel = offline ? 'Saved offline map' : 'Offline map';
    v.opMapPin = stayObj ? stayObj.hotel : (trip ? (trip.city || dest) : '');
    v.opMapPinOn = !!stayObj;
    v.opSafetyRows = [
      { icon: 'emergency', label: 'Local emergency numbers', value: safety.emergency },
      { icon: 'account_balance', label: 'Embassy / consulate', value: safety.embassy },
    ];
    v.opOpenMap = () => self.flashToast('Opens in your maps app (simulated handoff)');
    v.opRecoveryGo = () => set(self, { view: 'recovery' });
    // ---- offline hub (view 'pack' sem conexão): tudo utilizável de imediato
    v.opOfflineHubOn = view === 'pack' && offline && packReady;
    v.opOnlineDashOn = view === 'pack' && !v.opOfflineHubOn;
    v.opOfflineNotSavedOn = view === 'pack' && offline && !packReady;
    // ---- Home · pack configurado + dispositivo offline → acesso proeminente (§13)
    v.opHomeOfflineOn = offline && packReady && !!trip && (s.screen === 'home' || !s.screen);
    v.opHomeOfflineNoPackOn = offline && !(packReady && trip) && (s.screen === 'home' || !s.screen);
    v.opHomeOfflineOpen = () => { set(self, { tripId: activeKey, view: 'pack' }); log('op_pack_opened', { from: 'home-offline', trip: activeKey }); };
    // ---- acesso persistente: Profile · Travel · Offline Pack
    v.opProfileStatus = tripKeys.length > 1 ? tripKeys.length + ' trips' : packReady ? dest + (v.opStale ? ' · Needs update' : ' · Available offline') : trip ? dest + ' · Not set up' : 'Not set up';
    v.opCardTitle = trip ? 'Offline Pack · ' + dest : 'Offline Pack';
    v.opCardCopy = packReady ? 'Your essentials are saved on this phone — no connection needed.' : 'Keep your essential trip information available even without a connection.';
    v.opCardStatusLabel = packReady ? (v.opStale ? 'Ready · needs update' : 'Available offline') : pack.status === 'preparing' ? 'Saving…' : pack.started ? readyCount + ' of ' + OG_TOTAL + ' ready' : 'Not set up';
    v.opCardStatusTone = packReady ? 'success' : 'neutral';
    v.opCardCta = packReady ? 'Open Offline Pack' : pack.started ? 'Continue setup' : 'Set up Offline Pack';
    v.opCardReady = packReady;
    // ---- estado por viagem para os trip cards do ER (§19/§20)
    v.opPackStateFor = key => { const p2 = Object.assign(P0(), (op.packs || {})[key] || {}); return p2.status; };
    // ---- prompt contextual no hub do ER (§17): core pronto, pack não
    const erCoreReady = erOn && er.entryCard === 'added' && (er.docs || {}).passport === 'added' && er.transport === 'planned' && (er.esim === 'installed' || er.esim === 'ready');
    v.opHubPromptOn = erCoreReady && !packReady && op.hubNudge !== 'dismissed';
    v.opHubCalloutOn = !v.opHubPromptOn;
    v.opHubPromptGo = () => { set(self, { hubNudge: 'dismissed' }); v.opOpen(); log('op_hub_prompt_accepted', {}); };
    v.opHubPromptLater = () => { set(self, { hubNudge: 'dismissed' }); log('op_hub_prompt_dismissed', {}); };
    // ---- notificação proativa na Home (§18): mesma mecânica do nudge do ER
    const nudgeEligible = erCoreReady && !packReady && op.nudge !== 'dismissed' && (er.view || 'home') === 'home' && s.screen === 'home' && !s.luSplash;
    if (nudgeEligible && !op.nudge && !window.__opNudgeT) {
      window.__opNudgeT = window.setTimeout(() => {
        window.__opNudgeT = null;
        self.setState(x => (x.op && !x.op.nudge ? { op: Object.assign({}, x.op, { nudge: 'shown' }) } : {}));
      }, 1400);
    }
    v.opNudgeOn = nudgeEligible && op.nudge === 'shown';
    v.opNudgeFlag = trip ? self.flag(trip.cc) : self.flag('JP');
    v.opNudgeDest = dest || 'your trip';
    v.opNudgeGo = () => { set(self, { nudge: 'dismissed' }); v.opOpen(); log('op_nudge_accepted', {}); };
    v.opNudgeDismiss = () => { set(self, { nudge: 'dismissed' }); log('op_nudge_dismissed', {}); };
    return v;
  };
  return flow;
})());
