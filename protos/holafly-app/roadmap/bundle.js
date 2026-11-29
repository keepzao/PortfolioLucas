// ---- roadmap/versions.js
// Roadmap registry. Manifest LOAD ORDER defines the version index (FEATURES uses
// `version` as an index: 0 = Production, 1 = M01…), so the helmet <script> tags load
// production → M01 → … → M27, always.
// IDEMPOTENT registration: the runtime may evaluate a helmet script more than once.
// draft: true = a far-out month declared on assumptions. Not a specification.
window.HOLAFLY_VERSIONS = window.HOLAFLY_VERSIONS || [];
window.HOLAFLY_registerVersion = window.HOLAFLY_registerVersion || function (v) {
  const reg = window.HOLAFLY_VERSIONS;
  if (!reg.some(x => x.id === v.id)) reg.push(v);
};
window.HOLAFLY_FEATURES = window.HOLAFLY_FEATURES || [];
window.HOLAFLY_registerFeatures = window.HOLAFLY_registerFeatures || function (feats) {
  const reg = window.HOLAFLY_FEATURES;
  for (const f of feats) if (!reg.some(x => x.id === f.id)) reg.push(f);
};

// Herencia forward: resolved(N) = Production + M01 + … + MN (featuresUpTo).
// requires/replaces son los ÚNICOS mecanismos de dependencia/sustitución.
window.HF = window.HF || {};
HF.roadmap = HF.roadmap || {};

// Activación de features del roadmap (sólo desarrollo, la pone el estudio, nunca la app):
// ?ff=-ID apaga una feature del mes (y, por `requires`, las que dependen de ella);
// ?ff=+ID enciende una feature `optIn` (implementada pero apagada por defecto en su mes).
// Sin ?ff el resultado es idéntico al de siempre.
HF.roadmap.overrides = HF.roadmap.overrides || (function () {
  const on = new Set(), off = new Set();
  try {
    String(new URLSearchParams(window.location.search).get('ff') || '').split(',').map(x => x.trim()).filter(Boolean)
      .forEach(x => { if (x[0] === '-') off.add(x.slice(1)); else on.add(x[0] === '+' ? x.slice(1) : x); });
  } catch (e) { /* sin location: sin overrides */ }
  return { on, off };
})();

HF.roadmap.featuresUpTo = function (self, v) {
    const o = HF.roadmap.overrides;
    const born = self.FEATURES.filter(f => f.version <= v && !o.off.has(f.id) && (!f.optIn || o.on.has(f.id)));
    const replaced = new Set(born.flatMap(f => f.replaces || []));
    const alive = born.filter(f => !replaced.has(f.id));
    const ids = new Set(alive.map(f => f.id));
    return alive.filter(f => (f.requires || []).every(r => ids.has(r)));
  };
HF.roadmap.featuresIn = function (self, v) { return self.featuresUpTo(v).filter(f => f.version === v && v > 0); };

;
// ---- roadmap/production/manifest.js
// Producción: la app madre. Base del roadmap, sin features/ (nada declarado = la app tal cual).
HOLAFLY_registerVersion({ id: 'prod', label: 'Production' });

;
// ---- roadmap/M01-2026-08/manifest.js
HOLAFLY_registerVersion({ id: 'M01', label: 'August 2026' });

;
// ---- roadmap/M01-2026-08/features/vpn.js
// ============================================================
//  FEATURES — FUENTE DE VERDAD (ver ROADMAP.md / CLAUDE.md)
//  { id, version, screen, owner, label,
//    desde?: 'M01',          // mes de nacimiento como ID estable (= VERSIONS[version].id)
//    extiende?: 'esimDetail',// pantalla-base que esta vista de mes extiende
//    screens?: ['home',…],   // CENSO de pantallas donde vive el bloque (data-feat)
//    requires?: ['M01-…'],   // no se renderiza si su dependencia no está activa
//    replaces?: ['M03-…'],   // desactiva features anteriores (evita contradicciones)
//    notes?: '…',            // reglas de negocio / edge cases para el handoff
//    addsTab?:  { key, label, icon, at },   // crece el bottom nav
//    addsScreen?: { key, label } }          // crece el selector de página
//  version = índice en VERSIONS (0 = Producción, 1 = Agosto 2026…)
//  `screen` es la pantalla de ENTRADA (a dónde salta el controlador). `screens` es el
//  CENSO medido de bloques `data-feat`, que es lo que manda cuando los dos discrepan
//  (C-54 §7). `extiende` + `desde` son lo que alimenta el selector de versiones futuras
//  de Cowork (C-85 §3): de qué pantalla-base cuelga esta vista y desde qué mes.
//  El bloque en plantilla lleva data-feat="<id>" para validación y resaltado.
//  `screens` NO cuenta las hojas de la feature: viven en el marco, fuera de todo sc-if de
//  pantalla, igual que las 34 hojas del censo de C-03. Medido, no supuesto: 6 bloques
//  data-feat por feature = 5 pantallas + 1 hoja global.
//  Nada declarado aquí = Producción es la app tal cual está hoy.
// ============================================================
  // ---- Agosto 2026 (M01) · dos features nuevas -----------------------------
HOLAFLY_registerFeatures([
  { id: 'M01-vpn', version: 1, screen: 'esimDetail', owner: 'Fernanda',
      desde: 'M01', extiende: 'esimDetail',
      screens: ['home', 'country', 'purchases', 'esimDetail', 'planDetail'],
      label: 'VPN · security tools (Ad blocker, Parental Control, Safe Browsing)',
      notes: 'Nacen del flujo [SB-7735]. Las herramientas SÓLO existen con la eSIM EN USO (el '
        + 'usuario ya empezó a consumir el plan): pendiente de instalar o sólo instalada no las '
        + 'pinta. Estado independiente por herramienta y por hoja; TODAS nacen inactivas '
        + '(03-sep-2026: el Ad blocker ya NO aparece activo tras la instalación — lo activa el '
        + 'usuario). Tag verde = Active, gris = Inactive. Sin conexión el conmutador NO '
        + 'cambia de estado: toast de error y la hoja se queda como estaba. En la PDP las filas '
        + 'son informativas (todavía no hay eSIM): no se encienden desde ahí.' },
]);

;
// ---- roadmap/M01-2026-08/features/virtual-location.js
HOLAFLY_registerFeatures([
  { id: 'M01-virtual-location', version: 1, screen: 'esimDetail', owner: 'Fernanda',
      desde: 'M01', extiende: 'esimDetail',
      screens: ['home', 'country', 'purchases', 'esimDetail', 'planDetail'],
      label: 'Virtual location · elegir país sobre la VPN',
      requires: ['M01-vpn'],
      notes: 'Encender = elegir país: no existe ON sin país. Apagar conserva el país elegido para '
        + 'la próxima vez. El copy de la hoja cambia con el estado (inactiva explica coste y '
        + 'latencia; activa explica el «como en casa»). El buscador filtra por nombre. Sin '
        + 'conexión no se puede encender ni cambiar de país: toast de error. '
        + 'La hoja es PARCIAL y cerrable (grabber + aspa del DS): la lista de países scrollea '
        + 'dentro de la hoja (tope 264px) para que no se estire al 92% del DS y tape la pantalla. '
        + 'Elegir país ACTIVA y CIERRA la hoja: se vuelve a la pantalla de debajo —en M02, «eSIM '
        + 'settings», con el tag en Active—; reabrir la hoja enseña el país elegido arriba con su '
        + 'conmutador (referencia «Safety tools 2 · Virtual location», sep-2026).' },
]);

;
// ---- roadmap/M02-2026-09/manifest.js
HOLAFLY_registerVersion({ id: 'M02', label: 'September 2026' });

;
// ---- roadmap/M02-2026-09/features/guest-account.js
// ---- Septiembre 2026 (M02) · Guest account creation ----------------------
// Nace del flujo [SB-10339] «Guest Account Creation & Engagement». La pantalla de
// login evoluciona a «Log in or sign up to Holafly»: entrar o crear cuenta con email
// (se envía email de verificación → OTP), con Apple o con Google, o «Explore the app
// first» para entrar como invitado. Apple/Google los sirve el sistema (sheets nativos).
// Producción (login por email de compra) NO se toca: se muestra en versiones < M02;
// desde M02 este bloque la sustituye vía p.loginGuest / p.loginLegacy en render.js.
HOLAFLY_registerFeatures([
  { id: 'M02-guest-account', version: 2, screen: 'login', owner: 'Fernanda',
      desde: 'M02', extiende: 'login',
      screens: ['login', 'signup'],
      label: 'Guest account creation · log in or sign up (email, Apple, Google) + explore as guest',
      notes: 'Nace del flujo [SB-10339]. El login pasa a «Log in or sign up to Holafly»: campo de '
        + 'email de compra (envía email de verificación → OTP), «Continue» de marca, y dos accesos '
        + 'outline «Continue with Apple» / «Continue with Google» (los sheets de Apple/Google los '
        + 'sirve el sistema). «Explore the app first» entra como invitado a Home. A quien '
        + 'entra por Apple/Google se le pide consentimiento de marketing en un modal aparte («Stay '
        + 'updated on travel deals») sobre Home porque no ve el checkbox de opt-in del flujo por email: '
        + '«Get updates» activa el opt-in, «Not now» lo cierra. Producción (email de compra) queda intacta. '
        + 'REGLA OTP (sólo M02): el código 12345 = la cuenta existe → inicia sesión; cualquier otro '
        + 'código de 5 dígitos = no existe → pantalla de alta «Sign Up» (new user flow). En Producción '
        + 'el OTP sigue iniciando sesión con cualquier código. La pantalla Sign Up pide nombre, '
        + 'apellido, país y teléfono (email prellenado y bloqueado), opt-in de ofertas por defecto '
        + 'activo, y «Create account» valida requeridos (estado de error del Figma) antes de crear. '
        + 'Tras autenticar (OTP correcto, Create account, o Apple/Google) se entra logueado a Home.' },
]);

