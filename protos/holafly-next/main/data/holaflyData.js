/* ============================================================================
 * holaflyData.js — DATOS CANÓNICOS del prototipo Holafly App
 * ----------------------------------------------------------------------------
 * Estado: v1.2-provisional (V6, veto 48 h) · PRECIOS REALES POR DIVISA (PRECIOS-REALES.md).
 * Incluye ya lo que Cowork pidió el 28-jul para poder sellar: regla de redondeo
 * explícita en `meta.redondeo` y casos golden precalculados en `golden`.
 * Regla del gate (requisito 9): toda entidad citada en un fixture existe
 * literalmente aquí, con los mismos valores. Fixture inventado = fantasma.
 *
 * Decisiones selladas por Pedro (2026-07-28):
 *  · Identidad de usuario FICTICIA. El repo puede abrirse a empleados; no se
 *    fijan datos personales reales en fixtures.
 *  · Divisa por defecto y formato de PRODUCCIÓN: EUR, importe como «€3.79 EUR».
 *  · Precio (v1.2, 29-jul tarde): TABLA REAL de Strapi en holaflyPrecios.js,
 *    POR DIVISA (duda 36 cerrada por Pedro). Total literal por (destino, divisa,
 *    días); sin tramos y sin conversión del precio de viaje — la tasa fija queda
 *    sólo para importes denominados en EUR (extras, HolaCoins). PRECIOS-REALES.md.
 *  · Idioma de autoría de copys: EN para el piloto (decisión 28-jul, duda 17
 *    cerrada). Las claves i18n semánticas se mantienen; ES se genera cuando
 *    exista la tabla de traducción.
 * ========================================================================== */

