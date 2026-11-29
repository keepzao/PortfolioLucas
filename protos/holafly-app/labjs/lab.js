// lab/lab.js — núcleo do Lab: registry + composição v3 + launcher/controller vals.
// FAIL-CLOSED: este ficheiro só é carregado pelo helmet de "Holafly App Lab.dc.html".
// Na entrada oficial window.HOLAFLY_LAB não existe e todo gate p.lab.* é inerte.
if (!window.HOLAFLY_LAB) window.HOLAFLY_LAB = (function () {
  const L = { EXPERIMENTS: [], FLOWS: {}, EVENTS: [] };
  L.register = function (exp) {
    if (L.EXPERIMENTS.some(x => x.id === exp.id)) return;
    exp.variants = (exp.variants && exp.variants.length) ? exp.variants : [{ id: 'control', label: 'Control' }];
    if (!exp.variants.some(v => v.id === 'control')) exp.variants.unshift({ id: 'control', label: 'Control' });
    L.EXPERIMENTS.push(exp);
  };
  L.registerFlow = function (id, flow) { if (!L.FLOWS[id]) L.FLOWS[id] = flow; };
  // Flow maps (documentação de fluxo): declarados em lab/experiments/<id>/flowmap.js e
  // consumidos pelo gerador tools/lab-flows/generate.js. Registro é idempotente e inerte
  // em runtime (nada renderiza a partir daqui) — só torna as transições descobríveis.
  L.FLOWMAPS = {};
  L.registerFlowMap = function (id, map) { if (!L.FLOWMAPS[id]) L.FLOWMAPS[id] = map; };
  L.exp = id => L.EXPERIMENTS.find(x => x.id === id) || null;
  L.bySlug = slug => L.EXPERIMENTS.find(x => x.slug === slug) || null;
  L.defVariant = exp => { const v = (exp.variants || []).find(x => x.id !== 'control'); return v ? v.id : 'control'; };
  L.defScenario = exp => exp.defaultScenario || (((exp.scenarios || [])[0] || {}).id || '');
  L.key = id => String(id).replace(/[^A-Za-z0-9]/g, '_');
  L.scn = function (exp, id) {
    if (!exp) return null;
    return (exp.scenarios || []).find(x => x.id === id || (x.aliases || []).includes(id)) || null;
  };
  // "ER-01@A:trip-created,OP-01@A" → [{id, variant, scenario}]
  L.parse = str => String(str || '').split(',').map(t => t.trim()).filter(Boolean).map(t => {
    const m = t.match(/^([^@:]+)(?:@([^:]+))?(?::(.+))?$/);
    return m ? { id: m[1], variant: m[2] || '', scenario: m[3] || '' } : null;
  }).filter(Boolean);
  // Composição ativa. control = desligado (compat v2). Regra de produto: ER ⇒ OP.
  L.resolve = function (self) {
    const s = self.state || {};
    const parts = L.parse(s.labExp);
    const list = []; const unknown = [];
    for (const p of parts) {
      const e = L.exp(p.id) || L.bySlug(p.id);
      if (!e) { unknown.push(p.id); continue; }
      const variant = p.variant || L.defVariant(e);
      if (variant === 'control') continue;
      const sc = p.scenario ? (L.scn(e, p.scenario) ? L.scn(e, p.scenario).id : p.scenario) : L.defScenario(e);
      if (p.scenario && !L.scn(e, p.scenario)) unknown.push(e.id + ':' + p.scenario);
      list.push({ exp: e, variant, scenario: sc });
    }
    const has = id => list.some(x => x.exp.id === id);
    if (has('ER-01') && !has('OP-01')) { const op = L.exp('OP-01'); if (op) list.push({ exp: op, variant: L.defVariant(op), scenario: L.scn(op, 'in-get-ready') ? 'in-get-ready' : L.defScenario(op), implied: true }); } // 06-out: implied OP is a capability of Get Ready, never its own scenario (defScenario = offline-home took over Home)
    // 18-nov (owner + daily): Hola Family V2 · As-Is reuses V1's post-purchase journey (Manage, sharing, recipient) in an
    // as-is profile: production PDP/checkout with FA-02's small additions, no acceptance step, equal adult admins.
    if (has('FA-02') && !has('FA-01')) { const fa = L.exp('FA-01'); if (fa) list.push({ exp: fa, variant: 'A', scenario: '', implied: true, asIs: true, noPatch: true }); }
    const flags = {};
    const olaMap = s.labOla || {};
    for (const x of list) { const k = L.key(x.exp.id); flags[k] = true; flags[k + '_' + L.key(x.variant)] = true; if (x.exp.modes && olaMap[x.exp.id]) flags[k + '_ola'] = true; }
    const conn = s.labConn || 'online';
    flags.LAB = true; // presença da entrada Lab (gate do cromo do Lab)
    flags.LAB_conn = conn !== 'online';
    flags.LAB_prep = !!(flags.ER_01 || flags.OP_01);
    flags.LAB_qa = !!(flags.FC_01 || flags.OP_01);
    const own = list.filter(x => !x.implied);
    const label = own.length ? own.map(x => x.exp.id + '@' + x.variant + (x.scenario ? ':' + x.scenario : '')).join(', ') : 'Baseline (no experiment)';
    // 19-out · eixo de maturidade V1/V2 (separado de control/A/B): `&ola=PN-01,TP-01` = esses em V2 · With Ola.
    // Ausente ⇒ V1. Parâmetro novo e opcional: nenhum link antigo muda de significado.
    const olaIds = own.filter(x => x.exp.modes && olaMap[x.exp.id]).map(x => x.exp.id);
    const query = '&lab=1' + (own.length ? '&exp=' + own.map(x => x.exp.id + '@' + x.variant + (x.scenario ? ':' + x.scenario : '')).join(',') : '') + (olaIds.length ? '&ola=' + olaIds.join(',') : '') + ((s.labErOffline === false && list.some(x => x.exp.id === 'ER-01')) ? '&opstep=off' : '') + '&connectivity=' + conn; // device só entra pelo deep link (28-ago: UI iOS/Android removida)
    return { list, own, flags, label, query, unknown, conn, device: s.labDevice || 'ios' };
  };
  // Reset determinista: defaultState() + merge raso do patch (patch pode ser função de device).
  L.applyScenario = function (target, expId, scnId, device) {
    const e = L.exp(expId); const flow = L.FLOWS[expId];
    if (!e || !flow) return;
    const scn = L.scn(e, scnId) || L.scn(e, L.defScenario(e));
    Object.assign(target, flow.defaultState ? flow.defaultState() : {});
    if (scn && scn.patch) {
      const patch = (typeof scn.patch === 'function') ? scn.patch(device || 'ios') : scn.patch;
      for (const k in patch) {
        const v = patch[k];
        if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) target[k] = Object.assign({}, target[k], v);
        else target[k] = v;
      }
    }
    if (scn && scn.screenPatch) Object.assign(target, scn.screenPatch);
    // cenários V2 declaram mode:'v2' → ligam o modo Ola SÓ deste experimento (os outros ficam intactos)
    if (scn && scn.mode && e.modes) {
      const cur = target.labOla || ((L._self && L._self.state && L._self.state.labOla) || {});
      target.labOla = Object.assign({}, cur, { [expId]: scn.mode === 'v2' });
    }
  };
  L.isOla = (s, id) => !!((s && s.labOla) || {})[id];
  L.setMode = function (self, id, v2) {
    self.setState({ labOla: Object.assign({}, self.state.labOla || {}, { [id]: !!v2 }) });
    L.log(self, 'lab_mode_changed', { feature: id, mode: v2 ? 'V2' : 'V1' });
  };
  // Composição determinista (06-out, demo hardening): TODOS os defaultState() primeiro, DEPOIS os patches pela ordem.
  // Antes, cada experimento fazia defaultState()+patch em sequência, e o defaultState() do OP-01 apagava o `op` que o
  // patch do ER-01 acabara de escrever (ex.: offline-pack-ready abria com o Pack «não preparado»; Ready mentia sobre Offline).
  L.applyComposition = function (target, list, device) {
    for (const x of list) { const f = L.FLOWS[x.exp.id]; if (f && f.defaultState) Object.assign(target, f.defaultState()); }
    for (const x of list) {
      const f = L.FLOWS[x.exp.id]; if (!f || x.noPatch) continue;
      const keep = f.defaultState;
      f.defaultState = null; // patch-only pass: os defaults já estão aplicados acima
      try { L.applyScenario(target, x.exp.id, x.scenario, device); } finally { f.defaultState = keep; }
    }
  };
  // Deep link de pesquisa (só na entrada Lab). Aliases aceitos, nunca emitidos.
  L.initState = function (self, s, q) {
    let expStr = q.get('exp') || '';
    if (!expStr && q.get('mode') === 'lab' && q.get('experiment')) {
      expStr = q.get('experiment') + '@' + (q.get('variant') || '');
      expStr = expStr.replace(/@$/, '');
    }
    if (!expStr && q.get('features')) {
      expStr = q.get('features').split(',').map(t => { const e = L.bySlug(t.trim()); return e ? e.id : ''; }).filter(Boolean).join(',');
    }
    const isLab = q.get('lab') === '1' || q.get('mode') === 'lab' || !!expStr;
    s.labExp = isLab ? expStr : (s.labExp || '');
    s.labDevice = ['ios', 'android'].includes(q.get('device')) ? q.get('device') : 'ios';
    s.labConn = ['online', 'degraded', 'offline'].includes(q.get('connectivity')) ? q.get('connectivity') : 'online';
    s.labPanel = '';
    s.labOla = {};
    s.labErOffline = q.get('opstep') !== 'off'; // 01-nov · ER-01: passo Offline Pack opcional (ausente ⇒ ligado)
    String(q.get('ola') || '').split(',').map(t => t.trim()).filter(Boolean).forEach(id => { s.labOla[id] = true; });
    const scnQ = q.get('scenario') || q.get('estado_lab') || '';
    const r0 = L.parse(s.labExp);
    if (scnQ && r0.length && !r0[0].scenario) { r0[0].scenario = scnQ; s.labExp = r0.map(x => x.id + (x.variant ? '@' + x.variant : '') + (x.scenario ? ':' + x.scenario : '')).join(','); }
    const r = L.resolve({ state: s });
    // baseline: cada experimento declara o seu; o deep link força a versão.
    if (r.list.length) {
      const base = r.list[0].exp.baseline || 'prod';
      const idx = (self.VERSIONS || []).findIndex(x => x.id === base);
      s.version = idx >= 0 ? idx : 0; s.luVersion = s.version;
    }
    L.applyComposition(s, r.list, s.labDevice);
    const viewQ = q.get('view');
    if (viewQ && s.er) {
      if (viewQ === 'guided') s.er = Object.assign({}, s.er, { view: 'guided', gs: Object.assign({}, s.er.gs, { on: true, started: true, step: s.er.gs.step || '' }) });
      else if (viewQ === 'hub') s.er = Object.assign({}, s.er, { view: (s.er.trips || []).length ? 'hub' : 'home', gs: Object.assign({}, s.er.gs, { on: false }) });
    }
    if (r.list.length) L.log({ state: s, setState: () => {} }, 'experiment_started', {});
    return s;
  };
  // --- composição AO VIVO (barra do controlador) ---
  L._set = function (self, parts) {
    const str = parts.map(x => x.id + (x.variant ? '@' + x.variant : '') + (x.scenario ? ':' + x.scenario : '')).join(',');
    return str;
  };
  L.setFeature = function (self, id, on) {
    const parts = L.parse(self.state.labExp).filter(x => x.id !== id);
    const patch = {};
    if (on) {
      const e = L.exp(id);
      parts.push({ id, variant: L.defVariant(e), scenario: L.defScenario(e) });
      L.applyScenario(patch, id, L.defScenario(e), self.state.labDevice);
      L.log(self, 'lab_feature_enabled', { feature: id });
    } else L.log(self, 'lab_feature_disabled', { feature: id });
    patch.labExp = L._set(self, parts);
    self.setState(patch);
  };
  L.setScenario = function (self, id, scnId) {
    const parts = L.parse(self.state.labExp);
    const p = parts.find(x => x.id === id); if (!p) return;
    p.scenario = scnId;
    const patch = { labExp: L._set(self, parts) };
    L.applyScenario(patch, id, scnId, self.state.labDevice);
    L.log(self, 'scenario_changed', { feature: id, scenario: scnId });
    self.setState(patch);
  };
  L.setVariant = function (self, id, variant) {
    const parts = L.parse(self.state.labExp);
    const p = parts.find(x => x.id === id); if (!p) return;
    p.variant = variant;
    const patch = { labExp: L._set(self, parts) };
    L.applyScenario(patch, id, p.scenario || L.defScenario(L.exp(id)), self.state.labDevice);
    self.setState(patch);
  };
  L.setDevice = function (self, d) {
    const patch = { labDevice: d };
    const r = L.resolve(self);
    const fc = r.list.find(x => x.exp.id === 'FC-01');
    if (fc) L.applyScenario(patch, 'FC-01', fc.scenario, d);
    self.setState(patch);
  };
  L.setConn = function (self, c) {
    const prev = self.state.labConn || 'online';
    const patch = { labConn: c };
    // Offline → Online = «connection restored»: pendências resolvem (pack refresh, report pendente)
    if (prev === 'offline' && c === 'online') {
      const op = self.state.op || {};
      const key = op.tripId || 'brazil';
      const pk = (op.packs || {})[key];
      if (pk && pk.status === 'ready') patch.op = Object.assign({}, op, { packs: Object.assign({}, op.packs, { [key]: Object.assign({}, pk, { justBack: true }) }) });
      const fc = self.state.fc;
      if (fc && fc.pendingReport && !fc.reportSent) { patch.fc = Object.assign({}, fc, { reportSent: true, autoSent: true, view: '', stage: '' }); L.log(self, 'fc_report_autosent', {}); }
      L.log(self, 'connection_restored', {});
    }
    self.setState(patch);
    L.log(self, 'connectivity_changed', { connectivity: c });
  };
  // --- navegação do protótipo (02-set): histórico POR EXPERIMENTO + back/forward/reset.
  // Snapshots rasos das fatias de estado navegável — os flows nunca mutam objetos
  // (sempre Object.assign), então reter referências antigas é seguro e determinista.
  L.HIST = {};
  L.NAVKEYS = ['screen', 'er', 'op', 'fc', 'pn', 'tp', 'hu', 'fa'];
  L.sig = function (s2) {
    const er = s2.er || {}, op = s2.op || {}, fc = s2.fc || {}, gs = er.gs || {};
    const pn = s2.pn || {}, tp = s2.tp || {}, hu = s2.hu || {};
    return [pn.open ? 'pn:' + pn.view : '', tp.open ? 'tp:' + tp.view + ':' + tp.section : '', hu.view || '', s2.screen, er.view, er.hubTab, gs.on ? (gs.step || '·') : '', gs.phase || '', (er.imp || {}).stage || '', er.ogCat || '', (er.ef || {}).stage || '', (er.ef || {}).scr || '', (er.ec || {}).view || '', er.docSheet || '', op.view || '', ((op.setup || {}).step) || '', fc.view || '', fc.stage || ''].join('|');
  };
  L.snap = function (s2) { const o = {}; for (const k of L.NAVKEYS) if (s2[k] !== undefined) o[k] = s2[k]; return o; };
  L.hist = function (id) { if (!L.HIST[id]) L.HIST[id] = { stack: [], idx: -1, sig: '' }; return L.HIST[id]; };
  L.track = function (self, focusId) {
    const s2 = self.state; if (!s2.launched || !focusId) return;
    const h = L.hist(focusId);
    const sig = L.sig(s2);
    if (L._navving) { L._navving = false; h.sig = sig; return; }
    if (h.sig === sig) { if (h.idx >= 0) h.stack[h.idx] = { sig, snap: L.snap(s2) }; return; }
    h.sig = sig;
    h.stack = h.stack.slice(0, h.idx + 1);
    h.stack.push({ sig, snap: L.snap(s2) });
    if (h.stack.length > 60) h.stack.shift();
    h.idx = h.stack.length - 1;
  };
  L.navBack = function (self, id) {
    const h = L.hist(id); if (h.idx <= 0) return;
    h.idx--; L._navving = true;
    self.setState(Object.assign({}, h.stack[h.idx].snap));
    L.log(self, 'lab_nav_back', {});
  };
  L.navFwd = function (self, id) {
    const h = L.hist(id); if (h.idx >= h.stack.length - 1) return;
    h.idx++; L._navving = true;
    self.setState(Object.assign({}, h.stack[h.idx].snap));
    L.log(self, 'lab_nav_forward', {});
  };
  // Reset = SÓ o cenário ativo do experimento em foco (dados + histórico + tela inicial)
  L.resetScenario = function (self, id) {
    const e = L.exp(id); if (!e) return;
    const parts = L.parse(self.state.labExp);
    const p = parts.find(x => x.id === id);
    const scn = (p && p.scenario) ? p.scenario : L.defScenario(e);
    const patch = {};
    L.applyScenario(patch, id, scn, self.state.labDevice);
    L.HIST[id] = { stack: [], idx: -1, sig: '' };
    L._navving = true;
    self.setState(patch);
    L.log(self, 'scenario_restarted', { feature: id, scenario: scn });
  };
  L.resetAll = function (self) {
    const r = L.resolve(self);
    const patch = { labConn: 'online' };
    L.applyComposition(patch, r.list, self.state.labDevice);
    for (const x of r.list) L.HIST[x.exp.id] = { stack: [], idx: -1, sig: '' };
    L._navving = true;
    self.setState(patch);
    L.log(self, 'lab_reset_all', {});
  };
  // Gancho de captura (docs de fluxo, 31-ago): entra direto num cenário, sem launcher.
  // Só usado pelas capturas de lab-flows/ — nunca chamado pela UI. `extra` faz merge raso
  // por chave (objetos fundem, escalares substituem), igual ao applyScenario.
  L.capture = function (expId, scnId, extra) {
    const self = L._self; if (!self) return;
    const e = L.exp(expId); if (!e) return;
    const parts = [{ id: expId, variant: L.defVariant(e), scenario: scnId || L.defScenario(e) }];
    const patch = { labExp: L._set(self, parts), launched: true, luSplash: false, screen: 'home', labPanel: '' };
    L.applyScenario(patch, expId, parts[0].scenario, self.state.labDevice || 'ios');
    for (const k in (extra || {})) {
      const vx = extra[k];
      if (vx && typeof vx === 'object' && !Array.isArray(vx) && patch[k] && typeof patch[k] === 'object' && !Array.isArray(patch[k])) patch[k] = Object.assign({}, patch[k], vx);
      else patch[k] = vx;
    }
    self.setState(patch);
  };
  // --- eventos (só protótipo; memória; máx. 200; limpa no reload) ---
  // 13-nov · price hook read by render.js (`base`): sum of what active flows take off the eSIM subtotal. 0 when none does.
  L.adjustBase = function (self) {
    let off = 0;
    try { for (const x of L.resolve(self).list) { const f = L.FLOWS[x.exp.id]; if (f && f.adjustBase) off += f.adjustBase(self, x) || 0; } } catch (e) { return 0; }
    return off;
  };
  L.log = function (self, name, extra) {
    const s = self.state || {};
    L.EVENTS.push(Object.assign({
      t: new Date().toISOString().slice(11, 19), name,
      screen: s.screen, exp: s.labExp || '—', device: s.labDevice || 'ios', connectivity: s.labConn || 'online',
    }, extra || {}));
    if (L.EVENTS.length > 200) L.EVENTS.splice(0, L.EVENTS.length - 200);
  };
  // --- barra âmbar ---
  L.warnings = function (self) {
    const r = L.resolve(self);
    const msgs = [];
    if (r.unknown.length) msgs.push('Unknown in URL: ' + r.unknown.join(', '));
    for (const x of r.list) {
      const e = x.exp;
      if (e.baseline && !(self.VERSIONS || []).some(v => v.id === e.baseline)) msgs.push(e.id + ': baseline "' + e.baseline + '" missing');
      for (const d of (e.dependencies || [])) if (!r.list.some(y => y.exp.id === d)) msgs.push(e.id + ': declared dependency ' + d + ' not active');
      if (e.baseBuild && self.PROTO_BUILD && e.baseBuild !== self.PROTO_BUILD.id) msgs.push(e.id + ': upstream drift (' + e.baseBuild + ' → ' + self.PROTO_BUILD.id + ') — review: ' + (e.surfaces || []).join(', '));
    }
    return msgs.join('  ·  ');
  };
  // --- página «Lab Experiences» (launcher, 31-ago): descrições curtas, chaves de
  // busca e agrupação de cenários para a folha «Choose starting state». Só
  // apresentação: os ids são os dos manifests; um cenário fora do mapa cai em «Other». ---
  L.DESCS = {
    'ER-01': 'Get Ready: prepare everything before travelling — entry, essentials and eSIM.',
    'OP-01': 'Offline Pack: trip, stay, documents and maps & safety, saved on the phone for the moment connection disappears.',
    'FC-01': 'Test recovery and connectivity support flows.',
    'PN-01': 'Phone Number: a fifth Numbers tab. Get a Holafly number in 3 screens (landing, number country, number + monthly/annual subscription), a first-visit onboarding (4 screens) and clear how-it-works before paying. V2 adds opt-in Ola call screening.',
    'TP-01': 'Trip Planning: pick a destination and what you enjoy, discover real places, get a day-by-day plan without AI and decide changes together. V2 adds an optional Optimize with Ola.',
    'HU-01': 'Heads Up: a few calm, trip-relevant alerts with source, impact and one next action. V2 adds Ask Ola.',
    'FA-02': 'Hola Family V2 · As-Is: today’s PDP and checkout with small additions; after paying, V1’s sharing, Manage and setup. No acceptance step; group admins like WhatsApp; under-18 protections on.',
    'TK-01': 'Travel Kit: a new Travel kit tab groups protection (travel insurance, flight & luggage protection, Instant Doctor, Online Vet), experiences and digital safety. A 2-step intro on the first visit; insurance opens the Holafly insurance page, the rest goes in one checkout. Simulated.',
    'GR-02': 'Get Ready · First Look: a fake door for Trip Checks. A Home card and one invitation open a single preview screen that asks travelers to be notified at launch. Nothing is checked.',
    'FA-01': 'Hola Family (internal name): buying 2 or more eSIMs in the standard PDP and checkout unlocks multi-eSIM savings, sharing each eSIM by link, and managing who has installed it. No separate product.',
  };
  // Design rationale (camada «Design Decisions/», 01-set): página de decisões por
  // experimento. Só aparece o link quando o arquivo existe aqui.
  L.RATIONALE = {
    'ER-01': 'Entry Ready Decisions.dc.html',
    'OP-01': 'Offline Pack Decisions.dc.html',
    'FC-01': 'Fix My Connection Decisions.dc.html',
    'PN-01': '../lab-flows/phone-number/flow.html#rationale',
    'TP-01': '../lab-flows/trip-planning/flow.html#rationale',
    'HU-01': '../lab-flows/heads-up/flow.html#rationale',
    'FA-01': '../lab-flows/hola-family/flow.html#rationale',
    'GR-02': '../lab/experiments/GR-02/handoff.html',
    'TK-01': '../lab/experiments/TK-01/handoff.html',
    'FA-02': '../lab/experiments/FA-02/handoff.html',
  };
  L.KEYWORDS = {
    'ER-01': 'get ready entry ready trip preparation documents passport boarding travel hub visa essentials import',
    'OP-01': 'offline pack arrival hotel emergency recovery no connection',
    'FC-01': 'fix my connection esim data network diagnosis recovery roaming',
    'PN-01': 'phone number numbers calls sms texts caller id reachable onboarding ola screening v2 ai',
    'TP-01': 'trip planning planner itinerary ideas group friends collaboration tiktok map ola v2 ai',
    'HU-01': 'heads up alerts safety weather flight delay earthquake notifications ola v2 ai',
    'FA-01': 'hola family friends group plan organizer share invite claim esim whatsapp email verification discount',
    'FA-02': 'hola family v2 as-is as is current app manage share travelers admins under 18 minor whatsapp invite install no accept',
    'TK-01': 'travel kit insurance intermundial airhelp flight luggage protection doctor meeting doctors vet pet benefits discounts tab bar cross-sell checkout',
    'GR-02': 'get ready first look trip checks fake door coming soon notify interest entry requirements visa flight health safety',
  };
  L.SCN_GROUPS = {
    'ER-01': [
      ['Journey (4 stages)', ['no-trip', 'get-ready-intro', 'entry-needs-info', 'entry-ready', 'offline-not-prepared', 'offline-pack-ready', 'esim-not-installed', 'esim-installation', 'mobile-data-setup', 'esim-ready', 'ready', 'travel-hub-complete']],
      ['Arrival day', ['arrival-notification', 'arrival-day', 'arrival-activation', 'arrival-verification', 'arrival-connected']],
      ['Reusable eSIM', ['reuse-installed', 'reuse-unknown', 'reuse-arrival-notification', 'reuse-arrival', 'reuse-incomplete', 'reuse-verified']],
      ['Generic plan (no destination)', ['generic-no-destination', 'generic-undecided', 'generic-reusable', 'generic-unsupported', 'generic-destination']],
      ['Home & resume', ['proactive-nudge', 'trip-created', 'guided-partial', 'multiple-trips', 'almost-ready']],
      ['Trip creation', ['entry_manual_trip', 'entry_flight_lookup', 'entry_flight_not_found', 'entry_booking_capture']],
      ['Requirements & documents', ['entry_document_capture', 'entry_document_error', 'entry_vaccination_missing', 'entry-action-required', 'requirements-updated']],
    ],
    'OP-01': [
      ['A · Online · not set up', ['op-not-configured', 'op-intro']],
      ['B · Online · setup in progress', ['op-dashboard-empty', 'op-dashboard-setup', 'op-setup-stay', 'op-setup-docs', 'op-success', 'op-setup-trip', 'op-standalone-fresh']],
      ['C · Online · configured', ['pack-ready', 'op-configured-open', 'stale-pack', 'back-online', 'op-multi-trips']],
      ['D · Offline · configured', ['offline-home', 'offline-arrival', 'offline-hotel', 'offline-emergency', 'offline-recovery']],
      ['E · Offline · not set up', ['offline-not-prepared']],
    ],
    'FC-01': [
      ['Detect', ['fc-attention']],
      ['Quick fix', ['fc-roaming-off']],
      ['Network', ['fc-current-network', 'fc-alt-network', 'fc-backup']],
      ['No connection', ['fc-no-network', 'fc-qr']],
      ['Support', ['fc-specialist']],
      ['Success', ['fc-connected', 'fc-restored-sent']],
    ],
    'PN-01': [
      ['First visit', ['pn-first-visit', 'pn-onboarding', 'pn-onboarding-4', 'pn-returning']],
      ['Get a number', ['pn-no-number', 'pn-country', 'pn-review', 'pn-uk-kyc', 'pn-change', 'pn-success']],
      ['Reachable', ['pn-active', 'pn-multi', 'pn-sms', 'pn-incoming', 'pn-contacts-on']],
      ['Internet', ['pn-offline', 'pn-reconnecting', 'pn-net-failed']],
      ['Manage & retention', ['pn-manage', 'pn-usage-help', 'pn-remove', 'pn-remove-fail', 'pn-renewal']],
      ['V2 · With Ola', ['pn-ola-consent', 'pn-ola-screen', 'pn-ola-settings']],
    ],
    'TP-01': [
      ['Start', ['tp-first-use', 'tp-first-use-esim', 'tp-dest', 'tp-when', 'tp-prefs']],
      ['Discover', ['tp-discover', 'tp-discover-saved', 'tp-place', 'tp-saved']],
      ['Plan', ['tp-ready', 'tp-trip', 'tp-map', 'tp-returning', 'tp-trips']],
      ['Together', ['tp-invite', 'tp-pending', 'tp-joined', 'tp-proposal', 'tp-approved', 'tp-rejected']],
      ['Other cities', ['tp-lisbon', 'tp-lisbon-trip', 'tp-cdmx', 'tp-cdmx-map']],
      ['V2 · With Ola', ['tp-ola']],
    ],
    'HU-01': [
      ['Set up', ['hu-opt-in', 'hu-onboarding', 'hu-all-clear']],
      ['Alerts', ['hu-weather', 'hu-flight-predicted', 'hu-flight-official', 'hu-quake', 'hu-conn']],
      ['Edge & history', ['hu-source-down', 'hu-resolved', 'hu-contact']],
      ['V2 · With Ola', ['hu-ola-explain']],
    ],
    'FA-02': [
      ['Purchase (today’s app)', ['fa2-home', 'fa2-pdp-one', 'fa2-pdp-two', 'fa2-pdp-four', 'fa2-checkout', 'fa2-pay-declined', 'fa2-confirm']],
      ['Share', ['fa2-group-new', 'fa2-share', 'fa2-share-sheet', 'fa2-share-wa', 'fa2-group-two-invited', 'fa2-reminder', 'fa2-guide', 'fa2-reassign', 'fa2-home-card']],
      ['Recipient (no accept step)', ['fa2-rx-invite', 'fa2-rx-no-app', 'fa2-rx-existing', 'fa2-rx-verify', 'fa2-rx-install', 'fa2-rx-reusable', 'fa2-rx-installed', 'fa2-rx-home', 'fa2-rx-home-admin', 'fa2-rx-activated']],
      ['Family management', ['fa2-mixed', 'fa2-admins', 'fa2-minor', 'fa2-all-installed', 'fa2-all-connected', 'fa2-conn-fail', 'fa2-expired']],
      ['Family readiness', ['fa2-readiness', 'fa2-ready-all', 'fa2-incomplete', 'fa2-traveler-detail', 'fa2-extras-after-pay', 'fa2-extras']],
      ['Organize & assisted setup', ['fa2-organize', 'fa2-assigned-unsent', 'fa2-assist-child', 'fa2-assist-older', 'fa2-assist-no-app']],
      ['Group recovery', ['fa2-rec-no-app', 'fa2-rec-incompatible', 'fa2-rec-locked', 'fa2-rec-install-failed', 'fa2-rec-expired', 'fa2-rec-no-connection']],
    ],
    'TK-01': [
      ['First visit', ['tk-home-first-visit', 'tk-film', 'tk-returning']],
      ['Build the kit', ['tk-hub', 'tk-two', 'tk-three', 'tk-frequent', 'tk-ultra']],
      ['Pay', ['tk-checkout', 'tk-done', 'tk-active']],
    ],
    'GR-02': [
      ['Home', ['gr-home-first-visit', 'gr-home-invitation', 'gr-dismissed']],
      ['First Look', ['gr-landing', 'gr-interest-confirmed']],
    ],
    'FA-01': [
      // 13-nov · V3 · Journey explorer: grouped by journey stage
      ['Purchase', ['fa-home-start', 'fa-pdp-single', 'fa-pdp-two', 'fa-pdp-three', 'fa-pdp-large', 'fa-pdp-japan', 'fa-pdp-long']],
      ['Checkout', ['fa-checkout', 'fa-pay-declined', 'fa-pay-interrupted', 'fa-pay-order-failed']],
      ['Confirmation', ['fa-success', 'fa-success-three']],
      ['Sharing', ['fa-share', 'fa-share-sheet', 'fa-share-wa', 'fa-share-email', 'fa-share-partial', 'fa-share-done']],
      ['Recipient', ['fa-rx-new', 'fa-rx-no-app', 'fa-rx-signup', 'fa-rx-verify', 'fa-rx-existing', 'fa-rx-accept']],
      ['Installation', ['fa-rx-compat', 'fa-rx-install', 'fa-rx-installed', 'fa-rx-resume']],
      ['Arrival and connectivity', ['fa-arrival-setup', 'fa-arrival-roaming-missing', 'fa-rx-activated', 'fa-rx-connected']],
      ['Management', ['fa-family-minor', 'fa-manage-partial', 'fa-manage-returning', 'fa-manage-reminder', 'fa-esim-detail', 'fa-esim-permissions', 'fa-perm-requested', 'fa-perm-denied', 'fa-esim-reassign', 'fa-admin-transfer', 'fa-manage-all-installed', 'fa-manage-all-connected']],
      ['Error recovery', ['fa-rx-code-invalid', 'fa-rx-code-expired', 'fa-rx-install-failed', 'fa-arrival-no-connection', 'fa-err-expired', 'fa-err-claimed', 'fa-err-unavailable', 'fa-err-incompatible', 'fa-err-offline']],
      ['Experiment comparison', ['fa-brand-entry']],
    ],
  };
  L.scnGroups = function (exp) {
    const all = exp.scenarios || [];
    const spec = L.SCN_GROUPS[exp.id];
    if (!spec) return all.length ? [{ label: 'Scenarios', scns: all }] : [];
    const used = {};
    const groups = spec.map(g => ({ label: g[0], scns: g[1].map(i => { used[i] = true; return all.find(x => x.id === i); }).filter(Boolean) }));
    const rest = all.filter(x => !used[x.id]);
    if (rest.length) groups.push({ label: 'Other', scns: rest });
    return groups.filter(g => g.scns.length);
  };
  // --- launcher composer («Experience») ---
  L.PRESETS = [
    { id: 'er', label: 'Get Ready only', ids: ['ER-01'] },
    { id: 'prep', label: 'Getting ready', ids: ['ER-01', 'OP-01'] },
    { id: 'fc', label: 'Connection recovery', ids: ['FC-01'] },
    { id: 'full', label: 'Full journey', ids: ['ER-01', 'OP-01', 'FC-01'] },
    { id: 'reach', label: 'Stay reachable', ids: ['PN-01'] },
    { id: 'together', label: 'Plan together', ids: ['TP-01'] },
    { id: 'disrupt', label: 'Travel disruption', ids: ['HU-01', 'TP-01'] },
    { id: 'six', label: 'All six', ids: ['ER-01', 'OP-01', 'FC-01', 'PN-01', 'TP-01', 'HU-01'] },
    { id: 'six-ola', label: 'All six · V2 Ola', ids: ['ER-01', 'OP-01', 'FC-01', 'PN-01', 'TP-01', 'HU-01'], ola: true },
  ];
  L.draft = function (self) {
    const d = self.state.luLab || {};
    return L.EXPERIMENTS.map(e => {
      const row = d[e.id] || {};
      return { exp: e, on: !!row.on, variant: row.variant || L.defVariant(e), scenario: row.scenario || L.defScenario(e), ola: !!row.ola, opstep: row.opstep !== false };
    });
  };
  L.applyPreset = function (self, ids, ola) {
    const d = {};
    for (const e of L.EXPERIMENTS) d[e.id] = { on: ids.includes(e.id), variant: L.defVariant(e), scenario: L.defScenario(e), ola: !!(ola && e.modes) };
    self.setState({ luLab: d });
  };
  L.draftToggle = function (self, id, on) { self.setState(x => ({ luLab: Object.assign({}, x.luLab, { [id]: Object.assign({ variant: L.defVariant(L.exp(id)), scenario: L.defScenario(L.exp(id)) }, (x.luLab || {})[id], { on }) }) })); };
  L.draftSet = function (self, id, k, v) { self.setState(x => ({ luLab: Object.assign({}, x.luLab, { [id]: Object.assign({}, (x.luLab || {})[id], { [k]: v }) }) })); };
  L.applyEnter = function (self) {
    const rows = L.draft(self).filter(x => x.on);
    const parts = rows.map(x => ({ id: x.exp.id, variant: x.variant, scenario: x.scenario }));
    self.enterPrototype();
    const olaD = {}; rows.forEach(x => { if (x.exp.modes) olaD[x.exp.id] = !!x.ola; });
    const erRow = rows.find(x => x.exp.id === 'ER-01');
    const patch = { labExp: L._set(self, parts), labOla: olaD, labErOffline: erRow ? erRow.opstep : (self.state.labErOffline !== false) };
    for (const p of parts) L.applyScenario(patch, p.id, p.scenario, self.state.labDevice || 'ios');
    self.setState(patch);
    L.log(self, 'experiment_started', {});
  };
  // --- valores de render. Merge no objeto do renderVals; flags em p.lab.* ---
  L.merge = function (self, v) {
    L._self = self;
    const r = L.resolve(self);
    const s = self.state;
    // `p` na plantilla é o alias do loop `panes` (paneOf): as flags vão DENTRO de cada pane.
    v.panes = (v.panes || []).map(function (pane) { return Object.assign({}, pane, { lab: r.flags }); });
    const active = r.list;
    // launcher
    v.labPresets = L.PRESETS.map(p => ({ label: p.label, apply: () => L.applyPreset(self, p.ids, p.ola) }));
    v.labDraft = L.draft(self).map(row => ({
      id: row.exp.id, label: row.exp.label, status: row.exp.status, on: row.on,
      toggle: () => L.draftToggle(self, row.exp.id, !row.on),
      variants: row.exp.variants.filter(x => x.id !== 'control').map(x => ({ id: x.id, label: x.label, active: x.id === row.variant, pick: () => L.draftSet(self, row.exp.id, 'variant', x.id) })),
      variant: row.variant, scenario: row.scenario,
      pickVariantSel: e => L.draftSet(self, row.exp.id, 'variant', e.target.value),
      pickScenarioSel: e => L.draftSet(self, row.exp.id, 'scenario', e.target.value),
      cardStyle: 'border:1px solid ' + (row.on ? 'var(--color-magenta-400)' : 'var(--border-subtle)') + ';border-radius:12px;padding:12px 14px;cursor:pointer;transition:border-color .18s ease, box-shadow .18s ease;box-shadow:' + (row.on ? '0 0 0 1px var(--color-magenta-400)' : 'none'),
      switchStyle: 'position:relative;flex-shrink:0;width:50px;height:30px;border-radius:999px;transition:background .18s ease;background:' + (row.on ? 'var(--color-magenta-400)' : 'var(--border-neutral)'),
      knobStyle: 'position:absolute;top:3px;left:' + (row.on ? '23px' : '3px') + ';width:24px;height:24px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:left .18s ease',
      scenarios: (row.exp.scenarios || []).map(x => ({ id: x.id, label: x.label || x.id, active: x.id === row.scenario, pick: () => L.draftSet(self, row.exp.id, 'scenario', x.id) })),
      scenarioLabel: (L.scn(row.exp, row.scenario) || {}).label || row.scenario,
    }));
    v.labDraftAny = L.draft(self).some(x => x.on);
    v.labStopProp = e => e.stopPropagation();
    v.labEnter = () => L.applyEnter(self);
    // --- página «Lab Experiences» (31-ago): resumo no launcher + overlay dedicada.
    // O rascunho é o MESMO luLab do composer: abrir/fechar a página preserva tudo.
    const draftRows = L.draft(self);
    const onRows = draftRows.filter(x => x.on);
    const q = String(s.luLabQ || '').trim().toLowerCase();
    v.luLabPage = !!s.luLabPage;
    v.luLabOpen = () => self.setState({ luLabPage: true, luLabQ: '', luLabSheet: '' });
    v.luLabApply = () => self.setState({ luLabPage: false, luLabSheet: '', luLabQ: '' });
    v.luLabQ = s.luLabQ || '';
    v.luLabQAny = !!q;
    v.luLabSetQ = e => self.setState({ luLabQ: e.target.value });
    v.luLabClearQ = () => self.setState({ luLabQ: '' });
    v.luLabShowPresets = !q;
    const labMatch = row => {
      if (!q) return true;
      const e = row.exp;
      const hay = (e.label + ' ' + e.id + ' ' + (L.DESCS[e.id] || '') + ' ' + (L.KEYWORDS[e.id] || '')).toLowerCase();
      return q.split(/\s+/).every(t => hay.includes(t));
    };
    v.luLabList = draftRows.filter(labMatch).map(row => {
      const e = row.exp; const on = row.on;
      return {
        id: e.id, label: e.label, status: e.status, desc: L.DESCS[e.id] || '', on,
        toggle: () => L.draftToggle(self, e.id, !on),
        checkOpacity: on ? 1 : 0,
        selStyle: 'width:26px;height:26px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;margin-top:1px;transition:background .18s ease,border-color .18s ease;' + (on ? 'background:var(--color-magenta-400);border:1.5px solid var(--color-magenta-400)' : 'background:var(--bg-primary);border:1.5px solid var(--border-neutral)'),
        cardStyle: 'border:1px solid ' + (on ? 'var(--color-magenta-400)' : 'var(--border-subtle)') + ';border-radius:14px;padding:14px;cursor:pointer;background:var(--bg-primary);transition:border-color .18s ease,box-shadow .18s ease;box-shadow:' + (on ? '0 0 0 1px var(--color-magenta-400)' : 'none'),
        showConfig: on && (e.scenarios || []).length > 0,
        // V1/V2 (19-out): eixo de maturidade próprio, só nos experimentos que o declaram (modes:true)
        hasMode: !!e.modes,
        modes: [[false, 'V1 · Without AI'], [true, 'V2 · With Ola']].map(m => ({
          label: m[1],
          pick: () => L.draftSet(self, e.id, 'ola', m[0]),
          chipStyle: 'flex:1;height:36px;padding:0 10px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:500;transition:background .18s ease,border-color .18s ease;' + (m[0] === !!row.ola ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-400)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary)'),
        })),
        modeHint: row.ola ? 'Same screens and data, plus opt-in Ola actions (simulated).' : 'Manual experience. No Ola anywhere.',
        // 01-nov · ER-01: passo Offline Pack opcional dentro do Get Ready (On/Off)
        hasOpStep: e.id === 'ER-01',
        opStepChips: [[true, 'On'], [false, 'Off']].map(m => ({ label: m[1], pick: () => L.draftSet(self, e.id, 'opstep', m[0]), chipStyle: 'flex:1;height:36px;padding:0 10px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:500;transition:background .18s ease,border-color .18s ease;' + (m[0] === (row.opstep !== false) ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-400)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary)') })),
        hasVariants: e.variants.filter(x => x.id !== 'control').length > 1,
        variants: e.variants.filter(x => x.id !== 'control').map(x => ({
          label: x.label,
          pick: () => L.draftSet(self, e.id, 'variant', x.id),
          chipStyle: 'flex:1;height:36px;padding:0 12px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:500;transition:background .18s ease,border-color .18s ease;' + (x.id === row.variant ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-400)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary)'),
        })),
        scenarioLabel: (L.scn(e, row.scenario) || {}).label || row.scenario,
        openSheet: () => self.setState({ luLabSheet: e.id }),
        // «View full flow»: abre a doc gerada (lab-flows/<slug>/flow.html) num overlay.
        // Só leitura: nunca liga/desliga nem reconfigura o experimento.
        openFlow: ev => {
          if (ev && ev.stopPropagation) ev.stopPropagation();
          // Sempre no overlay full-screen DENTRO do preview autenticado (nada de aba
          // nova/window.open: a URL standalone exige preview token e quebra).
          self.setState({ luLabFlow: e.slug, luLabFlowKind: 'flow', luLabZoom: 100 });
        },
        // «View design rationale»: mesma mecânica de overlay, fonte em Design Decisions/.
        hasRationale: !!L.RATIONALE[e.id],
        openRationale: ev => {
          if (ev && ev.stopPropagation) ev.stopPropagation();
          self.setState({ luLabFlow: e.slug, luLabFlowKind: 'rationale', luLabZoom: 100 });
        },
      };
    });
    v.luLabEmpty = v.luLabList.length === 0;
    v.luLabCount = onRows.length ? onRows.length + ' selected' : 'None selected';
    v.luLabApplyLabel = onRows.length ? 'Apply ' + onRows.length + (onRows.length === 1 ? ' experience' : ' experiences') : 'Back to launcher';
    v.luLabBtnLabel = onRows.length ? 'Edit Lab experiences' : 'Configure Lab experiences';
    v.luLabBtnHint = onRows.length ? onRows.length + ' active · tap to change' : 'Choose what you want to test';
    v.luLabSummary = onRows.map(row => ({
      label: row.exp.label,
      scenarioLabel: ((row.exp.scenarios || []).length ? ((L.scn(row.exp, row.scenario) || {}).label || row.scenario) : 'Enabled') + (row.exp.modes ? (row.ola ? ' · V2' : ' · V1') : ''),
    }));
    const shExp = s.luLabSheet ? L.exp(s.luLabSheet) : null;
    v.luLabSheetOn = !!shExp;
    v.luLabSheetClose = () => self.setState({ luLabSheet: '' });
    v.luLabSheetTitle = shExp ? shExp.label : '';
    v.luLabSheetGroups = shExp ? L.scnGroups(shExp).map(g => ({
      label: g.label,
      options: g.scns.map(x => {
        const cur = (draftRows.find(r => r.exp.id === shExp.id) || {}).scenario;
        return {
          label: x.label, hint: x.hint || '', hasHint: !!x.hint,
          checkOpacity: x.id === cur ? 1 : 0,
          rowStyle: 'width:100%;min-height:52px;padding:10px 12px;border:none;border-radius:12px;cursor:pointer;display:flex;align-items:center;gap:10px;font-family:var(--font-sans);background:' + (x.id === cur ? 'var(--color-magenta-100)' : 'transparent'),
          pick: () => { L.draftSet(self, shExp.id, 'scenario', x.id); self.setState({ luLabSheet: '' }); },
        };
      }),
    })) : [];
    // overlay do fluxo documentado (Lab Flows) — leitura pura, estado da seleção intacto
    const flExp = s.luLabFlow ? (L.EXPERIMENTS.find(x => x.slug === s.luLabFlow) || null) : null;
    const flKind = s.luLabFlowKind || 'flow';
    v.luLabFlowOn = !!flExp;
    v.luLabFlowTitle = flExp ? flExp.label : '';
    v.luLabFlowSub = flExp ? flExp.id + (flKind === 'rationale' ? ' · Design rationale' : ' · Complete user flow') : '';
    v.luLabFlowSrc = flExp ? (flKind === 'rationale' ? 'Design Decisions/' + (L.RATIONALE[flExp.id] || '') : 'lab-flows/' + flExp.slug + '/flow.html') : '';
    v.luLabFlowClose = () => self.setState({ luLabFlow: '' });
    // controles do viewer full-screen: zoom (CSS zoom no body do iframe, same-origin) + print
    const flFrame = () => document.querySelector('[data-lab="flow-viewer"] iframe');
    const flZoom = z => {
      z = Math.max(60, Math.min(200, z));
      self.setState({ luLabZoom: z });
      const f = flFrame(); try { if (f && f.contentDocument && f.contentDocument.body) f.contentDocument.body.style.zoom = z / 100; } catch (e2) {}
    };
    v.luLabZoomLabel = (s.luLabZoom || 100) + '%';
    v.luLabZoomIn = () => flZoom((s.luLabZoom || 100) + 20);
    v.luLabZoomOut = () => flZoom((s.luLabZoom || 100) - 20);
    v.luLabFlowPrint = () => { const f = flFrame(); try { if (f && f.contentWindow) f.contentWindow.print(); } catch (e2) {} };
    // «Enter prototype» começa com a experiência composta (28-ago): com algo ligado no
    // composer, a entrada já aplica experimentos + cenário — nunca cai no baseline com
    // a barra do Lab por preencher.
    const baseEnter = v.enterPrototype;
    v.labDraftAny ? (v.enterPrototype = () => L.applyEnter(self)) : (v.enterPrototype = baseEnter);
    v.labDraftFC = !!((s.luLab || {})['FC-01'] || {}).on;
    // controller
    v.labBarOn = !!s.launched;
    v.labLabel = r.label;
    v.labWarnings = L.warnings(self);
    v.labActive = active.map(x => ({
      id: x.exp.id, label: x.exp.label, variant: x.variant, scenario: x.scenario, implied: !!x.implied,
      off: () => L.setFeature(self, x.exp.id, false),
      pickVariantSel: e => L.setVariant(self, x.exp.id, e.target.value),
      pickScenarioSel: e => L.setScenario(self, x.exp.id, e.target.value),
      variants: x.exp.variants.filter(y => y.id !== 'control').map(y => ({ id: y.id, active: y.id === x.variant, pick: () => L.setVariant(self, x.exp.id, y.id) })),
      scenarios: (x.exp.scenarios || []).map(y => ({ id: y.id, label: y.label || y.id, active: y.id === x.scenario, pick: () => L.setScenario(self, x.exp.id, y.id) })),
    }));
    v.labInactive = L.EXPERIMENTS.filter(e => !active.some(x => x.exp.id === e.id)).map(e => ({ id: e.id, label: e.label, on: () => L.setFeature(self, e.id, true) }));
    // --- barra refinada (02-set, brief §76-99): tabs nome>código, foco, add, presenter ---
    const ownActive = active.filter(x => !x.implied);
    const focusId = active.some(x => x.exp.id === s.labFocus) ? s.labFocus : ((ownActive[0] || active[0] || { exp: {} }).exp.id || '');
    v.labTabs = active.map(x => {
      const focused = x.exp.id === focusId;
      const scnLabel = ((L.scn(x.exp, x.scenario) || {}).label || x.scenario || 'Enabled') + (x.exp.modes ? (L.isOla(s, x.exp.id) ? ' · V2' : ' · V1') : '');
      return {
        id: x.exp.id, label: x.exp.label,
        meta: x.exp.id + ' · ' + (x.implied ? 'with Get Ready' : scnLabel),
        nameColor: focused ? 'var(--text-primary)' : 'var(--text-secondary)',
        tabStyle: 'display:flex;align-items:center;gap:6px;height:40px;padding:0 4px 0 12px;border-radius:10px;cursor:pointer;transition:background .15s ease,border-color .15s ease;' + (focused ? 'background:var(--bg-primary);border:1px solid var(--border-neutral);box-shadow:0 1px 2px rgba(0,0,0,.06)' : 'background:transparent;border:1px solid transparent'),
        focus: () => self.setState({ labFocus: x.exp.id }),
        off: ev => { if (ev && ev.stopPropagation) ev.stopPropagation(); L.setFeature(self, x.exp.id, false); },
      };
    });
    v.labBaselineOn = active.length === 0;
    const fx = active.find(x => x.exp.id === focusId);
    v.labFocusHasScenarios = !!(fx && (fx.exp.scenarios || []).length);
    v.labFocusScenario = fx ? fx.scenario : '';
    v.labFocusPickScenario = fx ? (e => L.setScenario(self, fx.exp.id, e.target.value)) : (() => {});
    v.labFocusScenarios = fx ? (fx.exp.scenarios || []).map(y => ({ id: y.id, label: y.label || y.id })) : [];
    v.labFocusVariants = fx ? fx.exp.variants.filter(y => y.id !== 'control').map(y => ({
      label: y.label,
      pick: () => L.setVariant(self, fx.exp.id, y.id),
      chipStyle: 'height:26px;padding:0 10px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:11px;font-weight:600;transition:background .15s ease;' + (y.id === fx.variant ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-400)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-secondary)'),
    })) : [];
    // ER-01 (02-set): os chips deixam de ser «variantes» decorativas — são MODOS DE VISTA
    // do MESMO estado da viagem: Travel hub (gestão) ⇄ Guided setup (wizard, retoma no
    // primeiro estágio pendente via gs.step:''). Nunca reaplicam o cenário.
    if (fx && fx.exp.id === 'ER-01' && s.er) {
      const erS = s.er;
      const mkView = (label, guided) => {
        const on = guided ? erS.view === 'guided' : erS.view !== 'guided';
        return {
          label,
          pick: () => {
            const cur = self.state.er || {}; const g = cur.gs || {};
            if (guided) self.setState({ er: Object.assign({}, cur, { view: 'guided', gs: Object.assign({}, g, { on: true, started: true, step: '' }) }) });
            else self.setState({ er: Object.assign({}, cur, { view: (cur.trips || []).length ? 'hub' : 'home', hubTab: 'overview', gs: Object.assign({}, g, { on: false }) }) });
            L.log(self, 'view_changed', { view: guided ? 'guided-setup' : 'travel-hub' });
          },
          chipStyle: 'height:26px;padding:0 10px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:11px;font-weight:600;transition:background .15s ease;' + (on ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-400)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-secondary)'),
        };
      };
      v.labFocusVariants = [mkView('Travel hub', false), mkView('Guided setup', true)];
    }
    // PN/TP/HU: os chips da barra são o modo V1/V2 (troca ao vivo, nunca reaplica o cenário nem apaga dados)
    if (fx && fx.exp.modes) {
      const isV2 = L.isOla(s, fx.exp.id);
      v.labFocusVariants = [[false, 'V1 · Without AI'], [true, 'V2 · With Ola']].map(m => ({
        label: m[1],
        pick: () => L.setMode(self, fx.exp.id, m[0]),
        chipStyle: 'height:26px;padding:0 10px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:11px;font-weight:600;transition:background .15s ease;' + (m[0] === isV2 ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-400)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-secondary)'),
      }));
    }
    v.labFocusHasVariants = v.labFocusVariants.length > 1;
    // 01-nov · ER-01: Offline Pack como passo opcional, troca ao vivo (não reaplica o cenário; o wizard adapta stepper e navegação)
    v.labFocusOptsOn = !!(fx && fx.exp.id === 'ER-01');
    v.labFocusOpts = v.labFocusOptsOn ? [[true, 'On'], [false, 'Off']].map(m => ({
      label: m[1],
      pick: () => { self.setState({ labErOffline: m[0] }); L.log(self, 'lab_er_offline_step', { on: m[0] }); },
      chipStyle: 'height:26px;padding:0 10px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:11px;font-weight:600;transition:background .15s ease;' + (m[0] === (s.labErOffline !== false) ? 'border:1px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-400)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-secondary)'),
    })) : [];
    // histórico de navegação (grava a cada mudança de "lugar"; por experimento, sobrevive à troca de tab)
    if (s.launched && focusId) L.track(self, focusId);
    const hh = L.hist(focusId || '—');
    v.labCanBack = hh.idx > 0; v.labCanFwd = hh.idx < hh.stack.length - 1;
    v.labNavBack = () => L.navBack(self, focusId);
    v.labNavFwd = () => L.navFwd(self, focusId);
    const navBtn = en => 'width:30px;height:30px;border:none;border-radius:8px;background:none;cursor:' + (en ? 'pointer' : 'default') + ';display:flex;align-items:center;justify-content:center;color:var(--text-primary);opacity:' + (en ? '1' : '.3');
    v.labBackStyle = navBtn(v.labCanBack); v.labFwdStyle = navBtn(v.labCanFwd);
    v.labResetScenario = () => L.resetScenario(self, focusId);
    v.labMoreOpen = !!s.labMore;
    v.labMoreToggle = () => self.setState({ labMore: !s.labMore, labAdd: false });
    v.labResetAll = () => { self.setState({ labMore: false }); L.resetAll(self); };
    v.labAddOpen = !!s.labAdd;
    v.labAddToggle = () => self.setState({ labAdd: !s.labAdd });
    v.labAddAny = v.labInactive.length > 0;
    v.labAddList = L.EXPERIMENTS.filter(e => !active.some(x => x.exp.id === e.id)).map(e => ({
      label: e.label, id: e.id, desc: L.DESCS[e.id] || '',
      on: () => { L.setFeature(self, e.id, true); self.setState({ labAdd: false, labFocus: e.id }); },
    }));
    v.labPresent = !!s.labPresent;
    v.labChromeOn = !s.labPresent;
    v.labPresentOn = () => self.setState({ labPresent: true, labPanel: '', labAdd: false });
    v.labPresentOff = () => self.setState({ labPresent: false });
    // iOS/Android: sem UI (28-ago). O modelo de plataforma segue vivo em s.labDevice via deep link (?device=).
    v.labConn = s.labConn || 'online';
    v.labConnOpts = ['online', 'degraded', 'offline'].map(c => ({ id: c, active: (s.labConn || 'online') === c, pick: () => L.setConn(self, c) }));
    v.labSetConnSel = e => L.setConn(self, e.target.value);
    v.labBriefBtnBg = s.labPanel === 'brief' ? 'var(--color-magenta-100)' : 'transparent';
    v.labEventsBtnBg = s.labPanel === 'events' ? 'var(--color-magenta-100)' : 'transparent';
    v.labHasWarnings = !!v.labWarnings;
    v.labCopyUrl = () => {
      const base = window.location.href.split('?')[0].split('#')[0];
      const url = base + '?screen=' + s.screen + (s.luUser ? '&user=' + s.luUser : '') + r.query + (s.er ? '&view=' + (s.er.view === 'guided' ? 'guided' : 'hub') : '');
      try { navigator.clipboard.writeText(url); } catch (e) {}
      self.flashToast('Prototype link copied');
    };
    v.labToggleBrief = () => self.setState({ labPanel: s.labPanel === 'brief' ? '' : 'brief' });
    v.labToggleEvents = () => self.setState({ labPanel: s.labPanel === 'events' ? '' : 'events' });
    v.labPanelBrief = s.labPanel === 'brief';
    v.labPanelEvents = s.labPanel === 'events';
    v.labBriefs = active.filter(x => !x.implied).map(x => ({
      id: x.exp.id, label: x.exp.label, status: x.exp.status,
      hypothesis: x.exp.hypothesis, researchQuestion: x.exp.researchQuestion,
      participantTask: x.exp.participantTask, primarySuccessSignal: x.exp.primarySuccessSignal,
      failureSignal: x.exp.failureSignal, dataMode: x.exp.dataMode,
      source: (window.HOLAFLY_FLIGHTS && x.exp.id === 'ER-01') ? window.HOLAFLY_FLIGHTS.sourceLabel() : '',
    }));
    v.labEvents = L.EVENTS.slice(-40).reverse();
    // banner de conectividade + quick actions da Home (regra de composição)
    const conn = r.conn;
    v.labConnBanner = conn !== 'online' ? (conn === 'offline' ? "You're offline" : 'Weak connection') : '';
    const qa = [];
    // OP-01 (16-set): a Home offline mostra o cartão do Offline Pack (bloco OP-01-home-offline), não uma quick action.
    v.labQuick = qa; v.labQuickTwo = qa.length === 2; v.labQuickAny = qa.length > 0;
    // vals dos flows ativos
    // 13-nov: flows also receive the base render values (read-only use, e.g. FA-01 wraps the real checkout's payNow).
    for (const x of active) { const f = L.FLOWS[x.exp.id]; if (f && f.vals) Object.assign(v, f.vals(self, x, v)); }
    // Título da seção «Get ready for your trip»: oculto SÓ no estado inicial do ER sem viagens
    // (o setup card É a seção). Com ER off (OP standalone) ou com viagens, o título fica.
    v.erPrepTitle = v.erPrepTitle || 'Get ready for your trip';
    v.erPrepSub = v.erPrepSub || 'A few things to make your journey easier';
    // Com ER ativo o cartão fala por si (03-set): título só no OP standalone
    v.labPrepTitleOn = typeof v.erNoTrip === 'undefined';
    // «Add another destination» sai do cenário de teste focado numa viagem (§8)
    v.homeAddDestOn = !r.flags.ER_01;
    // PN-01 (19-out): quinta pestaña «Numbers» ANTES de HolaCoins, só com PN ativo. Sem PN, as 4 originais intactas.
    if (r.flags.PN_01) {
      const pnOpen = !!(s.pn || {}).open;
      // 27-out · new-feature entrance on Home: Numbers slides in between the tabs and waves once. Once per page load,
      // only while the participant has no number; waits for the export loader to clear; skipped with reduced motion.
      // 27-out (Pedro) · Home stays clean for a few seconds first: the tab is NOT rendered until the reveal, then enters with a richer moment.
      const pnHas = !!(((s.pn || {}).numbers) || []).length;
      // 03-nov V3.1.1: the entrance opens Phone Number every time it starts on Home (a scenario resets _pnTabAnim);
      // the "New" dot and the callout are only for someone without a number.
      if (!pnOpen && !L._pnTabAnim) { L._pnTabAnim = 1; L._pnTabHide = 1; L._pnTabNew = !pnHas; L.revealNumbersTab(self); }
      const pnHide = !!L._pnTabHide && !pnOpen;
      const offStyle = { iconStyle: 'font-size:26px;color:var(--icon-secondary)', labelStyle: 'font-size:var(--text-caption2-mobile);font-weight:400;color:var(--icon-secondary)' };
      v.panes = v.panes.map(function (pane) {
        const tabs = (pane.tabs || []).map(t => {
          const go0 = t.go;
          const go = () => { if ((self.state.pn || {}).open) self.setState(x => ({ pn: Object.assign({}, x.pn, { open: false }) })); go0(); };
          if (!pnOpen) return Object.assign({}, t, { go });
          const ms = t.isMask ? String(t.maskStyle || '').replace(/background:[^;]+;/, 'background:var(--icon-secondary);') : t.maskStyle;
          return Object.assign({}, t, offStyle, { maskStyle: ms, go });
        });
        const at = Math.max(0, tabs.findIndex(t => t.label === 'HolaCoins'));
        const col = pnOpen ? 'var(--color-magenta-400)' : 'var(--icon-secondary)';
        if (pnHide) return Object.assign({}, pane, { tabs });
        tabs.splice(at < 0 ? tabs.length : at, 0, {
          label: 'Numbers', icon: 'call', isMask: false, isGlyph: true, maskStyle: '',
          iconStyle: 'font-size:26px;color:' + col + (pnOpen ? ';font-variation-settings:\'FILL\' 1' : ''),
          labelStyle: 'font-size:var(--text-caption2-mobile);font-weight:' + (pnOpen ? '700' : '400') + ';color:' + col,
          go: () => {
            // 03-nov · V3: the FIRST visit (no number, onboarding never finished or skipped) opens the 4-screen onboarding once;
            // later visits open the landing (no number) or the hub, and an in-progress acquisition step is restored.
            let seenIntro = false; try { seenIntro = window.localStorage.getItem('holafly.lab.pn.introSeen') === '1'; } catch (e) {}
            self.setState(x => { const p = x.pn || {}; const first = !p.open && !seenIntro && !p.introDone && !(p.numbers || []).length; const view = first ? 'intro' : p.open ? 'home' : ((p.view && ['home', 'country', 'review', 'thread', 'dialer', 'detail', 'compose', 'activity'].indexOf(p.view) !== -1) ? p.view : 'home'); return { pn: Object.assign({}, p, { open: true, view }, first ? { introStep: 0, introFrom: 'home' } : {}) }; });
            L.log(self, 'feature_opened', { feature: 'PN-01', from: 'tab' });
          },
        });
        return Object.assign({}, pane, { tabs, showNav: pane.showNav || pnOpen });
      });
    }
    return v;
  };
  L.PN_TAB_DWELL = 1500;
  L.revealNumbersTab = function (self) {
    // 04-nov: a start scenario is applied several times while it loads (each pass resets _pnTabAnim), which replayed the
    // entrance 2 to 4 times on top of itself. One entrance per start: while one is pending, or within 10 s of the last one,
    // a repeated call only makes sure the tab is visible. Picking a start scenario again later still replays it.
    if (L._pnRevealPending) return;
    const now = Date.now();
    if (L._pnRevealAt && now - L._pnRevealAt < 10000) { L._pnTabHide = 0; return; }
    L._pnRevealAt = now; L._pnRevealPending = 1;
    const show = () => { L._pnRevealPending = 0; L._pnTabHide = 0; try { self.forceUpdate(); } catch (e) { try { self.setState({}); } catch (e2) {} } window.requestAnimationFrame(() => L.animateNumbersTab()); };
    // capture mode (embed=1 without motion=on): the tab is simply there, no timed entrance, so captures are deterministic
    if (document.querySelector('[data-embed="1"]:not([data-motion="on"])')) { window.setTimeout(() => { L._pnRevealPending = 0; L._pnTabHide = 0; try { self.forceUpdate(); } catch (e) { try { self.setState({}); } catch (e2) {} } }, 0); return; }
    const wait = n => { if (document.getElementById('lab013-cover') && n < 80) { window.setTimeout(() => wait(n + 1), 250); return; } window.setTimeout(show, L.PN_TAB_DWELL); };
    wait(0);
  };
  L.animateNumbersTab = function (tries) {
    tries = tries || 0;
    if (!tries) { const t = Date.now(); if (L._pnAnimAt && t - L._pnAnimAt < 8000) return; L._pnAnimAt = t; }
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const btn = [].slice.call(document.querySelectorAll('[data-phone] button')).filter(b => { const ic = b.querySelector('.msr'); return ic && ic.textContent.trim() === 'call' && b.parentElement && b.parentElement.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom < 20 && b.getBoundingClientRect().height > 40; })[0];
      if (!btn || !btn.animate) { if (tries < 30) window.requestAnimationFrame(() => L.animateNumbersTab(tries + 1)); return; }
      const E = 'cubic-bezier(.16,1,.3,1)';
      const W = Math.round(btn.offsetWidth) || 78;
      btn.style.overflow = 'hidden';
      const ic = btn.querySelector('.msr'); if (!ic) return;
      const host = ic.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      // layout coordinates (offset*) so the phone's CSS zoom in the export never shifts the decorations
      let ox = 0, oy = 0, el0 = ic; while (el0 && el0 !== host) { ox += el0.offsetLeft; oy += el0.offsetTop; el0 = el0.offsetParent === host || !el0.offsetParent ? (el0.offsetParent === host ? host : null) : el0.offsetParent; }
      const iw = ic.offsetWidth || 26, ih = ic.offsetHeight || 26;
      const cx = ox + iw / 2, cy = oy + ih / 2;
      // 1 · the bar makes room: neighbours slide apart while the tab grows from nothing
      const enter = btn.animate([{ maxWidth: '0px', minWidth: '0px', paddingLeft: '0px', paddingRight: '0px', opacity: 0 }, { maxWidth: W + 'px', minWidth: '0px', opacity: 1 }], { duration: 760, easing: E, fill: 'backwards' });
      enter.onfinish = () => { btn.style.overflow = ''; };
      if (!ic) return;
      const blob = (size, css) => { const el = document.createElement('span'); el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;pointer-events:none;border-radius:999px;width:' + size + 'px;height:' + size + 'px;left:' + (cx - size / 2) + 'px;top:' + (cy - size / 2) + 'px;' + css; host.insertBefore(el, host.firstChild); return el; };
      const gone = el => () => { if (el.parentNode) el.parentNode.removeChild(el); };
      ic.style.position = 'relative'; ic.style.zIndex = '1';
      // 2 · a brand halo blooms behind the icon, the icon turns magenta and pops in with overshoot
      const halo = blob(44, 'background:var(--color-magenta-100,#FDE3E6)');
      halo.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .12 }, { transform: 'scale(1)', opacity: 1, offset: .2 }, { transform: 'scale(1)', opacity: 1, offset: .85 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 4200, delay: 380, easing: E, fill: 'both' }).onfinish = gone(halo);
      ic.animate([{ transform: 'translateY(22px) scale(.2) rotate(-40deg)', opacity: 0 }, { transform: 'translateY(-6px) scale(1.3) rotate(8deg)', opacity: 1, offset: .62 }, { transform: 'translateY(1px) scale(.94) rotate(-3deg)', offset: .82 }, { transform: 'none', opacity: 1 }], { duration: 820, delay: 260, easing: E, fill: 'backwards' });
      ic.animate([{ color: 'var(--color-magenta-500,#D23A4E)' }, { color: 'var(--color-magenta-500,#D23A4E)', offset: .85 }, { color: getComputedStyle(ic).color }], { duration: 4200, delay: 380, fill: 'backwards' });
      // 3 · it "rings": three ripple waves + a phone-ring shake, twice
      [0, 1, 2].forEach(i => { const r = blob(44, 'border:2px solid var(--color-magenta-400,#E6485C)'); r.animate([{ transform: 'scale(.8)', opacity: .9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 1300, delay: 1000 + i * 380, easing: 'cubic-bezier(.2,.6,.2,1)', fill: 'both' }).onfinish = gone(r); });
      ic.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-18deg) scale(1.14)', offset: .12 }, { transform: 'rotate(16deg) scale(1.14)', offset: .26 }, { transform: 'rotate(-14deg) scale(1.12)', offset: .4 }, { transform: 'rotate(12deg) scale(1.1)', offset: .54 }, { transform: 'rotate(-6deg) scale(1.04)', offset: .7 }, { transform: 'rotate(0)' }], { duration: 900, delay: 1100, iterations: 2, easing: 'ease-in-out' });
      if (L._pnTabNew === false) return; // returning user with a number: entrance only, no "New" marker
      // 4 · "New" dot stays until the first tap
      [].slice.call(document.querySelectorAll('[data-pn-new-dot]')).forEach(x => x.remove());
      const dot = document.createElement('span'); dot.setAttribute('aria-hidden', 'true'); dot.setAttribute('data-pn-new-dot', '1');
      dot.style.cssText = 'position:absolute;z-index:2;width:10px;height:10px;border-radius:999px;background:var(--color-magenta-400,#E6485C);box-shadow:0 0 0 2px var(--bg-primary,#fff);pointer-events:none;left:' + (cx + iw / 2 - 7) + 'px;top:' + (cy - ih / 2 - 2) + 'px';
      host.appendChild(dot);
      dot.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.4)', offset: .6 }, { transform: 'scale(1)' }], { duration: 520, delay: 900, easing: E, fill: 'backwards' });
      // 5 · a callout points at the new tab for a few seconds (tap it = open Numbers)
      const phone = btn.closest('[data-phone]') || document.body;
      if (phone !== document.body && getComputedStyle(phone).position === 'static') phone.style.position = 'relative';
      [].slice.call(document.querySelectorAll('[data-test="lab.pn.tab-callout"]')).forEach(x => x.remove()); // never two callouts
      const tip = document.createElement('button'); tip.type = 'button'; tip.setAttribute('data-test', 'lab.pn.tab-callout');
      tip.style.cssText = 'position:absolute;z-index:90;display:flex;align-items:center;gap:8px;padding:10px 14px;border:none;border-radius:14px;background:var(--bg-primary,#fff);box-shadow:0 8px 24px rgba(41,43,46,.16);cursor:pointer;white-space:nowrap;font-family:var(--font-sans);color:var(--text-primary,#292B2E);transform-origin:50% 100%';
      tip.innerHTML = '<span style="padding:3px 8px;border-radius:999px;background:var(--color-magenta-400,#E6485C);color:#fff;font-size:11px;font-weight:700;letter-spacing:.04em">New</span><span style="font-size:14px;font-weight:700">A local number for your trip</span><span aria-hidden="true" style="position:absolute;bottom:-6px;width:12px;height:12px;margin-left:-6px;background:inherit;transform:rotate(45deg);border-radius:2px"></span>';
      phone.appendChild(tip);
      const place = () => {
        const pr = phone.getBoundingClientRect(), br = btn.getBoundingClientRect(); const zf = (pr.width / (phone.offsetWidth || pr.width)) || 1;
        const mid = (br.left + br.width / 2 - pr.left) / zf; const w = tip.offsetWidth; const pw = phone.clientWidth || 390;
        const left = Math.max(10, Math.min(pw - w - 10, mid - w / 2));
        tip.style.left = left + 'px'; tip.style.bottom = ((pr.bottom - br.top) / zf + 10) + 'px'; tip.lastChild.style.left = (mid - left) + 'px';
      };
      place(); window.setTimeout(place, 800);
      const close = () => { if (!tip.parentNode || tip._closing) return; tip._closing = 1; const out = tip.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px) scale(.92)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); out.onfinish = gone(tip); };
      tip.animate([{ opacity: 0, transform: 'translateY(14px) scale(.6)' }, { opacity: 1, transform: 'translateY(-3px) scale(1.04)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 1050, easing: E, fill: 'backwards' });
      tip.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }], { duration: 1400, delay: 1700, iterations: 3, easing: 'ease-in-out' });
      tip.addEventListener('click', () => { close(); btn.click(); });
      window.setTimeout(close, 7600);
      btn.addEventListener('click', close, { once: true });
      // the callout belongs to Home only: leaving the tab bar screen closes it
      const watch = window.setInterval(() => { if (!tip.parentNode) { window.clearInterval(watch); return; } if (!btn.isConnected || !btn.offsetParent) { window.clearInterval(watch); close(); } }, 300);
      btn.addEventListener('click', () => { gone(dot)(); }, { once: true });
    } catch (e) {}
  };
  return L;
})();
