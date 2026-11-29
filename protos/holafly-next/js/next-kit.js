/* Holafly Next — Travel kit.
   Content comes from the user's Travel kit brief and from Main (roadmap M02/M03): Intermundial travel insurance
   (Essential plan, from €1.48 per day and traveller), AirHelp+ flight and luggage protection, Meeting Doctors'
   General medicine and Veterinary services, and the HolaCoins benefits (AirHelp claims, VPN). Prices are the
   brief's. Nothing here charges: "Add to my trip" explains where the real flow lives. */
(function () {
  const HR = window.HR, P = HR.App.prototype, I = (n, c) => HR.icon(n, c);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  HR.KITX = {
    en: {
      ey: 'Travel kit', h: 'More than data. Travel with total peace of mind.', sub: 'Protection and care you can add to any trip.',
      coins: 'Use your HolaCoins and earn new ones with every service.', rec: 'Recommended', from: 'From', add: 'Add to my trip', incl: 'What’s included',
      toast: 'Concept · the checkout for this service lives in Main (roadmap).', excl: 'Exclusive for you', services: 'Services for your trip',
      s: {
        ins: { t: 'Travel insurance', p: '€1.48', u: 'per day, per person', by: 'with Intermundial', items: ['Medical assistance up to €50,000.', 'Unlimited medical repatriation.', 'Luggage and electronic devices up to €750, theft included.', 'Personal liability protection up to €30,000.'] },
        fly: { t: 'Flight & luggage protection', p: '€9.99', u: 'per person', by: 'with AirHelp+', items: ['Claims handled for you.', 'Compensation support up to €600.', 'Delayed or lost luggage cover.', 'Fast €150 payout per lost or delayed bag.'] },
        doc: { t: 'Instant Doctor', p: '€7.99', u: 'per trip', by: '24/7 · English and Spanish', items: ['Real-time consultation with a medical professional.', 'Unlimited doctor consultations, 24/7.', 'Text, chat or video — your choice.', 'Prescriptions sent directly to your pharmacy.'] },
        vet: { t: 'Online Vet', p: '€7.99', u: 'per trip', by: 'Daily · Spanish', items: ['Real-time consultation with a veterinary professional.'] }
      },
      x: [['AirHelp', 'Flight claims', 'Up to €600', 'Compensation for flight delays and cancellations in the last 3 years.', 'main/assets/partner-airhelp.png'], ['VPN', 'VPN for 3 months', '€1', 'Browse public Wi-Fi with an encrypted connection while you travel.', 'main/assets/partner-vpn.png']]
    },
    pt: {
      ey: 'Kit de viagem', h: 'Mais que dados. Viaje com total tranquilidade.', sub: 'Proteção e cuidado para adicionar a qualquer viagem.',
      coins: 'Use seus HolaCoins e ganhe novos a cada serviço.', rec: 'Recomendado', from: 'A partir de', add: 'Adicionar à viagem', incl: 'O que está incluído',
      toast: 'Conceito · a compra deste serviço fica no Main (roadmap).', excl: 'Exclusivo para você', services: 'Serviços para a sua viagem',
      s: {
        ins: { t: 'Seguro viagem', p: '€1,48', u: 'por dia, por pessoa', by: 'com a Intermundial', items: ['Assistência médica de até €50.000.', 'Repatriação médica ilimitada.', 'Bagagem e eletrônicos até €750, roubo incluído.', 'Responsabilidade civil de até €30.000.'] },
        fly: { t: 'Proteção de voo e bagagem', p: '€9,99', u: 'por pessoa', by: 'com a AirHelp+', items: ['Cuidamos da reclamação por você.', 'Apoio para indenização de até €600.', 'Cobertura para bagagem atrasada ou perdida.', 'Pagamento rápido de €150 por mala perdida ou atrasada.'] },
        doc: { t: 'Médico na hora', p: '€7,99', u: 'por viagem', by: '24/7 · inglês e espanhol', items: ['Consulta em tempo real com um profissional de saúde.', 'Consultas ilimitadas, 24/7.', 'Texto, chat ou vídeo — você escolhe.', 'Receitas enviadas direto para a sua farmácia.'] },
        vet: { t: 'Veterinário online', p: '€7,99', u: 'por viagem', by: 'Todos os dias · espanhol', items: ['Consulta em tempo real com um profissional veterinário.'] }
      },
      x: [['AirHelp', 'Reclamações de voo', 'Até €600', 'Indenização por atrasos e cancelamentos de voos dos últimos 3 anos.', 'main/assets/partner-airhelp.png'], ['VPN', 'VPN por 3 meses', '€1', 'Navegue em Wi-Fi público com conexão criptografada durante a viagem.', 'main/assets/partner-vpn.png']]
    },
    es: {
      ey: 'Kit de viaje', h: 'Más que datos. Viaja con total tranquilidad.', sub: 'Protección y cuidado que puedes añadir a cualquier viaje.',
      coins: 'Usa tus HolaCoins y gana nuevos con cada servicio.', rec: 'Recomendado', from: 'Desde', add: 'Añadir a mi viaje', incl: 'Qué incluye',
      toast: 'Concepto · la compra de este servicio vive en Main (roadmap).', excl: 'Exclusivo para ti', services: 'Servicios para tu viaje',
      s: {
        ins: { t: 'Seguro de viaje', p: '1,48 €', u: 'por día y persona', by: 'con Intermundial', items: ['Asistencia médica de hasta 50.000 €.', 'Repatriación médica ilimitada.', 'Equipaje y dispositivos electrónicos hasta 750 €, robo incluido.', 'Responsabilidad civil de hasta 30.000 €.'] },
        fly: { t: 'Protección de vuelo y equipaje', p: '9,99 €', u: 'por persona', by: 'con AirHelp+', items: ['Gestionamos la reclamación por ti.', 'Apoyo para compensaciones de hasta 600 €.', 'Cobertura de equipaje retrasado o perdido.', 'Pago rápido de 150 € por maleta perdida o retrasada.'] },
        doc: { t: 'Médico al instante', p: '7,99 €', u: 'por viaje', by: '24/7 · inglés y español', items: ['Consulta en tiempo real con un profesional sanitario.', 'Consultas ilimitadas, 24/7.', 'Texto, chat o vídeo, como prefieras.', 'Recetas enviadas directamente a tu farmacia.'] },
        vet: { t: 'Veterinario online', p: '7,99 €', u: 'por viaje', by: 'Todos los días · español', items: ['Consulta en tiempo real con un profesional veterinario.'] }
      },
      x: [['AirHelp', 'Reclamaciones de vuelos', 'Hasta 600 €', 'Compensación por retrasos y cancelaciones de vuelos de los últimos 3 años.', 'main/assets/partner-airhelp.png'], ['VPN', 'VPN durante 3 meses', '1 €', 'Navega en wifi pública con conexión cifrada mientras viajas.', 'main/assets/partner-vpn.png']]
    }
  };

  /* service marks: drawn in the Next icon language */
  const MARK = {
    ins: '<path d="M12 3.2 5.4 5.8v5.4c0 4.3 2.8 8 6.6 9.6 3.8-1.6 6.6-5.3 6.6-9.6V5.8z"/><path d="M12 8.6v5.6M9.2 11.4h5.6"/>',
    fly: '<path d="M10.6 13.4 4.2 11l1.2-1.2 7.6.6 3.9-3.9a1.8 1.8 0 0 1 2.6 2.6l-3.9 3.9.6 7.6-1.2 1.2-2.4-6.4-3 3v2.3l-1 1-1.3-2.9-2.9-1.3 1-1h2.3z"/>',
    doc: '<path d="M6.5 3.8v4.6a4 4 0 0 0 8 0V3.8"/><path d="M5 3.8h3M13 3.8h3M10.5 12.4v2.4a4.6 4.6 0 0 0 9.2 0v-1.6"/><circle cx="19.7" cy="11.2" r="2"/>',
    vet: '<circle cx="7" cy="10" r="1.9"/><circle cx="10.4" cy="6.4" r="1.9"/><circle cx="14.6" cy="6.4" r="1.9"/><circle cx="18" cy="10" r="1.9"/><path d="M12.5 11.6c-2.6 0-5.2 3.4-5.2 5.6 0 1.6 1.4 2.4 2.8 2.4 1 0 1.6-.6 2.4-.6s1.4.6 2.4.6c1.4 0 2.8-.8 2.8-2.4 0-2.2-2.6-5.6-5.2-5.6z"/>'
  };
  const mark = (k, cls) => `<svg class="ni ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MARK[k]}</svg>`;

  P.nxKit = function () {
    const L = HR.KITX[this.o.lang] || HR.KITX.en, K = this.root.querySelector('[data-screen="kit"] .hr-scroll');
    if (!K) return;
    const svc = (k, n) => {
      const s = L.s[k], open = this._kitOpen === k;
      return `<article class="kx-card kx-${k} ${open ? 'open' : ''}" style="--n:${n}">
        <button class="kx-top" data-kx="${k}" aria-expanded="${open}" aria-controls="kx-b-${k}">
          <span class="kx-mark">${mark(k)}</span>
          <span class="kx-tt"><b>${esc(s.t)}</b><span>${esc(s.by)}</span></span>
          <span class="kx-price"><small>${k === 'ins' ? esc(L.from) : ''}</small><b>${esc(s.p)}</b><small>${esc(s.u)}</small></span>
          <span class="kx-chev">${I('chevron')}</span>
        </button>
        <div class="kx-body" id="kx-b-${k}" role="region"><div class="kx-in">
          <p class="kx-h">${esc(L.incl)}</p>
          <ul>${s.items.map((x, i) => `<li style="--i:${i}">${I('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
          <button class="hx-btn brand nx-pill kx-add" data-kadd="${k}">${I('plus')}<span>${esc(L.add)}</span></button>
        </div></div>
      </article>`;
    };
    const ins = L.s.ins;
    K.innerHTML = `<div class="kx">
      <section class="nx-env is-kit" data-tone="kit">${this.nxStage()}
        <p class="kx-ey">${esc(L.ey)}</p>
        <h1 class="kx-h1">${L.h.split(' ').map((w, i) => `<span class="w"><span style="--w:${i}">${esc(w)}</span></span>`).join(' ')}</h1>
        <p class="kx-sub">${esc(L.sub)}</p>
        <p class="kx-coins"><i class="coin" aria-hidden="true"></i><span>${esc(L.coins)}</span></p>
      </section>
      <section class="kx-sheet">
        <article class="kx-hero ${this._kitOpen === 'ins' ? 'open' : ''}">
          <div class="kx-hero-art" aria-hidden="true"><i></i><i></i><i></i>${mark('ins', 'big')}</div>
          <span class="kx-rec">${esc(L.rec)}</span>
          <h2>${esc(ins.t)}</h2><p class="kx-by">${esc(ins.by)}</p>
          <p class="kx-hprice"><small>${esc(L.from)}</small><b data-count="${esc(ins.p)}">${esc(ins.p)}</b><small>${esc(ins.u)}</small></p>
          <ul class="kx-hl">${ins.items.map((x, i) => `<li style="--i:${i}">${I('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
          <button class="hx-btn brand nx-pill kx-add" data-kadd="ins">${I('shield')}<span>${esc(L.add)}</span></button>
        </article>
        <h2 class="kx-sh">${esc(L.services)}</h2>
        <div class="kx-list">${['fly', 'doc', 'vet'].map(svc).join('')}</div>
        <h2 class="kx-sh">${esc(L.excl)}</h2>
        <div class="kx-rail">${L.x.map((x, i) => `<button class="kx-perk" style="--n:${i}" data-act="tab:holacoins"><img src="${x[4]}" alt=""><span class="tag">${esc(x[2])}</span><b>${esc(x[1])}</b><span>${esc(x[3])}</span></button>`).join('')}</div>
      </section>
    </div>`;
    if (!K._kx) {
      K._kx = true;
      const scr = K.closest('[data-screen]');
      K.addEventListener('scroll', () => scr.classList.toggle('kx-scrolled', K.scrollTop > 24), { passive: true });
      K.addEventListener('click', e => {
        const tg = e.target.closest('[data-kx]');
        if (tg) { const k = tg.dataset.kx; this._kitOpen = this._kitOpen === k ? null : k; K.querySelectorAll('.kx-card').forEach(c => { const on = c.classList.contains('kx-' + this._kitOpen); c.classList.toggle('open', on); c.querySelector('.kx-top').setAttribute('aria-expanded', String(on)); }); return; }
        const ad = e.target.closest('[data-kadd]');
        if (ad) { this.toast ? this.toast((HR.KITX[this.o.lang] || HR.KITX.en).toast) : null; }
      });
    }
    const still = this.o.static || this.reduced || this.o.reduced;
    const kit = K.querySelector('.kx');
    if (!still) { kit.classList.remove('play'); void kit.offsetWidth; kit.classList.add('play'); }
    this.nxMesh(K.querySelector('.nx-canvas'), K);
  };

  const orig = P.renderKit;
  P.renderKit = function (vm) { if (this.o.concept === 'next') return this.nxKit(vm); return orig.call(this, vm); };
  /* replay the kit's entrance each time the tab is opened */
  const goTab = P.goTab;
  P.goTab = function (k, instant) { const r = goTab.apply(this, arguments); if (this.o.concept === 'next' && k === 'kit') this.nxKit(); return r; };
})();