;
// ---- roadmap/M02-2026-09/features/reusable-esim.js
// ---- Septiembre 2026 (M02) · Reusable eSIM -------------------------------
// Nace del flujo [SB-7397] «Reusable eSIM (+ transfer eSIM)». Una SOLA eSIM
// («My eSIM») agrupa varios destinos/trips en una única tarjeta de Purchases,
// con un estado por eSIM (Pending installation / Installed) y un estado por
// trip (Ready to use / Active + barra de días). Sustituye, para los pedidos
// reutilizables, a la tarjeta individual por pedido de producción: los pedidos
// NO reutilizables (una eSIM normal previa) siguen pintándose como tarjeta
// suelta al lado (flujo de Peter: reusable + eSIM normal anterior).
// Producción no toca: sin el flag, un pedido reutilizable es una eSIM normal.
// Incluye el flujo de TRANSFER (viajan juntas): «Transfer this trip» → hoja de
// email → «Double-check the details» → el trip queda «Processing transfer».
// NOTA de fixture (03-sep, pedida por Fernanda y usada por M02-online-doctor): en septiembre
// y con el usuario «Logged in, active eSIMs», la eSIM reutilizable entra YA INSTALADA y con el
// trip de France consumiéndose (2/5 días) — el estado que hay justo después de instalar. Es el
// DEFECTO del fixture, no una regla nueva: cualquier escenario reusable-* que fije estado manda,
// el resto de usuarios no cambia, y Producción no lo ve. Vive en render.js junto a la inyección
// de los trips por defecto (reFixtureActive).
HOLAFLY_registerFeatures([
  { id: 'M02-reusable-esim', version: 2, screen: 'purchases', owner: 'Fernanda',
      desde: 'M02', extiende: 'purchases',
      screens: ['purchases', 'esimDetail'],
      requires: ['M01-vpn', 'M01-virtual-location'],
      label: 'Reusable eSIM (+ transfer) · one eSIM groups several destination trips in Purchases',
      notes: 'Nace de [SB-7397]. UNA sola eSIM («My eSIM») abarca TODOS los trips del usuario Y su '
        + 'PLAN (Unlimited/Light): no hay tarjetas de eSIM sueltas por viaje ni tarjeta de suscripción '
        + 'aparte. El plan es la PRIMERA fila de la eSIM (marca del plan en vez de bandera, pill Active '
        + 'con la eSIM instalada, nombre y «Monthly/Yearly payment · Renews → fecha»), con sus acciones '
        + 'propias dentro de la fila: «Activate phone number» (magenta, no cobra) mientras no haya '
        + 'número, el número con copiar cuando ya está, y el aviso de cancelación + «Renew your plan» '
        + 'si está cancelado. El plan NO se transfiere. Sin card «My eSIM» (sin pedidos reutilizables) '
        + 'la suscripción vuelve a su tarjeta suelta de producción. '
        + 'La card lleva cabecera (My eSIM + estado de la eSIM + '
        + 'botón de SETTINGS con icono de engranaje que abre la pantalla de eSIM settings) y una fila '
        + 'por destino. Colores de estado LITERALES del Figma (pill gris + punto/texto): eSIM Installed '
        + '= verde (bg #EDFFF4, texto #206B43, check); Pending installation = azul (bg #EBF3FF, texto '
        + '#002968); trip Ready to use = azul marino #002968; Active = verde #206B43; Processing '
        + 'transfer = anillo/texto ámbar #835617. Estado por eSIM: pendiente → trips sin pill + '
        + '«Install» + tips; instalada → cada trip «Ready to use» y el pie de la card CAMBIA: donde estaba '
        + '«Check installation tips» pasa a «At your destination but not connected?» (mismo sitio, '
        + 'nunca los dos a la vez; con un trip ya Active no se pinta ninguno porque ya hay '
        + 'conexión); en destino → el trip activo pasa a «Active» + barra de días. Un solo Install '
        + 'instala la eSIM entera. Cada trip abre su detalle (reutiliza esimDetail de producción). '
        + 'TRANSFER (mismo bloque): «Transfer this trip» sólo con la eSIM pendiente o el trip Ready to '
        + 'use, y NUNCA en un trip RECIBIDO por transferencia (03-sep): la cadena acaba en quien lo '
        + 'acepta, así que ese trip no ofrece transferir ni en la card ni en su ficha → hoja de email → «Double-check the details» → trip en «Processing transfer» (nota de '
        + '24h); cancelar/cerrar vuelve a los trips. Email/alta del destinatario viven fuera de la app. '
        + 'Sin el flag, Producción queda intacta (no se pinta la card). El engranaje abre la pantalla '
        + '«eSIM settings» (screen esimSettings), que CAMBIA con el estado de la eSIM: pendiente = '
        + 'pantalla de instalación de la eSIM entera (My eSIM + pill Pending installation, «Review '
        + 'installation and activation tips…», chips Automatic/QR Code/Manual Codes con su tarjeta de '
        + 'método y botón magenta «Install eSIM» al pie); instalada = identidad + «This eSIM includes» '
        + 'en rejilla (Unlimited data · Fast and reliable internet · No roaming charges · Always On) e '
        + 'ICCID con copiar para soporte. Se alcanza desde el gear (no es deep link). PENDIENTE tiene DOS CARAS de la misma '
        + 'pantalla segun de donde se entre (03-sep): el GEAR abre la cara de IDENTIDAD (pill '
        + 'Pending installation + «This eSIM includes» + ICCID, sin metodos ni herramientas) y el '
        + 'boton «Install» de la card abre la cara de INSTALACION (tips + chips de metodo + '
        + 'tarjeta del metodo + «Install eSIM»): el Install de la card ya NO instala, instala el '
        + 'boton de la pantalla. Y ese «Install eSIM» corre EL MISMO FLUJO DE PRODUCCION '
        + '(pantalla esimInstall: metodos + hoja del sistema iOS Ready -> Activating -> Installed '
        + '-> Done + pantalla de exito), con dos unicas diferencias declaradas: la linea se llama '
        + '«My eSIM» (no un plan suelto) y al terminar queda instalada la eSIM REUTILIZABLE ENTERA '
        + '(todos sus trips), con CTA final «Go to my purchases». Volver a eSIM settings tras '
        + 'instalar ensena la cara de identidad con las herramientas. '
        + 'HERRAMIENTAS CON LA eSIM INSTALADA: dejan de ser del viaje y pasan a ser de la eSIM. En '
        + 'la card de Purchases, bajo el subtítulo, «Configure your eSIM tools» con las cuatro en '
        + 'texto+icono (verde = Active, gris = Inactive), sólo como entrada y estado. La '
        + 'CONFIGURACIÓN vive en eSIM settings: lista «Included with your eSIM» (Ad blocker · Virtual '
        + 'location · Parental control · Safe browsing) con tag de estado y chevron; cada fila abre la '
        + 'HOJA DE M01 — no se duplica ninguna hoja ni ningún estado, y sin conexión el toggle no '
        + 'cambia (toast de error), que es la rama NO del flujo. Pendiente la eSIM, no hay '
        + 'herramientas. Las entradas están gobernadas por `p.toolsAny` + los flags de M01 (no son '
        + 'bloques M01 anidados: la superficie es de M02, las hojas siguen siendo de M01). '
        + 'DETALLE DE UN TRIP (screen esimDetail, sólo trips reutilizables; la ficha del PLAN no '
        + 'cambia): la cabecera pasa a «Trip details» y el cuerpo es identidad centrada (bandera 52, '
        + 'destino, «N days · Unlimited data», pill de estado), barra de días si está Active, tarjeta '
        + '«Coverage» (Speed: 4G LTE y 5G donde esté disponible · Networks: operadores del destino), '
        + 'botón magenta «Transfer this trip» (mismas condiciones que en la card: no Active, no en '
        + 'transferencia) y «General information» con «About your order». NO lleva instalación, ni '
        + 'métodos, ni ICCID, ni la hoja de tips al entrar: todo eso es de la eSIM y vive en su '
        + 'pantalla. Sin dato de operadores para el destino se dice «Holafly partner networks, '
        + 'assigned automatically for the best signal» en vez de inventar redes. Consecuencia '
        + 'declarada: el raíl de herramientas M01 no aparece en el detalle de un trip reutilizable '
        + '(las herramientas son de la eSIM, no del viaje) — pendiente de decidir dónde vive en M02.'
        + ' DECISIONES DE FERNANDA · 15-sep-2026 (auditoría contra la especificación canónica de Producto). (a) ALWAYS ON ES RESPALDO Y SE ESCONDE: su tarjeta/fila sólo aparece cuando NO hay plan ni trip activo o en uso. Con algo consumiéndose NO se pinta — esto REVIERTE el insumo del 14-sep («respaldo permanente, siempre visible, en modo de respaldo con su nota»), que queda superseded; la cara «de respaldo» y su nota desaparecen de la plantilla. Sigue exigiendo la eSIM INSTALADA, y ahora también en Producción, donde el flag `ao` se pintaba sin ninguna eSIM comprada (medido el 15-sep con `orders: []`). (b) EL PLAN NO TIENE ESTADO «ENDED»: un plan terminado no tiene tarjeta en Purchases ni en Home, pasa al historial y allí no lleva estado. (c) TRANSFERENCIA PENDIENTE: bloquea SÓLO ese trip; los demás trips de la misma eSIM siguen siendo transferibles (queda como estaba, confirmado). (d) LOS TRIPS NO TIENEN FECHA DE FIN: gobiernan los DÍAS, el consumo arranca el viaje y la fecha de fin se deriva de ahí. No existe un «vencido sin gastar»: lo único que termina un viaje es agotar los días. (e) PERIODICIDAD: Monthly · Quarterly · Annual, y así se leen en la fila del plan y en el historial («Quarterly plan» ya no se leía como «Monthly plan»); `planCiclo` las hace alcanzables en el controlador. (f) DESINSTALAR LA eSIM no está diseñado y no se diseña: quien desinstala tiene que llamar a soporte. Caso declarado sin pantalla. (g) Las contradicciones de COPY de Always On entre Producción y Septiembre («1GB of extra data» / «Resets every month» / «after your trip ends») NO se corrigen: son un error real de la comunicación de producto hoy y el prototipo lo reproduce a propósito, como `singularDiasIncorrecto`.'
        + ' DECISIONES DE FERNANDA · 18-sep-2026 (revisión navegando septiembre). (h) LOS DÍAS SON DEL VIAJE, no de la eSIM: cada trip lleva sus días consumidos (`reTripDays`, id → días), así que con varios viajes comprados Home y Purchases pintan el MISMO número — antes había un contador global y cada superficie lo atribuía a un viaje distinto. El par `reActive`/`reDaysUsed` sigue valiendo como atajo del viaje que gobierna un flujo. (i) SÓLO LOS PEDIDOS REUTILIZABLES ENTRAN EN «MY eSIM»: un pedido normal pendiente (la eSIM Europe del fixture) se pinta como tarjeta suelta al lado, no dentro de la card; entraba cualquier pedido pendiente y con dos del mismo destino la hoja de transferencia ofrecía dos filas indistinguibles. (j) UN TRIP SÓLO «READY TO USE» NO DESPLAZA A ALWAYS ON: la prioridad de Home pierde el escalón «trip listo» y queda igualada con Purchases (Always On se esconde sólo si algo se está consumiendo). (k) PLAN TERMINADO O VIAJE AGOTADO = ciclo de Always On RECIÉN EMPEZADO (0%), nunca al 80%: el 80% es otro estado (respaldo casi agotado, el que saca «Renew plan») y tiene su propio eje en el controlador (flujo `alwaysOn`, paradas 0% y 80%). (l) VOCABULARIO ÚNICO DE ESTADO: «Active» para lo que consume y «Ready to use» para lo instalado sin consumir, igual en Home y en Purchases. Producción se queda con «In use». (m) UNA CUENTA RECIÉN CREADA NO TIENE COMPRAS (vale para cualquier mes): el alta vacía pedidos, plan y estado de eSIM del fixture; lo comprado como invitado se queda. Y COMPRAR NO ABRE SESIÓN: el invitado sigue invitado tras pagar, así que «Go to my purchases» lo lleva a Purchases con la opción de loguearse, y sin sesión el historial no pinta el fixture. (n) EL FIXTURE DE SEPTIEMBRE DESCRIBE LO QUE EL TIPO DE USUARIO DICE TENER, y nada más: UN viaje sembrado (Japan 5d, no dos destinos), SIN plan —el plan existe sólo si el estado lo declara: escenario de plan, flujo `plan` o comprado en el prototipo— y SIN la eSIM vieja de Producción (el pedido pendiente del fixture, Europe 7d, ya no se pinta como tarjeta suelta; su historial sí se queda). (o) El eje de Always On del controlador se ofrece sólo donde su tarjeta se pinta de verdad (sujeto `alwaysOn`, medido) y tiene tres paradas: 0% · 20% · 80% (el 80% es el que saca «Renew plan»).' },
]);

