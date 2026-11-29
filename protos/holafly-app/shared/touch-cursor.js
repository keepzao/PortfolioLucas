/* Touch cursor · inside any prototype, a mouse shows a simulator-style touch dot instead of the arrow.
   Loaded by every prototype document (Holafly App, Holafly App Lab, Lab Review) right after support.js, so it works
   standalone, inside the App and Lab studios and inside every Review Hub player and thumbnail.
   Mouse only: touch screens, pens and devices without hover keep their native behaviour. Nothing shows until the
   mouse moves over the prototype, so automated captures stay clean. */
(function () {
  if (window.__hfTouchCursor) return;
  window.__hfTouchCursor = true;
  var mq = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  if (!mq || !mq.matches) return;

  var SIZE = 36;
  var css = '' +
    'html.hf-tc, html.hf-tc * { cursor: none !important; }' +
    '#hf-touch-dot { position: fixed; left: 0; top: 0; width: ' + SIZE + 'px; height: ' + SIZE + 'px; margin: ' + (-SIZE / 2) + 'px 0 0 ' + (-SIZE / 2) + 'px;' +
    ' border-radius: 50%; pointer-events: none; z-index: 2147483647; opacity: 0;' +
    ' background: rgba(120, 120, 128, .34); border: 1.5px solid rgba(255, 255, 255, .75);' +
    ' box-shadow: 0 0 0 1px rgba(0, 0, 0, .12), 0 2px 6px rgba(0, 0, 0, .18);' +
    ' transition: opacity .15s ease, scale .12s ease, background-color .12s ease; will-change: translate; }' +
    '#hf-touch-dot.on { opacity: 1; }' +
    '#hf-touch-dot.down { scale: .82; background: rgba(90, 90, 98, .5); }' +
    '@media (prefers-reduced-motion: reduce) { #hf-touch-dot { transition: none; } }';

  var dot = null;
  function ensure() {
    if (dot && dot.isConnected) return dot;
    if (!document.body) return null;
    if (!document.getElementById('hf-touch-style')) {
      var st = document.createElement('style'); st.id = 'hf-touch-style'; st.textContent = css;
      (document.head || document.documentElement).appendChild(st);
    }
    dot = document.createElement('div'); dot.id = 'hf-touch-dot'; dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    return dot;
  }
  function show(e) {
    if (e.pointerType && e.pointerType !== 'mouse') { hide(); return; }
    var d = ensure(); if (!d) return;
    document.documentElement.classList.add('hf-tc');
    d.style.translate = e.clientX + 'px ' + e.clientY + 'px';
    d.classList.add('on');
  }
  function hide() {
    document.documentElement.classList.remove('hf-tc');
    if (dot) dot.classList.remove('on', 'down');
  }

  document.addEventListener('pointermove', show, true);
  document.addEventListener('pointerdown', function (e) { show(e); if (dot && e.pointerType === 'mouse') dot.classList.add('down'); }, true);
  document.addEventListener('pointerup', function () { if (dot) dot.classList.remove('down'); }, true);
  document.addEventListener('pointercancel', function () { if (dot) dot.classList.remove('down'); }, true);
  // leaving the prototype (out of the iframe or the window) puts the normal cursor back
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) hide(); }, true);
  window.addEventListener('blur', hide);
  if (mq.addEventListener) mq.addEventListener('change', function () { if (!mq.matches) hide(); });
})();
