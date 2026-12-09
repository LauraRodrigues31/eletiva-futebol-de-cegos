export const CONFIG = {
  area: {
    largura: 3,
    profundidade: 3,
    margemAviso: 0.3,
    histerese: 0.1,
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
    raioAlcance: 1,
    raioSaida: 1.3,
    posicaoTutorial: { x: 0, z: -1 },
    velocidadeFase3: 0.7,
    // Com a pessoa perto da bola, a fase 3 anda nesta fração da velocidade, para dar tempo de chutar.
    fatorPertoFase3: 0.3,
    // Fase 2: a bola sai do pé da pessoa e rola até o lugar sorteado, para ela ouvir para onde foi.
    // A espera dá tempo de ler o cartão (1ª tentativa) ou de se preparar (as outras).
    entrada: {
      modos: ['sorteada'],
      velocidade: 1.6,
      esperaPrimeiraMs: 5000,
      esperaMs: 900,
    },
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
    // Guias visuais enquanto o chute está preparado: cor da mira, seta para o gol e gol brilhando
    // (gol: opacidade, 0 = apagado). Uma entrada por tentativa: as ajudas somem ao longo do treino,
    // como as ondas. Fases fora da lista não têm guia visual; quem guia é o chamador (som).
    guia: {
      fases: {
        tutorial: [
          { cor: true, seta: true, gol: 1 },
          { cor: false, seta: false, gol: 0.4 },
          { cor: false, seta: false, gol: 0 },
        ],
      },
      toleranciaGraus: 10,
      cores: { gol: '#3ddc84', trave: '#ffd21f', fora: '#ff5a5a', neutra: '#ffd21f' },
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

  tentativas: {
    tutorial: 3,
    fase2: 3,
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
  },

  // Ficha da peneira: aparece ao entrar no resultado, antes do replay. O texto é o mesmo para
  // qualquer placar. {placar} vira "Você fez X gols em Y pênaltis" (fase2 + fase3; ver textoFinal).
  ficha: {
    titulo: 'FICHA DA PENEIRA',
    linhas: [
      '{placar}.',
      '',
      'Você teve três minutos de treino.',
      'A seleção treina há anos para ouvir',
      'o guizo, o chamador e as traves.',
      '',
      'No jogo de verdade:',
      '· disputa de pênaltis tem 3 cobranças',
      '· o pênalti tem de sair em 4 segundos',
      '· a torcida fica em silêncio para o guizo ser ouvido',
      '',
      'Isto foi um exercício de um esporte,',
      'não como é ser cego.',
      '',
      'Assista: "Futebol de Cegos: O Jogo Mais Difícil"',
    ],
    botao: 'Continuar',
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
    camisetaDobrada: 'src/assets/modelos/camiseta_dobrada.glb',
  },

  sons: {
    pasta: 'src/assets/audios/',
    // Volume de tudo junto (0 a 1). Abaixa todos os sons na mesma proporção, sem mudar a mistura.
    volumeGeral: 0.5,
    // trecho: [início, fim] em segundos, para tocar só uma parte do arquivo.
    // laco: [início, fim] do trecho que repete.
    arquivos: {
      ambiente: { arquivo: 'ambiente_arena.mp3', volume: 0.9 },
      apito: { arquivo: 'apitos.mp3', trecho: [0.55, 1.9], volume: 0.8 },
      trave: { arquivo: 'batida_trave.mp3', trecho: [0, 0.6], volume: 1 },
      // distanciaReferencia menor que a geral: o guizo cresce bem quando a pessoa chega perto.
      guizoParado: { arquivo: 'guizo_parado.mp3', laco: [0, 1], volume: 1.8, distanciaReferencia: 0.6 },
      guizoRolando: { arquivo: 'bola_guizo_rolando.wav', volume: 5, distanciaReferencia: 0.7 },
      chute: { arquivo: 'chute_guizo.mp3', trecho: [0, 1], volume: 1 },
      chuteReplay: { arquivo: 'chute_padrao.mp3', trecho: [0, 1], volume: 0.6 },
      maoLateral: { arquivo: 'mao_lateral.mp3', volume: 1 },
      torcida: { arquivo: 'torcida_vibrando.mp3', volume: 0.9 },
    },
    // Volume da ambiência do estádio em cada momento (0 a 1).
    ambiente: {
      vestiario: 0.25,
      entrada: 0.7,
      jogada: 0.08,
      pausa: 0.45,
      resultado: 0.6,
      // Na apresentação dos sons (entrada em campo): baixa, para ouvir cada som apresentado.
      escuta: 0.1,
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
  },

  debug: false,
  vestiario: {
    sala: {
      minX: -3,
      maxX: 3,
      minZ: -1.2,
      maxZ: 3,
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
      fileiras: [
        { borda: -0.6, sentido: 1 },
        { borda: 2.42, sentido: -1 },
      ],
      doJogador: 2,
      nomeJogador: 'VOCÊ',
      jogadores: [
        { nome: 'JEFINHO', numero: 7, chuteira: { cabedal: '#ff4fa3', solado: '#f4f4f4', travas: '#ff4fa3', cadarco: '#f4f4f4' } },
        { nome: 'MIZAEL', numero: 5, chuteira: { cabedal: '#f2f2f2', solado: '#1d4fd8', travas: '#1d4fd8', cadarco: '#f2f2f2' } },
        { nome: 'VOCÊ', numero: 9, chuteira: { cabedal: '#141414', solado: '#ffd21f', travas: '#ffd21f', cadarco: '#141414' } },
        { nome: 'RICARDINHO', numero: 10, chuteira: { cabedal: '#ff6a00', solado: '#141414', travas: '#ff6a00', cadarco: '#ffe0c2' } },
        { nome: 'NONATO', numero: 8, chuteira: { cabedal: '#1f3fbf', solado: '#f4f4f4', travas: '#7fd8ff', cadarco: '#f4f4f4' } },
        { nome: 'CÁSSIO', numero: 6, chuteira: { cabedal: '#b6f22a', solado: '#141414', travas: '#b6f22a', cadarco: '#141414' } },
        { nome: 'T. PARANÁ', numero: 3, chuteira: { cabedal: '#d62828', solado: '#f4f4f4', travas: '#141414', cadarco: '#f4f4f4' } },
        { nome: 'JARDIEL', numero: 2, chuteira: { cabedal: '#6a2bd9', solado: '#f4f4f4', travas: '#ff4fa3', cadarco: '#f4f4f4' } },
        { nome: 'MARQUINHOS', numero: 11, chuteira: { cabedal: '#d4a72c', solado: '#141414', travas: '#d4a72c', cadarco: '#141414' } },
        { nome: 'DAMIÃO', numero: 4, chuteira: { cabedal: '#19c3b0', solado: '#0f2a4a', travas: '#0f2a4a', cadarco: '#f4f4f4' } },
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
    pausaNoEscuro: 800,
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

  // Faixa no topo da tela, só com a venda: marcas que correm ao girar e o marcador GOL. Não mostra a bola.
  // soNoComputador: no Quest o corpo já sabe para onde está virado; a bússola só compensa o mouse.
  bussola: {
    soNoComputador: true,
    fases: ['tutorial', 'fase2', 'fase3'],
    campoGraus: 120,
    passoGraus: 15,
    ordem: 1004,
  },

  ondas: {
    periodo: 1600,
    arcos: 3,
    raioInicial: 0.15,
    raioFinal: 0.6,
    abertura: 70,
    espessura: 0.08,
    entrada: 0.15,
    cor: '#7fd8ff',
    ordem: 1002,
    fases: {
      // Na entrada em campo, as ondas ficam na bola de demonstração da apresentação dos sons.
      'entrada-campo': { ativa: true, opacidade: 0.9 },
      tutorial: { ativa: true, opacidade: 0.9, porTentativa: [1, 0.5, 0.2] },
      fase2: { ativa: false, opacidade: 0.9 },
      fase3: { ativa: false, opacidade: 0.9 },
      // No túnel do tempo, as ondas acendem os painéis: cada som aparece no lugar dele.
      tunel: { ativa: true, opacidade: 1 },
    },
  },

  brilhoTraves: {
    intervalo: 5000,
    duracao: 900,
    comprimento: 1,
    raio: 0.06,
    ordem: 1003,
    fases: {
      tutorial: { ativa: true, opacidade: 1, porTentativa: [1, 0.5, 0.2] },
      fase2: { ativa: false, opacidade: 1 },
      fase3: { ativa: false, opacidade: 1 },
    },
  },

  placar: {
    gol: 'GOL!',
    erro: 'Não foi gol',
    titulo: 'Fim dos pênaltis',
    botao: 'Reiniciar pênaltis',
    botaoContinuar: 'Continuar',
    duracaoFade: 250,
    distanciaTela: 1.2,
    ordem: 1006,
  },

  estadio: {
    linhas: { espessura: 0.08, faixaGrama: 4, marcaTerco: 0.5 },
    circuloCentral: 3,
    areaPenalti: { raio: 6 },
    marcas: { penalti: 6, segundoPenalti: 8, raio: 0.1 },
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

  // Túnel do tempo: o fecho da experiência, depois do replay. A luz é feita de som: cada painel
  // só acende quando toca o som da sua época, com as ondas do jogo. A bola com guizo é a seta.
  // A pessoa fica parada: cada avanço é uma piscada preta e o túnel vem até ela.
  // Medidas em metros reais (escala 1), tempos em ms a partir da chegada ao trecho.
  // Textos: só dados conferidos (fontes de cada trecho). exibir: true mostra um texto ainda sem conferência.
  tunel: {
    ordem: 1012,
    ordemPiscada: 1011,
    ordemClarao: 1009,
    comprimentoPadrao: 6,
    largura: 2.6,
    altura: 3,
    corParede: '#1b2024',
    corChao: '#0d0f11',
    corTeto: '#090a0b',
    neblina: { cor: '#050606', perto: 4, longe: 26 },
    fundo: '#050606',
    luzMaxima: 1.1,
    entradaIgnoradaMs: 1500,

    ponte: {
      texto: 'A sua peneira acabou.\nAgora vem ver o que eles fizeram com este jogo.',
      comTempo: 'Você fez {minutos} minutos de peneira.\nAgora vem ver o que eles fizeram com este jogo.',
      duracaoMs: 4500,
    },
    aviso: 'As ondas de luz são um desenho da equipe: em campo, ninguém vê o som.',

    layout: {
      bola: 1.2,
      bolaInicio: 0.6,
      painel: { z: 1.8, y: 1.55 },
      vitrine: { recuo: 0.45, z: 2.4 },
      fundo: 4,
      placa: 2.2,
      nichos: { inicio: 3.0, passo: 0.62, y: 1.45 },
      atrasDaPessoa: 1,
    },
    painel: {
      largura: 1.6,
      altura: 1.0,
      pxPorMetro: 640,
      fonteTexto: 38,
      fonteAno: 92,
      fonteLugar: 30,
      fonteFonte: 20,
      inclinacaoGraus: 25,
      luzMinima: 0.04,
      fundo: '#efe9dc',
      tinta: '#10130f',
    },
    poca: { raio: 0.9, opacidade: 0.45 },
    vitrine: { largura: 0.5, altura: 0.95, vidro: 0.12, giro: 0.35, luz: 3, legendaModelo: 'Modelo do projeto, não é a peça original' },

    bola: { rolarMs: 1800, cor: '#f5c518' },
    rastro: { largura: 0.06, opacidade: 0.55 },
    olhar: { coneGraus: 12, tempoMs: 1000, decaimento: 2, dicaAposMs: 12000, dica: 'Olhe para a bola para seguir.' },
    piscada: { fecharMs: 180, escuroMs: 120, abrirMs: 260 },
    ambiente: { volumeInicial: 0.05, volumeFinal: 0.6, filtroInicial: 350 },
    ondas: { quantas: 6, duracaoMs: 1800 },

    roteiroPadrao: [
      { emMs: 400, tipo: 'toque', onde: 'painel' },
      { emMs: 1200, tipo: 'narracao' },
      { emMs: 2600, tipo: 'pronto' },
    ],
    luzPadrao: { painel: [[0, 0], [600, 0], [1400, 1]] },

    trechos: [
      {
        id: 'hoje', ano: 'Hoje', lugar: 'Entrada do túnel', midia: 'ficha', som: 'guizoParado', nivel: 1,
        cor: '#ffd21f', largura: 2.4, altura: 2.8, painel: { largura: 1.0, altura: 0.62 },
        texto: 'A sua peneira. Daqui em diante, o assunto deixa de ser você.',
        fontes: [{ nome: 'Os seus dados desta sessão', conferido: true }],
        narracao: 'narracao0',
        roteiro: [
          { emMs: 400, tipo: 'toque', onde: 'bola' },
          { emMs: 1000, tipo: 'narracao' },
          { emMs: 2200, tipo: 'pronto' },
        ],
        luz: { painel: [[0, 0], [600, 0], [1400, 1]] },
      },
      {
        id: 'anos50', ano: 'Anos 1950', lugar: 'Pátios dos institutos para cegos do Rio, de São Paulo e de Belo Horizonte',
        midia: 'giz', efeito: 'lata', som: 'lata', nivel: 2, cor: '#efe9dc', corParede: '#201b16', largura: 2.0, altura: 2.4,
        texto: 'O jogo começou com latas, garrafas e bolas enroladas em sacolas plásticas, para fazer barulho.',
        vitrine: { objetos: ['lata', 'garrafa', 'sacola'], legenda: 'Lata, garrafa e bola de sacola' },
        fontes: [{ nome: 'TCC História do futebol de cegos no Brasil (UFU)', url: 'https://repositorio.ufu.br/bitstream/123456789/49011/3/HistoriaFutebolCegos.pdf', conferido: true }],
        narracao: 'narracao1',
        roteiro: [
          { emMs: 0, tipo: 'efeito', efeito: 'lata', acao: 'iniciar' },
          { emMs: 300, tipo: 'toque', onde: 'chao', escalaOnda: 0.6 },
          { emMs: 1300, tipo: 'narracao' },
          { emMs: 3000, tipo: 'efeito', efeito: 'lata', acao: 'parar' },
          { emMs: 3000, tipo: 'pronto' },
        ],
        luz: { painel: [[0, 0], [500, 0], [1300, 0.75]], vitrine: [[0, 0], [1600, 0], [2200, 1]] },
      },
      {
        id: 'natal78', ano: '1978', lugar: 'Natal (RN)', midia: 'faixa', efeito: 'madeira', som: 'apito', nivel: 3,
        texto: 'Primeiro torneio de futebol de cinco do país, nas Olimpíadas das APAEs.',
        faixa: '1º TORNEIO · NATAL',
        fontes: [{ nome: 'TCC (UFU)', url: 'https://repositorio.ufu.br/bitstream/123456789/49011/3/HistoriaFutebolCegos.pdf', conferido: true }],
        narracao: 'narracao2',
        roteiro: [
          { emMs: 400, tipo: 'toque', onde: 'fundo' },
          { emMs: 650, tipo: 'som', onde: 'fundo', volume: 0.35 },
          { emMs: 900, tipo: 'som', onde: 'fundo', volume: 0.15 },
          { emMs: 1500, tipo: 'narracao' },
          { emMs: 2800, tipo: 'pronto' },
        ],
        luz: { painel: [[0, 0], [700, 0], [1500, 1]] },
      },
      {
        id: 'mundial98', ano: '1998', lugar: 'Paulínia (SP)', midia: 'foto', efeito: 'bandas', som: 'maoLateral', nivel: 4,
        texto: 'O Brasil recebe e vence o primeiro Mundial, contra a Argentina. Mizael Conrado é eleito o melhor jogador do mundo.',
        textoConferido: 'Mizael Conrado é eleito o melhor jogador do mundo.',
        vitrine: { jogador: 'MIZAEL', legenda: 'MIZAEL 5 · melhor do mundo, 1998' },
        fontes: [
          { nome: 'Mundial de 1998 em Paulínia: conferir com a CBDV ou a IBSA', conferido: false },
          { nome: 'Diário Online', url: 'https://dol.com.br/esporte/mundo/noticia-403259-bicampeao-do-futebol-de-5-mizael-conrado-e-o-novo-presidente-do-cpb.html', conferido: true },
        ],
        exibir: false,
        narracao: 'narracao3',
        roteiro: [
          { emMs: 400, tipo: 'toque', onde: 'paredeOposta' },
          { emMs: 1900, tipo: 'narracao' },
          { emMs: 3400, tipo: 'pronto' },
        ],
        luz: { painel: [[0, 0], [1200, 0], [1900, 1]], vitrine: [[0, 0], [2000, 0], [2600, 1]], extras: { bandas: [[0, 0], [600, 0], [1500, 1]] } },
      },
      {
        id: 'atenas04', ano: '2004', lugar: 'Atenas', midia: 'gol', efeito: 'atenas', som: 'trave', nivel: 7,
        largura: 4.2, altura: 3.6, comprimento: 7, gol: { distancia: 4.5 },
        placar: 'BRASIL 3 × 2 ARGENTINA', placarDetalhe: 'final · pênaltis',
        texto: 'O futebol de cegos estreia nos Jogos Paralímpicos. A final contra a Argentina vai aos pênaltis: 3 a 2, Brasil.',
        fontes: [{ nome: 'Agência Gov, ago. 2024', url: 'https://agenciagov.ebc.com.br/noticias/202408/em-paris-dream-team-futebol-de-cegos-busca-sexto-ouro-seguido', conferido: true }],
        narracao: 'narracao4',
        roteiro: [
          { emMs: 0, tipo: 'ambiente', volume: 0.02 },
          { emMs: 900, tipo: 'toque', onde: 'traveEsq', som: 'trave' },
          { emMs: 1700, tipo: 'toque', onde: 'traveDir', som: 'trave' },
          { emMs: 3500, tipo: 'som', onde: 'bola', som: 'chute' },
          { emMs: 3500, tipo: 'bola', acao: 'chutar', ate: 'gol', ms: 400 },
          { emMs: 3900, tipo: 'onda', onde: 'gol', escala: 3 },
          { emMs: 4300, tipo: 'som', onde: 'fundo', som: 'torcida', volume: 0.8 },
          { emMs: 4300, tipo: 'ambiente', volume: null },
          { emMs: 4800, tipo: 'narracao' },
          { emMs: 5300, tipo: 'bola', acao: 'passar', ate: 'bola', ms: 1100 },
          { emMs: 6500, tipo: 'pronto' },
        ],
        luz: {
          tunel: [[0, 1], [400, 0], [4300, 0], [5300, 1]],
          painel: [[0, 0], [4000, 0], [4600, 1]],
          extras: { rede: [[0, 0.06], [4000, 0.06], [4600, 1]], placar: [[0, 0], [4000, 0], [4600, 1]] },
        },
      },
      {
        id: 'ouros', ano: '2008–2020', lugar: 'Pequim, Londres, Rio e Tóquio', midia: 'medalhas', efeito: 'cincoBolas', som: 'guizoRolando', nivel: 8,
        largura: 3.4, altura: 3.8, comprimento: 7,
        texto: 'Pequim, 2 a 1 na China. Londres, 2 a 0 na França. Rio, 1 a 0 no Irã. Tóquio, 1 a 0 na Argentina, gol de Nonato. Com Atenas, cinco ouros seguidos.',
        medalhas: [
          { ano: '2004', placar: '3 × 2 pên.' },
          { ano: '2008', placar: '2 × 1 China' },
          { ano: '2012', placar: '2 × 0 França' },
          { ano: '2016', placar: '1 × 0 Irã' },
          { ano: '2020', placar: '1 × 0 Argentina' },
        ],
        vitrine: { jogador: 'NONATO', legenda: 'NONATO 8 · Tóquio 2020: gol da final' },
        fontes: [
          { nome: 'Agência Gov, ago. 2024', url: 'https://agenciagov.ebc.com.br/noticias/202408/em-paris-dream-team-futebol-de-cegos-busca-sexto-ouro-seguido', conferido: true },
          { nome: 'O Imparcial', url: 'https://oimparcial.com.br/noticias/2021/09/futebol-de-5-brasileiro-fatura-o-pentacampeonato-na-toquio-2020/', conferido: true },
        ],
        narracao: 'narracao5',
        roteiro: [
          { emMs: 300, tipo: 'bolaExtra', indice: 0, de: 'fundo', ate: 'baseNicho0', ms: 800 },
          { emMs: 1200, tipo: 'bolaExtra', indice: 1, de: 'fundo', ate: 'baseNicho1', ms: 800 },
          { emMs: 2100, tipo: 'bolaExtra', indice: 2, de: 'fundo', ate: 'baseNicho2', ms: 800 },
          { emMs: 3000, tipo: 'bolaExtra', indice: 3, de: 'fundo', ate: 'baseNicho3', ms: 800 },
          { emMs: 3900, tipo: 'bolaExtra', indice: 4, de: 'fundo', ate: 'baseNicho4', ms: 800 },
          { emMs: 4800, tipo: 'narracao' },
          { emMs: 6800, tipo: 'pronto' },
        ],
        luz: {
          painel: [[0, 0], [4800, 0], [5400, 1]],
          vitrine: [[0, 0], [5400, 0], [6000, 1]],
          extras: {
            medalha0: [[0, 0], [1100, 0], [1600, 1]],
            medalha1: [[0, 0], [2000, 0], [2500, 1]],
            medalha2: [[0, 0], [2900, 0], [3400, 1]],
            medalha3: [[0, 0], [3800, 0], [4300, 1]],
            medalha4: [[0, 0], [4700, 0], [5200, 1]],
          },
        },
      },
      {
        id: 'cpb17', ano: '2017', lugar: 'Comitê Paralímpico Brasileiro', midia: 'foto', efeito: 'azulejo', som: 'microfone', nivel: 6,
        texto: 'Mizael Conrado, bicampeão paralímpico, é eleito presidente do Comitê Paralímpico Brasileiro.',
        placa: { nome: 'MIZAEL', numero: 5 }, cargo: 'PRESIDENTE · CPB · 2017',
        fontes: [{ nome: 'Diário Online', url: 'https://dol.com.br/esporte/mundo/noticia-403259-bicampeao-do-futebol-de-5-mizael-conrado-e-o-novo-presidente-do-cpb.html', conferido: true }],
        narracao: 'narracao6',
        roteiro: [
          { emMs: 400, tipo: 'toque', onde: 'placa' },
          { emMs: 1600, tipo: 'narracao' },
          { emMs: 3200, tipo: 'pronto' },
        ],
        luz: { painel: [[0, 0], [1600, 0], [2300, 1]], extras: { placa: [[0, 0], [500, 0], [1100, 1]], cargo: [[0, 0], [1100, 0], [1600, 1]] } },
      },
      {
        id: 'paris24', ano: '2024', lugar: 'Paris, aos pés da Torre Eiffel', midia: 'placar', efeito: 'chuva', som: 'chute', nivel: 3,
        cor: '#d9934f', largura: 2.8, altura: 3.2,
        placar: '0 × 0', placarDetalhe: 'semifinal · pênaltis 3 × 4', placarBronze: 'bronze: 1 × 0 Colômbia',
        texto: '0 a 0 com a Argentina e derrota por 4 a 3 nos pênaltis: a primeira vez fora de uma final. Dois dias depois, o bronze: 1 a 0 na Colômbia, gol de Jefinho.',
        vitrine: { jogador: 'JEFINHO', legenda: 'JEFINHO 7 · Paris 2024: gol do bronze' },
        chuva: { gotas: 500, velocidade: 6, cor: '#9fb4c0', opacidade: 0.5 },
        fontes: [
          { nome: 'Soccerway', url: 'https://pt.soccerway.com/noticias/paralimpicos-argentina-vence-o-brasil-nas-meias-finais-de-futebol-0-0-4-3-g-p/S8KbQNwA', conferido: true },
          { nome: 'Band', url: 'https://www.band.com.br/esportes/brasil-vence-a-colombia-e-conquista-o-bronze-no-futebol-de-cegos-em-paris-202409071741', conferido: true },
        ],
        narracao: 'narracao7',
        roteiro: [
          { emMs: 0, tipo: 'efeito', efeito: 'chuva', acao: 'iniciar' },
          { emMs: 800, tipo: 'toque', onde: 'fundo' },
          { emMs: 1700, tipo: 'toque', onde: 'fundo' },
          { emMs: 2600, tipo: 'toque', onde: 'fundo' },
          { emMs: 3500, tipo: 'toque', onde: 'fundo' },
          { emMs: 6000, tipo: 'toque', onde: 'fundo' },
          { emMs: 6000, tipo: 'efeito', efeito: 'placarBronze', acao: 'iniciar' },
          { emMs: 6600, tipo: 'narracao' },
          { emMs: 8000, tipo: 'pronto' },
        ],
        luz: {
          tunel: [[0, 1], [4300, 1], [4600, 0], [6000, 0], [6400, 0.6]],
          painel: [[0, 0], [800, 0.2], [1700, 0.4], [2600, 0.6], [3500, 0.8], [4300, 0.8], [4600, 0], [6000, 0], [6400, 0.6]],
          vitrine: [[0, 0], [6600, 0], [7200, 0.8]],
          extras: { torre: [[0, 0.15], [4300, 0.15], [4600, 0], [6000, 0], [6400, 0.4]] },
        },
      },
      {
        id: 'cegas', ano: '2023 →', lugar: 'Futebol de cegas', midia: 'obra', efeito: 'obra', som: 'guizoParado', nivel: 2,
        cor: '#9fb4c0', obra: { inicio: 1.1, largura: 1.9, altura: 2.2, fundo: 2.4, corDentro: '#262d33' },
        texto: 'A primeira Copa do Mundo de futebol de cegas foi em 2023, sem o Brasil. A seleção feminina estreou em 2025. Este túnel ainda está em obra.',
        fontes: [{ nome: 'Agência Brasil, out. 2025', url: 'https://agenciabrasil.ebc.com.br/esportes/noticia/2025-10/brasil-estreia-com-vitoria-na-copa-do-mundo-de-futebol-de-cegas', conferido: true }],
        narracao: 'narracao8',
        roteiro: [
          { emMs: 600, tipo: 'toque', onde: 'moldura', volume: 0.5, filtro: 600, opacidadeOnda: 0.5 },
          { emMs: 2100, tipo: 'narracao' },
          { emMs: 3200, tipo: 'pronto' },
        ],
        luz: { painel: [[0, 0], [1400, 0], [2100, 1]], extras: { moldura: [[0, 0], [700, 0], [1500, 0.5]] } },
      },
      {
        id: 'saida', ano: 'Saída', lugar: 'A boca do túnel', efeito: 'saida', nivel: 10, cor: '#fff3b0',
        largura: 4.5, altura: 4.5, comprimento: 3,
        texto: 'Você aprendeu a ouvir o jogo. Agora veja quem joga.',
        narracao: 'narracao9',
      },
    ],

    // A saída: um pedaço de campo no fim do túnel. Os atletas são silhuetas numeradas, sem nome: não são retratos.
    saida: {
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
      venda: { distancia: 0.7, altura: -0.35, esperaMaxMs: 5000, vooMs: 1500, arco: 0.6, escala: 1.4, texto: 'A venda era emprestada.' },
      antes: [
        { emMs: 0, tipo: 'luzCampo', ms: 3000 },
        { emMs: 0, tipo: 'ambiente', volume: 0.6 },
        { emMs: 1500, tipo: 'texto', chave: 'abertura' },
        { emMs: 6000, tipo: 'venda' },
      ],
      depois: [
        { emMs: 0, tipo: 'ambiente', volume: 0.1 },
        { emMs: 0, tipo: 'texto', chave: null },
        { emMs: 800, tipo: 'toque', onde: 'traveEsq', som: 'trave' },
        { emMs: 1600, tipo: 'toque', onde: 'traveDir', som: 'trave' },
        { emMs: 3000, tipo: 'bola', acao: 'aparecer', em: 'peAtleta7' },
        { emMs: 3500, tipo: 'som', onde: 'atleta10', som: 'voy1' },
        { emMs: 4600, tipo: 'bola', acao: 'passar', ate: 'peAtleta10', ms: 1200, som: 'chute', volume: 0.5 },
        { emMs: 6000, tipo: 'som', onde: 'atleta9', som: 'voy2' },
        { emMs: 6800, tipo: 'bola', acao: 'passar', ate: 'peAtleta9', ms: 1200, som: 'chute', volume: 0.5 },
        { emMs: 8200, tipo: 'bola', acao: 'chutar', ate: 'gol', ms: 500, som: 'chute' },
        { emMs: 8700, tipo: 'onda', onde: 'gol', escala: 4 },
        { emMs: 8700, tipo: 'som', onde: 'fundo', som: 'torcida' },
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
        fim: 'Pode tirar os óculos.\nNa saída, uma bola com guizo espera por você.',
      },
    },
  },
};