;
// ---- roadmap/M02-2026-09/features/airhelp.js
// ---- Septiembre 2026 (M02) · AirHelp add-on de la eSIM reutilizable ----------------------
// Nace de DOS Figmas + el spec funcional «AirHelp Add-on for Reusable eSIM»:
//  · «eSIM reusible - Airhelp + Reusable eSIM - septiembre 2026» (sección «Airhelp») — el
//    tramo POST-COMPRA: pestaña «Extras» en Purchases, detalle del producto y FAQs.
//  · «Show Airhelp add-on on eSIM checkout» (New Services · Airhelp Integration) — la OFERTA
//    en el checkout: la tarjeta con sus cuatro estados, la hoja «Airhelp benefits:» y la
//    sección «Other products» del resumen del pedido. El Comité de Entrega del
// 04-sep ya lo señaló como hueco del roadmap («AirHelp — DELAYED 1 MONTH, launched 01-sep,
// add-on en el checkout (app + web), producto independiente de la eSIM, acceso desde My
// Purchases, reembolsos parciales separados»): este bloque lo cierra.
//
// LO QUE YA EXISTÍA Y LO QUE AÑADE: el catálogo de extras de partner (`pago.extras`, con
// «Airhelp+» a 2.99 €/viajero) y su suma al total del checkout son de Producción, pero NO
// tenían superficie: no había forma de añadir el add-on ni de verlo después. M02-airhelp
// pone las cinco caras del modelo de estados del spec §5 sobre esos mismos datos.
//
// DECISIONES donde el Figma no llegaba, o no coincidía con el spec:
//  · DOS PESTAÑAS, «eSIM» y «Extras», y la segunda se llama así porque en el Figma iba sin
//    nombrar («Label»): es la palabra que la app ya usa en la confirmación y en el recibo. El
//    Figma dibuja un tercer segmento, pero SEPARAR EL PLAN DE LA eSIM contradice lo que M02
//    selló —UNA eSIM que contiene todos los viajes Y el plan—, así que «eSIM» es Purchases tal
//    cual, con el plan como primera fila de «My eSIM». Corregido el 04-sep a petición de
//    Fernanda: la primera versión partía plan y eSIM en dos pestañas.
//  · CANTIDAD PROPIA: el add-on NO se cuenta por eSIMs. La hoja lo dice («This service is not
//    attached to your eSIM's plan or trips. It is personal»), así que lleva su propio contador
//    de viajeros, 1…5 —el «+» se apaga en 5— y en 1 el botón de la izquierda es una PAPELERA
//    que lo quita del pedido. Tarifa 9.50 €/viajero, literal del Figma (antes 2.99 del
//    catálogo de extras, que era una cifra vieja del prototipo).
//  · ESTADO «Active» EN EL DETALLE: el spec §4/§5 exige que la pantalla refleje el estado del
//    add-on; el Figma no dibuja ninguno. Se añade UNA etiqueta en el detalle, declarada.
//  · «N travelers covered» en plural. El Figma escribe «5 traveler covered» (errata).
//  · COBERTURA: los títulos «Compensation support up to €600» y «Fast €150 payout per lost or
//    delayed bag» son literales del Figma; los otros dos (y las descripciones) son redacción
//    nuestra, porque el .fig no expone su texto. Pendiente de validación de contenido.
//  · FAQs: las 9 preguntas son literales y la primera respuesta también (recompuesta: en el
//    Figma arranca a media oración). Las otras 8 respuestas son nuestras.
//  · DESTINOS DEL FIGMA: «Democratic Republic of the Congo» no está en el catálogo de 48
//    destinos del prototipo; los escenarios usan destinos que sí existen.
//  · ARTE: el wordmark de AirHelp es el bitmap del propio .fig (`assets/M02-airhelp/`). La
//    ilustración de las FAQs (asiento de avión con ventanilla) no está en la librería del DS:
//    se usa `girl-airplane-seat`, que es la pieza más cercana. Hueco de material declarado.
//  · SALIDAS A AIRHELP: «Claim coverage», la asistencia 24/7 y los dos textos legales son de
//    AirHelp, no nuestros. Avisan con un toast y la app no navega — misma frontera que el
//    seguro de Intermundial.
HOLAFLY_registerFeatures([
  { id: 'M02-airhelp', version: 2, screen: 'purchases', owner: 'Fernanda',
      desde: 'M02', extiende: 'purchases',
      screens: ['checkout', 'purchases', 'receipt', 'airhelpDetail', 'airhelpFaqs'],
      addsScreen: { key: 'airhelpDetail', label: 'Extra product details' },
      addsScreens: [
        { key: 'airhelpDetail', label: 'Extra product details' },
        { key: 'airhelpFaqs', label: 'Airhelp FAQs' },
      ],
      label: 'AirHelp add-on de la eSIM reutilizable · oferta en el checkout (ver ≠ añadir), el add-on como parte del pedido, pestaña «Extras» en Purchases, detalle del producto y FAQs',
      notes: 'UN ADD-ON POR PEDIDO, NO POR DESTINO (spec §1): una eSIM reutilizable puede llevar '
        + 'varios destinos en la misma compra y AirHelp se compra UNA vez para ese pedido. La '
        + 'cobertura cuenta VIAJEROS (el nº de eSIMs del pedido), no destinos, así que añadir un '
        + 'segundo destino a la misma compra no duplica el add-on ni su importe.\n'
        + 'VER NO ES AÑADIR (spec §2): en el checkout la tarjeta de AirHelp tiene DOS acciones '
        + 'distintas y sólo una escribe en el pedido — «What\u2019s does it include?» abre la hoja '
        + '«Airhelp benefits:» (seis beneficios, los dos textos legales y el asterisco de aprobación) '
        + 'y no toca el carrito; «Add» es lo único que mete el add-on. La tarjeta tiene CUATRO caras, '
        + 'las del Figma: sin añadir (wordmark + Tag «Flight and luggage protection», el gancho '
        + '«Protect your trip: Get up to €650…», el enlace centrado, y el pie con el precio y el botón '
        + 'magenta «Add»); y añadida con 1, 2 y 5 viajeros — Tag verde «Added» y el contador propio en '
        + 'el pie, donde el precio grande es el TOTAL (tarifa × viajeros) y debajo va la tarifa '
        + 'unitaria. En 1 viajero el botón izquierdo es una papelera: bajar de 1 es quitarlo.\n'
        + 'EL RESUMEN DEL PEDIDO abre la sección «Other products» con la línea «Airhelp · Flight & '
        + 'luggage protection xN» y su importe en Tag, y el total ya la incluye.\n'
        + 'PERSISTENCIA (spec §3): la elección vive en el carrito (`extras`), no en la pantalla, así '
        + 'que volver atrás al destino, al calendario o a los datos personales la conserva, igual que '
        + 'conserva días, eSIMs y divisa. Al pagar, el add-on se SELLA EN EL PEDIDO con su importe '
        + '(`extras: [{ id, importe }]`): un pedido cerrado no se recalcula con el carrito.\n'
        + 'DESPUÉS DE COMPRAR (spec §4): el pedido es la única verdad. Purchases gana una cabecera '
        + 'de pestañas «eSIM · Plans · Extras» que SÓLO existe si hay AirHelp comprado; «Extras» '
        + 'lista un producto por pedido con add-on (marca, «Flight and luggage protection» y los '
        + 'viajeros cubiertos) y abre el detalle. El recibo saca su línea «(N) x Airhelp+ Flight and '
        + 'luggage assistance» con el importe cobrado, y la línea del destino deja de llevárselo '
        + 'todo: subtotal = destino + extras, que es lo que se pagó.\n'
        + 'DETALLE DEL PRODUCTO: wordmark de AirHelp, «Flight and luggage protection», viajeros '
        + 'cubiertos, ID de cobertura derivado del pedido (no aleatorio: no cambia entre renders), '
        + 'etiqueta de estado «Active», «Claim coverage» en magenta —no cobra, sale a AirHelp—, la '
        + 'tarjeta «Coverage» con las cuatro coberturas, los dos textos legales y el asterisco de '
        + 'aprobación, y «General information» con tres filas: FAQs (pantalla propia), 24/7 AirHelp '
        + 'assistance (sale a AirHelp) y About your order (abre el recibo DE ESE pedido).\n'
        + 'ESTADOS (spec §5): no se pintan pantallas por estado, son ramas del mismo dato. Sin '
        + 'add-on en el carrito → el checkout ofrece y nada más (AirHelp Available); añadido → línea '
        + 'en el resumen y total actualizado (Selected); pagado → producto en Extras y detalle '
        + '«Active»; sin comprar nunca → no hay pestaña, no hay producto y el recibo no lleva línea. '
        + 'Un pago fallido no crea pedido, así que tampoco cobertura.\n'
        + 'AIRHELP NO ES HOLAFLY: el claim, la asistencia 24/7 y los términos los gestiona AirHelp. '
        + 'Se avisa con un toast que nombra la acción y la app no navega a ninguna parte — no se '
        + 'simula un navegador dentro del marco (misma convención que Intermundial). La FAQ 1 lo '
        + 'dice explícitamente: se compra en Holafly, lo atiende AirHelp.\n'
        + 'SIN CONEXIÓN: la oferta, el detalle, la cobertura y las FAQs se pintan (son contenido de '
        + 'contrato, estático), pero «Add» no escribe y «Claim coverage» no sale: toast de error y '
        + 'estado intacto. Un add-on que no ha salido del dispositivo no se anuncia como comprado.\n'
        + 'ABIERTO, para el equipo: (1) los dos títulos de cobertura y las 8 respuestas de FAQ que '
        + 'no están en el Figma necesitan validación de contenido; (2) el reembolso parcial de '
        + 'AirHelp por separado (deck del Comité, 04-sep) no tiene pantalla: cuando exista, entra en '
        + 'el flujo de M02-cancel-order, no aquí; (3) el precio 2.99 €/viajero es el del catálogo del '
        + 'prototipo, no la tarifa contractual; (4) el Figma no dibuja la cara «pendiente de '
        + 'validación de pago» del add-on: en el prototipo un pedido sólo nace tras un pago con '
        + 'éxito, así que ese estado no es alcanzable y no se inventa.' },
]);

