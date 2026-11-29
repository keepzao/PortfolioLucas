// HU-01 · Heads Up — manifest (19-out-2026). Contextual capability: no tab. Namespace `hu`.
// Evidence (Heads Up - Market Research.dc.html): ranked 5th of 17 in the idea prioritization MaxDiff
// (n=348: 46 Holafly customers + 302 non-customers) — «untested, not rejected». Recommendation: few,
// trip-relevant alerts, official sources, one next action. USGS/GDACS/official advisories are POTENTIAL
// sources only. Every event here is a SIMULATED fixture; nothing is live monitoring or dispatch.
// V1 = manual alert management. V2 = «Ask Ola what this means» inside the same alert (simulated).
(function () {
  const A = {
    rain: { id: 'a-rain', type: 'weather', icon: 'rainy', sev: 'moderate', certainty: 'predicted', status: 'active', affects: 'i3', affectsDate: '2026-11-13', affectsFrom: '13:00', affectsTo: '18:00', affectsOutdoor: true,
      title: 'Heavy rain likely on Friday afternoon', where: 'Tokyo · Nov 13, 13:00–18:00',
      what: 'Forecast models show heavy rain over central Tokyo on Friday afternoon.', impact: 'Outdoor plans that afternoon may be uncomfortable or closed.', action: 'Keep outdoor stops for the morning, or have an indoor backup.',
      source: 'Japan Meteorological Agency forecast format · simulated data', time: 'Updated 08:40' },
    flightP: { id: 'a-flight', type: 'flight', icon: 'flight', sev: 'moderate', certainty: 'predicted', status: 'active',
      title: 'Your flight may leave about 45 min late', where: 'JL 43 · MAD → HND · Nov 11',
      what: 'The incoming aircraft is running late. The airline has not announced a delay.', impact: 'Arrival could move from 18:55 to about 19:40.', action: 'No action yet. We\u2019ll tell you if the airline confirms.',
      source: 'Prediction from aircraft position · simulated data', time: 'Updated 10:05' },
    flightO: { id: 'a-flight', type: 'flight', icon: 'flight', sev: 'moderate', certainty: 'official', status: 'active',
      title: 'Delay confirmed: new departure 13:25', where: 'JL 43 · MAD → HND · Nov 11',
      what: 'The airline confirmed a 50 minute delay.', impact: 'New arrival 19:45. Your hotel check-in still works.', action: 'Check your airline app for gate changes.',
      source: 'Airline status · simulated data (demo of an official notice)', time: 'Updated 10:40' },
    quake: { id: 'a-quake', type: 'natural', icon: 'earthquake', sev: 'high', certainty: 'simulated', status: 'active',
      title: 'Earthquake reported near Tokyo', where: 'Off Chiba coast · M5.1 · 12 min ago',
      what: 'A moderate earthquake was reported offshore. No tsunami warning in this scenario.', impact: 'Trains may pause for safety checks. Buildings in Tokyo are built for this.', action: 'If indoors, stay put. Follow staff and local announcements.',
      source: 'Modeled on USGS / JMA notices · SIMULATED event, not real', time: '12 min ago' },
    conn: { id: 'a-conn', type: 'connectivity', icon: 'signal_cellular_connected_no_internet_0_bar', sev: 'low', certainty: 'simulated', status: 'active',
      title: 'Your connection may be weak in Hakone', where: 'Hakone · day trip Nov 15',
      what: 'Mountain areas often have patchy coverage.', impact: 'Maps and messages may load slowly.', action: 'Save what you need offline before you go.',
      source: 'Coverage pattern · simulated data', time: 'Yesterday' },
  };
  const opted = (alerts, extra) => ({ hu: Object.assign({ optIn: true, alerts }, extra || {}) });
  HOLAFLY_LAB.register({
    id: 'HU-01', slug: 'heads-up', label: 'Heads Up', status: 'test-ready',
    baseline: 'prod', owner: 'Innovation Lab', targetMoment: 'in-trip', modes: true,
    dataMode: 'SIMULATED', targetUser: 'Traveller with an upcoming or ongoing trip',
    hypothesis: 'Few, trip-relevant alerts that say what changed, how sure it is, what it means for the trip and one safe next action build calm confidence without becoming noise.',
    researchQuestion: 'Can participants tell an official notice from a prediction, understand impact and act? In V2, does Ola\u2019s explanation help without overstepping?',
    participantTask: 'Something may affect your Tokyo trip. Find out what, how sure it is, and what you should do.',
    primarySuccessSignal: 'Participant names source/certainty and the next action, and acknowledges the alert.',
    failureSignal: 'Participant treats a prediction as confirmed, or believes Holafly provides live monitoring or emergency response.',
    surfaces: ['home', 'notifications'], devices: ['ios', 'android'], deviceAxis: false, dependencies: [],
    lastUpdated: '2026-10-19',
    variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'Calm alerts' }],
    defaultScenario: 'hu-opt-in',
    scenarios: [
      { id: 'hu-opt-in', label: 'Not turned on yet', hint: 'Opt-in card on Home', patch: { hu: { optIn: false } } },
      { id: 'hu-onboarding', label: 'Turn on Heads Up', hint: 'Alert types · threshold · cap', patch: { hu: { optIn: false, view: 'onboard' } } },
      { id: 'hu-all-clear', label: 'All clear', hint: 'Quiet state on Home', patch: opted([]) },
      { id: 'hu-weather', label: 'Bad weather vs a plan', hint: 'Predicted · affects an outdoor stop', patch: opted([A.rain]) },
      { id: 'hu-flight-predicted', label: 'Flight delay · predicted', hint: 'Not confirmed by airline', patch: opted([A.flightP]) },
      { id: 'hu-flight-official', label: 'Flight delay · confirmed', hint: 'Official notice (simulated)', patch: opted([A.flightO]) },
      { id: 'hu-quake', label: 'Natural event', hint: 'High severity · simulated', patch: opted([A.quake, A.rain]) },
      { id: 'hu-conn', label: 'Connectivity issue', hint: 'Hands off to Fix My Connection if on', patch: opted([A.conn], { prefs: { weather: true, flight: true, natural: true, connectivity: true, threshold: 'all', cap: 2, share: false } }) },
      { id: 'hu-source-down', label: 'Source unavailable', hint: 'Could not refresh', patch: opted([A.rain], { sourceDown: true }) },
      { id: 'hu-source-down-clear', label: 'Source unavailable · no alerts', hint: 'Never says «all clear» when it can’t check', patch: opted([], { sourceDown: true }) },
      { id: 'hu-filtered', label: 'Settings filter alerts', hint: 'Important only · 1 a day · 2 muted', patch: opted([A.quake, A.rain, A.conn], { prefs: { weather: true, flight: true, natural: true, connectivity: true, threshold: 'important', cap: 1, share: false } }) },
      { id: 'hu-resolved', label: 'Acknowledged & resolved', hint: 'History in Notifications', patch: opted([Object.assign({}, A.rain, { status: 'acknowledged' }), Object.assign({}, A.flightO, { status: 'resolved' })], { view: 'history' }) },
      { id: 'hu-contact', label: 'Trusted contact (concept)', hint: 'Opt-in sharing, stops at trip end', patch: opted([], { view: 'prefs' }) },
      { id: 'hu-ola-explain', label: 'V2 · Ask Ola about an alert', hint: 'Known / unknown · proposal to approve', mode: 'v2', patch: opted([A.rain], { view: 'detail', sel: 'a-rain' }) },
    ],
  });
  window.HOLAFLY_HU_FIXTURES = A;
})();

