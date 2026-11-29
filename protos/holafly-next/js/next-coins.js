/* Holafly Next — HolaCoins.
   Data and rules from Main's Rewards screen: balance, level (Silver/Gold/Platinum, cashback 5/6/7 %),
   Level Points, Earn · Redeem · Benefits, referral (500 HolaCoins, friend gets 5 % off, personal link),
   Cashback and Refer friends as ways to earn, AirHelp and VPN benefits, history and FAQs.
   Motion: a shower of HolaCoins on arrival, a slot-machine balance, a level that lights up. All once per visit. */
(function () {
  const HR = window.HR, P = HR.App.prototype, I = (n, c) => HR.icon(n, c);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LINK = 'http://rwrd.io/d23qwxy?c', CASH = { Silver: '5%', Gold: '6%', Platinum: '7%' };

  HR.COINX = {
    en: { bal: 'Your balance', earn: 'Earn', redeem: 'Redeem', ben: 'Benefits', hist: 'View history', level: '{t} level', pts: '{a} / {b} Level Points', about: 'About levels', cash: '{p} cashback', next: '{n} Level Points to {t}',
      ref: 'Refer friends', refC: 'Earn <b>{n} HolaCoins</b>. They get <b>{p} off</b>.', copy: 'Copy link', share: 'Share', copied: 'Link copied', earnH: 'Earn HolaCoins', cashT: 'Cashback', cashC: 'On every purchase', refT: 'Refer friends', refS: '{n} HolaCoins each',
      benH: 'Benefits', histR: 'HolaCoins history', how: 'How HolaCoins work', tiers: ['Silver', 'Gold', 'Platinum'], you: 'You' },
    pt: { bal: 'Seu saldo', earn: 'Ganhar', redeem: 'Resgatar', ben: 'Benefícios', hist: 'Ver histórico', level: 'Nível {t}', pts: '{a} / {b} pontos de nível', about: 'Sobre os níveis', cash: '{p} de cashback', next: 'Faltam {n} pontos para o {t}',
      ref: 'Indique amigos', refC: 'Ganhe <b>{n} HolaCoins</b>. Eles ganham <b>{p} de desconto</b>.', copy: 'Copiar link', share: 'Compartilhar', copied: 'Link copiado', earnH: 'Ganhe HolaCoins', cashT: 'Cashback', cashC: 'Em toda compra', refT: 'Indique amigos', refS: '{n} HolaCoins por amigo',
      benH: 'Benefícios', histR: 'Histórico de HolaCoins', how: 'Como funcionam as HolaCoins', tiers: ['Silver', 'Gold', 'Platinum'], you: 'Você' },
    es: { bal: 'Tu saldo', earn: 'Ganar', redeem: 'Canjear', ben: 'Beneficios', hist: 'Ver historial', level: 'Nivel {t}', pts: '{a} / {b} puntos de nivel', about: 'Sobre los niveles', cash: '{p} de cashback', next: 'Te faltan {n} puntos para {t}',
      ref: 'Invita amigos', refC: 'Gana <b>{n} HolaCoins</b>. Ellos obtienen <b>{p} de descuento</b>.', copy: 'Copiar enlace', share: 'Compartir', copied: 'Enlace copiado', earnH: 'Gana HolaCoins', cashT: 'Cashback', cashC: 'En cada compra', refT: 'Invita amigos', refS: '{n} HolaCoins por amigo',
      benH: 'Beneficios', histR: 'Historial de HolaCoins', how: 'Cómo funcionan las HolaCoins', tiers: ['Silver', 'Gold', 'Platinum'], you: 'Tú' }
  };
  const f = (s, v) => Object.keys(v || {}).reduce((a, k) => a.split('{' + k + '}').join(v[k]), s);
  const still = app => app.o.static || app.reduced || app.o.reduced || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* a slot-machine number: one reel per digit */
  const reels = n => String(n).split('').map((d, i) => /\d/.test(d)
    ? `<span class="cx-reel" style="--d:${d};--r:${i}"><span class="cx-strip">${'0123456789'.repeat(3).split('').map(x => `<i>${x}</i>`).join('')}<i>${d}</i></span></span>`
    : `<span class="cx-sep">${esc(d)}</span>`).join('');

  P.nxCoins = function () {
    const C = this.root.querySelector('[data-screen="holacoins"] .hr-scroll'); if (!C) return;
    const L = HR.COINX[this.o.lang] || HR.COINX.en, F = HR.FIX, vm = this.vm();
    if (vm.anon) return this._nxCoinsOrig && this._nxCoinsOrig();
    const tier = F.tier || 'Silver', ti = L.tiers.indexOf(tier), pct = Math.min(100, Math.round((F.points / F.nextPoints) * 100));
    const BEN = { en: [['AirHelp', 'Flight claims', 'Up to €600'], ['VPN', 'VPN for 3 months', '€1 EUR']], pt: [['AirHelp', 'Reclamações de voo', 'Até €600'], ['VPN', 'VPN por 3 meses', '€1 EUR']], es: [['AirHelp', 'Reclamaciones de vuelos', 'Hasta 600 €'], ['VPN', 'VPN durante 3 meses', '1 € EUR']] }[this.o.lang] || [];
    C.innerHTML = `<div class="cx">
      <section class="nx-env is-coins" data-tone="coins">${this.nxStage()}<div class="cx-rain" aria-hidden="true"></div>
        <h1 class="cx-title">HolaCoins</h1>
        <p class="cx-bal">${esc(L.bal)}</p>
        <div class="cx-num" role="img" aria-label="${F.coins} HolaCoins"><span class="cx-coin" aria-hidden="true"></span><span class="cx-digits" aria-hidden="true">${reels(F.coins)}</span></div>
        <button class="cx-hist" data-act="bridge:coinsHistory">${esc(L.hist)}${I('chevron')}</button>
        <div class="nx-quick cx-acts">
          <button class="nx-q" data-cx="earn"><span class="c">${I('plus')}</span><span class="l">${esc(L.earn)}</span></button>
          <button class="nx-q" data-act="bridge:discounts"><span class="c">${I('gift')}</span><span class="l">${esc(L.redeem)}</span></button>
          <button class="nx-q" data-cx="benefits"><span class="c">${I('star')}</span><span class="l">${esc(L.ben)}</span></button>
        </div>
      </section>
      <section class="cx-sheet">
        <article class="cx-level t-${tier.toLowerCase()}">
          <div class="cx-lhead">
            <span class="cx-medal m-${tier.toLowerCase()}" aria-hidden="true"><i></i><b>H</b></span>
            <span class="cx-lt"><b>${esc(f(L.level, { t: tier }))}</b><span class="cx-cash">${esc(f(L.cash, { p: CASH[tier] }))}</span></span>
            <button class="cx-about" data-act="bridge:rewardsFaq">${esc(L.about)}${I('chevron')}</button>
          </div>
          <div class="cx-bar"><i style="--p:${Math.max(pct, 0)}%"></i></div>
          <p class="cx-pts">${esc(f(L.pts, { a: F.points, b: F.nextPoints }))}</p>
          <ol class="cx-ladder">${L.tiers.map((n, i) => `<li class="${i === ti ? 'on' : i < ti ? 'done' : ''}" style="--n:${i}"><span class="cx-medal sm m-${n.toLowerCase()}" aria-hidden="true"><i></i><b>H</b></span><b>${esc(n)}</b><small>${esc(CASH[n])}</small>${i === ti ? `<em>${esc(L.you)}</em>` : ''}</li>`).join('')}</ol>
        </article>
        <article class="cx-ref">
          <img src="main/assets/refer-friends.png" alt="">
          <h2>${esc(L.ref)}</h2>
          <p>${f(L.refC, { n: 500, p: '5%' })}</p>
          <div class="cx-link"><span>${esc(LINK)}</span><button data-cxcopy aria-label="${esc(L.copy)}">${I('copy')}</button><button data-act="referral" aria-label="${esc(L.share)}">${I('send')}</button></div>
        </article>
        <h2 class="cx-sh" id="cx-earn">${esc(L.earnH)}</h2>
        <div class="cx-earn">
          <button class="cx-tile cb" data-act="bridge:rewardsFaq"><img src="main/assets/refund.png" alt=""><b>${esc(L.cashT)}</b><span>${esc(f(L.cash, { p: CASH[tier] }))} · ${esc(L.cashC)}</span></button>
          <button class="cx-tile rf" data-act="referral"><img src="main/assets/refer-friends.png" alt=""><b>${esc(L.refT)}</b><span>${esc(f(L.refS, { n: 500 }))}</span></button>
        </div>
        <h2 class="cx-sh" id="cx-benefits">${esc(L.benH)}</h2>
        <div class="cx-ben">${BEN.map((b, i) => `<button class="cx-perk" data-act="tab:kit"><img src="main/assets/partner-${b[0] === 'AirHelp' ? 'airhelp' : 'vpn'}.png" alt=""><span><b>${esc(b[1])}</b><small>${esc(b[0])}</small></span><em>${esc(b[2])}</em></button>`).join('')}</div>
        <div class="nx-plans cx-rows"><button class="nx-row" data-act="bridge:coinsHistory"><span class="ri">${I('history')}</span><span class="tx"><b>${esc(L.histR)}</b></span>${I('chevron')}</button><button class="nx-row" data-act="bridge:rewardsFaq"><span class="ri">${I('help')}</span><span class="tx"><b>${esc(L.how)}</b></span>${I('chevron')}</button></div>
      </section>
    </div>`;
    if (!C._cx) {
      C._cx = true;
      const scr = C.closest('[data-screen]');
      C.addEventListener('scroll', () => scr.classList.toggle('kx-scrolled', C.scrollTop > 24), { passive: true });
      C.addEventListener('click', e => {
        const j = e.target.closest('[data-cx]'); if (j) { const el = C.querySelector('#cx-' + j.dataset.cx); if (el) C.scrollTo({ top: el.offsetTop - 70, behavior: still(this) ? 'auto' : 'smooth' }); return; }
        if (e.target.closest('[data-cxcopy]')) { try { navigator.clipboard && navigator.clipboard.writeText(LINK); } catch (x) { } this.toast((HR.COINX[this.o.lang] || HR.COINX.en).copied); }
      });
    }
    const root = C.querySelector('.cx');
    this.nxMesh(C.querySelector('.nx-canvas'), C);
    if (still(this)) return;
    root.classList.add('play');
    this.nxSlot(root);
    this.nxRain(root.querySelector('.cx-rain'));
  };

  /* reels spin and land one after another, with a little overshoot */
  P.nxSlot = function (root) {
    root.querySelectorAll('.cx-reel').forEach((r, i) => {
      const strip = r.querySelector('.cx-strip');
      strip.animate([{ transform: 'translateY(0em)', filter: 'blur(3px)' }, { transform: 'translateY(-27.6em)', filter: 'blur(2px)', offset: .7 }, { transform: 'translateY(-30.14em)', filter: 'blur(0)', offset: .9 }, { transform: 'translateY(-30em)', filter: 'blur(0)' }],
        { duration: 1500 + i * 450, delay: 350, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
  };

  /* a shower of HolaCoins: each falls, tumbles, bounces once on the floor of the hero and fades */
  P.nxRain = function (host) {
    if (!host) return;
    const W = host.offsetWidth || 390, H = host.offsetHeight || 420, n = 18;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'), s = 18 + Math.random() * 22, x = Math.random() * (W - s), r0 = Math.random() * 360, rot = (Math.random() < .5 ? -1 : 1) * (240 + Math.random() * 360);
      const floor = H * (.62 + Math.random() * .3), delay = Math.random() * 700, dur = 1100 + Math.random() * 700, drift = (Math.random() - .5) * 60;
      c.style.cssText = `width:${s}px;height:${s}px;left:${x}px;top:${-s - 10}px`;
      host.appendChild(c);
      const a = c.animate([
        { transform: `translate(0,0) rotate(${r0}deg) rotateY(0deg)`, opacity: 1 },
        { transform: `translate(${drift * .7}px,${floor}px) rotate(${r0 + rot * .7}deg) rotateY(540deg)`, opacity: 1, offset: .62, easing: 'cubic-bezier(.3,.6,.6,1)' },
        { transform: `translate(${drift * .85}px,${floor - 26 - s}px) rotate(${r0 + rot * .85}deg) rotateY(720deg)`, opacity: 1, offset: .8, easing: 'cubic-bezier(.4,0,1,1)' },
        { transform: `translate(${drift}px,${floor}px) rotate(${r0 + rot}deg) rotateY(900deg)`, opacity: 0 }
      ], { duration: dur, delay, easing: 'cubic-bezier(.45,0,.9,.5)', fill: 'both' });
      a.onfinish = () => c.remove();
    }
  };

  const goTab = P.goTab;
  P.goTab = function (k) { const r = goTab.apply(this, arguments); if (this.o.concept === 'next' && k === 'holacoins') this.nxCoins(); return r; };
  const renderTabs = P.renderTabs;
  P.renderTabs = function () { const r = renderTabs.apply(this, arguments); if (this.o.concept === 'next') { const C = this.root.querySelector('[data-screen="holacoins"] .hr-scroll'); this._nxCoinsOrig = null; if (!this.vm().anon && C) { const was = this.tab === 'holacoins'; if (!was) { /* render statically so the content exists before the first visit */ const o = this.o.static; this.o.static = true; this.nxCoins(); this.o.static = o; } else this.nxCoins(); } } return r; };
})();
