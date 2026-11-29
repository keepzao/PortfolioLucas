// lab/data/flight-adapter.js — adaptador de voos independente de provedor.
// A UI NUNCA fala com um provedor: consome este modelo normalizado.
// 28-ago: LIVE por API pública SEM credencial (adsbdb.com, rota por callsign) direto do
// cliente — pedido de Design («conectar com voos reais»). Provedores COM credencial
// (formato AeroDataBox) seguem só via proxy seguro server-side; credenciais jamais no
// cliente. Fixtures determinísticos continuam a valer primeiro (goldens dos cenários) e
// são o fallback quando a API falha. Nunca rotular «Google Flights».
if (!window.HOLAFLY_FLIGHTS) window.HOLAFLY_FLIGHTS = (function () {
  const AIRLINES = { JL: 'Japan Airlines', LA: 'LATAM Airlines', BA: 'British Airways', AF: 'Air France', AA: 'American Airlines' };
  const fx = (num, al, dep, arr, dur) => ({
    flightNumber: num, airlineCode: num.slice(0, 2), airlineName: al,
    departure: dep, arrival: arr, duration: dur, status: 'scheduled', source: 'simulated',
  });
  const FIXTURES = {
    JL52: [fx('JL52', 'Japan Airlines',
      { airportCode: 'JFK', airportName: 'John F. Kennedy Intl', city: 'New York', country: 'United States', scheduledTime: '13:45', terminal: '1', dayOffset: 0 },
      { airportCode: 'HND', airportName: 'Tokyo Haneda', city: 'Tokyo', country: 'Japan', scheduledTime: '16:55', terminal: '3', dayOffset: 1 }, '14h 10m')],
    LA8084: [fx('LA8084', 'LATAM Airlines',
      { airportCode: 'MAD', airportName: 'Adolfo Suárez Madrid–Barajas', city: 'Madrid', country: 'Spain', scheduledTime: '11:55', terminal: '4S', dayOffset: 0 },
      { airportCode: 'SCL', airportName: 'Arturo Merino Benítez Intl', city: 'Santiago', country: 'Chile', scheduledTime: '19:10', terminal: 'Intl', dayOffset: 0 }, '13h 15m')],
    BA247: [fx('BA247', 'British Airways',
      { airportCode: 'LHR', airportName: 'London Heathrow', city: 'London', country: 'United Kingdom', scheduledTime: '13:05', terminal: '5', dayOffset: 0 },
      { airportCode: 'GRU', airportName: 'São Paulo–Guarulhos', city: 'São Paulo', country: 'Brazil', scheduledTime: '20:25', terminal: '3', dayOffset: 0 }, '11h 20m')],
    AF443: [fx('AF443', 'Air France',
      { airportCode: 'CDG', airportName: 'Paris Charles de Gaulle', city: 'Paris', country: 'France', scheduledTime: '10:30', terminal: '2E', dayOffset: 0 },
      { airportCode: 'GIG', airportName: 'Rio de Janeiro–Galeão', city: 'Rio de Janeiro', country: 'Brazil', scheduledTime: '17:45', terminal: '2', dayOffset: 0 }, '11h 15m')],
    AA950: [
      fx('AA950', 'American Airlines',
        { airportCode: 'MIA', airportName: 'Miami Intl', city: 'Miami', country: 'United States', scheduledTime: '08:59', terminal: 'N', dayOffset: 0 },
        { airportCode: 'PTY', airportName: 'Tocumen Intl', city: 'Panama City', country: 'Panama', scheduledTime: '11:57', terminal: '1', dayOffset: 0 }, '2h 58m'),
      fx('AA950', 'American Airlines',
        { airportCode: 'PTY', airportName: 'Tocumen Intl', city: 'Panama City', country: 'Panama', scheduledTime: '13:20', terminal: '1', dayOffset: 0 },
        { airportCode: 'MIA', airportName: 'Miami Intl', city: 'Miami', country: 'United States', scheduledTime: '17:05', terminal: 'N', dayOffset: 0 }, '2h 45m'),
    ],
  };
  const A = { MODE: 'LIVE+SIM', FIXTURES };
  A.normalize = function (raw) {
    const n = String(raw || '').toUpperCase().replace(/\s+/g, '');
    return /^[A-Z]{2}[0-9]{1,4}$/.test(n) ? n : '';
  };
  A.airlineOf = n => AIRLINES[String(n).slice(0, 2)] || 'Unknown airline';
  A.sourceLabel = () => A.MODE === 'LIVE+SIM' ? 'live route lookup (adsbdb.com) · simulated fixtures as fallback' : 'Simulated flight data (deterministic fixtures)';
  // Rota real por callsign (adsbdb.com, keyless). Sem horários programados: a data vem
  // do formulário; duration fica vazia e a UI degrada com elegância.
  A.live = function (n) {
    const ctl = ('AbortController' in window) ? new AbortController() : null;
    const timer = ctl ? window.setTimeout(() => ctl.abort(), 6000) : null;
    return window.fetch('https://api.adsbdb.com/v0/callsign/' + encodeURIComponent(n), ctl ? { signal: ctl.signal } : undefined)
      .then(r => { if (timer) window.clearTimeout(timer); if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(j => {
        const fr = j && j.response && j.response.flightroute;
        if (!fr || !fr.origin || !fr.destination) return null;
        const port = p => ({ airportCode: p.iata_code || p.icao_code || '—', airportName: p.name || '', city: p.municipality || '', country: p.country_name || '', scheduledTime: '', terminal: '', dayOffset: 0 });
        return [{
          flightNumber: n, airlineCode: n.slice(0, 2),
          airlineName: (fr.airline && fr.airline.name) || A.airlineOf(n),
          departure: port(fr.origin), arrival: port(fr.destination),
          duration: '', status: 'scheduled', source: 'live',
        }];
      })
      .catch(() => { if (timer) window.clearTimeout(timer); return null; });
  };
  // Determinista primeiro: …99 → not-found · …00 → falha de sistema · fixture → found/multi
  // (os goldens dos cenários não dependem da rede). Sem fixture → rota real via A.live;
  // se a API falhar ou não conhecer o callsign → not-found.
  A.find = function (qry) {
    const n = A.normalize(qry.flightNumber);
    return new Promise((resolve, reject) => {
      window.setTimeout(() => {
        if (!n) return resolve({ status: 'invalid', results: [] });
        if (/00$/.test(n)) return reject(new Error('system'));
        if (/99$/.test(n)) return resolve({ status: 'not-found', results: [] });
        const hits = FIXTURES[n];
        if (hits) return resolve({ status: hits.length > 1 ? 'multi' : 'found', results: hits });
        A.live(n).then(live => {
          if (live && live.length) resolve({ status: 'found', results: live });
          else resolve({ status: 'not-found', results: [] });
        });
      }, 900);
    });
  };
  return A;
})();
