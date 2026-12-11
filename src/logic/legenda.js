import { ESTADOS, estadoValido } from './state-machine.js';

const TITULO = 'Controles (Quest / computador)';

export const LINHAS = Object.freeze({
  andar: 'Andar: os pés / W A S D, Shift devagar',
  olhar: 'Olhar: a cabeça / clique e mova o mouse',
  pegarVenda: 'Pegar a venda: aponte e gatilho / clique',
  preparar: 'Preparar o chute: grip / E',
  mirar: 'Mirar: aponte o controle / mouse',
  chutar: 'Chutar: gatilho / clique ou espaço',
  recolocar: 'Recolocar a bola: A / R',
  ficarCego: 'Espiar sem a venda: Y / V',
  continuar: 'Continuar: aponte e gatilho / clique ou Enter',
  reiniciar: 'Reiniciar: aponte e gatilho / clique',
  seguirTunel: 'Seguir: olhe para a bola ou gatilho / → ou Enter',
});

const ACOES = Object.freeze({
  vestiario: ['andar', 'olhar', 'pegarVenda'],
  quadra: ['andar', 'olhar', 'preparar', 'mirar', 'chutar', 'recolocar', 'ficarCego'],
  fimTutorial: ['olhar', 'continuar', 'reiniciar'],
  tunel: ['olhar', 'seguirTunel'],
  fimFase2: ['olhar', 'continuar'],
});

export const LEGENDAS = Object.freeze(
  Object.fromEntries(
    Object.entries(ACOES).map(([tipo, acoes]) => [tipo, [TITULO, ...acoes.map((a) => LINHAS[a])].join('\n')]),
  ),
);

export function tipoDeLegenda(estado) {
  if (!estadoValido(estado) || estado === ESTADOS.RESULTADO) return null;
  if (estado === ESTADOS.VESTIARIO) return 'vestiario';
  if (estado === ESTADOS.FIM_TUTORIAL) return 'fimTutorial';
  if (estado === ESTADOS.TUNEL) return 'tunel';
  if (estado === ESTADOS.FIM_FASE2) return 'fimFase2';
  return 'quadra';
}

export function legendaDoEstado(estado) {
  const tipo = tipoDeLegenda(estado);
  return tipo ? LEGENDAS[tipo] : '';
}
