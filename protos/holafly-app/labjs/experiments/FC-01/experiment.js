// FC-01 · Fix My Connection — manifest
// CENÁRIO = USE CASE completo (03-set): condições iniciais próprias + problema simulado próprio +
// resolução própria. Sucesso ENCERRA a história — nunca empurra para ramos de falha (§19).
// Concept 3 documenta o espaço de design, não um funil único de 20 telas.
HOLAFLY_LAB.register({
  id: 'FC-01', slug: 'fix-connection', label: 'Fix My Connection', status: 'testing',
  baseline: 'prod', baseBuild: 'P-2026.08.08', owner: 'Design', targetMoment: 'in-trip',
  dataMode: 'SIMULATED', targetUser: 'Traveller whose eSIM stopped working',
  hypothesis: 'A continuous recovery system — diagnose first, one verified fix at a time, offline-capable, escalating with full context — restores connectivity faster and removes repeated support explanations.',
  researchQuestion: 'Does guided one-fix-at-a-time recovery with a portable diagnostic report beat a generic FAQ + chat?',
  participantTask: 'Your data stopped working abroad. Get back online.',
  primarySuccessSignal: 'Connection restored (verified by retest) or a complete report reaches support without the participant repeating anything.',
  failureSignal: 'Participant loops, loses progress, or escalates without context.',
  surfaces: ['home', 'esimDetail'], devices: ['ios', 'android'], deviceAxis: true, dependencies: [],
  lastUpdated: '2026-09-02',
  variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'Guided recovery' }],
  defaultScenario: 'fc-attention',
  // cause decide o desfecho da história: 'roaming' → o fix simples resolve · 'network' → outra
  // rede incluída resolve · 'backup' → rota de backup resolve (conceito de Lab, não capacidade
  // confirmada) · 'none' → nenhuma rede utilizável → report preservado + escalada.
  scenarios: [
    { id: 'fc-attention', label: 'Connection needs attention', hint: 'Detect · how the recovery starts', aliases: ['roaming-off'], patch: { fc: { cause: 'roaming' }, labConn: 'offline' } },
    { id: 'fc-roaming-off', label: 'Data Roaming is off', hint: 'Simple fix · connection restored', aliases: ['wrong-data-line', 'apn-issue', 'fc-checking', 'fc-settings-guide', 'fc-checking-again'], patch: { fc: { view: 'flow', stage: 'start', cause: 'roaming' }, labConn: 'offline' } },
    { id: 'fc-current-network', label: 'Current network not responding', hint: 'Setting was already correct · no loop', aliases: ['temporary-radio-state', 'internet-path-failure', 'fc-setting-correct'], patch: { fc: { view: 'flow', stage: 'start', cause: 'network', roamOn: true }, labConn: 'offline' } },
    { id: 'fc-alt-network', label: 'Another network available', hint: 'Network recovery · connection restored', aliases: ['network-selection', 'fc-net-test'], patch: { fc: { view: 'flow', stage: 'network', cause: 'network', roamChecked: true, roamOn: true }, labConn: 'offline' } },
    { id: 'fc-backup', label: 'Backup connection available', hint: 'Lab concept · not confirmed capability', patch: { fc: { view: 'flow', stage: 'backup', cause: 'backup', roamChecked: true, roamOn: true, netTried: true }, labConn: 'offline' } },
    { id: 'fc-no-network', label: 'No usable network nearby', hint: 'Offline recovery · report created, nothing lost', aliases: ['local-outage', 'unknown'], patch: { fc: { view: 'flow', stage: 'nonet', cause: 'none', roamChecked: true, roamOn: true, netTried: true }, labConn: 'offline' } },
    { id: 'fc-qr', label: 'Send with another phone', hint: 'Cross-device escalation', aliases: ['fc-report-offline', 'fc-phone2'], patch: { fc: { view: 'flow', stage: 'options', cause: 'none', roamChecked: true, roamOn: true, netTried: true, pendingReport: true }, labConn: 'offline' } },
    { id: 'fc-specialist', label: 'Specialist reviewing', hint: 'Human support handoff · full context inherited', patch: { fc: { view: 'flow', stage: 'specialist', cause: 'none', roamChecked: true, roamOn: true, netTried: true, pendingReport: true, reportSent: true }, labConn: 'offline' } },
    { id: 'fc-connected', label: 'Connection restored', hint: 'Final recovery state', aliases: ['resolved'], patch: { fc: { view: 'flow', stage: 'connected', cause: 'roaming', roamChecked: true, roamOn: true, net: 'Claro' }, labConn: 'online' } },
    { id: 'fc-restored-sent', label: 'Restored · report sent automatically', hint: 'Pending report resolved on reconnection', patch: { fc: { cause: 'none', roamChecked: true, roamOn: true, netTried: true, pendingReport: true, reportSent: true, autoSent: true }, labConn: 'online' } },
    { id: 'plan-expired', label: 'Plan expired (edge)', hint: 'Data stops at plan end — points to plans, not fixes', patch: { fc: { cause: 'none' }, labConn: 'offline' } },
  ],
});

