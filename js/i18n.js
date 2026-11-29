/* Multilanguage · EN (default) · PT · ES
   Runs before every other script, so the animations (split letters, WebGL headline…) are built on the translated text.
   Blocks = elements whose content is only text + inline formatting; the English HTML of each block is its key.
   Text created later by scripts is translated as it appears (MutationObserver).
   Switching language saves the choice and reloads the page. */
(() => {
  const LANGS = ['en', 'pt', 'es'];
  const qs = new URLSearchParams(location.search).get('lang');
  let lang = 'en';
  try { lang = localStorage.getItem('lr-lang') || 'en'; } catch (e) {}
  if (LANGS.includes(qs)) { lang = qs; try { localStorage.setItem('lr-lang', lang); } catch (e) {} }
  if (!LANGS.includes(lang)) lang = 'en';
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;

  const INLINE = new Set(['EM', 'STRONG', 'B', 'I', 'BR', 'SMALL', 'U']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'CANVAS', 'VIDEO', 'NOSCRIPT', 'TEXTAREA', 'INPUT']);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const dict = (window.I18N_DICT || {})[lang] || {};
  const isBlock = el => el.childNodes.length && [...el.children].every(c => INLINE.has(c.tagName)) && /[A-Za-zÀ-ÿ]/.test(el.textContent);
  const keys = new Set();

  const translate = root => {
    if (!root || root.nodeType !== 1 || SKIP.has(root.tagName) || root.closest('[data-no-i18n]')) return;
    if (isBlock(root)) {
      const key = norm(root.innerHTML); keys.add(key);
      if (lang !== 'en' && dict[key]) root.innerHTML = dict[key];
      return;
    }
    // text sitting directly next to other elements (e.g. "Card number" + <span>)
    root.childNodes.forEach(n => {
      if (n.nodeType === 3 && /[A-Za-zÀ-ÿ]/.test(n.textContent)) {
        const key = norm(n.textContent); keys.add(key);
        if (lang !== 'en' && dict[key]) n.textContent = n.textContent.replace(n.textContent.trim(), dict[key]);
      }
    });
    ['alt', 'aria-label', 'title'].forEach(a => { const v = root.getAttribute && root.getAttribute(a); if (v && /[A-Za-z]/.test(v)) { keys.add(norm(v)); if (lang !== 'en' && dict[norm(v)]) root.setAttribute(a, dict[norm(v)]); } });
    [...root.children].forEach(translate);
  };
  translate(document.body);
  document.querySelectorAll('svg textPath, svg text[data-i18n]').forEach(t => { const k = norm(t.textContent); keys.add(k); if (lang !== 'en' && dict[k]) t.textContent = dict[k] + ' '; });
  if (document.title) { const k = norm(document.title); keys.add(k); if (lang !== 'en' && dict[k]) document.title = dict[k]; }

  // text that scripts add later (captions, demos, chapters…)
  if (lang !== 'en') new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType === 1) translate(n);
    else if (n.nodeType === 3 && n.parentElement && dict[norm(n.textContent)]) n.textContent = dict[norm(n.textContent)];
  }))).observe(document.body, { childList: true, subtree: true });

  // switcher in the top bar
  const nav = document.querySelector('.bar nav');
  if (nav) {
    const sw = document.createElement('span'); sw.className = 'lang keep'; sw.setAttribute('data-no-i18n', '');
    sw.innerHTML = LANGS.map(l => `<button type="button" data-l="${l}"${l === lang ? ' class="on" aria-current="true"' : ''}>${l.toUpperCase()}</button>`).join('');
    sw.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.dataset.l === lang) return;
      try { localStorage.setItem('lr-lang', b.dataset.l); } catch (err) {}
      const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.toString();
    });
    nav.appendChild(sw);
  }
  // links to the other pages keep the language
  window.I18N = { lang, keys: () => [...keys] };
})();
