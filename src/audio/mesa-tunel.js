import { CONFIG } from '../config.js';
import { gerarSom, existeSintetico } from '../logic/sintese.js';
import { ganhoDoAbaixar, ajusteDaVoz, vozSecaNaUrl } from '../logic/tunel.js';

const GRUPOS = ['ambiente', 'memoria', 'objetos', 'voz', 'final'];
const ABAIXA = ['ambiente', 'memoria'];

// A mesa de som do túnel, por cima do componente sons (mesmo ouvinte e mesmo contexto).
// Grupos com volume próprio, um eco de túnel para todos menos a voz, um filtro de época no grupo
// da memória e a narração abaixando o resto. Toca gravações de CONFIG.sons.arquivos e, quando
// não há gravação com aquele nome, o som feito no código (src/logic/sintese.js).
export class MesaDoTunel {
  constructor(sons) {
    this.sons = sons;
    this.ctx = sons.contexto;
    this.ouvinte = sons.ouvinte;
    this.C = CONFIG.tunel.som;
    this.cache = new Map();
    this.ativos = new Set();
    this.emissores = new THREE.Group();
    sons.el.sceneEl.object3D.add(this.emissores);

    const ctx = this.ctx;
    this.mestre = ctx.createGain();
    this.mestre.gain.value = 0;
    this.mestre.connect(this.ouvinte.getInput());

    this.eco = ctx.createConvolver();
    this.eco.buffer = this.paraBuffer(gerarSom('impulso', ctx.sampleRate));
    this.retorno = ctx.createGain();
    this.retorno.gain.value = this.C.eco.retorno;
    this.eco.connect(this.retorno);
    this.retorno.connect(this.mestre);

    this.epoca = ctx.createBiquadFilter();
    this.epoca.type = 'lowpass';
    this.epoca.frequency.value = 20000;

    this.voz = ajusteDaVoz(CONFIG, vozSecaNaUrl(typeof location !== 'undefined' ? location.search : ''));
    this.abaixado = false;
    this.grupos = {};
    for (const nome of GRUPOS) {
      const no = ctx.createGain();
      const alvo = nome === 'voz' ? (this.C.grupos.voz ?? 1) * this.voz.volume : (this.C.grupos[nome] ?? 1);
      no.gain.value = alvo;
      const envio = ctx.createGain();
      envio.gain.value = nome === 'voz' ? this.voz.eco : (this.C.eco.envio[nome] ?? 0);
      if (nome === 'memoria') {
        no.connect(this.epoca);
        this.epoca.connect(this.mestre);
        this.epoca.connect(envio);
      } else if (nome === 'voz') {
        // A voz passa por um passa-alta (grave de manuseio) e por um corte suave nos agudos.
        const graves = ctx.createBiquadFilter();
        graves.type = 'highpass';
        graves.frequency.value = Math.max(10, this.voz.passaAlta);
        const agudos = ctx.createBiquadFilter();
        agudos.type = 'highshelf';
        agudos.frequency.value = this.voz.agudos.freq;
        agudos.gain.value = this.voz.agudos.db;
        no.connect(graves);
        graves.connect(agudos);
        agudos.connect(this.mestre);
        agudos.connect(envio);
      } else {
        no.connect(this.mestre);
        no.connect(envio);
      }
      envio.connect(this.eco);
      this.grupos[nome] = { no, envio, alvo };
    }
  }

  get agora() {
    return this.ctx.currentTime;
  }

  rampa(param, valor, ms) {
    const t = this.agora;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    if (ms > 0) param.linearRampToValueAtTime(valor, t + ms / 1000);
    else param.setValueAtTime(valor, t);
  }

  ligar(ms = 800) {
    this.rampa(this.mestre.gain, 1, ms);
  }

  desligar(ms = 600) {
    this.rampa(this.mestre.gain, 0, ms);
    for (const a of [...this.ativos]) this.parar(a, ms);
  }

  remover() {
    for (const a of [...this.ativos]) this.parar(a, 0);
    this.emissores.removeFromParent();
    this.mestre.disconnect();
  }

  paraBuffer({ canais }) {
    const b = this.ctx.createBuffer(canais.length, canais[0].length, this.ctx.sampleRate);
    canais.forEach((c, i) => b.copyToChannel(c, i));
    return b;
  }

  // Gravação do config, se houver; senão o som feito no código; senão null (silêncio, sem erro).
  buffer(nome) {
    if (this.sons.buffers[nome]) return this.sons.buffers[nome];
    if (this.cache.has(nome)) return this.cache.get(nome);
    if (!existeSintetico(nome)) return null;
    const b = this.paraBuffer(gerarSom(nome, this.ctx.sampleRate));
    this.cache.set(nome, b);
    return b;
  }

  preparar(nomes) {
    for (const n of nomes) this.buffer(n);
  }

