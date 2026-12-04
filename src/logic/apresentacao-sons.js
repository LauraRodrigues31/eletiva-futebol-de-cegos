// Apresentação dos sons na entrada em campo: um som por vez, cada um com uma frase,
// e silêncio entre eles. Roteiro e textos em CONFIG.apresentacaoSons.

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

// Batidas do chamador que caem entre dois instantes da etapa (de, ate], em ordem.
export function batidasEntre(batidas, de, ate) {
  return batidas.filter(({ emMs }) => emMs > de && emMs <= ate).map(({ lado }) => lado);
}

// Onde fica a bola de demonstração, em relação à pessoa: frente (m à frente) e lado (m à direita).
// Parada no centro no "guizo"; no "rolando", vai de um lado ao outro e volta.
export function posicaoDaBolaDemo(id, t, duracaoMs, { distancia, larguraRolando }) {
  if (id !== 'rolando') return { frente: distancia, lado: 0 };
  const fase = Math.min(1, Math.max(0, t / duracaoMs));
  const vaiEVolta = fase < 0.5 ? fase * 2 : 2 - fase * 2;
  return { frente: distancia, lado: (vaiEVolta * 2 - 1) * larguraRolando };
}

// O que a torcida faz em cada momento: 'escuta' (baixa, para ouvir o som apresentado)
// ou, no começo da etapa do silêncio, 'pausa' (alta), para mostrar ela se calando.
export function momentoDaTorcida(momento, torcidaAltaMs) {
  if (momento?.tipo === 'etapa' && momento.etapa.id === 'silencio' && momento.t < torcidaAltaMs) return 'pausa';
  return 'escuta';
}
