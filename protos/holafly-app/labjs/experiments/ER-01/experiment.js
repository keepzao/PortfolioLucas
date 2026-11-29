// ER-01 · Get Ready (ex-Entry Ready, renomeado 04-set). manifest (metadata + briefs; nunca renderizado a participantes)
HOLAFLY_LAB.register({
  id: 'ER-01', slug: 'entry-ready', label: 'Get Ready', status: 'testing',
  baseline: 'prod', baseBuild: 'P-2026.08.08', owner: 'Design', targetMoment: 'pre-trip',
  dataMode: 'SIMULATED', targetUser: 'Traveller with an upcoming trip',
  hypothesis: 'A proactive, lightweight Get Ready companion (eSIM · prepare · essentials). with an optional document fast-track. makes the traveller understand what is missing and feel confident, without feeling like a bureaucratic checklist.',
  researchQuestion: 'Does Get Ready reduce pre-trip anxiety and missed entry requirements? Does importing documents feel faster and trustworthy versus the step-by-step path?',
  participantTask: 'You bought a Holafly eSIM for a trip to Rio de Janeiro. Get yourself ready to travel and to enter Brazil.',
  primarySuccessSignal: 'Participant reaches "Ready to go" understanding every step they completed.',
  failureSignal: 'Participant cannot tell what is missing, or abandons the hub.',
  surfaces: ['home'], devices: ['ios', 'android'], deviceAxis: false, dependencies: [],
  lastUpdated: '2026-11-01',
  variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'Travel hub' }, { id: 'B', label: 'Guided setup' }],
  defaultScenario: 'no-trip',
  // 06-out (demo hardening): «Fill from documents» retirado do produto. O cenário get-ready-import saiu; o id fica como
  // alias de entry-needs-info para que links antigos abram Trip checks (manual) em vez de cair noutro estado.
  // Cenários auditados (03-set, base Brasil): presets de ESTADO completos da arquitetura
  // eSIM · Prepare(entry) · Essentials(offline) · Ready (ordem 07-set). eSIM realista: instalada ANTES da viagem,
  // troca de linha de dados NA CHEGADA (cenário arrival-day). Ids antigos viram aliases.
  scenarios: [
    // 06-out: no-trip segura o nudge proativo (‘held’ = não dispara o temporizador de 1.4s). Uma única entrada clara: o cartão «Get ready for Brazil».
    // O nudge tem o seu próprio cenário (proactive-nudge); antes aparecia por tempo e dava duas entradas concorrentes.
    { id: 'no-trip', label: 'Purchased · nothing prepared', hint: 'Brazil eSIM bought. Home invites preparation', aliases: ['entry_no_trip', 'suggested-trip'], patch: { er: { nudge: 'held' } } },
    { id: 'get-ready-intro', label: 'Get Ready · intro', hint: 'Immersive Brazil context before any data is requested', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', gs: { on: true, started: true, done: false, step: 'entry', phone: '', noDetect: false, ret: '', skipped: {}, phase: 'intro' } } } },
    { id: 'current-ar-upcoming-br', label: 'Argentina eSIM in use · Brazil upcoming', hint: 'Home keeps current connectivity (Argentina, connected) separate from the upcoming trip (Brazil, Get ready)', patch: { er: { curEsim: 'AR', view: 'home' } } },
    { id: 'entry-needs-info', label: 'Entry needs information', hint: 'Trip exists · nationality and flight still pending', aliases: ['entry-incomplete', 'boarding-pass-missing2', 'guided-setup', 'get-ready-import'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', gs: { on: true, started: true, done: false, step: 'entry', phone: '', noDetect: false, ret: '', skipped: {}, phase: '' } } } },
    { id: 'entry-ready', label: 'Entry ready', hint: 'Trip + entry requirements completed', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' }, gs: { on: true, started: true, done: false, step: 'entry', phone: '', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'offline-not-prepared', label: 'Prepare · essentials not prepared', hint: 'Entry done · essentials pending (step 2)', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' }, gs: { on: true, started: true, done: false, step: 'offline', phone: '', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'none' } } } } },
    { id: 'offline-pack-ready', label: 'Prepare · essentials ready', aliases: ['entry_offline_pack_available'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' }, gs: { on: true, started: true, done: false, step: 'offline', phone: '', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'esim-not-installed', label: 'eSIM not installed', hint: 'Device compatible · Brazil plan found · Holafly eSIM missing', aliases: ['esim-needs-setup', 'esim-not-installed2', 'device-check-needed', 'guided-connection', 'guided-esim'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' }, gs: { on: true, started: true, done: false, step: 'esim', phone: '', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'esim-installation', label: 'eSIM installation', hint: 'Opens at the production install methods (Automatic · QR · Manual)', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' }, ef: { stage: 'install', n: 0 }, gs: { on: true, started: true, done: false, step: 'esim', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'mobile-data-setup', label: 'eSIM installed · success', hint: 'Install success: installed, not active yet. One compact reminder + what you will do when you land', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' }, esim: 'installed', ef: { stage: 'data', n: 0 }, gs: { on: true, started: true, done: false, step: 'esim', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'esim-ready', label: 'eSIM installed · ready to travel', hint: 'Installed + roaming on. activates on landing', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'missing', vaccination: 'missing', health: 'missing' }, esim: 'installed', esimData: { dataLine: false, roaming: true }, ef: { stage: 'success', n: 9 }, gs: { on: true, started: true, done: false, step: 'esim', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'ready', label: 'Ready', hint: 'Final wizard stage: Connectivity · Trip checks with checkmarks, one arrival reminder, travel extras', aliases: ['entry_transport_unplanned', 'entry_transport_planned'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: true }, ef: { stage: 'success', n: 9 }, gs: { on: true, started: true, done: false, step: 'ready', phone: 'done', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'travel-hub-complete', label: 'Completed trip · Travel hub', hint: 'Post-wizard trip home with every final state', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'hub', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'added', health: 'added' }, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: true }, ef: { stage: 'success', n: 9 }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'arrival-day', label: 'Arrival day · Home reminder ★', hint: 'Everything prepared, the date arrived. Home reminds the last step · tap Finish setup', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'home', arrival: true, entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: true }, ef: { stage: 'success', n: 9 }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    // 01-nov · DIA DA CHEGADA: Ready completo + notificação «You've landed» já visível; tocar abre o guia de ativação do iPhone (modo chegada)
    { id: 'arrival-notification', label: 'Ready · arrival notification ★', hint: 'Get Ready done. Landing-day push leads to the final iPhone activation guide', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: false }, ef: { stage: 'success', n: 9 }, arrNotif: 'shown', arrNotifSeen: true, gs: { on: true, started: true, done: false, step: 'ready', phone: 'done', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    // 04-nov · arrival-day activation states (reached in the flow from the Home reminder or the landing push)
    { id: 'arrival-activation', label: 'Arrival day · activation ★', hint: 'iPhone guide as hero · installed status · short instruction · data line in progress, roaming done', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'home', arrival: true, entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: true }, efDirect: true, ef: { stage: 'data', n: 0 }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'arrival-verification', label: 'Arrival day · checking your setup', hint: 'Back from Settings with both settings on: the existing check runs before any success', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'home', arrival: true, entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reminder: true, esim: 'installed', esimData: { dataLine: true, roaming: true }, efDirect: true, ef: { stage: 'datacheck', n: 0 }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'arrival-connected', label: 'Arrival day · online in Brazil', hint: 'Only after the check passes: data line + roaming on, eSIM active', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'home', arrival: true, entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reminder: true, esim: 'installed', esim: 'ready', esimData: { dataLine: true, roaming: true }, efDirect: true, ef: { stage: 'success', n: 2 }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    // 05-nov (P0-A, Mostafa) · REUSABLE eSIM: already installed from a previous trip. Installation is never shown again;
    // the guide teaches the data-line + roaming switch; connected only after the existing check passes.
    { id: 'reuse-installed', label: 'Reusable eSIM · already installed ★', hint: 'New plan bought, eSIM installed from a previous trip: confirmation + switching guide, no install step', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reusable: true, esim: 'installed', view: 'guided', gs: { on: true, started: true, done: false, step: 'esim', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'reuse-unknown', label: 'Reusable eSIM · settings not verified', hint: 'Installed, but the app cannot check the phone settings: shown as Not verified, never as connected', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reusable: true, connUnknown: true, esim: 'installed', view: 'guided', gs: { on: true, started: true, done: false, step: 'esim', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'reuse-arrival-notification', label: 'Reusable eSIM · landing notification', hint: 'Ready done; the landing push opens the switching guide (not installation)', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reusable: true, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: false }, ef: { stage: 'success', n: 9 }, arrNotif: 'shown', arrNotifSeen: true, view: 'guided', gs: { on: true, started: true, done: false, step: 'ready', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'reuse-arrival', label: 'Reusable eSIM · arrival day ★', hint: 'Arrival: the iPhone guide for the data line and roaming. Nothing to install', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reusable: true, view: 'home', arrival: true, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: false }, efDirect: true, ef: { stage: 'data', n: 0 }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'reuse-incomplete', label: 'Reusable eSIM · connection incomplete', hint: 'Back from Settings with roaming on but Holafly not chosen for data: the check sends you back to the remaining step', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reusable: true, view: 'home', arrival: true, reminder: true, esim: 'installed', esimData: { dataLine: false, roaming: true }, efDirect: true, ef: { stage: 'data', n: 0, missing: true }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'reuse-verified', label: 'Reusable eSIM · connection verified', hint: 'The existing check passed: data line + roaming on, eSIM active', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', entryCard: 'added', nationality: 'Spain', entryFlight: 'AF443', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' }, reusable: true, view: 'home', arrival: true, reminder: true, esim: 'ready', esimData: { dataLine: true, roaming: true }, efDirect: true, ef: { stage: 'success', n: 2 }, gs: { on: false, started: true, done: true, step: '', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    // 05-nov (P0-B, Mostafa) · GENERIC PLAN: destination unknown. No flag, no country, no dates, nothing destination-specific marked done.
    { id: 'generic-no-destination', label: 'Generic plan · no destination ★', hint: 'Home: Ready for your next trip? · Add your destination · or decide later', patch: { er: { generic: true, esim: 'needs-setup', nudge: 'held' } } },
    { id: 'generic-undecided', label: 'Generic plan · decide later', hint: 'Generic preparation: eSIM, connection guide; trip checks and reminder stay pending', patch: { er: { generic: true, esim: 'needs-setup', nudge: 'held', view: 'generic' } } },
    { id: 'generic-reusable', label: 'Generic plan + reusable eSIM', hint: 'No destination and an eSIM installed from a previous trip: nothing to install, no country assumed', patch: { er: { generic: true, reusable: true, esim: 'installed', nudge: 'held', view: 'generic' } } },
    { id: 'generic-unsupported', label: 'Generic plan · destination without data', hint: 'Destination the prototype has no guidance for (Tokyo): graceful generic fallback, never Brazil data', patch: { er: { generic: true, reusable: true, esim: 'installed', nudge: 'held', view: 'generic', destPending: 'Tokyo, Japan' } } },
    { id: 'generic-destination', label: 'Generic plan · destination added', hint: 'Brazil chosen from the generic entry: the same personalised Get Ready, Trip checks first, eSIM already installed', patch: { er: { generic: true, reusable: true, esim: 'installed', nudge: 'held', trips: ['brazil'], activeTrip: 'TRIP-BR-01', planFirst: true, view: 'guided', gs: { on: true, started: true, done: false, step: 'entry', phone: 'done', noDetect: false, ret: '', skipped: {} } } } },
    { id: 'proactive-nudge', label: 'Proactive trip nudge', hint: 'Brazil eSIM purchased → Home invites into Get Ready', patch: { er: { nudge: 'shown' } } },
    // 07-out (ExCo) · GET READY ANTES DA COMPRA: entrada «Plan a trip», sem eSIM Holafly. MESMA viagem e MESMO wizard;
    // esimOwned:false = sem compra (≠ comprada e por instalar) · planFirst = Trip checks antes de Connectivity, voo opcional.
    { id: 'no-esim-home', label: 'No eSIM · Home', hint: 'No Holafly purchase, no trip. Home invites planning', patch: { er: { esimOwned: false, nudge: 'held' } } },
    { id: 'plan-trip', label: 'No eSIM · Plan a trip', hint: 'Destination first, dates optional', patch: { er: { esimOwned: false, nudge: 'held', view: 'newTrip', mode: 'manual', planning: true } } },
    { id: 'trip-created-no-esim', label: 'No eSIM · trip created', hint: 'Trip saved from planning. Home resumes Get Ready', patch: { er: { esimOwned: false, planFirst: true, trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'home', gs: { on: false, started: true, done: false, step: '', phone: '', noDetect: false, ret: '', skipped: {}, phase: '' } } } },
    { id: 'trip-checks-pre-purchase', label: 'No eSIM · Trip checks', hint: 'Destination known, no flight yet. Checks start from nationality', patch: { er: { esimOwned: false, planFirst: true, trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', gs: { on: true, started: true, done: false, step: 'entry', phone: '', noDetect: false, ret: '', skipped: {}, phase: '' } } } },
    { id: 'power-charging', label: 'Power & charging', hint: 'Trip checks · plug, voltage and adapter for a Spanish traveller', patch: { er: { esimOwned: false, planFirst: true, trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', nationality: 'Spain', entrySheet: 'power', gs: { on: true, started: true, done: false, step: 'entry', phone: '', noDetect: false, ret: '', skipped: {}, phase: '' } } } },
    { id: 'connectivity-not-purchased', label: 'No eSIM · Connectivity', hint: 'Trip checked. Connectivity offered, never blocking', patch: { er: { esimOwned: false, planFirst: true, trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', nationality: 'Spain', healthOk: true, securityOk: true, powerOk: true, gs: { on: true, started: true, done: false, step: 'esim', phone: '', noDetect: false, ret: '', skipped: {}, phase: '' } } } },
    { id: 'ready-no-esim', label: 'No eSIM · Ready', hint: 'Ready without a connectivity product. Plans stay one tap away', patch: { er: { esimOwned: false, planFirst: true, trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', nationality: 'Spain', healthOk: true, securityOk: true, powerOk: true, gs: { on: true, started: true, done: false, step: 'ready', phone: '', noDetect: false, ret: '', skipped: { esim: true }, phase: '' } }, op: { tripId: 'brazil', packs: { brazil: { status: 'ready', stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12' }, staleDays: 0, justBack: false } } } } },
    { id: 'trip-created', label: 'Trip created · Home', aliases: ['boarding-pass-added', 'trip-detected'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'home' } } },
    { id: 'guided-partial', label: 'Setup partially completed', hint: 'Exited mid-wizard. resume from Home', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'home', esim: 'installed', gs: { on: false, started: true, done: false, step: '', phone: 'done', noDetect: false, ret: '', skipped: { entry: true } } } } },
    { id: 'multiple-trips', label: 'Multiple trips', patch: { er: { trips: ['brazil', 'portugal'], view: 'home' } } },
    { id: 'almost-ready', label: 'Almost ready · hub', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'hub', docs: { passport: 'added', insurance: 'added', vaccination: 'added', health: 'added' }, esim: 'needs-setup' } } },
    { id: 'entry_manual_trip', label: 'Manual trip entry', patch: { er: { view: 'newTrip', mode: 'manual' } } },
    { id: 'entry_flight_lookup', label: 'Flight lookup', patch: { er: { view: 'newTrip', mode: 'flight' } } },
    { id: 'entry_flight_not_found', label: 'Flight not found', patch: { er: { view: 'newTrip', mode: 'flight', flightQuery: 'AF99' } } },
    { id: 'entry_booking_capture', label: 'Boarding pass capture', aliases: ['boarding-pass-missing'], patch: { er: { view: 'newTrip', mode: 'boarding' } } },
    { id: 'entry_document_capture', label: 'Documents wallet', aliases: ['document-missing'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'hub', hubTab: 'documents' } } },
    { id: 'entry_document_error', label: 'Unreadable document', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'hub', hubTab: 'documents', docFailOnce: true } } },
    { id: 'entry_vaccination_missing', label: 'Vaccination missing', aliases: ['health-document-needed'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'hub', docs: { passport: 'added', insurance: 'added', vaccination: 'missing', health: 'missing' } } } },
    { id: 'entry-action-required', label: 'Visa needs attention', aliases: ['visa-action'], patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'hub', visaAction: true } } },
    { id: 'requirements-updated', label: 'Requirements updated', patch: { er: { trips: ['brazil'], activeTrip: 'TRIP-BR-01', view: 'hub', requirementsUpdated: true, docs: { passport: 'added', insurance: 'added', vaccination: 'added', health: 'added' }, esim: 'installed', entryCard: 'added' } } },
  ],
});

