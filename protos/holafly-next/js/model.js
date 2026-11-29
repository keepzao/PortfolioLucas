/* Holafly Reimagined — state model.
   Every state is a Production scenario of the Main app (config/scenarios.js, version "prod"),
   addressed by the same deep link the Before device opens. The After device reads the SAME
   fixture values (France 5 days, Unlimited Plan renewing Aug 29 2026, +1 (201) 975 8478,
   Always On 1GB, Lucas, 30 HolaCoins, Silver). Main's data file marks the user as fictional. */
window.HR = window.HR || {};
HR.FIX = {
  name: 'Lucas', coins: 30, tier: 'Silver', points: 0, nextPoints: 350,
  renew: '2026-08-29', phone: '+1 (201) 975 8478', phoneCC: 'US',
  trip: { dest: 'France', code: 'FR', days: 5 },
  featured: [
    { name: 'Europe', region: 'europe' }, { name: 'United States', code: 'US' }, { name: 'Spain', code: 'ES' },
    { name: 'Mexico', code: 'MX' }, { name: 'United Kingdom', code: 'GB' }, { name: 'Colombia', code: 'CO' }
  ],
  history: [
    { dest: 'Spain', code: 'ES', days: 8, date: '2026-06-12', status: 'used' },
    { dest: 'Spain', code: 'ES', days: 7, date: '2026-06-10', status: 'used' },
    { dest: 'Panama', code: 'PA', days: 6, date: '2025-06-16', status: 'expired' }
  ],
  // Main's destination catalogue is large; search runs on this subset of real catalogue names.
  catalogue: ['Spain', 'Mexico', 'United States', 'France', 'Italy', 'Japan', 'United Kingdom', 'Colombia', 'Portugal', 'Germany', 'Brazil', 'Argentina', 'Peru', 'Chile', 'Canada', 'Turkey', 'Thailand', 'Greece', 'Morocco', 'Egypt', 'Australia', 'South Korea', 'Indonesia', 'Dominican Republic', 'Costa Rica', 'Panama', 'Europe', 'Switzerland', 'Netherlands', 'Ireland'],
  codes: { Spain: 'ES', Mexico: 'MX', 'United States': 'US', France: 'FR', Italy: 'IT', Japan: 'JP', 'United Kingdom': 'GB', Colombia: 'CO', Portugal: 'PT', Germany: 'DE', Brazil: 'BR', Argentina: 'AR', Peru: 'PE', Chile: 'CL', Canada: 'CA', Turkey: 'TR', Thailand: 'TH', Greece: 'GR', Morocco: 'MA', Egypt: 'EG', Australia: 'AU', 'South Korea': 'KR', Indonesia: 'ID', 'Dominican Republic': 'DO', 'Costa Rica': 'CR', Panama: 'PA', Switzerland: 'CH', Netherlands: 'NL', Ireland: 'IE' }
};

// group → for the simulator; before → Main deep link (query, prod); d → After data.
HR.STATES = [
  { id: 'guest', group: 'start', before: 'screen=home&estado=sin-sesion', d: { anon: true, kind: 'none' } },
  { id: 'new', group: 'start', before: 'screen=home&user=new', d: { kind: 'none' } },
  { id: 'trip-pending', group: 'trip', before: 'screen=home&estado=trip-pendiente', d: { kind: 'trip', phase: 'pending', used: 0 } },
  { id: 'trip-ready', group: 'trip', before: 'screen=home&estado=trip-lista', d: { kind: 'trip', phase: 'ready', used: 0 } },
  { id: 'trip-active', group: 'trip', before: 'screen=home&estado=trip-uso-50', d: { kind: 'trip', phase: 'active', used: 3 } },
  { id: 'trip-ending', group: 'trip', before: 'screen=home&estado=trip-uso-80', d: { kind: 'trip', phase: 'ending', used: 4 } },
  { id: 'plan-pending', group: 'plan', before: 'screen=home&estado=plan-unlimited-pendiente', d: { kind: 'plan', plan: 'unlimited', phase: 'pending' } },
  { id: 'plan-phone', group: 'plan', before: 'screen=home&estado=plan-unlimited-sin-telefono', d: { kind: 'plan', plan: 'unlimited', phase: 'active', phone: false } },
  { id: 'plan-active', group: 'plan', before: 'screen=home&estado=plan-unlimited-uso', d: { kind: 'plan', plan: 'unlimited', phase: 'active', phone: true } },
  { id: 'light-active', group: 'plan', before: 'screen=home&estado=plan-light-uso', d: { kind: 'plan', plan: 'light', phase: 'active', pct: 10 } },
  { id: 'plan-cancelled', group: 'plan', before: 'screen=home&estado=plan-unlimited-cancelado', d: { kind: 'plan', plan: 'unlimited', phase: 'cancelled', phone: true } },
  { id: 'ao-active', group: 'ao', before: 'screen=home&estado=always-on-uso', d: { kind: 'ao', phase: 'active', pct: 10 } },
  { id: 'ao-low', group: 'ao', before: 'screen=home&estado=always-on-80-datos', d: { kind: 'ao', phase: 'active', pct: 80, cta: 'data' } },
  { id: 'multi', group: 'ao', before: 'screen=home&estado=always-on-viaje-proximo', d: { kind: 'ao', phase: 'active', pct: 60, upcoming: true } },
  { id: 're-active', group: 're', roadmap: 'M02', before: 'version=M02&screen=home&estado=my-esim-uso-60', d: { kind: 'reusable', phase: 'active', trips: [{ dest: 'France', code: 'FR', days: 5, used: 3 }] } },
  { id: 're-multi', group: 're', roadmap: 'M02', before: 'version=M02&screen=home&estado=my-esim-pendiente-varios', d: { kind: 'reusable', phase: 'pending', trips: [{ dest: 'France', code: 'FR', days: 5, used: 0 }, { dest: 'Japan', code: 'JP', days: 5, used: 0 }] } },
  { id: 'offline', group: 'concept', concept: true, before: 'screen=sysError&estado=sin-conexion', d: { kind: 'trip', phase: 'active', used: 3, offline: true } }
];
HR.stateById = id => HR.STATES.find(s => s.id === id) || HR.STATES[4];

