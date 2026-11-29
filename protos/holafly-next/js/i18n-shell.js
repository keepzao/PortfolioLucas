/* Holafly Reimagined — review environment copy (EN primary, PT-BR, ES). */
window.HR = window.HR || {};
HR.SHELL = {};
HR.SHELL.en = {
  title: 'Holafly Reimagined', tag: 'Concept exploration · not an approved product decision',
  nav: { overview: 'Overview', compare: 'Before & After', explore: 'Explorations', final: 'Final experience', components: 'Components', states: 'States', rationale: 'Rationale' },
  ov: {
    kicker: 'Next-generation Home, Top Bar and Tab Bar',
    h: 'Your connection, understood in one glance.',
    p: 'A conceptual redesign of the Holafly app built on the Main app as source of truth: same products, same rules, same data — a new expression for the moment that matters most, being connected abroad.',
    try: 'Live prototype · tap the eSIM, scroll, switch tabs',
    facts: [['15', 'Home states, all from Production scenarios'], ['3 + 1', 'creative directions and the consolidated proposal'], ['0', 'capabilities removed from the Home']],
    obsH: 'What the current Home makes hard', obsP: 'Observed in the Main app (Production), state by state. Screenshots are the real build.',
    qH: 'Five questions the Home must answer', qP: 'The new hierarchy follows the traveller\'s questions, not the component list.',
    prH: 'Principles', realH: 'What is real and what is demo',
    real: 'Real: every state, product, rule, action and string comes from the Main app (config/scenarios.js, Production). The Before device is the Main app itself. Fictional: the fixture user (Lucas, flagged fictional in Main\'s data). Concept: the offline Home and all visual/motion decisions. No usability or conversion gains are claimed — they are hypotheses.'
  },
  problems: [
    ['Two status signals compete', 'The card shows "eSIM · Installed" and an "In use" pill: two indicators, two vocabularies, one question.', 'p-status'],
    ['Days read like a data meter', 'Trips have unlimited data, yet the bar turns red at 4 of 5 days, and Always On reads "10% of 1GB · Unlimited data".', 'p-bar'],
    ['The header costs space and says little', 'About 150 px of pink wash holds a greeting and two buttons; a hairline separates it from the content.', 'p-header'],
    ['Everything weighs the same', 'Search, promo carousel and the short-trip grid share one card style; the help link stays even when the eSIM is in use.', 'p-weight'],
    ['Navigation is generic', 'A flat bar with 11 px labels; the selected tab is signalled by colour only.', 'p-tab'],
    ['Offline blocks everything', 'Without connection, a full-screen error — even though it says installed eSIMs can still be seen.', 'p-offline']
  ],
  questions: [
    ['Is my internet working?', 'Context chip + orb status: icon and word, never colour alone.'],
    ['What is my plan?', 'Hero title and the one metric that is really limited: Day 3 of 5 · Unlimited · 10% of 25 GB.'],
    ['Do I need to do anything?', 'One primary action chosen by the state: Install · Activate phone number · Renew · Upgrade · Add more data.'],
    ['How do I manage my connection?', 'Up to four contextual quick actions and an eSIM sheet that opens from the hero.'],
    ['What else can Holafly do?', 'Discover (search, short trips, monthly plans) and Included with Holafly, below the fold.']
  ],
  principles: [
    ['Status first', 'Answer "is it working?" before anything else, in one glance.'],
    ['One action, chosen by the state', 'Main\'s rules decide it; green when it charges, magenta when it does not.'],
    ['Measure only what is limited', 'Days for trips, data for Light and Always On, nothing for Unlimited.'],
    ['Brand as a field, not a frame', 'The header stops being a component placed on top of the screen.'],
    ['Motion explains change', 'Springs that settle, shared elements, no decoration; reduced motion keeps every state.'],
    ['Nothing lost', 'Every capability of today\'s Home has a place — or an explicit new home.']
  ],
  cmp: {
    h: 'Before & After', p: 'Left: the Main app (Production), running for real. Right: Holafly Reimagined. Both devices are interactive.',
    state: 'User state', view: 'Focus', full: 'Full interface', sync: 'Sync scroll', notes: 'Annotations', rm: 'Reduced motion',
    before: 'Before · Main (Production)', after: 'After · Holafly Reimagined', reset: 'Reset both',
    concept: 'Concept state: the current app shows its system error screen for this case.'
  },
  regions: { top: 'Top Bar', hero: 'eSIM card / Connection Hero', cta: 'Primary action', quick: 'Quick actions', dest: 'Destination discovery', benefits: 'Benefits', tabbar: 'Tab Bar' },
  notes: {
    top: ['Pink wash, greeting and two buttons; no status.', 'Brand field with greeting, live status chip and the same two actions; collapses into a compact bar that keeps the status.'],
    hero: ['Two status signals and a coloured bar.', 'One status (icon + word), the metric that is really limited and the orb; tap to open details.'],
    cta: ['Correct rules, but the button competes with tags and links.', 'Same rule and colours; it is the only filled button on the card.'],
    quick: ['Not available; actions are spread across screens.', 'Up to four, chosen by the state (e.g. Install · Install tips · Support · My eSIM).'],
    dest: ['Search field with the same weight as content.', 'Search that morphs into the search screen, destination chips and the two monthly plans.'],
    benefits: ['One-banner carousel with dots.', 'Bento: Refer friends, HolaCoins balance, Always On (Free).'],
    tabbar: ['Flat bar, colour-only selection, 11 px labels.', 'Floating bar, sliding selection with icon fill + colour + weight, 12 px labels, never covers content.']
  },
  ex: {
    h: 'Three creative directions', p: 'Three different answers to the same brief, built on the same engine and the same states. Then the consolidation.',
    all: 'Side by side', idea: 'Idea', from: 'Inspired by', what: 'What changes', plus: 'Strengths', minus: 'Risks', dev: 'Departs from Volare',
    c: {
      fluid: { name: 'A · Holafly Fluid', idea: 'The brand field carries the hero.', from: 'Nubank, Apple', what: 'A magenta field holds a 148 px orb, a 40 px status, the action in white and circular quick actions; content rises on a rounded sheet.', plus: 'Strongest brand moment; status impossible to miss; very little chrome.', minus: 'First screen is all status — discovery starts below the fold; large colour area may tire; white CTA on magenta is not a Volare button.', dev: 'Brand field as background; white button variant.' },
      modular: { name: 'B · Holafly Modular', idea: 'A board of widgets.', from: 'Revolut', what: 'Compact header with avatar, a hero widget plus two contextual 1×1 widgets (renewal, phone, HolaCoins), square action tiles, a flag grid and a dock whose selected tab expands its label.', plus: 'Densest and most scannable; easy to extend with new services.', minus: 'Feels financial; the dock hides inactive labels (needs testing); widgets drift toward equal weights.', dev: 'Dock navigation without permanent labels.' },
      horizon: { name: 'C · Holafly Horizon', idea: 'The trip as a journey.', from: 'Airbnb + Holafly\'s dotted map', what: 'An explorer-gradient sky with the dotted world map and a route to your destination; the eSIM becomes a travel pass with day stops; destination postcards; Volare\'s top-edge indicator, now sliding.', plus: 'Most emotional and ownable; days read as a trip, not a meter.', minus: 'Plans have no destination and need another metaphor; more illustration work; lowest density.', dev: 'Almost none — the most Volare-native direction.' }
    },
    verdictH: 'How the final consolidates them',
    verdict: [['From Fluid', 'The brand field and the continuous header; the compact bar that keeps the status on scroll.'], ['From Modular', 'Contextual quick actions (max 4) and the bento of benefits.'], ['From Horizon', 'The dotted-map texture and days as stops on the orb.'], ['Left out', 'Fluid\'s full-screen status (pushes discovery down), Modular\'s label-less dock, Horizon\'s ticket for plans.']]
  },
  fin: {
    h: 'Holafly Reimagined', p: 'The consolidated proposal as a working prototype. Actions open the redesigned sheets or the real Main screens.',
    states: 'User state', journey: 'Play the trip journey', stop: 'Stop', replay: 'Replay entrance', rm: 'Reduced motion',
    hints: ['Tap the eSIM card: the orb travels into the detail sheet (shared element).', 'Drag the sheet down to dismiss it.', 'Scroll: the brand field gives way to a compact bar that keeps the status; the tab bar steps back.', 'Tap "Where are you traveling?": the field becomes the search screen.', 'Actions such as Install, Plans or Support open the real Main screen; its back button returns here.'],
    opened: 'Showing the current Main screen:', fixture: 'Content inside comes from Main\'s own fixture and can differ from the selected state.', jsteps: ['Pending to install', 'Ready to use', 'In use', 'Ending soon']
  },
  comp: {
    h: 'Component evolution', p: 'From the current component to its reimagined version, with behaviour and the reason for the change.', b: 'Before', a: 'After', beh: 'Behaviour', why: 'Why',
    motionH: 'Motion patterns', motionP: 'Each pattern runs on the live prototype. Durations follow Volare\'s product tiers; springs are tuned to settle without visible bounce.',
    typeH: 'Typography', contH: 'Containers and surfaces'
  },
  st: { h: 'Experience states', p: 'Every state comes from a Production scenario of the Main app. Controls stay outside the device.', open: 'Compare', grp: { start: 'Start', trip: 'Short trip', plan: 'Monthly plan', ao: 'Always On', concept: 'Concept' } },
  stateNames: {
    guest: ['Guest, no session', 'Hi, Traveler! · search first · Always On'],
    new: ['Logged in, no purchases', 'Has an account, never bought'],
    'trip-pending': ['Trip · pending to install', 'France, 5 days · Install your eSIM'],
    'trip-ready': ['Trip · installed, ready', 'Ready to use, 0 of 5 days'],
    'trip-active': ['Trip · in use', 'Day 3 of 5'],
    'trip-ending': ['Trip · ending soon', 'Day 4 of 5 · 1 day left'],
    'plan-pending': ['Unlimited plan · pending', 'Install your eSIM'],
    'plan-phone': ['Unlimited plan · number to activate', 'Activate phone number'],
    'plan-active': ['Unlimited plan · in use', 'Phone number +1 (201) 975 8478'],
    'light-active': ['Light plan · in use', '10% of 25 GB · Upgrade to Unlimited'],
    'plan-cancelled': ['Unlimited plan · cancelled', 'Finishes Aug 29 · Renew plan'],
    'ao-active': ['Always On · in use', '10% of 1 GB'],
    'ao-low': ['Always On · 80% used', 'Add more data'],
    multi: ['Always On + upcoming trip', 'Two eSIM products at once'],
    offline: ['No connection (concept)', 'Today: full-screen error']
  },
  stNote: 'Plan expired: in Main an ended plan leaves the Home and Always On takes its place (rule of 10 Sep), so it is covered by the Always On states. Multiple eSIMs: Production shows one card by priority (plan > trip > Always On) plus "Upcoming trips".',
  ra: {
    h: 'Design rationale', p: 'Problem, solution, preserved functionality, expected benefit, trade-offs and what must be validated. Benefits are hypotheses until research says otherwise.',
    f: ['Problem', 'Solution', 'Preserved', 'Expected benefit (hypothesis)', 'Trade-offs', 'To validate'],
    mapH: 'Nothing removed: where each capability lives now', mapC: ['Today (Main, Home)', 'Holafly Reimagined'],
    devH: 'Departures from Volare (proposals, need Design System approval)', hypH: 'Hypotheses for research',
    revH: 'Multidisciplinary review', revP: 'Specialist reviews run on this build; what changed because of them.',
    nextH: 'Open questions'
  },
  decisions: [
    ['Connection Hero', 'The eSIM card mixes two status signals and gives every line the same weight.', 'A proprietary orb (flag or plan art inside a ring) + one status (icon + word) + one big line answering the question of the moment.', 'Same card priority (plan > trip > Always On), same data, same tap target to details.', 'Status understood in seconds; fewer "is it working?" contacts.', 'Bigger card; a new component to build and maintain.', '5-second test: can travellers tell the eSIM state and what to do next?'],
    ['Measure only what is limited', 'A days bar painted like a data meter; "Unlimited data" next to a percentage.', 'Trips: a ring of day segments. Light and Always On: a data arc with the % in words. Unlimited: no meter, an ∞ badge.', 'Main\'s rule: days for trips, data for Light and Always On; the 50/80 % thresholds.', 'No false sense of running out of data.', 'Segments need a minimum size for long trips (30+ days → switch to a continuous ring).', 'Comprehension test of the ring vs the bar.'],
    ['One primary action', 'The action is right but competes with tags, strips and links.', 'Only one filled button per card; secondary help becomes a link or a quick action.', 'Exact rules: Install · Activate phone number (magenta, free) · Upgrade · Renew · Add more data (green, paid).', 'Faster completion of the step the state requires.', 'Some secondary links move one tap away.', 'Task success for "install", "activate number", "renew".'],
    ['Top Bar as a brand field', 'A tall pink wash that only greets; a hairline divides it from the card.', 'Magenta-500 field with the dotted map, greeting and a live status chip; on scroll a compact bar keeps the status.', 'Greeting rule (name / "Traveler"), bell only with session + unread dot, Support.', 'The brand carries meaning; status always visible.', 'Large colour area; white-on-magenta limited to large text and chips (contrast).', 'Preference and brand-recognition test.'],
    ['Contextual quick actions', 'Help, details and support are scattered or buried.', 'Up to four circular actions chosen by the state; the first one highlighted when something is pending.', 'Each action opens an existing screen or sheet — no new capability.', 'Shorter paths to recurring tasks.', 'Another row on the Home; risk of overlap with the primary action.', 'Analytics: tap-through and support deflection (needs a baseline).'],
    ['Destination discovery', 'The search field carries the same weight as everything else.', 'Search that morphs into the search screen, destination chips (same six) and the two monthly plans.', 'Direct access to search; the same featured destinations; More destinations; Monthly plans.', 'Faster start of a new purchase without crowding the Home.', 'Horizontal chips hide items beyond the viewport.', 'First-click test for "buy for another country".'],
    ['Benefits as a bento', 'A one-banner carousel with dots; HolaCoins absent from the Home.', 'Asymmetric tiles: Refer friends (large), HolaCoins balance, Always On (Free).', 'Referral, Always On and its sheet; HolaCoins tab unchanged.', 'Benefits visible without competing with connectivity.', 'More tiles to keep fresh; no promotional banners by design.', 'Scroll depth and tile engagement.'],
    ['Floating tab bar', 'A flat bar with small labels and colour-only selection.', 'A floating translucent bar with a sliding selection (fill + colour + weight), 12 px labels, safe-area aware.', 'Same four tabs in the same order; HolaCoins keeps its own glyph.', 'Clearer location; the app feels native.', 'Translucency departs from Volare; must never cover content (132 px bottom padding).', 'Navigation findability; legibility over content.'],
    ['Motion system', 'Few transitions; state changes are instant.', 'Shared-element orb, springs for selection and sheets, header morph on scroll, staggered entrance, arc morph between states.', 'Reduced motion keeps every state (instant changes).', 'Change is understood, not just seen.', 'Engineering effort; springs need native equivalents.', 'Performance on mid-range Android.'],
    ['Offline-aware Home (concept)', 'Without internet the whole app is replaced by an error.', 'Keep the last saved eSIM on the Home with an offline banner and only the actions that work offline.', 'The same message as today\'s error.', 'The traveller still sees what they have.', 'Requires a cached eSIM model in the app.', 'Feasibility with Engineering; field test.']
  ],
  map: [
    ['Greeting "Hi, Lucas!" / "Hi, Traveler!"', 'Brand field greeting (same rule)'],
    ['Notifications bell (session only, unread dot)', 'Brand field + compact bar, same rule'],
    ['Support', 'Brand field + quick action'],
    ['Status tag + "In use" pill', 'Context chip + one status tag'],
    ['Usage bar', 'Orb: day segments / data arc / ∞'],
    ['Install your eSIM', 'Primary action + quick action "Install"'],
    ['Activate phone number · Upgrade · Renew · Add more data', 'Primary action, same rules and colours'],
    ['Phone number + Copy', 'Phone row + quick action'],
    ['Cancellation warning', 'Warning row on the card'],
    ['Check installation tips / Having trouble?', 'Link + "Install tips" / "Connection help" → same tips sheet'],
    ['Upcoming trips (with Always On)', '"Upcoming trip" card'],
    ['Open eSIM / plan details', 'Tap the hero → detail sheet → "Open full details" (Main screen)'],
    ['Add another destination (search)', 'Discover → search morph'],
    ['Short trips (6) + More destinations', 'Destination chips (same 6) + More destinations'],
    ['Monthly plans (Unlimited, Light)', 'Same two tiles'],
    ['Refer friends banner', 'Bento tile → Referral'],
    ['Always On (Free)', 'Bento tile → sheet → Always On info'],
    ['Tabs: Home · Purchases · HolaCoins · Profile', 'Same tabs, same order']
  ],
  devs: [
    'Translucent material on the floating tab bar and compact header (Volare: "No frosted-glass chrome").',
    'Selected tab as a sliding pill (Volare BottomNav: coral bar on the top edge). Horizon keeps the Volare indicator.',
    'Magenta-500 colour field behind the header (Volare: light, gradient-less backgrounds). White text only large or on white chips.',
    'Tab indicator spring settles with a tiny overshoot (Volare product motion: no bounce). All other springs are critically damped.',
    'New experimental components: ConnectionOrb, ContextChip, QuickAction, BentoTile, FloatingTabBar.'
  ],
  hyps: [
    'Travellers identify their eSIM state and next step within 5 seconds.',
    'The day-segment ring is not read as data running out.',
    'Contextual quick actions reduce "how do I…" support contacts (needs a baseline).',
    'A floating tab bar keeps findability equal to today\'s bar.',
    'The brand field does not reduce scrolling into discovery and benefits.'
  ],
  open: ['Real connectivity signal: the app knows the eSIM state, not whether the network works. Showing "connected" needs a platform signal.', 'Trips longer than ~14 days: switch the ring from segments to a continuous arc.', 'Dark mode is not defined in Volare; this proposal stays light.', 'Google Apps Script deployment: not done — needs your approval and Google login.'],
  foot: 'Built from the Holafly App & Lab artifact (Main, Production). Main, Lab experiments and the Design System were not modified.'
};

