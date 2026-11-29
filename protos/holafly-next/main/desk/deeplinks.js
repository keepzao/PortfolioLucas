// prototype/deeplinks.js — lectura de la query (protocolo v1.1; query > hash).
window.HF = window.HF || {};
HF.deeplinks = HF.deeplinks || {};
// ============================================================
//  ENTRADA POR URL (protocolo v1.1, regla 4 del canon-roadmap)
//  ?screen=<clave de PAGES>  ?estado=<clave de SCENARIOS[screen]>
//  ?version=<id estable de VERSIONS: prod, M01… · también acepta índice>
//  ?dest=<nombre de destino>  &embed=1
//  embed=1 oculta el controlador: NO es UI de la app.
//  ?user=anon|new|active  → tipo de usuario con el que se entra (igual que el launcher)
//  ?controller=1  → muestra la barra de comparación A|B (herramienta de diseño).
//  Cualquier ?screen= o &embed=1 SALTA el launcher: el deep link entra directo.
// ============================================================
// La query es el contrato (protocolo v1.1). El hash es un fallback con el MISMO
// contrato para documentos servidos sin query (un standalone empaquetado sirve la
// página desde un blob y la query no viaja; el hash sí): #screen=…&embed=1.
// Solo se lee si la query está vacía; una query presente siempre gana.
HF.deeplinks.Q = (() => { try {
    const s = window.location.search;
    if (s && s.length > 1) return new URLSearchParams(s);
    const h = window.location.hash || '';
    const qi = h.indexOf('?');
    const body = qi >= 0 ? h.slice(qi + 1) : (h.indexOf('=') >= 0 ? h.slice(1) : '');
    return new URLSearchParams(body);
  } catch (e) { return new URLSearchParams(''); } })();