;
// ---- roadmap/M02-2026-09/features/transfer-receiver.js
// ---- Septiembre 2026 (M02) · Receptor de una transferencia -----------------
// La otra mitad de [SB-7397]: el emisor ya vive en `M02-reusable-esim`; esto es
// lo que le pasa a QUIEN RECIBE el trip. No es un tipo de usuario nuevo: es una
// pantalla nueva a la que llega el usuario que ya tenemos (sin cuenta, con eSIM
// instalada o con eSIM sin instalar), y los tres flujos son la MISMA pantalla
// con tres arranques distintos → tres escenarios, no tres pantallas.
HOLAFLY_registerFeatures([
  { id: 'M02-transfer-receiver', version: 2, screen: 'acceptTransfer', owner: 'Fernanda',
      desde: 'M02', screens: ['acceptTransfer'],
      requires: ['M02-reusable-esim'],
      addsScreen: { key: 'acceptTransfer', label: 'Accept transfer (receiver)' },
      label: 'Accept transfer · el receptor acepta (o rechaza) el trip que le enviaron',
      notes: 'Se llega por el enlace del correo, no desde la app: en el prototipo, por deep link '
        + '(?screen=acceptTransfer&estado=…) o por el selector de pantalla del controlador con '
        + 'septiembre activo. Una sola pantalla con tres arranques, que son los tres flujos del '
        + 'feature: (1) SIN CUENTA → primero crea cuenta con su email y al crearla acepta; '
        + '(2) CON CUENTA y eSIM INSTALADA (referencia 03-sep) → «Hey traveler!» + la tarjeta del '
        + 'trip + «Keep in mind:» con las tres cosas que cambian su comportamiento (los datos se '
        + 'activan en destino · no borrar la eSIM, que admite mas trips y planes · 1GB de reserva '
        + 'al mes al acabar el viaje) y «Continue» → dialogo «Accept transfer and receive trip» → '
        + 'el trip entra en su eSIM como un trip mas, sin instalar nada; (3) CON CUENTA y eSIM SIN INSTALAR → '
        + 'acepta y el trip entra igual, pero el cierre ofrece instalar la eSIM (mismo flujo de '
        + 'instalación de M02: pantalla de eSIM settings en su cara de instalación). El trip '
        + 'aceptado NO llega como eSIM suelta: se suma a «My eSIM», que es la regla de la feature '
        + 'reutilizable, y llega marcado como RECIBIDO: un trip aceptado por transferencia NO se '
        + 'puede volver a transferir (no ofrece «Transfer this trip» ni en la card ni en su ficha), '
        + 'porque la cadena de transferencias acaba en quien lo acepta. RECHAZAR es una salida de primera clase en los tres: deja la pantalla en '
        + '«Trip declined», avisa de que el trip vuelve a quien lo envió (que es exactamente la '
        + 'rama «no aceptada» que el emisor ve como «Trip returned: [email] didn\'t accept the '
        + 'transfer.») y devuelve a Home. Sin conexión no se acepta ni se rechaza: toast de error '
        + 'y la pantalla se queda como estaba. El alta/verificación real del email vive fuera de '
        + 'la app (el enlace del correo ya es la prueba de que ese email existe), así que la '
        + 'pantalla no vuelve a verificar el email. FIRST OPEN al detalle (flujo de Agustina, '
        + '03-sep): el enlace se VALIDA antes de pintar nada («We are validating your '
        + 'information · This will take a moment…»); si ha caducado la pantalla es «This link '
        + 'expired» + la tarjeta del trip y la unica salida es «Explore destinations» (el trip ya '
        + 'volvio a quien lo envio: no hay nada que aceptar). Con el enlace vivo se pide el alta '
        + 'completa —nombre, apellido, email y pais de residencia (hoja con buscador y bloque '
        + '«Popular»)— con dos consentimientos de los que SOLO los T&C son obligatorios; '
        + '«Continue» abre el dialogo «Create account and accept eSIM» (alta y aceptacion son una '
        + 'sola decision) y al confirmar se aterriza en PURCHASES con el aviso «You accepted a '
        + 'Holafly eSIM. Install it now to get connected.». NINGUN flujo tiene pantalla de exito '
        + 'propia: aceptar termina siempre en Purchases con aviso («Trip accepted! It has been '
        + 'added to your account.» con la eSIM instalada; «Trip accepted! Install your eSIM to get '
        + 'connected.» si queda instalarla), porque el resultado de aceptar es la compra. RECHAZAR se confirma SIEMPRE en '
        + 'dialogo («Decline this transfer?» → «Yes, decline» / «No, continue») porque el trip '
        + 'vuelve al emisor y no se deshace; despues, «Transfer declined» + «Explore '
        + 'destinations». La tarjeta TRIP TRANSFER (destino, dias y quien lo envia) acompana todos '
        + 'los pasos menos el de aceptado. PENDIENTE de decidir: enlace ya aceptado.' },
]);

;
// ---- roadmap/M02-2026-09/features/online-doctor.js
// ---- Septiembre 2026 (M02) · Online Doctor / 24/7 Healthcare ---------------
// Nace del flujo «Meeting Doctors». El beneficio viene INCLUIDO en el viaje: no es un
// add-on de pago ni cambia el precio, así que no toca el cálculo del total ni el
// selector de días/eSIMs. En la PDP aparece en dos sitios —fila destacada dentro de
// «eSIM details» y tarjeta «Included free with your trip»— y los dos abren la MISMA
// hoja de detalle («Meeting doctors · 24/7 Healthcare»). Cerrar con la X vuelve al
// flujo de compra con la selección intacta (la hoja es estado propio, no de pantalla).
// Nota de roadmap: el Sheet sitúa «Online Dr.» en M05 (dic-2026) como add-on de
// checkout. Fernanda lo pide en septiembre y como beneficio incluido: nace en M02.
HOLAFLY_registerFeatures([
  { id: 'M02-online-doctor', version: 2, screen: 'country', owner: 'Fernanda',
      desde: 'M02', extiende: 'country',
      screens: ['country', 'checkout', 'confirm', 'payError', 'purchases', 'esimDetail', 'benefitDetails', 'doctorConsult', 'doctorFaqs'],
      addsScreen: { key: 'benefitDetails', label: 'Benefit details (Meeting Doctors)' },
      label: 'Online Doctor · 24/7 Healthcare included (PDP: fila destacada + tarjeta + hoja de detalle)',
      notes: 'Beneficio INCLUIDO, no add-on: no altera precio, días ni número de eSIMs. '
        + 'En la PDP nacen tres piezas: (1) fila «Healthcare 24/7 included» con Tag «New», ÚLTIMO ítem de la '
        + 'lista de la pestaña «eSIM details» (detrás de Virtual location) y sólo en ella, en '
        + 'píldora (radius 999) con degradado blanco→verde→baby-blue y borde baby-blue-300; '
        + '(2) tarjeta «Included free with your trip · 24/7 access to telemedicine for '
        + 'healthcare and wellbeing services» bajo el selector de plan, con flecha de acción; '
        + '(3) hoja «Meeting doctors · 24/7 Healthcare» con la descripción (300+ especialistas, '
        + 'receta digital tras la llamada) y tres pilares: No appointment needed · Quick answers '
        + 'in minutes · 24/7 chat and video call. Los dos disparadores abren la misma hoja. '
        + 'REGLAS: cerrar con la X no reinicia días, eSIMs, divisa ni pestaña; la hoja no bloquea '
        + 'el Checkout (la barra fija sigue debajo del scrim, se llega a ella tras cerrar). '
        + 'Sin conexión (escenario offline) la fila y la tarjeta se siguen pintando —el beneficio '
        + 'es contractual, no un dato que se consulte— y la hoja abre igual: su contenido es '
        + 'estático. En «Coverage» no aparece la fila: la pestaña describe red, no beneficios. '
        + 'CHECKOUT [03-sep]: el beneficio persiste en el resumen del pedido como una fila más de '
        + 'lo comprado, informativa (no navega: el resumen no abre hojas) y sin tocar el total. '
        + 'Tres caras: (1) Order summary del Checkout, fila «24/7 Healthcare» con Tag success '
        + '«Included» bajo la de días; (2) Confirmation («You are all set»), idéntica — el beneficio '
        + 'ya está activo con el viaje comprado; (3) Payment error, misma fila con Tag NEUTRO «Not '
        + 'active yet»: sin cobro no hay beneficio activo, y el verde afirmaría lo contrario. '
        + 'Geometría del resto de la tarjeta sin cambios (x1 y precio donde ya estaban).\n'
        + 'PENDIENTE (siguiente tanda, no en este bloque): la ventaja visible en My Purchases; '
        + 'PDP de plan limitado (lista de días con radio) no existe todavía en el prototipo.\n'
        + 'POST-COMPRA [SB-11892] (03-sep): el beneficio comprado se ve en la FICHA DE LA eSIM. '
        + 'Sección «Benefits included in your trip» (antes de «General information») con la fila '
        + '«Health & wellbeing · Access medical professionals anytime by Meeting Doctors», que abre '
        + 'BENEFIT DETAILS: marca MeetingDoctors, «Access medical professionals anytime» + ID del '
        + 'beneficio, «Talk to a doctor» con dos servicios (General medicine 24/7 · EN + ES; '
        + 'Veterinary Daily · ES) y «General information» con FAQs y Prescription availability. '
        + 'REGLA DE DESTINO: la consulta sólo existe en destino — con el viaje sin empezar la '
        + 'ficha del servicio no ofrece formulario, avisa («These services will be available once '
        + 'you arrive at your destination.»); los servicios se entran igual, porque el beneficio ya '
        + 'está comprado y un botón muerto no explica nada. En destino, la ficha del servicio pide '
        + 'idioma de consulta y ubicación actual, exige aceptar T&C para encender «Talk to a '
        + 'doctor» y lista «What’s included» (chat en tiempo real · e-prescription · informe '
        + 'médico · multilingüe). La hoja «Prescription availability by region» es contenido de '
        + 'contrato (Europa y LATAM con receta e informe; Cuba/Nicaragua/Haití con solicitud de '
        + 'receta e informe; Estados Unidos sin receta, con informe) y abre también sin conexión. '
        + 'TRIP TRANSFERIDO (03-sep): mientras el trip está en «Processing transfer» la sección '
        + 'del beneficio NO se pinta en su ficha: si el destinatario acepta, la consulta es suya. '
        + 'Si la transferencia se rechaza el trip vuelve Ready to use y el beneficio vuelve con '
        + 'él; un trip RECIBIDO por transferencia SÍ lo lleva — el beneficio viaja con el trip, '
        + 'no con quien lo compró. Regla en `doctor.tripOwned` (render.js).\n'
        + 'TRIP EN USO [03-sep]: la tarjeta del trip anuncia el beneficio con la fila '
        + '«Healthcare 24/7 included» (marca MeetingDoctors en círculo baby-blue) SÓLO cuando el '
        + 'viaje está en curso — eSIM instalada y consumiendo días —, que es la única situación en '
        + 'la que la consulta está disponible. Vale para las dos caras del trip: la tarjeta suelta '
        + 'de Purchases (producción) y la fila del trip dentro de «My eSIM». Es una fila MÁS en la '
        + 'tarjeta: no cambia pill, barra ni geometría. El flag se lee en `renderVals` '
        + '(`healthcare`), no con un sc-if dentro del bloque de la eSIM reutilizable (regla 10). '
        + 'Escenario de Purchases `trip-en-uso-doctor`: United States 5 días, eSIM instalada, '
        + '2/5 días consumidos — abrir el trip lleva al tramo EN DESTINO del flujo.\n'
        + 'PENDIENTE de la siguiente tanda: lista de médicos disponibles, videollamada y chat '
        + '(hoy «Talk to a doctor» confirma con un toast), la fila del beneficio dentro de Trip '
        + 'details de la eSIM reutilizable (bloque de M02-reusable-esim: se pide a su dueño, '
        + 'regla 2) y la línea «Healthcare 24/7 included» en la tarjeta de Purchases.' },
]);

