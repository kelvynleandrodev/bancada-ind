/**
 * BANCADA IND — Catálogo curado de produtos reais do Mercado Livre Brasil,
 * dicas técnicas e notícias do setor industrial.
 *
 * Preços são faixas/referências aproximadas pesquisadas em dezembro/2026
 * e podem variar no Mercado Livre conforme vendedor e estoque.
 */

window.BANCADA_DATA = {
  brand: {
    name: 'BANCADA',
    accent: 'IND',
    tagline: 'Engenharia de Manutenção, Instrumentação & Curadoria Industrial'
  },

  scenes: [
    {
      id: 'crane',
      index: '01',
      title: 'Pátio Industrial • Ponte Rolante',
      shortTitle: 'Ponte Rolante',
      subtitle: 'Visão lateral direita — transporte contínuo de bobina do Ponto A ao Ponto B',
      bg: 'assets/bg_crane_lateral.jpg',
      durationMs: 16000
    },
    {
      id: 'conveyor',
      index: '02',
      title: 'Linha Fabril • Esteira Transportadora',
      shortTitle: 'Esteira',
      subtitle: 'Transporte modular de motores e gabinetes com inspeção óptica a laser',
      bg: 'assets/bg_conveyor_hall.jpg',
      durationMs: 14000
    },
    {
      id: 'robotics',
      index: '03',
      title: 'Célula Industrial • Solda Robotizada',
      shortTitle: 'Solda Robótica',
      subtitle: 'Braços articulados de 6 eixos em ciclo de soldagem sobre mesas de gabarito',
      bg: 'assets/bg_robotics_bay.jpg',
      durationMs: 14000
    },
    {
      id: 'agv',
      index: '04',
      title: 'Logística 4.0 • AGVs Autônomos',
      shortTitle: 'Logística AGV',
      subtitle: 'Corredor de alta densidade com shuttles guiados e transelevador superior',
      bg: 'assets/bg_agv_warehouse.jpg',
      durationMs: 14000
    }
  ],

  tracks: [
    {
      id: 'medicao',
      code: 'TRILHA 01',
      title: 'Medição & Elétrica',
      shortTitle: 'Medição & Elétrica',
      tagline: 'Multímetros True RMS, alicates, megômetros e isolação NR-10',
      poster: 'assets/poster_medicao.jpg',
      description: 'Instrumentos essenciais para diagnóstico seguro em painéis, motores trifásicos e QGBTs com certificação de categoria.'
    },
    {
      id: 'mecanica',
      code: 'TRILHA 02',
      title: 'Manutenção Mecânica',
      shortTitle: 'Mecânica & Torque',
      tagline: 'Torquímetros calibrados, chaves de impacto brushless e metrologia',
      poster: 'assets/poster_mecanica.jpg',
      description: 'Ferramental robusto para aperto controlado, desmontagem pesada e controle dimensional na oficina industrial.'
    },
    {
      id: 'preditiva',
      code: 'TRILHA 03',
      title: 'Termografia & Preditiva',
      shortTitle: 'Preditiva & IR',
      tagline: 'Câmeras térmicas, pirômetros laser e análise de vibração portátil',
      poster: 'assets/poster_preditiva.jpg',
      description: 'Detecte pontos quentes, folgas mecânicas e falhas em rolamentos antes da parada não programada da linha.'
    },
    {
      id: 'eletronica',
      code: 'TRILHA 04',
      title: 'Eletrônica & Bancada',
      shortTitle: 'Eletrônica & Lab',
      tagline: 'Osciloscópios 100MHz, retrabalho SMD e fontes assimétricas',
      poster: 'assets/poster_eletronica.jpg',
      description: 'Equipamentos de bancada para reparo de inversores de frequência, placas de CLP, IHMs e fontes chaveadas.'
    },
    {
      id: 'automacao',
      code: 'TRILHA 05',
      title: 'Automação & Redes',
      shortTitle: 'Automação & Rede',
      tagline: 'Qualificadores de cabos, rastreadores de falha e torque leve',
      poster: 'assets/poster_automacao.jpg',
      description: 'Diagnóstico rápido de redes Profinet/Ethernet industrial, identificação de fiação em bandejas e montagem limpa.'
    }
  ],

  items: [
    // ==================== TRILHA 01: MEDIÇÃO & ELÉTRICA ====================
    {
      id: 'ml-minipa-et2042f',
      priceNum: 310,
      partCode: 'MLB23529450',
      trackId: 'medicao',
      type: 'product',
      brand: 'Minipa',
      title: 'Multímetro Digital Portátil True RMS ET-2042F CAT III 600V',
      subtitle: '6000 contagens, Duty Cycle, Linha Viva, Data Hold e continuidade para bancada e campo.',
      specs: ['True RMS', 'CAT III 600V', '6000 contagens', 'Linha Viva'],
      priceRef: 'R$ 260 – R$ 360 (ref.)',
      rating: 'Custo-benefício',
      thumbnail: 'assets/poster_medicao.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/multimetro-digital-portatil-et-2042f-minipa/p/MLB23529450',
      linkedinHook: 'Erro clássico em painel com inversor: medir saída PWM com multímetro comum (não True RMS).',
      featured: true,
      mlNote: 'Página de catálogo MLB23529450 — gere seu link meli.la no painel de afiliados do ML.'
    },
    {
      id: 'ml-fluke-117',
      priceNum: 1821,
      partCode: 'LISTA-F117',
      trackId: 'medicao',
      type: 'product',
      brand: 'Fluke',
      title: 'Multímetro Digital True RMS Fluke 117 (VoltAlert)',
      subtitle: 'Padrão industrial com detecção sem contato e baixa impedância LoZ contra tensões fantasma.',
      specs: ['True RMS', 'LoZ Anti-Fantasma', 'VoltAlert', 'CAT III 600V'],
      priceRef: 'R$ 1.821 (ref. ML)',
      rating: 'Padrão Ouro',
      thumbnail: 'assets/thumb_bench_news.jpg',
      mlUrl: 'https://lista.mercadolivre.com.br/mult%C3%ADmetro-digital-fluke-117',
      linkedinHook: 'Por que técnicos de elétrica industrial pagam mais em um Fluke 117? A função LoZ evita horas caçando tensão fantasma.'
    },
    {
      id: 'ml-fluke-302plus',
      priceNum: 1320,
      partCode: 'MLB21090756',
      trackId: 'medicao',
      type: 'product',
      brand: 'Fluke',
      title: 'Alicate Amperímetro Digital Fluke 302+ 400A CAT III 600V',
      subtitle: 'Compacto para barramentos apertados, mede corrente CA até 400A e tensão até 600V com backlight.',
      specs: ['400A CA', 'Garra 30 mm', 'CAT III 600V', 'Backlight'],
      priceRef: 'R$ 1.150 – R$ 1.490 (ref.)',
      rating: 'Mais procurado',
      thumbnail: 'assets/poster_medicao.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/alicate-amperimetro-digital-fluke-302-plus-400a/p/MLB21090756',
      linkedinHook: 'Na rotina de QGBT, garra larga demais trava tudo. Um alicate compacto CAT III agiliza a inspeção com segurança.'
    },
    {
      id: 'ml-fluke-1507',
      priceNum: 6620,
      partCode: 'MLB22801007',
      trackId: 'medicao',
      type: 'product',
      brand: 'Fluke',
      title: 'Megômetro Digital de Isolamento 1000V Fluke 1507',
      subtitle: 'Ensaio de isolação em motores, transformadores e cabos com cálculo automático de IP e DAR.',
      specs: ['50V a 1000V', 'IP / DAR Auto', 'CAT IV 600V', 'Sonda remota'],
      priceRef: 'R$ 6.230 – R$ 7.010 (ref.)',
      rating: 'Ticket Alto',
      thumbnail: 'assets/thumb_predictive_guide.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/megometro-digital-para-teste-de-isolamento-1000v-fluke-1507/p/MLB22801007',
      linkedinHook: 'Antes de religar um motor após manutenção em área úmida, o índice de polarização no megômetro pode salvar o rebobinamento.'
    },
    {
      id: 'ml-tramontina-nr10',
      priceNum: 186,
      partCode: 'MLB77221382',
      trackId: 'medicao',
      type: 'product',
      brand: 'Tramontina PRO',
      title: 'Jogo de Chaves Isoladas 1000V IEC 60900 (6 Peças) 44347221',
      subtitle: 'Hastes testadas individualmente até 1000V CA conforme NR-10 para intervenção em baixa tensão.',
      specs: ['1000V CA', 'IEC 60900', '6 peças', 'NR-10'],
      priceRef: 'R$ 186 (ref. ML)',
      rating: 'Essencial NR-10',
      thumbnail: 'assets/thumb_bench_news.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/jogo-de-chaves-isoladas-1000v-iec-6-pecas-tramontina-pro/p/MLB77221382',
      linkedinHook: 'Fita isolante na haste da chave não é isolação certificada. Ferramenta IEC 60900 é o mínimo em manutenção elétrica.'
    },
    {
      id: 'tip-cat3-cat4',
      trackId: 'medicao',
      type: 'tip',
      title: 'Guia Rápido: CAT II, CAT III ou CAT IV — como não errar na escolha do multímetro',
      subtitle: 'Entenda a energia de arco elétrico em cada ponto da planta e escolha a proteção certa.',
      readTime: '4 min',
      date: 'Dez 2026',
      thumbnail: 'assets/thumb_bench_news.jpg',
      linkedinHook: 'Um multímetro barato CAT II dentro de um QGBT é um risco real de arco elétrico. Veja o mapa de categorias em 60 segundos.',
      body: [
        'Muitos técnicos escolhem o multímetro apenas pelo número de contagens ou preço, mas o fator crítico de segurança em ambiente industrial é a **Categoria de Sobretensão (CAT)** definida pela norma IEC 61010.',
        '**CAT II**: circuitos conectados diretamente em tomadas de uso geral e bancadas protegidas (eletroeletrônicos, fontes monofásicas).',
        '**CAT III**: quadros de distribuição internos, barramentos trifásicos, alimentadores de motores e circuitos de iluminação industrial — aqui entram instrumentos como o **Minipa ET-2042F** e o **Fluke 117 / 302+**.',
        '**CAT IV**: origem da instalação, subestações de entrada, transformadores e ramais externos sujeitos a surtos diretos de alta energia. Para esse ponto, exija sempre certificação CAT IV 600V como o **Fluke 1507**.',
        '**Checklist rápido antes de comprar:** confirme se os fusíveis internos são HRC (alta capacidade de ruptura) e nunca confie em cabos de prova sem dupla isolação e proteção de dedos.'
      ],
      relatedIds: ['ml-minipa-et2042f', 'ml-fluke-117', 'ml-fluke-302plus']
    },
    {
      id: 'news-nr10-automacao',
      trackId: 'medicao',
      type: 'news',
      title: 'Mercado brasileiro de automação e instrumentação acelera demanda por diagnóstico remoto',
      subtitle: 'Complexidade de ativos e exigências de segurança impulsionam upgrades em manutenção elétrica.',
      readTime: '3 min',
      date: 'Out–Dez 2026',
      source: 'Radar Industrial',
      thumbnail: 'assets/bg_crane_lateral.jpg',
      linkedinHook: 'Plantas industriais no Brasil estão substituindo o "apaga incêndio" por medição padronizada e diagnóstico confiável.',
      body: [
        'Relatórios do setor publicados no fim de 2026 apontam crescimento consistente na demanda brasileira por automação, segurança operacional e instrumentação de campo.',
        'Com o aumento de inversores de frequência, soft-starters e cargas não lineares nas fábricas, medições sem tecnologia **True RMS** e sem acompanhamento de isolação vêm gerando falsos diagnósticos e trocas desnecessárias de componentes.',
        'Para equipes de manutenção enxutas, padronizar kits com alicate amperímetro confiável, chaves isoladas **IEC 60900** e rotinas trimestrais de resistência de isolação se tornou o caminho mais rápido para reduzir paradas imprevistas.'
      ],
      relatedIds: ['ml-fluke-302plus', 'ml-fluke-1507', 'ml-tramontina-nr10']
    },

    // ==================== TRILHA 02: MANUTENÇÃO MECÂNICA ====================
    {
      id: 'ml-tramontina-torq-200',
      priceNum: 685,
      partCode: 'MLB44049334',
      trackId: 'mecanica',
      type: 'product',
      brand: 'Tramontina PRO',
      title: 'Torquímetro de Estalo 1/2" 20–200 Nm Tramontina PRO 44509/301',
      subtitle: 'Cabeça forjada em aço cromo-vanádio, escala precisa para flanges, mancais e bases de motores.',
      specs: ['Encaixe 1/2"', '20–200 Nm', 'Cr-V', 'Estalo'],
      priceRef: 'R$ 580 – R$ 790 (ref.)',
      rating: 'Alta procura',
      thumbnail: 'assets/poster_mecanica.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/torquimetro-de-estalo-20-200nm-tramontina-pro-44509301/p/MLB44049334',
      linkedinHook: 'Parafuso de flange frouxo gera vibração; apertado no "braço" cisalha na partida. Torqueamento não é luxo, é confiabilidade.'
    },
    {
      id: 'ml-dewalt-dcf896',
      priceNum: 1775,
      partCode: 'MLB51865614',
      trackId: 'mecanica',
      type: 'product',
      brand: 'DeWalt',
      title: 'Chave de Impacto 1/2" 20V MAX Brushless DeWalt DCF896',
      subtitle: 'Motor sem escovas para desmontagem ágil de parafusos pesados em máquinas, estruturas e pátios.',
      specs: ['20V Brushless', 'Encaixe 1/2"', 'Alto Torque', 'Sem fio'],
      priceRef: 'R$ 1.399 – R$ 2.150 (ref.)',
      rating: 'Favorito de Campo',
      thumbnail: 'assets/poster_mecanica.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/chave-de-impacto-dewalt-bateria-5ah-dcf896-12-brushless-cor-amarelo/p/MLB51865614',
      linkedinHook: 'Trocar mangueira pneumática em parada de linha rouba minutos preciosos. Chave de impacto brushless a bateria virou padrão em campo.'
    },
    {
      id: 'ml-mitutoyo-paquimetro',
      priceNum: 840,
      partCode: 'MLB42195716',
      trackId: 'mecanica',
      type: 'product',
      brand: 'Mitutoyo',
      title: 'Paquímetro Digital Aço Inox 150 mm Mitutoyo 500-171-30',
      subtitle: 'Resolução 0,01 mm, exatidão ±0,02 mm e saída de dados SPC para controle dimensional confiável.',
      specs: ['0–150 mm', '0,01 mm', '±0,02 mm', 'Aço Inox'],
      priceRef: 'R$ 840 (ref. ML)',
      rating: 'Metrologia',
      thumbnail: 'assets/bg_conveyor_hall.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/paquimetro-digital-mitutoyo-150mm-modelo-500-171-30-aco-inox/p/MLB42195716',
      linkedinHook: 'Reaproveitar eixo ou rolamento sem conferir tolerância centesimal com paquímetro confiável custa caro em retrabalho.'
    },
    {
      id: 'ml-gedore-red-100',
      priceNum: 815,
      partCode: 'MLBU3104113470',
      trackId: 'mecanica',
      type: 'product',
      brand: 'Gedore Red',
      title: 'Jogo de Ferramentas Maleta Completa 100 Peças Gedore Red',
      subtitle: 'Soquetes, catracas e chaves para montagem rápida de kits de intervenção mecânica industrial.',
      specs: ['100 peças', 'Maleta rígida', 'Soquetes 1/2"', 'Oficina'],
      priceRef: 'R$ 650 – R$ 980 (ref.)',
      rating: 'Kit Completo',
      thumbnail: 'assets/poster_mecanica.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/jogo-ferramentas-maleta-completa-100-pecas-gedore-red/up/MLBU3104113470',
      linkedinHook: 'Tempo médio de reparo (MTTR) cai muito quando o técnico sai para o atendimento com maleta padronizada em vez de ferramentas soltas.'
    },
    {
      id: 'tip-torque-checklist',
      trackId: 'mecanica',
      type: 'tip',
      title: 'Como conservar seu torquímetro de estalo para manter a calibração por mais tempo',
      subtitle: '4 hábitos simples que evitam descalibração silenciosa em oficinas e paradas programadas.',
      readTime: '3 min',
      date: 'Dez 2026',
      thumbnail: 'assets/poster_mecanica.jpg',
      linkedinHook: 'Guardar torquímetro tensionado no final do turno destrói a calibração da mola interna em poucos meses.',
      body: [
        '1. **Zere sempre após o uso**: retorne o tambor à marca mínima da escala antes de guardar na maleta para alívio da mola interna.',
        '2. **Nunca use como chave de desaperto**: para soltar porcas travadas ou oxidadas, use cabo de força ou chave de impacto (**DeWalt DCF896**) e reserve o torquímetro apenas para o aperto final.',
        '3. **Apenas um estalo**: após ouvir o clique mecânico, pare imediatamente. Puxar novamente gera sobretorque real acima do ajuste.',
        '4. **Calibração periódica**: em ambientes industriais com auditoria de qualidade, estabeleça rastreabilidade anual (ou a cada 5.000 ciclos) conforme ISO 6789.'
      ],
      relatedIds: ['ml-tramontina-torq-200', 'ml-dewalt-dcf896', 'ml-mitutoyo-paquimetro']
    },

    // ==================== TRILHA 03: TERMOGRAFIA & PREDITIVA ====================
    {
      id: 'ml-unit-uti260b',
      priceNum: 2128,
      partCode: 'MLB25908475',
      trackId: 'preditiva',
      type: 'product',
      brand: 'UNI-T',
      title: 'Câmera Térmica Termográfica UNI-T UTi260B (256×192 px)',
      subtitle: 'Faixa de -20°C a 550°C, IP65 e imagem mesclada para varredura em quadros elétricos e motores.',
      specs: ['256×192 px', '-20 a 550°C', 'IP65', 'Fusão IR'],
      priceRef: 'R$ 1.899 – R$ 2.356 (ref.)',
      rating: 'Campeã de ROI',
      thumbnail: 'assets/poster_preditiva.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/camera-termica-uni-t-uti260b-termografica-256x192-resolucao/p/MLB25908475',
      linkedinHook: 'Um único borne solto encontrado antes de derreter o contator paga uma câmera térmica 256×192 inteira.',
      featured: true
    },
    {
      id: 'ml-fluke-62max',
      priceNum: 610,
      partCode: 'MLB6247842438',
      trackId: 'preditiva',
      type: 'product',
      brand: 'Fluke',
      title: 'Termômetro Infravermelho Industrial Mira Laser Fluke 62 MAX',
      subtitle: 'Relação distância/ponto 10:1, vedação contra poeira e resistência a quedas de até 3 metros.',
      specs: ['-22 a +500°C', 'Óptica 10:1', 'IP54', 'Queda 3 m'],
      priceRef: 'R$ 609,90 (ref. ML)',
      rating: '+500 vendidos',
      thumbnail: 'assets/thumb_predictive_guide.jpg',
      mlUrl: 'https://produto.mercadolivre.com.br/MLB-6247842438-termmetro-infravermelho-industrial-fluke-62-max-faixa-de-a-_JM',
      linkedinHook: 'Na ronda diária de utilidades, um pirômetro Fluke 62 MAX no bolso detecta aquecimento em mancais e purgadores em segundos.'
    },
    {
      id: 'ml-minipa-mva400',
      priceNum: 2273,
      partCode: 'MLBU3928459262',
      trackId: 'preditiva',
      type: 'product',
      brand: 'Minipa',
      title: 'Medidor de Vibração Digital Portátil Minipa MVA-400',
      subtitle: 'Leitura de aceleração, velocidade e deslocamento para acompanhamento rápido de máquinas rotativas.',
      specs: ['RMS Vibração', 'Mancais/Motores', 'Portátil', 'Preditiva'],
      priceRef: 'R$ 2.273 (ref. ML)',
      rating: 'Diagnóstico',
      thumbnail: 'assets/thumb_predictive_guide.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/medidor-de-vibracao-digital-portatil-mva400-minipa/up/MLBU3928459262',
      linkedinHook: 'Medir vibração global (mm/s RMS) uma vez por semana já revela desalinhamento e folga antes da quebra do rolamento.'
    },
    {
      id: 'tip-emissividade',
      trackId: 'preditiva',
      type: 'tip',
      title: 'Termografia sem armadilha: por que aço polido e barramentos de cobre enganam a câmera',
      subtitle: 'Ajuste corretamente a emissividade antes de condenar um disjuntor ou redutor no laudo.',
      readTime: '4 min',
      date: 'Dez 2026',
      thumbnail: 'assets/poster_preditiva.jpg',
      linkedinHook: 'Já mediu um barramento de cobre pelando e a câmera marcou 38°C? O erro quase sempre está na emissividade.',
      body: [
        'Metais brilhantes como alumínio, inox polido e barramentos de cobre nus têm **baixa emissividade (0,05 a 0,25)** — eles funcionam como espelhos térmicos e refletem a temperatura do ambiente ao redor.',
        '**Como corrigir na prática:** sempre que seguro e com o equipamento desenergizado, aplique um pedaço de fita isolante preta fosca (emissividade ~0,95) ou use como referência a área pintada/oxidada adjacente.',
        'Em painéis elétricos, compare sempre fases irmãs sob **mesma carga** (Delta T). Diferenças acima de 10°C–15°C já indicam aperto deficiente, oxidação ou sobrecarga localizada.',
        'A resolução de **256×192 px** (como na UNI-T UTi260B) faz enorme diferença em quadros com disjuntores estreitos, evitando subestimar a temperatura real do ponto quente.'
      ],
      relatedIds: ['ml-unit-uti260b', 'ml-fluke-62max', 'ml-minipa-mva400']
    },
    {
      id: 'news-preditiva-mercado',
      trackId: 'preditiva',
      type: 'news',
      title: 'Mercado global de manutenção preditiva projeta avanço rumo a US$ 97 bi até 2034',
      subtitle: 'Integração entre coleta portátil, sensores IoT e gêmeos digitais reduz paradas em até 50%.',
      readTime: '4 min',
      date: 'Nov 2026',
      source: 'Anuário Técnico / Revista Tópicos',
      thumbnail: 'assets/thumb_predictive_guide.jpg',
      linkedinHook: 'Mesmo com IA e gêmeos digitais em alta, a base da confiabilidade continua sendo dado bom coletado em campo.',
      body: [
        'Publicações técnicas brasileiras de novembro de 2026 destacam o salto projetado para o mercado de manutenção preditiva, impulsionado pela redução do custo de sensores e pela busca por disponibilidade operacional.',
        'Em linhas contínuas onde uma hora parada pode custar milhares de reais, elevar a disponibilidade de 97,5% para 98,75% já representa ganhos mensais substanciais — mas especialistas alertam: algoritmos não substituem inspeção presencial validada.',
        'O primeiro passo realista para pequenas e médias indústrias continua sendo **engenharia de confiabilidade básica**: mapear ativos críticos, padronizar rondas com termômetro IR, câmera térmica e vibrômetro, e registrar histórico no CMMS.'
      ],
      relatedIds: ['ml-unit-uti260b', 'ml-minipa-mva400']
    },

    // ==================== TRILHA 04: ELETRÔNICA & BANCADA ====================
    {
      id: 'ml-rigol-ds1104z',
      priceNum: 5420,
      partCode: 'MLB29263398',
      trackId: 'eletronica',
      type: 'product',
      brand: 'Rigol',
      title: 'Osciloscópio Digital Rigol DS1104Z Plus 100 MHz 4 Canais 1 GSa/s',
      subtitle: 'Análise simultânea de barramentos PWM, trigger serial e fontes chaveadas em reparos industriais.',
      specs: ['100 MHz', '4 Canais', '1 GSa/s', 'USB / LAN'],
      priceRef: 'R$ 4.300 – R$ 6.541 (ref.)',
      rating: 'Bancada Pro',
      thumbnail: 'assets/poster_eletronica.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/osciloscopio-digital-rigol-ds1104z-plus-100mhz-4-canais-1gsas-usb-lan/p/MLB29263398',
      linkedinHook: 'Diagnosticar driver IGBT de inversor industrial sem 4 canais de osciloscópio é trabalhar no escuro.'
    },
    {
      id: 'ml-hikari-hk939',
      priceNum: 1599,
      partCode: 'MLB1566582671',
      trackId: 'eletronica',
      type: 'product',
      brand: 'Hikari',
      title: 'Estação de Retrabalho SMD Digital Ar Quente Hikari HK-939 PRO',
      subtitle: 'Controle digital preciso de temperatura e vazão para remoção segura de CIs e componentes SMD.',
      specs: ['Ar Quente SMD', 'Controle Digital', 'ESD Safe', 'Bancada'],
      priceRef: 'R$ 1.599 (ref. ML)',
      rating: 'Conserto Placas',
      thumbnail: 'assets/poster_eletronica.jpg',
      mlUrl: 'https://produto.mercadolivre.com.br/MLB-1566582671-estaco-de-retrabalho-em-smd-digital-hikari-hk-939-pro-_JM',
      linkedinHook: 'Reparar placa de CLP ou fonte industrial exige temperatura estável para não levantar trilha de cobre.'
    },
    {
      id: 'ml-minipa-mps3005b',
      priceNum: 899,
      partCode: 'LISTA-MPS3005',
      trackId: 'eletronica',
      type: 'product',
      brand: 'Minipa',
      title: 'Fonte de Alimentação Digital de Bancada 30V 5A Minipa MPS-3005B',
      subtitle: 'Display de 4 dígitos com limitação de corrente (CC/CV) para energizar placas em teste sem risco.',
      specs: ['0–30V DC', '0–5A', '4 dígitos', 'CC/CV'],
      priceRef: 'R$ 839 – R$ 959 (ref.)',
      rating: 'Indispensável',
      thumbnail: 'assets/thumb_bench_news.jpg',
      mlUrl: 'https://lista.mercadolivre.com.br/fonte-de-bancada-3005-minipa',
      linkedinHook: 'Antes de ligar uma placa suspeita direto na rede, use uma fonte assimétrica com limite de corrente e evite fumaça cara.'
    },
    {
      id: 'tip-inversor-bancada',
      trackId: 'eletronica',
      type: 'tip',
      title: 'Rotina segura para reparar inversores de frequência e fontes chaveadas na bancada',
      subtitle: 'Passos práticos para evitar queimar o módulo de potência no primeiro teste após a troca.',
      readTime: '5 min',
      date: 'Dez 2026',
      thumbnail: 'assets/poster_eletronica.jpg',
      linkedinHook: 'Trocou capacitor e IGBT, energizou direto e estourou tudo de novo? O teste de bancada começa sem potência plena.',
      body: [
        '1. **Descarregue o barramento DC** e valide a tensão residual com multímetro antes de encostar a mão ou ponteira.',
        '2. **Meça a frio**: teste ponte retificadora, diodos de roda livre e gates dos IGBTs com escala de diodo.',
        '3. **Alimente o circuito de controle primeiro** usando fonte assimétrica regulada (**Minipa MPS-3005B**) com corrente limitada.',
        '4. **Verifique o pulso PWM** no **osciloscópio** antes de aplicar tensão nominal. Sinais assimétricos ou ruído excessivo revelam driver defeituoso que destruiria um IGBT novo instantaneamente.'
      ],
      relatedIds: ['ml-rigol-ds1104z', 'ml-minipa-mps3005b', 'ml-hikari-hk939']
    },

    // ==================== TRILHA 05: AUTOMAÇÃO & REDES ====================
    {
      id: 'ml-fluke-linkiq',
      priceNum: 15072,
      partCode: 'MLB44965825',
      trackId: 'automacao',
      type: 'product',
      brand: 'Fluke Networks',
      title: 'Kit Qualificador Testador de Cabo e Rede Fluke Networks LinkIQ',
      subtitle: 'Valida velocidade até 10G, distância até falha, PoE ativo e gera relatórios de comissionamento.',
      specs: ['Até 10G', 'PoE Load Test', 'Distância Falha', 'LinkWare'],
      priceRef: 'R$ 15.072 (ref. ML)',
      rating: 'Enterprise / B2B',
      thumbnail: 'assets/poster_automacao.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/fluke-networks-linkiq-kit-qualificador-testador-de-cabo-e-rede/p/MLB44965825',
      linkedinHook: 'Perda intermitente de pacote em rede Profinet derruba célula inteira. Qualificador de cabo separa problema físico de software em 30s.'
    },
    {
      id: 'ml-fluke-2052',
      priceNum: 0,
      partCode: 'MLB40348607',
      trackId: 'automacao',
      type: 'product',
      brand: 'Fluke',
      title: 'Kit Localizador de Cabos Avançado Fluke 2052 (5353853)',
      subtitle: 'Rastreia condutores energizados ou desenergizados em bandejas lotadas, dutos e paredes industriais.',
      specs: ['Energizado/Off', 'CAT IV 600V', 'Sensor Smart', 'Maleta'],
      priceRef: 'Sob consulta ML',
      rating: 'Comissionamento',
      thumbnail: 'assets/poster_automacao.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/kit-localizador-de-cabos-avancado-2052-fluke-5353853/p/MLB40348607',
      linkedinHook: 'Planta antiga sem identificação nas anilhas? Um rastreador CAT IV evita desligar o circuito errado no meio do turno.'
    },
    {
      id: 'ml-tramontina-torq-50',
      priceNum: 570,
      partCode: 'MLB43203296',
      trackId: 'automacao',
      type: 'product',
      brand: 'Tramontina PRO',
      title: 'Torquímetro de Estalo 3/8" 5–50 Nm Tramontina PRO 44509/200',
      subtitle: 'Torque leve e médio preciso para bornes de potência, quadros de automação e suportes de sensores.',
      specs: ['Encaixe 3/8"', '5–50 Nm', 'Cr-V', 'Estalo'],
      priceRef: 'R$ 490 – R$ 650 (ref.)',
      rating: 'Montagem Painel',
      thumbnail: 'assets/poster_automacao.jpg',
      mlUrl: 'https://www.mercadolivre.com.br/torquimetro-de-estalo-5-50nm-tramontina-pro-44509200/p/MLB43203296',
      linkedinHook: 'Aperto excessivo em borne de CLP trinca a carcaça; aperto fraco gera aquecimento. Torque controlado fecha essa conta.'
    },
    {
      id: 'news-afiliados-ml',
      trackId: 'automacao',
      type: 'news',
      title: 'Nota para Operação: Como funciona a atribuição do Programa de Afiliados Mercado Livre',
      subtitle: 'Janela de clique de 24h, prazo de validação e melhores práticas para converter tráfego do LinkedIn.',
      readTime: '3 min',
      date: 'Dez 2026',
      source: 'Playbook do Projeto',
      thumbnail: 'assets/bg_agv_warehouse.jpg',
      linkedinHook: 'Por que um portal editorial + dicas técnicas converte muito melhor que postar link encurtado solto no feed do LinkedIn?',
      body: [
        'De acordo com as regras públicas do **Programa de Afiliados e Criadores do Mercado Livre**, a comissão de uma venda válida exige que a compra ocorra dentro de **24 horas após o clique** no link personalizado gerado no painel do afiliado (`meli.la`).',
        'A validação financeira também considera que o pedido não seja cancelado ou devolvido durante a janela de Compra Protegida (até 60 dias).',
        '**Por que essa estratégia com site próprio funciona no LinkedIn:** o algoritmo penaliza alcance de posts com link externo direto para e-commerce e o público B2B ignora spam. Publicando o **diagnóstico técnico no feed** e convidando para ler o checklist completo no seu portal (**BANCADA IND**), você constrói autoridade e envia cliques altamente qualificados para o Mercado Livre.'
      ],
      relatedIds: ['ml-fluke-linkiq', 'ml-tramontina-torq-50', 'ml-fluke-2052']
    }
  ]
};
