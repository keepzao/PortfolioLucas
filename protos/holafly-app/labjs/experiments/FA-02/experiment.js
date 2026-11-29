// FA-02 · Hola Family V2 · As-Is — manifest (18-nov-2026, Daily Lab Sync + owner review the same evening).
// Only the purchase stays as today’s app (small Lab-gated additions in the PDP and checkout). After payment V2 runs V1’s
// journey (success, sharing, Manage, eSIM detail, recipient, arrival) in an as-is profile: no acceptance step, every adult
// is an admin, under-18 protections on automatically. FA-01 on its own is unchanged.
// SIMULATED end to end: no payment, message, account or eSIM is real. Prices are the experimental V1 assumption.
(function () {
  const F = () => HOLAFLY_LAB.FLOWS['FA-02'];
  const iso = (d) => { const a = new Date(Date.UTC(2026, 7, 3)); return { calStart: '2026-08-03', calEnd: new Date(a.getTime() + ((d || 7) - 1) * 864e5).toISOString().slice(0, 10) }; };
  const PDP = (n, extra) => Object.assign({ screen: 'country', countryTab: 'details', esims: n, degraded: false, stack: ['home'] }, iso(7), extra || {});
  // After paying for n travel plans (Europe, 7 days). spec = [[who, state, extra], …]; plan 1 is the buyer's.
  const WA = { via: 'WhatsApp', at: '10:42' };
  const P = list => list.map(x => Object.assign(x, { hint: (/^fa2-rx-/.test(x.id) ? 'Recipient' : /^fa2-(home|pdp|checkout|pay|confirm)/.test(x.id) ? 'Buyer' : 'Organizer') + ' · ' + x.hint }));
  // 18-nov (owner review + daily): after payment V2 runs V1's journey in the as-is profile (no accept step, equal adult
  // admins, under-18 protections on). Post-purchase scenarios therefore use V1's state shape (`fa`). V1 states map as:
  // purchased = not assigned · sent = invited · claimed = opened the link, not installed · installed · activated · connected.
  const V = () => HOLAFLY_LAB.FLOWS['FA-01'];
  const ES = spec => spec.map((x, i) => V().mk(i + 1, x[0], x[1], x[2]));
  const GROUP = (n, fa, spec, top) => Object.assign({ screen: 'home', tab: 'home', esims: n }, iso(7), top || {}, { fa: Object.assign({ want: { dest: 'Europe', days: 7, order: n }, esims: spec ? ES(spec) : V().esimsFor(n), open: true, view: 'manage', persp: 'org', seenOrder: 'scenario' }, fa || {}) });
  const RXV = (esim, extra) => Object.assign(V().rxDefault(), { esim: esim || 'e2' }, extra || {});
  const RD = (x) => Object.assign({ on: true, view: 'overview', id: '', classic: false, assign: {}, assist: {}, issue: {}, edit: '', iccid: '' }, x || {});
  const KID = { minor: true, manage: 'granted', ctl: { adblock: true, parental: true, vloc: false } };
  const SENT4 = [['org', 'claimed'], ['marta', 'sent', WA], ['', 'purchased'], ['', 'purchased']];
  const MIX4 = [['org', 'installed'], ['marta', 'claimed', WA], ['pablo', 'sent', { via: 'WhatsApp', at: 'Yesterday' }], ['leo', 'activated', Object.assign({ setup: { line: true, roam: true } }, KID, WA)]];
  HOLAFLY_LAB.register({
    id: 'FA-02', slug: 'hola-family-v2', label: 'Hola Family V2 · As-Is', status: 'experimental',
    baseline: 'prod', owner: 'Innovation Lab', targetMoment: 'pre-trip · buying for more than one traveler',
    dataMode: 'SIMULATED', targetUser: 'Traveler buying eSIMs for themselves and their family or friends (2 to 4 people most often)',
    hypothesis: 'Keeping today’s purchase (small additions in the PDP and checkout) and using V1’s sharing and Manage after payment, without an acceptance step and with equal adult admins, is enough for buyers to buy for everyone, share each eSIM and get every traveler installed.',
    researchQuestion: 'Do buyers notice the saving in the standard PDP, complete the standard checkout for 4 people, find the group in Purchases, and share each plan? Can recipients set up without an acceptance step? Do adults understand they can manage the group together?',
    participantTask: 'Buy eSIMs for Europe for you and three family members using the app as it is today. Send Mariana hers on WhatsApp, set it up as Mariana, then check on everyone as Lucas.',
    primarySuccessSignal: 'Quantity raised to 4 in the standard PDP; checkout completed; eSIMs shared from the success screen or Manage; Mariana installs without an accept step; Lucas sees Installed for Mariana.',
    failureSignal: 'Participant misses the saving, cannot find how to share after paying, thinks data is shared, looks for an accept step, or asks for permission to manage the group.',
    surfaces: ['country', 'checkout', 'processing', 'home', 'purchases', 'holaFamily'], devices: ['ios', 'android'], deviceAxis: true, dependencies: [],
    lastUpdated: '2026-11-18',
    pricing: 'Experimental assumption shared with V1 · 2nd eSIM −5%, 3rd and later −10% · not approved · pending financial model',
    variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'As-Is integration' }],
    defaultScenario: 'fa2-home',
    scenarios: P([
      // ---- Purchase (the production screens) ----
      { id: 'fa2-home', label: 'First visit · 1 eSIM', hint: 'Home as today · search Europe → standard PDP', patch: () => Object.assign({ screen: 'home', tab: 'home', esims: 1 }, iso(7)) },
      { id: 'fa2-pdp-one', label: 'PDP · 1 eSIM, offer visible', hint: 'Standard PDP · one discreet line under Number of eSIMs', patch: () => PDP(1) },
      { id: 'fa2-pdp-two', label: 'PDP · 2 eSIMs and savings', hint: 'Compact benefit under the selector · savings', patch: () => PDP(2) },
      { id: 'fa2-pdp-four', label: 'PDP · 4 eSIMs and savings', hint: 'Four travelers · savings grow', patch: () => PDP(4) },
      { id: 'fa2-checkout', label: 'Checkout · 4 eSIMs', hint: 'Standard checkout · one savings line in the order summary', patch: () => PDP(4, { screen: 'checkout', agree: false, stack: ['home', 'country'] }) },
      { id: 'fa2-pay-declined', label: 'Payment failed', hint: 'Standard error · retry keeps Europe, days and 4 eSIMs', patch: () => PDP(4, { screen: 'payError', payErrorCase: 'tarjeta-rechazada', stack: ['home', 'country', 'checkout'] }) },
      { id: 'fa2-confirm', label: 'Purchase success · 4 eSIMs', hint: 'After the standard payment · four individual eSIMs · one is yours, three to send', patch: () => GROUP(4, { view: 'success' }) },
      // ---- Manage (V1 look · equal admins · no acceptance step) ----
      { id: 'fa2-group-new', label: 'Manage · none shared yet', hint: 'Yours to install · three eSIMs to send', patch: () => GROUP(4) },
      { id: 'fa2-share', label: 'Share · choose who gets each eSIM', hint: 'Three eSIMs to send · WhatsApp, link, email or more', patch: () => GROUP(4, { view: 'share', back: 'manage' }) },
      { id: 'fa2-share-sheet', label: 'Share · choose a channel', hint: 'Name optional · mark under 18 · WhatsApp · copy link · email · more', patch: () => GROUP(4, { view: 'share', back: 'manage', sheet: 'send', sheetFor: 'e2' }) },
      { id: 'fa2-share-wa', label: 'Send on WhatsApp', hint: 'WhatsApp opens with the message ready', patch: () => GROUP(4, { view: 'wa', back: 'share', sheetFor: 'e2', waTo: 'marta' }) },
      { id: 'fa2-group-two-invited', label: 'Two travelers invited', hint: 'Mariana and Harsh invited · one eSIM still to send', patch: () => GROUP(4, {}, [['org', 'claimed'], ['marta', 'sent', WA], ['pablo', 'sent', WA], ['', 'purchased']]) },
      { id: 'fa2-reminder', label: 'Someone needs a nudge', hint: 'Harsh hasn’t opened his link since yesterday · remind', patch: () => GROUP(4, { notifs: [{ text: 'Mariana opened her link', icon: 'mark_email_read' }] }, MIX4) },
      { id: 'fa2-guide', label: 'Send the installation guide', hint: 'Mariana opened the link but hasn’t installed · send the guide', patch: () => GROUP(4, { view: 'esim', sheetFor: 'e2', back: 'manage' }, MIX4) },
      { id: 'fa2-reassign', label: 'Reassign an unopened eSIM', hint: 'Harsh’s link not opened · give it to someone else', patch: () => GROUP(4, { view: 'esim', sheetFor: 'e3', back: 'manage' }, MIX4) },
      { id: 'fa2-home-card', label: 'Buyer returns later (Home)', hint: 'Home card with everyone’s progress · opens Manage', patch: () => GROUP(4, { open: false }, MIX4) },
      // ---- Recipient (no acceptance step: Invited → Installed → Activated) ----
      { id: 'fa2-rx-invite', label: 'Invitation received', hint: 'Mariana gets the WhatsApp link', patch: () => GROUP(4, { view: 'rx-msg', persp: 'marta', rx: RXV('e2') }, SENT4) },
      { id: 'fa2-rx-no-app', label: 'New user without the app', hint: 'Link page → store → the app opens on the eSIM', patch: () => GROUP(4, { view: 'rx-web', persp: 'marta', rx: RXV('e2', { app: false }) }, SENT4) },
      { id: 'fa2-rx-existing', label: 'Existing account', hint: 'Harsh is signed in · continue as Harsh · straight to the phone check', patch: () => GROUP(4, { view: 'rx-id', persp: 'pablo', rx: RXV('e3') }, [['org', 'claimed'], ['marta', 'sent', WA], ['pablo', 'sent', WA], ['', 'purchased']]) },
      { id: 'fa2-rx-verify', label: 'Account creation and verification', hint: 'Demo code 482917 · then straight to the phone check (no accept)', patch: () => GROUP(4, { view: 'rx-code', persp: 'marta', rx: RXV('e2', { email: 'marta.g@gmail.com' }) }, SENT4) },
      { id: 'fa2-rx-install', label: 'Installation required', hint: 'iOS “Activate eSIM” or Android “Download eSIM?”', patch: () => GROUP(4, { view: 'rx-install', sheet: 'install', persp: 'marta', rx: RXV('e2', { email: 'marta.g@gmail.com' }) }, [['org', 'claimed'], ['marta', 'claimed', WA], ['', 'purchased'], ['', 'purchased']]) },
      { id: 'fa2-rx-reusable', label: 'Existing reusable eSIM · nothing to install', hint: 'Harsh already has a Holafly eSIM · continue as Harsh · the trip is added to it', patch: () => GROUP(4, { view: 'rx-id', persp: 'pablo', rx: RXV('e3', { reusable: true }) }, [['org', 'claimed'], ['marta', 'sent', WA], ['pablo', 'sent', WA], ['', 'purchased']]) },
      { id: 'fa2-rx-installed', label: 'Installation successful', hint: 'Installed ≠ activated · activates when Mariana lands', patch: () => GROUP(4, { view: 'rx-done', persp: 'marta', rx: RXV('e2') }, [['org', 'claimed'], ['marta', 'installed', WA], ['', 'purchased'], ['', 'purchased']]) },
      { id: 'fa2-rx-home', label: 'Mariana’s Home · asks to be an admin', hint: 'Her eSIM from Lucas · the trip group · Ask to be an admin', patch: () => GROUP(4, { view: 'rx-home', persp: 'marta', rx: RXV('e2') }, [['org', 'claimed'], ['marta', 'installed', WA], ['pablo', 'sent', WA], ['', 'purchased']]) },
      { id: 'fa2-rx-home-admin', label: 'Mariana’s Home · admin', hint: 'Mariana is an admin · Manage the group from her own phone', patch: () => GROUP(4, { view: 'rx-home', persp: 'marta', rx: RXV('e2'), admins: ['org', 'marta'] }, [['org', 'claimed'], ['marta', 'installed', WA], ['pablo', 'sent', WA], ['', 'purchased']]) },
      { id: 'fa2-rx-activated', label: 'Activation successful', hint: 'Landed · data line and roaming on · activated', patch: () => GROUP(4, { view: 'rx-arrival', persp: 'marta', rx: RXV('e2'), sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'installed'], ['marta', 'activated', Object.assign({ setup: { line: true, roam: true } }, WA)], ['', 'purchased'], ['', 'purchased']]) },
      // ---- Group states ----
      { id: 'fa2-mixed', label: 'Four people · different statuses', hint: 'Installed · opened the link · invited · activated (under 18)', patch: () => GROUP(4, {}, MIX4) },
      { id: 'fa2-admins', label: 'Group admins (like WhatsApp)', hint: 'Lucas made Mariana an admin · Harsh can be made admin · Daniela (under 18) can’t', patch: () => GROUP(4, { admins: ['org', 'marta'] }, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'installed', WA], ['leo', 'installed', Object.assign({}, KID, WA)]]) },
      { id: 'fa2-minor', label: 'Under 18 · protections on', hint: 'Daniela · parental controls and ad blocker on automatically · any adult can change them', patch: () => GROUP(4, { view: 'esim', sheetFor: 'e4', back: 'manage' }, MIX4) },
      { id: 'fa2-all-installed', label: 'All installed', hint: 'Everyone installed · activates on arrival', patch: () => GROUP(4, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'installed', WA], ['leo', 'installed', Object.assign({}, KID, WA)]]) },
      { id: 'fa2-all-connected', label: 'Everyone connected', hint: 'Every eSIM reported a connection (simulated)', patch: () => GROUP(4, {}, [['org', 'connected'], ['marta', 'connected', WA], ['pablo', 'connected', WA], ['leo', 'connected', Object.assign({}, KID, WA)]]) },
      { id: 'fa2-conn-fail', label: 'Connection failure', hint: 'Mariana activated but no data · recovery steps · support', patch: () => GROUP(4, { view: 'rx-arrival', persp: 'marta', rx: RXV('e2'), sim: { arrived: true, installOutcome: 'ok' } }, [['org', 'installed'], ['marta', 'activated', Object.assign({ setup: { line: true, roam: true }, issue: 'no-connection' }, WA)], ['', 'purchased'], ['', 'purchased']]) },
      { id: 'fa2-expired', label: 'Expired invitation', hint: 'The trip ended · ask for a new link', patch: () => GROUP(4, { view: 'rx-error', persp: 'marta', rx: RXV('e2', { err: 'expired' }) }, SENT4) },
      // ---- 19-nov · Family readiness (FA-02 only · from Customer Care's "Expansion of Ideas") ----
      { id: 'fa2-readiness', label: 'Family readiness · mixed', hint: 'Who has what · ready for arrival · what needs attention', patch: () => GROUP(4, {}, MIX4, { fa2r: RD() }) },
      { id: 'fa2-ready-all', label: 'Family readiness · everyone ready', hint: 'All installed · ready for arrival, not active yet', patch: () => GROUP(4, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'installed', WA], ['leo', 'installed', Object.assign({}, KID, WA)]], { fa2r: RD() }) },
      { id: 'fa2-organize', label: 'Organize travelers', hint: 'Name each eSIM, mark who needs help · organizational, not a transfer', patch: () => GROUP(4, {}, [['org', 'claimed'], ['', 'purchased'], ['', 'purchased'], ['', 'purchased']], { fa2r: RD({ view: 'organize', edit: 'e4', assign: { e2: { name: 'Mariana' }, e3: { name: 'Harsh' }, e4: { name: 'Grandma Rosa', help: true, reason: 'older' } } }) }) },
      { id: 'fa2-assigned-unsent', label: 'Assigned, not sent yet', hint: 'Names noted for each eSIM · send when ready', patch: () => GROUP(4, {}, [['org', 'claimed'], ['', 'purchased'], ['', 'purchased'], ['', 'purchased']], { fa2r: RD({ assign: { e2: { name: 'Mariana' }, e3: { name: 'Harsh' }, e4: { name: 'Daniela', minor: true, help: true, reason: 'child' } } }) }) },
      { id: 'fa2-extras-after-pay', label: 'Travel extras after payment', hint: 'Insurance added at checkout for 2 · choose who gets it · Online Doctor included', patch: () => GROUP(4, { view: 'success' }, null, { fa2r: RD({ insBought: 2 }) }) },
      { id: 'fa2-extras', label: 'Travel extras in the group', hint: 'Insurance for Grandma Rosa only · change it any time', patch: () => GROUP(4, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'claimed', WA], ['custom:Grandma Rosa', 'sent', WA]], { fa2r: RD({ view: 'extras', ins: ['e4'], xdone: true }) }) },
      { id: 'fa2-traveler-detail', label: 'Traveler detail', hint: 'Mariana · opened, not installed · next step, requirements, ICCID hidden', patch: () => GROUP(4, {}, MIX4, { fa2r: RD({ view: 'traveler', id: 'e2' }) }) },
      { id: 'fa2-assist-child', label: 'Assisted setup · a child', hint: 'Daniela is under 18 · what you can do vs. what happens on his phone', patch: () => GROUP(4, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'installed', WA], ['leo', 'sent', Object.assign({}, KID, WA)]], { fa2r: RD({ view: 'assist', id: 'e4', assist: { e4: { mode: 'child' } } }) }) },
      { id: 'fa2-assist-older', label: 'Assisted setup · older family member', hint: 'Grandma Rosa · do it together on Wi-Fi · checklist', patch: () => GROUP(4, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'installed', WA], ['custom:Grandma Rosa', 'sent', WA]], { fa2r: RD({ view: 'assist', id: 'e4', assign: { e4: { name: 'Grandma Rosa', help: true, reason: 'older' } }, assist: { e4: { mode: 'older', steps: { compat: true, wifi: true } } } }) }) },
      { id: 'fa2-assist-no-app', label: 'Assisted setup · no app or email', hint: 'Harsh doesn’t use the app · requirements stay the same', patch: () => GROUP(4, {}, MIX4, { fa2r: RD({ view: 'assist', id: 'e3', assist: { e3: { mode: 'noapp' } } }) }) },
      { id: 'fa2-incomplete', label: 'Incomplete setup before the trip', hint: 'One ready · two need to install · one not sent', patch: () => GROUP(4, {}, [['org', 'installed'], ['marta', 'claimed', WA], ['pablo', 'sent', { via: 'WhatsApp', at: '2 days ago', reminders: 1 }], ['', 'purchased']], { fa2r: RD({ assign: { e4: { name: 'Daniela', minor: true } } }) }) },
      // ---- recovery (each explains the issue, gives a next action and returns to the group) ----
      { id: 'fa2-rec-no-app', label: 'Recovery · no Holafly app', hint: 'Harsh can’t open the link yet', patch: () => GROUP(4, {}, MIX4, { fa2r: RD({ view: 'traveler', id: 'e3', issue: { e3: 'no-app' } }) }) },
      { id: 'fa2-rec-incompatible', label: 'Recovery · phone not compatible', hint: 'Mariana’s phone doesn’t support eSIM', patch: () => GROUP(4, {}, MIX4, { fa2r: RD({ view: 'traveler', id: 'e2', issue: { e2: 'incompatible' } }) }) },
      { id: 'fa2-rec-locked', label: 'Recovery · carrier-locked phone', hint: 'Mariana’s phone is locked to her carrier', patch: () => GROUP(4, {}, MIX4, { fa2r: RD({ view: 'traveler', id: 'e2', issue: { e2: 'locked' } }) }) },
      { id: 'fa2-rec-install-failed', label: 'Recovery · installation didn’t finish', hint: 'Try again on Wi-Fi · nothing is lost', patch: () => GROUP(4, {}, MIX4, { fa2r: RD({ view: 'traveler', id: 'e2', issue: { e2: 'install-failed' } }) }) },
      { id: 'fa2-rec-expired', label: 'Recovery · link expired', hint: 'Harsh never opened it · send a new link', patch: () => GROUP(4, {}, [['org', 'installed'], ['marta', 'installed', WA], ['pablo', 'sent', Object.assign({ linkState: 'expired' }, WA)], ['leo', 'installed', Object.assign({}, KID, WA)]], { fa2r: RD({ view: 'traveler', id: 'e3' }) }) },
      { id: 'fa2-rec-no-connection', label: 'Recovery · no data on arrival', hint: 'Mariana is active but offline', patch: () => GROUP(4, {}, [['org', 'connected'], ['marta', 'activated', Object.assign({ setup: { line: true, roam: true }, issue: 'no-connection' }, WA)], ['pablo', 'connected', WA], ['leo', 'connected', Object.assign({}, KID, WA)]], { fa2r: RD({ view: 'traveler', id: 'e2' }) }) },
    ]),
  });
})();