  // em: um ponto do mundo (Vector3) ou um Object3D a que o som fica preso; sem em, toca sem posição.
  tocar(nome, { grupo = 'objetos', volume = 1, laco = false, em = null, filtro = null, taxa = 1, distancia = null, entradaMs = 0 } = {}) {
    const buf = this.buffer(nome);
    if (!buf) return null;
    this.liberarVoz();
    const arquivo = CONFIG.sons.arquivos[nome] ?? CONFIG.sons.opcionais?.[nome];
    const a = em ? new THREE.PositionalAudio(this.ouvinte) : new THREE.Audio(this.ouvinte);
    if (em) {
      a.setRefDistance(distancia ?? this.C.distanciaReferencia);
      a.setMaxDistance(this.C.distanciaMaxima);
      a.setRolloffFactor(this.C.rolloff);
      a.setDistanceModel('inverse');
      a.panner.panningModel = 'HRTF';
    }
    a.gain.disconnect();
    a.gain.connect((this.grupos[grupo] ?? this.grupos.objetos).no);
    a.setBuffer(buf);
    a.setLoop(laco);
    if (laco && arquivo?.laco) {
      a.setLoopStart(arquivo.laco[0]);
      a.setLoopEnd(arquivo.laco[1]);
    }
    if (!laco && arquivo?.trecho) {
      a.offset = arquivo.trecho[0];
      a.duration = arquivo.trecho[1] - arquivo.trecho[0];
    }
    a.setPlaybackRate(taxa);
    if (filtro) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filtro;
      a.setFilter(f);
    }
    const vol = (arquivo?.volume ?? 1) * volume;
    a.userData.volume = vol;
    if (entradaMs > 0) {
      a.gain.gain.setValueAtTime(0, this.agora);
      a.gain.gain.linearRampToValueAtTime(vol, this.agora + entradaMs / 1000);
    } else {
      a.gain.gain.setValueAtTime(vol, this.agora);
    }
    if (em instanceof THREE.Object3D) em.add(a);
    else if (em) {
      a.position.set(em.x, em.y ?? 0, em.z);
      this.emissores.add(a);
    }
    a.userData.laco = laco;
    a.onEnded = () => {
      a.isPlaying = false;
      a.removeFromParent();
      this.ativos.delete(a);
    };
    a.play();
    this.ativos.add(a);
    return a;
  }

  // Passou do limite de vozes: para o som de uma vez mais antigo (nunca um laço).
  liberarVoz() {
    if (this.ativos.size < this.C.vozesMax) return;
    const velho = [...this.ativos].find((a) => !a.userData.laco);
    if (velho) this.parar(velho, 0);
  }

  parar(a, ms = 0) {
    if (!a || !this.ativos.has(a)) return;
    this.ativos.delete(a);
    const fim = () => {
      if (a.isPlaying) a.stop();
      a.removeFromParent();
    };
    if (ms <= 0) {
      fim();
      return;
    }
    this.rampa(a.gain.gain, 0, ms);
    setTimeout(fim, ms + 40);
  }

  volume(a, v, ms = 300) {
    if (!a || !this.ativos.has(a)) return;
    this.rampa(a.gain.gain, (a.userData.volume ?? 1) * v, ms);
  }

  volumeGrupo(nome, v, ms = 400) {
    const g = this.grupos[nome];
    if (!g) return;
    g.alvo = v;
    this.aplicarGrupo(nome, ms);
  }

  aplicarGrupo(nome, ms) {
    const g = this.grupos[nome];
    const fator = ABAIXA.includes(nome) ? ganhoDoAbaixar(this.abaixado, this.voz.abaixarDb) : 1;
    this.rampa(g.no.gain, g.alvo * fator, ms);
  }

  // A narração abaixa a ambiência e a memória, e devolve quando termina.
  abaixar(ligado) {
    if (this.abaixado === ligado) return;
    this.abaixado = ligado;
    for (const nome of ABAIXA) this.aplicarGrupo(nome, this.C.abaixarMs);
  }

  // O som da época: rádio AM, TV, aberto. 'recuar' fecha a memória como se ela se afastasse no tempo.
  definirEpoca(tipo, ms = 0) {
    const e = this.C.epocas[tipo] ?? this.C.epocas.aberto;
    if (e.tipo !== this.epoca.type) this.epoca.type = e.tipo;
    this.rampa(this.epoca.Q, e.q ?? 0.7, ms);
    const t = this.agora;
    const f = this.epoca.frequency;
    f.cancelScheduledValues(t);
    f.setValueAtTime(Math.max(20, f.value), t);
    if (ms > 0) f.exponentialRampToValueAtTime(e.freq, t + ms / 1000);
    else f.setValueAtTime(e.freq, t);
  }
}
