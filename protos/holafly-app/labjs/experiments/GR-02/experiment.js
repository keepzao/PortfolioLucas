// GR-02 · Get Ready · First Look — manifest (17-nov-2026). Fake door / interest validation for Trip Checks.
// One Home entry + one proactive invitation lead to ONE landing screen that previews Trip Checks and asks for interest.
// Nothing is checked, tracked or subscribed: no visa API, no flight tracking, no health or safety service, no backend.
// Isolated from ER-01 (the full Get Ready prototype stays untouched and is the design reference). Internal prototype,
// pending production approval. Engineering handoff: lab/experiments/GR-02/handoff.html.
(function () {
  // The purchased Brazil eSIM is the same production Home card ER-01 uses (pending to install). gr = experiment state.
  const G = (gr) => ({ screen: 'home', tab: 'home', gr: Object.assign({}, gr) });
  HOLAFLY_LAB.register({
    id: 'GR-02', slug: 'get-ready-first-look', label: 'Get Ready · First Look', status: 'experimental',
    baseline: 'prod', owner: 'Innovation Lab', targetMoment: 'pre-trip · after buying an eSIM',
    dataMode: 'SIMULATED', targetUser: 'Traveler who already bought a Holafly eSIM for an upcoming trip (Brazil in the prototype)',
    experimentType: 'Fake door · interest validation',
    hypothesis: 'Travelers who just bought an eSIM want help preparing the rest of the trip. A short, honest preview of Trip Checks (entry requirements, flight updates, health & safety) makes enough of them ask to be notified to justify building it.',
    researchQuestion: 'Do travelers notice the Get Ready entry, understand in a few seconds what Trip Checks will do, and ask to be notified? How many dismiss the invitation?',
    participantTask: 'You bought a Holafly eSIM for Brazil. Look around your Home and tell us what you would do next.',
    primarySuccessSignal: 'Participant opens First Look from Home or the invitation, explains what Trip Checks will do, and taps “Notify me when it launches”.',
    failureSignal: 'Participant believes a check was already done, expects to fill in passport or flight data now, or reads the invitation as an ad and dismisses it.',
    surfaces: ['home'], devices: ['ios', 'android'], deviceAxis: false, dependencies: [],
    lastUpdated: '2026-11-17',
    variants: [{ id: 'control', label: 'Control (no entry)' }, { id: 'A', label: 'First Look' }],
    defaultScenario: 'gr-home-first-visit',
    scenarios: [
      { id: 'gr-home-first-visit', label: 'Home · First visit', hint: 'Brazil eSIM purchased · Get Ready card on Home · the invitation appears after a short pause', patch: () => G({}) },
      { id: 'gr-home-invitation', label: 'Home · Invitation visible', hint: 'The proactive invitation is open over Home', patch: () => G({ invite: 'shown' }) },
      { id: 'gr-landing', label: 'First Look · Landing', hint: 'The one-screen preview of Trip Checks', patch: () => G({ invite: 'dismissed', view: 'landing', source: 'home_card' }) },
      { id: 'gr-interest-confirmed', label: 'Interest confirmed', hint: '“You’re on the list!” · stored in the prototype only', patch: () => G({ invite: 'dismissed', view: 'landing', source: 'home_card', interest: true, done: true }) },
      { id: 'gr-dismissed', label: 'Dismissed', hint: 'Back on Home without the invitation · the Get Ready card stays', patch: () => G({ invite: 'dismissed' }) },
    ],
  });
})();

