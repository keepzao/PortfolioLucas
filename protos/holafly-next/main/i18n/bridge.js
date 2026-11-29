// REVIEW HUB ONLY · puente iframe ⇄ shell (frozen copy). Publica un resumen de estado del prototipo
// y acepta órdenes acotadas (reset · red · overrides de estado). Sin autenticación: mismo origen.
(function () {
  // crisp rendering: once an ENTRANCE animation (opacity/translate/scale in, fill-mode both) has finished, drop it so the
  // element loses its resting identity transform and its compositing layer. Loops and state animations are left alone.
  var SETTLE = { labfade: 1, labpop: 1, labrise: 1, labsheet: 1, labcheckin: 1, labnudge: 1, labdrop: 1, labbardown: 1, hfup: 1, hfsheet: 1 };
  document.addEventListener('animationend', function (ev) {
    if (!SETTLE[ev.animationName] || !ev.target || !ev.target.classList) return;
    var el = ev.target;
    var others = (getComputedStyle(el).animationName || '').split(',').map(function (n) { return n.trim(); }).filter(function (n) { return n && n !== 'none' && !SETTLE[n]; });
    if (!others.length) el.classList.add('hf-settled');
  }, true);
  function settleSweep() {
    if (!document.getAnimations) return;
    document.getAnimations().forEach(function (a) {
      var n = a.animationName; var el = a.effect && a.effect.target;
      if (!n || !SETTLE[n] || !el || !el.classList || el.classList.contains('hf-settled')) return;
      if (a.playState !== 'finished') return;
      var others = (getComputedStyle(el).animationName || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x && x !== 'none' && !SETTLE[x]; });
      if (!others.length) el.classList.add('hf-settled');
    });
  }
  window.setInterval(settleSweep, 400);
  if (window.parent === window) return;
  var L = function () { return window.HOLAFLY_LAB; };
  var lastJson = '';
  function screenLabel() {
    var els = document.querySelectorAll('[data-screen-label]');
    var best = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
      var r = el.getBoundingClientRect(); if (r.width < 40 || r.height < 40) continue;
      best = el;
    }
    return best ? best.getAttribute('data-screen-label') : '';
  }
  function summary() {
    var self = L() && L()._self; if (!self || !self.state) return null;
    var s = self.state, er = s.er || {}, gs = er.gs || {}, op = s.op || {}, pack = ((op.packs || {})[op.tripId || 'brazil'] || {});
    var docs = er.docs || {};
    var ld = op.localDocs || {}; var otherN = Array.isArray(ld.other) ? ld.other.length : 0;
    var opDocs = ['passport', 'insurance', 'vaccination', 'health'].filter(function (k) { return docs[k] === 'added'; }).length + ['passport', 'insurance', 'health', 'boarding'].filter(function (k) { return !!ld[k] && docs[k] !== 'added'; }).length + (er.bp === 'added' ? 1 : 0) + otherN + (er.entryCard === 'added' ? 1 : 0);
    var setup = op.setup || {};
    var savedDocs = ['passport', 'insurance', 'vaccination', 'health', 'other'].filter(function (k) { return docs[k] === 'added'; }).length + (er.bp === 'added' ? 1 : 0) + (pack.stay ? 1 : 0);
    return {
      type: 'hf-state',
      screen: s.screen, view: er.view || 'home', step: gs.step || '', phase: gs.phase || '', started: !!gs.started, done: !!gs.done,
      screenLabel: screenLabel(),
      lang: window.HOLAFLY_LANG || 'en', device: s.labDevice || 'ios', conn: s.labConn || 'online',
      esim: er.esim || 'needs-setup', efStage: (er.ef || {}).stage || '', arrival: !!er.arrival, reminder: !!er.reminder,
      nationality: er.nationality || '', flight: er.entryFlight || '', healthOk: !!er.healthOk, securityOk: !!er.securityOk,
      passport: docs.passport === 'added', insurance: docs.insurance === 'added', boardingPass: er.bp === 'added', stay: pack.stay ? pack.stay.hotel : '',
      offline: pack.status === 'ready', offlineItems: savedDocs + 5, esimOwned: er.esimOwned !== false, powerOk: !!er.powerOk, planFirst: !!er.planFirst, impBulk: !!er.impBulk, curEsim: er.curEsim || '',
      sheet: er.entrySheet || '', imp: (er.imp || {}).stage || '', trips: (er.trips || []).length,
      // Offline Pack (OP-01 v3.1)
      opStatus: pack.status || 'none', opStarted: !!pack.started, opDirty: !!pack.dirty, opView: op.view || '', opStep: setup.step || '', opMode: setup.mode || '',
      opStay: pack.stay && pack.stay !== 'skipped' ? pack.stay.hotel : '', opStaySource: pack.stay && pack.stay !== 'skipped' ? (pack.stay.source || '') : '',
      opDocs: opDocs, opBoarding: !!(ld.boarding || er.bp === 'added'), opDocSheet: (op.docSheet || {}).k || '', opBulk: (op.bulk || {}).stage || '',
      // OP-01 v4 (17-set): accordion groups + flight reused from the trip fixture
      opOpen: Object.keys(op.ogOpen || { bookings: true }).filter(function (k) { return (op.ogOpen || { bookings: true })[k]; }).join(','), opFlight: (window.HOLAFLY_LAB_FIXTURES && window.HOLAFLY_LAB_FIXTURES.trip && window.HOLAFLY_LAB_FIXTURES.trip.flight) || '',
    };
  }
  function publish(force) {
    var sm = summary(); if (!sm) return;
    var j = JSON.stringify(sm); if (!force && j === lastJson) return;
    lastJson = j; window.parent.postMessage(sm, '*');
  }
  // capture mode → review mode (see i18n/icons.css): keeps the 390×844 layout, releases the animation freeze
  function unfreeze() {
    var roots = document.querySelectorAll('[data-embed="1"]');
    for (var i = 0; i < roots.length; i++) { roots[i].setAttribute('data-review', '1'); roots[i].removeAttribute('data-embed'); }
  }
  window.setInterval(function () { unfreeze(); publish(false); }, 350);
  window.addEventListener('message', function (ev) {
    var m = ev.data || {}; if (m.type !== 'hf-cmd') return;
    var self = L() && L()._self; if (!self) return;
    if (m.cmd === 'ping') { publish(true); return; }
    if (m.cmd === 'dump') { var st = self.state || {}; window.parent.postMessage({ type: 'hf-dump', token: m.token, er: st.er || null, op: st.op || null, screen: st.screen, labConn: st.labConn, labDevice: st.labDevice }, '*'); return; }
    if (m.cmd === 'restore' && m.er) { self.setState(function () { var p = { er: m.er }; if (m.op) p.op = m.op; if (m.screen) p.screen = m.screen; if (m.labConn) p.labConn = m.labConn; if (m.labDevice) p.labDevice = m.labDevice; return p; }); return; }
    if (m.cmd === 'conn' && L().setConn) { L().setConn(self, m.value); return; }
    if (m.cmd === 'device' && L().setDevice) { L().setDevice(self, m.value); return; }
    if (m.cmd === 'er' && m.patch) { self.setState(function (x) { return { er: Object.assign({}, x.er, m.patch) }; }); return; }
    if (m.cmd === 'op' && m.patch) { self.setState(function (x) { var o = Object.assign({ packs: {} }, x.op); o.packs = Object.assign({}, o.packs, { brazil: Object.assign({}, (o.packs || {}).brazil, m.patch) }); o.tripId = o.tripId || 'brazil'; return { op: o }; }); return; }
  });
})();
