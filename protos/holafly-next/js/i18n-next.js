/* Holafly Next — review-environment strings (EN primary, PT-BR, ES). Overrides parts of HR.SHELL. */
(function () {
  const HR = window.HR;
  HR.NXS = {
    en: {
      tag: 'Concept · not production',
      nav: { overview: 'Current vs Next', compare: 'Before & After', final: 'Prototype', states: 'States', components: 'Components', rationale: 'Rationale', explore: 'Archive' },
      ov: {
        kicker: 'Holafly Next · art direction study',
        h: 'Same app, same rules. A new visual language.',
        p: 'Both phones run the same scenario. Left is the live Main app; right is Holafly Next, built on the same view model, translations and Volare tokens.',
        cur: 'Current Holafly', next: 'Holafly Next',
        pick: 'Scenario',
        notes: [
          ['Brand first', 'The Home opens on a soft gradient of Volare tints with the greeting and the shortcuts your current state needs.'],
          ['Type carries the plan', 'Unlimited is said in words, not drawn as a fake meter. Data plans show what is left; trips show days.'],
          ['One action in context', 'The phone-number offer sits inside the plan it belongs to, with the only filled button on screen.']
        ],
        more: 'Open the prototype', cmp: 'Before & After in detail'
      },
      fin: { h: 'Prototype', p: 'Holafly Next with every state. Tap anything: sheets, search, tabs and real Main screens open as they would.' },
      ex: { h: 'Archive', p: 'Earlier explorations, kept for reference. They are not the proposal.', ia: 'Round 2 · five-tab bar', iaP: 'The first version of the Numbers and Travel kit bar, with five equal tabs. Holafly Next replaces it with four tabs and a HolaCoins orb.' },
      states: { a: 'Holafly Next' },
      comp: {
        h: 'Component evolution', p: 'What each part was, what it is in Holafly Next, and why.',
        items: {
          top: ['Top Bar', 'Avatar (Profile), a glass search field and notifications + support in one capsule, floating over a living gradient. On scroll it interpolates continuously into a compact translucent bar with the plan name and status.'],
          tabbar: ['Tab Bar', 'A floating translucent capsule with four tabs (Home · Purchases · Numbers · Travel kit) and a separate HolaCoins orb. A lens slides between equal tabs on a spring. Scrolling down, both shrink to icons and gather in the centre; scrolling up or reaching the top restores the labels. Profile lives in the avatar at the top.'],
          hero: ['Connection dashboard', 'The connection is the hero, like a balance: one big value per state (Unlimited, GB left, the destination), its status above, a Details pill and round actions below; the white surface underneath carries the indicator, the facts and the one action. Indicators by plan: the indicator depends on the plan: words for Unlimited, a bar for data, segments for trip days, rows for several connections.'],
          status: ['Connection status', 'One tonal chip, always dot + word (Pending to install · Ready to use · In use · Cancels…), repeated in the compact header.'],
          cta: ['Primary action', 'One filled 54 px pill per state. The phone-number offer lives inside the plan surface; green only when the action charges (Main\'s rule).'],
          quick: ['Quick actions', 'Up to three round 52 px glass buttons, centred under the greeting, chosen by the state. The pending one is filled; none repeats the primary action or the support button in the top bar.'],
          dest: ['Discovery', 'Search first, then an editorial rail: licensed photographs where we have them, flag cards on tinted surfaces otherwise, then monthly plans.'],
          benefits: ['Ecosystem', 'Referral as a wide gradient card with HolaCoins art, then HolaCoins balance and Always On in two widgets of different tint.']
        },
        typeH: 'Typography', typeRows: [['Hero value', '60 / 500 · −4.5% (38 when long)'], ['Hero caption', '15 / 400'], ['Featured destination', '44 / 300 Light'], ['Data left', '40 / 500 · tabular'], ['Section', '26 / 300 Light'], ['Body', '15–16 / 400'], ['Support', '13 / 400–500'], ['Tab label', '11 / 500']],
        geoH: 'Geometry and surfaces', geoRows: [['Gutter', '20'], ['Dashboard surface', 'radius 32 (top) · no border, no shadow'], ['Widgets', 'radius 26–30 · tint only'], ['Rows and fields', 'radius 18–24 · neutral-200'], ['Tab bar', 'pill 66 → 56 · orb 66 → 56 · white 78% · blur 18'], ['Touch targets', '≥ 44']],
        motionH: 'Motion lab', motionP: 'Play each behaviour in the phone. Reduced motion replaces movement with instant changes.',
        motion: [['scroll', 'Header expanded → compact', 'Scroll-linked, 0–96 px'], ['tab', 'Tab lens', 'Spring 420 / 40'], ['shared', 'Plan → detail sheet', 'Shared element · spring 260 / 30'], ['sheet', 'Sheet with drag', 'Spring 300 / 32'], ['morph', 'State change', 'Bars 450 ms · days 40 ms stagger'], ['search', 'Search field → search', 'Spring 340 / 34'], ['stage', 'Opening scene', 'Gradient settles 2.4 s · words 90 ms apart · surface rises 950 ms'], ['expand', 'Photo → destination', 'Card expands full-bleed 520 ms, then the real screen opens']],
        b: 'Current', a: 'Next'
      },
      ra: {
        nextH: 'Holafly Next decisions',
        dec: [
          ['Brand environment, not a header', 'The top of the Home is a blossom surface that holds greeting, status and actions; the white dashboard rises over it. Identity comes from colour field and type, not from decoration.'],
          ['No ring', 'Circular gauges suggested consumption where there is none (Unlimited) and made every state look like a watch face. Each plan now gets the indicator its rule needs.'],
          ['Own icon family', 'A 24-grid, 1.75 stroke set replaces Material Symbols inside the concept, so the product stops looking generic. It is a proposal for Volare, not an official asset.'],
          ['Numbers and Travel kit in the bar', 'Profile moved to the avatar in the top bar; the bar carries Home, Purchases, Numbers and Travel kit, with HolaCoins as a separate orb. Numbers and Travel kit open Lab content and are labelled as such: they are not in Production.'],
          ['Licensed imagery', 'Two destination photographs (CC BY-SA, credited on the card). Everything else uses Volare illustrations and flags.'],
          ['Cinematic, once', 'The Home opens like a title sequence: a soft mesh of Volare tints settles in and then drifts with the scroll, the greeting arrives word by word in Modern Era Light, the plan surface rises and its name is unveiled line by line. Chapters reveal as you reach them; the featured photograph pushes in once and moves inside its frame; photo cards expand into the destination before Main\'s screen opens. Nothing loops, and reduced motion shows the final frame.'],
          ['Volare proposals', 'Radii 26–30 and a translucent nav material are outside the current scale; they are marked as proposals to document before any build.']
        ],
        reviewH: 'Independent review'
      }
    },
    pt: {
      tag: 'Conceito · não é produção',
      nav: { overview: 'Atual vs Next', compare: 'Antes e depois', final: 'Protótipo', states: 'Estados', components: 'Componentes', rationale: 'Racional', explore: 'Arquivo' },
      ov: {
        kicker: 'Holafly Next · estudo de direção de arte',
        h: 'Mesmo app, mesmas regras. Uma nova linguagem visual.',
        p: 'Os dois celulares rodam o mesmo cenário. À esquerda, o app Main real; à direita, o Holafly Next, construído sobre o mesmo view model, as mesmas traduções e os tokens do Volare.',
        cur: 'Holafly atual', next: 'Holafly Next',
        pick: 'Cenário',
        notes: [
          ['Marca primeiro', 'A Home abre num degradê suave de tons do Volare com a saudação e os atalhos que o seu estado atual pede.'],
          ['A tipografia conta o plano', 'Ilimitado é dito em palavras, não desenhado como um medidor falso. Planos de dados mostram o que resta; viagens mostram os dias.'],
          ['Uma ação no contexto', 'A oferta do número de telefone fica dentro do plano a que pertence, com o único botão preenchido da tela.']
        ],
        more: 'Abrir o protótipo', cmp: 'Antes e depois em detalhe'
      },
      fin: { h: 'Protótipo', p: 'Holafly Next com todos os estados. Toque em tudo: sheets, busca, abas e telas reais do Main abrem como abririam.' },
      ex: { h: 'Arquivo', p: 'Explorações anteriores, mantidas como referência. Não são a proposta.', ia: 'Rodada 2 · barra de cinco abas', iaP: 'A primeira versão da barra com Números e Kit de viagem, com cinco abas iguais. O Holafly Next a substitui por quatro abas e um orbe de HolaCoins.' },
      states: { a: 'Holafly Next' },
      comp: {
        h: 'Evolução dos componentes', p: 'O que cada parte era, o que é no Holafly Next e por quê.',
        items: {
          top: ['Top Bar', 'Avatar (Perfil), um campo de busca de vidro e notificações + suporte numa cápsula, flutuando sobre um degradê vivo. Ao rolar, interpola de forma contínua para uma barra compacta translúcida com o nome do plano e o status.'],
          tabbar: ['Tab Bar', 'Uma cápsula translúcida flutuante com quatro abas (Início · Compras · Números · Viagem) e um orbe separado de HolaCoins. Uma lente desliza entre abas iguais com spring. Ao rolar para baixo, os dois encolhem para só ícones e se juntam no centro; ao subir ou voltar ao topo, os labels voltam. O Perfil fica no avatar do topo.'],
          hero: ['Painel de conexão', 'A conexão é o hero, como um saldo: um valor grande por estado (Ilimitado, GB restantes, o destino), o status acima, uma pílula Detalhes e ações redondas abaixo; a superfície branca leva o indicador, os dados e a ação. Indicadores por plano: o indicador depende do plano: palavras para Ilimitado, barra para dados, segmentos para os dias da viagem, linhas para várias conexões.'],
          status: ['Status da conexão', 'Um chip tonal, sempre ponto + palavra (Instalação pendente · Pronta para usar · Em uso · Cancela…), repetido no header compacto.'],
          cta: ['Ação principal', 'Uma pílula preenchida de 54 px por estado. A oferta do número fica dentro da superfície do plano; verde só quando a ação cobra (regra do Main).'],
          quick: ['Ações rápidas', 'Até três botões redondos de vidro de 52 px, centralizados sob a saudação, escolhidos pelo estado. A pendente é preenchida; nenhuma repete a ação principal nem o suporte da top bar.'],
          dest: ['Descoberta', 'Busca primeiro, depois um carrossel editorial: fotografias licenciadas onde temos, cards de bandeira sobre superfícies tingidas nos demais, e então os planos mensais.'],
          benefits: ['Ecossistema', 'Indicação como card largo em gradiente com a arte de HolaCoins; depois saldo de HolaCoins e Always On em dois widgets de tons diferentes.']
        },
        typeH: 'Tipografia', typeRows: [['Valor do hero', '60 / 500 · −4,5% (38 quando longo)'], ['Legenda do hero', '15 / 400'], ['Destino em destaque', '44 / 300 Light'], ['Dados restantes', '40 / 500 · tabular'], ['Seção', '26 / 300 Light'], ['Corpo', '15–16 / 400'], ['Apoio', '13 / 400–500'], ['Label da aba', '11 / 500']],
        geoH: 'Geometria e superfícies', geoRows: [['Margem', '20'], ['Superfície do painel', 'raio 32 (topo) · sem borda, sem sombra'], ['Widgets', 'raio 26–30 · só cor'], ['Linhas e campos', 'raio 18–24 · neutral-200'], ['Tab bar', 'pílula 66 → 56 · orbe 66 → 56 · branco 78% · blur 18'], ['Áreas de toque', '≥ 44']],
        motionH: 'Laboratório de motion', motionP: 'Rode cada comportamento no celular. Com movimento reduzido, as mudanças são instantâneas.',
        motion: [['scroll', 'Header expandido → compacto', 'Ligado ao scroll, 0–96 px'], ['tab', 'Lente das abas', 'Spring 420 / 40'], ['shared', 'Plano → sheet de detalhes', 'Shared element · spring 260 / 30'], ['sheet', 'Sheet com arraste', 'Spring 300 / 32'], ['morph', 'Troca de estado', 'Barras 450 ms · dias com 40 ms de escalonamento'], ['search', 'Campo → busca', 'Spring 340 / 34'], ['stage', 'Cena de abertura', 'Degradê se acomoda em 2,4 s · palavras a cada 90 ms · superfície sobe em 950 ms'], ['expand', 'Foto → destino', 'O card se expande em tela cheia em 520 ms e a tela real abre']],
        b: 'Atual', a: 'Next'
      },
      ra: {
        nextH: 'Decisões do Holafly Next',
        dec: [
          ['Ambiente de marca, não um header', 'O topo da Home é uma superfície blossom que reúne saudação, status e ações; o painel branco sobe sobre ela. A identidade vem do campo de cor e da tipografia, não de decoração.'],
          ['Sem anel', 'Medidores circulares sugeriam consumo onde não há (Ilimitado) e faziam todo estado parecer um mostrador de relógio. Cada plano ganha o indicador que a sua regra pede.'],
          ['Família de ícones própria', 'Um conjunto em grid 24 e traço 1,75 substitui os Material Symbols dentro do conceito, para o produto deixar de parecer genérico. É uma proposta para o Volare, não um asset oficial.'],
          ['Números e Kit de viagem na barra', 'O Perfil foi para o avatar da top bar; a barra leva Início, Compras, Números e Kit de viagem, com HolaCoins como orbe separado. Números e Kit de viagem abrem conteúdo do Lab e estão sinalizados assim: não estão em Produção.'],
          ['Imagens licenciadas', 'Duas fotografias de destino (CC BY-SA, com crédito no card). O resto usa ilustrações e bandeiras do Volare.'],
          ['Cinematográfico, uma vez só', 'A Home abre como uma abertura de filme: uma malha suave de tons do Volare se acomoda e depois acompanha o scroll, a saudação chega palavra por palavra em Modern Era Light, a superfície do plano sobe e o nome é revelado linha a linha. Os capítulos aparecem conforme você chega neles; a fotografia em destaque faz um push-in uma vez e se move dentro da moldura; os cards de foto se expandem no destino antes de a tela do Main abrir. Nada fica em loop, e com movimento reduzido aparece o quadro final.'],
          ['Propostas ao Volare', 'Raios 26–30 e um material translúcido para a navegação estão fora da escala atual; estão marcados como propostas a documentar antes de qualquer build.']
        ],
        reviewH: 'Revisão independente'
      }
    },
    es: {
      tag: 'Concepto · no es producción',
      nav: { overview: 'Actual vs Next', compare: 'Antes y después', final: 'Prototipo', states: 'Estados', components: 'Componentes', rationale: 'Razonamiento', explore: 'Archivo' },
      ov: {
        kicker: 'Holafly Next · estudio de dirección de arte',
        h: 'La misma app, las mismas reglas. Un nuevo lenguaje visual.',
        p: 'Los dos teléfonos ejecutan el mismo escenario. A la izquierda, la app Main real; a la derecha, Holafly Next, construido sobre el mismo view model, las mismas traducciones y los tokens de Volare.',
        cur: 'Holafly actual', next: 'Holafly Next',
        pick: 'Escenario',
        notes: [
          ['Primero la marca', 'La Home se abre en un degradado suave de tonos de Volare con el saludo y los atajos que pide tu estado actual.'],
          ['La tipografía cuenta el plan', 'Ilimitado se dice con palabras, no se dibuja como un medidor falso. Los planes de datos muestran lo que queda; los viajes, los días.'],
          ['Una acción en contexto', 'La oferta del número de teléfono vive dentro del plan al que pertenece, con el único botón relleno de la pantalla.']
        ],
        more: 'Abrir el prototipo', cmp: 'Antes y después en detalle'
      },
      fin: { h: 'Prototipo', p: 'Holafly Next con todos los estados. Toca lo que quieras: hojas, búsqueda, pestañas y pantallas reales de Main se abren como lo harían.' },
      ex: { h: 'Archivo', p: 'Exploraciones anteriores, guardadas como referencia. No son la propuesta.', ia: 'Ronda 2 · barra de cinco pestañas', iaP: 'La primera versión de la barra con Números y Kit de viaje, con cinco pestañas iguales. Holafly Next la sustituye por cuatro pestañas y un orbe de HolaCoins.' },
      states: { a: 'Holafly Next' },
      comp: {
        h: 'Evolución de los componentes', p: 'Qué era cada parte, qué es en Holafly Next y por qué.',
        items: {
          top: ['Top Bar', 'Avatar (Perfil), un campo de búsqueda de cristal y notificaciones + soporte en una cápsula, flotando sobre un degradado vivo. Al hacer scroll interpola de forma continua hacia una barra compacta translúcida con el nombre del plan y el estado.'],
          tabbar: ['Tab Bar', 'Una cápsula translúcida flotante con cuatro pestañas (Inicio · Compras · Números · Viaje) y un orbe aparte de HolaCoins. Una lente se desliza entre pestañas iguales con spring. Al bajar, ambos se reducen a iconos y se juntan en el centro; al subir o volver arriba, vuelven las etiquetas. El Perfil vive en el avatar de arriba.'],
          hero: ['Panel de conexión', 'La conexión es el hero, como un saldo: un valor grande por estado (Ilimitado, GB restantes, el destino), el estado encima, una píldora Detalles y acciones redondas debajo; la superficie blanca lleva el indicador, los datos y la acción. Indicadores por plan: el indicador depende del plan: palabras para Ilimitado, barra para datos, segmentos para los días de viaje, filas para varias conexiones.'],
          status: ['Estado de la conexión', 'Un chip tonal, siempre punto + palabra (Pendiente de instalar · Lista para usar · En uso · Se cancela…), repetido en el header compacto.'],
          cta: ['Acción principal', 'Una píldora rellena de 54 px por estado. La oferta del número vive dentro de la superficie del plan; verde solo cuando la acción cobra (regla de Main).'],
          quick: ['Acciones rápidas', 'Hasta tres botones redondos de cristal de 52 px, centrados bajo el saludo, elegidos según el estado. La pendiente va rellena; ninguna repite la acción principal ni el soporte de la top bar.'],
          dest: ['Descubrimiento', 'Primero la búsqueda, luego un carrusel editorial: fotografías con licencia donde las tenemos, tarjetas de bandera sobre superficies tintadas en el resto, y después los planes mensuales.'],
          benefits: ['Ecosistema', 'Invita amigos como tarjeta ancha en degradado con el arte de HolaCoins; luego el saldo de HolaCoins y Always On en dos widgets de tonos distintos.']
        },
        typeH: 'Tipografía', typeRows: [['Valor del hero', '60 / 500 · −4,5% (38 si es largo)'], ['Leyenda del hero', '15 / 400'], ['Destino destacado', '44 / 300 Light'], ['Datos restantes', '40 / 500 · tabular'], ['Sección', '26 / 300 Light'], ['Cuerpo', '15–16 / 400'], ['Apoyo', '13 / 400–500'], ['Etiqueta de pestaña', '11 / 500']],
        geoH: 'Geometría y superficies', geoRows: [['Margen', '20'], ['Superficie del panel', 'radio 32 (arriba) · sin borde ni sombra'], ['Widgets', 'radio 26–30 · solo color'], ['Filas y campos', 'radio 18–24 · neutral-200'], ['Tab bar', 'píldora 66 → 56 · orbe 66 → 56 · blanco 78% · blur 18'], ['Áreas táctiles', '≥ 44']],
        motionH: 'Laboratorio de motion', motionP: 'Reproduce cada comportamiento en el teléfono. Con movimiento reducido, los cambios son instantáneos.',
        motion: [['scroll', 'Header expandido → compacto', 'Ligado al scroll, 0–96 px'], ['tab', 'Lente de pestañas', 'Spring 420 / 40'], ['shared', 'Plan → hoja de detalles', 'Shared element · spring 260 / 30'], ['sheet', 'Hoja con arrastre', 'Spring 300 / 32'], ['morph', 'Cambio de estado', 'Barras 450 ms · días con 40 ms de escalonado'], ['search', 'Campo → búsqueda', 'Spring 340 / 34'], ['stage', 'Escena de apertura', 'El degradado se asienta en 2,4 s · palabras cada 90 ms · la superficie sube en 950 ms'], ['expand', 'Foto → destino', 'La tarjeta se expande a pantalla completa en 520 ms y se abre la pantalla real']],
        b: 'Actual', a: 'Next'
      },
      ra: {
        nextH: 'Decisiones de Holafly Next',
        dec: [
          ['Ambiente de marca, no un header', 'La parte superior de la Home es una superficie blossom que reúne saludo, estado y acciones; el panel blanco sube sobre ella. La identidad sale del campo de color y la tipografía, no de la decoración.'],
          ['Sin anillo', 'Los medidores circulares sugerían consumo donde no lo hay (Ilimitado) y hacían que cada estado pareciera la esfera de un reloj. Cada plan recibe el indicador que pide su regla.'],
          ['Familia de iconos propia', 'Un set en grid 24 y trazo 1,75 sustituye a Material Symbols dentro del concepto, para que el producto deje de verse genérico. Es una propuesta para Volare, no un asset oficial.'],
          ['Números y Kit de viaje en la barra', 'El Perfil pasó al avatar de la top bar; la barra lleva Inicio, Compras, Números y Kit de viaje, con HolaCoins como orbe aparte. Números y Kit de viaje abren contenido del Lab y lo indican: no están en Producción.'],
          ['Imágenes con licencia', 'Dos fotografías de destino (CC BY-SA, con crédito en la tarjeta). El resto usa ilustraciones y banderas de Volare.'],
          ['Cinematográfico, una sola vez', 'La Home se abre como una secuencia de títulos: una malla suave de tonos de Volare se asienta y luego acompaña al scroll, el saludo llega palabra a palabra en Modern Era Light, la superficie del plan sube y su nombre se revela línea a línea. Los capítulos aparecen al llegar a ellos; la fotografía destacada hace un push-in una vez y se mueve dentro de su marco; las tarjetas con foto se expanden hacia el destino antes de abrir la pantalla de Main. Nada se repite en bucle y, con movimiento reducido, se ve el fotograma final.'],
          ['Propuestas a Volare', 'Los radios 26–30 y un material translúcido para la navegación quedan fuera de la escala actual; están marcados como propuestas a documentar antes de cualquier desarrollo.']
        ],
        reviewH: 'Revisión independiente'
      }
    }
  };
})();
(function () {
  const S = window.HR.SHELL;
  const add = (l, grp, a, b) => { if (!S[l]) return; S[l].st.grp.re = grp; S[l].stateNames['re-active'] = a; S[l].stateNames['re-multi'] = b; };
  add('en', 'Reusable eSIM · M02', ['Reusable eSIM · in use', 'Roadmap M02 · France, day 3 of 5'], ['Reusable eSIM · 2 destinations', 'Roadmap M02 · France + Japan pending']);
  add('pt', 'eSIM reutilizável · M02', ['eSIM reutilizável · em uso', 'Roadmap M02 · França, dia 3 de 5'], ['eSIM reutilizável · 2 destinos', 'Roadmap M02 · França + Japão pendentes']);
  add('es', 'eSIM reutilizable · M02', ['eSIM reutilizable · en uso', 'Roadmap M02 · Francia, día 3 de 5'], ['eSIM reutilizable · 2 destinos', 'Roadmap M02 · Francia + Japón pendientes']);
})();
