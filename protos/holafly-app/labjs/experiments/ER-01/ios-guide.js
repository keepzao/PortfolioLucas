// ER-01 · iPhone activation guide (01-nov). Mini playback of the real iOS Settings path:
// Settings › Cellular › Cellular Data › Holafly · Cellular › Holafly › Data Roaming. Plain custom element,
// loaded only by the Lab. Attributes: mode="pre" (before travel: "do this when you land") | "arrival"; model="iPhone 15 Pro";
// variant="hero" (05-nov): the guide IS the screen's hero, a large iPhone over Holafly's world-map gradient, no card around it.
(function () {
  if (window.customElements.get('er-ios-guide')) return;
  const SF = '-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif';
  const MS = "font-family:'Material Symbols Rounded';font-weight:normal;font-style:normal;line-height:1;letter-spacing:normal;text-transform:none;white-space:nowrap;direction:ltr;-webkit-font-smoothing:antialiased;";
  const BLUE = '#007AFF', GREEN = '#34C759', SEP = '#E5E5EA', BG = '#F2F2F7', GRAY = '#8E8E93';
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const ic = (n, sz, col, fill) => `<span style="${MS}font-size:${sz}px;color:${col};font-variation-settings:'FILL' ${fill ? 1 : 0},'wght' 500,'GRAD' 0,'opsz' 24">${n}</span>`;
  const tile = (bg, n) => `<span style="width:27px;height:27px;border-radius:7px;background:${bg};display:flex;align-items:center;justify-content:center;flex-shrink:0">${ic(n, 17, '#fff', 1)}</span>`;
  const sw = (on, k) => `<span ${k ? 'data-k="' + k + '"' : ''} data-sw="${k || ''}" style="position:relative;display:block;width:46px;height:28px;border-radius:999px;background:${on ? GREEN : '#E9E9EA'};transition:background .3s ease;flex-shrink:0"><span style="position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:999px;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.16);transition:transform .3s ${EASE};transform:translateX(${on ? 18 : 0}px)"></span></span>`;
  const chev = ic('chevron_right', 20, '#C4C4C7');
  const row = (o, last) => `<div ${o.k ? 'data-k="' + o.k + '"' : ''} style="display:flex;align-items:center;gap:11px;min-height:42px;padding:0 0 0 ${o.icon ? 12 : 15}px;background:#fff;transition:background .2s ease">${o.icon || ''}<span style="flex:1;min-width:0;align-self:stretch;display:flex;align-items:center;gap:6px;padding-right:12px;${last ? '' : 'border-bottom:.5px solid ' + SEP}"><span style="flex:1;min-width:0;font-size:15px;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${o.label}</span>${o.value != null ? `<span ${o.vk ? 'data-v="' + o.vk + '"' : ''} style="font-size:15px;color:${GRAY};white-space:nowrap;transition:color .25s ease">${o.value}</span>` : ''}${o.right || ''}${o.chev ? chev : ''}</span></div>`;
  const group = (rows, head, foot) => `<div style="margin:0 12px 16px">${head ? `<div style="font-size:12px;color:${GRAY};text-transform:uppercase;letter-spacing:.1px;padding:0 15px 6px">${head}</div>` : ''}<div style="border-radius:11px;overflow:hidden;background:#fff">${rows.map((r, i) => row(r, i === rows.length - 1)).join('')}</div>${foot ? `<div style="font-size:12px;line-height:1.35;color:${GRAY};padding:6px 15px 0">${foot}</div>` : ''}</div>`;
  const bars = (lit) => `<span style="display:flex;align-items:flex-end;gap:1.5px;height:11px">${[4, 6, 8, 11].map((h, i) => `<span data-bar="${i}" style="display:block;width:3px;height:${h}px;border-radius:1px;background:#000;opacity:${lit ? 1 : (i ? .22 : 1)};transition:opacity .25s ease ${i * 0.12}s"></span>`).join('')}</span>`;
  const status = (carrier) => `<div style="height:34px;display:flex;align-items:center;justify-content:space-between;padding:4px 22px 0 26px;font-size:14px;font-weight:600;letter-spacing:-.2px"><span>9:41</span><span style="display:flex;align-items:center;gap:5px">${carrier ? `<span data-carrier style="font-size:12px;font-weight:600">${carrier}</span>` : ''}${bars(!!carrier)}<span style="position:relative;display:block;width:23px;height:11px;border-radius:3.5px;border:1px solid rgba(0,0,0,.38);margin-left:3px"><span style="position:absolute;inset:1.5px;right:5px;border-radius:2px;background:#000"></span></span></span></div>`;
  const nav = (back, title) => `<div style="height:42px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 8px"><span style="display:flex;align-items:center;color:${BLUE};font-size:16px;letter-spacing:-.2px">${ic('chevron_left', 26, BLUE)}<span style="margin-left:-3px">${back}</span></span><span style="font-size:16px;font-weight:600;letter-spacing:-.2px">${title}</span><span></span></div>`;

  class ErIosGuide extends HTMLElement {
    static get observedAttributes() { return ['mode', 'model', 'dest', 'platform']; }
    // 13-nov (FA-01 reuse): dest = destination named in the last step (default Brazil, Get Ready's fixture);
    // platform='android' relabels the same path for Android (Settings > Network & internet > SIMs) with a Material skin.
    get dest() { return this.getAttribute('dest') || 'Brazil'; }
    get android() { return this.getAttribute('platform') === 'android'; }
    skin(html, scr) {
      if (!this.android) return html;
      const root = scr === 'root' || scr === 'done';
      return html.split('Cellular Data').join('Mobile data').split('Cellular').join(root ? 'Network & internet' : 'SIMs').split('Airplane Mode').join('Airplane mode').split('Personal Hotspot').join('Hotspot & tethering').split('Default Voice Line').join('Calls preference').split('Turn On This Line').join('Use SIM').split('Network Selection').join('Preferred network type').split('Data Roaming').join('Roaming').split('#007AFF').join('#0B57D0').split('#34C759').join('#0B57D0').split('#F2F2F7').join('#F8FAFD');
    }
    get mode() { return this.getAttribute('mode') === 'arrival' ? 'arrival' : 'pre'; }
    steps() {
      const arr = this.mode === 'arrival'; const A = this.android; const D = this.dest;
      if (A) return [
        { scr: 'root', depth: 0, tap: 'cellular', t: 'Open Settings', d: 'Tap Network & internet. Names can vary by phone maker.' },
        { scr: 'cell', depth: 1, tap: 'cdata', t: 'Open SIMs, then Mobile data', d: 'This decides which SIM carries your data.' },
        { scr: 'cdata', depth: 2, tap: 'holafly', act: 'line', t: 'Choose Holafly', d: 'Your Holafly eSIM now carries your data.' },
        { scr: 'cell', depth: 1, tap: 'simHolafly', t: 'Open your Holafly SIM', d: 'Under SIMs, tap Holafly.' },
        { scr: 'line', depth: 2, tap: 'roam', act: 'roam', t: 'Turn on Roaming', d: 'Included in your plan. No roaming charges from Holafly.' },
        arr ? { scr: 'done', depth: 0, t: "You're connected", d: 'Your plan starts now, in ' + D + '.' }
            : { scr: 'done', depth: 0, t: 'Do this when you land', d: 'Not before. Your plan starts the moment you switch on in ' + D + '.' },
      ];
      return [
        { scr: 'root', depth: 0, tap: 'cellular', t: 'Open Settings', d: 'Tap Cellular.' },
        { scr: 'cell', depth: 1, tap: 'cdata', t: 'Tap Cellular Data', d: 'This decides which line carries your data.' },
        { scr: 'cdata', depth: 2, tap: 'holafly', act: 'line', t: 'Choose Holafly', d: 'Your Holafly eSIM now carries your data.' },
        { scr: 'cell', depth: 1, tap: 'simHolafly', t: 'Open your Holafly line', d: 'Under SIMs, tap Holafly.' },
        { scr: 'line', depth: 2, tap: 'roam', act: 'roam', t: 'Turn on Data Roaming', d: 'Included in your plan. No roaming charges from Holafly.' },
        arr ? { scr: 'done', depth: 0, t: "You're connected", d: 'Your plan starts now, in ' + D + '.' }
            : { scr: 'done', depth: 0, t: 'Do this when you land', d: 'Not before. Your plan starts the moment you switch on in ' + D + '.' },
      ];
    }
    connectedCallback() {
      if (!this._built) this.build();
      this.cycles = 0;
      this.play(0, 'none');
      this.still();
    }
    // 04-nov: capture mode (embed=1 without motion=on) holds the first step, so parity captures are deterministic.
    still() { if (this.closest('[data-embed="1"]:not([data-motion="on"])')) this.stop(); }
    disconnectedCallback() { this.stop(); }
    attributeChangedCallback() { if (this._built) { this.querySelector('[data-model]').textContent = 'On your ' + (this.getAttribute('model') || 'iPhone'); this.play(this.i || 0, 'fade'); this.still(); } }
    stop() { (this._t || []).forEach(clearTimeout); this._t = []; }
    at(ms, fn) { this._t.push(setTimeout(fn, ms)); }
    build() {
      this._built = true; this._t = [];
      this.style.display = 'block';
      this.innerHTML = this.getAttribute('variant') === 'hero' ? this.heroHtml() : `
        <div style="border-radius:20px;background:var(--bg-secondary,#F8F8FB);padding:14px 14px 16px;display:flex;flex-direction:column;gap:12px;font-family:var(--font-sans)">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px">
              <span style="font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--color-magenta-500,#E6485C)">iPhone activation guide</span>
              <span data-model style="font-size:var(--text-caption-mobile,12px);color:var(--text-secondary,#5B5F66)">On your ${this.getAttribute('model') || 'iPhone'}</span>
            </span>
            <button data-replay type="button" aria-label="Replay guide" style="height:36px;padding:0 12px 0 10px;border-radius:999px;border:1px solid var(--border-subtle,#E4E6EA);background:var(--bg-primary,#fff);display:flex;align-items:center;gap:4px;cursor:pointer;font-family:var(--font-sans);font-size:12px;font-weight:600;color:var(--text-primary,#292B2E)">${ic('replay', 18, 'currentColor')}Replay</button>
          </div>
          <div style="display:flex;justify-content:center">
            <div data-stage style="position:relative;width:100%;max-width:292px;height:352px;border-radius:34px;border:7px solid #fff;box-shadow:0 0 0 1px var(--border-subtle,#E4E6EA),0 8px 24px rgba(41,43,46,.10);overflow:hidden;background:${BG};font-family:${SF};color:#000;-webkit-font-smoothing:antialiased">
              <span data-finger style="position:absolute;z-index:20;left:0;top:0;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:999px;background:rgba(41,43,46,.20);border:2px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(41,43,46,.25);opacity:0;pointer-events:none"></span>
            </div>
          </div>
          <div data-prog style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:0 2px"></div>
          <div data-cap style="display:flex;flex-direction:column;gap:2px;min-height:52px;padding:0 2px">
            <span data-cap-n style="font-size:11px;font-weight:700;color:var(--text-secondary,#5B5F66)"></span>
            <span data-cap-t style="font-size:var(--text-subhead-mobile,15px);font-weight:700;color:var(--text-primary,#292B2E)"></span>
            <span data-cap-d style="font-size:var(--text-caption-mobile,12px);line-height:1.45;color:var(--text-secondary,#5B5F66);text-wrap:pretty"></span>
          </div>
        </div>`;
      this.stage = this.querySelector('[data-stage]');
      this.finger = this.querySelector('[data-finger]');
      const prog = this.querySelector('[data-prog]');
      for (let i = 0; i < 5; i++) {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-label', 'Step ' + (i + 1));
        b.style.cssText = 'height:16px;padding:6px 0;border:none;background:none;cursor:pointer;display:block';
        b.innerHTML = '<span style="display:block;height:4px;border-radius:999px;background:var(--border-subtle,#E4E6EA);overflow:hidden"><span data-fill style="display:block;height:100%;width:0;border-radius:999px;background:var(--color-magenta-500,#E6485C)"></span></span>';
        b.addEventListener('click', () => { this.cycles = 0; this.play(i, 'fade'); });
        prog.appendChild(b);
      }
      this.fills = [...prog.querySelectorAll('[data-fill]')];
      this.querySelector('[data-replay]').addEventListener('click', () => { this.cycles = 0; this.play(0, 'fade'); });
    }
    // 05-nov · hero presentation: same Settings simulation, larger, in a dark iPhone frame with the Dynamic Island,
    // over the explorer gradient + world map the real destination screens use. Progress and caption sit under the phone.
    heroHtml() {
      return `
        <div class="er-gh" style="font-family:var(--font-sans)">
          <div class="er-gh__top">
            <span data-model class="er-gh__model">On your ${this.getAttribute('model') || 'iPhone'}</span>
            <button data-replay type="button" aria-label="Replay guide" class="er-gh__replay">${ic('replay', 20, 'currentColor')}</button>
          </div>
          <div class="er-gh__crop">
            <div class="er-gh__device">
              <div data-stage style="position:relative;width:100%;height:100%;border-radius:38px;overflow:hidden;background:${BG};font-family:${SF};color:#000;-webkit-font-smoothing:antialiased">
                <span aria-hidden="true" style="position:absolute;z-index:25;top:9px;left:50%;width:78px;height:23px;margin-left:-39px;border-radius:999px;background:#0b0b0d"></span>
                <span data-finger style="position:absolute;z-index:20;left:0;top:0;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:999px;background:rgba(41,43,46,.20);border:2px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(41,43,46,.25);opacity:0;pointer-events:none"></span>
              </div>
            </div>
          </div>
          <div class="er-gh__sheet">
            <div data-prog style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;width:100%;max-width:200px"></div>
            <div data-cap aria-live="polite" style="display:flex;flex-direction:column;align-items:center;gap:2px;min-height:44px;text-align:center">
              <span data-cap-n style="font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--color-magenta-500,#E6485C)"></span>
              <span data-cap-t style="font-size:var(--text-callout-mobile,16px);font-weight:700;color:var(--text-primary,#292B2E)"></span>
              <span data-cap-d style="font-size:var(--text-caption-mobile,12px);line-height:1.4;color:var(--text-secondary,#5B5F66);text-wrap:pretty;max-width:290px"></span>
            </div>
          </div>
        </div>`;
    }
    render(scr) { return this.skin(this.renderIos(scr), scr); }
    renderIos(scr) {
      const st = this.st; const arr = this.mode === 'arrival';
      const wrap = inner => `<div data-scr="${scr}" style="position:absolute;inset:0;background:${BG};overflow:hidden">${inner}</div>`;
      if (scr === 'root' || scr === 'done') {
        const carrier = scr === 'done' ? (arr ? 'Holafly 5G' : '') : '';
        return wrap(status(carrier) +
          `<div style="font-size:30px;font-weight:700;letter-spacing:.2px;padding:4px 16px 8px">Settings</div>
           <div style="margin:0 12px 14px;height:34px;border-radius:10px;background:#E3E3E8;display:flex;align-items:center;gap:5px;padding:0 8px;color:${GRAY};font-size:15px">${ic('search', 18, GRAY)}Search</div>` +
          group([
            { icon: tile('#FF9500', 'flight'), label: 'Airplane Mode', right: sw(false) },
            { icon: tile(BLUE, 'wifi'), label: 'Wi-Fi', value: 'Not Connected', chev: true },
            { icon: tile(BLUE, 'bluetooth'), label: 'Bluetooth', value: 'On', chev: true },
            { icon: tile(GREEN, 'signal_cellular_alt'), label: 'Cellular', k: 'cellular', chev: true },
            { icon: tile(GREEN, 'link'), label: 'Personal Hotspot', value: 'Off', chev: true },
          ]) +
          (scr === 'done' ? `<div data-done style="position:absolute;left:10px;right:10px;bottom:12px;display:flex;align-items:center;gap:10px;padding:12px;border-radius:18px;background:#fff;box-shadow:0 8px 24px rgba(41,43,46,.16);font-family:var(--font-sans)">
              <span style="width:34px;height:34px;border-radius:10px;background:${arr ? 'var(--color-green-100,#e2f6ec)' : 'var(--color-magenta-100,#FDEDF0)'};display:flex;align-items:center;justify-content:center;flex-shrink:0">${ic(arr ? 'check_circle' : 'flight_land', 20, arr ? 'var(--color-green-500,#1a9c66)' : 'var(--color-magenta-500,#E6485C)', 1)}</span>
              <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="font-size:13px;font-weight:700;color:var(--text-primary,#292B2E)">${arr ? 'Connected with Holafly' : 'Two taps, on arrival'}</span><span style="font-size:11.5px;line-height:1.35;color:var(--text-secondary,#5B5F66)">${arr ? 'Data is flowing through your eSIM.' : 'Holafly reminds you when you land.'}</span></span></div>` : ''));
      }
      if (scr === 'cell') {
        return wrap(status('') + nav('Settings', 'Cellular') +
          group([
            { label: 'Cellular Data', value: st.line, vk: 'line', k: 'cdata', chev: true },
            { label: 'Default Voice Line', value: 'Primary', chev: true },
          ]) +
          group([
            { label: 'Primary', value: 'On', chev: true },
            { label: 'Holafly', value: 'On', k: 'simHolafly', chev: true },
          ], 'SIMs', 'Holafly · eSIM installed'));
      }
      if (scr === 'cdata') {
        const chk = (n, on) => `<span data-chk="${n}" style="opacity:${on ? 1 : 0};transition:opacity .2s ease, transform .3s ${EASE};transform:scale(${on ? 1 : .6})">${ic('check', 22, BLUE)}</span>`;
        return wrap(status('') + nav('Cellular', 'Cellular Data') +
          group([
            { label: 'Primary', right: chk('Primary', st.line === 'Primary') },
            { label: 'Holafly', k: 'holafly', right: chk('Holafly', st.line === 'Holafly') },
          ], '', 'Your phone uses this line for mobile data.') +
          group([{ label: 'Allow Data Switching', right: sw(false) }]));
      }
      if (scr === 'line') {
        return wrap(status('') + nav('Cellular', 'Holafly') +
          group([{ label: 'Turn On This Line', right: sw(true) }]) +
          group([
            { label: 'Network Selection', value: 'Automatic', chev: true },
            { label: 'Data Roaming', right: sw(st.roam, 'roam') },
          ], '', 'Holafly works abroad through roaming. It is included in your plan.'));
      }
      return wrap('');
    }
    show(scr, how) {
      const box = document.createElement('div'); box.innerHTML = this.render(scr);
      const n = box.firstElementChild; const old = this.cur;
      if (how === 'pop' && old) this.stage.insertBefore(n, old); else this.stage.insertBefore(n, this.finger);
      this.cur = n;
      if (!old) return;
      const kill = () => { if (old.parentNode) old.remove(); };
      if (how === 'push') {
        n.style.boxShadow = '-10px 0 24px rgba(0,0,0,.08)';
        n.animate([{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: 440, easing: EASE });
        old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-28%)', opacity: .7 }], { duration: 440, easing: EASE, fill: 'forwards' }).onfinish = kill;
      } else if (how === 'pop') {
        old.style.boxShadow = '-10px 0 24px rgba(0,0,0,.08)';
        n.animate([{ transform: 'translateX(-28%)', opacity: .7 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: EASE });
        old.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 420, easing: EASE, fill: 'forwards' }).onfinish = kill;
      } else if (how === 'fade') {
        n.animate([{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
        old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = kill;
      } else kill();
    }
    caption(i, s) {
      const cap = this.querySelector('[data-cap]');
      this.querySelector('[data-cap-n]').textContent = s.scr === 'done' ? (this.mode === 'arrival' ? 'Done' : 'Landing day') : 'Step ' + (i + 1) + ' of 5';
      this.querySelector('[data-cap-t]').textContent = s.t;
      this.querySelector('[data-cap-d]').textContent = s.d;
      cap.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
    }
    progress(i, dur) {
      this.fills.forEach((f, k) => {
        f.getAnimations().forEach(a => a.cancel());
        f.style.width = k < i ? '100%' : '0';
        if (k === i && dur) f.animate([{ width: '0%' }, { width: '100%' }], { duration: dur, easing: 'linear', fill: 'forwards' });
      });
    }
    tapAt(k) {
      const el = this.cur && this.cur.querySelector('[data-k="' + k + '"]');
      if (!el) return null;
      const isSw = el.hasAttribute('data-sw');
      const x = el.offsetLeft + (isSw ? el.offsetWidth / 2 : Math.min(el.offsetWidth * 0.42, 120));
      const y = el.offsetTop + el.offsetHeight / 2;
      const f = this.finger; f.getAnimations().forEach(a => a.cancel());
      f.style.left = x + 'px'; f.style.top = y + 'px';
      f.animate([{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, easing: EASE, fill: 'forwards' });
      return el;
    }
    press(el) {
      const f = this.finger;
      f.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(.78)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, easing: 'ease-out', fill: 'forwards' });
      const rowEl = el.hasAttribute('data-sw') ? null : el;
      if (rowEl) { rowEl.style.background = '#D1D1D6'; this.at(300, () => { rowEl.style.background = '#fff'; }); }
    }
    lift() { this.finger.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); }
    act(a) {
      if (a === 'line') {
        this.st.line = 'Holafly';
        const p = this.cur.querySelector('[data-chk="Primary"]'), h = this.cur.querySelector('[data-chk="Holafly"]');
        if (p) { p.style.opacity = 0; p.style.transform = 'scale(.6)'; }
        if (h) { h.style.opacity = 1; h.style.transform = 'scale(1)'; }
      }
      if (a === 'roam') {
        this.st.roam = true;
        const s = this.cur.querySelector('[data-sw="roam"]');
        if (s) { s.style.background = this.android ? '#0B57D0' : GREEN; s.firstElementChild.style.transform = 'translateX(18px)'; }
      }
    }
    play(i, how) {
      this.stop();
      const S = this.steps(); const s = S[i];
      const prev = this.i != null && this.cur ? S[this.i] : null;
      this.st = { line: i > 2 ? 'Holafly' : 'Primary', roam: i > 4 };
      if (!how) how = !prev ? 'none' : (prev.scr === 'done' || s.scr === 'done') ? 'fade' : s.depth > prev.depth ? 'push' : s.depth < prev.depth ? 'pop' : 'fade';
      this.i = i;
      this.finger.getAnimations().forEach(a => a.cancel()); this.finger.style.opacity = 0;
      this.show(s.scr, how);
      this.caption(i, s);
      if (s.scr === 'done') {
        this.progress(5, 0);
        const card = this.cur.querySelector('[data-done]');
        if (card) card.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 260, easing: EASE, fill: 'backwards' });
        this.cycles = (this.cycles || 0) + 1;
        if (this.cycles < 3) this.at(3800, () => this.play(0, 'fade'));
        return;
      }
      const dur = s.act ? 2500 : 2200;
      this.progress(i, dur);
      let el = null;
      this.at(620, () => { el = this.tapAt(s.tap); });
      this.at(1180, () => { if (el) this.press(el); });
      this.at(1400, () => { if (s.act) this.act(s.act); });
      this.at(s.act ? 2100 : 1700, () => this.lift());
      this.at(dur, () => this.play(i + 1));
    }
  }
  window.customElements.define('er-ios-guide', ErIosGuide);
})();