HR.lang = 'en';
HR.t = (k, v) => {
  const L = HR.APP_STR[HR.lang] || HR.APP_STR.en;
  let s = (L[k] !== undefined ? L[k] : HR.APP_STR.en[k]);
  if (s === undefined) return k;
  if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
  return s;
};
HR.dn = n => ((HR.DEST_NAMES[HR.lang] || {})[n]) || n;
HR.fmtDate = (iso, long) => {
  const loc = { en: 'en-US', pt: 'pt-BR', es: 'es-ES' }[HR.lang] || 'en-US';
  try { return new Intl.DateTimeFormat(loc, long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso + 'T12:00:00')); }
  catch (e) { return iso; }
};
HR.FLAG = c => 'main/ds/assets/flags/' + c + '.svg';
HR.PLAN_ART = { unlimited: 'main/assets/plans/unlimited.svg', light: 'main/assets/plans/light.svg', ao: 'main/assets/plans/always-on.svg' };

/* View model: what the Home must answer, derived from the state the same way Main derives its card
   (priority plan > trip > Always On; bar measures DAYS for trips, DATA for Light and Always On;
   Unlimited plans never get a meter). */
HR.vm = function (stateId) {
  const S = HR.stateById(stateId), d = S.d, t = HR.t, F = HR.FIX;
  const date = HR.fmtDate(F.renew), dateLong = HR.fmtDate(F.renew, true);
  const vm = { id: S.id, anon: !!d.anon, offline: !!d.offline, kind: d.kind, phase: d.phase || 'none',
    greeting: d.anon ? t('hiGuest') : t('hi', { name: F.name }), name: d.anon ? t('guest') : F.name,
    unread: !d.anon, quick: [], lines: [], primary: null, link: null, warn: '', phone: null, upcoming: null };
  const status = {
    pending: { label: t('st_pending'), icon: 'download_for_offline', tone: 'warn' },
    ready: { label: t('st_ready'), icon: 'check_circle', tone: 'info' },
    active: { label: t('st_active'), icon: 'cell_tower', tone: 'ok' },
    ending: { label: t('st_active'), icon: 'cell_tower', tone: 'ok' },
    cancelled: { label: t('st_cancelled', { date }), icon: 'event_busy', tone: 'warn' }
  };
  vm.status = status[vm.phase] || null;
  if (d.kind === 'trip') {
    const tr = F.trip, total = tr.days, used = d.used || 0;
    Object.assign(vm, { title: HR.dn(tr.dest), flag: HR.FLAG(tr.code), code: tr.code, dest: tr.dest,
      sub: t('trip_sub', { d: total }), metric: { type: 'days', used, total } });
    if (d.phase === 'pending') {
      vm.headline = t('hl_install'); vm.lines = [t('trip_days', { d: total })]; vm.strip = t('strip_trip');
      vm.primary = { id: 'install', label: t('a_install'), icon: 'sim_card_download', variant: 'brand' };
      vm.link = { id: 'tips', label: t('l_trouble') };
      vm.quick = ['install', 'tips', 'support', 'details'];
    } else if (d.phase === 'ready') {
      vm.headline = t('hl_ready'); vm.lines = [t('days_total', { n: total }) + ' · ' + t('hl_unlimited')];
      vm.link = { id: 'tips', label: t('l_tips') };
      vm.quick = ['details', 'tips', 'support', 'dest'];
    } else {
      const left = total - used;
      vm.headline = t('hl_day', { n: used, t: total });
      vm.lines = [left === 1 ? t('day_left') : t('days_left', { n: left }), t('hl_unlimited')];
      vm.link = { id: 'tips', label: t('l_tips') };
      vm.quick = d.phase === 'ending' ? ['country', 'details', 'tips', 'support'] : ['details', 'tips', 'support', 'dest'];
    }
  } else if (d.kind === 'plan') {
    const light = d.plan === 'light';
    Object.assign(vm, { title: light ? t('plan_light') : t('plan_unl'), art: HR.PLAN_ART[light ? 'light' : 'unlimited'], plan: d.plan,
      sub: t('plan_monthly'), metric: light ? { type: 'data', pct: d.pct || 0, gb: 25 } : { type: 'unlimited' } });
    if (d.phase === 'pending') {
      vm.headline = t('hl_install'); vm.lines = [t('plan_monthly')]; vm.strip = t('strip_plan');
      vm.primary = { id: 'install', label: t('a_install'), icon: 'sim_card_download', variant: 'brand' };
      vm.link = { id: 'tips', label: t('l_tips') };
      vm.quick = ['install', 'tips', 'plan', 'support'];
    } else if (d.phase === 'cancelled') {
      vm.headline = t('hl_unlimited'); vm.lines = [t('finishes', { date })]; vm.warn = t('warn_cancel', { date: dateLong });
      vm.phone = { number: F.phone, flag: HR.FLAG(F.phoneCC) };
      vm.primary = { id: 'renew', label: t('a_renew'), icon: '', variant: 'conversion' };
      vm.link = { id: 'tips', label: t('l_tips') };
      vm.quick = ['plan', 'phone', 'tips', 'support'];
    } else if (light) {
      vm.headline = t('hl_used', { p: d.pct }); vm.lines = [t('of_gb', { p: d.pct, gb: 25 }), t('renews', { date })];
      vm.primary = { id: 'upgrade', label: t('a_upgrade'), icon: 'workspace_premium', variant: 'conversion' };
      vm.link = { id: 'tips', label: t('l_tips') };
      vm.quick = ['plan', 'tips', 'support', 'dest'];
    } else {
      vm.headline = t('hl_unlimited'); vm.lines = [t('renews', { date })];
      if (d.phone) { vm.phone = { number: F.phone, flag: HR.FLAG(F.phoneCC) }; vm.quick = ['plan', 'phone', 'tips', 'support']; }
      else { vm.primary = { id: 'phone', label: t('a_phone'), icon: 'phone_in_talk', variant: 'brand' }; vm.quick = ['plan', 'tips', 'support', 'dest']; }
      vm.link = { id: 'tips', label: t('l_tips') };
    }
  } else if (d.kind === 'ao') {
    Object.assign(vm, { title: t('plan_ao'), art: HR.PLAN_ART.ao, plan: 'ao', free: true, sub: t('ao_sub'),
      metric: { type: 'data', pct: d.pct, gb: 1 }, headline: t('hl_used', { p: d.pct }), lines: [t('of_gb', { p: d.pct, gb: 1 }), t('ao_extra')] });
    if (d.cta === 'data') vm.primary = { id: 'data', label: t('a_data'), icon: 'add_circle', variant: 'conversion' };
    else vm.link = { id: 'tips', label: t('l_tips') };
    if (d.upcoming) vm.upcoming = { title: HR.dn(F.trip.dest), sub: t('trip_days', { d: F.trip.days }), flag: HR.FLAG(F.trip.code) };
    vm.quick = d.upcoming ? ['upcoming', 'alwayson', 'tips', 'support'] : ['trip', 'plans', 'alwayson', 'support'];
  } else if (d.kind === 'reusable') {
    /* Roadmap M02 · Reusable eSIM («My eSIM»): one eSIM groups several destinations; one Install for all. */
    const tr = d.trips[0], left = tr.days - tr.used;
    Object.assign(vm, { title: HR.dn(tr.dest), flag: HR.FLAG(tr.code), code: tr.code, dest: tr.dest, art: 'main/assets/icon-esim.svg',
      sub: t('trip_sub', { d: tr.days }), metric: { type: 'days', used: tr.used, total: tr.days } });
    vm.re = { installed: d.phase !== 'pending', trips: d.trips.map(x => ({ title: HR.dn(x.dest), flag: HR.FLAG(x.code), days: x.days, used: x.used, sub: t('trip_days', { d: x.days }) })) };
    vm.status = d.phase === 'pending' ? { label: t('re_pending'), icon: 'download_for_offline', tone: 'warn' } : { label: t('re_installed'), icon: 'check_circle', tone: 'ok' };
    if (d.phase === 'pending') {
      vm.headline = t('hl_install'); vm.lines = [t('trip_days', { d: tr.days })]; vm.strip = t('re_strip');
      vm.primary = { id: 'install', label: t('re_install'), icon: 'sim_card_download', variant: 'brand' };
      vm.link = d.trips.length > 1 ? { id: 'tab:purchases', label: t('re_seeall') } : { id: 'tips', label: t('l_tips') };
      vm.quick = ['tips', 'details', 'support', 'dest'];
    } else {
      vm.headline = t('hl_day', { n: tr.used, t: tr.days }); vm.lines = [left === 1 ? t('day_left') : t('days_left', { n: left }), t('hl_unlimited')];
      vm.primary = { id: 'days', label: t('re_days'), icon: 'add_circle', variant: 'conversion' };
      vm.link = { id: 'tips', label: t('re_notconn') };
      vm.quick = ['details', 'tips', 'support', 'dest'];
    }
  } else {
    vm.headline = d.anon ? t('guest_t') : t('no_esim_t');
    vm.lines = [d.anon ? t('guest_c') : t('no_esim_c')];
  }
  const m = vm.metric || {};
  if (vm.phase === 'pending') vm.center = { label: vm.title, big: d.kind === 'trip' ? String(F.trip.days) : '—', unit: d.kind === 'trip' ? t('c_days') : '', small: t('st_pending') };
  else if (m.type === 'days') vm.center = { label: vm.title, pre: t('c_day'), big: String(m.used), unit: t('c_of', { t: m.total }), small: vm.lines[0], count: m.used };
  else if (m.type === 'data') vm.center = { label: vm.title, big: String(m.pct), unit: '%', small: t('of_gb', { p: m.pct, gb: m.gb }).replace(/^\d+%\s*/, ''), count: m.pct };
  else if (m.type === 'unlimited') vm.center = { label: vm.title, big: '∞', unit: '', small: vm.phase === 'cancelled' ? t('finishes', { date: HR.fmtDate(F.renew) }) : t('renews', { date: HR.fmtDate(F.renew) }) };
  // A quick action never repeats the card's own primary action or product
  const dupe = { install: 'install', phone: 'phone', renew: null, upgrade: null, data: null };
  if (vm.primary && dupe[vm.primary.id]) vm.quick = vm.quick.filter(q => q !== dupe[vm.primary.id]);
  if (d.kind === 'ao') vm.quick = vm.quick.map(q => q === 'alwayson' ? 'details' : q);
  if (d.kind === 'trip' && d.phase === 'pending') vm.quick = ['tips', 'details', 'support', 'dest'];
  if (d.kind === 'plan' && d.phase === 'pending') vm.quick = ['tips', 'plan', 'support', 'dest'];
  // Compact-header context: the one-line answer to "is my eSIM working?"
  vm.context = vm.status ? (vm.title + ' · ' + vm.status.label) : '';
  const Q = {
    install: { label: t('q_install'), icon: 'sim_card_download' }, tips: { label: t('q_tips'), icon: 'tips_and_updates' },
support: { label: t('q_support'), icon: 'support_agent' },
    details: { label: t('q_details'), icon: 'sim_card' }, phone: { label: t('q_phone'), icon: 'call' },
    plan: { label: t('q_plan'), icon: 'tune' }, dest: { label: t('q_dest'), icon: 'travel_explore' },
    country: { label: t('q_country', { c: HR.dn(F.trip.dest) }), icon: 'flight_takeoff' }, alwayson: { label: t('q_alwayson'), icon: 'all_inclusive' },
    plans: { label: t('q_plans'), icon: 'event_repeat' }, trip: { label: t('a_trip'), icon: 'add_location_alt' },
    upcoming: { label: t('upcoming_trip'), icon: 'luggage' }
  };
  vm.quick = vm.quick.map(id => ({ id, ...Q[id] }));
  return vm;
};
