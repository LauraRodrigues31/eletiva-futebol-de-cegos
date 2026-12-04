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

  // Ficha da peneira: aparece ao entrar no resultado, antes do replay. O texto é o mesmo para
  // qualquer placar. {placar} vira "Você fez X gols em Y pênaltis" (fase2 + fase3; ver textoFinal).
  // Apresentação dos sons na entrada em campo, antes do treino: um som por vez, com uma frase,
  // e silêncio entre eles. Enter ou gatilho pulam. id: guizo, rolando, chamador ou silencio.
  apresentacaoSons: {
    esperaInicialMs: 1200,
    pausaEntreMs: 1200,
    etapas: [
      { id: 'guizo', texto: 'Este é o guizo da bola.\nEla está parada à sua frente.', duracaoMs: 5000 },
      { id: 'rolando', texto: 'Assim ela soa rolando.', duracaoMs: 5000 },
      { id: 'chamador', texto: 'Este é o chamador.\nEle bate nas traves para mostrar onde fica o gol.', duracaoMs: 5500 },
      { id: 'silencio', texto: 'Durante a jogada,\na torcida fica em silêncio.', duracaoMs: 5000 },
    ],
    // Batidas na etapa do chamador (ms desde o começo da etapa): esquerda, direita, duas vezes.
    batidas: [
      { emMs: 700, lado: 'left' },
      { emMs: 1150, lado: 'right' },
      { emMs: 3000, lado: 'left' },
      { emMs: 3450, lado: 'right' },
    ],
    // Na etapa do silêncio, a torcida fica alta por este tempo e depois se cala.
    torcidaAltaMs: 2000,
    distancia: 1.5,
    larguraRolando: 1.5,
    pular: 'Enter ou gatilho: pular',
  },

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
  },

  // Placas do túnel do tempo (banda.glb), em fila atrás do gol, viradas para o jogador.
  placas: {
    largura: 2,
    vao: 0.1,
    atrasDoGol: 2.8,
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
      minZ: -2.4,
      maxZ: 2.6,
      altura: 3,
    },
    cabines: {
      quantidade: 5,
      espacamento: 0.9,
      largura: 0.82,
      altura: 2.1,
      profundidade: 0.5,
      numeros: [7, 3, 9, 10, 5],
      doJogador: 2,
      nomeJogador: 'VOCÊ',
    },
    banco: {
      z: -0.8,
      altura: 0.45,
      profundidade: 0.36,
    },
    alcance: {
      entrar: 0.9,
      sair: 1.1,
    },
    cores: {
      parede: '#c9ced4',
      chao: '#8d949c',
      teto: '#e6e8eb',
      madeira: '#8a5a35',
      camisa: '#f2c230',
      numeroCamisa: '#1f6b3a',
      destaque: '#ffd21f',
      venda: '#0b0b0b',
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
    banda: { altura: 1, espessura: 0.06, inclinacao: 0.08 },
    entorno: { lateral: 5, fundo: 5 },
    alambrado: { distancia: 3.5, altura: 4 },
    arquibancada: {
      fileirasLaterais: 8,
      fileirasFundo: 6,
      alturaDegrau: 0.42,
      profundidadeDegrau: 0.8,
      espacamento: 0.6,
      ocupacao: 0.75,
      semente: 2026,
    },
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
    torres: { altura: 20 },
    cores: {
      gramaClara: '#3f8a4a',
      gramaEscura: '#357a40',
      linha: '#f4f4f4',
      entorno: '#2c4a33',
      chao: '#15201a',
      banda: '#1d3f8f',
      bandaDetalhe: '#ffd21f',
      concreto: '#80868e',
      assento: '#2a5bb0',
      trave: '#f2f2f2',
      timeCasa: '#f2c230',
      timeVisitante: '#d8dde3',
      goleiroCasa: '#e8542e',
      goleiroVisitante: '#7a3fb0',
      tecnico: '#1f6b3a',
      arbitro: '#111111',
      colete: '#ff7a00',
      calca: '#1d2733',
    },
  },
};
