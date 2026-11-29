// TP-01 · Trip Planning 2.0 — manifest. 29-out-2026 DISCOVERY-FIRST (Innovation Lab review): the chat stops being the
// entry point. Home (compact card, 3 s after Home) → destination → when & who → interests per trip → discovery of real
// places with real photos → saved → deterministic itinerary (no AI) → Trip (default) · Map · Chat. Friends join by
// invite (Pending → Joined) and change the plan only through proposals every joined traveler agrees to.
// V1 = no AI at all. V2 = same + «Optimize with Ola» (simulated, deterministic, only after an explicit tap).
// Evidence (Trip Planning - Market Research*.dc.html): ranked #4 of 17 (MaxDiff n=348) · 64% trust personal
// recommendations · 24% trust AI recs (Wunderkind/Skift) · 8% let AI book (Expedia). Different samples, never combined.
// Previous conversation-first version: backups/2026-10-29-pre-tp-discovery/.
(function () {
  const F = () => HOLAFLY_LAB.FLOWS['TP-01'];
  const ESIM = { cc: 'JP', country: 'Japan', city: 'Tokyo', cityId: 'tokyo', start: '2026-11-12', end: '2026-11-16' };
  const D = (city, extra) => Object.assign({ city, dateIdx: 0, flexible: false, days: 5, who: 'friends', interests: [], style: 'balanced', esim: false }, extra || {});
  const draftTrip = (city, savedN) => F().demo(city, { build: false, savedN });
  const open = (t, extra) => Object.assign({ open: true, trips: [t], activeId: t.id, view: 'trip', tab: 'trip', expanded: { d1: true } }, extra || {});
  HOLAFLY_LAB.register({
    id: 'TP-01', slug: 'trip-planning', label: 'Trip Planner', status: 'test-ready',
    baseline: 'prod', owner: 'Innovation Lab', targetMoment: 'dreaming + planning', modes: true,
    dataMode: 'SIMULATED', targetUser: 'Traveller planning a trip, alone or with companions',
    hypothesis: 'Starting from the destination and what you enjoy, then browsing real places with real photos, gets travellers to a useful multi-day plan faster than describing a trip to a chat. A plan built without AI, edited by hand and changed by the group only through agreed proposals feels trustworthy; Ola is welcome as an optional organiser, not as the entry point.',
    researchQuestion: 'Do participants go from Home to a 5-day Tokyo itinerary without help? Do they understand saved vs scheduled, Pending vs Joined, and that a friend\u2019s suggestion only changes the plan once everyone agrees? In V2, do they read Ola\u2019s regrouping before accepting?',
    participantTask: 'From Home, plan 5 days in Tokyo around food, culture and nightlife. Save a few places, build the trip and look at it on the map. Invite Anna, then decide together on her suggestion.',
    primarySuccessSignal: 'Trip built from saved places; day opened; map opened; Anna invited and joined; proposal agreed or declined with the itinerary matching the outcome.',
    failureSignal: 'Participant looks for planning inside Get Ready, expects the chat to plan for them, or believes a suggestion already changed the plan before voting.',
    surfaces: ['home', 'tripPlanning'], devices: ['ios', 'android'], deviceAxis: false, dependencies: [],
    lastUpdated: '2026-10-29',
    variants: [{ id: 'control', label: 'Control' }, { id: 'A', label: 'Discovery-first planner' }],
    defaultScenario: 'tp-first-use',
    scenarios: [
      { id: 'tp-first-use', label: 'Home · Trip Planner enters', hint: 'Compact card, 3 s after Home', patch: { tp: { open: false } } },
      { id: 'tp-first-use-esim', label: 'Home · after buying an eSIM', hint: '«Plan your days in Tokyo»', patch: () => ({ tp: { open: false, esim: ESIM } }) },
      { id: 'tp-dest', label: '1 · Where are you going?', hint: 'Search + Tokyo, Lisbon, Mexico City', patch: () => ({ tp: { open: true, view: 'dest', draft: D('') } }) },
      { id: 'tp-when', label: '2 · When & who', hint: 'Tokyo picked · dates, days, travelers', patch: () => ({ tp: { open: true, view: 'when', draft: D('tokyo', { who: '' }) } }) },
      { id: 'tp-prefs', label: '3 · What kind of trip?', hint: 'Food, Culture, Nightlife selected', patch: () => ({ tp: { open: true, view: 'prefs', draft: D('tokyo', { interests: ['food', 'art', 'nightlife'] }) } }) },
      { id: 'tp-discover', label: 'Discovery · Tokyo, your way', hint: 'Nothing saved yet', patch: () => { const t = draftTrip('tokyo', 0); return { tp: open(t, { view: 'discover', draft: D('tokyo', { interests: t.prefs.interests }) }) }; } },
      { id: 'tp-discover-saved', label: 'Discovery · 6 places saved', hint: 'Build my trip enabled', patch: () => { const t = draftTrip('tokyo'); return { tp: open(t, { view: 'discover', draft: D('tokyo', { interests: t.prefs.interests }) }) }; } },
      { id: 'tp-place', label: 'Place details · teamLab', hint: 'Photo, why it fits, map, save', patch: () => { const t = draftTrip('tokyo'); return { tp: open(t, { view: 'place', sel: 'p-teamlab', back: 'discover' }) }; } },
      { id: 'tp-saved', label: 'Saved places', hint: 'Review and remove', patch: () => { const t = draftTrip('tokyo'); return { tp: open(t, { view: 'saved', back: 'discover' }) }; } },
      { id: 'tp-ready', label: 'Your Tokyo trip is taking shape', hint: 'Baseline itinerary, no AI', patch: () => ({ tp: open(F().demo('tokyo'), { view: 'ready' }) }) },
      { id: 'tp-trip', label: 'Trip · day by day', hint: 'Default tab after building', patch: () => ({ tp: open(F().demo('tokyo')) }) },
      { id: 'tp-map', label: 'Map · all days', hint: 'Real coordinates, photo pins', patch: () => ({ tp: open(F().demo('tokyo'), { tab: 'map' }) }) },
      { id: 'tp-invite', label: 'Invite friends', hint: 'Contacts · link', patch: () => ({ tp: open(F().demo('tokyo'), { sheet: 'invite' }) }) },
      { id: 'tp-pending', label: 'Anna invited · Pending', hint: 'Simulate join from the sheet', patch: () => ({ tp: open(F().demo('tokyo', { invite: ['ana'] }), { sheet: 'invite' }) }) },
      { id: 'tp-joined', label: 'Anna joined', hint: 'Banner + group chat', patch: () => ({ tp: open(F().demo('tokyo', { invite: ['ana', 'leo'], join: ['ana', 'leo'] }), { tab: 'chat', banner: { text: 'Anna joined your Tokyo trip!', at: 0 } }) }) },
      { id: 'tp-proposal', label: 'Anna suggests teamLab on Day 1', hint: 'Pending approval · vote', patch: () => ({ tp: open(F().demo('tokyo', { invite: ['ana', 'leo'], join: ['ana', 'leo'], suggest: true }), { tab: 'chat' }) }) },
      { id: 'tp-approved', label: 'Change approved and applied', hint: 'Trip and Map updated', patch: () => ({ tp: open(F().demo('tokyo', { invite: ['ana', 'leo'], join: ['ana', 'leo'], suggest: true, votes: [['leo', 'agree'], ['me', 'agree']] }), { tab: 'chat' }) }) },
      { id: 'tp-rejected', label: 'Change declined', hint: 'Itinerary unchanged', patch: () => ({ tp: open(F().demo('tokyo', { invite: ['ana', 'leo'], join: ['ana', 'leo'], suggest: true, votes: [['leo', 'disagree']] }), { tab: 'chat' }) }) },
      { id: 'tp-ola', label: 'V2 · Optimize with Ola', hint: 'Review regrouping → accept / dismiss', mode: 'v2', patch: () => ({ tp: open(F().demo('tokyo', { messy: true, ola: true }), { sheet: 'ola' }) }) },
      { id: 'tp-returning', label: 'Home · Continue your Tokyo trip', hint: 'Compact card with progress', patch: () => ({ tp: Object.assign(open(F().demo('tokyo')), { open: false }) }) },
      { id: 'tp-trips', label: 'Your trips · Tokyo + Lisbon', hint: 'Start another without losing one', patch: () => { const a = F().demo('tokyo'); const b = draftTrip('lisbon'); b.created = 2; a.created = 1; return { tp: { open: true, view: 'trips', trips: [a, b], activeId: a.id } }; } },
      { id: 'tp-lisbon', label: 'Lisbon · discovery', hint: 'Own places, photos and map', patch: () => { const t = draftTrip('lisbon'); return { tp: open(t, { view: 'discover', draft: D('lisbon', { interests: t.prefs.interests }) }) }; } },
      { id: 'tp-lisbon-trip', label: 'Lisbon · trip', hint: 'Sintra day trip', patch: () => ({ tp: open(F().demo('lisbon')) }) },
      { id: 'tp-cdmx', label: 'Mexico City · discovery', hint: 'Own places, photos and map', patch: () => { const t = draftTrip('cdmx'); return { tp: open(t, { view: 'discover', draft: D('cdmx', { interests: t.prefs.interests }) }) }; } },
      { id: 'tp-cdmx-map', label: 'Mexico City · map', hint: 'Teotihuacan outside the map', patch: () => ({ tp: open(F().demo('cdmx'), { tab: 'map' }) }) },
    ],
  });
})();

