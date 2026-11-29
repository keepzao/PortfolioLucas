// app/core/flowmaps.js — RESOLUTOR de flowmaps (Paso 3 del plan, opción E1).
// Aplica el mapa de `config/flowmaps.js` SOBRE el estado: cuando `stage.<flujo>` vale una etapa,
// busca el nodo de esa etapa y vuelca su `patch` en los campos que el render ya sabe pintar
// (reProcessing, reReturned…). Así el render NO cambia: sigue leyendo los mismos campos; sólo
// que ahora los pone el mapa. La convención '*' del patch se resuelve al trip que se transfiere.
window.HF = window.HF || {};
HF.flowmaps = HF.flowmaps || {};

// El trip objetivo de un flujo de transferencia = el primer pedido reutilizable PROPIO (no
// recibido): es el que el emisor puede transferir. null si no hay ninguno (config degenerada:
// una etapa pedida sin un trip que la sostenga → los campos gobernados quedan vacíos).
HF.flowmaps.targetTrip = function (s) {
    const orders = (s && s.orders) || [];
    const t = orders.find(o => o && o.reusable && !o.recibido);
    return t ? t.id : null;
  };

// Sustituye '*' por el id objetivo, respetando la forma del valor (array de ids o mapa id→algo).
// Sin objetivo, '*' desaparece y el valor degenera a vacío ([] o {}).
HF.flowmaps.resolveStar = function (val, target) {
    if (Array.isArray(val)) return val.map(x => (x === '*' ? target : x)).filter(x => x != null);
    if (val && typeof val === 'object') {
      const out = {};
      Object.keys(val).forEach(k => { const nk = (k === '*' ? target : k); if (nk != null) out[nk] = val[k]; });
      return out;
    }
    return val;
  };

// Aplica TODAS las etapas activas de `s.stage` sobre `s` (muta `s` en sitio). Idempotente:
// resetea primero los campos gobernados por cada flujo y luego aplica el patch del nodo, así
// llamarlo de nuevo con la misma etapa da el mismo resultado. Sólo actúa sobre los flujos que
// aparecen en `s.stage`; un flujo sin etapa no toca nada (los escenarios siguen igual).
HF.flowmaps.applyStages = function (self, s) {
    const maps = (HF.config && HF.config.FLOWMAPS) || {};
    const stage = (s && s.stage) || {};
    Object.keys(stage).forEach(flow => {
      const fm = maps[flow];
      if (!fm || !fm.nodes) return;
      const val = stage[flow];
      // La etapa nombra un nodo por su campo `stage` (h0→sent, h12→pending, h24→returned).
      const nodeId = Object.keys(fm.nodes).find(id => fm.nodes[id].stage === val);
      if (!nodeId) return;
      const node = fm.nodes[nodeId];
      const owns = fm.owns || (node.patch ? Object.keys(node.patch) : []);
      owns.forEach(k => {
        if (Array.isArray(s[k])) s[k] = [];
        else if (s[k] && typeof s[k] === 'object') s[k] = {};
      });
      // El patch se aplica VERBATIM (con su '*'). La resolución de '*' al trip real se hace en
      // el render, que es donde existe la lista de trips (el fixture SIEMBRA los reutilizables en
      // tiempo de render, no en `s.orders`, así que aquí no se puede resolver con fiabilidad).
      if (node.patch) Object.keys(node.patch).forEach(k => {
        const v = node.patch[k];
        s[k] = Array.isArray(v) ? v.slice() : (v && typeof v === 'object' ? { ...v } : v);
      });
    });
    return s;
  };

// Flowmaps relevantes a una pantalla = aquellos con al menos un nodo en esa pantalla Y cuyo
// SUJETO existe. `needs` (declarado en el mapa) nombra ese sujeto; `have` es lo que el render
// mide del estado real: `{ esim: bool, plan: bool }`. Sin eSIM no se ofrece el ciclo de la eSIM,
// y sin suscripción no se ofrece el del plan — un eje sin sujeto no es un flujo, es un botón que
// promete un fotograma que la fuente no puede producir (regla del 09-sep). Sin `needs`, pasa.
// `screen` de un nodo admite UNA pantalla o VARIAS (array): el mismo estado se ve en más de un
// sitio —la eSIM instalada se pinta igual en Purchases y en Home— y ahí el control tiene que
// estar en las dos. No es una parada nueva: es la misma parada, vista desde otra pantalla.
HF.flowmaps.forScreen = function (screen, have) {
    const maps = (HF.config && HF.config.FLOWMAPS) || {};
    const has = have || {};
    const onScreen = n => (Array.isArray(n.screen) ? n.screen.indexOf(screen) !== -1 : n.screen === screen);
    return Object.keys(maps)
      .filter(flow => { const fm = maps[flow]; return !fm.needs || has[fm.needs] === true; })
      .filter(flow => { const fm = maps[flow]; return fm.nodes && Object.keys(fm.nodes).some(id => onScreen(fm.nodes[id])); })
      .map(flow => ({ flow, fm: maps[flow] }));
  };
