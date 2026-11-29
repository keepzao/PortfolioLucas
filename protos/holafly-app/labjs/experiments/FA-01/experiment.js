// FA-01 · Hola Family V2 — manifest (rebuilt 13-nov-2026 after Innovation Lab table 6).
// Strategy change: no separate customer-facing product. Buying 2+ eSIMs in the STANDARD PDP and checkout unlocks
// multi-eSIM benefits, sharing by link and management. "Hola Family" is the internal Lab name only (variant B tests a
// branded entry for the A/B comparison the table asked for).
// Meeting facts used: multi-eSIM ≈ 7.5% of orders; 80–90% of those are exactly 2 eSIMs → design for 1–2 first.
// Prices: experimental assumption (2nd eSIM −5%, 3rd+ −10%, see flow.PRICING), pending the financial model.
// SIMULATED end to end: no payment, message, account or eSIM is real. Old 06-nov scenario ids stay as aliases.
(function () {
  const F = () => HOLAFLY_LAB.FLOWS['FA-01'];
  const iso = (d) => { const a = new Date(Date.UTC(2026, 7, 3)); return { calStart: '2026-08-03', calEnd: new Date(a.getTime() + (d - 1) * 864e5).toISOString().slice(0, 10) }; };
  // Standard PDP: the real app screen, with the trip already chosen.
  const PDP = (n, dest, days, extra) => Object.assign({ screen: 'country', countryTab: 'details', esims: n, degraded: false, fa: { want: dest && dest !== 'Europe' ? { dest } : null } }, iso(days || 7), extra || {});
  // After a paid order of n eSIMs. spec = [[who, state, extra], …] per eSIM (eSIM 1 is the buyer's by default).
  const ES = spec => spec.map((x, i) => F().mk(i + 1, x[0], x[1], x[2]));
  const PAID = (n, fa, spec, top) => Object.assign({ screen: 'home', esims: n }, iso(7), top || {}, { fa: Object.assign({ want: { dest: 'Europe', days: 7, order: n }, esims: spec ? ES(spec) : F().esimsFor(n), open: true, view: 'manage', persp: 'org', seenOrder: 'scenario' }, fa || {}) });
  const RX = (who, esim, extra) => Object.assign(F().rxDefault(), { esim: esim || 'e2' }, extra || {});
  const WA = { via: 'WhatsApp', at: '10:42' };
  const SENT2 = [['org', 'claimed'], ['marta', 'sent', WA]];
  const MIX = [['org', 'claimed'], ['marta', 'installed', WA], ['pablo', 'sent', { via: 'WhatsApp', at: '10:44' }], ['', 'purchased']];
  const P = list => list.map(x => Object.assign(x, { hint: (/^fa-(rx|err|arrival)-/.test(x.id) ? 'Recipient' : /^fa-(pdp|home|checkout|pay|brand)/.test(x.id) ? 'Buyer' : 'Organizer') + ' · ' + x.hint }));
  HOLAFLY_LAB.register({
    id: 'FA-01', slug: 'hola-family', label: 'Hola Family', status: 'test-ready',
    baseline: 'prod', owner: 'Innovation Lab', targetMoment: 'pre-trip · buying for more than one traveler',
    dataMode: 'SIMULATED', targetUser: 'Traveler buying eSIMs for themselves and one or more companions (most often a couple: 2 eSIMs)',
    hypothesis: 'Showing multi-eSIM benefits inside the standard PDP (not a separate product) and letting the buyer send each eSIM by link after paying increases multi-eSIM orders and gets every traveler installed without help.',
    researchQuestion: 'Do customers discover the quantity benefit, understand that each eSIM is individual and how the price changes, complete a 2-eSIM purchase, share the eSIMs by link, and can recipients claim and install alone? Can the buyer tell who still needs help?',
    participantTask: 'Buy eSIMs for Europe for you and a friend, send the friend theirs on WhatsApp, then accept and install it as Marta, and check on it as Lucas.',
    primarySuccessSignal: 'Quantity raised to 2 in the PDP; standard checkout completed; eSIM sent by link; recipient accepts and installs; buyer sees “Installed” for that eSIM.',
    failureSignal: 'Participant thinks the data is shared, expects QR codes, can’t find how to send an eSIM, or reads “Installed” as “connected”.',
    surfaces: ['country', 'checkout', 'confirm', 'home', 'holaFamily'], devices: ['ios', 'android'], deviceAxis: true, dependencies: [],
    lastUpdated: '2026-11-16',
    pricing: 'Experimental assumption · 2nd eSIM −5%, 3rd and later −10% · not approved · pending financial model',
    variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'Integrated (no brand)' }, { id: 'B', label: 'Branded entry' }],
    defaultScenario: 'fa-home-start', // V4: the first visit starts on Home; the PDP comes after choosing a trip
    scenarios: P([
      // ---- Buy (standard PDP + checkout) ----
      { id: 'fa-home-start', aliases: ['fa-first-visit'], label: 'Start on Home', hint: 'Home · «Traveling together?» offer next to Refer friends → choose a destination → PDP with 2 eSIMs', patch: () => Object.assign({ screen: 'home', esims: 1 }, iso(7)) },
      { id: 'fa-pdp-single', label: 'PDP · 1 eSIM', hint: 'Standard Europe PDP · normal single purchase · quiet “2nd eSIM is 5% off” line', aliases: ['fa-intro'], patch: () => PDP(1) },
      { id: 'fa-pdp-two', label: 'PDP · 2 eSIMs', hint: 'Benefit card appears · price per position · savings · sticky bar shows before/after', aliases: ['fa-configure', 'fa-group', 'fa-summary'], patch: () => PDP(2) },
      { id: 'fa-pdp-three', label: 'PDP · 3 eSIMs', hint: '3rd eSIM −10% · savings grow', patch: () => PDP(3) },
      { id: 'fa-pdp-large', label: 'PDP · 8 eSIMs', hint: 'Large group · same rules, no minimum', patch: () => PDP(8) },
      { id: 'fa-pdp-japan', label: 'PDP · Japan, 10 days, 2 eSIMs', hint: 'Another destination and duration · price recalculated', patch: () => PDP(2, 'Japan', 10) },
      { id: 'fa-pdp-long', label: 'PDP · Europe, 30 days, 2 eSIMs', hint: 'Duration change · savings follow the unit price', patch: () => PDP(2, 'Europe', 30) },
      { id: 'fa-checkout', label: 'Checkout · 2 eSIMs', hint: 'Standard checkout · total includes the saving · breakdown below it', patch: () => PDP(2, 'Europe', 7, { screen: 'checkout', agree: false, stack: ['home', 'country'] }) },
      { id: 'fa-pay-declined', label: 'Payment failed', hint: 'Card declined · retry keeps destination, days and 2 eSIMs', patch: () => PDP(2, 'Europe', 7, { screen: 'payError', stack: ['home', 'country', 'checkout'], payErrorCase: 'tarjeta-rechazada' }) },
      { id: 'fa-pay-interrupted', label: 'Payment interrupted', hint: 'Payment not confirmed (pending verification) · retry', aliases: ['fa-checkout-interrupted'], patch: () => PDP(2, 'Europe', 7, { screen: 'payError', stack: ['home', 'country', 'checkout'], payErrorCase: 'verificacion-pendiente' }) },
      { id: 'fa-pay-order-failed', label: 'Order failed after payment', hint: 'Order could not be created · retry', patch: () => PDP(2, 'Europe', 7, { screen: 'payError', stack: ['home', 'country', 'checkout'], payErrorCase: 'pedido-fallido' }) },
      // ---- After paying ----
      { id: 'fa-success', label: 'Purchase success · 2 eSIMs', hint: '“Your eSIMs are ready to share” · one is yours, one to send', aliases: ['fa-purchased'], patch: () => PAID(2, { view: 'success' }) },
      { id: 'fa-success-three', label: 'Purchase success · 3 eSIMs', hint: 'Three individual eSIMs emerge from one order', patch: () => PAID(3, { view: 'success' }) },
      // ---- Share ----
      { id: 'fa-share', label: 'Share · nothing sent yet', hint: '3 eSIMs · yours already in your account · two to send', patch: () => PAID(3, { view: 'share', back: 'success' }) },
      { id: 'fa-share-sheet', label: 'Share · choose a channel', hint: 'WhatsApp · Copy link · Email · More (system share) · name optional', patch: () => PAID(2, { view: 'share', back: 'success', sheet: 'send', sheetFor: 'e2' }) },
      { id: 'fa-share-wa', label: 'Share on WhatsApp', hint: 'Simulated chat · prefilled message with the link preview', patch: () => PAID(2, { view: 'wa', back: 'share', sheetFor: 'e2', waTo: 'marta' }) },
      { id: 'fa-share-email', label: 'Share by email', hint: 'Email sheet · validation', aliases: ['fa-invite-email'], patch: () => PAID(2, { view: 'share', back: 'success', sheet: 'email', sheetFor: 'e2', sendEmail: '' }) },
      { id: 'fa-share-partial', label: 'Share · one sent, one left', hint: 'Marta invited on WhatsApp · eSIM 3 still available', patch: () => PAID(3, { view: 'share', back: 'success' }, [['org', 'claimed'], ['marta', 'sent', WA], ['', 'purchased']]) },
      { id: 'fa-share-done', label: 'Share · all sent', hint: 'Link copied for one, WhatsApp for the other · remind', patch: () => PAID(3, { view: 'share', back: 'success' }, [['org', 'claimed'], ['marta', 'sent', WA], ['custom:Leo', 'sent', { via: 'link', at: '10:51' }]]) },
      // ---- Recipient ----
      { id: 'fa-rx-new', label: 'Recipient · message received', hint: 'Marta, new to Holafly, gets the WhatsApp link', aliases: ['fa-recipient', 'fa-share-received'], patch: () => PAID(2, { view: 'rx-msg', persp: 'marta', rx: RX('marta') }, SENT2) },
      { id: 'fa-rx-no-app', label: 'Recipient · app not installed', hint: 'Link page → store → the app opens on the eSIM', patch: () => PAID(2, { view: 'rx-web', persp: 'marta', rx: RX('marta', 'e2', { app: false }) }, SENT2) },
      { id: 'fa-rx-signup', label: 'Recipient · new account', hint: 'Email to keep the eSIM in their own account', patch: () => PAID(2, { view: 'rx-id', persp: 'marta', rx: RX('marta') }, SENT2) },
      { id: 'fa-rx-verify', label: 'Recipient · verification code', hint: 'Demo code 482917', aliases: ['fa-verify'], patch: () => PAID(2, { view: 'rx-code', persp: 'marta', rx: RX('marta', 'e2', { email: 'marta.g@gmail.com' }) }, SENT2) },
      { id: 'fa-rx-code-invalid', label: 'Recipient · wrong code', hint: 'Invalid code · try again or send a new one', patch: () => PAID(2, { view: 'rx-code', persp: 'marta', rx: RX('marta', 'e2', { email: 'marta.g@gmail.com', code: '481111', err: 'code' }) }, SENT2) },
      { id: 'fa-rx-code-expired', label: 'Recipient · code expired', hint: 'Expired code · send a new one', aliases: ['fa-verify-expired'], patch: () => PAID(2, { view: 'rx-code', persp: 'marta', rx: RX('marta', 'e2', { email: 'marta.g@gmail.com', err: 'codeExpired' }) }, SENT2) },
      { id: 'fa-rx-existing', label: 'Recipient · existing customer', hint: 'Pablo is signed in · continue as Pablo · no code', aliases: ['fa-existing'], patch: () => PAID(2, { view: 'rx-id', persp: 'pablo', rx: RX('pablo') }, [['org', 'claimed'], ['pablo', 'sent', WA]]) },
      { id: 'fa-rx-accept', label: 'Recipient · accept the eSIM', hint: 'What it is · what the buyer can see (status only)', patch: () => PAID(2, { view: 'rx-accept', persp: 'marta', rx: RX('marta', 'e2', { email: 'marta.g@gmail.com' }) }, SENT2) },
      { id: 'fa-rx-compat', label: 'Recipient · compatibility OK', hint: 'Accepted · phone supports eSIM · install now or later', aliases: ['fa-esim-ready'], patch: () => PAID(2, { view: 'rx-check', persp: 'marta', rx: RX('marta', 'e2', { email: 'marta.g@gmail.com', compat: 'ok' }) }, [['org', 'claimed'], ['marta', 'claimed', WA]]) },
      { id: 'fa-rx-install', label: 'Recipient · install (system screen)', hint: 'iOS “Activate eSIM” or Android “Download eSIM?”', aliases: ['fa-install'], patch: () => PAID(2, { view: 'rx-install', sheet: 'install', persp: 'marta', rx: RX('marta', 'e2', { email: 'marta.g@gmail.com' }) }, [['org', 'claimed'], ['marta', 'claimed', WA]]) },
      { id: 'fa-rx-install-failed', label: 'Recipient · installation failed', hint: 'Interrupted · try again or later · eSIM stays in the account', aliases: ['fa-install-failed'], patch: () => PAID(2, { view: 'rx-install', sheet: 'install', persp: 'marta', rx: RX('marta', 'e2', { install: 'fail' }) }, [['org', 'claimed'], ['marta', 'claimed', WA]]) },
      { id: 'fa-rx-installed', label: 'Recipient · installed, not active', hint: 'Installed ≠ activated · activates on arrival', patch: () => PAID(2, { view: 'rx-done', persp: 'marta', rx: RX('marta') }, [['org', 'claimed'], ['marta', 'installed', WA]]) },
      { id: 'fa-arrival-setup', label: 'Arrival · set up the phone', hint: 'Landed · data line and roaming still to do · Get Ready walkthrough', patch: () => PAID(2, { view: 'rx-arrival', persp: 'marta', rx: RX('marta'), sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'installed'], ['marta', 'installed', WA]]) },
      { id: 'fa-arrival-roaming-missing', label: 'Arrival · roaming still off', hint: 'Data line chosen · roaming off · connection cannot be confirmed', patch: () => PAID(2, { view: 'rx-arrival', persp: 'marta', rx: RX('marta'), sim: { arrived: true, installOutcome: 'ok' }, arrMsg: 'Data roaming is still off for Holafly.' }, [['org', 'installed'], ['marta', 'installed', Object.assign({ setup: { line: true, roam: false }, issue: 'roaming' }, WA)]]) },
      { id: 'fa-rx-activated', label: 'Arrival · activated, waiting for data', hint: 'Both settings right · activated on a local network · not yet connected', patch: () => PAID(2, { view: 'rx-arrival', persp: 'marta', rx: RX('marta'), sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'installed'], ['marta', 'activated', Object.assign({ setup: { line: true, roam: true } }, WA)]]) },
      { id: 'fa-arrival-no-connection', label: 'Arrival · no connection', hint: 'Settings right but no network · recovery steps · support', patch: () => PAID(2, { view: 'rx-arrival', persp: 'marta', rx: RX('marta'), sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'installed'], ['marta', 'activated', Object.assign({ setup: { line: true, roam: true }, issue: 'no-connection' }, WA)]]) },
      { id: 'fa-rx-connected', label: 'Recipient · connected', hint: 'Connection reported (simulated)', patch: () => PAID(2, { view: 'rx-done', persp: 'marta', rx: RX('marta'), sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'connected', { setup: { line: true, roam: true } }], ['marta', 'connected', Object.assign({ setup: { line: true, roam: true } }, WA)]]) },
      { id: 'fa-rx-resume', label: 'Recipient · returns later', hint: 'Accepted earlier, not installed · pick up where they left off', patch: () => PAID(2, { view: 'rx-resume', persp: 'marta', rx: RX('marta') }, [['org', 'claimed'], ['marta', 'claimed', WA]]) },
      // ---- Errors ----
      { id: 'fa-err-expired', label: 'Link expired', hint: 'The trip ended · ask for a new link', aliases: ['fa-expired'], patch: () => PAID(2, { view: 'rx-error', persp: 'marta', rx: RX('marta', 'e2', { err: 'expired' }) }, SENT2) },
      { id: 'fa-err-claimed', label: 'eSIM already accepted', hint: 'Someone already accepted this link', aliases: ['fa-taken', 'fa-plan-full'], patch: () => PAID(2, { view: 'rx-error', persp: 'marta', rx: RX('marta', 'e2', { err: 'claimed' }) }, [['org', 'claimed'], ['ana', 'claimed', WA]]) },
      { id: 'fa-err-unavailable', label: 'eSIM reassigned', hint: 'The buyer gave it to someone else · old link stops working', patch: () => PAID(2, { view: 'rx-error', persp: 'marta', rx: RX('marta', 'e2', { err: 'unavailable' }) }, [['org', 'claimed'], ['', 'purchased']]) },
      { id: 'fa-err-incompatible', label: 'Incompatible phone', hint: 'Compatibility check fails after accepting · the eSIM stays safe', aliases: ['fa-incompatible'], patch: () => PAID(2, { view: 'rx-check', persp: 'marta', rx: RX('marta', 'e2', { compat: 'no', forceIncompat: true }) }, [['org', 'claimed'], ['marta', 'claimed', WA]]) },
      { id: 'fa-err-offline', label: 'No connection opening the link', hint: 'Lab connection Offline · tap the link', aliases: ['fa-offline'], patch: () => Object.assign(PAID(2, { view: 'rx-msg', persp: 'marta', rx: RX('marta') }, SENT2), { labConn: 'offline' }) },
      // ---- Manage ----
      { id: 'fa-family-minor', label: 'Family · a traveler under 18', hint: 'Leo is under 18 · guardian controls on · the others at different steps', patch: () => PAID(4, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'claimed', WA], ['leo', 'sent', Object.assign({ minor: true, manage: 'granted', ctl: { adblock: false, parental: true, vloc: false } }, WA)]]) },
      { id: 'fa-manage-partial', label: 'Manage · mixed states', hint: 'Yours not installed · Marta installed · Pablo invited · one free', aliases: ['fa-partial'], patch: () => PAID(4, { notifs: [{ text: 'Marta installed their eSIM', icon: 'install_mobile' }] }, MIX) },
      { id: 'fa-manage-returning', label: 'Buyer returns later (Home)', hint: 'Home card with progress · opens Manage', aliases: ['fa-returning'], patch: () => PAID(4, { open: false }, MIX) },
      { id: 'fa-manage-reminder', label: 'Manage · someone needs a nudge', hint: 'Pablo hasn’t opened the link · remind', aliases: ['fa-reminder'], patch: () => PAID(3, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'sent', { via: 'WhatsApp', at: 'Yesterday' }]]) },
      { id: 'fa-esim-detail', label: 'eSIM detail · activated', hint: 'Status timeline · usage private until shared · settings need consent', patch: () => PAID(2, { view: 'esim', sheetFor: 'e2', back: 'manage' }, [['org', 'installed'], ['marta', 'activated', WA]]) },
      { id: 'fa-esim-permissions', label: 'eSIM detail · permission granted', hint: 'Marta shared usage and allowed settings (ad blocker, parental, virtual location)', patch: () => PAID(2, { view: 'esim', sheetFor: 'e2', back: 'manage' }, [['org', 'installed'], ['marta', 'connected', Object.assign({ usage: 'shared', manage: 'granted' }, WA)]]) },
      { id: 'fa-perm-requested', label: 'Permission · waiting for an answer', hint: 'Usage sharing asked · approve or decline from the simulator', patch: () => PAID(2, { view: 'esim', sheetFor: 'e2', back: 'manage', sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'installed'], ['marta', 'connected', Object.assign({ usage: 'requested', setup: { line: true, roam: true } }, WA)]]) },
      { id: 'fa-perm-denied', label: 'Permission · declined', hint: 'Marta keeps usage and settings private · the organizer sees why', patch: () => PAID(2, { view: 'esim', sheetFor: 'e2', back: 'manage', sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'installed'], ['marta', 'connected', Object.assign({ usage: 'denied', manage: 'denied', setup: { line: true, roam: true } }, WA)]]) },
      { id: 'fa-esim-reassign', label: 'eSIM detail · reassign unclaimed', hint: 'Invitation not accepted · reassign gives a new link', patch: () => PAID(2, { view: 'esim', sheetFor: 'e2', back: 'manage' }, [['org', 'claimed'], ['marta', 'sent', WA]]) },
      { id: 'fa-admin-transfer', label: 'Transfer management', hint: 'Hand the order to a traveler who accepted their eSIM', patch: () => PAID(3, { sheet: 'admin' }, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'claimed', WA]]) },
      { id: 'fa-manage-all-installed', label: 'All installed', hint: 'Installed, not yet active · no “connected” claim', patch: () => PAID(3, { notifs: [{ text: 'Pablo installed their eSIM', icon: 'install_mobile' }] }, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'installed', WA]]) },
      { id: 'fa-manage-all-connected', label: 'Everyone connected', hint: 'Every eSIM reported a connection (simulated)', aliases: ['fa-all-connected'], patch: () => PAID(3, {}, [['org', 'connected'], ['marta', 'connected', WA], ['pablo', 'connected', WA]]) },
      // ---- Variant B ----
      { id: 'fa-brand-entry', label: 'Branded entry (variant B)', hint: 'Switch the variant to B · Home card “Hola Family” → standard PDP with 2 eSIMs', patch: () => Object.assign({ screen: 'home', esims: 1 }, iso(7)) },
    ]),
  });
})();

