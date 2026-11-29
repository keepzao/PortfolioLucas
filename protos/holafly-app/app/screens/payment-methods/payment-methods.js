// app/screens/payment-methods/payment-methods.js
// M02 · Update payment methods (Septiembre 2026) · dueño: Fernanda
// Modelo de datos ÚNICO para las tres superficies de la feature (lista del perfil, banner de
// Home y fila del detalle del plan): una sola lista de tarjetas con UNA marcada por defecto.
// No hay vistas por estado: los estados son ramas de estos mismos datos (spec §7).
//
// FRONTERA DE SISTEMA: el ALTA de una tarjeta la hace la hoja NATIVA del proveedor (Adyen).
// Aquí se representa en claro y con campos no operativos, igual que la hoja de pago del
// checkout: se pinta para poder testar el flujo, no se replica ni se rediseña (ver notes).
// Lo que sí es nuestro: la lista, el default, el borrado, la edición y los resultados.
window.HF = window.HF || {};
HF.pm = HF.pm || {};

HF.pm.MARK = 'ds/assets/payment/cards/';

// Caducidad: MM/YY contra el mes en curso. Una tarjeta caducada no puede ser default —
// y si lo era, la suscripción se queda sin tarjeta (de ahí el banner de riesgo).
HF.pm.expired = function (self, exp) {
  const m = /^(\d{2})\/(\d{2})$/.exec(String(exp || ''));
  if (!m) return false;
  const hoy = self.TODAY;
  const y = 2000 + Number(m[2]);
  const mo = Number(m[1]);
  if (mo < 1 || mo > 12) return true;
  return (y < hoy.getFullYear()) || (y === hoy.getFullYear() && mo < (hoy.getMonth() + 1));
};

HF.pm.list = function (self) {
  const s = self.state;
  if (Array.isArray(s.pmCards)) return s.pmCards;
  return (((self.data() || {}).pago || {}).tarjetas || []).map(t => ({ ...t }));
};