;
// HU-01 · flow — calm, trip-aware alerts. Namespace `hu`. Reads tp.* ONLY via read-only adapter
// (affected plan item); writes tp.* only after explicit Approve in V2. FC-01 handoff when FC is on.
HOLAFLY_LAB.registerFlow('HU-01', (function () {
  const flow = {};
  flow.defaultState = function () { return { hu: {
    optIn: false, view: '', sel: '', alerts: [], sourceDown: false,
    prefs: { weather: true, flight: true, natural: true, connectivity: true, threshold: 'important', cap: 2, share: false },
    draftPrefs: null, ola: {}, undo: null, refreshing: false,
  } }; };
  const set = (self, patch) => self.setState(x => ({ hu: Object.assign({}, x.hu, patch) }));
  const log = (self, n, x) => HOLAFLY_LAB.log(self, n, x || {});
  const SEV = { high: 3, moderate: 2, low: 1 };
  const CERT = { official: ['Confirmed (simulated)', 'success'], predicted: ['Prediction', 'info'], simulated: ['Simulated event', 'neutral'] };
  // 20-out: settings decide what reaches Home/Notifications. History keeps everything (it's the record).
  flow.passes = (a, p) => { p = p || {}; if (p[a.type] === false) return false; if ((p.threshold || 'important') === 'important' && a.sev === 'low') return false; return true; };
  // 20-out: semantic match (place/date/time window/outdoor), never a fixture idea id. Works for ideas the user creates.
  flow.affectsEntry = function (a, trip, e) {
    if (!a || !trip || !e) return false;
    const tpF = HOLAFLY_LAB.FLOWS['TP-01']; if (!tpF) return false;
    const idea = (trip.ideas || []).find(i => i.id === e.idea) || {};
    const P = (tpF.PLACES || {})[idea.place] || null;
    if (a.affectsPlace && idea.place === a.affectsPlace) return true;
    if (!a.affectsDate) return false;
    const day = tpF.days(trip).find(d => ((trip.plan || {})[d.key] || []).some(x => x.id === e.id));
    if (!day || day.iso !== a.affectsDate) return false;
    if (a.affectsFrom && e.time < a.affectsFrom) return false;
    if (a.affectsTo && e.time > a.affectsTo) return false;
    if (a.affectsOutdoor && !(P && P.outdoor)) return false;
    return true;
  };
  flow.vals = function (self) {
    const s = self.state; const hu = s.hu || flow.defaultState().hu;
    const ola = !!(s.labOla || {})['HU-01'];
    const flags = HOLAFLY_LAB.resolve(self).flags || {};
    const offline = (s.labConn || 'online') === 'offline';
    const v = {};
    // trip context adapter (TP if on, else a plainly labelled sample saved trip)
    const tpFlow = HOLAFLY_LAB.FLOWS['TP-01'];
    const tpTrip = flags.TP_01 && tpFlow ? ((s.tp || {}).trips || [])[0] || null : null;
    v.huTripLabel = tpTrip ? tpTrip.name + ' · Trip Planning' : 'Tokyo · Nov 12 → 16 · sample saved trip';
    const alerts = hu.alerts || [];
    const prefs = hu.prefs || {};
    const activeAll = alerts.filter(a => a.status === 'active').sort((a, b) => SEV[b.sev] - SEV[a.sev]);
    const passing = activeAll.filter(a => flow.passes(a, prefs));
    const active = passing.slice(0, prefs.cap || 2);
    const muted = activeAll.length - active.length;
    const top = active[0] || null;
    const affected = a => {
      if (!tpTrip || !a) return null;
      let hit = null; const days = tpFlow.days(tpTrip);
      Object.keys(tpTrip.plan || {}).forEach(k => (tpTrip.plan[k] || []).forEach(e => { if (!hit && flow.affectsEntry(a, tpTrip, e)) hit = { k, e, label: ((days.find(d => d.key === k) || {}).label || k) + ' · ' + e.time, title: tpFlow.ideaTitle(tpTrip, (tpTrip.ideas || []).find(i => i.id === e.idea) || {}) }; }));
      return hit;
    };
    v.huMutedOn = hu.optIn && muted > 0;
    v.huMutedText = muted + (muted === 1 ? ' alert is' : ' alerts are') + ' muted by your settings · see history';
    // ---- Home
    v.huHomeOptIn = !hu.optIn;
    v.huHomeAlert = hu.optIn && !!top;
    v.huHomeClear = hu.optIn && !top;
    v.huHomeTitle = top ? top.title : '';
    v.huHomeSub = top ? (CERT[top.certainty] || [''])[0] + ' · ' + top.where + (hu.sourceDown ? ' · couldn’t refresh' : '') : '';
    v.huHomeIcon = top ? top.icon : 'notifications';
    v.huHomeHigh = !!top && top.sev === 'high';
    v.huHomeIconBox = 'width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;background:' + (top && top.sev === 'high' ? 'var(--color-magenta-100)' : 'var(--color-yellow-100, #FFF7D1)');
    v.huHomeIconColor = 'font-size:24px;color:' + (top && top.sev === 'high' ? 'var(--color-magenta-500)' : 'var(--color-yellow-700, #835617)');
    v.huHomeMore = active.length > 1 ? '+' + (active.length - 1) + ' more in Heads Up' : '';
    v.huHomeMoreOn = active.length > 1;
    v.huHomeOpen = () => { set(self, { view: 'detail', sel: top.id }); log(self, 'feature_opened', { feature: 'HU-01', from: 'home', alert: top.id }); };
    v.huSourceDown = !!hu.sourceDown;
    // 21-out: «All clear» only when nothing applies. An acknowledged alert still applies; a muted one is hidden by settings, not gone.
    const acked = alerts.filter(a => a.status === 'acknowledged');
    const trulyClear = !hu.sourceDown && !acked.length && !muted;
    v.huClearTitle = hu.sourceDown ? 'Heads Up · Couldn’t check' : acked.length ? 'Heads Up · Nothing new' : muted ? 'Heads Up · Quiet' : 'Heads Up · All clear';
    v.huClearIcon = hu.sourceDown ? 'cloud_off' : trulyClear ? 'verified_user' : 'notifications_paused';
    v.huClearIconStyle = 'font-size:22px;color:' + (trulyClear ? 'var(--color-green-500, #1a9c66)' : 'var(--icon-secondary)');
    v.huClearSub = hu.sourceDown ? 'Sources unavailable · last checked 08:40' : acked.length ? acked[0].title + ' · seen · we’ll tell you if it changes' : muted ? 'Nothing above your settings · ' + muted + ' muted' : 'Nothing affects your trip right now';
    v.huStartOptIn = () => { set(self, { view: 'onboard', draftPrefs: Object.assign({}, hu.prefs) }); log(self, 'entry_seen', { feature: 'HU-01' }); };
    v.huOpenHistory = () => set(self, { view: 'history' });
    v.huOpenPrefs = () => set(self, { view: 'prefs', draftPrefs: Object.assign({}, hu.prefs) });
    v.huOverlayOn = !!hu.view;
    ['onboard', 'detail', 'prefs', 'history'].forEach(k => { v['huV_' + k] = hu.view === k; });
    v.huClose = () => set(self, { view: hu.view === 'detail' && hu.from === 'history' ? 'history' : '', sel: '', from: '' });
    v.huHeaderTitle = ({ onboard: 'Heads Up', detail: 'Heads Up', prefs: 'Heads Up settings', history: 'Heads Up history' })[hu.view] || 'Heads Up';
    // ---- onboarding / prefs (shared editor over draftPrefs)
    const dp = hu.draftPrefs || hu.prefs;
    const sw = on => ({ track: 'position:relative;flex-shrink:0;width:50px;height:30px;border-radius:999px;transition:background .18s ease;background:' + (on ? 'var(--color-magenta-400)' : 'var(--border-neutral)'), knob: 'position:absolute;top:3px;left:' + (on ? '23px' : '3px') + ';width:24px;height:24px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:left .18s ease' });
    const setDp = patch => set(self, { draftPrefs: Object.assign({}, self.state.hu.draftPrefs || self.state.hu.prefs, patch) });
    v.huTypes = [['weather', 'Severe weather', 'rainy'], ['flight', 'Flight changes', 'flight'], ['natural', 'Natural events', 'earthquake'], ['connectivity', 'Connection trouble', 'signal_cellular_alt']].map(x => Object.assign({ label: x[1], icon: x[2], toggle: () => setDp({ [x[0]]: !dp[x[0]] }) }, sw(!!dp[x[0]])));
    const chip = on => 'flex:1;height:38px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:500;' + (on ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-500)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary)');
    v.huThresholds = [['important', 'Important only'], ['all', 'Everything relevant']].map(x => ({ label: x[1], style: chip(dp.threshold === x[0]), pick: () => setDp({ threshold: x[0] }) }));
    v.huCaps = [1, 2, 3].map(n => ({ label: n + ' a day', style: chip(dp.cap === n), pick: () => setDp({ cap: n }) }));
    const shareSw = sw(!!dp.share);
    v.huShareTrack = shareSw.track; v.huShareKnob = shareSw.knob; v.huShareOn = !!dp.share;
    v.huToggleShare = () => setDp({ share: !dp.share });
    v.huConfirmOptIn = () => {
      set(self, { optIn: true, prefs: Object.assign({}, self.state.hu.draftPrefs || hu.prefs), view: '', draftPrefs: null });
      self.flashToast('Heads Up is on for this trip'); log(self, 'task_completed', { feature: 'HU-01', task: 'opt_in' });
    };
    v.huSavePrefs = () => { set(self, { prefs: Object.assign({}, self.state.hu.draftPrefs || hu.prefs), view: '', draftPrefs: null }); self.flashToast('Settings saved'); };
    v.huTurnOff = () => { set(self, { optIn: false, view: '', prefs: Object.assign({}, hu.prefs, { share: false }) }); self.flashToast('Heads Up turned off. Sharing stopped.'); };
    // ---- detail
    const a = alerts.find(x => x.id === hu.sel) || null;
    v.huA = a ? { title: a.title, where: a.where, what: a.what, impact: a.impact, action: a.action, source: a.source, time: a.time, icon: a.icon } : { title: '', where: '', what: '', impact: '', action: '', source: '', time: '', icon: 'notifications' };
    v.huCertLabel = a ? CERT[a.certainty][0] : ''; v.huCertTone = a ? CERT[a.certainty][1] : 'info';
    v.huIsPredicted = !!(a && a.certainty === 'predicted');
    v.huIsSimulated = !!(a && a.certainty === 'simulated');
    v.huIsHigh = !!(a && a.sev === 'high');
    v.huIsConn = !!(a && a.type === 'connectivity');
    v.huIsNatural = !!(a && a.type === 'natural');
    v.huDetailIconBox = v.huHomeIconBox.replace(/background:[^;]+$/, 'background:' + (a && a.sev === 'high' ? 'var(--color-magenta-100)' : 'var(--color-yellow-100, #FFF7D1)'));
    v.huDetailIconColor = 'font-size:26px;color:' + (a && a.sev === 'high' ? 'var(--color-magenta-500)' : 'var(--color-yellow-700, #835617)');
    const aff = affected(a);
    v.huAffOn = !!aff; v.huAffTitle = aff ? aff.title : ''; v.huAffWhen = aff ? aff.label : '';
    v.huAffOpen = () => { self.setState(x => ({ tp: Object.assign({}, x.tp, { open: true, view: 'trip', section: 'itinerary', day: aff.k, activeId: (tpTrip || {}).id }), hu: Object.assign({}, x.hu, { view: '' }) })); };
    v.huStatusActive = !!(a && a.status === 'active');
    v.huStatusAck = !!(a && a.status === 'acknowledged');
    v.huStatusResolved = !!(a && a.status === 'resolved');
    const setStatus = st => { set(self, { alerts: alerts.map(x => x.id === a.id ? Object.assign({}, x, { status: st }) : x) }); log(self, st === 'acknowledged' ? 'alert_acknowledged' : 'alert_resolved', { alert: a.id }); };
    v.huAck = () => { setStatus('acknowledged'); self.flashToast('Got it. We\u2019ll tell you if anything changes.'); set(self, { view: '' }); };
    v.huResolve = () => { setStatus('resolved'); self.flashToast('Marked as resolved'); };
    v.huReopen = () => setStatus('active');
    v.huOpenSource = () => { if (hu.sourceDown || offline) { self.flashToast('Source unavailable right now. Showing last saved details.'); return; } self.flashToast('Opens the source page (simulated)'); log(self, 'source_opened', { feature: 'HU-01' }); };
    v.huCallEmergency = () => self.flashToast('Opens your phone\u2019s dialer with 119 (simulated). Holafly does not contact emergency services.');
    v.huOpOn = !!flags.OP_01;
    v.huSaveOffline = () => self.flashToast('Emergency numbers saved in your Offline Pack (simulated)');
    v.huFcOn = !!flags.FC_01; v.huFcOff = !flags.FC_01;
    v.huOpenFc = () => { self.setState(x => ({ hu: Object.assign({}, x.hu, { view: '' }), fc: Object.assign({}, x.fc, { view: 'flow', stage: (x.fc || {}).stage || 'start' }) })); log(self, 'hu_fc_handoff', {}); };
    // trusted contact (concept)
    v.huShareActive = !!(hu.prefs || {}).share;
    v.huShareStop = () => { set(self, { prefs: Object.assign({}, hu.prefs, { share: false }) }); self.flashToast('Sharing stopped'); };
    // ---- V2 · Ask Ola (simulated, confirm before writing to TP)
    const ol = (hu.ola || {})[hu.sel] || {};
    v.huOlaBtn = ola && !!a && !ol.stage;
    v.huOlaBusy = ola && ol.stage === 'busy';
    v.huOlaDone = ola && ol.stage === 'done';
    const known = a ? ({ predicted: ['This is a forecast, not an official notice.', 'Timing: ' + a.where.split(' · ').slice(1).join(' · ')], official: ['The source has confirmed this change.', a.where], simulated: ['This is a simulated event for the study.', a.where] })[a.certainty] : [];
    const unknown = a ? ({ weather: ['Exact rain intensity at each place.', 'Whether venues will close.'], flight: ['Whether the delay grows or recovers.', 'Gate changes.'], natural: ['Aftershocks cannot be predicted.', 'How long train checks will take.'], connectivity: ['Coverage at your exact spot.'] })[a.type] || [] : [];
    v.huOlaKnown = (known || []).map(k => ({ k }));
    v.huOlaUnknown = unknown.map(k => ({ k }));
    v.huOlaProv = a ? 'Ola demo · based on this alert (' + CERT[a.certainty][0].toLowerCase() + ') + your trip' : '';
    const canPropose = !!aff && a && a.type === 'weather';
    v.huOlaHasProposal = ola && ol.stage === 'done' && canPropose && !ol.decided;
    v.huOlaNoTrip = ola && ol.stage === 'done' && !canPropose;
    v.huOlaTips = a ? ({ weather: ['Move outdoor stops to the morning.', 'Pick an indoor backup nearby.'], flight: ['Nothing to change yet.', 'If it\u2019s confirmed, tell your hotel about a later check-in.'], natural: ['Follow local announcements.', 'Allow extra time for trains today.'], connectivity: ['Save maps and tickets offline before leaving.'] })[a.type].map(t => ({ t })) : [];
    v.huOlaPropText = aff ? 'Move ' + aff.title + ' from ' + aff.label + ' to the next free morning at 10:00.' : '';
    v.huOlaAsk = () => {
      if (offline) { self.flashToast('Ola needs a connection'); return; }
      set(self, { ola: Object.assign({}, hu.ola, { [a.id]: { stage: 'busy' } }) });
      log(self, 'ola_requested', { feature: 'HU-01', alert: a.id });
      window.setTimeout(() => { const x = self.state.hu; set(self, { ola: Object.assign({}, x.ola, { [a.id]: { stage: 'done' } }) }); log(self, 'ola_proposal_shown', { feature: 'HU-01' }); }, 1100);
    };
    v.huOlaDecided = ola && !!ol.decided;
    v.huOlaDecidedText = ol.decided === 'applied' ? 'Applied to your Trip Planning itinerary.' : ol.decided === 'undone' ? 'Change undone. Your plan is as before.' : 'Not applied. Your plan is unchanged.';
    v.huOlaCanUndo = ol.decided === 'applied';
    v.huOlaApprove = () => {
      if (!aff || !tpTrip) return;
      const days = tpFlow.days(tpTrip);
      self.setState(x => {
        const tp = x.tp || {}; const t = (tp.trips || []).find(z => z.id === tpTrip.id); if (!t) return {};
        const pl = {}; Object.keys(t.plan || {}).forEach(k => { pl[k] = (t.plan[k] || []).filter(e => e.id !== aff.e.id); });
        const target = Object.keys(pl).find(k => k !== aff.k && !(pl[k] || []).some(e => e.time < '12:00')) || (days[days.length - 1] || {}).key || aff.k;
        pl[target] = (pl[target] || []).concat([Object.assign({}, aff.e, { time: '10:00' })]).sort((p, q) => p.time.localeCompare(q.time));
        const nt = Object.assign({}, t, { plan: pl, activity: [{ by: 'me', text: 'moved ' + aff.title + ' (Heads Up · Ola suggestion)', t: 'Just now' }].concat(t.activity || []) });
        return { tp: Object.assign({}, tp, { trips: tp.trips.map(z => z.id === t.id ? nt : z) }), hu: Object.assign({}, x.hu, { undo: { trip: t }, ola: Object.assign({}, x.hu.ola, { [a.id]: { stage: 'done', decided: 'applied' } }), alerts: (x.hu.alerts || []).map(z => z.id === a.id ? Object.assign({}, z, { affects: z.affects }) : z) }) };
      });
      self.flashToast('Itinerary updated'); log(self, 'ola_proposal_accepted', { feature: 'HU-01' });
    };
    v.huOlaReject = () => { set(self, { ola: Object.assign({}, hu.ola, { [a.id]: { stage: 'done', decided: 'rejected' } }) }); log(self, 'ola_proposal_rejected', { feature: 'HU-01' }); };
    v.huOlaUndo = () => {
      const u = hu.undo; if (!u) return;
      self.setState(x => ({ tp: Object.assign({}, x.tp, { trips: ((x.tp || {}).trips || []).map(z => z.id === u.trip.id ? u.trip : z) }), hu: Object.assign({}, x.hu, { undo: null, ola: Object.assign({}, x.hu.ola, { [a.id]: { stage: 'done', decided: 'undone' } }) }) }));
      self.flashToast('Undone'); log(self, 'action_reversed', { feature: 'HU-01', what: 'ola_undo' });
    };
    // ---- history (also surfaced in Notifications)
    const stLabel = { active: 'Active', acknowledged: 'Acknowledged', resolved: 'Resolved' };
    v.huHistory = alerts.map(x => ({ title: x.title, sub: (CERT[x.certainty] || [''])[0] + ' · ' + x.time + (x.status === 'active' && !active.includes(x) ? ' · muted by settings' : ''), icon: x.icon, status: stLabel[x.status], tone: x.status === 'active' ? 'info' : x.status === 'resolved' ? 'success' : 'neutral', open: () => set(self, { view: 'detail', sel: x.id, from: hu.view === 'history' ? 'history' : '' }) }));
    v.huHistoryEmpty = !alerts.length;
    v.huNotifOn = hu.optIn;
    v.huNotifOpen = id => set(self, { view: 'detail', sel: id });
    v.huNotifRows = active.slice(0, 3).map(x => ({ title: 'Heads Up · ' + x.title, sub: (CERT[x.certainty] || [''])[0] + ' · ' + x.time, icon: x.icon, unread: x.status === 'active', open: () => set(self, { view: 'detail', sel: x.id }) }));
    v.huNotifAny = hu.optIn && active.length > 0;
    v.huRefresh = () => { if (offline || hu.sourceDown) { self.flashToast('Still can\u2019t reach the source. Try again later.'); return; } self.flashToast('Up to date'); };
    return v;
  };
  return flow;
})());