;
// FC-01 · flow — sistema de recuperação CONTÍNUO (02-set, Concept 3): diagnostica primeiro,
// UMA correção por vez, verifica cada fix, nunca perde progresso, funciona sem dados onde dá
// e escala com contexto — o usuário nunca repete nada ao suporte.
// Capacidade por plataforma: iOS NÃO lê roaming — confirmação honesta («One quick check»),
// nunca detecção falsa. Backup/SMS/envio automático são capacidades de protótipo (assunções),
// modeladas como estados substituíveis. Deletar a eSIM NUNCA é oferecido.
HOLAFLY_LAB.registerFlow('FC-01', (function () {
  const flow = {};
  // cause: 'roaming' (o fix de roaming resolve) · 'network' (setting correto; outra rede resolve)
  //        · 'none' (nenhuma rede utilizável → report + fallback)
  flow.defaultState = function () { return { fc: {
    view: '', stage: '', n: 0, cause: 'roaming',
    roamChecked: false, roamOn: false, netTried: false, netPicked: false, net: '',
    scr: '', pendingReport: false, reportSent: false, autoSent: false, caseId: 'FM 4827',
    fb: '', dismissed: false,
  } }; };
  const set = (self, patch) => self.setState(x => ({ fc: Object.assign({}, x.fc, patch) }));
  flow.vals = function (self) {
    const s = self.state; const fc = s.fc || flow.defaultState().fc;
    const dev = s.labDevice || 'ios';
    const model = dev === 'ios' ? 'iPhone 15 Pro' : 'Pixel 9';
    const conn = s.labConn || 'online';
    const packReady = ((((s.op || {}).packs) || {}).brazil || {}).status === 'ready';
    const st = fc.stage || '';
    const log = (n, x) => HOLAFLY_LAB.log(self, n, x || {});
    // checagem progressiva genérica: stage fixo, n avança, done decide o próximo estágio
    const runTo = (stage, total, ms, nextOf, evt) => {
      set(self, { stage, n: 0 });
      const step = n => {
        const x = self.state;
        if (!x.fc || x.fc.stage !== stage) return;
        if (n > total) {
          window.setTimeout(() => {
            const y = self.state;
            if (!y.fc || y.fc.stage !== stage) return;
            const nx = (typeof nextOf === 'function') ? nextOf(y) : Object.assign({}, nextOf);
            const patch = {};
            if (nx.labConn) { patch.labConn = nx.labConn; delete nx.labConn; }
            patch.fc = Object.assign({}, y.fc, nx);
            if (evt) HOLAFLY_LAB.log(self, evt, {});
            self.setState(patch);
          }, 520);
          return;
        }
        set(self, { n });
        window.setTimeout(() => step(n + 1), ms);
      };
      window.setTimeout(() => step(1), ms);
    };
    const spinRow = (label, i, n) => ({
      label,
      icon: i < n ? 'check_circle' : i === n ? 'progress_activity' : 'radio_button_unchecked',
      iconStyle: i === n ? 'animation:hfspin 1s linear infinite;color:var(--color-magenta-500)' : i < n ? 'color:var(--color-green-500, #1a9c66)' : 'color:var(--icon-secondary)',
      color: i <= n ? 'var(--text-primary)' : 'var(--text-secondary)',
    });
    const v = {};
    v.fcModel = model; v.fcOffline = conn === 'offline'; v.fcOnline = conn === 'online';
    v.fcPackReady = packReady;
    v.fcFlowOn = fc.view === 'flow';
    v.fcPhone2On = fc.view === 'phone2';
    // ---- HOME · exatamente UM módulo; o conteúdo muda com o estado (§43)
    let hs = '';
    if (fc.reportSent && fc.autoSent && conn === 'online') hs = 'restored-sent';
    else if (fc.reportSent) hs = 'specialist';
    else if (fc.pendingReport) hs = 'report';
    else if (st && st !== 'connected') hs = 'progress';
    else if (conn !== 'online' && st !== 'connected') hs = 'problem';
    if (hs === 'restored-sent' && fc.dismissed) hs = '';
    v.fcHomeCard = !!hs;
    const checksDone = 1 + (fc.roamChecked ? 1 : 0) + (fc.netTried ? 1 : 0);
    v.fcHomeTitle = ({ problem: "Your eSIM can't get online", progress: "We're working on your connection", report: 'Your connection report is ready', specialist: 'Your connection case is being reviewed', 'restored-sent': 'Connection restored' })[hs] || '';
    v.fcHomeSub = ({ problem: "Let's fix it together, one step at a time.", progress: checksDone + (checksDone === 1 ? ' check' : ' checks') + ' completed — pick up where you left off.', report: "Saved on this phone — it hasn't been sent yet.", specialist: 'Maya has your case · estimated reply within 8 minutes.', 'restored-sent': 'Your saved diagnostic report was sent automatically.' })[hs] || '';
    v.fcHomeCta = ({ problem: 'Fix my connection', progress: 'Resume connection check', report: 'Choose how to send', specialist: 'View status', 'restored-sent': 'View case status' })[hs] || '';
    v.fcHomeOk = hs === 'restored-sent';
    v.fcHomeNotOk = !!hs && hs !== 'restored-sent';
    v.fcHomeDismissOn = hs === 'restored-sent';
    v.fcHomeDismiss = ev => { if (ev && ev.stopPropagation) ev.stopPropagation(); set(self, { dismissed: true }); };
    // retomar, nunca reiniciar (§48)
    v.fcOpen = () => {
      let stage = st;
      if (hs === 'specialist' || hs === 'restored-sent') stage = 'specialist';
      else if (hs === 'report') stage = 'options';
      else if (!stage || stage === 'connected') stage = 'start';
      set(self, { view: 'flow', stage, scr: '' });
      log('fc_opened', { resume: hs || 'start' });
    };
    v.fcClose = () => set(self, { view: '', scr: '' });
    // ---- flags de estado
    v.fcStart = st === 'start'; v.fcChecking = st === 'checking'; v.fcQuick = st === 'quick';
    v.fcIssue = st === 'issue'; v.fcGuide = st === 'guide'; v.fcRecheck = st === 'recheck';
    v.fcConnected = st === 'connected'; v.fcCorrect = st === 'correct'; v.fcNetwork = st === 'network';
    v.fcNetTest = st === 'nettest'; v.fcNoNet = st === 'nonet'; v.fcOptions = st === 'options';
    v.fcQr = st === 'qr'; v.fcSpecialist = st === 'specialist';
    v.fcBackup = st === 'backup'; v.fcBackupTest = st === 'backuptest';
    v.fcSettingsOn = st === 'settings';
    v.fcHeaderSub = ({ start: 'Brazil plan · ' + model, checking: 'Most checks work without internet', quick: 'One quick check', issue: 'One likely issue', guide: 'One setting to change', settings: 'Simulated Settings', recheck: 'Verifying the change', connected: 'Back online', correct: 'Your setup is correct', network: 'Trying another included network', nettest: 'Testing the network', nonet: 'No usable network nearby', options: 'Progress saved on this phone', qr: 'Case ' + fc.caseId, specialist: 'Case ' + fc.caseId, backup: 'Lab concept · backup route', backuptest: 'Connecting through backup' })[st] || '';
    // start
    v.fcStartCheck = () => { log('fc_diagnostic_started', {}); runTo('checking', 4, 750, { stage: 'quick', n: 0 }); };
    v.fcSpeakPerson = () => { if (conn === 'online') self.flashToast('Opens support chat (simulated)'); else self.flashToast('Live support needs a connection — the guided check works offline'); };
    // checking: as 3 primeiras resolvem ✓, a última falha honestamente
    v.fcCheckRows = ['Brazil plan ready', 'Plan valid until Sep 21', 'Holafly eSIM installed'].map((label, i) => spinRow(label, i, fc.n));
    v.fcCheckNetRow = { on: fc.n >= 3, fail: fc.n >= 4, waitingIcon: fc.n === 3, label: fc.n >= 4 ? 'No internet response' : 'Checking internet response…' };
    v.fcFooterOn = ['start', 'quick', 'issue', 'guide', 'connected', 'correct', 'network', 'nonet', 'qr', 'specialist', 'backup'].includes(st);
    v.fcFlag = self.flag('BR');
    v.fcSimRoamPendingDot = !fc.roamOn;
    v.fcSimNetPicked = !!fc.netPicked;
    // quick check (iOS não expõe roaming a apps — confirmação, nunca detecção falsa)
    v.fcQuickYes = () => { set(self, { roamChecked: true, roamOn: true, stage: 'correct' }); log('fc_setting_confirmed', { setting: 'roaming', on: true }); };
    v.fcQuickNo = () => { set(self, { roamChecked: true, stage: 'issue' }); log('fc_setting_confirmed', { setting: 'roaming', on: false }); };
    v.fcShowHow = () => set(self, { stage: 'guide' });
    // guide → settings simulado (mesmo padrão do eSIM: interativo, curto)
    v.fcOpenSettings = () => { set(self, { stage: 'settings', scr: 'holafly' }); log('fc_settings_opened', { simulated: true }); };
    v.fcSimHolafly = fc.scr === 'holafly'; v.fcSimNetwork = fc.scr === 'network';
    v.fcSimRoamOn = !!fc.roamOn;
    v.fcSimToggleRoam = () => { set(self, { roamOn: !fc.roamOn }); log('fc_sim_roaming_toggled', { on: !fc.roamOn }); };
    v.fcSimRoamTrackStyle = 'position:relative;flex-shrink:0;width:44px;height:26px;border-radius:999px;transition:background .18s ease;background:' + (fc.roamOn ? 'var(--color-green-500, #1a9c66)' : 'var(--border-neutral)');
    v.fcSimRoamKnobStyle = 'position:absolute;top:2px;left:' + (fc.roamOn ? '20px' : '2px') + ';width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .18s ease';
    v.fcSimNetRows = [{ name: 'Claro', sub: 'Not responding' }, { name: 'TIM 5G', sub: 'Included in your plan' }].map(nw => ({
      ...nw, picked: fc.netPicked && nw.name === 'TIM 5G',
      pick: () => { if (nw.name !== 'TIM 5G') { self.flashToast('That network is not responding right now'); return; } set(self, { netPicked: true, net: 'TIM 5G' }); log('fc_network_selected', { network: nw.name }); },
    }));
    const verify = () => runTo('recheck', 2, 950, y => {
      if (y.fc.cause === 'roaming' && y.fc.roamOn) return { stage: 'connected', net: y.fc.net || 'Claro', n: 0, labConn: 'online' };
      return { stage: 'correct', n: 0 };
    }, 'fc_fix_verified');
    v.fcSimBack = () => { set(self, { scr: '' }); if (st === 'settings') verify(); };
    v.fcDidThis = () => verify();
    v.fcRecheckRows = ['Data roaming confirmed', 'Connecting to a local network…'].map((label, i) => spinRow(label, i, fc.n));
    // correct → outra rede incluída (Concept 3 parte 3; disponibilidade é cenário simulado, nunca fato universal)
    v.fcTryNetwork = () => { set(self, { stage: 'network' }); log('fc_alt_network_offered', {}); };
    v.fcOfflineHelp = () => {
      if (packReady) { self.setState({ fc: Object.assign({}, fc, { view: '' }), op: Object.assign({}, s.op, { view: 'recovery', tripId: 'brazil' }) }); log('fc_offline_help_opened', { via: 'offline-pack' }); }
      else self.flashToast('Prepare your Offline Pack to keep connection help available offline');
    };
    v.fcOpenNetSettings = () => { set(self, { stage: 'settings', scr: 'network' }); log('fc_settings_opened', { simulated: true, screen: 'network' }); };
    v.fcSimNetBack = () => {
      set(self, { scr: '' });
      runTo('nettest', 2, 950, y => {
        if (y.fc.cause === 'network' && y.fc.netPicked) return { netTried: true, stage: 'connected', net: 'TIM 5G', n: 0, labConn: 'online' };
        if (y.fc.cause === 'backup') return { netTried: true, stage: 'backup', n: 0 };
        return { netTried: true, stage: 'nonet', n: 0 };
      }, 'fc_network_tested');
    };
    v.fcNetTestRows = [(fc.net || 'TIM 5G') + ' selected', 'Registering on network…'].map((label, i) => spinRow(label, i, fc.n));
    v.fcNetTestWaitRow = { label: 'Internet response…', waiting: fc.n < 2 };
    // backup (conceito de Lab, §11: transparente em custo/dados/plano; nunca capacidade confirmada)
    v.fcConnectBackup = () => { HOLAFLY_LAB.log(self, 'fc_backup_connect', { concept: true }); runTo('backuptest', 1, 1100, { stage: 'connected', net: 'Holafly Backup', n: 0, labConn: 'online' }); };
    v.fcSkipBackup = () => set(self, { stage: 'nonet', n: 0 });
    v.fcBackupRows = [
      { icon: 'public', label: 'Available in Brazil' },
      { icon: 'database', label: 'Up to 1 GB of essential data' },
      { icon: 'sell', label: 'No additional charge' },
      { icon: 'sim_card', label: "Doesn't change your plan" },
    ];
    // connected
    v.fcNetUsed = fc.net || 'Claro';
    v.fcConnDone = () => { set(self, { view: '', scr: '' }); log('fc_resolved', { network: fc.net }); };
    v.fcFbUp = () => { set(self, { fb: 'up' }); self.flashToast('Thanks — glad it was easy'); log('fc_feedback', { easy: true }); };
    v.fcFbDown = () => { set(self, { fb: 'down' }); self.flashToast('Thanks — we\u2019ll keep improving this'); log('fc_feedback', { easy: false }); };
    // nonet → report local (nada se perde, §29)
    v.fcReportRows = [
      'Brazil plan valid',
      'Phone setup checked (' + model + ')',
      'Holafly eSIM checked',
      fc.roamChecked ? 'Data Roaming confirmed' : 'Data Roaming — not checked yet',
      fc.netTried ? 'Networks tested (Claro · TIM 5G)' : 'Current network tested',
      'Previous fixes saved',
    ];
    v.fcChooseWay = () => { set(self, { stage: 'options', pendingReport: true }); log('fc_report_created', { local: true }); };
    v.fcKeepReport = () => { set(self, { pendingReport: true, view: '' }); log('fc_report_kept_local', {}); self.flashToast('Report saved — we\u2019ll send it when you\u2019re back online'); };
    // options
    v.fcWifi = () => self.flashToast('Opens the system Wi\u2011Fi settings (simulated)');
    v.fcShowQr = () => { set(self, { stage: 'qr' }); log('fc_qr_shown', {}); };
    // segundo telefone (web leve simulada)
    v.fcOpenPhone2 = () => { set(self, { view: 'phone2' }); log('fc_phone2_opened', {}); };
    v.fcPhone2Back = () => set(self, { view: 'flow', stage: 'qr' });
    v.fcSendSpecialist = () => {
      set(self, { view: 'flow', stage: 'specialist', reportSent: true });
      log('fc_report_sent', { via: 'second-phone' });
    };
    v.fcCaseId = fc.caseId;
    v.fcCopyCase = () => { try { navigator.clipboard.writeText(fc.caseId); } catch (e) {} self.flashToast('Case code copied'); };
    // specialist
    v.fcSpecialistRows = [
      { label: 'Report received', done: true },
      { label: 'Specialist assigned', done: true },
      { label: 'Local network being checked', done: false },
    ].map(x => ({ ...x, icon: x.done ? 'check_circle' : 'radio_button_unchecked', color: x.done ? 'var(--color-green-500, #1a9c66)' : 'var(--icon-secondary)' }));
    v.fcAutoSent = !!fc.autoSent;
    v.fcSpecDone = () => set(self, { view: '' });
    return v;
  };
  return flow;
})());