;
// ---- roadmap/M02-2026-09/features/health-covered.js
// ---- Septiembre 2026 (M02) · Health Covered (Telehealth post-compra) --------------------
// Nace del Figma «New Services · Wireflows» (fileKey phLwoXtHZV735Xt2oXVZmW), enlazado por la
// iniciativa del roadmap «Meeting Doctors - Include service on trip value» (SB-9317, plan sep-2026).
// Frames: 188:30130 (Purchases · tarjeta «Your Health Covered 24/7»), 221:42863 (hoja «Expand your
// coverage» con calendario), 188:32849 (Health Covered · antes de llegar), 188:35502 / 387:25137
// (Health Covered · en destino: Emergency · Video Call · Chat now · Vet Service · Recent consultations).
// Es una definición NUEVA del hub que M02-online-doctor ya implementa como «Benefit details»: por eso
// nace optIn (apagada por defecto) hasta que producto confirme si sustituye a Benefit details. Se
// enciende desde el estudio (Release · Enable) con ?ff=+M02-health-covered.
// SUPUESTOS DE PROTOTIPO (el Figma no los especifica): Emergency, Video Call, Chat now y Vet Service
// muestran un aviso en vez de llamar; la consulta reciente es sintética; el calendario usa el mes del
// viaje del fixture; «Apply» guarda el rango y lo enseña en el hub y en la tarjeta.
HOLAFLY_registerFeatures([
  { id: 'M02-health-covered', version: 2, screen: 'purchases', owner: 'NV - New Services',
      desde: 'M02', extiende: 'purchases', optIn: true, requires: ['M02-online-doctor'],
      screens: ['purchases', 'healthCovered'],
      addsScreen: { key: 'healthCovered', label: 'Health Covered (Telehealth)' },
      label: 'Health Covered · Telehealth post-purchase (Figma New Services: Purchases card, Expand your coverage, Health Covered hub)',
      figma: { fileKey: 'phLwoXtHZV735Xt2oXVZmW', file: 'New Services', page: 'Wireflows', nodes: ['188:30130', '221:42863', '188:32849', '188:35502', '387:25137'] },
      notes: 'optIn hasta que producto decida si sustituye a Benefit details (M02-online-doctor).' },
]);

;
// ---- roadmap/M02-2026-09/features/payment-methods.js
// ---- Septiembre 2026 (M02) · Update payment methods (subscriptions & trips) --------------
// Nace del Figma «Change payment method / Card Expires / View payment methods…» + spec
// funcional (03-sep). Gestión de tarjetas DESDE EL PERFIL, no desde el checkout: ver, añadir,
// editar, borrar y elegir la tarjeta por defecto que cobra la suscripción y los viajes.
//
// DECISIONES DE FERNANDA (03-sep) donde el spec y el prototipo no coincidían:
//  · El ALTA la hace la hoja NATIVA del proveedor (Adyen), no un formulario nuestro: el spec
//    §2 pedía formulario propio para las dos cosas; el Figma sólo tiene la hoja nativa. El
//    formulario propio se queda SÓLO para EDITAR una tarjeta ya guardada.
//  · Borrar la única tarjeta con suscripción activa SÍ se permite («Remove anyway» + aviso +
//    banner «Your plan is at risk»): manda el prototipo, no el §8 del spec.
//  · Una tarjeta nueva va al FINAL de la lista y NO desplaza al default.
//  · El radio es BORRADOR: el default se confirma con «Save changes» (§3 aplicado con
//    confirmación explícita, no al tocar).
//  · Label del CTA de la lista: «Add payment method» (en el Figma iba sin texto).
HOLAFLY_registerFeatures([
  { id: 'M02-payment-methods', version: 2, screen: 'paymentMethods', owner: 'Fernanda',
      desde: 'M02', extiende: 'profile',
      screens: ['profile', 'paymentMethods', 'paymentCardEdit', 'home', 'planDetail'],
      addsScreen: { key: 'paymentMethods', label: 'Payment methods' },
      addsScreens: [
        { key: 'paymentMethods', label: 'Payment methods' },
        { key: 'paymentCardEdit', label: 'Edit card' },
      ],
      label: 'Update payment methods · lista de tarjetas en el perfil (default, alta, edición, borrado en 3 casos) + banner de plan en riesgo',
      notes: 'MODELO ÚNICO (spec §7): una sola lista `pmCards` con UNA tarjeta `def: true`. '
        + 'Todas las caras del feature leen de ahí — la lista del perfil, el banner de Home y la '
        + 'fila «Manage payment method» del detalle del plan —; no hay pantallas por estado.\n'
        + 'ENTRADA: Profile › Payment methods (sección Profile, tras «Purchase receipts»). '
        + 'También se llega desde el detalle del plan («Manage payment method», bajo Plan details) '
        + 'y desde el banner de riesgo de Home («Update payment method»).\n'
        + 'DEFAULT: el radio deja la elección en BORRADOR y «Save changes» la confirma; mientras no '
        + 'se confirma, la suscripción sigue cobrando en la tarjeta anterior. Una tarjeta CADUCADA '
        + 'no puede ser default: su radio va deshabilitado y su fecha se pinta como hueco vacío '
        + '(Figma «Card Expires»). Si la que caduca ERA la default, la suscripción se queda sin '
        + 'tarjeta y aparecen los dos avisos: banner de riesgo en la lista y en Home. El PLAZO del '
        + 'aviso se deriva del PRÓXIMO cobro (`planFlow.suscripcion.proximaFactura` = 29-ago-2026, '
        + 'rodada al siguiente ciclo si alguna vez quedara atrás), no del literal «15 Jul» del '
        + 'Figma, que contra el reloj del prototipo (TODAY = 23-jul-2026) pedía '
        + 'actuar antes de una fecha pasada (E8: cada cifra calculada, no ilustrada).\n'
        + 'ALTA — FRONTERA DE SISTEMA: la hoja de tarjeta es NATIVA del proveedor (Adyen). Se pinta '
        + 'en claro y con los campos no operativos, igual que la hoja de pago del checkout: se '
        + 'representa para poder testar el flujo, no se diseña ni se replica. Al volver con éxito, '
        + 'la tarjeta nueva se añade AL FINAL y NO se convierte en default; toast «New card added.».\n'
        + 'EDICIÓN (formulario propio): titular, número ENMASCARADO y bloqueado (el PAN no vive en '
        + 'el estado del cliente — spec §7, tokenización), caducidad MM/YY, CVC y ZIP, más el toggle '
        + '«Set as primary payment method for subscriptions & trips». Validación inline por campo y '
        + '«Save changes» inactivo hasta que todo es válido Y algo ha cambiado. Volver con cambios '
        + 'sin guardar pide confirmación («Discard unsaved changes?»); descartar no guarda nada.\n'
        + 'BORRADO — tres casos, y los distingue el DATO, no la pantalla: (1) tarjeta que no cubre '
        + 'la suscripción → «Do you want to remove this card?» + «Remove card»; (2) cubre la '
        + 'suscripción y hay otras → «This card covers your plan» con selector de sustituta + '
        + '«Switch and remove» (un solo paso: cambia el default y borra); (3) cubre la suscripción y '
        + 'es la última → «Your plan may be cancelled» + «Remove anyway», que SÍ borra y deja el plan '
        + 'en riesgo. Decisión de Fernanda contra el §8 del spec: se avisa, no se bloquea.\n'
        + 'PROCESO Y RESULTADO (spec §4): mientras `pmBusy` los botones quedan inactivos y los radios '
        + 'no responden (nada de doble envío). Éxito → la lista se actualiza al momento + toast. '
        + 'Fallo → InlineBanner de error en la lista («We couldn\u2019t remove your card ending in '
        + '****…», «We couldn\u2019t update your payment method.», «We couldn\u2019t add your card.») '
        + 'con reintento, y en el formulario los datos escritos NO se borran (§8).\n'
        + 'VACÍO: sin tarjetas y SIN suscripción → EmptyState «You have no cards saved yet» + «Buy a '
        + 'new eSIM» (las tarjetas se guardan comprando). Sin tarjetas y CON suscripción → el mismo '
        + 'vacío pero con el banner de riesgo y CTA «Add new card»: no es un estado neutro.\n'
        + 'SIN CONEXIÓN: la lista se pinta con el último dato conocido (offlineMantieneUltimoDato); '
        + 'cambiar default, borrar, añadir y editar fallan con el banner de error y reintento — nunca '
        + 'se confirma en local un cambio que no ha llegado al proveedor.\n'
        + 'FIXTURE: `pago.tarjetas` en holaflyData.js (Mastercard ****3391 Exp. 02/32 por defecto y '
        + 'Visa ****1245 Exp. 02/28), y `pago.suscripcion.metodo` se alinea con la tarjeta por '
        + 'defecto de esa lista (antes citaba una Visa 9864 que no existía en ninguna lista).\n'
        + 'PENDIENTE (no en este bloque): tarjeta por VIAJE distinta de la de la suscripción (hoy el '
        + 'default es uno para ambos, como en el Figma) y el «Change method» del detalle del plan, '
        + 'que en el Figma abre la misma hoja nativa del proveedor y vive en el bloque de Plans: se '
        + 'pide a su dueño (regla 2).' },
]);