HR.SHELL.pt = JSON.parse(JSON.stringify(HR.SHELL.en));
Object.assign(HR.SHELL.pt, {
  tag: 'Exploração conceitual · não é uma decisão de produto aprovada',
  nav: { overview: 'Visão geral', compare: 'Antes e depois', explore: 'Explorações', final: 'Experiência final', components: 'Componentes', states: 'Estados', rationale: 'Racional' },
  ov: {
    kicker: 'Nova geração da Home, Top Bar e Tab Bar',
    h: 'Sua conexão, entendida em um olhar.',
    p: 'Um redesign conceitual do app da Holafly construído sobre o app Main como fonte de verdade: mesmos produtos, mesmas regras, mesmos dados — uma nova expressão para o momento que mais importa, estar conectado fora de casa.',
    try: 'Protótipo ao vivo · toque na eSIM, role, troque de aba',
    facts: [['15', 'estados da Home, todos de cenários de Produção'], ['3 + 1', 'direções criativas e a proposta consolidada'], ['0', 'funcionalidades removidas da Home']],
    obsH: 'O que a Home atual dificulta', obsP: 'Observado no app Main (Produção), estado por estado. As capturas são do build real.',
    qH: 'Cinco perguntas que a Home precisa responder', qP: 'A nova hierarquia segue as perguntas do viajante, não a lista de componentes.',
    prH: 'Princípios', realH: 'O que é real e o que é demonstração',
    real: 'Real: todos os estados, produtos, regras, ações e textos vêm do app Main (config/scenarios.js, Produção). O dispositivo Antes é o próprio app Main. Fictício: o usuário de exemplo (Lucas, marcado como fictício nos dados do Main). Conceito: a Home offline e todas as decisões visuais e de motion. Nenhum ganho de usabilidade ou conversão é afirmado — são hipóteses.'
  },
  problems: [
    ['Dois sinais de status competem', 'O card mostra "eSIM · Installed" e uma pílula "In use": dois indicadores, dois vocabulários, uma pergunta.', 'p-status'],
    ['Dias parecem medidor de dados', 'Viagens têm dados ilimitados, mas a barra fica vermelha no dia 4 de 5, e o Always On diz "10% of 1GB · Unlimited data".', 'p-bar'],
    ['O header ocupa espaço e diz pouco', 'Cerca de 150 px de fundo rosa para uma saudação e dois botões; uma linha o separa do conteúdo.', 'p-header'],
    ['Tudo tem o mesmo peso', 'Busca, carrossel promocional e grade de viagens usam o mesmo card; o link de ajuda continua mesmo com a eSIM em uso.', 'p-weight'],
    ['A navegação é genérica', 'Barra plana com labels de 11 px; a aba selecionada é indicada só pela cor.', 'p-tab'],
    ['Offline bloqueia tudo', 'Sem conexão, um erro em tela cheia — embora ele diga que as eSIMs instaladas continuam visíveis.', 'p-offline']
  ],
  questions: [
    ['Minha internet está funcionando?', 'Chip de contexto + status no orbe: ícone e palavra, nunca só cor.'],
    ['Qual é o meu plano?', 'Título do hero e a única métrica realmente limitada: Dia 3 de 5 · Ilimitado · 10% de 25 GB.'],
    ['Preciso fazer alguma coisa?', 'Uma ação principal escolhida pelo estado: Instalar · Ativar número · Renovar · Mudar de plano · Adicionar dados.'],
    ['Como gerencio minha conexão?', 'Até quatro ações rápidas contextuais e uma sheet da eSIM que abre a partir do hero.'],
    ['O que mais posso fazer com a Holafly?', 'Descubra (busca, viagens curtas, planos mensais) e Incluído na Holafly, abaixo da dobra.']
  ],
  principles: [
    ['Status primeiro', 'Responder "está funcionando?" antes de qualquer coisa, em um olhar.'],
    ['Uma ação, escolhida pelo estado', 'As regras do Main decidem; verde quando cobra, magenta quando não cobra.'],
    ['Medir só o que é limitado', 'Dias para viagens, dados para Light e Always On, nada para Unlimited.'],
    ['Marca como campo, não moldura', 'O header deixa de ser um componente colocado sobre a tela.'],
    ['Motion explica mudanças', 'Springs que assentam, elementos compartilhados, nada decorativo; reduced motion mantém todos os estados.'],
    ['Nada se perde', 'Cada funcionalidade da Home atual tem um lugar — ou uma nova casa explícita.']
  ],
  cmp: {
    h: 'Antes e depois', p: 'Esquerda: o app Main (Produção), rodando de verdade. Direita: Holafly Reimagined. Os dois dispositivos são interativos.',
    state: 'Estado do usuário', view: 'Foco', full: 'Interface completa', sync: 'Sincronizar scroll', notes: 'Anotações', rm: 'Reduced motion',
    before: 'Antes · Main (Produção)', after: 'Depois · Holafly Reimagined', reset: 'Reiniciar os dois',
    concept: 'Estado conceitual: o app atual mostra sua tela de erro de sistema neste caso.'
  },
  regions: { top: 'Top Bar', hero: 'Card da eSIM / Connection Hero', cta: 'Ação principal', quick: 'Ações rápidas', dest: 'Descoberta de destinos', benefits: 'Benefícios', tabbar: 'Tab Bar' },
  notes: {
    top: ['Fundo rosa, saudação e dois botões; sem status.', 'Campo de marca com saudação, chip de status ao vivo e as mesmas duas ações; vira uma barra compacta que mantém o status.'],
    hero: ['Dois sinais de status e uma barra colorida.', 'Um status (ícone + palavra), a métrica realmente limitada e o orbe; toque para ver detalhes.'],
    cta: ['Regras corretas, mas o botão compete com tags e links.', 'Mesma regra e cores; é o único botão preenchido do card.'],
    quick: ['Não existe; as ações estão espalhadas.', 'Até quatro, escolhidas pelo estado (ex.: Instalar · Dicas · Suporte · Minha eSIM).'],
    dest: ['Campo de busca com o mesmo peso do conteúdo.', 'Busca que se transforma na tela de busca, chips de destinos e os dois planos mensais.'],
    benefits: ['Carrossel de um banner com pontos.', 'Bento: Indique amigos, saldo de HolaCoins, Always On (Grátis).'],
    tabbar: ['Barra plana, seleção só por cor, labels de 11 px.', 'Barra flutuante, seleção deslizante com ícone preenchido + cor + peso, labels de 12 px, nunca cobre conteúdo.']
  },
  ex: {
    h: 'Três direções criativas', p: 'Três respostas diferentes para o mesmo brief, no mesmo motor e com os mesmos estados. Depois, a consolidação.',
    all: 'Lado a lado', idea: 'Ideia', from: 'Inspirado em', what: 'O que muda', plus: 'Pontos fortes', minus: 'Riscos', dev: 'Desvia do Volare',
    c: {
      fluid: { name: 'A · Holafly Fluid', idea: 'O campo da marca carrega o hero.', from: 'Nubank, Apple', what: 'Um campo magenta com um orbe de 148 px, status de 40 px, ação em branco e ações rápidas circulares; o conteúdo sobe numa sheet arredondada.', plus: 'Momento de marca mais forte; impossível não ver o status; quase nenhum chrome.', minus: 'A primeira tela é só status — a descoberta começa abaixo da dobra; muita área de cor pode cansar; CTA branco sobre magenta não é botão do Volare.', dev: 'Campo de marca como fundo; variante de botão branca.' },
      modular: { name: 'B · Holafly Modular', idea: 'Um quadro de widgets.', from: 'Revolut', what: 'Header compacto com avatar, um widget principal e dois widgets 1×1 contextuais (renovação, número, HolaCoins), ações em tiles quadrados, grade de bandeiras e um dock em que a aba selecionada expande o label.', plus: 'O mais denso e escaneável; fácil de expandir com novos serviços.', minus: 'Parece financeiro; o dock esconde labels inativos (precisa de teste); widgets tendem a pesos iguais.', dev: 'Navegação em dock sem labels permanentes.' },
      horizon: { name: 'C · Holafly Horizon', idea: 'A viagem como jornada.', from: 'Airbnb + mapa pontilhado da Holafly', what: 'Um céu com gradiente explorer, o mapa-múndi pontilhado e uma rota até o destino; a eSIM vira um passe de viagem com paradas por dia; cartões-postais de destinos; o indicador do Volare na borda superior, agora deslizante.', plus: 'O mais emocional e proprietário; dias leem como viagem, não como medidor.', minus: 'Planos não têm destino e precisam de outra metáfora; mais ilustração; menor densidade.', dev: 'Quase nenhum — a direção mais nativa do Volare.' }
    },
    verdictH: 'Como a versão final consolida as três',
    verdict: [['Do Fluid', 'O campo de marca e o header contínuo; a barra compacta que mantém o status no scroll.'], ['Do Modular', 'Ações rápidas contextuais (máx. 4) e o bento de benefícios.'], ['Do Horizon', 'A textura do mapa pontilhado e os dias como paradas no orbe.'], ['Ficou de fora', 'O status em tela cheia do Fluid (empurra a descoberta), o dock sem labels do Modular, o passe para planos do Horizon.']]
  },
  fin: {
    h: 'Holafly Reimagined', p: 'A proposta consolidada como protótipo funcional. As ações abrem as sheets redesenhadas ou as telas reais do Main.',
    states: 'Estado do usuário', journey: 'Tocar a jornada da viagem', stop: 'Parar', replay: 'Repetir entrada', rm: 'Reduced motion',
    hints: ['Toque no card da eSIM: o orbe viaja até a sheet de detalhes (shared element).', 'Arraste a sheet para baixo para fechar.', 'Role: o campo de marca dá lugar a uma barra compacta com o status; a tab bar recua.', 'Toque em "Para onde você vai viajar?": o campo vira a tela de busca.', 'Ações como Instalar, Planos ou Suporte abrem a tela real do Main; o voltar dela retorna para cá.'],
    opened: 'Mostrando a tela atual do Main:', fixture: 'O conteúdo vem do fixture do próprio Main e pode diferir do estado selecionado.', jsteps: ['Instalação pendente', 'Pronta para usar', 'Em uso', 'Termina em breve']
  },
  comp: {
    h: 'Evolução dos componentes', p: 'Do componente atual à versão reimaginada, com comportamento e o motivo da mudança.', b: 'Antes', a: 'Depois', beh: 'Comportamento', why: 'Por quê',
    motionH: 'Padrões de motion', motionP: 'Cada padrão roda no protótipo ao vivo. As durações seguem os tiers de produto do Volare; as springs assentam sem bounce visível.',
    typeH: 'Tipografia', contH: 'Containers e superfícies'
  },
  st: { h: 'Estados da experiência', p: 'Todos os estados vêm de um cenário de Produção do app Main. Os controles ficam fora do dispositivo.', open: 'Comparar', grp: { start: 'Início', trip: 'Viagem curta', plan: 'Plano mensal', ao: 'Always On', concept: 'Conceito' } },
  stateNames: {
    guest: ['Convidado, sem sessão', 'Hi, Traveler! · busca primeiro · Always On'],
    new: ['Logado, sem compras', 'Tem conta, nunca comprou'],
    'trip-pending': ['Viagem · instalação pendente', 'França, 5 dias · Instalar eSIM'],
    'trip-ready': ['Viagem · instalada, pronta', 'Pronta para usar, 0 de 5 dias'],
    'trip-active': ['Viagem · em uso', 'Dia 3 de 5'],
    'trip-ending': ['Viagem · terminando', 'Dia 4 de 5 · falta 1 dia'],
    'plan-pending': ['Plano Unlimited · pendente', 'Instalar eSIM'],
    'plan-phone': ['Plano Unlimited · número a ativar', 'Ativar número de telefone'],
    'plan-active': ['Plano Unlimited · em uso', 'Número +1 (201) 975 8478'],
    'light-active': ['Plano Light · em uso', '10% de 25 GB · Mudar para Unlimited'],
    'plan-cancelled': ['Plano Unlimited · cancelado', 'Termina 29 ago · Renovar'],
    'ao-active': ['Always On · em uso', '10% de 1 GB'],
    'ao-low': ['Always On · 80% usado', 'Adicionar mais dados'],
    multi: ['Always On + próxima viagem', 'Dois produtos de eSIM ao mesmo tempo'],
    offline: ['Sem conexão (conceito)', 'Hoje: erro em tela cheia']
  },
  stNote: 'Plano expirado: no Main, um plano encerrado sai da Home e o Always On ocupa o lugar (regra de 10/set), então está coberto pelos estados de Always On. Múltiplas eSIMs: Produção mostra um card por prioridade (plano > viagem > Always On) mais "Upcoming trips".',
  ra: {
    h: 'Racional de design', p: 'Problema, solução, funcionalidade preservada, benefício esperado, trade-offs e o que precisa ser validado. Benefícios são hipóteses até a pesquisa dizer o contrário.',
    f: ['Problema', 'Solução', 'Preservado', 'Benefício esperado (hipótese)', 'Trade-offs', 'Validar'],
    mapH: 'Nada removido: onde cada funcionalidade vive agora', mapC: ['Hoje (Main, Home)', 'Holafly Reimagined'],
    devH: 'Desvios do Volare (propostas, precisam de aprovação do Design System)', hypH: 'Hipóteses para pesquisa',
    revH: 'Review multidisciplinar', revP: 'Revisões de especialistas feitas sobre este build; o que mudou por causa delas.',
    nextH: 'Perguntas em aberto'
  },
  decisions: [
    ['Connection Hero', 'O card da eSIM mistura dois sinais de status e dá o mesmo peso a todas as linhas.', 'Um orbe proprietário (bandeira ou arte do plano dentro de um anel) + um status (ícone + palavra) + uma linha grande que responde a pergunta do momento.', 'Mesma prioridade do card (plano > viagem > Always On), mesmos dados, mesmo toque para detalhes.', 'Status entendido em segundos; menos contatos de "está funcionando?".', 'Card maior; um novo componente para construir e manter.', 'Teste de 5 segundos: o viajante identifica o estado e o próximo passo?'],
    ['Medir só o que é limitado', 'Uma barra de dias pintada como medidor de dados; "Unlimited data" ao lado de uma porcentagem.', 'Viagens: anel de segmentos por dia. Light e Always On: arco de dados com o % por extenso. Unlimited: sem medidor, selo ∞.', 'Regra do Main: dias para viagens, dados para Light e Always On; limites de 50/80%.', 'Sem falsa sensação de que os dados estão acabando.', 'Segmentos precisam de tamanho mínimo em viagens longas (30+ dias → anel contínuo).', 'Teste de compreensão do anel vs. barra.'],
    ['Uma ação principal', 'A ação está certa, mas compete com tags, faixas e links.', 'Um único botão preenchido por card; a ajuda secundária vira link ou ação rápida.', 'Regras exatas: Instalar · Ativar número (magenta, grátis) · Mudar de plano · Renovar · Adicionar dados (verde, pago).', 'Conclusão mais rápida do passo exigido pelo estado.', 'Alguns links secundários ficam a um toque.', 'Sucesso de tarefa em "instalar", "ativar número", "renovar".'],
    ['Top Bar como campo de marca', 'Um fundo rosa alto que só cumprimenta; uma linha o separa do card.', 'Campo magenta-500 com o mapa pontilhado, saudação e chip de status ao vivo; no scroll, uma barra compacta mantém o status.', 'Regra da saudação (nome / "Traveler"), sino só com sessão + ponto de não lidas, Suporte.', 'A marca carrega significado; status sempre visível.', 'Grande área de cor; branco sobre magenta só em texto grande e chips (contraste).', 'Teste de preferência e reconhecimento de marca.'],
    ['Ações rápidas contextuais', 'Ajuda, detalhes e suporte estão espalhados ou escondidos.', 'Até quatro ações circulares escolhidas pelo estado; a primeira destacada quando algo está pendente.', 'Cada ação abre uma tela ou sheet existente — nenhuma funcionalidade nova.', 'Caminhos mais curtos para tarefas recorrentes.', 'Mais uma linha na Home; risco de sobrepor a ação principal.', 'Analytics: cliques e desvio de suporte (precisa de baseline).'],
    ['Descoberta de destinos', 'O campo de busca tem o mesmo peso de todo o resto.', 'Busca que vira a tela de busca, chips de destinos (os mesmos seis) e os dois planos mensais.', 'Acesso direto à busca; os mesmos destinos em destaque; Mais destinos; Planos mensais.', 'Começar uma nova compra mais rápido sem lotar a Home.', 'Chips horizontais escondem itens fora da tela.', 'Teste de primeiro clique para "comprar para outro país".'],
    ['Benefícios em bento', 'Um carrossel de um banner com pontos; HolaCoins ausente da Home.', 'Tiles assimétricos: Indique amigos (grande), saldo de HolaCoins, Always On (Grátis).', 'Indicação, Always On e sua sheet; aba HolaCoins inalterada.', 'Benefícios visíveis sem competir com a conectividade.', 'Mais tiles para manter atualizados; sem banners promocionais por princípio.', 'Profundidade de scroll e engajamento nos tiles.'],
    ['Tab bar flutuante', 'Barra plana com labels pequenos e seleção só por cor.', 'Barra flutuante translúcida com seleção deslizante (preenchimento + cor + peso), labels de 12 px, respeita a safe area.', 'As mesmas quatro abas na mesma ordem; HolaCoins mantém seu glifo.', 'Localização mais clara; o app parece nativo.', 'Translucidez desvia do Volare; nunca pode cobrir conteúdo (132 px de respiro inferior).', 'Encontrabilidade da navegação; legibilidade sobre conteúdo.'],
    ['Sistema de motion', 'Poucas transições; mudanças de estado são instantâneas.', 'Orbe como shared element, springs para seleção e sheets, morph do header no scroll, entrada escalonada, morph do arco entre estados.', 'Reduced motion mantém todos os estados (mudanças instantâneas).', 'A mudança é entendida, não só vista.', 'Esforço de engenharia; springs precisam de equivalentes nativos.', 'Performance em Android intermediário.'],
    ['Home ciente do offline (conceito)', 'Sem internet, o app inteiro é substituído por um erro.', 'Manter a última eSIM salva na Home com aviso offline e só as ações que funcionam offline.', 'A mesma mensagem do erro atual.', 'O viajante continua vendo o que tem.', 'Exige um modelo da eSIM em cache no app.', 'Viabilidade com Engenharia; teste de campo.']
  ],
  map: [
    ['Saudação "Hi, Lucas!" / "Hi, Traveler!"', 'Saudação no campo de marca (mesma regra)'],
    ['Sino de notificações (só com sessão, ponto de não lidas)', 'Campo de marca + barra compacta, mesma regra'],
    ['Suporte', 'Campo de marca + ação rápida'],
    ['Tag de status + pílula "In use"', 'Chip de contexto + uma tag de status'],
    ['Barra de uso', 'Orbe: segmentos de dias / arco de dados / ∞'],
    ['Install your eSIM', 'Ação principal + ação rápida "Instalar"'],
    ['Ativar número · Upgrade · Renovar · Adicionar dados', 'Ação principal, mesmas regras e cores'],
    ['Número de telefone + Copiar', 'Linha do número + ação rápida'],
    ['Aviso de cancelamento', 'Linha de aviso no card'],
    ['Check installation tips / Having trouble?', 'Link + "Dicas" / "Ajuda com conexão" → mesma sheet de dicas'],
    ['Upcoming trips (com Always On)', 'Card "Próxima viagem"'],
    ['Abrir detalhes da eSIM / plano', 'Toque no hero → sheet de detalhes → "Ver todos os detalhes" (tela do Main)'],
    ['Add another destination (busca)', 'Descubra → morph da busca'],
    ['Short trips (6) + More destinations', 'Chips de destinos (os mesmos 6) + Mais destinos'],
    ['Monthly plans (Unlimited, Light)', 'Os mesmos dois tiles'],
    ['Banner Refer friends', 'Tile do bento → Referral'],
    ['Always On (Free)', 'Tile do bento → sheet → Always On info'],
    ['Abas: Home · Purchases · HolaCoins · Profile', 'Mesmas abas, mesma ordem']
  ],
  devs: [
    'Material translúcido na tab bar flutuante e no header compacto (Volare: "No frosted-glass chrome").',
    'Aba selecionada como pílula deslizante (BottomNav do Volare: barra coral na borda superior). O Horizon mantém o indicador do Volare.',
    'Campo de cor magenta-500 atrás do header (Volare: fundos claros, sem gradiente). Texto branco só grande ou sobre chips brancos.',
    'A spring do indicador de abas assenta com um overshoot mínimo (motion de produto do Volare: sem bounce). As demais springs são criticamente amortecidas.',
    'Novos componentes experimentais: ConnectionOrb, ContextChip, QuickAction, BentoTile, FloatingTabBar.'
  ],
  hyps: [
    'Viajantes identificam o estado da eSIM e o próximo passo em até 5 segundos.',
    'O anel de segmentos por dia não é lido como dados acabando.',
    'Ações rápidas contextuais reduzem contatos de "como faço…" no suporte (precisa de baseline).',
    'A tab bar flutuante mantém a encontrabilidade da barra atual.',
    'O campo de marca não reduz o scroll até descoberta e benefícios.'
  ],
  open: ['Sinal real de conectividade: o app conhece o estado da eSIM, não se a rede funciona. Mostrar "conectado" exige um sinal da plataforma.', 'Viagens acima de ~14 dias: trocar os segmentos por um arco contínuo.', 'Dark mode não é definido no Volare; esta proposta é clara.', 'Deploy no Google Apps Script: não feito — precisa da sua aprovação e do login Google.'],
  foot: 'Construído a partir do artefato Holafly App & Lab (Main, Produção). Main, experimentos do Lab e Design System não foram alterados.'
});

