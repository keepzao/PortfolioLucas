// i18n runtime — capa de presentación del user test (solo build standalone).
// ?lang=es|pt activa la traducción en vivo de nodos de texto y atributos; el estado,
// la lógica y las animaciones del prototipo no se tocan (una sola implementación).
(function () {
  // ?lang=es|pt manda; sin él, la preferencia compartida del lanzador y del Review Hub (hf-review-lang).
  var q = new URLSearchParams(location.search);
  var lang = (q.get('lang') || '').toLowerCase().slice(0, 2);
  if (!lang) { try { lang = (localStorage.getItem('hf-review-lang') || '').toLowerCase().slice(0, 2); } catch (e) {} }
  var PACKS = { es: window.HOLAFLY_I18N_ES, pt: window.HOLAFLY_I18N_PT };
  if (!PACKS[lang]) lang = 'en';
  window.HOLAFLY_LANG = lang;
  if (lang === 'en') return;
  var L = PACKS[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  var D = L.dict, R = L.rules, S = L.subs, C = L.ctx, A = L.attrs;
  var last = new WeakMap();

  function trStr(t, parentText) {
    var out = null, i, m;
    for (i = 0; i < C.length; i++) {
      if (t === C[i].find && (!C[i].near || (parentText || '').indexOf(C[i].near) !== -1)) { out = C[i].repl; break; }
    }
    if (out === null && Object.prototype.hasOwnProperty.call(D, t)) out = D[t];
    if (out === null) {
      for (i = 0; i < R.length; i++) {
        m = t.match(R[i][0]);
        if (m) { out = (typeof R[i][1] === 'function') ? R[i][1](m, trInner) : t.replace(R[i][0], R[i][1]); break; }
      }
    }
    var base = out === null ? t : out;
    for (i = 0; i < S.length; i++) base = base.replace(S[i][0], S[i][1]);
    return base === t ? null : base;
  }
  function trInner(t) { // para huecos dentro de reglas ('Brazil' → 'Brasil')
    if (Object.prototype.hasOwnProperty.call(D, t)) return D[t];
    var r = trStr(t, ''); return r === null ? t : r;
  }

  function skipped(el) {
    for (var e = el; e && e.classList; e = e.parentElement) {
      var tn = e.tagName;
      if (tn === 'SCRIPT' || tn === 'STYLE' || tn === 'TEXTAREA') return true;
      if (e.classList.contains('msr') || e.classList.contains('material-symbols-rounded')) return true;
      if (e.getAttribute('translate') === 'no') return true;
    }
    return false;
  }

  function trText(node) {
    var raw = node.data;
    if (last.get(node) === raw) return;
    var t = raw.replace(/^\s+|\s+$/g, '');
    if (!t || !/[A-Za-z]/.test(t)) { last.set(node, raw); return; }
    if (node.parentElement && skipped(node.parentElement)) { last.set(node, raw); return; }
    var pt = node.parentElement ? node.parentElement.textContent : '';
    var out = trStr(t, pt);
    if (out !== null) {
      var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
      var v = lead + out + trail;
      last.set(node, v);
      node.data = v;
    } else last.set(node, raw);
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function trAttrs(el) {
    if (!el.getAttribute || skipped(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (!v) continue;
      var key = '__i18n_' + a;
      if (el[key] === v) continue;
      var out = Object.prototype.hasOwnProperty.call(A, v) ? A[v] : trStr(v, '');
      if (out !== null && out !== undefined && out !== v) { el.setAttribute(a, out); el[key] = out; }
      else el[key] = v;
    }
  }

  function walk(root) {
    if (root.nodeType === 3) { trText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1) trAttrs(root);
    var w = document.createTreeWalker(root, 5 /* elements+text */);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) trText(n);
      else trAttrs(n);
    }
  }

  var obs = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var mu = muts[i];
      if (mu.type === 'characterData') trText(mu.target);
      else if (mu.type === 'childList') for (var j = 0; j < mu.addedNodes.length; j++) walk(mu.addedNodes[j]);
      else if (mu.type === 'attributes') trAttrs(mu.target);
    }
  });
  function start() {
    walk(document.body || document.documentElement);
    obs.observe(document.documentElement, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: ATTRS
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
