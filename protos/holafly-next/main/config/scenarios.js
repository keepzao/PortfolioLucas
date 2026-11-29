// config/scenarios.js — escenarios por pantalla del controlador (era Component.SCENARIOS).
window.HF = window.HF || {}; HF.config = HF.config || {};

// ============================================================
//  ESTADOS DE PRODUCTO ACTIVO (30-jul-2026, capturas de Pedro)
//  Dos productos: Trips (destinos sueltos) y Plans (suscripción). Always on es un
//  beneficio gratis de quien ya compró algo.
//  NADA de esto pinta literales: cada escenario inyecta DATOS (pedidos, estado del plan)
//  y la Home y Purchases los leen igual. Reglas selladas para el handoff:
//   · Prioridad de la tarjeta de Home: plan > trip > Always on.
//   · La barra mide DÍAS en todo menos Always on y Light, que miden datos.
//   · Colores de la barra: verde <50% · ámbar 50-79% · rojo ≥80% (los pone el DS).
//   · Resubscribe to Unlimited = se agotó un plan · Add more data = se agota Always on.
//   · «Activate phone number» es magenta: no cobra (regla verde/magenta del 29-jul).
//   · El copy de pendiente cambia a propósito entre trip y plan.
// ============================================================
//  Pedido de viaje de mentira para los escenarios (mismo molde que holaflyData.pedidos).
function trip(destino, dias) {
    return { id: '#DEMO' + destino.replace(/\W/g, '').slice(0, 6).toUpperCase(), destino, dias: dias || 5,
      esims: 1, fecha: '2026-07-29', estado: 'pendiente-instalacion',
      iccid: '8935333070000000001', subtotal: 0, descuento: 0, impuestos: 0, total: 0, divisa: 'EUR' };
  };
//  Viaje YA CONSUMIDO: la eSIM se instaló y el viaje se acabó. Es la precondición honesta de
//  Always On en Producción (15-sep): el beneficio exige eSIM instalada, y un viaje vivo se
//  llevaría la tarjeta antes que el beneficio.
function ended(destino, dias) { return { ...trip(destino, dias), estado: 'usado' }; };
//  M02 · viaje de una eSIM REUTILIZABLE: mismo molde + `reusable:true` (agrupa en «My eSIM»).
function rtrip(destino, dias) { return { ...trip(destino, dias), reusable: true }; };
//  M02 · trip RECIBIDO por transferencia: igual, pero ya no se puede volver a transferir.
function rrecv(destino, dias) { return { ...rtrip(destino, dias), recibido: true }; };
//  M02 · AirHelp: el add-on es del PEDIDO, no del destino, y su cantidad es PROPIA (viajeros
//  cubiertos, tope 5), no el nº de eSIMs del viaje. El importe va sellado, como lo sella el pago.
function ahtrip(destino, dias, viajeros) {
    const n = viajeros || 1;
    return { ...rtrip(destino, dias), divisa: 'EUR',
      subtotal: 18.50 + 9.50 * n, total: 18.50 + 9.50 * n,
      extras: [{ id: 'airhelp', importe: 9.50 * n, cantidad: n }] };
  };