HR.SHELL.es = JSON.parse(JSON.stringify(HR.SHELL.en));
Object.assign(HR.SHELL.es, {
  tag: 'Exploración conceptual · no es una decisión de producto aprobada',
  nav: { overview: 'Resumen', compare: 'Antes y después', explore: 'Exploraciones', final: 'Experiencia final', components: 'Componentes', states: 'Estados', rationale: 'Racional' },
  ov: {
    kicker: 'Nueva generación de Home, Top Bar y Tab Bar',
    h: 'Tu conexión, entendida de un vistazo.',
    p: 'Un rediseño conceptual de la app de Holafly construido sobre la app Main como fuente de verdad: mismos productos, mismas reglas, mismos datos — una nueva expresión para el momento que más importa, estar conectado lejos de casa.',
    try: 'Prototipo en vivo · toca la eSIM, desplázate, cambia de pestaña',
    facts: [['15', 'estados de la Home, todos de escenarios de Producción'], ['3 + 1', 'direcciones creativas y la propuesta consolidada'], ['0', 'funcionalidades eliminadas de la Home']],
    obsH: 'Lo que la Home actual complica', obsP: 'Observado en la app Main (Producción), estado por estado. Las capturas son del build real.',
    qH: 'Cinco preguntas que la Home debe responder', qP: 'La nueva jerarquía sigue las preguntas del viajero, no la lista de componentes.',
    prH: 'Principios', realH: 'Qué es real y qué es demo',
    real: 'Real: todos los estados, productos, reglas, acciones y textos vienen de la app Main (config/scenarios.js, Producción). El dispositivo Antes es la propia app Main. Ficticio: el usuario de ejemplo (Lucas, marcado como ficticio en los datos de Main). Concepto: la Home sin conexión y todas las decisiones visuales y de motion. No se afirman mejoras de usabilidad ni de conversión — son hipótesis.'
  },
  problems: [
    ['Dos señales de estado compiten', 'La tarjeta muestra "eSIM · Installed" y una píldora "In use": dos indicadores, dos vocabularios, una sola pregunta.', 'p-status'],
    ['Los días parecen un medidor de datos', 'Los viajes tienen datos ilimitados, pero la barra se pone roja el día 4 de 5, y Always On dice "10% of 1GB · Unlimited data".', 'p-bar'],
    ['El header ocupa espacio y dice poco', 'Unos 150 px de fondo rosa para un saludo y dos botones; una línea lo separa del contenido.', 'p-header'],
    ['Todo pesa lo mismo', 'Búsqueda, carrusel promocional y cuadrícula de viajes comparten estilo; el enlace de ayuda sigue aunque la eSIM esté en uso.', 'p-weight'],
    ['La navegación es genérica', 'Barra plana con etiquetas de 11 px; la pestaña activa se indica solo con color.', 'p-tab'],
    ['Sin conexión todo se bloquea', 'Sin conexión, un error a pantalla completa — aunque dice que las eSIMs instaladas siguen visibles.', 'p-offline']
  ],
  questions: [
    ['¿Funciona mi internet?', 'Chip de contexto + estado en el orbe: icono y palabra, nunca solo color.'],
    ['¿Cuál es mi plan?', 'Título del hero y la única métrica realmente limitada: Día 3 de 5 · Ilimitados · 10% de 25 GB.'],
    ['¿Tengo que hacer algo?', 'Una acción principal elegida por el estado: Instalar · Activar número · Renovar · Cambiar de plan · Añadir datos.'],
    ['¿Cómo gestiono mi conexión?', 'Hasta cuatro acciones rápidas contextuales y una hoja de la eSIM que se abre desde el hero.'],
    ['¿Qué más puedo hacer con Holafly?', 'Descubre (búsqueda, viajes cortos, planes mensuales) e Incluido con Holafly, bajo el pliegue.']
  ],
  principles: [
    ['El estado primero', 'Responder "¿funciona?" antes que nada, de un vistazo.'],
    ['Una acción, elegida por el estado', 'Las reglas de Main deciden; verde cuando cobra, magenta cuando no.'],
    ['Medir solo lo limitado', 'Días para viajes, datos para Light y Always On, nada para Unlimited.'],
    ['La marca como campo, no como marco', 'El header deja de ser un componente puesto encima de la pantalla.'],
    ['El motion explica el cambio', 'Springs que se asientan, elementos compartidos, nada decorativo; reduced motion conserva todos los estados.'],
    ['Nada se pierde', 'Cada funcionalidad de la Home actual tiene un lugar — o un nuevo sitio explícito.']
  ],
  cmp: {
    h: 'Antes y después', p: 'Izquierda: la app Main (Producción), funcionando de verdad. Derecha: Holafly Reimagined. Ambos dispositivos son interactivos.',
    state: 'Estado del usuario', view: 'Foco', full: 'Interfaz completa', sync: 'Sincronizar scroll', notes: 'Anotaciones', rm: 'Reduced motion',
    before: 'Antes · Main (Producción)', after: 'Después · Holafly Reimagined', reset: 'Reiniciar ambos',
    concept: 'Estado conceptual: la app actual muestra su pantalla de error de sistema en este caso.'
  },
  regions: { top: 'Top Bar', hero: 'Tarjeta eSIM / Connection Hero', cta: 'Acción principal', quick: 'Acciones rápidas', dest: 'Descubrir destinos', benefits: 'Beneficios', tabbar: 'Tab Bar' },
  notes: {
    top: ['Fondo rosa, saludo y dos botones; sin estado.', 'Campo de marca con saludo, chip de estado en vivo y las mismas dos acciones; se convierte en una barra compacta que conserva el estado.'],
    hero: ['Dos señales de estado y una barra de color.', 'Un estado (icono + palabra), la métrica realmente limitada y el orbe; toca para ver detalles.'],
    cta: ['Reglas correctas, pero el botón compite con etiquetas y enlaces.', 'Misma regla y colores; es el único botón relleno de la tarjeta.'],
    quick: ['No existen; las acciones están dispersas.', 'Hasta cuatro, elegidas por el estado (p. ej. Instalar · Consejos · Soporte · Mi eSIM).'],
    dest: ['Campo de búsqueda con el mismo peso que el contenido.', 'Búsqueda que se transforma en la pantalla de búsqueda, chips de destinos y los dos planes mensuales.'],
    benefits: ['Carrusel de un banner con puntos.', 'Bento: Invita amigos, saldo de HolaCoins, Always On (Gratis).'],
    tabbar: ['Barra plana, selección solo por color, etiquetas de 11 px.', 'Barra flotante, selección deslizante con icono relleno + color + peso, etiquetas de 12 px, nunca tapa contenido.']
  },
  ex: {
    h: 'Tres direcciones creativas', p: 'Tres respuestas distintas al mismo brief, con el mismo motor y los mismos estados. Después, la consolidación.',
    all: 'Lado a lado', idea: 'Idea', from: 'Inspirado en', what: 'Qué cambia', plus: 'Fortalezas', minus: 'Riesgos', dev: 'Se aparta de Volare',
    c: {
      fluid: { name: 'A · Holafly Fluid', idea: 'El campo de marca sostiene el hero.', from: 'Nubank, Apple', what: 'Un campo magenta con un orbe de 148 px, estado de 40 px, la acción en blanco y acciones rápidas circulares; el contenido sube en una hoja redondeada.', plus: 'El momento de marca más fuerte; imposible no ver el estado; casi sin chrome.', minus: 'La primera pantalla es solo estado — descubrir empieza bajo el pliegue; tanto color puede cansar; CTA blanco sobre magenta no es un botón de Volare.', dev: 'Campo de marca como fondo; variante de botón blanca.' },
      modular: { name: 'B · Holafly Modular', idea: 'Un tablero de widgets.', from: 'Revolut', what: 'Header compacto con avatar, un widget principal y dos widgets 1×1 contextuales (renovación, número, HolaCoins), acciones en tiles cuadrados, cuadrícula de banderas y un dock cuya pestaña activa despliega su etiqueta.', plus: 'El más denso y escaneable; fácil de ampliar con nuevos servicios.', minus: 'Parece financiero; el dock oculta etiquetas inactivas (hay que probarlo); los widgets tienden a pesar igual.', dev: 'Navegación en dock sin etiquetas permanentes.' },
      horizon: { name: 'C · Holafly Horizon', idea: 'El viaje como trayecto.', from: 'Airbnb + el mapa de puntos de Holafly', what: 'Un cielo con gradiente explorer, el mapa del mundo de puntos y una ruta hasta tu destino; la eSIM se vuelve un pase de viaje con paradas por día; postales de destinos; el indicador de Volare en el borde superior, ahora deslizante.', plus: 'El más emocional y propio; los días se leen como viaje, no como medidor.', minus: 'Los planes no tienen destino y necesitan otra metáfora; más ilustración; menor densidad.', dev: 'Casi ninguno — la dirección más nativa de Volare.' }
    },
    verdictH: 'Cómo las consolida la versión final',
    verdict: [['De Fluid', 'El campo de marca y el header continuo; la barra compacta que conserva el estado al desplazarse.'], ['De Modular', 'Acciones rápidas contextuales (máx. 4) y el bento de beneficios.'], ['De Horizon', 'La textura del mapa de puntos y los días como paradas en el orbe.'], ['Se queda fuera', 'El estado a pantalla completa de Fluid (empuja Descubrir), el dock sin etiquetas de Modular, el pase para planes de Horizon.']]
  },
  fin: {
    h: 'Holafly Reimagined', p: 'La propuesta consolidada como prototipo funcional. Las acciones abren las hojas rediseñadas o las pantallas reales de Main.',
    states: 'Estado del usuario', journey: 'Reproducir el viaje', stop: 'Detener', replay: 'Repetir entrada', rm: 'Reduced motion',
    hints: ['Toca la tarjeta de la eSIM: el orbe viaja hasta la hoja de detalles (shared element).', 'Arrastra la hoja hacia abajo para cerrarla.', 'Desplázate: el campo de marca da paso a una barra compacta con el estado; la tab bar se repliega.', 'Toca "¿A dónde viajas?": el campo se convierte en la pantalla de búsqueda.', 'Acciones como Instalar, Planes o Soporte abren la pantalla real de Main; su botón atrás vuelve aquí.'],
    opened: 'Mostrando la pantalla actual de Main:', fixture: 'El contenido viene del fixture de Main y puede diferir del estado seleccionado.', jsteps: ['Pendiente de instalar', 'Lista para usar', 'En uso', 'Termina pronto']
  },
  comp: {
    h: 'Evolución de componentes', p: 'Del componente actual a su versión reimaginada, con comportamiento y el motivo del cambio.', b: 'Antes', a: 'Después', beh: 'Comportamiento', why: 'Por qué',
    motionH: 'Patrones de motion', motionP: 'Cada patrón corre en el prototipo en vivo. Las duraciones siguen los niveles de producto de Volare; las springs se asientan sin rebote visible.',
    typeH: 'Tipografía', contH: 'Contenedores y superficies'
  },
  st: { h: 'Estados de la experiencia', p: 'Cada estado viene de un escenario de Producción de la app Main. Los controles quedan fuera del dispositivo.', open: 'Comparar', grp: { start: 'Inicio', trip: 'Viaje corto', plan: 'Plan mensual', ao: 'Always On', concept: 'Concepto' } },
  stateNames: {
    guest: ['Invitado, sin sesión', 'Hi, Traveler! · búsqueda primero · Always On'],
    new: ['Con sesión, sin compras', 'Tiene cuenta, nunca compró'],
    'trip-pending': ['Viaje · pendiente de instalar', 'Francia, 5 días · Instalar eSIM'],
    'trip-ready': ['Viaje · instalada, lista', 'Lista para usar, 0 de 5 días'],
    'trip-active': ['Viaje · en uso', 'Día 3 de 5'],
    'trip-ending': ['Viaje · termina pronto', 'Día 4 de 5 · queda 1 día'],
    'plan-pending': ['Plan Unlimited · pendiente', 'Instalar eSIM'],
    'plan-phone': ['Plan Unlimited · número por activar', 'Activar número de teléfono'],
    'plan-active': ['Plan Unlimited · en uso', 'Número +1 (201) 975 8478'],
    'light-active': ['Plan Light · en uso', '10% de 25 GB · Pasar a Unlimited'],
    'plan-cancelled': ['Plan Unlimited · cancelado', 'Termina el 29 ago · Renovar'],
    'ao-active': ['Always On · en uso', '10% de 1 GB'],
    'ao-low': ['Always On · 80% usado', 'Añadir más datos'],
    multi: ['Always On + próximo viaje', 'Dos productos de eSIM a la vez'],
    offline: ['Sin conexión (concepto)', 'Hoy: error a pantalla completa']
  },
  stNote: 'Plan caducado: en Main un plan terminado sale de la Home y Always On ocupa su lugar (regla del 10-sep), así que lo cubren los estados de Always On. Varias eSIMs: Producción muestra una tarjeta por prioridad (plan > viaje > Always On) más "Upcoming trips".',
  ra: {
    h: 'Racional de diseño', p: 'Problema, solución, funcionalidad preservada, beneficio esperado, trade-offs y qué validar. Los beneficios son hipótesis hasta que la investigación diga lo contrario.',
    f: ['Problema', 'Solución', 'Se conserva', 'Beneficio esperado (hipótesis)', 'Trade-offs', 'Validar'],
    mapH: 'Nada eliminado: dónde vive ahora cada funcionalidad', mapC: ['Hoy (Main, Home)', 'Holafly Reimagined'],
    devH: 'Desviaciones de Volare (propuestas, requieren aprobación del Design System)', hypH: 'Hipótesis para investigar',
    revH: 'Revisión multidisciplinar', revP: 'Revisiones de especialistas sobre este build; qué cambió por ellas.',
    nextH: 'Preguntas abiertas'
  },
  decisions: [
    ['Connection Hero', 'La tarjeta de la eSIM mezcla dos señales de estado y da el mismo peso a todas las líneas.', 'Un orbe propio (bandera o arte del plan dentro de un anillo) + un estado (icono + palabra) + una línea grande que responde la pregunta del momento.', 'Misma prioridad de la tarjeta (plan > viaje > Always On), mismos datos, mismo toque a detalles.', 'Estado entendido en segundos; menos consultas de "¿funciona?".', 'Tarjeta más grande; un componente nuevo que construir y mantener.', 'Test de 5 segundos: ¿el viajero identifica el estado y el siguiente paso?'],
    ['Medir solo lo limitado', 'Una barra de días pintada como medidor de datos; "Unlimited data" junto a un porcentaje.', 'Viajes: anillo de segmentos por día. Light y Always On: arco de datos con el % en palabras. Unlimited: sin medidor, sello ∞.', 'Regla de Main: días para viajes, datos para Light y Always On; umbrales 50/80 %.', 'Sin falsa sensación de quedarse sin datos.', 'Los segmentos necesitan un tamaño mínimo en viajes largos (30+ días → anillo continuo).', 'Test de comprensión del anillo vs. la barra.'],
    ['Una acción principal', 'La acción es correcta pero compite con etiquetas, franjas y enlaces.', 'Un único botón relleno por tarjeta; la ayuda secundaria pasa a enlace o acción rápida.', 'Reglas exactas: Instalar · Activar número (magenta, gratis) · Cambiar de plan · Renovar · Añadir datos (verde, de pago).', 'Completar antes el paso que exige el estado.', 'Algunos enlaces secundarios quedan a un toque.', 'Éxito de tarea en "instalar", "activar número", "renovar".'],
    ['Top Bar como campo de marca', 'Un fondo rosa alto que solo saluda; una línea lo separa de la tarjeta.', 'Campo magenta-500 con el mapa de puntos, saludo y chip de estado en vivo; al desplazarse, una barra compacta conserva el estado.', 'Regla del saludo (nombre / "Traveler"), campana solo con sesión + punto de no leídas, Soporte.', 'La marca aporta significado; el estado siempre visible.', 'Gran área de color; blanco sobre magenta solo en texto grande y chips (contraste).', 'Test de preferencia y reconocimiento de marca.'],
    ['Acciones rápidas contextuales', 'Ayuda, detalles y soporte están dispersos u ocultos.', 'Hasta cuatro acciones circulares elegidas por el estado; la primera destacada cuando algo está pendiente.', 'Cada acción abre una pantalla u hoja existente — ninguna funcionalidad nueva.', 'Caminos más cortos a tareas recurrentes.', 'Una fila más en la Home; riesgo de solaparse con la acción principal.', 'Analítica: clics y desvío de soporte (requiere línea base).'],
    ['Descubrir destinos', 'El campo de búsqueda pesa lo mismo que todo lo demás.', 'Búsqueda que se convierte en la pantalla de búsqueda, chips de destinos (los mismos seis) y los dos planes mensuales.', 'Acceso directo a la búsqueda; los mismos destinos destacados; Más destinos; Planes mensuales.', 'Empezar una compra nueva más rápido sin saturar la Home.', 'Los chips horizontales ocultan elementos fuera de pantalla.', 'Test de primer clic para "comprar para otro país".'],
    ['Beneficios en bento', 'Un carrusel de un banner con puntos; HolaCoins ausente de la Home.', 'Tiles asimétricos: Invita amigos (grande), saldo de HolaCoins, Always On (Gratis).', 'Referidos, Always On y su hoja; pestaña HolaCoins sin cambios.', 'Beneficios visibles sin competir con la conectividad.', 'Más tiles que mantener; sin banners promocionales por principio.', 'Profundidad de scroll y uso de los tiles.'],
    ['Tab bar flotante', 'Barra plana con etiquetas pequeñas y selección solo por color.', 'Barra flotante translúcida con selección deslizante (relleno + color + peso), etiquetas de 12 px, respeta la safe area.', 'Las mismas cuatro pestañas en el mismo orden; HolaCoins conserva su glifo.', 'Ubicación más clara; la app se siente nativa.', 'La translucidez se aparta de Volare; nunca debe tapar contenido (132 px de margen inferior).', 'Encontrabilidad de la navegación; legibilidad sobre contenido.'],
    ['Sistema de motion', 'Pocas transiciones; los cambios de estado son instantáneos.', 'Orbe como shared element, springs para selección y hojas, morph del header al desplazarse, entrada escalonada, morph del arco entre estados.', 'Reduced motion conserva todos los estados (cambios instantáneos).', 'El cambio se entiende, no solo se ve.', 'Esfuerzo de ingeniería; las springs necesitan equivalentes nativos.', 'Rendimiento en Android de gama media.'],
    ['Home consciente de la conexión (concepto)', 'Sin internet, toda la app se sustituye por un error.', 'Mantener la última eSIM guardada en la Home con un aviso y solo las acciones que funcionan sin conexión.', 'El mismo mensaje del error actual.', 'El viajero sigue viendo lo que tiene.', 'Requiere un modelo de la eSIM en caché en la app.', 'Viabilidad con Ingeniería; prueba de campo.']
  ],
  map: [
    ['Saludo "Hi, Lucas!" / "Hi, Traveler!"', 'Saludo en el campo de marca (misma regla)'],
    ['Campana de notificaciones (solo con sesión, punto de no leídas)', 'Campo de marca + barra compacta, misma regla'],
    ['Soporte', 'Campo de marca + acción rápida'],
    ['Etiqueta de estado + píldora "In use"', 'Chip de contexto + una etiqueta de estado'],
    ['Barra de uso', 'Orbe: segmentos de días / arco de datos / ∞'],
    ['Install your eSIM', 'Acción principal + acción rápida "Instalar"'],
    ['Activar número · Upgrade · Renovar · Añadir datos', 'Acción principal, mismas reglas y colores'],
    ['Número de teléfono + Copiar', 'Fila del número + acción rápida'],
    ['Aviso de cancelación', 'Fila de aviso en la tarjeta'],
    ['Check installation tips / Having trouble?', 'Enlace + "Consejos" / "Ayuda de conexión" → misma hoja de consejos'],
    ['Upcoming trips (con Always On)', 'Tarjeta "Próximo viaje"'],
    ['Abrir detalles de la eSIM / plan', 'Toque en el hero → hoja de detalles → "Ver todos los detalles" (pantalla de Main)'],
    ['Add another destination (búsqueda)', 'Descubre → morph de búsqueda'],
    ['Short trips (6) + More destinations', 'Chips de destinos (los mismos 6) + Más destinos'],
    ['Monthly plans (Unlimited, Light)', 'Los mismos dos tiles'],
    ['Banner Refer friends', 'Tile del bento → Referral'],
    ['Always On (Free)', 'Tile del bento → hoja → Always On info'],
    ['Pestañas: Home · Purchases · HolaCoins · Profile', 'Mismas pestañas, mismo orden']
  ],
  devs: [
    'Material translúcido en la tab bar flotante y el header compacto (Volare: "No frosted-glass chrome").',
    'Pestaña activa como píldora deslizante (BottomNav de Volare: barra coral en el borde superior). Horizon conserva el indicador de Volare.',
    'Campo de color magenta-500 detrás del header (Volare: fondos claros, sin degradado). Texto blanco solo grande o sobre chips blancos.',
    'La spring del indicador se asienta con un overshoot mínimo (motion de producto de Volare: sin rebote). El resto de springs están críticamente amortiguadas.',
    'Nuevos componentes experimentales: ConnectionOrb, ContextChip, QuickAction, BentoTile, FloatingTabBar.'
  ],
  hyps: [
    'Los viajeros identifican el estado de la eSIM y el siguiente paso en 5 segundos.',
    'El anillo de segmentos por día no se lee como datos que se acaban.',
    'Las acciones rápidas contextuales reducen las consultas "¿cómo hago…?" a soporte (requiere línea base).',
    'La tab bar flotante mantiene la encontrabilidad de la barra actual.',
    'El campo de marca no reduce el desplazamiento hacia Descubrir y beneficios.'
  ],
  open: ['Señal real de conectividad: la app conoce el estado de la eSIM, no si la red funciona. Mostrar "conectado" requiere una señal de la plataforma.', 'Viajes de más de ~14 días: pasar de segmentos a un arco continuo.', 'El modo oscuro no está definido en Volare; esta propuesta es clara.', 'Despliegue en Google Apps Script: no realizado — requiere tu aprobación y el inicio de sesión de Google.'],
  foot: 'Construido a partir del artefacto Holafly App & Lab (Main, Producción). Main, los experimentos del Lab y el Design System no se modificaron.'
});