;
// GR-02 · Get Ready · First Look — flow. Namespace `gr`. Fake door / interest validation for Trip Checks.
// 17-nov-2026: first version. 18-nov (design review): the landing becomes ONE full-screen bottom sheet over the whole app
// (Home steps back behind it), rounded photo, a much shorter copy, Holafly DS buttons, “Trip Checks for your next trip”, and
// an animated Trip Checks card that explains each capability.
//
//   Home (real app Home, purchased Brazil eSIM) ── Get Ready card (“Take a look”) ──┐
//                                              └─ proactive invitation (once) ────────┤
//                                                                                     ▼
//               First Look (full-screen sheet: photo · promise · animated Trip Checks · interest) → “You’re on the list!” → Home
//
// Honest by design: the preview shows what Trip Checks WILL do. It never shows a visa decision, a flight status, a health
// result or a completed check. “Notify me” only stores interest in this prototype's state (no backend, no subscription).
// Isolated from ER-01: own namespace, own markup (data-lab="GR-02-*"), own events (gr_firstlook_*). Production untouched:
// every block is gated by p.lab.GR_02 and the production entry never loads the Lab.
HOLAFLY_LAB.registerFlow('GR-02', (function () {
  const flow = {};

  // ---- hero photograph: ONE place to replace it (any real photo works; keep the subject inside `position`) ----
  flow.HERO = {
    src: 'lab/experiments/GR-02/assets/hero-arch.jpg', // 18-nov: photo chosen in the design review
    position: '66% 50%', // sheet photo (rounded card): keeps the traveler with the lantern in frame, above the headline
    band: '64% 52%',     // short band in the invitation
    thumb: '62% 56%',    // Home card thumbnail
    alt: 'A traveler holding a lantern under a desert rock arch at dawn',
  };
  // ---- Trip Checks capabilities shown in the preview (capabilities, never results). `kind` drives its little animation ----
  // 18-nov (review): every Trip Check from Get Ready (ER-01), written as the traveler's own question.
  flow.CHECKS = [
    { id: 'entry', icon: 'badge', title: 'Do I need a visa?', text: 'Entry requirements' },
    { id: 'flight', icon: 'flight_takeoff', title: 'Is my flight on time?', text: 'Flight updates' },
    { id: 'health', icon: 'vaccines', title: 'Do I need vaccines?', text: 'Travel health' },
    { id: 'security', icon: 'shield', title: 'Is it safe to go?', text: 'Travel security' },
    { id: 'power', icon: 'power', title: 'Will my charger work?', text: 'Power & charging' },
  ];
  flow.INVITE_DELAY = 1800; // ms after Home settles; shown once, never again after it is answered
  const OUT_MS = 340;       // sheet exit

  flow.defaultState = function () { return { gr: {
    invite: '',        // '' (not yet) · 'shown' · 'dismissed' (answered: it never comes back)
    view: '',          // '' (Home) · 'landing'
    closing: false,    // the sheet is animating out
    source: '',        // 'home_card' · 'invitation': where the landing was opened from
    interest: false,   // local prototype opt-in, never sent anywhere
    done: false,       // confirmation visible
    saving: false,     // short pending state on the CTA
    replay: 0,         // restarts the preview animation
    inView: false,     // the preview plays when it is on screen
    replayed: false,   // first play waits for the headline; a replay starts at once
    full: false,       // scrolled: the sheet has grown into a full-screen page
  } }; };

  const get = self => (self.state && self.state.gr) || flow.defaultState().gr;
  const set = (self, patch) => self.setState(x => ({ gr: Object.assign({}, x.gr || flow.defaultState().gr, typeof patch === 'function' ? patch(x.gr || flow.defaultState().gr) : patch) }));
  const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const capture = self => { try { return self.Q.get('embed') === '1' && self.Q.get('motion') !== 'on'; } catch (e) { return false; } };

  // ---- instrumentation: HOLAFLY_LAB.log only (prototype memory). `n` = occurrence in this prototype session, so a
  // future production pipeline can tell repeats from unique users (unique = first per user id, done server-side). ----
  flow.counts = {};
  let ctx = { variant: 'A', scenario: '' };
  const track = (self, name, extra) => {
    const n = (flow.counts[name] = (flow.counts[name] || 0) + 1);
    HOLAFLY_LAB.log(self, name, Object.assign({ experiment: 'GR-02', variant: ctx.variant, scenario: ctx.scenario || '', n, first: n === 1 }, extra || {}));
  };
  flow.track = track;

  // ---- actions ----
  const openLanding = (self, source) => {
    track(self, 'gr_firstlook_entry_clicked', { source });
    track(self, 'gr_firstlook_landing_viewed', { source });
    flow._landLogged = true; // the render that follows must not log it again
    set(self, g => ({ view: 'landing', closing: false, source, invite: 'dismissed', done: false, saving: false, replay: g.replay + 1, inView: false, replayed: false, full: false }));
  };
  const exitLanding = (self, via) => {
    const g = get(self); if (g.closing || !g.view) return;
    track(self, 'gr_firstlook_exited', { from: g.done ? 'confirmation' : 'landing', via, source: g.source || '', interest: !!g.interest });
    if (reduce() || capture(self)) { set(self, { view: '', closing: false, done: false, saving: false }); return; }
    set(self, { closing: true, done: false });
    setTimeout(() => set(self, { view: '', closing: false, saving: false }), OUT_MS);
  };
  flow.exit = exitLanding;
  const dismissInvite = (self, via) => { track(self, 'gr_firstlook_invitation_dismissed', { via }); set(self, { invite: 'dismissed' }); };
  const notify = (self) => {
    const g = get(self); if (g.saving || g.interest) return;
    track(self, 'gr_firstlook_notify_clicked', { source: g.source || '' });
    set(self, { saving: true });
    setTimeout(() => { set(self, { saving: false, interest: true, done: true }); track(self, 'gr_firstlook_interest_confirmed', { source: get(self).source || '' }); }, reduce() || capture(self) ? 0 : 650);
  };

  // ---- 18-nov (review): scrolling turns the sheet into a full-screen page; back at the top it is a sheet again ----
  if (typeof document !== 'undefined' && !window.__grScroll) {
    window.__grScroll = true;
    document.addEventListener('scroll', (e) => {
      const sc = e.target; if (!sc || !sc.classList || !sc.classList.contains('gr-scroll')) return;
      const self = flow._self; if (!self) return;
      const want = sc.scrollTop > 8; if (want !== !!get(self).full) set(self, { full: want });
    }, true);
  }

  // ---- drag the sheet down to close (grabber / top of the sheet). One listener for the page. ----
  if (typeof document !== 'undefined' && !window.__grDrag) {
    window.__grDrag = true;
    let d = null;
    document.addEventListener('pointerdown', (e) => {
      const h = e.target.closest && e.target.closest('[data-gr-drag]'); if (!h) return;
      const panel = h.closest('.gr-panel'); if (!panel) return;
      d = { panel, y0: e.clientY, dy: 0 }; panel.style.transition = 'none';
      try { h.setPointerCapture(e.pointerId); } catch (x) {}
    });
    document.addEventListener('pointermove', (e) => { if (!d) return; d.dy = Math.max(0, e.clientY - d.y0); d.panel.style.transform = 'translateY(' + d.dy + 'px)'; });
    const end = () => {
      if (!d) return; const { panel, dy } = d; d = null;
      panel.style.transition = 'transform .32s cubic-bezier(.2,.8,.2,1)'; panel.style.transform = '';
      setTimeout(() => { panel.style.transition = ''; }, 340);
      const self = flow._self; if (dy > 110 && self) exitLanding(self, 'drag');
    };
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  }

  // ================= render values =================
  flow.vals = function (self, x, base) {
    const s = self.state; const g = get(self); const v = {};
    flow._self = self;
    ctx = { variant: (x && x.variant) || 'A', scenario: (x && x.scenario) || '' };
    const on = ctx.variant !== 'control';
    const home = s.screen === 'home' && !s.luSplash;
    const still = reduce() || capture(self);

    // The purchased Brazil eSIM: the SAME production Home card (values only), exactly as Get Ready (ER-01) shows it.
    const b = (base && base.hb) || {};
    v.hb = Object.assign({}, b, {
      on: true, isTrip: true, isPlan: false, flag: self.flag('BR'), plan: '', title: 'Brazil', sub: '10 days · Unlimited data',
      sub2: '', pending: true, strip: 'Before you install this eSIM, check the installation tips', chevron: true, pill: '',
      cta: '', link: 'Check installation tips', linkRun: () => self.flashToast('Installation tips (simulated)'),
      install: b.install || (() => self.flashToast('eSIM installation (simulated)')), open: b.open || (() => {}),
      free: false, bar: false, warn: '', phone: '', upcoming: '', toolsRow: false,
    });
    v.hbTagText = 'eSIM · Pending to install'; v.hbTagTone = 'success';
    v.hbCardOn = true; v.homeCardAny = true;

    // ---- Moment A · Home: contextual card (next to the eSIM) + one proactive invitation ----
    v.grOn = on;
    // 18-nov (review): once someone joined the list, the card leaves Home. It has done its job; nothing else to ask.
    v.grCardOn = on && home && !g.interest;
    v.grCardTitle = 'Get ready for Brazil';
    v.grCardSub = g.interest ? 'You’re on the list.' : 'Visa, flights and safety, answered before you fly.';
    v.grCardCta = g.interest ? 'Open' : 'Take a look';
    v.grCardIcon = g.interest ? 'notifications_active' : 'arrow_forward';
    v.grCardGo = () => openLanding(self, 'home_card');
    v.grThumbStyle = 'background-image:url("' + flow.HERO.src + '");background-position:' + (flow.HERO.thumb || flow.HERO.position);
    v.grFlag = self.flag('BR');
    const cardVisible = v.grCardOn && !g.view;
    if (cardVisible && !flow._impOn) { flow._impOn = true; track(self, 'gr_firstlook_entry_impression', { source: 'home_card' }); }
    if (!cardVisible) flow._impOn = false;

    // the invitation waits for Home to settle, appears once, and never interrupts again once answered
    const inviteEligible = on && home && !g.view && !g.invite && !g.interest;
    if (inviteEligible && !capture(self) && !flow._inviteT) {
      flow._inviteT = setTimeout(() => {
        flow._inviteT = null;
        const now = get(self);
        if (self.state.screen !== 'home' || now.view || now.invite || now.interest) return;
        set(self, { invite: 'shown' });
      }, reduce() ? 300 : flow.INVITE_DELAY);
    }
    v.grInviteOn = on && home && !g.view && g.invite === 'shown';
    if (v.grInviteOn && !flow._invLogged) { flow._invLogged = true; track(self, 'gr_firstlook_invitation_viewed', {}); }
    if (!v.grInviteOn) flow._invLogged = false;
    v.grInviteGo = () => openLanding(self, 'invitation');
    v.grInviteLater = () => dismissInvite(self, 'not_now');
    v.grInviteClose = () => dismissInvite(self, 'close');
    v.grInviteScrim = () => dismissInvite(self, 'scrim');

    // ---- Moment B · First Look: one full-screen bottom sheet ----
    v.grLandOn = on && g.view === 'landing';
    if (v.grLandOn && !flow._landLogged) { flow._landLogged = true; track(self, 'gr_firstlook_landing_viewed', { source: g.source || 'scenario' }); }
    if (!v.grLandOn) flow._landLogged = false;
    v.grSheetCls = 'gr-sheet' + (still ? ' still' : '') + (g.closing ? ' out' : '') + (g.full ? ' full' : '');
    v.grHeroStyle = 'background-image:url("' + flow.HERO.src + '");background-position:' + flow.HERO.position;
    v.grHeroAlt = flow.HERO.alt;
    v.grBandStyle = 'background-image:url("' + flow.HERO.src + '");background-position:' + (flow.HERO.band || flow.HERO.position);
    v.grChecks = flow.CHECKS.map((c, i) => ({ icon: c.icon, title: c.title, text: c.text, cls: 'grp-r k-' + c.id, style: '--i:' + i }));
    v.grStill = still;
    v.grPrevCls = 'grp' + (still ? ' still' : !g.inView ? ' wait' : ' run' + (g.replay % 2) + (g.replayed ? '' : ' fresh'));
    if (v.grLandOn && !still && !g.inView && !flow._ioT) {
      flow._ioT = setTimeout(() => {
        flow._ioT = null;
        const el = document.querySelector('[data-lab="GR-02-landing"] .grp'); if (!el || el.__grIo) return; el.__grIo = true;
        try { const io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); el.__grIo = false; set(self, { inView: true }); } }, { threshold: 0.35 }); io.observe(el); }
        catch (e) { set(self, { inView: true }); }
      }, 80);
    }
    v.grReplay = () => set(self, x2 => ({ replay: x2.replay + 1, inView: true, replayed: true }));
    v.grBack = () => exitLanding(self, 'back');
    v.grLater = () => exitLanding(self, 'maybe_later');

    // ---- Moment C · interest ----
    v.grSaving = !!g.saving;
    v.grInterested = !!g.interest;
    v.grNotifyLabel = g.saving ? 'Adding you to the list…' : g.interest ? 'You’re on the list' : 'I’m interested'; // 19-nov (review comment): not “notify”
    v.grNotifyIcon = g.saving ? 'progress_activity' : g.interest ? 'check' : 'favorite';
    v.grNotify = () => notify(self);
    v.grDoneOn = v.grLandOn && !!g.done && !g.closing;
    v.grDoneHome = () => exitLanding(self, 'back_to_home');
    v.grDoneClose = () => exitLanding(self, 'close');
    return v;
  };

  // ---- CSS (injected once; only GR-02 classes). Volare tokens; DS Button for every action. ----
  if (typeof document !== 'undefined' && !document.getElementById('gr-css')) {
    const st = document.createElement('style'); st.id = 'gr-css';
    st.textContent = `
[data-lab^="GR-02"]{--gr-ease:cubic-bezier(.16,1,.3,1);--gr-spring:cubic-bezier(.22,1.18,.36,1);--gr-pop:cubic-bezier(.34,1.56,.64,1);font-family:var(--font-sans);color:var(--text-primary)}
/* ---------- Home card: same family as Get Ready's “Next for your trip” card ---------- */
.gr-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;width:100%;margin-top:16px;padding:10px 12px 10px 10px;border:1px solid var(--border-subtle);border-radius:var(--radius-xl,20px);background:var(--bg-primary);cursor:pointer;text-align:start;font-family:var(--font-sans);box-shadow:var(--elevation-low);animation:grCardIn .7s .1s var(--gr-ease) both;transition:transform .15s ease}
.gr-card:active{transform:scale(.985)}
.gr-thumb{position:relative;width:58px;height:58px;flex-shrink:0;border-radius:var(--radius-l,16px);overflow:hidden;background-size:cover;background-color:var(--bg-secondary)}
.gr-thumb span{position:absolute;right:4px;bottom:4px;display:flex}
.gr-k{font-size:var(--text-caption2-mobile);font-weight:700;letter-spacing:.4px;text-transform:uppercase;color:var(--color-magenta-500)}
.gr-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.gr-tx b{font-size:var(--text-subhead-mobile);font-weight:700}
.gr-tx small{font-size:var(--text-caption-mobile);color:var(--text-secondary);text-wrap:pretty}
.gr-cta{display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 12px;border-radius:var(--radius-m,12px);background:var(--color-magenta-100);color:var(--color-magenta-500);font-size:var(--text-caption-mobile);font-weight:700;flex-shrink:0;white-space:nowrap}
.gr-cta .msr{font-size:16px}
/* ---------- shared bits ---------- */
.gr-chip{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.gr-chip .msr{font-size:14px}
.gr-chip i{width:6px;height:6px;border-radius:50%;background:#FF8FA8;box-shadow:0 0 0 3px rgba(255,143,168,.32);animation:grBlink 2.4s 1.6s ease-in-out infinite}
[data-lab^="GR-02"] [data-ds="Button"]{font-weight:600}
[data-lab^="GR-02"] button:focus-visible{outline:2px solid var(--border-focus,#111);outline-offset:2px}
/* ---------- invitation: compact inset sheet, rounded photo ---------- */
.gr-dim{position:absolute;inset:0;z-index:74;border:none;padding:0;background:rgba(17,12,20,.34);cursor:pointer;animation:grFade .3s ease both}
.gr-inv{position:absolute;left:10px;right:10px;bottom:12px;z-index:75;border-radius:var(--radius-3xl,32px);background:var(--bg-primary);padding:10px 10px 8px;box-shadow:0 30px 60px -20px rgba(20,12,24,.5);animation:grInvIn .7s var(--gr-spring) both}
.gr-inv-ph{position:relative;height:150px;border-radius:var(--radius-2xl,24px);overflow:hidden;background:var(--bg-secondary)}
.gr-inv-img{position:absolute;inset:0;background-size:cover;animation:grKen 9s ease-in-out infinite alternate}
.gr-inv-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(12,8,16,.45))}
.gr-inv-ph .gr-chip{position:absolute;left:12px;bottom:12px;z-index:2}
.gr-inv-x{position:absolute;top:10px;right:10px;z-index:2;width:32px;height:32px;border-radius:999px;border:none;background:rgba(255,255,255,.86);color:#1c1b1f;display:flex;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(10px)}
.gr-inv-b{padding:16px 8px 4px;display:flex;flex-direction:column;gap:4px}
.gr-inv-b b{font-size:21px;font-weight:600;line-height:1.2;letter-spacing:-.01em;text-wrap:balance}
.gr-inv-b p{margin:0;font-size:var(--text-subhead-mobile);color:var(--text-secondary);line-height:1.4}
.gr-inv-a{display:flex;flex-direction:column;gap:2px;padding:12px 6px 0}
/* ---------- First Look: full-screen bottom sheet over the whole app ---------- */
.gr-sheet{position:absolute;inset:0;z-index:76;container-type:size}
.gr-ss{position:absolute;inset:0;border:none;padding:0;background:rgba(10,6,12,.55);cursor:pointer;animation:grFade .4s ease both}
.gr-panel{position:absolute;left:0;right:0;bottom:0;top:56px;transition:top .55s var(--gr-ease),border-radius .55s var(--gr-ease);display:flex;flex-direction:column;background:var(--bg-primary);border-radius:var(--radius-3xl,32px) var(--radius-3xl,32px) 0 0;overflow:hidden;box-shadow:0 -24px 60px -24px rgba(10,6,12,.55);animation:grSheetUp .78s var(--gr-spring) both;will-change:transform}
/* the app steps back behind the sheet (iOS stacked sheet) */
[data-phone]:has(> [data-lab="GR-02-overlays"] .gr-sheet){background:#0b080c}
[data-phone]:has(> [data-lab="GR-02-overlays"] .gr-sheet) > :not([data-lab$="-overlays"]){transform-origin:50% 0!important;animation:grBack .78s cubic-bezier(.22,1.18,.36,1) both!important;border-radius:28px;overflow:hidden}
[data-phone]:has(> [data-lab="GR-02-overlays"] .gr-sheet.out) > :not([data-lab$="-overlays"]){animation:grFwd .34s ease-in both!important}
.gr-sheet.out .gr-panel{animation:grSheetDown .34s cubic-bezier(.4,0,1,1) both}
.gr-sheet.out .gr-ss{animation:grFadeOut .34s ease both}
.gr-grab-area{position:absolute;top:0;left:0;right:0;height:30px;z-index:4;display:flex;justify-content:center;padding-top:8px;cursor:grab;touch-action:none}
.gr-grab{width:40px;height:5px;border-radius:99px;background:var(--border-neutral,rgba(0,0,0,.18))}
.gr-x{position:absolute;transition:top .55s var(--gr-ease),right .55s var(--gr-ease);top:20px;right:22px;z-index:5;width:36px;height:36px;border-radius:999px;border:none;background:rgba(255,255,255,.86);color:#1c1b1f;display:flex;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 4px 14px rgba(0,0,0,.14);animation:grPop .5s .55s var(--gr-pop) both}
.gr-x .msr{font-size:20px}
.gr-scroll{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:12px 0 8px;scrollbar-width:none;-ms-overflow-style:none;transition:padding .55s var(--gr-ease)}
.gr-scroll::-webkit-scrollbar{display:none}
/* full-screen page: no corners, no grabber, an edge-to-edge photo */
.gr-sheet.full .gr-panel{top:0;border-radius:0}
.gr-grab-area{transition:opacity .3s ease}
.gr-sheet.full .gr-grab-area{opacity:0;pointer-events:none}
.gr-sheet.full .gr-scroll{padding-top:0}
.gr-sheet.full .gr-media{animation:none;clip-path:none;margin:0;border-radius:0 0 32px 32px;height:min(340px,42cqh)}
.gr-sheet.full .gr-media-tx{bottom:22px}
.gr-sheet.full .gr-x{top:54px;right:16px}
.gr-media{position:relative;transition:margin .55s var(--gr-ease),border-radius .55s var(--gr-ease),height .55s var(--gr-ease);margin:0 12px;height:min(286px,34cqh);min-height:200px;border-radius:var(--radius-3xl,32px);overflow:hidden;background:#3a3340;isolation:isolate;animation:grReveal 1s .12s var(--gr-ease) both}
.gr-media-img{position:absolute;inset:-4%;background-size:cover;animation:grZoom 1.6s .12s var(--gr-ease) both,grKen 14s 1.8s ease-in-out infinite alternate}
.gr-media::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(10,6,12,0) 38%,rgba(10,6,12,.5) 68%,rgba(10,6,12,.78))}
.gr-media-tx{position:absolute;left:18px;right:18px;bottom:18px;z-index:2;display:flex;flex-direction:column;align-items:flex-start;gap:10px;color:#fff}
.gr-media-tx .gr-chip{animation:grRise .7s .5s var(--gr-ease) both}
.gr-media-tx h1{margin:0;font-size:clamp(24px,3.6cqh,30px);line-height:1.08;font-weight:600;letter-spacing:-.02em;text-wrap:balance;text-shadow:0 2px 20px rgba(0,0,0,.25);animation:grRise .8s .6s var(--gr-ease) both}
.gr-lede{margin:0;padding:14px 22px 0;font-size:var(--text-callout-mobile,16px);line-height:1.4;color:var(--text-secondary);text-wrap:pretty;animation:grRise .7s .72s var(--gr-ease) both}
/* ---------- the Trip Checks card: explains each capability through motion (never a result) ---------- */
.grp{position:relative;margin:14px 16px 0;border:1px solid var(--border-subtle);border-radius:var(--radius-2xl,24px);background:var(--bg-primary);box-shadow:0 22px 44px -30px rgba(41,43,46,.55);overflow:hidden}
.grp-h{display:flex;align-items:center;gap:12px;padding:14px 14px 12px}
.grp-hi{width:40px;height:40px;border-radius:var(--radius-m,12px);background:var(--gradient-holafly);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 8px 18px -10px rgba(214,31,85,.8)}
.grp-hi .msr{font-size:22px;color:#fff}
.grp-h .tx{flex:1;min-width:0;display:flex;flex-direction:column}
.grp-h b{font-size:var(--text-body-mobile,17px);font-weight:700}
.grp-h small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.grp-rp{width:34px;height:34px;border-radius:999px;border:none;background:var(--bg-secondary);color:var(--icon-secondary);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}
.grp-rp .msr{font-size:18px}
.grp-l{list-style:none;margin:0;padding:0 8px 8px;display:flex;flex-direction:column;gap:5px}
.grp-r{position:relative;display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:var(--radius-l,16px);background:var(--bg-secondary)}
.grp-ic{position:relative;width:40px;height:40px;border-radius:var(--radius-m,12px);display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden}
.grp-ic .msr{position:relative;z-index:1;font-size:22px}
.grp-fx{position:absolute;inset:0;pointer-events:none}
.k-entry .grp-ic{background:var(--color-magenta-100,#FDE8EE)}.k-entry .grp-ic .msr{color:var(--color-magenta-500,#D61F55)}
.k-flight .grp-ic{background:var(--color-blue-100,#E3EEFF)}.k-flight .grp-ic .msr{color:var(--color-blue-500,#2B63D9)}
.k-health .grp-ic{background:var(--color-green-100,#E2F6EC)}.k-health .grp-ic .msr{color:var(--color-green-500,#1A9C66)}
.k-security .grp-ic{background:var(--color-yellow-100,#FFF3D6)}.k-security .grp-ic .msr{color:var(--color-yellow-600,#A86400)}
.k-power .grp-ic{background:var(--color-purple-100,#EFE8FF)}.k-power .grp-ic .msr{color:var(--color-purple-500,#6A3FD8)}
.k-insurance .grp-ic{background:var(--color-teal-100,#E0F4F4)}.k-insurance .grp-ic .msr{color:var(--color-teal-600,#127C7C)}
.grp-r .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.grp-r b{font-size:var(--text-subhead-mobile);font-weight:600}
.grp-r small{font-size:var(--text-caption-mobile);color:var(--text-secondary)}
.grp-track{display:none}
.k-flight .grp-track{display:block;position:relative;height:14px;margin-top:5px;max-width:150px;background:linear-gradient(90deg,var(--border-neutral,rgba(0,0,0,.18)) 50%,transparent 0) 0 50%/8px 1.5px repeat-x}
.k-flight .grp-track .msr{position:absolute;top:-1px;left:0;font-size:15px;color:var(--color-blue-500,#2B63D9);transform:rotate(90deg)}
.grp-soon{flex-shrink:0;height:24px;padding:0 9px;border-radius:999px;background:var(--bg-primary);color:var(--text-secondary);font-size:11px;font-weight:700;letter-spacing:.04em;display:inline-flex;align-items:center}
/* entrance (when on screen) then a gentle loop per capability: scan · fly · pulse */
.grp.wait .grp-h,.grp.wait .grp-r{opacity:0}
.grp.fresh{--gr-d:.8s}
.grp.run0 .grp-h,.grp.run1 .grp-h{animation:grRise .6s var(--gr-d,0s) var(--gr-ease) both}
.grp.run0 .grp-r{animation:grRowA .7s calc(var(--gr-d,0s) + .18s + var(--i) * .16s) var(--gr-spring) both}
.grp.run1 .grp-r{animation:grRowB .7s calc(var(--gr-d,0s) + .18s + var(--i) * .16s) var(--gr-spring) both}
.grp.run0 .grp-ic .msr,.grp.run1 .grp-ic .msr{animation:grPop .55s calc(var(--gr-d,0s) + .34s + var(--i) * .16s) var(--gr-pop) both}
.grp.run0 .grp-soon,.grp.run1 .grp-soon{animation:grFade .5s calc(var(--gr-d,0s) + .6s + var(--i) * .16s) ease both}
.grp.run0 .k-entry .grp-fx,.grp.run1 .k-entry .grp-fx{background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.85) 50%,transparent 70%) -150% 0/200% 100% no-repeat;animation:grScan 2.6s 1.1s ease-in-out infinite}
.grp.run0 .k-flight .grp-track .msr,.grp.run1 .k-flight .grp-track .msr{animation:grFly 3.2s 1.2s cubic-bezier(.45,0,.2,1) infinite}
.grp.run0 .k-security .grp-fx,.grp.run1 .k-security .grp-fx{background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.85) 50%,transparent 70%) -150% 0/200% 100% no-repeat;animation:grScan 2.8s 2.2s ease-in-out infinite}
.grp.run0 .k-power .grp-ic .msr,.grp.run1 .k-power .grp-ic .msr{animation:grPop .55s calc(var(--gr-d,0s) + .34s + var(--i) * .16s) var(--gr-pop) both,grCharge 2.4s 2.4s ease-in-out infinite}
.grp.run0 .k-insurance .grp-fx,.grp.run1 .k-insurance .grp-fx{border-radius:inherit;box-shadow:inset 0 0 0 2px var(--color-teal-600,#127C7C);animation:grPulse 2.8s 2.6s ease-out infinite}
.grp.run0 .k-health .grp-fx,.grp.run1 .k-health .grp-fx{border-radius:inherit;box-shadow:inset 0 0 0 2px var(--color-green-500,#1A9C66);animation:grPulse 2.6s 1.5s ease-out infinite}
/* 19-nov (review comment) · each icon has its own small, calm motion after it pops in (loops with long pauses) */
.grp.run0 .k-entry .grp-ic .msr,.grp.run1 .k-entry .grp-ic .msr{animation:grPop .55s calc(var(--gr-d,0s) + .34s + var(--i) * .16s) var(--gr-pop) both,grIcFlip 4.8s 2s ease-in-out infinite}
.grp.run0 .k-flight .grp-ic .msr,.grp.run1 .k-flight .grp-ic .msr{animation:grPop .55s calc(var(--gr-d,0s) + .34s + var(--i) * .16s) var(--gr-pop) both,grIcLift 4.8s 2.6s cubic-bezier(.45,0,.2,1) infinite}
.grp.run0 .k-health .grp-ic .msr,.grp.run1 .k-health .grp-ic .msr{animation:grPop .55s calc(var(--gr-d,0s) + .34s + var(--i) * .16s) var(--gr-pop) both,grIcTap 4.8s 3.2s ease-in-out infinite}
.grp.run0 .k-security .grp-ic .msr,.grp.run1 .k-security .grp-ic .msr{animation:grPop .55s calc(var(--gr-d,0s) + .34s + var(--i) * .16s) var(--gr-pop) both,grIcBeat 4.8s 3.8s ease-in-out infinite}
@keyframes grIcFlip{0%,70%,100%{transform:none}80%{transform:perspective(80px) rotateY(28deg)}90%{transform:perspective(80px) rotateY(-12deg)}}
@keyframes grIcLift{0%,62%,100%{transform:none}74%{transform:translate(3px,-4px) rotate(-8deg)}86%{transform:translate(1px,-1px) rotate(-2deg)}}
@keyframes grIcTap{0%,70%,100%{transform:none}78%{transform:translate(2px,2px) scale(.92)}86%{transform:translate(-1px,-1px) scale(1.06)}}
@keyframes grIcBeat{0%,64%,100%{transform:none}72%{transform:scale(1.18)}79%{transform:scale(.96)}86%{transform:scale(1.1)}}
/* ---------- actions (DS Buttons) ---------- */
.gr-act{flex-shrink:0;padding:10px 16px 18px;display:flex;flex-direction:column;gap:2px;background:var(--bg-primary);box-shadow:0 -1px 0 var(--border-subtle);animation:grRise .7s .78s var(--gr-ease) both}
.gr-note{margin:2px 0 0;font-size:12px;line-height:1.35;color:var(--text-secondary);text-align:center}
/* ---------- confirmation: a small sheet inside the same sheet ---------- */
.gr-ok-dim{position:absolute;inset:0;z-index:6;border:none;padding:0;background:rgba(17,12,20,.42);cursor:pointer;animation:grFade .25s ease both}
.gr-ok{position:absolute;left:10px;right:10px;bottom:12px;z-index:7;border-radius:var(--radius-3xl,32px);background:var(--bg-primary);padding:26px 18px 14px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;box-shadow:0 24px 48px -18px rgba(20,12,24,.45);animation:grInvIn .6s var(--gr-spring) both}
.gr-ok-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:999px;border:none;background:var(--bg-secondary);color:var(--icon-secondary);display:flex;align-items:center;justify-content:center;cursor:pointer}
.gr-ok-ic{position:relative;width:68px;height:68px;border-radius:50%;background:var(--color-green-100,#e2f6ec);display:flex;align-items:center;justify-content:center;margin-bottom:6px;animation:grPop .6s .1s var(--gr-pop) both}
.gr-ok-ic::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 0 rgba(26,156,102,.35);animation:grRing 1.4s .4s ease-out both}
.gr-ok-ic .msr{font-size:36px;color:var(--color-green-500,#1a9c66)}
.gr-ok b{font-size:22px;font-weight:600;letter-spacing:-.01em}
.gr-ok p{margin:0 0 12px;font-size:var(--text-subhead-mobile);color:var(--text-secondary);text-wrap:pretty}
.gr-ok [data-ds="Button"]{align-self:stretch}
/* ---------- keyframes ---------- */
@keyframes grCardIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes grFade{from{opacity:0}to{opacity:1}}
@keyframes grFadeOut{to{opacity:0}}
@keyframes grBlink{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes grInvIn{from{opacity:0;transform:translateY(60px) scale(.94)}to{opacity:1;transform:none}}
@keyframes grSheetUp{from{transform:translateY(102%)}to{transform:none}}
@keyframes grSheetDown{from{transform:none}to{transform:translateY(104%)}}
@keyframes grBack{from{transform:none;filter:none;border-radius:0}to{transform:translateY(12px) scale(.92);filter:brightness(.6);border-radius:28px}}
@keyframes grFwd{from{transform:translateY(12px) scale(.92);filter:brightness(.6)}to{transform:none;filter:none}}
@keyframes grReveal{from{clip-path:inset(14% 9% 26% 9% round 48px);opacity:.2}to{clip-path:inset(0 round 32px);opacity:1}}
@keyframes grZoom{from{transform:scale(1.28)}to{transform:scale(1.04)}}
@keyframes grKen{from{transform:scale(1.04) translate3d(0,0,0)}to{transform:scale(1.12) translate3d(-2%,-1.5%,0)}}
@keyframes grRise{from{opacity:0;transform:translateY(16px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
@keyframes grRowA{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes grRowB{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes grPop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes grScan{0%{background-position:-150% 0}55%,100%{background-position:250% 0}}
@keyframes grFly{0%{left:0;opacity:0}12%{opacity:1}80%{opacity:1}100%{left:calc(100% - 15px);opacity:0}}
@keyframes grPulse{0%{opacity:.9;transform:scale(1)}70%,100%{opacity:0;transform:scale(1.35)}}
@keyframes grCharge{0%,100%{opacity:1;transform:none}45%{opacity:.35;transform:scale(.9)}60%{opacity:1;transform:scale(1.12)}}
@keyframes grRing{to{box-shadow:0 0 0 18px rgba(26,156,102,0)}}
/* reduced motion and capture: final state at once, no loops */
/* 19-nov (review comment) · “I’m interested”: a soft shine and a heartbeat invite the tap; the check pops once saved */
[data-test="lab.gr.notify"]{position:relative;overflow:hidden;animation:grCtaIn .5s 1.1s cubic-bezier(.34,1.4,.64,1) both}
[data-test="lab.gr.notify"]::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%) -150% 0/220% 100% no-repeat;animation:grCtaShine 3.2s 1.8s ease-in-out 3;pointer-events:none}
[data-test="lab.gr.notify"] .msr{animation:grBeat 1.6s 1.9s ease-in-out 3}
[data-test="lab.gr.notify"]:disabled::after,[data-test="lab.gr.notify"][disabled]::after{display:none}
[data-test="lab.gr.notify"]:disabled .msr,[data-test="lab.gr.notify"][disabled] .msr{animation:grPopIcon .45s cubic-bezier(.34,1.6,.64,1) both}
@keyframes grCtaIn{from{transform:scale(.96);opacity:.6}}
@keyframes grCtaShine{0%{background-position:-150% 0}55%,100%{background-position:260% 0}}
@keyframes grBeat{0%,40%,100%{transform:none}15%{transform:scale(1.22)}28%{transform:scale(.95)}}
@keyframes grPopIcon{from{transform:scale(.3) rotate(-25deg);opacity:0}}
@media (prefers-reduced-motion: reduce){[data-lab^="GR-02"] *,[data-lab^="GR-02"],[data-phone]:has(> [data-lab="GR-02-overlays"] .gr-sheet) > *{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}}
.gr-sheet.still *,.gr-sheet.still,.grp.still *{animation:none!important}
[data-phone]:has(> [data-lab="GR-02-overlays"] .gr-sheet.still) > :not([data-lab$="-overlays"]){animation:none!important;transform:translateY(12px) scale(.92)!important;filter:brightness(.6)!important;border-radius:28px;overflow:hidden}
`;
    document.head.appendChild(st);
  }
  return flow;
})());
