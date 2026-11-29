// app/screens/onboarding/onboarding.js — carrossel de onboarding
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.onboarding = HF.onboarding || {};


// ---- ONBOARDING: carrusel de 3 pasos + «Improve» como cuarto punto ----------------
//  Índice 1..3 = paso del carrusel · 4 = Improve · 0 = bienvenida.
//  El arte es el export del Figma (Step 01-03), recortado a la banda de la ilustración.
HF.onboarding.obSlides = function (self) {
    return [
      { n: 1, pre: 'Make sure your ', em: 'device', mid: ' is compatible with ', em2: 'eSIM technology', post: '.', art: 'assets/onboarding/step-01.svg' },
      { n: 2, pre: 'Choose ', em: 'the number of days and eSIMs', mid: ' you need to purchase.', em2: '', post: '', art: 'assets/onboarding/step-02.svg' },
      { n: 3, pre: '', em: 'Set up your eSIM easily', mid: ' and keep track of your ', em2: "plan's data and expiration date", post: '.', art: 'assets/onboarding/step-03.svg' },
    ];
  };

HF.onboarding.obIndex = function (self) {
    const st = self.state.obStep;
    if (typeof st === 'number') return st;
    return (st === 'improve' || st === 'notify') ? 4 : 0;
  };

// dir +1 adelante, -1 atrás. Los extremos son la bienvenida y «Improve».
HF.onboarding.obGo = function (self, dir) {
    const next = Math.max(0, Math.min(4, self.obIndex() + dir));
    const step = next === 0 ? 'welcome' : (next === 4 ? 'improve' : next);
    if (step === self.state.obStep) return;
    self.setState({ obStep: step, obDx: 0 });
  };


// Terminar el onboarding: la app queda SIN SESIÓN en Home. Comprar no exige cuenta.
HF.onboarding.finishOnboarding = function (self) {
    self.setState({
      obSysNotif: false, obStep: 'welcome', anon: true,
      screen: 'home', tab: 'home', stack: [], estado: 'sin-sesion',
    });
    self.scrollTop();
  };