;
// ---- roadmap/M02-2026-09/features/reusable-home.js
// ---- Septiembre 2026 (M02) · Reusable eSIM · HOME ------------------------
// Nace del Figma [SB-12000] «UI Home section — Use cases» + spec funcional de
// septiembre. NO es una Home nueva: es la MISMA Home de producción con la
// tarjeta de producto activo sustituida por el módulo «My eSIM». Todo lo demás
// (buscador «Add another destination», «Included with Holafly», Monthly plans,
// Short trips, bottom nav) ya estaba y no se toca.
// El módulo no tiene datos propios: lee `reusableEsim`, `rePlan` y Always On —
// los MISMOS que pinta Purchases—, así que Home y Purchases no pueden
// contradecirse. Lo único que decide Home es QUÉ se está usando.
HOLAFLY_registerFeatures([
  { id: 'M02-reusable-home', version: 2, screen: 'home', owner: 'Fernanda',
      desde: 'M02', extiende: 'home', screens: ['home'],
      requires: ['M02-reusable-esim'],
      replaces: [],
      label: 'Reusable eSIM en Home · módulo «My eSIM» con el ciclo de vida de la eSIM',
      notes: 'Figma [SB-12000] + spec funcional de septiembre. En septiembre la Home ES esta: '
        + 'el módulo «My eSIM» (título + pill de estado de la eSIM) SUSTITUYE a la tarjeta de '
        + 'producto activo de producción — mismo sitio, mismos datos, misma prioridad de origen. '
        + 'Sin la feature (Producción … M01) la tarjeta de producción vuelve intacta: no hay dos '
        + 'Homes, hay una con dos superficies (`hbCardOn` / `rh.on`, igual que `p.loginGuest` / '
        + '`p.loginLegacy` en M02-guest-account). Con eSIM reutilizable el buscador conserva su '
        + 'título «Add another destination» (ya era así con tarjeta). '
        + 'QUÉ ELIGE LA TARJETA (una sola, sin carrusel — lo sellado en M02 es UNA «My eSIM» que '
        + 'agrupa todos los trips y el plan): plan > trip consumiéndose > trip Ready to use > '
        + 'Always On > trip agotado. Regla del 14-sep (insumo de producto): un plan y un trip '
        + 'pueden consumirse A LA VEZ, y cuando pasa la tarjeta pinta el PLAN —nunca los dos '
        + 'juntos—, igual que prioriza producción. Sustituye a la prioridad de septiembre (V6, '
        + 'provisional) que ponía el viaje en uso por delante del plan. '
        + 'ESTADOS (los del Figma, uno por cara): '
        + '(1) eSIM PENDIENTE → pill ámbar «Pending installation», sub-tarjeta con marca + '
        + 'destino/plan + chevron, franja gris «Check installation tips to ensure a correct '
        + 'setup.», botón magenta «Install» (que NO instala: abre eSIM settings en su cara de '
        + 'instalación, igual que el Install de Purchases), «See all pending installations →» '
        + 'sólo con MÁS DE UN pendiente (lleva a Purchases) y el pie «Check installation tips». '
        + 'Con plan y trips pendientes a la vez manda el plan (prioridad de producción). '
        + '(2) READY TO USE → pill azul «Ready to use», barra de días vacía con «5 days» y '
        + '«Add more days» (verde: cobra). '
        + '(3) ACTIVE → pill verde «Active», barra «n/5 days used» (el color lo pone el DS: '
        + 'verde <40%, ámbar 40-70%, rojo ≥70% — el aviso de «pocos días» ES la barra, no un '
        + 'banner) y «Add more days». '
        + '(4) PLAN → pill «Active», nombre + «Monthly/Yearly payment · Renews → fecha»; Light '
        + 'saca barra «50% of 25GB» y «Upgrade to Unlimited»; Unlimited sin número saca «Activate '
        + 'phone number» (magenta: no cobra) y con número la fila del teléfono con copiar; '
        + 'cancelado saca el aviso ámbar + «Renew plan». '
        + '(5) ALWAYS ON → beneficio de RESPALDO de la eSIM instalada: 1GB cada 30 días que se '
        + 'consume cuando ningún plan ni trip cubre dónde está el usuario. Decisión de Fernanda del '
        + '15-sep, que revierte el insumo del 14-sep: la tarjeta sólo se pinta cuando NO hay plan ni '
        + 'trip activo o en uso; con algo consumiéndose no aparece. En Home es la 4ª prioridad de '
        + 'la TARJETA (manda lo que se está gastando), con pill «Active» y barra «x% of 1GB used · '
        + 'Renews every 30 days», y dos acciones, «Add new trip» '
        + '(verde) + «Get monthly plan» (secundario). En Purchases la fila sigue la MISMA regla que '
        + 'Home (eSIM instalada y nada en uso): ya no hay cara «de respaldo» visible ni su nota. '
        + '(6) AGOTADA sin Always On → pill ámbar «Expired», barra llena y «Add more days». Este '
        + 'estado NO está en el Figma: sale del §3 del spec (State 4 Expired/Depleted) y se '
        + 'resuelve en DÍAS, no en GB, porque el producto es datos ilimitados. Declarado (V6). '
        + 'TOP-UP: «Add more days» abre la PDP del destino del viaje ya vinculado a esta eSIM y '
        + '«Add new trip» abre el buscador — ni QR ni instalación en ningún caso (§4 y §8 del '
        + 'spec: la eSIM ya está en el dispositivo). El cuerpo de la tarjeta abre el detalle del '
        + 'MISMO producto que pinta (trip → Trip details, plan → plan detail), y el pie «At your '
        + 'destination but not connected?» abre la hoja de tips de producción. '
        + 'SINCRONIZACIÓN (§6 del spec, no está en el Figma): `rhSync` pinta un Skeleton del DS '
        + 'en el sitio del módulo (nunca un spinner: la geometría se conoce) y `rhFailed` deja la '
        + 'tarjeta con el último dato cacheado + banner «Sync failed – Tap to retry»; el reintento '
        + 'pasa por el skeleton y vuelve. Los datos NO se borran al fallar la sincronización. '
        + 'SIN eSIM REUTILIZABLE (invitado o usuario sin compras) no hay módulo: la Home es la de '
        + 'captación —buscador sin título, «Included with Holafly», Monthly plans, Short trips—, '
        + 'que es el State 1 del Figma y ya es producción. '
        + 'PENDIENTE, declarado: el carrusel multi-perfil del §5 del spec no se construye porque '
        + 'contradice lo sellado en M02-reusable-esim (UNA sola «My eSIM»); si Producto quiere '
        + 'varios perfiles reutilizables, es una decisión de alcance de M02-reusable-esim, no de '
        + 'esta superficie.' },
]);

;
// ---- roadmap/M02-2026-09/features/cancel-order.js
// ---- Septiembre 2026 (M02) · Cancelar un pedido y su reembolso ----------------
// Figma «Order cancellation flow» + especificación funcional de Fernanda (03-sep).
// La regla que gobierna todo el bloque: NO son pantallas independientes. Los seis
// dibujos del pedido (activo · cancelación iniciada · procesando · cancelado ·
// reembolso pendiente · reembolso hecho) son ESTADOS DE UN MISMO PEDIDO, y salen
// de un único registro por pedido (`cxl[id]` en el estado). La pantalla lee ese
// registro; no decide, no guarda una copia y no se duplica por estado.
HOLAFLY_registerFeatures([
  { id: 'M02-cancel-order', version: 2, screen: 'receipt', owner: 'Fernanda',
      desde: 'M02', extiende: 'receipt',
      screens: ['receipt', 'cancelTrip'],
      addsScreen: { key: 'cancelTrip', label: 'Cancel order (trip)' },
      label: 'Order cancellation · motivo, revisión del reembolso, procesado y estados del pedido en Order summary',
      notes: 'MODELO. Un solo registro por pedido —estado de cancelación, estado de reembolso, '
        + 'motivo, método elegido y fechas— gobierna el banner del Order summary, la hoja de '
        + 'estado, la línea «Refunded» del desglose y la disponibilidad de la propia acción de '
        + 'cancelar. Ninguna pantalla guarda su copia: cambiar el registro cambia las cuatro '
        + 'superficies a la vez.\n'
        + 'ENTRADA. Se cancela desde «Get help with your order» del Order summary de un VIAJE. '
        + 'Producción manda ahí a soporte («Contact customer service to cancel», pantalla '
        + '`cancelOrder`): desde M02 la fila abre el flujo. Producción no se toca — la fila de '
        + 'soporte sigue viva bajo `cxl.rowLegacy` y es lo único que se ve en Producción y en todos '
        + 'los meses anteriores a M02. '
        + 'Un cargo de PLAN sigue yendo a soporte también en M02: cancelar una suscripción no es '
        + 'cancelar un pedido (es `planCancel`, otra feature).\n'
        + 'PASO 1 · MOTIVO. «Why are you cancelling?» con seis motivos en radio, uno solo: '
        + 'Connectivity issues · Couldn\u2019t complete installation process · My device is not '
        + 'compatible · I don\u2019t need an eSIM right now · I\u2019m not satisfied with the service · '
        + 'Other. «Cancel order» nace DESHABILITADO y sólo se habilita al elegir motivo. Con '
        + '«Other» aparece un campo de texto (máx. 35 caracteres, placeholder «Please enter a '
        + 'reason to continue.»): es obligatorio, y el error («Required field» + borde de error) '
        + 'se muestra al INTENTAR continuar, no antes. «Contact support» es la salida secundaria '
        + 'del paso y no cancela nada.\n'
        + 'PASO 2 · ELECCIÓN DE REEMBOLSO. «Refund request · What do you prefer?» con dos '
        + 'tarjetas: «Get a voucher» (tag «Immediately») y «Get my money back» (tag «5 - 10 '
        + 'business days»), cada una con su importe y su «Learn more». Elegir una NO confirma: '
        + 'lleva al paso 3.\n'
        + 'PASO 3 · REVISIÓN. La tarjeta elegida, marcada con el check verde, bajo su propio '
        + 'título («Receive the money in your account» para dinero) y con «Confirm refund» como '
        + 'única acción. La hoja «About money refund» (6 meses para pedirlo · 5-10 días al método '
        + 'original · soporte si el método cambió · Refund Policy) abre desde «Learn more».\n'
        + 'PASO 4 · PROCESADO. «Confirm refund» entra en estado de carga EN EL PROPIO BOTÓN '
        + '(loading del DS, botón deshabilitado): mientras dura, un segundo toque no hace nada — '
        + 'no hay forma de enviar la petición dos veces. Resuelve a éxito o a error; nunca se '
        + 'queda en carga.\n'
        + 'RESULTADO. Éxito → se vuelve al ORDER SUMMARY del mismo pedido, ya cancelado, y se '
        + 'abre la hoja de estado: el resultado es el pedido, no una pantalla de felicitación. '
        + 'Dinero → «Processing refund» (banner ámbar); voucher → «Refunded» (banner verde) '
        + 'porque el voucher es inmediato. Error → se vuelve al Order summary con el banner rojo '
        + '«Refund error. Please try again.» y «Retry», que reabre el flujo EN EL PASO 3 con el '
        + 'motivo y el método intactos: el error tiene salida, no devuelve al usuario a la nada.\n'
        + 'ATRÁS NO REINICIA. La flecha atrás recorre los pasos (revisión → elección → motivo → '
        + 'Order summary) conservando motivo, texto de «Other» y método. Salir del flujo y volver '
        + 'a entrar conserva también lo elegido: sólo se pierde al confirmar (queda en el '
        + 'registro) — y hasta confirmar el pedido NO cambia de estado.\n'
        + 'ESTADOS EN ORDER SUMMARY (una pantalla, cuatro caras): banner con acción «Details» '
        + '→ hoja «Cancellation status» (cancelado sin reembolso: tag + motivo + «Cancelled on») '
        + 'o «Cancellation and Refund status» (con reembolso: tag + motivo + «Requested on» + '
        + 'caja del importe, ámbar mientras se procesa y verde al completarse). El pedido '
        + 'cancelado añade «Date of cancellation» a la tarjeta del pedido y una línea «Refunded '
        + '+importe» al desglose. «Buy again», «Download receipt» y «Request invoice» siguen '
        + 'estando: un pedido cancelado sigue siendo un justificante.\n'
        + 'CANCELAR DOS VECES NO EXISTE. Con registro de cancelación la fila «Cancel order» no se '
        + 'pinta (no se deshabilita: no hay nada que ofrecer), y el estado se consulta por '
        + '«Details».\n'
        + 'PENDIENTE / REEMBOLSO COMPLETADO. El paso de «pendiente» a «completado» es un evento '
        + 'del backend, no una interacción: es direccionable por escenario '
        + '(`reembolso-hecho`), no por un botón que el usuario no tendría.\n'
        + 'SIN CONEXIÓN. No se confirma nada: toast de error y el flujo se queda como estaba '
        + '(ni registro, ni cambio de estado del pedido).\n'
        + 'DELTAS DECLARADOS FRENTE AL FIGMA (manda el DS, regla 8): (1) el tag rojo «Order '
        + 'cancelled» se pinta con `Tag tone="magenta"` — el `Tag` del DS no tiene tono de error '
        + '/ destructivo, y se pide como hueco de DS; (2) la línea «Refunded» va DENTRO del '
        + '`OrderSummary`, encima del total, porque el componente rinde el total como última '
        + 'fila y no tiene ranura post-total (hueco de DS); (3) las fechas usan el formato ya '
        + 'usado por el recibo de producción («10 Jan 2026»), no el del Figma («10 Jan. 2026»); '
        + '(4) se corrige la errata del Figma «bussiness» → «business».\n'
        + 'ABIERTO, para Design: el contenido de «Learn more» de la tarjeta del voucher no existe '
        + 'en el Figma (hoy abre «About money refund»), y la lectura de que el voucher se abona '
        + 'como saldo de HolaCoins —de donde sale el enlace «View my HolaCoins» de la hoja— está '
        + 'a confirmar.' },
]);

