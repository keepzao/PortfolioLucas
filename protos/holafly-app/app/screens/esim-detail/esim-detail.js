// app/screens/esim-detail/esim-detail.js — instalação e zona da eSIM
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.esimDetail = HF.esimDetail || {};


// ============================================================
//  INSTALACIÓN DESDE EL DETALLE · Figma «[My eSIMs] devices with iOS 17»
//  El detalle elige el método (Automatic · QR code · Manual codes); el
//  proceso nativo de iOS sigue viviendo en la pantalla `esimInstall`.
//  Reglas de negocio (esto es lo que viaja al handoff):
//   · La hoja de tips se abre una sola vez por eSIM, la primera vez que se
//     entra a su detalle. Cerrar y reabrir la app no la vuelve a mostrar.
//   · Un intento = pulsar «Install eSIM» y que la instalación falle. Se
//     cuenta por eSIM y NO se reinicia: al cuarto intento la pantalla se
//     bloquea y se devuelve al usuario a Home.
//   · El QR y los códigos son únicos por eSIM: aquí el código de activación
//     se deriva del ICCID del pedido, así que cada eSIM muestra el suyo.
// ============================================================
HF.esimDetail.ESIM_STEPS = [
    { n: 1, t1: 'Open ', b1: 'Settings > Mobile Service', t2: ' or ', b2: 'Mobile Network', t3: ', or your SIM settings.' },
    { n: 2, t1: 'Tap ', b1: 'Add eSIM', t2: ' or ', b2: 'Add Mobile Plan', t3: '.' },
    { n: 3, t1: 'Select ', b1: 'Scan QR code', t2: ', then tap ', b2: 'Enter details manually', t3: '.' },
    { n: 4, t1: 'Follow the on-screen instructions.', b1: '', t2: '', b2: '', t3: '' },
  ];

HF.esimDetail.ESIM_TIPS = [
    { icon: 'sim_card_download', text: 'Install your eSIM before your trip, and activate data once you arrive.' },
    { icon: 'wifi', text: 'Stay connected to a stable Wi-Fi network during installation and avoid interrupting the process.' },
    { icon: 'data_usage', text: 'Your data activates at your destination. To avoid unwanted usage, keep your eSIM off until you need it.' },
  ];


HF.esimDetail.esimZone = function (self, s, order, flash) {
    const id = order ? order.id : '';
    const pending = !!order && order.estado === 'pendiente-instalacion';
    const installed = s.ezInstalled.indexOf(id) !== -1 || s.ezInstalled.indexOf('*') !== -1;
    const methods = ['auto', 'qr', 'manual'];
    const fails = s.ezFails[id] || s.ezFails['*'] || 0;
    const registerFail = () => self.setState(x => {
      const key = x.ezFails['*'] !== undefined ? '*' : id;
      return { ezFails: { ...x.ezFails, [key]: (x.ezFails[key] || 0) + 1 } };
    });
    const block = () => {
      self.setState({ ezBlocked: true });
      window.setTimeout(() => { self.setState({ ezBlocked: false }); self.goTab('home'); }, 4200);
    };
    return {
      ezPending: pending && !installed && !s.ezLoading && !s.ezBlocked,
      ezRest: !(pending && !installed) && !s.ezLoading && !s.ezBlocked,
      // El aviso de «recién instalada» desaparece en cuanto la eSIM está en uso.
      ezInstalledBanner: pending && installed && !s.ezDaysUsed && !s.ezLoading && !s.ezBlocked,
      // Aviso al tercer fallo (ver comentario en plantilla): el 4º bloquea, así que el 3º avisa.
      ezWarnRetries: fails >= 3 && pending && !installed && !s.ezLoading && !s.ezBlocked,
      ezWarnRetriesTitle: 'Three attempts, no luck',
      ezWarnRetriesText: "If the next one fails we'll pause the install and put you through to support. You can also try another method or ask us now.",
      ezSkeleton: s.ezLoading, ezBlocked: s.ezBlocked,
      ezBody: !s.ezLoading && !s.ezBlocked,
      ezSkeletonRows: [1, 2, 3, 4, 5, 6],
      ezMethods: ['Automatic', 'QR code', 'Manual codes'],
      ezMethodOptions: [{ value: 'auto', label: 'Automatic' }, { value: 'qr', label: 'QR Code' }, { value: 'manual', label: 'Manual Codes' }],
      ezMethod: s.ezMethod,
      // pulsar el chip activo no deselecciona: siempre hay un método elegido
      ezPickMethod: v => self.setState(x => ({ ezMethod: v || x.ezMethod, ezOpen: true })),
      ezPlanLine: order ? self.daysText(order.dias) + ' Unlimited Data' : '',
      ezMethodIndex: Math.max(0, methods.indexOf(s.ezMethod)),
      ezSetMethod: i => self.setState({ ezMethod: methods[i] || 'auto', ezOpen: true }),
      ezOpen: s.ezOpen,
      ezToggle: () => self.setState(x => ({ ezOpen: !x.ezOpen })),
      ezMethodTitle: { auto: 'Install automatically', qr: 'Install with QR code', manual: 'Install with manual codes' }[s.ezMethod] || '',
      ezAuto: s.ezMethod === 'auto', ezQr: s.ezMethod === 'qr', ezManual: s.ezMethod === 'manual',
      // El QR es único por eSIM y usuario; en el prototipo es el PNG del Figma (sólo apariencia).
      ezSteps: self.ESIM_STEPS, ezTips: self.ESIM_TIPS,
      ezCodes: [
        { label: 'SM-DP+ Address', value: 'h3a.prod.ondemandconnectivity.com', aria: 'Copy SM-DP+ address', copy: () => flash('Code copied!') },
        { label: 'Activation code', value: self.activationCode(order ? order.iccid : ''), aria: 'Copy activation code', copy: () => flash('Code copied!') },
      ],
      ezSaveQr: () => flash('QR saved to Photos'),
      ezInstall: () => {
        if (fails >= 3) { block(); return; }
        self.setState({ installMethod: 'choose', iosStage: 'ready' });
        self.go('esimInstall');
      },
      // Reintentar desde el error del sistema: eso es lo que cuenta como intento fallido.
      ezRetry: () => { registerFail(); self.setState({ installMethod: 'choose', iosStage: null }); self.back(); },
      ezGoHome: () => { self.setState({ ezBlocked: false }); self.goTab('home'); },
      ezBlockedBody: "We've tried four times and the device still can't add the plan. Your eSIM is safe in your purchases — our support team can install it with you.",
      ezRedirectNote: 'Taking you back to Home…',
      ezGuides: () => self.openLink('installTips'),
    };
  };
