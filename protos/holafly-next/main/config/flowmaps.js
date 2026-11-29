// config/flowmaps.js — MAPAS DE FLUJO declarativos (Paso 2 del plan de flujos completos, C1).
//
// Qué es esto y qué NO es.
//   Un flowmap es el «mapa de metro» de un flujo: sus PARADAS (nodos) y las VÍAS entre ellas
//   (edges), incluida la vía del TIEMPO. Encadena estados que hoy viven sueltos en
//   `scenarios.js` para poder RECORRER un ciclo completo en vez de saltar entre fotos.
//   Es data pura: describe el flujo, no lo ejecuta. En el Paso 2 nadie lo consume todavía;
//   el render lo obedecerá en el Paso 3 (derivar el fotograma desde `stage.<flujo>`), y el
//   selector del launcher lo recorrerá en el Paso 4.
//
// Relación con los otros ejes (recordatorio del Paso 1):
//   · versión / usuario / pantalla / subflujo → se siguen eligiendo como HOY (no los toca el mapa).
//   · `stage.<flujo>` → la POSICIÓN dentro del flujo. Es lo único que mueve un flowmap.
//   Un flowmap describe UN flujo; su clave (`transfer`) es la misma clave que usa `stage`.
//
// Forma de un flowmap:
//   label     — nombre legible del flujo.
//   stages    — el eje de TIEMPO: las etapas ordenadas que recorre `stage.transfer`. Vacío/omitido
//               = flujo sin tiempo (avanza sólo por toque/evento).
//   start     — id del nodo inicial.
//   nodes     — parada → { stage?, screen, label, desc, patch? }.
//                 stage: la etapa de tiempo a la que corresponde (si aplica).
//                 screen: en qué pantalla se ve la parada.
//                 patch: los DATOS que definen la parada (mismo molde que un escenario). El
//                        Paso 3 aplicará este patch; aquí sólo se DECLARA. Convención '*' = el
//                        pedido/eSIM abierto, sea cual sea (igual que en `scenarios.js`).
//   edges     — vías: { from, to, trigger, action, by?, at?, kind? }.
//                 trigger: 'tap' (el usuario pulsa) · 'event' (responde el backend) ·
//                          'time' (pasan horas sin que nadie actúe).
//                 by: quién dispara ('sender' | 'receiver' | 'system'), cuando importa.
//                 at: la etapa de tiempo en la que salta una vía 'time'.
//                 kind: matiz opcional ('outcome' | 'back'…), sólo documental.
//   branches  — EJE APARTE (no es `stage`): las ramas/subflujos que YA se eligen por escenario.
//               Se listan aquí sólo para que el mapa esté completo; cada una cita su clave de
//               `scenarios.js`, que sigue siendo su fuente de verdad.

window.HF = window.HF || {}; HF.config = HF.config || {};

