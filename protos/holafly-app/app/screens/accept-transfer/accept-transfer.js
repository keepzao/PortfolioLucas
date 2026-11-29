// app/screens/accept-transfer/accept-transfer.js
// M02 · pantalla del RECEPTOR de una transferencia (feature M02-transfer-receiver).
// Los tres flujos del feature son la misma pantalla con tres arranques; lo que los
// distingue son dos datos del escenario, no tres pantallas:
//   · atHasAccount     → hay que crear cuenta antes de aceptar (first open)
//   · atEsimInstalled  → al aceptar hace falta instalar la eSIM o no
// Reglas de negocio (esto es lo que viaja al handoff):
//   · El trip aceptado se suma a «My eSIM» (nunca llega como eSIM suelta).
//   · FIRST OPEN (03-sep, flujo de Agustina): el enlace se valida antes de pintar
//     nada («We are validating your information»); si ha caducado, la pantalla es
//     «This link expired» y la única salida es explorar destinos. Con el enlace
//     vivo se pide el alta completa —nombre, apellido, email, país de residencia y
//     el consentimiento de T&C, que es el único obligatorio— y el alta se confirma
//     en un diálogo antes de aceptar la eSIM. Al aceptar se aterriza en Purchases
//     con el aviso de que queda instalarla: el usuario nuevo NO ve pantalla de
//     éxito, ve su compra.
//   · Rechazar es una salida de primera clase y SIEMPRE se confirma en diálogo (una
//     transferencia rechazada vuelve a quien la envió: no se deshace).
//   · Sin conexión no se acepta ni se rechaza: toast de error, estado intacto.
window.HF = window.HF || {};
HF.acceptTransfer = HF.acceptTransfer || {};

// Países destacados del selector de residencia (literal del Figma).
HF.acceptTransfer.POPULAR = ['USA', 'Canada', 'Türkiye', 'Colombia', 'France', 'Mexico'];

