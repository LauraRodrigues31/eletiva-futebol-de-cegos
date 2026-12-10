// Vertical slice: do vestiário ao fim da fase 2. Com ?fatia=1 (ou /vertical_slices), o jogo para no
// phase-end da última fase da fatia, em vez de seguir para a fase 3, e mostra quanto tempo levou.
import { ESTADOS } from './state-machine.js';

export const ULTIMA_FASE_DA_FATIA = ESTADOS.FASE2;

export function modoFatia(busca) {
  return new URLSearchParams(busca ?? '').get('fatia') === '1';
}

export function fimDaFatia(estado, evento) {
  return estado === ULTIMA_FASE_DA_FATIA && evento === 'phase-end';
}

export function duracaoTexto(ms) {
  const segundos = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const min = Math.floor(segundos / 60);
  const s = segundos % 60;
  return min > 0 ? `${min} min ${s} s` : `${s} s`;
}

export function textoFimFatia({ gols, total, duracaoMs }) {
  const g = gols ?? 0;
  const cobrancas = `${total ?? 0} pênalti${total === 1 ? '' : 's'}`;
  const placar = `${g} gol${g === 1 ? '' : 's'} em ${cobrancas} da fase 2`;
  return [
    'FIM DA FATIA',
    '',
    `Você fez ${placar}.`,
    `Duração: ${duracaoTexto(duracaoMs)}`,
    '',
    'Pode tirar o óculos.',
    'Próxima pessoa: gatilho ou Enter.',
  ].join('\n');
}
