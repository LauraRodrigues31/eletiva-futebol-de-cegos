import { batidasDasTraves, posicaoApito } from './sons.js';

// Apresentação dos sons na entrada em campo, seguindo o mapa sonoro (docs/MAPA-SONORO.md):
// cada som vem do lugar dele, um por vez, com uma frase que diz de onde vem e para onde virar,
// e silêncio entre eles. Roteiro e textos em CONFIG.apresentacaoSons.

// Onde cada toque pode soar, e com que som.
export const SOM_DO_TOQUE = Object.freeze({
  'trave-esquerda': 'trave',
  'trave-direita': 'trave',
  arbitro: 'apito',
  'banda-esquerda': 'maoLateral',
  'banda-direita': 'maoLateral',
});

const ALTURA_BANDA = 0.5;

export function duracaoTotal({ esperaInicialMs, pausaEntreMs, etapas }) {
  return esperaInicialMs + etapas.reduce((soma, e) => soma + e.duracaoMs, 0) + pausaEntreMs * (etapas.length - 1);
}

// Em que ponto do roteiro está o tempo t (ms desde o começo).
// { tipo: 'espera' } antes da 1ª etapa, { tipo: 'etapa', indice, etapa, t } durante uma etapa,
// { tipo: 'pausa', indice } no silêncio depois da etapa indice, e null quando acabou.
export function momentoNoRoteiro(roteiro, t) {
  const { esperaInicialMs, pausaEntreMs, etapas } = roteiro;
  if (t < 0) return null;
  if (t < esperaInicialMs) return { tipo: 'espera' };
  let inicio = esperaInicialMs;
  for (let i = 0; i < etapas.length; i++) {
    const etapa = etapas[i];
    if (t < inicio + etapa.duracaoMs) return { tipo: 'etapa', indice: i, etapa, t: t - inicio };
    inicio += etapa.duracaoMs;
    if (i < etapas.length - 1) {
      if (t < inicio + pausaEntreMs) return { tipo: 'pausa', indice: i };
      inicio += pausaEntreMs;
    }
  }
  return null;
}

// Toques da etapa que caem entre dois instantes (de, ate], em ordem: a lista de "onde".
export function toquesEntre(toques, de, ate) {
  return (toques ?? []).filter(({ emMs }) => emMs > de && emMs <= ate).map(({ onde }) => onde);
}

// Ponto do mundo de onde vem um toque. referencia: { origem, lado } da pessoa no começo da apresentação.
// Traves e árbitro ficam no lugar deles no campo; as bandas, na borda da área, de cada lado da pessoa.
export function posicaoDoToque(onde, referencia, config) {
  if (onde === 'trave-esquerda' || onde === 'trave-direita') {
    const [esquerda, direita] = batidasDasTraves(config);
    return onde === 'trave-esquerda' ? esquerda : direita;
  }
  if (onde === 'arbitro') return posicaoApito(config);
  const sinal = onde === 'banda-direita' ? 1 : -1;
  const distancia = (config.area.largura / 2) * config.escala;
  const { origem, lado } = referencia;
  return { x: origem.x + lado.x * distancia * sinal, y: ALTURA_BANDA, z: origem.z + lado.z * distancia * sinal };
}

// Onde fica a bola de demonstração, em relação à pessoa: frente (m à frente) e lado (m à direita).
// Parada no centro no "guizo"; no "rolando", vai de um lado ao outro e volta.
export function posicaoDaBolaDemo(id, t, duracaoMs, { distancia, larguraRolando }) {
  if (id !== 'rolando') return { frente: distancia, lado: 0 };
  const fase = Math.min(1, Math.max(0, t / duracaoMs));
  const vaiEVolta = fase < 0.5 ? fase * 2 : 2 - fase * 2;
  return { frente: distancia, lado: (vaiEVolta * 2 - 1) * larguraRolando };
}

// A torcida: alta ('pausa') na espera e na etapa do estádio, que apresentam o som em volta, e no
// começo da etapa do silêncio, para mostrar ela se calando. No resto, baixa ('escuta'),
// para ouvir o som apresentado.
export function momentoDaTorcida(momento, torcidaAltaMs) {
  if (!momento || momento.tipo === 'espera') return 'pausa';
  if (momento.tipo !== 'etapa') return 'escuta';
  if (momento.etapa.id === 'estadio') return 'pausa';
  if (momento.etapa.id === 'silencio' && momento.t < torcidaAltaMs) return 'pausa';
  return 'escuta';
}

// Tamanho das ondas de um som: maior quanto mais longe da pessoa, para dar para ver os sons longe.
export function escalaDaOnda(som, cabeca, porMetro) {
  return Math.max(1, Math.hypot(som.x - cabeca.x, som.z - cabeca.z) * porMetro);
}

// Onde aparecem as ondas da torcida: nas arquibancadas, à frente, atrás e dos dois lados da pessoa.
export function posicoesDaTorcida({ origem, frente, lado }, { distancia, altura }) {
  return [frente, lado, { x: -frente.x, z: -frente.z }, { x: -lado.x, z: -lado.z }].map((d) => ({
    x: origem.x + d.x * distancia,
    y: altura,
    z: origem.z + d.z * distancia,
  }));
}