;
// ---- roadmap/M03-2026-10/manifest.js
HOLAFLY_registerVersion({ id: 'M03', label: 'Octubre 2026' });

;
// ---- roadmap/M03-2026-10/features/travel-insurance.js
// ---- Octubre 2026 (M03) · Intermundial travel insurance -------------------------------
// Nace del Figma «Intermundial Insurance» (SB-9004 TYP + Mobile Intermundial landing page) y
// del spec funcional de comportamiento. El seguro NO es un producto de Holafly: es un partner
// (Intermundial) con su propia tienda Shopify. Lo que vive en la app es el DESCUBRIMIENTO —
// banner en la Thank You Page, landing, cotización y elección de cobertura—; el cobro es de
// Shopify y llega en la siguiente tanda.
//
// MOVIDA A OCTUBRE (M03) el 21-sep-2026, decisión de Fernanda: nació declarada en M02
// (Septiembre) y pasa a nacer en M03. Sólo cambia el mes de nacimiento: pantallas,
// comportamiento y contenido quedan exactamente como estaban.
//
// TANDA 1 — decisión de Fernanda, 04-sep: banner + landing + quote form + cobertura.
// TANDA 2 (04-sep, misma sesión): checkout Shopify (express + tarjeta), processing, éxito y
// error de pago, y el seguro como «Extra» del pedido ya comprado.
//
// DECISIONES donde el spec y el Figma no coincidían:
//  · ORDEN DEL FLUJO: el spec §3-§4 pone cotización → elección de plan; el Figma pone la
//    elección EN LA LANDING («Choose your coverage», dos tarjetas) y abre un quote form POR
//    PLAN («Plan Premium - Quote Form» / «Plan Essential - Quote Form»). Manda el Figma. Lo
//    que el spec pide de fondo —poder cambiar de plan sin perder la configuración— se cumple
//    con el selector de plan DENTRO del quote form: cambiar de plan recalcula, no reinicia.
//  · EL FLUJO DE LA APP TERMINA EN LA THANK YOU PAGE (decisión de Fernanda, 04-sep, tras
//    construir el flujo entero). En producción el banner NO abre pantalla de app: redirige a
//    la web de Intermundial, que es donde viven landing, cotización, cobertura y checkout de
//    Shopify. Así que «Add» sólo avisa con un toast que nombra el destino y ahí acaba la app.
//    Las pantallas del tramo web SIGUEN construidas y son navegables desde el selector de
//    pantallas y por deep link: documentan qué ve el usuario al otro lado del enlace y viajan
//    al handoff como tal, pero NO son pantallas de la app y no se alcanzan desde el flujo.
//    No se simula un navegador dentro del marco: Swift no va a construir ese tramo, y pintarlo
//    con cabecera de app haría creer que es nuestro.
//  · TYP: no se crea pantalla nueva. El banner entra en el `confirm` que ya existe, en el
//    mismo hueco de módulo de extras donde vive «Airhelp+» (decisión de Fernanda, 04-sep).
//  · LAS 4 CARAS DEL TYP (variante × sesión) NO se construyen: sólo el happy path (variante
//    con seguro). El experimento y el «log in tip» de invitado no tienen bloque en esta tanda.
//  · ELEGIBILIDAD: el spec la describe como copy; el Figma la resuelve con un rombo de
//    decisión («Is billing address country in Europe or Latin America?»). Es una PUERTA real:
//    se comprueba antes de entrar al quote form y desvía a una pantalla de no elegible.
//    Ojo: el deck del Comité (04-sep) dice «MVP European residents only» y el Figma dice
//    «Europe OR Latin America». Manda el Figma (es la fuente de diseño); queda declarado.
HOLAFLY_registerFeatures([
  { id: 'M03-travel-insurance', version: 3, screen: 'insLanding', owner: 'Fernanda',
      desde: 'M03', extiende: 'confirm',
      screens: ['confirm', 'insLanding', 'insQuote', 'insBlocked', 'insCheckout', 'insProcessing', 'insSuccess', 'insError'],
      addsScreen: { key: 'insLanding', label: 'Insurance landing' },
      addsScreens: [
        { key: 'insLanding', label: 'Insurance landing' },
        { key: 'insQuote', label: 'Insurance quote form' },
        { key: 'insBlocked', label: 'Insurance not available' },
        { key: 'insCheckout', label: 'Insurance checkout (Shopify)' },
        { key: 'insProcessing', label: 'Insurance payment processing' },
        { key: 'insSuccess', label: 'Insurance order confirmed' },
        { key: 'insError', label: 'Insurance payment error' },
      ],
      label: 'Travel insurance (Intermundial) · banner en la Thank You Page + landing personalizada + quote form + cobertura + checkout Shopify, proceso y resultado',
      notes: 'ALCANCE EN LA APP: el flujo de la app termina en la Thank You Page. El banner es '
        + 'el único punto de contacto real; «Add» avisa con un toast que nombra el destino '
        + '(«Opening Intermundial to get your coverage.») y la app no navega a ninguna parte, '
        + 'porque en producción eso es un enlace a la web de Intermundial. Landing, quote form, '
        + 'cobertura, checkout de Shopify, proceso y resultado ESTÁN construidos y son navegables '
        + 'por el selector de pantallas y por deep link — documentan el tramo web y viajan al '
        + 'handoff como tal —, pero no son pantallas de la app ni se alcanzan desde el flujo. No se '
        + 'simula navegador dentro del marco: iOS no construye ese tramo.\n'
        + 'ESTADO ÚNICO (spec §9): una sola configuración —origen de entrada, plan, destino, '
        + 'origen, días, nº de viajeros, lista de viajeros y divisa— alimenta las tres pantallas. '
        + 'Ninguna pantalla guarda datos propios: navegar atrás no reinicia nada, y cambiar de plan '
        + 'recalcula el total sin tocar viaje ni viajeros.\n'
        + 'ENTRADA — BANNER EN LA TYP: entra en el `confirm` que ya existe, detrás de «Keep in mind» '
        + 'y en el mismo hueco de módulo de extras que ocupa «Airhelp+». Logotipo de Intermundial + '
        + 'Tag «Exclusive», el texto de cobertura, el precio gancho «€1.50 / Per person/day» y el CTA '
        + '«Add». JERARQUÍA (restricción explícita del diseño, y se cumplen las dos a la vez): el '
        + 'banner va por DEBAJO del CTA principal —cabecera y pie en `--bg-secondary` con borde de '
        + '1px y botón de CONTRASTE (oscuro)— y el CTA principal «Go to my purchases» sube de rango '
        + 'al degradado magenta de marca. Ni se esconde el banner ni se apaga el CTA.\n'
        + 'PRECIO GANCHO: «€1.50» es literal del Figma y es un DESDE de marketing, no la tarifa '
        + 'cotizada. La tarifa real del prototipo es 2.42 €/día/viajero (Premium) y 1.48 (Essential), '
        + 'también literales del Figma. No se mezclan: el banner anuncia, el quote form cotiza.\n'
        + 'LANDING (spec §2): héroe, «Choose your coverage» con las dos tarjetas, carrusel de '
        + 'propuestas de valor, testimonio, bloque Trustpilot, FAQs y «Powered by Intermundial». '
        + 'PERSONALIZACIÓN POR ORIGEN: llegando desde la TYP el héroe cambia a la variante con '
        + 'NOMBRE («Lucas, travel protected your way», peso 500); por cualquier otra entrada, el '
        + 'genérico («Upgrade your trip. Choose real protection», peso 700). Es UN héroe con dos '
        + 'caras leídas de `insEntry`, no dos pantallas. FAQs: todas cerradas al entrar y sólo una '
        + 'abierta a la vez (`FAQList exclusive` del DS).\n'
        + 'PUERTA DE ELEGIBILIDAD (spec §2, rombo del Figma): el país de facturación tiene que estar '
        + 'en Europa o Latinoamérica. Se comprueba al pedir cobertura —no al pintar la landing— y si '
        + 'no lo está lleva a la pantalla «Travel insurance isn\u2019t available in your country yet», '
        + 'que dice qué país se ha leído y cuál es la lista admitida. La landing sí se ve: informar '
        + 'no es vender.\n'
        + 'QUOTE FORM (spec §3): destino, origen, días, nº de viajeros y divisa, más la lista de '
        + 'viajeros. Destino, origen y días abren HOJA propia sobre el formulario (sub-estados, no '
        + 'pantallas): cerrar la hoja no toca nada de lo que hubiera debajo. La hoja de país trae '
        + 'buscador y recuento de resultados; la de días, lista de valores + «Customize your plan» '
        + 'con el selector. VIAJEROS: el formulario nace VACÍO con una fila por viajero declarado '
        + '(«Traveler 1 · Add»); añadir abre la hoja con First name, Last name, Document type, '
        + 'Document number, Birth date y Nationality, con «Add» y «Cancel» — cancelar descarta SÓLO '
        + 'el viajero en curso, nunca los ya añadidos. Un viajero completo se puede editar (misma '
        + 'hoja precargada, «Save») o quitar («Remove item»). El nº de viajeros es libre: subir el '
        + 'contador añade filas vacías, bajarlo quita las últimas (y avisa si tenían datos).\n'
        + 'TARIFA VISIBLE: con más de 1 día o más de 1 viajero aparece la etiqueta '
        + '«€2.42/day/Traveller», que es CÁLCULO —tarifa del plan en la divisa activa—, no copy '
        + 'fijo: se recalcula al cambiar días, viajeros, plan o divisa. Total = tarifa × días × '
        + 'viajeros, con la conversión de importes denominados en EUR ya sellada '
        + '(`reglas.importesEurConTasaFija`), que es exactamente lo que es un importe de partner.\n'
        + 'CONTINUE: inactivo hasta que hay destino, origen, días ≥ 1, viajeros ≥ 1 y TODOS los '
        + 'viajeros completos. La nota del Figma «CTA will be active if user modifies anything in '
        + 'the form» describe cuándo se REEVALÚA, no que valga cualquier edición: un formulario '
        + 'incompleto no continúa.\n'
        + 'COBERTURA (spec §4): las dos coberturas son Essential y Premium, y Premium lleva el Tag '
        + '«Most popular». Se eligen en la landing y se pueden cambiar dentro del quote form sin '
        + 'perder viaje ni viajeros. Al continuar, la tanda 1 termina con un toast declarado: el '
        + 'checkout de Shopify es la tanda 2.\n'
        + 'SIN CONEXIÓN: la landing se pinta (es contenido de contrato, estático) y el quote form '
        + 'también, pero «Continue» falla con toast de error — no se manda una cotización que no '
        + 'ha salido del dispositivo.\n'
        + 'ARTE: logotipo de Intermundial, marca «Powered by» y retrato del testimonio son bitmaps '
        + 'del propio .fig, copiados a `assets/M03-travel-insurance/` (el retrato, recortado al 1:1 '
        + 'que pide el fill del Figma y bajado a 256 px: es el mismo bitmap, no un sustituto).\n'
        + 'ABIERTO, para el equipo: (1) las 5 FAQs del Figma llevan todas el texto por defecto del '
        + 'componente («What is a Travel Insurance?»), así que las cuatro restantes son redacción '
        + 'nuestra y necesitan validación de contenido; (2) la lista de países admitidos es el '
        + 'catálogo del prototipo, no la lista contractual de Intermundial; (3) el spec §8 (SB-7802) '
        + 'avisa de que el pedido de eSIM puede cancelarse después de pintar la TYP y de que el '
        + 'callback de Adyen puede fallar: el banner NO asume pedido firme, pero la reacción a una '
        + 'cancelación posterior es tanda 2, cuando exista compra de seguro que revertir.\n'
        + 'PENDIENTE: la reacción a una cancelación del pedido de eSIM posterior a la TYP (spec §8, '
        + 'SB-7802): el banner no asume pedido firme, pero revertir una póliza ya comprada cuando el '
        + 'callback de Adyen falla es una regla de negocio que necesita al equipo, no una pantalla.\n'
        + 'CHECKOUT SHOPIFY (tanda 2, spec §5): tienda del PARTNER, no de Holafly, y por eso lleva '
        + 'cromo propio — migas «Information» / «Payment», «Show order summary» plegable con el total, '
        + 'y pie «All rights reserved Holafly Limited». UNA pantalla con DOS pasos, no dos pantallas: '
        + 'volver a «Information» conserva lo escrito. Paso 1: express checkout (Apple Pay / Google '
        + 'Pay / PayPal, marcas del DS — el negro de las carteras lo imponen sus guidelines, no es '
        + 'superficie oscura nuestra), separador «or», email de recepción, opt-in de novedades y '
        + 'dirección de facturación; «Go to payment» inactivo hasta que email y dirección son válidos. '
        + 'Paso 2: Contact / Billing con «Change» que vuelve al paso 1, tarjeta, «Save my information '
        + 'for a faster checkout» (opcional, opt-in) y «Pay now». El T&C se dice EN EL PUNTO DE PAGO, '
        + 'sobre el botón, no en letra suelta ni dado por supuesto.\n'
        + 'EL DINERO NO SE RECALCULA EN EL CHECKOUT: el total es el que cotizó el formulario '
        + '(tarifa × días × viajeros). Un segundo cálculo es una segunda forma de mentir.\n'
        + 'PROCESO (spec §7): pantalla propia con spinner; el botón queda inactivo mientras dura, así '
        + 'que un segundo toque no manda otra vez el pago. Resuelve a éxito o a error — nunca se queda.\n'
        + 'RESULTADO (spec §6): el mando es el MISMO del controlador que el checkout de eSIM '
        + '(`payOutcome`), así que un seguro que falla y una eSIM que falla se prueban con la misma '
        + 'palanca. ÉXITO — «You are all set / Your order is confirmed» con resumen del viaje, '
        + '«Total paid» y «Keep in mind»; y en la TYP el módulo de extras deja de ser banner y pasa a '
        + 'ser la LÍNEA DEL EXTRA comprado («Intermundial · Travel insurance», xN e importe), en el '
        + 'mismo hueco: el seguro se ve como un extra más del pedido, no como una confirmación '
        + 'suelta. ERROR — «Something went wrong / We couldn’t process your payment», el resumen '
        + 'sigue a la vista con el importe marcado «Amount not charged», y la salida es concreta, no '
        + 'genérica: «What you can do» con saldo, datos de la tarjeta y otra tarjeta. «Retry payment» '
        + 'vuelve al PASO DE PAGO con viaje, viajeros, plan y dirección intactos — no se rehace la '
        + 'cotización.' },
]);

