import { atualizarProximidade } from './proximity.js';

export function layoutCabines(config) {
  const { cabines } = config.vestiario;
  const { porFileira, espacamento, fileiras, doJogador, nomeJogador, jogadores, assento, vendaNoAssento } = cabines;
  const inicio = -((porFileira - 1) * espacamento) / 2;

  return jogadores.map((jogador, indice) => {
    const fileira = Math.floor(indice / porFileira);
    const { borda, sentido } = fileiras[fileira];
    const x = arredondar(inicio + (indice % porFileira) * espacamento);
    const ehDoJogador = indice === doJogador;
    return {
      indice,
      fileira,
      sentido,
      x,
      borda,
      rotacaoY: sentido === 1 ? 0 : Math.PI,
      numero: jogador.numero,
      nome: ehDoJogador ? nomeJogador : jogador.nome,
      chuteira: jogador.chuteira,
      luvas: jogador.goleiro ? jogador.luvas ?? null : null,
      fala: ehDoJogador ? null : jogador.fala ?? null,
      ehDoJogador,
      goleiro: !ehDoJogador && Boolean(jogador.goleiro),
      posVenda: { x, y: assento.altura, z: arredondar(borda - sentido * vendaNoAssento) },
    };
  });
}

export function cabineDoJogador(config) {
  return layoutCabines(config).find((c) => c.ehDoJogador);
}

function faixaZ(a, b) {
  return { minZ: arredondar(Math.min(a, b)), maxZ: arredondar(Math.max(a, b)) };
}

export function colisoresVestiario(config) {
  const { sala, cabines } = config.vestiario;
  const { largura, profundidade, cabecaNaBorda } = cabines;
  const caixas = [];
  for (const c of layoutCabines(config)) {
    const fundo = c.borda - c.sentido * profundidade;
    const lados = { minX: c.x - largura / 2, maxX: c.x + largura / 2 };
    caixas.push({ ...lados, ...faixaZ(fundo, c.borda), baixo: true });
    caixas.push({ ...lados, ...faixaZ(fundo, c.borda - c.sentido * cabecaNaBorda), baixo: false });
  }
  const { porta, quadro } = elementosParede(config);
  caixas.push({ minX: sala.maxX - 0.09, maxX: sala.maxX, minZ: porta.z - porta.largura / 2, maxZ: porta.z + porta.largura / 2, baixo: false });
  caixas.push({ minX: sala.minX, maxX: sala.minX + 0.03, minZ: quadro.z - quadro.largura / 2, maxZ: quadro.z + quadro.largura / 2, baixo: false });
  const limites = { minX: sala.minX, maxX: sala.maxX, minZ: sala.minZ, maxZ: sala.maxZ };
  return {
    andar: { caixas, limites },
    cabeca: { caixas: caixas.filter((c) => !c.baixo), limites },
  };
}

export function elementosParede(config) {
  const [frente, fundo] = config.vestiario.cabines.fileiras;
  const meioCorredor = arredondar((frente.borda + fundo.borda) / 2);
  return {
    porta: { z: meioCorredor, largura: 1 },
    quadro: { z: meioCorredor, largura: 1.9 },
  };
}

export function atualizarAlcanceVenda(estadoAtual, distancia, config) {
  const { entrar, sair } = config.vestiario.alcance;
  return atualizarProximidade(estadoAtual, distancia, {
    bola: { raioAlcance: entrar, raioSaida: sair },
  });
}

export function podePegarVenda(estadoAlcance, oculos) {
  return oculos || estadoAlcance === 'perto';
}

function arredondar(n) {
  return Math.round(n * 1000) / 1000;
}