HF.pm.vals = function (self) {
  const s = self.state;
  const raw = HF.pm.list(self);
  const cards = raw.map(c => ({ ...c, expired: HF.pm.expired(self, c.exp) }));
  // Un default caducado no cubre nada: se ignora como default (no se borra la tarjeta).
  const def = cards.find(c => c.def && !c.expired) || null;
  const defId = def ? def.id : '';
  const sel = s.pmSel || defId;
  const dirty = !!s.pmSel && s.pmSel !== defId;
  const planActive = !s.noPlan && !s.planCancelled && !s.planEnded;
  const planName = (s.planKind === 'light' ? 'Light' : 'Unlimited') + ' plan';
  // El plazo NO es literal: es el PRÓXIMO cobro, que es cuando falla si no hay tarjeta. El
  // «15 Jul» del Figma ya está en pasado contra el reloj del prototipo (TODAY = 23-jul-2026),
  // así que se lee `planFlow.suscripcion.proximaFactura` (29-ago-2026) y, si alguna vez
  // quedara atrás, se rueda al siguiente ciclo: nunca se pide actuar antes de una fecha
  // pasada (E8: cifra calculada, no ilustrada).
  const nextIso = (((self.data() || {}).planFlow || {}).suscripcion || {}).proximaFactura || '';
  const deadline = (() => {
    if (!nextIso) return '';
    const hoy = self.TODAY;
    const d = new Date(nextIso + 'T00:00:00');
    while (d <= hoy) d.setMonth(d.getMonth() + 1);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  })();
  const atRisk = planActive && !def;
  const busy = !!s.pmBusy;
  const fails = () => s.pmOutcome === 'error';
  const wait = (ms, fn) => { self.setState({ pmBusy: true }); window.setTimeout(fn, ms || 1400); };
  const setCards = next => self.setState({ pmCards: next });

  const applyDefault = (next, id) => next.map(c => ({ ...c, def: c.id === id }));

  // ---- default: el radio es BORRADOR; lo confirma «Save changes» (decisión 03-sep) -------
  const saveDefault = () => {
    if (!dirty || busy) return;
    wait(1500, () => {
      if (fails()) {
        self.setState({ pmBusy: false, pmError: 'update' });
        return;
      }
      setCards(applyDefault(cards.map(c => ({ ...c })), sel));
      self.setState({ pmBusy: false, pmSel: null, pmError: '' });
      self.flashToast('Payment method saved successfully.', 'success');
    });
  };

  // ---- borrado: tres casos, y los distingue el DATO, no la pantalla -----------------------
  const target = cards.find(c => c.id === s.pmRemove) || null;
  const others = cards.filter(c => target && c.id !== target.id && !c.expired);
  const isLinked = !!target && planActive && !!def && target.id === def.id;
  const caseSwitch = isLinked && others.length > 0;   // «This card covers your plan»
  const caseLast = isLinked && others.length === 0;   // «Your plan may be cancelled»
  const switchTo = s.pmSwitchTo || (others[0] ? others[0].id : '');

  const doRemove = () => {
    if (!target || busy) return;
    wait(1600, () => {
      if (fails()) {
        self.setState({ pmBusy: false, pmRemove: null, pmSwitchTo: null, pmError: 'remove', pmErrorLast4: target.last4 });
        return;
      }
      let next = cards.filter(c => c.id !== target.id).map(c => ({ ...c }));
      if (caseSwitch) next = applyDefault(next, switchTo);
      self.setState({ pmCards: next, pmBusy: false, pmRemove: null, pmSwitchTo: null, pmError: '', pmSel: null });
      self.flashToast(caseSwitch ? 'Payment method updated.' : 'Card removed.', 'success');
    });
  };

  // ---- alta: hoja del proveedor. La tarjeta nueva va al FINAL y NO desplaza al default ----
  const addConfirm = () => {
    if (busy) return;
    wait(1700, () => {
      if (fails()) {
        self.setState({ pmBusy: false, pmAdding: false, pmError: 'add' });
        return;
      }
      const next = [...cards.map(c => ({ ...c })), {
        id: 'visa-4503', brand: 'visa', last4: '4503', exp: '03/30',
        holder: 'Sebastian Torres', zip: '28004', def: false,
      }];
      self.setState({ pmCards: next, pmBusy: false, pmAdding: false, pmError: '' });
      self.flashToast('New card added.', 'success');
    });
  };

  // ---- edición: formulario propio. El PAN no viaja: se muestra enmascarado y bloqueado ----
  const f = s.pmEdit || {};
  const editCard = cards.find(c => c.id === f.id) || null;
  const expOk = /^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp || '') && !HF.pm.expired(self, f.exp);
  const cvcOk = /^\d{3,4}$/.test(f.cvc || '');
  const zipOk = (f.zip || '').trim().length >= 4;
  const holderOk = (f.holder || '').trim().length >= 3;
  const editDirty = !!editCard && (
    (f.holder || '') !== (editCard.holder || '') || (f.exp || '') !== (editCard.exp || '')
    || (f.zip || '') !== (editCard.zip || '') || (f.cvc || '') !== ''
    || !!f.primary !== !!editCard.def
  );
  const setF = (k, v) => self.setState(x => ({ pmEdit: { ...(x.pmEdit || {}), [k]: typeof v === 'string' ? v : (v && v.target ? v.target.value : v) }, pmTried: x.pmTried }));

  const saveCard = () => {
    if (busy || !editCard || !editDirty || !(holderOk && expOk && cvcOk && zipOk)) return;
    wait(1600, () => {
      if (fails()) {
        self.setState({ pmBusy: false, pmError: 'update' });
        return;
      }
      let next = cards.map(c => (c.id === editCard.id
        ? { ...c, holder: (f.holder || '').trim(), exp: f.exp, zip: (f.zip || '').trim() }
        : { ...c }));
      if (f.primary) next = applyDefault(next, editCard.id);
      self.setState({ pmCards: next, pmBusy: false, pmEdit: null, pmDiscard: false, pmError: '', pmSel: null });
      self.flashToast('Payment method saved successfully.', 'success');
      self.back();
    });
  };

  const ERR = {
    remove: 'We couldn\u2019t remove your card ending in ' + (s.pmErrorLast4 || '') + '. Please try again.',
    update: 'We couldn\u2019t update your payment method. Please try again.',
    add: 'We couldn\u2019t add your card. Please try again.',
  };

  return {
    // lista
    cards: cards.map(c => ({
      id: c.id, last4: '****' + c.last4, expLabel: c.expired ? '' : 'Exp. ' + c.exp, expired: c.expired,
      mark: HF.pm.MARK + c.brand + '.svg', markAlt: c.brand === 'visa' ? 'Visa' : 'Mastercard',
      // Fondo, no `<img src="{{ }}">`: el navegador pediría el literal del hueco mientras
      // no está resuelto y dejaría dos 404 en cada carga. Mismo patrón que las banderas.
      markBg: self.cbg(HF.pm.MARK + c.brand + '.svg', '30px 20px'),
      on: c.id === sel && !c.expired, isDefault: !!def && c.id === def.id,
      pick: () => { if (!c.expired && !busy) self.setState({ pmSel: c.id }); },
      remove: () => { if (!busy) self.setState({ pmRemove: c.id, pmSwitchTo: null }); },
      edit: () => {
        if (busy) return;
        self.setState({ pmEdit: { id: c.id, holder: c.holder || '', exp: c.exp, cvc: '', zip: c.zip || '', primary: !!def && c.id === def.id }, pmTried: false, pmError: '' });
        self.go('paymentCardEdit');
      },
    })),
    hasCards: cards.length > 0,
    empty: cards.length === 0,
    // Sin suscripción la lista vacía es informativa; con suscripción es un riesgo.
    emptyBody: planActive
      ? 'Add a payment method to keep the subscription of your ' + planName + ' active.'
      : 'After your first eSIM purchase, you can save the card information here for future purchases.',
    emptyCta: planActive ? 'Add new card' : 'Buy a new eSIM',
    emptyGo: () => (planActive ? self.setState({ pmAdding: true }) : self.goTab('home')),
    atRisk,
    riskText: 'No card linked to your ' + planName + '.'
      + (deadline ? ' Add one before ' + deadline + ' to avoid cancellation.' : ' Add one to avoid cancellation.'),
    planName,
    busy,
    dirty, canSave: dirty && !busy,
    saveDefault,
    add: () => { if (!busy) self.setState({ pmAdding: true }); },
    // resultado
    error: !!s.pmError, errorText: ERR[s.pmError] || '',
    clearError: () => self.setState({ pmError: '' }),
    retry: () => self.setState({ pmError: '' }),
    // hoja de borrado
    removeOpen: !!target,
    removeTitle: caseSwitch ? 'This card covers your plan'
      : (caseLast ? 'Your plan may be cancelled' : 'Do you want to remove this card?'),
    removeBody: caseSwitch
      ? ('Before removing the card ending in ' + (target ? target.last4 : '') + ' choose a card for your ' + planName + '.')
      : (caseLast
        ? ('This card is used to renew your plan. Without a payment method, your ' + planName + ' will be cancelled.')
        : 'The information of your card will be removed from the payment methods. You can add it again at any time.'),
    removeCta: caseSwitch ? 'Switch and remove' : (caseLast ? 'Remove anyway' : 'Remove card'),
    removeSwitch: caseSwitch,
    switchCards: others.map(c => ({
      last4: '****' + c.last4, expLabel: 'Exp. ' + c.exp, mark: HF.pm.MARK + c.brand + '.svg',
      markBg: self.cbg(HF.pm.MARK + c.brand + '.svg', '30px 20px'),
      on: c.id === switchTo, pick: () => self.setState({ pmSwitchTo: c.id }),
    })),
    removeClose: () => { if (!busy) self.setState({ pmRemove: null, pmSwitchTo: null }); },
    removeConfirm: doRemove,
    // hoja del proveedor (alta)
    addOpen: !!s.pmAdding,
    addClose: () => { if (!busy) self.setState({ pmAdding: false }); },
    addConfirm,
    // formulario de edición
    editOn: !!editCard,
    editNumber: editCard ? '\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 ' + editCard.last4 : '',
    holder: f.holder || '', exp: f.exp || '', cvc: f.cvc || '', zip: f.zip || '',
    setHolder: v => setF('holder', v), setExp: v => setF('exp', v),
    setCvc: v => setF('cvc', v), setZip: v => setF('zip', v),
    holderErr: !holderOk && (f.holder || '') !== '' ? 'Enter the name printed on the card.' : '',
    expErr: (f.exp || '') !== '' && !expOk ? 'Use MM/YY and a date in the future.' : '',
    cvcErr: (f.cvc || '') !== '' && !cvcOk ? 'The security code has 3 or 4 digits.' : '',
    zipErr: (f.zip || '') !== '' && !zipOk ? 'Enter a valid ZIP / postal code.' : '',
    holderStatus: !holderOk && (f.holder || '') !== '' ? 'error' : 'default',
    expStatus: (f.exp || '') !== '' && !expOk ? 'error' : 'default',
    cvcStatus: (f.cvc || '') !== '' && !cvcOk ? 'error' : 'default',
    zipStatus: (f.zip || '') !== '' && !zipOk ? 'error' : 'default',
    primary: !!f.primary,
    primaryLock: !!editCard && !!def && editCard.id === def.id,
    togglePrimary: () => { if (!(editCard && def && editCard.id === def.id)) setF('primary', !f.primary); },
    canSaveCard: editDirty && holderOk && expOk && cvcOk && zipOk && !busy,
    saveCardOff: !(editDirty && holderOk && expOk && cvcOk && zipOk) || busy,
    saveCard,
    editBack: () => { if (busy) return; if (editDirty) self.setState({ pmDiscard: true }); else { self.setState({ pmEdit: null }); self.back(); } },
    discardOpen: !!s.pmDiscard,
    discardKeep: () => self.setState({ pmDiscard: false }),
    discardConfirm: () => { self.setState({ pmDiscard: false, pmEdit: null, pmError: '' }); self.back(); },
  };
};
