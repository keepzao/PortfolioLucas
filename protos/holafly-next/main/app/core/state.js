// app/core/state.js — mutações simples de estado
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.state = HF.state || {};


HF.state.flashToast = function (self, msg, tone) {
    self.setState({ toast: { msg, tone: tone || 'success' } });
    window.setTimeout(() => self.setState({ toast: null }), 2600);
  };

HF.state.setGf = function (self, k, v) { self.setState(x => ({ gf: { ...x.gf, [k]: typeof v === 'string' ? v : '' } })); };

// Un solo campo tocado ya ensucia el formulario: es lo que habilita «Save changes».
HF.state.setPi = function (self, campo, valor) { self.setState(s => ({ pi: { ...(s.pi || {}), [campo]: valor } })); };

// --- Etapa del flujo (`stage`) · Paso 1 del plan de flujos completos (A2: una por flujo) ---
// `stage` es un mapa flujo → etapa ({ transfer: 'h24', cancel: 'review' }). NO es una pantalla
// ni un usuario: es la POSICIÓN dentro de un flujo (el disparador que la mueve puede ser un
// toque, un evento del backend o el tiempo). Por flujo, para que dos flujos que conviven en una
// misma pantalla (Purchases: transferencia + cancelación) no se pisen. Vacío = ningún flujo
// fuerza etapa, así que los escenarios actuales se comportan exactamente igual que hoy.
HF.state.stageOf = function (self, flow, fallback) {
    const m = (self.state && self.state.stage) || {};
    return (flow in m) ? m[flow] : (fallback === undefined ? null : fallback);
  };
HF.state.setStage = function (self, flow, value) {
    self.setState(s => {
      const next = { ...s, stage: { ...(s.stage || {}), [flow]: value } };
      // E1: mover la etapa reaplica el mapa sobre el estado, así el fotograma cambia con ella.
      HF.flowmaps.applyStages(self, next);
      return next;
    });
  };