/* ---- Round 2: review fixes + the new navigation (Numbers, Travel kit; Profile → top bar) ---- */
(function () {
  const P = {
    en: {
      skip: 'Skip to content',
      cmp: { loading: 'Main · Production…', rm: 'Reduced motion' },
      comp: { tr: ['Greeting', 'eSIM title / centre label', 'Section titles', 'Body', 'Tab labels', 'Ring value'], cr: ['Hero stage', 'Tiles', 'Sheets', 'Floating tab bar', 'Brand texture', 'Page'] },
      notes: {
        top: ['Pink wash, greeting and two buttons; no status.', 'Avatar (Profile moved here), greeting with a live status line and the two actions grouped in one capsule; a compact bar keeps the status on scroll.'],
        hero: ['Two status signals and a coloured bar.', 'A centred ring with the one metric that matters (Day 3 of 5 · ∞ · 80 %), a marker that rides the ring to where you are, and one status tag.'],
        tabbar: ['Four tabs: Home, Purchases, HolaCoins, Profile; colour-only selection.', 'Five tabs: Home, Purchases, HolaCoins, Numbers, Travel kit (Profile → avatar). Floating, sliding selection, labels always visible.']
      },
      factsFix: [['14 + 1', 'Production Home states, plus one concept state (offline)'], ['3 + 1', 'creative directions and the consolidated proposal'], ['0', 'Production capabilities removed from the Home']],
      real: 'Real: every state, product, rule and action comes from the Main app (config/scenarios.js, Production); product strings reuse Main\'s wording where it exists. The Before device is the Main app itself. Fictional: the fixture user (Lucas, flagged fictional in Main\'s data). Lab / roadmap: the Numbers and Travel kit content comes from Lab experiments (PN-01, ER-01, OP-01, HU-01, GR-02, TP-01, FC-01) and Main\'s roadmap (M02, M03) and is labelled as such. Concept: the offline Home and all visual/motion decisions. No usability or conversion gains are claimed — they are hypotheses.',
      d4: ['Top Bar integrated into a white stage', 'A tall pink wash that only greets; a hairline divides it from the card.', 'Avatar (Profile), greeting with a live status line, notifications and support grouped in one capsule; the faint dotted map runs behind the ring; on scroll a compact bar keeps the status.', 'Greeting rule (name / "Traveler"), bell only with session + unread dot, Support; Profile stays one tap away.', 'The header carries context instead of decoration.', 'Profile is no longer a tab — discoverability of the avatar must be tested.', 'Tree test: "where do you change your personal details?"'],
      d11: ['Navigation: Numbers and Travel kit (requested change)', 'The four tabs leave no room for phone numbers or trip preparation, which the Lab is already exploring.', 'Five tabs: Home · Purchases · HolaCoins · Numbers · Travel kit. Profile moves to the avatar in the top bar.', 'Every Profile row (personal info, settings, language, support, log out) is reachable from the avatar. Phone number and SMS keep working.', 'Clear homes for the number and for trip services as they leave the Lab.', 'Changes the information architecture; Lab content is not in Production yet and is labelled so.', 'Tree test + first-click test against today\'s four tabs before any decision.'],
      devsFix: [
        'Translucent material on the floating tab bar and compact header (Volare: "No frosted-glass chrome").',
        'Selected tab as a sliding pill; five tabs instead of four (Volare BottomNav: four tabs, coral bar on the top edge). Horizon keeps the Volare indicator.',
        'Fluid only: magenta-500 as a large fill (Volare: magenta is never a large fill). The Final uses a white stage with a faint magenta dotted map instead.',
        'Primary button as a 52 px pill in the Final hero (Volare Button: 48 px, radius 12).',
        'Greeting 20/700 and a 56 px ring value (Volare headings 500; mobile ladder tops at 34).',
        'Tab indicator spring settles with a tiny overshoot (Volare product motion: no bounce). Other springs are near-critically damped.',
        'Modular: icon-only dock with the label shown only on the selected tab.',
        'New experimental components: ConnectionRing, QuickAction, ContextTile, FloatingTabBar. RTL not supported in this exploration.'
      ],
      verdict: [['From Fluid', 'A big, centred status moment and circular quick actions — now on a white stage.'], ['From Modular', 'Contextual tiles (phone number, renewal, upcoming trip) and the bento of benefits.'], ['From Horizon', 'The route idea: a marker that travels along the ring to where you are, over the dotted map.'], ['Left out', 'Fluid\'s full magenta field (Volare: magenta is never a large fill), Modular\'s label-less dock, Horizon\'s ticket for plans.']],
      mapFix: [['Profile tab', 'Avatar in the top bar → Profile'], ['Tabs: Home · Purchases · HolaCoins · Profile', 'Home · Purchases · HolaCoins · Numbers · Travel kit']]
    },
    pt: {
      skip: 'Pular para o conteúdo',
      cmp: { loading: 'Main · Produção…', rm: 'Movimento reduzido' }, fin: { rm: 'Movimento reduzido' },
      comp: { tr: ['Saudação', 'Título da eSIM / rótulo central', 'Títulos de seção', 'Texto', 'Labels das abas', 'Valor do anel'], cr: ['Palco do hero', 'Tiles', 'Sheets', 'Tab bar flutuante', 'Textura da marca', 'Página'] },
      notes: {
        top: ['Fundo rosa, saudação e dois botões; sem status.', 'Avatar (o Perfil veio para cá), saudação com linha de status ao vivo e as duas ações agrupadas numa cápsula; uma barra compacta mantém o status no scroll.'],
        hero: ['Dois sinais de status e uma barra colorida.', 'Um anel central com a métrica que importa (Dia 3 de 5 · ∞ · 80%), um marcador que percorre o anel até onde você está e uma única tag de status.'],
        tabbar: ['Quatro abas: Home, Purchases, HolaCoins, Profile; seleção só por cor.', 'Cinco abas: Início, Compras, HolaCoins, Números, Kit de viagem (Perfil → avatar). Flutuante, seleção deslizante, labels sempre visíveis.']
      },
      factsFix: [['14 + 1', 'estados de Produção da Home, mais um estado conceitual (offline)'], ['3 + 1', 'direções criativas e a proposta consolidada'], ['0', 'funcionalidades de Produção removidas da Home']],
      real: 'Real: todos os estados, produtos, regras e ações vêm do app Main (config/scenarios.js, Produção); os textos de produto reaproveitam a redação do Main quando ela existe. O dispositivo Antes é o próprio app Main. Fictício: o usuário de exemplo (Lucas, marcado como fictício nos dados do Main). Lab / roadmap: o conteúdo de Números e Kit de viagem vem de experimentos do Lab (PN-01, ER-01, OP-01, HU-01, GR-02, TP-01, FC-01) e do roadmap do Main (M02, M03), e está sinalizado. Conceito: a Home offline e todas as decisões visuais e de motion. Nenhum ganho de usabilidade ou conversão é afirmado — são hipóteses.',
      d4: ['Top Bar integrada a um palco branco', 'Um fundo rosa alto que só cumprimenta; uma linha o separa do card.', 'Avatar (Perfil), saudação com linha de status ao vivo, notificações e suporte agrupados numa cápsula; o mapa pontilhado suave passa atrás do anel; no scroll uma barra compacta mantém o status.', 'Regra da saudação (nome / "Traveler"), sino só com sessão + ponto de não lidas, Suporte; o Perfil continua a um toque.', 'O header carrega contexto em vez de decoração.', 'Perfil deixa de ser aba — a descoberta do avatar precisa ser testada.', 'Tree test: "onde você altera seus dados pessoais?"'],
      d11: ['Navegação: Números e Kit de viagem (mudança solicitada)', 'As quatro abas não deixam espaço para números de telefone nem para a preparação da viagem, que o Lab já explora.', 'Cinco abas: Início · Compras · HolaCoins · Números · Kit de viagem. O Perfil vai para o avatar na top bar.', 'Todas as linhas do Perfil (dados pessoais, configurações, idioma, suporte, sair) seguem acessíveis pelo avatar. Número e SMS continuam funcionando.', 'Lugares claros para o número e para os serviços de viagem quando saírem do Lab.', 'Muda a arquitetura de informação; o conteúdo do Lab ainda não está em Produção e está sinalizado.', 'Tree test + teste de primeiro clique contra as quatro abas atuais antes de qualquer decisão.'],
      devsFix: [
        'Material translúcido na tab bar flutuante e no header compacto (Volare: "No frosted-glass chrome").',
        'Aba selecionada como pílula deslizante; cinco abas em vez de quatro (BottomNav do Volare: quatro abas, barra coral na borda superior). O Horizon mantém o indicador do Volare.',
        'Só no Fluid: magenta-500 como grande preenchimento (Volare: magenta nunca é grande preenchimento). A Final usa um palco branco com mapa pontilhado magenta suave.',
        'Botão principal como pílula de 52 px no hero da Final (Button do Volare: 48 px, raio 12).',
        'Saudação 20/700 e valor do anel em 56 px (títulos do Volare em 500; escala mobile vai até 34).',
        'A spring do indicador de abas assenta com um overshoot mínimo (motion de produto do Volare: sem bounce). As demais são quase criticamente amortecidas.',
        'Modular: dock só com ícones, label apenas na aba selecionada.',
        'Novos componentes experimentais: ConnectionRing, QuickAction, ContextTile, FloatingTabBar. RTL não é suportado nesta exploração.'
      ],
      verdict: [['Do Fluid', 'Um momento de status grande e centralizado e ações rápidas circulares — agora num palco branco.'], ['Do Modular', 'Tiles contextuais (número, renovação, próxima viagem) e o bento de benefícios.'], ['Do Horizon', 'A ideia de rota: um marcador que percorre o anel até onde você está, sobre o mapa pontilhado.'], ['Ficou de fora', 'O campo magenta inteiro do Fluid (Volare: magenta nunca é grande preenchimento), o dock sem labels do Modular, o passe para planos do Horizon.']],
      mapFix: [['Aba Profile', 'Avatar na top bar → Perfil'], ['Abas: Home · Purchases · HolaCoins · Profile', 'Início · Compras · HolaCoins · Números · Kit de viagem']]
    },
    es: {
      skip: 'Saltar al contenido',
      cmp: { loading: 'Main · Producción…', rm: 'Movimiento reducido' }, fin: { rm: 'Movimiento reducido' },
      comp: { tr: ['Saludo', 'Título de la eSIM / etiqueta central', 'Títulos de sección', 'Texto', 'Etiquetas de pestañas', 'Valor del anillo'], cr: ['Escenario del hero', 'Tiles', 'Hojas', 'Tab bar flotante', 'Textura de marca', 'Página'] },
      notes: {
        top: ['Fondo rosa, saludo y dos botones; sin estado.', 'Avatar (el Perfil se movió aquí), saludo con una línea de estado en vivo y las dos acciones agrupadas en una cápsula; una barra compacta conserva el estado al desplazarse.'],
        hero: ['Dos señales de estado y una barra de color.', 'Un anillo central con la métrica que importa (Día 3 de 5 · ∞ · 80 %), un marcador que recorre el anillo hasta donde estás y una sola etiqueta de estado.'],
        tabbar: ['Cuatro pestañas: Home, Purchases, HolaCoins, Profile; selección solo por color.', 'Cinco pestañas: Inicio, Compras, HolaCoins, Números, Kit de viaje (Perfil → avatar). Flotante, selección deslizante, etiquetas siempre visibles.']
      },
      factsFix: [['14 + 1', 'estados de Producción de la Home, más un estado conceptual (sin conexión)'], ['3 + 1', 'direcciones creativas y la propuesta consolidada'], ['0', 'funcionalidades de Producción eliminadas de la Home']],
      real: 'Real: todos los estados, productos, reglas y acciones vienen de la app Main (config/scenarios.js, Producción); los textos de producto reutilizan la redacción de Main cuando existe. El dispositivo Antes es la propia app Main. Ficticio: el usuario de ejemplo (Lucas, marcado como ficticio en los datos de Main). Lab / roadmap: el contenido de Números y Kit de viaje viene de experimentos del Lab (PN-01, ER-01, OP-01, HU-01, GR-02, TP-01, FC-01) y del roadmap de Main (M02, M03), y está señalado. Concepto: la Home sin conexión y todas las decisiones visuales y de motion. No se afirman mejoras de usabilidad ni de conversión — son hipótesis.',
      d4: ['Top Bar integrada en un escenario blanco', 'Un fondo rosa alto que solo saluda; una línea lo separa de la tarjeta.', 'Avatar (Perfil), saludo con una línea de estado en vivo, notificaciones y soporte agrupados en una cápsula; el mapa de puntos suave pasa detrás del anillo; al desplazarse una barra compacta conserva el estado.', 'Regla del saludo (nombre / "Traveler"), campana solo con sesión + punto de no leídas, Soporte; el Perfil sigue a un toque.', 'El header aporta contexto en lugar de decoración.', 'El Perfil deja de ser pestaña — hay que probar que el avatar se descubra.', 'Tree test: "¿dónde cambias tus datos personales?"'],
      d11: ['Navegación: Números y Kit de viaje (cambio solicitado)', 'Las cuatro pestañas no dejan sitio para números de teléfono ni para preparar el viaje, que el Lab ya explora.', 'Cinco pestañas: Inicio · Compras · HolaCoins · Números · Kit de viaje. El Perfil pasa al avatar de la top bar.', 'Todas las filas del Perfil (datos personales, ajustes, idioma, soporte, cerrar sesión) siguen accesibles desde el avatar. El número y los SMS siguen funcionando.', 'Un lugar claro para el número y para los servicios de viaje cuando salgan del Lab.', 'Cambia la arquitectura de información; el contenido del Lab aún no está en Producción y está señalado.', 'Tree test + test de primer clic frente a las cuatro pestañas actuales antes de decidir.'],
      devsFix: [
        'Material translúcido en la tab bar flotante y el header compacto (Volare: "No frosted-glass chrome").',
        'Pestaña activa como píldora deslizante; cinco pestañas en lugar de cuatro (BottomNav de Volare: cuatro pestañas, barra coral en el borde superior). Horizon conserva el indicador de Volare.',
        'Solo en Fluid: magenta-500 como gran relleno (Volare: el magenta nunca es un gran relleno). La Final usa un escenario blanco con un mapa de puntos magenta suave.',
        'Botón principal como píldora de 52 px en el hero de la Final (Button de Volare: 48 px, radio 12).',
        'Saludo 20/700 y valor del anillo de 56 px (títulos de Volare en 500; la escala móvil llega a 34).',
        'La spring del indicador se asienta con un overshoot mínimo (motion de producto de Volare: sin rebote). El resto están casi críticamente amortiguadas.',
        'Modular: dock solo con iconos y etiqueta únicamente en la pestaña activa.',
        'Nuevos componentes experimentales: ConnectionRing, QuickAction, ContextTile, FloatingTabBar. RTL no se soporta en esta exploración.'
      ],
      verdict: [['De Fluid', 'Un gran momento de estado centrado y acciones rápidas circulares — ahora sobre un escenario blanco.'], ['De Modular', 'Tiles contextuales (número, renovación, próximo viaje) y el bento de beneficios.'], ['De Horizon', 'La idea de ruta: un marcador que recorre el anillo hasta donde estás, sobre el mapa de puntos.'], ['Se queda fuera', 'El campo magenta completo de Fluid (Volare: el magenta nunca es un gran relleno), el dock sin etiquetas de Modular, el pase para planes de Horizon.']],
      mapFix: [['Pestaña Profile', 'Avatar en la top bar → Perfil'], ['Pestañas: Home · Purchases · HolaCoins · Profile', 'Inicio · Compras · HolaCoins · Números · Kit de viaje']]
    }
  };
  for (const L in P) {
    const S = HR.SHELL[L], p = P[L];
    S.skip = p.skip; Object.assign(S.cmp, p.cmp); if (p.fin) Object.assign(S.fin, p.fin);
    Object.assign(S.comp, p.comp); Object.assign(S.notes, p.notes);
    S.ov.facts = p.factsFix; S.ov.real = p.real;
    S.decisions[3] = p.d4; S.decisions.push(p.d11);
    S.devs = p.devsFix; S.ex.verdict = p.verdict;
    S.map = S.map.filter(r => !/^Tabs|^Abas|^Pestañas/.test(r[0])).concat(p.mapFix);
    S.map = S.map.map(r => /^(Status tag|Tag de status|Etiqueta de estado)/.test(r[0]) ? [r[0], { en: 'Status line in the header + one status tag under the ring', pt: 'Linha de status no header + uma tag de status sob o anel', es: 'Línea de estado en el header + una etiqueta de estado bajo el anillo' }[L]] : /^(Usage bar|Barra de uso)/.test(r[0]) ? [r[0], { en: 'Ring: day segments / data arc / ∞', pt: 'Anel: segmentos de dias / arco de dados / ∞', es: 'Anillo: segmentos de días / arco de datos / ∞' }[L]] : r);
  }
})();