// ============================================================
//  ESCENARIOS DIRECCIONABLES — cada clave tiene su rama en la fuente.
//  Regla: no se declara un estado que la fuente no pueda producir.
// ============================================================
HF.config.SCENARIOS = {
    country: {
      // feliz: 1 día, igual que la captura de producción del 27-jul (€3.79 EUR)
      base: { calStart: '2026-08-03', calEnd: '2026-08-03', calMonthISO: '2026-08-01' },
      cobertura: { countryTab: 'coverage', calStart: '2026-08-03', calEnd: '2026-08-03' },
      fechas: { showCalendar: true, calStart: '2026-08-03', calEnd: '2026-08-09', calMonthISO: '2026-08-01' },
      'rango-elegido': { calStart: '2026-08-03', calEnd: '2026-08-09', calMonthISO: '2026-08-01' },
      'varios-esims': { esims: 3, calStart: '2026-08-03', calEnd: '2026-08-09', calMonthISO: '2026-08-01' },
      // tope del contador: 10 eSIMs, el máximo de reglas.esimsMaximos
      'esims-tope': { esims: 10, calStart: '2026-08-03', calEnd: '2026-08-09', calMonthISO: '2026-08-01' },
      // hoja de divisa abierta: superficie que sólo existe tras un toque (condición C5 de Cowork)
      'moneda-abierta': { showCurrency: true, curTab: 'popular', calStart: '2026-08-03', calEnd: '2026-08-09', calMonthISO: '2026-08-01' },
      // vacío/cero: sin fechas no hay precio (holaflyData.reglas.precioRequiereFechas)
      vacio: { calStart: null, calEnd: null },
      // degradado: el destino existe pero el backend no devuelve cobertura ni tarifa
      degradado: { degraded: true, calStart: '2026-08-03', calEnd: '2026-08-03' },
      // degradado + pestaña Coverage a la vista: pedida por Cowork (handoff nº 3, pendiente 4)
      // — el ErrorState kind="system" de Coverage era inalcanzable por URL y no tenía baseline.
      'degradado-coverage': { degraded: true, countryTab: 'coverage', calStart: '2026-08-03', calEnd: '2026-08-03' },
      // sin conexión: se pinta el último dato conocido con aviso y reintento
      'sin-conexion': { offline: true, calStart: '2026-08-03', calEnd: '2026-08-03' },
      // I11 · el spinner de reintento no lo puede observar ninguna captura (dura 600 ms): C5
      reintentando: { offline: true, retrying: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
    },
    search: { base: {}, resultados: { q: 'spa' }, 'sin-resultados': { q: 'zzzz' } },
    checkout: {
      base: { calStart: '2026-08-03', calEnd: '2026-08-09' },
      'descuento-abierto': { showDisc: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      'descuento-aplicado': { showDisc: true, discountApplied: true, discountCode: '0WPDFV9WC0NG', calStart: '2026-08-03', calEnd: '2026-08-09' },
      // acumulación: código de referido + canje de HolaCoins (reglas.ordenDescuentos)
      'descuento-y-coins': { showDisc: true, discountApplied: true, discountCode: '0WPDFV9WC0NG', useCoins: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      'terminos-aceptados': { agree: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      // K2 · canje de HolaCoins activado: 100 coins = 1 EUR (duda 2 cerrada el 28-jul).
      // Con saldo 30 el resumen resta €0.30 y el total pasa de 23.03 a 22.73.
      'holacoins-activado': { useCoins: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      // código inválido: el campo se queda abierto, en error, y el total NO cambia
      'descuento-invalido': { showDisc: true, discountCode: 'NOPE', discountBad: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      // invitado: sin sesión, con el banner de login y los campos vacíos
      invitado: { guest: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      'metodos-pago': { agree: true, showPayMethods: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      // hoja de países abierta desde Billing Address (captura 29-jul)
      'paises-abierto': { countryPicker: 'billing', calStart: '2026-08-03', calEnd: '2026-08-09' },
      // ---- M02 · AirHelp: ver la información NO añade el add-on; sólo «Add» (spec §2). ----
      'airhelp-anadido': { extras: ['airhelp'], calStart: '2026-08-03', calEnd: '2026-08-09' },
      'airhelp-info': { ahSheet: true, calStart: '2026-08-03', calEnd: '2026-08-09' },
      'airhelp-varios-viajeros': { extras: ['airhelp'], ahQty: 3, calStart: '2026-08-03', calEnd: '2026-08-09' },
      'airhelp-tope-viajeros': { extras: ['airhelp'], ahQty: 5, calStart: '2026-08-03', calEnd: '2026-08-09' },
    },
    // Adyen tarda en confirmar: la eSIM no existe hasta el callback.
    processing: { base: { calStart: '2026-08-03', calEnd: '2026-08-09' } },
    payError: {
      base: { payErrorCase: 'tarjeta-rechazada', calStart: '2026-08-03', calEnd: '2026-08-09' },
      'fondos-insuficientes': { payErrorCase: 'fondos-insuficientes', calStart: '2026-08-03', calEnd: '2026-08-09' },
      'verificacion-pendiente': { payErrorCase: 'verificacion-pendiente', calStart: '2026-08-03', calEnd: '2026-08-09' },
      'pedido-fallido': { payErrorCase: 'pedido-fallido', calStart: '2026-08-03', calEnd: '2026-08-09' },
    },
    notifications: {
      base: {},
      sms: { notifTab: 1 },
      // pull to refresh: al soltar, indicador de carga sobre la lista (que no se vacía)
      refrescando: { notifRefreshing: true },
      // si el refresco falla: toast de error y se revierte el scroll
      'error-refresco': { toast: { msg: "We couldn't refresh your notifications", tone: 'error' } },
      seleccion: { notifSelect: true, notifSelected: ['g1', 'g2'] },
      vacio: { notifEmpty: true },
      'sms-vacio': { notifTab: 1, notifEmpty: true },
    },
    coinsHistory: {
      base: {},
      cargando: { coinsLoading: true },
      'mas-meses': { coinsPage: 3 },
      vacio: { coinsEmpty: true },
    },
    // Sesión: 'sin-sesion' es el mismo set de pantallas con la sesión cerrada, no otra pantalla.
    // Los estados de producto NO pintan literales: inyectan datos (pedidos, estado del plan,
    // Always on) y la tarjeta de Home y las tarjetas de Purchases los leen igual.
    home: {
      base: {}, 'sin-sesion': { anon: true },
      // --- Trips (sin suscripción ni viajes del fixture: el trip inyectado es lo único) ---
      'trip-pendiente': { noPlan: true, noTrips: true, orders: [trip('France', 5)], ezInstalled: [], ezDaysUsed: 0 },
      'trip-lista': { noPlan: true, noTrips: true, orders: [trip('France', 5)], ezInstalled: ['*'], ezDaysUsed: 0 },
      'trip-uso-25': { noPlan: true, noTrips: true, orders: [trip('France', 5)], ezInstalled: ['*'], ezDaysUsed: 1 },
      'trip-uso-50': { noPlan: true, noTrips: true, orders: [trip('France', 5)], ezInstalled: ['*'], ezDaysUsed: 3 },
      'trip-uso-80': { noPlan: true, noTrips: true, orders: [trip('France', 5)], ezInstalled: ['*'], ezDaysUsed: 4 },
      'trip-nombre-largo': { noPlan: true, noTrips: true, orders: [trip('United Arab Emirates', 5)], ezInstalled: ['*'], ezDaysUsed: 3 },
      // --- Plans ---
      'plan-unlimited-pendiente': { planKind: 'unlimited', planEsimInstalled: false, orders: [] },
      'plan-light-pendiente': { planKind: 'light', planEsimInstalled: false, orders: [] },
      'plan-unlimited-uso': { planKind: 'unlimited', planEsimInstalled: true, planPhoneSet: true, planPhoneCountry: 'US', orders: [] },
      'plan-unlimited-sin-telefono': { planKind: 'unlimited', planEsimInstalled: true, planPhoneSet: false, orders: [] },
      'plan-light-uso': { planKind: 'light', planEsimInstalled: true, planDataPct: 10, orders: [] },
      'plan-unlimited-cancelado': { planKind: 'unlimited', planEsimInstalled: true, planPhoneSet: true, planPhoneCountry: 'US', planCancelled: true, orders: [] },
      'plan-light-cancelado': { planKind: 'light', planEsimInstalled: true, planCancelled: true, planDataPct: 80, orders: [] },
      /* --- Always on: sólo se ve si no hay plan ni viaje en uso por delante, Y con la eSIM
       *     INSTALADA (15-sep). Por eso cada escenario lleva un viaje ya consumido: sin ninguna
       *     eSIM comprada el beneficio no existe, y con `orders: []` estos escenarios pintaban
       *     Always On sobre una cuenta sin eSIM — lo que la auditoría del 15-sep cazó. --- */
      'always-on-uso': { noPlan: true, noTrips: true, orders: [ended('Spain', 8)], ao: true, aoPct: 10 },
      'always-on-80-resubscribe': { noPlan: true, noTrips: true, orders: [ended('Spain', 8)], ao: true, aoPct: 80, aoCta: 'resubscribe' },
      'always-on-80-datos': { noPlan: true, noTrips: true, orders: [ended('Spain', 8)], ao: true, aoPct: 80, aoCta: 'data' },
      // Con viaje próximo: el trip existe pero aún no está instalado, así que la tarjeta la
      // manda Always on y el viaje se lista debajo.
      'always-on-viaje-proximo': { noPlan: true, noTrips: true, orders: [ended('Spain', 8), trip('France', 5)], ezInstalled: [], ezDaysUsed: 0, ao: true, aoPct: 60 },
      // ---- M02 · Home con eSIM reutilizable (M02-reusable-home, Figma SB-12000). Los estados
      //      inyectan DATOS: el módulo «My eSIM» elige qué se está usando y lo pinta. En
      //      versiones anteriores estos mismos datos pintan la tarjeta de producción. ----
      'my-esim-pendiente': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)] },
      'my-esim-pendiente-varios': { noPlan: true, noTrips: true, orders: [rtrip('France', 5), rtrip('Japan', 5)] },
      'my-esim-pendiente-plan': { noTrips: true, orders: [rtrip('France', 5)], planKind: 'unlimited' },
      'my-esim-lista': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true },
      'my-esim-uso-20': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 1 },
      'my-esim-uso-60': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 3 },
      'my-esim-uso-80': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 4 },
      // Días agotados: el viaje SALE de «My eSIM» y queda «Expired» en el historial; su sitio en
      // la eSIM lo ocupa Always On (flujo `trip`, etapa `spent`, 11-sep). Estos escenarios lo
      // cumplen por medición —los días están al tope— sin necesitar el flag del flujo.
      'my-esim-agotada': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 5 },
      'my-esim-always-on': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 5, ao: true, aoPct: 50 },
      'my-esim-always-on-80': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 5, ao: true, aoPct: 80 },
      'my-esim-plan-uso': { noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, planKind: 'unlimited', planPhoneSet: true, planPhoneCountry: 'US' },
      'my-esim-plan-sin-telefono': { noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, planKind: 'unlimited', planPhoneSet: false },
      'my-esim-plan-light': { noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, planKind: 'light', planDataPct: 50 },
      // Periodicidad: las tres se leen en la fila del plan («Monthly / Quarterly / Yearly payment»).
      'my-esim-plan-trimestral': { noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, planKind: 'unlimited', planCiclo: 'quarterly' },
      'my-esim-plan-anual': { noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, planKind: 'unlimited', planCiclo: 'annual' },
      'my-esim-plan-cancelado': { noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, planKind: 'unlimited', planPhoneSet: true, planPhoneCountry: 'US', planCancelled: true },
      // §6 del spec · sincronización: skeleton mientras refresca, último dato + reintento si falla.
      'my-esim-sincronizando': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 1, rhSync: true },
      'my-esim-sync-fallida': { noPlan: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 1, rhFailed: true },
    },
    purchases: {
      base: {}, tips: { showTips: true }, 'sin-sesion': { anon: true },
      // Con sesión y sin ninguna compra: primera vez de un usuario que ya tiene cuenta.
      // No es lo mismo que `sin-sesion`, que es captación (captura 29-jul, 5.29 p.m.).
      'sin-compras': { purchasesEmpty: true },
      // Sin compras y ACABA de contratar el plan: su primera compra es la suscripción, así que
      // el estado vacío se levanta y la tarjeta del plan es lo único que hay (09-sep).
      'sin-compras-plan-comprado': { purchasesEmpty: true, planBought: true },
      // eSIM de viaje en uso: 2/7 días = 29% → verde (DataUsageBar.toneFor: <40 = ok)
      'esim-en-uso': { ezInstalled: ['*'], ezDaysUsed: 2 },
      // a mitad de viaje: 4/7 = 57% → ámbar (40-70 = warn)
      'esim-mitad': { ezInstalled: ['*'], ezDaysUsed: 4 },
      // POR CADUCAR: 5/7 = 71% → rojo (>=70 = critical). El aviso NO es un banner:
      // es la propia barra, y el umbral lo fija el DS, no el prototipo (captura 29-jul 5.41 p.m.).
      'por-caducar': { ezInstalled: ['*'], ezDaysUsed: 5 },
      // La suscripción es la primera tarjeta: tres estados de producción.
      'plan-instalado': { planEsimInstalled: true, planPhoneSet: true, planPhoneCountry: 'US' },
      'plan-cancelado': { planEsimInstalled: true, planPhoneSet: true, planPhoneCountry: 'US', planCancelled: true },
      // Las otras dos periodicidades, alcanzables después de comprar (15-sep).
      'plan-trimestral': { planEsimInstalled: true, planPhoneSet: true, planPhoneCountry: 'US', planCiclo: 'quarterly' },
      'plan-anual': { planEsimInstalled: true, planPhoneSet: true, planPhoneCountry: 'US', planCiclo: 'annual' },
      // ---- M02 · Reusable eSIM (SB-7397). Sólo pintan la tarjeta «My eSIM» con la feature
      //      activa (versión ≥ M02); en versiones previas son eSIMs normales. ----
      // 1 destino reutilizable + la eSIM Europe normal del fixture al lado (flujo de Peter).
      'reusable-pendiente': { orders: [rtrip('Japan', 5)] },
      'reusable-instalada': { orders: [rtrip('Japan', 5)], reInstalled: true },
      'reusable-activa': { orders: [rtrip('Japan', 5)], reInstalled: true, reActive: 0, reDaysUsed: 3 },
      // 3 destinos en la MISMA eSIM reutilizable, sin eSIM normal (flujo de Camille).
      'reusable-tres-pendiente': { noTrips: true, orders: [rtrip('France', 5), rtrip('Germany', 5), rtrip('Japan', 5)] },
      'reusable-tres-instalada': { noTrips: true, orders: [rtrip('France', 5), rtrip('Germany', 5), rtrip('Japan', 5)], reInstalled: true },
      'reusable-tres-activa': { noTrips: true, orders: [rtrip('France', 5), rtrip('Germany', 5), rtrip('Japan', 5)], reInstalled: true, reActive: 0, reDaysUsed: 3 },
      // Transfer (SB-7397): 2 destinos, uno ya en «Processing transfer» (flujo de Grace).
      // Un trip recibido por transferencia junto a uno propio: sólo el propio ofrece transferir.
      'reusable-recibido': { noTrips: true, orders: [rtrip('France', 5), rrecv('Japan', 5)], reInstalled: true },
      'reusable-transferido': { noTrips: true, orders: [rtrip('France', 5), rtrip('Germany', 5)], reInstalled: true, reProcessing: ['#DEMOFRANCE'] },
      // ---- M02 · Online Doctor: trip EN USO (eSIM instalada y consumiendo días), que es la
      //      única situación en la que la consulta está disponible — el tramo EN DESTINO del
      //      flujo de Meeting Doctors. La tarjeta del trip anuncia «Healthcare 24/7 included». ----
      'trip-en-uso-doctor': { noTrips: true, orders: [rtrip('United States', 5)], reInstalled: true, reActive: 0, reDaysUsed: 2 },
      // ---- M02 · AirHelp (M02-airhelp). Las pestañas «eSIM · Plans · Extras» sólo existen
      //      con el add-on comprado, así que cada escenario es un pedido CON AirHelp. ----
      // Un pedido, dos destinos en la MISMA eSIM reutilizable y UNA sola AirHelp (spec §1).
      'extras-airhelp': { noTrips: true, orders: [ahtrip('Japan', 5, 1), rtrip('France', 5)], reInstalled: true },
      // La pestaña Extras ya abierta: el producto comprado, listo para abrir su detalle.
      'extras-abierto': { noTrips: true, orders: [ahtrip('Japan', 5, 1), rtrip('France', 5)], reInstalled: true, ahTab: 'extras' },
      // Border case del Figma: varios productos AirHelp en la lista, con distinta cobertura.
      'extras-varios': { noTrips: true, ahTab: 'extras', reInstalled: true,
        orders: [ahtrip('Japan', 5, 1), ahtrip('Italy', 7, 5), ahtrip('Portugal', 3, 1), ahtrip('Brazil', 9, 2)] },
      // Cobertura de varios viajeros en un solo pedido (contador propio del add-on, tope 5).
      'extras-cinco-viajeros': { noTrips: true, ahTab: 'extras', orders: [ahtrip('Japan', 5, 5)], reInstalled: true },
    },
    // ---- M02 · AirHelp · detalle del producto y FAQs. El detalle SIEMPRE se abre sobre un
    //      pedido con add-on: sin pedido no hay producto que enseñar (no es un estado vacío,
    //      es una pantalla inalcanzable), así que el escenario base ya trae la compra. ----
    airhelpDetail: {
      base: { noTrips: true, orders: [ahtrip('Japan', 5, 1)], reInstalled: true },
      'varios-viajeros': { noTrips: true, orders: [ahtrip('Italy', 7, 5)], reInstalled: true },
      'sin-conexion': { noTrips: true, orders: [ahtrip('Japan', 5, 1)], reInstalled: true, offline: true },
    },
    airhelpFaqs: { base: { noTrips: true, orders: [ahtrip('Japan', 5, 1)], reInstalled: true } },
    // ---- M02 · receptor de una transferencia (M02-transfer-receiver). Los tres flujos del
    //      feature son la MISMA pantalla con tres arranques: qué usuario abre el enlace. ----
    acceptTransfer: {
      base: { atStep: 'invite', atHasAccount: true, atEsimInstalled: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true },
      // 1 · First time user: el enlace lo abre alguien sin cuenta → la crea y acepta.
      'sin-cuenta': { atStep: 'validating', atHasAccount: false, atEsimInstalled: false, anon: true, noPlan: true, noTrips: true, orders: [] },
      // El enlace del correo caduca a las 24h: el receptor nuevo ve por qué y una salida.
      'enlace-caducado': { atStep: 'expired', atHasAccount: false, atEsimInstalled: false, anon: true, noPlan: true, noTrips: true, orders: [] },
      // 2 · Con cuenta y eSIM instalada y en uso: el trip entra en su eSIM, sin instalar nada.
      'esim-activa': { atStep: 'invite', atHasAccount: true, atEsimInstalled: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true, reActive: 0, reDaysUsed: 2 },
      // 3 · Con cuenta y eSIM SIN instalar: acepta y el cierre ofrece instalarla.
      'esim-sin-instalar': { atStep: 'invite', atHasAccount: true, atEsimInstalled: false, noTrips: true, orders: [rtrip('France', 5)] },
      // Rechazo: la salida que el emisor ve como «Trip returned».
      rechazado: { atStep: 'declined', atHasAccount: true, atEsimInstalled: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true },
      'sin-conexion': { atStep: 'invite', atHasAccount: true, atEsimInstalled: true, offline: true, noTrips: true, orders: [rtrip('France', 5)], reInstalled: true },
    },
    holacoins: { base: {}, 'sin-sesion': { anon: true } },
    profile: { base: {}, 'sin-sesion': { anon: true }, logout: { showLogout: true } },
    login: {
      base: { anon: true },
      'email-escrito': { anon: true, authEmail: 'lucas.martinez@gmail.com' },
      // Apple/Google los resuelve el sistema: la app sólo lanza la hoja de iOS
      'hoja-google': { anon: true, googleSheet: true },
    },
    otp: {
      base: { anon: true, authEmail: 'lucas.martinez@gmail.com' },
      'medio-escrito': { anon: true, authEmail: 'lucas.martinez@gmail.com', otp: '204' },
      // el contador llega a cero y Resend se habilita
      'reenvio-disponible': { anon: true, authEmail: 'lucas.martinez@gmail.com', otpTimer: 0 },
    },
    language: { base: {}, otros: { langTab: 'other' } },
    // Baja de cuenta (capturas 29-jul). El aviso de eSIMs sólo aparece si hay eSIMs vivas.
    deleteAccount: {
      base: {},
      confirmacion: { delConfirm: true },
      // el backend tarda: el CTA del diálogo se queda en espera y no se puede pulsar dos veces
      borrando: { delConfirm: true, delBusy: true },
    },
    accountDeleted: { base: {} },
    // Onboarding: primera apertura. Cada paso es direccionable porque son revisables por separado.
    onboarding: {
      base: { obStep: 'welcome' },
      'idioma-abierto': { obStep: 'welcome', obLangSheet: true },
      // el permiso de rastreo lo pide iOS sobre la hoja de idioma (captura IMG_5261)
      'permiso-rastreo': { obStep: 'welcome', obLangSheet: true, obTracking: true },
      'paso-1': { obStep: 1 }, 'paso-2': { obStep: 2 },
      'paso-3': { obStep: 3 }, 'paso-4': { obStep: 4 },
      mejora: { obStep: 'improve' },
      'ubicacion-abierta': { obStep: 'improve', obLocSheet: true },
      notificaciones: { obStep: 'notify' },
      // el diálogo de iOS aparece DESPUÉS del nuestro, ya sobre Home (captura IMG_5273)
      'permiso-sistema': { obStep: 'notify', obSysNotif: true },
    },
    // Errores transversales: no son pantallas de un flujo, son interrupciones.
    sysError: {
      'sin-conexion': { sysError: 'offline' },
      'sesion-caducada': { sysError: 'session' },
      mantenimiento: { sysError: 'maintenance' },
      'app-desactualizada': { sysError: 'outdated' },
    },
    settings: { base: {}, 'moneda-abierta': { showCurrency: true, curTab: 'popular' } },
    receipt: {
      base: {},
      // M02 · AirHelp: el pedido con add-on saca su línea y el subtotal se parte —
      // destino + extras—, que es lo que se cobró.
      airhelp: { noTrips: true, orders: [ahtrip('Japan', 5, 2)], reInstalled: true },
      descargando: { receiptBusy: true },
      // M27 · las cuatro caras del MISMO pedido cancelado. '*' = el pedido abierto, sea cual
      // sea, así que el escenario no depende del id del fixture. El paso de reembolso
      // pendiente a completado es un evento del backend: se direcciona aquí, no con un botón.
      'cancelado-sin-reembolso': { cxl: { '*': { status: 'cancelled', refund: 'none', reason: 'My device is not compatible', method: 'money', on: '2026-10-11' } } },
      'reembolso-procesando': { cxl: { '*': { status: 'cancelled', refund: 'pending', reason: 'My device is not compatible', method: 'money', on: '2026-10-11' } } },
      'reembolso-hecho': { cxl: { '*': { status: 'cancelled', refund: 'done', reason: 'Connectivity issues', method: 'money', on: '2026-10-11' } } },
      'reembolso-error': { cxl: { '*': { status: 'error', refund: 'none', reason: 'Connectivity issues', method: 'money', on: '2026-10-11' } } },
      'estado-cancelacion': { cxlSheet: true, cxl: { '*': { status: 'cancelled', refund: 'pending', reason: 'My device is not compatible', method: 'money', on: '2026-10-11' } } },
    },
    // M27 · Cancelar un pedido: un ÚNICO flujo con tres pasos (motivo → elección de
    // reembolso → revisión). Cada paso es direccionable porque se revisan por separado.
    cancelTrip: {
      base: { cxlStep: 'reasons', cxlReason: null },
      'motivo-elegido': { cxlStep: 'reasons', cxlReason: 'My device is not compatible' },
      'otro-sin-texto': { cxlStep: 'reasons', cxlReason: 'Other', cxlOther: '', cxlOtherError: true },
      'otro-escrito': { cxlStep: 'reasons', cxlReason: 'Other', cxlOther: 'I changed my travel dates' },
      reembolso: { cxlStep: 'refund', cxlReason: 'My device is not compatible' },
      'revision-dinero': { cxlStep: 'review', cxlMethod: 'money', cxlReason: 'My device is not compatible' },
      'revision-voucher': { cxlStep: 'review', cxlMethod: 'voucher', cxlReason: 'My device is not compatible' },
      'aprende-mas': { cxlStep: 'review', cxlMethod: 'money', cxlReason: 'Connectivity issues', cxlAbout: true },
      procesando: { cxlStep: 'review', cxlMethod: 'money', cxlReason: 'Connectivity issues', cxlBusy: true },
      // La rama de FALLO, jugable: confirmar aquí resuelve a error y vuelve al Order
      // summary con «Refund error. Please try again.» + Retry (que reabre este paso).
      'confirmar-con-error': { cxlStep: 'review', cxlMethod: 'money', cxlReason: 'Connectivity issues', cxlOutcome: 'error' },
    },
    invoice: { base: {}, 'con-nif': { inv: { taxId: 'B12345678' } }, enviada: { invoiceSent: true } },
    // El código se comparte con la hoja del sistema: la app sólo la abre.
    referral: { base: {}, 'hoja-compartir': { shareSheet: true } },
    // Personal information: el formulario limpio y el formulario sucio (Save changes activo)
    personalInfo: { base: {}, sucio: { pi: { nombre: 'Lucas M' } } },
    // M02 · Update payment methods. Cada clave es una RAMA DE LOS DATOS (una sola lista de
    // tarjetas), no una pantalla dibujada: la que cubre el plan es la que tiene `def: true`.
    // M02 · Health Covered (Figma New Services, optIn). base = antes de llegar (frame 188:32849);
    // en-destino = hub con servicios y consulta reciente (188:35502); la hoja de calendario es 221:42863.
    healthCovered: {
      base: {},
      'en-destino': { hcInTrip: true },
      'hoja-calendario': { hcSheet: true },
      'cobertura-ampliada': { hcRange: { from: '2026-09-12', to: '2026-09-21' } },
    },
    paymentMethods: {
      base: {},
      // Sin tarjetas y sin suscripción: el vacío informativo («Buy a new eSIM»).
      'sin-tarjetas': { pmCards: [], noPlan: true },
      // Sin tarjetas CON suscripción: el mismo vacío, pero el plan está en riesgo.
      'plan-en-riesgo': { pmCards: [] },
      // La default caduca: pierde el default, su fecha se pinta vacía y el plan queda en riesgo.
      caducada: {
        pmCards: [
          { id: 'visa-1245', brand: 'visa', last4: '1245', exp: '02/26', holder: 'Sebastian Torres', zip: '28004', def: false },
          { id: 'mc-3391', brand: 'mastercard', last4: '3391', exp: '02/32', holder: 'Sebastian Torres', zip: '28004', def: false },
        ],
      },
      // Una sola tarjeta y cubre el plan: borrarla lleva a «Your plan may be cancelled».
      'una-sola-tarjeta': {
        pmCards: [{ id: 'visa-1245', brand: 'visa', last4: '1245', exp: '02/28', holder: 'Sebastian Torres', zip: '28004', def: true }],
      },
      // Borrador de default sin confirmar: «Save changes» activo.
      'default-sin-guardar': { pmSel: 'visa-1245' },
      // Las tres caras del fallo del gateway, ya pintadas (§4).
      'error-al-borrar': { pmError: 'remove', pmErrorLast4: '3391' },
      'error-al-actualizar': { pmError: 'update' },
      'error-al-anadir': { pmError: 'add' },
      // Con esto encendido, la SIGUIENTE acción falla: es la rama jugable del error.
      'gateway-caido': { pmOutcome: 'error' },
      procesando: { pmSel: 'visa-1245', pmBusy: true },
      'hoja-del-proveedor': { pmAdding: true },
    },
    paymentCardEdit: {
      base: { pmEdit: { id: 'mc-3391', holder: 'Sebastian Torres', exp: '02/32', cvc: '', zip: '28004', primary: true } },
      sucio: { pmEdit: { id: 'visa-1245', holder: 'Sebastian Torres', exp: '05/31', cvc: '123', zip: '28004', primary: false } },
      'con-errores': { pmEdit: { id: 'visa-1245', holder: 'S', exp: '02/24', cvc: '1', zip: '2', primary: false } },
      'descartar-cambios': { pmEdit: { id: 'visa-1245', holder: 'Sebastian T', exp: '02/28', cvc: '', zip: '28004', primary: false }, pmDiscard: true },
      'error-al-guardar': { pmEdit: { id: 'visa-1245', holder: 'Sebastian Torres', exp: '05/31', cvc: '123', zip: '28004', primary: false }, pmError: 'update' },
    },
    // Direccionable por URL con importe: mismo carrito que processing/payError (3-9 ago).
    confirm: {
      base: { calStart: '2026-08-03', calEnd: '2026-08-09' },
      // Y+1 del veredicto APTO del nº 5: las dos ramas reales de confirm, hasta ahora sólo
      // alcanzables por interacción, como estados direccionables con baseline (lección de Fase B).
      // Importes ya contratados en el nº 3: extras = subtotal con porViajero del partner;
      // descuento = el mismo golden del checkout descuento-aplicado (5% del referido).
      extras: { extras: ['airhelp'], calStart: '2026-08-03', calEnd: '2026-08-09' },
      descuento: { discountApplied: true, discountCode: '0WPDFV9WC0NG', calStart: '2026-08-03', calEnd: '2026-08-09' },
    },
    // --- Holafly Plans. Cada clave es una rama real de la fuente, no una maqueta. ---
    // --- Holafly Plans. Los 6 casos reales de producción: 2 planes × 3 ciclos. ---
    plans: {
      base: {},
      'unlimited-mensual': { planIndex: 0, planBilling: 'monthly' },
      'unlimited-trimestral': { planIndex: 0, planBilling: 'quarterly' },
      'unlimited-anual': { planIndex: 0, planBilling: 'annual', planYearly: true },
      'light-mensual': { planIndex: 1, planBilling: 'monthly' },
      'light-trimestral': { planIndex: 1, planBilling: 'quarterly' },
      'light-anual': { planIndex: 1, planBilling: 'annual', planYearly: true },
    },
    planCheckout: {
      base: {},
      'descuento-abierto': { showDisc: true },
      'descuento-aplicado': { showDisc: true, planDiscCode: '20FORME', planDiscPct: 20 },
      // código inválido: el Figma pinta banner rojo y NO toca el importe
      'descuento-invalido': { showDisc: true, planDiscCode: 'NOPE', planDiscError: true },
      'terminos-aceptados': { agree: true },
      // el ciclo viaja en planBilling (el importe sale de facturacion[planBilling]);
      // planYearly solo acompaña. Corregido 30-jul: 'anual' dejaba el importe en mensual.
      trimestral: { planBilling: 'quarterly' },
      anual: { planBilling: 'annual', planYearly: true, agree: true },
      light: { planIndex: 1 },
    },
    planTyp: { base: {}, instalada: { planEsimInstalled: true },
      anual: { planBilling: 'annual', planYearly: true },
      // corregido 30-jul: 20FORME es −20% (pct 10 era un desfase de fixture que C9 cazaría)
      'anual-con-descuento': { planBilling: 'annual', planYearly: true, planDiscCode: '20FORME', planDiscPct: 20, planEsimInstalled: true },
      light: { planIndex: 1 } },
    planFail: { base: {} },
    planDetail: {
      base: {},
      // Alta del número: hoja de país, hoja de canal, listo para activar y activado.
      'pais-abierto': { phoneCountrySheet: true },
      'sms-abierto': { planPhoneCountry: 'US', smsSheet: true, planSmsChannel: 'email' },
      'listo-activar': { planPhoneCountry: 'US', planSmsChannel: 'email', phoneConsent: true },
      'numero-activado': { planPhoneSet: true, planPhoneCountry: 'US', planSmsChannel: 'email', phoneConsent: true, estado: 'numero-activado' },
      'activacion-fallida': { planPhoneCountry: 'US', planSmsChannel: 'email', phoneConsent: true, phoneActError: true },
      'con-telefono': { planPhoneSet: true, planPhoneCountry: 'US', planSmsChannel: 'email' },
      'info-general': { planPhoneSet: true, planPhoneCountry: 'US', genInfoOpen: true },
      // M01 · herramientas del plan: existen con la eSIM del plan ya instalada
      herramientas: { planPhoneSet: true, planPhoneCountry: 'US', planEsimInstalled: true },
      cancelado: { planCancelled: true, planPhoneSet: true, planPhoneCountry: 'US' },
      vacio: { planEmptyState: true },
    },
    planCancel: {
      base: {}, motivo: { planReason: 0 },
      retencion: { planReason: 0, showRetention: true },
      confirmacion: { planReason: 0, planStep: 'confirm' },
      // el backend rechaza la baja: banner y el usuario sigue con plan
      'error': { planReason: 0, planStep: 'confirm', cancelFailed: true },
      hecho: { planStep: 'done' },
    },
    planReceipts: { base: {} },
    cancelOrder: { base: {} },
    // eSIM detail: elección de método del Figma «[My eSIMs] devices with iOS 17».
    // '*' en ezFails/ezInstalled aplica a la eSIM que esté abierta, sea cual sea.
    esimDetail: {
      base: {},
      // eSIM instalada y consumiendo días: la barra de uso sólo existe en este estado
      'en-uso': { ezInstalled: ['*'], ezDaysUsed: 2 },
      // por caducar: 5/7 = 71% → el DS pone la barra en rojo
      'por-caducar': { ezInstalled: ['*'], ezDaysUsed: 5 },
      'metodo-automatico': { ezMethod: 'auto' },
      'metodo-qr': { ezMethod: 'qr' },
      'metodo-manual': { ezMethod: 'manual' },
      colapsado: { ezOpen: false },
      cargando: { ezLoading: true },
      'tips-primera-vez': { showTips: true },
      'tres-intentos': { ezFails: { '*': 3 } },
      'intentos-agotados': { ezBlocked: true },
      instalada: { ezInstalled: ['*'] },
      // ---- M01 · herramientas (sólo con la eSIM en uso) ----
      herramientas: { ezInstalled: ['*'], ezDaysUsed: 1 },
      'herramienta-adblock': { ezInstalled: ['*'], ezDaysUsed: 1, toolSheet: 'adblock' },
      'herramienta-apagada': { ezInstalled: ['*'], ezDaysUsed: 1, toolSheet: 'adblock', tools: { adblock: false, parental: false, safebrowse: false, vlocation: false } },
      'ubicacion-virtual': { ezInstalled: ['*'], ezDaysUsed: 1, toolSheet: 'vlocation' },
      'ubicacion-virtual-activa': { ezInstalled: ['*'], ezDaysUsed: 1, toolSheet: 'vlocation', vlCountry: 'Albania', tools: { adblock: true, parental: false, safebrowse: false, vlocation: true } },
      // sin conexión el conmutador no cambia de estado (rama «EVERYTHING IS OK? NO»)
      'herramienta-sin-conexion': { ezInstalled: ['*'], ezDaysUsed: 1, toolSheet: 'safebrowse', offline: true },
    },
    // El soporte lo sirve el proveedor de chat: dos estados, sin y con conversaciones.
    support: { base: {}, 'sin-mensajes': { supportEmpty: true } },
    // Instalación: los tres métodos que documenta Apple + los pasos de la hoja del sistema.
    esimInstall: {
      base: {},
      'ios-listo': { iosStage: 'ready' },
      'ios-activando': { iosStage: 'activating' },
      'ios-instalado': { iosStage: 'installed' },
      qr: { installMethod: 'qr' },
      manual: { installMethod: 'manual' },
      instalada: { installMethod: 'done' },
      // error del dispositivo, no del pedido: la eSIM sigue viva en Purchases
      'error-dispositivo': { installMethod: 'error' },
    },
  };

HF.config.trip = function (self, destino, dias) { return trip(destino, dias); };
