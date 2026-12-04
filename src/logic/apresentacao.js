import { ESTADOS } from './state-machine.js';

export const NOMES_DA_FASE = Object.freeze({
  [ESTADOS.TUTORIAL]: 'Treino',
  [ESTADOS.FASE2]: 'Fase 2',
  [ESTADOS.FASE3]: 'Fase 3',
});

const CORPO = Object.freeze({
  [ESTADOS.TUTORIAL]: [
    'TREINO (não vale pontos)',
    'Ande até a bola: siga o guizo e as ondas azuis.',
    'Perto dela: E prepara o chute, espaço chuta.',
    'O gol fica onde as traves brilham e batem.',
    'A cada chute, as ajudas na tela diminuem.',
  ],
  [ESTADOS.FASE2]: [
    'FASE 2: BOLA ESCONDIDA (vale pontos)',
    'A cada chute, a bola sai do seu pé e rola até parar.',
    'Ouça para onde ela vai: sem ondas, só o guizo.',
    'Ande até o guizo, mire no som das traves e chute.',
  ],
  [ESTADOS.FASE3]: [
    'FASE 3: BOLA EM MOVIMENTO (vale pontos)',
    'Agora a bola anda sozinha pela área.',
    'Siga o guizo rolando, alcance a bola e chute.',
    'Perto de você ela anda mais devagar.',
  ],
});

const LINHA_DA_VENDA = 'Você está vendado. V (Y no Quest) só para espiar.';

export function nomeDaFase(estado) {
  return NOMES_DA_FASE[estado] ?? null;
}

export function apresentacaoDaFase(estado, total) {
  const corpo = CORPO[estado];
  if (!corpo) return '';
  const [titulo, ...linhas] = corpo;
  return [titulo, `${total} chutes.`, '', ...linhas, '', LINHA_DA_VENDA].join('\n');
}

export const DICA_DO_GUIZO = [
  'DICA: não achou a bola?',
  '',
  'Pare e gire devagar.',
  'Quando o guizo soar igual nos dois ouvidos,',
  'a bola está na sua frente: ande até ele ficar alto.',
  'Use fone de ouvido. V espia se precisar.',
].join('\n');

// Legenda curta do momento da jogada: diz o que está acontecendo, nunca onde está a bola.
export function textoDoMomento({ faseJogavel, pausa, estadoBola, modo, proximidade, preparado }) {
  if (!faseJogavel || pausa) return '';
  if (estadoBola === 'aguardando-entrada') return 'Atenção: a bola vai sair do seu pé';
  if (estadoBola === 'entrando') return 'Ouça a bola rolando... onde ela para?';
  if (estadoBola !== 'esperando') return '';
  if (preparado) return 'Chute preparado: mire pelo som das traves e chute';
  if (proximidade === 'perto') return 'Bola no pé! E prepara o chute';
  return modo === 'passeio' ? 'Siga o guizo: a bola está andando' : 'Procure a bola pelo guizo';
}

export function textoDaVenda(vendado) {
  return vendado ? 'Vendado · V espia' : 'Espiando · V venda';
}