;
// ---- roadmap/M04-2026-11/manifest.js
HOLAFLY_registerVersion({ id: 'M04', label: 'Noviembre 2026' });

;
// ---- roadmap/M05-2026-12/manifest.js
HOLAFLY_registerVersion({ id: 'M05', label: 'Diciembre 2026' });

;
// ---- roadmap/M06-2027-01/manifest.js
HOLAFLY_registerVersion({ id: 'M06', label: 'Enero 2027', draft: true });

;
// ---- roadmap/M07-2027-02/manifest.js
HOLAFLY_registerVersion({ id: 'M07', label: 'Febrero 2027', draft: true });

;
// ---- roadmap/M08-2027-03/manifest.js
HOLAFLY_registerVersion({ id: 'M08', label: 'Marzo 2027', draft: true });

;
// ---- roadmap/M09-2027-04/manifest.js
HOLAFLY_registerVersion({ id: 'M09', label: 'Abril 2027', draft: true });

;
// ---- roadmap/M10-2027-05/manifest.js
HOLAFLY_registerVersion({ id: 'M10', label: 'Mayo 2027', draft: true });

;
// ---- roadmap/M11-2027-06/manifest.js
HOLAFLY_registerVersion({ id: 'M11', label: 'Junio 2027', draft: true });

;
// ---- roadmap/M12-2027-07/manifest.js
HOLAFLY_registerVersion({ id: 'M12', label: 'Julio 2027', draft: true });

;
// ---- roadmap/M13-2027-08/manifest.js
HOLAFLY_registerVersion({ id: 'M13', label: 'Agosto 2027', draft: true });

;
// ---- roadmap/M14-2027-09/manifest.js
HOLAFLY_registerVersion({ id: 'M14', label: 'Septiembre 2027', draft: true });

;
// ---- roadmap/M15-2027-10/manifest.js
HOLAFLY_registerVersion({ id: 'M15', label: 'Octubre 2027', draft: true });

;
// ---- roadmap/M16-2027-11/manifest.js
HOLAFLY_registerVersion({ id: 'M16', label: 'Noviembre 2027', draft: true });

;
// ---- roadmap/M17-2027-12/manifest.js
HOLAFLY_registerVersion({ id: 'M17', label: 'Diciembre 2027', draft: true });

;
// ---- roadmap/M18-2028-01/manifest.js
HOLAFLY_registerVersion({ id: 'M18', label: 'Enero 2028', draft: true });

;
// ---- roadmap/M19-2028-02/manifest.js
HOLAFLY_registerVersion({ id: 'M19', label: 'Febrero 2028', draft: true });

;
// ---- roadmap/M20-2028-03/manifest.js
HOLAFLY_registerVersion({ id: 'M20', label: 'Marzo 2028', draft: true });

;
// ---- roadmap/M21-2028-04/manifest.js
HOLAFLY_registerVersion({ id: 'M21', label: 'Abril 2028', draft: true });

;
// ---- roadmap/M22-2028-05/manifest.js
HOLAFLY_registerVersion({ id: 'M22', label: 'Mayo 2028', draft: true });

;
// ---- roadmap/M23-2028-06/manifest.js
HOLAFLY_registerVersion({ id: 'M23', label: 'Junio 2028', draft: true });

;
// ---- roadmap/M24-2028-07/manifest.js
HOLAFLY_registerVersion({ id: 'M24', label: 'Julio 2028', draft: true });

;
// ---- roadmap/M25-2028-08/manifest.js
HOLAFLY_registerVersion({ id: 'M25', label: 'Agosto 2028', draft: true });

;
// ---- roadmap/M26-2028-09/manifest.js
HOLAFLY_registerVersion({ id: 'M26', label: 'Septiembre 2028', draft: true });

;
// ---- roadmap/M27-2028-10/manifest.js
HOLAFLY_registerVersion({ id: 'M27', label: 'Octubre 2028', draft: true });

;