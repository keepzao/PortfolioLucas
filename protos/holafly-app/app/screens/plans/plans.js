// app/screens/plans/plans.js — seleção de plano
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.plans = HF.plans || {};

HF.plans.pickPlan = function (self, n) {
    const start = self.state.calStart ? self.pd(self.state.calStart) : new Date(self.TODAY);
    const end = new Date(start); end.setDate(end.getDate() + n - 1);
    self.setState({ calStart: self.iso(start), calEnd: self.iso(end) });
  };