;
// FA-02 · Hola Family V2 · As-Is — flow. 18-nov-2026 (Daily Lab Sync + owner review the same evening).
//
//   PURCHASE (production screens, Lab-gated additions only; owned here)
//     Home → search → standard PDP (Number of eSIMs) → standard checkout → standard payment
//       · PDP: one line with a −5% badge at 1 eSIM; at 2+ a compact benefit under the selector: travelers, price each,
//         a green saving with a tier badge and a small burst, before/after price, and "+1" to add the next traveler
//       · checkout: one "Multi-eSIM savings" line in the existing order summary + one sentence about sharing
//   AFTER PAYING (owned by FA-01's engine in the as-is profile, implied by lab.js when FA-02 is on)
//     V1's processing steps, success, sharing, Manage, eSIM detail, recipient and arrival screens, with the daily's
//     decisions: no acceptance step (Invited → Installed → Activated → Online), every adult is an equal admin (no
//     transfer, no "ask to manage"), under-18 travelers get parental controls and the ad blocker on automatically.
//
// If FA-01 is explicitly on at the same time, FA-02 stands down so the price is never discounted twice.
// Pricing reuses V1's single source (HOLAFLY_LAB.FLOWS['FA-01'].PRICING): an experimental assumption, not approved.
// SIMULATED end to end: no payment, message, account, eSIM or network event is real.
HOLAFLY_LAB.registerFlow('FA-02', (function () {
  const flow = {};
  const V1 = () => (window.HOLAFLY_LAB && HOLAFLY_LAB.FLOWS['FA-01']) || null;
  const STEPS = [0, 5, 10]; // fallback only: V1's PRICING is the source of truth
  const pctAt = k => { const v = V1(); return v && v.pctAt ? v.pctAt(k) : STEPS[Math.min(Math.max(0, k - 1), STEPS.length - 1)]; };
  flow.quote = function (unit, n, rc) {
    const v = V1(); if (v && v.quote) return v.quote(unit, n, rc);
    rc = rc || (x => Math.round(x * 100) / 100); n = Math.max(1, n | 0);
    let off = 0; for (let k = 2; k <= n; k++) off += unit * pctAt(k) / 100;
    off = rc(off); const before = rc(unit * n); return { unit, n, before, off, after: rc(before - off) };
  };
  flow.pctAt = pctAt;

  flow.defaultState = function () { return { fa2r: R.blank() }; }; // 19-nov · FA-02's own organizational layer, reset per scenario
  const log = (self, n, x) => HOLAFLY_LAB.log(self, n, Object.assign({ experiment: 'FA-02' }, x || {}));
  const v1On = self => { try { return HOLAFLY_LAB.resolve(self).list.some(x => x.exp.id === 'FA-01' && !x.implied); } catch (e) { return false; } };
  const fmt = (self, n) => { try { return self.money ? self.money(n) : '€' + Number(n).toFixed(2); } catch (e) { return '€' + Number(n).toFixed(2); } };

  // ================= pricing hook (same rule as V1; V1 wins when both are active) =================
  flow.adjustBase = function (self) {
    if (v1On(self)) return 0;
    const s = self.state; if (!s || (s.esims || 1) < 2) return 0;
    const d = self.currentDest(); if (!d) return 0;
    const unit = self.tripTotal(d, self.daysCount()); if (!unit) return 0;
    return flow.quote(unit, s.esims, x => self.rc(x)).off;
  };
  const quoteNow = self => { const s = self.state; const d = self.currentDest(); const unit = d ? self.tripTotal(d, self.daysCount()) : 0; return unit ? flow.quote(unit, s.esims || 1, x => self.rc(x)) : null; };

  flow.vals = function (self, x, base) {
    const v = {};
    if (v1On(self)) { R.unmount(); return v; } // V1 owns the purchase when both are on: never two discounts, never two layers
    const s = self.state;
    const money = n => fmt(self, n);

    // ---------- PDP (production screen; additions under Number of eSIMs) ----------
    const n = s.esims || 1;
    const q = s.screen === 'country' || s.screen === 'checkout' ? quoteNow(self) : null;
    v.f2PdpOne = s.screen === 'country' && n === 1;
    v.f2PdpMulti = s.screen === 'country' && n >= 2 && !!q;
    v.f2Pct2 = pctAt(2);
    v.f2PdpAdd = () => { log(self, 'fa2_quantity_increased', { from: 1, to: 2, via: 'pdp_line' }); self.setState({ esims: 2 }); };
    v.f2PdpSave = q ? money(q.off) : '';
    v.f2PdpSaveLine = q && n >= 2 ? (n === 2 ? 'Your second eSIM is ' + pctAt(2) + '% off' : 'Extra eSIMs up to ' + pctAt(n) + '% off') : '';
    { flow._roll = flow._roll || { v: '', n: 0 }; if (flow._roll.v !== v.f2PdpSave) { flow._roll.v = v.f2PdpSave; flow._roll.n++; } v.f2RollCls = 'f2-roll r' + (flow._roll.n % 2); }
    // 18-nov (review comment): same attention-grabbing discount motion as V1, plus more numbers and a tappable "+1".
    v.f2SaveCls = 'f2-save b' + (flow._roll.n % 2);
    v.f2SaveTier = n === 2 ? '2nd eSIM −' + pctAt(2) + '%' : 'Up to −' + pctAt(n) + '%';
    v.f2PdpBefore = q ? money(q.before) : '';
    v.f2PdpAfter = q ? money(q.after) : '';
    v.f2PdpPer = q ? money(q.per) : '';
    v.f2PdpCount = n + ' eSIMs';
    v.f2Dots = Array.from({ length: Math.min(n, 6) }, (_, i) => ({ k: i, cls: 'f2-dot' + (i === 0 ? ' me' : ''), ini: i === 0 ? 'You' : '+' + i }));
    v.f2DotsMore = n > 6 ? '+' + (n - 6) : '';
    v.f2DotsMoreOn = n > 6;
    v.f2NextPct = q ? pctAt(n + 1) : 0;
    v.f2NextOn = !!q && n < 10 && pctAt(n + 1) > 0;
    v.f2PdpMore = () => { log(self, 'fa2_quantity_increased', { from: n, to: n + 1, via: 'pdp_plus_one' }); self.setState({ esims: n + 1 }); };
    if (v.f2PdpMulti && !flow._benSeen) { flow._benSeen = true; log(self, 'fa2_benefit_viewed', { esims: n }); }
    if (!v.f2PdpMulti) flow._benSeen = false;

    // ---------- checkout (production order summary; one savings line) ----------
    v.f2CkOn = s.screen === 'checkout' && n >= 2 && !!q && q.off > 0;
    v.f2CkSave = q ? '−' + money(q.off) : '';

    R.schedule(self); // 19-nov · Family Readiness layer (FA-02 only)
    return v;
  };

  if (typeof document !== 'undefined' && !document.getElementById('fa2-css')) {
    const st = document.createElement('style'); st.id = 'fa2-css';
    st.textContent = `
[data-lab^="FA-02"]{--f2-ease:cubic-bezier(.16,1,.3,1);--f2-spring:cubic-bezier(.34,1.4,.64,1);font-family:var(--font-sans);color:var(--text-primary)}
/* PDP: one quiet line at 1 eSIM; a compact benefit at 2+ (inside the existing card, under the selector) */
.f2-pdp-line{margin-top:12px;width:100%;display:flex;align-items:center;gap:8px;padding:0;border:none;background:none;cursor:pointer;text-align:left;font:400 var(--text-footnote-mobile)/1.35 var(--font-sans);color:var(--text-secondary);animation:f2Fade .4s ease both}
.f2-pdp-line .msr{font-size:18px;color:var(--icon-secondary)}
.f2-pdp-line b{color:var(--text-primary);font-weight:700;text-decoration:underline;text-underline-offset:3px;margin-left:auto}
.f2-ben{margin-top:12px;border-radius:12px;background:var(--bg-secondary);padding:12px 14px;display:flex;flex-direction:column;gap:6px;animation:f2Reveal .45s var(--f2-ease) both;overflow:hidden}
.f2-ben-h{display:flex;align-items:flex-start;gap:10px}
.f2-ben-h .msr{font-size:22px;color:var(--text-primary);flex-shrink:0}
.f2-ben-h b{display:block;font-size:var(--text-subhead-mobile);font-weight:700}
.f2-ben-h small{display:block;font-size:var(--text-footnote-mobile);color:var(--text-secondary);line-height:1.35;margin-top:1px}
.f2-ben-s{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-left:32px;font-size:var(--text-footnote-mobile);color:var(--text-secondary)}
.f2-ben-s b{color:var(--text-success,#0F6B3C);font-weight:700;font-variant-numeric:tabular-nums}
/* 18-nov · discount motion (as V1): −% pill with shine on the 1-eSIM line; green saving with tier badge + burst at 2+; crew dots; +1 */
.f2-pdp-line{position:relative;overflow:hidden;padding:10px 12px;border-radius:14px;background:var(--bg-secondary);color:var(--text-primary);gap:10px}
.f2-pdp-line > span:nth-child(2){flex:1;text-wrap:pretty}
.f2-pdp-line::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 38%,rgba(255,255,255,.55) 50%,transparent 62%) -160% 0/220% 100% no-repeat;mix-blend-mode:soft-light;animation:f2Shine 3.4s 1.1s ease-in-out 3;pointer-events:none}
.f2-pct{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;height:26px;min-width:46px;padding:0 8px;border-radius:999px;background:var(--gradient-holafly);color:#fff;font-size:12px;font-weight:700;letter-spacing:.02em;box-shadow:0 6px 14px -8px rgba(214,31,85,.9);animation:f2PctIn .6s .25s cubic-bezier(.34,1.56,.64,1) both,f2Nudge 1.1s 1.4s ease-in-out 2}
.f2-ben{gap:10px}
.f2-crew{display:flex;align-items:center;gap:0;margin-left:32px}
.f2-dot{width:28px;height:28px;border-radius:50%;margin-left:-6px;display:inline-flex;align-items:center;justify-content:center;background:var(--color-baby-blue-400,#9CCBFF);color:var(--text-primary);border:2px solid var(--bg-secondary);font-size:10px;font-weight:700;animation:f2PctIn .5s calc(var(--i,0) * .06s) cubic-bezier(.34,1.56,.64,1) both}
.f2-dot:first-child{margin-left:0}
.f2-dot.me{background:var(--gradient-holafly);color:#fff;font-size:9px}
.f2-dot.more{background:var(--bg-primary);font-size:10px}
.f2-crew-t{margin-left:10px;font-size:var(--text-footnote-mobile);color:var(--text-secondary);font-variant-numeric:tabular-nums}
.f2-save{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:10px;row-gap:6px;padding:10px 12px;border-radius:14px;background:var(--color-green-100,#E2F6EC);overflow:visible}
.f2-save-badge{justify-self:start;display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px;border-radius:999px;background:var(--color-green-500,#1A9C66);color:#fff;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 6px 14px -8px rgba(26,156,102,.9)}
.f2-save-badge .msr{font-size:15px}
.f2-save-t{grid-column:1;min-width:0;display:flex;flex-direction:column;gap:1px;font-size:var(--text-footnote-mobile);color:var(--text-primary)}
.f2-save-t small{font-size:11px;color:var(--text-secondary);line-height:1.3}
.f2-save-t b{font-size:var(--text-subhead-mobile);font-weight:700;color:var(--text-success,#0F6B3C);font-variant-numeric:tabular-nums}
.f2-save-p{grid-column:2;grid-row:1/3;display:flex;flex-direction:column;align-items:flex-end;font-variant-numeric:tabular-nums;line-height:1.2}
.f2-save-p s{font-size:11px;color:var(--text-secondary)}
.f2-save-p b{font-size:var(--text-subhead-mobile);font-weight:700;color:var(--text-primary)}
.f2-save.b0 .f2-save-badge{animation:f2PctIn .6s .15s cubic-bezier(.34,1.56,.64,1) both}
.f2-save.b1 .f2-save-badge{animation:f2PctIn2 .6s .05s cubic-bezier(.34,1.56,.64,1) both}
.f2-burst{position:absolute;left:40px;top:50%;width:6px;height:6px;margin:-3px;pointer-events:none;border-radius:50%;opacity:0}
.f2-save.b0 .f2-burst{animation:f2BurstA .8s .2s ease-out both}
.f2-save.b1 .f2-burst{animation:f2BurstB .8s .1s ease-out both}
.f2-next{width:100%;display:flex;align-items:center;gap:8px;padding:8px 2px 0;border:none;background:none;cursor:pointer;text-align:left;font:400 var(--text-footnote-mobile)/1.35 var(--font-sans);color:var(--text-secondary)}
.f2-next .msr{font-size:18px;color:var(--icon-secondary)}
.f2-next > span:nth-child(2){flex:1}
.f2-next b{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;height:24px;min-width:34px;border-radius:999px;background:var(--bg-primary);color:var(--text-primary);font-weight:700;box-shadow:inset 0 0 0 1px var(--border-subtle,rgba(0,0,0,.12));animation:f2Nudge 1.1s 1.6s ease-in-out 2}
@keyframes f2Shine{0%{background-position:-160% 0}60%,100%{background-position:260% 0}}
@keyframes f2PctIn{from{opacity:0;transform:scale(.4) rotate(-12deg)}to{opacity:1;transform:none}}
@keyframes f2PctIn2{from{opacity:0;transform:scale(.4) rotate(12deg)}to{opacity:1;transform:none}}
@keyframes f2Nudge{0%,100%{transform:none}30%{transform:scale(1.12) rotate(-5deg)}60%{transform:scale(1.04) rotate(4deg)}}
@keyframes f2BurstA{0%{opacity:1;box-shadow:0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8,0 0 0 0 #1A9C66,0 0 0 0 #F5B700,0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8}100%{opacity:0;box-shadow:-22px -16px 0 0 #1A9C66,24px -18px 0 0 #FF8FA8,-28px 10px 0 0 #1A9C66,30px 12px 0 0 #F5B700,4px -26px 0 0 #1A9C66,0 24px 0 0 #FF8FA8}}
@keyframes f2BurstB{0%{opacity:1;box-shadow:0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8,0 0 0 0 #1A9C66,0 0 0 0 #F5B700,0 0 0 0 #1A9C66,0 0 0 0 #FF8FA8}100%{opacity:0;box-shadow:-22px -16px 0 0 #1A9C66,24px -18px 0 0 #FF8FA8,-28px 10px 0 0 #1A9C66,30px 12px 0 0 #F5B700,4px -26px 0 0 #1A9C66,0 24px 0 0 #FF8FA8}}
.f2-roll{display:inline-block}.f2-roll.r0{animation:f2RollA .3s var(--f2-ease) both}.f2-roll.r1{animation:f2RollB .3s var(--f2-ease) both}
.f2-ck{display:flex;justify-content:space-between;align-items:center;font-size:var(--text-subhead-mobile);margin-bottom:6px}
.f2-ck b{color:var(--text-success,#0F6B3C);font-weight:700;font-variant-numeric:tabular-nums}
.f2-ck-note{display:flex;gap:8px;align-items:flex-start;font-size:var(--text-footnote-mobile);color:var(--text-secondary);line-height:1.4;margin-bottom:14px}
.f2-ck-note .msr{font-size:16px;margin-top:1px}
.f2-next{margin-top:8px;display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:none;border-radius:12px;background:var(--color-yellow-100,#FFF6DB);cursor:pointer;text-align:left;font:500 var(--text-footnote-mobile)/1.35 var(--font-sans);color:var(--text-primary)}
.f2-next .msr{font-size:20px}
@keyframes f2Fade{from{opacity:0}to{opacity:1}}
@keyframes f2Reveal{from{opacity:0;max-height:0;padding-top:0;padding-bottom:0}to{opacity:1;max-height:420px}}
@keyframes f2RollA{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes f2RollB{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){[data-lab^="FA-02"] *,[data-lab^="FA-02"]{animation:none!important;transition:none!important}}
/* 19-nov · Family Readiness layer (FA-02 only): Holafly tokens, compact, motion with purpose, reduced-motion safe */
.f2r{position:absolute;inset:48px 0 0 0;z-index:69;display:flex;flex-direction:column;background:var(--gradient-blossom,linear-gradient(180deg,#FEE5E9,#FFFFFF)) 0 -48px/100% 260px no-repeat var(--bg-primary);color:var(--text-primary);font-family:var(--font-sans);border-radius:inherit;overflow:hidden;animation:f2rIn .42s cubic-bezier(.2,.8,.2,1) both;--f2r-ok:var(--text-success,#0F6B3C);--f2r-wait:var(--text-information,#24408A);--f2r-warn:var(--text-warning,#8A6D00)}
.f2r.still{animation:none}.f2r.still .f2r-in,.f2r.still .f2r-card{animation:none}
.f2r-head{flex-shrink:0;position:relative;display:flex;align-items:center;justify-content:space-between;padding:2px 8px 6px;min-height:50px}
.f2r-head h1{position:absolute;left:60px;right:60px;bottom:6px;top:2px;margin:0;display:flex;align-items:center;justify-content:center;font-size:var(--text-body-mobile);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;outline:none}
.f2r-ib{width:44px;height:44px;border:none;border-radius:999px;background:transparent;color:var(--text-primary);display:grid;place-items:center;cursor:pointer}.f2r-ib .msr{font-size:24px}
.f2r-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;display:flex;flex-direction:column;gap:14px;padding:4px 16px 28px}.f2r-scroll::-webkit-scrollbar{display:none}
.f2r-in{animation:f2rUp .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 60ms)}
.f2r-hero{display:flex;flex-direction:column;gap:12px;padding:4px 4px 0}.f2r-hero.sm{padding-bottom:2px}
.f2r-hero-t{display:flex;flex-direction:column;gap:4px}.f2r-hero small{font-size:12.5px;color:var(--text-secondary);font-variant-numeric:tabular-nums}
.f2r-hero h2{margin:0;font-size:26px;line-height:1.12;font-weight:500;letter-spacing:-.015em;text-wrap:balance}.f2r-hero p{margin:0;font-size:13px;line-height:1.4;color:var(--text-secondary)}
.f2r-meter{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.82);box-shadow:inset 0 0 0 1px var(--border-subtle)}
.f2r-bar{height:8px;border-radius:99px;background:var(--border-subtle);overflow:hidden}.f2r-bar i{display:block;height:100%;background:var(--color-green-400,#48EC86);transform-origin:left;transition:transform .9s cubic-bezier(.2,.8,.2,1)}
.f2r-seg{display:flex;gap:3px;height:4px}.f2r-seg i{border-radius:99px;background:var(--border-subtle)}.f2r-seg i.wait{background:#8FB0F0}.f2r-seg i.ok{background:var(--color-green-400,#48EC86)}.f2r-seg i.mute{background:#C9CCD3}
.f2r-legend{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:var(--text-secondary)}.f2r-legend span{display:inline-flex;align-items:center;gap:5px}.f2r-legend i{width:8px;height:8px;border-radius:99px;background:#C9CCD3}.f2r-legend i.wait{background:#8FB0F0}.f2r-legend i.ok{background:var(--color-green-400,#48EC86)}
.f2r-att{border-radius:20px;background:var(--feedback-information-subtle,#EAF6FE);padding:12px 12px 6px}.f2r-att h3,.f2r-sh h3,.f2r-info h3,.f2r-check h3,.f2r-two h3{margin:0;font-size:var(--text-callout-mobile,16px);font-weight:700}
.f2r-att h3{margin:0 4px 6px;font-size:14px}.f2r-att-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:2px}.f2r-att-h h3{margin:0 4px}.f2r-att .f2r-sent{margin:6px 4px}
.f2r-feed{display:flex;flex-direction:column;gap:8px;padding:2px 4px}.f2r-feed h3{margin:0;font-size:var(--text-callout-mobile,16px);font-weight:700}.f2r-feed ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.f2r-feed li{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-secondary)}.f2r-feed .msr{font-size:18px;color:var(--color-green-500,#1A9C66)}.f2r-att ul,.f2r-list,.f2r-orgs,.f2r-check ul,.f2r-two ul{list-style:none;margin:0;padding:0}
.f2r-att li button{width:100%;display:flex;align-items:center;gap:10px;padding:8px 4px;border:none;background:none;cursor:pointer;text-align:left;font-family:inherit;color:inherit;border-top:1px solid rgba(0,0,0,.06)}.f2r-att li:first-child button{border-top:none}
.f2r-att li button > span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column}.f2r-att b{font-size:14px;font-weight:500}.f2r-att small{font-size:12px;color:var(--text-secondary)}.f2r-att .msr{color:var(--icon-secondary);font-size:20px}
.f2r-done{display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;background:var(--feedback-success-subtle,#EFFBF4)}.f2r-done > .msr{font-size:28px;color:var(--f2r-ok)}.f2r-done span:last-child{display:flex;flex-direction:column;gap:2px}.f2r-done small{font-size:12.5px;color:var(--text-secondary)}
.f2r-sh{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 0}
.f2r-list{display:flex;flex-direction:column;gap:10px}
.f2r-card{display:flex;align-items:center;gap:10px;padding:12px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);box-shadow:0 6px 18px -14px rgba(41,43,46,.35);animation:f2rUp .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 55ms + 80ms);transition:border-color .3s ease,background .3s ease}
.f2r-card.warn{border-color:#F5D27A;background:#FFFBEB}
.f2r-card-main{flex:1;min-width:0;display:flex;align-items:center;gap:12px;border:none;background:none;padding:0;cursor:pointer;text-align:left;font-family:inherit;color:inherit}
.f2r-av{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--c);color:#fff;font:700 15px/1 var(--font-sans);flex-shrink:0;box-shadow:inset 0 -6px 12px rgba(0,0,0,.12)}.f2r-av.big{width:52px;height:52px;border-radius:16px;font-size:16px}
.f2r-card-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.f2r-name{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.f2r-name b{font-size:15.5px;font-weight:500}
.f2r-sub{font-size:12px;color:var(--text-secondary)}
.f2r-tag{font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:var(--feedback-success-subtle,#EFFBF4);color:var(--f2r-ok)}.f2r-tag.minor{background:var(--feedback-warning-subtle,#FFF3C4);color:var(--f2r-warn)}.f2r-tag.help{background:var(--feedback-information-subtle,#EAF6FE);color:var(--f2r-wait)}
.f2r-st{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:500;color:var(--text-secondary)}.f2r-st .msr{font-size:16px}.f2r-st.ok{color:var(--f2r-ok)}.f2r-st.wait{color:var(--f2r-wait)}.f2r-st.warn{color:var(--f2r-warn)}
.f2r-track{display:flex;gap:4px}.f2r-track i{flex:1;height:4px;border-radius:99px;background:var(--border-subtle);transition:background .5s ease}.f2r-track i.on{background:var(--color-green-400,#48EC86)}.f2r-track i.next{background:linear-gradient(90deg,var(--color-green-400,#48EC86) 0 30%,var(--border-subtle) 30%)}
.f2r-chev{color:var(--icon-secondary)}
.f2r-btn{height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--border-strong,var(--border-subtle));background:var(--bg-primary);font:500 13px/1 var(--font-sans);color:var(--text-primary);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;flex-shrink:0;transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.f2r-btn .msr{font-size:18px}.f2r-btn:active{transform:scale(.95)}.f2r-btn.p{background:var(--text-primary);border-color:transparent;color:var(--bg-primary)}
.f2r-btn:focus-visible,.f2r-ib:focus-visible,.f2r-card-main:focus-visible,.f2r-chip:focus-visible,.f2r-sw:focus-visible,.f2r-check button:focus-visible,.f2r-att button:focus-visible{outline:2px solid var(--border-focus,#111);outline-offset:2px}
.f2r-admins{display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary)}.f2r-admins > .msr{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--bg-secondary);font-size:22px;flex-shrink:0}
.f2r-admins span:last-child,.f2r-set > span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.f2r-admins b,.f2r-set b{font-size:14.5px;font-weight:500}.f2r-admins small,.f2r-set small{font-size:12.5px;line-height:1.35;color:var(--text-secondary)}
.f2r-links,.f2r-row-btns{display:flex;flex-wrap:wrap;gap:8px}
.f2r-sim,.f2r-note{margin:0;display:flex;gap:6px;font-size:11.5px;line-height:1.4;color:var(--text-secondary)}.f2r-sim .msr,.f2r-note .msr{font-size:15px;flex-shrink:0;margin-top:1px}
.f2r-tcard{position:relative;display:flex;align-items:center;gap:12px;padding:16px;border-radius:22px;color:#fff;background:radial-gradient(120% 140% at 100% 0%,rgba(255,255,255,.28),transparent 55%),linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 62%,#1b1b2b));box-shadow:0 20px 34px -24px var(--c)}
.f2r-tcard > span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.f2r-tcard small{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.85)}.f2r-tcard b{font-size:20px;font-weight:500}.f2r-tcard span span{font-size:12.5px;color:rgba(255,255,255,.88)}
.f2r-tcard .f2r-av{background:rgba(255,255,255,.22);box-shadow:none;border:1px solid rgba(255,255,255,.35)}.f2r-tcard .f2r-st,.f2r-tcard .f2r-st *{color:#1b1b2b!important}.f2r-tcard .f2r-st{align-self:flex-start;margin-top:6px;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.95);color:#1b1b2b!important}
.f2r-next,.f2r-issue{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-radius:20px;background:var(--bg-primary);border:1px solid var(--border-subtle);box-shadow:0 10px 26px -20px rgba(41,43,46,.45)}
.f2r-k{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--text-secondary)}.f2r-next b{font-size:16px;font-weight:500}.f2r-next small{font-size:13px;line-height:1.4;color:var(--text-secondary)}.f2r-next .f2r-row-btns{margin-top:8px}
.f2r-issue{flex-direction:row;gap:12px;background:#FFFBEB;border-color:#F5D27A}.f2r-issue > .msr{font-size:26px;color:var(--f2r-warn)}.f2r-issue > span:last-child{flex:1;display:flex;flex-direction:column;gap:3px}.f2r-issue small{font-size:13px;color:var(--text-secondary)}
.f2r-do{display:flex;flex-direction:column;gap:3px;margin-top:6px;font-size:13px;line-height:1.4}.f2r-do span::before{content:"• "}
.f2r-tl{list-style:none;margin:0;padding:4px 4px 0;display:flex;flex-direction:column}
.f2r-tl li{position:relative;display:flex;gap:12px;padding-bottom:12px}.f2r-tl li::before{content:"";position:absolute;left:7px;top:18px;bottom:0;width:2px;background:var(--border-subtle)}.f2r-tl li:last-child::before{display:none}
.f2r-tl i{width:16px;height:16px;border-radius:99px;border:2px solid var(--border-strong,#C9CCD3);background:var(--bg-primary);flex-shrink:0;margin-top:2px;z-index:1;transition:background .4s ease,border-color .4s ease}
.f2r-tl li.done i{background:var(--color-green-400,#48EC86);border-color:var(--color-green-400,#48EC86)}.f2r-tl li.now i{border-color:var(--text-primary);box-shadow:0 0 0 4px rgba(0,0,0,.06)}
.f2r-tl span{display:flex;flex-direction:column;gap:1px}.f2r-tl b{font-size:14px;font-weight:500}.f2r-tl small{font-size:12px;color:var(--text-secondary)}.f2r-tl li:not(.done):not(.now) b{color:var(--text-secondary);font-weight:400}
.f2r-info{display:flex;flex-direction:column;gap:2px;padding:14px 16px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary)}.f2r-info h3{margin-bottom:6px}
.f2r-info details{border-top:1px solid var(--border-subtle)}.f2r-info summary{display:flex;align-items:center;gap:10px;padding:11px 0;cursor:pointer;font-size:14px;font-weight:500;list-style:none}.f2r-info summary::-webkit-details-marker{display:none}.f2r-info summary .msr{font-size:20px;color:var(--icon-secondary)}
.f2r-info summary::after{content:"expand_more";font-family:"Material Symbols Rounded";margin-left:auto;font-size:20px;color:var(--icon-secondary);transition:transform .25s ease}.f2r-info details[open] summary::after{transform:rotate(180deg)}
.f2r-info details p{margin:0 0 12px 30px;font-size:13px;line-height:1.45;color:var(--text-secondary)}
.f2r-id{display:flex;align-items:center;gap:12px;padding-top:12px;border-top:1px solid var(--border-subtle)}.f2r-id > span{flex:1;display:flex;flex-direction:column;gap:1px}.f2r-id b{font-size:14px;font-weight:500;font-variant-numeric:tabular-nums;letter-spacing:.02em}.f2r-id small{font-size:11.5px;color:var(--text-secondary)}
.f2r-set{display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary)}.f2r-set > .msr{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--bg-secondary);font-size:22px;flex-shrink:0}
.f2r-sw{width:46px;height:28px;border-radius:999px;background:var(--border-subtle);position:relative;border:none;cursor:pointer;flex-shrink:0;transition:background .25s ease}.f2r-sw::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .3s cubic-bezier(.34,1.4,.64,1)}
.f2r-sw.on{background:var(--color-green-500,#1A9C66)}.f2r-sw.on::after{transform:translateX(18px)}.f2r-sw[disabled]{opacity:.45;cursor:default}
.f2r-chips{display:flex;flex-wrap:wrap;gap:8px}.f2r-chip{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--border-subtle);background:var(--bg-primary);font:500 13px/1 var(--font-sans);color:var(--text-primary);cursor:pointer}.f2r-chip .msr{font-size:18px}.f2r-chip.on{background:var(--text-primary);color:var(--bg-primary);border-color:transparent}
.f2r-two{display:grid;grid-template-columns:1fr;gap:10px}.f2r-two > div{padding:14px 16px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);display:flex;flex-direction:column;gap:8px}
.f2r-two h3{display:flex;align-items:center;gap:8px;font-size:14px}.f2r-two h3 .msr{font-size:20px}.f2r-two li{font-size:13px;line-height:1.4;padding-left:14px;position:relative;color:var(--text-primary)}.f2r-two li::before{content:"";position:absolute;left:2px;top:7px;width:5px;height:5px;border-radius:99px;background:var(--icon-secondary)}.f2r-two small{font-size:12px;color:var(--text-secondary)}
.f2r-check{padding:14px 16px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);display:flex;flex-direction:column;gap:6px}.f2r-check h3{display:flex;justify-content:space-between;align-items:baseline}.f2r-check h3 small{font-size:12px;font-weight:500;color:var(--text-secondary);font-variant-numeric:tabular-nums}
.f2r-check button{width:100%;display:flex;align-items:center;gap:10px;padding:9px 0;border:none;background:none;cursor:pointer;text-align:left;font:400 13.5px/1.35 var(--font-sans);color:var(--text-primary)}
.f2r-check button i{width:20px;height:20px;border-radius:6px;border:2px solid var(--border-strong,#C9CCD3);flex-shrink:0;display:grid;place-items:center;transition:background .2s ease,border-color .2s ease}
.f2r-check button.on i{background:var(--color-green-500,#1A9C66);border-color:var(--color-green-500,#1A9C66)}.f2r-check button.on i::after{content:"check";font-family:"Material Symbols Rounded";font-size:15px;color:#fff;animation:f2rPop .3s cubic-bezier(.34,1.4,.64,1) both}
.f2r-check button.on{color:var(--text-secondary)}
.f2r-mute{margin:0;font-size:12px;color:var(--text-secondary)}.f2r-lead{margin:0 4px;font-size:13.5px;line-height:1.45;color:var(--text-secondary)}
.f2r-orgs{display:flex;flex-direction:column;gap:10px}.f2r-org{border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);overflow:hidden}
.f2r-org-h{display:flex;align-items:center;gap:12px;padding:12px}.f2r-org-h > span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.f2r-org-h b{font-size:15px;font-weight:500}.f2r-org-h small{font-size:12px;color:var(--text-secondary)}
.f2r-org-f{display:flex;flex-direction:column;gap:10px;padding:2px 14px 14px;animation:f2rUp .3s cubic-bezier(.2,.8,.2,1) both}
.f2r-org-f label{display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:600;color:var(--text-secondary)}.f2r-org-f label small{font-weight:400}
.f2r-org-f input[type=text],.f2r-org-f select{height:46px;border-radius:12px;border:1px solid var(--border-strong,var(--border-subtle));padding:0 12px;font:400 16px var(--font-sans);color:var(--text-primary);background:var(--bg-primary)}
.f2r-org-f .f2r-tog{flex-direction:row;align-items:center;gap:10px;font-size:14px;font-weight:500;color:var(--text-primary)}.f2r-tog input{width:20px;height:20px;accent-color:var(--color-green-500,#1A9C66)}
.f2r-org-f .f2r-btn{align-self:flex-start}
@keyframes f2rIn{from{opacity:0;transform:translateY(16px)}}@keyframes f2rUp{from{opacity:0;transform:translateY(10px)}}@keyframes f2rPop{from{transform:scale(.3);opacity:0}}
@media (prefers-reduced-motion: reduce){.f2r,.f2r *{animation:none!important;transition:none!important}}
/* FA-02 only: no "Ask to be an admin" request flow (equal admins are granted by an admin from the traveler's eSIM) */
[data-f2="1"] [data-lab="FA-01-rx-home"] [data-test="lab.fa.rh-ask"],[data-f2="1"] [data-lab="FA-01-rx-home"] [data-test="lab.fa.rh-waiting"]{display:none!important}
/* 19-nov · visual step by step, Good to know tiles, V2 setup guide */
.f2r-steps{display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary)}.f2r-steps h3{margin:0;font-size:var(--text-callout-mobile,16px);font-weight:700}
.f2r-steps .f2r-tl{position:relative;padding:2px 0 0}
.f2r-steps .f2r-tl::before{content:"";position:absolute;left:17px;top:22px;bottom:22px;width:3px;border-radius:3px;background:var(--border-subtle)}
.f2r-steps .f2r-tl::after{content:"";position:absolute;left:17px;top:22px;width:3px;border-radius:3px;height:calc((100% - 44px) * var(--p,0));background:var(--color-green-400,#48EC86);transition:height .9s cubic-bezier(.2,.8,.2,1)}
.f2r-steps .f2r-tl::before,.f2r-steps .f2r-tl::after{z-index:0}.f2r-steps .f2r-tl li{position:relative;z-index:1;padding-bottom:10px;align-items:center;animation:f2rUp .4s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 70ms + 120ms)}.f2r-steps .f2r-tl li::before{display:none}
.f2r-steps .f2r-tl i{width:36px;height:36px;margin:0;border-radius:12px;border:none;background:var(--bg-secondary);display:grid;place-items:center;z-index:1}.f2r-steps .f2r-tl i .msr{font-size:20px;color:var(--icon-secondary)}
.f2r-steps .f2r-tl li.done i{background:var(--color-green-400,#48EC86)}.f2r-steps .f2r-tl li.done i .msr{color:#0b3d24}
.f2r-steps .f2r-tl li.now i{background:var(--text-primary);box-shadow:0 0 0 4px rgba(0,0,0,.06);animation:f2rRing 2.2s ease-out infinite}.f2r-steps .f2r-tl li.now i .msr{color:var(--bg-primary)}
.f2r-steps .f2r-tl b{display:flex;align-items:center;gap:6px}.f2r-steps .f2r-tl em{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px 7px;border-radius:999px;background:var(--text-primary);color:var(--bg-primary)}
.f2r-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.f2r-tile{display:flex;flex-direction:column;gap:4px;padding:12px;border-radius:16px;background:var(--t-bg);animation:f2rUp .4s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 60ms + 160ms)}
.f2r-tile .msr{font-size:22px;color:var(--t-fg);margin-bottom:2px}.f2r-tile b{font-size:13.5px;font-weight:600}.f2r-tile small{font-size:12px;line-height:1.35;color:var(--text-secondary)}
.f2r-tile.k1{--t-bg:var(--color-blue-100,#E3EEFF);--t-fg:var(--color-blue-500,#2B63D9)}.f2r-tile.k2{--t-bg:var(--color-magenta-100,#FDE8EE);--t-fg:var(--color-magenta-500,#D61F55)}.f2r-tile.k3{--t-bg:var(--color-green-100,#E2F6EC);--t-fg:var(--color-green-500,#1A9C66)}.f2r-tile.k4{--t-bg:var(--color-purple-100,#EFE8FF);--t-fg:var(--color-purple-500,#6A3FD8)}.f2r-tile.k5{--t-bg:var(--bg-secondary);--t-fg:var(--icon-secondary)}
.f2r-tile.k5{grid-column:1 / -1;flex-direction:row;align-items:center;gap:10px}.f2r-tile.k5 .msr{margin:0}.f2r-tile.k5 small{margin-left:auto}
.f2r-info .f2r-id{margin-top:6px}
.f2r-gd{padding-bottom:96px}
.f2r-seg2{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--bg-secondary);align-self:flex-start}.f2r-seg2 button{height:34px;padding:0 16px;border:none;border-radius:999px;background:transparent;font:500 13px/1 var(--font-sans);color:var(--text-secondary);cursor:pointer}.f2r-seg2 button.on{background:var(--bg-primary);color:var(--text-primary);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.f2r-gd-guide{margin:0 -16px}
.f2r-gd-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.f2r-gd-steps li{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:var(--bg-primary);border:1px solid var(--border-subtle);font-size:14px;animation:f2rUp .4s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 80ms)}.f2r-gd-steps .msr{font-size:22px}.f2r-gd-steps b{width:22px;height:22px;border-radius:99px;background:var(--text-primary);color:var(--bg-primary);display:grid;place-items:center;font-size:12px;flex-shrink:0;order:-1}
.f2r-sent{margin:0;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:var(--feedback-success-subtle,#EFFBF4);font-size:13px;color:var(--text-primary);animation:f2rUp .35s cubic-bezier(.2,.8,.2,1) both}.f2r-sent .msr{font-size:18px;color:var(--color-green-500,#1A9C66)}.f2r-sent.sm{margin-top:8px;padding:6px 10px;font-size:12px;align-self:flex-start}
.f2r-foot{position:absolute;left:0;right:0;bottom:0;padding:12px 16px 22px;background:linear-gradient(180deg,rgba(255,255,255,0),var(--bg-primary) 30%);z-index:2}
.f2r-dim{position:absolute;inset:0;background:rgba(17,12,20,.42);z-index:5;animation:f2rFade .25s ease both}
.f2r-sheet{position:absolute;left:0;right:0;bottom:0;z-index:6;display:flex;flex-direction:column;gap:6px;padding:8px 20px 26px;border-radius:28px 28px 0 0;background:var(--bg-primary);box-shadow:0 -20px 40px -20px rgba(0,0,0,.3);animation:f2rSheet .42s cubic-bezier(.32,1.2,.5,1) both}
.f2r-sheet b{font-size:18px;font-weight:600;margin-top:4px}.f2r-sheet > small{font-size:13px;color:var(--text-secondary)}.f2r-grab{width:38px;height:5px;border-radius:99px;background:var(--border-subtle);margin:2px auto 6px}
.f2r-chs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0 6px}.f2r-ch{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 4px;border-radius:16px;border:1px solid var(--border-subtle);background:var(--bg-primary);font:500 12px/1.1 var(--font-sans);color:var(--text-primary);cursor:pointer;transition:transform .18s ease}.f2r-ch:active{transform:scale(.95)}.f2r-ch .msr{width:44px;height:44px;border-radius:999px;display:grid;place-items:center;background:var(--bg-secondary);font-size:22px}.f2r-ch[data-v="whatsapp"] .msr{background:#25D366;color:#fff}
.f2r-sheet[hidden],.f2r-dim[hidden]{display:none!important}
@keyframes f2rRing{0%{box-shadow:0 0 0 0 rgba(0,0,0,.18)}70%,100%{box-shadow:0 0 0 8px rgba(0,0,0,0)}}@keyframes f2rFade{from{opacity:0}}@keyframes f2rSheet{from{transform:translateY(100%)}}

/* Table 6 (19-nov) · status colors, simpler overview, travel extras */
.f2r-av{box-shadow:0 0 0 2px var(--bg-primary),0 0 0 3.5px var(--ring,transparent),inset 0 -6px 12px rgba(0,0,0,.12)}.f2r-xp .f2r-av,.f2r-tcard .f2r-av{box-shadow:none}.f2r-av.ring-good{--ring:var(--color-green-500,#1A9C66)}.f2r-av.ring-bad{--ring:var(--color-red-500,#E5484D)}.f2r-av.ring-none{--ring:#C9CCD3}
.f2r-st.bad{color:var(--color-red-600,#C62828)}
.f2r-bar{background:#FBE1E1}.f2r-legend i.ok{background:var(--color-green-500,#1A9C66)}.f2r-legend i.bad{background:var(--color-red-500,#E5484D)}.f2r-legend i.none{background:#C9CCD3}
.f2r-card.need{border-color:#F6C9C9}
.f2r-sh-b{display:flex;gap:8px}
.f2r-tag.ins{display:inline-flex;align-items:center;gap:2px;background:var(--color-teal-100,#E0F4F4);color:var(--color-teal-600,#127C7C)}.f2r-tag.ins .msr{font-size:12px}
.f2r-xcard,.f2r-xrow{width:100%;display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);cursor:pointer;text-align:left;font-family:inherit;color:inherit}
.f2r-xcard > .msr,.f2r-xrow > .msr:last-child{color:var(--icon-secondary)}.f2r-xrow > .msr:first-child{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--color-teal-100,#E0F4F4);color:var(--color-teal-600,#127C7C);font-size:22px;flex-shrink:0}
.f2r-x-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--color-teal-100,#E0F4F4);flex-shrink:0}.f2r-x-ic .msr{font-size:22px;color:var(--color-teal-600,#127C7C)}
.f2r-x-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.f2r-x-t b{font-size:14.5px;font-weight:500}.f2r-x-t small{font-size:12.5px;color:var(--text-secondary)}
.f2r-more{border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);padding:0 16px}.f2r-more summary{display:flex;align-items:center;justify-content:space-between;padding:14px 0;cursor:pointer;font-size:14.5px;font-weight:500;list-style:none}.f2r-more summary::-webkit-details-marker{display:none}
.f2r-more summary::after{content:"expand_more";font-family:"Material Symbols Rounded";font-size:22px;color:var(--icon-secondary);transition:transform .25s ease}.f2r-more[open] summary::after{transform:rotate(180deg)}.f2r-more .f2r-info{border:none;padding:0 0 16px}
.f2r-xs{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary)}.f2r-xs ul{list-style:none;margin:0;padding:0}
.f2r-xs-h{display:flex;align-items:center;gap:12px}.f2r-xs-h > span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.f2r-xs-h b{font-size:15px;font-weight:600}.f2r-xs-h small{font-size:12.5px;color:var(--text-secondary)}
.f2r-x-n{font-size:13px;font-weight:600;color:var(--text-secondary);font-variant-numeric:tabular-nums}
.f2r-x-inc{font-size:11.5px;font-weight:700;padding:4px 9px;border-radius:999px;background:var(--feedback-success-subtle,#EFFBF4);color:var(--color-green-600,#0F6B3C)}
.f2r-xs.doc .f2r-x-ic{background:var(--color-baby-blue-100,#E6F0FF)}.f2r-xs.doc .f2r-x-ic .msr{color:var(--color-blue-500,#2B63D9)}
.f2r-xp{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--border-subtle)}.f2r-xp > span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.f2r-xp b{font-size:14px;font-weight:500}.f2r-xp small{font-size:12px;color:var(--text-secondary)}.f2r-xp .f2r-av{width:36px;height:36px;border-radius:12px;font-size:13px}


`;
    document.head.appendChild(st);
  }

  // =====================================================================================================================
  // 19-nov · FAMILY READINESS (FA-02 only) — from Daniel's "Expansion of Ideas" (Customer Care).
  // A self-rendered layer owned by FA-02: it is drawn by this file into the phone, above the shared V1 engine's Manage
  // screen, only while FA-02 runs (V1 alone never sees it). It READS the engine's eSIM states (fa.esims) and keeps its own
  // organizational data under `fa2r` (traveler labels, setup help, assisted-setup checklists, simulated situations).
  // It never transfers ownership, never claims delivery, and never skips identity, device or installation steps.
  // Sending, reminders and the technical eSIM screen reuse the engine's existing screens (no shared code is changed).
  // =====================================================================================================================
  const R = (function () {
    const ACT_KEYS = ['purchased', 'assigned', 'sent', 'claimed', 'installed', 'activated', 'connected'];
    const rk = s => ACT_KEYS.indexOf(s);
    const PEOPLE = { org: 'Lucas', marta: 'Mariana', pablo: 'Harsh', ana: 'Joan', leo: 'Daniela', chris: 'Chris' };
    const COLOR = { org: 'var(--color-magenta-400,#EA4C61)', marta: '#2B4FA8', pablo: '#13965F', ana: '#D9861A', leo: '#7B3FB8', chris: '#0E7490' };
    const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const blank = () => ({ on: true, view: 'overview', id: '', classic: false, assign: {}, assist: {}, issue: {}, edit: '', iccid: '', guide: {}, gplat: '', ins: [], insBought: 0, xdone: false, reminded: '' });
    const getR = self => Object.assign(blank(), (self.state && self.state.fa2r) || {});
    const setR = (self, patch) => self.setState(x => ({ fa2r: Object.assign(blank(), x.fa2r || {}, typeof patch === 'function' ? patch(Object.assign(blank(), x.fa2r || {})) : patch) }));
    const setFa = (self, patch) => self.setState(x => ({ fa: Object.assign({}, x.fa || {}, patch) }));
    const reduceMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const engineOn = self => { try { const L = HOLAFLY_LAB.resolve(self).list; return L.some(x => x.exp.id === 'FA-02') && L.some(x => x.exp.id === 'FA-01' && x.implied); } catch (e) { return false; } };

    // ---------- the traveler model (engine state + V2 organizational layer) ----------
    const nameOf = (e, r) => { const lab = (r.assign[e.id] || {}).name; if (e.who === 'org') return 'You'; if (e.who && PEOPLE[e.who]) return PEOPLE[e.who]; if (e.who && String(e.who).startsWith('custom:')) return String(e.who).slice(7); return lab || ''; };
    const traveler = (fa, r, e) => {
      const a = r.assign[e.id] || {}; const nm = nameOf(e, r); const issue = r.issue[e.id] || (e.linkState === 'expired' && rk(e.state) < rk('claimed') ? 'expired' : '') || (e.issue === 'no-connection' ? 'no-connection' : '') || (e.issue === 'roaming' ? 'roaming' : '');
      const minor = !!(e.minor || a.minor); const help = !!a.help || !!issue;
      const admins = (fa.admins && fa.admins.length ? fa.admins : ['org']);
      const S = e.state;
      let stage, label, line, tone, icon;
      if (S === 'purchased' || S === 'assigned') {
        if (nm) { stage = 0; label = 'Assigned · not sent'; line = 'For ' + nm + '. Not sent yet.'; tone = 'mute'; icon = 'person'; }
        else { stage = 0; label = 'Not assigned'; line = 'Choose who gets it.'; tone = 'mute'; icon = 'person_add'; }
      } else if (S === 'sent') { stage = 1; label = 'Invited'; line = 'Shared' + (e.via ? ' on ' + (e.via === 'link' ? 'a copied link' : e.via) : '') + '. Delivery isn’t confirmed.'; tone = 'wait'; icon = 'send'; }
      else if (S === 'claimed') { stage = 2; label = 'Opened, not installed'; line = e.who === 'org' ? 'Install it before you travel.' : 'Opened the link. Not installed yet.'; tone = 'wait'; icon = 'mark_email_read'; }
      else if (S === 'installed') { stage = 3; label = 'Installed'; line = 'Ready for arrival. Turns on when they land.'; tone = 'ok'; icon = 'install_mobile'; }
      else if (S === 'activated') { stage = 4; label = 'Active'; line = 'Activated. Data starts shortly.'; tone = 'ok'; icon = 'cell_tower'; }
      else { stage = 5; label = 'Online'; line = 'Data confirmed (simulated).'; tone = 'ok'; icon = 'signal_cellular_alt'; }
      const ISS = { expired: ['Link expired', 'The link stopped working before it was opened.', 'link_off'], 'no-connection': ['Needs help · no data', 'Settings look right but no data yet.', 'support'], roaming: ['Needs help · roaming off', 'Data roaming is still off for the Holafly line.', 'support'], incompatible: ['Phone not compatible', 'This phone doesn’t support eSIM.', 'phonelink_erase'], locked: ['Phone carrier-locked', 'The phone is locked to a carrier, so the eSIM can’t be added.', 'lock'], 'install-failed': ['Installation didn’t finish', 'The phone stopped before the eSIM was added.', 'error'], 'no-app': ['No Holafly app yet', 'They need the app to open their link.', 'download'] };
      if (issue && ISS[issue]) { label = ISS[issue][0]; line = ISS[issue][1]; tone = 'warn'; icon = ISS[issue][2]; }
      // the single most useful next step for the purchaser
      let next = null;
      const mine = e.who === 'org';
      if (issue) next = { k: 'fix', label: 'See what to do', icon: 'arrow_forward' };
      else if (S === 'purchased' || S === 'assigned') next = nm ? { k: 'send', label: 'Send', icon: 'send', primary: true } : { k: 'assign', label: 'Assign', icon: 'person_add', primary: true };
      else if (mine && S === 'claimed') next = { k: 'install', label: 'Install', icon: 'install_mobile', primary: true };
      else if (S === 'sent') next = { k: 'remind', label: 'Remind', icon: 'notifications' };
      else if (S === 'claimed') next = help ? { k: 'assist', label: 'Help set up', icon: 'volunteer_activism', primary: true } : { k: 'remind', label: 'Remind', icon: 'notifications' };
      const sc = issue ? 'bad' : stage >= 3 ? 'good' : (stage === 0 && !nm) ? 'none' : 'bad';
      return { sc, insured: (r.ins || []).includes(e.id), e, id: e.id, idx: e.idx, nm, title: nm || 'eSIM ' + e.idx, mine, minor, help, helpReason: a.reason || '', issue, stage, label, line, tone, icon, next,
        admin: admins.includes(e.who), canAdmin: !!e.who && !mine && !minor && rk(S) >= rk('claimed') && !String(e.who).startsWith('custom:'),
        color: COLOR[e.who] || (e.who || nm ? '#6B6F76' : '#9DB8D8'), ini: mine ? 'You' : nm ? nm[0].toUpperCase() : String(e.idx) };
    };
    const model = (self) => {
      const fa = (self.state && self.state.fa) || {}; const r = getR(self);
      const list = (fa.esims || []).map(e => traveler(fa, r, e));
      const n = list.length; const ready = list.filter(t => t.stage >= 3 && !t.issue).length;
      const counts = [0, 1, 2, 3, 4, 5].map(k => list.filter(t => t.stage === k).length);
      const attention = list.filter(t => t.issue || t.help && t.stage < 3 || t.stage <= 2);
      return { fa, r, list, n, ready, counts, attention, o: fa.order || { dest: { name: 'Europe' }, days: 7 } };
    };

    // ---------- rendering (plain DOM inside the phone; event delegation through data-act) ----------
    const STAGES = [['Not sent', 'mute'], ['Invited', 'wait'], ['Opened', 'wait'], ['Installed', 'ok'], ['Active', 'ok'], ['Online', 'ok']];
    const pill = t => '<span class="f2r-st ' + ({ good: 'ok', bad: 'bad', none: 'mute' })[t.sc] + '"><span class="msr" aria-hidden="true">' + t.icon + '</span>' + esc(t.label) + '</span>';
    const av = (t, big) => '<span class="f2r-av ring-' + t.sc + (big ? ' big' : '') + '" style="--c:' + t.color + '" aria-hidden="true">' + esc(t.ini) + '</span>';
    const track = t => '<span class="f2r-track" aria-hidden="true">' + [1, 3, 4, 5].map(k => '<i class="' + (t.stage >= k ? 'on' : (t.stage === k - 1 || (k === 3 && t.stage === 1)) && !t.issue ? 'next' : '') + '"></i>').join('') + '</span>';
    const btn = (act, id, label, icon, primary, extra) => '<button type="button" class="f2r-btn' + (primary ? ' p' : '') + '" data-act="' + act + '" data-id="' + (id || '') + '"' + (extra || '') + '>' + (icon ? '<span class="msr" aria-hidden="true">' + icon + '</span>' : '') + esc(label) + '</button>';
    const head = (title, back) => '<header class="f2r-head"><button type="button" class="f2r-ib" data-act="' + (back ? 'back' : 'close') + '" aria-label="' + (back ? 'Back' : 'Close') + '"><span class="msr" aria-hidden="true">' + (back ? 'arrow_back' : 'close') + '</span></button><h1>' + esc(title) + '</h1><span class="f2r-ib" aria-hidden="true"></span></header>';
    const simNote = '<p class="f2r-sim"><span class="msr" aria-hidden="true">science</span>Simulated in the Lab.</p>';

    const overview = (m) => {
      const { list, n, ready, counts, attention, o, fa } = m;
      const pct = n ? ready / n : 0;
      const admins = (fa.admins && fa.admins.length ? fa.admins : ['org']).map(w => w === 'org' ? 'You' : PEOPLE[w] || w);
      const seg = STAGES.map((s, k) => counts[k] ? '<i class="' + s[1] + '" style="flex:' + counts[k] + '" title="' + s[0] + ': ' + counts[k] + '"></i>' : '').join('');
      const legend = STAGES.map((s, k) => counts[k] ? '<span><i class="' + s[1] + '"></i>' + s[0] + ' ' + counts[k] + '</span>' : '').join('');
      const ORD = { bad: 0, none: 1, good: 2 }; const sorted = list.slice().sort((a, b) => ORD[a.sc] - ORD[b.sc] || a.idx - b.idx);
      const nBad = list.filter(t => t.sc === 'bad').length, nNone = list.filter(t => t.sc === 'none').length;
      const waiting = list.filter(t => !t.issue && !t.mine && (t.stage === 1 || t.stage === 2));
      const insN = list.filter(t => t.insured).length;
      const att0 = attention.slice(0, 3).map(t => '<li><button type="button" data-act="open" data-id="' + t.id + '">' + av(t) + '<span><b>' + esc(t.title) + '</b><small>' + esc(t.issue ? t.label : t.stage === 0 ? (t.nm ? 'Ready to send' : 'Choose a traveler') : t.stage === 1 ? 'Hasn’t opened the link' : t.help ? 'Needs help to install' : 'Needs to install') + '</small></span><span class="msr" aria-hidden="true">chevron_right</span></button></li>').join('');
      const cards = sorted.map((t, i) => '<li class="f2r-card' + (t.issue ? ' warn' : t.sc === 'bad' ? ' need' : '') + '" style="--i:' + i + '"><button type="button" class="f2r-card-main" data-act="open" data-id="' + t.id + '" aria-label="' + esc(t.title + '. ' + t.label + '. Open details') + '">' + av(t) +
        '<span class="f2r-card-t"><span class="f2r-name"><b>' + esc(t.title) + '</b>' + (t.minor ? '<span class="f2r-tag minor">Under 18</span>' : '') + (t.admin && !t.mine ? '<span class="f2r-tag">Admin</span>' : '') + (t.help && !t.issue ? '<span class="f2r-tag help">Needs help</span>' : '') + (t.insured ? '<span class="f2r-tag ins" title="Travel insurance"><span class="msr" aria-hidden="true">health_and_safety</span>Insured</span>' : '') + '</span>' +
        '<span class="f2r-sub">eSIM ' + t.idx + '</span>' + pill(t) + track(t) + '</span></button>' +
        (t.next ? btn(t.next.k, t.id, t.next.label, '', t.next.primary) : '<span class="msr f2r-chev" aria-hidden="true">chevron_right</span>') + '</li>').join('');
      return head('Your trip group') + '<div class="f2r-scroll"><section class="f2r-hero f2r-in">' +
        '<div class="f2r-hero-t"><small>' + esc(o.dest.name) + ' · ' + (o.days || 7) + ' days · ' + n + ' eSIMs</small><h2>' + (ready === n && n ? 'Everyone is ready for arrival' : ready + ' of ' + n + ' ready for arrival') + '</h2><p>Ready = installed. It switches on when they land.</p></div>' +
        '<div class="f2r-meter" role="img" aria-label="' + ready + ' of ' + n + ' ready for arrival"><span class="f2r-bar"><i style="transform:scaleX(' + pct.toFixed(3) + ')"></i></span><span class="f2r-legend"><span><i class="ok"></i>' + ready + ' ready</span>' + (nBad ? '<span><i class="bad"></i>' + nBad + ' need action</span>' : '') + (nNone ? '<span><i class="none"></i>' + nNone + ' not assigned</span>' : '') + '</span></div></section>' +
        (!nBad && !nNone ? '<section class="f2r-done f2r-in" style="--i:1"><span class="msr" aria-hidden="true">task_alt</span><span><b>All set for now</b><small>Everyone is installed.</small></span></section>' : '') +
        '<div class="f2r-sh"><h3>Travelers</h3><span class="f2r-sh-b">' + (waiting.length >= 2 ? btn('remind-all', '', 'Remind all', 'notifications') : '') + btn('organize', '', 'Organize', 'edit') + '</span></div>' + (m.r.reminded ? '<p class="f2r-sent sm"><span class="msr" aria-hidden="true">notifications_active</span>Reminders queued · ' + m.r.reminded + '. Simulated.</p>' : '') + '<ul class="f2r-list">' + cards + '</ul>' +
        '<button type="button" class="f2r-xcard f2r-in" style="--i:2" data-act="extras" data-id=""><span class="f2r-x-ic" aria-hidden="true"><span class="msr">health_and_safety</span></span><span class="f2r-x-t"><b>Travel extras</b><small>Insurance · ' + (insN ? insN + ' of ' + n + ' covered' : 'not added') + ' · Online Doctor included</small></span><span class="msr" aria-hidden="true">chevron_right</span></button>' +
        '<section class="f2r-admins f2r-in" style="--i:2"><span class="msr" aria-hidden="true">shield_person</span><span><b>Managed by ' + esc(admins.join(', ').replace(/, ([^,]*)$/, ' and $1')) + '</b><small>Make adults admins from their eSIM. Data usage stays private.</small></span></section>' +
        ((fa.notifs || []).length ? '<section class="f2r-feed f2r-in" style="--i:3"><h3>Latest</h3><ul>' + fa.notifs.slice(0, 3).map(nt => '<li><span class="msr" aria-hidden="true">' + esc(nt.icon || 'bolt') + '</span>' + esc(String(nt.text || '').replace(/\bYou\b/, 'You')) + '</li>').join('') + '</ul></section>' : '') +
        '<div class="f2r-links">' + btn('share', '', 'Share eSIMs', 'ios_share') + '</div>' + simNote + '</div>';
    };

    const detail = (m, id) => {
      const t = m.list.find(x => x.id === id); if (!t) return overview(m);
      const { o, r } = m; const e = t.e; const isAdminViewer = true;
      const steps = [['Invited', 1, 'Link shared', 'send'], ['Opened', 2, 'In their account', 'mark_email_read'], ['Installed', 3, 'Ready for arrival', 'install_mobile'], ['Active', 4, 'On arrival', 'cell_tower'], ['Online', 5, 'Data confirmed', 'signal_cellular_alt']];
      const nowK = t.issue ? -1 : steps.findIndex(x => t.stage < x[1]);
      const tl = steps.map(([l, k, d, ic], i) => { const st = t.stage >= k ? 'done' : i === nowK ? 'now' : ''; return '<li class="' + st + '" style="--i:' + i + '"><i aria-hidden="true"><span class="msr">' + (st === 'done' ? 'check' : ic) + '</span></i><span><b>' + l + (st === 'now' ? '<em>Now</em>' : '') + '</b><small>' + d + '</small></span></li>'; }).join('');
      const fix = FIX[t.issue];
      const nextBlock = fix ? '<section class="f2r-issue f2r-in"><span class="msr" aria-hidden="true">' + t.icon + '</span><span><b>' + esc(t.label) + '</b><small>' + esc(fix.why) + '</small><span class="f2r-do"><b>What to do</b>' + fix.what.map(w => '<span>' + esc(w) + '</span>').join('') + '</span></span></section>' + '<div class="f2r-row-btns">' + fix.acts.map(a => btn(a[0], id, a[1], a[2], a[3])).join('') + btn('resolve', id, 'Mark as solved', 'check') + '</div>'
        : '<section class="f2r-next f2r-in"><span class="f2r-k">Next</span><b>' + esc(t.label) + '</b><small>' + esc(t.line) + '</small>' + (t.next ? '<div class="f2r-row-btns">' + btn(t.next.k, id, t.next.label, t.next.icon, t.next.primary) + (t.stage <= 2 && !t.mine ? btn('assist', id, 'Help with setup', 'volunteer_activism') : '') + '</div>' : '') + ((r.guide || {})[id] ? '<span class="f2r-sent sm"><span class="msr" aria-hidden="true">menu_book</span>Setup guide shared · ' + r.guide[id].at + '</span>' : '') + '</section>';
      const iccid = '8934 0761 2200 ' + String(4100 + t.idx * 37).slice(-4) + ' ' + String(31 + t.idx).padStart(2, '0');
      const iccidMasked = '•••• •••• •••• ' + iccid.slice(-7);
      const showId = r.iccid === id;
      return head(t.mine ? 'Your eSIM' : t.title, true) + '<div class="f2r-scroll">' +
        '<section class="f2r-tcard f2r-in" style="--c:' + t.color + '">' + av(t, true) + '<span><small>eSIM ' + t.idx + ' of ' + m.n + '</small><b>' + esc(t.title) + '</b><span>' + esc(o.dest.name) + ' · ' + (o.days || 7) + ' days · Unlimited data</span>' + pill(t) + '</span></section>' +
        nextBlock + '<section class="f2r-steps f2r-in" style="--i:1"><h3>Step by step</h3><ol class="f2r-tl" aria-label="Setup progress" style="--p:' + Math.max(0, Math.min(4, t.stage - 1)) / 4 + '">' + tl + '</ol></section>' +
        btn('guide', id, 'See the setup guide', 'menu_book', true, ' style="width:100%;height:46px"') +
        (t.e.who && !t.mine ? '<section class="f2r-set f2r-in" style="--i:2"><span class="msr" aria-hidden="true">shield_person</span><span><b>Group admin</b><small>' + esc(t.minor ? 'Travelers under 18 can’t be admins.' : !t.canAdmin ? (t.nm || 'They') + ' can become an admin after opening their link.' : t.admin ? t.nm + ' can share, remind and change settings.' : 'Let ' + t.nm + ' manage the group with you.') + '</small></span><button type="button" class="f2r-sw' + (t.admin ? ' on' : '') + '" role="switch" aria-checked="' + t.admin + '" aria-label="Group admin" data-act="admin" data-id="' + id + '"' + (t.canAdmin ? '' : ' disabled') + '></button></section>' : '') +
        '<button type="button" class="f2r-set f2r-xrow f2r-in" style="--i:3" data-act="extras" data-id="' + id + '"><span class="msr" aria-hidden="true">health_and_safety</span><span><b>Travel insurance</b><small>' + (t.insured ? 'Covered for this trip' : 'Not added') + ' · Online Doctor included</small></span><span class="msr" aria-hidden="true">chevron_right</span></button>' +
        '<details class="f2r-more f2r-in" style="--i:4"><summary>More about this eSIM</summary>' +
        '<section class="f2r-info"><h3>Good to know</h3><div class="f2r-tiles">' +
        [['k1', 'smartphone', 'Phone check', 'eSIM-compatible and carrier-unlocked'], ['k2', 'install_mobile', 'Installing', 'Link, 6-digit code, install on their phone'], ['k3', 'flight_land', 'On arrival', 'Holafly line for data, roaming on'], ['k4', 'sim_card', 'Has a Holafly eSIM?', 'Trip added. Nothing to install'], ['k5', 'description', 'Conditions', 'As shown at purchase']].map((x, i) => '<div class="f2r-tile ' + x[0] + '" style="--i:' + i + '"><span class="msr" aria-hidden="true">' + x[1] + '</span><b>' + x[2] + '</b><small>' + x[3] + '</small></div>').join('') + '</div>' +
        (isAdminViewer ? '<div class="f2r-id"><span><small>ICCID</small><b>' + (showId ? iccid : iccidMasked) + '</b><small>Demo number. Share only with support.</small></span>' + btn('iccid', id, showId ? 'Hide' : 'Show', '') + '</div>' : '') + btn('tech', id, 'Technical details', 'tune', false, ' style="align-self:flex-start;margin-top:6px"') + '</section></details>' +
        (false ? '<section class="f2r-set f2r-in" style="--i:3"><span class="msr" aria-hidden="true">shield_person</span><span><b>Group admin</b><small>' + esc(t.minor ? 'Travelers under 18 can’t be admins.' : !t.canAdmin ? (t.nm || 'They') + ' can become an admin after opening their link.' : t.admin ? t.nm + ' can share, remind and change settings.' : 'Let ' + t.nm + ' manage the group with you.') + '</small></span><button type="button" class="f2r-sw' + (t.admin ? ' on' : '') + '" role="switch" aria-checked="' + t.admin + '" aria-label="Group admin" data-act="admin" data-id="' + id + '"' + (t.canAdmin ? '' : ' disabled') + '></button></section>' : '') +
        (t.minor ? '<p class="f2r-note"><span class="msr" aria-hidden="true">family_restroom</span>Under 18: parental controls and web protection on. Experimental, simulated.</p>' : '') +
        '<div class="f2r-links">' + btn('assist', id, 'Assisted setup', 'volunteer_activism') + btn('back', '', 'Back to group', 'group') + '</div>' + simNote + '</div>';
    };

    const FIX = {
      expired: { why: 'Links stop working after a while if nobody opens them.', what: ['Send a new link from here.', 'The old link no longer works.'], acts: [['send', 'Send a new link', 'send', true]] },
      'no-connection': { why: 'The eSIM is active but no data is reaching the phone.', what: ['Turn airplane mode on and off.', 'Check the Holafly line is used for data and roaming is on.', 'Contact Holafly support if it continues.'], acts: [['tech', 'Open their eSIM', 'tune', true]] },
      roaming: { why: 'Data roaming is off for the Holafly line, so data can’t start.', what: ['On their phone: Settings › Cellular › Holafly › Data roaming on.'], acts: [['assist', 'Guide them', 'volunteer_activism', true]] },
      incompatible: { why: 'Some phones can’t use eSIMs at all.', what: ['Check the exact model in our compatibility list.', 'If they have another compatible phone, give this eSIM to that phone instead.', 'If not, give the eSIM to another traveler before it’s opened.'], acts: [['assist', 'Check compatibility', 'smartphone', true]] },
      locked: { why: 'Phones locked to a carrier can’t add eSIMs from other providers.', what: ['Ask their mobile carrier to unlock the phone.', 'Try again once it’s unlocked. The eSIM stays in their account.'], acts: [['assist', 'Guide them', 'volunteer_activism', true]] },
      'install-failed': { why: 'Installation stopped, often because of an unstable connection.', what: ['Connect to Wi-Fi and try again from their link.', 'Nothing is lost: the eSIM stays in their account.'], acts: [['remind', 'Send the link again', 'send', true]] },
      'no-app': { why: 'The link opens in the Holafly app.', what: ['They install Holafly from the App Store or Google Play.', 'Then they open the same link again. It still works.'], acts: [['assist', 'Help them get the app', 'download', true]] },
    };

    const SITUATIONS = [['child', 'A child', 'child_care'], ['older', 'Older relative', 'elderly'], ['noapp', 'No app or email', 'phonelink_off']];
    const assist = (m, id) => {
      const t = m.list.find(x => x.id === id); if (!t) return overview(m);
      const a = m.r.assist[id] || {}; const mode = a.mode || (t.minor ? 'child' : t.helpReason || 'older');
      const steps = [['compat', 'Phone supports eSIM and is unlocked'], ['wifi', 'Connected to Wi-Fi'], ['open', 'Link opened on their phone'], ['code', 'Email code confirmed'], ['install', 'eSIM installed'], ['arrival', 'On arrival: roaming on']];
      const done = a.steps || {}; const nDone = steps.filter(s => done[s[0]]).length;
      const TIPS = {
        child: ['Do each step with them, on their phone.', 'An email is still needed. Use one a parent can access.', 'Parental controls and web protection are on (experimental).'],
        older: ['Do it together, at home, on Wi-Fi.', 'Help them find the 6-digit code in their email.', 'Send the setup guide for arrival.'],
        noapp: ['They need the Holafly app to install.', 'An email is still needed for their account.', 'No email? Use one they can access, together.'],
      };
      return head('Assisted setup', true) + '<div class="f2r-scroll">' +
        '<section class="f2r-hero sm f2r-in"><div class="f2r-hero-t"><small>' + esc(t.title) + ' · eSIM ' + t.idx + '</small><h2>Help ' + esc(t.mine ? 'yourself' : t.nm || 'this traveler') + ' get set up</h2><p>You guide. Some steps happen on their phone.</p></div></section>' +
        '<div class="f2r-chips" role="radiogroup" aria-label="Situation">' + SITUATIONS.map(s => '<button type="button" role="radio" aria-checked="' + (mode === s[0]) + '" class="f2r-chip' + (mode === s[0] ? ' on' : '') + '" data-act="mode" data-id="' + id + '" data-v="' + s[0] + '"><span class="msr" aria-hidden="true">' + s[2] + '</span>' + esc(s[1]) + '</button>').join('') + '</div>' +
        '<section class="f2r-two f2r-in" style="--i:1"><div><h3><span class="msr" aria-hidden="true">person</span>What you can do</h3><ul>' + TIPS[mode].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
        '<div><h3><span class="msr" aria-hidden="true">smartphone</span>Must happen on their phone</h3><ul><li>Open the link and confirm the code</li><li>Install the eSIM</li><li>Turn on roaming on arrival</li></ul><small>Holafly can’t skip these steps.</small></div></section>' +
        '<section class="f2r-check f2r-in" style="--i:2"><h3>Your checklist <small>' + nDone + ' of ' + steps.length + '</small></h3><ul>' + steps.map(s => '<li><button type="button" role="checkbox" aria-checked="' + !!done[s[0]] + '" class="' + (done[s[0]] ? 'on' : '') + '" data-act="step" data-id="' + id + '" data-v="' + s[0] + '"><i aria-hidden="true"></i>' + esc(s[1]) + '</button></li>').join('') + '</ul><small class="f2r-mute">Just for you. It doesn’t change their eSIM.</small></section>' +
        '<div class="f2r-links">' + (t.stage === 0 ? btn(t.nm ? 'send' : 'assign', id, t.nm ? 'Send their eSIM' : 'Assign a traveler', 'send', true) : t.stage <= 2 ? btn('remind', id, 'Send the link again', 'send', true) : '') + btn('guide', id, 'Setup guide', 'menu_book') + btn('back', '', 'Back', 'arrow_back') + '</div>' + simNote + '</div>';
    };

    const organize = (m) => {
      const ed = m.r.edit;
      const rows = m.list.map(t => {
        const a = m.r.assign[t.id] || {}; const locked = !!t.e.who; // the engine already knows who has it: label only
        const editing = ed === t.id;
        return '<li class="f2r-org' + (editing ? ' open' : '') + '">' + '<div class="f2r-org-h">' + av(t) + '<span><b>' + esc(t.title) + '</b><small>eSIM ' + t.idx + ' · ' + esc(locked ? (t.mine ? 'Yours' : 'Shared with ' + t.nm) : t.nm ? 'Not sent yet' : 'Not assigned') + '</small></span>' +
          (t.mine ? '' : btn(editing ? 'edit-cancel' : 'edit', t.id, editing ? 'Cancel' : locked ? 'Setup needs' : t.nm ? 'Edit' : 'Assign', '')) + '</div>' +
          (editing ? '<div class="f2r-org-f">' + (locked ? '' : '<label>Traveler name <small>(optional)</small><input type="text" maxlength="30" data-f="name" value="' + esc(a.name || '') + '" placeholder="e.g. Grandma Rosa" autocomplete="off"></label><div class="f2r-chips">' + ['Harsh', 'Mariana', 'Joan', 'Daniela', 'Chris'].map(p => '<button type="button" class="f2r-chip" data-act="pick" data-id="' + t.id + '" data-v="' + p + '">' + p + '</button>').join('') + '</div>') +
          '<label class="f2r-tog"><input type="checkbox" data-f="minor"' + ((a.minor || t.minor) ? ' checked' : '') + (t.e.minor ? ' disabled' : '') + '> Under 18</label>' +
          '<label class="f2r-tog"><input type="checkbox" data-f="help"' + (a.help ? ' checked' : '') + '> Needs help with setup</label>' +
          '<label class="f2r-sel">Why<select data-f="reason"><option value="">Choose…</option>' + [['child', 'A child'], ['older', 'An older family member'], ['noapp', 'Doesn’t use the app or email']].map(o2 => '<option value="' + o2[0] + '"' + (a.reason === o2[0] ? ' selected' : '') + '>' + o2[1] + '</option>').join('') + '</select></label>' +
          '<p class="f2r-mute">Just a label. Nothing is sent or transferred.</p>' + btn('save', t.id, 'Save', 'check', true) + '</div>' : '') + '</li>';
      }).join('');
      return head('Organize travelers', true) + '<div class="f2r-scroll"><p class="f2r-lead f2r-in">Note who gets each eSIM and who needs help.</p><ul class="f2r-orgs">' + rows + '</ul>' + simNote + '</div>';
    };

    const CH = [['whatsapp', 'WhatsApp', 'chat'], ['link', 'Copy link', 'link'], ['email', 'Email', 'mail'], ['more', 'More', 'ios_share']];
    const guide = (m, id, self) => {
      const t = m.list.find(x => x.id === id); if (!t) return overview(m);
      const r = m.r; const plat = r.gplat || ((self.state.labDevice || 'ios') === 'android' ? 'android' : 'ios');
      const sent = (r.guide || {})[id];
      const who = t.mine ? 'your phone' : (t.nm ? t.nm + '’s phone' : 'their phone');
      const hasGuide = !!(window.customElements && customElements.get('er-ios-guide'));
      const fallback = [['settings', 'Open Settings'], ['signal_cellular_alt', 'Cellular › Holafly line'], ['swap_vert', 'Use Holafly for data'], ['public', 'Turn on Data Roaming'], ['check_circle', 'Wait for the signal']]
        .map((x, i) => '<li style="--i:' + i + '"><span class="msr" aria-hidden="true">' + x[0] + '</span><b>' + (i + 1) + '</b>' + x[1] + '</li>').join('');
      return head('Setup guide', true) + '<div class="f2r-scroll f2r-gd">' +
        '<section class="f2r-hero sm f2r-in"><div class="f2r-hero-t"><small>' + esc(t.title) + ' · eSIM ' + t.idx + '</small><h2>Switching the eSIM on</h2><p>What to do on ' + esc(who) + ' after landing in ' + esc(m.o.dest.name) + '.</p></div></section>' +
        '<div class="f2r-seg2" role="radiogroup" aria-label="Phone">' + [['ios', 'iPhone'], ['android', 'Android']].map(p => '<button type="button" role="radio" aria-checked="' + (plat === p[0]) + '" class="' + (plat === p[0] ? 'on' : '') + '" data-act="gplat" data-id="' + id + '" data-v="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>' +
        (hasGuide ? '<div class="f2r-gd-guide f2r-in" style="--i:1"><er-ios-guide mode="arrival" variant="hero" model="' + (plat === 'android' ? 'Pixel 9' : 'iPhone 15') + '" dest="' + esc(m.o.dest.name) + '" platform="' + plat + '"></er-ios-guide></div>' : '<ol class="f2r-gd-steps f2r-in">' + fallback + '</ol>') +
        (sent ? '<p class="f2r-sent"><span class="msr" aria-hidden="true">check_circle</span>Guide shared ' + (sent.via === 'link' ? 'by link' : 'on ' + sent.label) + ' · ' + sent.at + '. Simulated.</p>' : '') +
        '</div><div class="f2r-foot">' + btn('gsend', id, sent ? 'Send again' : 'Send guide', 'send', true, ' style="width:100%;height:48px"') + '</div>' +
        '<div class="f2r-dim" data-act="gclose" hidden></div><div class="f2r-sheet" hidden role="dialog" aria-label="Send the setup guide"><span class="f2r-grab" aria-hidden="true"></span><b>Send the setup guide</b><small>To ' + esc(t.mine ? 'yourself' : t.nm || 'this traveler') + '. They can open it any time.</small><div class="f2r-chs">' +
        CH.map(c => '<button type="button" class="f2r-ch" data-act="gch" data-id="' + id + '" data-v="' + c[0] + '"><span class="msr" aria-hidden="true">' + c[2] + '</span>' + c[1] + '</button>').join('') + '</div><small class="f2r-mute">Simulated in the Lab. Nothing is sent.</small></div>' + '';
    };
    const extras = (m, post) => {
      const r = m.r; const bought = r.insBought || 0; const ins = r.ins || [];
      const left = bought ? Math.max(0, bought - ins.length) : null;
      const rows = m.list.map(t => { const on = ins.includes(t.id); const dis = !on && bought && left === 0; return '<li class="f2r-xp">' + av(t) + '<span><b>' + esc(t.title) + '</b><small>' + (on ? 'Covered for this trip' : 'Not covered') + '</small></span><button type="button" class="f2r-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Travel insurance for ' + esc(t.title) + '" data-act="x-ins" data-id="' + t.id + '"' + (dis ? ' disabled' : '') + '></button></li>'; }).join('');
      return (post ? '<header class="f2r-head"><span class="f2r-ib" aria-hidden="true"></span><h1>Travel extras</h1><button type="button" class="f2r-ib" data-act="x-done" aria-label="Skip"><span class="msr" aria-hidden="true">close</span></button></header>' : head('Travel extras', true)) +
        '<div class="f2r-scroll f2r-gd">' +
        '<section class="f2r-hero sm f2r-in"><div class="f2r-hero-t">' + (post ? '<small>Payment done · ' + esc(m.o.dest.name) + '</small>' : '') + '<h2>' + (post ? 'Protect who needs it' : 'Travel extras') + '</h2><p>Choose who gets each extra. You can change it later.</p></div></section>' +
        (bought ? '<p class="f2r-sent"><span class="msr" aria-hidden="true">receipt_long</span>You added insurance for ' + bought + ' at checkout. ' + (left ? left + ' still to assign.' : 'All assigned.') + '</p>' : '') +
        '<section class="f2r-xs f2r-in" style="--i:1"><div class="f2r-xs-h"><span class="f2r-x-ic" aria-hidden="true"><span class="msr">health_and_safety</span></span><span><b>Travel insurance</b><small>Medical and trip cover, per traveler</small></span><span class="f2r-x-n">' + ins.length + '/' + m.n + '</span></div><ul>' + rows + '</ul></section>' +
        '<section class="f2r-xs doc f2r-in" style="--i:2"><div class="f2r-xs-h"><span class="f2r-x-ic" aria-hidden="true"><span class="msr">stethoscope</span></span><span><b>Online Doctor</b><small>24/7 telemedicine</small></span><span class="f2r-x-inc">Included for everyone</span></div></section>' +
        '<p class="f2r-sim"><span class="msr" aria-hidden="true">science</span>Simulated in the Lab. No charge.</p></div>' +
        '<div class="f2r-foot">' + btn('x-done', '', post ? (ins.length ? 'Continue' : 'Skip for now') : 'Done', post && ins.length ? 'arrow_forward' : '', true, ' style="width:100%;height:48px"') + '</div>';
    };
    const html = (self) => { const m = model(self); const v = m.r.view; const fa0 = (self.state && self.state.fa) || {}; if (fa0.view === 'success') return extras(m, true);
      return v === 'extras' ? extras(m, false) : v === 'guide' ? guide(m, m.r.id, self) : v === 'traveler' ? detail(m, m.r.id) : v === 'assist' ? assist(m, m.r.id) : v === 'organize' ? organize(m) : overview(m); };

    // ---------- actions ----------
    const act = (self, k, id, val, root) => {
      const r = getR(self); const fa = self.state.fa || {}; const e = (fa.esims || []).find(x => x.id === id);
      const F1 = HOLAFLY_LAB.FLOWS['FA-01'];
      log(self, 'fa2r_action', { k, esim: id || undefined });
      if (k === 'close') { setFa(self, { open: false, sheet: '' }); setR(self, { view: 'overview', id: '' }); return; }
      if (k === 'back' && r.view === 'extras') { setR(self, { view: r.from === 'traveler' ? 'traveler' : 'overview', from: '' }); return; }
      if (k === 'back') { setR(self, { view: (r.view === 'assist' || r.view === 'guide') && (r.from === 'traveler' || r.from === 'assist') ? r.from : 'overview', from: '', edit: '' }); return; }
      if (k === 'open') { setR(self, { view: 'traveler', id }); return; }
      if (k === 'organize' || k === 'assign') { setR(self, { view: 'organize', edit: k === 'assign' ? id : '' }); return; }
      if (k === 'edit') { setR(self, { edit: id }); return; }
      if (k === 'edit-cancel') { setR(self, { edit: '' }); return; }
      if (k === 'pick') { const inp = root.querySelector('.f2r-org.open input[data-f="name"]'); if (inp) inp.value = val; if (val === '-') { const mi = root.querySelector('.f2r-org.open input[data-f="minor"]'); if (mi) mi.checked = true; } return; }
      if (k === 'save') {
        const box = root.querySelector('.f2r-org.open'); if (!box) return; const g = f => box.querySelector('[data-f="' + f + '"]');
        const name = g('name') ? String(g('name').value || '').trim().slice(0, 30) : ((r.assign[id] || {}).name || '');
        const rec = { name, minor: !!(g('minor') && g('minor').checked), help: !!(g('help') && g('help').checked), reason: g('reason') ? g('reason').value : '' };
        setR(self, x => ({ edit: '', assign: Object.assign({}, x.assign, { [id]: rec }) }));
        log(self, 'fa2r_traveler_organized', { esim: id, named: !!name, help: rec.help, minor: rec.minor }); return;
      }
      if (k === 'send') { const a = r.assign[id] || {}; setFa(self, { sheet: 'send', sheetFor: id, sendName: a.name || (e && e.who && PEOPLE[e.who]) || '', sendEmail: '', sendErr: '', sendMinor: !!(a.minor || (e && e.minor)) }); if (r.issue[id] === 'expired') setR(self, x => ({ issue: Object.assign({}, x.issue, { [id]: '' }) })); return; }
      if (k === 'remind') { if (F1 && F1.remind) F1.remind(self, id); return; }
      if (k === 'install') { setFa(self, { view: 'esim', sheetFor: id, back: 'manage', sheet: '' }); return; }
      if (k === 'tech') { setFa(self, { view: 'esim', sheetFor: id, back: 'manage', sheet: '' }); return; }
      if (k === 'guide') { setR(self, { view: 'guide', id, from: r.view === 'guide' ? r.from : r.view }); return; }
      if (k === 'gplat') { setR(self, { gplat: val }); return; }
      if (k === 'gsend' || k === 'gclose') { const sh = root.querySelector('.f2r-sheet'); const dm = root.querySelector('.f2r-dim'); if (sh && dm) { sh.hidden = k === 'gclose'; dm.hidden = k === 'gclose'; if (!sh.hidden) { const b0 = sh.querySelector('button'); if (b0) b0.focus(); } } return; }
      if (k === 'gch') { const c = CH.find(x => x[0] === val) || CH[0]; const d = new Date(); const at = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        if (val === 'link') { try { navigator.clipboard && navigator.clipboard.writeText('https://holafly.com/guide/demo-' + id).catch(() => {}); } catch (e2) {} }
        setR(self, x => ({ guide: Object.assign({}, x.guide || {}, { [id]: { via: val, label: c[1], at } }) })); log(self, 'fa2r_guide_sent', { esim: id, channel: val }); return; }
      if (k === 'extras') { setR(self, { view: 'extras', from: r.view, id: id || r.id }); return; }
      if (k === 'x-ins') { setR(self, x => { const cur = (x.ins || []).slice(); const i = cur.indexOf(id); if (i >= 0) cur.splice(i, 1); else if (!x.insBought || cur.length < x.insBought) cur.push(id); return { ins: cur }; }); log(self, 'fa2r_insurance_toggled', { esim: id }); return; }
      if (k === 'x-done') { const fa1 = self.state.fa || {}; if (fa1.view === 'success') { setR(self, { xdone: true }); log(self, 'fa2r_extras_after_payment', { insured: (r.ins || []).length }); return; } setR(self, { view: r.from === 'traveler' ? 'traveler' : 'overview', from: '' }); return; }
      if (k === 'share') { setFa(self, { view: 'share', back: 'manage', sheet: '' }); return; }
      if (k === 'remind-all') { const L2 = model(self).list.filter(t => !t.issue && !t.mine && (t.stage === 1 || t.stage === 2)); L2.forEach(t => { if (F1 && F1.remind) F1.remind(self, t.id, true); }); const d = new Date(); setR(self, { reminded: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') }); log(self, 'fa2r_remind_all', { n: L2.length }); return; }
      if (k === 'assist' || k === 'fix') { setR(self, { view: k === 'fix' ? 'traveler' : 'assist', id, from: r.view }); return; }
      if (k === 'mode') { setR(self, x => ({ assist: Object.assign({}, x.assist, { [id]: Object.assign({}, x.assist[id] || {}, { mode: val }) }) })); return; }
      if (k === 'step') { setR(self, x => { const cur = Object.assign({}, x.assist[id] || {}); cur.steps = Object.assign({}, cur.steps || {}, { [val]: !(cur.steps || {})[val] }); return { assist: Object.assign({}, x.assist, { [id]: cur }) }; }); return; }
      if (k === 'resolve') { setR(self, x => ({ issue: Object.assign({}, x.issue, { [id]: '' }) })); if (e && (e.issue || e.linkState === 'expired')) self.setState(x => ({ fa: Object.assign({}, x.fa, { esims: x.fa.esims.map(z => z.id === id ? Object.assign({}, z, { issue: '' }) : z) }) })); return; }
      if (k === 'iccid') { setR(self, { iccid: r.iccid === id ? '' : id }); return; }
      if (k === 'admin') { if (!e || !e.who) return; const cur = fa.admins && fa.admins.length ? fa.admins : ['org']; const on = !cur.includes(e.who); setFa(self, { admins: on ? cur.concat(e.who) : cur.filter(w => w !== e.who), notifs: [{ text: (PEOPLE[e.who] || e.who) + (on ? ' is now a group admin' : ' is no longer a group admin'), icon: 'shield_person' }].concat(fa.notifs || []).slice(0, 5) }); log(self, on ? 'fa2r_admin_granted' : 'fa2r_admin_dismissed', { esim: id }); return; }
    };

    // ---------- mount / unmount ----------
    let host = null, lastSig = '', lastView = '', watch = null;
    const visible = self => {
      if (!engineOn(self)) return false;
      const fa = self.state.fa || {}; const r = getR(self);
      return !!fa.open && !!fa.order && (fa.persp || 'org') === 'org' && !fa.sheet && r.on && (fa.view === 'manage' || (fa.view === 'success' && !r.xdone));
    };
    const unmount = () => { if (host && host.parentNode) host.parentNode.removeChild(host); host = null; lastSig = ''; lastView = ''; document.documentElement.removeAttribute('data-f2'); };
    const tick = (self) => {
      try {
        const on = engineOn(self);
        if (on) document.documentElement.setAttribute('data-f2', '1'); else document.documentElement.removeAttribute('data-f2');
        if (on) { const nt = document.querySelector('[data-lab="FA-01-rx-home"] [data-test="lab.fa.rh-note"]'); if (nt && /Ask to be an admin/.test(nt.textContent)) nt.textContent = 'Only admins can share eSIMs and change settings. Lucas can make you an admin.'; }
        if (!visible(self)) { if (host && host.parentNode) host.parentNode.removeChild(host); host = null; lastSig = ''; lastView = ''; return; }
        // mounted INSIDE the engine's workspace: the engine makes everything outside it inert while it is open (modal)
        const phone = document.querySelector('[data-lab="FA-01-workspace"]'); if (!phone) return;
        if (!host || !host.isConnected || host.parentElement !== phone) { if (host && host.parentNode) host.parentNode.removeChild(host);
          host = document.createElement('div'); host.className = 'f2r'; host.setAttribute('data-lab', 'FA-02-readiness'); host.setAttribute('data-test', 'lab.fa2r.layer');
          host.addEventListener('click', ev => { const b = ev.target.closest('[data-act]'); if (!b || b.disabled) return; ev.preventDefault(); act(HOLAFLY_LAB._self, b.getAttribute('data-act'), b.getAttribute('data-id') || '', b.getAttribute('data-v') || '', host); });
          phone.appendChild(host);
        }
        const out = html(self); const r = getR(self); const viewKey = r.view + ':' + r.id;
        if (out === lastSig) return;
        const sc = host.querySelector('.f2r-scroll'); const top = sc && viewKey === lastView ? sc.scrollTop : 0;
        host.classList.toggle('still', viewKey === lastView || reduceMotion());
        host.innerHTML = out; lastSig = out;
        const sc2 = host.querySelector('.f2r-scroll'); if (sc2) sc2.scrollTop = top;
        if (viewKey !== lastView) { const h = host.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} } }
        lastView = viewKey;
      } catch (e) { /* never break the app */ }
    };
    const schedule = (self) => {
      clearTimeout(R._t); R._t = setTimeout(() => tick(HOLAFLY_LAB._self || self), 0);
      if (!watch) watch = setInterval(() => { const s2 = HOLAFLY_LAB._self; if (!s2) return; if (!engineOn(s2)) { unmount(); clearInterval(watch); watch = null; } }, 600);
    };
    return { schedule, unmount, blank, model };
  })();
  flow.readiness = R;
  return flow;
})());
