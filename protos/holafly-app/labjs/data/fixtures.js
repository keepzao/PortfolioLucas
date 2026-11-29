// lab/data/fixtures.js — tudo sintético e determinista. Nada vem de serviços reais.
// 03-set: cenário base = Brasil / Rio de Janeiro (compra Holafly feita, usuário ainda na origem).
window.HOLAFLY_LAB_FIXTURES = window.HOLAFLY_LAB_FIXTURES || {
  traveller: { name: 'Lucas Martinez', firstName: 'Lucas', passport: '598114732', nationality: 'Spain' },
  trip: {
    id: 'TRIP-BR-01', destination: 'Brazil', city: 'Rio de Janeiro', country: 'Brazil', cc: 'BR',
    start: '2026-09-12', end: '2026-09-21', flight: 'AF443', oneWay: false,
  },
  trip2: {
    id: 'TRIP-PT-01', destination: 'Portugal', city: 'Lisbon', country: 'Portugal', cc: 'PT',
    start: '2026-10-03', end: '2026-10-10', flight: 'BA247', oneWay: false,
  },
  stay: { hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro 22021-001', checkin: '2026-09-12', mapsQuery: 'Arena Copacabana Hotel Rio de Janeiro' },
  // OP-01 v3.1 · reserva simulada que a «leitura de PDF» devolve (nunca inventada fora deste fixture)
  booking: { file: 'booking-brazil.pdf', fileMeta: '2 pages · 184 KB', hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', checkout: '2026-09-21', ref: 'HB-48213', phone: '+55 21 2121-2100' },
  bookingByCc: {
    BR: { file: 'booking-brazil.pdf', fileMeta: '2 pages · 184 KB', hotel: 'Arena Copacabana Hotel', address: 'Av. Atlântica 2064, Copacabana, Rio de Janeiro', checkin: '2026-09-12', checkout: '2026-09-21', ref: 'HB-48213', phone: '+55 21 2121-2100' },
    PT: { file: 'booking-lisbon.pdf', fileMeta: '1 page · 96 KB', hotel: 'Hotel Baixa Lisboa', address: 'Rua Augusta 118, 1100-053 Lisboa', checkin: '2026-10-03', checkout: '2026-10-10', ref: 'HB-51920', phone: '+351 21 340 0100' },
  },
  insuranceDoc: { provider: 'AXA Travel', policy: '•••• 8421', until: 'Sep 22' },
  boardingPass: { airline: 'Air France', route: 'CDG → GIG', flight: 'AF443', seat: '14A', when: 'Sep 12 · 17:45' },
  safety: { emergency: '190 (police) · 192 (ambulance)', embassy: 'U.S. Consulate General, Rio de Janeiro · +55 21 3823-2000', note: 'Save these before you land: they work without data.' },
  safetyByCc: {
    BR: { emergency: '190 (police) · 192 (ambulance)', embassy: 'U.S. Consulate General, Rio de Janeiro · +55 21 3823-2000', note: 'Save these before you land: they work without data.' },
    PT: { emergency: '112 (all emergencies)', embassy: 'U.S. Embassy, Lisbon · +351 21 727 3300', note: 'Save these before you land: they work without data.' },
  },
  essentials: [
    { icon: 'hotel', label: 'Your stay', detail: 'Arena Copacabana Hotel — address & check-in' },
    { icon: 'description', label: 'Documents', detail: 'Passport copy, insurance, e-Visa' },
    { icon: 'emergency', label: 'Local emergency numbers', detail: '190 police · 192 ambulance' },
    { icon: 'sim_card', label: 'Holafly recovery', detail: 'Reinstall steps + support access, offline' },
  ],
  recovery: [
    { n: 1, text: 'Turn airplane mode on and off — this forces the network to reconnect.' },
    { n: 2, text: 'Check that data roaming is ON for your Holafly eSIM.' },
    { n: 3, text: 'Select the local network manually in Settings if it does not reconnect.' },
  ],
  arrival: { airport: 'Rio de Janeiro–Galeão (GIG)', terminal: 'Terminal 2', time: '17:45', flight: 'AF443' },
  // Requisitos por destino (simulados, IATA Timatic). kind 'action' = tarefa no app;
  // docKey = cumpre-se adicionando o documento correspondente. Nada vem pré-completo.
  entryRequirementsByCc: {
    BR: [
      { id: 'entry-card', kind: 'action', label: 'Brazil e-Visa', detail: 'Required for US passport holders — submit on the official e-Visa portal', icon: 'badge' },
      { id: 'passport', docKey: 'passport', label: 'Passport validity', detail: 'Valid for your full stay — keep a copy with your trip', icon: 'menu_book' },
      { id: 'insurance', docKey: 'insurance', label: 'Travel insurance', detail: 'Recommended — carriers may ask on check-in', icon: 'verified_user' },
    ],
    PT: [
      { id: 'passport', docKey: 'passport', label: 'Passport or EU ID', detail: 'Valid for the length of your stay', icon: 'menu_book' },
      { id: 'insurance', docKey: 'insurance', label: 'Travel insurance', detail: 'Recommended — EHIC not valid for non-EU visitors', icon: 'verified_user' },
    ],
  },
  entryReqSource: 'IATA Timatic (simulated)',
  healthByCc: {
    BR: [
      { docKey: 'vaccination', label: 'Vaccination certificate', detail: 'Not required for entry — yellow fever advised for some regions', icon: 'vaccines' },
      { docKey: 'health', label: 'Travel health card', detail: 'Optional — speeds up care if you need a clinic', icon: 'health_and_safety' },
    ],
  },
};