HF.acceptTransfer.zone = function (self, s, flash) {
  const dest = s.atDest || 'Japan';
  const days = s.atDays || 5;
  const from = s.atFrom || 'peter@holafly.com';
  const fromName = s.atFromName || from;
  const entry = self.destByName(dest) || { name: dest, flag: '', isCountry: true, isRegion: false, region: '' };
  const hasAccount = s.atHasAccount !== false;
  const installed = !!s.atEsimInstalled;
  const step = s.atStep || (hasAccount ? 'invite' : 'validating');
  const emailOk = e => /\S+@\S+\.\S+/.test(e || '');
  const offline = () => {
    if (!s.offline) return false;
    flash('Something went wrong. Please, check your connection and try again.', 'error');
    return true;
  };
  // Aceptar = el trip entra en la eSIM reutilizable del receptor como un trip más.
  const accept = extra => {
    const recv = {
      id: '#RECV' + dest.replace(/\W/g, '').slice(0, 6).toUpperCase(),
      destino: dest, dias: days, esims: 1, fecha: '2026-09-03',
      estado: 'pendiente-instalacion', reusable: true,
      // Un trip RECIBIDO no se vuelve a transferir: la cadena de transferencias acaba aquí.
      recibido: true,
      iccid: '8935333070000000009',
      subtotal: 0, descuento: 0, impuestos: 0, total: 0, divisa: 'EUR',
    };
    self.setState(x => ({
      atStep: 'done', atConfirm: '', anon: false,
      orders: (x.orders || []).some(o => o.id === recv.id) ? x.orders : (x.orders || []).concat([recv]),
      ...(extra || {}),
    }));
  };
  // Alta + aceptación del usuario nuevo: aterriza en Purchases, no en una pantalla de éxito.
  const createAndAccept = () => {
    if (offline()) return;
    accept();
    self.goTab('purchases');
    flash('You accepted a Holafly eSIM. Install it now to get connected.', 'success');
  };
  // Usuario que YA tiene cuenta y eSIM: mismo cierre —el resultado de aceptar es su compra—.
  // Con la eSIM instalada no queda nada por hacer; pendiente, el aviso lo dice.
  const acceptAsUser = () => {
    if (offline()) return;
    accept();
    self.goTab('purchases');
    flash(installed
      ? 'Trip accepted! It has been added to your account.'
      : 'Trip accepted! Install your eSIM to get connected.', 'success');
  };
  // La validación del enlace es una espera real del flujo, no un adorno: mientras dura no hay
  // pantalla que tocar. Un solo temporizador por visita (el guard evita relanzarlo en cada render).
  if (step === 'validating' && !self._atValidating) {
    self._atValidating = true;
    window.setTimeout(() => { self._atValidating = false; if (self.state.atStep === 'validating') self.setState({ atStep: 'account' }); }, 1800);
  }
  const paises = (self.data() || {}).paises || [];
  const cq = (s.atCountrySearch || '').toLowerCase();
  const countryRow = name => ({
    name,
    flag: self.flag(((paises.find(p => p[0] === name) || [])[1]) || 'US'),
    pick: () => self.setState({ atCountry: name, atCountrySheet: false, atCountrySearch: '' }),
  });
  return {
    isAcceptTransfer: s.screen === 'acceptTransfer',
    at: {
      // ---- datos del trip que llega ----
      from, fromName, dest, days,
      sub: self.daysText(days) + ' · Unlimited Data',
      src: entry.flag, isCountry: entry.isCountry, isRegion: entry.isRegion, region: entry.region,
      // ---- cabecera y titular, por paso (referencia 03-sep) ----
      headerTitle: step === 'account' ? 'Create account' : '',
      heading: step === 'invite' ? 'Hey traveler!'
        : step === 'account' ? "You're one step away from your eSIM!"
        : (step === 'declined' ? 'Transfer declined'
        : (step === 'expired' ? 'This link expired'
        : (step === 'validating' ? 'We are validating your information' : ''))),
      headingBody: step === 'invite' ? 'Accept the trip transfer to add it to your account and start using the data.'
        : step === 'declined' ? "We'll notify your contact that the transfer was declined."
        : (step === 'expired' ? "We'll notify your contact that the transfer was expired and they can try again."
        : (step === 'validating' ? 'This will take a moment…' : '')),
      // Rechazado y caducado apagan la bandera del trip: ya no es de quien mira la pantalla.
      flagFilter: (step === 'declined' || step === 'expired') ? 'grayscale(1)' : 'none',
      // ---- pasos ----
      validating: step === 'validating',
      expired: step === 'expired',
      invite: step === 'invite',
      account: step === 'account',
      declined: step === 'declined',
      // ---- invitación (sólo los flujos con cuenta) ----
      body: installed
        ? 'It will be added to your eSIM, so there is nothing to install. Your data starts when you land.'
        : 'It will be added to your eSIM. You only need to install that eSIM once, before you travel.',
      accept: acceptAsUser,
      askAccept: () => { if (!offline()) self.setState({ atConfirm: 'accept' }); },
      // Lo que hay que saber ANTES de aceptar (referencia 03-sep): no son ventajas de marketing,
      // son las tres cosas que cambian el comportamiento del usuario al recibir un trip.
      keepInMind: [
        { icon: 'flight_land', title: 'Connect upon arrival', text: 'Your data activates at your destination.' },
        { icon: 'sim_card', title: "Don't delete your eSIM", text: 'Keep it installed. You can add trips or monthly plans on the same eSIM.' },
        { icon: 'data_usage', title: '1GB of backup data every month', text: "We've got you covered when your trip ends, stay connected at airports or if plans change." },
      ],
      // ---- alta del usuario nuevo ----
      name: s.atName || '', lastName: s.atLastName || '',
      email: s.atEmailFixed || s.atEmail || '', country: s.atCountry || '',
      countryLabel: s.atCountry || 'Country of residence',
      countryChosen: !!s.atCountry, countryEmpty: !s.atCountry,
      showPopular: !cq,
      // La tarjeta del trip acompaña TODOS los pasos: nunca hay que recordar qué se decide.
      showTripCard: true,
      setName: v => self.setState({ atName: typeof v === 'string' ? v : ((v && v.target && v.target.value) || '') }),
      setLastName: v => self.setState({ atLastName: typeof v === 'string' ? v : ((v && v.target && v.target.value) || '') }),
      setEmail: v => self.setState({ atEmail: typeof v === 'string' ? v : ((v && v.target && v.target.value) || '') }),
      optIn: !!s.atOptIn, terms: !!s.atTerms,
      toggleOptIn: () => self.setState(x => ({ atOptIn: !x.atOptIn })),
      toggleTerms: () => self.setState(x => ({ atTerms: !x.atTerms })),
      // Los datos de contacto y el país son necesarios; las comunicaciones comerciales, no.
      continueDisabled: !(s.atName && s.atLastName && s.atCountry && s.atTerms),
      askCreate: () => { if (!offline()) self.setState({ atConfirm: 'create' }); },
      // ---- selector de país de residencia ----
      countrySheet: !!s.atCountrySheet,
      openCountries: () => self.setState({ atCountrySheet: true, atCountrySearch: '' }),
      closeCountries: () => self.setState({ atCountrySheet: false }),
      countrySearch: s.atCountrySearch || '',
      setCountrySearch: v => self.setState({ atCountrySearch: typeof v === 'string' ? v : ((v && v.target && v.target.value) || '') }),
      searching: !!cq,
      popular: HF.acceptTransfer.POPULAR.map(countryRow),
      countryList: paises
        .filter(p => !cq || p[0].toLowerCase().indexOf(cq) !== -1)
        .slice(0, 60)
        .map(p => countryRow(p[0])),
      // ---- diálogos: crear cuenta y rechazar ----
      confirmAccept: s.atConfirm === 'accept',
      acceptDialogBody: "You're almost ready! Accept this transfer to add your new " + dest + ' trip to your account.',
      confirmCreate: s.atConfirm === 'create',
      confirmDecline: s.atConfirm === 'decline',
      createAndAccept,
      // Frase completa desde aquí: un hueco dentro del texto lo partiría en tres líneas.
      createDialogBody: 'You\'re almost ready! Create your Holafly account to receive the ' + dest + ' eSIM your contact sent you.',
      closeConfirm: () => self.setState({ atConfirm: '' }),
      askDecline: () => { if (!offline()) self.setState({ atConfirm: 'decline' }); },
      decline: () => self.setState({ atStep: 'declined', atConfirm: '' }),
      // ---- rechazado y enlace caducado: la salida es la tienda, no la app vacía ----
      declinedBody: "We'll notify your contact that the transfer was declined.",
      expiredBody: "We'll notify your contact that the transfer was expired and they can try again.",
      explore: () => self.goTab('home'),
      home: () => self.goTab('home'),
    },
  };
};
