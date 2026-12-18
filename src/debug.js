import { CONFIG } from './config.js';
import { TODOS_EVENTOS } from './events.js';
import { modoFatia } from './logic/fatia.js';

export const VERSAO = '1.0.0';

const params = new URLSearchParams(window.location.search);

export const DEBUG = CONFIG.debug || params.get('debug') === '1';

// ?fatia=1 (é para onde /vertical_slices leva): só o vertical slice, do vestiário ao fim da fase 2.
// Não depende do debug: é o modo do teste com quem não fez o jogo.
export const MODO_FATIA = modoFatia(window.location.search);

export const FALAS_DA_URL = params.get('falas') === '0' ? false : null;

export const ESTADO_DA_URL =DEBUG ? params.get('estado') : null;

export const VISAO_DA_URL = DEBUG ? params.get('visao') : null;

// ?debug=1&estado=tunel&trecho=4 abre o túnel do tempo direto num trecho.
export const TRECHO_DA_URL = DEBUG ? Number.parseInt(params.get('trecho') ?? '', 10) : NaN;

// ?debug=1&estado=tunel&trecho=1&acesa=1 abre a memória já acesa (de 0 a 1), para ver o lugar inteiro.
export const ACESA_DA_URL = DEBUG ? Number.parseFloat(params.get('acesa') ?? '') : NaN;

// ?debug=1&estado=tunel&trecho=1&olhar=90 gira o olhar (graus, positivo para a esquerda), para prints.
export const OLHAR_DA_URL = DEBUG ? Number.parseFloat(params.get('olhar') ?? '') : NaN;

export function registrarLogDeEventos(sceneEl) {
  for (const nome of TODOS_EVENTOS) {
    sceneEl.addEventListener(nome, (e) => console.log(`[evento] ${nome}`, e.detail ?? {}));
  }
}