window.HOLAFLY_DATA = {
  meta: {
    version: '1.2-provisional',
    sellado: false,
    fecha: '2026-07-29',
    moneda: 'EUR',
    simbolo: '€',
    // Formato de producción, verificado en capturas del 27-jul: «€3.79 EUR»
    formatoImporte: '{simbolo}{cantidad} {moneda}',
    decimales: 2, // por defecto (EUR); por divisa: HOLAFLY_PRECIOS.decimales (duda 26 cerrada)
    // Decisión de Pedro 28-jul: EN para el piloto; las claves i18n semánticas se mantienen
    // y ES se genera cuando exista la tabla de traducción.
    idiomaAutoria: 'en',
    hoy: '2026-07-23',

    /* REGLA DE REDONDEO — explícita porque es la fuente clásica de no-determinismo
     * entre motores (JS vs Swift). Contrato:
     *  1. El precio del viaje es LITERAL de holaflyPrecios.js EN LA DIVISA ACTIVA
     *     (v1.2): no se calcula, no se CONVIERTE ni se redondea al leer. No hay
     *     fórmula por día, tramos ni tasa para el precio de viaje (V2: contrato).
     *  2. subtotal = precio(destino, divisa, días) × nº de eSIMs (entero); se
     *     redondea UNA vez, AL FINAL, a los decimales DE LA DIVISA
     *     (HOLAFLY_PRECIOS.decimales: JPY/COP/AED 0, resto 2), half-up (0.005 → 0.01).
     *  3. No se redondea por línea ni por día.
     *  4. Los descuentos se restan DESPUÉS del redondeo del subtotal, en el orden
     *     de reglas.ordenDescuentos, con un solo redondeo por descuento, a los
     *     decimales de la divisa.
     *  5. Importes denominados en EUR (extras porViajero, saldo HolaCoins) se
     *     convierten con la tasa fija de `divisas` y se redondean half-up a los
     *     decimales de la divisa UNA vez, ANTES de operar con ellos.
     * Para EUR (2 decimales, tasa 1) nada cambia respecto a v1.1: los golden EUR
     * quedan intactos. El cambio de dónde/cómo se redondea queda declarado (V2).
     * En Swift: usar Decimal con NSDecimalNumber.RoundingMode.plain (half-up),
     * nunca Double, para que los golden de abajo cuadren al céntimo. */
    redondeo: { decimales: 'por-divisa', modo: 'half-up', momento: 'al-final', porLinea: false, formula: 'tabla-literal-por-divisa' },

    /* Formato: SIN separador de miles. `€3591.00 EUR`, no `€3,591.00 EUR`. Se declara porque
     * NumberFormatter en Swift lo añade por defecto según locale y rompería el cotejo del
     * caso golden de topes. Separador decimal: punto. */
    separadorMiles: false,
    separadorDecimal: '.',
  },

  // Identidad FICTICIA. No usar datos de personas reales en fixtures.
  usuario: {
    ficticio: true,
    nombre: 'Lucas',
    apellido: 'Martinez',
    email: 'lucas.martinez@gmail.com',
    telefonoPrefijo: '+57',
    telefono: '3143972639',
    pais: 'Colombia',
    paisCodigo: 'CO',
    direccion: 'Carrera 9 #5a-42',
    ciudad: 'Funza',
    codigoPostal: '250020',
    nivel: 'Silver',
    // 30, como la captura de checkout de producción (28-jul). El libro de movimientos
    // cuadra con este saldo (ver `movimientos`).
    holaCoins: 30,
    // Los puntos de nivel son un contador propio: no bajan al gastar HolaCoins.
    // 350 es el umbral de Silver → Gold (pantalla «About levels», pendiente).
    // AVISO (duda 32): este 0 NO cuadra con el libro de movimientos — 1 LP por HolaCoin
    // ganado darían 1080 LP, que serían Platinum, y el fixture dice Silver. Se deja el 0
    // porque es el estado que muestran las capturas; la regla de nivel está sin cerrar.
    puntosNivel: 0,
    puntosNivelSiguiente: 350,
    codigoReferido: '0WPDFV9WC0NG',
    // Producción comparte un enlace, no el código suelto: el código viaja dentro.
    enlaceReferido: 'http://rwrd.io/d23qwxy?c',
    descuentoAmigo: '5%',
    recompensaReferido: 500,
    versionApp: '4.5.0 (366)',
  },

  /* --- PRECIOS (v1.1, 29-jul-2026) --------------------------------------------
   * Los precios viven en holaflyPrecios.js (window.HOLAFLY_PRECIOS), GENERADO del
   * export real de Strapi del 28-jul: TOTAL literal por (destino, nº de días),
   * indexado por `nombre` de este catálogo; el SKU de Strapi va en la propia tabla.
   * Ya no existen `tarifas` (tramos) ni la aproximación de diseño: los 48 destinos
   * son canónicos y aptos para fixtures. El máximo de días vendible es POR DESTINO
   * (longitud de su tabla: UAE 20, Central America y Caribbean 30, resto 90).
   * Anclas intactas con producción: Europe 1d = 3.79, Panama 1d = 6.90.
   * Propuesta, dependencias y riesgos: PRECIOS-REALES.md.
   * -------------------------------------------------------------------------*/

  // 42 países + 5 regiones + 1 global = 48 destinos. El precio NO vive aquí:
  // se resuelve en HOLAFLY_PRECIOS.tabla[nombre].
  destinos: [
    { nombre: 'Spain', tipo: 'pais', codigo: 'ES' },
    { nombre: 'Mexico', tipo: 'pais', codigo: 'MX' },
    { nombre: 'United States', tipo: 'pais', codigo: 'US' },
    { nombre: 'Japan', tipo: 'pais', codigo: 'JP' },
    { nombre: 'United Kingdom', tipo: 'pais', codigo: 'GB' },
    { nombre: 'Colombia', tipo: 'pais', codigo: 'CO' },
    { nombre: 'Panama', tipo: 'pais', codigo: 'PA' },
    { nombre: 'France', tipo: 'pais', codigo: 'FR' },
    { nombre: 'Italy', tipo: 'pais', codigo: 'IT' },
    { nombre: 'Germany', tipo: 'pais', codigo: 'DE' },
    { nombre: 'Portugal', tipo: 'pais', codigo: 'PT' },
    { nombre: 'Thailand', tipo: 'pais', codigo: 'TH' },
    { nombre: 'Turkey', tipo: 'pais', codigo: 'TR' },
    { nombre: 'Greece', tipo: 'pais', codigo: 'GR' },
    { nombre: 'Brazil', tipo: 'pais', codigo: 'BR' },
    { nombre: 'Argentina', tipo: 'pais', codigo: 'AR' },
    { nombre: 'Chile', tipo: 'pais', codigo: 'CL' },
    { nombre: 'Peru', tipo: 'pais', codigo: 'PE' },
    { nombre: 'Canada', tipo: 'pais', codigo: 'CA' },
    { nombre: 'Australia', tipo: 'pais', codigo: 'AU' },
    { nombre: 'Netherlands', tipo: 'pais', codigo: 'NL' },
    { nombre: 'Switzerland', tipo: 'pais', codigo: 'CH' },
    { nombre: 'Ireland', tipo: 'pais', codigo: 'IE' },
    { nombre: 'Morocco', tipo: 'pais', codigo: 'MA' },
    { nombre: 'Egypt', tipo: 'pais', codigo: 'EG' },
    { nombre: 'United Arab Emirates', tipo: 'pais', codigo: 'AE' },
    { nombre: 'India', tipo: 'pais', codigo: 'IN' },
    { nombre: 'China', tipo: 'pais', codigo: 'CN' },
    { nombre: 'South Korea', tipo: 'pais', codigo: 'KR' },
    { nombre: 'Indonesia', tipo: 'pais', codigo: 'ID' },
    { nombre: 'Vietnam', tipo: 'pais', codigo: 'VN' },
    { nombre: 'Singapore', tipo: 'pais', codigo: 'SG' },
    { nombre: 'Malaysia', tipo: 'pais', codigo: 'MY' },
    { nombre: 'Dominican Republic', tipo: 'pais', codigo: 'DO' },
    { nombre: 'Costa Rica', tipo: 'pais', codigo: 'CR' },
    { nombre: 'Ecuador', tipo: 'pais', codigo: 'EC' },
    { nombre: 'Uruguay', tipo: 'pais', codigo: 'UY' },
    { nombre: 'South Africa', tipo: 'pais', codigo: 'ZA' },
    { nombre: 'New Zealand', tipo: 'pais', codigo: 'NZ' },
    { nombre: 'Croatia', tipo: 'pais', codigo: 'HR' },
    { nombre: 'Poland', tipo: 'pais', codigo: 'PL' },
    { nombre: 'Iceland', tipo: 'pais', codigo: 'IS' },
    { nombre: 'Europe', tipo: 'region', imagen: 'assets/region-europe.png', paises: 33 },
    { nombre: 'Latin America & Caribbean', tipo: 'region', imagen: 'assets/region-south-america.png', paises: 20 },
    { nombre: 'Central America', tipo: 'region', imagen: 'assets/region-central-america.png', paises: 6 },
    { nombre: 'Caribbean', tipo: 'region', imagen: 'assets/region-caribbean.png', paises: 26 },
    { nombre: 'North America', tipo: 'region', imagen: 'assets/region-north-america.png', paises: 3 },
    { nombre: 'World', tipo: 'global', imagen: 'assets/region-global.png', paises: 142 },
  ],

  // Los 33 países del plan Europe, en el orden de la captura de producción.
  europaPaises: ['Andorra', 'Austria', 'Belgium', 'Bulgary', 'Croatia', 'Cyprus', 'the Czech Republic', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Iceland', 'Ireland', 'Italy', 'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Norway', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'United Kingdom'],
  // Códigos ISO alineados por índice con europaPaises, para la bandera de cada país
  // en la pestaña Coverage y su hoja de «todos los países».
  europaCodigos: ['AD', 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'CH', 'GB'],

  /* --- HOLAFLY PLANS · Figma «[App] [PLANS]» (28-jul-2026) -------------------
   * Suscripción con dos planes y un interruptor de pago anual (-22%). Fuentes:
   * PDP SB-1312, checkout SB-2835/SB-4031, TYPs modulares SB-2893,
   * cancelación SB-2281, número de teléfono y recibos mensuales.
   * El Figma pinta importes de maqueta (€ 999.999) y fechas «{DD.MM.YY}»: aquí
   * van los del prototipo, coherentes con el resto de la app. Los TEXTOS sí son
   * literales del Figma — es lo que viaja al handoff.
   * -------------------------------------------------------------------------*/
  planes: [
    // Nombres, textos y PRECIOS de producción (capturas del 29-jul-2026: 6 casos reales,
    // 2 planes × 3 ciclos). Los importes vienen del backend, no se derivan del mensual:
    // el trimestral y el anual se declaran tal cual los cobra producción.
    { id: 'unlimited', nombre: 'Unlimited Plan', base: 59.95, popular: true,
      etiqueta: 'Popular',
      tagline: 'Enjoy your Plan with Unlimited Data. Stay limitless.',
      resumen: 'Data, Hotspot, SMS',
      caracteristicas: ['Always On: free monthly data backup', 'Local number to receive SMS', 'Cancel anytime', 'Global connection', 'Unlimited data and Hotspot'],
      precios: {
        monthly: { mes: 270399 },
        quarterly: { mes: 244487, total: 733460 },
        annual: { mes: 229463, total: 2753560 },
      } },
    { id: 'light', nombre: 'Light Plan', base: 39.90, popular: false,
      etiqueta: '',
      tagline: 'Enjoy your Plan with 25 GB Data. Stay connected.',
      resumen: '25 GB of data',
      caracteristicas: ['25 GB of data', 'Hotspot available', 'Global connection', 'Cancel anytime', 'Always On: free monthly data backup'],
      precios: {
        monthly: { mes: 207899 },
        quarterly: { mes: 187487, total: 562460 },
        annual: { mes: 176213, total: 2114560 },
      } },
  ],
  // Ciclos tal como los presenta producción: el trimestral es el recomendado.
  ciclos: [
    { id: 'monthly', etiqueta: 'Monthly', nota: 'Full price', recomendado: false, aviso: 'Billed monthly' },
    { id: 'quarterly', etiqueta: 'Quarterly', nota: 'Save 9%', recomendado: true, aviso: 'billed every 3 months' },
    { id: 'annual', etiqueta: 'Annual', nota: 'Save 15%', recomendado: false, aviso: 'billed annually' },
  ],
  /* Factores de ciclo. Se derivan de los ahorros que ANUNCIA producción en la PDP
   * («Save 9%» trimestral, «Save 15%» anual), no de los del Figma (−22%): si el rótulo
   * y el importe no salen del mismo número, el checkout miente respecto a la PDP.
   * `meses` es cuántos meses cobra el ciclo de una vez. */
  facturacion: {
    monthly: { factor: 1, meses: 1, nota: 'Billed monthly', porCiclo: '/ Month' },
    quarterly: { factor: 0.91, meses: 3, nota: 'Billed every 3 months', porCiclo: '/ 3 months' },
    annual: { factor: 0.85, meses: 12, nota: 'Billed annually', porCiclo: '/ Year' },
  },

  planFlow: {
    heroTitulo: 'Choose a monthly plan and stay connected worldwide.',
    heroSub: 'No roaming fees. No hassle.',
    ahorroAnual: 22,
    togglePregunta: 'Planning a long-term stay abroad?',
    toggleEtiqueta: 'Pay yearly and Save 22%',
    /* Códigos válidos del prototipo. Cualquier otro cae en el banner de error del Figma.
     * DUDA 34 · SELLADA (Pedro, 29-jul): estos dos son VALORES DE EJEMPLO declarados como
     * tales, no porcentajes de Negocio. C9 no prohíbe un ejemplo con procedencia declarada y
     * aritmética verificable: prohíbe un número sin procedencia (el «WELCOME −100%» de antes).
     * Cuando Negocio dé los reales: cambio de dato + golden regenerado, sin re-litigar. */
    descuentosProcedencia: 'ejemplo — sellado Pedro 2026-07-29, pendiente de porcentajes de Negocio',
    descuentos: [
      { codigo: '20FORME', pct: 20, procedencia: 'ejemplo-sellado-2026-07-29' },
      { codigo: 'WELCOME', pct: 10, procedencia: 'ejemplo-sellado-2026-07-29' },
    ],
    impuestosPct: 21,
    // Suscripción viva del usuario ficticio. `telefono: null` = aún no ha fijado número
    // (el Figma avisa: sólo se puede fijar UNA vez).
    suscripcion: {
      pedido: '#HLY02247474', plan: 'unlimited', ciclo: 'monthly', estado: 'activa',
      inicio: '2026-07-29', proximaFactura: '2026-08-29', dia: 1, de: 31,
      // M02 · el método de la suscripción ES la tarjeta por defecto de `pago.tarjetas`:
      // una sola verdad. Antes citaba una Visa 9864 que no estaba en ninguna lista.
      iccid: '89353330726005044142', metodo: 'Mastercard · Ending in 3391',
      telefono: null, numeroAsignado: '+1 (201) 975 8478',
      prefijo: null, pais: null, canalSms: null,
      resumen: 'Monthly plan with global coverage',
    },
    /* Países con número local disponible. Producción sólo ofrece TRES y lo dice en la hoja
     * («3 countries»): no es la lista de 240 países del checkout. */
    paisesNumero: [
      ['United States', 'US', '+1'],
      ['Canada', 'CA', '+1'],
      ['United Kingdom', 'GB', '+44'],
    ],
    // TYP de éxito: los tres avisos de producción (capturas 29-jul-2026), en su orden.
    keepInMind: [
      { icono: 'install_mobile', titulo: 'Install your new eSIM', cuerpo: 'You must have internet connection.' },
      { icono: 'toggle_on', titulo: "Don't delete your eSIM", cuerpo: 'Keep it installed. You can add trips or monthly plans to the same eSIM.' },
      { icono: 'account_circle', titulo: 'Log in to the Holafly app', cuerpo: 'To keep track of your data usage and personalize your experience.' },
    ],
    // TYP de fallo (mismo patrón que `pago.errores`, pero de suscripción).
    fallo: {
      titulo: 'Something went wrong', sub: "We couldn't process your payment",
      encabezado: 'What you can do:',
      consejos: [
        { icono: 'account_balance', titulo: 'Check your bank balance', cuerpo: 'To ensure there are enough funds.' },
        { icono: 'credit_card', titulo: 'Double-check your card details', cuerpo: 'For any mistakes.' },
        { icono: 'sync_alt', titulo: 'Try a different card', cuerpo: 'If needed.' },
      ],
    },
    // Cancelación SB-2281: motivo → retención → confirmación → resultado.
    razonesCancelacion: ['Too expensive', 'I no longer need a Plan for a while', 'Connectivity issues', "I'm not satisfied with the service", 'My region/country in not covered', 'Not enough hotspot', 'Other'],
    retencion: { titulo: 'Holafly Plans are smarter and more flexible than daily global eSIMs.', cuerpo: 'Keep your subscription active to continue enjoying:' },
    // Tras cancelar, la cuenta cae al plan gratuito Always On (no se queda sin nada).
    alwaysOn: { nombre: 'Always on Plan', resumen: 'A Plan with Global Coverage & 1GB', titulo: "No worries! You're still connected", cuerpo: 'You are now on the Always On plan.' },
    /* Facturas y recibos, agrupados por año como en producción. Un cargo = una fila con
     * «Download receipt» y «Request invoice»; el recibo del ciclo en curso es el de la compra. */
    recibos: [
      { id: '#HLY02247474', ciclo: '29 Jul 2026 – 28 Aug 2026', fecha: '2026-07-29', total: 0, esims: 1 },
    ],
    // Aviso ámbar de la tarjeta de Purchases cuando el plan está cancelado y aún vivo.
    // Copy exacto del Figma «User cancel the light/Unlimited plan» (10-sep): habla del futuro
    // («will cancel soon»), no del pasado, y la fecha va dentro de la acción («Renew by …»).
    avisoCancelado: 'Your plan will cancel soon. Renew by {fecha} to stay connected.',
    // Estado del número: producción sólo permite fijarlo UNA vez, y el aviso lo repite.
    numeroAvisoUnaVez: 'You can only set your number once.',
    numeroBanner: { pretitulo: "Let's set your number!", titulo: 'Activate it now to start receiving SMS' },
    canalesSms: [
      { id: 'push', icono: 'smartphone', etiqueta: 'Push notification (in app)', nota: '' },
      { id: 'email', icono: 'mail', etiqueta: 'Email', nota: 'SMS messages will be sent to your account email.' },
    ],
  },

  /* Pedidos cerrados: llevan sus PROPIOS importes. Un pedido pagado no se
   * recalcula con el carrito — el Recibo y el detalle de la eSIM leen de aquí.
   * Importes HISTÓRICOS de su fecha de compra Y en su divisa de compra (campo
   * `divisa`; ausente = EUR): NO se recalculan con la tabla vigente NI se
   * reconvierten al cambiar el selector (v1.2, reglas.pedidosEnDivisaDeCompra).
   * Europe 7d costaba 23.03 el 23-jul; hoy 25.50. */
  pedidos: [
    { id: '#HLY01963760', destino: 'Europe', dias: 7, esims: 1, fecha: '2026-07-23', estado: 'pendiente-instalacion',
      iccid: '89353330726003352406', subtotal: 23.03, descuento: 0, impuestos: 0, total: 23.03 },
    { id: '#E24441881', destino: 'Spain', dias: 8, esims: 1, fecha: '2026-06-12', estado: 'usado',
      iccid: '89353330726003348871', subtotal: 22.32, descuento: 0, impuestos: 0, total: 22.32 },
    { id: '#E24389339', destino: 'Spain', dias: 7, esims: 1, fecha: '2026-06-10', estado: 'usado',
      iccid: '89353330726003341204', subtotal: 20.93, descuento: 2.09, impuestos: 0, total: 18.84 },
    { id: '#E11621853', destino: 'Panama', dias: 6, esims: 1, fecha: '2025-06-16', estado: 'caducado',
      iccid: '89353330726003219115', subtotal: 23.20, descuento: 0, impuestos: 0, total: 23.20 },
  ],

  /* CASOS GOLDEN — importes precalculados que CONTRASTAN la tabla, no la sustituyen.
   * Si la implementación Swift difiere de la del prototipo, estos cantan antes que
   * ningún cotejo visual. Pactados con Cowork el 28-jul; REGENERADOS el 29-jul con
   * la tabla real v1.1 y AMPLIADOS en v1.2 con casos de divisa literal (campo
   * `divisa`; ausente = EUR). Ver PRECIOS-REALES.md. Los marcados `historico: true` se
   * cotejan contra `pedidos` literal — nunca contra la tabla vigente. */
  /* --- NOTIFICACIONES · Figma «notificaciones» (28-jul) ----------------------
   * Dos bandejas: General (producto) y SMS (mensajes al número de la eSIM).
   * Reglas de negocio (nota del propio Figma + decisiones del 28-jul):
   *  · Pull to refresh: al soltar se refresca el feed. Si falla → toast de error
   *    y se revierte el scroll. El contenido nunca se vacía al refrescar.
   *  · El tap NO navega: sólo marca como leída (no hay deep link definido).
   *  · «Select all» entra en modo selección: marcar como leídas / borrar.
   * -------------------------------------------------------------------------*/
  notificaciones: {
    telefono: '+34 673 456 098',
    general: [
      { id: 'g1', titulo: 'Try Ultra now!', cuerpo: 'Our new monthly plan, with better features and ultra-fast speed.', fecha: 'Today', leida: false },
      { id: 'g2', titulo: '5% discount for you', cuerpo: 'Refer a friend and get 5% off on your next purchase.', fecha: 'Yesterday', leida: false },
      { id: 'g3', titulo: 'Renew your payment method', cuerpo: 'Your payment method is about to expire, add or change it for a new one.', fecha: 'Saturday', leida: true },
      { id: 'g4', titulo: 'Monthly subscription.', cuerpo: 'Your monthly subscription was renewed.', fecha: 'Jun. 30, 2026', leida: true },
      { id: 'g5', titulo: 'Guide to Europe is ready', cuerpo: 'Your trip is coming up! Unlock your personalized travel guide for Europe.', fecha: 'Jun. 28, 2026', leida: false },
    ],
    sms: [
      { id: 's1', titulo: 'Deel', cuerpo: 'Your money is on the way. Some banks take up to 1 business day to make it available.', fecha: 'Today', leida: false },
      { id: 's2', titulo: 'BBVA', cuerpo: 'Your card ending in *6801 has been added to your device by Apple Pay Watch', fecha: 'Today', leida: false },
      { id: 's3', titulo: '88725', cuerpo: '8097 is your code to confirm your purchase of 2399.0, EUR. Zinia', fecha: 'Yesterday', leida: false },
      { id: 's4', titulo: 'Iberia', cuerpo: 'Your reservations was confirmed with the number IB1234', fecha: 'Saturday', leida: true },
      { id: 's5', titulo: 'Apple', cuerpo: 'Apple Store: Good news! The items of delivery QBC5734162 have been shipped.', fecha: 'Mar. 31, 2026', leida: true },
    ],
  },

  /* --- FAQs DE REWARDS · Figma «FAQs HolaCoins» ------------------------------
   * Contenido de la pantalla Rewards FAQs. `*texto*` = negrita (se convierte en
   * partes al renderizar). Los grupos son también los filtros de la pantalla.
   * Regla: el nivel se gana con Level Points (1 LP por HolaCoin ganado) y NO baja
   * al gastar HolaCoins; el saldo sí.
   * -------------------------------------------------------------------------*/
  faqRewards: [
    { grupo: 'Levels', items: [
      { q: 'What are Holafly levels?', bloques: [
        { p: 'Holafly has different levels that unlock better rewards as you progress. There are 3 levels:' },
        { niveles: [
          { nivel: 'Level 1', nombre: 'Silver', bullets: [
            { icono: 'toll', fuerte: 'Earn 500 HolaCoins', resto: ' for each referral.' },
            { icono: 'currency_exchange', fuerte: '5% cashback', resto: ' in HolaCoins on every purchase.' } ] },
          { nivel: 'Level 2', nombre: 'Gold', bullets: [
            { icono: 'toll', fuerte: 'Earn 600 HolaCoins', resto: ' for each referral.' },
            { icono: 'currency_exchange', fuerte: '6% cashback', resto: ' in HolaCoins on every purchase.' } ] },
          { nivel: 'Level 3', nombre: 'Platinum', bullets: [
            { icono: 'toll', fuerte: 'Earn 700 HolaCoins', resto: ' for each referral.' },
            { icono: 'currency_exchange', fuerte: '7% cashback', resto: ' in HolaCoins on every purchase.' },
            { icono: 'headset_mic', fuerte: 'Priority access', resto: ' to our Customer Support team.' } ] },
        ] },
      ] },
      { q: 'What are Level Points?', bloques: [
        { p: "Level Points (LP) help you level up and unlock more benefits. *For every HolaCoin you collect, you'll earn 1 Level Point.*" },
      ] },
      { q: 'How to level up?', bloques: [
        { p: 'Holafly has different levels that unlock better rewards as you progress. There are 3 levels:' },
        { niveles: [
          { nivel: 'Level 1', nombre: 'Silver', nota: 'With your *first purchase*, you automatically unlock this level.' },
          { nivel: 'Level 2', nombre: 'Gold', nota: 'For users with *+350 earned Level Points.*' },
          { nivel: 'Level 3', nombre: 'Platinum', nota: 'For users with *+1000 earned Level Points.*' },
        ] },
      ] },
    ] },
    { grupo: 'HolaCoins', items: [
      { q: 'What are HolaCoins?', bloques: [
        { p: "HolaCoins are Holafly's official currency. You can redeem them for discount codes on your next Holafly purchases." },
      ] },
      { q: 'How can I earn HolaCoins?', bloques: [
        { p: 'You can earn HolaCoins by *sharing your referral link* or by *purchasing Holafly products.*' },
      ] },
      { q: 'How can I use my HolaCoins?', bloques: [
        { p: 'You can redeem your HolaCoins for perks and rewards. Visit the *Redeem HolaCoins* section to see your options.' },
      ] },
      { q: 'What happened to my discount codes?', bloques: [
        { p: "*We've replaced discount codes with a faster way to save.* Any pending codes were deactivated and the HolaCoins were refunded to your account. You can now apply your balance directly at checkout by selecting *Use my HolaCoins.*" },
        { p: '*Important:* This feature is currently only available in the Holafly app.' },
        { enlace: 'View HolaCoins history', destino: 'coinsHistory' },
      ] },
    ] },
    { grupo: 'Cashback', items: [
      { q: 'What is cashback?', bloques: [
        { p: 'Cashback is an Holafly benefit that refunds a portion of your purchase amount. This *refund* is reflected in HolaCoins.' },
      ] },
      { q: 'How can I use my cashback?', bloques: [
        { lista: [
          'Visit the Holafly Shop and *purchase a data plan* for any destination.',
          'Automatically receive *cashback* on your purchases in the form of HolaCoins. The cashback percentage depends on your level.',
          'Access the HolaCoins section to view and *redeem your HolaCoins for discounts* on future purchases.',
        ] },
      ] },
    ] },
    { grupo: 'Referral', items: [
      { q: 'What is a referral link?', bloques: [
        { p: 'A referral link is a unique link you can *share with friends* to *earn rewards*. When they use it to purchase an eSIM, they get a *5% discount* and you earn *HolaCoins*. It\u2019s a win-win!' },
      ] },
      { q: 'How can I use my referral link?', bloques: [
        { lista: [
          'Select *"Share code"* or copy your referral link and send it to your friend.',
          'To get a 5% discount, your friend can *enter the code manually* at checkout or use the shared *referral link*.',
          'After your friend purchases and activates their eSIM, you will earn your referral *HolaCoins*.',
        ] },
      ] },
    ] },
  ],

  /* --- HISTORIAL DE HOLACOINS · Figma «historial-Holacoins» ------------------
   * Libro de movimientos agrupado por mes. El saldo vive UNA vez, en la cabecera;
   * las filas son movimientos, no saldos parciales. Los meses se paginan con
   * «Load more» (`paginaInicial` grupos visibles al entrar).
   * Cuadre: la suma de todos los movimientos = usuario.holaCoins.
   * -------------------------------------------------------------------------*/
  movimientos: {
    paginaInicial: 2,
    meses: [
      { mes: 'July 2026', items: [
        { concepto: 'Purchase cashback', tipo: 'cashback', cantidad: 230 },
        { concepto: 'Used for purchase', tipo: 'purchase', cantidad: -500 },
      ] },
      { mes: 'June 2026', items: [
        { concepto: 'Referral reward', tipo: 'referral', cantidad: 500 },
        { concepto: 'Purchase cashback', tipo: 'cashback', cantidad: 190 },
        { concepto: 'Used for purchase', tipo: 'purchase', cantidad: -420 },
      ] },
      { mes: 'May 2026', items: [
        { concepto: 'Purchase cashback', tipo: 'cashback', cantidad: 160 },
        { concepto: 'Used for purchase', tipo: 'purchase', cantidad: -130 },
      ] },
    ],
  },

  /* --- PAGO · Figma «checkout» ----------------------------------------------
   * Métodos, resultado y casos de error. El formulario de tarjeta y el 3DS
   * quedan FUERA DE ALCANCE (decisión 28-jul): los resuelve la hoja del proveedor.
   * -------------------------------------------------------------------------*/
  pago: {
    metodo: { marca: 'Visa', ultimos: '9864', etiqueta: 'Visa · Ending in 9864' },
    /* M02 · Update payment methods (Figma 03-sep) · TARJETAS GUARDADAS del perfil. Una sola
     * lista con UNA `def: true`: es la que cobra la suscripción y los viajes. Sin PAN ni CVC
     * —el prototipo nunca guarda el número completo (spec §7, tokenización del proveedor)—:
     * sólo marca, últimos cuatro, caducidad, titular y ZIP, que es lo que la UI enseña. */
    tarjetas: [
      { id: 'mc-3391', brand: 'mastercard', last4: '3391', exp: '02/32', holder: 'Sebastian Torres', zip: '28004', def: true },
      { id: 'visa-1245', brand: 'visa', last4: '1245', exp: '02/28', holder: 'Sebastian Torres', zip: '28004', def: false },
    ],
    /* Etiquetas literales de producción (captura 28-jul, 22:19, hoja «Payment Methods»).
     * Antes decían «Apple pay / Credit card / Paypal»: mal capitalizadas y una mal nombrada. */
    metodos: [
      { id: 'apple', label: 'Apple Pay', icono: 'phone_iphone' },
      { id: 'card', label: 'Cards', icono: 'credit_card' },
      { id: 'paypal', label: 'PayPal', icono: 'account_balance_wallet' },
    ],
    /* La compra se cierra en DOS pasos, verificado en producción:
     *  1. «Continue» (verde, un solo botón) — bloqueado hasta marcar los términos.
     *  2. hoja «Payment Methods» oscura → el método elegido abre la hoja del PROVEEDOR
     *     (Apple Pay nativa de iOS: «Double Click to Pay» / «Confirm with Side Button»).
     * La hoja oscura NO es UI nuestra: cierra la duda 5. Nada de esto se diseña ni se
     * programa desde el prototipo; se documenta como frontera. */
    gate: { boton: 'Continue', requiereTerminos: true, hojaMetodos: 'proveedor', pasos: 2 },
    /* Códigos que el prototipo acepta. PROPUESTA pendiente de sello (duda 33): el único con
     * respaldo es el de referido. Cualquier otro código queda en error, que es lo que hace
     * producción con un código que no existe. */
    codigos: [
      { codigo: '0WPDFV9WC0NG', tipo: 'referido', porcentaje: 5, fuente: 'ficha del usuario + FAQ «What is a referral link?»' },
    ],
    // Validación de Adyen: el callback tarda; la eSIM no aparece hasta confirmarse.
    validacion: { titulo: 'Payment in validation', sub: 'it will take a few minutes' },
    errores: {
      'tarjeta-rechazada': { titulo: 'Your card was declined', sub: 'Your bank didn´t approve this payment', conMetodo: true, consejos: [
        { icono: 'call', titulo: 'Contact your bank', cuerpo: 'Ask why the transaction was blocked' },
        { icono: 'credit_card', titulo: 'Try a different card', cuerpo: 'Some banks block international charges' },
        { icono: 'sync_alt', titulo: 'Use another payment method', cuerpo: 'Switch to an alternative payment method' },
      ] },
      'fondos-insuficientes': { titulo: 'Insufficient funds', sub: 'Your card doesn´t have enough balance', conMetodo: true, consejos: [
        { icono: 'payments', titulo: 'Check your balance', cuerpo: 'Make sure your have enough funds' },
        { icono: 'sync_alt', titulo: 'Use another payment method', cuerpo: 'Switch to an alternative payment method' },
        { icono: 'toll', titulo: 'Use HolaCoins', cuerpo: 'Cover part of the cost with your balance' },
      ] },
      'verificacion-pendiente': { titulo: 'Verification not completed', sub: 'Your bank needs to confirm this payment', conMetodo: true, consejos: [
        { icono: 'credit_card', titulo: 'Check your banking app', cuerpo: 'Your bank may send a code or approval prompt' },
        { icono: 'schedule', titulo: 'Complete it within a few minutes', cuerpo: 'The verification request may expire' },
        { icono: 'sync_alt', titulo: 'Try again', cuerpo: 'Once verified, retry the payment' },
      ] },
      'pedido-fallido': { titulo: 'Something went wrong', sub: "We couldn't process your order", conMetodo: false, consejos: [
        { icono: 'payments', titulo: 'Check your bank balance', cuerpo: 'Ensure there are enough funds' },
        { icono: 'credit_card', titulo: 'Double-check your card details', cuerpo: 'And try again.' },
        { icono: 'sync_alt', titulo: 'Try a different card', cuerpo: 'If needed.' },
      ] },
    },
    /* Extras de partner que se venden en el checkout. El precio es por viajero
     * (una unidad por eSIM), así que la cantidad la fija el carrito, no el usuario.
     * Sólo aparecen en la confirmación si se compraron. */
    extras: [
      { id: 'airhelp', nombre: 'Airhelp+', desc: 'Flight and luggage protection', logo: 'assets/partner-airhelp.png', porViajero: 9.50, maxViajeros: 5 },
    ],
  },

  golden: [
    { id: 'europe-1d-1esim', destino: 'Europe', dias: 1, esims: 1,
      precio: 3.79, total: 3.79, etiqueta: '€3.79 EUR',
      nota: 'Ancla con producción (captura 27-jul) y con la tabla real: Europe día 1 = 3.79.' },
    { id: 'europe-7d-1esim', destino: 'Europe', dias: 7, esims: 1,
      precio: 25.50, total: 25.50, etiqueta: '€25.50 EUR',
      nota: 'Lectura directa de tabla: eur[6] de Europe. Sustituye al 23.03 del modelo de tramos v1.0.' },
    { id: 'europe-7d-3esims', destino: 'Europe', dias: 7, esims: 3,
      precio: 25.50, total: 76.50, etiqueta: '€76.50 EUR',
      nota: 'Multi-eSIM: el nº de eSIMs multiplica el precio de tabla; no hay otra fórmula.' },
    { id: 'europe-curva-literal', destino: 'Europe', dias: 5, esims: 1,
      precio: 18.50, total: 18.50, etiqueta: '€18.50 EUR',
      nota: 'La curva es LITERAL, no una fórmula: 5 días = 18.50 y 6 días = 21.90 (+3.40), pero 1→2 días sube 3.79. Un motor que interpole o aplique tramos falla aquí. Sustituye a europe-frontera-tramo.' },
    { id: 'pedido-con-descuento', pedido: '#E24389339', destino: 'Spain', dias: 7, esims: 1, historico: true,
      subtotal: 20.93, descuento: 2.09, total: 18.84, etiqueta: '€18.84 EUR',
      nota: 'HISTÓRICO: importes literales del pedido en su fecha (10-jun). No se recalcula contra la tabla vigente (Spain 7d hoy = 22.50); el gate lo coteja contra pedidos, no contra holaflyPrecios.' },
    { id: 'panama-1d-1esim', destino: 'Panama', dias: 1, esims: 1,
      precio: 6.90, total: 6.90, etiqueta: '€6.90 EUR',
      nota: 'Contraste con producción (pedido #HLY02214046, 28-jul). Con la tabla real, Panama deja de ser caso especial: tiene sus 90 días literales.' },
    { id: 'holacoins-30', destino: 'Europe', dias: 7, esims: 1,
      precio: 25.50, subtotal: 25.50, holaCoins: 30, descuento: 0.30, total: 25.20, etiqueta: '€25.20 EUR',
      nota: 'Canje de HolaCoins: 30 / 100 = €0.30, restado del subtotal de tabla ya redondeado (meta.redondeo).' },
    { id: 'codigo-referido-7d', destino: 'Europe', dias: 7, esims: 1,
      precio: 25.50, subtotal: 25.50, codigo: '0WPDFV9WC0NG', porcentaje: 5, descuento: 1.28, total: 24.22, etiqueta: '€24.22 EUR',
      nota: '5% de 25.50 = 1.275 → half-up a 2 decimales = 1.28. La regla sellada (porcentaje y orden, duda 33) no cambia: cambia el subtotal de entrada.' },
    { id: 'codigo-mas-coins', destino: 'Europe', dias: 7, esims: 1,
      precio: 25.50, subtotal: 25.50, codigo: '0WPDFV9WC0NG', porcentaje: 5, descuento: 1.28, holaCoins: 30, descuentoCoins: 0.30, total: 23.92, etiqueta: '€23.92 EUR',
      nota: 'Acumulación en el orden sellado: primero el 5%, después los coins. Al revés serían 23.94: dos céntimos que delatan el orden.' },
    { id: 'uae-tope-destino', destino: 'United Arab Emirates', dias: 20, esims: 1,
      precio: 56.90, total: 56.90, etiqueta: '€56.90 EUR',
      nota: 'El máximo de días es POR DESTINO (longitud de su tabla): UAE vende hasta 20. El calendario no ofrece el día 21; no existe estado de 21 días para UAE.' },
    { id: 'topes', destino: 'World', dias: 90, esims: 10,
      precio: 326.90, total: 3269.00, etiqueta: '€3269.00 EUR',
      nota: 'Extremos de reglas: 90 días × 10 eSIMs con la tabla real (326.90 × 10).' },
    /* v1.2 · DIVISA: el precio en otra divisa es LITERAL de su columna del CSV,
     * no una conversión. Un motor que multiplique por tasa falla en estos tres. */
    { id: 'europe-7d-usd-literal', destino: 'Europe', dias: 7, esims: 1, divisa: 'USD',
      precio: 27.50, total: 27.50, etiqueta: '$27.50 USD',
      nota: 'Columna USD, día 7, literal. Con la tasa fija (25.50 × 1.08) saldría 27.54: los 4 céntimos delatan la conversión.' },
    { id: 'europe-7d-jpy-literal', destino: 'Europe', dias: 7, esims: 1, divisa: 'JPY',
      precio: 4490, total: 4490, etiqueta: '¥4490 JPY',
      nota: 'Columna JPY, día 7, con 0 decimales (HOLAFLY_PRECIOS.decimales.JPY). Con tasa serían 4335; con 2 decimales, «¥4490.00».' },
    { id: 'coins-en-jpy', destino: 'Europe', dias: 7, esims: 1, divisa: 'JPY',
      precio: 4490, subtotal: 4490, holaCoins: 30, descuento: 51, total: 4439, etiqueta: '¥4439 JPY',
      nota: 'El saldo de HolaCoins es EUR: 30/100 = €0.30 × tasa 170 = ¥51 (importesEurConTasaFija, redondeo a 0 decimales), restado del subtotal literal.' },
    /* HOLAFLY PLANS (handoff nº 4, 30-jul) — los descuentos son EJEMPLO con procedencia
     * declarada (planFlow.descuentosProcedencia, duda 34 sellada por Pedro el 29-jul).
     * Aritmética: reglas.planPrecioPorCiclo + reglas.planDescuentoRedondeadoAntesDeRestar. */
    { id: 'plan-unlimited-mensual', plan: 'unlimited', ciclo: 'monthly',
      subtotal: 59.95, total: 59.95, etiqueta: '€59.95 EUR',
      nota: 'planes[unlimited].base × 1 mes × factor 1. Es el estado base de ?screen=planCheckout.' },
    { id: 'plan-light-mensual', plan: 'light', ciclo: 'monthly',
      subtotal: 39.90, total: 39.90, etiqueta: '€39.90 EUR',
      nota: 'planes[light].base × 1 × 1. Estado ?estado=light.' },
    { id: 'plan-unlimited-trimestral', plan: 'unlimited', ciclo: 'quarterly',
      subtotal: 163.66, total: 163.66, etiqueta: '€163.66 EUR',
      nota: '59.95 × 3 × 0.91 = 163.6635 → half-up 2 dec = 163.66 (el tercer decimal es 3: baja). Un motor que redondee el mensual con factor antes de multiplicar por meses da 163.65 y falla aquí.' },
    { id: 'plan-unlimited-anual', plan: 'unlimited', ciclo: 'annual',
      subtotal: 611.49, total: 611.49, etiqueta: '€611.49 EUR',
      nota: '59.95 × 12 × 0.85 = 611.49 exacto, sin separador de miles no aplica (< 1000).' },
    { id: 'plan-20forme-mensual', plan: 'unlimited', ciclo: 'monthly',
      codigo: '20FORME', porcentaje: 20, procedencia: 'ejemplo-sellado-2026-07-29',
      subtotal: 59.95, descuento: 11.99, total: 47.96, etiqueta: '€47.96 EUR',
      nota: '20% de 59.95 = 11.99 exacto. Es el estado ?estado=descuento-aplicado.' },
    { id: 'plan-welcome-mensual', plan: 'unlimited', ciclo: 'monthly',
      codigo: 'WELCOME', porcentaje: 10, procedencia: 'ejemplo-sellado-2026-07-29',
      subtotal: 59.95, descuento: 6.00, total: 53.95, etiqueta: '€53.95 EUR',
      nota: 'El caso del medio céntimo: 5.995 → half-up 6.00, y se resta YA redondeado (reglas.planDescuentoRedondeadoAntesDeRestar): 53.95. Restar sin redondear pinta 53.96 y delata el orden.' },
    { id: 'plan-20forme-anual', plan: 'unlimited', ciclo: 'annual',
      codigo: '20FORME', porcentaje: 20, procedencia: 'ejemplo-sellado-2026-07-29',
      subtotal: 611.49, descuento: 122.30, total: 489.19, etiqueta: '€489.19 EUR',
      nota: '20% de 611.49 = 122.298 → 122.30; 611.49 − 122.30 = 489.19. Cubre el estado planTyp anual-con-descuento (corregido 30-jul: 20FORME es −20%; el pct 10 que llevaba el fixture era un desfase).' },
  ],

  /* --- DIVISAS ----------------------------------------------------------------
   * v1.2 (duda 36 cerrada por Pedro, 29-jul): el PRECIO DEL VIAJE ya NO se
   * convierte — es literal por divisa en holaflyPrecios.js (reglas.monedaPrecioPorDivisa).
   * La tasa fija queda SÓLO para importes denominados en EUR: extras de partner
   * (pago.extras[].porViajero) y saldo de HolaCoins (reglas.importesEurConTasaFija).
   * Sigue FIJADA a mano, no FX en vivo: es fixture, no dato de negocio.
   * Decimales por divisa (duda 26 cerrada): derivados del CSV real y GENERADOS en
   * HOLAFLY_PRECIOS.decimales (una sola verdad) — JPY, COP y AED en enteros.
   * -------------------------------------------------------------------------*/
  divisas: {
    tasasFijadas: true,
    tasaSoloParaImportesEur: true, // v1.2: la tasa nunca toca el precio de viaje
    base: 'EUR',
    decimalesPorDivisa: 'HOLAFLY_PRECIOS.decimales', // generados del CSV; no se duplican aquí
    lista: [
      { code: 'EUR', symbol: '€', name: 'Euro', rate: 1, popular: true },
      { code: 'USD', symbol: '$', name: 'United States dollar', rate: 1.08, popular: true },
      { code: 'GBP', symbol: '£', name: 'Pound sterling', rate: 0.85, popular: true },
      { code: 'AUD', symbol: '$', name: 'Australian dollar', rate: 1.65, popular: true },
      { code: 'CAD', symbol: '$', name: 'Canadian dollar', rate: 1.48, popular: true },
      { code: 'JPY', symbol: '¥', name: 'Japanese yen', rate: 170, popular: true },
      { code: 'MXN', symbol: '$', name: 'Mexican peso', rate: 19.6 },
      { code: 'BRL', symbol: 'R$', name: 'Brazilian real', rate: 5.9 },
      { code: 'CHF', symbol: 'CHF ', name: 'Swiss franc', rate: 0.96 },
      { code: 'SEK', symbol: 'kr ', name: 'Swedish krona', rate: 11.4 },
      { code: 'COP', symbol: '$', name: 'Colombian peso', rate: 4300 },
      { code: 'AED', symbol: 'د.إ ', name: 'UAE dirham', rate: 3.97 },
    ],
  },

  /* --- REGLAS CON NOMBRE -----------------------------------------------------
   * Contrato de COMPORTAMIENTO, no de aspecto. Cada clave es una regla que se
   * puede implementar y testar sin interpretar prosa. Si una regla de producto
   * no está aquí, no es contrato: es opinión de quien la lea.
   * `reglasDoc` define cada nombre en una línea y dice cómo se afirma.
   * Añadido el 28-jul a petición de Cowork (corrección de rumbo: el entregable
   * es interactivo, así que el comportamiento viaja como dato, no como prosa).
   * -------------------------------------------------------------------------*/
  reglas: {
    // --- límites del carrito
    diasMinimos: 1,
    diasMaximos: 90,
    esimsMinimos: 1,
    esimsMaximos: 200,
    pasoEsims: 1,

    // --- HolaCoins (decisión de Pedro, 28-jul: cierra la duda 2)
    holaCoinsPorEuro: 100,
    holaCoinsTopeEsElTotal: true,

    /* --- CÓDIGOS DE DESCUENTO · SELLADO (Pedro, 29-jul, buzón v0.14 · duda 33) ---------
     * Sellado: el porcentaje (5%) y el ORDEN de acumulación. Golden €21.58 confirmado.
     * Ya no es propuesta: J7 y J7b van con decidir:false en el spec del handoff nº 3.
     * El prototipo tenía un «WELCOME» que descontaba el 100%: un atajo de fixture, no una
     * regla. En vez de inventar un porcentaje, se usa el ÚNICO código con respaldo documental
     * en este proyecto: el código de referido, que la propia app describe en sus FAQs
     * («your friend gets a 5% discount») y que el usuario lleva en su ficha.
     * Así el estado «código aplicado» deja de depender de un número inventado.
     * Lo que sigue SIN cerrar es el porcentaje de un código de CAMPAÑA de marketing, que no
     * hace falta para el piloto: cuando exista, entra en pago.codigos como otra entrada. */
    codigoReferidoPorcentaje: 5,
    // Orden: primero el porcentaje sobre el subtotal, después los HolaCoins como importe.
    // Importa: al revés, el porcentaje se aplicaría sobre un importe ya rebajado y el
    // descuento sería menor. Un solo redondeo por operación, half-up.
    ordenDescuentos: ['codigo', 'holacoins'],
    descuentosAcumulables: true,

    // --- precio (v1.1: tabla real, PRECIOS-REALES.md)
    precioRequiereFechas: true,
    esimsMultiplicanTotal: true,
    precioTotalPorTabla: true,
    diasMaximosPorDestino: true,
    ctaRequierePrecio: true,

    // --- calendario (el campo de días NO es un stepper)
    diasCampoAbreHoja: true,
    rangoUnDiaPermitido: true,
    rangoSeAplicaAlConfirmar: true,
    toqueAnteriorAlInicioReinicia: true,
    rangoExcedidoReinicia: true,
    fechasPasadasNoSeleccionables: true,

    // --- pestañas
    pestanasCambianSoloCuerpo: true,
    pestanaInicialAlEntrar: 'details',

    // --- moneda (v1.2: duda 36 cerrada — precios reales por divisa)
    monedaPrecioPorDivisa: true,
    importesEurConTasaFija: true,
    pedidosEnDivisaDeCompra: true,
    monedaPorDefecto: 'EUR',
    monedaPorDefectoDecidida: false, // duda 1: puede depender del país de facturación

    // --- estados degradados
    offlineMantieneUltimoDato: true,
    degradadoDesactivaCta: true,
    erroresNuncaPantallaCompleta: true,

    // --- deuda conocida: se reproduce a propósito, no se arregla en Swift
    singularDiasIncorrecto: true, // duda 14: producción escribe «1 days»

    /* --- HOLAFLY PLANS (handoff nº 4 · duda 34 sellada 29-jul) ---------------
     * Los planes están DENOMINADOS EN EUR: no tienen columna por divisa en
     * holaflyPrecios (eso es de viajes). En otra divisa pasan por la tasa fija
     * (importesEurConTasaFija), igual que extras y HolaCoins. */
    planPrecioPorCiclo: true,
    planDescuentoRedondeadoAntesDeRestar: true,
    planCodigoInvalidoNoTocaImporte: true,
    planGateTerminos: true,
    planImportesEnEur: true,
  },

  /* Definición y forma de afirmar cada regla. El nombre es la clave del contrato:
   * un test de Swift cita `holaflyData.reglas.<nombre>` y este documento dice qué
   * significa exactamente. No repite el valor — sólo lo explica. */
  reglasDoc: [
    { nombre: 'diasMinimos', definicion: 'Duración mínima seleccionable. Un solo día es un rango válido (inicio = fin).', comoSeAfirma: 'Tocar el mismo día dos veces deja el plan en 1 día y con precio.' },
    { nombre: 'diasMaximos', definicion: 'Techo GLOBAL de duración. El tope efectivo es por destino (diasMaximosPorDestino) y nunca supera este. No existe estado de 91 días.', comoSeAfirma: 'Elegir fin a más del máximo del destino no crea rango (ver rangoExcedidoReinicia).' },
    { nombre: 'esimsMinimos', definicion: 'Nunca se compra 0 eSIMs: el contador es 1 al entrar y no baja de ahí.', comoSeAfirma: 'Con 1, el botón «−» no cambia el valor ni el total.' },
    { nombre: 'esimsMaximos', definicion: 'Tope del contador en la pantalla. La app permite hasta 200 eSIMs por compra; por encima es un caso de ventas.', comoSeAfirma: 'Con 200, el botón «+» no cambia el valor ni el total; el campo tampoco acepta un número mayor.' },
    { nombre: 'pasoEsims', definicion: 'El contador sube y baja de uno en uno, pero el campo acepta entrada directa del número (acotada al rango).', comoSeAfirma: 'Un toque en «+» pasa de 1 a 2; escribir «50» deja el valor en 50.' },
    { nombre: 'holaCoinsPorEuro', definicion: '100 HolaCoins = 1 EUR. El descuento en euros es saldo / 100, con 2 decimales.', comoSeAfirma: '30 HolaCoins descuentan €0.30. Con el precio de tabla de Europe 7 días (25.50) el total queda en 25.20.' },
    { nombre: 'holaCoinsTopeEsElTotal', definicion: 'El descuento por HolaCoins nunca deja el total por debajo de 0: se topa en el importe a pagar.', comoSeAfirma: 'Con saldo suficiente para superar el total, el descuento es exactamente el total y el pagable es 0.00.' },
    { nombre: 'codigoReferidoPorcentaje', definicion: 'El código de referido descuenta un 5% del subtotal. Es el único código con respaldo documental: las FAQs de la app y la ficha del usuario.', comoSeAfirma: 'Europe 7 días 1 eSIM: 25.50 → descuento 1.28 (1.275 half-up) → total 24.22.' },
    { nombre: 'ordenDescuentos', definicion: 'Primero el porcentaje del código sobre el subtotal, después los HolaCoins como importe fijo.', comoSeAfirma: 'Con código de referido y 30 coins: 25.50 − 1.28 = 24.22 − 0.30 = 23.92. Invertir el orden da 23.94: dos céntimos más.' },
    { nombre: 'descuentosEjemploPlanes', definicion: 'Los códigos de Planes (20FORME −20%, WELCOME −10%) son valores de EJEMPLO con procedencia declarada, sellados por Pedro el 29-jul mientras Negocio no dé los reales. La aritmética es verificable igual que cualquier otra regla.', comoSeAfirma: 'planFlow.descuentos[].procedencia = ejemplo-sellado-2026-07-29; el importe del plan con 20FORME es el mensual × 0.80 antes de impuestos.' },
    { nombre: 'descuentosAcumulables', definicion: 'Un código y el canje de HolaCoins pueden coexistir en el mismo pedido.', comoSeAfirma: 'Producción muestra el campo de código y el toggle de coins a la vez, sin desactivar uno al usar el otro.' },
    { nombre: 'precioRequiereFechas', definicion: 'Sin rango elegido no hay importe: se muestra «—». Nunca 0,00 ni un estimado.', comoSeAfirma: 'Estado ?estado=vacio: el total dice «—».' },
    { nombre: 'esimsMultiplicanTotal', definicion: 'El total es precioTabla(destino, días) × eSIMs. El nº de eSIMs no cambia el precio unitario.', comoSeAfirma: 'Caso golden europe-7d-3esims: 25.50 × 3 = 76.50.' },
    { nombre: 'precioTotalPorTabla', definicion: 'El precio de un viaje es un TOTAL literal de la tabla real (holaflyPrecios.js), indexado por destino y nº de días. No hay fórmula por día, tramos ni interpolación.', comoSeAfirma: 'Caso golden europe-curva-literal: 5 días = 18.50 y 6 días = 21.90; ninguna fórmula lineal produce ambos.' },
    { nombre: 'diasMaximosPorDestino', definicion: 'El máximo vendible depende del destino: es la longitud de su tabla (UAE 20, Central America y Caribbean 30, resto 90). diasMaximos (90) es sólo el techo global.', comoSeAfirma: 'Caso golden uae-tope-destino: el calendario de UAE no permite elegir 21 días.' },
    { nombre: 'ctaRequierePrecio', definicion: 'El CTA de compra está activo si y sólo si hay un importe pintado.', comoSeAfirma: 'Sin fechas o en degradado, tocar Checkout no navega ni cambia nada.' },
    { nombre: 'diasCampoAbreHoja', definicion: 'El campo de días es un disparador de la hoja de calendario, no un contador.', comoSeAfirma: 'Tocarlo abre la hoja; no existe ningún gesto que cambie los días sin abrirla.' },
    { nombre: 'rangoUnDiaPermitido', definicion: 'Inicio = fin es un rango legal de 1 día.', comoSeAfirma: 'Es el estado ?estado=base: 1 día, €3.79 EUR en Europe.' },
    { nombre: 'rangoSeAplicaAlConfirmar', definicion: 'La hoja calcula en vivo dentro de sí, pero la pantalla no cambia hasta «Apply»; cerrar sin aplicar no altera nada.', comoSeAfirma: 'Abrir la hoja, elegir un rango y cerrar con la X deja los días previos.' },
    { nombre: 'toqueAnteriorAlInicioReinicia', definicion: 'Tocar un día anterior al inicio no crea un rango invertido: reinicia el inicio ahí.', comoSeAfirma: 'Inicio 5, toque en 3 → inicio 3, fin vacío.' },
    { nombre: 'rangoExcedidoReinicia', definicion: 'Un fin más allá de diasMaximos reinicia el inicio en ese día en lugar de recortar el rango.', comoSeAfirma: 'Inicio hoy, toque a +120 días → inicio ese día, fin vacío.' },
    { nombre: 'fechasPasadasNoSeleccionables', definicion: 'Los días anteriores a hoy se pintan inertes y no responden al toque.', comoSeAfirma: 'Tocar ayer no cambia el estado del calendario.' },
    { nombre: 'pestanasCambianSoloCuerpo', definicion: 'Cambiar de pestaña cambia el cuerpo de la tarjeta; cabecera, tarjeta de plan y barra de precio no se tocan.', comoSeAfirma: 'Con precio en pantalla, pasar a Coverage mantiene el mismo importe y el mismo CTA.' },
    { nombre: 'pestanaInicialAlEntrar', definicion: 'Entrar en Destination siempre empieza en la pestaña de detalles, incluso volviendo a un destino ya visitado.', comoSeAfirma: 'Salir en Coverage y volver a entrar muestra eSIM details.' },
    { nombre: 'monedaPrecioPorDivisa', definicion: 'El precio del viaje es literal de la tabla por (destino, divisa, días): cambiar de divisa cambia de columna, nunca multiplica por tasa. Sustituye a monedaConversionSoloFormato (v1.1, superseded — duda 36 cerrada por Pedro, 29-jul).', comoSeAfirma: '7 días Europe = €25.50 EUR, $27.50 USD y ¥4490 JPY, literales del CSV; con tasa fija saldrían 27.54 y 4335 — los céntimos delatan una conversión.' },
    { nombre: 'importesEurConTasaFija', definicion: 'Lo denominado en EUR (extras porViajero, saldo HolaCoins) se convierte a la divisa activa con la tasa fija de divisas.lista y se redondea half-up a los decimales de la divisa, UNA vez, antes de operar.', comoSeAfirma: 'Con JPY activo, 30 HolaCoins descuentan ¥51 (€0.30 × 170), y el golden coins-en-jpy da ¥4439.' },
    { nombre: 'pedidosEnDivisaDeCompra', definicion: 'Los importes de un pedido son históricos EN SU DIVISA de compra (campo divisa; ausente = EUR): el recibo no se reconvierte al cambiar el selector.', comoSeAfirma: 'Con JPY activo, el recibo del pedido Europe del 23-jul sigue diciendo €23.03 EUR.' },
    { nombre: 'monedaPorDefecto', definicion: 'Divisa de arranque del prototipo.', comoSeAfirma: 'El selector muestra EUR al entrar sin haber elegido nada.' },
    { nombre: 'monedaPorDefectoDecidida', definicion: 'False = la regla de negocio no existe todavía (duda 1). Mientras sea false, no se implementa lógica de divisa por país.', comoSeAfirma: 'No hay test: es una marca de alcance, no un comportamiento.' },
    { nombre: 'offlineMantieneUltimoDato', definicion: 'Sin conexión se pinta el último dato conocido con aviso y reintento; la pantalla no se vacía ni navega fuera.', comoSeAfirma: 'Estado ?estado=sin-conexion: banner + contenido intacto.' },
    { nombre: 'degradadoDesactivaCta', definicion: 'Si el backend no devuelve tarifa, el importe cae a «Price unavailable» y el CTA queda inactivo.', comoSeAfirma: 'Estado ?estado=degradado: tocar Checkout no navega.' },
    { nombre: 'erroresNuncaPantallaCompleta', definicion: 'Ningún fallo de esta pantalla se resuelve con una pantalla de error: el bloque afectado cae a su vacío.', comoSeAfirma: 'En degradado y sin conexión, la cabecera y la tarjeta de plan siguen presentes.' },
    { nombre: 'singularDiasIncorrecto', definicion: 'Producción escribe «1 days». El prototipo lo reproduce a propósito (duda 14).', comoSeAfirma: 'Con 1 día el texto es «1 days». Corregirlo es un cambio de producto, no un bug de Swift.' },
    { nombre: 'planPrecioPorCiclo', definicion: 'El subtotal del plan es base mensual × meses del ciclo × factor del ciclo (facturacion), redondeado half-up a 2 decimales UNA vez. Los factores derivan de los ahorros que anuncia la PDP («Save 9%» trimestral, «Save 15%» anual): rótulo e importe salen del mismo número.', comoSeAfirma: 'Golden plan-unlimited-trimestral: 59.95 × 3 × 0.91 = 163.6635 → 163.66 (tercer decimal 3: baja).' },
    { nombre: 'planDescuentoRedondeadoAntesDeRestar', definicion: 'El importe del código (porcentaje sobre el subtotal del ciclo) se redondea half-up a 2 decimales ANTES de restarse, de modo que subtotal − descuento = total también como literales en pantalla.', comoSeAfirma: 'Golden plan-welcome-mensual: 10% de 59.95 = 5.995 → 6.00; total 53.95. Restar sin redondear pintaría 53.96 y las tres cifras no cuadrarían entre sí.' },
    { nombre: 'planCodigoInvalidoNoTocaImporte', definicion: 'Un código fuera de planFlow.descuentos deja el banner de error del Figma y el importe intacto.', comoSeAfirma: 'Estado ?estado=descuento-invalido: NOPE → banner rojo, subtotal y total sin cambio.' },
    { nombre: 'planGateTerminos', definicion: '«Continue» del pago del plan está activo si y sólo si los términos están marcados. Sin marcar, el toque no hace nada: ni navega ni avisa.', comoSeAfirma: 'Estados base (inactivo) y terminos-aceptados (activo); misma regla que el gate del checkout de viaje.' },
    { nombre: 'planImportesEnEur', definicion: 'Los planes están denominados en EUR: no hay columna literal por divisa para planes. En otra divisa activa se convierten con la tasa fija (importesEurConTasaFija).', comoSeAfirma: 'Con USD activo, el mensual Unlimited muestra $64.75 USD (59.95 × 1.08 = 64.746 → 64.75).' },
  ],
/* --- PAÍSES · picker de Billing Address / teléfono (captura 29-jul-2026) --------
   * Producción abre una hoja con TODOS los países, cada uno con su bandera redonda y
   * su prefijo telefónico entre paréntesis: «Afghanistan (+93)». Orden alfabético por
   * nombre en inglés, sin sección de destacados y sin buscador (así está en la captura).
   *
   * Formato: [nombre, ISO-3166-1 alfa-2, prefijo]. El ISO es también el nombre del SVG
   * en `assets/flags/`, así que la bandera se resuelve del código y no se declara aparte.
   * Los 240 tienen arte en el DS: verificado, conjunto de faltantes vacío.
   *
   * Inerte para los contratos ya aprobados: ningún handoff cita `paises`, y ni importes
   * ni recuentos del spec dependen de esta clave (regla E6).
   * -------------------------------------------------------------------------*/
  paises: [
    ['Afghanistan', 'AF', '+93'],
    ['Albania', 'AL', '+355'],
    ['Algeria', 'DZ', '+213'],
    ['American Samoa', 'AS', '+1684'],
    ['Andorra', 'AD', '+376'],
    ['Angola', 'AO', '+244'],
    ['Anguilla', 'AI', '+1264'],
    ['Antarctica', 'AQ', '+672'],
    ['Antigua and Barbuda', 'AG', '+1268'],
    ['Argentina', 'AR', '+54'],
    ['Armenia', 'AM', '+374'],
    ['Aruba', 'AW', '+297'],
    ['Australia', 'AU', '+61'],
    ['Austria', 'AT', '+43'],
    ['Azerbaijan', 'AZ', '+994'],
    ['Bahamas', 'BS', '+1242'],
    ['Bahrain', 'BH', '+973'],
    ['Bangladesh', 'BD', '+880'],
    ['Barbados', 'BB', '+1246'],
    ['Belarus', 'BY', '+375'],
    ['Belgium', 'BE', '+32'],
    ['Belize', 'BZ', '+501'],
    ['Benin', 'BJ', '+229'],
    ['Bermuda', 'BM', '+1441'],
    ['Bhutan', 'BT', '+975'],
    ['Bolivia', 'BO', '+591'],
    ['Bosnia and Herzegovina', 'BA', '+387'],
    ['Botswana', 'BW', '+267'],
    ['Brazil', 'BR', '+55'],
    ['British Indian Ocean Territory', 'IO', '+246'],
    ['British Virgin Islands', 'VG', '+1284'],
    ['Brunei', 'BN', '+673'],
    ['Bulgaria', 'BG', '+359'],
    ['Burkina Faso', 'BF', '+226'],
    ['Burundi', 'BI', '+257'],
    ['Cambodia', 'KH', '+855'],
    ['Cameroon', 'CM', '+237'],
    ['Canada', 'CA', '+1'],
    ['Cape Verde', 'CV', '+238'],
    ['Cayman Islands', 'KY', '+1345'],
    ['Central African Republic', 'CF', '+236'],
    ['Chad', 'TD', '+235'],
    ['Chile', 'CL', '+56'],
    ['China', 'CN', '+86'],
    ['Christmas Island', 'CX', '+61'],
    ['Cocos Islands', 'CC', '+61'],
    ['Colombia', 'CO', '+57'],
    ['Comoros', 'KM', '+269'],
    ['Cook Islands', 'CK', '+682'],
    ['Costa Rica', 'CR', '+506'],
    ['Croatia', 'HR', '+385'],
    ['Cuba', 'CU', '+53'],
    ['Curacao', 'CW', '+599'],
    ['Cyprus', 'CY', '+357'],
    ['Czech Republic', 'CZ', '+420'],
    ['Democratic Republic of the Congo', 'CD', '+243'],
    ['Denmark', 'DK', '+45'],
    ['Djibouti', 'DJ', '+253'],
    ['Dominica', 'DM', '+1767'],
    ['Dominican Republic', 'DO', '+1809'],
    ['Ecuador', 'EC', '+593'],
    ['Egypt', 'EG', '+20'],
    ['El Salvador', 'SV', '+503'],
    ['Equatorial Guinea', 'GQ', '+240'],
    ['Eritrea', 'ER', '+291'],
    ['Estonia', 'EE', '+372'],
    ['Ethiopia', 'ET', '+251'],
    ['Falkland Islands', 'FK', '+500'],
    ['Faroe Islands', 'FO', '+298'],
    ['Fiji', 'FJ', '+679'],
    ['Finland', 'FI', '+358'],
    ['France', 'FR', '+33'],
    ['French Guiana', 'GF', '+594'],
    ['French Polynesia', 'PF', '+689'],
    ['Gabon', 'GA', '+241'],
    ['Gambia', 'GM', '+220'],
    ['Georgia', 'GE', '+995'],
    ['Germany', 'DE', '+49'],
    ['Ghana', 'GH', '+233'],
    ['Gibraltar', 'GI', '+350'],
    ['Greece', 'GR', '+30'],
    ['Greenland', 'GL', '+299'],
    ['Grenada', 'GD', '+1473'],
    ['Guadeloupe', 'GP', '+590'],
    ['Guam', 'GU', '+1671'],
    ['Guatemala', 'GT', '+502'],
    ['Guernsey', 'GG', '+44'],
    ['Guinea', 'GN', '+224'],
    ['Guinea-Bissau', 'GW', '+245'],
    ['Guyana', 'GY', '+592'],
    ['Haiti', 'HT', '+509'],
    ['Honduras', 'HN', '+504'],
    ['Hong Kong', 'HK', '+852'],
    ['Hungary', 'HU', '+36'],
    ['Iceland', 'IS', '+354'],
    ['India', 'IN', '+91'],
    ['Indonesia', 'ID', '+62'],
    ['Iran', 'IR', '+98'],
    ['Iraq', 'IQ', '+964'],
    ['Ireland', 'IE', '+353'],
    ['Isle of Man', 'IM', '+44'],
    ['Israel', 'IL', '+972'],
    ['Italy', 'IT', '+39'],
    ['Ivory Coast', 'CI', '+225'],
    ['Jamaica', 'JM', '+1876'],
    ['Japan', 'JP', '+81'],
    ['Jersey', 'JE', '+44'],
    ['Jordan', 'JO', '+962'],
    ['Kazakhstan', 'KZ', '+7'],
    ['Kenya', 'KE', '+254'],
    ['Kiribati', 'KI', '+686'],
    ['Kuwait', 'KW', '+965'],
    ['Kyrgyzstan', 'KG', '+996'],
    ['Laos', 'LA', '+856'],
    ['Latvia', 'LV', '+371'],
    ['Lebanon', 'LB', '+961'],
    ['Lesotho', 'LS', '+266'],
    ['Liberia', 'LR', '+231'],
    ['Libya', 'LY', '+218'],
    ['Liechtenstein', 'LI', '+423'],
    ['Lithuania', 'LT', '+370'],
    ['Luxembourg', 'LU', '+352'],
    ['Macau', 'MO', '+853'],
    ['Madagascar', 'MG', '+261'],
    ['Malawi', 'MW', '+265'],
    ['Malaysia', 'MY', '+60'],
    ['Maldives', 'MV', '+960'],
    ['Mali', 'ML', '+223'],
    ['Malta', 'MT', '+356'],
    ['Marshall Islands', 'MH', '+692'],
    ['Martinique', 'MQ', '+596'],
    ['Mauritania', 'MR', '+222'],
    ['Mauritius', 'MU', '+230'],
    ['Mexico', 'MX', '+52'],
    ['Micronesia', 'FM', '+691'],
    ['Moldova', 'MD', '+373'],
    ['Monaco', 'MC', '+377'],
    ['Mongolia', 'MN', '+976'],
    ['Montenegro', 'ME', '+382'],
    ['Montserrat', 'MS', '+1664'],
    ['Morocco', 'MA', '+212'],
    ['Mozambique', 'MZ', '+258'],
    ['Myanmar', 'MM', '+95'],
    ['Namibia', 'NA', '+264'],
    ['Nauru', 'NR', '+674'],
    ['Nepal', 'NP', '+977'],
    ['Netherlands', 'NL', '+31'],
    ['New Caledonia', 'NC', '+687'],
    ['New Zealand', 'NZ', '+64'],
    ['Nicaragua', 'NI', '+505'],
    ['Niger', 'NE', '+227'],
    ['Nigeria', 'NG', '+234'],
    ['Niue', 'NU', '+683'],
    ['Norfolk Island', 'NF', '+672'],
    ['North Korea', 'KP', '+850'],
    ['North Macedonia', 'MK', '+389'],
    ['Northern Mariana Islands', 'MP', '+1670'],
    ['Norway', 'NO', '+47'],
    ['Oman', 'OM', '+968'],
    ['Pakistan', 'PK', '+92'],
    ['Palau', 'PW', '+680'],
    ['Palestine', 'PS', '+970'],
    ['Panama', 'PA', '+507'],
    ['Papua New Guinea', 'PG', '+675'],
    ['Paraguay', 'PY', '+595'],
    ['Peru', 'PE', '+51'],
    ['Philippines', 'PH', '+63'],
    ['Poland', 'PL', '+48'],
    ['Portugal', 'PT', '+351'],
    ['Puerto Rico', 'PR', '+1787'],
    ['Qatar', 'QA', '+974'],
    ['Republic of the Congo', 'CG', '+242'],
    ['Reunion', 'RE', '+262'],
    ['Romania', 'RO', '+40'],
    ['Russia', 'RU', '+7'],
    ['Rwanda', 'RW', '+250'],
    ['Saint Barthelemy', 'BL', '+590'],
    ['Saint Helena', 'SH', '+290'],
    ['Saint Kitts and Nevis', 'KN', '+1869'],
    ['Saint Lucia', 'LC', '+1758'],
    ['Saint Martin', 'MF', '+590'],
    ['Saint Pierre and Miquelon', 'PM', '+508'],
    ['Saint Vincent and the Grenadines', 'VC', '+1784'],
    ['Samoa', 'WS', '+685'],
    ['San Marino', 'SM', '+378'],
    ['Sao Tome and Principe', 'ST', '+239'],
    ['Saudi Arabia', 'SA', '+966'],
    ['Senegal', 'SN', '+221'],
    ['Serbia', 'RS', '+381'],
    ['Seychelles', 'SC', '+248'],
    ['Sierra Leone', 'SL', '+232'],
    ['Singapore', 'SG', '+65'],
    ['Sint Maarten', 'SX', '+1721'],
    ['Slovakia', 'SK', '+421'],
    ['Slovenia', 'SI', '+386'],
    ['Solomon Islands', 'SB', '+677'],
    ['Somalia', 'SO', '+252'],
    ['South Africa', 'ZA', '+27'],
    ['South Korea', 'KR', '+82'],
    ['South Sudan', 'SS', '+211'],
    ['Spain', 'ES', '+34'],
    ['Sri Lanka', 'LK', '+94'],
    ['Sudan', 'SD', '+249'],
    ['Suriname', 'SR', '+597'],
    ['Svalbard and Jan Mayen', 'SJ', '+47'],
    ['Swaziland', 'SZ', '+268'],
    ['Sweden', 'SE', '+46'],
    ['Switzerland', 'CH', '+41'],
    ['Syria', 'SY', '+963'],
    ['Taiwan', 'TW', '+886'],
    ['Tajikistan', 'TJ', '+992'],
    ['Tanzania', 'TZ', '+255'],
    ['Thailand', 'TH', '+66'],
    ['Timor-Leste', 'TL', '+670'],
    ['Togo', 'TG', '+228'],
    ['Tokelau', 'TK', '+690'],
    ['Tonga', 'TO', '+676'],
    ['Trinidad and Tobago', 'TT', '+1868'],
    ['Tunisia', 'TN', '+216'],
    ['Turkey', 'TR', '+90'],
    ['Turkmenistan', 'TM', '+993'],
    ['Turks and Caicos Islands', 'TC', '+1649'],
    ['Tuvalu', 'TV', '+688'],
    ['U.S. Virgin Islands', 'VI', '+1340'],
    ['Uganda', 'UG', '+256'],
    ['Ukraine', 'UA', '+380'],
    ['United Arab Emirates', 'AE', '+971'],
    ['United Kingdom', 'GB', '+44'],
    ['United States', 'US', '+1'],
    ['Uruguay', 'UY', '+598'],
    ['Uzbekistan', 'UZ', '+998'],
    ['Vanuatu', 'VU', '+678'],
    ['Vatican City', 'VA', '+379'],
    ['Venezuela', 'VE', '+58'],
    ['Vietnam', 'VN', '+84'],
    ['Wallis and Futuna', 'WF', '+681'],
    ['Western Sahara', 'EH', '+212'],
    ['Yemen', 'YE', '+967'],
    ['Zambia', 'ZM', '+260'],
    ['Zimbabwe', 'ZW', '+263'],
  ],
};
