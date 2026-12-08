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
};