;
// ER-01 · flow, estado default + interações (Intent → Action → Processing → Result)
HOLAFLY_LAB.registerFlow('ER-01', (function () {
  const FX = () => window.HOLAFLY_LAB_FIXTURES;
  const TRIPS = { brazil: () => Object.assign({}, FX().trip), portugal: () => Object.assign({}, FX().trip2) };
  const flow = {};
  flow.defaultState = function () {
    return { er: {
      trips: [], view: 'home', hubTab: 'overview', mode: '',
      draft: { dest: '', start: '', end: '', oneWay: false },
      flightQuery: '', flightDate: '', flightState: 'idle', flightResults: [], flightPick: null, returnFlight: false,
      creating: '', createdStage: 0,
      bp: 'none', bpStage: '',
      docs: { passport: 'missing', insurance: 'missing', vaccination: 'missing', health: 'missing', other: 'missing' }, entryCard: 'missing',
      docCapture: '', docStage: '', docFailOnce: false, docFailed: false,
      esim: 'needs-setup', visaAction: false, requirementsUpdated: false, detected: false, celebrated: false,
      cover: '', calFor: '', docSheet: '', esimCheck: '',
      ec: { view: '', nationality: '', residence: '', qr: false }, // address omitido de propósito: prefill do stay (FX) até o usuário editar
      docData: {}, docReview: null, docPreview: '', insSkipped: false,
      esimStage: '', esimStepsOpen: false,
      services: { lounge: false, storage: false },
      tripEdits: {}, nationality: '', entryFlight: '', entrySheet: '', esDraft: null,
      ef: null, esimData: null, og: null,
      activeTrip: '', wallet: '', walletSheet: '', passView: false,
      // phase (04-set): '' wizard · 'intro' contexto imersivo · 'fast' escolha do caminho · 'import' fast-track de documentos
      gs: { on: false, started: false, done: false, step: '', phone: '', noDetect: false, ret: '', skipped: {}, phase: '' },
      imp: null, impSrc: {}, impReview: {}, ogCat: '', natQ: '', privacy: false,
      nudge: '',
      // 07-out (ExCo): Get Ready ANTES da compra. esimOwned=false = sem eSIM Holafly (≠ comprada e por instalar).
      // planFirst = a viagem nasceu em «Plan a trip» (destino primeiro): Trip checks antes de Connectivity, voo opcional.
      esimOwned: true, planFirst: false, planning: false, powerOk: false, plansSheet: '',
      // 05-nov (P0): reusable = Holafly eSIM already installed from a previous trip (never install again);
      // generic = plan without a known destination (no country assumed); destPending = a destination the prototype has no data for;
      // connUnknown = the app cannot verify the phone's settings (shown as "not verified", never as connected).
      reusable: false, generic: false, destPending: '', genRet: false, connUnknown: false,
    } };
    // Mari 01-set (2ª ronda): NADA de campos de Home aquí, la tarjeta de plan/eSIM de
    // producción no se toca por un experimento del Lab; el contexto Brazil vive sólo en la
    // sección propia «Get ready for your trip», nunca dentro de la tarjeta principal.
  };
  const set = (self, patch) => self.setState(x => ({ er: Object.assign({}, x.er, patch) }));
  const log = (self, n, e) => HOLAFLY_LAB.log(self, n, e);
  flow.tripOf = id => (TRIPS[id] ? TRIPS[id]() : null);
  // 05-nov: destinations the prototype has data for (Brazil, Portugal). Anything else is 'unsupported' → generic preparation.
  flow.destId = q => { const t = String(q || '').toLowerCase().trim(); if (!t) return ''; if (/brazil|brasil|rio de janeiro|s[aã]o paulo/.test(t)) return 'brazil'; if (/portugal|lisbo|porto/.test(t)) return 'portugal'; return 'unsupported'; };
  flow.readiness = function (er) {
    const passportSt = er.docs.passport; const insSt = er.docs.insurance;
    const esimDone = er.esim === 'installed' || er.esim === 'ready';
    const ownedR = er.esimOwned !== false;
    const rows = [];
    const entryCore = !!er.nationality && (!!er.entryFlight || !!er.planFirst); // 03-set v8: nacionalidade + voo · 07-out: voo opcional quando a viagem nasce do planeamento
    rows.push({ id: 'entry', icon: 'flight_land', label: 'Entry requirements', required: true, done: entryCore,
      detail: entryCore ? 'Nationality + flight saved · Brazil guidance ready' : 'Nationality and flight, we prepare your Brazil guidance', action: 'entry' });
    rows.push({ id: 'docs', icon: 'description', label: 'Documents', required: false, optional: true, done: passportSt === 'added',
      detail: passportSt === 'added' ? (insSt === 'added' ? 'Passport + insurance saved' : insSt === 'attention' ? 'Passport saved · insurance needs attention' : 'Passport saved · insurance optional') : (passportSt === 'attention' ? 'Passport needs attention' : 'Add your passport to check'), action: 'documents' });
    rows.push({ id: 'health', icon: 'health_and_safety', label: 'Health', required: false, optional: true, done: er.healthDone || er.docs.vaccination === 'added' || er.docs.health === 'added',
      detail: 'Nothing required for Brazil · optional extras', action: 'health' });
    // §9: o card reflete o estado REAL compartilhado (er.esim + er.ef), instalado ≠ pronto
    const efNorm0 = er.ef && er.ef.stage ? ((!er.arrival && ({ install: 'method', installing: 'method', data: 'success', datacheck: 'success' })[er.ef.stage]) || er.ef.stage) : '';
    const esimAllDone = er.esim === 'ready' || (esimDone && (!efNorm0 || efNorm0 === 'success'));
    const efResume = efNorm0 && efNorm0 !== 'success' ? ({ check: 'Compatibility check in progress, resume', result: 'Your phone is compatible, install your eSIM', method: 'Choose your installation method, resume', data: 'Finish your mobile data setup, 1 thing left', datacheck: 'Checking your setup, resume' })[efNorm0] : '';
    // 07-out: sem eSIM Holafly a conectividade é opcional (nunca bloqueia o Ready); comprada passa a obrigatória
    rows.push({ id: 'esim', icon: 'sim_card', label: 'eSIM & connectivity', required: ownedR, optional: !ownedR, done: ownedR && esimAllDone,
      detail: !ownedR ? 'No eSIM yet · see Holafly plans' : er.esim === 'ready' ? 'Active, nothing to repeat' : esimAllDone ? 'Ready for Brazil, activates when you land' : (efResume || 'Install your Brazil eSIM before you fly'), action: 'esim' });
    const req = rows.filter(r => r.required);
    const done = req.filter(r => r.done).length;
    return { rows, done, total: req.length, ready: done === req.length };
  };
  flow.vals = function (self, ctx) {
    const s = self.state; const er = s.er || flow.defaultState().er;
    const v = {};
    // tripEdits: edições do usuário (datas) por cima da fixture, editável sem recriar (02-set)
    const trips = (er.trips || []).map(id => { const t = flow.tripOf(id); return t ? Object.assign(t, (er.tripEdits || {})[id] || {}) : null; }).filter(Boolean);
    const rd = flow.readiness(er);
    const fmtIso2 = null; // (fmtIso declarado adiante foi movido)
    const fmtIso = s => { const p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : s; };

    v.erVariant = ctx.variant;
    v.erTrips = trips.map((t, i) => {
      const packK = (t.id === 'TRIP-PT-01') ? 'portugal' : 'brazil';
      const pkReady = (((s.op || {}).packs || {})[packK] || {}).status === 'ready';
      return {
        id: t.id, destination: t.destination, city: t.city, cc: t.cc, flag: self.flag(t.cc), dates: fmtIso(t.start) + ' → ' + fmtIso(t.end),
        progress: (t.id === 'TRIP-PT-01') ? 'Ready to go' : (rd.ready ? 'Ready ✓' : rd.done + '/' + rd.total + ' ready'),
        tagTone: (t.id === 'TRIP-PT-01' || rd.ready) ? 'success' : 'info',
        readyish: t.id === 'TRIP-PT-01' || rd.ready,
        // cartão unificado (03-set): imagem do destino faz o trabalho; Offline Pack é linha própria
        heroStyle: 'position:relative;display:block;width:100%;height:132px;border:none;padding:0;cursor:pointer;text-align:left;font-family:var(--font-sans);background:' + (t.cc === 'BR' ? "url('lab/experiments/ER-01/assets/hero-rio.png') center 32%/cover no-repeat, " : '') + 'linear-gradient(135deg,#2f5f8f,#a75d78)',
        opLabel: pkReady ? 'Saved on this phone' : 'Not prepared yet',
        opLabelColor: pkReady ? 'var(--color-green-500, #1a9c66)' : 'var(--text-secondary)',
        opOpen: () => {
          HOLAFLY_LAB.log(self, 'op_pack_opened', { from: 'home-trip-card', trip: packK });
          self.setState(x => {
            const o = Object.assign({ packs: {} }, x.op);
            const p2 = Object.assign({ status: 'none' }, (o.packs || {})[packK] || {});
            return { op: Object.assign({}, o, { tripId: packK, view: p2.status === 'ready' ? 'pack' : 'review' }) };
          });
        },
        open: () => { set(self, { view: 'hub', activeTrip: t.id }); log(self, 'er_hub_opened', { trip: t.id }); },
      };
    });
    v.erHasTrips = trips.length > 0;
    v.erNoTrip = trips.length === 0;
    v.erView = er.view; v.erHub = er.view === 'hub'; v.erNewTrip = er.view === 'newTrip'; v.erConfirmDetected = er.view === 'confirmDetected';
    v.erMode = er.mode || 'manual';
    v.erOpenNew = () => set(self, { view: 'newTrip', mode: 'manual' });
    v.erOpenChooser = () => { set(self, { view: 'newTrip', mode: 'choose' }); log(self, 'er_add_opened', { mode: 'choose' }); };
    // 07-out · PLAN A TRIP: entrada sem eSIM. Reusa o formulário manual de criação de viagem (destino · datas opcionais)
    v.erPlanTrip = () => { set(self, { view: 'newTrip', mode: 'manual', planning: true, draft: { dest: '', start: '', end: '', oneWay: false } }); log(self, 'er_plan_trip_opened', {}); };
    v.erOpenManual = () => { set(self, { view: 'newTrip', mode: 'manual' }); log(self, 'er_add_opened', { mode: 'manual' }); };
    v.erOpenFlight = () => { set(self, { view: 'newTrip', mode: 'flight' }); log(self, 'er_add_opened', { mode: 'flight' }); };
    v.erOpenBoarding = () => { set(self, { view: 'newTrip', mode: 'boarding' }); log(self, 'er_add_opened', { mode: 'boarding' }); };
    v.erFlightSource = window.HOLAFLY_FLIGHTS.sourceLabel();
    v.erClose = () => set(self, { view: (er.view === 'newTrip' && er.genRet) ? 'generic' : (er.view === 'newTrip' && er.gs && er.gs.on) ? 'guided' : 'home', planning: false, genRet: false });
    v.erSetModeManual = () => set(self, { mode: 'manual' });
    v.erSetModeFlight = () => set(self, { mode: 'flight' });
    v.erSetModeBoarding = () => set(self, { mode: 'boarding' });
    const mode = er.mode || 'manual';
    v.erModeManual = mode === 'manual'; v.erModeFlight = mode === 'flight'; v.erModeBoarding = mode === 'boarding'; v.erModeChoose = mode === 'choose';
    const tabStyle = on => 'flex:1;height:38px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-caption-mobile);font-weight:500;border:1px solid ' + (on ? 'var(--bg-inverse)' : 'var(--border-subtle)') + ';background:' + (on ? 'var(--bg-inverse)' : 'var(--bg-primary)') + ';color:' + (on ? 'var(--text-onaction)' : 'var(--text-primary)');
    v.erTabManualStyle = tabStyle(mode === 'manual');
    v.erTabFlightStyle = tabStyle(mode === 'flight');
    v.erTabBoardingStyle = tabStyle(mode === 'boarding');
    // manual entry (inputs reais)
    const d = er.draft || {};
    v.erDraftDest = d.dest; v.erDraftStart = d.start; v.erDraftEnd = d.end; v.erDraftOneWay = !!d.oneWay;
    v.erSetDest = e => set(self, { draft: Object.assign({}, d, { dest: e.target.value }) });
    v.erSetStart = e => set(self, { draft: Object.assign({}, d, { start: e.target.value }) });
    v.erSetEnd = e => set(self, { draft: Object.assign({}, d, { end: e.target.value }) });
    v.erToggleOneWay = () => set(self, { draft: Object.assign({}, d, { oneWay: !d.oneWay }) });
    v.erDraftReturnOn = !d.oneWay;
    v.erTripTypeTabs = ['Round trip', 'One way'];
    v.erTripTypeIdx = d.oneWay ? 1 : 0;
    v.erSetTripType = i => set(self, { draft: Object.assign({}, d, { oneWay: i === 1 }) });
    const toDate = s => { if (!s) return null; const p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
    const toIso = dt => dt ? dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0') : '';
    const fmtDate = s => { const dt = toDate(s); return dt ? dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : ''; };
    v.erCalOn = !!er.calFor;
    v.erCalTitle = er.calFor === 'flight' ? 'Departure date' : 'Your trip dates';
    v.erCalOpenTrip = () => set(self, { calFor: 'trip' });
    v.erCalOpenFlight = () => set(self, { calFor: 'flight' });
    v.erCalClose = () => set(self, { calFor: '' });
    v.erCalValue = er.calFor === 'flight' ? { start: toDate(er.flightDate), end: null } : { start: toDate(d.start), end: toDate(d.end) };
    v.erCalChange = r0 => {
      if (er.calFor === 'flight') { set(self, { flightDate: toIso(r0.start), calFor: '' }); return; }
      const patch = { draft: Object.assign({}, d, { start: toIso(r0.start), end: toIso(r0.end) }) };
      if ((d.oneWay && r0.start) || (r0.start && r0.end)) patch.calFor = '';
      set(self, patch);
    };
    v.erDraftStartLabel = fmtDate(d.start) || 'Select date';
    v.erDraftEndLabel = fmtDate(d.end) || 'Select date';
    v.erFlightDateLabel = fmtDate(er.flightDate) || 'Select date';
    v.erDraftStartColor = d.start ? 'var(--text-primary)' : 'var(--text-secondary)';
    v.erDraftEndColor = d.end ? 'var(--text-primary)' : 'var(--text-secondary)';
    v.erFlightDateColor = er.flightDate ? 'var(--text-primary)' : 'var(--text-secondary)';
    // campo com cara de input (mesmo padrão dos text inputs do sheet)
    v.erDateFieldStyle = 'width:100%;display:flex;align-items:center;gap:10px;height:52px;padding:0 14px;border:1px solid var(--border-subtle);border-radius:12px;background:var(--bg-primary);cursor:pointer;font-family:var(--font-sans);text-align:left';
    // 07-out: no planeamento só o destino é obrigatório, as datas podem esperar (a info de destino não depende delas)
    const planning = !!er.planning;
    v.erManualOk = !!(d.dest && (planning || (d.start && (d.oneWay || d.end))));
    v.erManualDisabled = !v.erManualOk;
    v.erPlanningOn = planning;
    v.erTripFlightOn = !planning;
    v.erTripFormTitle = planning ? 'Where are you going next?' : 'Trip details';
    v.erCreateCta = planning ? 'See what I need' : 'Add trip';
    v.erPlanSuggestOn = planning && !d.dest;
    v.erPlanPickBrazil = () => set(self, { draft: Object.assign({}, d, { dest: 'Rio de Janeiro, Brazil' }) });
    // flight lookup
    v.erFlightQuery = er.flightQuery; v.erFlightDate = er.flightDate;
    v.erSetFlightQuery = e => set(self, { flightQuery: e.target.value });
    v.erSetFlightDate = e => set(self, { flightDate: e.target.value });
    const norm = window.HOLAFLY_FLIGHTS.normalize(er.flightQuery);
    v.erFlightOk = !!norm && !!er.flightDate && er.flightState !== 'loading';
    v.erFlightDisabled = !v.erFlightOk;
    v.erFlightIdle = er.flightState === 'idle' || er.flightState === 'invalid';
    v.erFlightLoading = er.flightState === 'loading';
    v.erFlightFound = er.flightState === 'found';
    v.erFlightMulti = er.flightState === 'multi';
    v.erFlightNotFound = er.flightState === 'notfound';
    v.erFlightError = er.flightState === 'error';
    v.erFlightResults = (er.flightResults || []).map((f, i) => ({
      num: f.flightNumber, airline: f.airlineName, dur: f.duration || (f.source === 'live' ? 'live route' : ''),
      from: (f.departure.airportCode + ' ' + (f.departure.scheduledTime || '')).trim(), to: (f.arrival.airportCode + ' ' + (f.arrival.scheduledTime || '')).trim() + (f.arrival.dayOffset ? ' +1' : ''),
      fromCity: f.departure.city, toCity: f.arrival.city,
      pick: () => set(self, { flightPick: i, flightState: 'found', flightResults: [f] }),
    }));
    v.erFindFlight = () => {
      if (!v.erFlightOk) return;
      set(self, { flightState: 'loading' });
      log(self, 'er_flight_search', { q: norm });
      window.HOLAFLY_FLIGHTS.find({ flightNumber: norm, date: er.flightDate }).then(r => {
        if (r.status === 'found') set(self, { flightState: 'found', flightResults: r.results, flightPick: 0 });
        else if (r.status === 'multi') set(self, { flightState: 'multi', flightResults: r.results });
        else set(self, { flightState: 'notfound', flightResults: [] });
      }).catch(() => set(self, { flightState: 'error', flightResults: [] }));
    };
    v.erFlightRetry = () => set(self, { flightState: 'idle', flightQuery: '', flightResults: [] });
    // boarding pass
    v.erBp = er.bp; v.erBpStage = er.bpStage;
    v.erBpNone = er.bp === 'none' || er.bp === 'added';
    v.erBpProcessing = er.bp === 'processing';
    v.erBpConfirmOn = er.bp === 'confirm';
    v.erBpPreview = er.bp === 'preview';
    v.erCameraOn = er.bp === 'camera';
    v.erCameraShutter = () => set(self, { bp: 'preview' });
    v.erCameraClose = () => set(self, { bp: 'none' });
    const bpSeq = (stages, final) => {
      let i = 0;
      const tick = () => { if (i < stages.length) { set(self, { bpStage: stages[i] }); i++; window.setTimeout(tick, 900); } else set(self, { bp: final, bpStage: '' }); };
      tick();
    };
    v.erBpCamera = () => { set(self, { bp: 'camera' }); };
    v.erBpShutter = () => { set(self, { bp: 'preview' }); };
    v.erBpRetake = () => set(self, { bp: 'camera' });
    v.erBpUse = () => { set(self, { bp: 'processing' }); log(self, 'er_bp_captured', {}); bpSeq(['Reading your boarding pass…', 'Traveller found ✓', 'Flight found ✓', 'Dates confirmed ✓'], 'confirm'); };
    v.erBpFilePicked = e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      e.target.value = '';
      set(self, { bp: 'processing' });
      log(self, 'er_bp_uploaded', { name: file.name });
      bpSeq(['Uploading ' + file.name + '…', 'Reading your boarding pass…', 'Traveller found ✓', 'Flight found ✓'], 'confirm');
    };
    v.erBpConfirm = () => { set(self, { bp: 'added' }); v.erCreateTrip(); };
    v.erTraveller = FX().traveller.name;
    // criação staged
    v.erCreating = er.creating; v.erCreatedStage = er.createdStage;
    v.erCreatingOn = er.creating === 'run';
    v.erCreateRows = ['Creating your trip…', 'Checking entry requirements…', 'Preparing your readiness hub…'].map((label, i) => ({
      label,
      icon: i < er.createdStage ? 'check_circle' : (i === er.createdStage ? 'progress_activity' : 'radio_button_unchecked'),
      iconStyle: i === er.createdStage ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : (i < er.createdStage ? 'color:var(--color-green-500, #1a9c66)' : 'color:var(--icon-secondary)'),
      color: i <= er.createdStage ? 'var(--text-primary)' : 'var(--text-secondary)',
    }));
    v.erDetectedFlag = self.flag('BR');
    v.erCreateStages = ['Creating your trip…', 'Checking entry requirements…', 'Preparing your readiness hub…'];
    v.erCreateTrip = () => {
      set(self, { creating: 'run', createdStage: 0 });
      log(self, 'er_trip_created', {});
      let i = 0;
      const tick = () => {
        i++;
        if (i < 3) { set(self, { createdStage: i }); window.setTimeout(tick, 900); }
        else {
          // nunca sobrescreve o viagem existente: o 2º viagem entra como Portugal (fixture).
          // Com Guided Setup ativo, a criação devolve ao wizard (passo seguinte), não ao hub.
          self.setState(x => {
            const e2 = x.er; const cur = e2.trips || [];
            // 05-nov: the typed destination decides the trip; an unsupported one never falls back to Brazil data
            const want = flow.destId((e2.draft || {}).dest);
            if (want === 'unsupported') return { er: Object.assign({}, e2, { creating: '', planning: false, genRet: false, view: 'generic', destPending: String((e2.draft || {}).dest || '').trim(), draft: { dest: '', start: '', end: '', oneWay: false } }) };
            const nextId = (want && !cur.includes(want)) ? want : cur.includes('brazil') ? (cur.includes('portugal') ? null : 'portugal') : 'brazil';
            const plan = !!e2.planning;
            const guided = !!(e2.gs && e2.gs.on) || plan;
            // 4 estágios (02-set): a criação continua DENTRO do Entry (revisão + requisitos), nunca troca de estágio sozinha.
            // 07-out: «Plan a trip» entra direto no Get Ready da MESMA viagem (Trip checks primeiro), sem intro de compra.
            const gs2 = plan ? Object.assign({}, e2.gs, { on: true, started: true, done: false, step: 'entry', ret: '', phase: '' }) : guided ? Object.assign({}, e2.gs, { step: 'entry' }) : e2.gs;
            const dr = e2.draft || {};
            const te = Object.assign({}, e2.tripEdits);
            if (plan && dr.start && nextId) te[nextId] = { start: dr.start, end: dr.end || dr.start };
            const extra = plan ? { planning: false, planFirst: true, tripEdits: te, genRet: false, destPending: '' } : {};
            return { er: Object.assign({}, e2, extra, { creating: '', trips: nextId ? [...cur, nextId] : cur, activeTrip: nextId || 'TRIP-BR-01', view: guided ? 'guided' : 'hub', draft: { dest: '', start: '', end: '', oneWay: false }, gs: gs2 }) };
          });
        }
      };
      window.setTimeout(tick, 900);
    };
    v.erConfirmDetectedTrip = () => { log(self, 'er_trip_confirmed', { detected: true }); v.erCreateTrip(); };
    // hub
    const found = trips.find(x => x.id === er.activeTrip);
    v.erTrip = found || trips[0] || flow.tripOf('brazil');
    v.erReadyRows = rd.rows.map((r, i) => ({ ...r,
      dotIcon: r.done ? 'check_circle' : 'chevron_right', dotColor: r.done ? 'var(--color-green-500, #1a9c66)' : 'var(--icon-secondary)',
      statusLabel: r.required ? (r.done ? 'Done' : 'To do') : (r.done ? 'Done' : (r.recommended ? 'Recommended' : 'Optional')), statusTone: r.done ? 'success' : (r.optional ? 'info' : 'neutral'),
      cardStyle: 'display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:14px;border-radius:16px;border:1px solid var(--border-subtle);background:var(--bg-primary);cursor:pointer;text-align:left;font-family:var(--font-sans);box-shadow:var(--shadow-1);min-height:124px' + (i === rd.rows.length - 1 ? ';grid-column:1/-1;min-height:0' : ''),
      go: () => {
        // eSIM: UMA feature, acesso direto abre o MESMO fluxo do guided (shell leve), nunca uma página própria
        if (r.action === 'esim') { v.erEsimDirectOpen(); return; }
        set(self, { hubTab: r.action });
        log(self, 'er_section_opened', { section: r.action });
      },
    }));
    v.erNotReady = !rd.ready;
    v.erDone = rd.done; v.erTotal = rd.total; v.erReady = rd.ready;
    const pct = Math.round((rd.done / rd.total) * 100);
    v.erProgressFillStyle = 'height:100%;border-radius:999px;background:var(--gradient-holafly);transition:width .45s var(--ease-standard, ease);width:' + pct + '%';
    v.erProgressCopy = rd.done === 0 ? "Let's get you ready, one step at a time." : (rd.ready ? 'Everything is done. Enjoy Brazil!' : 'Nice progress, ' + (rd.total - rd.done) + ' to go.');
    // 04-nov: airport transport is not a Holafly service, an old 'transport' tab falls back to the overview
    const page = ((er.hubTab === 'esim' || er.hubTab === 'transport') ? 'overview' : er.hubTab) || 'overview'; // página esim antiga morreu (duplicata removida)
    v.erHubTab = page;
    v.erHubHome = page === 'overview'; v.erHubSub = page !== 'overview';
    v.erHubEntry = page === 'entry'; v.erHubDocs = page === 'documents'; v.erHubHealth = page === 'health';
    v.erHubTitle = ({ entry: 'Entry requirements', documents: 'Documents', health: 'Health' })[page] || '';
    v.erHubBack = () => {
      if (er.gs && er.gs.ret === 'guided') set(self, { view: 'guided', hubTab: 'overview', gs: Object.assign({}, er.gs, { ret: '' }) });
      else set(self, { hubTab: 'overview' });
    };
    // hero / capa da viagem (foto real do usuário via file input)
    const heroCoverUrl = er.cover || 'lab/experiments/ER-01/assets/hero-rio.png';
    v.erHeroStyle = 'position:relative;flex-shrink:0;height:340px;overflow:hidden;background:url(\'' + heroCoverUrl + '\') center 28%/cover no-repeat, linear-gradient(180deg,#a8c8e8,#b98d9d)';
    v.erHasCover = !!er.cover; v.erNoCover = !er.cover;
    const heroTrip = found || trips[0] || flow.tripOf('brazil');

    v.erTripFlag = self.flag(heroTrip.cc);
    v.erTripDatesLabel = fmtIso(heroTrip.start) + ' → ' + fmtIso(heroTrip.end);
    const msDay = 86400000;
    const tripDays = Math.round((new Date(heroTrip.end) - new Date(heroTrip.start)) / msDay) + 1;
    const toGo = Math.ceil((new Date(heroTrip.start) - new Date()) / msDay);
    v.erTripMeta = tripDays + '-day trip' + (toGo > 1 ? ' · starts in ' + toGo + ' days' : toGo === 1 ? ' · starts tomorrow' : '');
    v.erCoverPicked = e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      e.target.value = '';
      set(self, { cover: url });
      log(self, 'er_cover_added', {});
    };
    v.erVisaAction = !!er.visaAction;
    v.erRequirementsUpdated = !!er.requirementsUpdated;
    v.erDismissReqUpdate = () => set(self, { requirementsUpdated: false });
    const reqs = (FX().entryRequirementsByCc || {})[(found || trips[0] || flow.tripOf('brazil')).cc] || FX().entryRequirementsByCc.BR;
    // Digital entry card (02-set v3): UMA tela de gestão, não outro wizard de 6 passos.
    // Holafly mostra o que já sabe, o que falta se edita ali mesmo (formulário quase pronto),
    // e a submissão final é sempre no site oficial (Visit Brazil Web), nunca fingida como nativa.
    const ec = er.ec || {};
    const ecSet = patch => set(self, { ec: Object.assign({}, ec, patch) });
    const ecView = ec.view || ((typeof ec.step === 'number' && ec.step > 0) ? 'manage' : ''); // deep links antigos (step 1-6) abrem a gestão
    const ecNat = er.nationality || ec.nationality || ''; // fonte única: a nacionalidade do Entry
    const ecAddr = (ec.address !== undefined) ? ec.address : (FX().stay.address || '');
    const ecRes = ec.residence || '';
    const ecPassOk = er.docs.passport === 'added';
    const ecDone = er.entryCard === 'added';
    const ecMissing = [];
    if (!ecPassOk) ecMissing.push('passport');
    if (!ecNat) ecMissing.push('nationality');
    if (!String(ecRes).trim()) ecMissing.push('country of residence');
    if (!String(ecAddr).trim()) ecMissing.push('accommodation address');
    const ecReady = ecMissing.length === 0;
    // status com significado, nunca «Action needed» genérico
    const ecStatusLabel = ecDone ? 'Completed' : ecReady ? 'Ready to submit' : ecMissing.length + (ecMissing.length === 1 ? ' detail missing' : ' details missing');
    const ecStatusTone = ecDone ? 'success' : ecReady ? 'info' : 'warning';
    const ecDetail = ecDone ? 'Approved, saved to your trip' : ecReady ? 'Everything prepared, finish on the official e-Visa portal' : 'Brazil requires this for US passport holders';
    v.erEcStatusLabel = ecStatusLabel; v.erEcStatusTone = ecStatusTone; v.erEcRowDetail = ecDetail;
    v.erEcOn = ecView === 'manage'; v.erEcSiteOn = ecView === 'site';
    v.erEcStart = () => { ecSet({ view: 'manage', step: 0, address: ecAddr }); log(self, 'er_ec_opened', { status: ecStatusLabel }); };
    v.erEcClose = () => ecSet({ view: '', step: 0 });
    v.erEcDone = ecDone; v.erEcNotDone = !ecDone;
    v.erEcReadyNotDone = ecReady && !ecDone;
    v.erEcFooterMissing = !ecDone && !ecReady;
    v.erEcMissingLine = ecMissing.length ? 'Add ' + (ecMissing.length > 1 ? ecMissing.slice(0, -1).join(', ') + ' and ' + ecMissing[ecMissing.length - 1] : ecMissing[0]) + ' to continue.' : '';
    v.erEcKnownRows = [
      { label: 'Traveller', value: FX().traveller.name, src: 'Holafly account' },
      { label: 'Destination', value: 'Brazil · Rio de Janeiro', src: 'your trip' },
      { label: 'Arrival', value: fmtIso(FX().trip.start) + ' · ' + FX().arrival.flight + ' · ' + FX().arrival.time, src: 'your flight' },
      { label: 'Airport', value: FX().arrival.airport + ' · ' + FX().arrival.terminal, src: 'your flight' },
      { label: 'Stay', value: FX().stay.hotel, src: 'your trip' },
    ];
    v.erEcNationality = ecNat; v.erEcResidence = ecRes; v.erEcAddress = ecAddr;
    v.erEcNatOk = !!ecNat; v.erEcNatMissing = !ecNat; v.erEcResOk = !!String(ecRes).trim(); v.erEcAddrOk = !!String(ecAddr).trim();
    v.erEcSetNationality = e => { const n = e.target.value; self.setState(x => ({ er: Object.assign({}, x.er, { nationality: n, ec: Object.assign({}, x.er.ec, { nationality: n }) }) })); if (n) log(self, 'er_nationality_saved', { nationality: n, from: 'entry-card' }); };
    v.erEcSetResidence = e => ecSet({ residence: e.target.value });
    v.erEcSetAddress = e => ecSet({ address: e.target.value });
    v.erEcPassOk = ecPassOk; v.erEcPassMissing = !ecPassOk;
    v.erEcPassValue = (() => { const pn = (((er.docData || {}).passport || []).find(x => x.label === 'Passport number') || {}).value; return pn ? 'Saved · ' + pn : 'Saved with your documents'; })();
    v.erEcAddPassport = () => set(self, { docSheet: 'passport' });
    v.erEcViewPassport = () => set(self, { docPreview: 'passport' });
    v.erEcGoSite = () => { if (ecDone) return; ecSet({ view: 'site' }); log(self, 'er_ec_site_opened', { informational: true }); }; // sempre acessível: informativo, nunca gate
    v.erEcSiteBack = () => ecSet({ view: (ec.from === 'entry') ? '' : 'manage', from: '' });
    v.erEcSiteDone = () => { set(self, { entryCard: 'added', ec: Object.assign({}, ec, { view: (ec.from === 'entry') ? '' : 'manage', from: '', submitted: true }) }); log(self, 'er_task_completed', { task: 'entry-card', proof: 'confirmed' }); self.flashToast('Brazil e-Visa completed'); };
    v.erEcQr = !!ec.qr; v.erEcQrMissing = !ec.qr;
    v.erEcQrPicked = e => { const file = e.target.files && e.target.files[0]; if (!file) return; e.target.value = ''; set(self, { entryCard: 'added', ec: Object.assign({}, ec, { qr: true }) }); log(self, 'er_ec_qr_added', { name: file.name }); self.flashToast('QR code saved with your trip'); };
    v.erEntryCardDone = ecDone;
    v.erEntryCardPending = !ecDone;
    // requisitos como HUB: cada linha abre a própria gestão, sem CTA de setup separado
    const reqsMain = reqs.filter(rq => rq.kind !== 'action');
    const reqsOfficial = reqs.filter(rq => rq.kind === 'action');
    v.erEntryOfficial = reqsOfficial.map(rq => ({ ...rq,
      statusLabel: ecDone ? 'Completed' : 'Official', statusTone: ecDone ? 'success' : 'neutral',
      detail: 'Required for some travellers · official government process',
      go: () => { set(self, { ec: Object.assign({}, er.ec, { view: 'manage' }) }); log(self, 'er_ec_opened', { from: 'requirements', secondary: true }); },
    }));
    v.erEntryOfficialAny = reqsOfficial.length > 0;
    v.erEntryItems = reqsMain.map(rq => {
      const isAction = rq.kind === 'action';
      const done = isAction ? ecDone : er.docs[rq.docKey] === 'added';
      return { ...rq, done, pending: !done,
        statusLabel: isAction ? ecStatusLabel : (done ? (rq.id === 'passport' ? 'Valid' : 'Done') : (rq.id === 'insurance' ? 'Recommended' : 'Pending')),
        statusTone: isAction ? ecStatusTone : (done ? 'success' : rq.id === 'insurance' ? 'info' : 'neutral'),
        isAction,
        detail: isAction ? ecDetail : rq.detail,
        go: isAction ? v.erEcStart : (() => { set(self, { hubTab: 'documents' }); log(self, 'er_section_opened', { section: 'documents', from: 'entry-reqs' }); }),
      };
    });
    v.erEntrySource = FX().entryReqSource;
    // documentos
    const DOCS = [
      { k: 'passport', label: 'Passport copy', icon: 'badge' },
      { k: 'insurance', label: 'Travel insurance', icon: 'verified_user' },
      { k: 'vaccination', label: 'Health document', icon: 'health_and_safety' },
      { k: 'health', label: 'Travel health card', icon: 'health_and_safety' },
      { k: 'other', label: 'Travel document', icon: 'description' },
    ];
    const DOC_FIELDS = {
      passport: [['Full name', 'LUCAS MARTINEZ'], ['Nationality', 'Spain'], ['Passport number', '598114732'], ['Date of birth', '14 Mar 1991'], ['Issued', '02 Feb 2023'], ['Expires', '01 Feb 2033'], ['Type', 'P. Ordinary']],
      insurance: [['Provider', 'SafeTrip Global'], ['Traveller', 'Lucas Martinez'], ['Policy number', 'ST-88412-BR'], ['Coverage start', '10 Sep 2026'], ['Coverage end', '25 Sep 2026'], ['Emergency line', '+1 305 555 0199']],
      vaccination: [['Traveller', 'Lucas Martinez'], ['Document', 'Vaccination record'], ['Issued', 'Mar 2024']],
      health: [['Traveller', 'Lucas Martinez'], ['Card', 'Travel health card'], ['Issued', 'Jan 2026']],
      other: [['Document', 'Driving licence'], ['Traveller', 'Lucas Martinez'], ['Number', 'DL-4821-77']],
    };
    const docSub = x => {
      const st = er.docs[x.k];
      if (x.k === 'passport') return st === 'added' ? 'Ready for this trip' : st === 'attention' ? 'Expires before the required date' : 'Add your passport to check';
      if (x.k === 'insurance') return st === 'added' ? 'Covers your trip dates' : st === 'attention' ? 'Coverage ends before your trip' : (er.insSkipped ? 'Skipped · you can add it any time' : 'Recommended · add your policy or skip');
      if (x.k === 'vaccination') return st === 'added' ? 'Saved with your trip' : 'Optional, carriers may ask on connections';
      if (x.k === 'other') return st === 'added' ? 'Saved with your trip' : 'Visa, driving licence or another document';
      return st === 'added' ? 'Saved with your trip' : 'Optional, speeds up care at a clinic';
    };
    v.erDocs = DOCS.map(x => {
      const st = er.docs[x.k];
      return { ...x, state: st, added: st === 'added', attention: st === 'attention', missing: st !== 'added' && st !== 'attention',
        required: x.k === 'passport', sub: docSub(x),
        openSheet: () => set(self, { docSheet: x.k }),
        open: () => { if (st === 'added' || st === 'attention') { set(self, { docPreview: x.k }); log(self, 'er_doc_opened', { doc: x.k }); } else set(self, { docSheet: x.k }); },
      };
    });
    v.erInsSkipped = !!er.insSkipped;
    v.erInsSkippable = er.docs.insurance !== 'added' && er.docs.insurance !== 'attention' && !er.insSkipped;
    v.erInsSkip = () => { set(self, { insSkipped: true }); log(self, 'er_ins_skipped', {}); };
    const healthFx = (FX().healthByCc || {}).BR || [];
    // Health (02-set): nada obrigatório para o Japão, estado de CONCLUSÃO explícito; opcional nunca parece obrigatório
    v.erDocsHealth = v.erDocs.filter(x => x.k === 'vaccination' || x.k === 'health').map(x => ({ ...x,
      detail: ((healthFx.find(h => h.docKey === x.k) || {}).detail) || '',
      resolved: true,
      statusLabel: x.k === 'vaccination' ? (x.added ? 'Saved' : 'Not required') : (x.added ? 'Optional · Saved' : 'Optional'),
      statusTone: x.added ? 'success' : 'neutral',
    }));
    v.erHealthAllSet = true; // JP: nenhuma exigência de saúde, a tela conclui, não fica em beco
    v.erHealthDoneTap = () => { set(self, { healthDone: true }); log(self, 'er_health_done', {}); self.flashToast('Health is ready'); v.erHubBack(); };
    v.erDocsMain = v.erDocs.filter(x => x.k === 'passport' || x.k === 'insurance');
    v.erDocSheet = er.docSheet; v.erDocSheetOn = !!er.docSheet;
    v.erDocSheetLabel = er.docSheet === 'other' ? 'a travel document' : ((DOCS.find(x => x.k === er.docSheet) || {}).label || 'Document');
    v.erDocSheetIsOther = er.docSheet === 'other';
    v.erDocSheetClose = () => set(self, { docSheet: '' });
    v.erDocSheetCamera = () => { set(self, { docSheet: '', docCapture: er.docSheet, docStage: 'camera', docFailed: false }); log(self, 'er_doc_add', { doc: er.docSheet, via: 'camera' }); };
    v.erDocSheetFile = e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      e.target.value = '';
      const k = er.docSheet;
      set(self, { docSheet: '', docCapture: k, docStage: 'processing' });
      log(self, 'er_doc_add', { doc: k, via: 'file', name: file.name });
      window.setTimeout(() => {
        self.setState(x => ({ er: Object.assign({}, x.er, { docStage: 'review', docReview: { k, fields: (DOC_FIELDS[k] || []).map(p => ({ label: p[0], value: p[1] })) } }) }));
      }, 1800);
    };
    const parseD = sv => { const t = Date.parse(sv); return isNaN(t) ? null : new Date(t); };
    const tripEnd = new Date(FX().trip.end);
    const evalDoc = (k, fields) => {
      const get = lb => ((fields.find(x => x.label === lb) || {}).value) || '';
      if (k === 'passport') { const ex = parseD(get('Expires')); const min = new Date(tripEnd); min.setMonth(min.getMonth() + 6); return ex && ex >= min ? 'added' : 'attention'; }
      if (k === 'insurance') { const ce = parseD(get('Coverage end')); return ce && ce >= tripEnd ? 'added' : 'attention'; }
      return 'added';
    };
    v.erDocReviewOn = er.docStage === 'review' && !!er.docReview;
    v.erDocReviewFields = ((er.docReview || {}).fields || []).map((fd, i) => ({
      label: fd.label, value: fd.value,
      setVal: e => self.setState(x => {
        const rv = Object.assign({}, x.er.docReview);
        rv.fields = rv.fields.map((y, j) => j === i ? { label: y.label, value: e.target.value } : y);
        return { er: Object.assign({}, x.er, { docReview: rv }) };
      }),
    }));
    v.erDocReviewConfirm = () => {
      const rv = er.docReview; if (!rv) return;
      const st = evalDoc(rv.k, rv.fields);
      const docs = Object.assign({}, er.docs); docs[rv.k] = st;
      const docData = Object.assign({}, er.docData); docData[rv.k] = rv.fields;
      const patch2 = { docs, docData, docStage: '', docCapture: '', docReview: null };
      // §18: a nacionalidade sai do PASSAPORTE, nunca é pedida como input separado
      if (rv.k === 'passport') { const nat = ((rv.fields.find(x2 => x2.label === 'Nationality') || {}).value || '').trim(); if (nat) { patch2.nationality = nat; patch2.ec = Object.assign({}, er.ec, { nationality: nat }); } }
      set(self, patch2);
      if (rv.k === 'passport' && patch2.nationality) log(self, 'er_nationality_saved', { nationality: patch2.nationality, from: 'passport' });
      log(self, st === 'added' ? 'er_doc_saved' : 'er_doc_needs_attention', { doc: rv.k });
    };
    v.erDocReviewRetry = () => { const k = (er.docReview || {}).k; set(self, { docStage: '', docCapture: '', docReview: null, docSheet: k }); };
    // carteira: preview / replace / delete
    v.erDocPreviewOn = !!er.docPreview;
    v.erDocPreviewLabel = (DOCS.find(x => x.k === er.docPreview) || {}).label || 'Document';
    v.erDocPreviewFields = ((er.docData || {})[er.docPreview] || []).map(fd => ({ label: fd.label, value: fd.value }));
    v.erDocPreviewAttention = er.docs[er.docPreview] === 'attention';
    v.erDocPreviewClose = () => set(self, { docPreview: '' });
    v.erDocPreviewReplace = () => set(self, { docPreview: '', docSheet: er.docPreview });
    v.erDocPreviewDelete = () => {
      const docs = Object.assign({}, er.docs); docs[er.docPreview] = 'missing';
      const docData = Object.assign({}, er.docData); delete docData[er.docPreview];
      set(self, { docs, docData, docPreview: '' });
      log(self, 'er_doc_deleted', { doc: er.docPreview });
    };
    v.erDocCapture = er.docCapture; v.erDocStage = er.docStage; v.erDocFailed = !!er.docFailed;
    v.erDocCaptureOn = !!er.docCapture;
    v.erDocCameraLive = er.docStage === 'camera';
    v.erDocProcessing = er.docStage === 'processing';
    v.erDocSaved = er.docStage === 'saved';
    v.erDocError = er.docStage === 'error';
    v.erDocCaptureLabel = (DOCS.find(x => x.k === er.docCapture) || {}).label || 'Document';
    v.erDocShutter = () => {
      set(self, { docStage: 'processing' });
      window.setTimeout(() => {
        if (er.docFailOnce && !er.docFailed) { set(self, { docStage: 'error', docFailed: true }); log(self, 'er_doc_unreadable', { doc: er.docCapture }); }
        else {
          const k = er.docCapture;
          set(self, { docStage: 'review', docReview: { k, fields: (DOC_FIELDS[k] || []).map(p => ({ label: p[0], value: p[1] })) } });
          log(self, 'er_doc_captured', { doc: k });
        }
      }, 1600);
    };
    v.erDocRetake = () => set(self, { docStage: 'camera' });
    v.erDocClose = () => set(self, { docCapture: '', docStage: '' });
    v.erStay = FX().stay; v.erArrival = FX().arrival;
    // rodapé fixo do hub (regra global de sticky actions): saúde
    v.erHubFooterHealth = er.hubTab === 'health';
    v.erHubFooterOn = v.erHubFooterHealth;
    // eSIM (estado compartilhado, a página antiga do hub morreu; estes vals servem o estágio ok/summary)
    v.erEsimReady = er.esim === 'ready';
    v.erEsimInstalled = er.esim === 'installed';
    v.erEsimNeedsSetup = er.esim === 'needs-setup' && er.esimStage !== 'installing';
    v.erEsimInstalling = er.esimStage === 'installing';
    v.erEsimOk = er.esim === 'ready' || er.esim === 'installed';
    v.erEsimPending = !v.erEsimOk;
    v.erEsimStatusLabel = er.esim === 'ready' ? 'Active' : er.esim === 'installed' ? (er.connUnknown ? 'Not verified' : 'Installed') : 'Not installed';
    v.erReuseOn = !!er.reusable && er.esim === 'installed';
    v.erConnUnknownOn = !!er.connUnknown && er.esim === 'installed';
    v.erEsimName = er.reusable ? 'Your Holafly eSIM' : (((v.erTrip || {}).destination) || 'Brazil') + ' eSIM';
    v.erEsimStatusTone = (v.erEsimOk && !er.connUnknown) ? 'success' : 'neutral';
    v.erEsimStatusDetail = er.esim === 'ready' ? 'Your line is active, nothing to repeat.' : er.esim === 'installed' ? (er.reusable ? 'Installed from a previous trip. Not active yet: switch your data to it when you land.' : 'Installed on this phone. Not active yet: switch your data to it when you land.') : 'Purchased with your Brazil plan · not installed on this phone yet.';

    // OP dentro do viagem (contrato ER↔OP): packs POR VIAGEM em s.op.packs (31-ago)
    const opState = s.op || {};
    const opKeyOf = tid => (tid === 'TRIP-PT-01' || tid === 'portugal') ? 'portugal' : 'brazil';
    const opPackOf = key => Object.assign({ status: 'none' }, ((opState.packs || {})[key]) || {});
    const activeOpKey = opKeyOf(er.activeTrip || 'brazil');
    const opPack = opPackOf(activeOpKey);
    v.erOpStatus = opPack.status;
    v.erOpReady = opPack.status === 'ready';
    v.erOpChip = opPack.status === 'ready' ? '✓ Offline Pack' : 'Offline Pack';
    v.erOpCta = opPack.status === 'ready' ? 'Open your Offline Pack' : 'Save your trip offline';
    v.erOpOpen = () => {
      HOLAFLY_LAB.log(self, 'op_pack_opened', { from: 'er-hub', trip: activeOpKey });
      self.setState(x => {
        const o = Object.assign({ packs: {} }, x.op);
        const p2 = Object.assign({ status: 'none' }, (o.packs || {})[activeOpKey] || {});
        return { op: Object.assign({}, o, { tripId: activeOpKey, view: p2.status === 'ready' ? 'pack' : 'review' }) };
      });
    };
    // Mari §1/§2 (01-set): o passe explica seu valor ANTES de adicionar, e o Add passa por
    // uma folha estilo Wallet (preview → Add → confirmação), nunca um botão mágico.
    v.erWalletNone = !er.wallet && !er.walletSheet;
    v.erWalletAdding = er.walletSheet === 'adding';
    v.erWalletAdded = er.wallet === 'added';
    v.erWalletSheetOn = !!er.walletSheet;
    v.erWalletPreviewOn = er.walletSheet === 'preview';
    v.erWalletDoneOn = er.walletSheet === 'done';
    v.erWalletAdd = () => { set(self, { walletSheet: 'preview' }); log(self, 'er_wallet_preview_opened', {}); };
    v.erWalletConfirm = () => {
      set(self, { walletSheet: 'adding' });
      log(self, 'er_wallet_add_started', {});
      window.setTimeout(() => { self.setState(x => ({ er: Object.assign({}, x.er, { walletSheet: 'done', wallet: 'added' }) })); HOLAFLY_LAB.log(self, 'er_wallet_added', {}); }, 1400);
    };
    v.erWalletSheetClose = () => set(self, { walletSheet: '' });
    v.erPassOpen = () => set(self, { passView: true });
    v.erPassClose = () => set(self, { passView: false });
    v.erPassView = !!er.passView;
    v.erPassName = FX().traveller.name;
    v.erPassFlight = FX().arrival.flight + ' · CDG → GIG';
    // ---- GUIDED SETUP (31-ago) · camada assistida sobre o MESMO estado do viagem.
    // Nenhuma tarefa tem estado próprio aqui: tudo deriva de er.* (docs/esim/transport/entryCard),
    // então o que se completa no wizard aparece no hub e vice-versa (um único trip state).
    const gs = er.gs || { on: false, skipped: {} };
    const gsSkipped = gs.skipped || {};
    // Acesso direto (02-set): MESMO fluxo eSIM do wizard num shell leve, er.efDirect só troca o chrome
    const efDirect = !!er.efDirect;
    const esimOkG = er.esim === 'installed' || er.esim === 'ready';
    const owned = er.esimOwned !== false;
    const planFirst = !!er.planFirst;
    const entryOkG = !!er.nationality && (!!er.entryFlight || planFirst); // 03-set v8: nacionalidade + voo · 07-out: voo opcional no planeamento
    const gsOpReady = opPack.status === 'ready';
    // Mari §7: Offline Pack tem passo PRÓPRIO no wizard (nunca misturado no transacional).
    // 4 ESTÁGIOS (02-set, correção estrutural): Entry (viagem + entrada) · eSIM · Offline · Ready.
    // Passos legados de deep links antigos são normalizados; 'prepare' morreu, seus serviços vivem no Ready.
    // eSIM interno (02-set): ef = {stage: check|result|install|installing|data|datacheck|success, n}. Instalado ≠ pronto: falta a configuração de dados.
    const efRaw = er.ef ? er.ef.stage : (esimOkG ? 'ok' : (gs.phone === 'done' ? 'result' : 'check'));
    // Produção (03-set v3): install/installing → 'method' (Automatic · QR · Manual); pré-viagem data/datacheck consolidam no 'success'
    const efStage = !owned ? 'noplan' : ((!er.arrival && ({ install: 'method', installing: 'method', data: 'success', datacheck: 'success' })[efRaw]) || efRaw);
    // 07-set (feedback de teste): eSIM PRIMEIRO (compatibilidade antes de investir tempo) · Prepare (ex-Entry) · Essentials (ex-Prepare) · Ready. Ids internos mantidos.
    // 07-out: UMA viagem, a ordem segue o contexto. Com eSIM comprada: eSIM primeiro. Planeamento: Trip checks primeiro, Connectivity depois.
    // 01-nov · Offline Pack é passo OPCIONAL do Get Ready, ligado/desligado no Lab (s.labErOffline, URL &opstep=off).
    // Desligado: o passo some do stepper, da contagem, da navegação, do Ready e da Home. Nunca oculto, nunca desabilitado.
    const opStepOn = s.labErOffline !== false;
    const GS_STEPS = (planFirst
      ? [{ id: 'entry', label: 'Trip checks' }, { id: 'esim', label: 'Connectivity' }, { id: 'offline', label: 'Offline' }, { id: 'ready', label: 'Ready' }]
      : [{ id: 'esim', label: 'eSIM' }, { id: 'entry', label: 'Trip checks' }, { id: 'offline', label: 'Offline' }, { id: 'ready', label: 'Ready' }]).filter(x => opStepOn || x.id !== 'offline');
    v.erOpStepOn = opStepOn;
    const GS_LEGACY = { trip: 'entry', connection: 'esim', prepare: 'ready' };
    const gsStepNorm = GS_LEGACY[gs.step] || gs.step;
    // Entry no stepper: viagem criada + usuário avançou = concluído (MESMO check verde do eSIM); pendências seguem visíveis no hub e no Ready
    // Conclusão = DADOS (03-set): visitar/avançar nunca completa o Entry, passaporte + nacionalidade mandam.
    const gsStepDone = { entry: trips.length > 0 && entryOkG, esim: esimOkG && (!er.ef || efStage === 'success'), offline: gsOpReady };
    // 07-set: Ready só fica verde quando eSIM + Prepare estão feitos, Essentials feito OU pulado, e o usuário chegou ao Ready (ou terminou). Nunca um passo futuro em ✓.
    const gsReadyDone = !!gs.done || ((gs.step === 'ready' || GS_LEGACY[gs.step] === 'ready') && (gsStepDone.esim || !owned) && gsStepDone.entry && (gsStepDone.offline || !!gsSkipped.offline || !opStepOn));
    gsStepDone.ready = gsReadyDone;
    // sem eSIM: Connectivity adiada («Do this later») não volta a ser o próximo passo
    const gsFirstPending = GS_STEPS.map(x => x.id).filter(id => id !== 'ready').find(id => !gsStepDone[id] && !(gsSkipped[id] && (id === 'offline' || (id === 'esim' && !owned)))) || 'ready';
    const gsCur = (gsStepNorm && GS_STEPS.some(x => x.id === gsStepNorm)) ? gsStepNorm : gsFirstPending;
    const gsSet = patch => set(self, { gs: Object.assign({}, gs, patch) });
    const gsEnter = step => set(self, { view: 'guided', gs: Object.assign({}, gs, { on: true, started: true, step, ret: '' }) });
    const gsGoNext = fromSkip => {
      const sk = fromSkip ? Object.assign({}, gsSkipped, { [gsCur]: true }) : gsSkipped;
      const i = GS_STEPS.findIndex(x => x.id === gsCur);
      const nxt = GS_STEPS.slice(i + 1).map(x => x.id).find(id => id !== 'ready' && !gsStepDone[id] && !sk[id]) || 'ready';
      const patch = { step: nxt };
      if (fromSkip) patch.skipped = sk;
      gsSet(patch);
    };
    // ---- GET READY · fases pré-wizard (04-set): intro imersiva → escolha (documentos vs passo a passo) → import.
    const gsPhase = efDirect ? '' : (gs.phase || '');
    const imp = er.imp || null;
    const impSrc = er.impSrc || {};
    const impReview = er.impReview || {};
    v.erGsOn = er.view === 'guided' || efDirect;
    v.erGsChromeWizard = !efDirect; v.erGsChromeDirect = efDirect;
    v.erGsHeaderOn = gsPhase !== 'intro';
    v.erGsStepperOn = !gsPhase;
    v.erGsIntroOn = gsPhase === 'intro';
    v.erGsImpOn = !!imp && !!imp.stage; // 09-set: folha sobre o passo atual, nunca uma jornada à parte
    v.erGsStepCrumb = ({ esim: planFirst ? 'Connectivity' : 'eSIM', entry: 'Trip checks', offline: 'Offline', ready: 'Ready' })[gsCur] || '';
    v.erEsimDirectOpen = () => { set(self, { efDirect: true }); log(self, 'er_esim_opened', { mode: 'direct', resume: er.ef ? er.ef.stage : (esimOkG ? 'complete' : 'start') }); };
    v.erEfDirectExit = () => { set(self, { efDirect: false }); log(self, 'er_esim_direct_closed', { stage: efStage }); };
    v.erGsStart = () => {
      // Base Brasil (03-set): a compra JÁ contextualiza a viagem, nada de «Yes, this trip».
      if (!trips.length) {
        // 04-set: a entrada abre a INTRO (valor antes de pedir dados), nunca direto na nacionalidade
        self.setState(x => {
          const e2 = x.er; const cur = e2.trips || [];
          return { er: Object.assign({}, e2, { trips: cur.includes('brazil') ? cur : [...cur, 'brazil'], activeTrip: 'TRIP-BR-01', view: 'guided', gs: Object.assign({}, e2.gs, { on: true, started: true, step: 'entry', ret: '', phase: 'intro' }) }) };
        });
        log(self, 'er_trip_confirmed', { detected: true, implicit: true });
        log(self, 'er_gs_started', { step: 'intro' });
        return;
      }
      const st = gsFirstPending; gsEnter(st); log(self, 'er_gs_started', { step: st });
    };
    v.erGsResume = () => { set(self, { view: 'guided', ogCat: '', gs: Object.assign({}, gs, { on: true, started: true, step: gsFirstPending, ret: '', retHome: true, phase: '' }) }); log(self, 'er_gs_resumed', { step: gsFirstPending }); };
    v.erGsExit = () => { set(self, { view: (gs.retHome || !trips.length) ? 'home' : 'hub', gs: Object.assign({}, gs, { on: false, retHome: false }) }); log(self, 'er_gs_exited', { step: gsCur }); };
    v.erGsBack = () => {
      // §5: Back = UM nível, método → compatibilidade; senão estágio anterior; do Entry sai para quem abriu. Nunca reseta (§6).
      if (efDirect) { v.erEfDirectExit(); return; }
      // fases pré-wizard: um nível por vez, import → escolha → intro → sai
      if (imp && imp.stage) { if (imp.stage === 'processing') return; set(self, { imp: null, gs: Object.assign({}, gs, { impRet: '' }) }); log(self, 'er_gs_back', { from: 'import' }); return; }
      if (gsPhase === 'intro') { v.erGsExit(); return; }
      if (gsCur === 'esim' && er.ef && er.ef.stage === 'method') { set(self, { ef: { stage: 'result', n: 5 } }); log(self, 'er_gs_back', { from: 'method' }); return; }
      const i0 = GS_STEPS.findIndex(x2 => x2.id === gsCur);
      if (i0 > 0) { gsSet({ step: GS_STEPS[i0 - 1].id }); log(self, 'er_gs_back', { to: GS_STEPS[i0 - 1].id }); }
      else v.erGsExit();
    };
    v.erGsNext = () => gsGoNext(false);
    v.erEfOkNext = () => { if (er.reusable && !er.reminder) set(self, { reminder: true }); log(self, 'er_reusable_esim_confirmed', {}); gsGoNext(false); };
    v.erGsSkip = () => { log(self, 'er_gs_skipped', { step: gsCur }); gsGoNext(true); };
    v.erGsSkippable = !gsPhase && gsCur === 'entry' && trips.length > 0 && !gsStepDone[gsCur];
    v.erGsSkipLabel = 'Skip for now';
    v.erGsHeaderSub = trips.length ? (v.erTrip.destination + ' · ' + v.erTripDatesLabel) : 'We do the prep with you';
    const gsIdx = GS_STEPS.findIndex(x => x.id === gsCur);
    // Mari §9: passos anteriores/concluídos são revisitáveis pelo stepper, nunca one-way.
    v.erGsSteps = GS_STEPS.map((st, i) => {
      const done = gsStepDone[st.id];
      const cur = st.id === gsCur;
      // atenção: etapa ultrapassada (ou pulada) sem estar completa, pode continuar, mas não é ✓
      // 04-set: etapa passada sem concluir = «em progresso» calmo (reticências), nunca um alerta
      const attn = !done && !cur && (i < gsIdx || !!gsSkipped[st.id]);
      const skip = attn;
      const canGo = !cur && (st.id !== 'ready' || done) && (i < gsIdx || done || skip);
      const bg = done ? 'var(--color-green-500, #1a9c66)' : cur ? 'var(--color-magenta-500)' : 'var(--bg-secondary)';
      const col = (done || cur) ? '#fff' : 'var(--text-secondary)';
      return {
        label: st.label, icon: done ? 'check' : 'more_horiz', num: String(i + 1),
        hasIcon: !!(done || attn), hasNum: !(done || attn),
        go: canGo ? (() => { gsEnter(st.id); log(self, 'er_gs_step_reopened', { step: st.id }); }) : (() => {}),
        dotWrapStyle: 'flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;border:none;background:none;padding:0;font-family:var(--font-sans);cursor:' + (canGo ? 'pointer' : 'default'),
        dotStyle: 'width:24px;height:24px;border-radius:999px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:11px;font-weight:700;font-family:var(--font-sans);transition:background .35s ease,box-shadow .35s ease,color .35s ease;background:' + bg + ';color:' + col + (cur ? ';box-shadow:0 0 0 4px var(--color-magenta-100)' : ''),
        labelStyle: 'font-size:var(--text-caption2-mobile);white-space:nowrap;font-weight:' + (cur ? '700' : '500') + ';color:' + (cur ? 'var(--text-primary)' : 'var(--text-secondary)'),
      };
    });
    // 01-nov · linha do stepper calculada pelo nº real de passos (3 sem Offline, 4 com), centro a centro dos pontos
    const gsN = GS_STEPS.length; const gsInset = 50 / gsN;
    v.erGsLineBase = 'position:absolute;top:11px;height:2px;background:var(--border-subtle);left:' + gsInset + '%;right:' + gsInset + '%';
    v.erGsLineFill = 'position:absolute;top:11px;left:' + gsInset + '%;height:2px;border-radius:2px;background:var(--color-magenta-400);transition:width .55s cubic-bezier(.2,.8,.2,1);width:' + ((Math.max(0, gsIdx) / Math.max(1, gsN - 1)) * (100 - 2 * gsInset)).toFixed(2) + '%';
    // 01-nov · transição de passo com direção (avançar entra da direita, voltar da esquerda)
    if (flow._gsCur !== gsCur) { const iPrev = GS_STEPS.findIndex(x => x.id === flow._gsCur); flow._gsDir = (iPrev >= 0 && iPrev > gsIdx) ? 'back' : 'fwd'; flow._gsCur = gsCur; }
    v.erGsStepAnim = (flow._gsDir === 'back' ? 'erStepBack' : 'erStepFwd') + ' .46s cubic-bezier(.2,.8,.2,1) both';
    v.erGsReadyKicker = gsN + ' · Ready';
    v.erGsEntry = !efDirect && !gsPhase && gsCur === 'entry'; v.erGsEsim = efDirect || (!gsPhase && gsCur === 'esim'); v.erGsOffline = !efDirect && !gsPhase && gsCur === 'offline'; v.erGsReadyStep = !efDirect && !gsPhase && gsCur === 'ready';
    // INTRO · contexto imersivo antes de pedir qualquer dado
    v.erGsIntroDates = fmtIso(heroTrip.start) + ' – ' + fmtIso(heroTrip.end);
    // 07-set: a intro leva DIRETO ao primeiro passo (eSIM). A tela-bifurcação «documentos vs passo a passo» foi retirada:
    // o upload virou um atalho dentro de Prepare e de Essentials (erImpOpenFrom), nunca um onboarding concorrente.
    v.erGsIntroGo = () => { gsSet({ phase: '', step: gsFirstPending }); log(self, 'er_gs_intro_continue', { to: gsFirstPending }); };
    v.erGsPrivacyOn = !!er.privacy;
    v.erGsPrivacyOpen = () => { set(self, { privacy: true }); log(self, 'er_privacy_opened', {}); };
    v.erGsPrivacyClose = () => set(self, { privacy: false });
    // IMPORT · seleção de vários ficheiros (exemplos tocáveis + picker real), processamento progressivo, revisão
    const IMP_KINDS = {
      passport: { icon: 'badge', name: 'passport_lucas.pdf', type: 'PDF · 2.1 MB', found: 'Passport recognized' },
      boarding: { icon: 'airplane_ticket', name: 'flight_AF443.pdf', type: 'PDF · 340 KB', found: 'Flight details found' },
      booking: { icon: 'hotel', name: 'booking_copacabana.pdf', type: 'PDF · 512 KB', found: 'Accommodation found' },
      insurance: { icon: 'verified_user', name: 'travel_insurance.pdf', type: 'PDF · 288 KB', found: 'Travel insurance found' },
      other: { icon: 'description', name: 'visa_or_other_document.pdf', type: 'PDF · 190 KB', found: 'Travel document found' },
      unreadable: { icon: 'image', name: 'photo_2831.jpg', type: 'JPG · 1.8 MB', found: "Couldn't read photo_2831.jpg", fail: true },
    };
    const impFiles = (imp || {}).files || [];
    const impFilesSet = fn => self.setState(x => { const im = (x.er || {}).imp || { stage: 'pick', files: [] }; return { er: Object.assign({}, x.er, { imp: Object.assign({}, im, { files: fn(im.files || []) }) }) }; });
    v.erImpPick = !!imp && imp.stage === 'pick';
    v.erImpProcessing = !!imp && imp.stage === 'processing';
    v.erImpReview = !!imp && imp.stage === 'review';
    v.erImpSamples = Object.keys(IMP_KINDS).map(k => {
      const sel = impFiles.some(f => f.k === k && !f.real);
      return { k, icon: IMP_KINDS[k].icon, name: IMP_KINDS[k].name, type: IMP_KINDS[k].type, selected: sel, checkOpacity: sel ? 1 : 0,
        rowStyle: 'display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px;border-radius:14px;cursor:pointer;font-family:var(--font-sans);text-align:left;transition:border-color .15s ease,background .15s ease;' + (sel ? 'border:1.5px solid var(--color-magenta-400);background:var(--color-magenta-100)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary)'),
        selStyle: 'width:24px;height:24px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;transition:background .15s ease;' + (sel ? 'background:var(--color-magenta-500)' : 'border:1.5px solid var(--border-neutral)'),
        toggle: () => { impFilesSet(cur => cur.some(f => f.k === k && !f.real) ? cur.filter(f => !(f.k === k && !f.real)) : [...cur, { k, name: IMP_KINDS[k].name, type: IMP_KINDS[k].type, real: false }]); log(self, sel ? 'er_import_file_removed' : 'er_import_file_added', { kind: k, sample: true }); },
      };
    });
    v.erImpRealFiles = impFiles.filter(f => f.real).map((f, i) => ({ ...f, icon: IMP_KINDS[f.k].icon, remove: () => impFilesSet(cur => cur.filter(g => g.name !== f.name)) }));
    v.erImpRealAny = v.erImpRealFiles.length > 0;
    v.erImpFilePicked = e => {
      const list = Array.from((e.target.files || []));
      if (!list.length) return;
      e.target.value = '';
      const used = impFiles.map(f => f.k);
      const order = ['passport', 'boarding', 'booking', 'insurance', 'other', 'unreadable'];
      const add = list.map(f => {
        const n = f.name.toLowerCase();
        let k = /pass(port)?/.test(n) && !/boarding/.test(n) ? 'passport' : /board|ticket|flight/.test(n) ? 'boarding' : /book|hotel|stay|reserv/.test(n) ? 'booking' : /insur|polic/.test(n) ? 'insurance' : /photo|img_|blur|screenshot/.test(n) ? 'unreadable' : '';
        if (!k || (used.includes(k) && k !== 'unreadable')) k = order.filter(o => o !== 'unreadable').find(o => !used.includes(o)) || 'other';
        used.push(k);
        return { k, name: f.name, type: (f.name.split('.').pop() || 'file').toUpperCase() + (f.size ? ' · ' + Math.max(1, Math.round(f.size / 1024)) + ' KB' : ''), real: true };
      });
      impFilesSet(cur => [...cur, ...add]);
      log(self, 'er_import_files_uploaded', { count: add.length });
    };
    v.erImpCount = impFiles.length;
    v.erImpCta = impFiles.length ? 'Fill in from ' + impFiles.length + (impFiles.length === 1 ? ' file' : ' files') : 'Fill in from documents';
    v.erImpDisabled = impFiles.length === 0;
    v.erImpRun = () => {
      if (!impFiles.length) return;
      const found = ['passport', 'boarding', 'booking', 'insurance', 'other', 'unreadable'].filter(k => impFiles.some(f => f.k === k));
      set(self, { imp: Object.assign({}, imp, { stage: 'processing', n: 0, found }) });
      log(self, 'er_import_started', { files: impFiles.length, found });
      const stepI = n => self.setState(x => {
        const im = (x.er || {}).imp; if (!im || im.stage !== 'processing') return {};
        if (n > found.length + 1) {
          window.setTimeout(() => self.setState(y => {
            const im2 = (y.er || {}).imp; if (!im2 || im2.stage !== 'processing') return {};
            const e2 = y.er; const docs = Object.assign({}, e2.docs); const docData = Object.assign({}, e2.docData); const src = Object.assign({}, e2.impSrc); const rev = Object.assign({}, e2.impReview);
            const patch = { imp: Object.assign({}, im2, { stage: 'done' }), impHi: Date.now(), impBulk: true };
            if (found.includes('passport')) { docs.passport = 'added'; docData.passport = (DOC_FIELDS.passport || []).map(p => ({ label: p[0], value: p[1] })); patch.nationality = 'Spain'; patch.ec = Object.assign({}, e2.ec, { nationality: 'Spain' }); src.nationality = 'passport'; src.passport = 'passport'; }
            if (found.includes('boarding')) { patch.entryFlight = FX().arrival.flight; patch.bp = 'added'; src.flight = 'boarding pass'; src.bp = 'boarding pass'; }
            if (found.includes('insurance')) { docs.insurance = 'added'; docData.insurance = (DOC_FIELDS.insurance || []).map(p => ({ label: p[0], value: p[1] })); src.insurance = 'insurance'; }
            if (found.includes('other')) { docs.other = 'added'; docData.other = (DOC_FIELDS.other || []).map(p => ({ label: p[0], value: p[1] })); src.other = 'document'; }
            let op2 = y.op;
            if (found.includes('booking')) {
              const o = Object.assign({ packs: {} }, y.op);
              o.packs = Object.assign({}, o.packs, { brazil: Object.assign({}, (o.packs || {}).brazil, { stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', checkout: '2026-09-21', src: 'booking' } }) });
              o.tripId = o.tripId || 'brazil'; op2 = o; src.stay = 'booking'; rev.stay = true; // um item importado pede confirmação (check-in)
            }
            HOLAFLY_LAB.log(self, 'er_import_completed', { found });
            // folha fecha sozinha quando tudo foi lido; com falha, fica aberta com saídas claras
            if (!found.includes('unreadable')) window.setTimeout(() => self.setState(z => (((z.er || {}).imp || {}).stage === 'done' ? { er: Object.assign({}, z.er, { imp: null }) } : {})), 1500);
            return { er: Object.assign({}, e2, patch, { docs, docData, impSrc: src, impReview: rev }), op: op2 };
          }), 500);
          return {};
        }
        window.setTimeout(() => stepI(n + 1), 650);
        return { er: Object.assign({}, x.er, { imp: Object.assign({}, im, { n }) }) };
      });
      window.setTimeout(() => stepI(1), 500);
    };
    const impN = (imp || {}).n || 0;
    const impFound = (imp || {}).found || [];
    v.erImpRows = ['Reading your documents…', ...impFound.map(k => IMP_KINDS[k].found), 'Filling in your trip'].map((label, i) => ({
      label,
      icon: i < impN ? ((IMP_KINDS[impFound[i - 1]] || {}).fail ? 'help' : 'check_circle') : i === impN ? 'progress_activity' : 'radio_button_unchecked',
      iconStyle: i === impN ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : i < impN ? ((IMP_KINDS[impFound[i - 1]] || {}).fail ? 'color:var(--text-secondary)' : 'color:var(--color-green-500, #1a9c66)') : 'color:var(--icon-secondary)',
      color: i <= impN ? 'var(--text-primary)' : 'var(--text-secondary)', rowOpacity: i <= impN ? 1 : 0.45,
    }));
    v.erImpProgressStyle = 'height:100%;border-radius:999px;background:var(--gradient-holafly);transition:width .6s var(--ease-standard, ease);width:' + Math.round((impN / (impFound.length + 2)) * 100) + '%';
    v.erImpProcessingTitle = impFiles.length === 1 ? 'Reading your document' : 'Reading your documents';
    // DONE (09-set): resumo curto dentro da folha; fecha sozinha e a tela de origem destaca o que mudou
    const impOk = impFound.filter(k => !IMP_KINDS[k].fail); const impFail = impFound.filter(k => IMP_KINDS[k].fail);
    v.erImpDone = !!imp && imp.stage === 'done';
    v.erImpDoneFail = v.erImpDone && impFail.length > 0;
    v.erImpDoneOk = v.erImpDone && impFail.length === 0;
    const impDetailN = impOk.reduce((n, k) => n + ({ passport: 2, boarding: 2, booking: 1, insurance: 1, other: 1 })[k], 0);
    v.erImpDoneTitle = impOk.length ? (impOk.length === 1 ? ({ passport: 'Passport added', boarding: 'Flight added', booking: 'Stay added', insurance: 'Insurance added', other: 'Document added' })[impOk[0]] : impOk.length + ' documents added') : "We couldn't read this file";
    v.erImpDoneSub = impOk.length ? (impDetailN + (impDetailN === 1 ? ' detail' : ' details') + ' filled in' + (impFail.length ? ' · 1 file we couldn\'t read' : '')) : 'Try a clearer photo or a PDF.';
    v.erImpDoneRows = impOk.map(k => ({ label: IMP_KINDS[k].found.replace(' found', '').replace(' recognized', '') }));
    v.erImpRetry = () => { set(self, { imp: { stage: 'pick', files: [], n: 0, found: [] } }); log(self, 'er_import_retry', {}); };
    v.erImpManual = () => { set(self, { imp: null }); log(self, 'er_import_manual_fallback', {}); };
    v.erImpClose = () => { if (imp && imp.stage === 'processing') return; set(self, { imp: null }); };
    // destaque do que mudou (4 s após o import)
    const impHiOn = !!er.impHi && (Date.now() - er.impHi) < 4000;
    const hiStyle = 'animation:labhilite 2.4s ease both';
    // HYBRID (04-set): quem começou passo a passo pode importar depois, a partir do Prepare, mesma máquina de estado
    const impOpenFrom = ret => { set(self, { imp: { stage: 'pick', files: [], n: 0, found: [] }, gs: Object.assign({}, gs, { impRet: ret }) }); log(self, 'er_import_opened', { from: ret === 'offline' ? 'offline' : 'trip-checks' }); };
    // 06-out (demo hardening): «Fill from documents» RETIRADO do produto. Sem ponto de entrada: o atalho em massa não abre
    // em Trip checks nem em Offline. A máquina imp.* fica inerte (er.imp nunca é escrito), documentos individuais continuam.
    void impOpenFrom;
    v.erImpFromPrepare = () => {};
    v.erImpFromEntry = () => {};
    v.erImpProcessingSub = 'A few seconds';
    // trip: detecção inteligente (fixture da compra Holafly) antes de pedir digitação.
    // Mari §9/§10: com viagem criada o passo vira REVISÃO; o chooser é escopado à compra (Brazil).
    v.erGsTripCreated = trips.length > 0;
    v.erGsSuggestOn = !gs.noDetect && trips.length === 0;
    v.erGsChooseOn = !!gs.noDetect && trips.length === 0;
    v.erGsDetectedTrip = FX().trip;
    v.erGsDetectedDates = fmtIso(FX().trip.start) + ' → ' + fmtIso(FX().trip.end);
    v.erGsUseDetected = () => { log(self, 'er_trip_confirmed', { detected: true, guided: true }); v.erCreateTrip(); };
    v.erGsNotThis = () => gsSet({ noDetect: true });
    v.erGsBackToSuggest = () => gsSet({ noDetect: false });
    v.erGsOpenBoarding = () => { set(self, { view: 'newTrip', mode: 'boarding' }); log(self, 'er_add_opened', { mode: 'boarding', from: 'guided' }); };
    v.erGsOpenFlight = () => { set(self, { view: 'newTrip', mode: 'flight' }); log(self, 'er_add_opened', { mode: 'flight', from: 'guided' }); };
    v.erGsOpenManual = () => { set(self, { view: 'newTrip', mode: 'manual' }); log(self, 'er_add_opened', { mode: 'manual', from: 'guided' }); };
    // ---- eSIM · fluxo guiado interno (02-set): A check → B result → C install → C2 installing → D data → D2 datacheck → E success.
    // Instalar NÃO é terminar: dados móveis + roaming têm passo próprio. Progresso preservado (ef vive no trip state).
    const dev = (s.labDevice === 'android')
      ? { model: 'Pixel 9', os: 'Android 15', pathData: ['Settings', 'Network & internet', 'SIMs', 'Holafly'], pathRoam: ['Settings', 'Network & internet', 'SIMs', 'Holafly', 'Roaming', 'ON'] }
      : { model: 'iPhone 15 Pro', os: 'iOS', pathData: ['Settings', 'Mobile Service', 'Mobile Data', 'Holafly'], pathRoam: ['Settings', 'Mobile Service', 'Holafly', 'Data Roaming', 'ON'] };
    v.erEfModel = dev.model;
    const efRun = (stage, count, ms, doneFn) => {
      const step = n => self.setState(x => {
        if (!x.er || (x.er.ef || {}).stage !== stage) return {};
        if (n > count) { window.setTimeout(doneFn, 350); return {}; }
        window.setTimeout(() => step(n + 1), ms);
        return { er: Object.assign({}, x.er, { ef: Object.assign({}, x.er.ef, { n }) }) };
      });
      window.setTimeout(() => step(1), Math.round(ms * 0.7));
    };
    // arranque preguiçoso do diagnóstico (entrada pelo wizard OU deep link)
    if (owned && ((er.view === 'guided' && gsCur === 'esim') || efDirect) && !esimOkG && !er.ef && gs.phone !== 'done' && !window.__erEfChk) {
      window.__erEfChk = true;
      window.setTimeout(() => {
        window.__erEfChk = false;
        self.setState(x => (x.er && !x.er.ef ? { er: Object.assign({}, x.er, { ef: { stage: 'check', n: 0 } }) } : {}));
        efRun('check', 5, 640, () => self.setState(x => (((x.er || {}).ef || {}).stage === 'check' ? { er: Object.assign({}, x.er, { ef: { stage: 'result', n: 5 } }) } : {})));
      }, 400);
    }
    // flags SEMPRE atadas ao estágio atual: er.ef persiste depois do eSIM (progresso), mas o footer/conteúdo só no estágio eSIM
    const efN = (er.ef || {}).n || 0;
    const onEsim = efDirect || gsCur === 'esim';
    v.erEfCheckOn = onEsim && efStage === 'check';
    v.erEfResultOn = onEsim && efStage === 'result';
    v.erEfMethodOn = onEsim && efStage === 'method';
    v.erEfDataOn = onEsim && efStage === 'data';
    // 05-nov: on arrival the iPhone guide shares one surface with the top bar (gradient + map behind both)
    v.erGdCls = v.erEfDataOn && !!er.arrival ? 'er-gd--hero' : '';
    v.erEfDataCheckOn = onEsim && efStage === 'datacheck';
    v.erEfSuccessOn = onEsim && efStage === 'success';
    v.erEfOkOn = onEsim && efStage === 'ok';
    // 07-out · CONNECTIVITY sem eSIM: mostra o valor e a oferta, nunca bloqueia («Do this later» segue o Get Ready)
    v.erEfNoPlanOn = onEsim && efStage === 'noplan';
    const PRICE_BR = [5.9, 8.9, 11.9, 15.5, 18.9, 22.5, 25.9, 28.9, 31.9, 33.9, 36.9, 39.9, 41.9, 43.9, 46.9, 48.9, 51.5, 53.9, 56.9, 59.5, 62.5, 65.9, 68.9, 71.9, 74.9, 78.5, 81.5, 84.5, 87.5, 90.5]; // holaflyPrecios.json · Brazil · EUR por dias
    const planDays = Math.max(1, Math.min(30, tripDays || 10));
    v.erPlanDays = planDays + (planDays === 1 ? ' day' : ' days');
    v.erPlanPrice = '€' + PRICE_BR[planDays - 1].toFixed(2);
    v.erPlanCover = 'Covers ' + v.erTripDatesLabel;
    v.erPlanFlag = self.flag('BR');
    v.erPlanPerks = [
      { icon: 'all_inclusive', text: 'Unlimited data in Brazil' },
      { icon: 'sim_card_download', text: 'Install before you fly, connected when you land' },
      { icon: 'money_off', text: 'No roaming charges from your carrier' },
    ];
    v.erPlansOn = !!er.plansSheet;
    v.erPlansPick = er.plansSheet === 'open';
    v.erPlansBuying = er.plansSheet === 'buying';
    v.erPlansOpen = () => { set(self, { plansSheet: 'open' }); log(self, 'er_plans_opened', { from: gsCur }); };
    v.erPlansClose = () => { if (er.plansSheet === 'buying') return; set(self, { plansSheet: '' }); };
    // Compra simulada: a MESMA viagem passa a «comprada, por instalar»; o diagnóstico do eSIM arranca sozinho no passo Connectivity
    v.erPlansBuy = () => {
      set(self, { plansSheet: 'buying' });
      log(self, 'er_plan_buy_started', { days: planDays });
      window.setTimeout(() => self.setState(x => {
        const e2 = x.er || {}; if (e2.plansSheet !== 'buying') return {};
        HOLAFLY_LAB.log(self, 'er_esim_purchased', { days: planDays, trip: 'TRIP-BR-01' });
        const sk = Object.assign({}, (e2.gs || {}).skipped); delete sk.esim;
        return { er: Object.assign({}, e2, { plansSheet: '', esimOwned: true, esim: 'needs-setup', ef: null, view: 'guided', gs: Object.assign({}, e2.gs, { on: true, started: true, done: false, step: 'esim', phone: '', ret: '', phase: '', skipped: sk }) }) };
      }), 1500);
      window.setTimeout(() => self.flashToast('Brazil eSIM added to your trip'), 1550);
    };
    const EF_CHECKS = [
      { label: 'eSIM compatibility', doneLabel: 'Supports eSIM', detail: 'Your ' + dev.model + ' can hold a Holafly eSIM' },
      { label: 'Phone unlocked', doneLabel: 'Not locked to a carrier', detail: 'Free to use another network' },
      { label: 'Supported software', doneLabel: dev.os + ' is up to date', detail: 'Nothing to update first' },
      { label: 'Holafly plan', doneLabel: 'Brazil plan ready to install', detail: 'From your Holafly purchase' },
      { label: 'Holafly eSIM', doneLabel: 'Only the eSIM is missing', detail: 'Install it now, two minutes on Wi-Fi', warn: true },
    ];
    v.erEfChecks = EF_CHECKS.map((c, i) => {
      const done = efStage !== 'check' || i < efN;
      const checking = efStage === 'check' && i === efN;
      return {
        label: done ? c.doneLabel : c.label,
        detail: done ? c.detail : 'Checking…', hasDetail: !!(done || checking),
        icon: done ? (c.warn ? 'sim_card_download' : 'check') : checking ? 'progress_activity' : 'radio_button_unchecked',
        iconStyle: done ? (c.warn ? 'color:var(--color-magenta-500)' : 'color:var(--color-green-500, #1a9c66)') : checking ? 'color:var(--color-magenta-500);animation:hfspin 1s linear infinite' : 'color:var(--icon-secondary)',
        rowOpacity: (done || checking) ? 1 : 0.45,
      };
    });
    v.erEfStartInstall = () => { set(self, { ef: { stage: 'method', method: 'auto' } }); log(self, 'er_esim_method_opened', { device: dev.model }); };
    // MÉTODO DE INSTALAÇÃO (03-set v3, §43-48): padrão de PRODUÇÃO. Automatic (recomendado) · QR Code · Manual Codes + tips.
    const efM = er.ef || {};
    const efMethod = efM.method || 'auto';
    v.erEfMethodAuto = efMethod === 'auto'; v.erEfMethodQr = efMethod === 'qr'; v.erEfMethodManual = efMethod === 'manual';
    const mchip = on => 'display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;border-radius:999px;cursor:pointer;white-space:nowrap;flex-shrink:0;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:600;' + (on ? 'border:1px solid var(--bg-inverse);background:var(--bg-inverse);color:var(--text-onaction)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary)');
    v.erEfMethods = [{ id: 'auto', label: 'Automatic' }, { id: 'qr', label: 'QR Code' }, { id: 'manual', label: 'Manual Codes' }].map(m => ({
      label: m.label, selected: efMethod === m.id, chipStyle: mchip(efMethod === m.id),
      pick: () => { set(self, { ef: Object.assign({}, er.ef, { method: m.id }) }); log(self, 'er_esim_method_picked', { method: m.id }); },
    }));
    v.erEfMethodAutoCta = v.erEfMethodOn && efMethod === 'auto' && !efM.ios;
    v.erEfTipsOpen = () => { set(self, { efTips: true }); log(self, 'er_esim_tips_opened', {}); };
    v.erEfTipsClose = () => set(self, { efTips: false });
    v.erEfTipsOn = !!er.efTips;
    v.erEfTips = [
      { icon: 'sim_card_download', text: 'Install before you fly, turn data on once you land.' },
      { icon: 'wifi', text: 'Stay on Wi-Fi until the installation finishes.' },
      { icon: 'autorenew', text: 'Your plan starts in Brazil, not today. Keep roaming off until then.' },
    ];
    v.erEfSmdp = 'h3a.prod.ondemandconnectivity.com';
    v.erEfActCode = 'K2-1DEMO4-BR8Z6';
    v.erEfCopySmdp = () => { log(self, 'er_esim_code_copied', { field: 'smdp' }); self.flashToast('SM-DP+ address copied'); };
    v.erEfCopyCode = () => { log(self, 'er_esim_code_copied', { field: 'activation' }); self.flashToast('Activation code copied'); };
    v.erEfQrSave = () => { log(self, 'er_esim_qr_saved', {}); self.flashToast('QR code saved (simulated)'); };
    v.erEfManualSteps = [
      { n: '1', text: 'Open Settings > Mobile Service or Mobile Network, or your SIM settings.' },
      { n: '2', text: 'Tap Add eSIM or Add Mobile Plan.' },
      { n: '3', text: 'Select Scan QR code, then tap Enter details manually.' },
      { n: '4', text: 'Follow the on-screen instructions.' },
    ];
    // FOLHA DE SISTEMA (§49): quem instala é o iOS/Android, nunca uma animação Holafly própria
    v.erEfIosOn = v.erEfMethodOn && !!efM.ios;
    v.erEfIosReady = efM.ios === 'ready'; v.erEfIosActivating = efM.ios === 'activating';
    v.erEfOsLabel = (s.labDevice === 'android') ? 'ANDROID · SYSTEM SCREEN' : 'IOS · SYSTEM SCREEN';
    v.erEfInstallAuto = () => { set(self, { ef: Object.assign({}, er.ef, { ios: 'ready' }) }); log(self, 'er_esim_install_started', { method: 'auto', system: true }); };
    v.erEfIosCancel = () => set(self, { ef: Object.assign({}, er.ef, { ios: '' }) });
    v.erEfIosContinue = () => {
      set(self, { ef: Object.assign({}, er.ef, { ios: 'activating' }) });
      log(self, 'er_esim_activating', { system: true });
      window.setTimeout(() => self.setState(x => {
        const e3 = (x.er || {}).ef || {};
        if (e3.stage !== 'method' || e3.ios !== 'activating') return {};
        HOLAFLY_LAB.log(self, 'er_task_completed', { task: 'esim', state: 'installed' });
        HOLAFLY_LAB.log(self, 'er_reminder_set', { auto: true }); // §54: comunicado, nunca uma tela de setup de lembrete
        return { er: Object.assign({}, x.er, { esim: 'installed', reminder: true, ef: { stage: 'success', n: 2 } }) };
      }), 2600);
    };
        // eSIM realista (03-set): ANTES da viagem instala-se + roaming; a troca de linha de dados
    // acontece NA CHEGADA. Holafly lembra. er.arrival liga o modo chegada (cenário arrival-day).
    // PRÉ-VIAGEM (03-set v2): instalar agora · aprender agora · lembrar depois · configurar na chegada.
    // Nenhuma tarefa de Settings é pedida antes de aterrissar, os cartões viram prévia educativa.
    const arrMode = !!er.arrival;
    const dRoamOn = !!(er.esimData || {}).roaming;
    v.erEfDataTitle = arrMode ? 'Finish your setup in Brazil' : 'Finish setup when you arrive';
    v.erEfDataBody = arrMode ? 'Select Holafly for mobile data and turn on data roaming.' : "When you arrive in Brazil, you'll change two quick settings to get connected. Nothing to change on your phone right now, we'll remind you when it's time.";
    v.erEfDataArrival = arrMode; v.erEfDataPre = !arrMode;
    // 04-nov (daily) · 05-nov: two compact steps that mirror the REAL simulated state (er.esimData): To do · In progress · Done.
    // "In progress" = the next step once the other one is really done (progress made), never because an animation played.
    const dLineOn = !!(er.esimData || {}).dataLine;
    const efOneDone = dLineOn !== dRoamOn;
    const efStep = (n, label, done, todoTxt, doneTxt) => {
      const now = !done && efOneDone;
      const k = done ? 'done' : now ? 'now' : 'todo';
      return { n: String(n), label, done, todo: !done, detail: done ? doneTxt : todoTxt, tag: done ? 'Done' : now ? 'In progress' : 'To do',
        cls: 'er-arr-step er-arr-step--' + k, stateCls: 'er-arr-state er-arr-state--' + k };
    };
    v.erEfSettings = arrMode ? [
      efStep(1, 'Mobile data', dLineOn, 'Select Holafly.', 'Holafly selected.'),
      efStep(2, 'Data roaming', dRoamOn, 'Turn it on for your Holafly eSIM.', 'On for your Holafly eSIM.'),
    ] : [];
    // 07-set: educação numa vista única, dois passos, sem cliques (o tutorial de 3 pílulas foi retirado)
    v.erEfArrivalSteps = [
      { n: '1', label: 'Use Holafly for data', detail: 'Settings › ' + dev.pathData[1] + ' › Holafly', icon: 'signal_cellular_alt', visual: 'pick' },
      { n: '2', label: 'Switch roaming on', detail: 'Settings › Holafly › Data Roaming', icon: 'public', visual: 'toggle' },
    ].map(x2 => ({ ...x2, isPick: x2.visual === 'pick', isToggle: x2.visual === 'toggle' }));
    v.erEfRemindLabel = 'Remind me when I arrive';
    v.erEfRemind = () => {
      set(self, { reminder: true, ef: { stage: 'success', n: 2 } });
      log(self, 'er_reminder_set', { date: heroTrip.start });
      self.flashToast('Reminder set for ' + fmtIso(heroTrip.start));
    };
    // «See how setup works» (03-set v2): folha educativa com demo animada em loop, assistir,
    // não fazer. Nada aqui altera esimData/roaming; o Settings interativo é só do arrival day.
    v.erEfTutorial = () => { set(self, { efTut: true, efTutHide: false, efTutStep: 0 }); log(self, 'er_esim_tutorial_opened', {}); };
    v.erEfTutOn = !!er.efTut;
    v.erEfTutRunOn = !!er.efTut && !er.efTutHide;
    v.erEfTutClose = () => { set(self, { efTut: false }); log(self, 'er_esim_tutorial_closed', {}); };
    v.erEfTutReplay = () => {
      set(self, { efTutHide: true, efTutStep: 0 });
      window.setTimeout(() => self.setState(x => (x.er && x.er.efTut ? { er: Object.assign({}, x.er, { efTutHide: false }) } : {})), 90);
      log(self, 'er_esim_tutorial_replayed', {});
    };
    v.erEfTutL1 = dev.pathData[1];
    v.erEfTutL2 = dev.pathData[2];
    // Passos clicáveis (03-set v2): 0 = loop automático · 1..3 fixa a cena (só navegação do
    // tutorial. NUNCA marca configuração real; o Settings interativo segue no arrival day).
    const tutStep = er.efTutStep || 0;
    const tutAuto = tutStep === 0;
    const tutScn = (anim, n) => tutAuto ? 'animation:' + anim + ' 12s linear infinite' : (tutStep === n ? 'opacity:1' : 'opacity:0;pointer-events:none');
    v.erEfTutS1Style = tutAuto ? 'animation:tutS1 12s linear infinite' : 'opacity:0;pointer-events:none';
    v.erEfTutS2Style = tutScn('tutS2', 1);
    v.erEfTutS3Style = tutScn('tutS3', 2);
    v.erEfTutS4Style = tutScn('tutS4', 3);
    v.erEfTutChk1Style = tutAuto ? 'animation:tutChk1 12s linear infinite' : 'opacity:0';
    v.erEfTutChk2Style = tutAuto ? 'animation:tutChk2 12s linear infinite' : 'opacity:1';
    v.erEfTutTrackStyle = tutAuto ? 'animation:tutTrack 12s linear infinite' : 'background:#34c759';
    v.erEfTutKnobStyle = tutAuto ? 'animation:tutKnob 12s linear infinite' : 'left:18px';
    v.erEfTutBars = [0, 0.12, 0.24, 0.36].map(d => tutAuto ? 'animation:tutBar 12s linear ' + d + 's infinite' : 'transform:scaleY(1);opacity:1');
    const tutSeen = er.efTutSeen || {};
    v.erEfTutSteps = [
      { n: 1, label: 'Mobile Data', anim: 'tutI1' },
      { n: 2, label: 'Data Roaming', anim: 'tutI2' },
      { n: 3, label: 'Check connection', anim: 'tutI3' },
    ].map(st => {
      const active = tutStep === st.n;
      return {
        label: st.n + ' · ' + st.label, viewed: !active && !!tutSeen[st.n] && !tutAuto,
        pick: () => { set(self, { efTutStep: st.n, efTutSeen: Object.assign({}, tutSeen, { [st.n]: true }) }); log(self, 'er_esim_tutorial_step', { step: st.n }); },
        pillStyle: 'position:relative;flex:1;min-width:108px;min-height:56px;padding:8px 12px;border-radius:14px;cursor:pointer;overflow:hidden;font-family:var(--font-sans);display:flex;align-items:center;justify-content:center;transition:border-color .15s ease,background .15s ease;' + (active ? 'border:1.5px solid var(--color-magenta-400);background:var(--color-magenta-100)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary)'),
        glowStyle: 'position:absolute;inset:0;background:var(--color-magenta-100);' + (tutAuto ? 'animation:' + st.anim + ' 12s linear infinite' : 'opacity:0'),
        labelStyle: 'position:relative;font-size:var(--text-footnote-mobile);font-weight:700;text-align:center;text-wrap:pretty;line-height:1.3;color:' + (active ? 'var(--color-magenta-500)' : 'var(--text-primary)'),
      };
    });
    // verificação honesta: só passa se dataLine + roaming estiverem mesmo configurados
    const efDataDone = () => {
      self.setState(x => {
        if ((((x.er || {}).ef || {}).stage) !== 'datacheck') return {};
        const d = x.er.esimData || {};
        const arr2 = !!x.er.arrival;
        // Pré-viagem só o roaming é exigível; na chegada a linha de dados também.
        const ok = arr2 ? !!(d.dataLine && d.roaming) : !!d.roaming;
        HOLAFLY_LAB.log(self, ok ? 'er_esim_setup_confirmed' : 'er_esim_setup_incomplete', {});
        return { er: Object.assign({}, x.er, ok ? { esim: arr2 ? 'ready' : x.er.esim, ef: { stage: 'success', n: 2 } } : { ef: { stage: 'data', n: 0, missing: true } }) };
      });
    };
    v.erEfCheckSetup = () => {
      // «I've done this»: o usuário declara a configuração feita fora do app, verifica e segue
      self.setState(x => ({ er: Object.assign({}, x.er, { esimData: { dataLine: !!x.er.arrival || !!(x.er.esimData || {}).dataLine, roaming: true }, ef: { stage: 'datacheck', n: 0 } }) }));
      log(self, 'er_esim_setup_check', { selfReported: true });
      efRun('datacheck', 2, 950, efDataDone);
    };
    // Open Settings → Settings SIMULADO específico do aparelho (nunca só um toast).
    v.erEfOpenSettings = () => {
      const d = er.esimData || {};
      set(self, { ef: { stage: 'settings', scr: 'service', dataLine: !!d.dataLine, roaming: !!d.roaming } });
      log(self, 'er_settings_opened', { simulated: true });
    };
    const efSim = (onEsim && er.ef && er.ef.stage === 'settings') ? er.ef : null;
    v.erEfSettingsOn = !!efSim;
    v.erSimScrService = !!efSim && (efSim.scr || 'service') === 'service';
    v.erSimScrDataLine = !!efSim && efSim.scr === 'dataline';
    v.erSimScrHolafly = !!efSim && efSim.scr === 'holafly';
    const simSet = p => set(self, { ef: Object.assign({}, er.ef, p) });
    v.erSimOpenDataLine = () => simSet({ scr: 'dataline' });
    v.erSimOpenHolafly = () => simSet({ scr: 'holafly' });
    v.erSimBackService = () => simSet({ scr: 'service' });
    v.erSimPickHolafly = () => {
      simSet({ dataLine: true });
      log(self, 'er_sim_dataline_set', {});
      window.setTimeout(() => self.setState(x => (((x.er || {}).ef || {}).stage === 'settings' ? { er: Object.assign({}, x.er, { ef: Object.assign({}, x.er.ef, { scr: 'service' }) }) } : {})), 700);
    };
    v.erSimToggleRoam = () => { const on = !(efSim && efSim.roaming); simSet({ roaming: on }); log(self, 'er_sim_roaming_toggled', { on }); };
    v.erSimDataLineLabel = efSim ? (efSim.dataLine ? 'Holafly' : 'Primary') : '';
    v.erSimDataLineColor = (efSim && efSim.dataLine) ? 'var(--color-magenta-500)' : 'var(--text-secondary)';
    v.erSimDataPending = !!efSim && !efSim.dataLine;
    v.erSimRoamPending = !!efSim && !efSim.roaming;
    v.erSimPrimaryCheck = (efSim && !efSim.dataLine) ? 1 : 0;
    v.erSimHolaflyCheck = (efSim && efSim.dataLine) ? 1 : 0;
    v.erSimRoamTrackStyle = 'position:relative;flex-shrink:0;width:44px;height:26px;border-radius:999px;cursor:pointer;transition:background .25s ease;background:' + ((efSim && efSim.roaming) ? 'var(--color-green-500, #1a9c66)' : 'var(--border-neutral)');
    v.erSimRoamKnobStyle = 'position:absolute;top:2px;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .25s var(--ease-standard, ease);left:' + ((efSim && efSim.roaming) ? '20px' : '2px');
    v.erSimAllDone = !!efSim && !!efSim.roaming && (!er.arrival || !!efSim.dataLine);
    v.erSimTutorial = !!(efSim && efSim.tutorial);
    v.erSimBackApp = () => {
      if (efSim && efSim.tutorial) { set(self, { ef: { stage: 'data', n: 0 } }); log(self, 'er_esim_tutorial_closed', {}); return; }
      const done = !!efSim && !!efSim.dataLine && !!efSim.roaming;
      self.setState(x => {
        const e2 = (x.er || {}).ef || {};
        return { er: Object.assign({}, x.er, { esimData: { dataLine: !!e2.dataLine, roaming: !!e2.roaming }, ef: { stage: 'datacheck', n: 0 } }) };
      });
      log(self, 'er_settings_returned', { complete: done });
      efRun('datacheck', 2, 950, efDataDone);
    };
    v.erEfDataMissing = efStage === 'data' && !!(er.ef || {}).missing;
    v.erEfSkipOn = (!efDirect && gsCur === 'esim' && ['result', 'method', 'noplan'].includes(efStage)) || (!efDirect && gsCur === 'offline' && !er.ogCat && !gsOpReady && (er.og || {}).stage !== 'run');
    v.erGsFooterOn = !gsPhase && ((!efDirect && gsCur === 'entry' && trips.length > 0) || (onEsim && ['result', 'method', 'data', 'success', 'noplan'].includes(efStage)) || (!efDirect && gsCur === 'offline' && !er.ogCat && (er.og || {}).stage !== 'run') || (!efDirect && gsCur === 'ready'));
    v.erEfSkipLabel = (!efDirect && gsCur === 'offline') ? 'Finish later' : efStage === 'noplan' ? 'Do this later' : 'Skip for now';
    v.erEfSuccessNextLabel = planFirst ? (opStepOn ? 'Next: Offline' : 'Next: Ready') : 'Next: trip checks';
    v.erEfFootData = onEsim && efStage === 'data';
    v.erGsReadyFooterOn = !efDirect && gsCur === 'ready';
    v.erOgFooterGen = !efDirect && gsCur === 'offline' && !er.ogCat && !gsOpReady && (er.og || {}).stage !== 'run';
    v.erOgFooterNext = !efDirect && gsCur === 'offline' && !er.ogCat && gsOpReady;
    // CTA final adapta ao contexto (§13): wizard segue o setup; acesso direto volta ao viagem
    v.erEfSuccessNextOn = v.erEfSuccessOn && !efDirect;
    v.erEfSuccessBackOn = v.erEfSuccessOn && efDirect;
    v.erEfOkContinueOn = v.erEfOkOn && !efDirect;
    v.erEfOkBackOn = v.erEfOkOn && efDirect;
    // 05-nov: each row ends on the REAL state (esimData), so a setting that is off never shows a green check
    const efD = er.esimData || {};
    const efChk = arrMode
      ? [['Checking your data line…', 'Holafly carries your data', 'Data line is still Primary', !!efD.dataLine], ['Checking data roaming…', 'Data roaming is on', 'Data roaming is off', !!efD.roaming]]
      : [['Checking data roaming…', 'Data roaming is on', 'Data roaming is off', !!efD.roaming], ['Saving your arrival reminder…', 'Arrival reminder saved', 'Arrival reminder saved', true]];
    v.erEfDataRows = efChk.map((c, i) => {
      const fin = i < efN; const run = i === efN; const ok = c[3];
      return { label: fin ? (ok ? c[1] : c[2]) : c[0],
        icon: fin ? (ok ? 'check_circle' : 'error') : run ? 'progress_activity' : 'radio_button_unchecked',
        iconStyle: run ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : fin ? (ok ? 'color:var(--color-green-500, #1a9c66);animation:labcheckin .4s var(--ease-standard) both' : 'color:var(--color-amber-600)') : 'color:var(--icon-secondary)',
        color: i <= efN ? 'var(--text-primary)' : 'var(--text-secondary)',
        rowStyle: fin && !ok ? 'background:var(--color-amber-100)' : '' };
    });
    const efChkAll = efChk.length; const efChkN = Math.min(efN, efChkAll);
    v.erEfCheckBar = 'stroke-dasharray:289;stroke-dashoffset:' + Math.round(289 * (1 - Math.max(0.08, efChkN / efChkAll))) + (efChkN >= efChkAll && efChk.every(c => c[3]) ? ';stroke:var(--color-green-500, #1a9c66)' : '');
    v.erEfCheckSub = efChkN >= efChkAll ? (efChk.every(c => c[3]) ? 'All set' : 'One setting still needs you') : 'This takes a moment';
    const efArrDone = arrMode || er.esim === 'ready';
    // 04-nov (daily): «eSIM installed» was weak. Same energy as the online moment, different meaning:
    // installed = on the phone, NOT connected (no signal bars, no "online" words). Online only after the real check.
    v.erEfSuccessOnline = efArrDone; v.erEfSuccessInstalled = !efArrDone;
    v.erEfSuccessTitle = efArrDone ? "You're online in Brazil" : 'Your eSIM is installed';
    v.erEfSuccessBody = efArrDone ? 'Your Holafly eSIM is carrying your data. Enjoy Rio de Janeiro.' : "It's on your phone and ready for Brazil. It switches on when you land, not before.";
    v.erEfSuccessKicker = 'Ready for ' + ((heroTrip && heroTrip.destination) || 'Brazil');
    // 09-set: o iOS diz «Activate» na folha do sistema, antecipar a palavra evita o susto. Android: comportamento NÃO confirmado, sem nota (pergunta aberta).
    v.erEfActivateNoteOn = s.labDevice !== 'android';
    v.erEfActivateNote = "Your iPhone may say 'Activate'. That's expected. Your plan won't start yet."; // INSTALLED ≠ ACTIVATED (04-set)
    v.erEfReminderCardOn = !efArrDone; // §3: o lembrete JÁ existe neste cenário, sempre confirmado no pré-viagem
    v.erEfArrivalCardOn = !efArrDone;
    v.erEfArrivalDoneOn = efArrDone;
    v.erEfReminderDate = fmtIso(heroTrip.start);
    v.erEfFinal = (efArrDone ? [
      { label: 'eSIM installed' }, { label: 'Holafly selected for mobile data' }, { label: 'Data roaming enabled' }, { label: 'Connected in Brazil' },
    ] : [
      { label: 'eSIM installed' }, { label: 'Plan starts when you switch roaming on in Brazil', pending: true },
      er.reminder ? { label: "We'll nudge you on " + fmtIso(heroTrip.start) } : { label: "We'll nudge you when you land", pending: true },
    ]).map(x2 => ({ ...x2, icon: x2.pending ? 'notifications_active' : 'check_circle', iconStyle: x2.pending ? 'color:var(--color-magenta-500)' : 'color:var(--color-green-500, #1a9c66)' }));
    // estado 'ok' (eSIM já instalado/ativo antes do estágio): mantém a leitura honesta
    v.erGsConnTitle = er.esim === 'ready' ? "You're already online" : er.reusable ? 'Your Holafly eSIM is already installed.' : 'Your eSIM is installed';
    v.erGsConnBody = er.esim === 'ready' ? 'Holafly is already carrying your data. Nothing to do here.' : er.reusable ? "You're one step closer. We'll help you switch on your data when you arrive." : "Turn on roaming when you arrive. We'll remind you.";
    const gsGoHub = tab => {
      const patch = { view: 'hub', hubTab: tab, gs: Object.assign({}, gs, { ret: 'guided' }) };
      set(self, patch);
      log(self, 'er_section_opened', { section: tab, from: 'guided' });
    };
    // entry: contexto primeiro, lista completa na página dedicada
    // e-Visa fora da lista primária (03-set): processo oficial externo é secundário, vive em «View all requirements»
    // ENTRY v8 (03-set, stakeholders): sem passaporte aqui. Nationality (guia de visto INLINE, simulado) · Flight (nº apenas) · Vacina · Seguro
    const VISA_RULES = { 'India': true, 'United States': false, 'Panama': false, 'Spain': false, 'Portugal': false, 'Brazil': false, 'Argentina': false, 'Germany': false, 'France': false, 'Italy': false, 'United Kingdom': false, 'Mexico': false, 'Colombia': false, 'Chile': false, 'Canada': false, 'Australia': true, 'China': true, 'Japan': false, 'Netherlands': false, 'Ireland': false };
    const natSel = er.nationality || '';
    const flightNo = er.entryFlight || '';
    const healthDone = er.docs.vaccination === 'added' || er.docs.health === 'added' || !!er.healthDone;
    const impAny = !!er.impBulk;
    v.erImpFromPrepareOn = false; // 06-out: «Fill from documents» retirado (antes: utilidade persistente em Offline)
    v.erImpFromEntryOn = false;   // 06-out: idem em Trip checks
    // 07-set: depois de importar, o upload continua disponível como ação SECUNDÁRIA (mesma máquina, volta ao passo de origem)
    v.erImpMoreOn = false; // absorvido pela ação persistente
    v.erImpMoreEntry = () => {};
    v.erImpMoreEssentials = () => {};
    // Copy do picker por contexto: em Prepare preenche/atualiza dados; em Essentials guarda ficheiros com a viagem
    const impFromEss = gs.impRet === 'offline';
    v.erImpPickTitle = impFromEss ? 'Save your documents offline' : 'Let your documents do the typing';
    v.erImpPickSub = impFromEss ? 'Upload files and we keep them with your trip.' : "Upload files and we'll fill in what we can.";
    v.erImpDoneCta = impFromEss ? 'Back to Offline' : 'Continue';
    // PREPARE v10 (07-set, feedback de teste): input → outcome. Cada linha diz o que o viajante GANHA e, uma vez
    // preenchida, devolve a resposta útil inline (visto · voo em horário · saúde · segurança). Sem uploads aqui.
    // 09-set v2: «visto» ≠ «confirmado». O resultado verde só aparece depois de «Got it» (healthOk/securityOk), na MESMA tela.
    const healthSeen = !!er.healthOk || healthDone;
    const securitySeen = !!er.securityOk;
    const insAdded = er.docs.insurance === 'added';
    const powerSeen = !!er.powerOk;
    // tomadas de casa por nacionalidade (IEC World Plugs). Brasil = tipo N (aceita também o tipo C de 2 pinos)
    const PLUG_HOME = { 'Spain': 'CF', 'France': 'CE', 'Germany': 'CF', 'Italy': 'CFL', 'Portugal': 'CF', 'Netherlands': 'CF', 'United Kingdom': 'G', 'Ireland': 'G', 'United States': 'AB', 'Canada': 'AB', 'Mexico': 'AB', 'Colombia': 'AB', 'Panama': 'AB', 'Argentina': 'CI', 'Chile': 'CL', 'Australia': 'I', 'China': 'ACI', 'Japan': 'AB', 'India': 'CD', 'Brazil': 'N' };
    const plugHome = PLUG_HOME[natSel] || '';
    const powerFits = !plugHome ? null : /[CN]/.test(plugHome);
    const volt120 = /A|B/.test(plugHome) && !/C/.test(plugHome);
    const insProvider = (((DOC_FIELDS.insurance || []).find(p => /provider|insurer|company/i.test(p[0])) || [])[1]) || '';
    v.erGsRowsA = [
      { icon: 'public', label: 'Nationality', required: true, done: !!natSel,
        imported: !!impSrc.nationality, detail: natSel ? (natSel + ' passport') : 'See if you need a visa',
        statusLabel: natSel ? (VISA_RULES[natSel] ? 'Visa needed' : 'No visa') : '', statusTone: VISA_RULES[natSel] ? 'info' : 'success',
        go: () => set(self, { entrySheet: 'nationality', natQ: '' }) },
    ];
    v.erGsRowsB = [
      { icon: 'travel', label: 'Flight', required: !planFirst, done: !!flightNo,
        imported: !!impSrc.flight, detail: flightNo ? (flightNo + ' · Paris → Rio · ' + fmtIso(heroTrip.start)) : (planFirst ? 'Add it when you book, for arrival alerts' : 'Get delay and gate alerts'),
        statusLabel: flightNo ? 'On time' : (planFirst ? 'Optional' : ''), statusTone: flightNo ? 'success' : 'info',
        go: () => set(self, { entrySheet: 'flight', esDraft: { fno: flightNo } }) },
    ];
    v.erGsRowsC = [
      { icon: 'health_and_safety', label: 'Travel Health', done: healthSeen,
        detail: healthSeen ? 'Health requirements' : 'Vaccines and health tips',
        statusLabel: healthSeen ? 'Checked' : (natSel ? 'Ready to read' : ''), statusTone: healthSeen ? 'success' : 'info',
        resultOn: healthSeen, resultIcon: 'health_and_safety', resultTitle: 'Health check complete', resultPoints: ['No required vaccines', 'Mosquito protection recommended'],
        go: () => { set(self, { entrySheet: 'health', healthSeen: true }); log(self, 'er_health_opened', {}); } },
      { icon: 'shield', label: 'Travel Security', done: securitySeen,
        detail: securitySeen ? 'Safety advisories' : 'Current safety advisories',
        statusLabel: securitySeen ? 'All clear' : 'Ready to read', statusTone: securitySeen ? 'success' : 'info',
        resultOn: securitySeen, resultIcon: 'shield', resultTitle: 'No major advisories', resultPoints: ['No current safety alerts', 'We alert you if anything changes'],
        go: () => { set(self, { entrySheet: 'security', securitySeen: true }); log(self, 'er_security_opened', {}); } },
      // 07-out · POWER & CHARGING: tomada, voltagem e adaptador conforme o país de origem; o essencial fica também no Offline
      { icon: 'power', label: 'Power & charging', done: powerSeen,
        detail: powerSeen ? 'Plugs, voltage and adapters' : 'Will my charger work?',
        statusLabel: powerSeen ? 'Checked' : 'Ready to read', statusTone: powerSeen ? 'success' : 'info',
        resultOn: powerSeen, resultIcon: 'power', resultTitle: powerFits === false ? 'Pack a Type N adapter' : 'Your chargers will work', resultPoints: ['Type N sockets · 127 V in Rio', powerFits === true ? 'Your 2-pin plugs fit' : powerFits === false ? 'Your plugs need an adapter' : 'Add your nationality for adapter advice'],
        go: () => { set(self, { entrySheet: 'power' }); log(self, 'er_power_opened', {}); } },
      { icon: 'verified_user', label: 'Travel Insurance', done: insAdded, imported: !!impSrc.insurance || er.insSrc === 'upload',
        detail: insAdded ? 'Policy added' : 'Recommended for extra protection',
        statusLabel: insAdded ? 'Added' : 'Recommended', statusTone: insAdded ? 'success' : 'info',
        resultOn: insAdded, resultIcon: 'verified_user', resultTitle: 'Insurance added', resultPoints: [insProvider ? insProvider + ' policy saved' : 'Policy saved', 'Saved to your Offline Pack'],
        go: () => { set(self, { entrySheet: 'insurance', insUp: '' }); log(self, 'er_insurance_info_opened', {}); } },
    ];
    const mkRow = r => ({ ...r, pending: !r.done, hasTag: !!r.statusLabel, hiStyle: (impHiOn && r.imported) ? hiStyle : '', resultOn: !!r.resultOn, resultLine: (r.resultPoints || []).slice(0, 2).join(' · ') });
    v.erGsRowsA = v.erGsRowsA.map(mkRow); v.erGsRowsB = v.erGsRowsB.map(mkRow); v.erGsRowsC = v.erGsRowsC.map(mkRow);
    v.erGsEntryRows = [...v.erGsRowsA, ...v.erGsRowsB, ...v.erGsRowsC];
    // Voo INLINE (07-set): «Your flight is on time», o dado devolve algo, não só «Saved»
    v.erGsFlightOn = !!flightNo;
    v.erGsFlightTitle = flightNo + ' is on time';
    v.erGsFlightBody = 'Lands ' + fmtIso(heroTrip.start) + ' at ' + FX().arrival.time + '. We alert you to any change.';
    // Visa INLINE (§7): resultado por nacionalidade + acesso à FONTE OFICIAL. Holafly nunca finge ser a autoridade
    const visaKnown = VISA_RULES[natSel] !== undefined;
    v.erGsVisaOn = !!natSel && visaKnown;
    v.erGsVisaTitle = VISA_RULES[natSel] ? 'Visa needed for Brazil' : 'No visa needed for Brazil';
    v.erGsVisaBody = VISA_RULES[natSel] ? 'Apply before you fly.' : 'Short stays are visa-free.';
    v.erGsVisaBg = VISA_RULES[natSel] ? 'var(--color-baby-blue-100, #eef6fc)' : 'var(--color-green-100, #e2f6ec)';
    v.erGsVisaColor = VISA_RULES[natSel] ? 'var(--text-primary)' : 'var(--color-green-500, #1a9c66)';
    v.erGsVisaIcon = VISA_RULES[natSel] ? 'info' : 'check_circle';
    v.erGsVisaOfficial = () => { log(self, 'er_visa_official_opened', { nationality: natSel }); self.flashToast('Official entry requirements, opens gov.br outside Holafly'); };
    // Nacionalidade com busca (04-set): digitar filtra; nada de seletor pesado
    const natQ = String(er.natQ || '').trim().toLowerCase();
    const NAT_LIST = Object.keys(VISA_RULES).sort();
    v.erGsNatQ = er.natQ || '';
    v.erGsSetNatQ = e => set(self, { natQ: e.target.value });
    v.erGsNatOpts = NAT_LIST.filter(n => !natQ || n.toLowerCase().includes(natQ)).map(n => ({
      label: n, checkOpacity: er.nationality === n ? 1 : 0,
      rowStyle: 'width:100%;min-height:48px;padding:8px 12px;border:none;border-radius:12px;cursor:pointer;display:flex;align-items:center;gap:10px;font-family:var(--font-sans);font-size:var(--text-subhead-mobile);text-align:left;background:' + (er.nationality === n ? 'var(--color-magenta-100)' : 'transparent'),
      pick: () => { const src2 = Object.assign({}, impSrc); delete src2.nationality; set(self, { nationality: n, entrySheet: '', natQ: '', impSrc: src2, ec: Object.assign({}, er.ec, { nationality: n }) }); log(self, 'er_nationality_saved', { nationality: n }); self.flashToast(VISA_RULES[n] ? 'Visa needed, see the details' : 'No visa needed for Brazil'); },
    }));
    v.erGsNatEmpty = v.erGsNatOpts.length === 0;
    // TRAVEL HEALTH (07-set): só informação, recomendações, nunca exigências; o documento de saúde vive em Essentials
    v.erGsSheetHealth = (er.entrySheet || '') === 'health';
    v.erGsHealthNat = natSel || 'your';
    v.erGsHealthInfo = [
      { icon: 'check_circle', label: 'No required vaccines', detail: 'Official guidance for ' + (natSel || 'your') + ' passports', tone: 'success' },
      { icon: 'vaccines', label: 'Yellow fever may be recommended', detail: 'Some regions only. Check the official guidance', tone: 'info' },
      { icon: 'bug_report', label: 'Mosquito protection recommended', detail: 'Repellent and covered skin help against dengue', tone: 'info' },
    ].map(h => ({ ...h, iconBg: h.tone === 'success' ? 'var(--color-green-100, #e2f6ec)' : 'var(--color-baby-blue-100, #eef6fc)', iconColor: h.tone === 'success' ? 'var(--color-green-500, #1a9c66)' : 'var(--text-primary)' }));
    // TRAVEL SECURITY (07-set): categoria própria, riscos não sanitários; sem aviso = estado positivo, nunca vazio
    v.erGsSheetSecurity = (er.entrySheet || '') === 'security';
    v.erGsSecurityInfo = [
      { icon: 'check_circle', label: 'No major advisories', detail: 'Nothing flagged in the official advice we follow', tone: 'success' },
      { icon: 'sunny', label: 'No weather alerts for your dates', detail: 'We alert you if one is issued', tone: 'success' },
      { icon: 'tips_and_updates', label: 'Usual city precautions', detail: 'Keep valuables discreet, use licensed transport', tone: 'info' },
    ].map(h => ({ ...h, iconBg: h.tone === 'success' ? 'var(--color-green-100, #e2f6ec)' : 'var(--color-baby-blue-100, #eef6fc)', iconColor: h.tone === 'success' ? 'var(--color-green-500, #1a9c66)' : 'var(--text-primary)' }));
    v.erGsSheetPower = (er.entrySheet || '') === 'power';
    // nó partido (como Health): texto estático + {{ erGsPowerNat }}, para que o dicionário ES case
    v.erGsPowerNatOn = !!natSel; v.erGsPowerNatOff = !natSel;
    v.erGsPowerNat = natSel;
    v.erGsPowerInfo = [
      { icon: 'power', label: 'Plug type N', detail: 'Three-pin sockets that also take two-pin Type C plugs', tone: 'info' },
      { icon: 'bolt', label: '127 V · 60 Hz in Rio de Janeiro', detail: 'Some cities, like Brasília and Recife, use 220 V', tone: 'info' },
      powerFits === true
        ? { icon: 'check_circle', label: plugHome === 'N' ? 'Same plugs as home' : 'Your 2-pin plugs fit', detail: plugHome === 'N' ? 'No adapter needed' : (/F|E|L|I|D/.test(plugHome) ? 'Round or grounded plugs need a Type N adapter' : 'No adapter needed for most chargers'), tone: 'success' }
        : powerFits === false
          ? { icon: 'travel_luggage_and_bags', label: 'Pack a Type N adapter', detail: 'Your home plugs (Type ' + plugHome.split('').join('/') + ') do not fit Brazilian sockets', tone: 'info' }
          : { icon: 'help', label: 'Adapter: depends on where you are from', detail: 'Add your nationality and we tell you', tone: 'info' },
      { icon: 'battery_charging_full', label: 'Will my charger work?', detail: volt120 ? 'Yes. Rio runs on 127 V, close to what you use at home' : 'Yes. Phone and laptop chargers handle 100–240 V. Check hair dryers and straighteners first', tone: 'success' },
    ].map(h => ({ ...h, iconBg: h.tone === 'success' ? 'var(--color-green-100, #e2f6ec)' : 'var(--color-baby-blue-100, #eef6fc)', iconColor: h.tone === 'success' ? 'var(--color-green-500, #1a9c66)' : 'var(--text-primary)' }));
    v.erGsPowerGotIt = () => { set(self, { entrySheet: '', powerOk: true }); log(self, 'er_power_confirmed', { nationality: natSel }); };
    v.erGsSecurityOfficial = () => { log(self, 'er_security_official_opened', {}); self.flashToast('Official travel advice, opens outside Holafly'); };
    // TRAVEL INSURANCE (07-set): em Prepare é RECOMENDAÇÃO, o documento guarda-se em Essentials
    v.erGsSheetIns = (er.entrySheet || '') === 'insurance';
    v.erGsInsCovered = er.docs.insurance === 'added';
    v.erGsInsWhy = [
      { icon: 'local_hospital', text: 'Medical costs abroad' },
      { icon: 'flight_takeoff', text: 'Cancellations and long delays' },
      { icon: 'luggage', text: 'Lost or delayed luggage' },
    ];
    v.erGsInsPlans = () => { log(self, 'er_insurance_plans_opened', { from: 'trip-checks' }); self.flashToast('Travel insurance plans, opens Holafly insurance'); };
    v.erGsInsToOffline = () => { set(self, { entrySheet: '', ogOpen: Object.assign({}, er.ogOpen || { trip: true }, { docs: true }), gs: Object.assign({}, gs, { on: true, started: true, step: 'offline', ret: '' }) }); log(self, 'er_insurance_to_essentials', { from: 'prepare' }); self.flashToast('Save your policy under Your documents'); };
    v.erGsInsToEssentials = v.erGsInsToOffline;
    v.erGsHealthDone = healthDone;
    v.erGsHealthGotIt = () => { set(self, { entrySheet: '', healthOk: true }); log(self, 'er_health_confirmed', {}); };
    v.erGsSecurityGotIt = () => { set(self, { entrySheet: '', securityOk: true }); log(self, 'er_security_confirmed', {}); };
    // TRAVEL INSURANCE · «Add my policy» dentro da MESMA folha (09-set v2): pick → reading → saved → volta ao Trip checks. Nunca navega ao Offline.
    const insUp = er.insUp || '';
    v.erGsInsUpPick = insUp === 'pick'; v.erGsInsUpReading = insUp === 'reading'; v.erGsInsUpDone = insUp === 'done';
    v.erGsInsIntro = !insUp && !insAdded;
    v.erGsInsAddOpen = () => { set(self, { insUp: 'pick' }); log(self, 'er_insurance_add_opened', { from: 'trip-checks' }); };
    v.erGsInsAddBack = () => set(self, { insUp: '' });
    const insRun = name => {
      set(self, { insUp: 'reading' });
      log(self, 'er_insurance_policy_uploaded', { name: name || 'sample' });
      window.setTimeout(() => self.setState(x => {
        const e2 = x.er || {}; if (e2.insUp !== 'reading') return {};
        const docs = Object.assign({}, e2.docs, { insurance: 'added' }); const docData = Object.assign({}, e2.docData, { insurance: (DOC_FIELDS.insurance || []).map(p => ({ label: p[0], value: p[1] })) });
        window.setTimeout(() => self.setState(y => ((y.er || {}).insUp === 'done' ? { er: Object.assign({}, y.er, { insUp: '', entrySheet: '', impHi: Date.now() }) } : {})), 1300);
        HOLAFLY_LAB.log(self, 'er_insurance_policy_added', { from: 'trip-checks' });
        return { er: Object.assign({}, e2, { docs, docData, insUp: 'done', insSrc: 'upload' }) };
      }), 1400);
    };
    v.erGsInsSample = () => insRun('travel_insurance.pdf');
    v.erGsInsFile = e => { const file = e.target.files && e.target.files[0]; if (!file) return; e.target.value = ''; insRun(file.name); };
    v.erGsInsView = () => { set(self, { entrySheet: '', docPreview: 'insurance' }); };
    v.erGsInsProvider = insProvider;
    v.erGsInsIntroOff = !insUp; // estado «coberto» só quando não há upload em curso
    v.erGsHealthCamera = () => { set(self, { entrySheet: '', docCapture: 'vaccination', docStage: 'camera', docFailed: false }); log(self, 'er_doc_add', { doc: 'health', via: 'camera' }); };
    v.erGsHealthFile = e => {
      const file = e.target.files && e.target.files[0]; if (!file) return; e.target.value = '';
      set(self, { entrySheet: '', docCapture: 'vaccination', docStage: 'processing' });
      log(self, 'er_doc_add', { doc: 'health', via: 'file', name: file.name });
      window.setTimeout(() => self.setState(x => ({ er: Object.assign({}, x.er, { docStage: 'review', docReview: { k: 'vaccination', fields: (DOC_FIELDS.vaccination || []).map(p => ({ label: p[0], value: p[1] })) } }) })), 1800);
    };
    v.erGsHealthView = () => set(self, { entrySheet: '', docPreview: er.docs.vaccination === 'added' ? 'vaccination' : 'health' });
    v.erGsHealthOfficial = () => { log(self, 'er_health_official_opened', {}); self.flashToast('Official health guidance, opens outside Holafly'); };
    v.erGsSeeEntry = () => gsGoHub('entry');
    // ---- ENTRY · refino visual (02-set): «We filled in what we know», linhas editáveis + folhas contextuais ----
    const esKey = (er.trips || [])[0] || 'brazil';
    const esd = er.esDraft || {};
    const openSheetE = (k, extra) => set(self, Object.assign({ entrySheet: k }, extra || {}));
    v.erGsKnownRows = [
      { label: 'Destination', value: heroTrip.destination + ' · ' + heroTrip.city, sub: 'From your Holafly plan', kind: 'edit', go: () => openSheetE('destination') },
      { label: 'Dates', value: v.erTripDatesLabel, sub: tripDays + '-day trip', kind: 'edit', go: () => openSheetE('dates', { esDraft: { start: heroTrip.start, end: heroTrip.end } }) },
      { label: 'Phone', value: 'iPhone 15 Pro', sub: 'This device, detected automatically', kind: 'chev', go: () => openSheetE('phone') },
    ].map(r => ({ ...r, isEdit: r.kind === 'edit', isAdd: r.kind === 'add', isChev: r.kind === 'chev' }));
    const esSheet = er.entrySheet || '';
    v.erGsSheetOn = !!esSheet;
    v.erGsSheetDates = esSheet === 'dates'; v.erGsSheetNat = esSheet === 'nationality'; v.erGsSheetDest = esSheet === 'destination'; v.erGsSheetPhone = esSheet === 'phone';
    v.erGsSheetFlight = esSheet === 'flight';
    v.erGsFlightNo = esd.fno || '';
    v.erGsSetFlightNo = e => set(self, { esDraft: Object.assign({}, esd, { fno: e.target.value.toUpperCase() }) });
    v.erGsFlightDisabled = !String(esd.fno || '').trim();
    v.erGsFlightSave = () => {
      const fno = String(esd.fno || '').trim().toUpperCase();
      if (!fno) return;
      set(self, { entryFlight: fno, entrySheet: '', esDraft: null });
      log(self, 'er_flight_saved', { flight: fno, from: 'entry' });
      self.flashToast('Tracking ' + fno + '. We\'ll alert you to changes');
    };
    v.erGsSheetTitle = ({ dates: 'Travel dates', nationality: 'Nationality', flight: 'Your flight', destination: 'Destination', phone: 'Your phone', stay: 'Your stay', health: 'Travel Health', security: 'Travel Security', power: 'Power & charging', insurance: 'Travel Insurance' })[esSheet] || '';
    v.erGsSheetStay = esSheet === 'stay';
    v.erGsStayHotelV = esd.hotel || ''; v.erGsStayAddressV = esd.address || ''; v.erGsStayCheckinV = esd.checkin || ''; v.erGsStayCheckoutV = esd.checkout || '';
    v.erGsSetStayHotel = e => set(self, { esDraft: Object.assign({}, esd, { hotel: e.target.value }) });
    v.erGsSetStayAddress = e => set(self, { esDraft: Object.assign({}, esd, { address: e.target.value }) });
    v.erGsSetStayCheckin = e => set(self, { esDraft: Object.assign({}, esd, { checkin: e.target.value }) });
    v.erGsSetStayCheckout = e => set(self, { esDraft: Object.assign({}, esd, { checkout: e.target.value }) });
    // STAY · upload da reserva (04-set): extração simulada (hotel · endereço · check-in · check-out); manual continua disponível
    v.erGsStayImporting = !!esd.importing;
    v.erGsStayFromBooking = esd.src === 'booking' && !esd.importing;
    v.erGsStayReview = !!impReview.stay && esSheet === 'stay';
    const stayImport = name => {
      set(self, { esDraft: Object.assign({}, esd, { importing: true }) });
      log(self, 'op_stay_booking_uploaded', { name: name || 'sample' });
      window.setTimeout(() => self.setState(x => (x.er && x.er.entrySheet === 'stay' ? { er: Object.assign({}, x.er, { esDraft: Object.assign({}, x.er.esDraft, { importing: false, src: 'booking', hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', checkout: '2026-09-21' }) }) } : {})), 1500);
    };
    v.erGsStayUpload = e => { const file = e.target.files && e.target.files[0]; if (!file) return; e.target.value = ''; stayImport(file.name); };
    v.erGsStaySample = () => stayImport('Booking.com confirmation.pdf');
    v.erGsStayDisabled = !(String(esd.hotel || '').trim() && String(esd.address || '').trim()) || !!esd.importing;
    v.erGsStaySave = () => {
      if (v.erGsStayDisabled) return;
      const key2 = ((er.trips || [])[0] === 'portugal') ? 'portugal' : 'brazil';
      self.setState(x => {
        const o = Object.assign({ packs: {} }, x.op);
        o.packs = Object.assign({}, o.packs, { [key2]: Object.assign({}, (o.packs || {})[key2], { stay: { hotel: esd.hotel, address: esd.address, checkin: esd.checkin || '', checkout: esd.checkout || '', src: esd.src || '' } }) });
        const rev = Object.assign({}, x.er.impReview); delete rev.stay;
        return { op: o, er: Object.assign({}, x.er, { entrySheet: '', esDraft: null, impReview: rev }) };
      });
      log(self, 'op_stay_saved', { from: 'wizard', src: esd.src || 'manual' });
      self.flashToast('Stay saved. Works offline');
    };
    v.erGsSheetClose = () => set(self, { entrySheet: '', esDraft: null });
    v.erGsDraftStart = esd.start || ''; v.erGsDraftEnd = esd.end || '';
    v.erGsSetDraftStart = e => set(self, { esDraft: Object.assign({}, esd, { start: e.target.value }) });
    v.erGsSetDraftEnd = e => set(self, { esDraft: Object.assign({}, esd, { end: e.target.value }) });
    const esDatesOk = !!(esd.start && esd.end && esd.start <= esd.end);
    v.erGsDatesDisabled = !esDatesOk;
    v.erGsDatesSave = () => {
      if (!esDatesOk) return;
      const te = Object.assign({}, er.tripEdits); te[esKey] = { start: esd.start, end: esd.end };
      set(self, { tripEdits: te, entrySheet: '', esDraft: null });
      log(self, 'er_trip_dates_updated', { trip: esKey });
      self.flashToast('Trip dates updated');
    };
    v.erGsEntryReqPhase = gsCur === 'entry' && trips.length > 0 && !gsPhase;
    v.erGsEntryCta = entryOkG ? (planFirst ? 'Next: connectivity' : (opStepOn ? 'Next: save for offline' : 'Next: Ready')) : 'Continue';
    const gsReqPending = v.erGsEntryRows.filter(r => r.required && r.pending).length;
    v.erGsReqSub = gsReqPending ? gsReqPending + ' to go' : 'All checked';
    v.erGsEntryTitle = impAny ? 'Your documents filled most of it' : 'Get your trip checked';
    v.erGsEntrySub = impAny ? 'Check what we found. The rest can wait.' : planFirst ? 'Start with your nationality. Add your flight once you book it.' : "We'll check entry rules and organize what you'll need.";
    // READY · serviços (02-set v2 · 04-nov): NATIVO só o seguro (estado compartilhado com Documents).
    // 04-nov (daily): airport transport NÃO é serviço Holafly, saiu. Ofertas EXTERNAS, rotuladas como externas:
    // lounge (oferta já existente no Lab), VPN e AirHelp (benefícios que o app de produção já mostra, mesmos textos).
    // Nunca booking, checkout ou disponibilidade fingidos: o toque só registra e avisa que abre fora do Holafly.
    v.erGsNative = [
      { icon: 'verified_user', label: 'Travel insurance', done: er.docs.insurance === 'added',
        statusLabel: er.docs.insurance === 'added' ? 'Covered' : er.insSkipped ? 'Skipped' : 'Recommended', statusTone: er.docs.insurance === 'added' ? 'success' : 'info',
        detail: er.docs.insurance === 'added' ? 'Covers your trip dates · tap to view' : 'Protect your trip', go: () => gsGoHub('documents') },
    ].map(x => ({ ...x, pending: !x.done }));
    const BEN = (window.HF && HF.helpers && HF.helpers.BENEFITS) || {};
    // 05-nov: the rail scrolls natively with touch and trackpads; with a mouse it is dragged. A drag never opens an offer.
    v.erOffDown = e => { if (!e || e.pointerType !== 'mouse' || e.button !== 0) return; const r = e.currentTarget; self._erOff = { r, x: e.clientX, s: r.scrollLeft, moved: false }; };
    v.erOffMove = e => { const d = self._erOff; if (!d || !e) return; const zf = (d.r.getBoundingClientRect().width / (d.r.offsetWidth || 1)) || 1; const dx = (e.clientX - d.x) / zf; if (!d.moved && Math.abs(dx) > 5) { d.moved = true; d.r.classList.add('er-offers__rail--drag'); } if (d.moved) { d.r.scrollLeft = d.s - dx; e.preventDefault(); } };
    v.erOffUp = () => { const d = self._erOff; if (!d) return; self._erOff = null; d.r.classList.remove('er-offers__rail--drag'); if (d.moved) self._erOffMovedAt = Date.now(); };
    const offer = (k, o) => ({ ...o, hasLogo: !!o.logo, noLogo: !o.logo, cta: 'View offer',
      go: () => { if (self._erOffMovedAt && Date.now() - self._erOffMovedAt < 350) return; log(self, 'er_service_offer_viewed', { service: k }); self.flashToast('Partner offer, opens outside Holafly'); } });
    v.erGsOffers = [
      offer('lounge', { label: 'Airport lounge', provider: 'DragonPass', detail: 'Relax before your flight', badge: '32% off',
        markText: 'D', markStyle: 'font-size:38px;font-weight:800;color:#e63946;font-family:var(--font-display, var(--font-sans));line-height:1', tile: 'linear-gradient(140deg,#FFE0E2 0%,#FFF3E8 100%)' }),
      offer('vpn', { label: 'VPN', provider: 'Partner', detail: 'Safer browsing on public Wi-Fi', badge: (BEN.vpn && BEN.vpn.label) ? '3 months for ' + ((BEN.vpn.tag || '').replace(' EUR', '')) : '',
        logo: (BEN.vpn && BEN.vpn.logo) || '', tile: 'linear-gradient(140deg,#ECE4FF 0%,#E2F3FF 100%)' }),
      offer('airhelp', { label: 'Flight claims', provider: 'AirHelp', detail: 'Help if your flight is delayed or cancelled', badge: (BEN.airhelp && BEN.airhelp.tag) || '',
        logo: (BEN.airhelp && BEN.airhelp.logo) || '', tile: 'linear-gradient(140deg,#E2EBFF 0%,#FFE4EA 100%)' }),
    ].map((o, i) => ({ ...o, hasBadge: !!o.badge, cardStyle: '--i:' + i + ';--tile:' + o.tile }));
    // módulos do dashboard Ready, interativos, mesmo estado do hub (nada é read-only)
    // 07-out: Connectivity honesta por estado (sem eSIM · comprada · instalada · ativa); a ordem dos módulos segue a do stepper
    const rmConn = !owned
      ? { kicker: 'Connectivity', icon: 'sim_card', label: 'No eSIM yet', detail: 'Stay connected in Brazil · see Holafly plans', go: () => gsEnter('esim') }
      : !esimOkG
        ? { kicker: 'Connectivity', icon: 'sim_card', label: 'eSIM not installed yet', detail: 'Install it on Wi-Fi before you fly', go: () => gsEnter('esim') }
        : { kicker: 'Connectivity', icon: 'sim_card', label: er.esim === 'ready' ? 'Connected with Holafly' : 'eSIM installed', detail: er.esim === 'ready' ? 'Your Holafly eSIM carries your data' : (er.reminder ? "We'll remind you when you land" + (heroTrip && heroTrip.start ? ' · ' + fmtIso(heroTrip.start) : '') : 'Turn on roaming when you arrive'), go: () => gsSet({ step: 'esim' }) };
    const rmEntry = { kicker: 'Trip checks', icon: 'flight_land', label: 'Entry requirements checked', detail: (VISA_RULES[natSel] === false ? 'No visa required' : 'Visa rules checked') + (flightNo ? ' · ' + flightNo + ' tracked' : ''), go: () => gsSet({ step: 'entry' }) };
    rmConn.done = owned && esimOkG; rmEntry.done = true;
    v.erGsReadyModules = [
      ...(planFirst ? [rmEntry, rmConn] : [rmConn, rmEntry]).map((m, i) => ({ ...m, n: String(i + 1) })),
      ...(!opStepOn ? [] : [gsOpReady
        ? { n: '3', kicker: 'Offline', icon: 'offline_pin', label: 'Available offline', detail: (v.erOgSavedCount || 0) + ' items saved', go: v.erOpOpen, done: true }
        : { n: '3', kicker: 'Offline', icon: 'offline_pin', label: 'Not saved offline', detail: 'Add it anytime', go: () => gsEnter('offline'), done: false, optional: true }]),
    ].map(m => ({ ...m, previewOn: false, preview: null,
      markIcon: m.done ? 'check' : m.icon, state: m.done ? 'Done' : (m.optional ? 'Optional' : 'To do'),
      markStyle: 'width:32px;height:32px;border-radius:999px;display:flex;align-items:center;justify-content:center;flex-shrink:0;' + (m.done ? 'background:var(--color-green-500, #1a9c66);animation:labcheckin .45s var(--ease-standard) both' : 'background:var(--bg-secondary)'),
      markColor: m.done ? '#fff' : 'var(--icon-secondary)', stateColor: m.done ? 'var(--color-green-600, #12784e)' : 'var(--text-secondary)' }));
    // 07-out · LEMBRETE DE CHEGADA com destaque no Ready: o valor que evita roaming da operadora
    v.erGsReminderOn = owned && esimOkG && er.esim !== 'ready' && !er.arrival && !rd.ready; // 04-nov: when all ready, the Connectivity stage says it once
    v.erGsReminderSub = er.reminder ? ('Set for ' + fmtIso(heroTrip.start) + ' · ' + FX().arrival.time + ' landing in Rio') : 'We set it when your eSIM is installed';
    // OFFLINE (02-set): gestão NUMA tela. Holafly já tem quase tudo; rever · editar · GERAR. Nunca outro wizard.
    const ogSt = er.og || {};
    const opStay = opPack.stay || null;
    v.erGsOpReady = gsOpReady;
    v.erOgRunning = ogSt.stage === 'run';
    v.erGsOfflineMain = !gsOpReady && ogSt.stage !== 'run';
    v.erOgTripValue = (v.erTrip || {}).destination + ' · ' + (v.erTrip || {}).city;
    v.erOgTripSub = v.erTripDatesLabel + ' · ' + tripDays + '-day trip';
    v.erOgEditTrip = () => set(self, { entrySheet: 'dates', esDraft: { start: heroTrip.start, end: heroTrip.end } });
    v.erOgStayOn = !!opStay; v.erOgStayMissing = !opStay;
    v.erOgStayHotel = opStay ? opStay.hotel : '';
    v.erOgStaySub = opStay ? (opStay.address + (opStay.checkin ? ' · check-in ' + fmtIso(opStay.checkin) : '')) : '';
    v.erOgStayEdit = () => set(self, { entrySheet: 'stay', esDraft: opStay ? { hotel: opStay.hotel || '', address: opStay.address || '', checkin: opStay.checkin || '', checkout: opStay.checkout || '', src: opStay.src || '' } : { hotel: '', address: '', checkin: '', checkout: '' } });
    // BOARDING PASS no Offline (03-set v6): ingestão de DOCUMENTO sobre o viagem EXISTENTE , 
    // folha sobre o próprio Essentials (nunca sai do Get Ready), sem lógica de Create Trip.
    const obp = er.obp || '';
    const obpN = er.obpN || 0;
    v.erObpOn = !!obp;
    v.erObpSheet = obp === 'sheet'; v.erObpProcessing = obp === 'processing'; v.erObpDone = obp === 'done'; v.erObpView = obp === 'view';
    v.erObpClose = () => set(self, { obp: '' });
    v.erObpFlight = er.entryFlight || FX().arrival.flight;
    v.erObpRoute = 'Paris → Rio de Janeiro';
    v.erObpDate = fmtIso(heroTrip.start);
    v.erObpTime = FX().arrival.time;
    const obpRun = () => {
      set(self, { obp: 'processing', obpN: 0 });
      const stepB = n => self.setState(x => {
        if (!x.er || x.er.obp !== 'processing') return {};
        if (n > 3) {
          window.setTimeout(() => self.setState(y => (y.er && y.er.obp === 'processing' ? { er: Object.assign({}, y.er, { obp: 'done', bp: 'added' }) } : {})), 400);
          HOLAFLY_LAB.log(self, 'er_bp_attached', { trip: 'TRIP-BR-01', from: 'offline', flight: FX().arrival.flight });
          return {};
        }
        window.setTimeout(() => stepB(n + 1), 800);
        return { er: Object.assign({}, x.er, { obpN: n }) };
      });
      window.setTimeout(() => stepB(1), 600);
    };
    v.erObpScan = () => { log(self, 'er_bp_scan', { from: 'offline' }); obpRun(); };
    v.erObpFile = e => { const file = e.target.files && e.target.files[0]; if (!file) return; e.target.value = ''; log(self, 'er_bp_uploaded', { from: 'offline', name: file.name }); obpRun(); };
    v.erObpRows = ['Reading your boarding pass…', 'Flight ' + FX().arrival.flight + ' found', 'Matches your Brazil trip · attached'].map((label, i) => ({
      label,
      icon: i < obpN ? 'check_circle' : i === obpN ? 'progress_activity' : 'radio_button_unchecked',
      iconStyle: i === obpN ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : i < obpN ? 'color:var(--color-green-500, #1a9c66)' : 'color:var(--icon-secondary)',
      color: i <= obpN ? 'var(--text-primary)' : 'var(--text-secondary)',
    }));
    v.erObpReplace = () => set(self, { obp: 'sheet' });
    v.erObpRemove = () => { set(self, { bp: 'none', obp: '' }); log(self, 'er_bp_removed', { from: 'offline' }); };
    v.erObpWallet = () => { set(self, { obp: '' }); v.erWalletAdd(); };
    // OFFLINE v5 (03-set): UM padrão de linha para tudo, ícone · título · apoio · status · chevron.
    const ogRowColor = done => done ? 'var(--color-green-500, #1a9c66)' : 'var(--text-secondary)';
    const stayNeedsReview = !!opStay && !!impReview.stay;
    v.erOgItems = [
      { k: 'stay', icon: 'hotel', label: 'Your stay', sub: opStay ? (opStay.hotel + (opStay.checkin ? ' · check-in ' + fmtIso(opStay.checkin) : '') + (impSrc.stay ? ' · from your booking' : '')) : 'Address and check-in for the taxi', state: opStay ? (stayNeedsReview ? 'Review' : 'Ready') : 'Not added', done: !!opStay && !stayNeedsReview, review: stayNeedsReview, imported: !!impSrc.stay, go: v.erOgStayEdit },
      { k: 'flight', icon: 'travel', label: 'Flight', sub: flightNo ? (flightNo + ' · Paris → Rio de Janeiro · ' + fmtIso(heroTrip.start)) : 'Hear first about delays', state: flightNo ? 'Tracked' : 'Add', done: !!flightNo, imported: !!impSrc.flight, go: () => set(self, { entrySheet: 'flight', esDraft: { fno: flightNo } }) },
      { k: 'bp', icon: 'airplane_ticket', label: 'Boarding pass', sub: er.bp === 'added' ? ((er.entryFlight || FX().arrival.flight) + ' · ' + fmtIso(heroTrip.start) + (impSrc.bp ? ' · from your boarding pass' : '')) : 'Board without searching your email', state: er.bp === 'added' ? (er.wallet === 'added' ? 'In Wallet' : 'Ready') : 'Add', done: er.bp === 'added', imported: !!impSrc.bp, go: () => { set(self, { obp: er.bp === 'added' ? 'view' : 'sheet' }); log(self, er.bp === 'added' ? 'er_bp_opened' : 'er_bp_add_opened', { from: 'offline' }); } },
      { icon: 'badge', label: 'Passport', sub: er.docs.passport === 'added' ? 'Copy kept with your trip' : 'A copy if the original goes missing', state: er.docs.passport === 'added' ? 'Copy kept' : 'Add', done: er.docs.passport === 'added', imported: !!impSrc.passport, go: () => set(self, er.docs.passport === 'added' ? { docPreview: 'passport' } : { docSheet: 'passport' }) },
      { icon: 'verified_user', label: 'Travel insurance', sub: er.docs.insurance === 'added' ? 'Policy number and emergency line, one tap away' : 'Policy and emergency line, one tap away', state: er.docs.insurance === 'added' ? 'Covered' : 'Add', done: er.docs.insurance === 'added', imported: !!impSrc.insurance, go: () => set(self, er.docs.insurance === 'added' ? { docPreview: 'insurance' } : { docSheet: 'insurance' }) },
      { icon: 'health_and_safety', label: 'Health document', sub: healthDone ? 'Ready to show at a clinic' : 'Vaccination record or prescriptions, if you carry any', state: healthDone ? 'Ready' : 'Optional', done: healthDone, optional: true, go: () => set(self, (er.docs.vaccination === 'added' || er.docs.health === 'added') ? { docPreview: er.docs.vaccination === 'added' ? 'vaccination' : 'health' } : { docSheet: 'vaccination' }) },
      ...(((er.ec || {}).qr) ? [{ icon: 'qr_code_2', label: 'Entry card QR', sub: 'From Prepare', state: 'Saved', done: true, go: v.erEcStart }] : []),
      ...(er.docs.other === 'added' ? [{ icon: 'description', label: 'Travel document', sub: 'Saved with your trip', state: 'Saved', done: true, go: () => set(self, { docPreview: 'other' }) }] : []),
      { k: 'other', icon: 'note_add', label: 'Anything else', sub: 'Visa, driving licence, tickets', state: '', done: false, go: () => { set(self, { docSheet: 'other' }); log(self, 'er_doc_add_opened', { from: 'offline', kind: 'other' }); } },
    ].map(x => ({ ...x, stateColor: ogRowColor(x.done), hasState: !!x.state, stateTone: x.done ? 'success' : 'neutral' }));
    // PREPARE · categorias amplas (04-set): a primeira camada mostra 3 grupos; o detalhe abre por toque (progressive disclosure)
    const OG_TRIP_KEYS = ['stay', 'flight', 'bp'];
    const ogTripRows = v.erOgItems.filter(x => OG_TRIP_KEYS.includes(x.k));
    const ogDocRows = v.erOgItems.filter(x => !OG_TRIP_KEYS.includes(x.k));
    const ogCounts = x => !x.optional && x.k !== 'other';
    const ogPend = rows => rows.filter(x => !x.done && ogCounts(x)).length;
    const ogReadyCount = v.erOgItems.filter(x => x.done && ogCounts(x)).length;
    const ogTotal = v.erOgItems.filter(ogCounts).length;
    v.erOgProgressLabel = ogReadyCount + ' of ' + ogTotal + ' saved';
    v.erOgProgressStyle = 'height:100%;border-radius:999px;background:var(--color-green-500, #1a9c66);transition:width .45s var(--ease-standard, ease);width:' + Math.round((ogReadyCount / Math.max(1, ogTotal)) * 100) + '%';
    v.erOgReadyRing = ogReadyCount === ogTotal;
    // Preparado automaticamente, mesmo padrão de linha, pré-visualizável (mapa em 1º)
    v.erOgAutoRows = [
      { icon: 'map', label: 'Offline map', sub: 'Rio de Janeiro · ~120 MB', k: 'map' },
      { icon: 'emergency', label: 'Emergency numbers', sub: 'Police, ambulance, hospital, consulate', k: 'emergency' },
      { icon: 'sim_card', label: 'Connection help', sub: 'Fix your connection, step by step', k: 'connection' },
      { icon: 'travel_explore', label: 'Local tips', sub: 'Transport, money, safety, phrases', k: 'destination' },
      { icon: 'power', label: 'Power & charging', sub: 'Plug type N · 127 V · 60 Hz', k: 'power' },
    ].map(a => ({ ...a, state: 'Ready', hasState: true, done: true, stateTone: 'success', stateColor: 'var(--color-green-500, #1a9c66)', go: () => { set(self, { ogPrev: a.k }); log(self, 'op_auto_previewed', { item: a.k }); } }));
    v.erOgSavedCount = ogReadyCount + v.erOgAutoRows.length;
    if (gsOpReady && v.erGsReadyModules[2]) v.erGsReadyModules[2].detail = v.erOgSavedCount + ' items saved';
    // ESSENTIALS v2 (07-set, feedback de teste): secções que EXPANDEM no lugar, nunca páginas aninhadas.
    // Cada secção responde ao «porquê» na própria cabeceira; as linhas abrem folhas (sheet) sobre a mesma tela.
    const ogOpen = er.ogOpen || { trip: true };
    v.erOgSections = [
      { k: 'trip', icon: 'hotel', title: 'Your bookings', why: 'Stay and boarding pass, ready at the airport.', rows: ogTripRows },
      { k: 'docs', icon: 'description', title: 'Your documents', why: 'A copy in case the original gets lost.', rows: ogDocRows },
      { k: 'auto', icon: 'map', title: 'Destination info', why: 'Map, emergency numbers and local tips.', kicker: 'Added by Holafly', rows: v.erOgAutoRows, auto: true },
    ].map(sct => {
      const open = !!ogOpen[sct.k];
      const pend = sct.auto ? 0 : ogPend(sct.rows);
      const doneN = sct.rows.filter(x => x.done && x.k !== 'other').length;
      return { ...sct, open, rows: open ? sct.rows : [], hasKicker: !!sct.kicker, kicker: sct.kicker || '',
        state: sct.auto ? doneN + ' ready' : (pend ? pend + ' to add' : 'All set'), tone: (sct.auto || !pend) ? 'success' : 'neutral',
        chev: open ? 'expand_less' : 'expand_more',
        iconBg: sct.auto ? 'var(--color-green-100, #e2f6ec)' : 'var(--bg-secondary)', iconColor: sct.auto ? 'var(--color-green-500, #1a9c66)' : 'var(--color-magenta-500)',
        // 09-set: estado aberto inequívoco, fundo cinza claro + borda mais forte + cabeçalho com separador
        cardBg: open ? 'var(--bg-secondary)' : (sct.auto ? 'var(--color-green-100, #e2f6ec)' : 'var(--bg-primary)'),
        cardBorder: open ? 'var(--border-neutral, #c9ccd3)' : 'var(--border-subtle)',
        headBorder: open ? '1px solid var(--border-subtle)' : '1px solid transparent',
        headBg: open ? 'var(--bg-primary)' : 'transparent',
        toggle: () => { set(self, { ogOpen: Object.assign({}, ogOpen, { [sct.k]: !open }) }); log(self, open ? 'er_essentials_section_collapsed' : 'er_essentials_section_expanded', { section: sct.k }); } };
    });
    // IMPORT · revisão: o que a Holafly entendeu (editável, com proveniência) + o que ainda falta
    const impRowsAll = [
      natSel ? { icon: 'public', label: 'Nationality', value: natSel + (VISA_RULES[natSel] === false ? ' · no visa needed for Brazil' : ''), src: impSrc.nationality ? 'Imported from ' + IMP_KINDS.passport.name : 'Saved', go: v.erGsRowsA[0].go } : null,
      flightNo ? { icon: 'travel', label: 'Flight', value: flightNo + ' · Paris → Rio de Janeiro · ' + fmtIso(heroTrip.start) + ' · ' + FX().arrival.time, src: impSrc.flight ? 'Imported from ' + IMP_KINDS.boarding.name : 'Saved', go: v.erGsRowsB[0].go } : null,
      opStay ? { icon: 'hotel', label: 'Accommodation', value: opStay.hotel + ' · Rio de Janeiro · ' + fmtIso(opStay.checkin) + ' → ' + fmtIso(opStay.checkout || heroTrip.end), src: impSrc.stay ? 'Imported from booking_copacabana.pdf' : 'Saved', review: stayNeedsReview, reviewHint: 'Double-check the check-in date', go: v.erOgStayEdit } : null,
      er.docs.passport === 'added' ? { icon: 'badge', label: 'Passport', value: FX().traveller.name + ' · Spain', src: impSrc.passport ? 'Imported from ' + IMP_KINDS.passport.name : 'Saved with your trip', go: () => set(self, { docPreview: 'passport' }) } : null,
      er.bp === 'added' ? { icon: 'airplane_ticket', label: 'Boarding pass', value: 'Added · available offline', src: impSrc.bp ? 'Imported from ' + IMP_KINDS.boarding.name : 'Saved', go: () => set(self, { obp: 'view' }) } : null,
      er.docs.insurance === 'added' ? { icon: 'verified_user', label: 'Travel insurance', value: 'Policy detected', src: impSrc.insurance ? 'Imported from travel_insurance.pdf' : 'Covers your trip dates', go: () => set(self, { docPreview: 'insurance' }) } : null,
      er.docs.other === 'added' ? { icon: 'description', label: 'Travel document', value: 'Added', src: 'Saved with your trip', go: () => set(self, { docPreview: 'other' }) } : null,
    ].filter(Boolean).map(r => ({ ...r, tag: r.review ? 'Check' : (r.label === 'Travel insurance' ? 'Covered' : 'Done'), tone: r.review ? 'neutral' : 'success' }));
    v.erImpFoundRows = impRowsAll;
    v.erImpTodo = [
      !natSel ? { icon: 'public', label: 'Nationality', detail: 'No passport in your documents, needed for visa rules', go: v.erGsRowsA[0].go } : null,
      !flightNo ? { icon: 'travel', label: 'Flight', detail: 'No boarding pass in your documents, needed for alerts', go: v.erGsRowsB[0].go } : null,
      !healthSeen ? { icon: 'health_and_safety', label: 'Travel Health', detail: 'One minute of health tips for Rio', go: () => set(self, { entrySheet: 'health', healthSeen: true }) } : null,
      er.docs.insurance !== 'added' ? { icon: 'verified_user', label: 'Travel insurance', detail: 'No policy in your documents, recommended, not required', go: () => set(self, { docSheet: 'insurance' }) } : null,
      !opStay ? { icon: 'hotel', label: 'Your stay', detail: 'No booking in your documents', go: v.erOgStayEdit } : null,
    ].filter(Boolean);
    v.erImpTodoAny = v.erImpTodo.length > 0;
    const impReadyN = impRowsAll.filter(r => !r.review).length; const impTotalN = impRowsAll.length + v.erImpTodo.length;
    v.erImpTitle = impRowsAll.length >= 4 ? 'Most of your trip is filled in' : impRowsAll.length ? 'Part of your trip is filled in' : "We couldn't read these documents";
    v.erImpSub = impReadyN + ' of ' + impTotalN + ' done, check it looks right';
    v.erImpReviewProgress = 'height:100%;border-radius:999px;background:var(--color-green-500, #1a9c66);transition:width .6s var(--ease-standard, ease);width:' + Math.round((impReadyN / Math.max(1, impTotalN)) * 100) + '%';
    v.erImpContinue = () => { const ret = gs.impRet || 'entry'; gsSet({ phase: '', step: ret, impRet: '' }); log(self, 'er_import_review_done', { ready: impReadyN, total: impTotalN, to: ret }); };
    v.erImpAddMore = () => { set(self, { imp: Object.assign({}, imp, { stage: 'pick' }) }); log(self, 'er_import_add_more', {}); };
    // Preview leve (bottom sheet): torna o valor do pack tangível, nunca um fluxo novo
    const ogPrevK = er.ogPrev || '';
    const OGPREV = {
      map: { title: 'Offline map', rows: [] },
      emergency: { title: 'Emergency information', rows: [['Local emergency numbers', '190 police · 192 ambulance · 193 fire'], ['Hospitals', "Hospital Copa D'Or, 1.2 km from your stay"], ['Embassy / consulate', 'Consulate of Spain, Rio · +55 21 2543-3200'], ['Useful contacts', 'Tourist information · Holafly support']] },
      connection: { title: 'Connection help', rows: [['Restore your eSIM', 'Reinstall steps, saved offline'], ['Device instructions', 'Setup steps for your ' + dev.model], ['Holafly support', 'Contact options, available offline']] },
      power: { title: 'Power & charging', rows: [['Plug type', 'Type N · also takes two-pin Type C plugs'], ['Voltage', '127 V in Rio de Janeiro · 220 V in some cities'], ['Frequency', '60 Hz'], ['Adapter', powerFits === true ? 'Your 2-pin plugs fit · round plugs need a Type N adapter' : powerFits === false ? 'Bring a Type N adapter' : 'Depends on your home plugs'], ['Chargers', 'Phone and laptop chargers work (100–240 V)']] },
      destination: { title: 'Destination information', rows: [['Local tips', 'Transport, money, safety and more'], ['Key places', 'Popular areas and attractions'], ['Practical information', 'SIM cards, Wi-Fi, useful apps'], ['Cultural tips', 'Local customs and useful phrases']] },
    };
    v.erOgPrevOn = !!ogPrevK && !!OGPREV[ogPrevK];
    v.erOgPrevMap = ogPrevK === 'map';
    v.erOgPrevTitle = (OGPREV[ogPrevK] || {}).title || '';
    v.erOgPrevRows = ((OGPREV[ogPrevK] || {}).rows || []).map(p => ({ label: p[0], value: p[1] }));
    v.erOgPrevStayLabel = opStay ? opStay.hotel : 'Copacabana';
    v.erOgPrevClose = () => set(self, { ogPrev: '' });
        v.erOgRows = ['Preparing your trip…', 'Saving your map…', 'Saving emergency information…', 'Saving connection help…', 'Protecting your documents…'].map((label, i) => ({
      label,
      icon: i < (ogSt.n || 0) ? 'check_circle' : i === (ogSt.n || 0) ? 'progress_activity' : 'radio_button_unchecked',
      iconStyle: i === (ogSt.n || 0) ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : i < (ogSt.n || 0) ? 'color:var(--color-green-500, #1a9c66)' : 'color:var(--icon-secondary)',
      color: i <= (ogSt.n || 0) ? 'var(--text-primary)' : 'var(--text-secondary)',
    }));
    v.erOgGenerate = () => {
      set(self, { og: { stage: 'run', n: 0 } });
      log(self, 'op_generate_started', { from: 'wizard' });
      const step = n => self.setState(x => {
        if (!x.er || (x.er.og || {}).stage !== 'run') return {};
        if (n > 5) {
          const key = ((x.er.trips || [])[0] === 'portugal') ? 'portugal' : 'brazil';
          const o = Object.assign({ packs: {} }, x.op);
          o.packs = Object.assign({}, o.packs, { [key]: Object.assign({}, (o.packs || {})[key], { status: 'ready', staleDays: 0, justBack: false }) });
          o.tripId = key;
          HOLAFLY_LAB.log(self, 'op_pack_generated', { trip: key, from: 'wizard' });
          return { er: Object.assign({}, x.er, { og: { stage: 'done', n: 5 } }), op: o };
        }
        window.setTimeout(() => step(n + 1), 700);
        return { er: Object.assign({}, x.er, { og: Object.assign({}, x.er.og, { n }) }) };
      });
      window.setTimeout(() => step(1), 500);
    };
    // «Next» (03-set v8, comentários): o pack atualiza AUTOMATICAMENTE com o que se adiciona, nada de gerar/baixar
    v.erOgNext = () => {
      self.setState(x => {
        const key = ((x.er.trips || [])[0] === 'portugal') ? 'portugal' : 'brazil';
        const o = Object.assign({ packs: {} }, x.op);
        o.packs = Object.assign({}, o.packs, { [key]: Object.assign({}, (o.packs || {})[key], { status: 'ready', staleDays: 0, justBack: false }) });
        o.tripId = key;
        return { op: o };
      });
      HOLAFLY_LAB.log(self, 'op_pack_autoprepared', { from: 'wizard' });
      gsGoNext(false);
    };
    v.erOgHub = [
      { icon: 'map', label: 'Find my way', detail: opStay ? 'Map and route to ' + opStay.hotel : 'Rio map. Add your stay for routes' },
      { icon: 'travel', label: 'Your trip', detail: 'Flight, stay, passes and documents' },
      { icon: 'emergency', label: 'Get help', detail: 'Emergency numbers, hospital and consulate' },
      { icon: 'network_check', label: 'Connection help', detail: 'Fixes that work offline' },
    ];
    // ready: momento forte, ligado ao Travel Pass existente
    v.erGsAllReady = rd.ready;
    v.erGsAlmost = !rd.ready;
    v.erGsPendingRows = rd.rows.filter(r => r.required && !r.done).map(r => ({ icon: r.icon, label: r.label, detail: 'Waiting in your trip, finish it any time' }));
    v.erGsSummary = [
      owned ? { label: 'eSIM', value: esimOkG ? (er.esim === 'ready' ? 'Online' : 'Installed · starts in Brazil') : v.erEsimStatusLabel, done: esimOkG }
        : { label: 'Connectivity', value: 'No eSIM yet · add anytime', done: false, optional: true },
      { label: 'Trip checks', value: trips.length ? (entryOkG ? 'Visa, flight and health checked' : ([!er.nationality && 'nationality', !er.entryFlight && 'flight'].filter(Boolean).join(' + ') + ' to go')) : 'No trip yet', done: gsStepDone.entry },
      ...(!opStepOn ? [] : [{ label: 'Offline', value: gsOpReady ? 'Available offline' : (gsSkipped.offline ? 'Skipped, add anytime' : 'Optional, add anytime'), done: gsOpReady, optional: true }]),
      ...(esimOkG && er.esim !== 'ready' ? [{ label: 'Reminder', value: er.reminder ? 'We nudge you on ' + fmtIso(heroTrip.start) : "We'll nudge you when you land", done: !!er.reminder, optional: true }] : []),
    ].map(x => ({ ...x, icon: x.done ? 'check_circle' : 'radio_button_unchecked', iconColor: x.done ? 'var(--color-green-500, #1a9c66)' : 'var(--icon-secondary)' }));
    v.erGsFinish = () => { set(self, { view: 'home', gs: Object.assign({}, gs, { on: false, retHome: false, done: rd.ready }) }); log(self, rd.ready ? 'er_gs_completed' : 'er_gs_finished_partial', {}); }; // §70: I'm done volta à Home, estado preservado
    // retomada (home + hub): progresso salvo, nunca descartado
    v.erGsLeft = rd.total - rd.done;
    v.erGsLeftLabel = (rd.total - rd.done) === 1 ? '1 thing left' : (rd.total - rd.done) + ' things left';
    v.erGsResumeOn = trips.length > 0 && !!gs.started && !gs.done && !rd.ready;
    // REVIEW (09-set): terminado = revisitável. Reabre no dashboard Ready; nada se refaz.
    v.erGsReview = () => { set(self, { view: 'guided', ogCat: '', gs: Object.assign({}, gs, { on: true, started: true, step: 'ready', ret: '', retHome: true, phase: '' }) }); log(self, 'er_gs_reviewed', {}); };
    // O cartão sabe o que falta (03-set): rota + copy derivadas do estado, Ready nunca é fallback
    v.erGsResumeSub = (() => {
      if (gsFirstPending === 'esim') return !owned ? 'Next: stay connected in Brazil' : er.esim === 'needs-setup' ? 'Next: install your eSIM' : 'Next: finish your eSIM';
      if (gsFirstPending === 'entry') { const mE = [!er.nationality && 'nationality', !er.entryFlight && 'flight'].filter(Boolean); return mE.length ? ('Next: ' + mE.join(' and ')) : 'Next: check your trip details'; }
      if (gsFirstPending === 'offline') return 'Next: save your trip offline';
      return 'Nearly done. See your summary';
    })();
    // ---- HOME · seção da viagem dirigida por estado (03-set v2): onboarding só antes de
    // começar; em progresso = retomar; completo = estado calmo «Ready for Brazil».
    v.erPrepTitle = trips.length ? ('Your ' + ((v.erTrip || {}).destination || 'Brazil') + ' trip') : 'Get ready for your trip';
    v.erPrepSub = trips.length ? (rd.ready ? 'All set. Tap to review anytime.' : 'Saved where you left off.') : 'Sorted before you fly';
    // HOME · atual vs. próxima (09-set): um eSIM em uso noutro destino (cenário) nunca é substituído pela viagem futura
    const curEsim = er.curEsim || '';
    v.erCurEsimOn = !!curEsim;
    if (curEsim) v.erPrepTitle = 'Upcoming trip';
    v.erPrepReadyOn = trips.length > 0 && rd.ready;
    v.erReadyBannerSub = (owned ? 'eSIM installed · trip checked' : 'Trip checked · no eSIM yet') + (gsOpReady && opStepOn ? ' · saved offline' : '');
    // 07-out · DUAS ENTRADAS, a MESMA viagem: com eSIM comprada «Get ready for Brazil»; sem eSIM «Plan a trip»
    v.erStartOn = trips.length === 0 && owned && !er.generic;
    // 05-nov (P0-B) · generic plan, no destination: one destination-agnostic entry, no flag, no country, no dates
    v.erGenericHomeOn = trips.length === 0 && owned && !!er.generic && er.view === 'home';
    v.erGenOn = er.view === 'generic' && !efDirect;
    v.erGenLater = () => { set(self, { view: 'generic' }); log(self, 'er_generic_later', {}); };
    v.erGenAddDest = (fromGen) => { set(self, { view: 'newTrip', mode: 'manual', planning: true, genRet: fromGen === true, draft: { dest: '', start: '', end: '', oneWay: false } }); log(self, 'er_generic_add_destination', {}); };
    v.erGenAddFromHome = () => v.erGenAddDest(false);
    v.erGenAddFromGen = () => v.erGenAddDest(true);
    v.erGenBack = () => set(self, { view: 'home' });
    const genInstalled = er.esim === 'installed' || er.esim === 'ready';
    v.erGenTitle = er.destPending ? 'Your trip to ' + er.destPending : 'Ready for your next trip?';
    v.erGenEsimOk = er.esim === 'installed' || er.esim === 'ready';
    v.erGenEsimTxt = er.esim === 'ready' ? 'eSIM active' : v.erGenEsimOk ? (er.reusable ? 'eSIM installed · from a previous trip' : 'eSIM installed') + (er.connUnknown ? ' · not verified' : ' · not active yet') : 'eSIM not installed yet';
    v.erGenEsimCls = 'er-st ' + (v.erGenEsimOk ? 'er-st--ok' : 'er-st--pending') + ' er-gen-intro__st';
    v.erGenEsimIcon = v.erGenEsimOk ? 'check_circle' : 'sim_card_download';
    v.erGenKicker = er.destPending ? 'Get Ready · ' + er.destPending : 'Get Ready · no destination yet';
    v.erGenBody = er.destPending ? 'Your eSIM and connection steps work everywhere. Destination guidance comes later.' : "Tell us where you're going, and we'll help you prepare.";
    v.erGenUnsupportedNote = er.destPending ? 'Entry rules and health tips for ' + er.destPending + " aren't available in this prototype yet. We won't guess them." : '';
    v.erGenHeadSub = er.destPending ? er.destPending + ' · guidance not available yet' : 'No destination yet';
    v.erGenPendingOn = !!er.destPending;
    v.erGenRows = [
      { k: 'esim', icon: 'sim_card', label: 'Your Holafly eSIM',
        detail: er.esim === 'ready' ? 'Active and carrying your data.' : genInstalled ? (er.reusable ? 'Already installed from a previous trip. Not active yet.' : 'Installed. Not active yet.') : 'Not installed yet. Install it on Wi-Fi before you fly.',
        tag: genInstalled ? (er.connUnknown ? 'Not verified' : 'Installed') : 'To do', tone: genInstalled && !er.connUnknown ? 'success' : 'neutral',
        act: genInstalled ? '' : 'Install', go: () => v.erEsimDirectOpen() },
      er.destPending
        ? { k: 'trip', icon: 'flight_land', label: 'Trip checks', detail: 'Not available for ' + er.destPending + ' yet. Choose another destination anytime.', tag: 'Unavailable', tone: 'neutral', act: 'Change destination', go: () => v.erGenAddFromGen() }
        : { k: 'trip', icon: 'flight_land', label: 'Trip checks', detail: 'Entry rules and health tips need a destination.', tag: 'Pending', tone: 'neutral', act: 'Add destination', go: () => v.erGenAddFromGen() },
      { k: 'reminder', icon: 'notifications', label: 'Arrival reminder', detail: 'We set it once we know where and when you land.', tag: 'Pending', tone: 'neutral', act: '', go: () => {} },
    ].map((r, i) => ({ ...r, hasAct: !!r.act,
      stIcon: ({ Installed: 'check_circle', Active: 'check_circle', 'To do': 'radio_button_unchecked', Pending: 'schedule', Unavailable: 'block', 'Not verified': 'help' })[r.tag] || 'radio_button_unchecked',
      stCls: 'er-st er-st--' + ({ Installed: 'ok', Active: 'ok', 'To do': 'todo', Pending: 'pending', Unavailable: 'na', 'Not verified': 'pending' })[r.tag], rowStyle: '--i:' + i }));
    // progressive reveal once per visit, not on every return
    if (v.erGenOn && !flow._genT0) flow._genT0 = Date.now();
    v.erGenCls = (flow._genT0 && Date.now() - flow._genT0 < 1500) ? 'er-gen er-gen--enter' : 'er-gen';
    v.erPlanHomeOn = trips.length === 0 && !owned;
    // 01-nov · ENTRADA DA HOME com revelação atrasada (~2 s): o cartão de eSIM aparece primeiro, Get Ready entra depois,
    // expandindo o espaço e com um brilho único. Mesmo padrão nos dois casos (comprada · Plan a trip). Saída: o cartão
    // recua 220 ms antes do Get Ready subir, para a transição ler como continuidade e não como corte.
    const revEligible = s.screen === 'home' && er.view === 'home' && !efDirect && (v.erStartOn || v.erPlanHomeOn || v.erGenericHomeOn);
    if (revEligible) {
      if (!flow._revSince) { flow._revSince = Date.now(); window.clearTimeout(flow._revT); flow._revT = window.setTimeout(() => { try { self.forceUpdate(); } catch (e) {} }, 2040); }
    } else if (!flow._revExit) flow._revSince = 0;
    v.erHomeRevealOn = !!flow._revSince && Date.now() - flow._revSince >= 2000;
    v.erHomeExitStyle = flow._revExit ? 'animation:erCardOut .24s cubic-bezier(.4,0,1,1) both;pointer-events:none' : '';
    const revGo = fn => () => { if (flow._revExit) return; flow._revExit = true; try { self.forceUpdate(); } catch (e) {} window.setTimeout(() => { flow._revExit = false; flow._revSince = 0; fn(); }, 220); };
    v.erHomeGo = revGo(() => v.erGsStart());
    v.erHomePlan = revGo(() => v.erPlanTrip());
    v.erStartSub = opStepOn ? 'eSIM, entry rules and offline essentials, before you fly' : 'eSIM and entry rules, sorted before you fly';
    // 01-nov · DIA DA CHEGADA simulado: depois do Ready completo, uma notificação «You've landed» leva ao passo final
    // de ativação (guia do iPhone). Reforça a regra: ativar na chegada, nunca antes. Dispara uma vez, 4 s depois do Ready.
    const arrNotifEligible = !efDirect && !gsPhase && gsCur === 'ready' && er.view === 'guided' && rd.ready && owned && esimOkG && er.esim !== 'ready' && !er.arrival;
    if (arrNotifEligible && !er.arrNotifSeen && !window.__erArrT) {
      window.__erArrT = window.setTimeout(() => {
        window.__erArrT = null;
        self.setState(x => (x.er && x.er.view === 'guided' && flow._gsCur === 'ready' && !x.er.arrNotifSeen && !x.er.arrival ? { er: Object.assign({}, x.er, { arrNotif: 'shown', arrNotifSeen: true }) } : {}));
      }, 4000);
    }
    v.erArrNotifOn = er.arrNotif === 'shown' && v.erGsOn;
    v.erArrPreviewOn = arrNotifEligible;
    v.erArrPreview = () => { set(self, { arrNotif: 'shown', arrNotifSeen: true }); log(self, 'er_arrival_preview', {}); };
    // 04-nov: «Preview landing day» lives inside the Connectivity stage of the Ready dashboard
    (v.erGsReadyModules || []).forEach(m => { if (m.kicker === 'Connectivity') { m.previewOn = arrNotifEligible; m.preview = v.erArrPreview; } });
    v.erArrNotifDismiss = () => { set(self, { arrNotif: '' }); log(self, 'er_arrival_notif_dismissed', {}); };
    v.erArrNotifDate = fmtIso(heroTrip.start) + ' · ' + FX().arrival.time;
    // 05-nov: lock-screen presentation of the same simulated push (no real push backend)
    v.erArrNotifClock = FX().arrival.time;
    v.erArrNotifDay = (() => { const p = String(heroTrip.start || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''; })();
    v.erArrNotifPlace = 'Landed in ' + ((heroTrip && heroTrip.city) || 'Brazil');
    v.erArrNotifOpen = () => {
      self.setState(x => ({ er: Object.assign({}, x.er, { arrNotif: '', arrNotifSeen: true, arrival: true, esim: 'installed', reminder: true, esimData: { dataLine: false, roaming: false }, view: 'home', efDirect: true, ef: { stage: 'data', n: 0 }, gs: Object.assign({}, x.er.gs, { on: false, done: true, retHome: false }) }) }));
      log(self, 'er_arrival_notif_opened', {});
    };
    if (!owned) { v.hbCardOn = false; v.homeCardAny = false; } // sem compra não há cartão de plano/eSIM na Home
    // ---- ARRIVAL DAY (03-set) · a data chegou: Home lembra o passo final do eSIM.
    const arrHome = !!er.arrival && s.screen === 'home' && er.view === 'home';
    v.erArrivalGo = () => { set(self, { efDirect: true, ef: { stage: 'data', n: 0 } }); log(self, 'er_arrival_setup_opened', {}); };
    v.erArrivalOn = arrHome && er.esim !== 'ready';
    // ---- HOME · cartão principal = a compra Brasil (03-set): a MESMA tarjeta de produção,
    // valores do Lab (pendente de instalar → instalada, ativa na chegada → em uso).
    const hbGo = () => v.erEsimDirectOpen();
    v.hbTagText = curEsim ? 'eSIM · In use' : er.esim === 'ready' ? 'eSIM · In use' : er.esim === 'installed' ? 'eSIM · Installed' : 'eSIM · Pending to install';
    v.hbTagTone = (!curEsim && er.esim === 'needs-setup') ? 'warning' : 'success';
    v.hb = curEsim ? {
      on: true, isTrip: true, isPlan: false, flag: self.flag('AR'), plan: '',
      title: 'Argentina', sub: 'Unlimited data · 6 days left', sub2: 'Connected · in use now',
      pending: false, strip: '', install: () => {}, open: () => { log(self, 'er_current_esim_opened', {}); self.flashToast('Argentina eSIM · usage details (simulated)'); }, chevron: true, pill: '',
      cta: '', ctaVariant: 'brand', ctaIcon: '', ctaRun: () => {}, link: '', linkRun: () => {},
      free: false, bar: false, warn: '', phone: '', upcoming: '', toolsRow: false,
    } : (er.generic && !trips.length) ? {
      // 05-nov (P0-B): generic plan, destination unknown → no flag, no country, no trip dates
      on: true, isTrip: true, isPlan: false, flag: 'assets/region-global.png', plan: '',
      title: 'Holafly eSIM', sub: 'Unlimited data · destination not set',
      sub2: er.esim === 'ready' ? 'Connected' : (er.esim === 'installed' ? (er.reusable ? 'Installed from a previous trip · not active yet' : 'Installed · not active yet') : 'Not installed yet'),
      pending: er.esim === 'needs-setup', strip: '', install: hbGo, open: hbGo, chevron: true, pill: '',
      cta: '', ctaVariant: 'brand', ctaIcon: '', ctaRun: () => {}, link: '', linkRun: () => {},
      free: false, bar: false, warn: '', phone: '', upcoming: '', toolsRow: false,
    } : {
      on: true, isTrip: true, isPlan: false, flag: self.flag('BR'), plan: '',
      title: 'Brazil', sub: tripDays + ' days · Unlimited data',
      sub2: er.esim === 'installed' ? (er.arrival ? "You've arrived, finish two quick settings to get connected" : (er.reminder ? 'Arrival setup · reminder set for ' + fmtIso(heroTrip.start) : "Finish setup when you arrive, we'll remind you")) : er.esim === 'ready' ? 'Connected · ready to use in Brazil' : '',
      pending: er.esim === 'needs-setup',
      strip: 'Before you install this eSIM, check the installation tips',
      install: hbGo, open: (er.arrival && er.esim === 'installed') ? v.erArrivalGo : hbGo, chevron: true, pill: '',
      cta: (er.arrival && er.esim === 'installed') ? 'Finish setup for Brazil' : '', ctaVariant: 'brand', ctaIcon: 'signal_cellular_alt', ctaRun: v.erArrivalGo,
      link: er.esim === 'needs-setup' ? 'Check installation tips' : '', linkRun: () => self.flashToast('Installation tips (simulated)'),
      free: false, bar: false, warn: '', phone: '', upcoming: '', toolsRow: false,
    };
    // ---- PROACTIVE NUDGE (31-ago) · novo ponto de entrada, NÃO um fluxo novo.
    // Contexto: compra do eSIM Japão (fixture) sem viagem criada → convite na Home,
    // 1.4s depois de carregar, com entrada labnudge. Get ready → o MESMO Guided Setup
    // (passo de viagem detectada). Dismiss: fica na Home, não reaparece, nada se perde.
    const nudgeEligible = owned && !er.generic && !er.trips.includes('brazil') && !er.arrival && er.nudge !== 'dismissed' && er.view === 'home' && s.screen === 'home' && !s.luSplash;
    if (nudgeEligible && !er.nudge && !window.__erNudgeT) {
      window.__erNudgeT = window.setTimeout(() => {
        window.__erNudgeT = null;
        self.setState(x => (x.er && !x.er.nudge ? { er: Object.assign({}, x.er, { nudge: 'shown' }) } : {}));
      }, 1400);
    }
    v.erNudgeOn = nudgeEligible && er.nudge === 'shown';
    v.erNudgeFlag = self.flag('BR');
    v.erNudgeDismiss = () => { set(self, { nudge: 'dismissed' }); log(self, 'er_nudge_dismissed', {}); };
    v.erNudgeGo = () => { log(self, 'er_nudge_accepted', {}); set(self, { nudge: 'dismissed' }); v.erGsStart(); };
    return v;
  };
  return flow;
})());