HF.config.FLOWMAPS = {

  // ===== Transferencia de eSIM (piloto del patrón) =====
  // Cara del EMISOR con eje de tiempo (h0 → h12 → h24) y tres salidas: aceptada · rechazada ·
  // (por tiempo, a h24) devuelta. La cara del RECEPTOR es el eje `branches`, que ya se elige
  // por escenario (`acceptTransfer` en scenarios.js) y no depende de `stage`.
  transfer: {
    label: 'eSIM transfer',
    // Sin un trip reutilizable PROPIO (y sin la feature M02, que es donde se pinta) no hay nada
    // que transferir: el flujo no se ofrece. Sujeto propio, más estrecho que 'esim' (09-sep).
    needs: 'trip',
    stages: ['h0', 'h12', 'h24'],
    start: 'sent',
    // Campos que ESTE flujo gobierna: al resolver una etapa, se resetean y los repuebla el
    // patch del nodo, para que cada etapa sea autoritaria (h24 no arrastra el reProcessing de h0).
    owns: ['reProcessing', 'reReturned'],
    nodes: {
      sent: {
        stage: 'h0', screen: 'purchases', chip: '0h',
        label: 'Transfer sent · awaiting acceptance',
        desc: 'Just sent. The trip sits in «Processing transfer» in Purchases; the copy warns it returns to the account if it is not accepted within 24h.',
        patch: { reProcessing: ['*'] },
      },
      pending: {
        stage: 'h12', screen: 'purchases', chip: '12h',
        label: 'Still pending · 12h elapsed',
        desc: '~12h have passed and it is still unaccepted. Same «Processing transfer» state; only the nuance of the copy changes («still not accepted»).',
        patch: { reProcessing: ['*'] },
      },
      accepted: {
        screen: 'purchases',
        label: 'Accepted · trip joined their eSIM',
        desc: 'The receiver accepted: the trip joins their «My eSIM» like any other. The sender no longer has it. Final outcome.',
        patch: {},
      },
      declined: {
        screen: 'purchases',
        label: 'Declined · trip returned',
        desc: 'The receiver explicitly declined. The trip returns to the sender (Ready to use and transferable again) with its notice — exactly what the sender sees as «Trip returned». Final outcome.',
        patch: { reReturned: { '*': 'peter.smith@gmail.com' } },
      },
      returned: {
        stage: 'h24', screen: 'purchases', chip: '24h',
        label: 'Not accepted in 24h · trip returned',
        desc: 'The deadline passed with no acceptance. The 24h rule stops being copy: the trip returns to the sender by TIME, not by a tap. On the receiver side the link becomes expired. Final outcome.',
        patch: { reReturned: { '*': 'peter.smith@gmail.com' } },
      },
    },
    edges: [
      { from: 'sent', to: 'pending', trigger: 'time', at: 'h12', action: '~12h pass with no acceptance' },
      { from: 'sent', to: 'accepted', trigger: 'tap', by: 'receiver', kind: 'outcome', action: 'The receiver accepts' },
      { from: 'sent', to: 'declined', trigger: 'tap', by: 'receiver', kind: 'outcome', action: 'The receiver declines' },
      { from: 'pending', to: 'returned', trigger: 'time', at: 'h24', kind: 'outcome', action: '24h pass with no acceptance' },
      { from: 'pending', to: 'accepted', trigger: 'tap', by: 'receiver', kind: 'outcome', action: 'The receiver accepts' },
      { from: 'pending', to: 'declined', trigger: 'tap', by: 'receiver', kind: 'outcome', action: 'The receiver declines' },
    ],
    // Cara del receptor: se elige por escenario, no por `stage`. Fuente de verdad: scenarios.js › acceptTransfer.
    branches: [
      { id: 'no-account', label: 'Receiver has no account', scenario: 'sin-cuenta' },
      { id: 'esim-active', label: 'Account · eSIM installed & in use', scenario: 'esim-activa' },
      { id: 'esim-pending', label: 'Account · eSIM not installed', scenario: 'esim-sin-instalar' },
      { id: 'link-expired', label: 'Email link expired (24h)', scenario: 'enlace-caducado' },
    ],
  },

  // ===== Cancelación de pedido y reembolso (segundo piloto) =====
  // El eje es el CICLO DE VIDA DEL PEDIDO tras cancelar, movido por EVENTOS del backend
  // (no por tiempo, no por toque): cancelado → reembolso pendiente → reembolso completado. Es
  // la progresión que hoy sólo se veía saltando entre escenarios de `receipt`. Los pasos del
  // asistente (motivo → reembolso → revisión) NO están aquí: son navegación por toque dentro de
  // la pantalla de cancelación y se recorren interactuando (mismo principio que transfer, F1).
  // Alimenta el registro por pedido `cxl`, cuya convención '*' (= pedido abierto) YA la resuelve
  // el render — así que, a diferencia de transfer, no hace falta ningún cambio en el render.
  // Rama de fallo (`error`): un desenlace por evento, no una etapa del tiempo, así que queda
  // fuera del selector (como aceptar/rechazar en transfer) y se documenta sólo en `edges`.
  cancel: {
    label: 'Order cancellation',
    stages: ['cancelled', 'refund-pending', 'refund-done'],
    start: 'cancelled',
    owns: ['cxl'],
    nodes: {
      cancelled: {
        stage: 'cancelled', screen: 'receipt', chip: 'Cancelled',
        label: 'Cancelled · refund not started',
        desc: 'The order is cancelled and the refund has not started yet. Order summary shows it as a banner with «Cancellation status»; the receipt is kept (Buy again / Download receipt / Request invoice) and the «Cancel order» row disappears.',
        patch: { cxl: { '*': { status: 'cancelled', refund: 'none', reason: 'My device is not compatible', method: 'money', on: '2026-10-11' } } },
      },
      refundPending: {
        stage: 'refund-pending', screen: 'receipt', chip: 'Pending',
        label: 'Refund processing',
        desc: 'The backend started the money-back: «Processing refund» in amber. This is the refund status, not the order status — the order was already cancelled.',
        patch: { cxl: { '*': { status: 'cancelled', refund: 'pending', reason: 'My device is not compatible', method: 'money', on: '2026-10-11' } } },
      },
      refundDone: {
        stage: 'refund-done', screen: 'receipt', chip: 'Refunded',
        label: 'Refund completed',
        desc: 'The backend event closed the refund: «Refunded +amount» in green plus a «Date of cancellation» line. This is the pending → completed jump, previously only reachable through separate scenarios.',
        patch: { cxl: { '*': { status: 'cancelled', refund: 'done', reason: 'Connectivity issues', method: 'money', on: '2026-10-11' } } },
      },
      // Desenlace de fallo (fuera del eje de etapas): el gateway rechaza la devolución.
      error: {
        screen: 'receipt',
        label: 'Refund error',
        desc: 'The backend fails to process the refund: red «Refund error. Please try again.» banner + Retry (which reopens the review). Not a stage of the cycle — an interruption.',
        patch: { cxl: { '*': { status: 'error', refund: 'none', reason: 'Connectivity issues', method: 'money', on: '2026-10-11' } } },
      },
    },
    edges: [
      { from: 'cancelled', to: 'refundPending', trigger: 'event', by: 'system', action: 'The backend starts the money-back' },
      { from: 'refundPending', to: 'refundDone', trigger: 'event', by: 'system', action: 'The backend confirms the refund (days later)' },
      { from: 'cancelled', to: 'error', trigger: 'event', by: 'system', kind: 'outcome', action: 'The gateway rejects the refund' },
      { from: 'refundPending', to: 'error', trigger: 'event', by: 'system', kind: 'outcome', action: 'The gateway rejects the refund in progress' },
    ],
    // El voucher es inmediato (no hay pendiente); el motivo/el método se eligen en el asistente
    // por toque. Se listan como referencia; su fuente de verdad sigue en scenarios.js › cancelTrip.
    branches: [
      { id: 'money', label: 'Refund method · money back', scenario: 'revision-dinero' },
      { id: 'voucher', label: 'Refund method · voucher (immediate)', scenario: 'revision-voucher' },
    ],
  },

  // ===== OTP · temporizador de reenvío (tercer flujo) =====
  // Eje de TIEMPO de un solo tramo: la cuenta atrás del reenvío. Al llegar a cero, «Resend» se
  // habilita. La VERIFICACIÓN del código (correcto → entra · en M02 `12345` → sign in / otro →
  // sign up) NO está en el eje: es un desenlace por TOQUE (teclear y enviar), que se recorre
  // interactuando — mismo principio que transfer y cancel (F1). Alimenta `otpTimer`, del que el
  // render ya deriva si «Resend» está activo, así que no hace falta tocar el render.
  otp: {
    label: 'OTP resend timer',
    stages: ['t120', 't0'],
    start: 'sent',
    owns: ['otpTimer'],
    nodes: {
      sent: {
        stage: 't120', screen: 'otp', chip: 'Sent',
        label: 'Code just sent · resend locked',
        desc: 'The code has just been sent: the countdown is high and «Resend» stays locked until it reaches zero.',
        patch: { otpTimer: 120 },
      },
      resendReady: {
        stage: 't0', screen: 'otp', chip: 'Resend',
        label: 'Countdown finished · Resend available',
        desc: 'The countdown reached zero: «Resend» becomes available. This is the time jump previously only reachable through the separate `reenvio-disponible` scenario.',
        patch: { otpTimer: 0 },
      },
    },
    edges: [
      { from: 'sent', to: 'resendReady', trigger: 'time', at: 't0', action: 'The countdown reaches zero' },
    ],
  },

  // ===== Renovación / fin de plan (cuarto flujo, R2) =====
  // Eje de TIEMPO del ciclo de vida de la suscripción: activo → cancelado (sigue vivo hasta la
  // fecha de fin: periodo de gracia) → terminado (la fecha pasó). El salto a `ended` lo dispara
  // la FECHA, no un toque: es exactamente lo que el prototipo no podía representar antes.
  // Los desenlaces por TOQUE quedan fuera del eje (F1): cancelar se recorre con el asistente
  // (Cancel plan → motivo → confirmar) y renovar, tocando el CTA.
  // A diferencia de cancel/otp, este flujo SÍ necesitó render: la cara «ended» no existía. Se
  // añadió el campo `planEnded` (state.js) y con él se paran datos, número y herramientas, el
  // estado pasa a «Ended» en gris y el plan desaparece de «My eSIM».
  // Reglas de negocio selladas (09-sep, insumo de producto):
  //   · grace: cancelar no corta nada; el plan sigue hasta `proximaFactura`.
  //   · ended NO es reversible en sitio: «Renew your plan» lleva a Plans a contratar de nuevo.
  //   · al terminar se paran: datos, número asignado, herramientas del plan y barra de consumo.
  plan: {
    label: 'Plan lifecycle (cancel → end)',
    // Sin suscripción no hay ciclo de plan que recorrer (needs, 09-sep).
    needs: 'plan',
    stages: ['active', 'cancelled', 'ended'],
    start: 'active',
    // `ao`/`aoPct` ya NO los gobierna este flujo: el ciclo de Always On es su propio eje
    // (flujo `alwaysOn`, 18-sep). Aquí sólo se ENCIENDE el beneficio al terminar el plan, con su
    // ciclo recén empezado; mover el % es cosa del otro eje.
    owns: ['planCancelled', 'planEnded'],
    nodes: {
      active: {
        stage: 'active', screen: 'planDetail', chip: 'Active',
        label: 'Active · renews automatically',
        desc: 'Live plan: «Renews → date», assigned phone number, plan tools and the usage bar. The «Cancel plan» row exists.',
        patch: { planCancelled: false, planEnded: false, ao: false, aoPct: 0 },
      },
      cancelled: {
        stage: 'cancelled', screen: 'planDetail', chip: 'Cancelled',
        label: 'Cancelled · still running until the end date',
        desc: 'Grace period: the cancellation is done but NOTHING has stopped — the plan still shows «Active», the data, the assigned number and the tools keep working. The cycle line keeps saying the billing cycle and swaps the verb: «Yearly payment · Cancels → date». Under it, the amber notice «Your plan will cancel soon. Renew by <date> to stay connected.» and the green «Renew plan» CTA inside the plan card (Purchases and Home). The Cancel plan row is gone from planDetail. (Figma «User cancel the light / Unlimited plan», 10-sep.)',
        patch: { planCancelled: true, planEnded: false, ao: false, aoPct: 0 },
      },
      ended: {
        stage: 'ended', screen: 'planDetail', chip: 'Ended',
        label: 'Ended · service stopped',
        desc: 'The end date passed with no renewal: the plan is gone from «My eSIM» and what stays in use is ALWAYS ON — «Always On · Free», «1GB of monthly backup data» and its own 30-day bar, JUST STARTED (0%): the backup cycle begins when the plan ends, it is not already spent (18-sep). The card appears because nothing else is being consumed: Always On is the backup, and it is hidden while a plan or trip is active or in use (Fernanda, 15-sep). To see the «Renew plan» CTA —which only shows from 80% used— move the Always On flow to «80% · CTA»: that is a different state (backup nearly spent), not the same one. Final outcome. (Figma «The plan finishes and user hasn\'t renewed the plan», 10-sep.)',
        patch: { planCancelled: true, planEnded: true, ao: true, aoPct: 0 },
      },
    },
    edges: [
      { from: 'active', to: 'cancelled', trigger: 'tap', by: 'sender', action: 'The user completes the cancellation wizard' },
      { from: 'cancelled', to: 'ended', trigger: 'time', at: 'ended', kind: 'outcome', action: 'The end date of the plan is reached' },
      { from: 'cancelled', to: 'active', trigger: 'tap', by: 'sender', kind: 'back', action: 'Taps «Renew your plan» before the end date' },
      { from: 'ended', to: 'active', trigger: 'tap', by: 'sender', kind: 'outcome', action: 'Subscribes to a new plan from Plans (not a reactivation)' },
    ],
    // El tipo de plan (Unlimited / Light) se sigue eligiendo por escenario; fuente de verdad:
    // scenarios.js › purchases / planDetail.
    branches: [
      { id: 'unlimited', label: 'Unlimited plan · cancelled', scenario: 'plan-unlimited-cancelado' },
      { id: 'light', label: 'Light plan · cancelled', scenario: 'plan-light-cancelado' },
    ],
  },


  // ===== Instalación de la eSIM (quinto flujo) =====
  // La eSIM tiene DOS estados, y sólo dos: pendiente de instalar e instalada. Nada más.
  // Corregido el 09-sep-2026: la primera versión tenía cuatro paradas (`ready`, `activating`,
  // `installed`, `in-service`) porque estaba modelada sobre `iosStage`, el campo de la hoja del
  // sistema. Eso confundía FOTOGRAMAS DE UNA HOJA DE iOS con ESTADOS DE LA eSIM: `activating` es
  // el sistema dibujando durante 1,8 s, no algo que la eSIM sea; e `in-service` era la misma eSIM
  // instalada, vista desde otra pantalla. Una parada del eje tiene que ser un estado de la cosa.
  // Fuera del eje (F1), y se recorren interactuando: elegir método (directo / QR / manual), la
  // hoja del sistema, escanear el QR, teclear los datos, confirmar «I scanned it» y el fallo de
  // instalación (`installMethod: 'error'`, un evento del dispositivo, no una etapa).
  // No toca el render: alimenta `ezInstalled`, `reInstalled` y `planEsimInstalled`, que las
  // pantallas ya pintan. Gobierna las DOS eSIM que puede haber —la del viaje y la del plan—
  // porque el estado es el mismo aunque el render lo guarde en campos distintos; mover la etapa
  // es autoritario y las pone todas en la misma cara.
  // Las dos paradas viven en Purchases Y en Home (10-sep): el módulo «My eSIM» de Home pinta el
  // mismo estado, así que el control se ofrece también ahí — es la misma parada vista desde otra
  // pantalla, no una parada nueva.
  // `needs: 'esim'` — sin eSIM en la cuenta no hay ciclo que recorrer y el flujo no se ofrece.
  install: {
    label: 'eSIM status',
    needs: 'esim',
    stages: ['pending', 'installed'],
    start: 'pending',
    owns: ['ezInstalled', 'reInstalled', 'planEsimInstalled'],
    nodes: {
      pending: {
        stage: 'pending', screen: ['purchases', 'home'], chip: 'Pending',
        label: 'Pending to install',
        desc: 'The eSIM is bought but not installed: the card shows it as pending, with «Install» and the installation tips. No days used and no usage bar. Covers the plan eSIM too.',
        patch: { ezInstalled: [], reInstalled: false, planEsimInstalled: false },
      },
      installed: {
        stage: 'installed', screen: ['purchases', 'home'], chip: 'Installed',
        label: 'Installed',
        desc: 'The profile is active on the device: the eSIM shows as installed and ready to use in Purchases and Home. One installation installs the whole reusable eSIM (all of its trips). Day usage is a separate cycle.',
        patch: { ezInstalled: ['*'], reInstalled: true, planEsimInstalled: true },
      },
    },
    edges: [
      { from: 'pending', to: 'installed', trigger: 'event', by: 'system', action: 'The profile becomes active on the device (after installing via the system sheet, QR or manual details)' },
    ],
    // El MÉTODO no es un estado: se elige por toque en la pantalla de instalación. Se lista para
    // que el mapa esté completo; su fuente de verdad es `installMethod` en el render.
    branches: [
      { id: 'direct', label: 'Direct install (system sheet)', scenario: 'trip-pendiente' },
      { id: 'qr', label: 'QR code', scenario: 'trip-pendiente' },
      { id: 'manual', label: 'Manual details', scenario: 'trip-pendiente' },
    ],
  },

  // ===== Ciclo de vida del VIAJE (sexto flujo) =====
  // Eje de TIEMPO en días: el viaje instalado espera (ready), se empieza a consumir (in use) y
  // se agota (spent). Es el único eje del prototipo que mide días, y por eso tenía que existir:
  // hasta ahora el viaje sólo tenía caras sueltas (pendiente, listo, 3/7, un «Expired» suelto en
  // Home) y el TIEMPO del viaje no se podía recorrer.
  //
  // TRES paradas, no cinco (decisión del 11-sep, misma lección que `install`): **una parada del
  // eje es un estado de la cosa, no un frame de su interfaz**. El día 1, el día 3 y el último
  // día son EL MISMO estado —el viaje en uso— con otro número en la barra; declararlos como
  // paradas distintas sería volver al error de `activating`. Producto confirmó además que el
  // último día NO tiene aviso propio (11-sep): es «en uso» con el número al tope. El número de
  // días consumidos es un DIAL dentro de `in-use`, no un eje.
  //
  // Fuera del eje (F1), y se recorren interactuando: instalar (flujo `install`), transferir
  // (flujo `transfer`) y «Add more days» — que es una COMPRA NUEVA: crea otro viaje en la eSIM
  // y el agotado se queda agotado (regla de producto del 11-sep). No reinicia ni extiende este
  // viaje, así que no hay vía de vuelta de `spent` a `ready` para el MISMO sujeto.
  //
  // Reglas de negocio selladas (insumo de producto, 11-sep):
  //   · El último día no avisa. Nada especial.
  //   · Al agotarse, el viaje DESAPARECE de «My eSIM» (misma forma que el plan terminado) y
  //     sigue en el HISTORIAL de Purchases con la etiqueta «Expired» en gris neutro — el tono
  //     que el DS usa para lo terminado.
  //   · Y ALWAYS ON pasa a ser lo único que se consume. El beneficio no «entra» ni ocupa un
  //     hueco: es permanente en una eSIM instalada (14-sep) y convivía ya con el viaje como
  //     respaldo; al agotarse el viaje, arranca su ciclo de 30 días recén empezado (0%).
  //   · «Add more days» es compra nueva, no reinicio.
  //
  // SÍ tocó el render (tercer caso, tras `plan`): la cara «viaje agotado» no existía más que
  // como un pill inalcanzable en Home. Se añadió `reSpent` (state.js) y con él el viaje sale de
  // «My eSIM», el historial lo etiqueta «Expired» y el portero de Always On pasó a MEDIR si algo
  // se está consumiendo (`reInUse`) en vez de suponerlo de `reActive < 0`.
  //
  // `reInstalled: true` viaja en los tres patches pero NO está en `owns`: instalar es del flujo
  // `install` y aquí es una PRECONDICIóN (no hay viaje que consumir en una eSIM sin instalar),
  // no un campo que este flujo gobierne. Escribirlo es también lo que desactiva la siembra del
  // fixture de septiembre (`reFixtureActive`), que si no forzaría France en uso con 2 días.
  trip: {
    label: 'Trip lifecycle (days)',
    // Mismo sujeto que `transfer` pero más estrecho (14-sep): sin un viaje propio en la eSIM
    // reutilizable no hay días que recorrer, y un viaje EN TRANSFERENCIA tampoco los consume,
    // así que mientras está en «Processing transfer» este flujo no se ofrece — el suyo es
    // `transfer`, que es donde esa espera de 24h tiene etapas.
    needs: 'tripDays',
    stages: ['ready', 'in-use', 'spent'],
    start: 'ready',
    // Mismo criterio que en `plan`: el % de Always On es del eje `alwaysOn`. Este flujo lo
    // ENCIENDE al agotarse el viaje (ciclo nuevo, 0%), pero no lo gobierna.
    owns: ['reActive', 'reDaysUsed', 'reTripDays', 'reSpent'],
    nodes: {
      ready: {
        stage: 'ready', screen: ['purchases', 'home', 'esimDetail'], chip: 'Ready',
        label: 'Ready to use · no days consumed',
        desc: 'The eSIM is installed and the trip waits: blue «Ready to use» pill, no usage bar (the card says the length of the trip, «5 days», not a ratio). Transferable. With nothing being consumed, Always On shows as the eSIM´s backup card (installed eSIM required). A ready trip does not hide it in Purchases; in Home the trip card wins by priority.',
        patch: { reInstalled: true, reActive: -1, reDaysUsed: 0, reSpent: false, ao: false, aoPct: 0 },
      },
      inUse: {
        stage: 'in-use', screen: ['purchases', 'home', 'esimDetail'], chip: 'In use',
        label: 'In use · consuming days',
        desc: 'The trip started: green «Active» pill, usage bar with the days consumed (capped to the length of the trip — a 2-day trip never reads «3/2»), plan tools and the Online Doctor consultation (only available at the destination). Home offers «Add more days». This stage DECLARES the trip is not spent, so it stays inside «My eSIM» however short it is. The LAST day is this same face with the number at the top — there is no separate notice (product, 11-sep). Not transferable while in use.',
        patch: { reInstalled: true, reActive: 0, reDaysUsed: 3, reSpent: false, ao: false, aoPct: 0 },
      },
      spent: {
        stage: 'spent', screen: ['purchases', 'home', 'esimDetail'], chip: 'Expired',
        label: 'Spent · the days ran out',
        desc: 'The days of the trip ran out. The trip LEAVES «My eSIM» (same shape as the ended plan) and stays in the Purchase history tagged «Expired» in neutral grey. What is left in use is ALWAYS ON, just started (0% of 1GB): with nothing consuming days, the backup card appears (it is hidden while a plan or trip is in use — Fernanda, 15-sep). «Add more days» from here is a NEW purchase: another trip joins the eSIM and this one stays expired. Final outcome.',
        patch: { reInstalled: true, reActive: 0, reDaysUsed: 5, reSpent: true, ao: true, aoPct: 0 },
      },
    },
    edges: [
      // El arranque lo dispara el CONSUMO real, no una fecha nuestra: un trip no tiene fecha de fin
      // propia — los días gobiernan y la fecha de fin se deriva del primer consumo (Fernanda, 15-sep).
      { from: 'ready', to: 'inUse', trigger: 'event', at: 'in-use', action: 'The customer starts consuming data: day 1 begins (no date of ours triggers this)' },
      { from: 'inUse', to: 'spent', trigger: 'time', at: 'spent', kind: 'outcome', action: 'The last day passes: the days of the trip run out' },
      // «Add more days» NO devuelve este viaje a `ready`: compra otro. Se declara como vía por
      // toque para que el mapa esté completo, nombrando el sujeto nuevo (F1: los toques se
      // recorren interactuando, no mueven el eje).
      { from: 'spent', to: 'ready', trigger: 'tap', by: 'sender', kind: 'outcome', action: 'Taps «Add more days»: a NEW trip joins the eSIM Ready to use — this one stays Expired' },
      { from: 'inUse', to: 'ready', trigger: 'tap', by: 'sender', kind: 'outcome', action: 'Taps «Add more days» mid-trip: same thing, a new trip beside this one' },
    ],
    // El destino del viaje se sigue eligiendo por escenario; fuente de verdad: scenarios.js.
    branches: [
      { id: 'reusable', label: 'Reusable eSIM · installed, three trips', scenario: 'reusable-tres-instalada' },
    ],
  },

  // ===== Always On (séptimo flujo, 18-sep) =====
  // El beneficio de respaldo tiene su propio ciclo de 30 días, y hasta ahora no se podía
  // recorrer: el único sitio donde el % se movía era el nodo `ended` del flujo del plan, que
  // escribía 80% para poder ver el CTA «Renew plan» — dos estados distintos (plan terminado /
  // respaldo casi agotado) metidos en uno, y ninguno verdadero: el ciclo de respaldo acaba de
  // empezar cuando el plan termina.
  // DOS paradas, las dos que cambian la pantalla: recién empezado (0%, sin CTA) y al 80%, que es
  // el umbral donde aparece «Renew plan». El número exacto entre medias es un DIAL, no una
  // parada (misma lección que `trip`). `needs: 'esim'`: sin eSIM no hay respaldo que consumir.
  alwaysOn: {
    label: 'Always On (backup cycle)',
    /* Sujeto propio, y es el más estricto del mapa: Always On sólo se PINTA con la eSIM
     * instalada y nada consumiéndose (regla sellada del 15-sep). Con `needs: 'esim'` el eje se
     * ofrecía sobre una pantalla donde el plan o un viaje en uso tapan la tarjeta, así que mover
     * la etapa no cambiaba nada — un botón que promete un fotograma que la fuente no puede dar
     * (18-sep, la misma regla del 09-sep). Ahora aparece exactamente cuando la tarjeta existe. */
    needs: 'alwaysOn',
    stages: ['fresh', 'mid', 'low'],
    start: 'fresh',
    owns: ['ao', 'aoPct'],
    nodes: {
      fresh: {
        stage: 'fresh', screen: ['purchases', 'home'], chip: '0%',
        label: 'Cycle just started · 0% used',
        desc: 'The 30-day backup cycle just started: «Always On · Free», «1GB of monthly backup data» and the bar at 0%. No CTA — nothing to ask of the user. This is the state right after a plan ends or a trip runs out. The card only shows with the eSIM installed and nothing else being consumed (Fernanda, 15-sep).',
        patch: { ao: true, aoPct: 0 },
      },
      mid: {
        stage: 'mid', screen: ['purchases', 'home'], chip: '20%',
        label: 'Cycle running · 20% used',
        desc: 'The backup is being consumed with no drama: the bar moves and there is still nothing to ask of the user, so no CTA. The exact number between 0 and 80 is a dial, not a state — this stop exists to see the bar alive.',
        patch: { ao: true, aoPct: 20 },
      },
      low: {
        stage: 'low', screen: ['purchases', 'home'], chip: '80%',
        label: '80% used · «Renew plan» appears',
        desc: 'The backup data is nearly spent: from 80% the green «Renew plan» appears and leads to Plans (a new subscription, not a reactivation). Purchases offers that single CTA; Home offers «Add new trip» / «Get monthly plan» — same state, different exits proposed (sealed 10-sep).',
        patch: { ao: true, aoPct: 80 },
      },
    },
    edges: [
      { from: 'fresh', to: 'mid', trigger: 'time', at: 'mid', action: 'The traveller starts using the monthly backup data' },
      { from: 'mid', to: 'low', trigger: 'time', at: 'low', action: 'The traveller consumes the monthly backup data down to 20% left' },
    ],
  },

};
