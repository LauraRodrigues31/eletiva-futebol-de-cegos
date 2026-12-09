import { CONFIG } from './config.js';
import { TODOS_EVENTOS } from './events.js';

export const VERSAO = '1.0.0';

const params = new URLSearchParams(window.location.search);

export const DEBUG = CONFIG.debug || params.get('debug') === '1';

export const ESTADO_DA_URL = DEBUG ? params.get('estado') : null;

export const VISAO_DA_URL = DEBUG ? params.get('visao') : null;

// ?debug=1&estado=tunel&trecho=4 abre o túnel do tempo direto num trecho.
export const TRECHO_DA_URL = DEBUG ? Number.parseInt(params.get('trecho') ?? '', 10) : NaN;

export function registrarLogDeEventos(sceneEl) {
  for (const nome of TODOS_EVENTOS) {
    sceneEl.addEventListener(nome, (e) => console.log(`[evento] ${nome}`, e.detail ?? {}));
  }
}