;
// FA-01 · Hola Family V2 — flow. Namespace `fa`. Rebuilt 13-nov-2026 after Innovation Lab table 6.
// Principle: Hola Family is NOT a separate customer product. Buying more than one eSIM in the STANDARD purchase flow
// unlocks multi-eSIM benefits, then sharing and management. "Hola Family" stays an internal Lab label only.
//
//   Home → destination → standard PDP (real app screen) → Number of eSIMs ≥ 2 → contextual benefit + live price
//   → standard checkout (real app screen, one transaction) → payment (real simulated outcomes: success, declined, …)
//   → "Your eSIMs are ready to share" → send each eSIM by link (WhatsApp, copy link, email, system share)
//   → recipient: open link → identify or sign in → accept → compatibility → install → installed → activated → connected
//   → organizer: manage eSIMs (state per eSIM, remind, reassign, permissions, admin transfer).
//
// The PDP, checkout, processing, payment errors and confirmation are the app's own screens: this flow only ADDS Lab-gated
// blocks to them (p.lab.FA_01) and lowers the eSIM subtotal through HOLAFLY_LAB.adjustBase, so every screen and the order
// agree on one figure. Everything after payment lives in the Lab workspace overlay (`fa-ws`).
// SIMULATED end to end: no payment, no message, no account, no eSIM provisioning ever happens.
HOLAFLY_LAB.registerFlow('FA-01', (function () {
  const flow = {};

  // ================= experimental pricing: ONE configurable source =================
  // Discussed on 13-nov (Joan): ~5% for a 2nd eSIM, ~10% for a 3rd. NOT approved: pending the financial model
  // (cannibalisation, GM, LTV). Mode "marginal": the k-th eSIM in the order gets steps[k-1]% off its own price;
  // the last step repeats. Change the numbers here only.
  const PRICING = {
    status: 'Experimental assumption · not approved · pending the multi-eSIM financial model',
    mode: 'marginal',
    steps: [0, 5, 10],
  };
  flow.PRICING = PRICING;
  // Home offer art: two individual eSIM cards (the shape the experiment uses everywhere), brand coral + baby blue.
  const OFFER_ART = 'data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='96' height='84' viewBox='0 0 96 84'><g transform='rotate(-10 30 46)'><path d='M14 16h22l11 11v43a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5V21a5 5 0 0 1 5-5z' fill='#EA4C61'/><rect x='18' y='33' width='19' height='15' rx='3' fill='#fff' fill-opacity='.45'/></g><g transform='rotate(9 64 42)'><path d='M50 10h22l11 11v43a5 5 0 0 1-5 5H50a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5z' fill='#7DB9E8'/><rect x='54' y='27' width='19' height='15' rx='3' fill='#fff' fill-opacity='.55'/></g></svg>");
  flow.pctAt = k => PRICING.steps[Math.min(Math.max(0, k - 1), PRICING.steps.length - 1)]; // k = 1-based position
  // unit in the display currency; rc = currency rounding (self.rc). Savings rounded ONCE before subtracting.
  flow.quote = function (unit, n, rc) {
    rc = rc || (x => Math.round(x * 100) / 100);
    n = Math.max(1, n | 0);
    let off = 0; for (let k = 2; k <= n; k++) off += unit * flow.pctAt(k) / 100;
    off = rc(off); const before = rc(unit * n); const after = rc(before - off);
    return { unit, n, before, off, after, per: rc(after / n), next: flow.pctAt(n + 1), multi: n >= 2 };
  };
  flow.adjustBase = function (self, x) {
    if (x && x.asIs) return 0; // FA-02 · As-Is owns the purchase discount (never two)
    const s = self.state; if (!s || (s.esims || 1) < 2) return 0;
    const d = self.currentDest(); if (!d) return 0;
    const unit = self.tripTotal(d, self.daysCount()); if (!unit) return 0;
    return flow.quote(unit, s.esims, x => self.rc(x)).off;
  };

  // ================= people (fictional demo data) =================
  const ORG = { id: 'org', name: 'Lucas', ini: 'L', email: 'lucas.m@gmail.com' };
  const PEOPLE = {
    marta: { id: 'marta', name: 'Marta', ini: 'M', email: 'marta.g@gmail.com', kind: 'new', phone: '+34 6•• ••• 412' },
    pablo: { id: 'pablo', name: 'Pablo', ini: 'P', email: 'pablo.r@hotmail.com', kind: 'existing', phone: '+34 6•• ••• 087' },
    ana: { id: 'ana', name: 'Ana', ini: 'A', email: 'ana.perez@icloud.com', kind: 'new', phone: '+34 6•• ••• 230' },
    leo: { id: 'leo', name: 'Leo', ini: 'L', email: 'leo.s@gmail.com', kind: 'new', phone: '+34 6•• ••• 951' },
    chris: { id: 'chris', name: 'Chris', ini: 'C', email: 'chris.h@gmail.com', kind: 'new', phone: '+44 7•• ••• 318' }, // 19-nov · FA-02 only
  };
  const WA_CONTACTS = ['marta', 'pablo', 'ana', 'leo'];
  // 19-nov (owner) · FA-02 As-Is profile: the people you can invite are Harsh, Mariana, Joan, Daniela and Chris (same roles as
  // V1's Pablo, Marta, Ana and Leo, plus Chris). V1 keeps its names: they are swapped per render, like the "claimed" label.
  const NAMES_V1 = { marta: ['Marta', 'M', 'marta.g@gmail.com'], pablo: ['Pablo', 'P', 'pablo.r@hotmail.com'], ana: ['Ana', 'A', 'ana.perez@icloud.com'], leo: ['Leo', 'L', 'leo.s@gmail.com'] };
  const NAMES_V2 = { marta: ['Mariana', 'M', 'mariana.c@gmail.com'], pablo: ['Harsh', 'H', 'harsh.h@gmail.com'], ana: ['Joan', 'J', 'joan.h@gmail.com'], leo: ['Daniela', 'D', 'daniela.m@gmail.com'] };
  const WA_V2 = ['pablo', 'marta', 'ana', 'leo', 'chris'];
  const useNames = (asIs) => { const N = asIs ? NAMES_V2 : NAMES_V1; Object.keys(N).forEach(k => { PEOPLE[k].name = N[k][0]; PEOPLE[k].ini = N[k][1]; PEOPLE[k].email = N[k][2]; }); flow._contacts = asIs ? WA_V2 : WA_CONTACTS; };
  const CODE = '482917'; // demo verification code, shown on screen as a demo value
  flow.CODE = CODE; flow.PEOPLE = PEOPLE;

  // Seven states, never merged into a generic "Ready". Every state has an icon AND words (never colour alone).
  // 18-nov · FA-02 As-Is profile: the same engine without the acceptance step (claimed = opened the link, not installed)
  const CLAIMED_ASIS = { icon: 'mark_email_read', label: 'Opened the link · not installed yet', short: 'Invited', tone: 'wait' };
  const ORDER = ['purchased', 'assigned', 'sent', 'claimed', 'installed', 'activated', 'connected'];
  const STATE = {
    purchased: { icon: 'sim_card', label: 'Not assigned yet', short: 'Available', tone: 'idle' },
    assigned: { icon: 'person', label: 'Assigned · not sent yet', short: 'Assigned', tone: 'idle' },
    sent: { icon: 'schedule_send', label: 'Invitation sent · not opened yet', short: 'Invitation sent', tone: 'wait' },
    claimed: { icon: 'how_to_reg', label: 'Accepted · not installed yet', short: 'Accepted', tone: 'wait' },
    installed: { icon: 'install_mobile', label: 'Installed · activates on arrival', short: 'Installed', tone: 'ok' },
    activated: { icon: 'check_circle', label: 'Activated', short: 'Activated', tone: 'ok' },
    connected: { icon: 'signal_cellular_alt', label: 'Connected', short: 'Connected', tone: 'ok' },
  };
  flow.STATE = STATE; flow.ORDER = ORDER;
  const rank = st => ORDER.indexOf(st);

  // ================= state =================
  // eSIM record. `who` = person id ('org' for the buyer's own eSIM, '' when unassigned).
  const mk = (i, who, st, extra) => Object.assign({ id: 'e' + i, idx: i, who: who || '', state: st || 'purchased', via: '', at: '', reminders: 0, link: 'holafly.com/e/K7P2-' + i, usage: 'private', manage: 'none', ctl: { adblock: false, parental: false, vloc: false } }, extra || {});
  flow.mk = mk;
  // Fresh order of n eSIMs: the buyer keeps eSIM 1 (already in their account), the rest are available to share.
  flow.esimsFor = n => { const a = [mk(1, 'org', 'claimed')]; for (let i = 2; i <= n; i++) a.push(mk(i)); return a; };
  flow.defaultState = function () { return { fa: {
    open: false, view: 'success', sheet: '', sheetFor: '', back: '',
    order: null, esims: [], seenOrder: '', celebrated: false, hl: '',
    persp: 'org', rx: flow.rxDefault(),
    sendName: '', sendEmail: '', sendErr: '', waTo: '', waSent: false,
    admin: 'org', adminTo: '', adminState: '',
    toast: '', toastIcon: '', notifs: [], brandSheet: false, pdpBenefitSeen: false, homeHint: false,
    want: null, // scenario request applied once the app is rendered: { dest, days, esims }
  } }; };
  flow.rxDefault = () => ({ esim: 'e2', step: 'msg', app: true, email: '', code: '', err: '', compat: '', install: '', fail: false, link: 'ok', resumed: false });
  const get = self => (self.state && self.state.fa) || flow.defaultState().fa;
  const set = (self, patch) => self.setState(x => ({ fa: Object.assign({}, x.fa || flow.defaultState().fa, typeof patch === 'function' ? patch(x.fa || flow.defaultState().fa) : patch) }));
  const log = (self, n, x) => HOLAFLY_LAB.log(self, n, x || {});
  const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const later = (fn, ms) => setTimeout(fn, reduce() ? Math.min(ms, 120) : ms);
  // Screen changes go through one door: scroll resets, and View Transitions morph shared elements when available.
  const go = function (self, patch) {
    const apply = () => { set(self, patch); const sc = document.querySelector('[data-lab="FA-01-scroll"]'); if (sc) sc.scrollTop = 0; };
    if (!reduce() && document.startViewTransition && !document.__faVT) {
      document.__faVT = true;
      try {
        const t = document.startViewTransition(() => new Promise(res => { apply(); setTimeout(res, 48); }));
        t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
        t.finished.catch(() => {}).finally(() => { document.__faVT = false; });
      } catch (e) { document.__faVT = false; apply(); }
    } else apply();
  };
  const toast = (self, text, icon) => { set(self, { toast: text, toastIcon: icon || 'check_circle' }); clearTimeout(flow._toastT); flow._toastT = setTimeout(() => set(self, { toast: '' }), 2800); };
  const upd = (fa, id, patch) => fa.esims.map(e => e.id === id ? Object.assign({}, e, typeof patch === 'function' ? patch(e) : patch) : e);
  const nowLabel = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  // 'custom:Name' = a name the organizer typed while sending (optional; never required)
  const nameOf = who => who === 'org' ? 'You' : (String(who || '').startsWith('custom:') ? String(who).slice(7) : (PEOPLE[who] ? PEOPLE[who].name : (who || '')));
  flow.stats = function (fa) {
    const es = fa.esims || [];
    const c = st => es.filter(e => rank(e.state) >= rank(st)).length;
    return { total: es.length, assigned: c('assigned'), sent: es.filter(e => e.state === 'sent').length, claimed: c('claimed'), installed: c('installed'), activated: c('activated'), connected: c('connected'), free: es.filter(e => e.state === 'purchased').length };
  };

  // ================= one-time CSS (Lab only; never reaches the production stylesheet) =================
  if (typeof document !== 'undefined' && !document.getElementById('fa-css')) {
    const st = document.createElement('style'); st.id = 'fa-css';
    st.textContent = `
.fa-ws{--fa-ease:cubic-bezier(.16,1,.3,1);--fa-spring:cubic-bezier(.34,1.4,.64,1);--fa-line:var(--border-subtle);--fa-mut:var(--text-secondary);--fa-soft:var(--bg-secondary);position:absolute;inset:0;z-index:67;display:flex;flex-direction:column;background:var(--bg-primary);color:var(--text-primary);font-family:var(--font-sans);overflow:hidden;animation:faWsIn .5s var(--fa-ease) both}
.fa-ws:focus{outline:none}.fa-ws.web{background:var(--bg-secondary)}.fa-ws.wa{background:#EFEAE2;color:#111B21}.fa-ws.sunrise{background:var(--gradient-sunrise,var(--bg-primary))}
@keyframes faWsIn{from{opacity:0;transform:translateY(28px)}}
.fa-head{position:relative;flex-shrink:0;display:flex;align-items:center;gap:6px;padding:2px 8px 6px;min-height:50px}
.fa-head .t{position:absolute;left:60px;right:60px;top:2px;bottom:6px;display:flex;align-items:center;justify-content:center;pointer-events:none;min-width:0;font-size:var(--text-body-mobile);font-weight:500;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fa-ib{width:44px;height:44px;flex-shrink:0;border:none;border-radius:999px;background:transparent;color:var(--text-primary);display:grid;place-items:center;cursor:pointer}
.fa-ib:active{background:var(--fa-soft);transform:scale(.94)}.fa-ib .msr{font-size:24px}
.fa-ib:focus-visible,.fa-btn:focus-visible,.fa-row:focus-visible,.fa-chipbtn:focus-visible,.fa-ch:focus-visible,.fa-mini:focus-visible{outline:2px solid var(--border-focus,#111);outline-offset:2px}
.fa-persp{display:flex;align-items:center;gap:6px;height:32px;padding:0 10px 0 4px;border-radius:999px;border:1px dashed var(--fa-line);background:var(--bg-primary);font:500 12px/1 var(--font-sans);color:var(--fa-mut);cursor:pointer;white-space:nowrap}
.fa-persp i{width:24px;height:24px;border-radius:999px;display:grid;place-items:center;color:#fff;font-style:normal;font-size:11px;font-weight:700;background:var(--color-magenta-400,#EA4C61)}
.fa-web{flex-shrink:0;margin:0 12px 8px;height:38px;border-radius:12px;background:var(--bg-primary);border:1px solid var(--fa-line);display:flex;align-items:center;gap:6px;padding:0 12px;font:500 13px/1 var(--font-sans);color:var(--text-primary)}
.fa-web .msr{font-size:15px}.fa-tagsim{margin-left:auto;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--text-warning,#8A6D00);background:var(--feedback-warning-subtle,#FFF3C4);border-radius:999px;padding:3px 7px;white-space:nowrap}
.fa-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none}.fa-scroll::-webkit-scrollbar{display:none}
.fa-pad{padding:6px 20px 28px;display:flex;flex-direction:column;gap:18px}
.fa-in{animation:faIn .6s var(--fa-ease) both;animation-delay:calc(var(--i,0)*70ms)}
@keyframes faIn{from{opacity:0;transform:translateY(14px)}}
.fa-k{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--fa-mut)}
.fa-h1{margin:0;font-size:var(--text-title1-mobile,28px);line-height:1.12;font-weight:500;letter-spacing:-.01em;text-wrap:balance}
.fa-h2{margin:0;font-size:var(--text-title3-mobile,20px);line-height:1.2;font-weight:500;text-wrap:balance}
.fa-p{margin:0;font-size:var(--text-subhead-mobile,15px);line-height:1.45;color:var(--fa-mut);text-wrap:pretty}
.fa-card{border-radius:20px;border:1px solid var(--fa-line);background:var(--bg-primary);padding:16px;box-shadow:0 4px 16px rgba(41,43,46,.06)}
.fa-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;padding:0 20px;border:none;border-radius:999px;background:var(--interaction-brand-default,#111);color:var(--text-onaction,#fff);font:500 16px/1 var(--font-sans);cursor:pointer;transition:transform .15s ease,opacity .2s ease}
.fa-btn:active{transform:scale(.98)}.fa-btn[disabled]{opacity:.45;cursor:default}
.fa-btn.conv{background:var(--color-green-400,#48EC86);color:#111}
.fa-btn.sec{background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong,var(--fa-line))}
.fa-btn.wa{background:#25D366;color:#073B1E}.fa-btn .msr{font-size:20px}
.fa-link{border:none;background:none;padding:8px 4px;font:500 14px/1.2 var(--font-sans);color:var(--text-primary);text-decoration:underline;text-underline-offset:3px;cursor:pointer;align-self:center}
.fa-foot{flex-shrink:0;padding:12px 20px 24px;display:flex;flex-direction:column;gap:8px;background:var(--bg-primary);border-top:1px solid var(--fa-line);position:relative;z-index:3}
.fa-ws.web .fa-foot{background:var(--bg-secondary)}
.fa-note{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:var(--fa-soft);font-size:12.5px;line-height:1.4;color:var(--fa-mut)}
.fa-note .msr{font-size:16px;flex-shrink:0;margin-top:1px}
.fa-lab{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;font-size:10.5px;font-weight:600;color:var(--text-warning,#8A6D00);background:var(--feedback-warning-subtle,#FFF3C4);border:1px dashed rgba(138,109,0,.35);border-radius:999px;padding:3px 8px}
.fa-lab .msr{font-size:13px}
/* eSIM tile */
.fa-tile{position:relative;width:46px;height:60px;border-radius:9px;background:var(--c,var(--color-magenta-400,#EA4C61));clip-path:polygon(0 0,64% 0,100% 22%,100% 100%,0 100%);display:grid;place-items:center;color:#fff;font:700 14px/1 var(--font-sans);flex-shrink:0}
.fa-tile::after{content:"";position:absolute;left:24%;top:22%;width:52%;height:26%;border-radius:4px;background:rgba(255,255,255,.4)}
.fa-tile b{position:absolute;left:0;right:0;bottom:14%;text-align:center;z-index:1;line-height:1;font-size:12px}
.fa-tile.free{--c:var(--color-babyblue-400,#7DB9E8)}.fa-tile.org{--c:var(--color-magenta-400,#EA4C61)}.fa-tile.sm{width:30px;height:40px;border-radius:6px}.fa-tile.sm b{font-size:10px}
/* success choreography: one confirmation splits into individual eSIMs */
.fa-burst{position:relative;width:96px;height:96px;margin:6px auto 0;display:grid;place-items:center}
.fa-burst .core{width:76px;height:76px;border-radius:999px;background:var(--color-green-400,#48EC86);display:grid;place-items:center;animation:faPop .6s var(--fa-spring) both}
.fa-burst .core .msr{font-size:40px;color:#0B3B1F}
.fa-burst .ring{position:absolute;inset:0;border-radius:999px;border:2px solid var(--color-green-400,#48EC86);animation:faRing 1.1s .2s var(--fa-ease) both}
@keyframes faPop{from{opacity:0;transform:scale(.4)}}
@keyframes faRing{from{opacity:.9;transform:scale(.7)}to{opacity:0;transform:scale(1.5)}}
.fa-deal{position:relative;height:96px;margin:2px auto 0;width:100%;max-width:300px}
.fa-deal .fa-tile{position:absolute;left:50%;top:50%;transform:translate(calc(-50% + var(--x)),-50%) rotate(var(--r));animation:faDeal 1s var(--fa-spring) both;animation-delay:calc(.45s + var(--i)*120ms)}
@keyframes faDeal{0%{opacity:0;transform:translate(-50%,-50%) scale(.5) rotate(0)}100%{opacity:1;transform:translate(calc(-50% + var(--x)),-50%) rotate(var(--r))}}
/* eSIM rows */
.fa-es{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;border:1px solid var(--fa-line);background:var(--bg-primary);transition:border-color .4s ease,background .4s ease;animation:faIn .55s var(--fa-ease) both;animation-delay:calc(var(--i,0)*70ms)}
.fa-es .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.fa-es .tx b{font-size:15px;font-weight:500}.fa-es .tx > span{font-size:13px;line-height:1.3;color:var(--fa-mut)}.fa-es .tx .fa-st{align-items:flex-start}.fa-es .tx .fa-st .msr{margin-top:-1px}
.fa-es.hl{border-color:var(--color-green-400,#48EC86);background:var(--feedback-success-subtle,#EFFBF4);animation:faHl 1.4s var(--fa-ease) both}
@keyframes faHl{0%{box-shadow:0 0 0 0 rgba(72,236,134,.6)}70%{box-shadow:0 0 0 10px rgba(72,236,134,0)}}
.fa-mini{height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--border-strong,var(--fa-line));background:var(--bg-primary);font:500 13px/1 var(--font-sans);color:var(--text-primary);cursor:pointer;display:flex;align-items:center;gap:5px;white-space:nowrap;flex-shrink:0}
.fa-mini.p{background:var(--interaction-brand-default,#111);border-color:transparent;color:var(--text-onaction,#fff)}.fa-mini .msr{font-size:17px}
.fa-st{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:500;color:var(--fa-mut)}.fa-st .msr{font-size:16px}
.fa-st.ok{color:var(--text-success,#0F6B3C)}.fa-st.wait{color:var(--text-information,#24408A)}
/* progress bar per eSIM */
.fa-seg{display:flex;gap:4px}.fa-seg i{flex:1;height:8px;border-radius:99px;background:var(--fa-line);position:relative;overflow:hidden}
.fa-seg i::after{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--c,transparent);transform-origin:left;transform:scaleX(var(--p,0));transition:transform .9s var(--fa-ease)}
.fa-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.fa-kpis div{border-radius:14px;background:var(--fa-soft);padding:10px;display:flex;flex-direction:column;gap:4px;min-width:0}.fa-kpis b{font-size:22px;font-weight:500;font-variant-numeric:tabular-nums}.fa-kpis div > span{font-size:11.5px;color:var(--fa-mut);line-height:1.2}
.fa-roll{display:inline-block;font-variant-numeric:tabular-nums}.fa-roll.r0{animation:faRollA .5s var(--fa-spring) both}.fa-roll.r1{animation:faRollB .5s var(--fa-spring) both}
@keyframes faRollA{from{opacity:0;transform:translateY(8px)}}@keyframes faRollB{from{opacity:0;transform:translateY(8px)}}
/* timeline */
.fa-tl{display:flex;flex-direction:column;gap:0;margin:0;padding:0;list-style:none}
.fa-tl li{display:flex;gap:12px;align-items:flex-start;position:relative;padding-bottom:14px}
.fa-tl li::before{content:"";position:absolute;left:13px;top:28px;bottom:0;width:2px;background:var(--fa-line)}.fa-tl li:last-child::before{display:none}
.fa-tl li.done::before{background:var(--color-green-400,#48EC86)}
.fa-tl .dot{width:28px;height:28px;border-radius:999px;display:grid;place-items:center;background:var(--fa-soft);color:var(--fa-mut);flex-shrink:0;z-index:1}.fa-tl .dot .msr{font-size:16px}
.fa-tl li.done .dot{background:var(--color-green-400,#48EC86);color:#0B3B1F}.fa-tl li.now .dot{background:var(--bg-primary);color:var(--text-primary);box-shadow:inset 0 0 0 2px var(--text-primary)}
.fa-tl .tx{display:flex;flex-direction:column;gap:2px;padding-top:4px}.fa-tl .tx b{font-size:14.5px;font-weight:500}.fa-tl .tx > span{font-size:12.5px;color:var(--fa-mut)}
.fa-tl li.todo .tx b{color:var(--fa-mut);font-weight:400}
/* channels */
.fa-chs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.fa-ch{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 4px;border-radius:16px;border:1px solid var(--fa-line);background:var(--bg-primary);cursor:pointer;font:500 12px/1.15 var(--font-sans);color:var(--text-primary);text-align:center}
.fa-ch .ic{width:44px;height:44px;border-radius:999px;display:grid;place-items:center;background:var(--fa-soft)}.fa-ch .ic .msr{font-size:22px}
.fa-ch.wa .ic{background:#25D366;color:#fff}.fa-ch:active{transform:scale(.96)}
.fa-field{display:flex;flex-direction:column;gap:6px}.fa-field label{font-size:13px;font-weight:500}
.fa-field input{height:52px;border-radius:12px;border:1px solid var(--border-strong,var(--fa-line));padding:0 14px;font:400 16px var(--font-sans);color:var(--text-primary);background:var(--bg-primary);outline:none}
.fa-field input:focus{border-color:var(--border-focus,#111);box-shadow:0 0 0 3px rgba(17,17,17,.08)}
.fa-field.err input{border-color:var(--border-error,#C0262D)}.fa-field .e{font-size:12.5px;color:var(--text-error,#C0262D)}.fa-field .h{font-size:12px;color:var(--fa-mut)}
/* sheet */
.fa-dim{position:absolute;inset:0;z-index:20;background:var(--overlay-scrim,rgba(17,12,20,.45));animation:faDim .25s ease both;border:none;padding:0;cursor:pointer}
@keyframes faDim{from{opacity:0}}
.fa-sheet{position:absolute;left:0;right:0;bottom:0;z-index:21;max-height:88%;overflow-y:auto;background:var(--bg-primary);border-radius:28px 28px 0 0;padding:8px 20px 28px;display:flex;flex-direction:column;gap:14px;animation:faSheet .45s var(--fa-spring) both;box-shadow:var(--shadow-sheet,0 -20px 40px -20px rgba(0,0,0,.3))}
.fa-sheet.sys{background:#F2F2F7;color:#111}.fa-sheet.sys.android{background:#fff;border-radius:24px 24px 0 0}
@keyframes faSheet{from{transform:translateY(100%)}}
.fa-grab{width:38px;height:5px;border-radius:99px;background:var(--fa-line);margin:2px auto 4px}
.fa-row{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 12px;border-radius:16px;border:1px solid var(--fa-line);background:var(--bg-primary);cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary)}
.fa-row .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.fa-row .tx b{font-size:15px;font-weight:500}.fa-row .tx > span{font-size:12.5px;color:var(--fa-mut)}
.fa-row.on{border-color:var(--border-focus,#111)}
.fa-av{width:40px;height:40px;border-radius:999px;display:grid;place-items:center;color:#fff;font:700 15px/1 var(--font-sans);flex-shrink:0;background:var(--c,#6B6F76)}
/* toggles in permissions */
.fa-sw{width:46px;height:28px;border-radius:999px;background:var(--fa-line);position:relative;border:none;cursor:pointer;flex-shrink:0;transition:background .25s ease}
.fa-sw::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .3s var(--fa-spring)}
.fa-sw.on{background:var(--color-green-400,#48EC86)}.fa-sw.on::after{transform:translateX(18px)}.fa-sw[disabled]{opacity:.45;cursor:default}
/* whatsapp (simulated) */
.fa-wa-h{flex-shrink:0;display:flex;align-items:center;gap:10px;padding:6px 12px 10px;background:#F7F5F2;border-bottom:1px solid #E2DED6;color:#111B21}
.fa-wa-chat{padding:14px 12px 20px;display:flex;flex-direction:column;gap:8px}
.fa-bub{max-width:84%;padding:8px 10px 6px;border-radius:12px;background:#fff;font-size:14px;line-height:1.35;box-shadow:0 1px 1px rgba(0,0,0,.08);white-space:pre-line;animation:faBub .45s var(--fa-spring) both;animation-delay:var(--d,0s);color:#111B21}
.fa-bub.me{align-self:flex-end;background:#D9FDD3}.fa-bub small{display:block;text-align:right;font-size:10.5px;color:#667781;margin-top:3px}
@keyframes faBub{from{opacity:0;transform:translateY(10px) scale(.96)}}
.fa-og{border-radius:10px;overflow:hidden;background:#F0F2F5;margin-bottom:6px;display:block;border:none;padding:0;width:100%;text-align:left;cursor:pointer;font-family:var(--font-sans)}
.fa-og .im{height:84px;background:linear-gradient(135deg,#EAF6FE,#FFEFF2);display:flex;align-items:center;justify-content:center;gap:6px}
.fa-og .tx{padding:8px 10px;display:flex;flex-direction:column;gap:2px;font-size:12.5px;color:#111B21}.fa-og .tx b{font-size:13.5px}.fa-og .tx > span{color:#667781}
.fa-wa-row{display:flex;align-items:center;gap:12px;padding:10px 14px;border:none;background:none;width:100%;text-align:left;cursor:pointer;font-family:var(--font-sans);color:#111B21}
.fa-wa-row.on{background:#E7F8EC}.fa-wa-row .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;border-bottom:1px solid #EEE;padding-bottom:10px}.fa-wa-row .tx b{font-size:15.5px;font-weight:600}.fa-wa-row .tx > span{font-size:13px;color:#667781}
.fa-wa-row .ck{width:22px;height:22px;border-radius:99px;border:2px solid #C5CCD3;display:grid;place-items:center}.fa-wa-row.on .ck{background:#25D366;border-color:#25D366}.fa-wa-row .ck .msr{font-size:16px;color:#fff}
/* otp */
.fa-otp{position:relative}.fa-otp input{position:absolute;inset:0;opacity:0;font-size:16px;width:100%;height:100%;cursor:text}
.fa-otp .boxes{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;pointer-events:none}
.fa-otp .boxes > span{height:56px;border-radius:12px;border:1px solid var(--border-strong,var(--fa-line));background:var(--bg-primary);display:grid;place-items:center;font:500 24px/1 var(--font-sans);color:var(--text-primary)}
.fa-otp .boxes > span.f{border-color:var(--border-focus,#111)}
.fa-otp.plus .boxes > span{border-color:var(--border-subtle,#E4E4E7);background:var(--bg-secondary)}.fa-otp.plus .boxes > span.f{background:var(--bg-primary);border-color:var(--border-strong,#C9C9CF);animation:faDigit .32s var(--fa-spring,cubic-bezier(.34,1.4,.64,1)) both}
.fa-otp.plus .boxes > span.cur{background:var(--bg-primary);border:2px solid var(--brand-primary,#E2285A);box-shadow:0 0 0 4px rgba(226,40,90,.12);position:relative}
.fa-otp.plus .boxes > span.cur::after{content:"";width:2px;height:26px;border-radius:2px;background:var(--brand-primary,#E2285A);animation:faCaret 1s steps(1) infinite}
@keyframes faDigit{0%{transform:scale(.6) translateY(6px);opacity:0}60%{transform:scale(1.12)}100%{transform:none;opacity:1}}
@keyframes faCaret{50%{opacity:0}}
.fa-mail{position:absolute;left:10px;right:10px;top:52px;z-index:40;display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border:none;border-radius:22px;background:rgba(245,245,247,.92);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 12px 30px -10px rgba(0,0,0,.35);text-align:left;font-family:-apple-system,BlinkMacSystemFont,var(--font-sans);color:#111;cursor:pointer;animation:faMailIn .55s cubic-bezier(.2,.9,.25,1.15) both}
.fa-mail .ic{width:38px;height:38px;border-radius:9px;background:linear-gradient(180deg,#3BA0FF,#1170F0);display:grid;place-items:center;flex-shrink:0;color:#fff}.fa-mail .ic .msr{font-size:22px}
.fa-mail .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;font-size:13.5px;line-height:1.3}.fa-mail .tx i{font-style:normal;font-size:11.5px;color:#6b6b70;display:flex;justify-content:space-between}.fa-mail .tx b{font-weight:600}
.fa-kb{position:absolute;left:0;right:0;bottom:0;z-index:35;background:#D1D3D9;padding:6px 6px 22px;display:flex;flex-direction:column;gap:6px;font-family:-apple-system,BlinkMacSystemFont,var(--font-sans);animation:faKbIn .35s cubic-bezier(.2,.8,.2,1) both}
.fa-kb.and{background:#E8EAED}
.fa-kb-qt{height:40px;display:flex;align-items:center;justify-content:center}
.fa-kb-sg{display:flex;flex-direction:column;align-items:center;gap:0;border:none;background:none;cursor:pointer;color:#111;font:500 15px/1.15 -apple-system,BlinkMacSystemFont,var(--font-sans);animation:faFade .4s ease both}.fa-kb-sg small{font-size:11px;color:#55575d}
.fa-kb.and .fa-kb-sg{flex-direction:row;gap:6px;height:32px;padding:0 14px;border-radius:999px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.15)}
.fa-kb-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.fa-kb-k{height:46px;border:none;border-radius:8px;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.3);font:400 24px/1 -apple-system,BlinkMacSystemFont,var(--font-sans);color:#111;cursor:pointer;display:grid;place-items:center}
.fa-kb-k:active{background:#BCC0C8}.fa-kb-k.blank{background:transparent;box-shadow:none;cursor:default}.fa-kb-k.fn{background:transparent;box-shadow:none}.fa-kb-k .msr{font-size:24px}
.fa-ws:has(.fa-kb) [data-lab="FA-01-rx-code"]{padding-bottom:300px}
@keyframes faMailIn{from{opacity:0;transform:translateY(-120%) scale(.96)}}
@keyframes faKbIn{from{transform:translateY(100%)}}
@keyframes faFade{from{opacity:0}}
@media (prefers-reduced-motion: reduce){.fa-mail,.fa-kb,.fa-kb-sg,.fa-otp.plus .boxes > span.f,.fa-otp.plus .boxes > span.cur::after{animation:none!important}}
.fa-otp.err .boxes > span{border-color:var(--border-error,#C0262D);animation:faShake .35s ease both}
@keyframes faShake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
/* checks (compatibility / install) */
.fa-chk{display:block;position:relative;padding-left:30px;font-size:14.5px;line-height:1.4;min-height:20px}.fa-chk > .msr,.fa-chk > .fa-spin{position:absolute;left:0;top:0}.fa-chk > .msr{font-size:20px}
.fa-spin{width:20px;height:20px;border-radius:999px;border:2.5px solid var(--fa-line);border-top-color:var(--text-primary);animation:faSpin .8s linear infinite;flex-shrink:0}
@keyframes faSpin{to{transform:rotate(360deg)}}
.fa-sys-ic{width:64px;height:64px;border-radius:16px;margin:10px auto 0;display:grid;place-items:center;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12)}
/* toast */
.fa-toast{position:absolute;left:16px;right:16px;bottom:100px;z-index:30;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:var(--bg-surface-inverse,#1D1722);color:var(--fg-inverse,#fff);font:500 14px/1.3 var(--font-sans);box-shadow:0 18px 40px -18px rgba(0,0,0,.6);animation:faToast .45s var(--fa-spring) both}
.fa-toast .msr{color:var(--color-green-400,#48EC86);font-size:20px}
@keyframes faToast{from{opacity:0;transform:translateY(16px) scale(.96)}}
/* ===== PDP V3 (FA-01 only): one composition · summary → configure → price · compact sticky checkout ===== */
.fp{--fp-ease:cubic-bezier(.2,.8,.2,1);--fp-line:var(--border-subtle);--fp-mut:var(--text-secondary);position:absolute;inset:0;z-index:65;display:flex;flex-direction:column;background-color:var(--bg-primary);background-image:linear-gradient(180deg,transparent 45%,var(--bg-primary) 100%),var(--gradient-explorer);background-size:100% 260px,100% 260px;background-repeat:no-repeat;color:var(--text-primary);font-family:var(--font-sans);overflow:hidden}
.fp-top{flex-shrink:0}
.fp-head{display:flex;align-items:center;gap:8px;height:52px;padding:0 12px}
.fp-head-t{flex:1;text-align:center;font-size:var(--text-subhead-mobile);font-weight:500;opacity:0;transition:opacity .2s ease}
.fp.scrolled .fp-head-t{opacity:1}
.fp-ib{width:40px;height:40px;border-radius:12px;border:1px solid var(--fp-line);background:var(--bg-primary);color:var(--text-primary);display:grid;place-items:center;cursor:pointer;flex-shrink:0}
.fp-ib .msr{font-size:22px}.fp-ib:active{transform:scale(.95)}
.fp-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:4px 0 28px}
.fp-in{animation:fpIn .42s var(--fp-ease) both;animation-delay:calc(var(--i,0)*60ms)}
@keyframes fpIn{from{opacity:0;transform:translateY(8px)}}
/* summary */
.fp-sum{padding:4px 20px 18px;display:flex;flex-direction:column;gap:14px}
.fp-id{display:flex;align-items:center;gap:14px}
.fp-id-t{min-width:0;display:flex;flex-direction:column;gap:3px}
.fp-id-t h1{margin:0;font-size:var(--text-title2-mobile,24px);line-height:1.15;font-weight:500;letter-spacing:-.01em}
.fp-id-t p{margin:0;font-size:var(--text-footnote-mobile);line-height:1.35;color:var(--fp-mut);text-wrap:balance}
.fp-pills{display:flex;flex-wrap:wrap;gap:8px}
.fp-pill{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 10px 0 14px;border-radius:999px;border:1px solid var(--fp-line);background:var(--bg-primary);font:500 var(--text-footnote-mobile)/1 var(--font-sans);color:var(--text-primary);cursor:pointer}
.fp-pill .msr{font-size:18px;color:var(--icon-secondary)}
.fp-chev{transition:transform .3s var(--fp-ease)}.fp-chev.up{transform:rotate(180deg)}
/* expandable regions: grid rows 0fr → 1fr, so open/close is smooth without measuring heights */
.fp-x{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .32s var(--fp-ease),opacity .24s ease}
.fp-x.open{grid-template-rows:1fr;opacity:1}
.fp-x-in{min-height:0;overflow:hidden}
.fp-x:not(.open) .fp-x-in{visibility:hidden}
.fp-incl{margin:0;padding:4px 0 0;list-style:none;display:flex;flex-direction:column;gap:12px}
.fp-incl li{display:flex;align-items:center;gap:12px;font-size:var(--text-subhead-mobile);line-height:1.3}
.fp-incl .msr,.fp-incl img{font-size:20px;width:20px;height:20px;flex-shrink:0}
.fp-row-link{margin-top:12px;width:100%;display:flex;align-items:center;gap:12px;min-height:44px;padding:0;border:none;background:none;font:400 var(--text-subhead-mobile)/1.3 var(--font-sans);color:var(--text-primary);cursor:pointer;text-align:left}
.fp-row-link span:nth-child(2){flex:1;text-decoration:underline;text-underline-offset:3px}
.fp-row-link .msr{font-size:20px}
/* configuration */
.fp-cfg{padding:0 20px;display:flex;flex-direction:column;gap:10px}
.fp-cfg-h{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:4px}
.fp-cfg-h h2{margin:0;font-size:var(--text-title3-mobile,20px);font-weight:500;line-height:1.2}
.fp-cur{display:inline-flex;align-items:center;gap:2px;height:32px;padding:0 6px 0 10px;border-radius:10px;border:1px solid var(--fp-line);background:var(--bg-primary);font:500 13px/1 var(--font-sans);color:var(--text-primary);cursor:pointer}
.fp-cur .msr{font-size:18px;color:var(--icon-secondary)}
.fp-box{border:1px solid var(--fp-line);border-radius:20px;background:var(--bg-primary);overflow:hidden}
.fp-line{display:flex;align-items:center;gap:12px;width:100%;min-height:72px;padding:12px 14px 12px 16px;border:none;background:none;text-align:left;font-family:var(--font-sans);color:var(--text-primary)}
.fp-line + .fp-line{border-top:1px solid var(--fp-line)}
button.fp-line{cursor:pointer}button.fp-line:active{background:var(--bg-secondary)}
.fp-ic{flex-shrink:0;width:24px;height:24px;font-size:24px}
.fp-lt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.fp-lt b{font-size:var(--text-callout-mobile,16px);font-weight:500}
.fp-lt > span{font-size:var(--text-caption-mobile,12px);color:var(--fp-mut);line-height:1.3}
.fp-val{display:inline-flex;align-items:center;gap:2px;font-size:var(--text-callout-mobile,16px);font-weight:500;white-space:nowrap}
.fp-val .msr{font-size:22px;color:var(--icon-secondary)}
.fp-step{display:inline-flex;align-items:center;gap:4px;flex-shrink:0}
.fp-sb{width:44px;height:44px;border-radius:999px;border:1px solid var(--border-strong,var(--fp-line));background:var(--bg-primary);color:var(--text-primary);display:grid;place-items:center;cursor:pointer;transition:transform .15s ease,opacity .2s ease}
.fp-sb .msr{font-size:22px}.fp-sb:active{transform:scale(.92)}.fp-sb[disabled]{opacity:.35;cursor:default;transform:none}
.fp-n{min-width:40px;text-align:center;font-size:24px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1;overflow:hidden;padding:4px 0}
.fp-roll{display:inline-block}.fp-roll.r1{animation:fpRollA .32s var(--fp-ease) both}.fp-roll.r2{animation:fpRollB .32s var(--fp-ease) both}
@keyframes fpRollA{from{opacity:0;transform:translateY(40%)}}@keyframes fpRollB{from{opacity:0;transform:translateY(40%)}}
.fp-hint{width:100%;display:flex;align-items:center;gap:10px;padding:12px 16px;border:none;border-top:1px solid var(--fp-line);background:var(--bg-secondary);font:400 var(--text-footnote-mobile)/1.35 var(--font-sans);color:var(--text-primary);cursor:pointer;text-align:left}
.fp-hint > span:nth-child(2){flex:1;text-wrap:pretty}.fp-hint .msr{font-size:20px;color:var(--icon-secondary)}
.fp-hint b{font-weight:700;text-decoration:underline;text-underline-offset:3px}
.fp-ben{border-top:1px solid var(--fp-line);background:var(--bg-secondary);padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px}
.fp-ben-h{display:flex;gap:12px;align-items:flex-start}.fp-ben-h .msr{font-size:24px;flex-shrink:0}
.fp-ben-h > span:last-child{display:flex;flex-direction:column;gap:2px}.fp-ben-h b{font-size:var(--text-subhead-mobile);font-weight:700}
.fp-ben-h > span:last-child > span{font-size:var(--text-footnote-mobile);color:var(--fp-mut);line-height:1.35}
.fp-ben ul{margin:0;padding:0 0 0 36px;list-style:none;display:flex;flex-direction:column;gap:6px}
.fp-ben li{display:flex;gap:6px;align-items:flex-start;font-size:var(--text-footnote-mobile);line-height:1.35}
.fp-ben li .msr{font-size:16px;margin-top:1px;color:var(--text-success,#0F6B3C)}
.fp-save{margin-left:36px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:var(--text-footnote-mobile)}
.fp-save b{font-weight:700;color:var(--text-success,#0F6B3C);font-variant-numeric:tabular-nums}
/* 18-nov · the multi-eSIM saving catches the eye: a −5% badge on the 1-eSIM line, a highlighted saving with a burst at 2+ */
.fp-hint{position:relative;overflow:hidden}
.fp-hint::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 38%,rgba(255,255,255,.45) 50%,transparent 62%) -160% 0/220% 100% no-repeat;mix-blend-mode:soft-light;animation:fpShine 3.4s 1.1s ease-in-out 3;pointer-events:none}
.fp-pct{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;height:26px;min-width:46px;padding:0 8px;border-radius:999px;background:var(--gradient-holafly);color:#fff;font-size:12px;font-weight:700;letter-spacing:.02em;box-shadow:0 6px 14px -8px rgba(214,31,85,.9);animation:fpPctIn .6s .25s cubic-bezier(.34,1.56,.64,1) both,fpNudge 1.1s 1.4s ease-in-out 2}
.fp-save{position:relative;margin-left:0;padding:10px 12px;border-radius:14px;background:var(--color-green-100,#E2F6EC);justify-content:flex-start;gap:10px;overflow:visible}
.fp-save > span:nth-child(2){flex:1}
.fp-save-badge{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px;border-radius:999px;background:var(--color-green-500,#1A9C66);color:#fff;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 6px 14px -8px rgba(26,156,102,.9)}
.fp-save-badge .msr{font-size:15px}
.fp-save b{font-size:var(--text-subhead-mobile)}
.fp-save.b0 .fp-save-badge{animation:fpPctIn .6s .15s cubic-bezier(.34,1.56,.64,1) both}
.fp-save.b1 .fp-save-badge{animation:fpPctIn2 .6s .05s cubic-bezier(.34,1.56,.64,1) both}
.fp-burst{position:absolute;left:40px;top:50%;width:6px;height:6px;margin:-3px;pointer-events:none;border-radius:50%;opacity:0}
.fp-save.b0 .fp-burst{animation:fpBurstA .8s .2s ease-out both}
.fp-save.b1 .fp-burst{animation:fpBurstB .8s .1s ease-out both}
@keyframes fpShine{0%{background-position:-160% 0}60%,100%{background-position:260% 0}}
@keyframes fpPctIn{from{opacity:0;transform:scale(.4) rotate(-12deg)}to{opacity:1;transform:none}}
@keyframes fpPctIn2{from{opacity:0;transform:scale(.4) rotate(12deg)}to{opacity:1;transform:none}}
@keyframes fpNudge{0%,100%{transform:none}30%{transform:scale(1.12) rotate(-5deg)}60%{transform:scale(1.04) rotate(4deg)}}
@keyframes fpBurstA{0%{opacity:1;box-shadow:0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8,0 0 0 0 #1A9C66,0 0 0 0 #F5B700,0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8}100%{opacity:0;box-shadow:-22px -16px 0 0 #1A9C66,24px -18px 0 0 #FF8FA8,-28px 10px 0 0 #1A9C66,30px 12px 0 0 #F5B700,4px -26px 0 0 #1A9C66,0 24px 0 0 #FF8FA8}}
@keyframes fpBurstB{0%{opacity:1;box-shadow:0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8,0 0 0 0 #1A9C66,0 0 0 0 #F5B700,0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8}100%{opacity:0;box-shadow:-22px -16px 0 0 #1A9C66,24px -18px 0 0 #FF8FA8,-28px 10px 0 0 #1A9C66,30px 12px 0 0 #F5B700,4px -26px 0 0 #1A9C66,0 24px 0 0 #FF8FA8}}
@media (prefers-reduced-motion: reduce){.fp-hint::after,.fp-pct,.fp-save-badge,.fp-burst{animation:none!important}}
.fp-lab{display:inline-flex;align-items:center;gap:3px;font-size:10.5px;font-weight:600;color:var(--text-warning,#8A6D00);border:1px dashed rgba(138,109,0,.4);border-radius:999px;padding:2px 7px;white-space:nowrap}.fp-lab .msr{font-size:12px}
.fp-pd-t{align-self:flex-start;display:inline-flex;align-items:center;gap:2px;min-height:40px;padding:0 4px 0 0;border:none;background:none;font:500 var(--text-footnote-mobile)/1 var(--font-sans);color:var(--text-primary);cursor:pointer}
.fp-pd-t .msr{font-size:18px;color:var(--icon-secondary)}
.fp-pd{margin:0;display:flex;flex-direction:column;gap:8px;padding:2px 2px 4px}
.fp-pd div{display:flex;justify-content:space-between;gap:12px;font-size:var(--text-subhead-mobile)}
.fp-pd dt,.fp-pd dd{margin:0}.fp-pd dd{font-variant-numeric:tabular-nums}
.fp-pd .g{color:var(--text-success,#0F6B3C)}.fp-pd .t{font-weight:700;padding-top:8px;border-top:1px solid var(--fp-line)}
.fp-pd-n{margin:6px 0 0;font-size:var(--text-caption-mobile,12px);line-height:1.4;color:var(--fp-mut)}
/* ===== V4 visual system (14-nov) · motion tokens: micro 180ms · screen 360ms · moment 700ms ===== */
.fa-ws{--m-micro:180ms;--m-screen:360ms;--m-moment:700ms;--e-out:cubic-bezier(.2,.8,.2,1);--e-spring:cubic-bezier(.34,1.4,.64,1)}
.fa-in{animation:faIn var(--m-screen,.36s) var(--e-out,cubic-bezier(.2,.8,.2,1)) both;animation-delay:calc(var(--i,0)*55ms)}
@keyframes faIn{from{opacity:0;transform:translateY(12px)}}
/* --- manage --- */
.fm{display:flex;flex-direction:column;gap:14px;padding:0 0 28px}
.fa-ws:has(.fm){background:var(--gradient-blossom,linear-gradient(180deg,#FEE5E9,#FFFFFF)) top/100% 300px no-repeat var(--bg-primary)}
.fm-hero{position:relative;margin:0 20px;padding:6px 0 4px;display:flex;align-items:center;gap:16px}
.fm-hero-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;position:relative;z-index:1}
.fm-dest{margin-bottom:6px;display:inline-flex}
.fm-hero h1{margin:0;font-size:30px;line-height:1.08;font-weight:500;letter-spacing:-.02em;text-wrap:balance}
.fm-hero p{margin:2px 0 0;font-size:13px;color:var(--text-secondary);font-variant-numeric:tabular-nums}
.fm-head{margin-top:10px;font-size:13px;font-weight:500;color:var(--text-success,#0F6B3C)}
.fm-ring{position:relative;width:88px;height:88px;flex-shrink:0;z-index:1;border-radius:50%;background:rgba(255,255,255,.72);box-shadow:0 10px 24px -16px rgba(41,43,46,.35);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.fm-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.fm-ring circle{fill:none;stroke-width:7;stroke-linecap:round}
.fm-ring .bg{stroke:color-mix(in srgb,var(--text-primary) 7%,transparent)}.fm-ring .fg{stroke:var(--color-green-400,#48EC86);transition:stroke-dasharray var(--m-moment,.7s) var(--e-out);animation:fmRing 1.1s var(--e-out) both}
@keyframes fmRing{from{stroke-dasharray:0 240}}
.fm-ring > span{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.fm-ring b{font-size:28px;font-weight:500;line-height:1;font-variant-numeric:tabular-nums}.fm-ring small{font-size:11px;color:var(--text-secondary)}
.fm-ring.sm{width:72px;height:72px}.fm-ring.sm b{font-size:20px}.fm-ring.sm .bg{stroke:var(--bg-secondary)}
.fm-chips{display:flex;gap:8px;padding:0 16px}
.fm-chip{flex:1;display:flex;align-items:baseline;gap:6px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.78);box-shadow:inset 0 0 0 1px var(--border-subtle);font-size:12.5px;color:var(--text-secondary)}
.fm-chip b{font-size:18px;font-weight:500;color:var(--text-primary);font-variant-numeric:tabular-nums}
.fm-chip.wait b{color:var(--text-information,#24408A)}.fm-chip.free b{color:var(--color-magenta-400,#EA4C61)}
.fm-attn,.fm-done,.fm-admin,.fd-usage{margin:0 16px;display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary)}
.fm-attn{background:var(--feedback-information-subtle,#EAF6FE);border-color:transparent}
.fm-done{background:var(--feedback-success-subtle,#EFFBF4);border-color:transparent}.fm-done > .msr{font-size:28px;color:var(--text-success,#0F6B3C)}
.fm-done > span:last-child{display:flex;flex-direction:column;gap:2px}.fm-done small{font-size:12.5px;color:var(--text-secondary)}
.fm-attn-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--bg-secondary);flex-shrink:0}.fm-attn .fm-attn-ic{background:rgba(255,255,255,.8)}.fm-attn-ic .msr{font-size:21px}
.fm-attn-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.fm-attn-t b{font-size:var(--text-subhead-mobile);font-weight:500}.fm-attn-t small{font-size:12.5px;line-height:1.35;color:var(--text-secondary)}
.fm-btn{height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--border-strong,var(--border-subtle));background:var(--bg-primary);font:500 13px/1 var(--font-sans);color:var(--text-primary);cursor:pointer;white-space:nowrap;flex-shrink:0;transition:transform var(--m-micro,.18s) ease}
.fm-btn:active{transform:scale(.95)}.fm-btn.p{background:var(--text-primary);border-color:transparent;color:var(--bg-primary)}
.fm-sh{display:flex;align-items:center;justify-content:space-between;padding:6px 20px 0}.fm-sh h2{margin:0;font-size:var(--text-callout-mobile,16px);font-weight:700}
.fm-link{display:inline-flex;align-items:center;gap:2px;border:none;background:none;font:500 13px/1 var(--font-sans);color:var(--text-primary);cursor:pointer;padding:6px 0}.fm-link .msr{font-size:18px}
.fm-list{display:flex;flex-direction:column;gap:10px;padding:0 16px}
.fm-card{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 12px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);box-shadow:0 6px 18px -14px rgba(41,43,46,.35);animation:faIn var(--m-screen,.36s) var(--e-out) both;animation-delay:calc(var(--i,0)*55ms);transition:border-color .4s ease,background .4s ease}
.fm-card.hl{border-color:var(--color-green-400,#48EC86);background:var(--feedback-success-subtle,#EFFBF4);animation:faIn .36s var(--e-out) both,faHl 1.4s var(--e-out) .1s both}
.fm-card-main{flex:1;min-width:0;display:flex;align-items:center;gap:12px;border:none;background:none;padding:0;cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary)}
.fm-av{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--c);color:#fff;font:700 15px/1 var(--font-sans);flex-shrink:0;box-shadow:inset 0 -6px 12px rgba(0,0,0,.12)}
.fm-card-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.fm-name{display:flex;align-items:center;gap:6px}.fm-name b{font-size:15.5px;font-weight:500}
.fm-tag,.fd-minor{font-size:10.5px;font-weight:700;letter-spacing:.02em;padding:2px 7px;border-radius:999px;background:var(--feedback-warning-subtle,#FFF3C4);color:var(--text-warning,#8A6D00)}
.fm-card .fa-st{font-size:12.5px;line-height:1.3}
.fm-track{display:flex;gap:4px}.fm-dot{flex:1;height:4px;border-radius:99px;background:var(--border-subtle);transition:background .5s ease}.fm-dot.on{background:var(--color-green-400,#48EC86)}.fm-dot.next{background:linear-gradient(90deg,var(--color-green-400,#48EC86) 0 30%,var(--border-subtle) 30%);background-size:200% 100%;animation:fmNext 1.6s ease-in-out infinite alternate}
@keyframes fmNext{to{background-position:-60% 0}}
.fm-chev{color:var(--icon-secondary)}
.fm-feed{list-style:none;margin:0;padding:0 20px;display:flex;flex-direction:column;gap:8px}.fm-feed li{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--text-secondary)}.fm-feed .msr{font-size:18px;color:var(--text-success,#0F6B3C)}
.fm-ga{margin:0 16px;border:1px solid var(--border-subtle);border-radius:20px;background:var(--bg-primary);overflow:hidden}.fm-ga-r{display:flex;align-items:center;gap:12px;padding:12px 14px}.fm-ga-r + .fm-ga-r{border-top:1px solid var(--border-subtle)}.fm-ga-r .fm-av{width:36px;height:36px;border-radius:12px;font-size:12px}.fm-ga-tag{font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:var(--feedback-success-subtle,#EFFBF4);color:var(--text-success,#0F6B3C)}.fm-ga-note{margin:0;padding:10px 14px;background:var(--bg-secondary);font-size:12px;line-height:1.4;color:var(--text-secondary)}
.rh2{min-height:100%;display:flex;flex-direction:column}
.fa-ws:has(.rh2){background:var(--gradient-blossom,linear-gradient(180deg,#FEE5E9,#FFFFFF)) top/100% 260px no-repeat var(--bg-primary)}
.rh2-nav{position:sticky;bottom:0;margin-top:auto;height:88px;background:var(--bg-primary);border-top:1px solid var(--border-subtle);display:flex;z-index:5;padding-bottom:14px}.rh2-nav button{flex:1;background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding-top:12px}
.rh2-grp{display:flex;flex-direction:column;gap:12px;margin-top:12px;padding:14px 16px 16px;border-radius:22px;border:1px solid var(--border-subtle);background:var(--bg-primary);box-shadow:0 8px 22px -16px rgba(41,43,46,.4)}.rh2-grp p{margin:0;font-size:12.5px;line-height:1.4;color:var(--text-secondary)}
.rh{display:flex;flex-direction:column;gap:14px;padding:4px 16px 28px}.rh h1{margin:4px 4px 0;font-size:26px;font-weight:500;letter-spacing:-.01em}
.rh-card{position:relative;border-radius:24px;padding:16px 18px;color:#fff;display:flex;flex-direction:column;gap:10px;overflow:hidden;background:radial-gradient(120% 140% at 100% 0%,rgba(255,255,255,.28),transparent 55%),linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 62%,#1b1b2b));box-shadow:0 20px 36px -24px var(--c)}
.rh-card .top{display:flex;align-items:center;justify-content:space-between;gap:8px}.rh-card .top small{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.88)}.rh-card b{font-size:21px;font-weight:500}.rh-card p{margin:0;font-size:13px;color:rgba(255,255,255,.9)}
.rh-card .fm-track .fm-dot{background:rgba(255,255,255,.3)}.rh-card .fm-track .fm-dot.on{background:var(--color-green-400,#48EC86)}
.rh-grp{display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:22px;border:1px solid var(--border-subtle);background:var(--bg-primary);box-shadow:0 8px 22px -16px rgba(41,43,46,.4)}
.rh-grp .hd{display:flex;align-items:center;gap:12px}.rh-grp .hd > span:last-child{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.rh-grp .hd b{font-size:15.5px;font-weight:500}.rh-grp .hd small{font-size:12.5px;color:var(--text-secondary)}
.rh-grp p{margin:0;font-size:12.5px;line-height:1.4;color:var(--text-secondary)}.rh-btn{height:48px;border:none;border-radius:14px;font:600 15px/1 var(--font-sans);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.rh-btn.p{background:var(--text-primary);color:var(--bg-primary)}.rh-btn.s{background:var(--bg-secondary);color:var(--text-primary)}.rh-btn[disabled]{opacity:.55;cursor:default}
.fm-privacy{margin:2px 20px 0;display:flex;gap:6px;font-size:12px;line-height:1.4;color:var(--text-secondary)}.fm-privacy .msr{font-size:15px;margin-top:1px}
/* --- eSIM detail --- */
.fd{display:flex;flex-direction:column;gap:14px;padding:4px 0 28px}
.fd-card{position:relative;margin:0 16px;height:196px;border-radius:26px;padding:18px 20px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;background:radial-gradient(120% 140% at 100% 0%,rgba(255,255,255,.28),transparent 55%),linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 62%,#1b1b2b));box-shadow:0 24px 40px -26px var(--c),0 2px 0 rgba(255,255,255,.2) inset}
.fd-card::before{content:"";position:absolute;inset:0;background:url("assets/map-dots.svg") center/150% auto no-repeat;opacity:.16;mix-blend-mode:screen}
.fd-shine{position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%);transform:translateX(-130%);animation:fdShine 1.8s .35s var(--e-out) both}
@keyframes fdShine{to{transform:translateX(130%)}}
.fd-card-top,.fd-card-mid,.fd-card-bot{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px}
.fd-eyebrow{font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.88)}
.fd-wm{height:16px;width:auto;filter:brightness(0) invert(1);opacity:.95}
.fd-chip{width:46px;height:34px;border-radius:9px;background:linear-gradient(135deg,#FFE7A6,#D9AE3D);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.fd-av{width:44px;height:44px;border-radius:999px;display:grid;place-items:center;background:rgba(255,255,255,.22);backdrop-filter:blur(6px);font:700 15px/1 var(--font-sans);border:1px solid rgba(255,255,255,.35)}
.fd-card-bot > span:first-child{display:flex;flex-direction:column;gap:2px;min-width:0}.fd-card-bot b{font-size:22px;font-weight:500;letter-spacing:-.01em;color:#fff}.fd-card-bot small{font-size:12.5px;color:rgba(255,255,255,.86)}
.fd-pill{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.95);color:#1b1b2b;font:600 12px/1 var(--font-sans);white-space:nowrap}.fd-pill .msr{font-size:16px}
.fd-minor{position:absolute;top:16px;right:84px;z-index:1}
.fd-track{list-style:none;margin:0;padding:0 16px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.fd-track:not(:has(li:nth-child(5))){grid-template-columns:repeat(4,1fr)}
.fd-t{display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--text-secondary);text-align:center}
.fd-t i{height:5px;border-radius:99px;background:var(--border-subtle);transition:background .5s ease}
.fd-t.on{color:var(--text-primary);font-weight:600}.fd-t.on i{background:var(--color-green-400,#48EC86)}
.fd-t.next i{background:linear-gradient(90deg,var(--color-green-400,#48EC86) 0 30%,var(--border-subtle) 30%);background-size:200% 100%;animation:fmNext 1.6s ease-in-out infinite alternate}
.fd-next{margin:0 16px;display:flex;align-items:center;gap:12px;padding:16px;border-radius:22px;background:var(--bg-primary);border:1px solid var(--border-subtle);box-shadow:0 10px 26px -20px rgba(41,43,46,.45)}
.fd-next-ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--text-primary);color:var(--bg-primary);flex-shrink:0}.fd-next-ic .msr{font-size:24px}
.fd-next-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.fd-next-t b{font-size:16px;font-weight:500}.fd-next-t small{font-size:12.5px;line-height:1.35;color:var(--text-secondary)}
.fd-tiles{display:flex;gap:8px;padding:0 16px}.fd-tiles > .fd-tile{flex:1 1 0}
.fd-tile{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border-radius:16px;border:1px solid var(--border-subtle);background:var(--bg-primary);font:500 11.5px/1.15 var(--font-sans);color:var(--text-primary);cursor:pointer;transition:transform var(--m-micro,.18s) ease,background .2s ease}
.fd-tile .msr{font-size:22px}.fd-tile:active{transform:scale(.95);background:var(--bg-secondary)}
.fd-usage .fm-ring{margin:-4px 0}
.fd-usage.off{background:var(--bg-secondary);border-color:transparent}.fd-usage.off .fm-attn-ic{background:var(--bg-primary)}
.fd-guard{margin:0 16px;display:flex;gap:8px;padding:12px 14px;border-radius:16px;background:var(--feedback-warning-subtle,#FFF3C4);font-size:12.5px;line-height:1.4;color:var(--text-primary)}.fd-guard .msr{font-size:18px}
.fd-set{margin:0 16px;border:1px solid var(--border-subtle);border-radius:20px;background:var(--bg-primary);overflow:hidden}
.fd-set-r{display:flex;align-items:center;gap:12px;padding:12px 14px}.fd-set-r + .fd-set-r{border-top:1px solid var(--border-subtle)}
.fd-set-f{display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--bg-secondary);font-size:12px;line-height:1.4;color:var(--text-secondary)}.fd-set-f span{flex:1}
/* --- the recipient's eSIM card (shared element across receive → accept → check → install) --- */
.fx-card{position:relative;height:178px;border-radius:24px;padding:16px 18px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;background:radial-gradient(120% 140% at 100% 0%,rgba(255,255,255,.28),transparent 55%),linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 62%,#1b1b2b));box-shadow:0 24px 40px -26px var(--c);view-transition-name:fa-esim;text-align:left}
.fx-card::before{content:"";position:absolute;inset:0;background:url("assets/map-dots.svg") center/150% auto no-repeat;opacity:.16;mix-blend-mode:screen}
.fx-card .fd-card-bot b{font-size:20px}
.fa-ws .fa-pad > .fx-card + div h2,.fa-ws .fa-pad > .fx-card + div .fa-h2{margin-top:4px}
/* share rows in the dashboard's language */
[data-lab="FA-01-share"] .fa-es{border-radius:20px;box-shadow:0 6px 18px -14px rgba(41,43,46,.35);padding:12px}
[data-lab="FA-01-share"] .fa-es .fa-tile{width:44px;height:56px}
/* success: bigger individual eSIMs dealt from the order */
.fa-deal{height:120px}.fa-deal .fa-tile{width:60px;height:80px;border-radius:12px;box-shadow:0 18px 26px -16px rgba(0,0,0,.45)}
.fa-deal .fa-tile b{font-size:13px}
/* errors: a clearer, calmer moment */
[data-lab="FA-01-rx-error"] > span:first-child{width:88px!important;height:88px!important;background:var(--feedback-warning-subtle,#FFF3C4)!important;animation:faPop .5s var(--e-spring) both}
[data-lab="FA-01-rx-error"] h1{font-size:24px!important}
/* --- payment in validation: what is happening, step by step (14-nov) --- */
.fps{margin:16px 16px 0;padding:16px;border-radius:20px;background:rgba(255,255,255,.82);box-shadow:0 10px 28px -20px rgba(41,43,46,.4);display:flex;flex-direction:column;gap:12px;font-family:var(--font-sans);color:var(--text-primary);text-align:left}
.fps-s{display:flex;align-items:center;gap:12px;font-size:var(--text-subhead-mobile);color:var(--text-secondary);animation:faIn .36s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i)*80ms)}
.fps-i{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--bg-secondary);flex-shrink:0;position:relative;transition:background .3s}
.fps-i .msr{font-size:18px}
.fps-t{font-weight:400;flex:1;min-width:0}.fps-s.on .fps-t{font-weight:500}
.fps-s.on{color:var(--text-primary)}.fps-s.on .fps-i::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:2px solid transparent;border-top-color:var(--color-magenta-400,#EA4C61);animation:fpsSpin .9s linear infinite}
.fps-s.done{color:var(--text-primary)}.fps-s.done .fps-i{background:var(--color-green-400,#48EC86)}
@keyframes fpsSpin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.fps-s.on .fps-i::after{animation:none;border-color:var(--color-magenta-400,#EA4C61)}}
/* --- Purchases: the family order lists its eSIMs (14-nov) --- */
.fpu{margin-top:16px;display:flex;flex-direction:column;gap:8px;font-family:var(--font-sans);color:var(--text-primary)}
.fpu-h{display:flex;align-items:center;gap:10px}.fpu-h > span{flex:1;display:flex;flex-direction:column;gap:2px}
.fpu-h b{font-size:var(--text-subhead-mobile);font-weight:700}.fpu-h small{font-size:var(--text-footnote-mobile);color:var(--text-secondary)}
.fpu-link{display:inline-flex;align-items:center;gap:2px;border:none;background:none;padding:6px 0;cursor:pointer;font:500 var(--text-subhead-mobile)/1 var(--font-sans);color:var(--text-primary);text-decoration:underline;text-underline-offset:3px}.fpu-link .msr{font-size:18px;text-decoration:none}
.fpu-bar{height:4px;border-radius:4px;background:var(--bg-secondary);overflow:hidden;margin-bottom:4px}.fpu-bar i{display:block;height:100%;background:var(--color-green-400,#48EC86);transform-origin:left;transition:transform .7s cubic-bezier(.2,.8,.2,1)}
.fpu-row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:16px;border:1px solid var(--border-subtle);background:var(--bg-primary);cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary);transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.fpu-row:active{transform:scale(.98)}.fpu-row:focus-visible,.fpu-link:focus-visible,.fpu-install:focus-visible{outline:2px solid var(--border-focus,#111);outline-offset:2px}
.fpu-row .fm-av{width:40px;height:40px;font-size:14px}
.fpu-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.fpu-t .fm-name b{font-size:var(--text-subhead-mobile)}
.fpu-chev{font-size:22px;color:var(--icon-secondary)}
.fpu-install{display:flex;align-items:center;justify-content:center;gap:8px;height:52px;margin-top:6px;border:none;border-radius:16px;background:var(--gradient-holafly);color:#fff;font:700 var(--text-body-mobile)/1 var(--font-sans);cursor:pointer}
/* --- sticky checkout: checkbox lines up with the summary edge and the first line of its label --- */
.ckb .hf-cb{padding-left:2px}.ckb .hf-cb__hit{margin-top:0}
/* --- invite: under 18 --- */
.fs-minor{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:var(--bg-secondary)}.fs-minor .fm-attn-ic{background:var(--bg-primary)}
/* --- home: order card --- */
.fh{display:flex;align-items:center;gap:14px;width:100%;padding:14px 14px 14px 16px;border-radius:22px;border:1px solid var(--border-subtle);background:var(--bg-primary);cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary);box-shadow:0 8px 22px -16px rgba(41,43,46,.4);animation:faIn .5s cubic-bezier(.2,.8,.2,1) both}
.fh-faces{display:flex;flex-shrink:0;padding-left:8px}
.fh-face{width:32px;height:32px;margin-left:-8px;border-radius:999px;display:grid;place-items:center;background:var(--c);color:#fff;font:700 12px/1 var(--font-sans);box-shadow:0 0 0 2.5px var(--bg-primary);position:relative;animation:fhFace .5s cubic-bezier(.34,1.4,.64,1) both;animation-delay:calc(var(--i)*70ms + .1s)}
.fh-face.ok::after{content:"";position:absolute;right:-2px;bottom:-2px;width:11px;height:11px;border-radius:99px;background:var(--color-green-400,#48EC86);box-shadow:0 0 0 2px var(--bg-primary)}
@keyframes fhFace{from{opacity:0;transform:scale(.4)}}
.fh-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.fh-t b{font-size:15.5px;font-weight:500}.fh-t > span:nth-child(2){font-size:12.5px;color:var(--text-secondary)}
.fh-bar{margin-top:5px;height:4px;border-radius:99px;background:var(--border-subtle);overflow:hidden}.fh-bar i{display:block;height:100%;background:var(--color-green-400,#48EC86);transform-origin:left;transition:transform .9s cubic-bezier(.2,.8,.2,1)}
.fh-go{font-size:22px;color:var(--icon-secondary)}
/* --- home: animated offer slide --- */
.fo{position:relative;width:100%;min-height:168px;display:flex;align-items:stretch;border:none;padding:0;border-radius:24px;overflow:hidden;cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary);isolation:isolate}
.fo-bg{position:absolute;inset:0;z-index:-1;background:linear-gradient(120deg,#FFE3E8,#FFF4EC 32%,#E6F7FF 66%,#EAFBEF);background-size:240% 240%;animation:foBg 9s ease-in-out infinite alternate}
.fo-bg::after{content:"";position:absolute;inset:0;background:url("assets/map-dots.svg") right -30px center/300px auto no-repeat;opacity:.22}
@keyframes foBg{to{background-position:100% 50%}}
.fo-t{flex:1;min-width:0;padding:20px 0 18px 20px;display:flex;flex-direction:column;gap:5px}
.fo-k{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--color-magenta-500,#C2334A)}
.fo-t b{font-size:19px;line-height:1.15;font-weight:700;letter-spacing:-.01em}.fo-t > span:nth-child(3){font-size:13px;line-height:1.35;color:var(--text-secondary);max-width:190px}
.fo-cta{margin-top:auto;display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:700}.fo-cta .msr{font-size:18px;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.fo:hover .fo-cta .msr{transform:translateX(3px)}
.fo-art{position:relative;width:132px;flex-shrink:0}
.fo-sim{position:absolute;width:52px;height:68px;border-radius:10px;clip-path:polygon(0 0,64% 0,100% 22%,100% 100%,0 100%);display:grid;place-items:end center;padding-bottom:9px;color:#fff;font:700 13px/1 var(--font-sans);box-shadow:0 14px 24px -14px rgba(0,0,0,.5)}
.fo-sim i{position:absolute;left:24%;top:22%;width:52%;height:26%;border-radius:4px;background:rgba(255,255,255,.45)}
.fo-sim.a{background:#EA4C61;left:14px;top:38px;transform:rotate(-12deg);animation:foA 4.8s ease-in-out infinite}
.fo-sim.b{background:#2B4FA8;left:52px;top:22px;transform:rotate(6deg);animation:foB 5.4s ease-in-out infinite}
.fo-sim.c{background:#7DB9E8;left:82px;top:62px;transform:rotate(16deg);animation:foC 6s ease-in-out infinite}
@keyframes foA{50%{transform:rotate(-8deg) translateY(-7px)}}
@keyframes foB{50%{transform:rotate(2deg) translateY(-10px)}}
@keyframes foC{0%,100%{transform:rotate(16deg) translate(0,0)}50%{transform:rotate(11deg) translate(-4px,-6px)}}
.fo-tag{position:absolute;right:14px;top:14px;padding:5px 9px;border-radius:999px;background:#111;color:#fff;font:700 12px/1 var(--font-sans);animation:foTag 2.4s cubic-bezier(.34,1.4,.64,1) infinite}
@keyframes foTag{0%,70%,100%{transform:scale(1)}80%{transform:scale(1.12)}}
@media (prefers-reduced-motion:reduce){.fm *,.fd *,.fh,.fh *,.fo *,.fm-card{animation:none!important;transition:none!important}}
/* ===== messaging app (WhatsApp-style), iOS and Android skins ===== */
.fa-ws.wa{background:#EFE7DD;color:#111B21}
.wa{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;color:#111B21}.wa.and{font-family:Roboto,"Noto Sans",system-ui,sans-serif}
.wa-h{flex-shrink:0;display:flex;align-items:center;gap:8px;min-height:52px;padding:4px 10px 8px 4px;background:#F6F5F3;border-bottom:1px solid #DDD9D2}
.wa.and.wa-h{background:#fff;border-bottom-color:#ECECEC}
.wa-back{display:flex;align-items:center;gap:2px;min-width:40px;height:40px;padding:0 6px;border:none;background:none;color:#007AFF;font:400 16px/1 inherit;cursor:pointer}.wa-back .msr{font-size:20px}
.wa.and .wa-back{color:#111B21}
.wa-title{flex:1;font-size:22px;font-weight:700;padding-left:4px}
.wa-who{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.wa-who b{font-size:16px;font-weight:600}.wa-who > span{font-size:12px;color:#667781}
.wa-hi{font-size:22px;color:#007AFF;margin-left:10px}.wa.and .wa-hi{color:#54656F}
.wa-list{background:#fff;min-height:100%}
.wa-search{margin:8px 14px 6px;height:36px;border-radius:10px;background:#F0F2F5;display:flex;align-items:center;gap:6px;padding:0 10px;font-size:15px;color:#667781}.wa-search .msr{font-size:18px}
.wa-row{display:flex;align-items:center;gap:12px;width:100%;padding:8px 14px;border:none;background:none;text-align:left;cursor:pointer;font:inherit;color:#111B21;animation:faIn .4s cubic-bezier(.2,.8,.2,1) both}
.wa-row:active{background:#F0F2F5}
.wa-row .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;padding-bottom:10px;border-bottom:1px solid #EDEDED}
.wa-row .l1{display:flex;align-items:baseline;gap:8px}.wa-row .l1 b{flex:1;font-size:16.5px;font-weight:600}.wa-row .l1 time{font-size:12px;color:#667781}
.wa-row .l2{font-size:14px;color:#667781;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wa-chat{min-height:100%;padding:10px 10px 16px;display:flex;flex-direction:column;gap:6px;background-color:#EFE7DD;background-image:radial-gradient(rgba(0,0,0,.035) 1px,transparent 1.2px);background-size:14px 14px}
.wa-day{align-self:center;font-size:12px;color:#54656F;background:#fff;border-radius:8px;padding:4px 10px;box-shadow:0 1px 1px rgba(0,0,0,.08);margin-bottom:4px}
.wa-b{position:relative;max-width:82%;padding:6px 8px 5px;border-radius:10px;background:#fff;font-size:15px;line-height:1.33;box-shadow:0 1px 1px rgba(0,0,0,.1);animation:waIn .34s cubic-bezier(.2,.9,.3,1.15) both;animation-delay:var(--d,0s);word-wrap:break-word}
.wa-b.in{align-self:flex-start;border-top-left-radius:2px}.wa-b.out{align-self:flex-end;background:#D9FDD3;border-top-right-radius:2px;transform-origin:bottom right}
.wa-b small{float:right;margin:6px 0 -2px 10px;font-size:11px;color:#667781;white-space:nowrap}
@keyframes waIn{from{opacity:0;transform:translateY(12px) scale(.94)}}
.wa-og{display:block;width:100%;margin:0 0 6px;border:none;padding:0;border-radius:8px;overflow:hidden;background:rgba(0,0,0,.05);text-align:left;font:inherit;color:#111B21;cursor:pointer}
.wa-og .im{height:92px;display:grid;place-items:center;background:linear-gradient(135deg,#FDECEF,#EAF6FE)}.wa-og .im img{width:40px;height:40px}
.wa-og .tx{padding:7px 9px 8px;display:flex;flex-direction:column;gap:2px}.wa-og .tx b{font-size:14px;font-weight:600}.wa-og .tx > span{font-size:12.5px;color:#54656F;line-height:1.3}.wa-og .tx i{font-style:normal;font-size:11.5px;color:#8696A0}
.wa-link{color:#027EB5;text-decoration:underline;word-break:break-all}
.wa-bar{flex-shrink:0;display:flex;align-items:flex-end;gap:8px;padding:8px 10px 22px;background:#F6F5F3}
.wa.and.wa-bar{background:#EFE7DD}
.wa-bi{font-size:24px;color:#007AFF;padding-bottom:8px}.wa.and .wa-bi{color:#54656F}
.wa-input{flex:1;min-width:0;min-height:38px;max-height:112px;overflow-y:auto;border-radius:20px;background:#fff;border:1px solid #DADADA;padding:8px 14px;font-size:15px;line-height:1.3;word-break:break-word}
.wa-input .ph{color:#8696A0}
.wa-send{width:40px;height:40px;border-radius:999px;border:none;background:#00A884;color:#fff;display:grid;place-items:center;cursor:pointer;flex-shrink:0;animation:faPop .3s cubic-bezier(.34,1.4,.64,1) both}.wa-send .msr{font-size:20px}.wa-send:active{transform:scale(.92)}
.wa-back:focus-visible,.wa-row:focus-visible,.wa-send:focus-visible,.wa-og:focus-visible{outline:2px solid #111;outline-offset:2px}
/* arrival checklist */
.fa-arr{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;border:1px solid var(--border-subtle);border-radius:18px;background:var(--bg-primary);overflow:hidden}
.fa-arr-i{display:flex;gap:12px;align-items:flex-start;padding:13px 14px;transition:background .4s ease}.fa-arr-i + .fa-arr-i{border-top:1px solid var(--border-subtle)}
.fa-arr-i > .msr{font-size:22px;color:var(--icon-secondary);transition:color .3s ease,transform .4s cubic-bezier(.34,1.4,.64,1)}
.fa-arr-i > span:last-child{display:flex;flex-direction:column;gap:2px}.fa-arr-i b{font-size:var(--text-subhead-mobile);font-weight:500}.fa-arr-i span span{font-size:var(--text-caption-mobile,12px);color:var(--text-secondary)}
.fa-arr-i.done{background:var(--feedback-success-subtle,#EFFBF4)}.fa-arr-i.done > .msr{color:var(--text-success,#0F6B3C);transform:scale(1.08)}
/* ===== checkout bar (FA-01): summary accordion + terms + Continue pinned to the bottom ===== */
.ckb{position:absolute;left:0;right:0;bottom:0;z-index:50;background:var(--bg-primary);border-radius:24px 24px 0 0;box-shadow:0 -10px 30px -18px rgba(41,43,46,.35);border-top:1px solid var(--border-subtle);padding:6px 16px 20px;display:flex;flex-direction:column;font-family:var(--font-sans);color:var(--text-primary);animation:fpIn .4s cubic-bezier(.2,.8,.2,1) both}
.ckb-sum{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:6px 2px;border:none;background:none;cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary)}
.ckb-sum-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ckb-sum-t b{font-size:var(--text-subhead-mobile);font-weight:700}
.ckb-sum-t > span{font-size:var(--text-footnote-mobile);color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ckb-total{font-size:20px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
.ckb-chev{font-size:24px;color:var(--icon-secondary);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.ckb-chev.up{transform:rotate(180deg)}
.ckb-detail{max-height:42vh;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:4px 2px 12px}
.ckb-dest{display:flex;align-items:center;gap:10px;font-size:var(--text-callout-mobile);font-weight:500}.ckb-dest > span{flex:1}
.ckb-l{display:flex;justify-content:space-between;gap:12px;font-size:var(--text-subhead-mobile)}.ckb-l > span:last-child{font-variant-numeric:tabular-nums;text-align:right}
.ckb-l.mut{color:var(--text-secondary);font-size:var(--text-footnote-mobile)}.ckb-l .ok,.ckb-l.ok{color:var(--text-success,#0F6B3C)}
.ckb-l.tot{font-weight:700;padding-top:10px;border-top:1px solid var(--border-subtle)}
.ckb-hr{height:1px;background:var(--border-subtle)}
.ckb-note{margin:0;font-size:var(--text-caption-mobile,12px);line-height:1.4;color:var(--text-secondary)}
.ckb-act{display:flex;flex-direction:column;gap:10px;padding-top:10px;border-top:1px solid var(--border-subtle)}
.ckb-sum:focus-visible{outline:2px solid var(--border-focus,#111);outline-offset:2px}
body:has([data-lab=FA-01-ckbar]) [data-ck]{display:none!important}
body:has([data-lab=FA-01-ckbar]) [data-ck-root]{padding-bottom:250px!important}
/* sticky checkout */
.fp-foot{flex-shrink:0;display:flex;align-items:center;gap:16px;padding:12px 20px 24px;background:var(--bg-primary);border-top:1px solid var(--fp-line);position:relative;z-index:2}
.fp-sumline{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.fp-sumline > span{font-size:var(--text-footnote-mobile);color:var(--fp-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fp-sumline > b{font-size:24px;line-height:1.1;font-weight:500;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.fp-cta{flex:0 0 52%}
.fp-ib:focus-visible,.fp-pill:focus-visible,.fp-cur:focus-visible,.fp-line:focus-visible,.fp-sb:focus-visible,.fp-hint:focus-visible,.fp-pd-t:focus-visible,.fp-row-link:focus-visible{outline:2px solid var(--border-focus,#111);outline-offset:2px}
.fa-ckline{display:flex;justify-content:space-between;gap:10px;font-size:var(--text-subhead-mobile)}.fa-ckline.g{color:var(--text-success,#0F6B3C)}
.fa-homecard{display:flex;align-items:center;gap:14px;width:100%;padding:14px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-primary);box-shadow:0 4px 16px rgba(41,43,46,.08);animation:faIn .6s cubic-bezier(.16,1,.3,1) both}
.fa-homecard .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.fa-homecard .tx b{font-size:16px;font-weight:500}.fa-homecard .tx > span{font-size:13px;color:var(--text-secondary)}
.fa-homecard.brand{background:linear-gradient(120deg,var(--color-coral-100,#FFF3F5),var(--bg-primary) 60%)}
@media (prefers-reduced-motion:reduce){.fa-ws,.fa-ws *,.fp,.fp *,.ckb,.ckb *,.wa,.wa *,.fa-homecard{animation:none!important;transition:none!important}}
`;
    document.head.appendChild(st);
  }

  // ================= derived purchase values (PDP / checkout) =================
  flow.quoteFor = function (self) {
    const s = self.state; const d = self.currentDest();
    const unit = d ? self.tripTotal(d, self.daysCount()) : 0;
    return Object.assign(flow.quote(unit, s.esims || 1, x => self.rc(x)), { ok: !!unit && !s.degraded });
  };

  // When a scenario asks for a destination/days/quantity, apply it once on the next tick (needs self helpers).
  const applyWant = function (self, fa) {
    if (!fa.want || flow._wantBusy) return; flow._wantBusy = true;
    setTimeout(() => {
      flow._wantBusy = false;
      const w = (self.state.fa || {}).want; if (!w) return;
      const p = { fa: Object.assign({}, self.state.fa, { want: null }) };
      if (w.dest) { const e = self.destFor(w.dest); if (e) p.dest = e; }
      if (w.days) { const a = new Date(Date.UTC(2026, 7, 3)); const b = new Date(a.getTime() + (w.days - 1) * 864e5); p.calStart = a.toISOString().slice(0, 10); p.calEnd = b.toISOString().slice(0, 10); }
      if (w.esims) p.esims = w.esims;
      if (w.screen) p.screen = w.screen;
      if (w.order) { // seal a purchased order (deep link straight to after-payment)
        const d = p.dest || self.currentDest(); const days = w.days || self.daysCount();
        const unit = self.tripTotal(d, days); const q = flow.quote(unit, w.order, x => self.rc(x));
        p.fa.order = { id: '#E' + (48213906 + w.order), dest: d, days, n: w.order, before: q.before, off: q.off, total: q.after, cur: self.cur().code };
        if (!p.fa.esims || !p.fa.esims.length || p.fa.esims.length !== w.order) p.fa.esims = flow.esimsFor(w.order);
      }
      self.setState(p);
    }, 0);
  };

  // A successful multi-eSIM payment on the REAL checkout: seal the order and open "ready to share" over the confirmation.
  const watchPurchase = function (self, fa) {
    const s = self.state;
    if (s.screen !== 'confirm' || !s.orderId || fa.seenOrder === s.orderId || flow._watchBusy) return;
    const o = (s.orders || []).find(x => x.id === s.orderId); if (!o) return;
    flow._watchBusy = true;
    setTimeout(() => {
      flow._watchBusy = false;
      const cur = self.state.fa || flow.defaultState().fa; if (cur.seenOrder === s.orderId) return;
      if ((o.esims || 1) < 2) { set(self, { seenOrder: s.orderId }); log(self, 'fa_purchase_completed', { esims: 1, standard: true }); return; }
      const d = self.currentDest(); const unit = self.tripTotal(d, o.dias); const q = flow.quote(unit, o.esims, x => self.rc(x));
      const order = { id: o.id, dest: d, days: o.dias, n: o.esims, before: q.before, off: q.off, total: o.total, cur: o.divisa };
      log(self, 'fa_purchase_completed', { esims: o.esims, total: o.total, saved: q.off });
      go(self, { seenOrder: s.orderId, order, esims: flow.esimsFor(o.esims), open: true, view: 'success', persp: 'org', celebrated: false, sheet: '', rx: flow.rxDefault(), admin: 'org', adminTo: '', adminState: '' });
    }, reduce() ? 0 : 420);
  };

  // Support opened from inside the journey: closing it returns to the same step, not to Home
  const watchResume = function (self, fa) {
    if (!fa.resume || flow._resumeBusy) return;
    if (self.state.screen !== fa.resume) { if (self.state.screen !== 'support' && !/^support/i.test(self.state.screen)) setTimeout(() => set(self, { resume: '' }), 0); return; }
    flow._resumeBusy = true;
    setTimeout(() => { flow._resumeBusy = false; const f2 = get(self); if (f2.resume && self.state.screen === f2.resume) go(self, { open: true, resume: '' }); }, 0);
  };

  // payment outcome chosen in the Experience Simulator: it applies to the next attempt only
  const watchPayError = function (self, fa) {
    const s = self.state; const p = simOf(fa).pay;
    if (s.screen !== 'payError' || !p || p === 'success' || flow._payBusy) return;
    flow._payBusy = true;
    setTimeout(() => { flow._payBusy = false; self.setState({ payOutcome: 'success' }); set(self, f => ({ sim: Object.assign(simOf(f), { pay: 'success' }), feed: feedOf(f, 'The payment failed once. The next attempt succeeds.', 'credit_card_off') })); }, 0);
  };

  // ================= render values =================
  flow.vals = function (self, x, base) {
    const s = self.state; const fa = get(self); const v = {};
    const variant = (x && x.variant) || 'A'; const brand = variant === 'B';
    const asIs = !!(x && x.asIs); flow._asIs = asIs; useNames(asIs);
    v.faOrderCardOn = true; v.faOrderH = 'Order'; v.faGaOn = false; v.faGaRows = []; v.faGaNote = ''; v.faDAdminOn = false; v.faRxHomeGoOn = false; v.faRh = {}; v.faRhInstall = false;
    v.faLockNote = asIs ? 'Once a traveler opens their link, the eSIM is theirs and can’t be reassigned.' : 'Accepted eSIMs belong to their traveler and can’t be reassigned.';
    v.faRxChkWord = asIs ? 'Yours' : 'Accepted';
    v.faLinkOnce = asIs ? 'Each link works once: the first person to open it gets this eSIM.' : 'Each link works once: the first person to accept it gets this eSIM.';
    if (!flow._claimedV1) flow._claimedV1 = STATE.claimed; STATE.claimed = asIs ? CLAIMED_ASIS : flow._claimedV1;
    const android = (s.labDevice || 'ios') === 'android';
    const offline = (s.labConn || 'online') === 'offline';
    applyWant(self, fa); watchPurchase(self, fa); watchPayError(self, fa); watchResume(self, fa);
    const money = n => self.money(n);

    // ---------- PDP V3 (FA-01 layer over the app's `country` screen) ----------
    // Reuses the app's handlers (base values): calendar, quantity, currency, coverage, healthcare, checkout, back, support.
    const q = flow.quoteFor(self);
    const onPdp = s.screen === 'country';
    const cur = self.cur();
    const price = n => cur.symbol + self.fmt(n || 0, self.decFor(cur.code)); // one currency mark: "€7.39", never "€7.39 EUR"
    const proll = (k, val) => { flow._proll = flow._proll || {}; const r = flow._proll[k] || { v: val, n: 0 }; if (r.v !== val) { r.v = val; r.n++; } flow._proll[k] = r; return 'fp-roll' + (r.n ? ' r' + (1 + r.n % 2) : ''); };
    const qn = s.esims || 1;
    const daysTxt = self.hasDates() ? self.daysText(self.daysCount()) : 'Choose dates';
    v.faPdpOn = onPdp && !fa.open && !asIs; // As-Is: the production PDP with FA-02's additions
    v.faPdpTitle = ((base && base.dest && base.dest.name) || (self.currentDest() || {}).name || '') + ' eSIM';
    v.faPdpSupport = (base && base.openSupport) || (() => self.go('support'));
    v.faPdpInclOpen = !!fa.pdpIncl; v.faPdpPriceOpen = !!fa.pdpPrice;
    v.faPdpInclCls = 'fp-x' + (fa.pdpIncl ? ' open' : ''); v.faPdpInclChev = 'msr fp-chev' + (fa.pdpIncl ? ' up' : '');
    v.faPdpPriceCls = 'fp-x' + (fa.pdpPrice ? ' open' : ''); v.faPdpPriceChev = 'msr fp-chev' + (fa.pdpPrice ? ' up' : '');
    v.faPdpToggleIncl = () => { set(self, { pdpIncl: !get(self).pdpIncl }); log(self, 'fa_pdp_included_toggled', {}); };
    v.faPdpTogglePrice = () => set(self, { pdpPrice: !get(self).pdpPrice });
    v.faPdpDays = daysTxt; v.faPdpDaysRoll = proll('days', daysTxt);
    v.faPdpQtyRoll = proll('qty', qn);
    v.faPdpMinOff = qn <= 1;
    v.faPdpPct2 = flow.pctAt(2);
    v.faPdpHintCls = 'fp-x' + (qn === 1 && q.ok ? ' open' : '');
    v.faPdpBenCls = 'fp-x' + (qn >= 2 ? ' open' : '');
    v.faPdpHintGo = () => { log(self, 'fa_quantity_increased', { from: 1, to: 2, via: 'hint' }); self.setState({ esims: 2 }); };
    v.faBenTitle = brand ? 'Hola Family · traveling together?' : 'Traveling together?';
    v.faPdpBenEach = qn + ' separate eSIMs, one per phone. Data isn’t shared.';
    v.faSaveOn = qn >= 2 && q.ok && q.off > 0;
    v.faPdpSave = price(q.off);
    v.faRollSave = proll('save', v.faPdpSave);
    // 18-nov (review comment): the saving deserves attention. A tier badge and a small burst each time the saving changes.
    v.faSaveTier = qn === 2 ? '2nd eSIM −' + flow.pctAt(2) + '%' : 'Up to −' + flow.pctAt(qn) + '%';
    v.faSaveCls = 'fp-save b' + ((flow._proll.save || { n: 0 }).n % 2);
    v.faPricingStatus = PRICING.status;
    v.faPdpLine = qn + (qn === 1 ? ' eSIM' : ' eSIMs') + ' × ' + price(q.unit);
    v.faPdpBefore = price(q.before);
    v.faPdpTotal = !q.ok ? (s.degraded ? 'Price unavailable' : '—') : price(q.after);
    v.faPdpTotalRoll = proll('total', v.faPdpTotal);
    v.faPdpSummary = qn + (qn === 1 ? ' eSIM' : ' eSIMs') + ' · ' + daysTxt;
    v.faPdpPriceNote = qn >= 2 ? 'The 2nd eSIM is ' + flow.pctAt(2) + '% off and every one after it ' + flow.pctAt(3) + '% off. Lab prototype pricing, not approved.' : 'Taxes included. Price for one eSIM for the whole trip.';
    v.faPdpCtaOff = !q.ok;
    v.faPdpCheckout = () => { if (base && base.payAction) base.payAction(); };
    // header title fades in once the summary scrolls away (passive listener, attached once per mount)
    if (v.faPdpOn) setTimeout(() => { const sc = document.querySelector('[data-lab="FA-01-pdp-scroll"]'); if (sc && !sc.__fp) { sc.__fp = true; sc.addEventListener('scroll', () => { const root = sc.closest('.fp'); if (root) root.classList.toggle('scrolled', sc.scrollTop > 56); }, { passive: true }); } }, 0);
    // roll animation keys for the workspace counters: alternate class when the figure changes so the CSS animation restarts
    const roll = (k, val) => { flow._roll = flow._roll || {}; const r = flow._roll[k] || { v: val, n: 0 }; if (r.v !== val) { r.v = val; r.n++; } flow._roll[k] = r; return 'fa-roll r' + (r.n % 2); };
    // analytics by diffing (no production handler is wrapped)
    if (onPdp) {
      const key = (self.currentDest() || {}).name + '|' + (s.esims || 1);
      if (flow._pdpDest !== (self.currentDest() || {}).name) { flow._pdpDest = (self.currentDest() || {}).name; log(self, 'fa_pdp_opened', { dest: flow._pdpDest }); }
      if (flow._lastN != null && flow._lastN !== s.esims) log(self, s.esims > flow._lastN ? 'fa_quantity_increased' : 'fa_quantity_decreased', { from: flow._lastN, to: s.esims });
      if ((s.esims || 1) >= 2 && flow._benKey !== key) { flow._benKey = key; log(self, 'fa_multi_benefit_viewed', { esims: s.esims, saved: q.off }); }
      flow._lastN = s.esims;
    } else { flow._pdpDest = null; flow._lastN = null; }
    if (s.screen === 'checkout' && flow._lastScreen !== 'checkout') log(self, 'fa_checkout_started', { esims: s.esims, total: q.after });
    flow._lastScreen = s.screen;
    // ---------- checkout breakdown (real screen) ----------
    v.faCkOn = s.screen === 'checkout' && q.ok && q.n >= 2 && !asIs;
    v.faCkLine = q.n + (q.n === 1 ? ' eSIM' : ' eSIMs') + ' × ' + price(q.unit);
    v.faCkBefore = price(q.before);
    v.faCkSaveLabel = 'Multi-eSIM saving';
    v.faCkSave = '−' + price(q.off);
    v.faCkNote = 'You’ll get ' + q.n + ' individual eSIMs, one per traveler. After paying you can send each one by link.';
    // sticky checkout bar: order summary accordion + terms + Continue (app handlers), so the purchase never needs a long scroll
    v.faCkBarOn = s.screen === 'checkout' && !fa.open && !asIs;
    v.faCkOpen = !!fa.ckOpen;
    v.faCkCls = 'fp-x' + (fa.ckOpen ? ' open' : '');
    v.faCkChev = 'msr ckb-chev' + (fa.ckOpen ? ' up' : '');
    v.faCkToggle = () => { set(self, { ckOpen: !get(self).ckOpen }); log(self, 'fa_checkout_summary_toggled', { open: !get(self).ckOpen }); };
    v.faCkShort = ((self.currentDest() || {}).name || '') + ' · ' + self.daysText(self.daysCount()) + ' · ' + q.n + (q.n === 1 ? ' eSIM' : ' eSIMs');
    v.faCkTotal = String((base && base.totalLabel) || price(q.after)).replace(/\s[A-Z]{3}$/, '');

    // ---------- Home ----------
    const st = flow.stats(fa);
    const home = s.screen === 'home' && !fa.open;
    v.faHomeOrder = home && !!fa.order;
    // Variant B used a separate branded card; the brand now lives on the same carousel offer (one entry point per variant).
    v.faHomeBrand = false;
    // Offer slide in «Included with Holafly» (before «Refer friends»): until the buyer has a multi-eSIM order.
    v.faHomeOffer = home && !fa.order && !asIs;
    v.faOfferTone = brand ? 'blossom' : 'sunrise';
    v.faOfferTitle = brand ? 'Hola Family: traveling together?' : 'Traveling together?';
    v.faOfferCopy = 'Your 2nd eSIM is ' + flow.pctAt(2) + '% off. One purchase, an eSIM for everyone.';
    v.faOfferArt = OFFER_ART;
    v.faOfferGo = () => {
      log(self, 'fa_home_offer_tap', { variant });
      if (brand) { set(self, { brandSheet: true }); return; }
      set(self, { offerPending: true }); self.go('search');
    };
    // Search with an empty query: popular destinations for people traveling together (the app shows only recents there).
    // Prices come from the app's own price table: the 1-day price of one eSIM, shown as a «from» price.
    v.faSearchPopOn = s.screen === 'search' && !String(s.q || '').trim() && !asIs;
    v.faSearchPopTitle = fa.offerPending ? 'Popular for traveling together' : 'Popular destinations';
    v.faSearchPopSub = 'Your 2nd eSIM is ' + flow.pctAt(2) + '% off on any destination.';
    if (v.faSearchPopOn) {
      const c0 = self.cur();
      v.faSearchPop = ['Europe', 'United States', 'Japan', 'Mexico', 'United Kingdom', 'Brazil'].map(nm => self.destByName(nm)).filter(Boolean).map(e => {
        const from = self.tripTotal(e, 1);
        return Object.assign({}, e, { price: from ? 'From ' + c0.symbol + self.fmt(from, self.decFor(c0.code)) : '', open: () => { log(self, 'fa_search_popular_tap', { dest: e.name, fromOffer: !!get(self).offerPending }); self.openDest(e); } });
      });
    } else v.faSearchPop = [];
    // the carousel gets a third dot while the offer is there (index comes from the app's own scroll handler)
    if (v.faHomeOffer && base && base.bannerDots) v.bannerDots = [0, 1, 2].map(i => ({ style: 'height:4px;border-radius:999px;width:' + (i === (s.bannerIndex || 0) ? '26px' : '18px') + ';background:' + (i === (s.bannerIndex || 0) ? 'var(--text-primary)' : 'var(--border-neutral)') }));
    // coming from the offer: the first PDP opened starts with 2 eSIMs (the app's openDest resets to 1, so apply after it)
    if (fa.offerPending && s.screen === 'country' && !flow._offerBusy) { flow._offerBusy = true; setTimeout(() => { flow._offerBusy = false; if (!get(self).offerPending) return; set(self, { offerPending: false }); self.setState({ esims: 2 }); log(self, 'fa_offer_preset_two', { dest: (self.currentDest() || {}).name }); }, 0); }
    if (fa.offerPending && s.screen === 'home' && flow._lastScreenOffer === 'search') setTimeout(() => set(self, { offerPending: false }), 0); // backed out without choosing
    flow._lastScreenOffer = s.screen;
    v.faHomeTitle = fa.order ? 'Your ' + fa.order.dest.name + ' eSIMs' : '';
    v.faHomeSub = fa.order ? (st.installed === st.total ? 'All ' + st.total + ' installed' : st.installed + ' of ' + st.total + ' installed · ' + (st.free ? st.free + ' to share' : (st.total - st.installed) + ' pending')) : '';
    v.faHomeTiles = (fa.esims || []).slice(0, 4).map((e, i) => ({ cls: 'fa-tile sm' + (e.who === 'org' ? ' org' : (e.state === 'purchased' ? ' free' : '')), ini: e.who ? nameOf(e.who)[0] : '+', style: 'margin-left:' + (i ? -12 : 0) + 'px;transform:rotate(' + [-6, 3, -2, 5][i] + 'deg)' }));
    v.faHomeOpen = () => { log(self, 'fa_manage_opened', { from: 'home' }); go(self, { open: true, view: 'manage', persp: 'org', sheet: '' }); };
    v.faHomeBrandOpen = () => { log(self, 'fa_brand_card_tap', {}); set(self, { brandSheet: true }); };
    v.faBrandSheet = home && brand && fa.brandSheet;
    v.faBrandClose = () => set(self, { brandSheet: false });
    v.faBrandGo = () => { log(self, 'fa_brand_to_pdp', {}); set(self, { brandSheet: false }); const e = self.destFor('Europe'); self.openDest(e); setTimeout(() => self.setState({ esims: 2 }), 0); };

    // ---------- workspace chrome ----------
    v.faOpen = !!fa.open && !!fa.order;
    const view = fa.view; const persp = fa.persp || 'org'; const org = persp === 'org';
    const o = fa.order || { dest: self.currentDest() || {}, days: 7, n: 2, total: 0, before: 0, off: 0, id: '#E00000000' };
    const rx = fa.rx || flow.rxDefault();
    const rxE = (fa.esims || []).find(e => e.id === rx.esim) || mk(2);
    const recip = PEOPLE[persp] || PEOPLE.marta;
    const SURF = { 'rx-web': 'web', 'rx-store': 'web', wa: 'wa', 'rx-msg': 'wa', success: 'sunrise' };
    const surface = SURF[view] || 'app';
    v.faSurface = 'fa-ws ' + surface;
    v.faHeadApp = surface === 'app' || surface === 'sunrise';
    v.faHeadWeb = surface === 'web';
    v.faHeadWa = surface === 'wa';
    v.faWebUrl = view === 'rx-store' ? (android ? 'play.google.com/store/apps/holafly' : 'apps.apple.com/app/holafly') : rxE.link;
    const TITLES = { share: 'Share eSIMs', manage: 'Manage eSIMs', esim: 'eSIM ' + ((fa.esims || []).find(e => e.id === fa.sheetFor) || { idx: '' }).idx, 'rx-id': '', 'rx-code': '', 'rx-accept': '', 'rx-check': '', 'rx-install': '', 'rx-done': '', 'rx-error': '' };
    v.faTitle = TITLES[view] || '';
    const BACK = { share: 'success', esim: 'manage', 'rx-code': 'rx-id', 'rx-id': 'rx-web', wa: fa.back || 'share' };
    const backTo = fa.back && view !== 'wa' ? fa.back : (BACK[view] || '');
    v.faBack = () => { if (fa.sheet) { set(self, { sheet: '' }); return; } if (backTo) go(self, { view: backTo, back: '' }); else v.faClose(); };
    v.faBackIcon = backTo ? 'arrow_back' : 'close';
    v.faBackLabel = backTo ? 'Back' : 'Close';
    v.faHasBack = true;
    v.faClose = () => { log(self, 'fa_close', { view }); go(self, { open: false, sheet: '', persp: 'org', view: 'manage', back: '' }); };
    // perspective switch (prototype control, clearly labelled)
    const PERSP = { org: [ORG.name, 'Organizer · bought ' + o.n + ' eSIMs', 'F', 'var(--color-magenta-400,#EA4C61)'], marta: ['Marta', 'Recipient · new to Holafly', 'M', '#2B4FA8'], pablo: ['Pablo', 'Recipient · already a Holafly customer', 'P', '#13965F'] };
    v.faPerspOn = !!fa.order && view !== 'success';
    v.faPerspName = PERSP[persp] ? PERSP[persp][0] : 'Marta'; v.faPerspIni = PERSP[persp] ? PERSP[persp][2] : 'M';
    v.faPerspStyle = 'background:' + (PERSP[persp] ? PERSP[persp][3] : '#2B4FA8');
    v.faPerspOpen = () => set(self, { sheet: 'persp' });
    v.faPerspList = Object.keys(PERSP).map(k => ({ name: PERSP[k][0], hint: PERSP[k][1], ini: PERSP[k][2], av: '--c:' + PERSP[k][3], on: k === persp, check: k === persp ? 'radio_button_checked' : 'radio_button_unchecked', pick: () => flow.switchTo(self, k) }));

    // ---------- views ----------
    const V = {}; ['success', 'share', 'wa', 'manage', 'esim', 'rx-msg', 'rx-web', 'rx-store', 'rx-id', 'rx-code', 'rx-accept', 'rx-check', 'rx-install', 'rx-done', 'rx-error', 'rx-resume'].forEach(k => { V[k.replace('-', '_')] = view === k; });
    v.faV = V;
    // order summary
    v.faO = { dest: o.dest || {}, destName: (o.dest || {}).name || '', days: self.daysText(o.days || 1), n: o.n, nLabel: o.n + ' individual eSIMs', total: money(o.total), before: money(o.before), off: money(o.off), hasOff: o.off > 0, id: o.id };

    // ---- success: one confirmation becomes individual eSIMs
    const n = (fa.esims || []).length;
    const spread = Math.min(n, 5); const gap = 58;
    v.faDeal = (fa.esims || []).slice(0, 5).map((e, i) => ({ cls: 'fa-tile' + (e.who === 'org' ? ' org' : ' free'), ini: e.who === 'org' ? 'You' : String(e.idx), style: '--i:' + i + ';--x:' + Math.round((i - (spread - 1) / 2) * gap) + 'px;--r:' + [-8, -3, 2, 6, 9][i] + 'deg' }));
    v.faSuccessTitle = 'Your eSIMs are ready to share';
    v.faSuccessSub = 'Send each traveler their own eSIM in just a few taps.';
    v.faToShare = () => { log(self, 'fa_share_started', { from: 'success' }); go(self, { view: 'share', back: 'success' }); };
    v.faToManage = () => { log(self, 'fa_manage_opened', { from: 'success' }); go(self, { view: 'manage', back: '' }); };

    // ---- eSIM rows (share + manage)
    const COLORS = { org: 'var(--color-magenta-400,#EA4C61)', marta: '#2B4FA8', pablo: '#13965F', ana: '#D9861A', leo: '#7B3FB8', chris: '#0E7490' };
    const rowOf = (e, i) => {
      const S = STATE[e.state]; const who = e.who; const nm = who ? (who === 'org' ? 'You' : nameOf(who)) : 'eSIM ' + e.idx;
      const sub = who === 'org' && e.state === 'claimed' ? 'Yours · not installed yet' : (e.state === 'sent' ? 'Invitation sent' + (e.via ? ' · ' + (e.via === 'link' ? 'link copied' : e.via) : '') + (e.reminders ? ' · reminded' : '') : S.label);
      const canSend = e.state === 'purchased' || e.state === 'assigned';
      const canRemind = e.state === 'sent' || (e.state === 'claimed' && who !== 'org');
      const mine = who === 'org';
      return {
        id: e.id, name: nm, sub, icon: S.icon, stCls: 'fa-st ' + S.tone, stLabel: S.short,
        tile: 'fa-tile' + (mine ? ' org' : (e.state === 'purchased' ? ' free' : '')), tileStyle: who && !mine ? '--c:' + (COLORS[who] || '#6B6F76') : '', ini: who ? (mine ? 'You' : nm[0]) : String(e.idx),
        cls: 'fa-es' + (fa.hl === e.id ? ' hl' : ''), style: '--i:' + i,
        canSend, canRemind: canRemind && !canSend, mineInstall: mine && e.state === 'claimed', other: !canSend && !canRemind && !(mine && e.state === 'claimed'),
        send: () => { log(self, 'fa_share_started', { esim: e.id }); set(self, { sheet: 'send', sheetFor: e.id, sendName: who && who !== 'org' ? nameOf(who) : '', sendEmail: '', sendErr: '', sendMinor: false }); },
        remind: () => flow.remind(self, e.id),
        open: () => { log(self, 'fa_esim_detail_opened', { esim: e.id, state: e.state }); go(self, { view: 'esim', sheetFor: e.id, back: 'manage', sheet: '' }); },
        installMine: () => { toast(self, 'Simulated: installing your own eSIM works like any Holafly eSIM.', 'info'); set(self, { esims: upd(get(self), e.id, { state: 'installed' }), hl: e.id }); log(self, 'fa_install_completed', { esim: e.id, who: 'org' }); },
        aria: nm + '. ' + S.label, sendAria: 'Send ' + nm, remindAria: 'Remind ' + nm,
      };
    };
    v.faRows = (fa.esims || []).map(rowOf);
    v.faShareRows = v.faRows.filter(r => r.id !== 'e1' || (fa.esims[0] && fa.esims[0].who !== 'org'));
    v.faShareMine = (fa.esims[0] && fa.esims[0].who === 'org') ? 'eSIM 1 is yours and is already in your account. Not for you?' : '';
    v.faShareHasMine = !!v.faShareMine;
    v.faFreeMine = () => { set(self, { esims: upd(fa, 'e1', { who: '', state: 'purchased' }) }); toast(self, 'eSIM 1 is now available to share', 'sim_card'); };
    v.faShareAllDone = st.free === 0 && (fa.esims || []).every(e => e.state !== 'assigned');
    v.faShareCount = st.free ? st.free + ' of ' + (fa.esims || []).filter(e => e.who !== 'org').length + ' still to send' : 'Every eSIM has been sent';

    // ---- send sheet
    const target = (fa.esims || []).find(e => e.id === fa.sheetFor) || null;
    v.faSheetSend = fa.sheet === 'send' && !!target;
    v.faSendTitle = target ? 'Send eSIM ' + target.idx : '';
    v.faSendName = fa.sendName;
    v.faSendSetName = e => set(self, { sendName: String(e.target.value).slice(0, 30) });
    v.faSendWa = () => { set(self, { sheet: '', waTo: '', waSent: false }); go(self, { view: 'wa', back: fa.view === 'manage' || fa.view === 'esim' ? fa.view : 'share' }); log(self, 'fa_share_channel', { channel: 'whatsapp', esim: fa.sheetFor }); };
    v.faSendCopy = () => {
      try { navigator.clipboard && navigator.clipboard.writeText('https://' + target.link).catch(() => {}); } catch (e) {}
      const nm = (fa.sendName || '').trim();
      set(self, { sheet: '', esims: upd(fa, target.id, { state: 'sent', via: 'link', at: nowLabel(), who: target.who || (nm ? 'custom:' + nm : '') }), hl: target.id });
      log(self, 'fa_share_channel', { channel: 'copy_link', esim: target.id });
      toast(self, 'Link copied. Paste it wherever you chat.', 'link');
    };
    v.faSendEmail = () => set(self, { sheet: 'email', sendErr: '' });
    v.faSendOs = () => { set(self, { sheet: 'os' }); log(self, 'fa_share_channel', { channel: 'system_share_open', esim: target && target.id }); };
    v.faSendLink = target ? target.link : '';
    // email
    v.faSheetEmail = fa.sheet === 'email' && !!target;
    v.faEmail = fa.sendEmail; v.faEmailErr = fa.sendErr; v.faEmailFieldCls = 'fa-field' + (fa.sendErr ? ' err' : '');
    v.faEmailSet = e => set(self, { sendEmail: String(e.target.value).slice(0, 80), sendErr: '' });
    v.faEmailSend = () => {
      const em = (get(self).sendEmail || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { set(self, { sendErr: 'Enter an email address like name@example.com' }); return; }
      const nm = (get(self).sendName || '').trim() || em.split('@')[0];
      set(self, { sheet: '', esims: upd(get(self), target.id, { state: 'sent', via: 'email', at: nowLabel(), who: target.who || 'custom:' + nm }), hl: target.id });
      log(self, 'fa_share_channel', { channel: 'email', esim: target.id });
      toast(self, 'Simulated: no email was sent. In the app, ' + nm + ' would get a link.', 'mail');
    };
    // system share sheet (simulated, iOS or Android look)
    v.faSheetOs = fa.sheet === 'os' && !!target;
    v.faOsCls = 'fa-sheet sys' + (android ? ' android' : '');
    v.faOsApps = [['Messages', 'sms', '#34C759'], ['Telegram', 'send', '#2AABEE'], ['Mail', 'mail', '#1E88E5'], ['Signal', 'chat', '#3A76F0']].map(a => ({ label: a[0], icon: a[1], style: 'background:' + a[2] + ';color:#fff', pick: () => {
      const nm = (get(self).sendName || '').trim();
      set(self, { sheet: '', esims: upd(get(self), target.id, { state: 'sent', via: a[0], at: nowLabel(), who: target.who || (nm ? 'custom:' + nm : '') }), hl: target.id });
      log(self, 'fa_share_channel', { channel: 'system_share:' + a[0], esim: target.id });
      toast(self, 'Simulated: nothing left this prototype via ' + a[0] + '.', 'ios_share');
    } }));
    v.faOsTitle = target ? 'Holafly eSIM ' + target.idx + ' · ' + (o.dest || {}).name : '';

    // ---- WhatsApp (simulated): pick a chat, then a prefilled message with the link preview
    const waPick = view === 'wa' && !fa.waTo; const waChat = view === 'wa' && !!fa.waTo;
    v.faWaPick = waPick; v.faWaChat = waChat;
    v.faWaContacts = (flow._contacts || WA_CONTACTS).map(id => { const p = PEOPLE[id]; return { name: p.name, sub: p.phone, ini: p.ini, av: '--c:' + COLORS[id], pick: () => set(self, { waTo: id, waSent: false }) }; });
    const waP = PEOPLE[fa.waTo] || PEOPLE.marta;
    v.faWaName = waP.name; v.faWaIni = waP.ini; v.faWaAv = '--c:' + (COLORS[waP.id] || '#2B4FA8');
    v.faWaMsg = 'Hi ' + waP.name + '! I got you an eSIM for ' + ((o.dest || {}).name || 'our trip') + ' (' + self.daysText(o.days || 1) + ', unlimited data). Open the link to add it to your phone:';
    v.faWaLink = target ? target.link : '';
    v.faWaOgTitle = 'Your Holafly eSIM for ' + ((o.dest || {}).name || '');
    v.faWaSent = !!fa.waSent; v.faWaNotSent = !fa.waSent;
    v.faWaSend = () => {
      if (!target) return;
      set(self, { waSent: true, esims: upd(get(self), target.id, { state: 'sent', via: 'WhatsApp', at: nowLabel(), who: fa.waTo }), hl: target.id });
      log(self, 'fa_share_channel', { channel: 'whatsapp', esim: target.id });
      later(() => { const b = get(self).back || 'share'; go(self, { view: b === 'esim' ? 'manage' : b, back: b === 'share' ? 'success' : '', waTo: '', waSent: false }); toast(self, 'Simulated: nothing was sent on WhatsApp.', 'chat'); }, 1300);
    };
    v.faWaBack = () => { if (fa.waTo && !fa.waSent) set(self, { waTo: '' }); else go(self, { view: fa.back || 'share', back: fa.back === 'share' ? 'success' : '' }); };

    // ---- manage (organizer dashboard)
    v.faKpis = [
      { n: st.total, label: 'eSIMs bought', cls: roll('k0', st.total) },
      { n: st.total - st.free, label: 'Assigned', cls: roll('k1', st.total - st.free) },
      { n: st.installed, label: 'Installed', cls: roll('k2', st.installed) },
    ];
    const TONE = { purchased: ['transparent', 0], assigned: ['var(--color-babyblue-400,#7DB9E8)', .25], sent: ['var(--color-babyblue-400,#7DB9E8)', .4], claimed: ['var(--color-babyblue-500,#3D8BD9)', .6], installed: ['var(--color-green-400,#48EC86)', .8], activated: ['var(--color-green-400,#48EC86)', 1], connected: ['var(--color-green-500,#1FC461)', 1] };
    v.faSeg = (fa.esims || []).map(e => ({ style: '--c:' + TONE[e.state][0] + ';--p:' + TONE[e.state][1] }));
    v.faProgress = st.installed === st.total ? (st.connected === st.total ? 'Everyone is connected' : (st.activated === st.total ? 'All eSIMs are active' : 'All eSIMs are installed')) : st.installed + ' of ' + st.total + ' installed';
    const waiting = (fa.esims || []).filter(e => e.state === 'sent' || (e.state === 'claimed' && e.who !== 'org'));
    v.faNeedHelp = waiting.length > 0 && st.installed < st.total;
    v.faNeedHelpText = waiting.length === 1 ? nameOrSlot(waiting[0]) + ' hasn’t installed their eSIM yet.' : waiting.length + ' travelers haven’t installed their eSIM yet.';
    v.faRemindAll = () => { waiting.forEach(e => flow.remind(self, e.id, true)); toast(self, 'Simulated: reminders queued for ' + waiting.length + ' traveler' + (waiting.length > 1 ? 's' : '') + '. Nothing was sent.', 'notifications_active'); log(self, 'fa_reminder_sent', { count: waiting.length, bulk: true }); };
    v.faHasFree = st.free > 0;
    v.faFreeLabel = st.free === 1 ? '1 eSIM is still available to share' : st.free + ' eSIMs are still available to share';
    v.faShareNext = () => { const e = (fa.esims || []).find(x => x.state === 'purchased'); if (e) set(self, { sheet: 'send', sheetFor: e.id, sendName: '', sendEmail: '', sendErr: '', sendMinor: false }); };
    v.faAllInstalled = st.installed === st.total;
    v.faAllConnected = st.connected === st.total;
    v.faDoneTitle = st.connected === st.total ? 'Everyone is connected' : (st.activated === st.total ? 'All ' + st.total + ' eSIMs are active' : 'All ' + st.total + ' eSIMs are installed');
    v.faDoneBody = st.connected === st.total ? 'Every eSIM has reported a connection in ' + ((o.dest || {}).name || 'your destination') + '.' : 'Each one activates when its traveler connects in ' + ((o.dest || {}).name || 'your destination') + '. We’ll show it here.';
    v.faNotifs = (fa.notifs || []).slice(0, 3).map((n2, i) => ({ text: n2.text, icon: n2.icon || 'notifications', style: '--i:' + i }));
    v.faHasNotifs = (fa.notifs || []).length > 0;
    v.faAdminName = fa.admin === 'org' ? 'You' : nameOf(fa.admin);
    v.faAdminSub = fa.adminState === 'pending' ? 'Transfer to ' + nameOf(fa.adminTo) + ' pending their acceptance' : (fa.admin === 'org' ? 'You manage this order and its eSIMs' : nameOf(fa.admin) + ' now manages this order');
    v.faAdminOpen = () => set(self, { sheet: 'admin' });
    // ---- admin transfer sheet
    v.faSheetAdmin = fa.sheet === 'admin';
    const eligible = (fa.esims || []).filter(e => e.who && e.who !== 'org' && !String(e.who).startsWith('custom:') && rank(e.state) >= rank('claimed'));
    v.faAdminList = eligible.map(e => ({ name: nameOf(e.who), sub: 'Accepted their eSIM · has a Holafly account', ini: nameOf(e.who)[0], av: '--c:' + (COLORS[e.who] || '#6B6F76'), pick: () => { set(self, { adminTo: e.who, adminState: 'pending', sheet: '' }); log(self, 'fa_admin_transfer_requested', { to: e.who }); toast(self, 'Simulated: ' + nameOf(e.who) + ' would be asked to accept.', 'swap_horiz'); } }));
    v.faAdminNone = !eligible.length;
    v.faAdminPending = fa.adminState === 'pending'; v.faAdminIdle = !v.faAdminPending;
    v.faAdminCancel = () => { set(self, { adminTo: '', adminState: '' }); toast(self, 'Transfer cancelled', 'undo'); };

    // ---- eSIM detail
    const de = (fa.esims || []).find(e => e.id === fa.sheetFor) || (fa.esims || [])[1] || mk(2);
    const dn = de.who ? nameOf(de.who) : 'eSIM ' + de.idx;
    v.faD = {
      name: de.who === 'org' ? 'Your eSIM' : dn, sub: (o.dest || {}).name + ' · ' + self.daysText(o.days || 1) + ' · Unlimited data', link: de.link,
      tile: 'fa-tile' + (de.who === 'org' ? ' org' : (de.state === 'purchased' ? ' free' : '')), tileStyle: de.who && de.who !== 'org' ? '--c:' + (COLORS[de.who] || '#6B6F76') : '', ini: de.who ? (de.who === 'org' ? 'You' : dn[0]) : String(de.idx),
      stLabel: STATE[de.state].label, stIcon: STATE[de.state].icon, stCls: 'fa-st ' + STATE[de.state].tone,
    };
    const r0 = rank(de.state);
    const STEPS = [
      ['purchased', 'Purchased', 'Order ' + o.id],
      ['assigned', 'Assigned', de.who ? (de.who === 'org' ? 'Kept for you' : 'For ' + dn) : 'Not assigned yet'],
      ['sent', 'Invitation sent', de.via ? 'Via ' + de.via + (de.at ? ' · ' + de.at : '') : (de.who === 'org' ? 'Not needed: it’s yours' : 'Not sent yet')],
      ['claimed', 'Accepted', de.who === 'org' ? 'In your account' : 'Added to their Holafly account'],
      ['installed', 'Installed', 'On their phone. Not active until they connect.'],
      ['activated', 'Activated', 'Activated on a network in ' + (o.dest || {}).name],
      ['connected', 'Connected', 'Data connection reported'],
    ].filter(x2 => !(asIs && x2[0] === 'claimed'));
    // reached states are done; the next one is "now" (what we are waiting for); the rest are still to come
    v.faTl = STEPS.map(x2 => { const k = rank(x2[0]); const skip = de.who === 'org' && x2[0] === 'sent' && r0 >= rank('claimed'); const cls = (k <= r0 || skip) ? 'done' : (k === r0 + 1 ? 'now' : 'todo'); return { cls, icon: cls === 'done' ? 'check' : STATE[x2[0]].icon, title: x2[1], sub: cls !== 'todo' ? x2[2] : '' }; });
    const notMine = de.who !== 'org';
    v.faDCanSend = de.state === 'purchased' || de.state === 'assigned';
    v.faDCanResend = notMine && (de.state === 'sent' || de.state === 'claimed');
    v.faDCanReassign = notMine && (de.state === 'assigned' || de.state === 'sent');
    v.faDLocked = notMine && rank(de.state) >= rank('claimed');
    v.faDSend = () => set(self, { sheet: 'send', sendName: '', sendEmail: '', sendErr: '' });
    v.faDResend = () => flow.remind(self, de.id);
    v.faDCopy = () => { try { navigator.clipboard && navigator.clipboard.writeText('https://' + de.link).catch(() => {}); } catch (e) {} toast(self, 'Link copied', 'link'); log(self, 'fa_link_copied', { esim: de.id }); };
    v.faDReassign = () => { set(self, { esims: upd(fa, de.id, { who: '', state: 'purchased', via: '', at: '', reminders: 0, link: de.link.replace(/-\d+$/, '') + '-' + de.idx + 'b' }), hl: de.id }); log(self, 'fa_esim_reassigned', { esim: de.id }); toast(self, 'The old link no longer works. eSIM ' + de.idx + ' is available again.', 'link_off'); };
    v.faDGuide = () => { toast(self, 'Installation guide opened (simulated)', 'menu_book'); log(self, 'fa_install_guide_opened', { esim: de.id }); };
    v.faDSupport = () => { toast(self, 'Support chat is outside the prototype', 'support_agent'); log(self, 'fa_support_opened', { esim: de.id }); };
    // usage & controls: always with the traveler's consent; the organizer never sees browsing or messages
    const active = rank(de.state) >= rank('activated');
    v.faDUsageOn = active && (de.usage === 'shared' || de.who === 'org');
    v.faDUsageOff = !v.faDUsageOn;
    v.faDUsageText = !active ? 'Usage appears once this eSIM is activated.' : (de.usage === 'requested' ? 'Request sent. ' + dn + ' decides whether to share it.' : dn + ' keeps their usage private. You can ask them to share it.');
    v.faDUsageAsk = active && de.usage === 'private' && notMine;
    v.faDUsageRequest = () => { set(self, { esims: upd(fa, de.id, { usage: 'requested' }) }); log(self, 'fa_permission_requested', { esim: de.id, what: 'usage' }); toast(self, 'Simulated: request queued for ' + dn, 'lock_open'); };
    v.faDUsageVal = de.state === 'connected' ? '2.4 GB used · 4 of ' + (o.days || 7) + ' days' : '0.3 GB used · day 1 of ' + (o.days || 7);
    v.faDUsagePct = 'width:' + (de.state === 'connected' ? 57 : 8) + '%';
    const canCtl = de.who === 'org' || de.manage === 'granted';
    v.faDCtlNote = de.who === 'org' ? 'Settings for your own eSIM.' : (de.manage === 'granted' ? dn + ' allowed you to manage these settings. They can take it back at any time.' : (de.manage === 'requested' ? 'Waiting for ' + dn + ' to allow it.' : 'Only ' + dn + ' can change these unless they allow you to.'));
    v.faDCtlAsk = notMine && de.manage === 'none' && rank(de.state) >= rank('claimed');
    v.faDCtlRequest = () => { set(self, { esims: upd(fa, de.id, { manage: 'requested' }) }); log(self, 'fa_permission_requested', { esim: de.id, what: 'manage' }); toast(self, 'Simulated: request queued for ' + dn, 'lock_open'); };
    v.faDCtls = [['adblock', 'Ad blocker', 'block'], ['parental', 'Parental controls', 'family_restroom'], ['vloc', 'Virtual location', 'location_on']].map(c => ({ label: c[1], icon: c[2], cls: 'fa-sw' + (de.ctl[c[0]] ? ' on' : ''), disabled: !canCtl, on: !!de.ctl[c[0]], aria: c[1] + (de.ctl[c[0]] ? ' on' : ' off'),
      toggle: () => { if (!canCtl) return; const ctl = Object.assign({}, de.ctl, { [c[0]]: !de.ctl[c[0]] }); set(self, { esims: upd(get(self), de.id, { ctl }) }); log(self, 'fa_control_toggled', { esim: de.id, control: c[0], on: ctl[c[0]] }); } }));
    v.faDCtlDisabled = !canCtl;

    // ---------- recipient journey ----------
    v.faRx = { from: ORG.name, name: recip.name, ini: recip.ini, email: (recip.kind !== 'existing' && rx.email) ? rx.email : recip.email, existing: recip.kind === 'existing', isNew: recip.kind !== 'existing', dest: (o.dest || {}).name, days: self.daysText(o.days || 1), link: rxE.link, code: CODE };
    v.faRxOpenLink = () => { log(self, 'fa_invite_opened', { esim: rx.esim, persp }); if (offline) { go(self, { view: 'rx-error', rx: Object.assign({}, rx, { err: 'offline' }) }); return; } if (rx.link !== 'ok') { go(self, { view: 'rx-error', rx: Object.assign({}, rx, { err: rx.link }) }); return; } go(self, { view: 'rx-web' }); };
    v.faRxAppInstalled = rx.app; v.faRxAppMissing = !rx.app;
    v.faRxOpenApp = () => { if (offline) { go(self, { view: 'rx-error', rx: Object.assign({}, rx, { err: 'offline' }) }); return; } go(self, { view: 'rx-id', rx: Object.assign({}, rx, { err: '' }) }); };
    v.faRxGetApp = () => go(self, { view: 'rx-store' });
    v.faRxStoreGet = () => { set(self, { rx: Object.assign({}, rx, { app: true }) }); later(() => go(self, { view: 'rx-id' }), 900); toast(self, 'Simulated store: the app opens on your eSIM', 'download'); };
    v.faRxStoreLabel = android ? 'Install' : 'Get';
    v.faRxStoreName = android ? 'Google Play' : 'App Store';
    // identify
    v.faRxEmail = rx.email; v.faRxEmailCls = 'fa-field' + (rx.err === 'email' ? ' err' : '');
    v.faRxEmailErr = rx.err === 'email';
    v.faRxSetEmail = e => set(self, { rx: Object.assign({}, get(self).rx, { email: String(e.target.value).slice(0, 80), err: '' }) });
    v.faRxSendCode = () => { const em = (get(self).rx.email || '').trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { set(self, { rx: Object.assign({}, get(self).rx, { err: 'email' }) }); return; } go(self, { view: 'rx-code', rx: Object.assign({}, get(self).rx, { code: '', err: '', sentAt: Date.now() }) }); log(self, 'fa_recipient_code_sent', {}); };
    v.faRxContinueAs = () => { log(self, 'fa_recipient_signed_in', { existing: true }); if (asIs) v.faRxAccept(); else go(self, { view: 'rx-accept' }); };
    v.faRxOtherAccount = () => set(self, { persp: 'marta', rx: Object.assign({}, rx, { email: '' }) });
    // code
    const code = rx.code || '';
    v.faRxBoxes = [0, 1, 2, 3, 4, 5].map(i => ({ ch: code[i] || '', cls: code[i] ? 'f' : '' }));
    v.faRxCode = code;
    v.faRxCodeCls = 'fa-otp' + (rx.err === 'code' || rx.err === 'codeExpired' ? ' err' : '');
    v.faRxCodeErr = rx.err === 'code' ? 'That code doesn’t match. Check the latest email and try again.' : (rx.err === 'codeExpired' ? 'This code expired. We can send you a new one.' : '');
    v.faRxCodeHasErr = !!v.faRxCodeErr;
    v.faRxCodeExpired = rx.err === 'codeExpired';
    v.faRxSetCode = e => {
      const c = String(e.target.value).replace(/\D/g, '').slice(0, 6);
      set(self, { rx: Object.assign({}, get(self).rx, { code: c, err: get(self).rx.err === 'codeExpired' ? 'codeExpired' : '' }) });
      if (c.length === 6) later(() => flow.verify(self), 250);
    };
    // 18-nov (review comment) · As-Is: the code arrives as a phone notification and the keyboard offers it, like iOS/Android
    // one-time-code autofill. Digits pop in one by one. V1 keeps its own behaviour (the code arrives outside the phone).
    v.faOtpPlus = asIs && view === 'rx-code';
    if (v.faOtpPlus) {
      if (!flow._otpT && !rx.mail) flow._otpT = setTimeout(() => { flow._otpT = null; const f3 = get(self); if (f3.view === 'rx-code') set(self, { rx: Object.assign({}, f3.rx, { mail: true }) }); }, reduce() ? 100 : 1400);
      const done = code.length === 6;
      v.faOtpMailOn = !!rx.mail && !rx.mailGone && !done;
      v.faOtpKbOn = !done && rx.err !== 'codeExpired';
      v.faOtpSuggestOn = !!rx.mail && !done;
      v.faOtpApp = android ? 'Gmail' : 'Mail';
      v.faOtpMailIcon = android ? 'mail' : 'mail';
      v.faOtpSuggest = android ? CODE + ' · from Gmail' : 'From Mail';
      v.faOtpSuggestCode = CODE;
      v.faOtpKbCls = 'fa-kb' + (android ? ' and' : '');
      const typeDigits = (digits) => {
        if (flow._otpTyping) return; flow._otpTyping = true; let i = 0;
        const step = () => { const f4 = get(self); const cur = (f4.rx.code || ''); if (i >= digits.length || cur.length >= 6) { flow._otpTyping = false; if ((get(self).rx.code || '').length === 6) later(() => flow.verify(self), 450); return; }
          set(self, { rx: Object.assign({}, f4.rx, { code: cur + digits[i], err: '', mailGone: true }) }); i++; setTimeout(step, reduce() ? 0 : 110); };
        step();
      };
      v.faOtpFill = () => { log(self, 'fa_recipient_code_autofill', { asIs: true }); typeDigits(CODE.slice(code.length)); };
      v.faOtpMailTap = () => { log(self, 'fa_recipient_code_from_notification', { asIs: true }); typeDigits(CODE.slice(code.length)); };
      v.faOtpKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(k => ({ k, label: k === 'del' ? '' : k, icon: k === 'del' ? 'backspace' : '', cls: 'fa-kb-k' + (k === '' ? ' blank' : '') + (k === 'del' ? ' fn' : ''), isDel: k === 'del', isKey: k !== 'del',
        press: () => { if (!k) return; const f5 = get(self); const cur = f5.rx.code || ''; const nx = k === 'del' ? cur.slice(0, -1) : (cur + k).slice(0, 6); set(self, { rx: Object.assign({}, f5.rx, { code: nx, err: f5.rx.err === 'codeExpired' ? 'codeExpired' : '' }) }); if (nx.length === 6) later(() => flow.verify(self), 250); } }));
    } else if (flow._otpT && view !== 'rx-code') { clearTimeout(flow._otpT); flow._otpT = null; }
    if (asIs) v.faRxCodeCls += ' plus';
    v.faRxBoxes = v.faRxBoxes.map((b, i) => Object.assign({}, b, { cls: (b.cls || '') + (asIs && i === code.length ? ' cur' : '') }));
    v.faRxResend = () => { set(self, { rx: Object.assign({}, get(self).rx, { code: '', err: '' }) }); toast(self, 'Simulated: a new code is on its way. Demo code ' + CODE, 'mail'); log(self, 'fa_recipient_code_resent', {}); };
    // accept
    v.faRxAccept = () => {
      const f2 = get(self); const e = (f2.esims || []).find(x => x.id === f2.rx.esim);
      if (!e || rank(e.state) >= rank('claimed')) { go(self, { view: 'rx-error', rx: Object.assign({}, f2.rx, { err: 'claimed' }) }); return; }
      if (asIs && f2.rx.reusable) { // 18-nov · As-Is: the trip is added to the Holafly eSIM already on the phone
        log(self, 'fa_trip_added_to_reusable', { esim: e.id, asIs: true });
        go(self, { view: 'rx-done', esims: upd(f2, e.id, { state: 'installed', who: e.who && !String(e.who).startsWith('custom:') ? e.who : persp, delivered: true, opened: true }), hl: e.id, notifs: [{ text: nameOf(persp) + ' added the trip to their Holafly eSIM', icon: 'add_task' }].concat(f2.notifs || []).slice(0, 5) });
        return;
      }
      log(self, 'fa_invitation_accepted', { esim: e.id, existing: recip.kind === 'existing' });
      go(self, { view: 'rx-check', esims: upd(f2, e.id, { state: 'claimed', who: e.who && !String(e.who).startsWith('custom:') ? e.who : persp }), hl: e.id, notifs: [{ text: nameOf(persp) + (asIs ? ' added their eSIM' : ' accepted their eSIM'), icon: 'how_to_reg' }].concat(f2.notifs || []).slice(0, 5), rx: Object.assign({}, f2.rx, { compat: 'checking' }) });
      later(() => { const f3 = get(self); set(self, { rx: Object.assign({}, f3.rx, { compat: f3.rx.forceIncompat ? 'no' : 'ok' }) }); }, 1400);
    };
    flow._accept = v.faRxAccept;
    v.faRxDecline = () => { toast(self, 'Nothing changes. The link keeps working until you accept.', 'info'); go(self, { view: 'rx-web' }); };
    // compatibility
    v.faRxChecking = rx.compat === 'checking'; v.faRxCompatOk = rx.compat === 'ok'; v.faRxCompatNo = rx.compat === 'no';
    v.faRxDevice = android ? 'Pixel 8 · Android 15' : 'iPhone 15 · iOS 18';
    v.faRxToInstall = () => { log(self, 'fa_install_started', { esim: rx.esim }); go(self, { view: 'rx-install', sheet: 'install', rx: Object.assign({}, rx, { install: '' }) }); };
    v.faRxLater = () => { toast(self, 'Your eSIM stays in your account. Install it any time before you travel.', 'schedule'); go(self, { view: 'rx-resume' }); };
    // install (system sheet)
    v.faSheetInstall = fa.sheet === 'install';
    v.faIos = !android; v.faAndroid = android;
    v.faSysCls = 'fa-sheet sys' + (android ? ' android' : '');
    v.faInstalling = rx.install === 'busy'; v.faInstallIdle = !rx.install; v.faInstallFailed = rx.install === 'fail';
    v.faInstallGo = () => {
      set(self, { rx: Object.assign({}, get(self).rx, { install: 'busy' }) });
      later(() => {
        const f2 = get(self);
        if (f2.rx.fail || offline) { set(self, { rx: Object.assign({}, f2.rx, { install: 'fail', fail: false }) }); log(self, 'fa_install_failed', { esim: f2.rx.esim, offline }); return; }
        log(self, 'fa_install_completed', { esim: f2.rx.esim });
        go(self, { sheet: '', view: 'rx-done', esims: upd(f2, f2.rx.esim, { state: 'installed' }), hl: f2.rx.esim, notifs: [{ text: nameOf(persp) + ' installed their eSIM', icon: 'install_mobile' }].concat(f2.notifs || []).slice(0, 5), rx: Object.assign({}, f2.rx, { install: 'done' }) });
      }, 1800);
    };
    v.faInstallRetry = () => set(self, { rx: Object.assign({}, get(self).rx, { install: '' }) });
    v.faInstallLater = () => { go(self, { sheet: '', view: 'rx-resume', rx: Object.assign({}, get(self).rx, { install: '' }) }); log(self, 'fa_install_interrupted', {}); };
    v.faSheetClose = () => set(self, { sheet: '' });
    v.faSysName = 'Holafly · ' + ((o.dest || {}).name || '') + ' · ' + self.daysText(o.days || 1);
    // done (installed ≠ activated ≠ connected)
    const rxState = rxE.state;
    v.faRxInstalledOnly = rxState === 'installed'; v.faRxActivated = rxState === 'activated'; v.faRxConnected = rxState === 'connected';
    v.faRxDoneTitle = rxState === 'connected' ? 'You’re connected' : (rxState === 'activated' ? 'Your eSIM is active' : 'Your eSIM is installed');
    v.faRxDoneBody = rxState === 'connected' ? 'Data is working on your eSIM in ' + (o.dest || {}).name + '.' : (rxState === 'activated' ? 'It activated on a network in ' + (o.dest || {}).name + '. Turn on data roaming for this line if data doesn’t start.' : 'It activates when you arrive in ' + (o.dest || {}).name + ' and connect to a network. Nothing else to do now.');
    v.faRxArrive = () => { const f2 = get(self); set(self, { esims: upd(f2, f2.rx.esim, { state: 'activated' }), hl: f2.rx.esim, notifs: [{ text: nameOf(persp) + '’s eSIM activated in ' + (o.dest || {}).name, icon: 'check_circle' }].concat(f2.notifs || []).slice(0, 5) }); log(self, 'fa_esim_activated', { esim: f2.rx.esim, simulated: true }); };
    v.faRxConnect = () => { const f2 = get(self); set(self, { esims: upd(f2, f2.rx.esim, { state: 'connected' }), hl: f2.rx.esim }); log(self, 'fa_esim_connected', { esim: f2.rx.esim, simulated: true }); };
    v.faRxBackToOrg = () => flow.switchTo(self, 'org');
    // resume after interruption
    v.faRxResumeInstall = () => { log(self, 'fa_install_resumed', {}); go(self, { view: 'rx-install', sheet: 'install', rx: Object.assign({}, get(self).rx, { install: '', resumed: true }) }); };
    // errors (one template, specific content)
    const ERR = {
      expired: ['link_off', 'This link has expired', 'Links stay valid until the trip ends. Ask ' + ORG.name + ' to send a new one from their app.', 'Ask for a new link'],
      claimed: ['how_to_reg', asIs ? 'This eSIM is already in someone’s account' : 'This eSIM has already been accepted', 'Each eSIM can only be added to one account. If it was you, you’ll find it in My eSIMs. If not, ask ' + ORG.name + ' for another one.', 'Go to My eSIMs'],
      unavailable: ['sim_card_alert', 'This eSIM is no longer available', ORG.name + ' assigned it to someone else, so this link stopped working. Ask them for a new link.', 'Ask for a new link'],
      incompatible: ['phonelink_erase', 'This phone can’t use eSIMs', 'Your eSIM is safe in your account. Install it on a compatible phone, or ask ' + ORG.name + ' to send it to someone else.', 'See compatible phones'],
      offline: ['wifi_off', 'You’re offline', 'Connect to Wi-Fi or mobile data to open your eSIM. Nothing is lost.', 'Try again'],
    };
    const er = ERR[rx.err] || ERR.expired;
    v.faErr = { icon: er[0], title: er[1], body: er[2], cta: er[3] };
    v.faErrAct = () => {
      if (rx.err === 'offline') { if (offline) { toast(self, 'Still offline. Change the Lab connection to Online.', 'wifi_off'); return; } go(self, { view: 'rx-web', rx: Object.assign({}, rx, { err: '' }) }); return; }
      toast(self, 'Simulated: nothing was sent.', 'info'); log(self, 'fa_error_action', { err: rx.err });
    };
    v.faRxCompatAct = () => go(self, { view: 'rx-error', rx: Object.assign({}, rx, { err: 'incompatible' }) });

    // ================= V3 · product behaviour (13-nov). Later assignments win over the V2 handlers above. =================
    // No participant switcher, no forced states, no "Simulated:" messages inside the phone: those live in the Lab shell.
    flow._variant = variant;
    const sim = simOf(fa); const mine = flow.myEsim(fa) || rxE; const mySetup = setupOf(mine); const destName = (o.dest || {}).name || '';
    const meName = org ? ORG.name : nameOf(persp);
    v.faPerspOn = false;
    v.faV = Object.assign({}, v.faV, { rx_arrival: view === 'rx-arrival' });
    v.faPdpPriceNote = qn >= 2 ? 'The 2nd eSIM is ' + flow.pctAt(2) + '% off and every one after it ' + flow.pctAt(3) + '% off.' : 'Taxes included. Price for one eSIM for the whole trip.';
    // ---- sharing: a state only advances when the action really happened
    const markSent = (id, via, whoId, text, icon) => set(self, f => ({ sheet: '', sendErr: '', sendMinor: false, esims: upd(f, id, e => Object.assign({ state: 'sent', via, at: nowLabel(), who: whoId || e.who, delivered: false, opened: false, linkState: '' }, f.sendMinor ? { minor: true, manage: 'granted', ctl: Object.assign({}, e.ctl, flow._asIs ? { parental: true, adblock: true } : { parental: true }) } : {})), hl: id, feed: feedOf(f, text + (f.sendMinor ? ' Marked as under 18.' : ''), icon) }));
    v.faCopyFailed = fa.sendErr === 'copy';
    v.faEmailErr = fa.sendErr === 'copy' ? '' : fa.sendErr; v.faEmailFieldCls = 'fa-field' + (v.faEmailErr ? ' err' : '');
    const copied = () => { const nm = (get(self).sendName || '').trim(); markSent(target.id, 'link', target.who || (nm ? 'custom:' + nm : ''), 'The organizer copied the link for eSIM ' + target.idx + '.', 'link'); log(self, 'fa_share_channel', { channel: 'copy_link', esim: target.id }); toast(self, 'Link copied', 'link'); };
    v.faSendCopy = () => { if (!target) return; const fail = () => set(self, { sendErr: 'copy' }); try { const pr = navigator.clipboard && navigator.clipboard.writeText('https://' + target.link); if (pr && pr.then) pr.then(copied, fail); else fail(); } catch (e) { fail(); } };
    v.faCopyManual = () => { if (target) copied(); };
    v.faEmailSend = () => {
      const em = (get(self).sendEmail || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { set(self, { sendErr: 'Enter an email address like name@example.com' }); return; }
      const nm = (get(self).sendName || '').trim() || em.split('@')[0];
      markSent(target.id, 'email', target.who || 'custom:' + nm, 'The organizer emailed eSIM ' + target.idx + ' to ' + nm + '.', 'mail'); log(self, 'fa_share_channel', { channel: 'email', esim: target.id }); toast(self, 'Invitation sent to ' + nm, 'mail');
    };
    v.faOsApps = [['Messages', 'sms', '#34C759'], ['Telegram', 'send', '#2AABEE'], ['Mail', 'mail', '#1E88E5'], ['Signal', 'chat', '#3A76F0']].map(a => ({ label: a[0], icon: a[1], style: 'background:' + a[2] + ';color:#fff', pick: () => { const nm = (get(self).sendName || '').trim(); markSent(target.id, a[0], target.who || (nm ? 'custom:' + nm : ''), 'The organizer shared eSIM ' + target.idx + ' via ' + a[0] + '.', 'ios_share'); log(self, 'fa_share_channel', { channel: 'system_share:' + a[0], esim: target.id }); toast(self, 'Shared via ' + a[0], 'ios_share'); } }));
    // ---- WhatsApp: contact list → conversation with the draft in the composer → send → bubble with ticks. Delivery comes from outside.
    const waSentNow = !!target && target.via === 'WhatsApp' && rank(target.state) >= rank('sent') && (!fa.waTo || target.who === fa.waTo);
    const WA_LAST = { marta: ['See you at the airport ✈️', '09:12'], pablo: ['Perfect, thanks!', 'Yesterday'], ana: ['Photo', 'Monday'], leo: ['Ok 👍', 'Sunday'], chris: ['Sounds good!', 'Saturday'] };
    v.faWaCls = 'wa ' + (android ? 'and' : 'ios');
    v.faWaContacts = (flow._contacts || WA_CONTACTS).map(id => { const pp = PEOPLE[id]; return { name: pp.name, sub: WA_LAST[id][0], time: WA_LAST[id][1], ini: pp.ini, av: '--c:' + COLORS[id], pick: () => set(self, { waTo: id, waSent: false }) }; });
    v.faWaSent = waSentNow; v.faWaNotSent = !waSentNow;
    v.faWaDraft = waChat && !waSentNow;
    v.faWaTime = (target && target.at) || nowLabel();
    const ticks = !target ? 'sent' : (target.opened || rank(target.state) >= rank('claimed')) ? 'read' : target.delivered ? 'delivered' : 'sent';
    v.faWaTick = ticks === 'sent' ? 'done' : 'done_all'; v.faWaTickStyle = 'font-size:15px;vertical-align:-3px;margin-left:3px;color:' + (ticks === 'read' ? '#53BDEB' : '#8696A0');
    v.faWaStatus = ticks === 'read' ? 'online' : 'tap here for contact info';
    v.faWaSend = () => { if (!target || !fa.waTo) return; markSent(target.id, 'WhatsApp', fa.waTo, 'The organizer sent eSIM ' + target.idx + ' to ' + nameOf(fa.waTo) + ' on WhatsApp.', 'chat'); set(self, { waSent: true, sheet: '' }); log(self, 'fa_share_channel', { channel: 'whatsapp', esim: target.id }); };
    v.faWaBack = () => { if (fa.waTo && !waSentNow) { set(self, { waTo: '' }); return; } const b = fa.back || 'share'; go(self, { view: b === 'esim' ? 'manage' : b, back: b === 'share' ? 'success' : '', waTo: '', waSent: false }); if (waSentNow) toast(self, 'Invitation sent to ' + nameOf(target.who), 'chat'); };
    v.faWaBackLabel = waChat && waSentNow ? 'Holafly' : '';
    v.faWaHasBackLabel = !!v.faWaBackLabel && !android;
    // ---- reminders, permissions, admin, help: product confirmations
    flow.remind = function (self2, id, quiet) { const f2 = get(self2); const e = f2.esims.find(x => x.id === id); if (!e) return; set(self2, { esims: upd(f2, id, { reminders: (e.reminders || 0) + 1 }), hl: id, feed: feedOf(f2, 'The organizer sent a reminder to ' + holder(e) + '.', 'notifications_active') }); if (!quiet) { toast(self2, 'Reminder sent to ' + holder(e), 'notifications_active'); log(self2, 'fa_reminder_sent', { esim: id }); } };
    v.faRemindAll = () => { waiting.forEach(e => flow.remind(self, e.id, true)); toast(self, waiting.length > 1 ? 'Reminders sent to ' + waiting.length + ' travelers' : 'Reminder sent to ' + holder(waiting[0]), 'notifications_active'); log(self, 'fa_reminder_sent', { count: waiting.length, bulk: true }); };
    v.faAdminList = eligible.map(e => ({ name: nameOf(e.who), sub: 'Accepted their eSIM · has a Holafly account', ini: nameOf(e.who)[0], av: '--c:' + (COLORS[e.who] || '#6B6F76'), pick: () => { set(self, f => ({ adminTo: e.who, adminState: 'pending', sheet: '', feed: feedOf(f, 'The organizer asked ' + nameOf(e.who) + ' to manage the order.', 'swap_horiz') })); log(self, 'fa_admin_transfer_requested', { to: e.who }); toast(self, 'Request sent to ' + nameOf(e.who), 'swap_horiz'); } }));
    v.faDUsageText = !active ? 'Usage appears once this eSIM is activated.' : de.usage === 'requested' ? 'Request sent. ' + dn + ' decides whether to share it.' : de.usage === 'denied' ? dn + ' chose not to share their usage.' : dn + ' keeps their usage private. You can ask them to share it.';
    v.faDUsageRequest = () => { set(self, f => ({ esims: upd(f, de.id, { usage: 'requested' }), feed: feedOf(f, 'The organizer asked ' + dn + ' to share usage.', 'lock_open') })); log(self, 'fa_permission_requested', { esim: de.id, what: 'usage' }); toast(self, 'Request sent to ' + dn, 'lock_open'); };
    v.faDCtlNote = de.who === 'org' ? 'Settings for your own eSIM.' : de.manage === 'granted' ? dn + ' allowed you to manage these settings. They can take it back at any time.' : de.manage === 'requested' ? 'Waiting for ' + dn + ' to allow it.' : de.manage === 'denied' ? dn + ' prefers to manage these settings themselves.' : 'Only ' + dn + ' can change these unless they allow you to.';
    v.faDCtlRequest = () => { set(self, f => ({ esims: upd(f, de.id, { manage: 'requested' }), feed: feedOf(f, 'The organizer asked ' + dn + ' for access to settings.', 'lock_open') })); log(self, 'fa_permission_requested', { esim: de.id, what: 'manage' }); toast(self, 'Request sent to ' + dn, 'lock_open'); };
    v.faGuide = { model: android ? 'Pixel 9' : 'iPhone 15', platform: android ? 'android' : 'ios', dest: destName };
    v.faSheetGuide = fa.sheet === 'guide';
    v.faDGuide = () => { set(self, { sheet: 'guide' }); log(self, 'fa_install_guide_opened', { esim: de.id }); };
    v.faGuideFor = de.who === 'org' ? 'your phone' : dn + '’s phone';
    v.faGuideCanSend = de.who !== 'org' && !!de.who;
    v.faGuideSend = () => { set(self, f => ({ sheet: '', feed: feedOf(f, 'The organizer sent the setup guide to ' + dn + '.', 'menu_book') })); toast(self, 'Guide sent to ' + dn, 'menu_book'); };
    const toSupport = () => { log(self, 'fa_support_opened', {}); const from = self.state.screen; self.go('support'); set(self, { open: false, sheet: '', resume: from }); };
    v.faDSupport = toSupport; v.faRxHelp = toSupport;
    // the organizer installs their own eSIM through the same journey as everyone else
    v.faRows = v.faRows.map(r => { const e = esimOf(fa, r.id); return e && e.who === 'org' ? Object.assign({}, r, { installMine: () => { log(self, 'fa_install_started', { esim: e.id, who: 'org' }); go(self, { view: 'rx-check', back: '', rx: Object.assign(flow.rxDefault(), { esim: e.id, compat: 'checking' }) }); later(() => set(self, f => ({ rx: Object.assign({}, f.rx, { compat: 'ok' }) })), 1200); } }) : r; });
    // ---- recipient: link, store, code
    v.faRxOpenLink = () => {
      log(self, 'fa_invite_opened', { esim: mine.id, persp });
      const err = offline ? 'offline' : (mine.linkState || (rx.link !== 'ok' ? rx.link : ''));
      if (err) { go(self, { view: 'rx-error', rx: Object.assign({}, rx, { err }) }); return; }
      go(self, { view: 'rx-web', esims: upd(fa, mine.id, { opened: true, delivered: true }), feed: feedOf(fa, meName + ' opened the invitation.', 'drafts') });
    };
    v.faRxStoreBusy = rx.store === 'busy'; v.faRxStoreIdle = !v.faRxStoreBusy;
    v.faRxStoreGet = () => { set(self, { rx: Object.assign({}, rx, { store: 'busy' }) }); later(() => go(self, f => ({ view: 'rx-id', rx: Object.assign({}, f.rx, { app: true, store: '' }), feed: feedOf(f, meName + ' installed the Holafly app.', 'download') })), 1500); };
    v.faRxResend = () => { set(self, { rx: Object.assign({}, get(self).rx, { code: '', err: '' }) }); toast(self, 'A new code is on its way', 'mail'); log(self, 'fa_recipient_code_resent', {}); };
    v.faRxIsOrg = org; v.faRxIsRecipient = !org;
    v.faRx = Object.assign({}, v.faRx, { name: meName });
    // ---- install: the system decides; a failure is recoverable and happens once
    v.faSheetWays = fa.sheet === 'ways';
    v.faWaysOpen = () => set(self, { sheet: 'ways' });
    v.faWaysCode = 'LPA:1$rsp.holafly.com$' + mine.link.split('/').pop().toUpperCase();
    v.faWaysCopy = () => { try { navigator.clipboard && navigator.clipboard.writeText(v.faWaysCode).catch(() => {}); } catch (e) {} toast(self, 'Code copied', 'content_copy'); };
    v.faInstallGo = () => {
      set(self, { rx: Object.assign({}, get(self).rx, { install: 'busy' }) });
      later(() => {
        const f2 = get(self); const sm = simOf(f2); const e = flow.myEsim(f2) || esimOf(f2, f2.rx.esim); if (!e) return;
        if (sm.installOutcome === 'fail' || f2.rx.fail || (self.state.labConn || 'online') === 'offline') { set(self, { rx: Object.assign({}, f2.rx, { install: 'fail', fail: false }), sim: Object.assign(sm, { installOutcome: 'ok' }), feed: feedOf(f2, 'Installation failed on ' + poss(e) + ' phone. A retry will work.', 'report') }); log(self, 'fa_install_failed', { esim: e.id }); return; }
        if (e.state !== 'claimed') { set(self, { sheet: '' }); return; }
        log(self, 'fa_install_completed', { esim: e.id });
        go(self, { sheet: '', view: 'rx-done', esims: upd(f2, e.id, { state: 'installed' }), hl: e.id, notifs: e.who === 'org' ? f2.notifs : [{ text: holder(e) + ' installed their eSIM', icon: 'install_mobile' }].concat(f2.notifs || []).slice(0, 5), feed: feedOf(f2, 'Installation completed on ' + poss(e) + ' phone.', 'install_mobile'), rx: Object.assign({}, f2.rx, { install: 'done' }) });
      }, 1800);
    };
    // ---- installed (before travel) and connected
    const mst = mine.state;
    v.faRxConnected = mst === 'connected'; v.faRxInstalledOnly = mst !== 'connected'; v.faRxActivated = false;
    v.faRxDoneTitle = mst === 'connected' ? 'You’re connected' : 'Your eSIM is installed';
    v.faRxDoneBody = mst === 'connected' ? 'Data is working on your Holafly eSIM in ' + destName + '.' : 'Nothing else to do until you land. In ' + destName + ', two quick settings switch it on.';
    v.faRxDoneIcon = mst === 'connected' ? 'signal_cellular_alt' : 'install_mobile';
    v.faRxBackToOrg = () => go(self, { view: 'manage', sheet: '', back: '' });
    // ---- arrival setup: the app reads the phone's settings; it never claims a connection it has not seen
    const step = (done, label, sub) => ({ cls: 'fa-arr-i' + (done ? ' done' : ''), icon: done ? 'check_circle' : 'radio_button_unchecked', label, sub });
    v.faArr = {
      title: mine.issue === 'no-connection' ? 'No connection yet' : (mySetup.line && mySetup.roam) ? 'Almost there' : 'Welcome to ' + destName,
      body: mine.issue === 'no-connection' ? 'Your settings look right, but the network isn’t responding. These usually fix it.' : (mySetup.line && mySetup.roam) ? 'Your settings are right. We’re waiting for the local network.' : 'Two settings on your phone switch your eSIM on. Follow the guide, then come back.',
      steps: [step(mySetup.line, 'Holafly is your mobile data line', android ? 'Settings › Network & internet › SIMs › Mobile data' : 'Settings › Cellular › Cellular Data'), step(mySetup.roam, 'Data roaming is on for Holafly', android ? 'Settings › Network & internet › SIMs › Holafly › Roaming' : 'Settings › Cellular › Holafly › Data Roaming'), step(mst === 'connected', 'Connection confirmed', mst === 'activated' ? 'Activated on a local network. Waiting for data.' : 'We confirm it as soon as data flows')],
      busy: fa.arrCheck === 'busy', idle: fa.arrCheck !== 'busy', msg: fa.arrMsg || '', hasMsg: !!fa.arrMsg, issue: mine.issue === 'no-connection', guide: mine.issue !== 'no-connection',
      fixes: ['Turn Airplane mode on, wait 10 seconds, turn it off', 'Check that Data roaming is on for the Holafly line', 'Restart your phone'],
    };
    v.faArrCheck = () => { set(self, { arrCheck: 'busy', arrMsg: '' }); log(self, 'fa_connection_checked', {}); later(() => { const f2 = get(self); const e = flow.myEsim(f2) || {}; const su = setupOf(e); if (e.state === 'connected') { go(self, { arrCheck: '', arrMsg: '', view: 'rx-done' }); return; } set(self, { arrCheck: '', arrMsg: !su.line ? 'Holafly isn’t your mobile data line yet.' : !su.roam ? 'Data roaming is still off for Holafly.' : e.issue === 'no-connection' ? 'Still no network. Try the steps above.' : 'Settings look right. Waiting for the network.' }); }, 1100); };
    // ---- errors: what the person can really do next
    v.faErrAct = () => {
      log(self, 'fa_error_action', { err: rx.err });
      if (rx.err === 'offline') { if ((self.state.labConn || 'online') === 'offline') { toast(self, 'Still offline. Check your Wi-Fi or mobile data.', 'wifi_off'); return; } go(self, { view: 'rx-msg', rx: Object.assign({}, rx, { err: '' }) }); return; }
      if (rx.err === 'incompatible') { toSupport(); return; }
      if (rx.err === 'claimed') { go(self, { open: false, sheet: '' }); return; }
      set(self, f => ({ feed: feedOf(f, meName + ' asked ' + ORG.name + ' for a new link.', 'forward_to_inbox') })); toast(self, 'Request sent to ' + ORG.name, 'forward_to_inbox');
    };
    // ================= V4 · visual system values (14-nov) =================
    // ---- one truth with the app: the buyer's own eSIM ↔ the app's order (Home card, Purchases, My eSIMs)
    if (fa.order && fa.order.id && (s.orders || []).some(x => x.id === fa.order.id) && !flow._syncBusy) {
      const own = (fa.esims || []).find(e => e.who === 'org');
      const appInst = (s.ezInstalled || []).indexOf(fa.order.id) !== -1;
      if (own && rank(own.state) >= rank('installed') && !appInst) { flow._syncBusy = true; setTimeout(() => { flow._syncBusy = false; self.setState(x => ({ ezInstalled: (x.ezInstalled || []).concat([fa.order.id]) })); }, 0); }
      else if (own && own.state === 'claimed' && appInst) { flow._syncBusy = true; setTimeout(() => { flow._syncBusy = false; set(self, f => ({ esims: upd(f, own.id, { state: 'installed' }), feed: feedOf(f, 'Lucas installed their eSIM from Purchases.', 'install_mobile') })); }, 0); }
    }
    // ---- manage: hero, ring, travelers with a 5-step track
    const STEPS5 = asIs ? [['sent', 'Invited'], ['installed', 'Installed'], ['activated', 'Active'], ['connected', 'Online']] : [['sent', 'Invited'], ['claimed', 'Accepted'], ['installed', 'Installed'], ['activated', 'Active'], ['connected', 'Online']];
    const C = 2 * Math.PI * 38;
    const pctInst = st.total ? st.installed / st.total : 0;
    v.fm = {
      title: destName + ' trip', sub: self.daysText(o.days || 1) + ' · ' + (fa.esims || []).length + ' eSIMs · Order ' + o.id,
      ring: 'stroke-dasharray:' + (C * pctInst).toFixed(1) + ' ' + C.toFixed(1), n: st.installed, of: st.total,
      ringLabel: st.installed === st.total ? 'All set' : 'installed',
      chips: [
        { n: st.total - st.free, label: 'Sent', cls: 'fm-chip' },
        { n: (fa.esims || []).filter(e => e.state === 'sent' || (e.state === 'claimed' && e.who !== 'org')).length, label: 'Waiting', cls: 'fm-chip wait' },
        { n: st.free, label: 'To share', cls: 'fm-chip' + (st.free ? ' free' : '') },
      ],
      headline: st.connected === st.total ? 'Everyone is online' : st.installed === st.total ? 'Everyone is installed' : st.free ? (st.free === 1 ? '1 eSIM still to share' : st.free + ' eSIMs still to share') : waiting.length ? (waiting.length === 1 ? '1 traveler still to install' : waiting.length + ' travelers still to install') : 'On track',
    };
    v.faRows = v.faRows.map((r, i) => {
      const e = esimOf(fa, r.id); if (!e) return r;
      const k = rank(e.state);
      const track = STEPS5.map(([stt, lab]) => { const kk = rank(stt); const skip = e.who === 'org' && stt === 'sent'; return { cls: 'fm-dot' + ((kk <= k || skip) ? ' on' : '') + (kk === k + 1 ? ' next' : ''), label: lab }; });
      const col = e.who === 'org' ? 'var(--color-magenta-400,#EA4C61)' : (COLORS[e.who] || (e.who ? '#6B6F76' : '#9DB8D8'));
      return Object.assign({}, r, { track, minor: !!e.minor, cardStyle: '--c:' + col + ';--i:' + i, step: STATE[e.state].short, stepCls: 'fm-pill ' + STATE[e.state].tone });
    });
    // ---- eSIM detail: hero card, the one next step, quick actions, usage, settings
    const nextOf = {
      purchased: ['send', 'Send this eSIM', 'Share a link on WhatsApp, by email or any app. The first person to ' + (asIs ? 'open' : 'accept') + ' it gets it.', 'Send', 'faDSend'],
      assigned: ['send', 'Send this eSIM', 'Share the link so ' + dn + ' can add it to their phone.', 'Send', 'faDSend'],
      sent: ['schedule', 'Waiting for ' + dn, de.delivered ? 'The invitation was delivered. ' + dn + (asIs ? ' just needs to open it and install.' : ' just needs to open it and accept.') : 'The invitation is on its way.', 'Remind', 'faDResend'],
      claimed: de.who === 'org' ? ['install_mobile', 'Install on your phone', 'It takes about a minute on Wi-Fi.', 'Install', 'faDInstallMine'] : ['install_mobile', dn + (asIs ? ' opened the link' : ' accepted'), 'Next, ' + dn + ' installs it on their phone. You can send them the setup guide.', 'Send guide', 'faDGuide'],
      installed: ['flight_land', 'Activates on arrival', (de.who === 'org' ? 'Your eSIM' : dn + '’s eSIM') + ' is installed. In ' + destName + ', two quick settings switch it on.', 'How it works', 'faDGuide'],
      activated: ['cell_tower', 'Active, waiting for data', 'It joined a local network. Data starts in a moment.', '', ''],
      connected: ['signal_cellular_alt', 'Online in ' + destName, 'Data is working on this eSIM.', '', ''],
    }[de.state];
    const heroCol = de.who === 'org' ? 'var(--color-magenta-400,#EA4C61)' : (COLORS[de.who] || (de.who ? '#6B6F76' : '#7DB9E8'));
    v.fd = {
      heroStyle: '--c:' + heroCol, eyebrow: 'eSIM ' + de.idx + ' of ' + (fa.esims || []).length, name: de.who === 'org' ? 'Your eSIM' : (de.who ? dn : 'Not assigned yet'),
      plan: destName + ' · ' + self.daysText(o.days || 1) + ' · Unlimited data', ini: de.who ? (de.who === 'org' ? 'You' : dn[0]) : String(de.idx),
      pill: STATE[de.state].short, pillIcon: STATE[de.state].icon, minor: !!de.minor,
      track: STEPS5.map(([stt, lab]) => { const kk = rank(stt); const skip = de.who === 'org' && stt === 'sent'; return { cls: 'fd-t' + ((kk <= r0 || skip) ? ' on' : '') + (kk === r0 + 1 ? ' next' : ''), label: lab }; }),
      nIcon: nextOf[0], nTitle: nextOf[1], nBody: nextOf[2], nCta: nextOf[3], hasCta: !!nextOf[3],
    };
    v.faDNext = () => { const h = v[nextOf[4]]; if (typeof h === 'function') h(); };
    v.faDInstallMine = () => { const r = v.faRows.find(x => x.id === de.id); if (r && r.installMine) r.installMine(); };
    const tiles = [];
    tiles.push({ icon: 'menu_book', label: 'Setup guide', act: v.faDGuide });
    if (v.faDCanResend) tiles.push({ icon: 'notifications', label: 'Remind', act: v.faDResend }, { icon: 'link', label: 'Copy link', act: v.faDCopy });
    if (v.faDCanReassign) tiles.push({ icon: 'swap_horiz', label: 'Reassign', act: v.faDReassign });
    tiles.push({ icon: 'support_agent', label: 'Support', act: v.faDSupport });
    v.fdTiles = tiles.slice(0, 4).map(t => ({ icon: t.icon, label: t.label, act: t.act, test: 'd-' + t.label.toLowerCase().replace(/\s+/g, '-') }));
    const CTLD = { adblock: 'Blocks ads in apps and websites', parental: 'Filters content not suitable for kids', vloc: 'Browse as if you were at home' };
    v.faDCtls = v.faDCtls.map((c, i) => Object.assign({}, c, { desc: CTLD[['adblock', 'parental', 'vloc'][i]] }));
    v.fdUsageGb = de.state === 'connected' ? '2.4' : '0.3'; v.fdUsageDay = de.state === 'connected' ? 'Day 4 of ' + (o.days || 7) : 'Day 1 of ' + (o.days || 7);
    v.fdUsageRing = 'stroke-dasharray:' + (C * (de.state === 'connected' ? .57 : .08)).toFixed(1) + ' ' + C.toFixed(1);
    v.fdMinorNote = de.minor ? (dn + ' is under 18. As their guardian you manage these settings; ' + dn + ' still installs and uses the eSIM on their own phone.') : '';
    v.fdHasMinorNote = !!de.minor;
    // ---- invite: who it is for, and whether they are under 18
    v.faSendMinor = !!fa.sendMinor; v.faSendMinorCls = 'fa-sw' + (fa.sendMinor ? ' on' : '');
    v.faSendToggleMinor = () => set(self, { sendMinor: !get(self).sendMinor });
    v.faSendMinorText = fa.sendMinor ? 'You’ll manage their settings: parental controls start on. They install and use it on their own phone.' : 'Turn on if this traveler is under 18. You’ll be able to manage their settings.';
    // ---- home: order card with faces and progress; animated offer
    // ---- Payment in validation (14-nov): with 2+ eSIMs the screen holds long enough to read, and shows what is happening.
    // Production's own timing (1.8 s) still runs after the hold; nothing is charged.
    const multi = (s.esims || 1) >= 2;
    if (multi && base && Array.isArray(base.payMethods)) {
      v.payMethods = base.payMethods.map(m => Object.assign({}, m, { choose: () => {
        if (!s.agree || flow._payHold || (s.payOutcome || 'success') !== 'success') return m.choose();
        flow._payHold = true; self.setState({ showPayMethods: false }); set(self, { payStep: 1 }); self.go('processing');
        later(() => set(self, { payStep: 2 }), 1300);
        later(() => { set(self, { payStep: 3 }); flow._payHold = false; m.choose(); }, 2600);
      } }));
    }
    v.faPayOn = s.screen === 'processing' && multi && (s.payOutcome || 'success') === 'success';
    { const k = fa.payStep || 3; const n = s.esims || 1;
      v.faPaySteps = [['Validating your payment', 'credit_card'], ['Creating your ' + n + ' eSIMs', 'sim_card'], ['Getting them ready to share', 'ios_share']]
        .map((x, i) => ({ label: x[0], icon: i + 1 < k ? 'check' : x[1], cls: 'fps-s' + (i + 1 < k ? ' done' : (i + 1 === k ? ' on' : '')), style: '--i:' + i })); }
    // ---- Purchases (14-nov): a family order lists EVERY eSIM it holds, not just the buyer's
    if (fa.order && base && Array.isArray(base.purchases)) {
      const oid = fa.order.id; const n = (fa.esims || []).length;
      const openW = (patch) => () => { log(self, 'fa_purchases_open', patch); go(self, Object.assign({ open: true, sheet: '' }, patch)); };
      v.faPuRows = (v.faRows || []).map(r => { const e = esimOf(fa, r.id) || {}; const mine = e.who === 'org'; return Object.assign({}, r, { open: openW({ view: 'esim', sheetFor: r.id, back: 'manage' }), act: mine && rank(e.state) < rank('installed') ? 'install' : (!e.who ? 'share' : ''), mine }); });
      v.faPuMine = (v.faPuRows.find(r => r.mine) || {}).act === 'install';
      v.faPuManage = openW({ view: 'manage' });
      v.faPuHead = n + ' eSIMs in this order';
      v.faPuSub = st.installed === st.total ? 'All installed' : st.installed + ' of ' + st.total + ' installed';
      v.faPuBar = 'transform:scaleX(' + (st.total ? st.installed / st.total : 0).toFixed(3) + ')';
      // A deep-linked scenario seals the order without the app's checkout: give it the same card the checkout would.
      const d = fa.order.dest || {};
      const own = v.faPuRows.find(r => r.mine);
      const synth = { oid, bg: d.bg, src: d.flag, name: d.name, isRegion: d.isRegion, isCountry: d.isCountry, region: d.region, installed: false, pending: false,
        refresh: () => toast(self, 'eSIM status updated', 'sync'), install: own && own.installMine ? own.installMine : v.faPuManage, tips: () => {} };
      const basePu = base.purchases.some(pu => pu.oid === oid) ? base.purchases : [synth].concat(base.purchases);
      v.purchases = basePu.map(pu => pu.oid !== oid ? pu : Object.assign({}, pu, {
        fa: true, name: (pu.name || '') , sub: self.daysText(fa.order.days || 1) + ' · ' + n + ' eSIMs · Unlimited data',
        tagLabel: st.installed === st.total ? 'All ' + n + ' eSIMs installed' : st.installed + ' of ' + n + ' eSIMs installed',
        tagTone: st.installed === st.total ? 'success' : 'warning', tagIcon: st.installed === st.total ? 'check_circle' : 'group',
        open: v.faPuManage, pending: false, showRoaming: false,
      }));
    }
    v.faHomeBar = 'transform:scaleX(' + (st.total ? st.installed / st.total : 0).toFixed(3) + ')';
    v.faHomeFaces = (fa.esims || []).slice(0, 5).map((e, i) => ({ ini: e.who ? (e.who === 'org' ? 'Y' : nameOf(e.who)[0]) : '+', style: '--c:' + (e.who === 'org' ? 'var(--color-magenta-400,#EA4C61)' : (COLORS[e.who] || (e.who ? '#6B6F76' : '#B9C7D8'))) + ';--i:' + i, cls: 'fh-face' + (rank(e.state) >= rank('installed') ? ' ok' : '') }));
    const rxCol = org ? 'var(--color-magenta-400,#EA4C61)' : (COLORS[persp] || '#2B4FA8');
    v.faRxCard = { style: '--c:' + rxCol, from: org ? 'Your eSIM' : 'From ' + ORG.name, ini: meName[0], dest: destName, plan: self.daysText(o.days || 1) + ' · Unlimited data', pill: STATE[mine.state].short, icon: STATE[mine.state].icon };
    v.faO = Object.assign({}, v.faO, { total: price(o.total), before: price(o.before), off: price(o.off) });
    v.faOfferKicker = brand ? 'Hola Family' : 'Traveling together';
    v.faOfferCopy = 'Your 2nd eSIM is ' + flow.pctAt(2) + '% off. One purchase, an eSIM for everyone.';
    v.faRx = Object.assign({}, v.faRx, { privacy: mine.minor ? ORG.name + ' manages this eSIM as your guardian: settings like parental controls. Your messages and browsing stay private.' : ORG.name + ' will see whether your eSIM is installed and active. Never your usage, browsing or location.' });
    // Home carousel: our slide comes first; the carousel moves on by itself and stops as soon as the person touches it
    if (v.faHomeOffer && !flow._auto) {
      flow._auto = setInterval(() => {
        const slide = document.querySelector('[data-lab="FA-01-home-offer"]'); if (!slide) { clearInterval(flow._auto); flow._auto = null; return; }
        const sc = slide.parentElement; if (!sc || sc.__faHold || reduce() || document.hidden) return;
        if (!sc.__faWired) { sc.__faWired = true; ['pointerdown', 'wheel', 'touchstart', 'focusin'].forEach(ev => sc.addEventListener(ev, () => { sc.__faHold = true; }, { passive: true })); }
        const w = sc.clientWidth; const n = Math.round(sc.scrollWidth / Math.max(1, w)); const i = Math.round(sc.scrollLeft / Math.max(1, w));
        sc.scrollTo({ left: ((i + 1) % Math.max(1, n)) * w, behavior: 'smooth' });
      }, 5200);
    } else if (!v.faHomeOffer && flow._auto) { clearInterval(flow._auto); flow._auto = null; }
    flow.emit(self);

    // ---------- modal behaviour: while the workspace is open the app behind it is inert (keyboard and screen readers stay
    // inside); focus moves in once when it opens. Released as soon as it closes.
    const wsOpen = v.faOpen; const wsIsPdp = false; // the PDP layer never makes the app inert: its calendar, currency and coverage sheets live there
    setTimeout(() => {
      const ws = document.querySelector('[data-lab="FA-01-workspace"]') || document.querySelector('[data-lab="FA-01-pdp"]');
      document.querySelectorAll('[data-fa-inert]').forEach(el => { if (!ws || !el.contains(ws)) { el.inert = false; el.removeAttribute('data-fa-inert'); } });
      if (!ws || !wsOpen) { flow._wsFocused = false; return; }
      let node = ws;
      while (node.parentElement && node !== document.body && !node.hasAttribute('data-phone')) {
        for (const sib of node.parentElement.children) if (sib !== node && !sib.inert && !/^(STYLE|SCRIPT|LINK)$/.test(sib.tagName)) { sib.inert = true; sib.setAttribute('data-fa-inert', ''); }
        node = node.parentElement;
      }
      if (!flow._wsFocused && !wsIsPdp) { flow._wsFocused = true; try { ws.setAttribute('tabindex', '-1'); ws.focus({ preventScroll: true }); } catch (e) {} }
    }, 0);

    // ---------- toast ----------
    v.faToast = fa.toast || ''; v.faHasToast = !!fa.toast; v.faToastIcon = fa.toastIcon || 'check_circle';
    v.faSheetPersp = fa.sheet === 'persp';
    v.faAnySheet = !!fa.sheet && fa.sheet !== 'install';
    v.faDim = () => set(self, { sheet: '' });
    // ---- 18-nov · FA-02 As-Is profile (daily 18-nov): equal adult admins (no transfer, no "ask to manage"), usage private,
    // under-18 protections on automatically. V1 (FA-01 on its own) never reaches this block.
    if (asIs) {
      // Group admins, like a WhatsApp group (option A, 18-nov): the buyer is always an admin; any admin can make another
      // adult who opened their link an admin, or dismiss them. Under-18 travelers can't be admins.
      const admins = (fa.admins && fa.admins.length ? fa.admins : ['org']).filter(w => w === 'org' || (fa.esims || []).some(e => e.who === w && !e.minor));
      const members = (fa.esims || []).filter(e => e.who && e.who !== 'org' && rank(e.state) >= rank('claimed'));
      const setAdmins = (list, who, on) => { set(self, f => ({ admins: list, notifs: [{ text: nameOf(who) + (on ? ' is now a group admin' : ' is no longer a group admin'), icon: on ? 'shield_person' : 'remove_moderator' }].concat(f.notifs || []).slice(0, 5) })); log(self, on ? 'fa_admin_granted' : 'fa_admin_dismissed', { who, asIs: true }); toast(self, on ? nameOf(who) + ' can now manage the group' : nameOf(who) + ' is no longer an admin', on ? 'shield_person' : 'remove_moderator'); };
      v.faOrderCardOn = true; v.faOrderH = 'Who manages the group';
      v.faGaOn = false;
      v.faGaRows = [{ who: 'org', e: { who: 'org' } }].concat(members.map(e => ({ who: e.who, e }))).map(({ who, e }) => {
        const isAdm = admins.includes(who); const minor = !!e.minor; const nm = who === 'org' ? 'You' : nameOf(who);
        return { name: nm, ini: who === 'org' ? 'You' : nm[0], av: '--c:' + (who === 'org' ? 'var(--color-magenta-400,#EA4C61)' : (COLORS[who] || '#6B6F76')),
          sub: who === 'org' ? 'Bought the trip · always an admin' : minor ? 'Under 18 · can’t be an admin' : isAdm ? 'Can share, remind and change settings' : 'Sees only their own eSIM',
          tagOn: isAdm, canMake: !isAdm && !minor && who !== 'org', canDismiss: isAdm && who !== 'org',
          make: () => setAdmins(admins.concat(who), who, true), dismiss: () => setAdmins(admins.filter(w => w !== who), who, false) };
      });
      v.faGaNote = members.length ? 'Admins can share eSIMs, send reminders and change settings, like in a WhatsApp group. Everyone’s data usage stays private.' : 'Travelers appear here once they open their link. Then you can make them admins.';
      v.faAdminPending = false; v.faAdminIdle = false;
      v.faAdminName = admins.map(w => w === 'org' ? 'You' : nameOf(w)).join(', ').replace(/, ([^,]*)$/, ' and $1');
      v.faAdminSub = 'Open a traveler to make them an admin, like in a WhatsApp group.';
      const dA = (fa.esims || []).find(e => e.id === fa.sheetFor);
      v.faDAdminOn = !!dA && !!dA.who && dA.who !== 'org';
      if (v.faDAdminOn) {
        const isAdm = admins.includes(dA.who); const can = !dA.minor && rank(dA.state) >= rank('claimed'); const dn2 = nameOf(dA.who);
        v.faDAdminCls = 'fa-sw' + (isAdm ? ' on' : ''); v.faDAdminChecked = isAdm; v.faDAdminDisabled = !can;
        v.faDAdminAria = 'Group admin: ' + (isAdm ? 'on' : 'off');
        v.faDAdminDesc = dA.minor ? 'Travelers under 18 can’t be admins.' : !can ? dn2 + ' can become an admin after opening their link.' : isAdm ? dn2 + ' can share eSIMs, send reminders and change settings.' : 'Let ' + dn2 + ' share eSIMs, send reminders and change settings, like you.';
        v.faDAdminToggle = () => { if (!can) return; const cur = (get(self).admins && get(self).admins.length ? get(self).admins : ['org']); if (dA.adminReq) set(self, f => ({ esims: upd(f, dA.id, { adminReq: '' }) })); setAdmins(isAdm ? cur.filter(w => w !== dA.who) : cur.concat(dA.who), dA.who, !isAdm); };
      }
      const dE = (fa.esims || []).find(e => e.id === fa.sheetFor);
      if (dE) {
        const dN = nameOf(dE.who) || 'This traveler';
        const mine = dE.who === 'org';
        v.faDCtlAsk = false; v.faDUsageAsk = false; v.faDCtlDisabled = false;
        v.faDCtlNote = mine ? 'Settings for your own eSIM.' : dE.minor ? 'Under 18: parental controls and web protection are on. Any admin can change them.' : 'Any admin in the group can manage these settings.';
        if (!mine && dE.usage !== 'shared') v.faDUsageText = rank(dE.state) >= rank('activated') ? dN + '’s data usage stays private.' : 'Usage appears once this eSIM is activated.';
        v.faDCtls = (v.faDCtls || []).map((c, i) => { const k = ['adblock', 'parental', 'vloc'][i]; return Object.assign({}, c, k === 'adblock' ? { label: 'Web protection', icon: 'shield' } : {}, { disabled: false, toggle: () => { const cur = (get(self).esims || []).find(e => e.id === dE.id); if (!cur) return; const ctl = Object.assign({}, cur.ctl, { [k]: !cur.ctl[k] }); set(self, { esims: upd(get(self), dE.id, { ctl }) }); log(self, 'fa_control_toggled', { esim: dE.id, control: k, on: ctl[k], asIs: true }); } }); });
      }

      // ---- 18-nov (review comment) · the invited traveler's own Home and, for admins, the group's Manage
      const meP = fa.persp || 'org';
      v.faV = Object.assign({}, v.faV, { rx_home: view === 'rx-home' });
      v.faRxHomeGoOn = meP !== 'org';
      v.faRxHomeGo = () => { log(self, 'fa_recipient_home_opened', { asIs: true }); go(self, { view: 'rx-home', back: '', sheet: '' }); };
      if (meP !== 'org') {
        const myE = (fa.esims || []).find(e => e.who === meP) || rxE;
        const isAdmP = admins.includes(meP);
        const stM = myE ? myE.state : 'sent';
        const destN = (o.dest || {}).name || '';
        const ORGN = ORG.name;
        v.faRh = {
          name: (PEOPLE[meP] || {}).name || nameOf(meP), from: 'Shared by ' + ORGN, title: 'Your ' + destN + ' eSIM',
          pill: STATE[stM] ? STATE[stM].short : '', pillIcon: STATE[stM] ? STATE[stM].icon : 'sim_card',
          line: stM === 'connected' ? 'Online in ' + destN + '. Data is working.' : stM === 'activated' ? 'Active in ' + destN + '. Data starts in a moment.' : stM === 'installed' ? 'Installed. It switches on when you land in ' + destN + '.' : 'In your account. Install it before you travel.',
          track: ['sent', 'installed', 'activated', 'connected'].map(k => ({ cls: 'fm-dot' + (rank(stM) >= rank(k) ? ' on' : '') })),
          cardStyle: '--c:' + (COLORS[meP] || '#2B4FA8'),
          group: destN + ' trip group', groupSub: (fa.esims || []).length + ' travelers · ' + st.installed + ' of ' + st.total + ' installed',
          faces: (fa.esims || []).slice(0, 5).map((e, i) => ({ ini: e.who ? (e.who === meP ? 'Y' : e.who === 'org' ? 'L' : nameOf(e.who)[0]) : '+', style: '--c:' + (e.who === 'org' ? 'var(--color-magenta-400,#EA4C61)' : (COLORS[e.who] || (e.who ? '#6B6F76' : '#B9C7D8'))) + ';--i:' + i, cls: 'fh-face' + (rank(e.state) >= rank('installed') ? ' ok' : '') })),
          admin: isAdmP, requested: !isAdmP && myE && myE.adminReq === 'requested', canAsk: !isAdmP && !(myE && myE.minor) && !(myE && myE.adminReq === 'requested'),
          minor: !!(myE && myE.minor),
          note: isAdmP ? 'You’re a group admin, like ' + ORGN + '. You can share eSIMs, send reminders and change settings.' : (myE && myE.minor) ? 'The adults in your group manage it. Your protections are on.' : (myE && myE.adminReq === 'requested') ? 'Request sent. ' + ORGN + ' or another admin can approve it.' : (myE && myE.adminReq === 'declined') ? ORGN + ' kept the admins as they are. You can still see how everyone is doing.' : 'See how everyone is doing. Ask to be an admin to share eSIMs, send reminders and change settings.',
        };
        v.faRh.greet = 'Hi, ' + v.faRh.name + '!';
        v.faRh.tag = stM === 'connected' ? 'eSIM · In use' : stM === 'activated' ? 'eSIM · Active' : stM === 'installed' ? 'eSIM · Installed' : 'eSIM · Pending to install';
        v.faRh.tagTone = rank(stM) >= rank('installed') ? 'success' : 'warning';
        v.faRh.dest = destN; v.faRh.sub = self.daysText(o.days || 7) + ' · Unlimited Data';
        v.faRh.sharedBy = 'Shared by ' + ORGN;
        v.faRh.strip = stM === 'claimed' ? 'Ready to go? Install to start the adventure' : stM === 'installed' ? 'Installed. It switches on when you land in ' + destN + '.' : stM === 'activated' ? 'Active in ' + destN + '. Data starts in a moment.' : 'Online in ' + destN + '.';
        v.faRh.bar = 'transform:scaleX(' + (st.total ? st.installed / st.total : 0).toFixed(3) + ')';
        v.faHeadApp = v.faHeadApp && view !== 'rx-home';
        const COINM = (self.FLAG || '').replace('flags/', 'icons/') + 'holacoins.svg';
        v.faRhTabs = [['Home', 'home', true], ['Purchases', 'shopping_bag'], ['HolaCoins', '', false, COINM], ['Profile', 'face']].map(([l, ic, on, mask]) => ({ label: l, icon: ic, isMask: !!mask, isGlyph: !mask,
          maskStyle: mask ? 'display:block;width:26px;height:26px;background:var(--icon-secondary);-webkit-mask:url(\'' + mask + '\') center/contain no-repeat;mask:url(\'' + mask + '\') center/contain no-repeat' : '',
          iconStyle: 'font-size:26px;color:' + (on ? 'var(--color-magenta-400)' : 'var(--icon-secondary)'),
          labelStyle: 'font-size:var(--text-caption2-mobile);font-weight:' + (on ? '700' : '400') + ';color:' + (on ? 'var(--color-magenta-400)' : 'var(--icon-secondary)'),
          go: () => { if (!on) toast(self, 'Only Home is part of this prototype for ' + v.faRh.name, 'info'); } }));
        v.faRhInstall = stM === 'claimed';
        v.faRhInstallGo = () => go(self, { view: 'rx-check', rx: Object.assign({}, get(self).rx, { compat: 'ok' }) });
        v.faRhManage = () => { log(self, 'fa_manage_opened', { from: 'recipient_home', who: meP, asIs: true }); go(self, { view: 'manage', back: 'rx-home', sheet: '' }); };
        v.faRhAsk = () => { if (!myE) return; set(self, f => ({ esims: upd(f, myE.id, { adminReq: 'requested' }), notifs: [{ text: nameOf(meP) + ' asked to be a group admin', icon: 'shield_person' }].concat(f.notifs || []).slice(0, 5), feed: feedOf(f, nameOf(meP) + ' asked to be a group admin.', 'shield_person') })); log(self, 'fa_admin_requested', { who: meP, asIs: true }); toast(self, 'Request sent to ' + ORGN, 'shield_person'); };
        // Manage seen by an admin who isn't the buyer: names from their point of view
        if (view === 'manage' || view === 'esim') {
          const who2 = id => { const e = (fa.esims || []).find(x => x.id === id) || {}; return e.who; };
          v.faRows = (v.faRows || []).map(r => { const w = who2(r.id); if (w === 'org') return Object.assign({}, r, { name: ORGN, ini: 'L', sub: String(r.sub || '').replace('Yours · not installed yet', 'Not installed yet'), mineInstall: false, canRemind: (esimOf(fa, r.id) || {}).state === 'claimed', other: (esimOf(fa, r.id) || {}).state !== 'claimed' }); if (w === meP) return Object.assign({}, r, { name: 'You', ini: 'You', canRemind: false, canSend: false, other: true }); return r; });
          v.faAdminName = admins.map(w => w === meP ? 'You' : w === 'org' ? ORGN : nameOf(w)).join(', ').replace(/, ([^,]*)$/, ' and $1');
        }
      }
      const reqE = (fa.esims || []).find(e => e.id === fa.sheetFor);
      if (v.faDAdminOn && reqE && reqE.adminReq === 'requested') v.faDAdminDesc = nameOf(reqE.who) + ' asked to be an admin. Turn this on to approve.';
      v.faSendMinorText = fa.sendMinor ? 'Parental controls and web protection turn on automatically. They install and use it on their own phone.' : 'Turn on if this traveler is under 18. Protections turn on automatically.';
      const rxNow = (fa.esims || []).find(e => e.id === (fa.rx || {}).esim);
      if (fa.view === 'rx-done' && fa.rx && fa.rx.reusable && rxNow && rxNow.state === 'installed') { v.faRxDoneTitle = 'Added to the eSIM you already have'; v.faRxDoneBody = 'Nothing to install. In ' + destName + ', your Holafly eSIM switches on for this trip like before.'; v.faRxDoneIcon = 'add_task'; }
    }
    return v;
  };
  function nameOrSlot(e) { return e.who ? nameOf(e.who) : 'eSIM ' + e.idx; }
  flow.nameOf = nameOf;

  // ---------- shared actions ----------
  flow.remind = function (self, id, quiet) {
    const fa = get(self); const e = fa.esims.find(x => x.id === id); if (!e) return;
    set(self, { esims: upd(fa, id, { reminders: (e.reminders || 0) + 1 }), hl: id });
    if (!quiet) { toast(self, 'Simulated: reminder queued for ' + nameOrSlot(e) + '. Nothing was sent.', 'notifications_active'); log(self, 'fa_reminder_sent', { esim: id }); }
  };
  flow.verify = function (self) {
    const fa = get(self); const rx = fa.rx;
    if (rx.err === 'codeExpired') return;
    if (rx.code !== CODE) { set(self, { rx: Object.assign({}, rx, { err: 'code' }) }); log(self, 'fa_recipient_code_invalid', {}); return; }
    log(self, 'fa_recipient_verified', {});
    if (flow._asIs && flow._accept) { set(self, { rx: Object.assign({}, rx, { err: '' }) }); flow._accept(); return; } // As-Is: no acceptance step
    go(self, { view: 'rx-accept', rx: Object.assign({}, rx, { err: '' }) });
  };
  // Perspective = which person is holding the phone. The order and its eSIMs are shared (same simulated backend).
  flow.switchTo = function (self, k) {
    const fa = get(self);
    if (k === 'org') { go(self, { persp: 'org', view: 'manage', sheet: '', back: '' }); log(self, 'fa_perspective', { to: k }); return; }
    // the recipient is tied to the eSIM sent to them; otherwise to the first eSIM waiting to be accepted
    const mine = fa.esims.find(e => e.who === k) || fa.esims.find(e => e.state === 'sent') || fa.esims.find(e => e.who !== 'org') || fa.esims[1];
    const st = mine ? mine.state : 'sent';
    const view = rank(st) >= rank('installed') ? 'rx-done' : (st === 'claimed' ? 'rx-resume' : 'rx-msg');
    go(self, { persp: k, view, sheet: '', back: '', rx: Object.assign(flow.rxDefault(), { esim: mine ? mine.id : 'e2' }) });
    log(self, 'fa_perspective', { to: k });
  };

  // ================= V3 · SIMULATION LAYER (13-nov) =================
  // The phone shows only the customer product. Everything a reviewer forces from outside (who holds the phone, message
  // delivery, system results, arrival, network) arrives here as an explicit COMMAND from the Lab shell. One state (`fa`),
  // guarded transitions, a serialisable snapshot, and a namespaced postMessage bridge (ns 'FA01').
  const simOf = fa => Object.assign({ installOutcome: 'ok', arrived: false }, fa.sim || {});
  const esimOf = (fa, id) => (fa.esims || []).find(e => e.id === id);
  const setupOf = e => Object.assign({ line: false, roam: false }, e.setup || {});
  const holder = e => e.who ? (e.who === 'org' ? ORG.name : nameOf(e.who)) : 'eSIM ' + e.idx;
  const poss = e => holder(e) + '’s';
  const feedOf = (fa, text, icon) => [{ text, icon: icon || 'bolt', t: nowLabel() }].concat(fa.feed || []).slice(0, 14);
  const destOf = fa => ((fa.order || {}).dest || {}).name || 'the destination';
  // which eSIM belongs to whoever holds the phone
  flow.myEsim = function (fa) { const p = fa.persp || 'org'; return (fa.esims || []).find(e => e.who === p) || (p !== 'org' ? esimOf(fa, (fa.rx || {}).esim) : null) || null; };
  // where a participant lands for the state of their eSIM (one place decides it, for commands and for switching)
  flow.viewFor = function (fa, e, p) {
    if (p === 'org' && (!e || rank(e.state) < rank('installed'))) return 'manage';
    if (!e) return 'rx-msg';
    if (e.state === 'sent' || e.state === 'assigned' || e.state === 'purchased') return 'rx-msg';
    if (e.state === 'claimed') return 'rx-resume';
    if (e.state === 'connected') return 'rx-done';
    return simOf(fa).arrived ? 'rx-arrival' : 'rx-done';
  };
  const PARTS_V1 = { org: [ORG.name, 'Organizer'], marta: ['Marta', 'Recipient · new customer'], pablo: ['Pablo', 'Recipient · existing customer'] };
  const PARTS_V2 = { org: [ORG.name, 'Organizer'], pablo: ['Harsh', 'Recipient · existing customer'], marta: ['Mariana', 'Recipient · new customer'], ana: ['Joan', 'Recipient · new customer'], leo: ['Daniela', 'Recipient · new customer'], chris: ['Chris', 'Recipient · new customer'] };
  let PARTS = PARTS_V1;

  // ---- commands: { ok(fa,e) → '' or the reason it is not allowed, run(self,fa,e,arg) → message } ----
  const upE = (self, id, patch, extra, text, icon) => { const fa = get(self); set(self, Object.assign({ esims: upd(fa, id, patch), hl: id, feed: feedOf(fa, text, icon) }, extra || {})); return text; };
  const syncView = self => { const fa = get(self); if (!fa.open || (fa.persp || 'org') === 'org') return; const e = flow.myEsim(fa); const want = flow.viewFor(fa, e, fa.persp); const live = ['rx-done', 'rx-arrival', 'rx-resume']; if (live.includes(fa.view) && want !== fa.view) go(self, { view: want, sheet: '' }); };
  const PAYCASE = { 'tarjeta-rechazada': ['Next payment is declined', 'The next payment will be declined by the bank.'], 'verificacion-pendiente': ['Next payment isn’t confirmed', 'The next payment will stay unconfirmed.'], 'pedido-fallido': ['Next order fails after paying', 'The next order will fail after the payment.'], success: ['Payments succeed', 'Payments succeed again.'] };
  const CMD = {
    participant: { ok: (fa, e, arg) => (flow._asIs && arg && arg !== 'org' && PARTS[arg] && !(fa.esims || []).some(x => x.who === arg)) ? PARTS[arg][0] + ' doesn’t have an eSIM yet. Send them one first.' : '', run: (self, fa, e, arg) => { if (!PARTS[arg]) return ''; flow.switchTo(self, arg); set(self, { feed: feedOf(get(self), 'The phone is now ' + (arg === 'org' ? ORG.name + '’s (organizer)' : PARTS[arg][0] + '’s') + '.', 'smartphone') }); return PARTS[arg][0] + ' is holding the phone.'; } },
    deliver: { ok: (fa, e) => !e ? 'No eSIM' : e.state !== 'sent' ? 'Nothing was sent for this eSIM yet.' : e.delivered ? 'Already delivered.' : '', run: (self, fa, e) => upE(self, e.id, { delivered: true }, null, 'Invitation delivered to ' + holder(e) + '.', 'mark_chat_read') },
    open_as: { ok: (fa, e) => !e ? 'No eSIM' : rank(e.state) < rank('sent') ? 'Send this eSIM first.' : !PARTS[e.who] ? 'This traveler has no demo persona.' : '', run: (self, fa, e) => CMD.participant.run(self, fa, null, e.who) },
    claim: { ok: (fa, e) => !e ? 'No eSIM' : e.state !== 'sent' ? 'Only a sent invitation can be accepted.' : (e.linkState === 'expired' ? 'The link expired: it cannot be accepted.' : e.linkState === 'claimed' ? 'Someone else already accepted this link.' : ''), run: (self, fa, e) => { const m = upE(self, e.id, { state: 'claimed', delivered: true, opened: true }, { notifs: [{ text: holder(e) + ' accepted their eSIM', icon: 'how_to_reg' }].concat(fa.notifs || []).slice(0, 5) }, holder(e) + ' accepted eSIM ' + e.idx + '.', 'how_to_reg'); syncView(self); return m; } },
    install_done: { ok: (fa, e) => !e ? 'No eSIM' : (flow._asIs && e.state === 'sent' && e.linkState !== 'expired') ? '' : e.state !== 'claimed' ? (rank(e.state) < rank('claimed') ? 'An eSIM must be accepted before it can be installed.' : 'Already installed.') : '', run: (self, fa, e) => { const m = upE(self, e.id, { state: 'installed' }, { notifs: [{ text: holder(e) + ' installed their eSIM', icon: 'install_mobile' }].concat(fa.notifs || []).slice(0, 5) }, 'Installation completed on ' + poss(e) + ' phone.', 'install_mobile'); syncView(self); return m; } },
    install_fail_next: { ok: fa => simOf(fa).installOutcome === 'fail' ? 'The next installation already fails.' : '', run: (self, fa) => { set(self, { sim: Object.assign(simOf(fa), { installOutcome: 'fail' }), feed: feedOf(fa, 'The next installation attempt will fail once.', 'report') }); return 'Next installation will fail once.'; } },
    install_ok_next: { ok: fa => simOf(fa).installOutcome === 'ok' ? 'Installations already succeed.' : '', run: (self, fa) => { set(self, { sim: Object.assign(simOf(fa), { installOutcome: 'ok' }), feed: feedOf(fa, 'Installations succeed again.', 'check_circle') }); return 'Installations succeed again.'; } },
    expire_link: { ok: (fa, e) => !e ? 'No eSIM' : e.state !== 'sent' ? 'Only a pending invitation can expire.' : e.linkState === 'expired' ? 'Already expired.' : '', run: (self, fa, e) => upE(self, e.id, { linkState: 'expired' }, null, 'The link for eSIM ' + e.idx + ' expired.', 'link_off') },
    claim_by_other: { ok: (fa, e) => !e ? 'No eSIM' : e.state !== 'sent' ? 'Only a pending invitation can be taken.' : e.linkState === 'claimed' ? 'Already taken.' : '', run: (self, fa, e) => upE(self, e.id, { linkState: 'claimed' }, null, 'Someone else accepted the link for eSIM ' + e.idx + ' first.', 'person_off') },
    restore_link: { ok: (fa, e) => !e ? 'No eSIM' : !e.linkState ? 'The link is already valid.' : '', run: (self, fa, e) => upE(self, e.id, { linkState: '' }, null, 'The link for eSIM ' + e.idx + ' works again.', 'link') },
    arrive: { ok: fa => simOf(fa).arrived ? 'Already at the destination.' : !(fa.esims || []).some(e => rank(e.state) >= rank('installed')) ? 'Nobody has an installed eSIM yet.' : '', run: (self, fa) => { const t = 'The group arrived in ' + destOf(fa) + '. Installed eSIMs can now be set up.'; set(self, { sim: Object.assign(simOf(fa), { arrived: true }), feed: feedOf(fa, t, 'flight_land') }); syncView(self); return t; } },
    line_on: { ok: (fa, e) => !e ? 'No eSIM' : rank(e.state) < rank('installed') ? 'An uninstalled eSIM has no line to select.' : !simOf(fa).arrived ? 'Simulate arrival first.' : setupOf(e).line ? 'Holafly is already the data line.' : '', run: (self, fa, e) => { const su = Object.assign(setupOf(e), { line: true }); const act = su.roam && e.state === 'installed'; const m = upE(self, e.id, Object.assign({ setup: su, issue: '' }, act ? { state: 'activated' } : {}), null, holder(e) + ' selected Holafly for mobile data.' + (act ? ' The eSIM activated on a local network.' : ''), 'sim_card'); return m; } },
    roam_on: { ok: (fa, e) => !e ? 'No eSIM' : rank(e.state) < rank('installed') ? 'An uninstalled eSIM cannot roam.' : !simOf(fa).arrived ? 'Simulate arrival first.' : setupOf(e).roam ? 'Roaming is already on.' : '', run: (self, fa, e) => { const su = Object.assign(setupOf(e), { roam: true }); const act = su.line && e.state === 'installed'; return upE(self, e.id, Object.assign({ setup: su, issue: '' }, act ? { state: 'activated' } : {}), null, 'Data roaming enabled on ' + poss(e) + ' Holafly line.' + (act ? ' The eSIM activated on a local network.' : ''), 'travel_explore'); } },
    roam_off: { ok: (fa, e) => !e ? 'No eSIM' : !setupOf(e).roam ? 'Roaming is already off.' : e.state === 'connected' ? 'Disconnect first: this eSIM is connected.' : '', run: (self, fa, e) => upE(self, e.id, { setup: Object.assign(setupOf(e), { roam: false }), state: e.state === 'activated' ? 'installed' : e.state, issue: 'roaming' }, null, 'Roaming is disabled on ' + poss(e) + ' line. Connectivity cannot yet be confirmed.', 'signal_disconnected') },
    connect: { ok: (fa, e) => !e ? 'No eSIM' : e.state === 'connected' ? 'Already connected.' : rank(e.state) < rank('installed') ? 'An uninstalled eSIM cannot connect.' : !simOf(fa).arrived ? 'Simulate arrival first.' : !setupOf(e).line ? 'Holafly is not the data line yet.' : !setupOf(e).roam ? 'Roaming is disabled. Connectivity cannot yet be confirmed.' : '', run: (self, fa, e) => { const m = upE(self, e.id, { state: 'connected', issue: '' }, { notifs: [{ text: holder(e) + ' is connected in ' + destOf(fa), icon: 'signal_cellular_alt' }].concat(fa.notifs || []).slice(0, 5) }, 'Connection established on ' + poss(e) + ' eSIM.', 'signal_cellular_alt'); syncView(self); return m; } },
    connect_fail: { ok: (fa, e) => !e ? 'No eSIM' : e.state === 'connected' ? 'This eSIM is connected.' : rank(e.state) < rank('installed') || !simOf(fa).arrived ? 'Only an installed eSIM at the destination can fail to connect.' : '', run: (self, fa, e) => upE(self, e.id, { issue: 'no-connection' }, null, poss(e) + ' eSIM found no network. The app shows recovery steps.', 'signal_cellular_nodata') },
    perm_grant: { ok: (fa, e, arg) => !e ? 'No eSIM' : e[arg] !== 'requested' ? 'There is no pending request.' : '', run: (self, fa, e, arg) => upE(self, e.id, { [arg]: arg === 'usage' ? 'shared' : 'granted' }, null, holder(e) + ' approved: ' + (arg === 'usage' ? 'share usage' : 'manage settings') + '.', 'lock_open') },
    perm_deny: { ok: (fa, e, arg) => !e ? 'No eSIM' : e[arg] !== 'requested' ? 'There is no pending request.' : '', run: (self, fa, e, arg) => upE(self, e.id, { [arg]: 'denied' }, null, holder(e) + ' declined: ' + (arg === 'usage' ? 'share usage' : 'manage settings') + '.', 'lock') },
    admin_accept: { ok: fa => fa.adminState !== 'pending' ? 'No transfer is pending.' : '', run: (self, fa) => { const t = nameOf(fa.adminTo) + ' accepted and now manages the order.'; set(self, { admin: fa.adminTo, adminTo: '', adminState: '', feed: feedOf(fa, t, 'admin_panel_settings') }); return t; } },
    admin_decline: { ok: fa => fa.adminState !== 'pending' ? 'No transfer is pending.' : '', run: (self, fa) => { const t = nameOf(fa.adminTo) + ' declined. ' + ORG.name + ' still manages the order.'; set(self, { adminTo: '', adminState: '', feed: feedOf(fa, t, 'undo') }); return t; } },
    enter_code: { ok: fa => fa.view !== 'rx-code' ? 'The phone is not asking for a code.' : '', run: (self, fa) => { set(self, { rx: Object.assign({}, fa.rx, { code: CODE, err: '' }), feed: feedOf(fa, 'The verification code arrived and was entered.', 'pin') }); setTimeout(() => flow.verify(self), 300); return 'Verification code entered.'; } },
    code_expire: { ok: fa => fa.view !== 'rx-code' ? 'The phone is not asking for a code.' : '', run: (self, fa) => { set(self, { rx: Object.assign({}, fa.rx, { code: '', err: 'codeExpired' }), feed: feedOf(fa, 'The verification code expired.', 'timer_off') }); return 'The code expired.'; } },
    admin_approve: { ok: (fa, e) => !e ? 'No eSIM' : e.adminReq !== 'requested' ? 'Nobody asked to be an admin.' : '', run: (self, fa, e) => { set(self, f => ({ admins: (f.admins && f.admins.length ? f.admins : ['org']).concat(e.who), esims: upd(f, e.id, { adminReq: '' }), notifs: [{ text: holder(e) + ' is now a group admin', icon: 'shield_person' }].concat(f.notifs || []).slice(0, 5), feed: feedOf(f, ORG.name + ' approved ' + holder(e) + ' as a group admin.', 'shield_person') })); return holder(e) + ' is now a group admin.'; } },
    admin_decline: { ok: (fa, e) => !e ? 'No eSIM' : e.adminReq !== 'requested' ? 'Nobody asked to be an admin.' : '', run: (self, fa, e) => { set(self, f => ({ esims: upd(f, e.id, { adminReq: 'declined' }), feed: feedOf(f, ORG.name + ' kept the admins as they are.', 'remove_moderator') })); return 'Request declined.'; } },
    reusable_on: { ok: fa => (fa.persp || 'org') === 'org' ? 'Switch to a recipient first.' : fa.rx.reusable ? 'This phone already has a Holafly eSIM.' : '', run: (self, fa) => { set(self, { rx: Object.assign({}, fa.rx, { reusable: true }), feed: feedOf(fa, 'This phone already has a Holafly eSIM: the trip will be added to it.', 'sim_card') }); return 'This phone already has a Holafly eSIM.'; } },
    app_missing: { ok: fa => (fa.persp || 'org') === 'org' ? 'Switch to a recipient first.' : !fa.rx.app ? 'The app is already missing.' : '', run: (self, fa) => { set(self, { rx: Object.assign({}, fa.rx, { app: false }), feed: feedOf(fa, 'This phone does not have the Holafly app.', 'install_mobile') }); return 'The recipient’s phone has no Holafly app.'; } },
    incompatible: { ok: fa => (fa.persp || 'org') === 'org' ? 'Switch to a recipient first.' : fa.rx.forceIncompat ? 'Already incompatible.' : '', run: (self, fa) => { set(self, { rx: Object.assign({}, fa.rx, { forceIncompat: true }), feed: feedOf(fa, 'This phone does not support eSIM.', 'phonelink_erase') }); return 'The phone will fail the compatibility check.'; } },
    offline: { ok: () => '', run: (self, fa) => { self.setState({ labConn: 'offline' }); set(self, { feed: feedOf(get(self), 'The phone lost its internet connection.', 'wifi_off') }); return 'The phone is offline.'; } },
    online: { ok: () => '', run: (self, fa) => { self.setState({ labConn: 'online' }); set(self, { feed: feedOf(get(self), 'Internet connectivity restored.', 'wifi') }); return 'The phone is back online.'; } },
    pay_next: { ok: (fa, e, arg) => !PAYCASE[arg] ? 'Unknown payment result.' : (simOf(fa).pay || 'success') === arg ? (arg === 'success' ? 'Payments already succeed.' : 'The next payment already fails that way.') : '', run: (self, fa, e, arg) => { self.setState({ payOutcome: arg }); set(self, { sim: Object.assign(simOf(fa), { pay: arg }), feed: feedOf(fa, PAYCASE[arg][1], arg === 'success' ? 'credit_score' : 'credit_card_off') }); return PAYCASE[arg][1]; } },
    reset_conditions: { ok: () => '', run: (self, fa) => { self.setState({ labConn: 'online', payOutcome: 'success' }); set(self, f => ({ sim: Object.assign(simOf(f), { installOutcome: 'ok', pay: 'success' }), esims: (f.esims || []).map(e => Object.assign({}, e, { linkState: '', issue: '' })), rx: Object.assign({}, f.rx, { forceIncompat: false, app: true }), feed: feedOf(f, 'External conditions reset. Progress was kept.', 'restart_alt') })); return 'External conditions reset.'; } },
    go_view: { ok: (fa, e, arg) => !fa.order ? 'Buy first.' : (fa.persp || 'org') !== 'org' ? 'Switch to the organizer first.' : !['share', 'manage', 'success'].includes(arg) ? 'Unknown place.' : '', run: (self, fa, e, arg) => { go(self, { open: true, view: arg, sheet: '', back: arg === 'share' ? 'success' : '' }); return 'Opened ' + arg + '.'; } },
  };
  flow.cmd = function (self, name, esimId, arg) {
    const c = CMD[name]; if (!c) return { ok: false, message: 'Unknown command: ' + name };
    const fa = get(self); const e = esimId ? esimOf(fa, esimId) : null;
    if (esimId && !e) return { ok: false, message: 'Unknown eSIM.' };
    const why = c.ok(fa, e, arg); if (why) return { ok: false, message: why };
    const message = c.run(self, fa, e, arg) || 'Done.';
    log(self, 'fa_sim_' + name, { esim: esimId || '', arg: arg || '' });
    return { ok: true, message };
  };
  CMD.replay = { ok: fa => !fa.open ? 'Nothing to replay on this screen.' : '', run: self => { set(self, { open: false }); setTimeout(() => go(self, { open: true }), 90); return 'Replayed the current step.'; } };
  flow.can = (fa, name, e, arg) => !CMD[name].ok(fa, e, arg);

  // ---- snapshot for the Lab shell: what is happening, who holds the phone, what may happen next ----
  flow.snapshot = function (self) {
    const s = self.state; const fa = get(self); const sim = simOf(fa); const p = fa.persp || 'org';
    const mine = flow.myEsim(fa); const q = flow.quoteFor(self);
    const A = []; const add = (cmd, label, o) => { const e = o && o.esim ? esimOf(fa, o.esim) : null; if (flow.can(fa, cmd, e, o && o.arg)) A.push(Object.assign({ cmd, label }, o || {})); };
    const es = fa.esims || [];
    let stage = 0, title = 'Choosing eSIMs', text = '';
    const cart = ((self.currentDest() || {}).name || '') + ' · ' + (s.esims || 1) + ((s.esims || 1) === 1 ? ' eSIM' : ' eSIMs');
    if (!fa.order) {
      const M = { home: ['On Home', flow._asIs ? 'Today’s Home. Search a destination to open the standard PDP.' : 'The offer “Traveling together?” leads to a destination.'], search: ['Choosing a destination', ''], country: ['Configuring the eSIM', 'Raise “How many eSIMs?” to 2 to see the multi-eSIM benefit.'], checkout: ['Checkout', 'Accept the terms and continue to pay. Nothing is charged.'], processing: ['Payment in validation', ''], payError: ['Payment failed', 'Retry keeps the cart.'], confirm: ['Order confirmed', 'A single eSIM keeps the standard confirmation.'] };
      const m = M[s.screen] || ['In the app', '']; title = m[0]; text = m[1];
    } else {
      const V = fa.open ? fa.view : (s.screen === 'home' ? 'home' : 'app');
      const nm = mine ? holder(mine) : PARTS[p][0];
      const T = {
        success: [1, 'Purchase completed', 'Order of ' + fa.order.n + ' eSIMs for ' + destOf(fa) + '. Next: share them.'],
        share: [1, 'Sharing eSIMs', 'Each eSIM gets its own link.'], wa: [1, 'Sharing on WhatsApp', 'The message is written inside the phone. Delivery happens out here.'],
        manage: [5, 'Managing the order', 'The organizer sees each eSIM’s state.'], esim: [5, 'Reviewing one eSIM', ''],
        'rx-msg': [2, 'Invitation received', nm + ' sees the message with the link.'], 'rx-web': [2, 'Link opened', ''], 'rx-store': [2, 'Getting the app', ''], 'rx-id': [2, 'Identifying the recipient', ''], 'rx-code': [2, 'Verifying the email', 'The code arrives by email, outside the phone.'], 'rx-accept': [2, 'Accepting the eSIM', ''],
        'rx-check': [3, 'Checking the phone', ''], 'rx-install': [3, 'Installing', 'The system screen asks for confirmation.'], 'rx-resume': [3, flow._asIs ? 'Opened, not installed' : 'Accepted, not installed', nm + ' can install any time.'],
        'rx-done': [mine && mine.state === 'connected' ? 4 : 3, mine && mine.state === 'connected' ? 'Connected' : 'Before traveling', mine && mine.state === 'connected' ? nm + ' is online in ' + destOf(fa) + '.' : nm + ' installed the eSIM. It is not active yet.'],
        'rx-arrival': [4, 'Arrival setup', 'Data line and roaming are set on the phone, then the connection is confirmed.'], 'rx-error': [2, 'Something went wrong', 'The app explains what to do.'],
        home: [5, 'Back on Home', 'The card shows the order’s progress.'], app: [5, 'In the app', ''],
      }[V] || [5, 'In the app', ''];
      stage = T[0]; title = T[1]; text = T[2];
      if (es.some(e => e.state === 'sent') && p === 'org' && ['share', 'manage', 'wa'].includes(V)) { title = 'Waiting for recipient'; }
    }
    // contextual actions (only valid ones are listed)
    if (fa.order) {
      if (p === 'org') {
        if (fa.open && fa.view === 'success') add('go_view', 'Open sharing journey', { arg: 'share', group: 'Journey' });
        if (fa.open && fa.view !== 'manage') add('go_view', 'Open organizer dashboard', { arg: 'manage', group: 'Journey' });
      }
      es.forEach(e => { if (e.who === 'org' && p !== 'org') return; const g = holder(e) + (e.who === 'org' ? ' (organizer)' : '') + ' · eSIM ' + e.idx; const o = x => Object.assign({ esim: e.id, group: g }, x || {});
        if (p === 'org' && e.who !== 'org') { add('deliver', 'Deliver the invitation', o()); add('open_as', 'Open as ' + holder(e), o({ primary: true })); if (!flow._asIs) add('claim', holder(e) + ' accepts', o()); add('install_done', holder(e) + ' installs', o()); add('expire_link', 'Link expires', o()); add('claim_by_other', 'Link taken by someone else', o()); add('restore_link', 'Make the link valid again', o()); add('perm_grant', 'Approve usage sharing', o({ arg: 'usage' })); add('perm_deny', 'Decline usage sharing', o({ arg: 'usage' })); add('perm_grant', 'Approve settings access', o({ arg: 'manage' })); add('perm_deny', 'Decline settings access', o({ arg: 'manage' })); }
        if (p !== 'org' && mine && e.id === mine.id) { add('expire_link', 'Link expires', o()); add('claim_by_other', 'Link taken by someone else', o()); add('restore_link', 'Make the link valid again', o()); }
        if ((p === 'org') || (mine && e.id === mine.id)) { add('line_on', 'Data line selected', o()); add('roam_on', 'Roaming enabled', o()); add('roam_off', 'Roaming disabled', o()); add('connect', 'Connection established', o({ primary: p !== 'org' })); add('connect_fail', 'Connection fails', o()); }
      });
      add('arrive', 'Arrive in ' + destOf(fa), { group: 'Trip', primary: true });
      add('admin_accept', 'Transfer accepted', { group: 'Order' }); add('admin_decline', 'Transfer declined', { group: 'Order' });
      if (p !== 'org') { add('enter_code', 'Verification code arrives', { group: 'This phone', primary: true }); add('code_expire', 'Code expires', { group: 'This phone' }); if (flow._asIs) es.filter(x => x.adminReq === 'requested').forEach(x => { add('admin_approve', 'Approve ' + holder(x) + ' as admin', { group: 'Group', esim: x.id, primary: true }); add('admin_decline', 'Decline the request', { group: 'Group', esim: x.id }); }); if (flow._asIs && ['rx-msg', 'rx-web', 'rx-id', 'rx-code'].includes(fa.view)) add('reusable_on', 'Already has a Holafly eSIM', { group: 'This phone' }); if (['rx-msg', 'rx-web'].includes(fa.view)) { add('app_missing', 'App not installed', { group: 'This phone' }); } if (['rx-msg', 'rx-web', 'rx-id', 'rx-code', 'rx-accept'].includes(fa.view)) add('incompatible', 'Phone without eSIM support', { group: 'This phone' }); }
      if (p !== 'org' || es.some(e => e.who === 'org' && e.state === 'claimed')) { add('install_fail_next', 'Next installation fails', { group: 'This phone' }); add('install_ok_next', 'Installations succeed', { group: 'This phone' }); }
    }
    if (!fa.order) Object.keys(PAYCASE).forEach(k => add('pay_next', PAYCASE[k][0], { arg: k, group: 'Payment' }));
    add((s.labConn || 'online') === 'offline' ? 'online' : 'offline', (s.labConn || 'online') === 'offline' ? 'Internet restored' : 'Lose internet', { group: 'This phone' });
    PARTS = flow._asIs ? PARTS_V2 : PARTS_V1;
    const present = Object.keys(PARTS).filter(k => k === 'org' || es.some(e => e.who === k) || fa.order);
    return {
      v: 3, screen: s.screen, open: !!fa.open, view: fa.open ? fa.view : '', stage, moment: { title, text },
      order: fa.order ? { dest: destOf(fa), n: fa.order.n, days: fa.order.days, id: fa.order.id } : null, cart,
      participant: p, participants: present.map(k => ({ id: k, name: PARTS[k][0], role: PARTS[k][1], on: k === p })),
      esims: es.map(e => ({ id: e.id, idx: e.idx, name: holder(e), mine: e.who === 'org', state: e.state, label: STATE[e.state].short, via: e.via || '', delivered: !!e.delivered, link: e.linkState || 'ok', line: setupOf(e).line, roam: setupOf(e).roam, issue: e.issue || '', usage: e.usage, manage: e.manage, minor: !!e.minor })),
      conditions: { install: sim.installOutcome, pay: (s.payOutcome || 'success') === 'success' ? 'success' : 'fail', arrived: sim.arrived, conn: s.labConn || 'online', app: p === 'org' ? true : !!fa.rx.app },
      code: fa.open && fa.view === 'rx-code' ? CODE : '', actions: A, feed: fa.feed || [], pricing: PRICING.status, variant: flow._variant || 'A',
    };
  };
  // ---- bridge: state out (only when it changed), commands in (validated), results back ----
  const BR = { ns: 'FA01', last: '' };
  const post = msg => { try { if (window.parent && window.parent !== window) window.parent.postMessage(Object.assign({ ns: BR.ns }, msg), '*'); } catch (e) {} };
  flow.emit = function (self, force) {
    clearTimeout(BR.t); BR.t = setTimeout(() => { let snap; try { snap = flow.snapshot(self); } catch (e) { return; } const j = JSON.stringify(snap); if (!force && j === BR.last) return; BR.last = j; post({ type: 'FA01_STATE_CHANGED', state: snap }); }, 30);
  };
  if (typeof window !== 'undefined' && !window.__fa01Bridge) {
    window.__fa01Bridge = true;
    window.addEventListener('message', ev => {
      const d = ev.data; if (!d || d.ns !== BR.ns || ev.source !== window.parent) return;                 // only the Lab shell that frames us
      if (ev.origin && ev.origin !== 'null' && location.origin !== 'null' && ev.origin !== location.origin) return; // same origin when origins exist
      const self = window.HOLAFLY_LAB && window.HOLAFLY_LAB._self; if (!self) return;
      if (d.type === 'FA01_HELLO') { flow.emit(self, true); return; }
      if (d.type !== 'FA01_SIMULATION_ACTION' || typeof d.cmd !== 'string') return;
      let r; try { r = flow.cmd(self, d.cmd, typeof d.esim === 'string' ? d.esim : '', typeof d.arg === 'string' ? d.arg : ''); } catch (e) { r = { ok: false, message: 'The action failed.' }; }
      post({ type: 'FA01_SIMULATION_RESULT', id: d.id, cmd: d.cmd, ok: r.ok, message: r.message });
      flow.emit(self, true);
    });
  }
  // who holds the phone: the order and every eSIM are kept; only the perspective changes
  flow.switchTo = function (self, k) {
    const fa = get(self);
    if (k === 'org') { go(self, { persp: 'org', open: true, view: 'manage', sheet: '', back: '', arrMsg: '' }); return; }
    const e = fa.esims.find(x => x.who === k) || null;
    const patch = { persp: k, open: true, sheet: '', back: '', arrMsg: '', rx: Object.assign(flow.rxDefault(), { esim: e ? e.id : 'e2', app: (fa.rx || {}).app !== false, forceIncompat: !!(fa.rx || {}).forceIncompat }) };
    patch.view = flow.viewFor(fa, e, k);
    go(self, patch);
  };
  // a traveler added by link or email has a typed name: opening the phone "as them" gives them a demo persona
  CMD.open_as.ok = (fa, e) => !e ? 'No eSIM' : e.who === 'org' ? 'That is the organizer’s own eSIM.' : rank(e.state) < rank('sent') ? 'Send this eSIM first.' : (PARTS[e.who] || ['marta', 'pablo'].some(k => !fa.esims.some(x => x.who === k))) ? '' : 'No free demo persona for this traveler.';
  CMD.open_as.run = (self, fa, e) => { let k = e.who; if (!PARTS[k]) { k = ['marta', 'pablo'].find(x => !fa.esims.some(y => y.who === x)); set(self, { esims: upd(fa, e.id, { who: k }) }); } return CMD.participant.run(self, get(self), null, k); };
  return flow;
})());
