export const CONFIG = {
  area: {
    largura: 3,
    profundidade: 3,
    margemAviso: 0.3,
    histerese: 0.1,
    semMaoNaBanda: ['vestiario'],
  },

  escala: 2,

  computador: {
    aceleracaoAndar: 8,
    aceleracaoVestiario: 16,
    aceleracaoDevagar: 3,
    // Vendado, o mouse gira a câmera nesta fração da velocidade normal (no escuro, girar rápido desorienta).
    sensibilidadeVendado: 0.45,
  },

  gol: {
    largura: 3.66,
    altura: 2.14,
    raioTrave: 0.04,
    profundidadeRede: 1,
  },

  campo: {
    comprimento: 40,
    largura: 20,
  },

  bola: {
    raio: 0.1,
    modelo: 'src/assets/modelos/bola_guizo.glb',
    // Distância (no jogo) entre a pessoa e a bola para o E preparar o chute; raioSaida é onde ela "solta" a bola.
    raioAlcance: 0.8,
    raioSaida: 1.1,
    posicaoTutorial: { x: 0, z: -1 },
    velocidadePasseio: 0.7,
    fatorPertoPasseio: 0.3,
    sorteio: {
      margemBorda: 0.5,
      distanciaMinima: 0.75,
      tentativas: 30,
    },
  },

  chute: {
    maos: 'ambas',
    direcaoPor: 'controle',
    velocidade: 6,
    velocidadeAerea: 14,
    minimoHorizontal: 0.3,
    mira: { alturaMaxima: 6, distanciaSemGol: 6, distanciaMaxima: 30 },
    vibracao: { intensidade: 0.8, duracaoMs: 80 },
    vibracaoPreparo: { intensidade: 0.3, duracaoMs: 40 },
    prazoMs: { fase2: 5000, fase3: 4000 },
    prazoDesde: { fase2: 'preparo', fase3: 'liberacao' },
    aviso: {
      fases: ['fase2'],
      preparado: 'Chute preparado',
      desfeito: 'Volte à bola',
      segundos: '{s} s para chutar',
      urgenteMs: 1000,
      cores: { normal: '#ffd21f', urgente: '#ff5a5a' },
    },
    guia: {
      fases: {},
      toleranciaGraus: 10,
      cores: { gol: '#3ddc84', trave: '#ffd21f', fora: '#ff5a5a', neutra: '#ffffff' },
    },
  },

  fisica: {
    desaceleracao: 1.2,
    velocidadeParada: 0.05,
    dtMaximo: 0.05,
    tempoMaximo: 8,
    restituicaoTrave: 0.5,
    restituicaoBanda: 0.6,
    gravidade: 9.81,
    restituicaoChao: 0.45,
    retencaoQuique: 0.8,
    quiqueMinimo: 0.6,
  },

  cobranca: {
    roteiro: [
      { emMs: 0, onde: 'trave-esquerda' },
      { emMs: 1500, onde: 'trave-direita' },
      { emMs: 3000, onde: 'apito' },
    ],
    pulso: {
      ativo: false,
      duracaoMs: 2200,
      aneis: 3,
      atrasoMs: 250,
      entrada: 0.15,
    },
    semChamador: ['penalti'],
  },

  tentativas: {
    tutorial: 1,
    fase2: 2,
    fase3: 3,
    pausaMs: 4000,
  },

  registro: {
    intervaloTrajetoMs: 100,
  },

  pontuacao: {
    fases: ['fase2', 'fase3'],
    gol: 100,
    tempo: { maximo: 50, limiteMs: 30000 },
    mira: { maximo: 50, limiteGraus: 30 },
  },

  // Apresentação dos sons na entrada em campo, antes do treino, seguindo o mapa sonoro
  // (docs/MAPA-SONORO.md): cada som vem do lugar dele e aparece lá como ondas azuis, com uma frase
  // que diz de onde vem e para onde virar, e silêncio entre eles. Enter ou gatilho pulam.
  // id: estadio, guizo, rolando, chamador, apito, banda ou silencio.
  // toques: sons de uma vez, em ms desde o começo da etapa. onde: trave-esquerda, trave-direita,
  // arbitro, banda-esquerda ou banda-direita.
  apresentacaoSons: {
    esperaInicialMs: 1000,
    pausaEntreMs: 900,
    etapas: [
      {
        id: 'estadio',
        texto: 'Você está no centro da área,\nde frente para o gol.\nEm volta de você, o estádio.',
        duracaoMs: 4500,
      },
      {
        id: 'guizo',
        texto: 'Na sua frente, perto: o guizo da bola.\nÉ para ele que você vira e anda.',
        duracaoMs: 4500,
      },
      {
        id: 'rolando',
        texto: 'Quando a bola rola, o guizo muda.\nAcompanhe com a cabeça.',
        duracaoMs: 4500,
      },
      {
        id: 'chamador',
        texto: 'Na frente, longe: o chamador bate\nna trave esquerda e na direita.\nO gol fica no meio das duas batidas.',
        duracaoMs: 5500,
        toques: [
          { emMs: 700, onde: 'trave-esquerda' },
          { emMs: 1150, onde: 'trave-direita' },
          { emMs: 3000, onde: 'trave-esquerda' },
          { emMs: 3450, onde: 'trave-direita' },
        ],
      },
      {
        id: 'apito',
        texto: 'Atrás de você, à direita:\no apito do árbitro.\nEle abre cada tentativa.',
        duracaoMs: 4500,
        toques: [
          { emMs: 700, onde: 'arbitro' },
          { emMs: 2600, onde: 'arbitro' },
        ],
      },
      {
        id: 'banda',
        texto: 'Dos lados: a mão na banda\nmarca o limite da área.\nSe ouvir, volte para o centro.',
        duracaoMs: 4500,
        toques: [
          { emMs: 700, onde: 'banda-direita' },
          { emMs: 2300, onde: 'banda-esquerda' },
        ],
      },
      {
        id: 'silencio',
        texto: 'Durante a jogada, a torcida\nfica em silêncio.\nSó no gol ela pode gritar.',
        duracaoMs: 5000,
      },
    ],
    // Na etapa do silêncio, a torcida fica alta por este tempo e depois se cala.
    torcidaAltaMs: 2000,
    // Ondas de cada toque: quanto tempo ficam e o tamanho (maior nos sons longe).
    ondaDoToqueMs: 1600,
    escalaOndaPorMetro: 0.25,
    // Ondas da torcida: em volta da pessoa, nas arquibancadas, enquanto ela está alta.
    torcida: { distancia: 14, altura: 3, escala: 4 },
    distancia: 1.5,
    larguraRolando: 1.5,
    pular: 'Enter ou gatilho: pular',
    mostrarTextos: false,
  },

  // Ficha da peneira: aparece ao entrar no resultado e segue sozinha para o túnel. O texto é o mesmo para
  // qualquer placar. {placar} vira "Você fez X gols em Y pênaltis" (fase2 + fase3; ver textoFinal).
  ficha: {
    titulo: 'FICHA DA PENEIRA',
    linhas: [
      '{placar}.',
      'Valeram pontos os 5 chutes das fases 2 e 3.',
      '',
      'Você teve alguns minutos de treino.',
      'A seleção treina há anos para ouvir',
      'o guizo, o chamador e as traves.',
      '',
      'No jogo de verdade:',
      '· são dois tempos de 20 minutos',
      '· disputa de pênaltis tem 3 cobranças',
      '· o pênalti tem de sair em 4 segundos',
      '· a torcida fica em silêncio para o guizo ser ouvido',
      '',
      'Isto foi um exercício de um esporte,',
      'não como é ser cego.',
      '',
      'Assista: "Futebol de Cegos: O Jogo Mais Difícil"',
    ],
    largura: 1.15,
    tamanhoFonte: 38,
    distanciaTela: 1.3,
  },

  replay: {
    vista: { x: 0, y: 4, z: 7 },
    pausaFinalMs: 1500,
    cor: '#7fd8ff',
    corChute: '#ffd21f',
  },

  falas: {
    pastas: { tecnico: 'src/assets/audios/tecnico/', narrador: 'src/assets/audios/narrador/' },
    prefixoNarrador: 'atleta_',
    ativas: true,
    substituirTextos: true,
    volume: 0.9,
    abaixarFundoDb: 8,
    abaixarMs: 300,
    soltarMs: 500,
    esperaInicialMs: 1500,
    variantes: ['vest_04_sua_cabine', 'f1_08_andar', 'f1_10_chutar'],
    soQuest: ['vest_01_seguranca', 'vest_03_controles'],
    soPc: ['f1_09_bussola'],
    placares: { fim1: 1, fim2: 2, ficha: 5 },
    prioridades: { seguranca: 3, instrucao: 2, historia: 1, dica: 0 },
    fadeMs: { corte: 250, seguranca: 150, venda: 300 },
    treinoSegurarChute: true,
    // A primeira fala do treino ("Ouviu o apito?") espera este tempo depois do apito que abre a fase.
    depoisDoApitoMs: 1200,
    vestiario: {
      escuroMinimoMs: 800,
      esperaDepoisDaEntradaMs: 800,
      esperaEntradaMaxMs: 12000,
      cabine: {
        intervaloMs: 100,
        frenteMin: 0.1,
        frenteMax: 1.0,
        meiaLargura: 0.45,
        sairFrente: 1.3,
        sairMeiaLargura: 0.6,
        pararMs: 450,
        raioParado: 0.2,
        sairMs: 1200,
        olharGraus: 70,
        fadeMs: 400,
        cabineDoJogadorIntervaloMs: 20000,
        brilhoPlaca: 1.6,
      },
    },
    resultadoValidadeMs: 1000,
    contagemValidadeMs: 300,
    contagemCorteMs: 60,
    contagemAtrasoNoApitoMs: 0,
    volteValidadeMs: 500,
    dicaPerdidoMs: 20000,
    bandaIntervaloMs: 30000,
    aguardarMaxMs: 9000,
    respiroAntesDaCobrancaMs: 600,
    pararNoContinuarMs: 200,
    // Sem botão entre as fases e na ficha: depois da última fala, espera isto e segue sozinho.
    avancoDepoisDaFalaMs: 1200,
    // Plano B: sem voz (?falas=0 ou arquivo que não carregou), a tela fica este tempo e segue sozinha.
    avancoSemFalaMs: 12000,
    transicaoTunel: { escurecerMs: 1200, esperaAntesMs: 1500, esperaDepoisMs: 800, guardaMs: 400, despedidaMaxMs: 15000, ordem: 1020 },
  },

  intervalos: {
    proximidade: 50,
    area: 100,
    debugHud: 200,
    mira: 100,
  },

  modelos: {
    gol: 'src/assets/modelos/gol.glb',
    banda: 'src/assets/modelos/banda.glb',
    venda: 'src/assets/modelos/venda.glb',
    camisa: 'src/assets/modelos/camisa_brasil.glb',
    chuteiras: 'src/assets/modelos/chuteiras.glb',
    luvaGoleiro: 'src/assets/modelos/luva-goleiro.glb',
    camisetaDobrada: 'src/assets/modelos/camiseta_dobrada.glb',
    controleEsquerdo: 'src/assets/modelos/controle_meta_quest_esquerdo.glb',
    controleDireito: 'src/assets/modelos/controle_meta_quest_direito.glb',
  },

  sons: {
    pasta: 'src/assets/audios/',
    // Volume de tudo junto (0 a 1). Abaixa todos os sons na mesma proporção, sem mudar a mistura.
    volumeGeral: 0.5,
    volumeEfeitos: 1.6,
    foraDosEfeitos: ['ambiente', 'torcida'],
    // trecho: [início, fim] em segundos, para tocar só uma parte do arquivo.
    // laco: [início, fim] do trecho que repete.
    arquivos: {
      ambiente: { arquivo: 'campo/ambiente_arena.mp3', volume: 0.9 },
      apito: { arquivo: 'campo/apitos.mp3', trecho: [0.55, 1.9], volume: 0.8 },
      trave: { arquivo: 'campo/batida_trave.mp3', trecho: [0, 0.6], volume: 1 },
      // distanciaReferencia menor que a geral: o guizo cresce bem quando a pessoa chega perto.
      guizoParado: { arquivo: 'campo/guizo_parado.mp3', laco: [0, 1], volume: 1.8, distanciaReferencia: 0.6 },
      guizoRolando: { arquivo: 'campo/bola_guizo_rolando.wav', volume: 5, distanciaReferencia: 0.7 },
      chute: { arquivo: 'campo/chute_guizo.mp3', trecho: [0, 1], volume: 1 },
      chuteReplay: { arquivo: 'campo/chute_padrao.mp3', trecho: [0, 1], volume: 0.6 },
      maoLateral: { arquivo: 'campo/mao_lateral.mp3', volume: 1 },
      torcida: { arquivo: 'campo/torcida_vibrando.mp3', volume: 0.9, fadeMs: 1000, corteMs: 150 },
    },
    // Gravações do túnel que podem ainda não estar na pasta (lista em docs/PEDIDOS-TUNEL.md).
    // Quando o arquivo existe, toca; quando falta, o túnel segue em silêncio ou com o som feito
    // no código (o "ou" do evento do roteiro).
    opcionais: {
      voy1: { arquivo: 'voy1.mp3', volume: 1 },
      voy2: { arquivo: 'voy2.mp3', volume: 1 },
      patioCriancas: { arquivo: 'patio_criancas.mp3', volume: 0.7 },
      sinalEscola: { arquivo: 'sinal_escola.mp3', volume: 0.8 },
      ginasio70: { arquivo: 'ginasio_70.mp3', volume: 0.7 },
      radioNarrador: { arquivo: 'radio_narrador.mp3', volume: 1 },
      torcidaShh: { arquivo: 'torcida_shh.mp3', volume: 1 },
      chuvaEstadio: { arquivo: 'chuva_estadio.mp3', volume: 0.9 },
      locutorParis: { arquivo: 'locutor_paris.mp3', volume: 0.9 },
      // Narrações gravadas do túnel (textos em docs/NARRACOES-TUNEL.md). A que existir toca no
      // lugar da voz do sistema; a que faltar continua com a voz do sistema.
      narracao0: { arquivo: 'narracao0.mp3', volume: 1 },
      narracao1: { arquivo: 'narracao1.mp3', volume: 1 },
      narracao2: { arquivo: 'narracao2.mp3', volume: 1 },
      narracao3: { arquivo: 'narracao3.mp3', volume: 1 },
      narracao4: { arquivo: 'narracao4.mp3', volume: 1 },
      narracao5: { arquivo: 'narracao5.mp3', volume: 1 },
      narracao6: { arquivo: 'narracao6.mp3', volume: 1 },
      narracao7: { arquivo: 'narracao7.mp3', volume: 1 },
      narracao8: { arquivo: 'narracao8.mp3', volume: 1 },
    },
    ambiente: {
      vestiario: 0.25,
      rumoAoCampo: 1,
      transicaoMs: 1200,
      // No vestiário o estádio está do outro lado da parede: só os graves passam.
      filtroVestiario: 500,
    },
    // O chamador bate na trave esquerda e depois na direita, no ritmo do brilho das traves.
    // intervaloMirando: com o chute preparado, o chamador bate mais rápido para guiar a mira.
    chamador: { intervalo: 5000, intervaloMirando: 1400, entreBatidas: 450, alturaBatida: 1 },
    distanciaReferencia: 1.5,
    distanciaMaxima: 60,
    rolloff: 1.2,
    // Guizo rolando: o volume segue a velocidade da bola.
    rolando: { velocidadeCheia: 3, minimo: 0.35 },
    guizoParadoModos: [],
  },

  debug: false,
  vestiario: {
    sala: {
      minX: -3,
      maxX: 3,
      minZ: -2.3,
      maxZ: 2.3,
      altura: 3,
    },
    cabines: {
      porFileira: 5,
      espacamento: 0.9,
      largura: 0.86,
      altura: 2.2,
      profundidade: 0.58,
      assento: { altura: 0.45, profundidade: 0.45 },
      vendaNoAssento: 0.2,
      cabecaNaBorda: 0.3,
      afundarChuteiras: 0.016,
      luvasGoleiro: { comprimento: 0.4, giro: { x: Math.PI / 2, y: 0, z: 0 }, x: -0.12, z: -0.2 },
      fileiras: [
        { borda: -1.7, sentido: 1 },
        { borda: 1.7, sentido: -1 },
      ],
      doJogador: 2,
      nomeJogador: 'VOCÊ',
      jogadores: [
        { nome: 'MIZAEL', numero: 5, fala: 'atleta_mizael', chuteira: { cabedal: '#f2f2f2', solado: '#1d4fd8', travas: '#1d4fd8', cadarco: '#f2f2f2' } },
        { nome: 'JEFINHO', numero: 7, fala: 'atleta_jefinho', chuteira: { cabedal: '#ff4fa3', solado: '#f4f4f4', travas: '#ff4fa3', cadarco: '#f4f4f4' } },
        { nome: 'VOCÊ', numero: 9, chuteira: { cabedal: '#141414', solado: '#ffd21f', travas: '#ffd21f', cadarco: '#141414' } },
        { nome: 'RICARDINHO', numero: 10, fala: 'atleta_ricardinho', chuteira: { cabedal: '#ff6a00', solado: '#141414', travas: '#ff6a00', cadarco: '#ffe0c2' } },
        { nome: 'NONATO', numero: 8, fala: 'atleta_nonato', chuteira: { cabedal: '#1f3fbf', solado: '#f4f4f4', travas: '#7fd8ff', cadarco: '#f4f4f4' } },
        { nome: 'LUAN', numero: 1, goleiro: true, fala: 'atleta_luan', luvas: { dorso: '#1f9d55', palma: '#f4f4f4', detalhe: '#ffd21f' }, chuteira: { cabedal: '#b6f22a', solado: '#141414', travas: '#b6f22a', cadarco: '#141414' } },
        { nome: 'MATHEUS', numero: 12, goleiro: true, fala: 'atleta_matheus', luvas: { dorso: '#e8541c', palma: '#f4f4f4', detalhe: '#1d3fbf' }, chuteira: { cabedal: '#d62828', solado: '#f4f4f4', travas: '#141414', cadarco: '#f4f4f4' } },
        { nome: 'JARDIEL', numero: 2, fala: 'atleta_jardiel', chuteira: { cabedal: '#6a2bd9', solado: '#f4f4f4', travas: '#ff4fa3', cadarco: '#f4f4f4' } },
        { nome: 'MARQUINHOS', numero: 11, fala: 'atleta_marquinhos', chuteira: { cabedal: '#d4a72c', solado: '#141414', travas: '#d4a72c', cadarco: '#141414' } },
        { nome: 'DAMIÃO', numero: 4, fala: 'atleta_damiao', chuteira: { cabedal: '#19c3b0', solado: '#0f2a4a', travas: '#0f2a4a', cadarco: '#f4f4f4' } },
      ],
    },
    alcance: {
      entrar: 0.9,
      sair: 1.1,
    },
    cores: {
      parede: '#e9e6e0',
      chao: '#c9c3b8',
      teto: '#f1f1ee',
      madeira: '#c89b6a',
      madeiraEscura: '#8a5f3a',
      placa: '#0f2350',
      camisa: '#f2c230',
      numeroCamisa: '#0d6b34',
      destaque: '#ffd21f',
      venda: '#0b0b0b',
      luz: '#fff4e2',
      dobradas: ['#1d4fa8', '#f4f4f4'],
      goleiro: {
        camisa: '#1f9d55',
        numero: '#ffffff',
      },
    },
    luz: {
      exposicao: 1.05,
      sombras: true,
      hemisferica: 0.3,
      spot: 30,
      pontual: 2.2,
      ambiente: 0.12,
    },
    intervaloAlcance: 100,
    colisao: {
      raioCabeca: 0.2,
      distanciaEscurecer: 0.15,
    },
  },

  venda: {
    duracaoAproximar: 600,
    duracaoFaixa: 900,
    duracaoFade: 1200,
    pausaNoEscuro: 5000,
    // false: a venda escurece de verdade. Cada fase começa vendada; V / Y espia.
    visaoLivre: false,
  },

  apresentacao: {
    duracaoMs: 9000,
    duracaoFade: 400,
    ordem: 1007,
    // Sem chegar perto da bola por este tempo, aparece uma dica de como achar o guizo.
    dicaDepoisMs: 20000,
    dicaDuracaoMs: 8000,
  },

  comoJogar: {
    fases: ['tutorial'],
    tentativas: 1,
    seta: {
      ativa: false,
      espessura: 0.05,
      braco: 0.4,
      pxPorMetro: 512,
      afastamentoPe: 0.1,
      respiroOndas: 0.05,
      minimo: 0.15,
      crescerMs: 1100,
      segurarMs: 300,
      sumirMs: 400,
      altura: 0.02,
      opacidade: 0.9,
      ordem: 1003,
    },
    controle: {
      soNoOculos: true,
      distancia: 0.65,
      folga: 0.015,
      escala: 2.2,
      inclinacao: -5,
      periodoApertoMs: 1500,
      cor: '#ffd21f',
      brilho: 0.6,
      ordem: 1010,
    },
    painel: { margem: 0.02, centroNoVr: -0.5 },
  },

  bussola: {
    soNoComputador: true,
    fases: ['tutorial', 'fase2', 'fase3'],
    histereseGraus: 8,
    transicaoMs: 300,
    seta: { largura: 0.48, altura: 0.08, espessura: 0.16, resolucao: 768 },
    pulso: { periodo: 1800, arcos: 3, raioInicial: 0, raioFinal: 0.035, entrada: 0.2 },
    ordem: 1004,
  },

  ondas: {
    periodo: 2000,
    arcos: 4,
    raioInicial: 0.15,
    raioFinal: 0.6,
    abertura: 90,
    espessura: 0.1,
    resolucao: 256,
    entrada: 0.15,
    cor: '#7fd8ff',
    ordem: 1002,
    anel: {
      raioInicial: 0.15,
      raioFinal: 0.65,
      espessura: 0.18,
      resolucao: 256,
      altura: 0.02,
    },
    fases: {
      // Na entrada em campo, as ondas ficam na bola de demonstração da apresentação dos sons.
      'entrada-campo': { ativa: true, opacidade: 0.9 },
      tutorial: { ativa: true, opacidade: 0.9, porTentativa: [1] },
      fase2: { ativa: false, opacidade: 0.9 },
      fase3: { ativa: false, opacidade: 0.9 },
      // No túnel do tempo, as ondas acendem os painéis: cada som aparece no lugar dele.
      tunel: { ativa: true, opacidade: 1 },
    },
  },

  brilhoTraves: {
    intervalo: 5000,
    duracao: 1200,
    comprimento: 1.6,
    raio: 0.06,
    segmentos: 160,
    ordem: 1003,
    fases: {
      tutorial: { ativa: true, opacidade: 1, porTentativa: [1] },
      fase2: { ativa: false, opacidade: 1 },
      fase3: { ativa: false, opacidade: 1 },
    },
  },

  placar: {
    contador: { tamanhoFonte: 40, largura: 0.3, altura: 0.07 },
    titulos: { 'fim-tutorial': 'Fim do treino', 'fim-fase2': 'Fim da fase 2' },
    proximaFase: {
      'fim-tutorial': [
        'PRÓXIMA: FASE 2, BOLA EM MOVIMENTO',
        'Duas bolas, valendo pontos.',
        '',
        'A bola anda sozinha pela área: siga o guizo rolando.',
        'Ao preparar o chute, ela para, e você tem',
        '5 segundos para chutar, com contagem em voz alta.',
        'Sem ondas e sem luz nas traves: só o som.',
      ],
      'fim-fase2': [
        'No jogo de verdade, o pênalti tem de sair em até',
        '4 segundos e, na disputa, cada time bate três.',
        '',
        'PRÓXIMA: FASE 3, PÊNALTI',
        'Três pênaltis, também valendo pontos.',
        '',
        'A bola fica parada na marca, alguns passos à sua frente.',
        'O chamador bate nas traves e o árbitro apita:',
        'a partir do apito, você tem 4 segundos',
        'para ir até a bola e chutar, com contagem.',
      ],
    },
    distanciaTela: 1.2,
    ordem: 1006,
  },

  estadio: {
    linhas: { espessura: 0.08, faixaGrama: 4, tracejado: { traco: 0.5, vao: 0.5 } },
    circuloCentral: 5,
    areaPenalti: { largura: 11, profundidade: 6, raioCanto: 3 },
    marcas: { penalti: 8, raio: 0.1 },
    areaGoleiro: { alemDaTrave: 1, profundidade: 2 },
    terco: 12,
    banda: { altura: 1, espessura: 0.06, inclinacao: 0.08, larguraPlaca: 2 },
    entorno: { lateral: 3, fundo: 4 },
    luz: {
      sombras: true,
      hemisferica: 0.7,
      refletor: 2.4,
      refletorOposto: 1.1,
    },
    neblina: { cor: '#121a28', perto: 28, longe: 90 },
    sombraBola: { raio: 0.2, opacidade: 0.55, alturaSome: 2.5 },
    pessoas: {
      distanciaChamador: 2,
      afastamentoTecnico: 1.2,
      afastamentoBanco: 2.6,
      reservasPorBanco: 3,
      espacamentoBanco: 0.6,
      avancoTecnico: 4,
      recuoArbitro: 1.5,
      avancoArbitro: 2,
    },
    cores: {
      gramaClara: '#3d7f3f',
      gramaEscura: '#346f37',
      desgaste: '#7a7a45',
      linha: '#eeeee6',
      entorno: '#2f5a31',
      chao: '#06090a',
      banda: '#1d3f8f',
      bandaDetalhe: '#ffd21f',
      trave: '#f2f2f2',
    },
  },

  // Túnel do tempo (v2): o fecho da experiência, depois da ficha. No túnel, nada existe até fazer
  // barulho: o escuro é total e cada som solta um pulso que desenha as paredes por um instante.
  // Cada memória começa com um som de lado, abre um espaço em volta da pessoa e responde a ela.
  // A pessoa fica parada: cada avanço é uma piscada preta e o túnel vem até ela.
  // Medidas em metros reais (escala 1). Tempos em ms desde a chegada à memória; um evento
  // 'esperar' para o relógio até a pessoa agir (ou até maxMs). Pontos: [x, y, frente], com x para
  // a direita e frente a partir da pessoa.
  // Textos: só dados conferidos (fontes de cada memória). exibir: true mostra um texto ainda sem conferência.
  // midias: fotos, vídeos e manchetes reais, só com fonte e licença conferidas (ver README, Créditos).
  tunel: {
    ordem: 1012,
    ordemPiscada: 1011,
    ordemClarao: 1009,
    neblina: { cor: '#000000', perto: 3, longe: 24 },
    fundo: '#000000',
    entradaIgnoradaMs: 1500,

    sala: { largura: 7, profundidade: 7, altura: 3.4, atras: 1.6 },
    corredor: { largura: 2.2, altura: 2.8, comprimento: 3 },
    // Paleta do vestiário (parede clara, piso de cerâmica, teto branco), para o túnel combinar com o resto do jogo.
    cores: { parede: '#e9e6e0', chao: '#c9c3b8', teto: '#f1f1ee', objeto: '#c9d3da', silhueta: '#020304', corredor: '#3a3632' },

    // ativa: false → o túnel começa direto no escuro, sem a frase (a despedida da técnica já faz a ponte).
    ponte: {
      ativa: false,
      texto: 'A sua peneira acabou.\nAgora vem ouvir o que eles fizeram com este jogo.',
      comTempo: 'Você fez {minutos} minutos de peneira.\nAgora vem ouvir o que eles fizeram com este jogo.',
      duracaoMs: 5000,
    },
    aviso: 'As ondas de luz são um desenho da equipe: em campo, ninguém vê o som.',

    pulsos: { velocidade: 4.5, alcance: 9, largura: 0.35, base: { parede: 0.012, chao: 0.02, objeto: 0.0 }, grade: 0.5, rolandoMs: 380 },

    som: {
      grupos: { ambiente: 0.55, memoria: 0.9, objetos: 1, voz: 1, final: 1 },
      eco: { retorno: 0.4, envio: { ambiente: 0.15, memoria: 0.45, objetos: 0.6, voz: 0, final: 0.25 } },
      // Quanto a ambiência e a memória abaixam enquanto a voz fala. Menos = o fundo continua por baixo.
      abaixarDb: 5,
      // A narração gravada no celular soa colada no ouvido. Para ela soar dentro do túnel:
      // volume (0 a 1) da voz; passaAlta tira o grave de manuseio (Hz); agudos suaviza o brilho do
      // microfone (acima de freq, db negativo); eco é quanto da voz vai para o eco do túnel (0 a 1).
      // Com ?voz=seca na URL, a voz toca como antes (sem nada disso e abaixando abaixarSecaDb), para comparar.
      voz: { volume: 0.85, passaAlta: 110, agudos: { freq: 5500, db: -4 }, eco: 0.2, abaixarSecaDb: 9 },
      abaixarMs: 300,
      vozesMax: 16,
      distanciaReferencia: 1.5,
      distanciaMaxima: 40,
      rolloff: 1.1,
      epocas: {
        aberto: { tipo: 'lowpass', freq: 20000 },
        memoria: { tipo: 'lowpass', freq: 5200 },
        radio: { tipo: 'bandpass', freq: 1300, q: 1.1 },
        tv: { tipo: 'bandpass', freq: 1900, q: 0.45 },
        recuar: { tipo: 'lowpass', freq: 380 },
      },
      recuarMs: 1400,
      ar: { volume: 0.4 },
      respiracao: { volume: 0.45, vezes: 2 },
      sopro: { volume: 0.5 },
    },

    // A voz do sistema é provisória: com as gravações (narracao1, narracao2… em CONFIG.sons.arquivos), elas tocam no lugar.
    narracao: { sintetica: true, taxa: 1.0, tom: 1.0, volume: 1, msPorPalavra: 380, minimoMs: 2500 },
    // mostrar: false → a narração e as dicas são só voz (a tela fica limpa). Com true, aparecem como
    // letra branca com sombra, embaixo do olhar. A dica só vem se a pessoa travar.
    legenda: { mostrar: false, distancia: 1.7, altura: -0.48, largura: 1.5, alturaPainel: 0.26, fonte: 64, seguir: 2.2, dicaAltura: -0.7, dicaAposMs: 7000 },
    // Enquanto o navegador não libera o som (falta o primeiro clique), o túnel espera com este convite.
    liberarSom: 'Clique, toque ou aperte o gatilho\npara começar a história.',
    // O título de cada memória na chegada: o ano grande e o lugar (lugarCurto do trecho) embaixo.
    titulo: { mostrar: true, corAno: '#ffd21f', largura: 2.0, alturaAno: 0.36, painelAno: 0.5, fonteAno: 330, alturaLugar: 0.05, painelLugar: 0.2, fonteLugar: 96, entradaMs: 700, ficaMs: 4000, saidaMs: 1200 },
    // mostrar: false → sem as placas de ano e lugar no ar: quem diz onde a pessoa está é a voz e o próprio lugar.
    placa: { mostrar: false, largura: 2.2, altura: 0.9, frente: 3.4, y: 2.15, pxPorMetro: 360 },
    // O som acende o lugar: cada memória começa no escuro e cada som (ou gesto) acende um pouco mais,
    // até o lugar ficar iluminado; ao seguir a bola, escurece de novo. Valores de 0 a 1 da luz do espaço.
    acender: { porSom: 0.14, porGesto: 0.3, naNarracao: 0.85, noPronto: 1, maximo: 1, subirPorSegundo: 0.35, descerPorSegundo: 1.2, neblinaAcesa: { perto: 14, longe: 60 } },

    bola: { rolarMs: 2400, cor: '#f5c518', frente: 2.0 },
    rastro: { largura: 0.06, opacidade: 0.55 },
    olhar: { coneGraus: 10, tempoMs: 1500, decaimento: 2, dicaAposMs: 9000, dica: 'Para seguir, olhe para a bola e aperte o gatilho. No computador, aperte Enter.' },
    alvo: { coneGraus: 9, olharMs: 700, pegarOlharMs: 1300, soltarVideoMs: 1200 },
    pegar: { distancia: 1.5, larguraGraus: 42, alturaGraus: 36, vooMs: 420, olharLongeGraus: 40, sacudirVelocidade: 1.5, sacudirIntervaloMs: 200 },
    silencio: { distanciaBoca: 0.22, quietoMs: 2200, quietoGrausPorSegundo: 6 },
    iluminar: { intervaloMs: 260, alcance: 2.4, precisaMs: 3000 },
    piscada: { fecharMs: 200, escuroMs: 160, abrirMs: 320 },
    ambiente: { volumeInicial: 0.04, volumeFinal: 0.55, filtroInicial: 320 },

    trechos: [
      {
        id: 'patio', ano: 'Anos 1950', lugar: 'Pátios dos institutos para cegos do Rio, de São Paulo e de Belo Horizonte', lugarCurto: 'Os pátios dos institutos para cegos',
        espaco: 'patio', cor: '#efe9dc', epoca: 'memoria', sala: { largura: 8, profundidade: 8, altura: 4 },
        texto: 'Anos 1950. Há relatos de que, nessa época, cegos já jogavam futebol nos institutos de ensino do Rio de Janeiro, de São Paulo e de Belo Horizonte: o Benjamin Constant, o Padre Chico e o São Rafael. A bola era uma lata, ou uma garrafa. Mais tarde, vieram as bolas enroladas em sacola plástica. Nas paredes, dois desses institutos hoje: os prédios continuam de pé. Pegue a lata e faça barulho.',
        fontes: [
          { nome: 'EFDeportes nº 162, nov. 2011', url: 'https://efdeportes.com/efd162/futebol-de-5-na-reabilitacao-do-cego.htm', conferido: true },
          { nome: 'INCT Futebol (W. X. de Camargo)', url: 'https://www.inctfutebol.com.br/post/futebol-brasileiro-de-cegos-pentacampe%C3%A3o-paral%C3%ADmpico-pouco-conhecido', conferido: true },
        ],
        narracao: 'narracao1',
        // Momentos presos à fala. aosMs: o instante medido na gravação da Laura (narracao0/1.mp3);
        // sem gravação, o momento cai pela posição da frase no texto.
        naFala: [
          // O prólogo, no escuro: a sacola soa quando o Ricardinho fala dela; o lugar começa a acender
          // quando a voz diz que ele aparece com o som.
          { fala: 'narracao0', frase: 'a sacola fazia um barulho', aosMs: 15300, tipo: 'som', som: 'papel', onde: 'sacola', volume: 0.9, taxa: 1.3, pulso: false },
          { fala: 'narracao0', frase: 'aparece quando o som chega', aosMs: 29300, tipo: 'som', som: 'lata', onde: 'lata', volume: 0.9 },
          { frase: 'A bola era uma lata', aosMs: 15300, tipo: 'som', som: 'lata', onde: 'lata', volume: 1 },
          { frase: 'ou uma garrafa', aosMs: 16200, tipo: 'som', som: 'lata', onde: 'garrafa', volume: 0.7, taxa: 1.7 },
          { frase: 'enroladas em sacola plástica', aosMs: 19000, tipo: 'som', som: 'papel', onde: 'sacola', volume: 1, taxa: 1.3 },
          { frase: 'Nas paredes', aosMs: 21500, tipo: 'pulso', onde: 'muro', alcance: 4 },
          { frase: 'Pegue a lata', aosMs: 26800, tipo: 'pulso', onde: 'lata', alcance: 2.5 },
        ],
        pontos: { lata: [1.4, 0.06, 0.9], muro: [2.6, 1.0, 3.2], garrafa: [-1.2, 0.1, 1.6], sacola: [-0.6, 0.08, 2.3], predio: [0, 3.2, 5.4], quadra: [-1.6, 1.2, 4.2] },
        // Fotos de hoje dos prédios (não são dos anos 1950: a legenda diz "hoje").
        midias: [
          {
            tipo: 'foto', src: 'src/assets/tunel/patio-ibc-1.jpg', em: 'muro', aparece: 'o Benjamin Constant', apareceMs: 11200,
            legenda: 'Instituto Benjamin Constant, Rio de Janeiro (hoje)',
            credito: 'Carlos Luis M C da Cruz/Wikimedia Commons', licenca: 'Domínio público',
            fonte: 'https://commons.wikimedia.org/wiki/File:Instituto_benjamin_constant_2.jpg',
          },
          {
            tipo: 'foto', src: 'src/assets/tunel/patio-padrechico-1.jpg', em: 'muro', aparece: 'o Padre Chico', apareceMs: 12500,
            legenda: 'Instituto Padre Chico, São Paulo: a quadra no pátio (hoje)',
            credito: 'Craizen/Wikimedia Commons', licenca: 'CC BY-SA 4.0',
            fonte: 'https://commons.wikimedia.org/wiki/File:Instituto_Padre_Chico_17.jpg',
          },
        ],
        roteiro: [
          // O prólogo, no escuro: o que é o túnel e como ele funciona. Depois o pátio vai soando.
          { emMs: 0, tipo: 'epoca', epoca: 'memoria' },
          { emMs: 400, tipo: 'narracao', id: 'narracao0', acender: false, texto: 'Este é o Túnel do Tempo. Em entrevista ao jornal O POVO, Ricardinho, eleito três vezes o melhor jogador de futebol de cegos do mundo, lembrou como era jogar depois de perder a visão, ainda menino: "Eu percebi que a sacola fazia um barulho, com isso conseguia ter a percepção de onde a bola ia." O túnel conta como esse barulho virou o jogo que o Brasil venceu cinco vezes nas Paralimpíadas. Aqui, cada lugar começa no escuro e aparece quando o som chega.' },
          { emMs: 500, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 600, tipo: 'som', som: 'passaros', onde: 'muro', grupo: 'memoria', laco: true, id: 'passaros', volume: 0.5, entradaMs: 2500, pulso: false },
          { emMs: 600, tipo: 'som', som: 'patioCriancas', onde: 'quadra', grupo: 'memoria', laco: true, id: 'criancas', volume: 0.6, entradaMs: 3000, pulso: false },
          { emMs: 900, tipo: 'som', som: 'sinalEscola', onde: 'predio', grupo: 'memoria', volume: 0.8, alcance: 12 },
          { emMs: 1400, tipo: 'som', som: 'lata', onde: 'muro', grupo: 'memoria', volume: 1 },
          { emMs: 2200, tipo: 'acao', acao: 'lataRola' },
          { emMs: 2300, tipo: 'som', som: 'lata', onde: 'lata', volume: 0.6, taxa: 1.15 },
          { emMs: 3000, tipo: 'narracao' },
          // A pessoa só é chamada a agir depois que a história do pátio foi contada.
          { emMs: 3100, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 3200, tipo: 'esperar', interacao: 'sacudir', alvo: 'lata', maxMs: 14000, dica: 'Pegue a lata e sacuda. Ou só olhe para ela.' },
          { emMs: 4600, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0], [700, 0], [2400, 0.08]], placa: [[0, 0], [2600, 0], [3400, 1]] },
      },
      {
        id: 'natal78', ano: '1978', lugar: 'Natal (RN)', lugarCurto: 'Natal · Rio Grande do Norte',
        espaco: 'ginasio', cor: '#e8b86a', epoca: 'radio', sala: { largura: 8, profundidade: 8, altura: 4.2 },
        texto: 'Natal, 1978. Nas Olimpíadas das APAEs acontece o primeiro campeonato de futebol com jogadores cegos do Brasil. Em 1984, São Paulo recebe a primeira Copa Brasil. E em 1998, o primeiro Campeonato Mundial é disputado aqui, em Paulínia. Na final, o Brasil vence a Argentina.',
        fontes: [
          { nome: 'EFDeportes nº 162, nov. 2011', url: 'https://efdeportes.com/efd162/futebol-de-5-na-reabilitacao-do-cego.htm', conferido: true },
          { nome: 'INCT Futebol (W. X. de Camargo)', url: 'https://www.inctfutebol.com.br/post/futebol-brasileiro-de-cegos-pentacampe%C3%A3o-paral%C3%ADmpico-pouco-conhecido', conferido: true },
        ],
        narracao: 'narracao2',
        // A narração acontece na quadra: cada momento dispara quando a voz chega na frase.
        naFala: [
          // aosMs: medido na gravação (narracao2.mp3).
          { frase: 'Olimpíadas das APAEs', aosMs: 4700, tipo: 'acao', acao: 'faixa' },
          { frase: 'Olimpíadas das APAEs', aosMs: 4700, tipo: 'acao', acao: 'placar', linha: '1978', detalhe: 'OLIMPÍADAS DAS APAEs · NATAL' },
          { frase: 'o primeiro campeonato', aosMs: 6900, tipo: 'acao', acao: 'jogadores' },
          { frase: 'Em 1984', aosMs: 11000, tipo: 'acao', acao: 'placar', linha: '1984', detalhe: '1ª COPA BRASIL · SÃO PAULO' },
          { frase: 'E em 1998', aosMs: 16100, tipo: 'acao', acao: 'placar', linha: '1998', detalhe: '1º MUNDIAL · PAULÍNIA' },
          { frase: 'E em 1998', aosMs: 16100, tipo: 'acao', acao: 'cores', atrasoMs: 400 },
          { frase: 'Na final', aosMs: 23000, tipo: 'acao', acao: 'gol' },
          { frase: 'vence a Argentina', aosMs: 24600, tipo: 'acao', acao: 'placar', linha: 'BRASIL CAMPEÃO', detalhe: 'MUNDIAL 1998 · FINAL CONTRA A ARGENTINA' },
        ],
        pontos: { radio: [-1.5, 0.95, 1.1], apito: [0.4, 1.6, 5.2], mesa: [-1.5, 0, 1.1], quadra: [0, 1.6, 4.2] },
        midias: [],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'radio' },
          { emMs: 300, tipo: 'som', som: 'sintonia', onde: 'radio', grupo: 'memoria', volume: 1 },
          { emMs: 2400, tipo: 'som', som: 'chiado', onde: 'radio', grupo: 'memoria', laco: true, id: 'chiado', volume: 0.25, pulso: false },
          { emMs: 2600, tipo: 'esperar', interacao: 'olhar', alvo: 'radio', maxMs: 9000, dica: 'Olhe para o rádio.' },
          { emMs: 2700, tipo: 'epoca', epoca: 'aberto', ms: 900 },
          { emMs: 2700, tipo: 'parar', id: 'chiado', ms: 900 },
          { emMs: 2700, tipo: 'som', som: 'radioNarrador', onde: 'radio', grupo: 'memoria', volume: 1, filtro: 3200, pulso: false },
          { emMs: 2700, tipo: 'som', som: 'ginasio70', onde: 'quadra', grupo: 'memoria', laco: true, id: 'ginasio', volume: 0.6, entradaMs: 1500, pulso: false },
          { emMs: 2900, tipo: 'som', som: 'apito', onde: 'apito', grupo: 'memoria', volume: 1, alcance: 14 },
          { emMs: 3600, tipo: 'som', som: 'apito', onde: 'apito', grupo: 'memoria', volume: 0.35, pulso: false },
          { emMs: 4300, tipo: 'narracao' },
          { emMs: 4400, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 5600, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0], [2900, 0], [3800, 0.1]], placa: [[0, 0], [4200, 0], [5000, 1]], radio: [[0, 0.15], [2600, 0.3], [2800, 1]] },
      },
      {
        id: 'atenas04', ano: '2004', lugar: 'Atenas · Jogos Paralímpicos', lugarCurto: 'Atenas · Jogos Paralímpicos',
        espaco: 'campo', cor: '#ffd21f', epoca: 'aberto', sala: { largura: 14, profundidade: 13, altura: 7 },
        gol: { frente: 8.4 },
        placaEm: [0, 4.4, 11.6, 2.4],
        placar: 'BRASIL 3 × 2 ARGENTINA', placarDetalhe: 'final · pênaltis',
        texto: 'Atenas, 2004. O futebol de cegos estreia nos Jogos Paralímpicos. Na estreia do Brasil, quatro a zero, e Nilson Silva marca o primeiro gol da modalidade na história das Paralimpíadas. A regra é a mesma de hoje: com a bola rolando, o estádio fica em silêncio, para os atletas ouvirem os guizos dentro da bola. Na final, Brasil e Argentina vão para os pênaltis. Três a dois. O Brasil é o primeiro campeão paralímpico.',
        fontes: [
          { nome: 'Agência Gov, ago. 2024', url: 'https://agenciagov.ebc.com.br/noticias/202408/em-paris-dream-team-futebol-de-cegos-busca-sexto-ouro-seguido', conferido: true },
          { nome: 'IPC: blind football', url: 'https://www.paralympic.org/blind-football', conferido: true },
        ],
        narracao: 'narracao3',
        // A narração conduz o estádio (aosMs medido em narracao3.mp3): o silêncio quando a regra é
        // dita, o guizo, o pênalti da final em câmera lenta no "três a dois" e a explosão no título.
        naFala: [
          { frase: 'o estádio fica em silêncio', aosMs: 22600, tipo: 'acao', acao: 'torcida', agito: 0 },
          { frase: 'o estádio fica em silêncio', aosMs: 22600, tipo: 'volume', id: 'torcida', volume: 0.03, ms: 1500 },
          { frase: 'os guizos', aosMs: 25700, tipo: 'som', som: 'guizoRolando', onde: 'marca', grupo: 'memoria', volume: 0.9, alcance: 5 },
          { frase: 'Brasil e Argentina vão para os pênaltis', aosMs: 28900, tipo: 'acao', acao: 'replay', lento: 3 },
          { frase: 'O Brasil é o primeiro campeão', aosMs: 33200, tipo: 'acao', acao: 'torcida', agito: 1 },
          { frase: 'O Brasil é o primeiro campeão', aosMs: 33200, tipo: 'volume', id: 'torcida', volume: 1.3, ms: 500 },
          { frase: 'O Brasil é o primeiro campeão', aosMs: 33200, tipo: 'som', som: 'torcida', onde: 'torcidaEsq', grupo: 'memoria', volume: 0.9, pulso: false },
          { frase: 'O Brasil é o primeiro campeão', aosMs: 33400, tipo: 'som', som: 'torcida', onde: 'torcidaDir', grupo: 'memoria', volume: 0.9, alcance: 16 },
        ],
        pontos: { marca: [0, 0.1, 2.4], cobrador: [1.4, 0, 1.6], goleiro: [0, 0, 8.15], refletor: [0, 5, 12.4], torcidaEsq: [-6.5, 2.5, 4], torcidaDir: [6.5, 2.5, 4], torcidaFundo: [0, 3, 12], torcidaTras: [0, 2.5, -2] },
        midias: [
          {
            tipo: 'foto', src: 'src/assets/tunel/atenas2004-1.jpg', em: 'telaoCampo',
            legenda: 'Atenas 2004: o futebol de 5 nos Jogos Paralímpicos (Argentina × Grécia)',
            credito: 'Ilgar Jafarov/Wikimedia Commons', licenca: 'CC BY-SA 4.0',
            fonte: 'https://commons.wikimedia.org/wiki/File:Football_at_the_2004_Summer_Paralimpics.JPG',
          },
          {
            tipo: 'foto', src: 'src/assets/tunel/atenas2004-2.jpg', em: 'telaoCampoDir',
            legenda: 'Atenas 2004: a abertura dos Jogos Paralímpicos no Estádio Olímpico',
            credito: 'Alexignatiou/Wikimedia Commons', licenca: 'Domínio público',
            fonte: 'https://commons.wikimedia.org/wiki/File:Paralympics_Opening_Ceremony.jpg',
          },
        ],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'aberto' },
          { emMs: 0, tipo: 'ambiente', volume: 0 },
          // A torcida pula e canta antes do jogo; no "shhh" todo mundo para; no gol, explode.
          { emMs: 0, tipo: 'acao', acao: 'torcida', agito: 0.55 },
          { emMs: 0, tipo: 'som', som: 'ambiente', onde: 'torcidaFundo', grupo: 'memoria', laco: true, id: 'torcida', volume: 1.6, entradaMs: 1500, alcance: 16 },
          { emMs: 200, tipo: 'som', som: 'torcida', onde: 'torcidaEsq', grupo: 'memoria', laco: true, id: 'torcidaEsq', volume: 0.7, alcance: 16 },
          { emMs: 500, tipo: 'som', som: 'torcida', onde: 'torcidaDir', grupo: 'memoria', laco: true, id: 'torcidaDir', volume: 0.7, taxa: 0.94, alcance: 16 },
          { emMs: 900, tipo: 'pulso', onde: 'torcidaTras', alcance: 16 },
          { emMs: 1500, tipo: 'dica', texto: 'Com a bola em jogo, a torcida fica em silêncio para os atletas ouvirem o guizo.' },
          { emMs: 2500, tipo: 'esperar', interacao: 'silencio', maxMs: 15000, dica: 'Peça silêncio: leve o controle à boca, ou fique parado. No computador, aperte S.' },
          { emMs: 2600, tipo: 'dica', texto: null },
          { emMs: 2600, tipo: 'acao', acao: 'shh' },
          { emMs: 2700, tipo: 'parar', id: 'torcidaEsq', ms: 1800 },
          { emMs: 2700, tipo: 'parar', id: 'torcidaDir', ms: 2000 },
          { emMs: 2700, tipo: 'volume', id: 'torcida', volume: 0.04, ms: 2600 },
          { emMs: 5400, tipo: 'som', som: 'guizoParado', onde: 'marca', laco: true, id: 'guizo', volume: 0.9, alcance: 5 },
          { emMs: 6200, tipo: 'som', som: 'trave', onde: 'traveEsq', volume: 0.9, alcance: 10 },
          { emMs: 6900, tipo: 'som', som: 'trave', onde: 'traveDir', volume: 0.9, alcance: 10 },
          { emMs: 8200, tipo: 'acao', acao: 'cobrar' },
          { emMs: 8700, tipo: 'parar', id: 'guizo' },
          { emMs: 8700, tipo: 'som', som: 'chute', onde: 'marca', volume: 1 },
          { emMs: 9100, tipo: 'pulso', onde: 'gol', alcance: 14, velocidade: 7 },
          { emMs: 9100, tipo: 'acao', acao: 'torcida', agito: 1 },
          { emMs: 9100, tipo: 'som', som: 'torcida', onde: 'torcidaFundo', grupo: 'memoria', volume: 1.2, alcance: 16 },
          { emMs: 9100, tipo: 'volume', id: 'torcida', volume: 1.4, ms: 400 },
          { emMs: 9300, tipo: 'som', som: 'torcida', onde: 'torcidaEsq', grupo: 'memoria', volume: 0.9, pulso: false },
          { emMs: 9500, tipo: 'som', som: 'torcida', onde: 'torcidaDir', grupo: 'memoria', volume: 0.9, pulso: false },
          { emMs: 10600, tipo: 'volume', id: 'torcida', volume: 0.25, ms: 1500 },
          { emMs: 10600, tipo: 'acao', acao: 'torcida', agito: 0.15 },
          // O replay em câmera lenta, com a narração contando o que foi esse lance.
          { emMs: 11800, tipo: 'narracao' },
          { emMs: 11900, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 15000, tipo: 'volume', id: 'torcida', volume: 0.5, ms: 2500 },
          { emMs: 15000, tipo: 'acao', acao: 'torcida', agito: 0.35 },
          { emMs: 15200, tipo: 'pronto' },
        ],
        luz: {
          espaco: [[0, 0], [900, 0], [1600, 0.05], [9100, 0.05], [9600, 0.3]],
          refletor: [[0, 0.25], [2600, 0.25], [5400, 0.7], [9100, 1]],
          placa: [[0, 0], [9400, 0], [10200, 1]],
          placar: [[0, 0], [9400, 0], [10000, 1]],
        },
      },
      {
        id: 'ouros', ano: '2008–2020', lugar: 'Pequim, Londres, Rio e Tóquio', lugarCurto: 'Pequim · Londres · Rio · Tóquio',
        espaco: 'roda', cor: '#ffd21f', epoca: 'aberto', sala: { largura: 9, profundidade: 9, altura: 4.5 },
        texto: 'Pequim, 2008. Londres, 2012. Rio, 2016. Tóquio, 2020: na final, um a zero na Argentina, gol de Nonato. Cinco Paralimpíadas, cinco ouros. Fábio Vasconcelos, goleiro em três dessas campanhas e técnico em outras duas, disse à Agência Gov: "A gente ganhou as cinco, mas não teve uma delas que foi fácil."',
        medalhas: [
          { ano: '2004', placar: '3 × 2 pên.' },
          { ano: '2008', placar: '2 × 1 China' },
          { ano: '2012', placar: '2 × 0 França' },
          { ano: '2016', placar: '1 × 0 Irã' },
          { ano: '2020', placar: '1 × 0 Argentina' },
        ],
        placaEm: [0, 3.0, 4.3, 1.2],
        roda: { raio: 2.3, y: 1.55, giroGrausPorSegundo: 4, angulos: [-110, -55, 0, 55, 110] },
        fontes: [
          { nome: 'Agência Gov, ago. 2024', url: 'https://agenciagov.ebc.com.br/noticias/202408/em-paris-dream-team-futebol-de-cegos-busca-sexto-ouro-seguido', conferido: true },
          { nome: 'O Imparcial', url: 'https://oimparcial.com.br/noticias/2021/09/futebol-de-5-brasileiro-fatura-o-pentacampeonato-na-toquio-2020/', conferido: true },
        ],
        narracao: 'narracao4',
        // Onde fica cada ouro: na frente do seu mastro (ver roda() em tunel-memorias.js).
        pontos: { medalha0: [-2, 1.75, 5.42], medalha1: [-1, 1.75, 5.42], medalha2: [0, 1.75, 5.42], medalha3: [1, 1.75, 5.42], medalha4: [2, 1.75, 5.42] },
        midias: [
          // Da esquerda para a direita, na ordem da voz: Pequim, Rio, Tóquio. Cada foto surge na cidade dela.
          {
            tipo: 'foto', src: 'src/assets/tunel/ricardinho-pequim2008.jpg', em: 'parede', aparece: 'Pequim', apareceMs: 300,
            legenda: 'Pequim 2008: Ricardinho com o ouro (recorte de foto da recepção em Brasília)',
            credito: 'Antonio Cruz/Agência Brasil', licenca: 'CC BY 3.0 BR',
            fonte: 'https://commons.wikimedia.org/wiki/File:1620AC114.jpg',
          },
          {
            tipo: 'foto', src: 'src/assets/tunel/toquio2020-ouro.jpg', em: 'paredeDir2', aparece: 'Tóquio', apareceMs: 5800,
            legenda: 'Tóquio 2020: a seleção comemora o quinto ouro, na chuva',
            credito: 'Alê Cabral/CPB', licenca: 'CC BY 3.0 BR',
            fonte: 'https://commons.wikimedia.org/wiki/File:Comemora%C3%A7%C3%A3o_da_Sele%C3%A7%C3%A3o_Brasileira_de_Futebol_de_5_em_T%C3%B3quio_2020.jpg',
          },
          {
            tipo: 'foto', src: 'src/assets/tunel/rio2016-final.jpg', em: 'parede2', aparece: 'Rio, 2016', apareceMs: 4300,
            legenda: 'Rio 2016, final: Brasil 1 × 0 Irã',
            credito: 'Tomaz Silva/Agência Brasil', licenca: 'CC BY 2.0',
            fonte: 'https://commons.wikimedia.org/wiki/File:Brasil_vence_Ir%C3%A3_no_futebol_de_cinco_e_ganha_medalha_ouro_(29637989002).jpg',
          },
          {
            tipo: 'foto', src: 'src/assets/tunel/rio2016-4.jpg', em: 'paredeDir', aparece: 'Rio, 2016', apareceMs: 4700,
            legenda: 'Rio 2016: a seleção no pódio, com o ouro',
            credito: 'Tomaz Silva/Agência Brasil', licenca: 'CC BY 2.5',
            fonte: 'https://commons.wikimedia.org/wiki/File:Rio2016-Brasil_Oro_Futbol5.jpg',
          },
        ],
        // A cerimônia começa depois do título grande sair da frente (entra 0,7 s, fica 4 s).
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'aberto' },
          // O ouro de Atenas acende primeiro; os outros quatro acendem quando a voz diz a cidade.
          { emMs: 4200, tipo: 'acao', acao: 'medalha', indice: 0 },
          { emMs: 5400, tipo: 'narracao' },
          { emMs: 5500, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 6900, tipo: 'pronto' },
        ],
        // aosMs medido em narracao4.mp3.
        naFala: [
          { frase: 'Pequim', aosMs: 0, tipo: 'acao', acao: 'medalha', indice: 1 },
          { frase: 'Londres', aosMs: 2300, tipo: 'acao', acao: 'medalha', indice: 2 },
          { frase: 'Rio, 2016', aosMs: 4000, tipo: 'acao', acao: 'medalha', indice: 3 },
          { frase: 'Tóquio', aosMs: 5600, tipo: 'acao', acao: 'medalha', indice: 4 },
          { frase: 'gol de Nonato', aosMs: 9600, tipo: 'som', som: 'torcida', onde: 'pessoa', grupo: 'memoria', volume: 0.5, pulso: false, filtro: 1800 },
          { frase: 'cinco ouros', aosMs: 12600, tipo: 'acao', acao: 'ovacao' },
          { frase: 'cinco ouros', aosMs: 12600, tipo: 'som', som: 'torcida', onde: 'pessoa', grupo: 'memoria', volume: 0.8, pulso: false },
        ],
        luz: { espaco: [[0, 0], [4200, 0], [4800, 0.06]], placa: [[0, 0], [4400, 0], [5200, 1]] },
      },
      {
        id: 'cpb17', ano: '2017', lugar: 'Comitê Paralímpico Brasileiro', lugarCurto: 'Comitê Paralímpico Brasileiro',
        espaco: 'palco', cor: '#7fb4ff', epoca: 'aberto', sala: { largura: 8, profundidade: 8, altura: 4.5 },
        texto: 'Março de 2017. Mizael Conrado, eleito o melhor jogador do mundo em 1998 e campeão paralímpico em Atenas e em Pequim, é eleito presidente do Comitê Paralímpico Brasileiro. Ele fica no cargo até 2024. Num artigo para a Máquina do Esporte, escreveu: "o limite nunca esteve apenas no corpo."',
        placaEm: [2.4, 2.7, 3.3, 0.8],
        placaNome: { nome: 'MIZAEL', numero: 5 }, cargo: 'PRESIDENTE · CPB · 2017',
        fontes: [
          { nome: 'Diário Online, mar. 2017', url: 'https://dol.com.br/esporte/mundo/noticia-403259-bicampeao-do-futebol-de-5-mizael-conrado-e-o-novo-presidente-do-cpb.html', conferido: true },
          { nome: 'Máquina do Esporte, dez. 2026 (artigo de Mizael Conrado)', url: 'https://maquinadoesporte.com.br/analise/quando-o-esporte-deixou-de-contemplar-os-deuses-e-passou-a-incluir-os-homens/', conferido: true },
        ],
        narracao: 'narracao5',
        // aosMs medido em narracao5.mp3: os aplausos na eleição e o microfone na frase dele.
        naFala: [
          { frase: 'é eleito presidente', aosMs: 12800, tipo: 'som', som: 'torcida', onde: 'telao', grupo: 'memoria', volume: 0.5, filtro: 2500 },
          { frase: 'o limite nunca esteve apenas no corpo', aosMs: 23600, tipo: 'som', som: 'microfone', onde: 'microfone', volume: 0.6 },
        ],
        pontos: { microfone: [1.7, 1.4, 1.4], telao: [-0.4, 2.0, 4.6], palco: [-0.4, 0.5, 3.6] },
        midias: [
          {
            tipo: 'foto', src: 'src/assets/tunel/mizael-senado2024.jpg', em: 'telao', aparece: 'Mizael Conrado', apareceMs: 4000,
            legenda: 'Mizael Conrado, presidente do CPB, fala no Senado em 2024 (recorte)',
            credito: 'Geraldo Magela/Agência Senado', licenca: 'CC BY 2.0',
            fonte: 'https://commons.wikimedia.org/wiki/File:2024-10-09,_CEsp_-_Comiss%C3%A3o_de_Esporte_(54053998882).jpg',
          },
        ],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'aberto' },
          { emMs: 500, tipo: 'som', som: 'microfone', onde: 'microfone', volume: 1 },
          { emMs: 1400, tipo: 'som', som: 'projetor', onde: 'telao', grupo: 'memoria', laco: true, id: 'projetor', volume: 0.35 },
          { emMs: 1600, tipo: 'esperar', interacao: 'olhar', alvo: 'telao', maxMs: 9000, dica: 'Olhe para o telão.' },
          { emMs: 1700, tipo: 'acao', acao: 'acenderTelao' },
          { emMs: 2300, tipo: 'som', som: 'torcida', onde: 'telao', grupo: 'memoria', volume: 0.35, filtro: 2500, pulso: false },
          { emMs: 2600, tipo: 'narracao' },
          { emMs: 2700, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 4400, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0], [1700, 0], [2400, 0.07]], placa: [[0, 0], [2400, 0], [3200, 1]], telao: [[0, 0.06], [1600, 0.12], [1700, 0.12], [2300, 1]] },
      },
      {
        id: 'paris24', ano: '2024', lugar: 'Paris, aos pés da Torre Eiffel', lugarCurto: 'Paris · aos pés da Torre Eiffel',
        espaco: 'paris', cor: '#d9934f', epoca: 'aberto', sala: { largura: 10, profundidade: 10, altura: 6 },
        placar: '0 × 0', placarDetalhe: 'semifinal · pênaltis 3 × 4', placarBronze: 'bronze: 1 × 0 Colômbia',
        texto: 'Paris, 2024, aos pés da Torre Eiffel. Com a bola rolando, uma voz no alto-falante pede: "Shhh." No intervalo, alguém atravessa o campo com uma placa: "GET LOUD", façam barulho. Na semifinal, zero a zero com a Argentina. Nos pênaltis, a disputa vai para a morte súbita, e o chute de Ricardinho bate na trave. Quatro a três. Pela primeira vez, o Brasil fica fora de uma final paralímpica. Dois dias depois, um a zero na Colômbia, gol de Jefinho. O bronze.',
        placaEm: [-2.6, 2.5, 4.6, 1],
        chuva: { gotas: 900, velocidade: 7, cor: '#9fb4c0', opacidade: 0.55, raio: 3.2 },
        fontes: [
          { nome: 'Soccerway', url: 'https://pt.soccerway.com/noticias/paralimpicos-argentina-vence-o-brasil-nas-meias-finais-de-futebol-0-0-4-3-g-p/S8KbQNwA', conferido: true },
          { nome: 'Band', url: 'https://www.band.com.br/esportes/brasil-vence-a-colombia-e-conquista-o-bronze-no-futebol-de-cegos-em-paris-202409071741', conferido: true },
          { nome: 'AP, set. 2024 (o "Shhh" e o "GET LOUD")', url: 'https://www.news4jax.com/sports/2024/09/02/paralympics-fans-learn-when-to-be-silent-and-when-to-make-noise-at-sports-for-the-visually-impaired/', conferido: true },
        ],
        narracao: 'narracao6',
        pontos: { torre: [0, 0, 8.8], placar: [2.2, 2.3, 4.2], cobranca: [0, 0.2, 5.2], trave: [1.83, 1.2, 8.0] },
        // aosMs medido em narracao6.mp3.
        naFala: [
          { frase: 'pede: "Shhh."', aosMs: 9800, tipo: 'som', som: 'shh', onde: 'torre', grupo: 'memoria', volume: 1, alcance: 12 },
          { frase: 'pede: "Shhh."', aosMs: 9800, tipo: 'volume', id: 'torcida', volume: 0.02, ms: 500 },
          { frase: 'pede: "Shhh."', aosMs: 9800, tipo: 'volume', id: 'chuva', volume: 0.4, ms: 500 },
          { frase: 'pede: "Shhh."', aosMs: 9800, tipo: 'acao', acao: 'torcida', agito: 0 },
          { frase: '"GET LOUD"', aosMs: 14100, tipo: 'som', som: 'torcida', onde: 'torre', grupo: 'memoria', volume: 1, alcance: 14 },
          { frase: '"GET LOUD"', aosMs: 14100, tipo: 'volume', id: 'torcida', volume: 1, ms: 300 },
          { frase: '"GET LOUD"', aosMs: 14100, tipo: 'volume', id: 'chuva', volume: 0.9, ms: 300 },
          { frase: '"GET LOUD"', aosMs: 14100, tipo: 'acao', acao: 'torcida', agito: 1 },
          { frase: 'Na semifinal', aosMs: 16800, tipo: 'volume', id: 'torcida', volume: 0.5, ms: 1500 },
          { frase: 'Na semifinal', aosMs: 16800, tipo: 'acao', acao: 'torcida', agito: 0.4 },
          { frase: 'morte súbita', aosMs: 21900, tipo: 'volume', id: 'torcida', volume: 0.02, ms: 800 },
          { frase: 'morte súbita', aosMs: 21900, tipo: 'volume', id: 'chuva', volume: 0.35, ms: 800 },
          { frase: 'morte súbita', aosMs: 21900, tipo: 'acao', acao: 'torcida', agito: 0 },
          { frase: 'o chute de Ricardinho', aosMs: 23900, tipo: 'som', som: 'chute', onde: 'cobranca', volume: 1 },
          { frase: 'bate na trave', aosMs: 24900, tipo: 'som', som: 'trave', onde: 'trave', volume: 1, alcance: 10 },
          { frase: 'Quatro a três', aosMs: 26400, tipo: 'som', som: 'torcida', onde: 'torre', grupo: 'memoria', volume: 0.45, filtro: 900, pulso: false },
          { frase: 'Quatro a três', aosMs: 26400, tipo: 'acao', acao: 'torcida', agito: 0.25 },
          { frase: 'Dois dias depois', aosMs: 32400, tipo: 'volume', id: 'chuva', volume: 0.9, ms: 1200 },
          { frase: 'Dois dias depois', aosMs: 32400, tipo: 'volume', id: 'torcida', volume: 0.4, ms: 1200 },
          { frase: 'um a zero na Colômbia', aosMs: 34100, tipo: 'som', som: 'chute', onde: 'cobranca', volume: 1, alcance: 12 },
          { frase: 'gol de Jefinho', aosMs: 35700, tipo: 'acao', acao: 'bronze' },
          { frase: 'gol de Jefinho', aosMs: 35700, tipo: 'acao', acao: 'torcida', agito: 1 },
          { frase: 'gol de Jefinho', aosMs: 35700, tipo: 'som', som: 'torcida', onde: 'torre', grupo: 'memoria', volume: 1.1, alcance: 14 },
          { frase: 'gol de Jefinho', aosMs: 35700, tipo: 'volume', id: 'torcida', volume: 0.8, ms: 400 },
        ],
        midias: [
          {
            tipo: 'foto', src: 'src/assets/tunel/ricardinho-pequim2008.jpg', em: 'retratoParis', aparece: 'o chute de Ricardinho', apareceMs: 23700,
            legenda: 'Ricardinho (em 2008, com o ouro de Pequim)',
            credito: 'Antonio Cruz/Agência Brasil', licenca: 'CC BY 3.0 BR',
            fonte: 'https://commons.wikimedia.org/wiki/File:1620AC114.jpg',
          },
          {
            tipo: 'foto', src: 'src/assets/tunel/paris2024-estadio.jpg', em: 'telaoParis',
            legenda: 'Paris 2024, Brasil x França na fase de grupos',
            credito: 'AlSepPhoenix/Wikimedia Commons', licenca: 'CC BY 4.0',
            fonte: 'https://commons.wikimedia.org/wiki/File:2024_Summer_Paralympics_football_5-a-side,_France_v_Brazil_(19).jpg',
          },
        ],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'memoria' },
          { emMs: 0, tipo: 'acao', acao: 'chuva', ligar: true },
          { emMs: 0, tipo: 'som', som: 'chuvaEstadio', ou: 'chuva', onde: 'pessoa', grupo: 'memoria', laco: true, id: 'chuva', volume: 0.9, entradaMs: 1800, pulso: false },
          { emMs: 600, tipo: 'som', som: 'ambiente', onde: 'torre', grupo: 'memoria', laco: true, id: 'torcida', volume: 0.8, filtro: 900, entradaMs: 1500, pulso: false },
          { emMs: 600, tipo: 'acao', acao: 'torcida', agito: 0.5 },
          // A narração conduz o estádio (naFala): o "Shhh", o "GET LOUD", a trave e o gol do bronze.
          { emMs: 1800, tipo: 'narracao' },
          { emMs: 1900, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 3200, tipo: 'pronto' },
        ],
        luz: {
          espaco: [[0, 0.03], [1800, 0.07]],
          torre: [[0, 0], [600, 0], [1800, 0.5]],
          placar: [[0, 0], [1200, 0], [1800, 1]],
          placa: [[0, 0], [1600, 0], [2400, 1]],
        },
      },
      {
        id: 'cegas', ano: '2023 →', lugar: 'Futebol de cegas', lugarCurto: 'Futebol de cegas',
        espaco: 'obra', cor: '#9fb4c0', epoca: 'memoria', sala: { largura: 7, profundidade: 8, altura: 3.6 },
        texto: 'A primeira Copa do Mundo de futebol de cegas foi em Birmingham, na Inglaterra, em 2023. A Argentina foi campeã. O Brasil não jogou: ainda não tinha seleção feminina. Na Copa seguinte, em 2025, na Índia, as brasileiras estrearam com vitória sobre as donas da casa, um a zero, gol de Eliane Gonçalves. Nas Paralimpíadas, ainda não existe torneio feminino. Este pedaço do túnel está em obra.',
        fontes: [
          { nome: 'Agência Brasil, out. 2025', url: 'https://agenciabrasil.ebc.com.br/esportes/noticia/2025-10/brasil-estreia-com-vitoria-na-copa-do-mundo-de-futebol-de-cegas', conferido: true },
          { nome: 'IPC: blind football', url: 'https://www.paralympic.org/blind-football', conferido: true },
        ],
        narracao: 'narracao7',
        // aosMs medido em narracao7.mp3.
        naFala: [
          { frase: 'A Argentina foi campeã', aosMs: 7200, tipo: 'som', som: 'torcida', onde: 'andaime', grupo: 'memoria', volume: 0.25, filtro: 900, pulso: false },
          { frase: 'as brasileiras estrearam', aosMs: 15700, tipo: 'som', som: 'guizoRolando', onde: 'andaime', grupo: 'memoria', volume: 0.9, alcance: 5 },
          { frase: 'um a zero', aosMs: 19400, tipo: 'som', som: 'chute', onde: 'andaime', volume: 1, alcance: 6 },
          { frase: 'gol de Eliane Gonçalves', aosMs: 20300, tipo: 'som', som: 'torcida', onde: 'andaime', grupo: 'memoria', volume: 0.6, alcance: 8 },
          { frase: 'Este pedaço do túnel está em obra', aosMs: 27100, tipo: 'som', som: 'martelo', onde: 'martelo', volume: 0.8, alcance: 5 },
        ],
        pontos: { martelo: [2.4, 1.2, 4.5], andaime: [-2.2, 0, 3.0] },
        midias: [],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'memoria' },
          { emMs: 700, tipo: 'som', som: 'martelo', onde: 'martelo', volume: 0.7, alcance: 5, intensidade: 0.5 },
          { emMs: 1900, tipo: 'som', som: 'martelo', onde: 'martelo', volume: 0.5, taxa: 0.92, alcance: 4, intensidade: 0.4 },
          { emMs: 2600, tipo: 'narracao' },
          { emMs: 3000, tipo: 'esperar', interacao: 'iluminar', maxMs: 16000, dica: 'Aponte para as paredes para iluminar a obra (controle, ou o olhar).' },
          { emMs: 3200, tipo: 'som', som: 'martelo', onde: 'martelo', volume: 0.6, alcance: 5, intensidade: 0.5 },
          { emMs: 4100, tipo: 'esperar', interacao: 'voz', maxMs: 60000 },
          { emMs: 4200, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0]], placa: [[0, 0], [2600, 0], [3400, 1]] },
      },
      {
        id: 'saida', ano: 'Hoje', lugar: 'A boca do túnel', espaco: 'saida', cor: '#fff3b0', comprimento: 3,
        texto: 'Jefinho, da seleção brasileira, disse ao Brasil de Fato: "Quem não conhece pensa uma coisa, mas quando assiste muitas vezes fica surpreso, pela dinâmica que a gente tem." Agora veja quem joga.',
        fontes: [
          { nome: 'Brasil de Fato, nov. 2025', url: 'https://brasildefato.com.br/podcast/bem-viver/2025/11/27/futebol-de-cegos-ja-alcancou-gloria-falta-cair-nas-gracas-do-povo-diz-craque-da-selecao-brasileira/', conferido: true },
          { nome: 'Os seus dados desta sessão', conferido: true },
        ],
        narracao: 'narracao8',
      },
    ],

    // A saída: a ficha da pessoa (o "hoje" da linha do tempo) e um pedaço de campo. Os atletas são
    // silhuetas numeradas, sem nome: não são retratos.
    saida: {
      boca: 1,
      largura: 4.5,
      altura: 4.5,
      campo: { largura: 14, profundidade: 20, inicio: 2, cor: '#1d6b35' },
      gol: { distancia: 12 },
      atletas: [
        { numero: 7, x: -1.8, venda: true },
        { numero: 10, x: -0.6, venda: true },
        { numero: 9, x: 0.6, venda: false, recebeVenda: true },
        { numero: 8, x: 1.8, venda: true },
      ],
      distanciaAtletas: 6,
      goleiro: { numero: 1, distancia: 11.2, cor: '#1e8f4e' },
      camisa: { cor: '#ffd21f', numero: '#0d6b34', calcao: '#1d3f8f', pele: '#4a4a4a' },
      alturaAtleta: 1.75,
      luz: 1.4,
      ficha: { distancia: 0.9, altura: -0.36, largura: 0.6, altura2: 0.42, mostrarMs: 7000 },
      venda: { distancia: 0.7, altura: -0.35, esperaMaxMs: 6000, vooMs: 1500, arco: 0.6, escala: 1.4, texto: 'A venda era emprestada. Olhe para ela.' },
      antes: [
        { emMs: 0, tipo: 'luzCampo', ms: 3000 },
        { emMs: 0, tipo: 'ambiente', volume: 0.6 },
        { emMs: 600, tipo: 'ficha' },
        { emMs: 1500, tipo: 'narracao' },
        { emMs: 1600, tipo: 'esperar', interacao: 'voz', maxMs: 25000 },
        { emMs: 7600, tipo: 'texto', chave: null },
        { emMs: 8000, tipo: 'venda' },
      ],
      depois: [
        { emMs: 0, tipo: 'ambiente', volume: 0.1 },
        { emMs: 0, tipo: 'texto', chave: null },
        { emMs: 800, tipo: 'som', onde: 'traveEsq', som: 'trave' },
        { emMs: 1600, tipo: 'som', onde: 'traveDir', som: 'trave' },
        { emMs: 3000, tipo: 'bola', acao: 'aparecer', em: 'peAtleta7' },
        { emMs: 3500, tipo: 'som', onde: 'atleta10', som: 'voy1', pulso: false },
        { emMs: 4600, tipo: 'bola', acao: 'passar', ate: 'peAtleta10', ms: 1200, som: 'chute', volume: 0.5 },
        { emMs: 6000, tipo: 'som', onde: 'atleta9', som: 'voy2', pulso: false },
        { emMs: 6800, tipo: 'bola', acao: 'passar', ate: 'peAtleta9', ms: 1200, som: 'chute', volume: 0.5 },
        { emMs: 8200, tipo: 'bola', acao: 'chutar', ate: 'gol', ms: 500, som: 'chute' },
        { emMs: 8700, tipo: 'pulso', onde: 'gol', alcance: 18, velocidade: 8 },
        { emMs: 8700, tipo: 'som', onde: 'gol', som: 'torcida', pulso: false },
        { emMs: 8700, tipo: 'ambiente', volume: 0.9 },
        { emMs: 8800, tipo: 'clarao', ms: 2500 },
        { emMs: 9500, tipo: 'texto', chave: 'toquio' },
        { emMs: 18500, tipo: 'texto', chave: 'frase' },
        { emMs: 28500, tipo: 'texto', chave: 'fim' },
        { emMs: 28500, tipo: 'final' },
      ],
      textos: {
        abertura: 'Você aprendeu a ouvir o jogo.\nAgora veja quem joga.',
        toquio: 'Como em Tóquio 2020:\n1 × 0 na Argentina, gol de Nonato.',
        frase: 'Eles não superam a deficiência.\nEles superam os adversários.',
        fim: 'Pode tirar os óculos.',
      },
    },
  },
};
