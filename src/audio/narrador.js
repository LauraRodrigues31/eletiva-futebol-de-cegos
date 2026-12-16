import { CONFIG } from '../config.js';
import { duracaoDaFala } from '../logic/tunel.js';

// Reproduz os MP3s do túnel. Sem a gravação, mantém o tempo da legenda, sem voz sintetizada.
export class Narrador {
  constructor(mesa) {
    this.mesa = mesa;
    this.C = CONFIG.tunel.narracao;
    this.atual = null;
  }

  // Fala o texto; aoFim é chamado uma vez, quando a fala termina ou é interrompida.
  falar(id, texto, aoFim = () => {}) {
    this.parar();
    const controle = { id, terminou: false, timer: null, audio: null };
    const fim = () => {
      if (controle.terminou) return;
      controle.terminou = true;
      clearTimeout(controle.timer);
      this.mesa?.abaixar(false);
      if (this.atual === controle) this.atual = null;
      aoFim();
    };
    controle.fim = fim;
    this.atual = controle;
    this.mesa?.abaixar(true);

    const gravada = id ? this.mesa?.sons.buffers[id] : null;
    if (gravada) {
      controle.audio = this.mesa.tocar(id, { grupo: 'voz' });
      controle.timer = setTimeout(fim, gravada.duration * 1000 + 200);
      return controle;
    }
    const estimativa = duracaoDaFala(texto, this.C);
    controle.timer = setTimeout(fim, estimativa);
    return controle;
  }

  parar(id = null) {
    const c = this.atual;
    if (!c || (id && c.id !== id)) return;
    if (c.audio) this.mesa.parar(c.audio, 200);
    c.fim();
  }
}
