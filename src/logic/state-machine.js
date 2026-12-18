export const ESTADOS = Object.freeze({
  VESTIARIO: 'vestiario',
  ENTRADA_CAMPO: 'entrada-campo',
  TUTORIAL: 'tutorial',
  FIM_TUTORIAL: 'fim-tutorial',
  FASE2: 'fase2',
  FIM_FASE2: 'fim-fase2',
  FASE3: 'fase3',
  RESULTADO: 'resultado',
  TUNEL: 'tunel',
});

export const SEQUENCIA = Object.freeze([
  ESTADOS.VESTIARIO,
  ESTADOS.TUTORIAL,
  ESTADOS.FIM_TUTORIAL,
  ESTADOS.FASE2,
  ESTADOS.FIM_FASE2,
  ESTADOS.FASE3,
  ESTADOS.RESULTADO,
  ESTADOS.TUNEL,
]);

export const TRANSICOES = Object.freeze({
  [ESTADOS.VESTIARIO]: [ESTADOS.TUTORIAL],
  [ESTADOS.ENTRADA_CAMPO]: [ESTADOS.TUTORIAL],
  [ESTADOS.TUTORIAL]: [ESTADOS.FIM_TUTORIAL, ESTADOS.RESULTADO],
  [ESTADOS.FIM_TUTORIAL]: [ESTADOS.FASE2, ESTADOS.TUTORIAL],
  [ESTADOS.FASE2]: [ESTADOS.FIM_FASE2, ESTADOS.RESULTADO],
  [ESTADOS.FIM_FASE2]: [ESTADOS.FASE3],
  [ESTADOS.FASE3]: [ESTADOS.RESULTADO],
  [ESTADOS.RESULTADO]: [ESTADOS.TUNEL],
  [ESTADOS.TUNEL]: [ESTADOS.VESTIARIO],
});

export const GATILHOS = Object.freeze({
  'blindfold-on': { [ESTADOS.VESTIARIO]: ESTADOS.TUTORIAL },
  'field-entered': { [ESTADOS.ENTRADA_CAMPO]: ESTADOS.TUTORIAL },
  continue: {
    [ESTADOS.FIM_TUTORIAL]: ESTADOS.FASE2,
    [ESTADOS.FIM_FASE2]: ESTADOS.FASE3,
    [ESTADOS.RESULTADO]: ESTADOS.TUNEL,
  },
  restart: { [ESTADOS.FIM_TUTORIAL]: ESTADOS.TUTORIAL },
  'tunnel-exit': { [ESTADOS.TUNEL]: ESTADOS.VESTIARIO },
  'phase-end': {
    [ESTADOS.TUTORIAL]: ESTADOS.FIM_TUTORIAL,
    [ESTADOS.FASE2]: ESTADOS.FIM_FASE2,
    [ESTADOS.FASE3]: ESTADOS.RESULTADO,
  },
});

export const FASES_JOGAVEIS =Object.freeze([ESTADOS.TUTORIAL, ESTADOS.FASE2, ESTADOS.FASE3]);

export function estadoValido(nome) {
  return Object.values(ESTADOS).includes(nome);
}

export function ehFaseJogavel(nome) {
  return FASES_JOGAVEIS.includes(nome);
}

export function estadoInicial() {
  return { estado: ESTADOS.VESTIARIO, tentativa: 0 };
}

export function podeIr(de, para) {
  return (TRANSICOES[de] ?? []).includes(para);
}

export function entrarEm(estado) {
  return { estado, tentativa: ehFaseJogavel(estado) ? 1 : 0 };
}

export function transicionar(dados, para) {
  if (!podeIr(dados.estado, para)) return { ok: false, dados };
  return { ok: true, dados: entrarEm(para) };
}

export function avancarTentativa(dados) {
  if (!ehFaseJogavel(dados.estado)) return dados;
  return { ...dados, tentativa: dados.tentativa + 1 };
}

function desvioDoFluxo(estado, evento, fluxo) {
  if (!fluxo || evento !== 'phase-end') return null;
  if (estado === ESTADOS.TUTORIAL && !fluxo.fase2) return ESTADOS.RESULTADO;
  if (estado === ESTADOS.FASE2 && !fluxo.fase3) return ESTADOS.RESULTADO;
  return null;
}

export function destinoPorEvento(estado, evento, fluxo = null) {
  return desvioDoFluxo(estado, evento, fluxo) ?? GATILHOS[evento]?.[estado] ?? null;
}

export function detalheStateChange(from, dados) {
  return {
    from,
    to: dados.estado,
    phase: dados.estado,
    attempt: dados.tentativa,
  };
}

export function proximoNaSequencia(estado, fluxo = null) {
  const desvio = desvioDoFluxo(estado, 'phase-end', fluxo);
  if (desvio) return desvio;
  const i = SEQUENCIA.indexOf(estado);
  if (i === -1) return null;
  return SEQUENCIA[(i + 1) % SEQUENCIA.length];
}
