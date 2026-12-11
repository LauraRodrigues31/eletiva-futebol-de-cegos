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

  // Túnel do tempo (v2): o fecho da experiência, depois do replay. No túnel, nada existe até fazer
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
    cores: { parede: '#7f97a8', chao: '#5c6e7a', teto: '#3a4650', objeto: '#c9d3da', silhueta: '#020304' },

    ponte: {
      texto: 'A sua peneira acabou.\nAgora vem ouvir o que eles fizeram com este jogo.',
      comTempo: 'Você fez {minutos} minutos de peneira.\nAgora vem ouvir o que eles fizeram com este jogo.',
      duracaoMs: 5000,
    },
    aviso: 'As ondas de luz são um desenho da equipe: em campo, ninguém vê o som.',

    pulsos: { velocidade: 4.5, alcance: 9, largura: 0.35, base: { parede: 0.012, chao: 0.02, objeto: 0.0 }, grade: 0.5, rolandoMs: 380 },

    som: {
      grupos: { ambiente: 0.55, memoria: 0.9, objetos: 1, voz: 1, final: 1 },
      eco: { retorno: 0.4, envio: { ambiente: 0.15, memoria: 0.45, objetos: 0.6, voz: 0, final: 0.25 } },
      abaixarDb: 9,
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
    legenda: { distancia: 1.7, altura: -0.42, largura: 1.4, alturaPainel: 0.34, fonte: 30, seguir: 2.2, dicaAltura: -0.68 },
    placa: { largura: 2.2, altura: 0.9, frente: 3.4, y: 2.15, pxPorMetro: 360 },

    bola: { rolarMs: 2400, cor: '#f5c518', frente: 2.0 },
    rastro: { largura: 0.06, opacidade: 0.55 },
    olhar: { coneGraus: 10, tempoMs: 1500, decaimento: 2, dicaAposMs: 9000, dica: 'Para seguir: olhe para a bola, aponte e aperte o gatilho, ou → / Enter.' },
    alvo: { coneGraus: 9, olharMs: 700, pegarOlharMs: 1300, soltarVideoMs: 1200 },
    pegar: { distanciaLeitura: 0.5, leituraPorRaio: 2.4, vooMs: 420, olharLongeGraus: 40, sacudirVelocidade: 1.5, sacudirIntervaloMs: 200 },
    silencio: { distanciaBoca: 0.22, quietoMs: 2200, quietoGrausPorSegundo: 6 },
    iluminar: { intervaloMs: 260, alcance: 2.4, precisaMs: 3000 },
    piscada: { fecharMs: 200, escuroMs: 160, abrirMs: 320 },
    ambiente: { volumeInicial: 0.04, volumeFinal: 0.55, filtroInicial: 320 },

    trechos: [
      {
        id: 'patio', ano: 'Anos 1950', lugar: 'Pátios dos institutos para cegos do Rio, de São Paulo e de Belo Horizonte',
        espaco: 'patio', cor: '#efe9dc', epoca: 'memoria', sala: { largura: 8, profundidade: 8, altura: 4 },
        texto: 'O jogo começou com latas, garrafas e bolas enroladas em sacolas plásticas, para fazer barulho.',
        fontes: [{ nome: 'TCC História do futebol de cegos no Brasil (UFU)', url: 'https://repositorio.ufu.br/bitstream/123456789/49011/3/HistoriaFutebolCegos.pdf', conferido: true }],
        narracao: 'narracao1',
        pontos: { lata: [1.4, 0.06, 0.9], muro: [2.6, 1.0, 3.2], garrafa: [-1.2, 0.1, 1.6], sacola: [-0.6, 0.08, 2.3] },
        midias: [],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'memoria' },
          { emMs: 0, tipo: 'som', som: 'passaros', onde: 'muro', grupo: 'memoria', laco: true, id: 'passaros', volume: 0.5, entradaMs: 2500, pulso: false },
          { emMs: 700, tipo: 'som', som: 'lata', onde: 'muro', grupo: 'memoria', volume: 1 },
          { emMs: 1500, tipo: 'acao', acao: 'lataRola' },
          { emMs: 1600, tipo: 'som', som: 'lata', onde: 'lata', volume: 0.6, taxa: 1.15 },
          { emMs: 2600, tipo: 'narracao' },
          { emMs: 3200, tipo: 'esperar', interacao: 'sacudir', alvo: 'lata', maxMs: 14000, dica: 'Pegue a lata e sacuda (grip ou clique). Ou olhe para ela.' },
          { emMs: 4600, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0], [700, 0], [2400, 0.08]], placa: [[0, 0], [2600, 0], [3400, 1]] },
      },
      {
        id: 'natal78', ano: '1978', lugar: 'Natal (RN)',
        espaco: 'ginasio', cor: '#e8b86a', epoca: 'radio', sala: { largura: 8, profundidade: 8, altura: 4.2 },
        texto: 'Primeiro torneio de futebol de cinco do país, nas Olimpíadas das APAEs.',
        fontes: [{ nome: 'TCC (UFU)', url: 'https://repositorio.ufu.br/bitstream/123456789/49011/3/HistoriaFutebolCegos.pdf', conferido: true }],
        narracao: 'narracao2',
        pontos: { radio: [-1.5, 0.95, 1.1], apito: [0.4, 1.6, 5.2], mesa: [-1.5, 0, 1.1] },
        midias: [],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'radio' },
          { emMs: 300, tipo: 'som', som: 'sintonia', onde: 'radio', grupo: 'memoria', volume: 1 },
          { emMs: 2400, tipo: 'som', som: 'chiado', onde: 'radio', grupo: 'memoria', laco: true, id: 'chiado', volume: 0.25, pulso: false },
          { emMs: 2600, tipo: 'esperar', interacao: 'olhar', alvo: 'radio', maxMs: 9000, dica: 'Olhe para o rádio.' },
          { emMs: 2700, tipo: 'epoca', epoca: 'aberto', ms: 900 },
          { emMs: 2700, tipo: 'parar', id: 'chiado', ms: 900 },
          { emMs: 2900, tipo: 'som', som: 'apito', onde: 'apito', grupo: 'memoria', volume: 1, alcance: 14 },
          { emMs: 3600, tipo: 'som', som: 'apito', onde: 'apito', grupo: 'memoria', volume: 0.35, pulso: false },
          { emMs: 4300, tipo: 'narracao' },
          { emMs: 5600, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0], [2900, 0], [3800, 0.1]], placa: [[0, 0], [4200, 0], [5000, 1]], radio: [[0, 0.15], [2600, 0.3], [2800, 1]] },
      },
      {
        id: 'atenas04', ano: '2004', lugar: 'Atenas · Jogos Paralímpicos',
        espaco: 'campo', cor: '#ffd21f', epoca: 'aberto', sala: { largura: 14, profundidade: 13, altura: 7 },
        gol: { frente: 8.4 },
        placaEm: [0, 4.4, 11.6, 2.4],
        placar: 'BRASIL 3 × 2 ARGENTINA', placarDetalhe: 'final · pênaltis',
        texto: 'O futebol de cegos estreia nos Jogos Paralímpicos. A final contra a Argentina vai aos pênaltis: 3 a 2, Brasil.',
        fontes: [{ nome: 'Agência Gov, ago. 2024', url: 'https://agenciagov.ebc.com.br/noticias/202408/em-paris-dream-team-futebol-de-cegos-busca-sexto-ouro-seguido', conferido: true }],
        narracao: 'narracao3',
        pontos: { marca: [0, 0.1, 2.4], cobrador: [0.9, 0, 1.5], goleiro: [0, 0, 8.15], refletor: [0, 5, 12.4], torcidaEsq: [-6.5, 2.5, 4], torcidaDir: [6.5, 2.5, 4], torcidaFundo: [0, 3, 12], torcidaTras: [0, 2.5, -2] },
        midias: [],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'aberto' },
          { emMs: 0, tipo: 'ambiente', volume: 0 },
          { emMs: 0, tipo: 'som', som: 'ambiente', onde: 'torcidaFundo', grupo: 'memoria', laco: true, id: 'torcida', volume: 1.6, entradaMs: 1500, alcance: 16 },
          { emMs: 200, tipo: 'som', som: 'torcida', onde: 'torcidaEsq', grupo: 'memoria', laco: true, id: 'torcidaEsq', volume: 0.7, alcance: 16 },
          { emMs: 500, tipo: 'som', som: 'torcida', onde: 'torcidaDir', grupo: 'memoria', laco: true, id: 'torcidaDir', volume: 0.7, taxa: 0.94, alcance: 16 },
          { emMs: 900, tipo: 'pulso', onde: 'torcidaTras', alcance: 16 },
          { emMs: 1500, tipo: 'dica', texto: 'Com a bola em jogo, a torcida fica em silêncio para os atletas ouvirem o guizo.' },
          { emMs: 2500, tipo: 'esperar', interacao: 'silencio', maxMs: 15000, dica: 'Peça silêncio: leve o controle à boca, aperte S, ou fique parado.' },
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
          { emMs: 9100, tipo: 'som', som: 'torcida', onde: 'torcidaFundo', grupo: 'memoria', volume: 1.2, alcance: 16 },
          { emMs: 9100, tipo: 'volume', id: 'torcida', volume: 1.4, ms: 400 },
          { emMs: 9300, tipo: 'som', som: 'torcida', onde: 'torcidaEsq', grupo: 'memoria', volume: 0.9, pulso: false },
          { emMs: 9500, tipo: 'som', som: 'torcida', onde: 'torcidaDir', grupo: 'memoria', volume: 0.9, pulso: false },
          { emMs: 10600, tipo: 'volume', id: 'torcida', volume: 0.5, ms: 2500 },
          { emMs: 10800, tipo: 'narracao' },
          { emMs: 12500, tipo: 'pronto' },
        ],
        luz: {
          espaco: [[0, 0], [900, 0], [1600, 0.05], [9100, 0.05], [9600, 0.3]],
          refletor: [[0, 0.25], [2600, 0.25], [5400, 0.7], [9100, 1]],
          placa: [[0, 0], [9400, 0], [10200, 1]],
          placar: [[0, 0], [9400, 0], [10000, 1]],
        },
      },
      {
        id: 'ouros', ano: '2008–2020', lugar: 'Pequim, Londres, Rio e Tóquio',
        espaco: 'roda', cor: '#ffd21f', epoca: 'aberto', sala: { largura: 9, profundidade: 9, altura: 4.5 },
        texto: 'Pequim, 2 a 1 na China. Londres, 2 a 0 na França. Rio, 1 a 0 no Irã. Tóquio, 1 a 0 na Argentina, gol de Nonato. Com Atenas, cinco ouros seguidos.',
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
        pontos: {},
        midias: [
          {
            tipo: 'foto', src: 'src/assets/tunel/rio2016-final.jpg', em: 'parede',
            legenda: 'Rio 2016, final: Brasil 1 × 0 Irã',
            credito: 'Tomaz Silva/Agência Brasil', licenca: 'CC BY 2.0',
            fonte: 'https://commons.wikimedia.org/wiki/File:Brasil_vence_Ir%C3%A3_no_futebol_de_cinco_e_ganha_medalha_ouro_(29637989002).jpg',
          },
        ],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'aberto' },
          { emMs: 400, tipo: 'acao', acao: 'medalha', indice: 0 },
          { emMs: 1500, tipo: 'acao', acao: 'medalha', indice: 1 },
          { emMs: 2600, tipo: 'acao', acao: 'medalha', indice: 2 },
          { emMs: 3700, tipo: 'acao', acao: 'medalha', indice: 3 },
          { emMs: 4800, tipo: 'acao', acao: 'medalha', indice: 4 },
          { emMs: 5300, tipo: 'som', som: 'torcida', onde: 'pessoa', grupo: 'memoria', volume: 0.6, pulso: false, filtro: 1800 },
          { emMs: 5900, tipo: 'narracao' },
          { emMs: 7400, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0], [4800, 0], [5400, 0.06]], placa: [[0, 0], [5600, 0], [6400, 1]] },
      },
      {
        id: 'cpb17', ano: '2017', lugar: 'Comitê Paralímpico Brasileiro',
        espaco: 'palco', cor: '#7fb4ff', epoca: 'aberto', sala: { largura: 8, profundidade: 8, altura: 4.5 },
        texto: 'Mizael Conrado, bicampeão paralímpico, é eleito presidente do Comitê Paralímpico Brasileiro.',
        placaEm: [2.4, 2.7, 3.3, 0.8],
        placaNome: { nome: 'MIZAEL', numero: 5 }, cargo: 'PRESIDENTE · CPB · 2017',
        fontes: [{ nome: 'Diário Online', url: 'https://dol.com.br/esporte/mundo/noticia-403259-bicampeao-do-futebol-de-5-mizael-conrado-e-o-novo-presidente-do-cpb.html', conferido: true }],
        narracao: 'narracao5',
        pontos: { microfone: [1.7, 1.4, 1.4], telao: [-0.4, 2.0, 4.6], palco: [-0.4, 0.5, 3.6] },
        midias: [],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'aberto' },
          { emMs: 500, tipo: 'som', som: 'microfone', onde: 'microfone', volume: 1 },
          { emMs: 1400, tipo: 'som', som: 'projetor', onde: 'telao', grupo: 'memoria', laco: true, id: 'projetor', volume: 0.35 },
          { emMs: 1600, tipo: 'esperar', interacao: 'olhar', alvo: 'telao', maxMs: 9000, dica: 'Olhe para o telão.' },
          { emMs: 1700, tipo: 'acao', acao: 'acenderTelao' },
          { emMs: 2300, tipo: 'som', som: 'torcida', onde: 'telao', grupo: 'memoria', volume: 0.35, filtro: 2500, pulso: false },
          { emMs: 2600, tipo: 'narracao' },
          { emMs: 4400, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0], [1700, 0], [2400, 0.07]], placa: [[0, 0], [2400, 0], [3200, 1]], telao: [[0, 0.06], [1600, 0.12], [1700, 0.12], [2300, 1]] },
      },
      {
        id: 'paris24', ano: '2024', lugar: 'Paris, aos pés da Torre Eiffel',
        espaco: 'paris', cor: '#d9934f', epoca: 'aberto', sala: { largura: 10, profundidade: 10, altura: 6 },
        placar: '0 × 0', placarDetalhe: 'semifinal · pênaltis 3 × 4', placarBronze: 'bronze: 1 × 0 Colômbia',
        texto: '0 a 0 com a Argentina e derrota por 4 a 3 nos pênaltis: a primeira vez fora de uma final. Dois dias depois, o bronze: 1 a 0 na Colômbia, gol de Jefinho.',
        placaEm: [-2.6, 2.5, 4.6, 1],
        chuva: { gotas: 900, velocidade: 7, cor: '#9fb4c0', opacidade: 0.55, raio: 3.2 },
        fontes: [
          { nome: 'Soccerway', url: 'https://pt.soccerway.com/noticias/paralimpicos-argentina-vence-o-brasil-nas-meias-finais-de-futebol-0-0-4-3-g-p/S8KbQNwA', conferido: true },
          { nome: 'Band', url: 'https://www.band.com.br/esportes/brasil-vence-a-colombia-e-conquista-o-bronze-no-futebol-de-cegos-em-paris-202409071741', conferido: true },
        ],
        narracao: 'narracao6',
        pontos: { torre: [0, 0, 8.8], placar: [2.2, 2.3, 4.2], cobranca: [0, 0.2, 5.2] },
        midias: [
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
          { emMs: 0, tipo: 'som', som: 'chuva', onde: 'pessoa', grupo: 'memoria', laco: true, id: 'chuva', volume: 0.9, entradaMs: 1800, pulso: false },
          { emMs: 600, tipo: 'som', som: 'ambiente', onde: 'torre', grupo: 'memoria', laco: true, id: 'torcida', volume: 0.8, filtro: 900, entradaMs: 1500, pulso: false },
          { emMs: 1300, tipo: 'som', som: 'chute', onde: 'cobranca', volume: 0.8 },
          { emMs: 2300, tipo: 'som', som: 'chute', onde: 'cobranca', volume: 0.8 },
          { emMs: 3300, tipo: 'som', som: 'chute', onde: 'cobranca', volume: 0.8 },
          { emMs: 4300, tipo: 'som', som: 'chute', onde: 'cobranca', volume: 0.8 },
          { emMs: 4800, tipo: 'volume', id: 'torcida', volume: 0, ms: 300 },
          { emMs: 4800, tipo: 'volume', id: 'chuva', volume: 0.35, ms: 300 },
          { emMs: 6600, tipo: 'acao', acao: 'bronze' },
          { emMs: 6600, tipo: 'som', som: 'chute', onde: 'cobranca', volume: 1, alcance: 12 },
          { emMs: 7000, tipo: 'som', som: 'torcida', onde: 'torre', grupo: 'memoria', volume: 1, alcance: 14 },
          { emMs: 7000, tipo: 'volume', id: 'torcida', volume: 0.6, ms: 900 },
          { emMs: 7000, tipo: 'volume', id: 'chuva', volume: 0.8, ms: 900 },
          { emMs: 7600, tipo: 'narracao' },
          { emMs: 9200, tipo: 'pronto' },
        ],
        luz: {
          espaco: [[0, 0.03], [4600, 0.05], [4800, 0], [6600, 0], [7000, 0.08]],
          torre: [[0, 0], [600, 0], [2000, 0.35], [4600, 0.35], [4800, 0], [6600, 0], [7200, 0.6]],
          placar: [[0, 0], [1200, 0], [1800, 0.8], [4600, 0.8], [4800, 0.05], [6600, 0.05], [7000, 1]],
          placa: [[0, 0], [7400, 0], [8200, 1]],
        },
      },
      {
        id: 'cegas', ano: '2023 →', lugar: 'Futebol de cegas',
        espaco: 'obra', cor: '#9fb4c0', epoca: 'memoria', sala: { largura: 7, profundidade: 8, altura: 3.6 },
        texto: 'A primeira Copa do Mundo de futebol de cegas foi em 2023, sem o Brasil. A seleção feminina estreou em 2025. Este túnel ainda está em obra.',
        fontes: [{ nome: 'Agência Brasil, out. 2025', url: 'https://agenciabrasil.ebc.com.br/esportes/noticia/2025-10/brasil-estreia-com-vitoria-na-copa-do-mundo-de-futebol-de-cegas', conferido: true }],
        narracao: 'narracao7',
        pontos: { martelo: [2.4, 1.2, 4.5], andaime: [-2.2, 0, 3.0] },
        midias: [],
        roteiro: [
          { emMs: 0, tipo: 'epoca', epoca: 'memoria' },
          { emMs: 700, tipo: 'som', som: 'martelo', onde: 'martelo', volume: 0.7, alcance: 5, intensidade: 0.5 },
          { emMs: 1900, tipo: 'som', som: 'martelo', onde: 'martelo', volume: 0.5, taxa: 0.92, alcance: 4, intensidade: 0.4 },
          { emMs: 2600, tipo: 'narracao' },
          { emMs: 3000, tipo: 'esperar', interacao: 'iluminar', maxMs: 16000, dica: 'Aponte para as paredes para iluminar a obra (controle, ou o olhar).' },
          { emMs: 3200, tipo: 'som', som: 'martelo', onde: 'martelo', volume: 0.6, alcance: 5, intensidade: 0.5 },
          { emMs: 4200, tipo: 'pronto' },
        ],
        luz: { espaco: [[0, 0]], placa: [[0, 0], [2600, 0], [3400, 1]] },
      },
      {
        id: 'saida', ano: 'Hoje', lugar: 'A boca do túnel', espaco: 'saida', cor: '#fff3b0', comprimento: 3,
        texto: 'Você aprendeu a ouvir o jogo. Agora veja quem joga.',
        fontes: [{ nome: 'Os seus dados desta sessão', conferido: true }],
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
        { emMs: 1500, tipo: 'texto', chave: 'abertura' },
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
        fim: 'Pode tirar os óculos.\nNa saída, uma bola com guizo espera por você.',
      },
    },
  },
};