HF.state.BASE_STATE = {
    screen: 'home', tab: 'home', stack: [],
    dest: null, esims: 1, extras: [],
    // Pedidos creados por el usuario en esta sesión. Se ponen DELANTE de los del
    // fixture: lo que compras es lo que ves en Purchases, historial, recibo y detalle.
    orders: [],
    // Resultado del pago que simula el controlador: 'success' o una clave de pago.errores
    payOutcome: 'success',
    calStart: null, calEnd: null, calMonthISO: '2026-07-01',
    // Rango BORRADOR de la hoja de calendario. null = la hoja no ha tocado nada y
    // muestra el rango confirmado. reglas.rangoSeAplicaAlConfirmar: la pantalla de
    // detrás no se recalcula hasta «Apply»; la X y el scrim descartan el borrador.
    calDraft: null,
    showCalendar: false, showTips: false, useCoins: false,
    // hoja de compartir del SISTEMA (iOS) para el código de referidos
    shareSheet: false,
    // Personal information: valores locales del formulario. null = sin tocar, se lee del fixture.
    pi: null,
    showCurrency: false, curTab: 'popular', currency: '', compatDismissed: false, showAlwaysOn: false, showAoCountries: false, showCoverageCountries: false, showDoctor: false, doctorPresc: false, doctorSvc: 'gp', doctorLang: '', doctorLoc: '', doctorTerms: false, doctorFaqFilter: 'All', aoCountrySearch: '', benefit: null,
    showCashback: false, faqFilter: 'All', faqOpen: [], tip: null,
    discountApplied: false, discountCode: '', showDisc: false,
    q: '', filter: 'all', historyFilter: 'all', countryTab: 'details',
    webTitle: '', webUrl: '', supportEmpty: false, agree: false, subscribe: true,
    planBilling: 'monthly', planIndex: 0,
    // --- Holafly Plans (Figma «[App] [PLANS]») ---
    planYearly: false, planStep: 'reasons', planReason: null, planCancelled: false,
    /* Plan TERMINADO: la cancelación siguió su curso y se pasó la fecha de fin. No es un
     * matiz de `planCancelled` (ahí el plan sigue vivo hasta la fecha): aquí los datos, el
     * número y las herramientas ya NO funcionan. No es reversible en sitio — se compra otro. */
    planEnded: false,
    planEmptyState: false, planPhoneSet: false, planEsimInstalled: false,
    planDiscCode: '', planDiscPct: 0, planDiscError: false,
    // Datos de facturación del pago del plan (producción los pide en la propia pantalla)
    payFirst: '', payLast: '', payNews: false, payAddr: '', payCity: '', payZip: '', payTel: '', payTried: false, payEmail: '', payEmailConfirm: '',
    // Número local del plan: país e canal de SMS empiezan VACÍOS (se eligen en hojas)
    planPhoneCountry: null, planSmsChannel: null, phoneActError: false, genInfoOpen: false,
    phoneDraft: '', phoneConsent: false, smsChannel: 'push',
    showRetention: false, cancelFailed: false,
    // instalación de la eSIM: 'choose' | 'qr' | 'manual' | 'done' | 'error'
    // + iosStage: null | 'ready' | 'activating' | 'installed'  (hoja del sistema)
    installMethod: 'choose', iosStage: null,
    // elección de método en el detalle de la eSIM (Figma «[My eSIMs] devices with iOS 17»)
    // ezMethod: 'auto' | 'qr' | 'manual' · ezFails/ezInstalled se indexan por id de pedido ('*' = cualquiera)
    ezMethod: 'auto', ezOpen: true, ezLoading: false, ezBlocked: false,
    ezFails: {}, ezInstalled: [], tipsSeen: [],
    // checkout / pago
    guest: false, showPayMethods: false, payMethodId: 'apple', payErrorCase: 'tarjeta-rechazada',
    // --- sesión (capturas 29-jul: Home/Purchases/HolaCoins/Profile sin sesión, login por
    //     email + OTP de 5 dígitos, y Apple/Google con la hoja del sistema) ---
    anon: false, authEmail: '', otp: '', otpTimer: 120, googleSheet: false, showLogout: false,
    // formulario de invitado en checkout (antes era de sólo lectura con noop)
    gf: {},
    // idioma: la app lo cambia en su propia pantalla, la moneda en la hoja compartida
    lang: 'English', langTab: 'popular',
    // order summary: descarga de recibo y solicitud de factura. En Producción cancelar un
    // pedido NO se hace en la app (se entrega a soporte); desde M03 sí, y su estado es `cxl`.
    receiptBusy: false, inv: {}, invoiceSent: false,
    // M03 · Cancelación de pedido y reembolso. `cxl` es el REGISTRO POR PEDIDO
    // (id → { status:'cancelled'|'error', refund:'none'|'pending'|'done', reason, method,
    // on }) y es la única verdad de los seis estados del pedido; '*' aplica al pedido abierto,
    // sea cual sea (lo usan los escenarios). El resto es el flujo en curso, que no toca el
    // pedido hasta confirmar: paso, motivo, texto de «Other», método y espera del envío.
    cxl: {}, cxlStep: 'reasons', cxlReason: null, cxlOther: '', cxlOtherError: false,
    cxlMethod: 'money', cxlBusy: false, cxlSheet: false, cxlAbout: false, cxlOutcome: 'success',
    // eSIM en uso: días consumidos del viaje (0 = no está en uso)
    ezDaysUsed: 0,
    // M02 · Update payment methods. `pmCards` es la ÚNICA verdad de las tarjetas guardadas
    // (null = se lee el fixture `pago.tarjetas`; array = lo que el usuario ha cambiado), con
    // UNA marcada `def: true`. El resto es flujo, no dato: `pmSel` es el borrador del radio
    // (lo confirma «Save changes»), `pmRemove`/`pmSwitchTo` la hoja de borrado y su sustituta,
    // `pmAdding` la hoja NATIVA del proveedor, `pmEdit` el formulario de edición (sin PAN),
    // `pmError` el resultado del gateway ('remove'|'update'|'add') y `pmOutcome` lo que
    // simula el controlador ('success' | 'error').
    pmCards: null, pmSel: null, pmBusy: false, pmOutcome: 'success',
    pmRemove: null, pmSwitchTo: null, pmAdding: false,
    pmEdit: null, pmDiscard: false, pmTried: false,
    pmError: '', pmErrorLast4: '',
    // M02 · AirHelp (add-on del pedido). `ahTab` es la pestaña de Purchases ('esim' |
    // 'plans' | 'extras'), `ahOpen` el id del pedido cuyo add-on está abierto en el detalle y
    // `ahSheet` la hoja informativa del checkout (que NO añade nada: ver no es comprar).
    // La elección de compra NO vive aquí: vive en `extras`, que es el carrito.
    ahTab: 'esim', ahOpen: null, ahSheet: false, ahQty: 1,
    // M02 · Reusable eSIM: estado de la eSIM reutilizable (agrupa varios trips en Purchases)
    //  reInstalled = la eSIM está instalada · reActive = índice del trip en uso (-1 = ninguno)
    //  reDaysUsed  = días consumidos del trip activo
    reInstalled: false, reActive: -1, reDaysUsed: 0,
    //  reTripDays = días consumidos POR VIAJE (id → días). Es la fuente fina: el par
    //  reActive/reDaysUsed sigue valiendo como atajo para el viaje que gobierna un flujo, pero
    //  con varios viajes en la eSIM los días son de CADA viaje, no de la eSIM (18-sep).
    reTripDays: {},
    //  reSpent = el viaje ACTIVO se agotó (sus días se acabaron). Flujo `trip`, etapa `spent`:
    //  con él el viaje sale de «My eSIM» (como el plan terminado), queda «Expired» en el
    //  historial y lo único que queda consumiéndose es Always On — que es permanente en una
    //  eSIM instalada, no un sustituto que ocupe el hueco (14-sep).
    reSpent: false,
    // M02 · Transfer eSIM (parte 2): hoja abierta ('email' | 'confirm' | ''), trip elegido,
    //  email escrito y los ids de trips ya en «Processing transfer».
    reXferStep: '', reXferIdx: -1, reXferEmail: '', reProcessing: [],
    // M02 · Home (SB-12000): sincronización del módulo «My eSIM». `rhSync` pinta el skeleton,
    // `rhFailed` deja el último dato cacheado con el aviso de reintento. No borran nada.
    rhSync: false, rhFailed: false,
    // hoja de países: qué campo la abrió ('' = cerrada) y qué país está elegido
    countryPicker: '', pais: '',
    // baja de cuenta: diálogo de confirmación final y su espera
    delConfirm: false, delBusy: false,
    // --- ONBOARDING (capturas 29-jul) ---
    // `obStep`: welcome · 1..4 (carrusel) · improve · notify. `obLang` es el idioma elegido
    // ANTES de entrar: el onboarding es lo único que se ve en el idioma del dispositivo.
    obStep: 'welcome', obLangSheet: false, obTracking: false, obCountry: 'Panama',
    obDx: 0,
    obLocSheet: false, obLocQuery: '', obSysNotif: false,
    // errores de sistema transversales: '' = ninguno
    sysError: '',
    // Purchases con sesión y sin compras (no hay pedidos que renderizar)
    purchasesEmpty: false,
    // Compró el plan durante la sesión: manda sobre `purchasesEmpty` (una compra es una compra).
    planBought: false,
    // notificaciones
    notifTab: 0, notifFilter: 'all', notifSelect: false, notifSelected: [],
    notifRead: [], notifDeleted: [], notifRefreshing: false, notifEmpty: false,
    // historial de HolaCoins
    coinsPage: 2, coinsLoading: false, coinsEmpty: false,
    toast: null,
    recentCodes: ['ES', 'CO'],
    // M01 · herramientas: TODAS nacen apagadas (03-sep-2026). Las enciende el usuario, nunca la
    // instalación: una herramienta activa sin que nadie la haya activado no es un estado inicial.
    tools: { adblock: false, parental: false, safebrowse: false, vlocation: false },
    vlCountry: '', toolSheet: '', toolSearch: '',
    // M02 · «eSIM settings» pendiente tiene DOS caras según de dónde se entre: 'info' (gear →
    // qué incluye + ICCID) y 'install' (botón Install de la card → método + Install eSIM).
    ezSettingsMode: 'info',
    // M02 · instalación de la eSIM reutilizable EN CURSO por el flujo de producción
    // (pantalla esimInstall + hoja del sistema). Sólo lo enciende el «Install eSIM» de M02.
    reInstalling: false,
    // M02 · transferencia NO ACEPTADA: mapa id de trip → email del destinatario que no la
    // aceptó. El trip vuelve a la cuenta (Ready to use y transferible otra vez) con su aviso.
    reReturned: {},
    // M02 · receptor de una transferencia (pantalla acceptTransfer). Los tres flujos del
    // feature se eligen con dos datos: si el receptor tiene cuenta y si su eSIM está instalada.
    atStep: 'invite', atEmail: '', atFrom: 'peter@holafly.com', atFromName: 'Charlie Smith',
    atDest: 'Japan', atDays: 5, atHasAccount: true, atEsimInstalled: false,
    // Alta del receptor sin cuenta (first open) + diálogos y selector de país de residencia.
    // El email lo trae el enlace del correo: se muestra fijo, no editable.
    atName: '', atLastName: '', atEmailFixed: 'peter.smith@gmail.com',
    atCountry: '', atOptIn: false, atTerms: false,
    atConfirm: '', atCountrySheet: false, atCountrySearch: '',
    // Home: la tarjeta de producto activo NO tiene datos propios (30-jul). Se deriva de los
    // mismos pedidos y del mismo estado de plan que Purchases. Estos campos son datos del
    // usuario, no de pantalla: `noPlan` = no tiene suscripción, `planKind` la fuerza a
    // light/unlimited, `ao*` es el beneficio Always on (aún sin fixture propio).
    // `planCiclo` fija la periodicidad de la suscripción ('' = la del fixture, mensual):
    // sin él las caras Quarterly y Annual no se podían ver después de comprar (15-sep).
    noPlan: false, planKind: '', planCiclo: '', planDataPct: 10,
    // noTrips: el usuario no tiene ningún viaje comprado. Filtra también los del fixture, así
    // que Home y Purchases siguen contando lo mismo.
    noTrips: false,
    ao: false, aoPct: 0, aoCta: '',
    bannerIndex: 0,
    // Revisión de bloques nuevos (rehecho 30-jul): lista en el controlador («New blocks») en vez
    // del contorno+etiqueta superpuestos. Elegir un bloque navega si hace falta y da un destello
    // transitorio (.hf-feat-flash); en reposo el diseño queda intacto.
    version: 0, versionB: 1, compare: false, featListOpen: false,
    estado: 'base', degraded: false, offline: false, orderId: null,
    // ---- LAUNCHER (pantalla principal del prototipo, no UI de la app) ----
    // launched: false = se ve el launcher. lu* son las elecciones EN BORRADOR:
    // no afectan al prototipo hasta pulsar «Enter prototype».
    // Paso 1 · etapa por flujo (A2). Vacío por defecto: no altera ningún escenario actual.
    stage: {},
    // Paso 4 · panel flotante del prototipo para mover la etapa del flujo (herramienta, no UI).
    stageToolOpen: false,
    launched: false, luVersion: 0, luUser: 'active', luScreen: 'home',
    luVersionOpen: false, luScreenOpen: false, luSplash: false,
    // splash: pantalla de arranque. splashNext guarda a dónde ir al terminar.
    splashNext: null, splashTab: 'home',
  };
