import { CONFIG } from '../config.js';
import { duracaoDaFala } from '../logic/tunel.js';

// A voz que conta cada memória. Com a gravação (narracao1, narracao2… em CONFIG.sons.arquivos),
// toca a gravação no grupo da voz. Sem ela, usa a voz do sistema (speechSynthesis), que é
// provisória e pode ser desligada em CONFIG.tunel.narracao.sintetica. Sem voz nenhuma, só espera
// o tempo de leitura, para a legenda ficar na tela.
export class Narrador {
  constructor(mesa) {
    this.mesa = mesa;
    this.C = CONFIG.tunel.narracao;
    this.atual = null;
    this.vozes = [];
    this.temFala = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    if (this.temFala) {
      const carregar = () => {
        this.vozes = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('pt'));
      };
      carregar();
      window.speechSynthesis.addEventListener?.('voiceschanged', carregar);
    }
  }

  voz() {
    return this.vozes.find((v) => v.lang === 'pt-BR' && /google|natural|online/i.test(v.name))
      ?? this.vozes.find((v) => v.lang === 'pt-BR')
      ?? this.vozes[0]
      ?? null;
  }

  // Fala o texto; aoFim é chamado uma vez, quando a fala termina ou é interrompida.
  falar(id, texto, aoFim = () => {}) {
    this.parar();
    const controle = { terminou: false, timer: null, audio: null };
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
    if (this.C.sintetica && this.temFala && texto) {
      // Uma fala por frase: o Chrome corta falas longas da voz online (~15 s) sem avisar o fim.
      const frases = texto.split(/(?<=[.!?:])\s+/).filter(Boolean);
      const voz = this.voz();
      const fala = window.speechSynthesis;
      // cancel() seguido de speak() às vezes descarta a fala nova: só cancela se havia algo.
      if (fala.speaking || fala.pending) fala.cancel();
      frases.forEach((frase, k) => {
        const u = new SpeechSynthesisUtterance(frase);
        u.lang = 'pt-BR';
        u.rate = this.C.taxa;
        u.pitch = this.C.tom;
        u.volume = this.C.volume;
        if (voz) u.voice = voz;
        const ultima = k === frases.length - 1;
        if (ultima) u.onend = fim;
        u.onerror = (e) => {
          if (ultima || e.error === 'interrupted' || e.error === 'canceled') fim();
        };
        fala.speak(u);
      });
      fala.resume();
      controle.timer = setTimeout(fim, estimativa * 1.6 + 1500);
      return controle;
    }
    controle.timer = setTimeout(fim, estimativa);
    return controle;
  }

  parar() {
    const c = this.atual;
    if (!c) return;
    if (c.audio) this.mesa.parar(c.audio, 200);
    if (this.temFala && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
    c.fim();
  }
}