;
// TP-01 · flow — Trip Planning 2.0, DISCOVERY-FIRST (29-out-2026, Innovation Lab review). Namespace `tp`.
// Home → Destination → When & who → Interests (per trip) → Discovery (real places, real photos) → Saved →
// deterministic itinerary (no AI) → Trip · Map · Chat. Friends join by invite (Pending → Joined) and change the
// plan only through proposals everyone joined agrees to. Ola (V2) is optional and only reorganises days after
// an explicit tap; it is SIMULATED and deterministic here — no AI service is called.
// Photos: Wikimedia Commons (credits in CREDITS) + user-supplied Tokyo set. Coordinates: Wikipedia/OSM.
// Horizontal rows (Made for your trip, Essentials, …): mouse drag + vertical wheel scroll them sideways. TP-01 screen only.
if (typeof document !== 'undefined' && !window.__tpRowScroll) { window.__tpRowScroll = 1;
  const rowOf = el => { const r = el && el.closest && el.closest('[data-lab="TP-01-workspace"] .scroll'); return r && r.scrollWidth > r.clientWidth + 2 && getComputedStyle(r).overflowX !== 'hidden' ? r : null; };
  let d = null, moved = false;
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; const r = rowOf(e.target); if (!r) return; d = { r, x: e.clientX, sl: r.scrollLeft, snap: r.style.scrollSnapType }; moved = false; }, true);
  document.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x; if (!moved && Math.abs(dx) > 5) { moved = true; d.r.style.scrollSnapType = 'none'; d.r.style.cursor = 'grabbing'; } if (moved) { d.r.scrollLeft = d.sl - dx; e.preventDefault(); } }, true);
  const end = () => { if (!d) return; const r = d.r, snap = d.snap; r.style.cursor = ''; if (moved) { const card = r.firstElementChild; const w = card ? card.getBoundingClientRect().width + 12 : 0; if (w) r.scrollTo({ left: Math.round(r.scrollLeft / w) * w, behavior: 'smooth' }); setTimeout(() => { r.style.scrollSnapType = snap; }, 350); } d = null; };
  document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  document.addEventListener('click', e => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('dragstart', e => { if (rowOf(e.target)) e.preventDefault(); }, true);
  document.addEventListener('wheel', e => { if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; const r = rowOf(e.target); if (!r) return; const max = r.scrollWidth - r.clientWidth; if ((e.deltaY > 0 && r.scrollLeft >= max - 1) || (e.deltaY < 0 && r.scrollLeft <= 0)) return; r.scrollLeft += e.deltaY; e.preventDefault(); }, { capture: true, passive: false });
}
// Saved heart needs FILL 1; the app font is static FILL 0, so TP-01 loads the variable-FILL face under a private family ('TP Symbols') used only by its hearts.
if (typeof document !== 'undefined' && !document.getElementById('tp-msr-fill')) { const st = document.createElement('style'); st.id = 'tp-msr-fill'; document.head.appendChild(st); fetch('https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0..1,0&display=block').then(r => r.text()).then(css => { st.textContent = css.replace(/font-family:\s*'Material Symbols Rounded'/g, "font-family: 'TP Symbols'"); }).catch(() => {}); }
// Map tiles: Esri World Light Gray (Esri, HERE, Garmin, © OpenStreetMap contributors), stitched locally.
// Data contract kept for HU-01: trip.ideas[{id, place}], trip.plan{d1:[{id, idea, time}]}, flow.PLACES[pid].outdoor, flow.days(t)[].iso.
HOLAFLY_LAB.registerFlow('TP-01', (function () {
  const flow = {};
  const ASSET = 'lab/experiments/TP-01/assets/';
  const CREDITS = {"tokyo/shibuya":{"author":"David Kernan","license":"CC BY 4.0","file":"Shibuya Crossing, Aerial.jpg"},"tokyo/meiji":{"author":"Akonnchiroll","license":"CC BY-SA 4.0","file":"Meiji Jingu 2023-3.jpg"},"tokyo/skytree":{"author":"Kakidai","license":"CC BY-SA 3.0","file":"Tokyo Skytree 2014 Ⅲ.jpg"},"tokyo/goldengai":{"author":"urbz","license":"CC BY 2.0","file":"G2 Street 20090626 2.jpg"},"tokyo/tnm":{"author":"Wiiii","license":"CC BY-SA 3.0","file":"Tokyo National Museum, Honkan 2010.jpg"},"tokyo/takao":{"author":"Ans~jawiki at Japanese Wikipedia","license":"CC BY-SA 3.0","file":"Mount Takao 20051023.jpg"},"tokyo/ghibli":{"author":"Fotointheworld","license":"CC BY 4.0","file":"Ghibli Museum 2024.JPG"},"tokyo/ameyoko":{"author":"Ka23 13","license":"CC BY 4.0","file":"Ueno 20241210 133139.jpg"},"tokyo/takeshita":{"author":"Syced","license":"CC0","file":"Takeshita Street.jpg"},"tokyo/hakone":{"author":"Quercus acuta","license":"CC0","file":"View of Mount Fuji from Lake Ashi.jpg"},"lisbon/belem":{"author":"Alvesgaspar","license":"CC BY-SA 3.0","file":"Torre Belém April 2009-4a.jpg"},"lisbon/jeronimos":{"author":"Dale Cruse - 10M views from San Francisco, CA, USA","license":"CC BY 4.0","file":"Jerónimos Monastery Tower and Façade, Belém, Lisbon (54697229117).jpg"},"lisbon/pasteis":{"author":"Mon Œil","license":"CC BY 2.0","file":"Pasteis de Belem.jpg"},"lisbon/castelo":{"author":"","license":"CC BY-SA 2.0","file":"Castelo Sao Jorge Lisboa 1.JPG"},"lisbon/alfama":{"author":"Arne Müseler","license":"CC BY-SA 3.0 de","file":"Lisbon alfalma.jpg"},"lisbon/tram":{"author":"Paul Arps from The Netherlands","license":"CC BY 2.0","file":"Tram 28 in Alfama (Lissabon 2016) (26029557541).jpg"},"lisbon/lxf":{"author":"Andrzej Otrębski","license":"CC BY-SA 4.0","file":"Lisboa LX Factory 4.jpg"},"lisbon/timeout":{"author":"FlyingCrimsonPig","license":"CC BY 2.0","file":"Time Out Market, Lisboa (40935702680).jpg"},"lisbon/bairroalto":{"author":"Daniel VILLAFRUELA.","license":"CC BY-SA 3.0","file":"Lisboa-Entrada no Bairro Alto-20140917.jpg"},"lisbon/maat":{"author":"Kent Wang","license":"CC BY 4.0","file":"Exterior of Museu de Arte, Arquitetura e Tecnologia 67.jpg"},"lisbon/gulbenkian":{"author":"Drew Tarvin from New York, United States","license":"CC BY 2.0","file":"Museum Building (25810762930).jpg"},"lisbon/pena":{"author":"Singa Hitam","license":"CC BY 2.0","file":"Sintra - Palacio da Pena (20332995770).jpg"},"lisbon/oceanario":{"author":"Alvesgaspar","license":"CC BY-SA 3.0","file":"Lisboa June 2014-8a.jpg"},"lisbon/cascais":{"author":"Jorge Franganillo","license":"CC BY 2.0","file":"Cascais - Santa Marta (53854018150).jpg"},"lisbon/comercio":{"author":"Diego Delso","license":"CC BY-SA 3.0","file":"Arco Triunfal da Rua Augusta, Plaza del Comercio, Lisboa, Portugal, 2012-05-12, DD 02.JPG"},"lisbon/azulejo":{"author":"Vitor Oliveira from Torres Vedras, PORTUGAL","license":"CC BY-SA 2.0","file":"Convento da Madre de Deus - Lisboa - Portugal (46913633574).jpg"},"lisbon/feira":{"author":"Carlos Luis M C da Cruz","license":"Public domain","file":"Feira da ladra.jpg"},"lisbon/santajusta":{"author":"Dicklyon","license":"CC BY-SA 4.0","file":"Elevador de Santa Justa from Rua de Santa Justa.jpg"},"cdmx/zocalo":{"author":"Comisión Mexicana de Filmaciones from México D. F., México","license":"CC BY-SA 2.0","file":"Zócalo, Ciudad de México (32846556446) (cropped).jpg"},"cdmx/bellas":{"author":"Xavier Quetzalcoatl Contreras Castillo","license":"CC BY-SA 3.0","file":"Bellas Artes 01.jpg"},"cdmx/templo":{"author":"Juan Carlos Fonseca Mata","license":"CC BY-SA 4.0","file":"Ruinas del Templo Mayor - Centro Histórico de Ciudad de México.jpg"},"cdmx/frida":{"author":"No machine-readable author provided. Nachtwächter assumed (b","license":"CC BY-SA 3.0","file":"Museo Frida Kahlo.JPG"},"cdmx/teoti":{"author":"Hdlrosa","license":"CC BY-SA 4.0","file":"ZA77 Teotihuacán edo de mex Herberto de la rosa.jpg"},"cdmx/chapcastle":{"author":"Sisgeo","license":"CC BY-SA 4.0","file":"Chapultepec Castle Mexico City.webp"},"cdmx/anthro":{"author":"kornemuz","license":"CC BY-SA 3.0","file":"Musee National Anthropologie-Entree.jpg"},"cdmx/xochi":{"author":"ProtoplasmaKid","license":"CC BY-SA 4.0","file":"Trajinera en canal Nativitas.jpg"},"cdmx/coyoacan":{"author":"DavidGomezChiu","license":"CC BY-SA 3.0","file":"Puerta a Coyoacán.JPG"},"cdmx/roma":{"author":"Jake Galán","license":"CC BY-SA 3.0","file":"Plaza Río de Janeiro Colonia Roma.JPG"},"cdmx/arena":{"author":"Thelmadatter","license":"Public domain","file":"ArenaMexicoDF.JPG"},"cdmx/garibaldi":{"author":"JEDIKNIGHT1970","license":"CC BY 2.5","file":"PLAZA EN GARIBALDI.jpg"},"cdmx/soumaya":{"author":"Diego Delso","license":"CC BY-SA 4.0","file":"Museo Soumaya, Ciudad de México, México, 2015-07-18, DD 12.JPG"},"cdmx/vasconcelos":{"author":"Omar_sansi","license":"CC BY-SA 4.0","file":"Biblioteca Vasconcelos e Insignia.jpg"},"cdmx/torre":{"author":"Thomas Ledl","license":"CC BY-SA 4.0","file":"Mexico df - Torre Latinoamerica.jpg"},"cdmx/sanjuan":{"author":"Henryficar","license":"CC BY-SA 4.0","file":"Mercado de san Juan Pugibet.jpg"},"cdmx/chapultepec":{"author":"EneasMx","license":"CC BY-SA 4.0","file":"Puerta de los leones en Chapultepec 2.jpg"}};
  const MAPMETA = {"tokyo":{"z":14,"L":3724675,"T":1650994,"W":1480,"H":1182},"lisbon":{"z":14,"L":1989687,"T":1606825,"W":1606,"H":855},"cdmx":{"z":14,"L":941244,"T":1866001,"W":1032,"H":1386}};
  const CITIES = {
    tokyo: { id: 'tokyo', city: 'Tokyo', country: 'Japan', cc: 'JP', cover: 'tokyo-cover.jpg', tag: 'Temples, neon nights and food markets', dates: [['2026-11-12', '2026-11-16'], ['2026-12-03', '2026-12-07'], ['2027-03-25', '2027-03-29']] },
    lisbon: { id: 'lisbon', city: 'Lisbon', country: 'Portugal', cc: 'PT', cover: 'lisbon/alfama.jpg', tag: 'Hills, tiled façades and river sunsets', dates: [['2026-12-04', '2026-12-08'], ['2027-02-11', '2027-02-15'], ['2027-04-22', '2027-04-26']] },
    cdmx: { id: 'cdmx', city: 'Mexico City', country: 'Mexico', cc: 'MX', cover: 'cdmx/bellas.jpg', tag: 'Murals, markets and ancient pyramids', dates: [['2027-01-15', '2027-01-19'], ['2027-03-05', '2027-03-09'], ['2027-05-14', '2027-05-18']] },
  };
  const CITY_IDS = ['tokyo', 'lisbon', 'cdmx'];
  const INTERESTS = [['food', 'Food & restaurants', 'restaurant'], ['museums', 'Museums & history', 'account_balance'], ['art', 'Art & culture', 'palette'], ['landmarks', 'Iconic landmarks', 'location_city'], ['adventure', 'Adventure & sports', 'hiking'], ['unique', 'Unique experiences', 'local_activity'], ['nature', 'Nature & outdoors', 'park'], ['nightlife', 'Nightlife', 'nightlife'], ['shopping', 'Shopping', 'shopping_bag'], ['relax', 'Relaxation', 'spa'], ['family', 'Family-friendly', 'family_restroom'], ['gems', 'Hidden gems', 'diamond']];
  const IL = id => (INTERESTS.find(i => i[0] === id) || [id, id])[1];
  const IS = id => IL(id).split(' & ')[0];
  // id, city, name, area, kind, interests, slot (m/a/n), minutes, lat, lon, photo, description, flags (e essential · o outdoor · x outside city map · d full-day trip)
  const RAW = [
    ['p-sensoji', 'tokyo', 'Senso-ji Temple', 'Asakusa', 'Temple', ['landmarks', 'museums', 'family'], 'm', 90, 35.7148, 139.7967, 'sensoji.jpg', 'Tokyo\u2019s oldest temple, reached through the Kaminarimon gate and the Nakamise shopping street.', 'eo'],
    ['p-shibuya', 'tokyo', 'Shibuya Crossing', 'Shibuya', 'Landmark', ['landmarks', 'nightlife', 'unique'], 'n', 45, 35.6595, 139.7006, 'tokyo/shibuya.jpg', 'The famous scramble crossing, where hundreds of people cross at once every time the lights change.', 'eo'],
    ['p-meiji', 'tokyo', 'Meiji Jingu', 'Harajuku', 'Shrine', ['landmarks', 'museums', 'nature'], 'm', 75, 35.6764, 139.6993, 'tokyo/meiji.jpg', 'A Shinto shrine set in a forest of around 100,000 trees, a short walk from Harajuku station.', 'eo'],
    ['p-tsukiji', 'tokyo', 'Tsukiji Outer Market', 'Tsukiji', 'Food market', ['food', 'gems'], 'm', 90, 35.6654, 139.7707, 'tsukiji.webp', 'Street food stalls and small shops selling seafood, tamagoyaki and kitchen knives.', 'eo'],
    ['p-skytree', 'tokyo', 'Tokyo Skytree', 'Oshiage', 'Observation tower', ['landmarks', 'family'], 'a', 90, 35.7101, 139.8107, 'tokyo/skytree.jpg', 'Japan\u2019s tallest tower, with two observation decks high above the city.', 'e'],
    ['p-teamlab', 'tokyo', 'teamLab Planets', 'Toyosu', 'Digital art museum', ['art', 'unique', 'family'], 'a', 120, 35.6491, 139.7898, 'teamlab.jpg', 'Walk barefoot through immersive rooms of light, water and digital art.', ''],
    ['p-gyoen', 'tokyo', 'Shinjuku Gyoen', 'Shinjuku', 'Garden', ['nature', 'relax'], 'a', 90, 35.6852, 139.7101, 'gyoen.jpg', 'Japanese, English and French gardens in one of the city\u2019s largest parks.', 'o'],
    ['p-akiba', 'tokyo', 'Akihabara', 'Akihabara', 'District', ['shopping', 'unique'], 'a', 120, 35.6983, 139.7731, 'akiba.jpg', 'Electronics, anime and retro game shops stacked over many floors.', ''],
    ['p-omoide', 'tokyo', 'Omoide Yokocho', 'Shinjuku', 'Izakaya alley', ['food', 'nightlife', 'gems'], 'n', 90, 35.6929, 139.6995, 'omoide.jpg', 'Narrow lanes of tiny yakitori bars right next to Shinjuku station.', ''],
    ['p-goldengai', 'tokyo', 'Golden Gai', 'Shinjuku', 'Bar district', ['nightlife', 'gems'], 'n', 120, 35.6939, 139.7047, 'tokyo/goldengai.jpg', 'Six narrow alleys packed with tiny bars, many seating fewer than ten people.', ''],
    ['p-tnm', 'tokyo', 'Tokyo National Museum', 'Ueno', 'Museum', ['museums', 'art'], 'a', 120, 35.7189, 139.7765, 'tokyo/tnm.jpg', 'Japan\u2019s oldest museum, with samurai armour, ceramics and national treasures.', 'e'],
    ['p-shibuyasky', 'tokyo', 'Shibuya Sky', 'Shibuya', 'Rooftop viewpoint', ['landmarks', 'nightlife', 'unique'], 'n', 90, 35.6581, 139.7023, 'shibuyasky.jpg', 'Open-air rooftop above Shibuya. Sunset slots sell out early.', 'o'],
    ['p-nezu', 'tokyo', 'Nezu Museum', 'Aoyama', 'Museum', ['art', 'museums', 'relax', 'gems'], 'a', 90, 35.6623, 139.7171, 'nezu.jpg', 'Pre-modern Asian art and a quiet Japanese garden with a caf\u00e9.', ''],
    ['p-ameyoko', 'tokyo', 'Ameyoko', 'Ueno', 'Street market', ['food', 'shopping', 'gems'], 'a', 60, 35.7101, 139.7745, 'tokyo/ameyoko.jpg', 'A busy market street under the train tracks, full of snacks and bargains.', ''],
    ['p-takeshita', 'tokyo', 'Takeshita Street', 'Harajuku', 'Shopping street', ['shopping', 'family', 'food'], 'a', 60, 35.6716, 139.7031, 'tokyo/takeshita.jpg', 'Harajuku\u2019s colourful street of fashion boutiques and cr\u00eape stands.', ''],
    ['p-ghibli', 'tokyo', 'Ghibli Museum', 'Mitaka', 'Museum', ['art', 'family', 'unique'], 'a', 120, 35.6962, 139.5704, 'tokyo/ghibli.jpg', 'Studio Ghibli\u2019s whimsical museum in Inokashira Park. Tickets are sold in advance.', 'x'],
    ['p-takao', 'tokyo', 'Mount Takao', 'Hachioji', 'Hiking', ['adventure', 'nature'], 'm', 300, 35.6253, 139.2436, 'tokyo/takao.jpg', 'Forest trails up to a summit with views back over the city. A popular day hike from Tokyo.', 'od'],
    ['p-hakone', 'tokyo', 'Hakone', 'Day trip', 'Hot springs', ['relax', 'nature', 'adventure'], 'm', 480, 35.2324, 139.1069, 'tokyo/hakone.jpg', 'Onsen town with lake views of Mount Fuji on clear days. A classic day trip from Tokyo.', 'od'],
    ['l-belem', 'lisbon', 'Bel\u00e9m Tower', 'Bel\u00e9m', 'Monument', ['landmarks', 'museums'], 'm', 60, 38.6916, -9.2160, 'lisbon/belem.jpg', 'A 16th-century fortified tower on the Tagus, symbol of Portugal\u2019s age of discovery.', 'eo'],
    ['l-jeronimos', 'lisbon', 'Jer\u00f3nimos Monastery', 'Bel\u00e9m', 'Monastery', ['landmarks', 'museums', 'art'], 'm', 90, 38.6979, -9.2068, 'lisbon/jeronimos.jpg', 'Ornate Manueline monastery with a cloister that looks carved from lace.', 'e'],
    ['l-pasteis', 'lisbon', 'Past\u00e9is de Bel\u00e9m', 'Bel\u00e9m', 'Bakery', ['food', 'family'], 'm', 30, 38.6975, -9.2033, 'lisbon/pasteis.jpg', 'The historic bakery behind Lisbon\u2019s famous custard tarts.', ''],
    ['l-castelo', 'lisbon', 'S\u00e3o Jorge Castle', 'Alfama', 'Castle', ['landmarks', 'museums', 'family'], 'm', 90, 38.7139, -9.1335, 'lisbon/castelo.jpg', 'Hilltop Moorish castle with walls to walk and views over the whole city.', 'eo'],
    ['l-alfama', 'lisbon', 'Alfama', 'Alfama', 'Old quarter', ['art', 'gems', 'food'], 'a', 120, 38.7115, -9.1300, 'lisbon/alfama.jpg', 'Lisbon\u2019s oldest neighbourhood of steep alleys, viewpoints and fado houses.', 'o'],
    ['l-tram', 'lisbon', 'Tram 28', 'Gra\u00e7a', 'Historic tram', ['unique', 'landmarks', 'family'], 'm', 60, 38.7162, -9.1361, 'lisbon/tram.jpg', 'The yellow tram that rattles up and down the old city\u2019s hills.', 'e'],
    ['l-lxf', 'lisbon', 'LX Factory', 'Alc\u00e2ntara', 'Creative hub', ['art', 'shopping', 'food', 'gems'], 'a', 120, 38.7034, -9.1784, 'lisbon/lxf.jpg', 'Former factory complex turned into shops, studios, caf\u00e9s and a bookshop.', ''],
    ['l-timeout', 'lisbon', 'Time Out Market', 'Cais do Sodr\u00e9', 'Food hall', ['food', 'nightlife'], 'n', 90, 38.7068, -9.1458, 'lisbon/timeout.jpg', 'A big food hall with stalls from well-known Lisbon kitchens.', ''],
    ['l-bairroalto', 'lisbon', 'Bairro Alto', 'Bairro Alto', 'Nightlife district', ['nightlife', 'food'], 'n', 150, 38.7122, -9.1450, 'lisbon/bairroalto.jpg', 'A grid of narrow streets that fills with bars and people after dark.', ''],
    ['l-maat', 'lisbon', 'MAAT', 'Bel\u00e9m', 'Museum', ['art', 'museums'], 'a', 90, 38.6959, -9.1946, 'lisbon/maat.jpg', 'Riverside museum of art, architecture and technology with a walkable roof.', ''],
    ['l-gulbenkian', 'lisbon', 'Gulbenkian Museum', 'Avenidas Novas', 'Museum and garden', ['art', 'museums', 'relax', 'nature'], 'a', 120, 38.7367, -9.1542, 'lisbon/gulbenkian.jpg', 'A remarkable private art collection set in a calm modernist garden.', ''],
    ['l-comercio', 'lisbon', 'Pra\u00e7a do Com\u00e9rcio', 'Baixa', 'Square', ['landmarks'], 'a', 45, 38.7075, -9.1364, 'lisbon/comercio.jpg', 'Grand riverside square entered through the Rua Augusta arch.', 'eo'],
    ['l-santajusta', 'lisbon', 'Santa Justa Lift', 'Baixa', 'Landmark', ['landmarks', 'unique'], 'a', 30, 38.7121, -9.1394, 'lisbon/santajusta.jpg', 'Neo-Gothic iron elevator linking the Baixa to the Carmo district.', ''],
    ['l-azulejo', 'lisbon', 'National Tile Museum', 'Xabregas', 'Museum', ['museums', 'art', 'gems'], 'a', 90, 38.7244, -9.1139, 'lisbon/azulejo.jpg', 'Five centuries of Portuguese tiles inside a former convent.', ''],
    ['l-feira', 'lisbon', 'Feira da Ladra', 'Alfama', 'Flea market', ['shopping', 'gems'], 'm', 90, 38.7147, -9.1261, 'lisbon/feira.jpg', 'Lisbon\u2019s long-running flea market behind S\u00e3o Vicente de Fora.', 'o'],
    ['l-oceanario', 'lisbon', 'Lisbon Oceanarium', 'Parque das Na\u00e7\u00f5es', 'Aquarium', ['family', 'nature'], 'a', 120, 38.7635, -9.0937, 'lisbon/oceanario.jpg', 'One of Europe\u2019s largest aquariums, built around a huge central tank.', ''],
    ['l-pena', 'lisbon', 'Pena Palace', 'Sintra', 'Palace', ['landmarks', 'nature', 'adventure'], 'm', 360, 38.7876, -9.3906, 'lisbon/pena.jpg', 'Colourful hilltop palace in the forests of Sintra. A classic day trip from Lisbon.', 'od'],
    ['l-cascais', 'lisbon', 'Cascais', 'Coast', 'Beach town', ['relax', 'nature', 'adventure'], 'a', 300, 38.6970, -9.4210, 'lisbon/cascais.jpg', 'Seaside town with beaches, a marina and a coastal path.', 'od'],
    ['m-zocalo', 'cdmx', 'Z\u00f3calo', 'Centro Hist\u00f3rico', 'Square', ['landmarks'], 'm', 45, 19.4326, -99.1332, 'cdmx/zocalo.jpg', 'One of the world\u2019s largest city squares, framed by the cathedral and the National Palace.', 'eo'],
    ['m-templo', 'cdmx', 'Templo Mayor', 'Centro Hist\u00f3rico', 'Archaeological site', ['museums', 'landmarks'], 'm', 90, 19.4346, -99.1316, 'cdmx/templo.jpg', 'Ruins of the main Aztec temple of Tenochtitlan, right in the city centre.', 'o'],
    ['m-bellas', 'cdmx', 'Palacio de Bellas Artes', 'Centro Hist\u00f3rico', 'Palace and museum', ['art', 'museums', 'landmarks'], 'a', 90, 19.4352, -99.1412, 'cdmx/bellas.jpg', 'Art Nouveau palace with murals by Rivera, Siqueiros and Orozco.', 'e'],
    ['m-frida', 'cdmx', 'Frida Kahlo Museum', 'Coyoac\u00e1n', 'Museum', ['art', 'museums'], 'm', 90, 19.3551, -99.1625, 'cdmx/frida.jpg', 'The Blue House where Frida Kahlo was born and lived. Tickets are sold in advance.', 'e'],
    ['m-coyoacan', 'cdmx', 'Coyoac\u00e1n', 'Coyoac\u00e1n', 'Neighbourhood', ['food', 'gems', 'shopping'], 'a', 120, 19.3500, -99.1622, 'cdmx/coyoacan.jpg', 'Leafy colonial neighbourhood with plazas, markets and churros.', ''],
    ['m-anthro', 'cdmx', 'National Museum of Anthropology', 'Chapultepec', 'Museum', ['museums', 'art', 'family'], 'a', 180, 19.4260, -99.1863, 'cdmx/anthro.jpg', 'Mexico\u2019s great museum of pre-Columbian art, home to the Aztec Sun Stone.', 'e'],
    ['m-chapcastle', 'cdmx', 'Chapultepec Castle', 'Chapultepec', 'Castle', ['museums', 'landmarks', 'family'], 'a', 120, 19.4205, -99.1817, 'cdmx/chapcastle.jpg', 'Hilltop castle in Chapultepec park, now the National History Museum.', ''],
    ['m-chapultepec', 'cdmx', 'Bosque de Chapultepec', 'Chapultepec', 'Park', ['nature', 'relax', 'family'], 'm', 120, 19.4200, -99.1890, 'cdmx/chapultepec.jpg', 'The city\u2019s huge green park, with lakes, museums and shaded paths.', 'o'],
    ['m-roma', 'cdmx', 'Roma Norte', 'Roma', 'Neighbourhood', ['food', 'nightlife', 'gems'], 'n', 150, 19.4119, -99.1596, 'cdmx/roma.jpg', 'Tree-lined streets of restaurants, caf\u00e9s and cocktail bars.', ''],
    ['m-arena', 'cdmx', 'Arena M\u00e9xico', 'Doctores', 'Lucha libre', ['unique', 'nightlife', 'adventure'], 'n', 150, 19.4247, -99.1519, 'cdmx/arena.jpg', 'Home of lucha libre: masked wrestlers and a loud, joyful crowd.', ''],
    ['m-garibaldi', 'cdmx', 'Plaza Garibaldi', 'Centro', 'Mariachi square', ['nightlife', 'unique'], 'n', 90, 19.4410, -99.1390, 'cdmx/garibaldi.jpg', 'The square where mariachi bands play for whoever asks.', ''],
    ['m-sanjuan', 'cdmx', 'Mercado de San Juan', 'Centro', 'Food market', ['food', 'gems'], 'm', 60, 19.4310, -99.1428, 'cdmx/sanjuan.jpg', 'A chefs\u2019 market of rare fruit, cheeses, seafood and tasting counters.', ''],
    ['m-torre', 'cdmx', 'Torre Latinoamericana', 'Centro Hist\u00f3rico', 'Viewpoint', ['landmarks', 'family'], 'n', 60, 19.4339, -99.1406, 'cdmx/torre.jpg', 'Mid-century skyscraper with an observation deck over the old town.', ''],
    ['m-soumaya', 'cdmx', 'Museo Soumaya', 'Polanco', 'Museum', ['art', 'museums'], 'a', 90, 19.4407, -99.2046, 'cdmx/soumaya.jpg', 'Shimmering modern museum with a large collection of European art.', ''],
    ['m-vasconcelos', 'cdmx', 'Biblioteca Vasconcelos', 'Buenavista', 'Library', ['art', 'gems', 'relax'], 'a', 60, 19.4475, -99.1508, 'cdmx/vasconcelos.jpg', 'A \u201cmegalibrary\u201d of floating bookshelves around a whale skeleton sculpture.', ''],
    ['m-xochi', 'cdmx', 'Xochimilco', 'Xochimilco', 'Canals', ['unique', 'family', 'nature'], 'a', 180, 19.2593, -99.0995, 'cdmx/xochi.jpg', 'Colourful trajinera boats drifting along ancient canals in the south of the city.', 'ox'],
    ['m-teoti', 'cdmx', 'Teotihuacan', 'Day trip', 'Pyramids', ['landmarks', 'adventure', 'museums'], 'm', 360, 19.6925, -98.8439, 'cdmx/teoti.jpg', 'The ancient city of the Sun and Moon pyramids. A classic day trip north of the city.', 'od'],
  ];
  const PLACES = {}; const ORDER = {};
  const SLOT = { m: 'morning', a: 'afternoon', n: 'evening' };
  RAW.forEach((r, i) => { ORDER[r[0]] = i; PLACES[r[0]] = { id: r[0], city: r[1], title: r[2], area: r[3], kind: r[4], cats: r[5], tags: r[5], slot: SLOT[r[6]], dur: r[7], lat: r[8], lon: r[9], img: r[10], desc: r[11], essential: /e/.test(r[12]), outdoor: /o/.test(r[12]), daytrip: /d/.test(r[12]), outside: /[dx]/.test(r[12]) }; });
  flow.PLACES = PLACES; flow.CITIES = CITIES; flow.INTERESTS = INTERESTS;
  const placesOf = city => RAW.filter(r => r[1] === city).map(r => PLACES[r[0]]);
  const credit = f => { const c = CREDITS[String(f || '').replace(/\.(jpg|webp|png)$/, '')]; return c ? 'Photo: ' + (c.author || 'Wikimedia Commons') + ' \u00b7 ' + (c.license || 'see source') + ' \u00b7 Wikimedia Commons' : 'Photo: supplied by Holafly Design'; };
  const CONTACTS = [
    { id: 'ana', name: 'Anna', initials: 'AN', color: '#2A8DB8', sub: '+34 612 \u00b7\u00b7\u00b7 418' },
    { id: 'leo', name: 'Leo', initials: 'LE', color: '#643560', sub: '+34 699 \u00b7\u00b7\u00b7 027' },
    { id: 'marta', name: 'Marta', initials: 'MA', color: '#B58741', sub: '+34 655 \u00b7\u00b7\u00b7 913' },
    { id: 'diego', name: 'Diego', initials: 'DI', color: '#32A45E', sub: '+52 55 \u00b7\u00b7\u00b7 7702' },
  ];
  flow.CONTACTS = CONTACTS;
  const ME = { id: 'me', name: 'Lucas', initials: 'LM', color: '#E6485C', status: 'joined', role: 'Organizer' };
  const WHO = [['solo', 'Solo', 'person'], ['partner', 'Partner', 'favorite'], ['friends', 'Friends', 'groups'], ['family', 'Family', 'family_restroom']];
  const STYLES = [['relaxed', 'Relaxed', 2], ['balanced', 'Balanced', 3], ['packed', 'Packed', 4]];
  const DAYC = ['#E6485C', '#2A8DB8', '#1F9D57', '#B58741', '#643560', '#D9367A', '#3C7A89'];
  const HOME_DELAY = 3000;
  flow.ESIM = { cc: 'JP', country: 'Japan', city: 'Tokyo', cityId: 'tokyo', start: '2026-11-12', end: '2026-11-16' };

  // ---------- dates ----------
  const toDate = s => { const p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const addDays = (s, n) => { const d = toDate(s); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); };
  const fmt = (s, o) => { const d = toDate(s); return d ? d.toLocaleDateString('en-US', o || { month: 'short', day: 'numeric' }) : ''; };
  const range = (a, b) => { const x = toDate(a), y = toDate(b); if (!x) return ''; if (!y || +x === +y) return fmt(a); return x.getMonth() === y.getMonth() ? fmt(a) + ' \u2013 ' + y.getDate() : fmt(a) + ' \u2013 ' + fmt(b); };
  const tripWhen = t => t.flexible ? 'Flexible dates \u00b7 ' + t.days + ' days' : range(t.start, t.end) + ' \u00b7 ' + t.days + ' days';
  flow.days = function (t) {
    const n = Math.max(1, Math.min(10, t.days || 1)); const out = [];
    for (let i = 0; i < n; i++) {
      const d = !t.flexible && t.start ? toDate(addDays(t.start, i)) : null;
      out.push({ key: 'd' + (i + 1), n: i + 1, iso: d ? iso(d) : '', label: d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Day ' + (i + 1), dow: d ? d.toLocaleDateString('en-US', { weekday: 'short' }) : 'Day', dnum: d ? String(d.getDate()) : String(i + 1) });
    }
    return out;
  };
  flow.ideaTitle = (t, i) => (i && i.place && PLACES[i.place]) ? PLACES[i.place].title : ((i && i.title) || 'Place');
  flow.active = s => { const tp = s.tp || {}; return (tp.trips || []).find(t => t.id === tp.activeId) || null; };

  // ---------- geography + deterministic planning (no AI) ----------
  const dist = (a, b) => { const k = Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180); const dx = (a.lon - b.lon) * k, dy = a.lat - b.lat; return Math.sqrt(dx * dx + dy * dy); };
  const score = (P, prefs, saved) => (saved.includes(P.id) ? 100 : 0) + P.cats.filter(c => (prefs.interests || []).includes(c)).length * 10 + (P.essential ? 4 : 0) - (P.daytrip ? 6 : 0) - (P.outside ? 2 : 0);
  const ranked = (city, prefs, saved) => placesOf(city).sort((a, b) => score(b, prefs, saved) - score(a, prefs, saved) || ORDER[a.id] - ORDER[b.id]);
  function cluster(list, k, cap) {
    if (!list.length || k <= 0) return [];
    const seeds = [list[0]];
    while (seeds.length < Math.min(k, list.length)) { let best = null, bd = -1; list.forEach(p => { if (seeds.includes(p)) return; const d = Math.min.apply(null, seeds.map(s => dist(p, s))); if (d > bd) { bd = d; best = p; } }); seeds.push(best); }
    let cent = seeds.map(s => ({ lat: s.lat, lon: s.lon }));
    let groups = [];
    for (let it = 0; it < 3; it++) {
      groups = cent.map(() => []);
      list.forEach(p => { const order = cent.map((c, i) => [dist(p, c), i]).sort((a, b) => a[0] - b[0]); const slot = order.find(o => groups[o[1]].length < cap) || order[0]; groups[slot[1]].push(p); });
      cent = groups.map((g, i) => g.length ? { lat: g.reduce((s, p) => s + p.lat, 0) / g.length, lon: g.reduce((s, p) => s + p.lon, 0) / g.length } : cent[i]);
    }
    while (groups.length < k) groups.push([]);
    return groups;
  }
  const SLOT_START = { morning: 570, afternoon: 810, evening: 1140 };
  const SLOT_RANK = { morning: 0, afternoon: 1, evening: 2 };
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const retime = entries => {
    const rows = entries.map(e => ({ e, P: PLACES[(e.idea || '').replace(/^i-/, '')] }));
    rows.sort((a, b) => (SLOT_RANK[(a.P || {}).slot] || 0) - (SLOT_RANK[(b.P || {}).slot] || 0) || ORDER[(a.P || {}).id] - ORDER[(b.P || {}).id]);
    let cur = 0;
    return rows.map(r => { const P = r.P || { slot: 'afternoon', dur: 60 }; const start = P.daytrip ? 540 : Math.max(cur, SLOT_START[P.slot] || 600); cur = Math.ceil((start + P.dur + 30) / 15) * 15; return Object.assign({}, r.e, { time: hhmm(start) }); });
  };
  const ideaFor = (t, pid, by, src) => (t.ideas || []).find(i => i.place === pid) ? t : Object.assign({}, t, { ideas: (t.ideas || []).concat([{ id: 'i-' + pid, place: pid, by: by || 'me', src: src || { type: 'catalog', label: 'Holafly places' } }]) });
  const entryOf = pid => ({ id: 'e-' + pid, idea: 'i-' + pid, time: '' });
  const keyOfPid = (t, pid) => Object.keys(t.plan || {}).find(k => (t.plan[k] || []).some(e => e.idea === 'i-' + pid)) || '';
  flow.generate = function (t) {
    const days = flow.days(t); const N = days.length;
    const per = (STYLES.find(s => s[0] === ((t.prefs || {}).style || 'balanced')) || STYLES[1])[2];
    const prefs = t.prefs || { interests: [] }; const saved = t.saved || [];
    const rk = ranked(t.city, prefs, saved);
    const maxTrips = N >= 4 ? Math.floor((N - 1) / 3) : 0;
    const dtrips = rk.filter(P => P.daytrip && (saved.includes(P.id) || P.cats.some(c => (prefs.interests || []).includes(c)))).slice(0, maxTrips);
    const R = N - dtrips.length;
    const city = rk.filter(P => !P.daytrip);
    const must = city.filter(P => saved.includes(P.id));
    const target = Math.min(city.length, Math.max(must.length, R * per));
    const pick = must.concat(city.filter(P => !saved.includes(P.id))).slice(0, target);
    const groups = cluster(pick, R, Math.max(per, Math.ceil(pick.length / Math.max(1, R)))).sort((a, b) => Math.min.apply(null, a.map(p => pick.indexOf(p)).concat([999])) - Math.min.apply(null, b.map(p => pick.indexOf(p)).concat([999])));
    const seq = groups.slice();
    dtrips.forEach((P, i) => seq.splice(Math.min(seq.length, 2 + i * 3), 0, [P]));
    const plan = {}; let nt = Object.assign({}, t, { ideas: (t.ideas || []).slice() });
    days.forEach((d, i) => { const g = seq[i] || []; g.forEach(P => { nt = ideaFor(nt, P.id, saved.includes(P.id) ? 'me' : 'holafly', saved.includes(P.id) ? { type: 'saved', label: 'Saved by you' } : { type: 'suggested', label: 'Suggested from your interests' }); }); plan[d.key] = retime(g.map(P => entryOf(P.id))); });
    saved.forEach(pid => { nt = ideaFor(nt, pid, 'me', { type: 'saved', label: 'Saved by you' }); });
    return Object.assign(nt, { plan });
  };
  flow.dayTheme = (t, key) => {
    const ps = ((t.plan || {})[key] || []).map(e => PLACES[(e.idea || '').replace(/^i-/, '')]).filter(Boolean);
    if (!ps.length) return 'Free day';
    if (ps.some(P => P.daytrip)) return ps.find(P => P.daytrip).title + ' day trip';
    const areas = []; ps.forEach(P => { if (!areas.includes(P.area)) areas.push(P.area); });
    return areas.slice(0, 2).join(' & ');
  };
  // Ola demo (V2): regroups unlocked stops by neighbourhood, keeps group decisions and day trips. Deterministic.
  flow.optimize = function (t) {
    const days = flow.days(t); const plan = t.plan || {};
    const items = []; days.forEach(d => (plan[d.key] || []).forEach(e => items.push({ e, k: d.key, P: PLACES[(e.idea || '').replace(/^i-/, '')] })));
    const fixed = items.filter(x => !x.P || x.e.locked || x.P.daytrip);
    const free = items.filter(x => !fixed.includes(x));
    const keys = days.map(d => d.key).filter(k => !fixed.some(x => x.k === k && x.P && x.P.daytrip));
    if (!free.length || !keys.length) return { changes: [], next: null };
    const cap = Math.ceil(free.length / keys.length);
    const groups = cluster(free.map(x => x.P), keys.length, cap);
    const used = new Set(); const assign = {};
    groups.map((g, gi) => ({ g, gi })).sort((a, b) => b.g.length - a.g.length).forEach(({ g, gi }) => {
      let best = null, bs = -1; keys.forEach(k => { if (used.has(k)) return; const s = g.filter(P => free.some(x => x.P === P && x.k === k)).length; if (s > bs) { bs = s; best = k; } });
      used.add(best); assign[gi] = best;
    });
    const next = {}; days.forEach(d => { next[d.key] = fixed.filter(x => x.k === d.key).map(x => x.e); });
    groups.forEach((g, gi) => g.forEach(P => { const x = free.find(f => f.P === P); next[assign[gi]] = (next[assign[gi]] || []).concat([x.e]); }));
    Object.keys(next).forEach(k => { next[k] = retime(next[k]); });
    const dl = k => 'Day ' + k.slice(1);
    const changes = free.filter(x => !(next[x.k] || []).some(e => e.id === x.e.id)).map(x => ({ pid: x.P.id, label: x.P.title, before: dl(x.k), after: dl(Object.keys(next).find(k => next[k].some(e => e.id === x.e.id))) }));
    return { changes, next: changes.length ? next : null };
  };

  // ---------- pure operations (tp trip in → trip out). Scenarios replay these, so they never drift. ----------
  let seq = 0;
  const M = (by, text, extra) => Object.assign({ id: 'm' + Date.now().toString(36) + (++seq), by, text: text || '', at: Date.now() }, extra || {});
  const linkId = id => 'holafly.app/t/' + String(id).replace(/^tp-/, '').slice(0, 14) + '-' + (String(id).length * 7919 % 9000 + 1000).toString(36);
  const ops = {};
  ops.createTrip = function (d, id) {
    const c = CITIES[d.city]; const pr = c.dates[d.dateIdx || 0] || c.dates[0];
    const days = Math.max(2, Math.min(7, d.days || 5));
    const start = d.flexible ? '' : (d.start || pr[0]);
    const t = { id: id || 'tp-' + d.city + '-' + Date.now().toString(36), name: (!d.who || d.who === 'solo') ? c.city + ' trip' : c.city + ' with ' + ({ partner: 'my partner', friends: 'friends', family: 'family' })[d.who], city: d.city, dest: c.city, cc: c.cc, country: c.country, flexible: !!d.flexible, start, end: start ? addDays(start, days - 1) : '', days, who: d.who || 'solo', prefs: { interests: (d.interests || []).slice(), style: d.style || 'balanced' }, saved: [], ideas: [], plan: {}, status: 'draft', esim: !!d.esim, travelers: [ME], chat: [], proposals: [], ola: null, created: Date.now() };
    flow.days(t).forEach(x => { t.plan[x.key] = []; });
    return t;
  };
  ops.toggleSave = (t, pid, by) => {
    const on = (t.saved || []).includes(pid);
    if (on) { const inPlan = !!keyOfPid(t, pid); return Object.assign({}, t, { saved: t.saved.filter(x => x !== pid), ideas: inPlan ? t.ideas : (t.ideas || []).filter(i => i.place !== pid) }); }
    return ideaFor(Object.assign({}, t, { saved: (t.saved || []).concat([pid]) }), pid, by || 'me', { type: 'saved', label: 'Saved by ' + (by && by !== 'me' ? nameOf(t, by) : 'you') });
  };
  ops.build = t => Object.assign(flow.generate(t), { status: 'planned', built: Date.now() });
  ops.addToDay = (t, pid, key, extra) => {
    const plan = {}; Object.keys(t.plan || {}).forEach(k => { plan[k] = (t.plan[k] || []).filter(e => e.idea !== 'i-' + pid); });
    const from = keyOfPid(t, pid);
    plan[key] = retime((plan[key] || []).concat([Object.assign(entryOf(pid), extra || {})]));
    if (from && from !== key) plan[from] = retime(plan[from]);
    return Object.assign(ideaFor(t, pid, 'me'), { plan });
  };
  ops.removeFromDay = (t, pid) => { const plan = {}; Object.keys(t.plan || {}).forEach(k => { plan[k] = retime((t.plan[k] || []).filter(e => e.idea !== 'i-' + pid)); }); return Object.assign({}, t, { plan }); };
  ops.shift = (t, pid, dir) => {
    const k = keyOfPid(t, pid); if (!k) return t; const arr = (t.plan[k] || []).slice(); const i = arr.findIndex(e => e.idea === 'i-' + pid); const j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return t;
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; const ta = arr[i].time; arr[i] = Object.assign({}, arr[i], { time: arr[j].time }); arr[j] = Object.assign({}, arr[j], { time: ta });
    return Object.assign({}, t, { plan: Object.assign({}, t.plan, { [k]: arr }) });
  };
  const nameOf = (t, id) => id === 'me' ? 'You' : id === 'ola' ? 'Ola' : ((t.travelers || []).find(x => x.id === id) || CONTACTS.find(c => c.id === id) || { name: id }).name;
  ops.invite = (t, cid, name) => {
    const c = CONTACTS.find(x => x.id === cid) || { id: 'u' + Date.now().toString(36), name, initials: String(name || '?').slice(0, 2).toUpperCase(), color: '#835617' };
    if ((t.travelers || []).some(x => x.id === c.id)) return t;
    return Object.assign({}, t, { travelers: (t.travelers || []).concat([{ id: c.id, name: c.name, initials: c.initials, color: c.color, status: 'pending', role: 'Traveler' }]), chat: (t.chat || []).concat([M('sys', 'You invited ' + c.name + '. Waiting for them to join.', { kind: 'sys' })]) });
  };
  ops.join = (t, id, hello) => {
    const tr = (t.travelers || []).find(x => x.id === id); if (!tr || tr.status === 'joined') return t;
    let nt = Object.assign({}, t, { travelers: t.travelers.map(x => x.id === id ? Object.assign({}, x, { status: 'joined' }) : x), chat: (t.chat || []).concat([M('sys', tr.name + ' joined the trip', { kind: 'sys', icon: 'how_to_reg' })]) });
    if (hello) nt = Object.assign({}, nt, { chat: nt.chat.concat([M(id, hello)]) });
    // a pending proposal now needs this traveler too
    return nt;
  };
  ops.decline = (t, id) => Object.assign({}, t, { travelers: (t.travelers || []).map(x => x.id === id ? Object.assign({}, x, { status: 'declined' }) : x) });
  ops.say = (t, by, text) => Object.assign({}, t, { chat: (t.chat || []).concat([M(by, text)]) });
  ops.share = (t, by, url, title) => Object.assign({}, t, { chat: (t.chat || []).concat([M(by, '', { kind: 'link', url, title: title || '' })]) });
  ops.suggest = (t, by, pid, toKey, text) => {
    if ((t.proposals || []).some(p => p.status === 'pending' && p.pid === pid)) return t;
    const from = keyOfPid(t, pid);
    const pr = { id: 'pr' + Date.now().toString(36) + (++seq), by, pid, from, to: toKey, status: 'pending', votes: { [by]: 'agree' }, at: Date.now() };
    let nt = Object.assign({}, t, { proposals: (t.proposals || []).concat([pr]) });
    if (text) nt = ops.say(nt, by, text);
    return Object.assign({}, nt, { chat: nt.chat.concat([M(by, '', { kind: 'proposal', pr: pr.id })]) });
  };
  const required = t => (t.travelers || []).filter(x => x.status === 'joined').map(x => x.id);
  flow.required = required;
  ops.vote = (t, prId, uid, val) => {
    const pr = (t.proposals || []).find(p => p.id === prId); if (!pr || pr.status !== 'pending') return t;
    const votes = Object.assign({}, pr.votes, { [uid]: val });
    const req = required(t);
    let status = 'pending';
    if (Object.keys(votes).some(k => votes[k] === 'disagree' && req.includes(k))) status = 'rejected';
    else if (req.every(k => votes[k] === 'agree')) status = 'approved';
    let nt = Object.assign({}, t, { proposals: t.proposals.map(p => p.id === prId ? Object.assign({}, p, { votes, status }) : p) });
    const P = PLACES[pr.pid];
    if (status === 'approved') { nt = ops.addToDay(nt, pr.pid, pr.to, { locked: true }); nt = Object.assign({}, nt, { chat: nt.chat.concat([M('sys', 'Everyone agreed. ' + P.title + ' is now on Day ' + pr.to.slice(1) + '.', { kind: 'sys', icon: 'check_circle', tone: 'ok' })]) }); }
    if (status === 'rejected') nt = Object.assign({}, nt, { chat: nt.chat.concat([M('sys', nameOf(t, uid) + ' disagreed. The itinerary stays as it was.', { kind: 'sys', icon: 'block' })]) });
    return nt;
  };
  ops.olaPropose = t => { const r = flow.optimize(t); return Object.assign({}, t, { ola: { status: r.next ? 'pending' : 'none', changes: r.changes, next: r.next, prev: null, at: Date.now() } }); };
  ops.olaAccept = (t, by) => { const o = t.ola; if (!o || o.status !== 'pending') return t; return Object.assign({}, t, { plan: o.next, ola: Object.assign({}, o, { status: 'applied', prev: t.plan }), chat: (t.chat || []).concat([M('sys', nameOf(t, by || 'me') + ' accepted Ola\u2019s regrouping: ' + o.changes.length + (o.changes.length === 1 ? ' stop' : ' stops') + ' moved.', { kind: 'sys', icon: 'auto_awesome' })]) }); };
  ops.olaDismiss = t => Object.assign({}, t, { ola: Object.assign({}, t.ola, { status: 'dismissed' }) });
  flow.ops = ops;

  // ---------- demo builders (for scenarios) ----------
  const DEF = { tokyo: { interests: ['food', 'art', 'nightlife'], saved: ['p-tsukiji', 'p-omoide', 'p-teamlab', 'p-goldengai', 'p-sensoji', 'p-nezu'] }, lisbon: { interests: ['food', 'landmarks', 'gems'], saved: ['l-pasteis', 'l-castelo', 'l-alfama', 'l-timeout', 'l-lxf'] }, cdmx: { interests: ['art', 'food', 'museums'], saved: ['m-frida', 'm-bellas', 'm-anthro', 'm-roma', 'm-sanjuan'] } };
  flow.demo = function (cityId, o) {
    o = o || {}; const d = DEF[cityId];
    let t = ops.createTrip({ city: cityId, dateIdx: 0, days: o.days || 5, who: o.who || 'friends', interests: o.interests || d.interests, style: 'balanced', esim: !!o.esim }, 'tp-' + cityId);
    (o.saved || d.saved).slice(0, o.savedN == null ? 99 : o.savedN).forEach(pid => { t = ops.toggleSave(t, pid, 'me'); });
    if (o.build === false) return t;
    t = ops.build(t);
    if (cityId === 'tokyo' && keyOfPid(t, 'p-teamlab') === 'd1') t = ops.addToDay(t, 'p-teamlab', 'd3');
    (o.invite || []).forEach(id => { t = ops.invite(t, id); });
    (o.join || []).forEach(id => { t = ops.join(t, id, id === 'ana' ? 'Hi! So excited for this trip.' : 'Count me in.'); });
    if (o.suggest) t = ops.suggest(t, 'ana', cityId === 'tokyo' ? 'p-teamlab' : flow.lastStop(t), 'd1', cityId === 'tokyo' ? 'Can we visit teamLab on Day 1?' : 'Could we move this to Day 1?');
    (o.votes || []).forEach(v => { const pr = (t.proposals || [])[0]; if (pr) t = ops.vote(t, pr.id, v[0], v[1]); });
    if (o.messy) { t = ops.addToDay(t, 'p-skytree', 'd1'); t = ops.addToDay(t, 'p-takeshita', 'd3'); }
    const freeze = arr => (arr || []).map(m => Object.assign({}, m, { at: 0 }));
    return Object.assign(t, { chat: freeze(t.chat), proposals: (t.proposals || []).map(p => Object.assign({}, p, { at: 0 })), ola: o.ola ? Object.assign(ops.olaPropose(t).ola, { at: 0 }) : null });
  };
  flow.lastStop = t => { const ds = flow.days(t); for (let i = ds.length - 1; i > 0; i--) { const a = (t.plan || {})[ds[i].key] || []; const e = a.find(x => { const P = PLACES[x.idea.replace(/^i-/, '')]; return P && !P.daytrip; }); if (e) return e.idea.replace(/^i-/, ''); } return ''; };

  const defaults = function () { return { tp: {
    open: false, view: 'dest', tab: 'trip', trips: [], activeId: '', back: '',
    draft: { city: '', dateIdx: 0, flexible: false, days: 5, who: '', interests: [], style: 'balanced', esim: false },
    q: '', filter: 'foryou', sheet: '', sel: '', moveKey: '', addKey: '', expanded: { d1: true }, dayFilter: 'all', mapSel: '', zoom: 0,
    chatDraft: '', linkUrl: '', linkTitle: '', invName: '', pop: '', banner: null, undo: null, review: '', esim: null, homeAt: Date.now(), stepAt: 0,
  } }; };
  flow.defaultState = defaults;

  const set = (self, patch) => self.setState(x => ({ tp: Object.assign({}, x.tp, patch) }));
  const log = (self, n, x) => HOLAFLY_LAB.log(self, n, x || {});
  const scrollTop = sel => window.setTimeout(() => document.querySelectorAll('[data-lab="' + (sel || 'TP-01-scroll') + '"]').forEach(el => { el.scrollTop = 0; }), 30);
  const scrollBottom = () => [60, 400, 900].forEach(ms => window.setTimeout(() => document.querySelectorAll('[data-lab="TP-01-scroll"]').forEach(el => { el.scrollTop = el.scrollHeight; }), ms));

  // ---------- map projection (Web Mercator, matches the stitched tiles) ----------
  const merc = (lat, lon, z) => { const n = 256 * Math.pow(2, z); const s = Math.sin(lat * Math.PI / 180); return [(lon + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]; };
  const mapXY = (city, P) => { const m = MAPMETA[city]; if (!m) return null; const p = merc(P.lat, P.lon, m.z); const x = p[0] - m.L, y = p[1] - m.T; return (x < 8 || y < 8 || x > m.W - 8 || y > m.H - 8) ? null : [x, y]; };

  flow.vals = function (self) {
    const s = self.state; const tp = Object.assign(defaults().tp, s.tp || {});
    const ola = !!(s.labOla || {})['TP-01'];
    const v = {};
    const trip = (tp.trips || []).find(t => t.id === tp.activeId) || null;
    const view = tp.view === 'chat' ? 'trip' : tp.view;
    const tab = tp.view === 'chat' ? 'chat' : (['chat', 'trip', 'map'].includes(tp.tab) ? tp.tab : 'trip');
    const dr = tp.draft || defaults().tp.draft;
    const cityId = trip ? trip.city : dr.city;
    const C = CITIES[cityId] || null;
    const updTrip = (fn, extra) => self.setState(x => { const t0 = x.tp || {}; const cur = (t0.trips || []).find(t => t.id === t0.activeId); if (!cur) return {}; const nt = fn(cur); return { tp: Object.assign({}, t0, { trips: (t0.trips || []).map(t => t.id === cur.id ? nt : t) }, typeof extra === 'function' ? extra(t0, cur) : (extra || {})) }; });
    const withUndo = label => (t0, cur) => ({ undo: { label, trip: cur, at: Date.now() } });
    const imgStyle = (f, extra) => 'display:block;object-fit:cover;background:var(--bg-secondary);' + (extra || '');
    const src = f => ASSET + f;
    const avSt = (sz, color, i, extra) => 'width:' + sz + 'px;height:' + sz + 'px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:' + Math.round(sz * .34) + 'px;font-weight:700;color:#fff;border:2px solid var(--bg-primary);background:' + color + ';' + (i ? 'margin-inline-start:-' + Math.round(sz * .28) + 'px;' : '') + (extra || '');
    const chip = (on, extra) => 'flex:0 0 auto;display:flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:999px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:600;white-space:nowrap;transition:background .18s ease,border-color .18s ease,color .18s ease,transform .12s ease;' + (on ? 'border:1px solid var(--text-primary);background:var(--text-primary);color:#fff;' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary);') + (extra || '');
    v.tpOpen = !!tp.open; v.tpOla = ola;
    v.tpAsstName = ola ? 'Ola' : 'Holafly';

    // ================= HOME ENTRY (compact; enters 3 s after Home) =================
    if (s.screen === 'home') {
      if (tp.open) { if (!flow._homeSince) flow._homeSince = 1; }
      else if (!flow._homeSince || flow._homeKey !== tp.homeAt) { flow._homeSince = Date.now(); flow._homeKey = tp.homeAt; window.clearTimeout(flow._homeT); flow._homeT = window.setTimeout(() => { try { self.forceUpdate(); } catch (e) {} }, HOME_DELAY + 40); }
    } else { flow._homeSince = 0; }
    v.tpHomeShow = !!flow._homeSince && Date.now() - flow._homeSince >= HOME_DELAY;
    const tripsSorted = (tp.trips || []).slice().sort((a, b) => (b.created || 0) - (a.created || 0));
    const t0 = tripsSorted[0] || null; const e0 = tp.esim;
    const plannedDays = t => Object.values(t.plan || {}).filter(d => (d || []).length).length;
    const stops = t => Object.values(t.plan || {}).reduce((n, d) => n + (d || []).length, 0);
    v.tpHomeHasTrip = !!t0; v.tpHomeNoTrip = !t0;
    v.tpHomeImg = src(t0 ? CITIES[t0.city].cover : e0 ? CITIES[e0.cityId].cover : 'tokyo/meiji.jpg');
    v.tpHomeImg2 = src(t0 ? (t0.city === 'tokyo' ? 'teamlab.jpg' : t0.city === 'lisbon' ? 'lisbon/tram.jpg' : 'cdmx/frida.jpg') : 'lisbon/tram.jpg');
    v.tpHomeImg3 = src(t0 ? (t0.city === 'tokyo' ? 'omoide.jpg' : t0.city === 'lisbon' ? 'lisbon/pasteis.jpg' : 'cdmx/xochi.jpg') : 'cdmx/bellas.jpg');
    v.tpHomeEyebrow = t0 ? 'Trip Planner \u00b7 ' + (t0.flexible ? t0.days + ' days' : range(t0.start, t0.end)) : e0 ? 'Trip Planner \u00b7 your ' + e0.country + ' eSIM is ready' : 'Trip Planner';
    v.tpHomeTitle = t0 ? 'Continue your ' + t0.dest + ' trip' : e0 ? 'Plan your days in ' + e0.city : 'Your next adventure starts here.';
    const prog = t0 ? (t0.status === 'planned' ? plannedDays(t0) / Math.max(1, t0.days) : Math.min(.5, (t0.saved || []).length / 12)) : 0;
    v.tpHomeProgOn = !!t0;
    v.tpHomeProgLabel = t0 ? (t0.status === 'planned' ? plannedDays(t0) + ' of ' + t0.days + ' days planned' : (t0.saved || []).length + ' places saved') : '';
    v.tpHomeProgStyle = 'display:block;height:100%;border-radius:999px;background:var(--color-magenta-400);width:' + Math.round(prog * 100) + '%;transition:width .6s ease;animation:tpGrow .9s .9s cubic-bezier(.2,.8,.2,1) both';
    v.tpHomeCta = t0 ? 'Continue' : 'Plan a trip';
    v.tpHomeOpen = () => {
      if (t0) { set(self, { open: true, activeId: t0.id, view: t0.status === 'planned' ? 'trip' : 'discover', tab: 'trip', sheet: '', back: '' }); log(self, 'feature_opened', { feature: 'TP-01', from: 'home', resume: true }); return; }
      if (e0) { set(self, { open: true, activeId: '', view: 'when', sheet: '', stepAt: Date.now(), draft: Object.assign({}, defaults().tp.draft, { city: e0.cityId, dateIdx: 0, esim: true }) }); log(self, 'feature_opened', { feature: 'TP-01', from: 'home', esim: true }); return; }
      set(self, { open: true, activeId: '', view: 'dest', q: '', sheet: '', stepAt: Date.now(), draft: defaults().tp.draft }); log(self, 'feature_opened', { feature: 'TP-01', from: 'home' });
    };
    v.tpHomeNew = ev => { if (ev && ev.stopPropagation) ev.stopPropagation(); set(self, { open: true, activeId: '', view: 'dest', q: '', sheet: '', stepAt: Date.now(), draft: defaults().tp.draft }); };
    v.tpClose = () => set(self, { open: false, sheet: '', banner: null });

    // ================= ROUTING =================
    ['trips', 'dest', 'when', 'prefs', 'reveal', 'discover', 'place', 'saved', 'build', 'ready', 'trip'].forEach(k => { v['tpV_' + k] = view === k; });
    v.tpOnboard = ['dest', 'when', 'prefs'].includes(view);
    const stepN = view === 'dest' ? 1 : view === 'when' ? 2 : 3;
    v.tpStepLabel = 'Step ' + stepN + ' of 3';
    v.tpStepBars = [1, 2, 3].map(n => ({ style: 'flex:1;height:4px;border-radius:999px;background:' + (n <= stepN ? 'var(--color-magenta-400)' : 'var(--border-subtle)') + ';transition:background .35s ease' }));
    v.tpAnimKey = view + ':' + (tp.stepAt || 0);
    v.tpBack = () => {
      const x = self.state.tp; const t = trip;
      if (view === 'place') { set(self, { view: x.back || (t && t.status === 'planned' ? 'trip' : 'discover'), back: '', sel: '' }); return; }
      if (view === 'saved') { set(self, { view: x.back || 'discover', back: '' }); return; }
      if (view === 'discover') { if (t && t.status === 'planned') { set(self, { view: 'trip', tab: 'trip' }); return; } set(self, { view: 'prefs', stepAt: Date.now(), draft: Object.assign({}, x.draft, { city: t ? t.city : x.draft.city, interests: t ? t.prefs.interests : x.draft.interests, style: t ? t.prefs.style : x.draft.style }) }); return; }
      if (view === 'ready') { set(self, { view: 'discover' }); return; }
      if (view === 'prefs') { set(self, { view: 'when', stepAt: Date.now() }); return; }
      if (view === 'when') { if (x.draft.esim) { set(self, { open: false }); return; } set(self, { view: 'dest', stepAt: Date.now() }); return; }
      if ((view === 'trip' || view === 'dest') && (x.trips || []).length) { set(self, { view: 'trips', sheet: '' }); return; }
      set(self, { open: false, sheet: '' });
    };

    // ================= TRIPS LIST =================
    v.tpTrips = tripsSorted.map(t => ({ name: t.name, sub: tripWhen(t), status: t.status === 'planned' ? plannedDays(t) + ' of ' + t.days + ' days planned \u00b7 ' + (t.travelers || []).length + (t.travelers.length === 1 ? ' traveler' : ' travelers') : (t.saved || []).length + ' places saved \u00b7 planning', img: src(CITIES[t.city].cover), open: () => { set(self, { activeId: t.id, view: t.status === 'planned' ? 'trip' : 'discover', tab: 'trip', sheet: '' }); scrollTop(); } }));
    v.tpNewTrip = () => { set(self, { view: 'dest', activeId: '', q: '', stepAt: Date.now(), draft: defaults().tp.draft }); log(self, 'task_started', { feature: 'TP-01', task: 'create_trip' }); };

    // ================= STEP 1 · DESTINATION =================
    v.tpQ = tp.q || ''; v.tpSetQ = e => set(self, { q: e.target.value });
    const q = String(tp.q || '').trim().toLowerCase();
    const matchCity = id => { const c = CITIES[id]; return !q || (c.city + ' ' + c.country).toLowerCase().includes(q) || placesOf(id).some(P => P.title.toLowerCase().includes(q)); };
    const pickCity = id => { set(self, { draft: Object.assign({}, self.state.tp.draft, { city: id, dateIdx: 0 }) }); window.setTimeout(() => set(self, { view: 'when', stepAt: Date.now() }), 380); log(self, 'tp_destination_picked', { city: id }); };
    v.tpDests = CITY_IDS.filter(matchCity).map((id, i) => { const c = CITIES[id]; const on = dr.city === id; return { name: c.city, country: c.country, tag: c.tag, img: src(c.cover), flag: self.flag(c.cc), count: placesOf(id).length + ' curated places', on, pick: () => pickCity(id),
      cardStyle: 'position:relative;display:flex;flex-direction:column;width:100%;padding:0;border-radius:24px;overflow:hidden;cursor:pointer;text-align:start;font-family:var(--font-sans);background:var(--bg-primary);transition:box-shadow .25s ease,transform .25s ease,border-color .25s ease;animation:tpUp .55s ' + (120 + i * 90) + 'ms cubic-bezier(.2,.8,.2,1) both;' + (on ? 'border:2px solid var(--color-magenta-400);box-shadow:0 10px 28px rgba(230,72,92,.22);transform:scale(.985)' : 'border:1px solid var(--border-subtle);box-shadow:var(--elevation-low, 0 4px 8px rgba(41,43,46,.12))') }; });
    v.tpDestNone = !!q && !v.tpDests.length;
    v.tpDestNoneText = q ? 'We don\u2019t have curated places for \u201c' + tp.q + '\u201d yet. In this prototype you can plan Tokyo, Lisbon or Mexico City.' : '';
    v.tpRecent = Array.from(new Set(tripsSorted.map(t => t.city))).slice(0, 3).map(id => ({ name: CITIES[id].city, img: src(CITIES[id].cover), pick: () => pickCity(id) }));
    v.tpRecentOn = v.tpRecent.length > 0 && !q;

    // ================= STEP 2 · WHEN & WHO =================
    v.tpWhenImg = C ? src(C.cover) : ''; v.tpWhenCity = C ? C.city : ''; v.tpWhenCountry = C ? C.country : ''; v.tpWhenFlag = C ? self.flag(C.cc) : '';
    v.tpEsimNote = !!dr.esim;
    const setDr = patch => set(self, { draft: Object.assign({}, self.state.tp.draft, patch) });
    v.tpDateOpts = C ? C.dates.map((p, i) => ({ label: range(p[0], addDays(p[0], dr.days - 1)), sub: fmt(p[0], { weekday: 'short' }) + ' \u00b7 ' + toDate(p[0]).getFullYear(), pick: () => setDr({ dateIdx: i, flexible: false }), style: chip(!dr.flexible && dr.dateIdx === i, 'height:auto;min-height:56px;flex-direction:column;align-items:flex-start;gap:0;justify-content:center;padding:6px 14px;border-radius:16px') })).concat([{ label: 'Flexible', sub: 'No fixed dates', pick: () => setDr({ flexible: true }), style: chip(!!dr.flexible, 'height:auto;min-height:56px;flex-direction:column;align-items:flex-start;gap:0;justify-content:center;padding:6px 14px;border-radius:16px') }]) : [];
    if (dr.esim && C) v.tpDateOpts = v.tpDateOpts.slice(0, 1).map(o => Object.assign(o, { sub: 'Your eSIM dates' })).concat(v.tpDateOpts.slice(1));
    v.tpDays = dr.days; v.tpDaysLabel = dr.days + ' days';
    v.tpDaysMinus = () => setDr({ days: Math.max(2, dr.days - 1) }); v.tpDaysPlus = () => setDr({ days: Math.min(7, dr.days + 1) });
    v.tpDaysMinusOff = dr.days <= 2; v.tpDaysPlusOff = dr.days >= 7;
    v.tpWho = WHO.map(w => ({ label: w[1], icon: w[2], pick: () => setDr({ who: w[0] }), style: 'flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 4px;border-radius:18px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:600;transition:all .2s ease;' + (dr.who === w[0] ? 'border:2px solid var(--color-magenta-400);background:var(--color-magenta-100);color:var(--color-magenta-500)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary);color:var(--text-primary)') }));
    v.tpWhenNext = () => { set(self, { view: 'prefs', stepAt: Date.now() }); scrollTop(); };
    v.tpWhenNextOff = !dr.who;

    // ================= STEP 3 · INTERESTS (per trip) =================
    const repImg = (city, cat) => { const P = placesOf(city).find(p => p.cats[0] === cat) || placesOf(city).find(p => p.cats.includes(cat)); return P ? P.img : C ? C.cover : ''; };
    v.tpInterests = C ? INTERESTS.map((it, i) => { const on = (dr.interests || []).includes(it[0]); return { label: it[1], icon: it[2], on, img: src(repImg(cityId, it[0])), toggle: () => setDr({ interests: on ? dr.interests.filter(x => x !== it[0]) : (dr.interests || []).concat([it[0]]) }),
      style: 'position:relative;display:flex;flex-direction:column;padding:0;border-radius:20px;overflow:hidden;cursor:pointer;text-align:start;font-family:var(--font-sans);background:var(--bg-primary);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s ease;animation:tpUp .5s ' + (60 + i * 40) + 'ms cubic-bezier(.2,.8,.2,1) both;' + (on ? 'border:2px solid var(--color-magenta-400);box-shadow:0 8px 20px rgba(230,72,92,.2);transform:translateY(-2px)' : 'border:1px solid var(--border-subtle)'),
      imgStyle: 'width:100%;height:92px;object-fit:cover;display:block;transition:transform .5s ease,filter .3s ease;' + (on ? 'transform:scale(1.06)' : 'filter:saturate(.85)'),
      checkStyle: 'position:absolute;top:8px;inset-inline-end:8px;width:26px;height:26px;border-radius:999px;display:flex;align-items:center;justify-content:center;transition:all .2s ease;' + (on ? 'background:var(--color-magenta-400);color:#fff;transform:scale(1)' : 'background:rgba(255,255,255,.92);color:var(--text-secondary);transform:scale(.9)'),
      checkIcon: on ? 'check' : 'add' }; }) : [];
    v.tpStyles = STYLES.map(st => ({ label: st[1], pick: () => setDr({ style: st[0] }), style: 'flex:1;height:40px;border:none;border-radius:10px;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:' + (dr.style === st[0] ? 700 : 500) + ';background:' + (dr.style === st[0] ? 'var(--bg-primary)' : 'transparent') + ';color:' + (dr.style === st[0] ? 'var(--text-primary)' : 'var(--text-secondary)') + ';box-shadow:' + (dr.style === st[0] ? '0 1px 3px rgba(41,43,46,.14)' : 'none') + ';transition:all .2s ease' }));
    v.tpPrefsCount = (dr.interests || []).length ? (dr.interests.length + ' selected') : 'Pick a few, or skip';
    const goDiscover = (interests) => {
      const x = self.state.tp; const d = Object.assign({}, x.draft, { interests: interests || x.draft.interests });
      const cur = (x.trips || []).find(t => t.id === x.activeId);
      if (cur && cur.status !== 'planned' && cur.city === d.city) {
        updTrip(t => Object.assign({}, t, { prefs: { interests: d.interests.slice(), style: d.style } }), { view: 'reveal', filter: 'foryou', q: '', stepAt: Date.now() });
      } else {
        const t = ops.createTrip(d); const next = Object.assign({}, t, { name: d.who === 'solo' ? t.name : CITIES[d.city].city + ' with ' + ({ partner: 'my partner', friends: 'friends', family: 'family' })[d.who] });
        set(self, { trips: (x.trips || []).concat([next]), activeId: next.id, view: 'reveal', filter: 'foryou', q: '', stepAt: Date.now() });
        log(self, 'task_completed', { feature: 'TP-01', task: 'onboarding', interests: d.interests.length });
      }
      window.clearTimeout(flow._revealT); flow._revealT = window.setTimeout(() => { if (self.state.tp.view === 'reveal') { set(self, { view: 'discover' }); scrollTop(); } }, 2300);
    };
    v.tpPrefsNext = () => goDiscover(); v.tpPrefsSkip = () => goDiscover(dr.interests || []);

    // ================= REVEAL =================
    v.tpRevealTitle = C ? C.city + ', your way.' : '';
    v.tpRevealSub = 'We found some places you\u2019ll love.';
    const tripPrefs = trip ? trip.prefs : { interests: dr.interests, style: dr.style };
    const savedL = trip ? (trip.saved || []) : [];
    const rk = C ? ranked(cityId, tripPrefs, []) : [];
    v.tpRevealImgs = rk.slice(0, 3).map((P, i) => ({ src: src(P.img), style: 'position:absolute;top:0;left:50%;width:150px;height:200px;object-fit:cover;border-radius:22px;border:4px solid var(--bg-primary);box-shadow:0 16px 32px rgba(41,43,46,.2);animation:tpFan' + i + ' 1s ' + (120 + i * 140) + 'ms cubic-bezier(.2,.8,.2,1) both' }));
    v.tpRevealSkip = () => { window.clearTimeout(flow._revealT); set(self, { view: 'discover' }); };

    // ================= DISCOVERY =================
    const savedSet = new Set(savedL);
    const schedKey = pid => trip ? keyOfPid(trip, pid) : '';
    const toggleSave = (pid, ev) => {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      const was = savedSet.has(pid);
      updTrip(t => ops.toggleSave(t, pid, 'me'), { pop: was ? '' : pid + ':' + Date.now() });
      if (!was) self.flashToast(PLACES[pid].title + ' saved'); log(self, was ? 'tp_place_unsaved' : 'tp_place_saved', { pid });
    };
    const openPlace = (pid, back) => { set(self, { view: 'place', sel: pid, back: back || view, sheet: '' }); scrollTop(); log(self, 'tp_place_opened', { pid }); };
    const matchLabel = P => { const m = P.cats.filter(c => (tripPrefs.interests || []).includes(c)).map(IS); return m.length ? m.slice(0, 2).join(' \u00b7 ') : P.kind; };
    const card = (P, i, w, h) => { const on = savedSet.has(P.id); const pop = String(tp.pop || '').split(':')[0] === P.id; const k = schedKey(P.id);
      return { pid: P.id, name: P.title, area: P.area, kind: P.kind, desc: P.desc, match: matchLabel(P), img: src(P.img), saved: on, notSaved: !on, sched: !!k, schedLabel: k ? 'Day ' + k.slice(1) : '',
        toggle: ev => toggleSave(P.id, ev), open: () => openPlace(P.id),
        style: (w ? 'flex:0 0 ' + w + 'px;width:' + w + 'px;' : 'width:100%;') + 'display:flex;flex-direction:column;gap:10px;padding:0;border:none;background:none;cursor:pointer;text-align:start;font-family:var(--font-sans);scroll-snap-align:start;animation:tpUp .5s ' + (i * 60) + 'ms cubic-bezier(.2,.8,.2,1) both',
        imgWrap: 'position:relative;width:100%;height:' + h + 'px;border-radius:20px;overflow:hidden;background:var(--bg-secondary)',
        imgStyle: 'width:100%;height:100%;object-fit:cover;display:block;animation:tpImgIn .8s ' + (i * 60) + 'ms ease both',
        heartBtn: 'position:absolute;top:10px;inset-inline-end:10px;width:40px;height:40px;border-radius:999px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(41,43,46,.18)',
        heart: 'font-family:\'TP Symbols\',\'Material Symbols Rounded\';font-size:22px;font-variation-settings:\'FILL\' ' + (on ? 1 : 0) + ';color:' + (on ? 'var(--color-magenta-400)' : 'var(--text-primary)') + ';' + (pop ? 'animation:tpHeart .5s cubic-bezier(.2,.8,.2,1) both' : '') }; };
    v.tpDiscTitle = C ? (trip && trip.status === 'planned' ? 'Discover ' + C.city : C.city + ', your way') : '';
    v.tpDiscMeta = trip ? tripWhen(trip) + ' \u00b7 ' + (WHO.find(w => w[0] === trip.who) || WHO[0])[1] : '';
    v.tpDiscImg = C ? src(C.cover) : '';
    v.tpDiscFlag = C ? self.flag(C.cc) : '';
    const filt = tp.filter || 'foryou';
    v.tpFilters = [['foryou', 'For you', 'favorite']].concat((tripPrefs.interests || []).map(id => [id, IS(id), (INTERESTS.find(x => x[0] === id) || [])[2]])).concat(INTERESTS.filter(x => !(tripPrefs.interests || []).includes(x[0])).map(x => [x[0], IS(x[0]), x[2]])).map(f => ({ label: f[1], icon: f[2], go: () => { set(self, { filter: f[0], q: '' }); }, style: chip(filt === f[0]) }));
    v.tpDiscQ = tp.q || ''; v.tpSetDiscQ = e => set(self, { q: e.target.value });
    const dq = String(tp.q || '').trim().toLowerCase();
    const all = C ? ranked(cityId, tripPrefs, savedL) : [];
    v.tpSearching = !!dq && view === 'discover';
    v.tpResults = dq ? all.filter(P => (P.title + ' ' + P.area + ' ' + P.kind + ' ' + P.cats.map(IL).join(' ')).toLowerCase().includes(dq)).map((P, i) => card(P, i, 0, 180)) : [];
    v.tpResultsNone = v.tpSearching && !v.tpResults.length;
    v.tpForYou = filt === 'foryou' && !dq; v.tpByCat = filt !== 'foryou' && !dq;
    const forYou = C ? ranked(cityId, tripPrefs, []).filter(P => !P.daytrip) : [];
    v.tpMade = forYou.slice(0, 6).map((P, i) => card(P, i, 236, 290));
    v.tpEssentials = all.filter(P => P.essential).map((P, i) => card(P, i, 168, 200));
    v.tpGems = all.filter(P => P.cats.includes('gems') || P.outside).map((P, i) => card(P, i, 168, 200));
    v.tpGemsOn = v.tpGems.length > 0;
    v.tpCatRows = (tripPrefs.interests || []).slice(0, 3).map(id => ({ label: IL(id), icon: (INTERESTS.find(x => x[0] === id) || [])[2], see: () => set(self, { filter: id }), items: all.filter(P => P.cats.includes(id)).map((P, i) => card(P, i, 168, 200)) })).filter(r => r.items.length);
    v.tpCatRowsOn = v.tpCatRows.length > 0;
    v.tpCatTitle = filt !== 'foryou' ? IL(filt) : '';
    v.tpCatList = filt !== 'foryou' ? all.filter(P => P.cats.includes(filt)).map((P, i) => card(P, i, 0, 210)) : [];
    v.tpCatEmpty = v.tpByCat && !v.tpCatList.length;
    v.tpSavedN = savedL.length;
    v.tpSavedLabel = savedL.length ? 'Saved places \u00b7 ' + savedL.length : 'No places saved yet';
    v.tpSavedThumbs = savedL.slice(-3).reverse().map((pid, i) => ({ src: src(PLACES[pid].img), style: 'width:30px;height:30px;border-radius:999px;object-fit:cover;border:2px solid var(--bg-primary);flex-shrink:0;' + (i ? 'margin-inline-start:-10px;' : '') + 'animation:tpAvatar .4s cubic-bezier(.2,.8,.2,1) both' }));
    v.tpSavedThumbsOn = savedL.length > 0;
    const planned = !!(trip && trip.status === 'planned');
    v.tpPlanned = planned; v.tpNotPlanned = !planned;
    v.tpCanBuild = savedL.length >= 3; v.tpBuildOff = savedL.length < 3;
    v.tpBuildHint = savedL.length >= 3 ? '' : 'Save ' + (3 - savedL.length) + ' more to build your trip';
    v.tpBuildHintOn = !planned && savedL.length < 3;
    v.tpOpenSaved = () => { set(self, { view: 'saved', back: view }); scrollTop(); };
    v.tpBuildVariant = savedL.length >= 3 ? 'brand' : 'secondary';
    v.tpBuild = () => {
      if (!trip) return;
      if (savedL.length < 3) { const n = 3 - savedL.length; self.flashToast('Save ' + n + ' more ' + (n === 1 ? 'place' : 'places') + ' to build your trip', 'info'); log(self, 'tp_build_blocked', { saved: savedL.length }); return; }
      set(self, { view: 'build', stepAt: Date.now() });
      window.clearTimeout(flow._buildT); flow._buildT = window.setTimeout(() => { updTrip(t => ops.build(t), { view: 'ready', expanded: { d1: true }, stepAt: Date.now() }); scrollTop(); log(self, 'task_completed', { feature: 'TP-01', task: 'baseline_itinerary', ai: false }); }, 2600);
    };
    v.tpBackToTrip = () => { set(self, { view: 'trip', tab: 'trip' }); scrollTop(); };
    v.tpDiscBottom = view === 'discover' || view === 'saved';

    // ================= PLACE DETAIL =================
    const PP = PLACES[tp.sel] || null;
    v.tpPlaceOn = !!PP;
    v.tpPlaceImg = PP ? src(PP.img) : ''; v.tpPlaceTitle = PP ? PP.title : ''; v.tpPlaceMeta = PP ? PP.area + ' \u00b7 ' + PP.kind : '';
    v.tpPlaceDesc = PP ? PP.desc : ''; v.tpPlaceCredit = PP ? credit(PP.img) : '';
    v.tpPlaceCats = PP ? PP.cats.map(c => ({ label: IL(c), match: (tripPrefs.interests || []).includes(c), style: 'display:flex;align-items:center;height:30px;padding:0 12px;border-radius:999px;white-space:nowrap;font-size:var(--text-caption-mobile);font-weight:600;' + ((tripPrefs.interests || []).includes(c) ? 'background:var(--color-magenta-100);color:var(--color-magenta-500)' : 'background:var(--bg-secondary);color:var(--text-primary)') })) : [];
    v.tpPlaceWhy = PP ? (PP.cats.some(c => (tripPrefs.interests || []).includes(c)) ? 'Matches your interests: ' + PP.cats.filter(c => (tripPrefs.interests || []).includes(c)).map(IS).join(', ') : PP.essential ? 'One of the essentials in ' + (C ? C.city : '') : 'Worth a look on this trip') : '';
    v.tpPlaceSaved = !!(PP && savedSet.has(PP.id)); v.tpPlaceNotSaved = !v.tpPlaceSaved;
    v.tpPlaceToggle = () => PP && toggleSave(PP.id);
    v.tpPlaceHeart = 'font-family:\'TP Symbols\',\'Material Symbols Rounded\';font-size:22px;font-variation-settings:\'FILL\' ' + (v.tpPlaceSaved ? 1 : 0) + ';color:' + (v.tpPlaceSaved ? 'var(--color-magenta-400)' : 'var(--text-primary)') + ';' + (PP && String(tp.pop || '').split(':')[0] === PP.id ? 'animation:tpHeart .5s cubic-bezier(.2,.8,.2,1) both' : '');
    const pk = PP ? schedKey(PP.id) : '';
    v.tpPlaceSched = !!pk; v.tpPlaceSchedLabel = pk && trip ? 'On Day ' + pk.slice(1) + ' \u00b7 ' + (((trip.plan[pk] || []).find(e => e.idea === 'i-' + PP.id)) || {}).time : '';
    v.tpPlaceCanAdd = planned && !!PP;
    v.tpPlaceAdd = () => PP && set(self, { sheet: 'move', moveKey: pk || 'd1', sel: PP.id });
    const pxy = PP && C ? mapXY(cityId, PP) : null;
    v.tpPlaceMapOn = !!pxy; v.tpPlaceMapOff = !!PP && !pxy;
    v.tpPlaceMapStyle = pxy ? 'position:relative;height:150px;border-radius:20px;overflow:hidden;border:1px solid var(--border-subtle);background:var(--bg-secondary) url("' + src(cityId + '/map.jpg') + '") no-repeat;background-position:' + Math.round(-pxy[0] + 170) + 'px ' + Math.round(-pxy[1] + 75) + 'px' : '';
    v.tpPlaceMapOffText = PP ? (PP.daytrip ? 'Day trip outside the city map' : 'Outside the central city map') : '';

    // ================= SAVED =================
    v.tpSavedList = savedL.slice().reverse().map((pid, i) => { const P = PLACES[pid]; const k = schedKey(pid); return { name: P.title, meta: P.area + ' \u00b7 ' + P.kind, img: src(P.img), sched: k ? 'Day ' + k.slice(1) : '', schedOn: !!k, canAdd: planned && !k, open: () => openPlace(pid, 'saved'), remove: () => { updTrip(t => ops.toggleSave(t, pid), withUndo('Removed ' + P.title)); log(self, 'tp_place_unsaved', { pid }); }, add: () => set(self, { sheet: 'move', moveKey: 'd1', sel: pid }), style: 'display:flex;align-items:center;gap:12px;padding:8px;border-radius:20px;border:1px solid var(--border-subtle);background:var(--bg-primary);animation:tpUp .4s ' + (i * 50) + 'ms cubic-bezier(.2,.8,.2,1) both' }; });
    v.tpSavedEmpty = !savedL.length;
    v.tpSavedTitle = C ? 'Saved in ' + C.city : 'Saved places';

    // ================= BUILD + READY =================
    const buildSteps = ['Reading your interests', 'Adding your ' + savedL.length + ' saved places', 'Grouping places that are close together', 'Balancing ' + (trip ? trip.days : dr.days) + ' days'];
    v.tpBuildSteps = buildSteps.map((x, i) => ({ label: x, style: 'display:flex;align-items:center;gap:10px;font-size:var(--text-subhead-mobile);color:var(--text-primary);animation:tpUp .45s ' + (250 + i * 520) + 'ms cubic-bezier(.2,.8,.2,1) both', dot: 'width:22px;height:22px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:var(--color-green-100);color:var(--color-green-600);animation:tpAvatar .35s ' + (500 + i * 520) + 'ms cubic-bezier(.2,.8,.2,1) both' }));
    v.tpBuildImgs = savedL.slice(0, 5).map((pid, i) => ({ src: src(PLACES[pid].img), style: 'width:64px;height:64px;border-radius:18px;object-fit:cover;border:3px solid var(--bg-primary);box-shadow:0 8px 18px rgba(41,43,46,.16);animation:tpDrop .7s ' + (i * 160) + 'ms cubic-bezier(.2,.8,.2,1) both' }));
    const days = trip ? flow.days(trip) : [];
    v.tpReadyTitle = trip ? 'Your ' + trip.dest + ' trip is taking shape.' : '';
    v.tpReadyRows = trip ? [['place', 'Destination', trip.dest + ', ' + trip.country], ['calendar_month', 'Dates', tripWhen(trip)], ['group', 'Travelers', (WHO.find(w => w[0] === trip.who) || WHO[0])[1] + ((trip.travelers || []).length > 1 ? ' \u00b7 ' + trip.travelers.length : '')], ['favorite', 'Saved places', String((trip.saved || []).length)]].map((r, i) => ({ icon: r[0], label: r[1], value: r[2], style: 'display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-subtle);animation:tpUp .45s ' + (300 + i * 70) + 'ms cubic-bezier(.2,.8,.2,1) both' })) : [];
    v.tpReadyDays = trip ? days.map((d, i) => { const arr = (trip.plan || {})[d.key] || []; return { n: String(d.n), date: trip.flexible ? '' : d.label, theme: flow.dayTheme(trip, d.key), thumbs: arr.slice(0, 4).map(e => ({ src: src((PLACES[e.idea.replace(/^i-/, '')] || {}).img || '') })), count: arr.length + (arr.length === 1 ? ' stop' : ' stops'), style: 'display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:var(--bg-secondary);animation:tpUp .45s ' + (600 + i * 80) + 'ms cubic-bezier(.2,.8,.2,1) both', dot: 'width:30px;height:30px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:var(--text-caption-mobile);font-weight:700;color:#fff;background:' + DAYC[i % DAYC.length] }; }) : [];
    v.tpReadyCollage = trip ? (trip.saved || []).slice(0, 3).map((pid, i) => ({ src: src(PLACES[pid].img), style: 'position:absolute;top:' + [18, 0, 26][i] + 'px;left:calc(50% + ' + [-150, -60, 40][i] + 'px);width:110px;height:140px;object-fit:cover;border-radius:20px;border:4px solid var(--bg-primary);box-shadow:0 14px 28px rgba(41,43,46,.18);transform:rotate(' + [-8, 2, 9][i] + 'deg);animation:tpDrop .7s ' + (i * 140) + 'ms cubic-bezier(.2,.8,.2,1) both' })) : [];
    v.tpExplore = () => { set(self, { view: 'trip', tab: 'trip', expanded: { d1: true } }); scrollTop(); };
    v.tpRefine = () => { set(self, { view: 'discover' }); scrollTop(); };

    // ================= TRIP WORKSPACE =================
    const tabIx = tab === 'chat' ? 0 : tab === 'trip' ? 1 : 2;
    v.tpTabInd = 'position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px) / 3);border-radius:10px;background:var(--bg-primary);box-shadow:0 1px 3px rgba(41,43,46,.12);transition:transform .34s cubic-bezier(.2,.8,.2,1);transform:translateX(' + (tabIx * 100) + '%)';
    const pendingN = trip ? (trip.proposals || []).filter(p => p.status === 'pending').length : 0;
    v.tpTabs = [['Chat', 'chat'], ['Trip', 'trip'], ['Map', 'map']].map((x, i) => ({ label: x[0], test: 'lab.tp.tab-' + x[1], badge: x[1] === 'chat' && pendingN ? String(pendingN) : '', badgeOn: x[1] === 'chat' && !!pendingN, go: () => { set(self, { view: 'trip', tab: x[1], sheet: '' }); if (x[1] === 'chat') scrollBottom(); else scrollTop(); },
      style: 'position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;height:36px;border:none;background:none;cursor:pointer;font-family:var(--font-sans);font-size:var(--text-footnote-mobile);font-weight:' + (i === tabIx ? 700 : 500) + ';color:' + (i === tabIx ? 'var(--text-primary)' : 'var(--text-secondary)') + ';transition:color .2s ease' }));
    ['chat', 'trip', 'map'].forEach(k => { v['tpT_' + k] = view === 'trip' && tab === k; });
    v.tpTripName = trip ? trip.name : ''; v.tpTripSub = trip ? tripWhen(trip) : '';
    v.tpTripImg = trip ? src(CITIES[trip.city].cover) : '';
    v.tpTripCountry = trip ? trip.dest + ', ' + trip.country : '';
    v.tpTripFlag = trip ? self.flag(trip.cc) : '';
    const trav = trip ? (trip.travelers || []).filter(x => x.status !== 'declined') : [];
    v.tpAvs = trav.slice(0, 4).map((x, i) => ({ initials: x.initials, style: avSt(30, x.color, i, 'font-size:10px;' + (x.status === 'pending' ? 'opacity:.45;border-style:dashed' : '')) }));
    v.tpHeroAvs = trav.slice(0, 5).map((x, i) => ({ initials: x.initials, style: avSt(36, x.color, i, x.status === 'pending' ? 'opacity:.45' : '') }));
    v.tpTravCount = trav.filter(x => x.status === 'joined').length + ' joined' + (trav.some(x => x.status === 'pending') ? ' \u00b7 ' + trav.filter(x => x.status === 'pending').length + ' pending' : '');
    const pd = trip ? plannedDays(trip) : 0;
    v.tpProgLabel = trip ? pd + ' of ' + trip.days + ' days planned \u00b7 ' + stops(trip) + ' stops' : '';
    v.tpProgStyle = 'height:100%;border-radius:999px;background:var(--color-magenta-400);width:' + (trip ? Math.round(pd / Math.max(1, trip.days) * 100) : 0) + '%;transition:width .6s cubic-bezier(.2,.8,.2,1)';
    v.tpPendingOn = pendingN > 0;
    v.tpPendingLabel = pendingN + (pendingN === 1 ? ' suggestion' : ' suggestions') + ' awaiting approval';
    const firstPr = trip ? (trip.proposals || []).find(p => p.status === 'pending') : null;
    v.tpPendingSub = firstPr ? nameOf(trip, firstPr.by) + ' \u00b7 ' + PLACES[firstPr.pid].title + ' to Day ' + firstPr.to.slice(1) : '';
    v.tpGoChat = () => { set(self, { tab: 'chat' }); scrollBottom(); };
    v.tpOpenInvite = () => set(self, { sheet: 'invite', invName: '' });
    // days
    const exp = tp.expanded || {};
    const toggleDay = k => set(self, { expanded: Object.assign({}, self.state.tp.expanded, { [k]: !(self.state.tp.expanded || {})[k] }) });
    v.tpDayCards = trip ? days.map((d, i) => {
      const arr = (trip.plan || {})[d.key] || []; const ps = arr.map(e => PLACES[e.idea.replace(/^i-/, '')]).filter(Boolean);
      const open = !!exp[d.key]; const cats = []; ps.forEach(P => P.cats.forEach(c => { if ((tripPrefs.interests || []).includes(c) && !cats.includes(c)) cats.push(c); }));
      const last = i === days.length - 1;
      return { key: d.key, n: String(d.n), pill: 'Day ' + d.n + (trip.flexible ? '' : ' \u00b7 ' + d.label), theme: flow.dayTheme(trip, d.key), desc: ps.length ? ps.map(P => P.title).join(', ') : 'Nothing planned yet', img: ps[0] ? src(ps[0].img) : '', imgOn: !!ps[0],
        cats: cats.slice(0, 2).map(c => ({ label: IS(c), icon: (INTERESTS.find(x => x[0] === c) || [])[2] })), open, closed: !open, toggle: () => toggleDay(d.key), chev: open ? 'expand_less' : 'expand_more', count: arr.length,
        dot: 'width:30px;height:30px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:var(--text-caption-mobile);font-weight:700;color:#fff;background:' + DAYC[i % DAYC.length] + ';box-shadow:0 0 0 4px var(--bg-primary);position:relative;z-index:1',
        rail: 'flex:1;width:2px;margin-top:4px;border-radius:2px;background:' + (last ? 'transparent' : 'var(--border-subtle)'),
        cardStyle: 'flex:1;min-width:0;display:flex;flex-direction:column;border-radius:24px;border:1px solid var(--border-subtle);background:var(--bg-primary);overflow:hidden;box-shadow:' + (open ? 'var(--elevation-medium, 0 8px 24px rgba(41,43,46,.12))' : 'var(--elevation-low, 0 4px 8px rgba(41,43,46,.08))') + ';transition:box-shadow .3s ease;animation:tpUp .5s ' + (i * 70) + 'ms cubic-bezier(.2,.8,.2,1) both',
        items: arr.map((e, j) => { const P = PLACES[e.idea.replace(/^i-/, '')] || {}; return { time: e.time, name: P.title || 'Place', area: P.area || '', img: src(P.img || ''), locked: !!e.locked, more: () => set(self, { sheet: 'item', sel: P.id }), open: () => openPlace(P.id, 'trip'), style: 'display:flex;align-items:center;gap:12px;animation:tpUp .35s ' + (j * 50) + 'ms cubic-bezier(.2,.8,.2,1) both', hu: hasHuOn(s, trip, e) }; }),
        empty: !arr.length, add: () => set(self, { sheet: 'add', addKey: d.key }) };
    }) : [];
    const unsched = trip ? (trip.saved || []).filter(pid => !keyOfPid(trip, pid)) : [];
    v.tpUnsched = unsched.map(pid => ({ name: PLACES[pid].title, img: src(PLACES[pid].img), add: () => set(self, { sheet: 'move', moveKey: 'd1', sel: pid }), open: () => openPlace(pid, 'trip') }));
    v.tpUnschedOn = unsched.length > 0;
    v.tpUnschedLabel = unsched.length + ' saved, not scheduled';
    v.tpDiscoverMore = () => { set(self, { view: 'discover', filter: 'foryou', q: '' }); scrollTop(); };
    v.tpEsimOn = !!trip && !trip.esim;
    v.tpEsimTitle = trip ? 'Stay connected in ' + trip.country : '';
    v.tpEsimCta = trip ? 'Explore ' + trip.country + ' eSIMs' : '';
    v.tpEsimGo = () => { if (!trip) return; const e = self.destByName ? self.destByName(trip.country) : null; log(self, 'tp_esim_offer_tapped', { cc: trip.cc }); if (e && self.openDest) { set(self, { open: false, sheet: '' }); self.openDest(e); } else self.flashToast('Opens ' + trip.country + ' eSIM plans'); };
    v.tpAiNote = ola ? 'Built from your interests and saved places, without AI. Ola only steps in when you ask.' : 'Built from your interests and saved places. No AI is used to plan this trip.';
    // Ola (V2 only, explicit tap)
    v.tpOlaAsk = () => { updTrip(t => ops.olaPropose(t), { sheet: 'ola' }); log(self, 'ola_requested', { feature: 'TP-01', kind: 'optimize' }); };
    const O = trip ? trip.ola : null;
    v.tpOlaPending = !!(O && O.status === 'pending'); v.tpOlaNone = !!(O && O.status === 'none');
    v.tpOlaChanges = O && O.changes ? O.changes.map(c => ({ label: c.label, before: c.before, after: c.after, img: src(PLACES[c.pid].img) })) : [];
    v.tpOlaSummary = O && O.changes ? 'Regroups ' + O.changes.length + (O.changes.length === 1 ? ' stop' : ' stops') + ' so each day stays in one part of the city.' : '';
    v.tpOlaAccept = () => { updTrip(t => ops.olaAccept(t, 'me'), (t0x, cur) => ({ sheet: '', undo: { label: 'Ola\u2019s regrouping applied', trip: cur, at: Date.now() } })); self.flashToast('Itinerary updated'); log(self, 'ola_proposal_accepted', { feature: 'TP-01' }); };
    v.tpOlaDismiss = () => { updTrip(t => ops.olaDismiss(t), { sheet: '' }); log(self, 'ola_proposal_rejected', { feature: 'TP-01' }); };

    // ================= MAP =================
    const MM = trip ? MAPMETA[trip.city] : null;
    const zoom = [0.5, 0.75, 1][Math.max(0, Math.min(2, tp.zoom == null ? 0 : tp.zoom))];
    const df = tp.dayFilter || 'all';
    v.tpDayFilters = trip ? [{ key: 'all', label: 'All days', color: '' }].concat(days.map((d, i) => ({ key: d.key, label: 'Day ' + d.n, color: DAYC[i % DAYC.length] }))).concat([{ key: 'saved', label: 'Saved', color: '' }]).map(f => ({ label: f.label, dotOn: !!f.color, dot: 'width:8px;height:8px;border-radius:999px;background:' + (f.color || 'transparent'), go: () => { set(self, { dayFilter: f.key, mapSel: '' }); flow._mapKey = ''; }, style: chip(df === f.key) })) : [];
    const pinsData = [];
    if (trip && MM) {
      days.forEach((d, i) => ((trip.plan || {})[d.key] || []).forEach((e, j) => { const P = PLACES[e.idea.replace(/^i-/, '')]; if (P) pinsData.push({ P, day: i, k: d.key, ord: j, time: e.time }); }));
      unsched.forEach(pid => pinsData.push({ P: PLACES[pid], day: -1, k: '', ord: 0, time: '' }));
    }
    const shown = pinsData.filter(x => df === 'all' ? true : df === 'saved' ? x.day < 0 : x.k === df);
    v.tpMapInner = MM ? 'position:relative;flex-shrink:0;width:' + Math.round(MM.W * zoom) + 'px;height:' + Math.round(MM.H * zoom) + 'px;background:var(--bg-secondary) url("' + src(trip.city + '/map.jpg') + '") 0 0/100% 100% no-repeat;transition:width .3s ease,height .3s ease' : '';
    v.tpPins = shown.map(x => { const xy = mapXY(trip.city, x.P); if (!xy) return null; const on = tp.mapSel === x.P.id; const col = x.day < 0 ? '#6B7280' : DAYC[x.day % DAYC.length]; const sz = on ? 58 : 44;
      return { title: x.P.title, on, label: x.day < 0 ? '' : String(x.ord + 1), labelOn: x.day >= 0, img: src(x.P.img),
        style: 'position:absolute;left:' + Math.round(xy[0] * zoom) + 'px;top:' + Math.round(xy[1] * zoom) + 'px;transform:translate(-50%,-100%);z-index:' + (on ? 5 : 2) + ';border:none;background:none;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;animation:tpPin .45s cubic-bezier(.2,.8,.2,1) both',
        photo: 'width:' + sz + 'px;height:' + sz + 'px;border-radius:14px;object-fit:cover;border:3px solid ' + (on ? col : 'var(--bg-primary)') + ';box-shadow:0 6px 14px rgba(41,43,46,.25);transition:all .2s ease;display:block',
        tail: 'width:10px;height:10px;margin-top:-6px;transform:rotate(45deg);background:' + (on ? col : 'var(--bg-primary)') + ';box-shadow:2px 2px 3px rgba(41,43,46,.12)',
        badge: 'position:absolute;top:-8px;inset-inline-start:-8px;min-width:22px;height:22px;padding:0 5px;border-radius:999px;background:' + col + ';color:#fff;border:2px solid var(--bg-primary);font-family:var(--font-sans);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center',
        pick: () => set(self, { mapSel: on ? '' : x.P.id }) }; }).filter(Boolean);
    // route segments per day (order of visit; straight lines, no distances or times claimed)
    const segs = [];
    if (trip && MM) days.forEach((d, i) => { if (df !== 'all' && df !== d.key) return; const pts = pinsData.filter(x => x.k === d.key).map(x => mapXY(trip.city, x.P)).filter(Boolean); for (let j = 0; j < pts.length - 1; j++) { const a = pts[j], b = pts[j + 1]; const dx = (b[0] - a[0]) * zoom, dy = (b[1] - a[1]) * zoom; segs.push({ style: 'position:absolute;left:' + Math.round(a[0] * zoom) + 'px;top:' + Math.round(a[1] * zoom) + 'px;width:' + Math.round(Math.sqrt(dx * dx + dy * dy)) + 'px;height:0;border-top:3px dashed ' + DAYC[i % DAYC.length] + ';transform-origin:0 0;transform:rotate(' + Math.atan2(dy, dx) + 'rad);opacity:.85;pointer-events:none' }); } });
    v.tpSegs = segs;
    v.tpMapOn = !!MM;
    v.tpZoomIn = () => set(self, { zoom: Math.min(2, (tp.zoom || 0) + 1) }); v.tpZoomOut = () => set(self, { zoom: Math.max(0, (tp.zoom || 0) - 1) });
    const outside = pinsData.filter(x => !mapXY(trip.city, x.P) && (df === 'all' || x.k === df));
    v.tpOutside = outside.map(x => ({ name: x.P.title, sub: x.day >= 0 ? 'Day ' + (x.day + 1) + ' \u00b7 outside this map' : 'Saved \u00b7 outside this map', img: src(x.P.img), open: () => openPlace(x.P.id, 'trip') }));
    v.tpOutsideOn = outside.length > 0;
    const MS = PLACES[tp.mapSel] || null; const msx = MS ? pinsData.find(x => x.P.id === MS.id) : null;
    v.tpMapSelOn = !!MS; v.tpMapSelImg = MS ? src(MS.img) : ''; v.tpMapSelTitle = MS ? MS.title : '';
    v.tpMapSelSub = MS ? (msx && msx.day >= 0 ? 'Day ' + (msx.day + 1) + ' \u00b7 ' + msx.time + ' \u00b7 ' : 'Saved \u00b7 ') + MS.area : '';
    v.tpMapSelOpen = () => MS && openPlace(MS.id, 'trip');
    v.tpMapEmpty = !!MM && !v.tpPins.length;
    if (view === 'trip' && tab === 'map' && MM) { const key = trip.id + ':' + df + ':' + zoom; if (flow._mapKey !== key) { flow._mapKey = key; const pts = shown.map(x => mapXY(trip.city, x.P)).filter(Boolean); window.setTimeout(() => document.querySelectorAll('[data-lab="TP-01-mapwrap"]').forEach(el => { if (!pts.length) return; const xs = pts.map(p => p[0] * zoom), ys = pts.map(p => p[1] * zoom); el.scrollLeft = Math.max(0, (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2 - el.clientWidth / 2); el.scrollTop = Math.max(0, (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2 - el.clientHeight / 2 + 20); }), 80); } } else if (tab !== 'map') flow._mapKey = '';

    // ================= CHAT =================
    const who = id => id === 'me' ? ME : (trav.find(x => x.id === id) || CONTACTS.find(c => c.id === id) || { name: id, initials: '?', color: '#999' });
    const nowT = Date.now();
    const chat = trip ? (trip.chat || []) : [];
    const req = trip ? required(trip) : [];
    v.tpChatEmpty = !!trip && !chat.length;
    v.tpMsgs = chat.map((m, idx) => {
      const prev = chat[idx - 1]; const isMe = m.by === 'me'; const sys = m.kind === 'sys';
      const first = !prev || prev.by !== m.by || prev.kind === 'sys';
      const fresh = !!m.at && nowT - m.at < 5000;
      const w = who(m.by);
      const vm = { sys, notSys: !sys, isMe, text: m.text, hasText: !!m.text && !m.kind, name: w.name, initials: w.initials, showAv: !isMe && !sys && first, avGap: !isMe && !sys && !first, showName: !isMe && !sys && first,
        av: avSt(30, w.color || '#999', 0, 'border:none;font-size:10px'),
        sysIcon: m.icon || 'info', sysStyle: 'align-self:center;display:flex;align-items:center;gap:6px;max-width:92%;padding:6px 12px;border-radius:999px;font-size:var(--text-caption-mobile);font-weight:600;text-align:center;' + (m.tone === 'ok' ? 'background:var(--color-green-100);color:var(--color-green-600)' : 'background:var(--bg-secondary);color:var(--text-secondary)') + ';' + (fresh ? 'animation:tpMsgIn .4s cubic-bezier(.2,.8,.2,1) both' : ''),
        row: 'display:flex;gap:8px;align-items:flex-end;' + (isMe ? 'justify-content:flex-end;' : '') + (first && idx ? 'margin-top:8px;' : '') + (fresh ? 'animation:tpMsgIn .42s cubic-bezier(.2,.8,.2,1) both' : ''),
        col: 'display:flex;flex-direction:column;gap:4px;min-width:0;max-width:' + (m.kind === 'proposal' || m.kind === 'link' ? '88%' : '78%') + ';' + (isMe ? 'align-items:flex-end' : 'align-items:flex-start') + (m.kind === 'proposal' ? ';flex:1' : ''),
        bubble: 'padding:10px 14px;font-size:var(--text-subhead-mobile);line-height:1.42;text-wrap:pretty;color:var(--text-primary);' + (isMe ? 'background:var(--color-magenta-100);border-radius:20px 20px 6px 20px' : 'background:var(--bg-secondary);border-radius:20px 20px 20px 6px'),
        k_link: m.kind === 'link', k_pr: m.kind === 'proposal' };
      if (m.kind === 'link') { const u = m.url || ''; const plat = /tiktok/i.test(u) ? ['TikTok', 'smart_display'] : /instagram/i.test(u) ? ['Instagram', 'photo_camera'] : ['Link', 'language']; let host = ''; try { host = new URL(u).hostname.replace(/^www\./, ''); } catch (e) { host = u; } Object.assign(vm, { linkPlat: plat[0], linkIcon: plat[1], linkHost: host, linkTitle: m.title || 'Shared link', linkOpen: () => self.flashToast('Opens ' + plat[0] + ' (simulated)') }); }
      if (m.kind === 'proposal') {
        const pr = (trip.proposals || []).find(p => p.id === m.pr) || {}; const P = PLACES[pr.pid] || {};
        const st = pr.status; const myVote = (pr.votes || {}).me;
        const voters = req.map(id => ({ id, w: who(id), v: (pr.votes || {})[id] }));
        const reviewOn = tp.review === pr.id;
        const day = k => { const d = days.find(z => z.key === k); return d ? 'Day ' + d.n + (trip.flexible ? '' : ' \u00b7 ' + d.label) : 'Not planned'; };
        Object.assign(vm, { prWho: who(pr.by).name + ' suggested a change', prTitle: (pr.from ? 'Move ' : 'Add ') + P.title + ' to Day ' + String(pr.to || '').slice(1), prImg: src(P.img || ''), prFrom: day(pr.from), prTo: day(pr.to),
          prStatus: st === 'approved' ? 'Approved \u00b7 applied' : st === 'rejected' ? 'Not applied' : 'Pending approval', prStatusStyle: 'display:flex;align-items:center;gap:4px;height:24px;padding:0 10px;border-radius:999px;font-size:var(--text-caption2-mobile);font-weight:700;' + (st === 'approved' ? 'background:var(--color-green-100);color:var(--color-green-600)' : st === 'rejected' ? 'background:var(--bg-secondary);color:var(--text-secondary)' : 'background:var(--color-yellow-200, #FFF0AB);color:var(--color-yellow-700, #835617)'),
          prVoters: voters.map(x => ({ initials: x.w.initials, name: x.id === 'me' ? 'You' : x.w.name, state: x.v === 'agree' ? 'Agreed' : x.v === 'disagree' ? 'Disagreed' : 'Waiting', av: avSt(26, x.w.color, 0, 'border:none;font-size:9px'), icon: x.v === 'agree' ? 'check_circle' : x.v === 'disagree' ? 'cancel' : 'schedule', iconStyle: 'font-size:16px;font-variation-settings:\'FILL\' 1;color:' + (x.v === 'agree' ? 'var(--color-green-500, #1a9c66)' : x.v === 'disagree' ? 'var(--color-magenta-500)' : 'var(--icon-secondary)') })),
          prAgreed: voters.filter(x => x.v === 'agree').length + ' of ' + voters.length + ' agreed',
          prCanVote: st === 'pending' && req.includes('me') && !myVote, prVoted: st === 'pending' && !!myVote,
          prAgree: () => { updTrip(t => ops.vote(t, pr.id, 'me', 'agree')); log(self, 'tp_vote', { v: 'agree' }); scrollBottom(); },
          prDisagree: () => { updTrip(t => ops.vote(t, pr.id, 'me', 'disagree')); log(self, 'tp_vote', { v: 'disagree' }); scrollBottom(); },
          prReview: () => set(self, { review: reviewOn ? '' : pr.id }), prReviewOn: reviewOn, prReviewLabel: reviewOn ? 'Hide change' : 'Review change',
          prSims: st === 'pending' ? voters.filter(x => x.id !== 'me' && !x.v).map(x => ({ label: x.w.name, agree: () => { updTrip(t => ops.vote(t, pr.id, x.id, 'agree')); scrollBottom(); }, disagree: () => { updTrip(t => ops.vote(t, pr.id, x.id, 'disagree')); scrollBottom(); } })) : [],
          prSimsOn: st === 'pending' && voters.some(x => x.id !== 'me' && !x.v),
          prApplied: st === 'approved', prRejected: st === 'rejected', prPendingOn: st === 'pending',
          prSeeTrip: () => { set(self, { tab: 'trip', expanded: Object.assign({}, self.state.tp.expanded, { [pr.to]: true }) }); scrollTop(); }, prSeeMap: () => { set(self, { tab: 'map', dayFilter: pr.to, mapSel: pr.pid }); flow._mapKey = ''; },
          prCard: 'width:100%;display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:22px;background:var(--bg-primary);border:1px solid ' + (st === 'pending' ? 'var(--color-yellow-300, #FFE27A)' : 'var(--border-subtle)') + ';box-shadow:var(--elevation-low, 0 4px 8px rgba(41,43,46,.1))' });
      }
      return vm;
    });
    v.tpChatDraft = tp.chatDraft || ''; v.tpSetChatDraft = e => set(self, { chatDraft: e.target.value });
    v.tpSend = () => { const tx = String(self.state.tp.chatDraft || '').trim(); if (!tx) return; if (/^https?:\/\//i.test(tx)) { updTrip(t => ops.share(t, 'me', tx, ''), { chatDraft: '' }); } else updTrip(t => ops.say(t, 'me', tx), { chatDraft: '' }); scrollBottom(); };
    v.tpChatKey = e => { if (e && e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); v.tpSend(); } };
    v.tpAttach = () => set(self, { sheet: 'attach' });
    v.tpShareLinkOpen = () => set(self, { sheet: 'link', linkUrl: '', linkTitle: '' });
    v.tpLinkUrl = tp.linkUrl || ''; v.tpSetLinkUrl = e => set(self, { linkUrl: e.target.value });
    v.tpLinkTitle = tp.linkTitle || ''; v.tpSetLinkTitle = e => set(self, { linkTitle: e.target.value });
    v.tpLinkSample = () => set(self, { linkUrl: trip && trip.city === 'tokyo' ? 'https://www.tiktok.com/@tokyofoodie/video/7421' : 'https://www.instagram.com/p/travelreel', linkTitle: trip && trip.city === 'tokyo' ? 'Best stalls at Tsukiji' : 'Sunset spot we should see' });
    v.tpLinkOff = !/^https?:\/\/\S+\.\S+/.test(String(tp.linkUrl || '').trim());
    v.tpLinkSend = () => { const u = String(self.state.tp.linkUrl || '').trim(); if (!/^https?:\/\//.test(u)) return; updTrip(t => ops.share(t, 'me', u, String(self.state.tp.linkTitle || '').trim()), { sheet: '', tab: 'chat' }); log(self, 'tp_link_shared', {}); scrollBottom(); };
    v.tpSuggestOpen = () => set(self, { sheet: 'suggest', sel: '', moveKey: 'd1' });
    v.tpSuggestPlaces = trip ? Object.keys(trip.plan || {}).reduce((a, k) => a.concat((trip.plan[k] || []).map(e => e.idea.replace(/^i-/, ''))), []).concat(unsched).filter(pid => PLACES[pid]).map(pid => ({ name: PLACES[pid].title, img: src(PLACES[pid].img), sub: keyOfPid(trip, pid) ? 'Day ' + keyOfPid(trip, pid).slice(1) : 'Saved', pick: () => set(self, { sel: pid }), style: 'display:flex;align-items:center;gap:10px;width:100%;padding:6px;border-radius:14px;cursor:pointer;text-align:start;font-family:var(--font-sans);' + (tp.sel === pid ? 'border:2px solid var(--color-magenta-400);background:var(--color-magenta-100)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary)') })) : [];
    v.tpSuggestSend = () => { const x = self.state.tp; if (!x.sel) return; updTrip(t => ops.suggest(t, 'me', x.sel, x.moveKey || 'd1'), { sheet: '', tab: 'chat', sel: '' }); self.flashToast('Suggestion sent to the group'); scrollBottom(); };
    v.tpSuggestOff = !tp.sel;
    v.tpSoloNote = !!trip && req.length <= 1;
    // invitations
    v.tpTravList = trav.map(x => ({ name: x.id === 'me' ? x.name + ' (you)' : x.name, initials: x.initials, av: avSt(40, x.color, 0, 'border:none;' + (x.status === 'pending' ? 'opacity:.5' : '')), role: x.id === 'me' ? 'Organizer' : x.status === 'pending' ? 'Invitation sent \u00b7 not joined yet' : 'Can chat, suggest and vote', joined: x.status === 'joined', pending: x.status === 'pending', simJoin: () => { updTrip(t => ops.join(t, x.id, x.id === 'ana' ? 'Hi! So excited for this trip.' : 'Count me in.'), { banner: { text: x.name + ' joined your ' + trip.dest + ' trip!', at: Date.now() } }); log(self, 'tp_invite_joined', { who: x.id }); window.clearTimeout(flow._bannerT); flow._bannerT = window.setTimeout(() => set(self, { banner: null }), 3600);
      if (x.id === 'ana' && !(trip.proposals || []).length && trip.status === 'planned') { window.clearTimeout(flow._sugT); flow._sugT = window.setTimeout(() => { const t1 = flow.active(self.state); if (!t1) return; const pid = t1.city === 'tokyo' ? 'p-teamlab' : flow.lastStop(t1); if (!pid) return; const toK = keyOfPid(t1, pid) === 'd1' ? 'd2' : 'd1'; updTrip(t => ops.suggest(t, 'ana', pid, toK, t1.city === 'tokyo' ? 'Can we visit teamLab on Day ' + toK.slice(1) + '?' : 'Could we do ' + PLACES[pid].title + ' on Day ' + toK.slice(1) + '?')); }, 3000); } } }));
    v.tpContacts = CONTACTS.map(c => { const tr = trav.find(x => x.id === c.id); return { name: c.name, sub: c.sub, initials: c.initials, av: avSt(40, c.color, 0, 'border:none'), invited: !!tr, notInvited: !tr, inviteLabel: tr ? (tr.status === 'joined' ? 'Joined' : 'Pending') : 'Invite', invite: () => { updTrip(t => ops.invite(t, c.id)); self.flashToast('Invitation link ready for ' + c.name); log(self, 'tp_invite_sent', { who: c.id }); } }; });
    v.tpInvName = tp.invName || ''; v.tpSetInvName = e => set(self, { invName: e.target.value });
    v.tpInvNameOff = !String(tp.invName || '').trim();
    v.tpInvByName = () => { const nm = String(self.state.tp.invName || '').trim(); if (!nm) return; updTrip(t => ops.invite(t, '', nm), { invName: '' }); self.flashToast('Invitation link ready for ' + nm); };
    v.tpInvLink = trip ? linkId(trip.id) : '';
    v.tpInvLinkOn = trav.some(x => x.status === 'pending');
    v.tpCopyLink = () => { try { navigator.clipboard && navigator.clipboard.writeText('https://' + linkId(trip.id)); } catch (e) {} self.flashToast('Link copied'); };
    v.tpShareInvite = () => self.flashToast('Share sheet opens (simulated)');
    v.tpBannerOn = !!tp.banner; v.tpBannerText = tp.banner ? tp.banner.text : '';

    // ================= SHEETS =================
    v.tpSheetOn = !!tp.sheet;
    ['invite', 'item', 'move', 'add', 'ola', 'attach', 'link', 'suggest'].forEach(k => { v['tpSh_' + k] = tp.sheet === k; });
    v.tpSheetClose = () => set(self, { sheet: '' });
    const SP = PLACES[tp.sel] || null; const sk = SP && trip ? keyOfPid(trip, SP.id) : '';
    v.tpSelName = SP ? SP.title : ''; v.tpSelImg = SP ? src(SP.img) : '';
    v.tpSelMeta = SP ? (sk ? 'Day ' + sk.slice(1) + ' \u00b7 ' + (((trip.plan[sk] || []).find(e => e.idea === 'i-' + SP.id)) || {}).time + ' \u00b7 ' : '') + SP.area : '';
    const selArr = sk ? (trip.plan[sk] || []) : []; const selIdx = SP ? selArr.findIndex(e => e.idea === 'i-' + SP.id) : -1;
    v.tpSelLocked = !!(selIdx >= 0 && selArr[selIdx].locked);
    v.tpItemUpOn = selIdx > 0; v.tpItemDownOn = selIdx >= 0 && selIdx < selArr.length - 1;
    v.tpItemUp = () => SP && updTrip(t => ops.shift(t, SP.id, -1), { sheet: '' }); v.tpItemDown = () => SP && updTrip(t => ops.shift(t, SP.id, 1), { sheet: '' });
    v.tpItemMove = () => set(self, { sheet: 'move', moveKey: sk || 'd1' });
    v.tpItemOpen = () => SP && openPlace(SP.id, 'trip');
    v.tpItemRemove = () => { if (!SP) return; updTrip(t => ops.removeFromDay(t, SP.id), (a, cur) => ({ sheet: '', undo: { label: SP.title + ' removed from Day ' + sk.slice(1), trip: cur, at: Date.now() } })); log(self, 'tp_item_removed', {}); };
    v.tpMoveDays = days.map((d, i) => ({ label: 'Day ' + d.n, sub: trip && trip.flexible ? flow.dayTheme(trip, d.key) : d.label, pick: () => set(self, { moveKey: d.key }), style: 'flex:0 0 auto;min-width:88px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:16px;cursor:pointer;font-family:var(--font-sans);text-align:start;transition:all .18s ease;' + (tp.moveKey === d.key ? 'border:2px solid ' + DAYC[i % DAYC.length] + ';background:var(--bg-secondary)' : 'border:1px solid var(--border-subtle);background:var(--bg-primary)') }));
    v.tpMoveLabel = sk ? 'Move to Day ' + String(tp.moveKey || '').slice(1) : 'Add to Day ' + String(tp.moveKey || '').slice(1);
    v.tpMoveSave = () => { const x = self.state.tp; if (!SP || !x.moveKey) return; updTrip(t => ops.addToDay(t, SP.id, x.moveKey), (a, cur) => ({ sheet: '', expanded: Object.assign({}, x.expanded, { [x.moveKey]: true }), undo: sk ? { label: SP.title + ' moved to Day ' + x.moveKey.slice(1), trip: cur, at: Date.now() } : null })); self.flashToast(SP.title + ' added to Day ' + x.moveKey.slice(1)); log(self, 'tp_item_planned', {}); };
    v.tpGroupNote = req.length > 1 && !!sk;
    const addKey = tp.addKey || 'd1';
    v.tpAddTitle = 'Add to Day ' + addKey.slice(1);
    const addPool = trip ? unsched.concat(ranked(trip.city, tripPrefs, []).map(P => P.id).filter(pid => !keyOfPid(trip, pid) && !unsched.includes(pid))) : [];
    v.tpAddList = addPool.slice(0, 10).map(pid => { const P = PLACES[pid]; return { name: P.title, meta: (unsched.includes(pid) ? 'Saved \u00b7 ' : '') + P.area + ' \u00b7 ' + P.kind, img: src(P.img), add: () => { updTrip(t => ops.addToDay(t, pid, addKey), { sheet: '', expanded: Object.assign({}, tp.expanded, { [addKey]: true }) }); self.flashToast(P.title + ' added to Day ' + addKey.slice(1)); } }; });
    v.tpUndoOn = !!tp.undo; v.tpUndoLabel = tp.undo ? tp.undo.label : '';
    v.tpUndo = () => { const u = self.state.tp.undo; if (!u) return; self.setState(x => ({ tp: Object.assign({}, x.tp, { undo: null, trips: (x.tp.trips || []).map(t => t.id === u.trip.id ? u.trip : t) }) })); self.flashToast('Undone'); log(self, 'action_reversed', { feature: 'TP-01' }); };
    v.tpUndoDismiss = () => set(self, { undo: null });
    if (tp.undo && Date.now() - (tp.undo.at || 0) < 6000) { window.clearTimeout(flow._undoT); flow._undoT = window.setTimeout(() => { if (self.state.tp && self.state.tp.undo && Date.now() - (self.state.tp.undo.at || 0) >= 5900) set(self, { undo: null }); }, 6000); }
    // demo data reset (Lab only, touches tp.* only)
    v.tpResetDemo = () => { set(self, Object.assign(defaults().tp, { open: true, view: 'dest', stepAt: Date.now() })); self.flashToast('Trip Planning demo reset'); };
    return v;
  };
  // Heads Up adapter (read-only): does an active HU alert affect this plan entry?
  function hasHuOn(s, trip, e) {
    const hu = s.hu || {}; if (!hu.optIn) return false;
    if (!((HOLAFLY_LAB.resolve({ state: s }).flags || {}).HU_01)) return false;
    const huF = HOLAFLY_LAB.FLOWS['HU-01'];
    return (hu.alerts || []).some(a => a.status === 'active' && (huF && huF.affectsEntry ? huF.affectsEntry(a, trip, e) : false));
  }
  return flow;
})());
