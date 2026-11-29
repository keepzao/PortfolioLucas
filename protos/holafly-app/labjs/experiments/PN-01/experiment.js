// PN-01 · Phone Number — manifest (19-out-2026, Sprint 2 · Innovation Lab).
// Job: stay reachable abroad with honest limits and clear control of identity.
// Evidence (Phone Number - Market Research.dc.html): 88% of calls abroad happen in apps (UXR0133) ·
// 40.78% want their own number (UXR0195) · 57% of yearly users (UXR0206, directional) · banks/WhatsApp/
// Microsoft refuse VoIP numbers for codes (help pages). NOT part of the 17-idea MaxDiff (n=348).
// Numbers are FICTIONAL reserved ranges: US +1 (555) 01xx · UK +44 7700 900xxx. Prices/KYC rules are demo.
// V1 = manual (no Ola). V2 = same Numbers tab + opt-in, consent-based SIMULATED Ola call screening.
// 03-nov-2026 · V3 from the usability test (5 internal participants, directional) + Daily Lab Sync 03-nov: verification-code
// warnings removed (BTS SMS solution covers banking authentication, details pending), 4-screen first-visit onboarding, value
// proposition vs WhatsApp, how-it-works on the plan screen, clearer ready / dashboard / manage. Distribution (eSIM add-on) is ON HOLD.
(function () {
  const N1 = { id: 'n1', e164: '+1 (555) 010-2471', cc: 'US', country: 'United States', kind: 'holafly', type: 'internet', period: 'monthly', label: 'Travel', primary: true, renews: 'Nov 18, 2026', autoRenew: true, soon: false, price: '€2.99', mins: 12, texts: 8, status: 'active' };
  // 22-out · V2 number types: eSIM Number is a PROPOSED service (no carrier, price or OTP support confirmed).
  const NE = { id: 'n3', e164: '+1 (555) 010-4096', cc: 'US', country: 'United States', kind: 'holafly', type: 'esim', plan: 'voice', label: 'Travel', primary: true, renews: 'Nov 18, 2026', autoRenew: true, soon: false, price: 'Price TBC', mins: 0, texts: 0, status: 'active' };
  const N2 = { id: 'n2', e164: '+44 7700 900412', cc: 'GB', country: 'United Kingdom', kind: 'holafly', type: 'internet', period: 'annual', label: 'Work', primary: false, renews: 'Nov 30, 2026', autoRenew: true, soon: false, price: '€41.88', mins: 3, texts: 2, status: 'active' };
  const THREADS = [
    { id: 't1', name: 'Hotel Gracery Shinjuku', num: '+1 (555) 010-6620', unread: false, to: 'n1', msgs: [{ me: false, text: 'Hi Lucas, your room is confirmed for Nov 12. Late check-in is fine.', t: 'Mon 18:02' }, { me: true, text: 'Great, thank you! Arriving around 23:00.', t: 'Mon 18:05' }] },
    { id: 't2', name: 'Ana', num: '+1 (555) 010-4415', unread: false, to: 'n1', msgs: [{ me: false, text: 'Did you land ok?', t: 'Sun 09:41' }] },
  ];
  const RECENTS = [
    { id: 'r1', name: 'Ana', num: '+1 (555) 010-4415', dir: 'in', t: 'Yesterday 20:14', dur: '4:12', via: 'n1' },
    { id: 'r2', name: 'Hotel Gracery Shinjuku', num: '+1 (555) 010-6620', dir: 'out', t: 'Mon 18:10', dur: '1:03', via: 'n1' },
    { id: 'r3', name: 'Unknown', num: '+1 (555) 010-9932', dir: 'missed', t: 'Mon 11:27', dur: '', via: 'n1' },
  ];
  const active = { numbers: [N1], callerId: 'n1', threads: THREADS, recents: RECENTS, open: true, view: 'home', ola: {}, drafts: {} };
  const esimActive = { numbers: [NE], callerId: 'n3', threads: THREADS.map(t => Object.assign({}, t, { to: 'n3' })), recents: RECENTS.map(r => Object.assign({}, r, { via: 'n3' })), open: true, view: 'home', ola: {}, drafts: {} };
  const mixed = Object.assign({}, active, { numbers: [N1, Object.assign({}, NE, { label: 'Local', primary: false, e164: '+44 7700 900861', cc: 'GB', country: 'United Kingdom' })] });
  const ESR = { open: true, path: 'new', kind: 'esim', plan: 'voice', country: 'US', pick: '+1 (555) 010-4096', numbers: [], callerId: '' };
  const INST = method => ({ open: true, view: 'install', path: 'new', kind: 'esim', method, sys: '', instErr: false, numbers: [Object.assign({}, NE, { status: 'pending' })], callerId: 'n3', installFor: 'n3', installFromAct: true });
  const esimReview = { open: true, view: 'review', path: 'new', kind: 'esim', plan: 'voice', country: 'US', pick: '+1 (555) 010-4096' };
  // 25-out · V4: Ola is per number (store pn.ola[numberId]); V2 = available, never consent. Demo clock = pn.clock (injectable).
  // Mon 2026-10-26 / Sat 2026-10-31 in Europe/Lisbon (UTC+0 after DST). autoIncoming routes a call through the ONE decision function.
  const WK = [0, 1, 2, 3, 4, 5, 6].map(i => ({ on: i < 5, iv: i < 5 ? [{ s: '09:00', e: '18:00', all: false, next: false }] : [] }));
  const OLA = (patch) => Object.assign({ on: true, consent: true, mode: 'ask', wait: 20, audience: 'unknown', pauseUntil: 0, tz: 'Europe/Lisbon', tzOk: true, name: 'Lucas', lang: 'en', greeting: '', days: WK }, patch || {});
  const OFF = d => [0, 1, 2, 3, 4, 5, 6].map(i => (d && d[i]) || { on: false, iv: [] });
  const v2 = (ola, extra) => Object.assign({}, active, { ola: { n1: ola } }, extra || {});
  const OLA_REC = { id: 'r9', name: 'Marco \u00b7 Hotel Gracery', num: '+1 (555) 010-7714', dir: 'screened', t: 'Today 09:12', at: '2026-10-26T09:12:00Z', dur: '', via: 'n1', handledBy: 'ola', reason: 'Inside When Ola answers', decision: 'later', summary: 'Marco, Hotel Gracery Shinjuku. About the late check-in tonight. Asks for a callback before 22:00.', transcript: [['Ola', 'Hi, this is Ola, Lucas\u2019s call assistant. May I ask who\u2019s calling and why?'], ['Caller', 'Hi, it\u2019s Marco from Hotel Gracery Shinjuku.'], ['Caller', 'It\u2019s about the late check-in tonight. Could she call back before 22:00?']], read: false };
  const NF = { id: 'n4', e164: 'Home · •••• 4821', cc: 'ES', country: 'Forwarded', kind: 'existing', label: 'Home', primary: true, renews: 'Nov 25, 2026', autoRenew: true, price: '€1.99', mins: 0, texts: 0, status: 'active' };
  // 27-out · acquisition in 3 screens (reunião Phone Number). Legacy eSIM/forwarding scenarios removed; NE/NF fixtures kept unused for history.
  HOLAFLY_LAB.register({
    id: 'PN-01', slug: 'phone-number', label: 'Phone Number', status: 'test-ready',
    baseline: 'prod', owner: 'Innovation Lab', targetMoment: 'pre-trip + in-trip', modes: true,
    dataMode: 'SIMULATED', targetUser: 'Traveller who must stay reachable abroad',
    hypothesis: 'A Holafly number that rings inside the app, leaves the main number untouched and is clear about how it works and what it costs before paying, lets travellers be reachable by hotels, restaurants and phone-only contacts during a trip.',
    researchQuestion: 'After the V3 changes, can participants explain where calls ring, that their main number stays, what the plan includes and how to stop it, without help? Does opt-in Ola screening (V2) feel helpful or intrusive?',
    participantTask: 'You need to be reachable during your trip. Get a number, send a text, make a call, and tell us how it works and how you would stop it.',
    primarySuccessSignal: 'Number activated + one call + one text, and the participant explains unprompted that calls ring in the Holafly app over internet and the main number stays.',
    failureSignal: 'Participant thinks the main number or the eSIM plan changes, expects included mobile data, or cannot find renewal / removal.',
    surfaces: ['bottomNav', 'notifications'], devices: ['ios', 'android'], deviceAxis: false, dependencies: [],
    lastUpdated: '2026-11-03', // V3.1 same day
    variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'Numbers tab' }],
    defaultScenario: 'pn-first-use',
    scenarios: [
      // 27-out · reunião: Home → Numbers → landing → number country → number + subscription. No type choice, no forwarding.
      // 03-nov · V3: the FIRST tap on Numbers shows the 4-screen onboarding once per browser (holafly.lab.pn.introSeen); later visits skip it.
      { id: 'pn-first-use', label: 'Start on Home', hint: 'Starts on Home · tap Numbers · onboarding only if this browser never saw it', patch: function () { if (window.HOLAFLY_LAB) { window.HOLAFLY_LAB._pnTabAnim = 0; window.HOLAFLY_LAB._pnTabHide = 0; } return { screen: 'home', pn: { open: false, view: 'home', sheet: '' } }; } },
      { id: 'pn-first-visit', label: 'First visit (onboarding)', hint: 'Clean start, as if never seen: numbers, history and onboarding cleared · Home · the Numbers tab enters · tap it · 4-screen onboarding', patch: function () { try { const ks = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k && k.indexOf('holafly.lab.pn.') === 0) ks.push(k); } ks.forEach(k => window.localStorage.removeItem(k)); } catch (e) {} if (window.HOLAFLY_LAB) { window.HOLAFLY_LAB._pnTabAnim = 0; window.HOLAFLY_LAB._pnTabHide = 0; } return { screen: 'home', pn: { open: false, view: 'home', sheet: '', introStep: 0, introDone: false, introPrev: null, introHandoff: 0, numbers: [], callerId: '', threads: [], recents: [], ola: {}, drafts: {}, draft: '', to: '', ctPerm: '', period: 'monthly', pick: '', kyc: '', alerts: '', net: '' } }; } },
      { id: 'pn-returning', label: 'Returning visit', hint: 'Onboarding already seen · tap Numbers · the landing opens directly', patch: function () { /* 05-nov: in-session only (introDone). It used to write introSeen to the browser for good, so after one look at this scenario Start on Home never showed the onboarding again */ if (window.HOLAFLY_LAB) { window.HOLAFLY_LAB._pnTabAnim = 0; window.HOLAFLY_LAB._pnTabHide = 0; } return { screen: 'home', pn: { open: false, view: 'home', sheet: '', introDone: true } }; } },
      { id: 'pn-onboarding', label: 'Onboarding · 1 of 4', hint: 'A local number, wherever you go · 4 photographs · swipe, Continue, Back, Skip', patch: { pn: { open: true, view: 'intro', introStep: 0, introFrom: 'home', numbers: [], callerId: '' } } },
      { id: 'pn-onboarding-4', label: 'Onboarding · 4 of 4', hint: 'Closing scene: plans converge over the landing photograph · Get started settles into the landing', patch: { pn: { open: true, view: 'intro', introStep: 3, introFrom: 'home', numbers: [], callerId: '' } } },
      { id: 'pn-reset', label: 'Lab · Clean session (reset demo)', hint: 'Starts on Home with PN-01 state reset · tap Numbers', patch: function () { try { const ks = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k && k.indexOf('holafly.lab.pn.') === 0) ks.push(k); } ks.forEach(k => window.localStorage.removeItem(k)); } catch (e) {} if (window.HOLAFLY_LAB) { window.HOLAFLY_LAB._pnTabAnim = 0; window.HOLAFLY_LAB._pnTabHide = 0; } return { screen: 'home', pn: { open: false, view: 'home', sheet: '', introStep: 0, introDone: false, introPrev: null, introHandoff: 0, numbers: [], callerId: '', threads: [], recents: [], ola: {}, drafts: {}, draft: '', to: '', ctPerm: '', period: 'monthly', pick: '', kyc: '', alerts: '', net: '' } }; } },
      { id: 'pn-no-number', label: '1 · Landing', hint: 'A local number for your trip · concrete uses · 3 benefits · Good to know · price · Get a number', patch: { pn: { open: true, view: 'home', numbers: [], callerId: '' } } },
      { id: 'pn-country', label: '2 · Number country', hint: 'Search · selecting a country opens screen 3', patch: { pn: { open: true, view: 'country', path: 'new', kind: 'internet', q: '', pick: '', period: 'monthly', numbers: [], callerId: '' } } },
      { id: 'pn-review', label: '3 · Number + subscription', hint: 'Suggested number · Change · Monthly preselected · Annual · 30-day pass · Subscribe', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'US', pick: '+1 (555) 010-2471', period: 'monthly', sheet: '', numbers: [], callerId: '' } } },
      { id: 'pn-change', label: '3 · Change number', hint: 'Sheet · Use this number / Cancel keeps the previous', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'US', pick: '+1 (555) 010-2471', pickDraft: '+1 (555) 010-2471', period: 'monthly', sheet: 'change', numbers: [], callerId: '' } } },
      { id: 'pn-annual', label: '3 · Annual selected', hint: '12 × monthly (demo convention) · Subscribe enabled', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'US', pick: '+1 (555) 010-2471', period: 'annual', sheet: '', numbers: [], callerId: '' } } },
      { id: 'pn-pass', label: '3 · 30-day pass selected', hint: 'One payment · no subscription · button becomes Buy 30 days', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'US', pick: '+1 (555) 010-2471', period: 'pass', sheet: '', numbers: [], callerId: '' } } },
      { id: 'pn-pass-active', label: '30-day pass active', hint: 'Expires (no renewal) · Add 30 days in Manage', patch: { pn: Object.assign({}, active, { view: 'detail', detail: 'n1', numbers: [Object.assign({}, N1, { period: 'pass', autoRenew: false, price: '\u20ac3.99', renews: 'Nov 26, 2026' })] }) } },
      { id: 'pn-contacts', label: 'Contacts · ask permission', hint: 'Contacts tab · Allow access → simulated OS prompt', patch: { pn: Object.assign({}, active, { tab: 'contacts', ctPerm: '' }) } },
      { id: 'pn-contacts-on', label: 'Contacts · allowed', hint: 'Search · call or text a contact without typing', patch: { pn: Object.assign({}, active, { tab: 'contacts', ctPerm: 'granted' }) } },
      { id: 'pn-contacts-denied', label: 'Contacts · denied', hint: 'Access off · Open Settings · dialing still works', patch: { pn: Object.assign({}, active, { tab: 'contacts', ctPerm: 'denied' }) } },
      { id: 'pn-no-stock', label: '3 · No numbers available', hint: 'QA fixture · Mexico pool is empty (hidden from the country list) · choose another country', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'MX', pick: '', numbers: [], callerId: '' } } },
      { id: 'pn-act-fail', label: 'Subscribe fails once', hint: 'Subscribe → error → retry (no false success)', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'US', pick: '+1 (555) 010-2471', period: 'monthly', failNext: true, numbers: [], callerId: '' } } },
      // eSIM Number (proposed service · everything simulated)
      // Active numbers & management
      { id: 'pn-active', label: 'Number active', hint: 'Calls · messages · caller ID', patch: { pn: active } },
      { id: 'pn-multi', label: 'Two numbers', hint: 'Primary vs additional · switch caller ID', patch: { pn: Object.assign({}, active, { numbers: [N1, N2] }) } },
      { id: 'pn-sms', label: 'Text received', hint: 'Unread thread on the Travel number', patch: { pn: Object.assign({}, active, { threads: [{ id: 't3', name: 'Shibuya Sky', num: '+1 (555) 010-8801', unread: true, to: 'n1', msgs: [{ me: false, text: 'Your sunset slot is confirmed: Nov 13, 16:20. Show this text at the entrance.', t: '09:12' }] }].concat(THREADS) }) } },
      { id: 'pn-incoming', label: 'Incoming call', hint: 'Answer or decline (manual)', patch: { pn: Object.assign({}, active, { call: { stage: 'incoming', name: 'Unknown caller', num: '+1 (555) 010-7714', dir: 'in', secs: 0, via: 'n1' } }) } },
      { id: 'pn-renewal', label: 'Expires in 3 days', hint: 'Demo clock Mon 26 Oct · renewal off', patch: { pn: Object.assign({}, active, { view: 'detail', detail: 'n1', clock: '2026-10-26T10:00:00Z', numbers: [Object.assign({}, N1, { renews: 'Oct 29, 2026', autoRenew: false })] }) } },
      { id: 'pn-expired', label: 'Number expired', hint: 'Read-only history · calls and texts blocked', patch: { pn: Object.assign({}, active, { clock: '2026-10-26T10:00:00Z', numbers: [Object.assign({}, N1, { renews: 'Oct 20, 2026', autoRenew: false })] }) } },
      { id: 'pn-kyc-rejected', label: '3 · UK · ID check rejected', hint: 'UK · Verify → rejected → Retry · Subscribe blocked until approved', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'GB', pick: '+44 7700 900738', period: 'monthly', kycFail: true, numbers: [], callerId: '' } } },
      { id: 'pn-two-lines-same', label: 'Two lines · same contact', hint: 'Ana on Travel and on Work = two threads', patch: { pn: Object.assign({}, active, { numbers: [N1, N2], threads: [THREADS[1], { id: 't-n2-15550104415', name: 'Ana', num: '+1 (555) 010-4415', unread: true, to: 'n2', msgs: [{ me: false, text: 'Is this your work number?', t: 'Sun 10:02' }] }] }) } },
      { id: 'pn-draft-offline', label: 'Draft while offline', hint: 'Compose kept · Send fails · no auto-send', patch: { pn: Object.assign({}, active, { view: 'compose', tab: 'messages', to: '+1 555 010 3001', draft: 'Running 10 min late, sorry!' }), labConn: 'offline' } },
      { id: 'pn-offline', label: 'No connection', hint: 'Calls/texts need data or Wi-Fi', patch: { pn: active, labConn: 'offline' } },
      { id: 'pn-reconnecting', label: 'Reconnecting', hint: 'Internet state · calls and texts resume when back online', patch: { pn: Object.assign({}, active, { net: 'reconnecting' }) } },
      { id: 'pn-net-failed', label: 'Connection failed', hint: 'Internet state · Try again', patch: { pn: Object.assign({}, active, { net: 'failed' }) } },
      { id: 'pn-usage-help', label: 'What counts? (usage)', hint: 'Allowance, what counts, prototype values', patch: { pn: Object.assign({}, active, { sheet: 'usage' }) } },
      { id: 'pn-manage', label: 'Manage number', hint: 'Copy · Edit label · Share · usage · auto-renew · How it works · Remove', patch: { pn: Object.assign({}, active, { view: 'detail', detail: 'n1' }) } },
      { id: 'pn-remove', label: 'Remove number', hint: 'eSIM not affected · turn off auto-renew instead · explicit confirm', patch: { pn: Object.assign({}, active, { view: 'detail', detail: 'n1', sheet: 'remove' }) } },
      { id: 'pn-remove-fail', label: 'Remove fails once', hint: 'Removal error · nothing changed · Try again', patch: { pn: Object.assign({}, active, { view: 'detail', detail: 'n1', sheet: 'remove', failRemove: true }) } },
      { id: 'pn-compose', label: 'New message', hint: 'Recipient · sender · text · send', patch: { pn: Object.assign({}, active, { view: 'compose', tab: 'messages' }) } },
      { id: 'pn-calling', label: 'Calling', hint: 'Connected call · mute · speaker · end', patch: { pn: Object.assign({}, active, { call: { stage: 'connected', name: 'Ana', num: '+1 (555) 010-4415', dir: 'out', secs: 42, via: 'n1' } }) } },
      // 03-nov V3.1: the call-alerts demo is no longer in the user UI (Mariana); this scenario keeps the sheet reachable for QA.
      { id: 'pn-uk-kyc', label: '3 · UK · ID check needed', hint: 'Main button reads Verify your ID to continue · tap: scroll to the ID check, highlight, focus Verify', patch: { pn: { open: true, view: 'review', path: 'new', kind: 'internet', country: 'GB', pick: '+44 7700 900738', period: 'monthly', kyc: '', sheet: '', numbers: [], callerId: '' } } },
      { id: 'pn-alerts', label: 'QA · call alerts sheet (internal)', hint: 'Internal: simulated permission moment, not shown to users', patch: { pn: { open: true, view: 'done', numbers: [N1], callerId: 'n1', sheet: 'alerts' } } },
      { id: 'pn-success', label: 'Number ready', hint: 'Included vs how it works · where calls ring · Go to my number', patch: { pn: { open: true, view: 'done', numbers: [N1], callerId: 'n1' } } },
      { id: 'pn-ola-consent', label: 'V2 · Turn on Ola (consent)', hint: 'Off by default · consent per number', mode: 'v2', patch: { pn: Object.assign({}, active, { view: 'ola', olaFor: 'n1', sheet: 'olaConsent' }) } },
      { id: 'pn-ola-settings', label: 'V2 · Manage · Ola on', hint: 'Ola area in Manage number · mode · hours · callers · greeting · pause', mode: 'v2', patch: { pn: v2(OLA(), { view: 'ola', olaFor: 'n1' }) } },
      { id: 'pn-ola-screen', label: 'V2 · Ola screens a call (Ask)', hint: 'Unknown caller → Screen with Ola → decide', mode: 'v2', patch: { pn: v2(OLA(), { autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-always', label: 'V2 · Always · unknown caller', hint: 'Ola answers first', mode: 'v2', patch: { pn: v2(OLA({ mode: 'always' }), { autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-known', label: 'V2 · Always · known caller', hint: 'Unknown-only filter → rings normally', mode: 'v2', patch: { pn: v2(OLA({ mode: 'always' }), { autoIncoming: 'ana' }) } },
      { id: 'pn-ola-noanswer', label: 'V2 · When I don\u2019t answer · 10 s', hint: 'Rings 10 s → Ola · Answer cancels timer', mode: 'v2', patch: { pn: v2(OLA({ mode: 'noanswer', wait: 10 }), { autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-fail', label: 'V2 · Ola fails mid-screening', hint: 'Partial transcript · Answer now · saved', mode: 'v2', patch: { pn: v2(OLA({ mode: 'always' }), { failOla: true, autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-sched-0859', label: 'V2 · Hours · Mon 08:59', hint: 'Lisbon Mon–Fri 09–18 · All callers → manual', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched', audience: 'all' }), { clock: '2026-10-26T08:59:00Z', autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-sched-0900', label: 'V2 · Hours · Mon 09:00', hint: 'Inside → Ola answers', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched', audience: 'all' }), { clock: '2026-10-26T09:00:00Z', autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-sched-1800', label: 'V2 · Hours · Mon 18:00', hint: 'End is exclusive → manual', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched', audience: 'all' }), { clock: '2026-10-26T18:00:00Z', autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-sched-sat', label: 'V2 · Hours · Sat 12:00', hint: 'Weekend off → manual', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched', audience: 'all' }), { clock: '2026-10-31T12:00:00Z', autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-sched-edit', label: 'V2 · Edit Ola hours', hint: 'Draft · Save / Cancel / Discard · time zone', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched' }), { view: 'ola', olaFor: 'n1' }) } },
      { id: 'pn-ola-sched-empty', label: 'V2 · Hours · none set', hint: 'Scheduled with no window → error', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched', days: OFF() }), { view: 'sched', olaFor: 'n1', sched: { days: OFF(), tz: 'Europe/Lisbon' } }) } },
      { id: 'pn-ola-sched-overlap', label: 'V2 · Hours · overlap', hint: 'Two windows overlap → Save blocked', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched' }), { view: 'sched', olaFor: 'n1', schedDay: 0, sched: { tz: 'Europe/Lisbon', days: OFF({ 0: { on: true, iv: [{ s: '09:00', e: '18:00', all: false, next: false }, { s: '17:00', e: '20:00', all: false, next: false }] } }) } }) } },
      { id: 'pn-ola-sched-overnight', label: 'V2 · Hours · overnight', hint: 'Mon 22:00 → Tue 07:00 · Tue shows From Monday', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched' }), { view: 'sched', olaFor: 'n1', schedDay: 1, sched: { tz: 'Europe/Lisbon', days: OFF({ 0: { on: true, iv: [{ s: '22:00', e: '07:00', all: false, next: true }] } }) } }) } },
      { id: 'pn-ola-paused', label: 'V2 · Ola paused', hint: 'Pause wins over any mode', mode: 'v2', patch: { pn: v2(OLA({ mode: 'always', pauseUntil: Date.parse('2026-10-26T11:00:00Z') }), { clock: '2026-10-26T10:00:00Z' }) } },
      { id: 'pn-ola-off', label: 'V2 · Ola off (no consent)', hint: 'Incoming rings normally', mode: 'v2', patch: { pn: Object.assign({}, active, { autoIncoming: 'unknown' }) } },
      { id: 'pn-ola-two-lines', label: 'V2 · Two lines · own Ola', hint: 'Travel: Always · Work: Off', mode: 'v2', patch: { pn: Object.assign({}, active, { numbers: [N1, N2], ola: { n1: OLA({ mode: 'always' }) } }) } },
      { id: 'pn-ola-away', label: 'V2 · While you were away', hint: 'Unread Ola activity · open detail', mode: 'v2', patch: { pn: v2(OLA({ mode: 'sched' }), { recents: [OLA_REC].concat(RECENTS) }) } },
      { id: 'pn-ola-notranscript', label: 'V2 · Transcript unavailable', hint: 'Activity detail without transcript', mode: 'v2', patch: { pn: v2(OLA(), { view: 'activity', act: 'r9', recents: [Object.assign({}, OLA_REC, { transcript: [], read: true })].concat(RECENTS) }) } },
    ],
  });
})();

;
// PN-01 · flow — Numbers tab (Lab-only fifth tab). State namespace: `pn`. Never touches er/op/fc.
// 27-out-2026 · reunião Phone Number: acquisition = 3 screens (landing → number country → number + subscription).
// No intro, no number-type choice, no forwarding, no mandatory pick step, no separate price sheet. One product:
// "Holafly number" (in-app, over Wi-Fi/data). Subscription Monthly / Annual on the last screen, Monthly preselected (27-out, Pedro).
// Annual = 12 × monthly (synthetic demo convention, no discount). Legacy eSIM/forwarded fixtures are dropped on load (schema 3).
// Phone Number 2.0 (20-out-2026): cinematic first use (3 moments, skippable, persisted), recommended number,
// honest review (What you can do / Important to know), full simulated call states, renewal with consent.
// Everything is simulated locally. No OTP/KYC/porting/carrier claims. Prices are demo values.
// 03-nov-2026 · V3 (usability test, 5 sessions + Daily Lab Sync 03-nov): every "verification codes may not arrive" warning is
// removed (aligned: a BTS SMS solution covers banking authentication; no guarantee is claimed either). First visit to Numbers
// shows a 4-screen onboarding once (KEY), returning visits go straight to the landing or the hub. Landing leads with the value
// proposition, benefits apart from requirements; plan screen shows how it works + allowance + billing; ready screen separates what
// is included from how it works; dashboard gets Copy and explicit internet states; Manage explains removal (eSIM not affected).
HOLAFLY_LAB.registerFlow('PN-01', (function () {
  const flow = {};
  const KEY = 'holafly.lab.pn.introSeen';
  const seen = () => { try { return window.localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const markSeen = () => { try { window.localStorage.setItem(KEY, '1'); } catch (e) {} };
  const POOL = {
    US: ['+1 (555) 010-2471', '+1 (555) 010-3388', '+1 (555) 010-5902'],
    GB: ['+44 7700 900738', '+44 7700 900155', '+44 7700 900412'],
    CA: ['+1 (555) 010-1180', '+1 (555) 010-1264', '+1 (555) 010-1307'],
  };
  const CTRY = {
    US: { name: 'United States', price: '€2.99', kyc: false, note: 'Calls and texts with US numbers' },
    GB: { name: 'United Kingdom', price: '€3.49', kyc: true, note: 'ID check needed for UK numbers' },
    CA: { name: 'Canada', price: '€2.99', kyc: false, note: 'Calls and texts with Canadian numbers' },
  };
  POOL.MX = [];
  CTRY.MX = { name: 'Mexico', price: '€2.99', kyc: false, note: 'Calls and texts with Mexican numbers' };
  const ORDER = ['US', 'GB', 'CA', 'MX'];
  // Demo prices (fixtures, not commercial). No annual fixture exists → annual = 12 × monthly, no discount (synthetic convention).
  const eur = n => '\u20ac' + n.toFixed(2);
  const amt = cc => parseFloat(String((CTRY[cc] || CTRY.US).price).replace(/[^0-9.]/g, '')) || 0;
  // 27-out (Pedro) · 30-day pass: one payment, no subscription, never renews. Demo convention: monthly + €1.00.
  // 05-nov: 7-day pass (one-time tab). Demo convention like the 30-day pass: 60 % of the monthly price. Prototype value, to validate.
  const priceOf = (cc, per) => eur(per === 'annual' ? Math.round(amt(cc) * 1200) / 100 : per === 'pass' ? Math.round((amt(cc) + 1) * 100) / 100 : per === 'week' ? Math.round(amt(cc) * 60) / 100 : amt(cc));
  const isPass = p => p === 'pass' || p === 'week';
  const passDays = p => (p === 'week' ? 7 : 30);
  const PER = { monthly: { unit: '/ month', every: 'Every month', label: 'Monthly', note: 'Billed every month' }, annual: { unit: '/ year', every: 'Every year', label: 'Annual', note: 'Billed once a year' }, pass: { unit: '/ 30 days', every: 'One payment', label: '30-day pass', note: 'One payment · No subscription' }, week: { unit: '/ 7 days', every: 'One payment', label: '7-day pass', note: 'One payment · No subscription' } };
  const PERIODS = ['monthly', 'annual', 'pass', 'week'];
  const PLAN_TABS = [{ id: 'sub', label: 'Subscription', ids: ['monthly', 'annual'] }, { id: 'once', label: 'One-time pass', ids: ['pass', 'week'] }];
  // 27-out · phone contacts (fictional, reserved ranges). Visible only after the simulated OS permission is granted.
  const CONTACTS = [['Ana', '+44 7700 900517'], ['Carlos M\u00e9ndez', '+1 (555) 010-3021'], ['Julia Costa', '+44 7700 900534'], ['Luc\u00eda Fern\u00e1ndez', '+1 (555) 010-7788'], ['Marco Rossi', '+44 7700 900623'], ['Sofia Lee', '+1 (555) 010-5531'], ['Strand Lodge London', '+44 20 7946 0958'], ['Tom Becker', '+44 7700 900188']].map((c, i) => ({ id: 'c' + (i + 1), name: c[0], num: c[1] }));
  const split = s => { const m = /^(\D*)(\d+)([.,]\d+)?$/.exec(String(s || '')); return m ? { cur: m[1], whole: m[2], cents: m[3] || '' } : { cur: '', whole: String(s || ''), cents: '' }; };
  const perOf = n => (n && (n.period === 'annual' || n.period === 'pass' || n.period === 'week')) ? n.period : 'monthly';
  const addPeriod = (d, per) => { const x = new Date(d.getTime()); const day = x.getDate(); if (per === 'annual') x.setFullYear(x.getFullYear() + 1); else x.setMonth(x.getMonth() + 1); if (x.getDate() !== day) x.setDate(0); return x; };
  // 22-out · V2 number types. eSIM Number is a PROPOSED voice/SMS-capable eSIM service: no carrier, price or OTP
  // support is confirmed. Availability, assignment and capabilities below are illustrative fixtures.
  const ESIM = {
    US: { ok: true, choose: true, pool: ['+1 (555) 010-4096', '+1 (555) 010-4127', '+1 (555) 010-4183'] },
    GB: { ok: true, choose: false, pool: ['+44 7700 900861'] },
    CA: { ok: false }, MX: { ok: false },
  };
  const PLANS = {
    voice: { title: 'Calls + texts', sub: 'A full mobile line', rows: [['call', 'Calls', 'Mobile network', true], ['sms', 'Texts', 'Mobile network', true], ['data_usage', 'Data', 'Not included', false]] },
    sms: { title: 'Texts only', sub: 'For texts, without calls', rows: [['call', 'Calls', 'Not included', false], ['sms', 'Texts', 'Mobile network', true], ['data_usage', 'Data', 'Not included', false]] },
  };
  const THREADS_PREVIEW = [['Hotel Gracery Shinjuku', 'Your room is confirmed for Nov 12.', 'sms'], ['Ana', 'Incoming call', 'call']];
  const typeOf = n => !n ? 'none' : n.kind === 'existing' ? 'existing' : (n.type || 'internet');
  const TYPE_LABEL = { existing: 'Forwarded number', esim: 'eSIM Number', internet: 'Holafly number', none: '' };
  const TYPE_ICON = { existing: 'phone_forwarded', esim: 'sim_card', internet: 'wifi_calling_3', none: 'call' };
  const LIM = {
    internet: [['wifi_calling_3', 'Calls and texts in Holafly', 'They ring in the Holafly app over Wi-Fi or mobile data. No connection, no calls or texts.'], ['sim_card', 'Your main number stays', 'Your SIM, your number and WhatsApp keep working as they do.'], ['person', 'A normal call for them', 'The other person sees a regular call or text from this number.'], ['emergency', 'Emergency calls', 'Not supported. Use your phone\u2019s dialer.'], ['swap_horiz', 'Transfers', 'You can\u2019t move this number to another carrier.']],
    esim: [['install_mobile', 'eSIM', 'Your phone must support eSIM.'], ['call', 'Phone apps', 'Calls and texts use your Phone and Messages apps.'], ['emergency', 'Emergency calls', 'Not confirmed. Use your phone\u2019s dialer.']],
    existing: [['payments', 'Carrier charges', 'Your carrier may charge for forwarding.'], ['sms', 'Texts', 'They stay on your home SIM.'], ['emergency', 'Emergency calls', 'Use your phone\u2019s dialer.']],
    none: [['wifi_calling_3', 'Calls and texts in Holafly', 'They ring in the Holafly app over Wi-Fi or mobile data.'], ['sim_card', 'Your main number stays', 'Nothing changes on your SIM or WhatsApp. The other person sees a normal call or text.'], ['emergency', 'No emergency calls', 'Use your phone\u2019s dialer.'], ['swap_horiz', 'No number transfers', 'You can\u2019t bring your number or move this one to another carrier.'], ['data_usage', 'Calls and texts, not data', '100 minutes and 50 texts per plan period. Mobile data is not included.']],
  };
  // 25-out · V4: schema v2 persists the whole PN domain (numbers, threads, activity, drafts, Ola per number).
  const NETS = ['online', 'offline', 'reconnecting', 'failed'];
  const netOff = self => (self.state.labConn || 'online') === 'offline' || ['offline', 'reconnecting', 'failed'].indexOf((self.state.pn || {}).net) !== -1;
  const PKEY = 'holafly.lab.pn.state'; const SCHEMA = 3;
  const PERSIST = ['numbers', 'callerId', 'threads', 'recents', 'ola', 'drafts', 'draft', 'to', 'ctPerm'];
  const LIVE = ['dialing', 'ringing', 'connected', 'incoming', 'screening'];
  let memOnly = false;
  const loadP = () => { try { const r = JSON.parse(window.localStorage.getItem(PKEY) || 'null'); return (r && typeof r === 'object') ? r : {}; } catch (e) { memOnly = true; return {}; } };
  const saveP = pn => {
    try {
      const o = { v: SCHEMA }; PERSIST.forEach(k => { if (pn[k] !== undefined) o[k] = pn[k]; });
      const c = pn.call; if (c && LIVE.indexOf(c.stage) !== -1) o.live = { name: c.title || c.name, num: c.num, via: c.via, dir: c.dir, stage: c.stage, secs: c.secs || 0, lines: (c.lines || []).slice(0, pn.screenN || 0), policy: c.policy || null };
      window.localStorage.setItem(PKEY, JSON.stringify(o));
    } catch (e) { memOnly = true; }
  };
  const ST_LABEL = { pending: 'Install pending', installed: 'Activation pending', actfail: 'Activation failed', active: 'Active', expired: 'Expired' };
  const fmtDate = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  // A live call never survives a reload as "connected": it becomes ONE interrupted activity, partial transcript kept.
  // Schema 3 (27-out): one product. eSIM/forwarded numbers from older sessions are DROPPED (not converted) with their threads,
  // calls and Ola settings; Holafly (internet) numbers are kept and get period 'monthly' (they were 30-day). PN-01 keys only.
  const LEGACY = n => !n || n.kind === 'existing' || n.type === 'esim';
  const migrate = P => {
    if (!P || !Object.keys(P).length || (P.v || 0) >= SCHEMA) return P || {};
    const all = Array.isArray(P.numbers) ? P.numbers : [];
    const drop = all.filter(LEGACY).map(n => n && n.id);
    const numbers = all.filter(n => !LEGACY(n)).map(n => Object.assign({}, n, { type: 'internet', period: n.period === 'annual' ? 'annual' : 'monthly' }));
    if (numbers.length && !numbers.some(n => n.primary)) numbers[0] = Object.assign({}, numbers[0], { primary: true });
    const ola = Object.assign({}, P.ola || {}); drop.forEach(id => { delete ola[id]; });
    const out = Object.assign({}, P, { v: SCHEMA, numbers, ola, threads: (P.threads || []).filter(t => drop.indexOf(t.to) === -1), recents: (P.recents || []).filter(r => drop.indexOf(r.via) === -1), callerId: numbers.some(n => n.id === P.callerId) ? P.callerId : (numbers[0] ? numbers[0].id : '') });
    ['kind', 'plan', 'installFor', 'method'].forEach(k => { delete out[k]; });
    try { window.localStorage.setItem(PKEY, JSON.stringify(out)); window.localStorage.removeItem(KEY); } catch (e) { memOnly = true; }
    return out;
  };
  const hydrate = () => {
    const P = migrate(loadP()); const recents = Array.isArray(P.recents) ? P.recents.slice() : [];
    if (P.live) {
      const L0 = P.live;
      recents.unshift({ id: 'r' + Date.now(), name: L0.name, num: L0.num, via: L0.via, dir: 'interrupted', t: 'Interrupted', at: new Date().toISOString(), dur: '', outcome: 'interrupted', handledBy: L0.stage === 'screening' ? 'ola' : 'you', transcript: L0.lines || [], partial: L0.stage === 'screening', policy: L0.policy, reason: L0.policy ? L0.policy.reason : '', decision: L0.stage === 'screening' ? 'failed' : '', read: false });
      try { const o = Object.assign({}, P, { recents }); delete o.live; window.localStorage.setItem(PKEY, JSON.stringify(o)); } catch (e) { memOnly = true; }
    }
    return Object.assign({}, P, { recents });
  };
  flow.defaultState = function () { const P = hydrate(); return { pn: {
    open: false, view: 'home', introStep: 0, howOpen: false, demo: '',
    tab: 'calls', path: '', country: 'US', pick: '', pickMore: false, q: '', kyc: '', kycFail: false, period: 'monthly', pickDraft: '', carrier: '', carrierRes: 'likely',
    reviewOpen: '', numbers: P.numbers || [], callerId: P.callerId || '', threads: P.threads || [], recents: P.recents || [], dial: '', dialErr: '', call: null, sheet: '', draft: P.draft || '', drafts: P.drafts || {}, thread: '', detail: '', act: '',
    actN: 0, screenN: 0, to: P.to || '', composeErr: '', composeStage: '', fresh: '',
    kind: 'internet', plan: 'voice', compareOpen: false, os: 'ios', installing: false, installFor: '', installFromAct: false, actErr: false, failNext: false, device: 'ok',
    method: 'auto', sys: '', instErr: false, failInstall: false, failAct: false, svcN: 0, svcErr: false, compatN: 0, compatDone: false,
    ctPerm: P.ctPerm || '', ctQ: '', permAsk: false, permFor: '', ctPick: '',
    ola: P.ola || {}, olaFor: '', failOla: false, clock: '', callF: 'all', callQ: '', msgQ: '', sched: null, schedDirty: false, schedDay: -1, copyFrom: 0, copyIn: [], labelDraft: '', copyTxt: '', pendingCall: null, autoIncoming: '', mod: false,
  } }; };
  const set = (self, patch) => {
    self.setState(x => ({ pn: Object.assign({}, x.pn, patch) }));
    if (patch && (PERSIST.some(k => k in patch) || 'call' in patch)) window.setTimeout(() => saveP(self.state.pn || {}), 0);
  };
  const log = (self, n, x) => HOLAFLY_LAB.log(self, n, x || {});
  const TINTS = ['var(--color-magenta-100)', 'var(--bg-brand-blue, #BFEBFF)', 'var(--bg-brand-yellow, #FFF0AB)', 'var(--color-green-100, #e2f6ec)'];
  const avatar = (name, size) => {
    const n = String(name || '').trim();
    const isNum = !n || /^[+0-9(]/.test(n) || n === 'Unknown' || n === 'Unknown caller';
    const ini = isNum ? '' : n.split(/[\s·]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
    return { ini, isNum, style: 'width:' + size + 'px;height:' + size + 'px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:' + Math.round(size * 0.36) + 'px;color:var(--text-primary);background:' + (isNum ? 'var(--bg-secondary)' : TINTS[h % TINTS.length]) };
  };
  const fmtSecs = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  const digits = s => String(s || '').replace(/[^0-9]/g, '');
  const MOD = (() => { try { return /[?&]mod=1(&|$)/.test(window.location.search); } catch (e) { return false; } })();
  const effStatus = (n, now) => {
    if (!n) return 'none'; const st = n.status || 'active'; if (st !== 'active') return st;
    const d = Date.parse(n.renews || ''); if (!n.autoRenew && d && d + 86400000 <= now.getTime()) return 'expired';
    return 'active';
  };
  const daysTo = (n, now) => { const d = Date.parse((n && n.renews) || ''); return d ? Math.ceil((d - now.getTime()) / 86400000) : 99; };
  // Central capability matrix: governs UI AND handlers (deep links, retry, callback, Ola).
  const CAP = (n, v2, now) => {
    const t = typeOf(n); const st = effStatus(n, now);
    const c = { type: t, status: st, active: st === 'active', callOut: false, callIn: false, textOut: false, ola: false, why: '' };
    if (!n) { c.whyCall = c.whyText = 'Get a number first.'; return c; }
    if (st === 'expired') c.why = 'This number expired. History stays read-only.';
    else if (st === 'pending') c.why = 'Install your eSIM first.';
    else if (st !== 'active') c.why = 'Activate your number first.';
    else if (t === 'internet') Object.assign(c, { callOut: true, callIn: true, textOut: true, ola: !!v2 });
    else if (t === 'esim') Object.assign(c, { callOut: n.plan !== 'sms', callIn: n.plan !== 'sms', textOut: true });
    else if (t === 'existing') Object.assign(c, { callIn: true });
    c.whyCall = c.callOut ? '' : (c.why || (t === 'existing' ? 'Forwarded numbers only receive calls.' : 'This eSIM Number is texts only.'));
    c.whyText = c.textOut ? '' : (c.why || 'Texts stay on your home SIM.');
    return c;
  };
  // Ola · per-number config. V2 makes Ola available; it never equals consent. New line: Off + Ask each time.
  const OLA0 = () => ({ on: false, consent: false, mode: 'ask', wait: 20, audience: 'unknown', pauseUntil: 0, tz: '', tzOk: false, name: 'Lucas', lang: 'en', greeting: '', days: [0, 1, 2, 3, 4, 5, 6].map(i => ({ on: i < 5, iv: i < 5 ? [{ s: '09:00', e: '18:00', all: false, next: false }] : [] })) });
  const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DAYL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const GREET = { en: n => 'Hi, this is Ola, ' + n + '\u2019s call assistant. May I ask who\u2019s calling and why?', es: n => 'Hola, soy Ola, la asistente de llamadas de ' + n + '. \u00bfQui\u00e9n llama y por qu\u00e9?', pt: n => 'Ol\u00e1, aqui \u00e9 a Ola, assistente de chamadas de ' + n + '. Posso saber quem fala e porqu\u00ea?' };
  const DEC = { answered: 'Answered', message: 'Message taken', declined: 'Declined', reply: 'Reply drafted', later: 'Saved for later', ended: 'Screening ended', failed: 'Didn\u2019t finish' };
  const TZS = ['Europe/Lisbon', 'Europe/Madrid', 'Europe/London', 'America/New_York', 'America/Mexico_City', 'Asia/Tokyo'];
  const devTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Lisbon'; } catch (e) { return 'Europe/Lisbon'; } };
  const hm = s => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(s || '')); return m ? (+m[1]) * 60 + (+m[2]) : -1; };
  const fmtHm = m => String(Math.floor((m % 1440) / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  // Wall clock in the SAVED IANA zone (DST-safe: a repeated hour falls in the window both times; a skipped hour never happens).
  const wallWeek = (d, tz) => {
    try {
      const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(x => { p[x.type] = x.value; });
      return DAYN.indexOf(p.weekday) * 1440 + (+p.hour % 24) * 60 + (+p.minute);
    } catch (e) { return -1; }
  };
  // Windows are [start, end) in week-minutes; an overnight window belongs to its start day.
  const windows = days => { const w = []; (days || []).forEach((d, i) => { if (!d.on) return; (d.iv || []).forEach(iv => { const b = i * 1440; if (iv.all) { w.push({ a: b, b: b + 1440, day: i }); return; } const s = hm(iv.s), e = hm(iv.e); if (s < 0 || e < 0) return; w.push({ a: b + s, b: b + (iv.next ? 1440 + e : e), day: i }); }); }); return w.filter(x => x.b > x.a); };
  const schedErrors = (days, needOne) => {
    const errs = [];
    (days || []).forEach((d, i) => { if (!d.on) return; (d.iv || []).forEach(iv => { if (iv.all) return; const s = hm(iv.s), e = hm(iv.e); if (s < 0 || e < 0) errs.push(DAYL[i] + ': use HH:MM times.'); else if (!iv.next && e <= s) errs.push(DAYL[i] + ': end must be after start, or tick Ends next day.'); else if (iv.next && e >= s) errs.push(DAYL[i] + ': an overnight window must end before it starts again.'); }); });
    const flat = []; windows(days).forEach(x => { if (x.b > 10080) { flat.push({ a: x.a, b: 10080, day: x.day }); flat.push({ a: 0, b: x.b - 10080, day: x.day }); } else flat.push(x); });
    outer: for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) if (flat[i].a < flat[j].b && flat[j].a < flat[i].b) { errs.push(flat[i].day === flat[j].day ? 'Overlap on ' + DAYL[flat[i].day] + ': two windows cover the same time.' : 'Overlap: ' + DAYL[flat[i].day] + ' and ' + DAYL[flat[j].day] + ' cover the same time.'); break outer; }
    if (needOne && !windows(days).length) errs.push('Add at least one time window.');
    return errs.filter((x, i, a) => a.indexOf(x) === i);
  };
  const covers = (days, m) => m < 0 ? null : (windows(days).find(x => (m >= x.a && m < x.b) || (m + 10080 >= x.a && m + 10080 < x.b)) || null);
  const nextEdge = (days, m) => {
    const w = windows(days); if (!w.length || m < 0) return null;
    const cur = covers(days, m);
    if (cur) return { inside: true, at: ((m >= cur.a && m < cur.b) ? cur.b : cur.b - 10080) % 10080 };
    let best = null; w.forEach(x => { [x.a, x.a + 10080].forEach(a => { if (a > m && (best === null || a < best)) best = a; }); });
    return best === null ? null : { inside: false, at: best % 10080 };
  };
  const edgeLabel = at => DAYN[Math.floor(at / 1440) % 7] + ' ' + fmtHm(at % 1440);
  const schedSum = days => { const parts = []; let i = 0; while (i < 7) { const d = days[i]; if (!d.on || !d.iv.length) { i++; continue; } const key = JSON.stringify(d.iv); let j = i; while (j + 1 < 7 && days[j + 1].on && JSON.stringify(days[j + 1].iv) === key) j++; parts.push((j > i ? DAYN[i] + '\u2013' + DAYN[j] : DAYN[i]) + ' ' + d.iv.map(iv => iv.all ? 'all day' : iv.s + '\u2013' + iv.e + (iv.next ? ' +1' : '')).join(', ')); i = j + 1; } return parts.length ? parts.join(' \u00b7 ') : 'No hours'; };
  flow.schedTest = { windows, covers, wallWeek, schedErrors, nextEdge };
  flow.vals = function (self) {
    const s = self.state; const pn = s.pn || flow.defaultState().pn;
    const ola = !!(s.labOla || {})['PN-01'];
    const netSt = NETS.indexOf(pn.net) !== -1 ? pn.net : ((s.labConn || 'online') === 'offline' ? 'offline' : (s.labConn === 'degraded' ? 'reconnecting' : 'online'));
    const offline = netSt !== 'online';
    const v = {};
    const nums = pn.numbers || [];
    const cid = nums.find(n => n.id === pn.callerId) || nums.find(n => n.primary) || nums[0] || null;
    const go = (view, extra) => set(self, Object.assign({ view, sheet: '' }, extra || {}));
    const now = pn.clock ? new Date(pn.clock) : new Date();
    const ownId = cid ? cid.id : '';
    const capOf = n => CAP(n, ola, now);
    const cfgOf = id => Object.assign(OLA0(), (pn.ola || {})[id] || {});
    const setCfg = (id, patch) => { const all = self.state.pn.ola || {}; set(self, { ola: Object.assign({}, all, { [id]: Object.assign(OLA0(), all[id] || {}, patch) }) }); };
    const chip = on => 'min-height:36px;padding:0 14px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-caption-mobile);font-weight:700;white-space:nowrap;flex-shrink:0;transition:background .16s ease, border-color .16s ease;border:1px solid ' + (on ? 'var(--text-primary)' : 'var(--border-subtle)') + ';background:' + (on ? 'var(--bg-secondary)' : 'var(--bg-primary)') + ';color:var(--text-primary)';
    // Verified copy: success only when the clipboard confirms; otherwise a sheet with selectable text.
    const copyV = (txt, okMsg) => { const fail = () => set(self, { sheet: 'copyFb', copyTxt: txt }); try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => self.flashToast(okMsg), fail); else fail(); } catch (e) { fail(); } };
    const shareN = n => {
      if (!n) return; const txt = 'My Holafly ' + n.label + ' number: ' + n.e164;
      try { if (navigator.share) { navigator.share({ text: txt }).then(() => { self.flashToast('Number shared'); log(self, 'pn_number_shared', {}); }, e => { if (!e || e.name !== 'AbortError') set(self, { sheet: 'share', copyTxt: txt }); }); return; } } catch (e) {}
      set(self, { sheet: 'share', copyTxt: txt });
    };
    const openThreadFor = (owner, name, num, draftTxt, extra) => {
      const x = self.state.pn; const dg = digits(num);
      const ex = (x.threads || []).find(t => t.to === owner && digits(t.num) === dg);
      const id = ex ? ex.id : 't-' + owner + '-' + dg;
      const threads = ex ? x.threads : [{ id, name, num, unread: false, to: owner, msgs: [] }].concat(x.threads || []);
      const drafts = draftTxt ? Object.assign({}, x.drafts || {}, { [id]: draftTxt }) : (x.drafts || {});
      set(self, Object.assign({ call: null, view: 'thread', thread: id, threads, drafts, open: true, sheet: '' }, extra || {}));
    };
    const olaState = n => {
      if (!n || !ola) return { key: 'none', label: '', sub: '' };
      const cap = capOf(n);
      if (!cap.ola) return { key: 'unavail', label: 'Unavailable', sub: cap.type === 'esim' ? 'eSIM calls ring in your Phone app.' : cap.type === 'existing' ? 'Not on forwarded calls.' : (cap.why || 'Not on this line.') };
      const o = cfgOf(n.id); const tz = o.tz || devTz();
      if (!o.on) return { key: 'off', label: 'Off', sub: 'Calls ring as normal.' };
      if (o.pauseUntil && now.getTime() < o.pauseUntil) return { key: 'paused', label: 'Paused until ' + new Date(o.pauseUntil).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: tz }), sub: 'Your mode comes back after that.' };
      const who = o.audience === 'all' ? 'all callers' : 'unknown callers';
      if (o.mode === 'ask') return { key: 'ready', label: 'Ready when you ask', sub: 'Tap Screen with Ola on ' + who + '.' };
      if (o.mode === 'noanswer') return { key: 'active', label: 'Active now', sub: 'Answers ' + who + ' after ' + o.wait + ' s.' };
      if (o.mode === 'always') return { key: 'active', label: 'Active now', sub: 'Answers ' + who + ' first.' };
      const ne = nextEdge(o.days, wallWeek(now, tz));
      if (!ne) return { key: 'off', label: 'No hours set', sub: 'Add hours in When Ola answers.' };
      return ne.inside ? { key: 'active', label: 'Active now', sub: 'Until ' + edgeLabel(ne.at) + ' \u00b7 ' + tz } : { key: 'sched', label: 'Scheduled for ' + edgeLabel(ne.at), sub: tz + ' \u00b7 ' + who };
    };
    // ONE decision order for every incoming call (hub preview, incoming, scenarios). Snapshot is frozen on the call.
    const route = (n, caller) => {
      const cap = capOf(n); const at = now.toISOString();
      const snap = (kind, reason, extra) => Object.assign({ kind, reason, at, v2: ola, mode: n && cap.ola ? cfgOf(n.id).mode : 'none' }, extra || {});
      if (!n || !cap.active) return snap('none', cap.why || 'No active number');
      if (!cap.callIn) return snap('none', cap.whyCall);
      if (cap.type === 'esim') return snap('manual', 'eSIM Number \u00b7 rings in your Phone app');
      if (cap.type === 'existing') return snap('manual', 'Forwarded call \u00b7 no Ola');
      if (offline) return snap('offline', 'Offline');
      if (!ola) return snap('manual', 'V1 \u00b7 no Ola');
      const o = cfgOf(n.id);
      if (!o.on || !o.consent) return snap('manual', 'Ola is off');
      if (o.pauseUntil && now.getTime() < o.pauseUntil) return snap('manual', 'Ola is paused');
      if (o.audience !== 'all' && caller.known) return snap('manual', 'Known caller \u00b7 Ola answers unknown callers only');
      if (o.mode === 'ask') return snap('ask', 'Ask each time');
      if (o.mode === 'noanswer') return snap('timer', 'When I don\u2019t answer \u00b7 ' + o.wait + ' s', { wait: o.wait });
      if (o.mode === 'always') return snap('ola', 'Always');
      return covers(o.days, wallWeek(now, o.tz || devTz())) ? snap('ola', 'Inside When Ola answers') : snap('manual', 'Outside When Ola answers');
    };
    v.pnOpen = !!pn.open;
    v.pnOla = ola;
    v.pnOffline = offline;
    v.pnHasNumber = nums.length > 0;
    v.pnNoNumber = nums.length === 0;
    ['home', 'intro', 'path', 'country', 'plan', 'pick', 'compat', 'review', 'existing', 'activating', 'install', 'installed', 'service', 'done', 'thread', 'dialer', 'detail', 'compose', 'ola', 'sched', 'activity'].forEach(k => { v['pnV_' + k] = pn.view === k; });
    // 27-out · removed acquisition steps never come back: legacy views/sheets (scenarios, old state) normalise to the new flow.
    const LEGV = { path: 'home', existing: 'home', plan: 'country', compat: 'country', pick: 'review', install: 'home', installed: 'home', service: 'home' };
    const LEGS = ['price', 'compare', 'compatHelp', 'olaEsim', 'esimHelp', 'codeHelp'];
    if ((LEGV[pn.view] || LEGS.indexOf(pn.sheet) !== -1 || pn.kind !== 'internet' || pn.path === 'existing') && !self._pnNorm) {
      self._pnNorm = 1;
      window.setTimeout(() => { self._pnNorm = 0; const x = self.state.pn || {}; const to = LEGV[x.view] ? (LEGV[x.view] === 'review' && !x.pick ? 'country' : LEGV[x.view]) : x.view; set(self, { view: to, sheet: LEGS.indexOf(x.sheet) !== -1 ? '' : x.sheet, kind: 'internet', path: 'new', plan: 'voice' }); }, 0);
    }
    // 26-out · Ola settings live inside Manage number: legacy view 'ola' (deep links, scenarios) renders Manage for olaFor.
    if (pn.view === 'ola') { v.pnV_ola = false; v.pnV_detail = true; }
    v.pnSbLight = { time: '9:41', tone: 'light' };
    v.pnIntroOn = pn.view === 'intro'; // 03-nov · V3 onboarding (4 screens, first visit)
    v.pnHomeEmpty = pn.view === 'home' && !nums.length;
    v.pnLandingFromIntro = !!pn.introHandoff && Date.now() - pn.introHandoff < 4000;
    v.pnLandingCls = v.pnLandingFromIntro ? 'pn-landing pn-landing--handoff' : 'pn-landing';
    v.pnHomeFull = pn.view === 'home' && nums.length > 0;
    v.pnSubOn = ['home', 'intro', 'done', 'activating'].indexOf(pn.view) === -1;
    v.pnNoDock = pn.view === 'intro';
    const isEsim = false; // 27-out · one product, no type choice
    v.pnBack = () => {
      if (pn.view === 'install') { if (pn.sys) { set(self, { sys: '' }); return; } v.pnInstallLater(); return; }
      if (pn.view === 'installed' || pn.view === 'service') { go('home', { installFromAct: false }); return; }
      if (pn.view === 'sched') { v.pnSchedCancel(); return; }
      const back = { country: 'home', review: 'country', done: 'home', thread: 'home', dialer: 'home', detail: 'home', compose: 'home', ola: 'home', activity: 'home' }[pn.view] || 'home';
      go(back);
    };
    const th0 = (pn.threads || []).find(t => t.id === pn.thread) || null;
    // 05-nov: the checkout carries its own destination header (flag + country over the explorer gradient), so the bar is just Back
    v.pnSubFlagOn = false; v.pnSubFlag = self.flag(pn.country || 'US');
    // 05-nov (c): Numbers Home and Manage sit on the page wash of the real tabs (Purchases/HolaCoins), never inside a gradient card
    v.pnTabCls = pn.view === 'review' ? 'pn-tab--co' : (pn.view === 'home' && (pn.numbers || []).length) ? 'pn-tab--home' : '';
    v.pnCoHead = pn.view === 'review'; v.pnHomeHead = v.pnHomeFull; v.pnNotCoHead = !v.pnCoHead && !v.pnHomeHead; v.pnSubOn = v.pnSubOn && !v.pnCoHead;
    v.pnCoHeadSb = { light: false };
    v.pnSubCls = pn.view === 'review' ? 'pn-sub--co' : '';
    v.pnSubTitle = pn.view === 'review' ? '' : ({ path: 'Get a number', country: 'Get a number', plan: 'eSIM service', compat: 'Check your phone', install: 'Install your eSIM', installed: 'eSIM installed', service: 'Activate your number', pick: 'Your new number', review: 'Review', existing: 'Use my existing number', dialer: 'Keypad', detail: 'Manage number', compose: 'New message', ola: 'Manage number', sched: 'When Ola answers', activity: 'Call details' })[pn.view] || (th0 ? th0.name : '');
    v.pnSubIsThread = pn.view === 'thread';
    const thAv = avatar(th0 ? th0.name : '', 36);
    v.pnSubAv = thAv.ini; v.pnSubAvStyle = thAv.style; v.pnSubAvIni = !thAv.isNum; v.pnSubAvNum = thAv.isNum;

    // ---- first-visit onboarding (03-nov · V3): 4 screens, skippable, swipeable, shown once (KEY + pn.introDone for storage-less runs).
    // Content is only what the test and the daily confirmed: value vs WhatsApp, main number untouched, rings in Holafly over internet,
    // clear plan before paying. No code, coverage or price promise.
    const step = Math.max(0, Math.min(3, pn.introStep || 0));
    // 03-nov · V3.1: four different photographs (no repeats) and four complementary messages. The fourth uses the
    // landing photograph in the landing's own framing, so "Get started" settles into the real landing instead of cutting.
    const INTRO = [
      { icon: 'travel_explore', img: 'lab/experiments/PN-01/assets/pn-03-suitcase-hero.png', pos: '50% 30%', title: 'A local number, wherever you go', body: 'An extra number for your trip, so hotels, restaurants and new contacts can reach you.' },
      { icon: 'sim_card', img: 'lab/experiments/PN-01/assets/pn-01-hat-call.png', pos: '50% 24%', title: 'Your main number stays yours', body: 'Your SIM, your number and WhatsApp keep working as they do. This one is extra.' },
      { icon: 'forum', img: 'lab/experiments/PN-01/assets/pn-05-waterfront.png', pos: '72% 20%', title: 'Calls and texts, all in one place', body: 'Make and receive them in the Holafly app, over Wi-Fi or mobile data.' },
      { icon: 'receipt_long', img: 'lab/experiments/PN-01/assets/pn-04-man-backpack.png', pos: '46% 22%', title: 'See your plan before you pay', body: 'Price, plan type, minutes, texts and renewal, all clear before you subscribe.' },
    ];
    const it = INTRO[step];
    v.pnIntroStep = step; v.pnIntroIcon = it.icon; v.pnIntroImg = it.img; v.pnIntroTitle = it.title; v.pnIntroBody = it.body;
    v.pnIntroImgStyle = 'object-position:' + it.pos;
    // direction of travel drives the slide motion (forward from the right, back from the left); a swipe in progress moves
    // the photo slower than the text (parallax) through the --dx custom property the pointer handlers write.
    v.pnIntroDirCls = 'pn-intro pn-intro--' + (pn.introDir === 'back' ? 'back' : 'fwd') + (step === 3 ? ' pn-intro--final' : '') + (pn.introLeaving ? ' pn-intro--leaving' : '');
    // crossfade: the previous photograph stays underneath while the new scene comes in (no dark gap between slides)
    const prevIt = typeof pn.introPrev === 'number' && pn.introPrev !== step ? INTRO[pn.introPrev] : null;
    v.pnIntroStyle = 'position:absolute;inset:0;z-index:7;overflow:hidden;touch-action:pan-y;background-color:#0b0f17' + (prevIt ? ';background-image:linear-gradient(rgba(8,12,20,.35),rgba(8,12,20,.6)),url(' + prevIt.img + ');background-size:cover;background-position:' + prevIt.pos : '');
    v.pnIntroPlans = ['monthly', 'annual', 'pass'].map(id => ({ label: PER[id].label, price: priceOf('US', id), unit: PER[id].unit }));
    v.pnIntroFrom = split(priceOf('US', 'monthly'));
    v.pnIntroFromCur = v.pnIntroFrom.cur; v.pnIntroFromWhole = v.pnIntroFrom.whole; v.pnIntroFromCents = v.pnIntroFrom.cents;
    v.pnIntroMsgs = (THREADS_PREVIEW).map((m, i) => ({ who: m[0], text: m[1], icon: m[2], style: '--i:' + i }));
    v.pnIntroCount = (step + 1) + ' of 4';
    v.pnIntroLast = step === 3; v.pnIntroNotLast = step < 3;
    v.pnIntro0 = step === 0; v.pnIntro1 = step === 1; v.pnIntro2 = step === 2; v.pnIntro3 = step === 3;
    v.pnIntroNotFirst = step > 0;
    // progress: past segments full, the current one fills (CSS), future ones empty
    const seg = i => 'pn-seg' + (i < step ? ' pn-seg--done' : i === step ? ' pn-seg--now' : '');
    v.pnSeg0 = seg(0); v.pnSeg1 = seg(1); v.pnSeg2 = seg(2); v.pnSeg3 = seg(3);
    v.pnIntro3Sub = ola ? 'Pick your line. Ola can screen calls, only if you turn it on.' : 'Pick an Internet or eSIM number.';
    const runDemo = () => {
      const tok = Date.now(); self._pnDemo = tok;
      set(self, { demo: 'dialing' });
      window.setTimeout(() => {
        if (self._pnDemo !== tok) return; set(self, { demo: 'ringing' });
        window.setTimeout(() => { if (self._pnDemo !== tok) return; set(self, { demo: 'connected' }); }, 1500);
      }, 1300);
    };
    const introGo = n => {
      if (n < 0 || n > 3) return;
      self._pnDemo = 0;
      set(self, { introStep: n, introPrev: step, introDir: n < step ? 'back' : 'fwd', howOpen: false, demo: '' });
      log(self, 'pn_intro_step', { step: n + 1 });
    };
    // Get started and Skip both mark the intro seen and return to where it was opened from (landing/hub by default).
    const introBack = () => { const back = pn.introFrom && pn.introFrom !== 'intro' ? pn.introFrom : 'home'; return [back, { introStep: 0, howOpen: false, introFrom: '' }]; };
    const reduce = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    // Get started: the text and plan cards lift away over the same photograph, then the landing takes over that photograph
    // (introHandoff tells the landing not to replay its own photo entrance).
    v.pnIntroFinish = () => {
      if (self._pnLeaving) return;
      self._pnDemo = 0; markSeen(); log(self, 'pn_intro_completed', {});
      const done = () => { self._pnLeaving = 0; const b = introBack(); go(b[0], Object.assign(b[1], { introDone: true, introLeaving: false, introHandoff: Date.now() })); };
      if (reduce()) { done(); return; }
      self._pnLeaving = 1; set(self, { introLeaving: true }); window.setTimeout(done, 420);
    };
    v.pnIntroNext = () => { if (step >= 3) v.pnIntroFinish(); else introGo(step + 1); };
    v.pnIntroPrev = () => introGo(step - 1);
    v.pnIntroSkip = () => { self._pnDemo = 0; markSeen(); const b = introBack(); go(b[0], Object.assign(b[1], { introDone: true })); log(self, 'pn_intro_skipped', { at: step + 1 }); };
    v.pnIntroSeen = seen() || !!pn.introDone;
    // swipe: the slide follows the finger (photo at 35 %, text at 100 %), then commits or springs back
    v.pnSwipeStart = e => { if (!e || (e.target && e.target.closest && e.target.closest('button, a, [role=button]'))) { self._pnX = null; return; } self._pnX = e.clientX; self._pnEl = e && e.currentTarget; if (self._pnEl) { self._pnEl.classList.add('pn-intro--drag'); try { self._pnEl.setPointerCapture(e.pointerId); } catch (x) {} } };
    v.pnSwipeMove = e => { if (self._pnX == null || !e || !self._pnEl) return; const dx = Math.max(-140, Math.min(140, e.clientX - self._pnX)); self._pnEl.style.setProperty('--dx', dx + 'px'); };
    v.pnSwipeEnd = e => {
      if (self._pnX == null || !e) return; const dx = e.type === 'pointercancel' ? 0 : e.clientX - self._pnX; self._pnX = null; // a cancel (native drag, scroll) never navigates
      if (self._pnEl) { self._pnEl.classList.remove('pn-intro--drag'); self._pnEl.style.setProperty('--dx', '0px'); self._pnEl = null; }
      if (dx < -40) v.pnIntroNext(); else if (dx > 40) v.pnIntroPrev();
    };
    v.pnHowOpen = !!pn.howOpen;
    v.pnHowShow = () => set(self, { howOpen: true });
    v.pnHowClose = () => set(self, { howOpen: false });
    v.pnDemoReplay = () => runDemo();
    const demo = pn.demo || 'dialing';
    v.pnDemoTitle = demo === 'connected' ? 'Sarah' : 'Calling Sarah';
    v.pnDemoStatus = ({ dialing: 'Dialing…', ringing: 'Ringing…', connected: 'Connected · 0:12' })[demo];
    v.pnDemoLive = demo === 'connected';
    v.pnDemoWaiting = demo !== 'connected';
    v.pnReplayIntro = () => { set(self, { view: 'intro', introStep: 0, howOpen: false, sheet: '', introFrom: pn.view === 'intro' ? 'home' : pn.view }); log(self, 'pn_intro_replayed', {}); }; v.pnReplayIntroOld = () => { set(self, { view: 'intro', introStep: 0, howOpen: false, sheet: '', introFrom: pn.view === 'intro' ? 'home' : pn.view }); log(self, 'pn_intro_replayed', {}); };
    v.pnResetDemo = () => {
      try { const ks = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (k && k.indexOf('holafly.lab.pn.') === 0) ks.push(k); } ks.forEach(k => window.localStorage.removeItem(k)); } catch (e) {}
      ['_pnDemo', '_pnCall', '_pnScr', '_pnWait', '_pnSvc', '_pnCompat', '_pnKyc', '_pnEnd'].forEach(k => { self[k] = 0; }); self._pnActing = false;
      const d = flow.defaultState().pn;
      self.setState({ screen: 'home', pn: Object.assign(d, { open: false, view: 'home', introStep: 0, introDone: false }) });
      if (window.HOLAFLY_LAB) { window.HOLAFLY_LAB._pnTabAnim = 0; window.HOLAFLY_LAB._pnTabHide = 0; } // the tab entrance plays again
      self.flashToast('Phone Number demo reset · tap Numbers');
      log(self, 'pn_demo_reset', {});
    };

    // ---- choose a path
    v.pnStart = () => { go('country', { path: 'new', kind: 'internet', q: '' }); log(self, 'pn_get_number', {}); };
    // ---- number type: eSIM Number vs Internet Number (no default; selection persists on back)
    const kind = pn.kind || '';
    v.pnKindEsim = kind === 'esim'; v.pnKindNet = kind === 'internet';
    const kcard = on => 'position:relative;width:100%;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:24px;cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary);background:var(--bg-primary);transition:border-color .2s ease, box-shadow .25s ease;border:1.5px solid ' + (on ? 'var(--color-magenta-400)' : 'var(--border-subtle)') + ';box-shadow:' + (on ? '0 0 0 4px var(--color-magenta-100), 0 8px 24px rgba(41,43,46,.08)' : '0 1px 2px rgba(41,43,46,.04)');
    const radio = on => 'width:24px;height:24px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;transition:background .2s ease, border-color .2s ease;border:2px solid ' + (on ? 'var(--color-magenta-400)' : 'var(--border-neutral)') + ';background:' + (on ? 'var(--color-magenta-400)' : 'transparent');
    const tickS = on => 'font-size:16px;color:#fff;transition:transform .26s cubic-bezier(.2,0,0,1), opacity .18s ease;transform:scale(' + (on ? '1' : '.3') + ');opacity:' + (on ? '1' : '0');
    v.pnKindEsimStyle = kcard(v.pnKindEsim); v.pnKindNetStyle = kcard(v.pnKindNet);
    v.pnKindEsimRadio = radio(v.pnKindEsim); v.pnKindNetRadio = radio(v.pnKindNet);
    v.pnKindEsimTick = tickS(v.pnKindEsim); v.pnKindNetTick = tickS(v.pnKindNet);
    v.pnChooseEsim = () => { set(self, { kind: 'esim' }); log(self, 'pn_type_selected', { type: 'esim' }); };
    v.pnChooseNet = () => { set(self, { kind: 'internet' }); log(self, 'pn_type_selected', { type: 'internet' }); };
    v.pnCompareOpen = !!pn.compareOpen;
    v.pnToggleCompare = () => set(self, { sheet: 'compare' });
    v.pnCompareChev = 'font-size:22px;color:var(--icon-secondary);transition:transform .28s cubic-bezier(.2,0,0,1);transform:rotate(' + (pn.compareOpen ? '180' : '0') + 'deg)';
    v.pnComparePanel = 'display:grid;transition:grid-template-rows .32s cubic-bezier(.2,0,0,1), opacity .25s ease;grid-template-rows:' + (pn.compareOpen ? '1fr' : '0fr') + ';opacity:' + (pn.compareOpen ? '1' : '0');
    v.pnCompareRows = [
      ['Calls and texts', 'Mobile network', 'In Holafly, over Wi-Fi or data'],
      ['Needs', 'A phone with eSIM', 'Wi-Fi or data'],
      ['Setup', 'Install an eSIM', 'Quick setup'],
    ].map(r => ({ label: r[0], esim: r[1], net: r[2] }));
    v.pnTypeCta = 'Continue';
    v.pnTypeHint = kind ? (kind === 'esim' ? 'eSIM Number' : 'Internet Number') + ' selected' : 'Choose a number type';
    v.pnTypeCtaDisabled = !kind;
    v.pnTypeNext = () => { if (!kind) return; go('country', { path: 'new', q: '' }); log(self, 'pn_type_confirmed', { type: kind }); };
    v.pnPickNew = () => { go('country', { path: 'new', q: '' }); log(self, 'pn_path_chosen', { path: 'new' }); };
    v.pnPickExisting = () => { go('existing', { path: 'existing', carrier: '' }); log(self, 'pn_path_chosen', { path: 'existing' }); };

    // ---- country (search + selection feedback)
    v.pnQ = pn.q || '';
    v.pnSetQ = e => set(self, { q: e.target.value });
    const q = String(pn.q || '').trim().toLowerCase();
    const avail = cc => (isEsim ? ((ESIM[cc] || {}).pool || []) : (POOL[cc] || [])).filter(n => !nums.some(x => x.e164 === n));
    v.pnCountryHint = '';
    const sellable = cc => (!isEsim || !!(ESIM[cc] || {}).ok) && avail(cc).length > 0;
    v.pnCountries = ORDER.filter(sellable).filter(cc => !q || CTRY[cc].name.toLowerCase().indexOf(q) !== -1 || cc.toLowerCase() === q).map(cc => {
      const on = pn.country === cc && pn.view === 'country' && !!pn.pick;
      const es = ESIM[cc] || {}; const ok = !isEsim || !!es.ok; const empty = !avail(cc).length;
      const note = isEsim ? (!es.ok ? 'Not available yet' : es.choose ? 'Choose your number' : 'Number assigned for you') : (empty ? 'No numbers right now' : CTRY[cc].note);
      return {
        name: CTRY[cc].name, note, price: priceOf(cc, 'monthly'), unit: PER.monthly.unit, flag: self.flag(cc), kyc: CTRY[cc].kyc,
        rowStyle: 'width:100%;display:flex;align-items:center;gap:14px;min-height:72px;padding:12px 14px;border-radius:18px;cursor:pointer;text-align:left;font-family:var(--font-sans);background:' + (ok ? 'var(--bg-primary)' : 'var(--bg-secondary)') + ';transition:border-color .18s ease, box-shadow .18s ease;border:1px solid ' + (on ? 'var(--color-magenta-400)' : 'var(--border-subtle)') + ';box-shadow:' + (on ? '0 0 0 1px var(--color-magenta-400)' : 'none'),
        trail: !ok ? 'block' : on ? 'check_circle' : 'chevron_right', trailColor: on ? 'var(--color-magenta-400)' : 'var(--icon-secondary)',
        pick: () => {
          if (!ok) { self.flashToast('No eSIM Numbers in ' + CTRY[cc].name + ' yet. Try an Internet Number.'); return; }
          // 27-out · selecting a country goes straight to screen 3 with a suggestion; period is kept.
          const pool = avail(cc); const x = self.state.pn; const same = x.country === cc && pool.indexOf(x.pick) !== -1;
          set(self, { country: cc, pick: same ? x.pick : (pool[0] || ''), pickMore: false, kyc: x.country === cc ? x.kyc : '', sheet: '' });
          log(self, 'pn_country_selected', { country: cc });
          window.setTimeout(() => go('review'), 180);
        },
      };
    });
    v.pnCountriesEmpty = !v.pnCountries.length;
    v.pnCountriesNoMatch = v.pnCountriesEmpty && !!q;
    v.pnCountriesNone = v.pnCountriesEmpty && !q;
    v.pnClearQ = () => set(self, { q: '' });
    const c = CTRY[pn.country] || CTRY.US;
    v.pnCountryName = c.name; v.pnCountryFlag = self.flag(pn.country || 'US');
    v.pnCountryPrice = c.price;

    // ---- number: one recommendation, others optional
    v.pnPickNum = pn.pick || '';
    v.pnPickMore = !!pn.pickMore;
    v.pnPickLess = !pn.pickMore;
    v.pnTogglePickMore = () => set(self, { pickMore: !pn.pickMore });
    v.pnPickCardAnim = 'animation:' + (pn.pickFlip ? 'pnpopA' : 'pnpopB') + ' .42s cubic-bezier(.2,0,0,1) both';
    v.pnPickChevStyle = 'font-size:22px;color:var(--icon-secondary);transition:transform .28s cubic-bezier(.2,0,0,1);transform:rotate(' + (pn.pickMore ? '180' : '0') + 'deg)';
    v.pnPool = avail(pn.country || 'US').map((n, i) => ({
      num: n, on: n === pn.pick, rec: i === 0,
      rowStyle: 'width:100%;min-height:56px;display:flex;align-items:center;gap:12px;padding:0 14px;border-radius:14px;cursor:pointer;font-family:var(--font-sans);text-align:left;background:var(--bg-primary);transition:border-color .15s ease;border:1px solid ' + (n === pn.pick ? 'var(--color-magenta-400)' : 'var(--border-subtle)') + ';box-shadow:' + (n === pn.pick ? '0 0 0 1px var(--color-magenta-400)' : 'none'),
      dot: n === pn.pick ? 'radio_button_checked' : 'radio_button_unchecked',
      dotColor: n === pn.pick ? 'var(--color-magenta-400)' : 'var(--icon-secondary)',
      pick: () => { if (n !== self.state.pn.pick) set(self, { pick: n, pickFlip: !self.state.pn.pickFlip }); },
    }));
    v.pnPickIsRec = pn.pick === avail(pn.country || 'US')[0];
    const esC = ESIM[pn.country] || {};
    const assigned = isEsim && !esC.choose;
    v.pnPickCanChoose = !assigned;
    v.pnPickTitle = !pn.pick ? 'No numbers right now' : assigned ? 'Your number is assigned' : 'We picked a number for you';
    v.pnPickSub = !pn.pick ? 'Try another country.' : assigned ? 'Assigned for you in ' + c.name + '.' : 'Keep it or choose another.';
    v.pnPickBadge = assigned ? 'Assigned' : 'Suggested';
    v.pnPickHas = !!pn.pick; v.pnPickNone = !pn.pick;
    v.pnPickChips = (isEsim ? (pn.plan === 'sms' ? [['sms', 'Texts'], ['sim_card', 'eSIM Number']] : [['call', 'Calls'], ['sms', 'Texts'], ['sim_card', 'eSIM Number']]) : [['call', 'Calls'], ['sms', 'Texts'], ['wifi', 'Internet Number']]).map(r => ({ icon: r[0], label: r[1] }));
    v.pnPickPrice = isEsim ? 'Price to be confirmed' : c.price + ' / 30 days';
    v.pnPickOtherCountry = () => go('country', { q: '' });
    v.pnPickOtherType = () => go('path');
    // ---- eSIM service options (illustrative, no invented prices)
    v.pnPlans = ['voice', 'sms'].map(id => {
      const P = PLANS[id]; const on = (pn.plan || 'voice') === id;
      return {
        id, title: P.title, sub: P.sub, style: kcard(on), radio: radio(on), tick: tickS(on),
        rows: P.rows.map(r => ({ icon: r[3] ? 'check_circle' : 'remove_circle_outline', iconColor: r[3] ? 'var(--color-green-500, #1a9c66)' : 'var(--icon-secondary)', label: r[1], note: r[2] })),
        pick: () => { set(self, { plan: id }); log(self, 'pn_esim_plan', { plan: id }); },
      };
    });
    v.pnPlanNext = () => go('pick');
    v.pnPlanName = (PLANS[pn.plan] || PLANS.voice).title;
    const draftKey = () => [pn.path || 'new', pn.kind || '', pn.country || '', pn.plan || '', pn.pick || ''].join('|');
    v.pnToReview = () => {
      if (isEsim) { self._pnCompat = 0; go('compat', { compatN: 0, compatDone: false }); return; }
      const k = draftKey(); go('review', pn.renewKey === k ? { reviewOpen: '' } : { kyc: '', renewChoice: null, renewKey: k, reviewOpen: '' });
    };
    // ---- eSIM compatibility check (simulated; a browser can't truly verify eSIM or carrier lock)
    const andr = s.labDevice === 'android';
    const devModel = andr ? 'Pixel 9' : 'iPhone 15 Pro';
    const devRes = offline ? 'offline' : (pn.device || 'ok');
    const COMPAT = [['eSIM support', 'Supports eSIM', 'Doesn\u2019t support eSIM', 'Couldn\u2019t confirm'], ['Carrier lock', 'Not locked to a carrier'], ['Software', 'Up to date'], ['Connection', 'Connected', 'No connection']];
    const startCompat = () => {
      const tok = Date.now(); self._pnCompat = tok;
      set(self, { compatN: 0, compatDone: false });
      const step = n => window.setTimeout(() => {
        const x = self.state.pn;
        if (self._pnCompat !== tok || x.view !== 'compat') { if (self._pnCompat === tok) self._pnCompat = 0; return; }
        const r = netOff(self) ? 'offline' : (x.device || 'ok');
        const stop = r === 'unsupported' ? 1 : COMPAT.length;
        if (n < stop && (x.compatN || 0) < stop) { set(self, { compatN: n + 1 }); step(n + 1); }
        else { self._pnCompat = 0; set(self, { compatDone: true }); log(self, 'pn_compat_result', { result: r }); }
      }, 520);
      step(0);
    };
    if (pn.view === 'compat' && !pn.compatDone && !pn.compatN && !self._pnCompat) { self._pnCompat = -1; window.setTimeout(startCompat, 300); }
    v.pnCompatModel = devModel;
    v.pnCompatRows = COMPAT.map((c, i) => {
      const done = i < (pn.compatN || 0); const run = !pn.compatDone && i === (pn.compatN || 0);
      const fail = done && ((devRes === 'unsupported' && i === 0) || (devRes === 'offline' && i === 3));
      const warn = done && devRes === 'unknown' && i === 0;
      return {
        label: !done ? c[0] : fail ? c[2] : warn ? c[3] : c[1],
        icon: fail ? 'cancel' : warn ? 'help' : done ? 'check_circle' : run ? 'progress_activity' : 'radio_button_unchecked',
        iconStyle: 'font-size:22px;' + (fail ? 'color:var(--color-magenta-500)' : warn ? 'color:var(--color-yellow-700, #835617)' : done ? 'color:var(--color-green-500, #1a9c66);animation:labcheckin .35s var(--ease-standard) both' : run ? 'color:var(--color-magenta-500);animation:hfspin 1s linear infinite' : 'color:var(--icon-secondary)'),
        rowStyle: 'display:flex;align-items:center;gap:12px;min-height:52px;padding:0 14px;border-bottom:1px solid var(--border-subtle);transition:opacity .25s ease;opacity:' + (done || run ? '1' : '.45'),
      };
    });
    v.pnCompatRunning = !pn.compatDone;
    v.pnCompatOk = !!pn.compatDone && devRes === 'ok';
    v.pnCompatBad = !!pn.compatDone && devRes === 'unsupported';
    v.pnCompatUnknown = !!pn.compatDone && devRes === 'unknown';
    v.pnCompatOffline = !!pn.compatDone && devRes === 'offline';
    v.pnCompatNext = () => { const k = draftKey(); go('review', pn.renewKey === k ? { reviewOpen: '' } : { kyc: '', renewChoice: null, renewKey: k, reviewOpen: '' }); };
    v.pnCompatRetry = () => { self._pnCompat = 0; set(self, { compatN: 0, compatDone: false }); };
    v.pnCompatManual = () => set(self, { sheet: 'compatHelp' });
    v.pnCompatConfirm = () => { const k = draftKey(); go('review', Object.assign({ device: 'ok', reviewOpen: '' }, pn.renewKey === k ? {} : { kyc: '', renewChoice: null, renewKey: k })); log(self, 'pn_compat_manual_confirmed', {}); };
    v.pnCompatSteps = (andr ? ['Open Settings \u203a About phone.', 'Look for EID or SIM status.', 'If you see an EID, your phone supports eSIM.'] : ['Open Settings \u203a General \u203a About.', 'Scroll to Available SIM or EID.', 'If you see an EID, your iPhone supports eSIM.']).map((t, i) => ({ n: String(i + 1), text: t }));

    // ---- 3 · number + subscription (27-out): number with Change · short benefits · Monthly / Annual visible, Monthly preselected · Subscribe
    const isExisting = false;
    v.pnIsExisting = false; v.pnIsNew = true; v.pnIsEsimFlow = false; v.pnIsNetFlow = true; v.pnNotEsimFlow = true;
    const cc0 = pn.country || 'US';
    v.pnReviewNumber = pn.pick || '';
    v.pnReviewHas = !!pn.pick; v.pnReviewNone = !pn.pick;
    v.pnReviewFlag = self.flag(cc0);
    v.pnReviewPrice = priceOf(cc0, 'monthly');
    const per = PERIODS.indexOf(pn.period) !== -1 ? pn.period : '';
    // 04-nov (daily · Mariana, approved by Harsh): separate blocks, selected = blue surface + blue border + filled radio + bolder label.
    const pcard = on => 'width:100%;display:flex;align-items:center;gap:12px;min-height:60px;border-radius:18px;cursor:pointer;text-align:start;font-family:var(--font-sans);color:var(--text-primary);transition:background .25s ease, border-color .2s ease, box-shadow .25s ease, transform .25s cubic-bezier(.16,1,.3,1);background:' + (on ? 'var(--color-blue-100, #EBF3FF)' : 'var(--bg-primary)') + ';border:' + (on ? '2px solid var(--color-blue-400, #327DF0)' : '1px solid var(--border-subtle)') + ';padding:' + (on ? '9px 13px' : '10px 14px') + ';box-shadow:' + (on ? '0 6px 18px rgba(50,125,240,.16)' : 'none');
    const pradio = on => 'width:24px;height:24px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;transition:background .2s ease, border-color .2s ease;border:2px solid ' + (on ? 'var(--color-blue-400, #327DF0)' : 'var(--border-neutral)') + ';background:' + (on ? 'var(--color-blue-400, #327DF0)' : 'transparent');
    v.pnCtaLabel = isPass(per) ? 'Buy ' + passDays(per) + ' days' : 'Subscribe';
    v.pnRenewLine = isPass(per) ? 'One payment. No subscription, nothing renews.' : 'Renews automatically. Turn it off any time.';
    // Allowance and dates are PROTOTYPE values (fixtures): 100 min + 50 texts per period, the same numbers the usage tiles show.
    const perEnd = addPeriod(now, per === 'annual' ? 'annual' : 'monthly');
    const fmtD = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const perEndTxt = isPass(per) ? fmtD(new Date(now.getTime() + passDays(per) * 864e5)) : fmtD(perEnd);
    v.pnHowRows = [
      { icon: 'wifi_calling_3', title: 'Calls and texts in the Holafly app' },
      { icon: 'sim_card', title: 'Your main number stays active' },
      { icon: 'wifi', title: 'Works with Wi-Fi or mobile data' },
    ];
    // plan details sit right under the plans: allowance, billing, renewal, and what is not included
    v.pnPlanAllowance = 'Includes 100 minutes and 50 texts ' + (isPass(per) ? 'for the ' + passDays(per) + ' days' : 'every month');
    v.pnPlanBilling = isPass(per) ? 'One payment, ends ' + perEndTxt + '. Nothing renews.' : (per === 'annual' ? 'Billed yearly' : 'Billed monthly') + ', renews ' + perEndTxt + '. Turn off auto-renew any time in Manage.';
    v.pnPlanNoData = 'Mobile data is not included.';
    v.pnImportantRows = (LIM.none || []).filter(r => r[0] === 'emergency' || r[0] === 'swap_horiz').map(r => ({ icon: r[0], title: r[1], text: r[2] }));
    v.pnImportantLine = 'No emergency calls \u00b7 This number can\u2019t move to another carrier';
    const planTab = isPass(per) ? 'once' : 'sub';
    v.pnPlanTabs = PLAN_TABS.map(t => t.label);
    v.pnPlanTabIndex = planTab === 'once' ? 1 : 0;
    v.pnPlanTabSet = i => { const t = PLAN_TABS[i] || PLAN_TABS[0]; if (t.id === planTab) return; set(self, { period: t.ids[0] }); log(self, 'pn_plan_tab', { tab: t.id }); };
    v.pnPlanTabNote = planTab === 'once' ? 'Pay once. Nothing renews.' : 'Renews automatically. Turn it off any time.';
    v.pnPeriods = PLAN_TABS[v.pnPlanTabIndex].ids.map(id => {
      const on = per === id;
      const sp = split(priceOf(cc0, id));
      return { id, label: PER[id].label, note: PER[id].note, price: priceOf(cc0, id), cur: sp.cur, whole: sp.whole, cents: sp.cents, unit: PER[id].unit, on, style: pcard(on), radio: pradio(on), tick: tickS(on), labelStyle: 'font-size:var(--text-subhead-mobile);font-weight:' + (on ? '800' : '600'), test: 'lab.pn.period-' + id,
        pick: () => { if (self.state.pn.period !== id) { set(self, { period: id }); log(self, 'pn_period_selected', { period: id }); } } };
    });
    v.pnPerChosen = !!per && !!pn.pick; v.pnPerNone = !per;
    v.pnSumStyle = 'animation:pnSum' + ({ monthly: 'A', annual: 'B', pass: 'C', week: 'D' })[per || 'monthly'] + ' .38s cubic-bezier(.16,1,.3,1) both';
    v.pnPerIcon = isPass(per) ? 'event_available' : 'event_repeat';
    v.pnPerLabel = per ? PER[per].label : ''; v.pnPerPrice = per ? priceOf(cc0, per) : ''; v.pnPerUnit = per ? PER[per].unit : '';
    // Change · optional edit in a sheet. Draft until "Use this number"; Cancel/scrim keeps the previous number.
    const poolNow = avail(cc0);
    v.pnCanChange = poolNow.length > 1;
    v.pnReviewCountry = (CTRY[cc0] || {}).name || '';
    const pd = pn.pickDraft || pn.pick;
    v.pnChangeOpts = poolNow.map((n, i) => ({
      num: n, on: n === pd, rec: i === 0,
      style: 'width:100%;min-height:56px;display:flex;align-items:center;gap:12px;padding:0 14px;border-radius:16px;cursor:pointer;font-family:var(--font-sans);text-align:start;background:var(--bg-primary);transition:border-color .15s ease;border:1.5px solid ' + (n === pd ? 'var(--color-magenta-400)' : 'var(--border-subtle)'),
      dot: n === pd ? 'radio_button_checked' : 'radio_button_unchecked', dotColor: n === pd ? 'var(--color-magenta-400)' : 'var(--icon-secondary)',
      pick: () => set(self, { pickDraft: n }),
    }));
    const refocus = () => window.setTimeout(() => { const el = document.querySelector('[data-test="lab.pn.change"]'); if (el) el.focus(); }, 80);
    v.pnChangeOpen = () => { set(self, { sheet: 'change', pickDraft: pn.pick }); log(self, 'pn_change_opened', {}); window.setTimeout(() => { const el = document.querySelector('[data-test="lab.pn.change-opt"][aria-checked="true"]'); if (el) el.focus(); }, 120); };
    v.pnChangeApply = () => { const x = self.state.pn; const n = x.pickDraft; const ok = !!n && avail(x.country || 'US').indexOf(n) !== -1; set(self, { sheet: '', pickDraft: '', pick: ok ? n : x.pick }); if (ok && n !== x.pick) { self.flashToast('Number updated'); log(self, 'pn_number_changed', {}); } refocus(); };
    v.pnChangeCancel = () => { set(self, { sheet: '', pickDraft: '' }); refocus(); };
    v.pnKycOn = !!c.kyc && !!pn.pick;
    const kyc = pn.kyc || '';
    v.pnKycTodo = v.pnKycOn && !kyc; v.pnKycPending = kyc === 'pending'; v.pnKycDone = kyc === 'approved'; v.pnKycRejected = kyc === 'rejected';
    v.pnKycSub = ({ pending: 'Checking your ID\u2026', approved: 'Your UK number can be activated.', rejected: 'We couldn\u2019t verify it. Try again.' })[kyc] || 'Verify your identity to activate your UK number.';
    v.pnKycTitle = ({ pending: 'Checking your ID', approved: 'ID verified', rejected: 'ID check failed' })[kyc] || 'ID check required';
    v.pnKycCardCls0 = 'pn-card pn-card--kyc pn-card--kyc-' + (kyc || 'todo');
    v.pnKycIcon = ({ approved: 'verified_user', rejected: 'gpp_maybe' })[kyc] || 'badge';
    v.pnDoKyc = () => { if (offline) { self.flashToast('Needs a connection'); return; } const tok = Date.now(); self._pnKyc = tok; set(self, { kyc: 'pending' }); log(self, 'pn_kyc_started', {}); window.setTimeout(() => { const x = self.state.pn; if (self._pnKyc !== tok || x.kyc !== 'pending') return; self._pnKyc = 0; set(self, { kyc: x.kycFail ? 'rejected' : 'approved', kycFail: false }); log(self, 'pn_kyc_result', { ok: !x.kycFail }); }, 1400); };
    v.pnKycCancel = () => { self._pnKyc = 0; set(self, { kyc: '' }); };
    const kycBlock = v.pnKycOn && kyc !== 'approved';
    // 03-nov · V3.1: while the UK ID check is pending the main button is NOT disabled: it says what is missing and takes
    // the user to the check (smooth scroll above the dock, highlight, focus on Verify). It never approves anything itself.
    v.pnSubscribeDisabled = !per || offline || !pn.pick || kyc === 'pending';
    if (kycBlock) v.pnCtaLabel = kyc === 'pending' ? 'Checking your ID\u2026' : 'Verify your ID to continue';
    v.pnKycFlash = !!pn.kycFlash && Date.now() - pn.kycFlash < 1600;
    v.pnKycCardCls = v.pnKycCardCls0 + ' pn-kyc' + (v.pnKycFlash ? ' pn-kyc--flash' : '');
    const toKyc = () => {
      const card = document.querySelector('[data-test="lab.pn.kyc-card"]');
      if (!card) return;
      const sc = (function f(el) { return !el || el === document.body ? null : (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) ? el : f(el.parentElement); })(card.parentElement);
      const dock = document.querySelector('[data-lab="PN-01-dock-review"]');
      if (sc) {
        const r = card.getBoundingClientRect(), sr = sc.getBoundingClientRect(), dockH = dock ? dock.getBoundingClientRect().height : 0;
        const visibleBottom = sr.bottom - dockH - 12;
        let top = sc.scrollTop;
        if (r.top < sr.top + 12) top += r.top - sr.top - 12; else if (r.bottom > visibleBottom) top += r.bottom - visibleBottom;
        sc.scrollTo({ top, behavior: reduce() ? 'auto' : 'smooth' });
      }
      set(self, { kycFlash: Date.now() });
      window.setTimeout(() => { const btn = document.querySelector('[data-test="lab.pn.kyc"], [data-test="lab.pn.kyc-retry"]'); if (btn) btn.focus({ preventScroll: true }); }, reduce() ? 0 : 420);
      log(self, 'pn_kyc_cta_anchor', {});
    };
    v.pnActivateDisabled = v.pnSubscribeDisabled;
    // 05-nov: once the purchase is possible (ID verified or no ID check), the button follows the real eSIM checkout (green)
    v.pnCtaGreen = !kycBlock && !v.pnSubscribeDisabled; v.pnCtaDs = !v.pnCtaGreen;
    v.pnDockHint = offline ? 'Needs a connection. Connect and try again.' : !pn.pick ? 'Choose another country.' : kycBlock ? (kyc === 'pending' ? 'This takes a moment.' : 'UK numbers need a quick ID check.') : !per ? 'Choose a plan' : '';
    v.pnDockHintOn = !!v.pnDockHint;
    v.pnSubscribe = () => {
      if (self._pnActing) return;
      if (offline) { self.flashToast('Needs a connection'); return; }
      if (!per) { self.flashToast('Choose a plan'); return; }
      if (kycBlock) { if (kyc !== 'pending') toKyc(); return; }
      log(self, 'pn_subscribe_tapped', { period: per, country: cc0 });
      v.pnActivate();
    };
    v.pnReviewCta = v.pnSubscribe; v.pnPriceConfirm = v.pnSubscribe;
    v.pnActivate = () => {
      if (offline) { self.flashToast('Activation needs a connection'); return; }
      if (!per || kycBlock) return;
      if (!pn.pick || nums.some(x => x.e164 === pn.pick)) { const nx = avail(cc0).filter(n => n !== pn.pick)[0] || ''; set(self, { sheet: '', pick: nx }); if (!nx) go('country'); self.flashToast('That number is no longer available.'); log(self, 'pn_activation_blocked', { reason: 'unavailable' }); return; }
      if (self._pnActing) return; self._pnActing = true;
      go('activating', { actN: 0, actErr: false });
      log(self, 'task_started', { feature: 'PN-01', task: 'activate', type: 'holafly', period: per });
      const stepA = n => window.setTimeout(() => {
        const x = self.state.pn; if (!x || x.view !== 'activating' || x.actErr) { self._pnActing = false; return; }
        if (n === 1 && x.failNext) { self._pnActing = false; set(self, { actErr: true, failNext: false }); log(self, 'pn_activation_failed', {}); return; }
        if (n < 3) { set(self, { actN: n + 1 }); stepA(n + 1); return; }
        const es = x.kind === 'esim' && x.path !== 'existing';
        const id = 'n' + ((x.numbers || []).length + 1) + '-' + (x.path === 'existing' ? 'fw' : (es ? 'es' : '') + x.country);
        const first = !(x.numbers || []).length;
        const nn = x.path === 'existing'
          ? { id, e164: 'Home · •••• 4821', cc: 'ES', country: 'Forwarded', kind: 'existing', label: 'Home', primary: first, renews: fmtDate(new Date(now.getTime() + 30 * 86400000)), autoRenew: x.renewChoice === true, soon: false, price: '€1.99', mins: 0, texts: 0, status: 'active' }
          : es
          ? { id, e164: x.pick, cc: x.country, country: (CTRY[x.country] || CTRY.US).name, kind: 'holafly', type: 'esim', plan: x.plan || 'voice', label: first ? 'Travel' : 'Additional', primary: first, renews: fmtDate(new Date(now.getTime() + 30 * 86400000)), autoRenew: x.renewChoice === true, soon: false, price: 'Price TBC', mins: 0, texts: 0, status: 'pending' }
          : { id, e164: x.pick, cc: x.country, country: (CTRY[x.country] || CTRY.US).name, kind: 'holafly', type: 'internet', label: first ? 'Travel' : 'Additional', primary: first, period: PERIODS.indexOf(x.period) !== -1 ? x.period : 'monthly', renews: fmtDate(isPass(x.period) ? new Date(now.getTime() + passDays(x.period) * 86400000) : addPeriod(now, x.period)), autoRenew: !isPass(x.period), soon: false, price: priceOf(x.country, x.period), mins: 0, texts: 0, status: 'active' };
        self._pnActing = false;
        set(self, Object.assign({ numbers: (x.numbers || []).concat([nn]), callerId: first ? id : x.callerId, period: 'monthly', pickDraft: '', kyc: '' }, es ? { view: 'install', installFor: id, installFromAct: true, sys: '', instErr: false } : { view: 'done' }));
        log(self, 'task_completed', { feature: 'PN-01', task: 'activate', kind: nn.kind, type: typeOf(nn) });
      }, 900);
      stepA(0);
    };
    v.pnActErr = !!pn.actErr; v.pnActRun = !pn.actErr;
    v.pnActRetry = () => { set(self, { actErr: false }); window.setTimeout(() => v.pnActivate(), 30); };
    v.pnActBackReview = () => go('review', { actErr: false, actN: 0 });
    v.pnActTitle = 'Setting up your number';
    v.pnActIcon = isEsim ? 'sim_card' : isExisting ? 'phone_forwarded' : 'wifi_calling_3';
    const actLabels = isExisting ? ['Checking your setup', 'Preparing call forwarding', 'Your number is ready'] : isEsim ? ['Reserving your number', 'Preparing your eSIM', 'Ready to install'] : [isPass(pn.period) ? 'Confirming your purchase' : 'Confirming your subscription', 'Setting up calls and texts', 'Your number is ready'];
    v.pnActRows = actLabels.map((label, i) => ({
      label, icon: i < pn.actN ? 'check_circle' : i === pn.actN ? 'progress_activity' : 'radio_button_unchecked',
      iconStyle: 'font-size:22px;' + (i === pn.actN ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : i < pn.actN ? 'color:var(--color-green-500, #1a9c66)' : 'color:var(--icon-secondary)'),
      textStyle: 'font-size:var(--text-subhead-mobile);transition:color .25s ease;color:' + (i <= pn.actN ? 'var(--text-primary)' : 'var(--text-secondary)') + ';font-weight:' + (i === pn.actN ? '700' : '500'),
    }));
    v.pnActBar = 'height:100%;border-radius:999px;background:var(--color-magenta-400);transition:width .8s cubic-bezier(.2,0,0,1);width:' + Math.round(((pn.actN || 0) + 1) / 4 * 100) + '%';
    v.pnActNumber = isExisting ? 'Home · •••• 4821' : (pn.pick || '');
    const last = nums.find(n => n.id === pn.installFor && pn.installFromAct) || nums[nums.length - 1] || {};
    const lt = typeOf(last.e164 ? last : null);
    v.pnDoneNumber = last.e164 || '';
    v.pnDoneFlag = last.cc ? self.flag(last.cc) : '';
    v.pnDonePending = last.status === 'pending'; v.pnDoneActive = !v.pnDonePending;
    v.pnDoneTitle = v.pnDonePending ? 'Your number is reserved.' : 'Your number is ready.';
    v.pnDoneLead = v.pnDonePending ? 'Install it when you\u2019re ready.' : 'Stay connected, wherever you go.';
    v.pnDoneType = TYPE_LABEL[lt];
    v.pnDoneTypeIcon = TYPE_ICON[lt];
    v.pnDoneCaps = (lt === 'esim' ? (last.plan === 'sms' ? ['Texts'] : ['Calls', 'Texts']) : lt === 'existing' ? ['Forwarded calls'] : ['Calls', 'Texts']).map(l => ({ label: l }));
    v.pnDoneHow = [['notifications_active', 'Calls and texts arrive in the Holafly app'], ['sim_card', 'Your main number keeps working'], ['wifi', 'Needs Wi-Fi or mobile data']].map(r => ({ icon: r[0], text: r[1] }));
    // Call alerts: a DEMO of the permission moment. Nothing is requested from the device; the OS prompt is not imitated.
    v.pnAlertsOn = false; v.pnAlertsLater = pn.alerts === 'later'; v.pnAlertsAskOn = false; // V3.1: demo control removed from the user UI (QA: scenario pn-alerts)
    v.pnAlertsAsk = () => { set(self, { sheet: 'alerts' }); log(self, 'pn_alerts_asked', {}); };
    v.pnAlertsAllow = () => { set(self, { sheet: '', alerts: 'on' }); self.flashToast('Demo: call alerts on'); log(self, 'pn_alerts', { v: 'on' }); };
    v.pnAlertsNotNow = () => { set(self, { sheet: '', alerts: 'later' }); log(self, 'pn_alerts', { v: 'later' }); };
    v.pnDoneSub = (lt === 'internet' && last.period) ? PER[perOf(last)].label + (last.autoRenew ? ' \u00b7 Renews ' : ' \u00b7 Expires ') + (last.renews || '') : lt === 'existing' ? 'Calls ring here once forwarding is on (simulated).' : lt === 'esim' ? (v.pnDonePending ? 'Install the eSIM any time from Numbers.' : 'Calls and texts use your phone\u2019s apps (simulated).') : 'Call and text from the Numbers tab.';
    v.pnDoneHome = () => { go('home', { installFromAct: false, landedAt: Date.now() }); log(self, 'pn_done_cta', {}); }; // 05-nov: the hero lands from the success screen
    v.pnDoneCall = () => go('dialer', { dial: '' });

    // ---- existing number (carrier-dependent, illustrative check)
    v.pnCarrierUnchecked = !pn.carrier;
    v.pnCarrierChecking = pn.carrier === 'checking';
    v.pnCarrierOk = pn.carrier === 'likely'; v.pnCarrierUnknown = pn.carrier === 'unknown'; v.pnCarrierNo = pn.carrier === 'unsupported';
    v.pnCheckCarrier = () => { if (offline) { self.flashToast('Needs a connection'); return; } set(self, { carrier: 'checking' }); window.setTimeout(() => { if (self.state.pn.carrier === 'checking') set(self, { carrier: self.state.pn.carrierRes || 'likely' }); }, 1100); };
    v.pnCarrierRetry = () => { set(self, { carrier: '' }); window.setTimeout(() => v.pnCheckCarrier(), 30); };
    v.pnCarrierToNew = () => go('path', { path: 'new' });
    v.pnExistingNext = () => go('review', { ack: false, reviewOpen: '' });

    // ---- Numbers home (operational)
    v.pnCidNumber = cid ? cid.e164 : '';
    v.pnCidLabel = cid ? cid.label : '';
    v.pnCidFlag = cid ? self.flag(cid.cc) : '';
    v.pnCidCountry = cid ? cid.country : '';
    v.pnCidPrimary = !!(cid && cid.primary);
    const cst = cid ? effStatus(cid, now) : '';
    v.pnCidRenew = !cid ? '' : cst === 'expired' ? 'Expired ' + cid.renews : cst !== 'active' ? 'Not active yet' : (cid.autoRenew ? 'Renews ' + cid.renews : 'Expires ' + cid.renews);
    v.pnCidSoon = !!cid && cst === 'active' && !cid.autoRenew && daysTo(cid, now) <= 5;
    const ct = typeOf(cid);
    v.pnCidPending = !!cid && cst !== 'active';
    v.pnCidStatusLabel = ST_LABEL[cst] || '';
    v.pnCidOk = !v.pnCidSoon && !v.pnCidPending;
    v.pnBannerTitle = ({ pending: 'Installation pending', installed: 'eSIM installed', actfail: 'Activation didn\u2019t finish', expired: 'This number expired' })[cst] || '';
    v.pnBannerSub = ({ pending: 'Resume where you left off.', installed: 'Activate your number to use it.', actfail: 'Your eSIM is installed. Try again.', expired: 'Calls and texts are off. You may not get it back.' })[cst] || '';
    v.pnBannerIcon = ({ pending: 'install_mobile', installed: 'cell_tower', actfail: 'error', expired: 'event_busy' })[cst] || 'info';
    v.pnBannerCta = ({ pending: 'Resume', installed: 'Activate', actfail: 'Retry', expired: 'Details' })[cst] || '';
    v.pnCidType = TYPE_LABEL[ct]; v.pnCidTypeIcon = TYPE_ICON[ct];
    // 27-out · usage on the Numbers home (secondary) + always-visible internet status: the number only works online.
    v.pnCidUsageOn = !!cid && ct === 'internet' && cst === 'active';
    v.pnCidMins = cid ? (cid.mins || 0) + ' / 100 min' : ''; v.pnCidTexts = cid ? (cid.texts || 0) + ' / 50 texts' : '';
    const ubar = p => 'display:block;height:100%;border-radius:999px;background:var(--text-secondary);transition:width .6s ease;width:' + Math.max(0, Math.min(100, p)) + '%';
    // 05-nov (d) · usage reads as one row: "Calls 0/100 min · Texts 0/50"; no progress tracks next to the icons
    v.pnCidMinsShort = cid ? (cid.mins || 0) + '/100 min' : ''; v.pnCidTextsShort = cid ? (cid.texts || 0) + '/50' : '';
    v.pnUsageAria = cid ? 'Your usage: ' + (cid.mins || 0) + ' of 100 minutes, ' + (cid.texts || 0) + ' of 50 texts. Details' : 'Your usage';
    v.pnCidMinsBar = ubar(cid ? cid.mins || 0 : 0); v.pnCidTextsBar = ubar(cid ? (cid.texts || 0) * 2 : 0);
    v.pnCopyCid = () => { if (cid) { copyV(cid.e164, 'Number copied'); set(self, { copiedAt: Date.now() }); window.clearTimeout(self._pnCopyT); self._pnCopyT = window.setTimeout(() => set(self, { copiedAt: 0 }), 1600); log(self, 'pn_number_copied', { from: 'card' }); } };
    // 05-nov · Numbers Home (Harsh): copy confirms in place; the number animates when the active number changes
    v.pnCopied = !!pn.copiedAt && Date.now() - pn.copiedAt < 1600;
    v.pnCopyIcon = v.pnCopied ? 'check' : 'content_copy'; v.pnCopyLabel = v.pnCopied ? 'Copied' : 'Copy';
    v.pnCopyAria = v.pnCopied ? 'Number copied' : 'Copy number';
    v.pnCidCountry = cid ? (cid.country || '') : '';
    const cidIdx = cid ? Math.max(0, nums.findIndex(n => n.id === cid.id)) : 0;
    v.pnNumAnim = 'animation:pnNum' + (cidIdx % 2 ? 'B' : 'A') + ' .55s cubic-bezier(.16,1,.3,1) .12s both';
    if (v.pnHomeFull && !flow._pnHomeT0) flow._pnHomeT0 = Date.now();
    const pnEnter = !!flow._pnHomeT0 && Date.now() - flow._pnHomeT0 < 1400;
    v.pnIdCls = 'pn-id' + (pn.landedAt && Date.now() - pn.landedAt < 2500 ? ' pn-id--landed' : pnEnter ? ' pn-id--enter' : '');
    if (pnEnter && !flow._pnEnterT) flow._pnEnterT = window.setTimeout(() => { try { self.forceUpdate(); } catch (e) {} }, 1450);
    v.pnNumAnim = pnEnter || (pn.landedAt && Date.now() - pn.landedAt < 2500) || flow._pnLastCid !== (cid && cid.id) ? v.pnNumAnim : '';
    if (cid && flow._pnLastCid !== cid.id) { const first = !flow._pnLastCid; flow._pnLastCid = cid.id; if (!first) v.pnNumAnim = 'animation:pnNumSwap' + (cidIdx % 2 ? 'B' : 'A') + ' .45s cubic-bezier(.16,1,.3,1) both'; }
    const NET = {
      online: ['wifi', 'Connected to internet', '', 'var(--bg-primary)', 'var(--color-green-600, #12704a)'],
      offline: ['wifi_off', 'No internet connection', 'Calls and texts need Wi-Fi or mobile data. Your number, history and contacts are still here.', 'var(--color-yellow-100, #FFF7D1)', 'var(--color-yellow-700, #835617)'],
      reconnecting: ['sync', 'Reconnecting\u2026', 'Calls and texts resume as soon as you\u2019re back online.', 'var(--color-yellow-100, #FFF7D1)', 'var(--color-yellow-700, #835617)'],
      failed: ['error', 'No internet connection', 'We couldn\u2019t connect your number. Check Wi-Fi or mobile data and try again.', 'var(--color-magenta-100)', 'var(--color-magenta-500)'],
    }[netSt];
    v.pnNetSt = netSt; v.pnNetDown = netSt !== 'online'; v.pnNetUp = netSt === 'online'; v.pnNetCanRetry = netSt === 'failed' || netSt === 'offline'; v.pnNetFailed = netSt === 'failed'; v.pnNetBusy = netSt === 'reconnecting';
    v.pnNetLine = NET[2];
    v.pnNetLineStyle = 'display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border-radius:14px;font-size:var(--text-caption-mobile);line-height:1.4;background:' + NET[3] + ';color:' + (netSt === 'online' ? 'var(--text-secondary)' : 'var(--text-primary)');
    // Try again: a short reconnect; if the simulated connection (Lab control or scenario) is still off, it lands back offline.
    v.pnNetRetry = () => { set(self, { net: 'reconnecting' }); log(self, 'pn_net_retry', {}); window.setTimeout(() => { if ((self.state.pn || {}).net === 'reconnecting') { set(self, { net: '' }); if ((self.state.labConn || 'online') === 'offline') self.flashToast('Still no internet connection'); } }, 1600); };
    v.pnUsageHelp = () => set(self, { sheet: 'usage' });
    v.pnUsageRenew = cid ? (cid.autoRenew ? 'Resets ' + cid.renews : 'Ends ' + cid.renews) : '';
    v.pnNetIcon = NET[0];
    v.pnNetLabel = offline ? 'No internet connection' : 'Connected to the internet';
    v.pnNetSub = offline ? 'Calls and texts are paused until you\u2019re back on Wi-Fi or mobile data.' : 'Your number works over Wi-Fi or mobile data.';
    v.pnNetBg = offline ? 'var(--color-yellow-100, #FFF7D1)' : 'var(--bg-primary)';
    v.pnNetColor = offline ? 'var(--color-yellow-700, #835617)' : 'var(--color-green-500, #1a9c66)';
    // 27-out r5 · lighter hero: the internet state is one pill (Online / Offline) instead of a row.
    v.pnCidTitle = cid ? cid.label + ' number' : '';
    v.pnNetPill = NET[1];
    v.pnNetPillStyle = 'display:flex;align-items:center;gap:3px;flex-shrink:0;padding:4px 8px;border-radius:999px;font-size:var(--text-caption2-mobile);white-space:nowrap;font-weight:700;transition:background .25s ease, color .25s ease;background:' + NET[3] + ';color:' + NET[4];
    v.pnCidEsim = ct === 'esim';
    v.pnCidCaps = ct === 'esim' ? (cid.plan === 'sms' ? 'Texts' : 'Calls and texts') : ct === 'existing' ? 'Calls only' : 'Calls and texts';
    v.pnFinishInstall = () => { if (!cid) return; if (cst === 'expired') { go('detail', { detail: cid.id }); return; } if (cst === 'pending') go('install', { installFor: cid.id, installFromAct: false, sys: '', instErr: false }); else startSvc(cid.id, false); };
    v.pnNativeOn = ct === 'esim' && !v.pnCidPending;
    v.pnMulti = nums.length > 1;
    const ccap = capOf(cid);
    v.pnCallOutOff = !ccap.callOut || offline; v.pnTextOff = !ccap.textOut || offline; // V3.1: unavailable offline, said in the internet line
    v.pnCapNote = [ccap.whyCall, ccap.whyText].filter((x, i, a) => x && a.indexOf(x) === i).join(' ');
    v.pnCapNoteOn = !!v.pnCapNote && !v.pnCidPending;
    v.pnIsFwd = ct === 'existing';
    v.pnTestCall = () => simIncoming('test');
    v.pnShareCid = () => shareN(cid);
    v.pnCidSelTag = cid && cid.primary ? 'Primary' : 'Selected now';
    v.pnMemOnly = memOnly;
    v.pnOpenCid = () => set(self, { sheet: 'callerId' });
    v.pnOpenCidDetail = () => cid && go('detail', { detail: cid.id });
    v.pnCidOpts = nums.map(n => ({
      num: n.e164, label: n.label + (n.primary ? ' · Primary' : '') + ' · ' + n.country, flag: self.flag(n.cc), on: cid && n.id === cid.id,
      check: cid && n.id === cid.id ? 1 : 0,
      rowStyle: 'display:flex;align-items:center;gap:12px;min-height:60px;padding:0 14px;border-radius:16px;cursor:pointer;text-align:left;font-family:var(--font-sans);background:var(--bg-primary);border:1px solid ' + (cid && n.id === cid.id ? 'var(--color-magenta-400)' : 'var(--border-subtle)'),
      pick: () => { set(self, { callerId: n.id, sheet: '' }); self.flashToast('Calling and texting as ' + n.e164); log(self, 'pn_caller_id_changed', { number: n.id }); },
    }));
    v.pnTabCalls = pn.tab !== 'messages' && pn.tab !== 'contacts'; v.pnTabMsgs = pn.tab === 'messages'; v.pnTabContacts = pn.tab === 'contacts';
    const tabBtn = on => 'flex:1;min-height:40px;border-radius:999px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);transition:background .25s ease, color .2s ease, box-shadow .25s ease;font-weight:' + (on ? '700' : '500') + ';background:' + (on ? 'var(--bg-primary)' : 'transparent') + ';color:' + (on ? 'var(--text-primary)' : 'var(--text-secondary)') + ';box-shadow:' + (on ? '0 0 0 1px var(--border-subtle)' : 'none');
    v.pnTabCallsStyle = tabBtn(v.pnTabCalls); v.pnTabMsgsStyle = tabBtn(v.pnTabMsgs); v.pnTabContactsStyle = tabBtn(v.pnTabContacts);
    v.pnMsgsEmptyCta = !v.pnTextOff;
    v.pnGoCalls = () => set(self, { tab: 'calls' }); v.pnGoMsgs = () => set(self, { tab: 'messages' });
    v.pnGoContacts = () => { set(self, { tab: 'contacts' }); log(self, 'pn_contacts_tab', { perm: self.state.pn.ctPerm || 'unasked' }); };
    // ---- contacts (27-out): simulated OS permission (iOS / Android look) → search → call or text without typing the number.
    const ctPerm = pn.ctPerm || '';
    const ctByNum = dg => (ctPerm === 'granted' && dg) ? (CONTACTS.find(c => digits(c.num) === dg) || null) : null;
    v.pnCtUnasked = !ctPerm; v.pnCtGranted = ctPerm === 'granted'; v.pnCtDenied = ctPerm === 'denied';
    v.pnCtQ = pn.ctQ || ''; v.pnSetCtQ = e => set(self, { ctQ: e.target.value });
    const ctq = String(pn.ctQ || '').trim().toLowerCase(); const ctqd = digits(ctq);
    const ctF = CONTACTS.filter(c => !ctq || c.name.toLowerCase().indexOf(ctq) !== -1 || (!!ctqd && digits(c.num).indexOf(ctqd) !== -1));
    v.pnCtNoMatch = !ctF.length;
    v.pnContacts = ctF.map(c => { const av = avatar(c.name, 44); return {
      name: c.name, num: c.num, ini: av.ini, avStyle: av.style, avIni: !av.isNum, avNum: av.isNum,
      call: () => { set(self, { sheet: '', ctPick: '' }); log(self, 'pn_contact_call', {}); window.setTimeout(() => startCall(c.name, c.num), 0); },
      text: () => { if (!capOf(cid).textOut) { self.flashToast(capOf(cid).whyText); return; } log(self, 'pn_contact_text', {}); openThreadFor(ownId, c.name, c.num, '', { ctPick: '' }); },
      pick: () => {
        const mode = self.state.pn.ctPick;
        if (mode === 'text') { set(self, { to: c.num, sheet: '', ctPick: '', composeErr: '', composeStage: '' }); log(self, 'pn_contact_picked', { for: 'text' }); return; }
        set(self, { dial: c.num, dialErr: '', sheet: '', ctPick: '' }); log(self, 'pn_contact_picked', { for: 'call' }); window.setTimeout(() => startCall(c.name, c.num), 0);
      },
    }; });
    const openPicker = mode => { set(self, { sheet: 'contacts', ctPick: mode, ctQ: '' }); };
    const askPerm = mode => { set(self, { permAsk: true, permFor: mode || '', sheet: '' }); log(self, 'pn_contacts_permission_shown', { from: mode || 'tab' }); };
    v.pnCtAsk = () => askPerm('');
    v.pnCtPickCall = () => { const p = self.state.pn.ctPerm; if (!p) askPerm('call'); else openPicker('call'); };
    v.pnCtPickText = () => { const p = self.state.pn.ctPerm; if (!p) askPerm('text'); else openPicker('text'); };
    v.pnPermOn = !!pn.permAsk; v.pnPermIos = s.labDevice !== 'android'; v.pnPermAndroid = s.labDevice === 'android';
    v.pnPermAllow = () => { const f = self.state.pn.permFor; set(self, { ctPerm: 'granted', permAsk: false, permFor: '' }); log(self, 'pn_contacts_permission', { result: 'granted' }); if (f) window.setTimeout(() => openPicker(f), 260); };
    v.pnPermDeny = () => { const f = self.state.pn.permFor; set(self, { ctPerm: 'denied', permAsk: false, permFor: '' }); log(self, 'pn_contacts_permission', { result: 'denied' }); if (f) window.setTimeout(() => openPicker(f), 260); };
    v.pnCtSettings = () => { set(self, { ctPerm: 'granted' }); self.flashToast('Contacts access turned on'); log(self, 'pn_contacts_settings', {}); };
    v.pnCtPickTitle = pn.ctPick === 'text' ? 'Text a contact' : 'Call a contact';
    v.pnToContact = (ctByNum(digits(pn.to)) || {}).name || ''; v.pnToContactOn = !!v.pnToContact;
    const unread = (pn.threads || []).filter(t => t.unread && (!t.to || t.to === ownId)).length;
    v.pnUnread = unread; v.pnUnreadOn = unread > 0;
    const DIRS = {
      in: ['call_received', 'Incoming', 'var(--icon-secondary)'], out: ['call_made', 'Outgoing', 'var(--icon-secondary)'],
      missed: ['call_missed', 'Missed', 'var(--color-magenta-500)'], screened: ['record_voice_over', 'Screened by Ola', 'var(--icon-secondary)'],
      noanswer: ['call_made', 'No answer', 'var(--icon-secondary)'], declined: ['call_end', 'Declined', 'var(--icon-secondary)'],
      failed: ['error', 'Couldn\u2019t connect', 'var(--color-magenta-500)'], rejected: ['call_end', 'You declined', 'var(--icon-secondary)'],
      interrupted: ['call_missed_outgoing', 'Interrupted', 'var(--icon-secondary)'],
    };
    const cf = (pn.callF === 'ola' && !ola) ? 'all' : (pn.callF || 'all');
    const cq = String(pn.callQ || '').trim().toLowerCase(); const cqd = digits(cq);
    const recAll = (pn.recents || []).filter(r => !r.via || r.via === ownId);
    const recF = recAll.filter(r => (cf === 'missed' ? ['missed', 'rejected'].indexOf(r.dir) !== -1 : cf === 'ola' ? r.handledBy === 'ola' : true) && (!cq || String(r.name).toLowerCase().indexOf(cq) !== -1 || (!!cqd && digits(r.num).indexOf(cqd) !== -1)));
    v.pnCallFilters = [['all', 'All'], ['missed', 'Missed']].concat(ola ? [['ola', 'Handled by Ola']] : []).map(x => ({ label: x[1], on: cf === x[0], style: chip(cf === x[0]), pick: () => set(self, { callF: x[0] }) }));
    v.pnCallQ = pn.callQ || ''; v.pnSetCallQ = e => set(self, { callQ: e.target.value });
    const away = recAll.filter(r => r.handledBy === 'ola' && !r.read);
    v.pnAwayOn = ola && away.length > 0; v.pnAwayText = away.length + (away.length === 1 ? ' call' : ' calls') + ' handled by Ola';
    v.pnAwayOpen = () => set(self, { tab: 'calls', callF: 'ola' });
    const openAct = id => set(self, { view: 'activity', act: id, sheet: '', recents: (self.state.pn.recents || []).map(r => r.id === id ? Object.assign({}, r, { read: true }) : r) });
    v.pnRecents = recF.map(r => {
      const d = DIRS[r.dir] || DIRS.out; const av = avatar(r.name, 40);
      return {
        name: r.name, num: r.num, t: r.t, dur: r.dur, hasDur: !!r.dur, ini: av.ini, avStyle: av.style, avIni: !av.isNum, avNum: av.isNum,
        icon: d[0], iconColor: d[2], sub: (r.handledBy === 'ola' ? 'Handled by Ola' + (r.decision ? ' · ' + (DEC[r.decision] || r.decision) : '') : d[1]) + ' · ' + r.t,
        nameColor: r.dir === 'missed' ? 'var(--color-magenta-500)' : 'var(--text-primary)',
        rowStyle: 'display:flex;align-items:center;gap:12px;min-height:64px;padding:8px 0;border-bottom:1px solid var(--border-subtle);' + (r.id === pn.fresh ? 'animation:labfade .4s var(--ease-standard) both' : ''),
        call: () => startCall(r.name, r.num, r.via), open: () => openAct(r.id),
      };
    });
    // Search and filters only earn their place once there is something to search.
    v.pnCallToolsOn = recAll.length >= 5 || !!cq || cf !== 'all';
    v.pnRecentsEmpty = !recF.length; v.pnRecentsEmptyText = recAll.length ? 'No calls match' : 'Your calls will appear here.';
    v.pnRecentsEmptyBody = recAll.length ? 'Try another name or number.' : 'Make your first call to get started.';
    v.pnRecentsEmptyCta = !recAll.length && !v.pnCallOutOff;
    const mq = String(pn.msgQ || '').trim().toLowerCase(); const mqd = digits(mq);
    const thAll = (pn.threads || []).filter(t => !t.to || t.to === ownId);
    const thF = thAll.filter(t => !mq || String(t.name).toLowerCase().indexOf(mq) !== -1 || (!!mqd && digits(t.num).indexOf(mqd) !== -1));
    v.pnMsgQ = pn.msgQ || ''; v.pnSetMsgQ = e => set(self, { msgQ: e.target.value });
    v.pnThreadsNoMatch = !!thAll.length && !thF.length;
    v.pnMsgToolsOn = thAll.length >= 5 || !!mq;
    v.pnThreads = thF.map(t => {
      const lm = (t.msgs || [])[t.msgs.length - 1] || {}; const av = avatar(t.name, 44);
      return {
        name: t.name, last: (lm.me ? 'You: ' : '') + (lm.text || ''), t: lm.t || '', unread: !!t.unread, weight: t.unread ? '700' : '500',
        ini: av.ini, avStyle: av.style, avIni: !av.isNum, avNum: av.isNum,
        rowStyle: 'display:flex;align-items:center;gap:12px;min-height:68px;padding:8px 0;border:none;border-bottom:1px solid var(--border-subtle);background:none;cursor:pointer;text-align:left;font-family:var(--font-sans);width:100%;' + (t.id === pn.fresh ? 'animation:pnarrive .5s var(--ease-standard) both' : ''),
        open: () => { set(self, { view: 'thread', thread: t.id, threads: (pn.threads || []).map(y => y.id === t.id ? Object.assign({}, y, { unread: false }) : y) }); log(self, 'feature_opened', { feature: 'PN-01', what: 'thread' }); },
      };
    });
    v.pnThreadsEmpty = !thAll.length;
    v.pnNumberCards = nums.map(n => { const es = effStatus(n, now); return {
      num: n.e164, label: n.label, primary: !!n.primary, flag: self.flag(n.cc), type: TYPE_LABEL[typeOf(n)], typeIcon: TYPE_ICON[typeOf(n)],
      sub: (n.kind === 'existing' ? '' : n.country + ' · ') + (es !== 'active' ? ST_LABEL[es] : (n.autoRenew ? 'Renews ' : 'Expires ') + n.renews),
      warn: es === 'active' && !n.autoRenew && daysTo(n, now) <= 5, pending: es !== 'active', statusLabel: es === 'pending' ? 'Not installed' : es === 'expired' ? 'Expired' : 'Not active', open: () => go('detail', { detail: n.id }),
    }; });
    v.pnAddAnother = () => { go('country', { kind: 'internet', path: 'new', q: '', period: 'monthly', pick: '' }); log(self, 'pn_add_another', {}); };
    v.pnToolsOpen = !!pn.toolsOpen;
    v.pnToggleTools = () => set(self, { toolsOpen: !pn.toolsOpen });
    v.pnHomeFrom = 'From ' + priceOf('US', 'monthly') + ' / month';
    const hp = split(priceOf('US', 'monthly')); v.pnFromCur = hp.cur; v.pnFromWhole = hp.whole; v.pnFromCents = hp.cents;
    // moderator-only tools: ?mod=1 or triple-tap the Numbers title. Never shown to participants by default.
    v.pnModOn = MOD || !!pn.mod;
    v.pnTitleTap = () => { const t = Date.now(); self._pnTaps = (self._pnTaps || []).filter(x => t - x < 900).concat([t]); if (self._pnTaps.length >= 3) { self._pnTaps = []; const on = !self.state.pn.mod; set(self, { mod: on }); self.flashToast(on ? 'Moderator tools shown' : 'Moderator tools hidden'); } };
    v.pnSimUnknown = () => simIncoming('unknown'); v.pnSimKnown = () => simIncoming('ana');
    v.pnFailOlaNext = () => { set(self, { failOla: true }); self.flashToast('Next Ola screening will fail (moderator)'); };
    const CLK = [['Mon 08:59', '2026-10-26T08:59:00Z'], ['Mon 09:00', '2026-10-26T09:00:00Z'], ['Mon 17:59', '2026-10-26T17:59:00Z'], ['Mon 18:00', '2026-10-26T18:00:00Z'], ['Sat 12:00', '2026-10-31T12:00:00Z'], ['Real time', '']];
    v.pnClocks = CLK.map(c => ({ label: c[0], style: chip((pn.clock || '') === c[1]), pick: () => set(self, { clock: c[1] }) }));
    v.pnClockLabel = pn.clock ? 'Demo clock \u00b7 ' + now.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' }) + ' Lisbon' : 'Real clock';
    if (pn.autoIncoming && !self._pnAuto) { const who = pn.autoIncoming; self._pnAuto = 1; window.setTimeout(() => { self._pnAuto = 0; set(self, { autoIncoming: '' }); simIncoming(who); }, 700); }

    // ---- calls (simulated): dialing → ringing → connected | no answer | declined | failed → ended
    const outcomeFor = num => {
      const d = String(num || '').replace(/[^0-9]/g, '');
      if (/00$/.test(d)) return 'noanswer';
      if (/11$/.test(d)) return 'declined';
      if (/99$/.test(d)) return 'failed';
      return 'connected';
    };
    // One activity per call. Usage: connected calls round UP per call; failed/unanswered calls never count.
    const addRecent = (cl, dir, extra) => {
      const x = self.state.pn;
      const rec = Object.assign({ id: 'r' + Date.now() + Math.floor(Math.random() * 90 + 10), name: cl.title || cl.name, num: cl.num, dir, t: 'Just now', at: now.toISOString(), dur: cl.secs ? fmtSecs(cl.secs) : '', secs: cl.secs || 0, via: cl.via, outcome: dir, handledBy: 'you', reason: cl.policy ? cl.policy.reason : '', policy: cl.policy || null, read: true }, extra || {});
      const patch = { recents: [rec].concat(x.recents || []), fresh: rec.id };
      if ((dir === 'out' || dir === 'in') && cl.secs) { const mins = Math.ceil(cl.secs / 60); patch.numbers = (x.numbers || []).map(n => n.id === cl.via ? Object.assign({}, n, { mins: (n.mins || 0) + mins }) : n); }
      return patch;
    };
    const startCall = (name, num, via0) => {
      if (self.state.pn.call) return;
      const own = nums.find(n => n.id === (via0 || ownId)) || null;
      const cap = capOf(own);
      if (!own || !cap.callOut) {
        if (via0 && nums.some(n => capOf(n).callOut)) { set(self, { sheet: 'pickLine', pendingCall: { name, num } }); return; }
        self.flashToast(own ? cap.whyCall : 'That number is no longer available.'); return;
      }
      const base = { name, num, dir: 'out', secs: 0, via: own.id, muted: false, speaker: false };
      if (offline) {
        set(self, Object.assign({ call: Object.assign(base, { stage: 'failed', reason: 'offline' }) }, addRecent(base, 'failed')));
        log(self, 'pn_call_failed', { reason: 'offline' }); return;
      }
      const tok = Date.now(); self._pnCall = tok;
      set(self, { call: Object.assign({}, base, { stage: 'dialing' }) });
      log(self, 'pn_call_started', { dir: 'out' });
      window.setTimeout(() => {
        const x = self.state.pn; if (self._pnCall !== tok || !x.call || x.call.stage !== 'dialing') return;
        set(self, { call: Object.assign({}, x.call, { stage: 'ringing' }) });
        window.setTimeout(() => {
          const y = self.state.pn; if (self._pnCall !== tok || !y.call || y.call.stage !== 'ringing') return;
          const out = outcomeFor(num);
          if (out === 'connected') { set(self, { call: Object.assign({}, y.call, { stage: 'connected' }) }); tick(tok); }
          else { set(self, Object.assign({ call: Object.assign({}, y.call, { stage: out }) }, addRecent(y.call, out))); log(self, 'pn_call_outcome', { outcome: out }); }
        }, 1900);
      }, 1200);
    };
    const tick = tok => window.setTimeout(() => { const x = self.state.pn; if (self._pnCall === tok && x && x.call && x.call.stage === 'connected') { set(self, { call: Object.assign({}, x.call, { secs: x.call.secs + 1 }) }); tick(tok); } }, 1000);
    const closeCall = () => { self._pnCall = 0; set(self, { call: null }); };
    const cl = pn.call || null;
    v.pnCallOn = !!cl;
    const cav = avatar(cl ? cl.name : '', 112);
    v.pnCallIni = cav.ini; v.pnCallAvIni = !cav.isNum; v.pnCallAvNum = cav.isNum; v.pnCallAvStyle = cav.style;
    v.pnCallName = cl ? cl.name : ''; v.pnCallNum = cl ? cl.num : '';
    v.pnCallNumDiff = !!cl && cl.num !== cl.name;
    const viaN = cl ? (nums.find(n => n.id === cl.via) || cid || {}) : {};
    v.pnCallVia = cl ? ((cl.dir === 'in' ? 'To your ' : 'From your ') + (viaN.label || '') + ' number · ' + (viaN.e164 || '')) : '';
    const stage = cl ? cl.stage : '';
    v.pnCallStatus = ({ dialing: 'Calling…', ringing: 'Ringing…', connected: fmtSecs((cl && cl.secs) || 0), incoming: 'Incoming call', screening: 'Ola is asking who\u2019s calling', screened: 'Screened by Ola', ended: 'Call ended' + (cl && cl.secs ? ' · ' + fmtSecs(cl.secs) : ''), noanswer: 'No answer', declined: 'Call declined', failed: 'Call couldn\u2019t connect' })[stage] || '';
    v.pnCallStatusColor = (stage === 'failed' || stage === 'declined') ? 'var(--color-magenta-500)' : stage === 'connected' ? 'var(--color-green-600, #12704a)' : 'var(--text-secondary)';
    v.pnCallRings = ['dialing', 'ringing', 'incoming'].indexOf(stage) !== -1;
    v.pnCallWave = stage === 'connected';
    v.pnWaveBars = [0, 1, 2, 3, 4, 5, 6].map(i => ({ style: 'width:4px;height:22px;border-radius:999px;background:var(--color-green-500, #1a9c66);transform-origin:center;animation:pnwave ' + (0.7 + (i % 3) * 0.18) + 's ease-in-out ' + (i * 0.09) + 's infinite alternate' + (cl && cl.muted ? ';opacity:.35' : '') }));
    v.pnCallIncoming = stage === 'incoming';
    v.pnCallLive = ['dialing', 'ringing', 'connected'].indexOf(stage) !== -1;
    v.pnCallEnded = stage === 'ended';
    v.pnCallUnreached = stage === 'noanswer' || stage === 'declined';
    v.pnCallFailed = stage === 'failed';
    v.pnCallNetOn = ['dialing', 'ringing', 'connected', 'incoming'].indexOf(stage) !== -1;
    v.pnCallNet = stage === 'connected' ? 'Internet call \u00b7 Good connection' : 'Internet call \u00b7 Wi-Fi or mobile data';
    v.pnCallTerminal = v.pnCallEnded || v.pnCallUnreached || v.pnCallFailed;
    v.pnCallResultText = ({
      noanswer: (cl && cl.name) + ' didn\u2019t pick up. You can try again or send a text.',
      declined: 'The call was declined. Try again later or send a text.',
      failed: cl && cl.reason === 'offline' ? 'You\u2019re offline. Calls need mobile data or Wi-Fi.' : 'The connection dropped before the call started. Check your data or Wi-Fi and try again.',
    })[stage] || '';
    v.pnCallScreening = stage === 'screening' && ola;
    v.pnCallScreened = stage === 'screened' && ola;
    v.pnCallAccept = () => { self._pnWait = 0; const tok = Date.now(); self._pnCall = tok; set(self, { call: Object.assign({}, cl, { stage: 'connected', name: cl.callerName || cl.name }) }); tick(tok); log(self, 'pn_call_answered', {}); };
    v.pnCallDecline = () => { self._pnWait = 0; set(self, Object.assign({ call: null }, addRecent(cl, 'rejected'))); log(self, 'pn_call_ended', { dir: 'rejected' }); };
    v.pnCallHang = () => {
      self._pnCall = 0;
      const x = self.state.pn; const c0 = x.call; if (!c0 || c0.stage === 'ended') return;
      const dir = c0.dir === 'in' ? 'in' : (c0.stage === 'connected' ? 'out' : 'noanswer');
      set(self, Object.assign({ call: Object.assign({}, c0, { stage: 'ended' }) }, addRecent(c0, dir, c0.lines ? olaX(c0, 'answered') : null)));
      log(self, 'pn_call_ended', { dir });
      const tok = Date.now(); self._pnEnd = tok;
      window.setTimeout(() => { const y = self.state.pn; if (self._pnEnd === tok && y.call && y.call.stage === 'ended') set(self, { call: null }); }, 2600);
    };
    v.pnCallDone = closeCall;
    v.pnCallAgain = () => { const c0 = cl; closeCall(); window.setTimeout(() => startCall(c0.name, c0.num), 60); };
    v.pnCallText = () => {
      const c0 = cl; const x = self.state.pn; self._pnCall = 0;
      const own = nums.find(n => n.id === c0.via);
      if (!own || !capOf(own).textOut) { set(self, { call: null }); self.flashToast(own ? capOf(own).whyText : 'That number is no longer available.'); return; }
      openThreadFor(c0.via, c0.name, c0.num, '');
    };
    v.pnMuted = !!(cl && cl.muted); v.pnSpeaker = !!(cl && cl.speaker);
    const ctl = on => 'width:68px;height:68px;border-radius:999px;border:1px solid ' + (on ? 'var(--color-magenta-400)' : 'var(--border-subtle)') + ';cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .18s ease, border-color .18s ease;background:' + (on ? 'var(--color-magenta-100)' : 'var(--bg-primary)') + ';color:' + (on ? 'var(--color-magenta-500)' : 'var(--text-primary)');
    v.pnMuteStyle = ctl(v.pnMuted); v.pnSpeakerStyle = ctl(v.pnSpeaker);
    v.pnMuteLabel = v.pnMuted ? 'Unmute' : 'Mute'; v.pnSpeakerLabel = v.pnSpeaker ? 'Speaker on' : 'Speaker';
    v.pnMuteIcon = v.pnMuted ? 'mic_off' : 'mic';
    v.pnToggleMute = () => { const x = self.state.pn.call; if (x) set(self, { call: Object.assign({}, x, { muted: !x.muted }) }); };
    v.pnToggleSpeaker = () => { const x = self.state.pn.call; if (x) set(self, { call: Object.assign({}, x, { speaker: !x.speaker }) }); };
    v.pnSimIncoming = () => simIncoming('unknown');
    v.pnSimText = () => {
      if (!capOf(cid).textOut) { self.flashToast(capOf(cid).whyText); return; }
      if (offline) { self.flashToast('Texts arrive when you are back online'); return; }
      const x = self.state.pn; const id = 't-sim-' + Date.now();
      set(self, { tab: 'messages', fresh: id, threads: [{ id, name: 'Lisbon Airport Taxi', num: '+1 (555) 010-6034', unread: true, to: cid ? cid.id : '', msgs: [{ me: false, text: 'Hi, your driver is waiting at Arrivals, exit B. Silver car, plate AB-12-CD.', t: 'Just now' }] }].concat(x.threads || []) });
      self.flashToast('New text on your ' + (cid ? cid.label : '') + ' number');
    };

    // ---- V2 · Ola (per number, opt-in, consent, simulated). Known = demo contacts fixture, never a real address book.
    const CALLERS = {
      unknown: { name: 'Unknown caller', num: '+1 (555) 010-7714', known: false, lines: [['Caller', 'Hi, it\u2019s Marco from Hotel Gracery Shinjuku.'], ['Caller', 'It\u2019s about the late check-in tonight. Could she call back before 22:00?']], summary: 'Marco, Hotel Gracery Shinjuku. About the late check-in tonight. Asks for a callback before 22:00.', title: 'Marco \u00b7 Hotel Gracery', reply: 'Hi Marco, thanks. I\u2019ll call you back before 22:00.' },
      ana: { name: 'Ana', num: '+1 (555) 010-4415', known: true, lines: [['Caller', 'Hi, it\u2019s Ana.'], ['Caller', 'Just checking she landed ok. No rush.']], summary: 'Ana. Checking you landed ok. No rush.', title: 'Ana', reply: 'Landed safely. Call you later!' },
      test: { name: 'Test call', num: '+1 (555) 010-0001', known: true, lines: [], summary: '', title: 'Test call', reply: '' },
    };
    const olaX = (c0, decision, partial) => ({ handledBy: 'ola', summary: partial ? '' : (c0.summary || ''), transcript: (c0.lines || []).slice(0, partial ? (self.state.pn.screenN || 0) : (c0.lines || []).length), decision, partial: !!partial, read: false });
    const startScreen = () => {
      const c0 = self.state.pn.call; if (!c0) return;
      const o = cfgOf(c0.via); const C = CALLERS[c0.who] || CALLERS.unknown;
      const greet = o.greeting || (GREET[o.lang] || GREET.en)(o.name || 'Lucas');
      const bye = o.lang === 'es' ? 'Gracias, se lo paso ahora.' : o.lang === 'pt' ? 'Obrigada, vou passar a mensagem agora.' : 'Thanks, I\u2019ll pass that on now.';
      const lines = [['Ola', greet]].concat(C.lines).concat([['Ola', bye]]);
      const tok = Date.now(); self._pnScr = tok; self._pnWait = 0;
      set(self, { call: Object.assign({}, c0, { stage: 'screening', lines, summary: C.summary, title: C.title, reply: C.reply }), screenN: 0 });
      log(self, 'ola_proposal_shown', { feature: 'PN-01', what: 'screening', route: c0.policy ? c0.policy.kind : '' });
      const stepS = n => window.setTimeout(() => {
        const x = self.state.pn; if (self._pnScr !== tok || !x.call || x.call.stage !== 'screening') return;
        const off = netOff(self);
        if ((n === 2 && x.failOla) || off) { self._pnScr = 0; set(self, { call: Object.assign({}, x.call, { stage: 'olafail', why: off ? 'connection' : 'ola' }), failOla: false }); log(self, 'ola_failed', { feature: 'PN-01', why: off ? 'connection' : 'ola' }); return; }
        if (n < lines.length) { set(self, { screenN: n + 1 }); stepS(n + 1); return; }
        self._pnScr = 0; set(self, { call: Object.assign({}, x.call, { stage: 'screened' }) });
      }, 1100);
      stepS(0);
    };
    const simIncoming = (who, via0) => {
      if (self.state.pn.call) return;
      const own = nums.find(n => n.id === (via0 || ownId)) || null;
      const C = CALLERS[who] || CALLERS.unknown;
      const r = route(own, C);
      if (r.kind === 'none') { self.flashToast(r.reason || 'This line can\u2019t receive calls'); return; }
      if (r.kind === 'offline') { self.flashToast('You\u2019re offline. Calls and Ola need a connection in this prototype.'); log(self, 'pn_incoming_offline', {}); return; }
      self._pnCall = 0; self._pnWait = 0;
      set(self, { call: { stage: 'incoming', name: C.name, num: C.num, who, dir: 'in', secs: 0, via: own.id, policy: r }, open: true, screenN: 0 });
      log(self, 'pn_incoming_simulated', { route: r.kind });
      if (r.kind === 'ola') window.setTimeout(startScreen, 600);
      if (r.kind === 'timer') { const tok = Date.now(); self._pnWait = tok; window.setTimeout(() => { const x = self.state.pn; if (self._pnWait !== tok || !x.call || x.call.stage !== 'incoming') return; self._pnWait = 0; startScreen(); }, (r.wait || 20) * 1000); }
    };
    // hub card + settings (per number)
    const hubSt = olaState(cid);
    v.pnOlaCard = false; // 26-out · settings moved to Manage number
    v.pnOlaHubLabel = hubSt.label; v.pnOlaHubSub = hubSt.sub;
    v.pnOlaHubDot = 'width:10px;height:10px;border-radius:999px;flex-shrink:0;background:' + (hubSt.key === 'active' ? 'var(--color-green-500, #1a9c66)' : (hubSt.key === 'ready' || hubSt.key === 'sched') ? 'var(--color-magenta-400)' : 'var(--border-neutral)');
    v.pnOpenOla = () => { if (!cid) return; go('detail', { detail: cid.id, olaFor: cid.id }); log(self, 'feature_opened', { feature: 'PN-01', what: 'ola_settings' }); };
    v.pnOpenOlaConsent = v.pnOpenOla;
    const dnOla = nums.find(n => n.id === (pn.view === 'ola' ? (pn.olaFor || ownId) : pn.detail)) || null;
    const oid = (pn.view === 'detail' ? pn.detail : pn.view === 'ola' ? (pn.olaFor || ownId) : pn.olaFor) || ownId; const onum = nums.find(n => n.id === oid) || null; const oc = cfgOf(oid); const ocap = capOf(onum); const ost = olaState(onum);
    v.pnOlaNum = onum ? onum.e164 : ''; v.pnOlaNumLabel = onum ? onum.label + ' \u00b7 ' + TYPE_LABEL[typeOf(onum)] : '';
    v.pnOlaFlag = onum ? self.flag(onum.cc) : '';
    v.pnOlaStateLabel = ost.label; v.pnOlaStateSub = ost.sub;
    v.pnOlaAvail = ocap.ola; v.pnOlaUnavail = !ocap.ola;
    v.pnOlaIsOn = !!oc.on; v.pnScreenOn = !!oc.on;
    v.pnOlaTrack = 'position:relative;flex-shrink:0;width:52px;height:32px;border-radius:999px;transition:background .2s ease;background:' + (oc.on ? 'var(--color-green-500, #1a9c66)' : 'var(--border-neutral)');
    v.pnOlaKnob = 'position:absolute;top:3px;left:' + (oc.on ? '23px' : '3px') + ';width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(41,43,46,.24);transition:left .2s cubic-bezier(.2,0,0,1)';
    v.pnOlaToggle = () => { if (!ocap.ola) return; if (oc.on) { setCfg(oid, { on: false }); self.flashToast('Ola is off. Calls ring as normal.'); log(self, 'pn_screening_off', {}); } else if (!oc.consent) set(self, { sheet: 'olaConsent' }); else { setCfg(oid, { on: true }); self.flashToast('Ola is on for this number'); } };
    v.pnOlaEnable = () => { setCfg(oid, { on: true, consent: true }); set(self, { sheet: '' }); self.flashToast('Ola is on for this number (simulated)'); log(self, 'ola_requested', { feature: 'PN-01', what: 'screening_on' }); };
    v.pnOlaDisable = () => { setCfg(oid, { on: false }); set(self, { sheet: '' }); };
    const MODES = [['ask', 'Ask each time', 'Screen calls when you choose.'], ['noanswer', 'When I don\u2019t answer', 'After ' + (oc.wait || 20) + ' seconds'], ['always', 'Always', 'Ola answers first.'], ['sched', 'Scheduled hours', 'Only during your hours.']];
    v.pnOlaModes = MODES.map(m => ({ label: m[1], sub: m[2], on: oc.mode === m[0], radio: radio(oc.mode === m[0]), tick: tickS(oc.mode === m[0]), pick: () => { setCfg(oid, { mode: m[0] }); log(self, 'pn_ola_mode', { mode: m[0] }); } }));
    v.pnOlaNoAns = oc.mode === 'noanswer'; v.pnOlaSched = oc.mode === 'sched';
    // Manage · Ola area (progressive disclosure)
    v.pnMgOla = ola && !!dnOla; v.pnMgOlaElig = v.pnMgOla && ocap.ola; v.pnMgOlaInelig = v.pnMgOla && !ocap.ola;
    v.pnMgOlaOn = v.pnMgOlaElig && !!oc.on; v.pnMgOlaOff = v.pnMgOlaElig && !oc.on;
    v.pnMgOlaWhy = ost.sub;
    v.pnMgOlaIcon = ({ active: 'graphic_eq', ready: 'touch_app', sched: 'schedule', paused: 'pause_circle', off: 'do_not_disturb_on', unavail: 'block' })[ost.key] || 'info';
    v.pnMgOlaDot = 'width:8px;height:8px;border-radius:999px;flex-shrink:0;background:' + (ost.key === 'active' ? 'var(--color-green-500, #1a9c66)' : (ost.key === 'ready' || ost.key === 'sched') ? 'var(--color-magenta-400)' : 'var(--icon-secondary)');
    v.pnMgModeVal = oc.mode === 'noanswer' ? 'After ' + oc.wait + ' s' : ({ ask: 'Ask each time', always: 'Always', sched: 'Scheduled hours' })[oc.mode] || 'Ask each time';
    v.pnMgSchedVal = schedSum(oc.days); v.pnMgTzVal = oc.tz || devTz();
    v.pnMgAudVal = oc.audience === 'all' ? 'All callers' : 'Unknown callers';
    v.pnMgGreetVal = ({ en: 'English', es: 'Espa\u00f1ol', pt: 'Portugu\u00eas' })[oc.lang || 'en'] + ' \u00b7 ' + (oc.greeting ? 'Custom' : 'Default');
    const pzOn = !!(oc.pauseUntil && now.getTime() < oc.pauseUntil);
    v.pnMgPauseVal = pzOn ? 'Until ' + new Date(oc.pauseUntil).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: oc.tz || devTz() }) : 'Not paused';
    v.pnMgOpenMode = () => set(self, { sheet: 'olaMode' }); v.pnMgOpenAud = () => set(self, { sheet: 'olaAud' });
    v.pnMgOpenGreet = () => set(self, { sheet: 'olaGreet' }); v.pnMgOpenPause = () => set(self, { sheet: 'olaPause' });
    v.pnMgOpenAbout = () => set(self, { sheet: 'olaAbout' });
    v.pnOlaWaits = [10, 20, 30].map(w => ({ label: w + ' seconds', on: oc.wait === w, style: chip(oc.wait === w), pick: () => setCfg(oid, { wait: w }) }));
    v.pnOlaAud = [['unknown', 'Unknown callers'], ['all', 'All callers']].map(a => ({ label: a[1], on: oc.audience === a[0], style: chip(oc.audience === a[0]), pick: () => setCfg(oid, { audience: a[0] }) }));
    v.pnOlaAudNote = oc.audience === 'all' ? 'Includes your demo contacts.' : 'Your demo contacts ring as normal.';
    v.pnOlaSchedSum = schedSum(oc.days) + ' \u00b7 ' + (oc.tz || devTz());
    v.pnOlaTzTodo = oc.mode === 'sched' && !oc.tzOk;
    const pz = !!(oc.pauseUntil && now.getTime() < oc.pauseUntil);
    v.pnOlaPaused = pz; v.pnOlaNotPaused = !pz;
    v.pnOlaPause1h = () => { setCfg(oid, { pauseUntil: now.getTime() + 3600000 }); set(self, { sheet: '' }); self.flashToast('Ola paused for 1 hour'); };
    v.pnOlaPauseTom = () => { const m = wallWeek(now, oc.tz || devTz()) % 1440; setCfg(oid, { pauseUntil: now.getTime() + ((1440 - m) + 540) * 60000 }); set(self, { sheet: '' }); self.flashToast('Ola paused until tomorrow 09:00'); };
    v.pnOlaResume = () => { setCfg(oid, { pauseUntil: 0 }); set(self, { sheet: '' }); self.flashToast('Ola resumed'); };
    v.pnOlaName = oc.name || ''; v.pnSetOlaName = e => setCfg(oid, { name: String(e.target.value || '').slice(0, 30) });
    v.pnOlaLangs = [['en', 'English'], ['es', 'Espa\u00f1ol'], ['pt', 'Portugu\u00eas']].map(l => ({ label: l[1], on: oc.lang === l[0], style: chip(oc.lang === l[0]), pick: () => setCfg(oid, { lang: l[0] }) }));
    v.pnOlaGreet = oc.greeting || ''; v.pnSetOlaGreet = e => setCfg(oid, { greeting: String(e.target.value || '').slice(0, 180) });
    v.pnOlaGreetCount = String((oc.greeting || '').length) + '/180';
    v.pnOlaPreview = oc.greeting || (GREET[oc.lang] || GREET.en)(oc.name || 'Lucas');
    v.pnOlaTest = () => simIncoming('unknown', oid);
    // When Ola answers · draft editor (Save / Cancel / Discard)
    const sd = pn.sched || { days: oc.days, tz: oc.tz || devTz() };
    const sdErr = schedErrors(sd.days, oc.mode === 'sched');
    const updDays = fn => { const d = JSON.parse(JSON.stringify(self.state.pn.sched || sd)); fn(d.days, d); set(self, { sched: d, schedDirty: true }); };
    const scroller = () => { const el = document.querySelector('[data-lab="PN-01-detail"]'); let p = el && el.parentElement; while (p && p !== document.body) { const s = getComputedStyle(p).overflowY; if ((s === 'auto' || s === 'scroll') && p.scrollHeight > p.clientHeight) return p; p = p.parentElement; } return null; };
    const backToManage = extra => { const top = self._pnMgTop || 0; go('detail', Object.assign({ detail: oid, olaFor: oid }, extra || {})); window.setTimeout(() => { const s = scroller(); if (s) s.scrollTop = top; }, 60); };
    v.pnOpenSched = () => { const s = scroller(); self._pnMgTop = s ? s.scrollTop : 0; go('sched', { olaFor: oid, sched: JSON.parse(JSON.stringify({ days: oc.days, tz: oc.tz || devTz() })), schedDirty: false, schedDay: -1 }); };
    v.pnSchedTz = sd.tz;
    v.pnSchedTzOpts = [sd.tz].concat((TZS.indexOf(devTz()) === -1 ? [devTz()].concat(TZS) : TZS).filter(z => z !== sd.tz)).map(z => ({ z, sel: z === sd.tz, label: z + (z === devTz() ? ' (this device)' : '') }));
    v.pnSetSchedTz = e => updDays((ds, d) => { d.tz = e.target.value; });
    v.pnSchedTzNote = !oc.tzOk ? 'Suggested from this device. Save to confirm it.' : 'Fixed. Travelling doesn\u2019t change it.';
    const sw = on => ['position:relative;flex-shrink:0;width:44px;height:28px;border-radius:999px;transition:background .2s ease;background:' + (on ? 'var(--color-green-500, #1a9c66)' : 'var(--border-neutral)'), 'position:absolute;top:3px;left:' + (on ? '19px' : '3px') + ';width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(41,43,46,.24);transition:left .2s cubic-bezier(.2,0,0,1)'];
    v.pnSchedDays = sd.days.map((d, i) => {
      const pi = (i + 6) % 7; const prev = sd.days[pi];
      const inh = prev.on ? (prev.iv || []).filter(iv => iv.next && !iv.all && hm(iv.e) > 0).map(iv => '00:00\u2013' + iv.e) : [];
      const s2 = sw(d.on);
      return {
        name: DAYL[i], on: d.on, open: pn.schedDay === i, trackStyle: s2[0], knobStyle: s2[1],
        sum: d.on ? (d.iv.length ? d.iv.map(iv => iv.all ? 'All day' : iv.s + '\u2013' + iv.e + (iv.next ? ' (next day)' : '')).join(', ') : 'No hours') : 'Off',
        inherit: inh.length ? 'From ' + DAYL[pi] + ': ' + inh.join(', ') : '', hasInherit: !!inh.length,
        toggle: () => updDays(ds => { ds[i].on = !ds[i].on; if (ds[i].on && !ds[i].iv.length) ds[i].iv = [{ s: '09:00', e: '18:00', all: false, next: false }]; }),
        expand: () => set(self, { schedDay: self.state.pn.schedDay === i ? -1 : i }), editPrev: () => set(self, { schedDay: pi }),
        ivs: d.iv.map((iv, k) => ({
          s: iv.s, e: iv.e, notAll: !iv.all, allIcon: iv.all ? 'check_box' : 'check_box_outline_blank', nextIcon: iv.next ? 'check_box' : 'check_box_outline_blank', all: !!iv.all, next: !!iv.next,
          example: iv.next && !iv.all ? DAYN[i] + ' ' + iv.s + ' \u2192 ' + DAYN[(i + 1) % 7] + ' ' + iv.e : '', hasEx: !!iv.next && !iv.all,
          setS: e => updDays(ds => { ds[i].iv[k].s = e.target.value; }), setE: e => updDays(ds => { ds[i].iv[k].e = e.target.value; }),
          togAll: () => updDays(ds => { ds[i].iv[k].all = !ds[i].iv[k].all; if (ds[i].iv[k].all) ds[i].iv[k].next = false; }),
          togNext: () => updDays(ds => { ds[i].iv[k].next = !ds[i].iv[k].next; }),
          remove: () => updDays(ds => { ds[i].iv.splice(k, 1); }),
        })),
        canAdd: d.on && d.iv.length < 2, add: () => updDays(ds => { ds[i].iv.push({ s: '19:00', e: '22:00', all: false, next: false }); }),
        copy: () => set(self, { sheet: 'schedCopy', copyFrom: i, copyIn: [] }),
      };
    });
    v.pnSchedErrs = sdErr.map(t => ({ t })); v.pnSchedHasErr = !!sdErr.length; v.pnSchedSaveOff = !!sdErr.length;
    const sne = nextEdge(sd.days, wallWeek(now, sd.tz));
    v.pnSchedNext = !sne ? 'No hours set yet.' : (sne.inside ? 'Ola is answering now, until ' : 'Ola answers next on ') + edgeLabel(sne.at) + ' \u00b7 ' + sd.tz;
    v.pnSchedSave = () => { if (sdErr.length) return; const d = self.state.pn.sched || sd; setCfg(oid, { days: d.days, tz: d.tz, tzOk: true }); backToManage({ sched: null, schedDirty: false }); self.flashToast('Hours saved. Applies to the next call.'); log(self, 'pn_ola_schedule_saved', {}); };
    v.pnSchedCancel = () => { if (self.state.pn.schedDirty) set(self, { sheet: 'schedLeave' }); else backToManage({ sched: null }); };
    v.pnSchedDiscard = () => backToManage({ sched: null, schedDirty: false });
    const cIn = pn.copyIn || [];
    v.pnCopyDays = DAYL.map((dl, i) => ({ label: dl, icon: cIn.indexOf(i) !== -1 ? 'check_box' : 'check_box_outline_blank', self: i === pn.copyFrom, notSelf: i !== pn.copyFrom, tog: () => { const c = (self.state.pn.copyIn || []).slice(); const at = c.indexOf(i); if (at === -1) c.push(i); else c.splice(at, 1); set(self, { copyIn: c }); } }));
    v.pnCopyFromName = DAYL[pn.copyFrom || 0];
    v.pnCopyPreview = cIn.length ? 'Replaces ' + cIn.map(i => DAYN[i]).join(', ') + ' with ' + (sd.days[pn.copyFrom || 0].on ? (sd.days[pn.copyFrom || 0].iv.map(iv => iv.all ? 'all day' : iv.s + '\u2013' + iv.e).join(', ') || 'no hours') : 'Off') + '.' : 'Pick the days to copy to.';
    v.pnCopyApplyOff = !cIn.length;
    v.pnCopyApply = () => { const from = pn.copyFrom || 0; updDays(ds => { cIn.forEach(j => { ds[j] = JSON.parse(JSON.stringify(ds[from])); }); }); window.setTimeout(() => set(self, { sheet: '', copyIn: [] }), 0); };
    // incoming / screening
    const viaN0 = cl ? nums.find(n => n.id === cl.via) : null;
    const pol = (cl && cl.policy) || {};
    v.pnCanScreen = stage === 'incoming' && pol.kind === 'ask';
    v.pnScreen = () => startScreen();
    v.pnOlaEsimCall = stage === 'incoming' && ola && typeOf(viaN0) === 'esim';
    v.pnCallHint = stage !== 'incoming' || !ola ? '' : pol.kind === 'timer' ? 'Ola answers if you don\u2019t pick up in ' + pol.wait + ' s.' : /^Known/.test(pol.reason || '') ? 'Known caller \u00b7 rings as normal.' : /^Outside/.test(pol.reason || '') ? 'Outside Ola\u2019s hours \u00b7 rings as normal.' : /paused/.test(pol.reason || '') ? 'Ola is paused \u00b7 rings as normal.' : '';
    v.pnCallHintOn = !!v.pnCallHint;
    v.pnCallScreening = stage === 'screening';
    v.pnCallScreened = stage === 'screened';
    v.pnCallOlaFail = stage === 'olafail';
    v.pnOlaFailLive = stage === 'olafail' && !!cl && cl.why !== 'connection';
    v.pnOlaFailText = cl && cl.why === 'connection' ? 'The connection dropped, so Ola stopped. Nothing was sent.' : 'Ola couldn\u2019t finish. The caller may still be on the line.';
    v.pnScript = ((cl && cl.lines) || []).slice(0, pn.screenN || 0).map(l => ({ who: l[0], text: l[1], isOla: l[0] === 'Ola', bubbleStyle: 'max-width:86%;padding:10px 12px;border-radius:14px;font-size:var(--text-footnote-mobile);line-height:1.4;animation:labfade .3s var(--ease-standard) both;' + (l[0] === 'Ola' ? 'align-self:flex-start;background:var(--color-magenta-100);color:var(--text-primary)' : 'align-self:flex-end;background:var(--bg-secondary);color:var(--text-primary)') }));
    v.pnScrTitle = cl ? (cl.title || cl.name) : ''; v.pnScrSummary = cl ? (cl.summary || '') : '';
    v.pnScreenAnswer = () => { self._pnScr = 0; const c0 = self.state.pn.call; if (!c0) return; const tok = Date.now(); self._pnCall = tok; set(self, { call: Object.assign({}, c0, { stage: 'connected', name: c0.title || c0.name }) }); tick(tok); log(self, 'ola_proposal_accepted', { feature: 'PN-01', decision: 'answer' }); };
    const olaEnd = (decision, partial, toast) => { self._pnScr = 0; const c0 = self.state.pn.call; if (!c0) return; set(self, Object.assign({ call: null }, addRecent(c0, 'screened', olaX(c0, decision, partial)))); if (toast) self.flashToast(toast); log(self, 'ola_decision', { feature: 'PN-01', decision }); };
    v.pnScreenEnd = () => olaEnd('ended', true, 'Screening ended. Saved in Calls.');
    v.pnScreenMessage = () => olaEnd('message', false, 'Message saved in Calls (simulated)');
    v.pnScreenDecline = () => olaEnd('declined', false, 'Call declined. No voicemail is sent.');
    v.pnScreenLater = () => olaEnd('later', false, 'Saved for later in Calls. No callback is scheduled.');
    v.pnOlaFailClose = () => olaEnd('failed', true, 'Saved in Calls with what Ola heard');
    v.pnScreenReply = () => { self._pnScr = 0; const c0 = self.state.pn.call; if (!c0) return; const own = nums.find(n => n.id === c0.via); if (!own || !capOf(own).textOut) { olaEnd('later', false, 'This line can\u2019t text. Saved for later.'); return; } openThreadFor(c0.via, c0.title || c0.name, c0.num, c0.reply || '', addRecent(c0, 'screened', olaX(c0, 'reply', false))); self.flashToast('Draft ready. Edit it, then tap Send.'); };
    // activity detail
    const ar = (pn.recents || []).find(r => r.id === pn.act) || null;
    const arOwn = ar ? nums.find(n => n.id === ar.via) : null;
    v.pnArName = ar ? ar.name : ''; v.pnArNum = ar ? ar.num : ''; v.pnArNumDiff = !!ar && ar.num !== ar.name;
    v.pnArOwner = arOwn ? arOwn.label + ' \u00b7 ' + arOwn.e164 : 'Number no longer available';
    v.pnArWhen = ar ? (ar.at ? new Date(ar.at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ar.t) : '';
    v.pnArDur = ar && ar.dur ? ar.dur : '\u2014';
    v.pnArOutcome = ar ? (DIRS[ar.dir] || DIRS.out)[1] : '';
    v.pnArIsOla = !!(ar && ar.handledBy === 'ola');
    v.pnArBy = ar ? (ar.handledBy === 'ola' ? 'Ola (simulated)' : 'You') : '';
    v.pnArRule = ar ? (ar.reason || (ar.policy && ar.policy.reason) || '') : ''; v.pnArRuleOn = !!v.pnArRule;
    v.pnArDecision = ar && ar.decision ? (DEC[ar.decision] || ar.decision) : ''; v.pnArDecisionOn = !!v.pnArDecision;
    v.pnArSummary = ar ? (ar.summary || '') : ''; v.pnArSummaryOn = !!v.pnArSummary;
    v.pnArTranscript = ((ar && ar.transcript) || []).map(l => ({ who: l[0], text: l[1], bubbleStyle: 'max-width:86%;padding:10px 12px;border-radius:14px;font-size:var(--text-footnote-mobile);line-height:1.4;' + (l[0] === 'Ola' ? 'align-self:flex-start;background:var(--color-magenta-100)' : 'align-self:flex-end;background:var(--bg-secondary)') }));
    v.pnArHasTr = !!v.pnArTranscript.length; v.pnArNoTr = v.pnArIsOla && !v.pnArHasTr;
    v.pnArPartial = !!(ar && ar.partial && v.pnArHasTr);
    v.pnArCallBack = () => { if (ar) startCall(ar.name, ar.num, ar.via); };
    v.pnArText = () => { if (!ar) return; if (!arOwn || !capOf(arOwn).textOut) { self.flashToast(arOwn ? capOf(arOwn).whyText : 'That number is no longer available.'); return; } openThreadFor(ar.via, ar.name, ar.num, ''); };
    v.pnArCanText = !!arOwn && capOf(arOwn).textOut;
    v.pnPickLineOpts = nums.filter(n => capOf(n).callOut).map(n => ({ num: n.e164, label: n.label + ' \u00b7 ' + TYPE_LABEL[typeOf(n)], flag: self.flag(n.cc), pick: () => { const pc = self.state.pn.pendingCall || {}; set(self, { sheet: '', pendingCall: null }); window.setTimeout(() => startCall(pc.name, pc.num, n.id), 40); } }));

    // ---- keypad
    v.pnOpenDialer = () => { if (!capOf(cid).callOut) { self.flashToast(capOf(cid).whyCall); return; } go('dialer', { dial: '', dialErr: '' }); };
    v.pnSetDial = e => set(self, { dial: String(e.target.value || '').replace(/[^0-9+#*() \-]/g, '').slice(0, 20), dialErr: '' });
    v.pnDialErr = pn.dialErr || ''; v.pnDialErrOn = !!pn.dialErr;
    v.pnDial = pn.dial || '';
    v.pnDialEmpty = !pn.dial; v.pnDialFull = !!pn.dial;
    v.pnDialNative = ct === 'esim';
    const LET = { 1: '', 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ', '+': '', 0: '+', '#': '' };
    v.pnKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '0', '#'].map(k => ({ k, sub: LET[k] || '', press: () => { const d0 = self.state.pn.dial || ''; if (k === '+' && d0) return; set(self, { dial: (d0 + k).slice(0, 20), dialErr: '' }); } }));
    v.pnDialDel = () => set(self, { dial: (pn.dial || '').slice(0, -1) });
    const EMERG = ['112', '911', '999', '000', '110', '119', '118', '100', '101', '102', '190', '192', '193', '15', '17', '18', '061', '062', '080'];
    v.pnDialCall = () => {
      const raw = String(pn.dial || '').trim(); const dg = digits(raw);
      if (!dg) { set(self, { dialErr: 'Enter a number first.' }); return; }
      if (EMERG.indexOf(dg) !== -1) { set(self, { sheet: 'emergency', dialErr: '' }); log(self, 'pn_emergency_blocked', {}); return; }
      if (!/^\+[0-9 ()\-]+$/.test(raw) || dg.length < 8 || dg.length > 15) { set(self, { dialErr: 'Add the country code, for example +1 555 010 1234.' }); return; }
      set(self, { dialErr: '' }); const ctc = ctByNum(dg); startCall(ctc ? ctc.name : raw, raw);
    };

    // ---- conversation
    const th = th0;
    v.pnThreadMsgs = th ? (th.msgs || []).map((m, i) => ({ text: m.text, t: m.t, meta: m.t + (m.status === 'sending' ? ' · Sending…' : m.status === 'failed' ? ' · Not sent' : (m.me && m.status === 'sent') ? ' · Sent' : ''), failed: m.status === 'failed', retry: () => retryMsg(th.id, m.mid), sys: !!m.sys, notSys: !m.sys, rowStyle: 'display:flex;flex-direction:column;gap:3px;align-items:' + (m.me ? 'flex-end' : 'flex-start') + (i === th.msgs.length - 1 ? ';animation:pnarrive .35s var(--ease-standard) both' : ''), bubbleStyle: 'max-width:80%;padding:10px 14px;border-radius:20px;font-size:var(--text-subhead-mobile);line-height:1.4;text-wrap:pretty;' + (m.me ? 'background:var(--color-magenta-400);color:#fff;border-bottom-right-radius:6px' : 'background:var(--bg-secondary);color:var(--text-primary);border-bottom-left-radius:6px') })) : [];
    v.pnThreadEmpty = !!th && !(th.msgs || []).length;
    v.pnThreadOtp = false; // 03-nov · V3: no verification-code guidance (removed with the warnings)
    v.pnThreadVia = th ? 'Texting from your ' + ((nums.find(n => n.id === th.to) || cid || {}).label || '') + ' number · ' + ((nums.find(n => n.id === th.to) || cid || {}).e164 || '') : '';
    v.pnDraft = pn.draft || '';
    v.pnSetDraft = e => set(self, { draft: e.target.value });
    const tdraft = th ? ((pn.drafts || {})[th.id] || '') : '';
    v.pnThreadDraft = tdraft;
    v.pnSetThreadDraft = e => { const id = self.state.pn.thread; set(self, { drafts: Object.assign({}, self.state.pn.drafts || {}, { [id]: e.target.value }) }); };
    const thOwn = th ? nums.find(n => n.id === th.to) : null; const thCap = capOf(thOwn);
    v.pnThreadCanText = !!th && thCap.textOut; v.pnThreadNoText = !!th && !thCap.textOut;
    v.pnThreadNoTextWhy = thOwn ? thCap.whyText : 'This number is no longer available. History is read-only.';
    v.pnSendDisabled = !String(tdraft).trim();
    v.pnSendBtnStyle = 'width:44px;height:44px;border-radius:999px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background .18s ease;background:' + (String(tdraft).trim() ? 'var(--color-magenta-400)' : 'var(--border-neutral)');
    // sending → sent | failed. Retry is manual; nothing re-sends on reconnect.
    const deliver = (tid, mid) => window.setTimeout(() => {
      const y = self.state.pn; const t = (y.threads || []).find(z => z.id === tid); if (!t) return;
      const m = (t.msgs || []).find(z => z.mid === mid); if (!m || m.status !== 'sending') return;
      const off = netOff(self);
      const patch = { threads: y.threads.map(z => z.id === tid ? Object.assign({}, z, { msgs: z.msgs.map(q => q.mid === mid ? Object.assign({}, q, { status: off ? 'failed' : 'sent' }) : q) }) : z) };
      if (!off) patch.numbers = (y.numbers || []).map(n => n.id === t.to ? Object.assign({}, n, { texts: (n.texts || 0) + 1 }) : n);
      set(self, patch); log(self, off ? 'pn_sms_failed' : 'task_completed', { feature: 'PN-01', task: 'sms_sent' });
    }, 700);
    const pushMsg = (tid, txt, extra) => {
      const x = self.state.pn; const mid = 'm' + Date.now();
      const st = netOff(self) ? 'failed' : 'sending';
      set(self, Object.assign({ threads: (x.threads || []).map(t => t.id === tid ? Object.assign({}, t, { msgs: (t.msgs || []).concat([{ me: true, text: txt, t: 'Just now', mid, status: st }]) }) : t) }, extra || {}));
      if (st === 'sending') deliver(tid, mid); else self.flashToast('Not sent. Texts need data or Wi-Fi. Tap Retry when you\u2019re online.');
      return st;
    };
    const retryMsg = (tid, mid) => { const x = self.state.pn; set(self, { threads: (x.threads || []).map(t => t.id === tid ? Object.assign({}, t, { msgs: t.msgs.map(q => q.mid === mid ? Object.assign({}, q, { status: 'sending' }) : q) }) : t) }); deliver(tid, mid); };
    v.pnSend = () => {
      const x = self.state.pn; if (!th) return; const txt = String((x.drafts || {})[th.id] || '').trim(); if (!txt) return;
      if (!thCap.textOut) { self.flashToast(v.pnThreadNoTextWhy); return; }
      const st = pushMsg(th.id, txt, { drafts: Object.assign({}, x.drafts || {}, { [th.id]: '' }) });
      if (st !== 'sending') return;
      if (th.id === 't2') window.setTimeout(() => { const y = self.state.pn; set(self, { threads: (y.threads || []).map(t => t.id === 't2' ? Object.assign({}, t, { msgs: t.msgs.concat([{ me: false, text: 'Perfect, talk later!', t: 'Just now' }]) }) : t) }); }, 1500);
    };
    v.pnCallThread = () => th && startCall(th.name, th.num);
    v.pnCanCallThread = !!th && !th.otp;
    v.pnOpenLimits = () => set(self, { sheet: 'limits' });


    // ---- compose a NEW message (always its own conversation unless the number already has one)
    v.pnNewMessage = () => { if (!capOf(cid).textOut) { self.flashToast(capOf(cid).whyText); return; } go('compose', { to: '', draft: '', composeErr: '', composeStage: '', tab: 'messages' }); log(self, 'task_started', { feature: 'PN-01', task: 'compose' }); };
    v.pnTo = pn.to || '';
    v.pnSetTo = e => set(self, { to: e.target.value, composeErr: '', composeStage: '' });
    v.pnToErr = pn.composeErr || '';
    v.pnToErrOn = !!pn.composeErr;
    v.pnComposeFrom = cid ? cid.e164 : '';
    v.pnComposeFromLabel = cid ? cid.label : '';
    v.pnComposeFromFlag = cid ? self.flag(cid.cc) : '';
    v.pnComposeDisabled = !String(pn.to || '').trim() || !String(pn.draft || '').trim();
    v.pnComposeFailed = pn.composeStage === 'error';
    v.pnComposeSend = () => {
      const x = self.state.pn; const txt = String(x.draft || '').trim(); const to = String(x.to || '').trim();
      if (!to || !txt) return;
      const ccap2 = capOf(cid); if (!ccap2.textOut) { self.flashToast(ccap2.whyText); return; }
      const dg = digits(to);
      if (!/^\+[0-9 ()\-]+$/.test(to) || dg.length < 8 || dg.length > 15) { set(self, { composeErr: 'Add the country code, for example +1 555 010 1234.' }); return; }
      if (netOff(self)) { set(self, { composeStage: 'error' }); log(self, 'pn_sms_failed', { reason: 'offline' }); return; }
      const ex = (x.threads || []).find(t => t.to === cid.id && digits(t.num) === dg);
      const id = ex ? ex.id : 't-' + cid.id + '-' + dg;
      const ctc = ctByNum(dg);
      const threads = ex ? x.threads : [{ id, name: ctc ? ctc.name : to, num: ctc ? ctc.num : to, unread: false, to: cid.id, msgs: [] }].concat(x.threads || []);
      set(self, { view: 'thread', thread: id, draft: '', to: '', composeStage: '', threads });
      window.setTimeout(() => pushMsg(id, txt), 0);
      log(self, 'task_started', { feature: 'PN-01', task: 'sms_compose', thread: ex ? 'existing' : 'new' });
    };

    // ---- number detail · renewal with explicit consent · removal with confirmation
    const dn = nums.find(n => n.id === (pn.view === 'ola' ? (pn.olaFor || ownId) : pn.detail)) || null;
    v.pnDetNumber = dn ? dn.e164 : ''; v.pnDetCountry = dn ? dn.country : ''; v.pnDetFlag = dn ? self.flag(dn.cc) : '';
    v.pnDetLabel = dn ? dn.label : '';
    v.pnDetPrimary = !!(dn && dn.primary); v.pnDetNotPrimary = !!dn && !dn.primary;
    v.pnDetDate = dn ? dn.renews : '';
    v.pnDetPrice = dn ? (dn.price || '€2.99') : '';
    v.pnDetRenew = dn ? (dn.autoRenew ? 'Renews ' + dn.renews : 'Expires ' + dn.renews) : '';
    const dst0 = dn ? effStatus(dn, now) : '';
    v.pnDetExpiring = !!dn && dst0 === 'active' && !dn.autoRenew && daysTo(dn, now) <= 5;
    v.pnDetExpired = dst0 === 'expired'; v.pnDetNotExpired = !v.pnDetExpired;
    v.pnDetAuto = !!(dn && dn.autoRenew);
    v.pnDetIsPass = isPass(perOf(dn)) && typeOf(dn) === 'internet';
    v.pnDetPassLabel = PER[perOf(dn)].label; v.pnDetPassAdd = 'Add ' + passDays(perOf(dn)) + ' days'; v.pnDetNotPass = !v.pnDetIsPass;
    v.pnDetStatus = !dn ? '' : dst0 !== 'active' ? ST_LABEL[dst0] : dn.autoRenew ? 'Active' : v.pnDetExpiring ? 'Expires soon' : v.pnDetIsPass ? 'Active' : 'Active · renewal off';
    v.pnDetStatusTone = dn && (v.pnDetExpiring || dst0 !== 'active') ? 'promo' : 'success';
    v.pnDetMins = dn ? dn.mins + ' / 100 min' : ''; v.pnDetTexts = dn ? dn.texts + ' / 50' : '';
    v.pnDetMinsBar = 'height:6px;border-radius:999px;background:var(--color-magenta-400);transition:width .6s ease;width:' + (dn ? Math.min(100, dn.mins) : 0) + '%';
    v.pnDetTextsBar = 'height:6px;border-radius:999px;background:var(--color-magenta-400);transition:width .6s ease;width:' + (dn ? Math.min(100, dn.texts * 2) : 0) + '%';
    const dt = typeOf(dn);
    v.pnDetKind = TYPE_LABEL[dt];
    v.pnDetTypeIcon = TYPE_ICON[dt];
    v.pnDetEsim = dt === 'esim'; v.pnDetUsage = dt === 'internet';
    const dst = dst0;
    v.pnDetPending = dst === 'pending';
    v.pnDetNeeds = !!dn && dst !== 'active';
    v.pnDetActLabel = dst === 'pending' ? 'Install' : 'Activate';
    v.pnDetInstallText = v.pnDetPending ? 'Not installed' : 'Installed (simulated)';
    v.pnDetInstallIcon = v.pnDetPending ? 'install_mobile' : 'check_circle';
    v.pnDetInstallColor = v.pnDetPending ? 'var(--color-magenta-500)' : 'var(--color-green-500, #1a9c66)';
    v.pnDetService = !dn ? '' : ({ pending: 'Waiting for installation', installed: 'Not activated yet', actfail: 'Activation failed' })[dst] || (dn.plan === 'sms' ? 'Active · texts' : 'Active · calls and texts');
    v.pnDetPlan = dn ? (PLANS[dn.plan] || PLANS.voice).title : '';
    v.pnDetInstallNow = () => { if (!dn) return; if (dst === 'pending') go('install', { installFor: dn.id, installFromAct: false, sys: '', instErr: false }); else startSvc(dn.id, false); };
    v.pnOpenEsimHelp = () => set(self, { sheet: 'esimHelp' });
    v.pnDetBillNote = dt === 'esim' ? 'Price to be confirmed \u00b7 demo' : v.pnDetIsPass ? (dn.price || priceOf(dn.cc, perOf(dn))) + ' \u00b7 One payment \u00b7 No subscription' : (dn ? (dn.price || priceOf(dn.cc, perOf(dn))) : '') + ' ' + PER[perOf(dn)].unit;
    v.pnDetEvery = PER[perOf(dn)].every; v.pnDetPeriod = PER[perOf(dn)].label;
    v.pnShareDet = () => shareN(dn);
    v.pnLabelOpen = () => { if (dn) set(self, { sheet: 'label', labelDraft: dn.label }); };
    v.pnLabelDraft = pn.labelDraft || ''; v.pnSetLabel = e => set(self, { labelDraft: String(e.target.value || '').slice(0, 40) });
    const lt2 = String(pn.labelDraft || '').trim();
    v.pnLabelErr = !lt2 ? 'Enter a label.' : lt2.length > 24 ? 'Use 24 characters or fewer.' : ''; v.pnLabelErrOn = !!v.pnLabelErr && pn.sheet === 'label';
    v.pnLabelCount = lt2.length + '/24';
    v.pnLabelSave = () => { if (!dn || v.pnLabelErr) return; upd(dn.id, { label: lt2 }); self.flashToast('Label saved'); };
    const upd = (id, patch) => set(self, { numbers: (self.state.pn.numbers || []).map(n => n.id === id ? Object.assign({}, n, patch) : n), sheet: '' });
    v.pnDetMakePrimary = () => { if (!dn) return; set(self, { numbers: nums.map(n => Object.assign({}, n, { primary: n.id === dn.id })), callerId: dn.id }); self.flashToast(dn.e164 + ' is now your primary number'); };
    // A 30-day pass never renews by itself: Keep this number / Add 30 days extends it by one more pass.
    v.pnDetExtend = () => { if (!dn) return; const base = Math.max(now.getTime(), Date.parse(dn.renews || '') || now.getTime()); const d = fmtDate(new Date(base + passDays(perOf(dn)) * 86400000)); upd(dn.id, { renews: d }); self.flashToast('Extended until ' + d); log(self, 'pn_pass_extended', {}); };
    v.pnDetToggleAuto = () => { if (!dn) return; if (isPass(perOf(dn))) { v.pnDetExtend(); return; } set(self, { sheet: dn.autoRenew ? 'renewOff' : 'renewOn' }); };
    v.pnRenewOnConfirm = () => { if (!dn) return; upd(dn.id, { autoRenew: true }); self.flashToast('Auto-renew on · renews ' + dn.renews); log(self, 'pn_renewal_toggled', { on: true }); };
    v.pnRenewOffConfirm = () => { if (!dn) return; upd(dn.id, { autoRenew: false }); self.flashToast('Auto-renew off · expires ' + dn.renews); log(self, 'pn_renewal_toggled', { on: false }); };
    v.pnDetAutoTrack = 'position:relative;flex-shrink:0;width:52px;height:32px;border-radius:999px;transition:background .2s ease;background:' + (v.pnDetAuto ? 'var(--color-green-500, #1a9c66)' : 'var(--border-neutral)');
    v.pnDetAutoKnob = 'position:absolute;top:3px;left:' + (v.pnDetAuto ? '23px' : '3px') + ';width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(41,43,46,.24);transition:left .2s cubic-bezier(.2,0,0,1)';
    v.pnCopyDet = () => { if (dn) { copyV(dn.e164, 'Number copied'); log(self, 'pn_number_copied', { from: 'manage' }); } };
    v.pnDetRemoveAsk = () => { set(self, { sheet: 'remove' }); log(self, 'pn_remove_asked', {}); };
    v.pnDetRemoveRenewOn = !!dn && !isPass(perOf(dn)) && !!dn.autoRenew;
    v.pnDetRemoveRenewOff = () => { if (!dn) return; upd(dn.id, { autoRenew: false }); self.flashToast('Auto-renew off \u00b7 your number works until ' + dn.renews); log(self, 'pn_remove_renew_off', {}); };
    v.pnRemoveKeep = () => { set(self, { sheet: '' }); log(self, 'pn_remove_cancelled', {}); };
    v.pnDetRemove = () => {
      if (!dn) return;
      if (pn.failRemove || netOff(self)) { set(self, { sheet: 'removeFail', failRemove: false }); log(self, 'pn_remove_failed', {}); return; }
      const rest = nums.filter(n => n.id !== dn.id);
      if (rest.length && !rest.some(n => n.primary)) rest[0] = Object.assign({}, rest[0], { primary: true });
      const ola2 = Object.assign({}, pn.ola || {}); delete ola2[dn.id];
      const killCall = !!(pn.call && pn.call.via === dn.id); if (killCall) { self._pnCall = 0; self._pnScr = 0; self._pnWait = 0; }
      set(self, { numbers: rest, ola: ola2, call: killCall ? null : pn.call, callerId: rest.length ? (rest.find(n => n.primary) || rest[0]).id : '', view: 'home', sheet: '', detail: '' });
      self.flashToast('Number removed \u00b7 your eSIM is not affected'); log(self, 'action_reversed', { feature: 'PN-01', what: 'number_removed' });
    };

    // ---- eSIM install (Automatic · QR code · Manual codes). The system sheet is SIMULATED: nothing touches the device.
    const inst = nums.find(n => n.id === pn.installFor) || null;
    const upd2 = (id, patch) => (self.state.pn.numbers || []).map(n => n.id === id ? Object.assign({}, n, patch) : n);
    v.pnInstallNum = inst ? inst.e164 : '';
    v.pnInstallFlag = inst ? self.flag(inst.cc) : '';
    v.pnInstFound = !!(inst && inst.found);
    v.pnInstNotFound = !v.pnInstFound;
    const method = pn.method || 'auto';
    v.pnMAuto = method === 'auto'; v.pnMQr = method === 'qr'; v.pnMManual = method === 'manual';
    v.pnMethods = [['auto', 'Automatic'], ['qr', 'QR code'], ['manual', 'Manual']].map(m => ({ label: m[1], style: tabBtn(method === m[0]), pick: () => { set(self, { method: m[0], instErr: false }); log(self, 'pn_install_method', { method: m[0] }); } }));
    v.pnOsName = andr ? 'Android' : 'iPhone';
    v.pnSysLabel = (andr ? 'ANDROID' : 'IOS') + ' \u00b7 SYSTEM SCREEN \u00b7 SIMULATED';
    v.pnSysModel = devModel;
    v.pnQrSteps = ['Show this code on another screen.', 'On this phone, open Settings \u203a ' + (andr ? 'Network & internet \u203a SIMs \u203a Add eSIM.' : 'Mobile Service \u203a Add eSIM.'), 'Scan the code and follow the prompts.'].map((t, i) => ({ n: String(i + 1), text: t }));
    v.pnManualSteps = (andr ? ['Open Settings \u203a Network & internet \u203a SIMs.', 'Tap Add eSIM, then Enter details manually.', 'Paste the two codes below.'] : ['Open Settings \u203a Mobile Service \u203a Add eSIM.', 'Tap Use QR Code, then Enter Details Manually.', 'Paste the two codes below.']).map((t, i) => ({ n: String(i + 1), text: t }));
    v.pnSmdp = 'smdp.demo.holafly-lab.example';
    v.pnActCode = 'DEMO-PN-' + String((inst && inst.e164) || '').replace(/[^0-9]/g, '').slice(-4);
    const copy = (txt, msg) => copyV(txt, msg);
    v.pnCopySmdp = () => { copy(v.pnSmdp, 'SM-DP+ address copied'); log(self, 'pn_install_copy', { field: 'smdp' }); };
    v.pnCopyCode = () => { copy(v.pnActCode, 'Activation code copied'); log(self, 'pn_install_copy', { field: 'code' }); };
    v.pnInstallCta = method === 'qr' ? 'I\u2019ve scanned the code' : method === 'manual' ? 'I\u2019ve entered the codes' : 'Install eSIM';
    v.pnInstallIcon = method === 'auto' ? 'install_mobile' : 'arrow_forward';
    v.pnInstErr = !!pn.instErr; v.pnInstOk = !pn.instErr;
    v.pnInstall = () => {
      if (offline) { self.flashToast('Installing needs a connection. Your number stays reserved.'); return; }
      set(self, { sys: 'ready', instErr: false }); log(self, 'pn_esim_install_started', { method });
    };
    v.pnSysOn = pn.view === 'install' && !!pn.sys;
    v.pnSysReady = pn.sys === 'ready'; v.pnSysWorking = pn.sys === 'installing';
    v.pnSysCancel = () => { set(self, { sys: '' }); self.flashToast('Installation cancelled. Your number stays reserved.'); };
    v.pnSysContinue = () => {
      set(self, { sys: 'installing' });
      const id = pn.installFor;
      window.setTimeout(() => {
        const x = self.state.pn; if (x.view !== 'install' || x.sys !== 'installing') return;
        if (x.failInstall) { set(self, { sys: '', instErr: true, failInstall: false }); log(self, 'pn_esim_install_failed', {}); return; }
        set(self, { sys: '', numbers: upd2(id, { status: 'installed', found: false }), view: 'installed' });
        log(self, 'pn_esim_installed', { method: x.method });
      }, 1900);
    };
    v.pnInstRetry = () => { set(self, { instErr: false }); window.setTimeout(() => v.pnInstall(), 30); };
    v.pnInstOther = () => set(self, { instErr: false, method: method === 'auto' ? 'qr' : 'auto' });
    v.pnInstFoundContinue = () => { set(self, { numbers: upd2(pn.installFor, { status: 'installed', found: false }), view: 'installed' }); log(self, 'pn_esim_already_installed', {}); };
    v.pnInstallLater = () => {
      const fromAct = self.state.pn.installFromAct;
      if (fromAct) go('done', { sys: '' }); else go('home', { sys: '', installFor: '' });
      log(self, 'pn_esim_install_later', {});
    };
    // ---- service activation (separate from installation)
    v.pnInstalledPlan = inst ? (PLANS[inst.plan] || PLANS.voice).title : '';
    const SVC = inst && inst.plan === 'sms' ? ['Connecting to the network', 'Registering your number', 'Turning on texts'] : ['Connecting to the network', 'Registering your number', 'Turning on calls and texts'];
    function startSvc(id, fromAct) {
      if (netOff(self)) { self.flashToast('Activation needs a connection. Your eSIM stays installed.'); return; }
      const tok = Date.now(); self._pnSvc = tok;
      set(self, { view: 'service', installFor: id, installFromAct: !!fromAct, svcN: 0, svcErr: false, sheet: '' });
      log(self, 'pn_service_activation_started', {});
      const step = n => window.setTimeout(() => {
        const x = self.state.pn; if (self._pnSvc !== tok || x.view !== 'service') return;
        if (n === 1 && x.failAct) { set(self, { svcErr: true, failAct: false, numbers: upd2(id, { status: 'actfail' }) }); log(self, 'pn_service_activation_failed', {}); return; }
        if (n < 3) { set(self, { svcN: n + 1 }); step(n + 1); return; }
        set(self, { numbers: upd2(id, { status: 'active' }), view: 'done', installFor: id, installFromAct: true });
        log(self, 'pn_service_activated', {});
      }, 1000);
      step(0);
    }
    v.pnSvcStart = () => startSvc(pn.installFor, true);
    v.pnSvcRetry = () => startSvc(pn.installFor, pn.installFromAct);
    v.pnSvcHome = () => go('home', { installFromAct: false, svcErr: false });
    v.pnSvcErr = !!pn.svcErr; v.pnSvcRun = !pn.svcErr;
    v.pnSvcRows = SVC.map((label, i) => ({
      label, icon: i < pn.svcN ? 'check_circle' : i === pn.svcN ? 'progress_activity' : 'radio_button_unchecked',
      iconStyle: 'font-size:22px;' + (i === pn.svcN ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : i < pn.svcN ? 'color:var(--color-green-500, #1a9c66)' : 'color:var(--icon-secondary)'),
      textStyle: 'font-size:var(--text-subhead-mobile);transition:color .25s ease;color:' + (i <= pn.svcN ? 'var(--text-primary)' : 'var(--text-secondary)') + ';font-weight:' + (i === pn.svcN ? '700' : '500'),
    }));
    v.pnSvcBar = 'height:100%;border-radius:999px;background:var(--color-magenta-400);transition:width .8s cubic-bezier(.2,0,0,1);width:' + Math.round(((pn.svcN || 0) + 1) / 4 * 100) + '%';
    v.pnInstalledLater = () => go('home', { installFromAct: false });

    // ---- sheets
    const limN = pn.view === 'detail' ? dn : cid;
    v.pnLimitTitle = pn.view === 'detail' ? 'How it works' : 'Good to know';
    v.pnLimitSub = limN ? TYPE_LABEL[typeOf(limN)] + ' · ' + (limN.e164 || '') : 'About your Holafly number';
    v.pnLimitRows = (LIM[limN ? typeOf(limN) : 'none'] || LIM.internet).map(r => ({ icon: r[0], title: r[1], text: r[2] }));

    v.pnSheetOlaEsim = false; v.pnSheetEsimHelp = false; v.pnSheetCompare = false; v.pnSheetCompat = false;
    v.pnSheetOn = !!pn.sheet;
    v.pnSheetLimits = pn.sheet === 'limits'; v.pnSheetCid = pn.sheet === 'callerId'; v.pnSheetRemove = pn.sheet === 'remove';
    v.pnSheetCode = false; v.pnSheetAlerts = pn.sheet === 'alerts'; v.pnSheetUsage = pn.sheet === 'usage'; v.pnSheetRemoveFail = pn.sheet === 'removeFail';
    v.pnSheetRenewOn = pn.sheet === 'renewOn'; v.pnSheetRenewOff = pn.sheet === 'renewOff';
    v.pnSheetOla = pn.sheet === 'olaConsent' && ola;
    v.pnSheetPrice = false; v.pnSheetChange = pn.sheet === 'change'; v.pnSheetOlaMode = pn.sheet === 'olaMode' && ola; v.pnSheetOlaAud = pn.sheet === 'olaAud' && ola;
    v.pnSheetOlaGreet = pn.sheet === 'olaGreet' && ola; v.pnSheetOlaPause = pn.sheet === 'olaPause' && ola; v.pnSheetOlaAbout = pn.sheet === 'olaAbout' && ola;
    v.pnSheetPickLine = pn.sheet === 'pickLine'; v.pnSheetEmergency = pn.sheet === 'emergency'; v.pnSheetShare = pn.sheet === 'share'; v.pnSheetCopyFb = pn.sheet === 'copyFb';
    v.pnSheetContacts = pn.sheet === 'contacts';
    v.pnSheetLabel = pn.sheet === 'label'; v.pnSheetSchedCopy = pn.sheet === 'schedCopy'; v.pnSheetSchedLeave = pn.sheet === 'schedLeave';
    v.pnCopyTxt = pn.copyTxt || ''; v.pnShareCopy = () => copyV(pn.copyTxt || '', 'Copied');
    v.pnSheetClose = () => set(self, { sheet: '', pendingCall: null });
    v.pnTabOpen = () => set(self, { open: true });
    return v;
  };
  return flow;
})());
