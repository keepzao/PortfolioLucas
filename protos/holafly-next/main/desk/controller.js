// prototype/controller.js — controlador (cenários e versão)
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.controller = HF.controller || {};

HF.controller.setEstado = function (self, key) {
    const map = self.SCENARIOS[self.state.screen] || {};
    if (!map[key]) return;
    const clean = { estado: key, showCalendar: false, showTips: false, showDisc: false, discountApplied: false, agree: false, q: '', countryTab: 'details', esims: 1, calStart: null, calEnd: null, calDraft: null, showCurrency: false, curTab: 'popular', useCoins: false, degraded: false, offline: false,
      guest: false, showPayMethods: false, payErrorCase: 'tarjeta-rechazada', extras: [],
      planBilling: 'monthly', planIndex: 0,
      pi: null, discountBad: false, useCoins: false,
      notifTab: 0, notifFilter: 'all', notifSelect: false, notifSelected: [], notifRead: [], notifDeleted: [], notifRefreshing: false, notifEmpty: false,
      coinsPage: 2, coinsLoading: false, coinsEmpty: false, toast: null,
      planYearly: false, planStep: 'reasons', planReason: null, planCancelled: false,
      planEmptyState: false, planPhoneSet: false, planEsimInstalled: false,
      planDiscCode: '', planDiscPct: 0, planDiscError: false,
      payFirst: '', payLast: '', payNews: false, payAddr: '', payCity: '', payZip: '', payTel: '', payTried: false, payEmail: '', payEmailConfirm: '',
      planPhoneCountry: null, planSmsChannel: null, phoneActError: false, genInfoOpen: false,
      phoneCountrySheet: false, smsSheet: false, phoneSearch: '',
      phoneDraft: '', phoneConsent: false, smsChannel: 'push',
      showRetention: false, showAlwaysOnPlan: false, cancelFailed: false,
      installMethod: 'choose', iosStage: null,
      ezMethod: 'auto', ezOpen: true, ezLoading: false, ezBlocked: false,
      ezFails: {}, ezInstalled: [], tipsSeen: [], shareSheet: false,
      anon: false, authEmail: '', otp: '', otpTimer: 120, googleSheet: false, showLogout: false,
      gf: {}, langTab: 'popular', receiptBusy: false,
      inv: {}, invoiceSent: false, ezDaysUsed: 0, countryPicker: '', pais: '',
      reInstalled: false, reActive: -1, reDaysUsed: 0,
      reXferStep: '', reXferIdx: -1, reXferEmail: '', reProcessing: [],
      delConfirm: false, delBusy: false,
      obStep: 'welcome', obLangSheet: false, obTracking: false, obLocSheet: false,
      obLocQuery: '', obSysNotif: false, sysError: '', purchasesEmpty: false,
      noPlan: false, planKind: '', planDataPct: 10, noTrips: false, ao: false, aoPct: 0, aoCta: '', bannerIndex: 0,
      tools: { adblock: true, parental: false, safebrowse: false, vlocation: false },
      vlCountry: '', toolSheet: '', toolSearch: '' };
    self.setState({ ...clean, ...map[key] });
  };


HF.controller.setVersion = function (self, v) {
    const nv = Math.max(0, Math.min(self.VERSIONS.length - 1, v));
    const keys = self.pagesFor(nv, self.state.anon).map(p => p[0]);
    const patch = { version: nv };
    if (!keys.includes(self.state.screen)) { patch.screen = 'home'; patch.tab = 'home'; patch.stack = []; }
    self.setState(patch);
  };
