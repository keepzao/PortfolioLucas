// prototype/validation.js — validação de features declaradas vs. plantilla (barra âmbar)
// Extraído verbatim de Holafly App.dc.html; a classe Component delega aqui (self = instância).
window.HF = window.HF || {};
HF.validation = HF.validation || {};


// Validación (se calcula en cada render, sin estado): features declaradas sin bloque en
// plantilla, dependencias sin cumplir, meses en borrador. Sale en la barra ámbar.
HF.validation.warnings = function (self) {
    const s = self.state;
    const vs = s.compare ? [s.version, s.versionB] : [s.version];
    const active = [].concat(...vs.map(v => self.featuresUpTo(v)));
    const ids = new Set(active.map(f => f.id));
    const msgs = [];
    if (active.length) {
      const found = new Set([...document.querySelectorAll('[data-feat]')].map(e => e.getAttribute('data-feat')));
      const phantom = [...new Set(active.filter(f => !found.has(f.id)).map(f => f.id))];
      if (phantom.length) msgs.push('Declaradas sin bloque en plantilla: ' + phantom.join(', '));
    }
    const unmet = self.FEATURES.filter(f => vs.some(v => f.version <= v) && (f.requires || []).some(r => !ids.has(r)));
    if (unmet.length) msgs.push('Unmet dependency: ' + unmet.map(f => f.id).join(', '));
    const drafts = vs.filter(v => self.VERSIONS[v] && self.VERSIONS[v].draft).map(v => self.VERSIONS[v].label);
    if (drafts.length) msgs.push('Draft (assumptions, not spec): ' + drafts.join(' · '));
    return msgs.join('  ·  ');
  };
