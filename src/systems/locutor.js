import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG, FALAS_DA_URL } from '../debug.js';
import { noOculos } from '../head.js';
import { proximoNaSequencia } from '../logic/state-machine.js';
import {
  arquivoDaFala,
  idsDoEstado,
  prioridadeDa,
  decidirEntrada,
  proximaDaFila,
  podeTocar,
  anotarToque,
} from '../logic/falas.js';

const NENHUMA = (id) => Promise.resolve({ id, terminou: false });

AFRAME.registerSystem('locutor', {
  init() {
    this.cena = this.el;
    this.ativas = CONFIG.falas.ativas && FALAS_DA_URL !== false;
    this.atual = null;
    this.fila = [];
    this.memoria = {};
    this.falhas = new Set();
    this.elementos = new Map();
    this.esperandoLivre = [];
    this.falando = null;
    this.ultima = null;
    if (!this.ativas) return;

    this.aoMudarEstado = (e) => this.preCarregar(e.detail.to);
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    if (DEBUG) {
      this.aoTeclar = (e) => {
        if (e.code === 'KeyP' && !e.repeat && this.ultima) this.falar(this.ultima);
      };
      window.addEventListener('keydown', this.aoTeclar);
    }
  },

  remove() {
    if (this.aoMudarEstado) this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    if (this.aoTeclar) window.removeEventListener('keydown', this.aoTeclar);
    this.parar({ fadeMs: 0 });
  },

  sons() {
    return document.querySelector('#sons')?.components?.sons ?? null;
  },

  contexto() {
    return this.sons()?.contexto ?? null;
  },

  substituirTextos() {
    return this.ativas && CONFIG.falas.substituirTextos;
  },

  textoSubstituido(id) {
    return this.substituirTextos() && !this.falhou(id);
  },

  falhou(id) {
    return this.falhas.has(id);
  },

  jaTocou(id) {
    return Boolean(this.memoria[id]);
  },

  novaPessoa() {
    this.memoria = {};
  },

  livre() {
    return !this.atual && this.fila.length === 0;
  },

  aceitaria(prioridade) {
    return this.ativas && (!this.atual || this.atual.pedido.prioridade < prioridade) && this.fila.length === 0;
  },

  esperarFim(id, { maxMs = Infinity } = {}) {
    if (!this.ativas || this.falhou(id)) return Promise.resolve(false);
    return new Promise((resolver) => {
      let relogio = null;
      const armar = () => {
        clearTimeout(relogio);
        if (Number.isFinite(maxMs)) relogio = setTimeout(() => fim(false), maxMs);
      };
      const aoComecar = (e) => {
        if (e.detail?.id === id) armar();
      };
      const aoTerminar = (e) => {
        if (e.detail?.id === id) fim(true);
      };
      const fim = (tocou) => {
        clearTimeout(relogio);
        this.cena.removeEventListener(EVENTS.FALA_INICIO, aoComecar);
        this.cena.removeEventListener(EVENTS.FALA_FIM, aoTerminar);
        resolver(tocou);
      };
      this.cena.addEventListener(EVENTS.FALA_INICIO, aoComecar);
      this.cena.addEventListener(EVENTS.FALA_FIM, aoTerminar);
      armar();
    });
  },

  arquivo(id) {
    return arquivoDaFala(id, noOculos(this.cena), CONFIG);
  },

  preCarregar(estado) {
    const ids = new Set([...idsDoEstado(estado, CONFIG), ...idsDoEstado(proximoNaSequencia(estado), CONFIG)]);
    const manter = new Set();
    for (const id of ids) {
      const arquivo = this.arquivo(id);
      if (!arquivo) continue;
      manter.add(arquivo);
      this.elemento(id, arquivo);
    }
    for (const [arquivo, el] of this.elementos) {
      if (manter.has(arquivo) || this.atual?.el === el) continue;
      this.descartarElemento(arquivo, el);
    }
  },

  elemento(id, arquivo) {
    const existente = this.elementos.get(arquivo);
    if (existente) return existente;
    const audio = new Audio();
    audio.preload = 'auto';
    const el = { id, audio, fonte: null, ganho: null };
    audio.addEventListener('error', () => this.aoFalharCarga(el, arquivo));
    audio.src = arquivo;
    this.elementos.set(arquivo, el);
    return el;
  },

  descartarElemento(arquivo, el) {
    el.audio.pause();
    el.audio.removeAttribute('src');
    el.audio.load();
    el.fonte?.disconnect();
    el.ganho?.disconnect();
    this.elementos.delete(arquivo);
  },

  aoFalharCarga(el, arquivo) {
    if (!el.audio.getAttribute('src')) return;
    this.falhas.add(el.id);
    this.elementos.delete(arquivo);
    console.warn(`[falas] não carregou ${arquivo}`);
    if (this.atual?.el === el) this.encerrarAtual(false);
  },

  ligarNoContexto(el) {
    if (el.ganho) return true;
    const contexto = this.contexto();
    if (!contexto) return false;
    el.fonte = contexto.createMediaElementSource(el.audio);
    el.ganho = contexto.createGain();
    el.fonte.connect(el.ganho);
    el.ganho.connect(contexto.destination);
    return true;
  },

  falar(id, opcoes = {}) {
    if (!this.ativas) return NENHUMA(id);
    const arquivo = this.arquivo(id);
    if (!arquivo || this.falhou(id)) return NENHUMA(id);
    const agora = performance.now();
    if (!podeTocar(id, this.memoria, agora, opcoes)) return NENHUMA(id);

    return new Promise((resolver) => {
      const pedido = {
        id,
        arquivo,
        prioridade: opcoes.prioridade ?? prioridadeDa(id, CONFIG),
        interrompe: Boolean(opcoes.interrompe),
        expiraEm: opcoes.validadeMs ? agora + opcoes.validadeMs : null,
        vezes: opcoes.vezes,
        chave: opcoes.chave ?? null,
        resolver,
        limpar: [],
      };
      const r = decidirEntrada(this.atual?.pedido ?? null, this.fila, pedido, CONFIG);
      if (!r.aceita) {
        resolver({ id, terminou: false });
        return;
      }
      for (const p of this.fila) if (!r.fila.includes(p)) this.resolver(p, false);
      this.fila = r.fila;
      this.ligarObsolescencia(pedido, opcoes.obsoletaEm ?? []);
      if (r.interromperAtual) {
        const { seguranca, corte } = CONFIG.falas.fadeMs;
        this.cortarAtual(pedido.prioridade >= CONFIG.falas.prioridades.seguranca ? seguranca : corte);
      } else if (!this.atual) {
        this.tocarProxima();
      }
    });
  },

  enfileirar(ids, opcoes = {}) {
    return Promise.all(ids.map((id) => this.falar(id, opcoes)));
  },

  ligarObsolescencia(pedido, eventos) {
    pedido.obsoletaEm = eventos;
    for (const evento of eventos) {
      const f = () => this.descartarObsoletas(evento);
      this.cena.addEventListener(evento, f);
      pedido.limpar.push(() => this.cena.removeEventListener(evento, f));
    }
  },

  descartarObsoletas(evento) {
    const vencida = (p) => p.obsoletaEm?.includes(evento);
    for (const p of this.fila.filter(vencida)) this.descartarPedido(p);
    if (this.atual && vencida(this.atual.pedido)) this.descartarPedido(this.atual.pedido);
  },

  resolver(pedido, terminou) {
    for (const f of pedido.limpar) f();
    pedido.limpar = [];
    pedido.resolver({ id: pedido.id, terminou });
  },

  descartarPedido(pedido) {
    if (this.atual?.pedido === pedido) {
      this.cortarAtual(CONFIG.falas.fadeMs.corte);
      return;
    }
    if (!this.fila.includes(pedido)) return;
    this.fila = this.fila.filter((p) => p !== pedido);
    this.resolver(pedido, false);
    this.avisarSeLivre();
  },

  descartar(ids, { fadeMs = CONFIG.falas.fadeMs.corte } = {}) {
    const lista = new Set(Array.isArray(ids) ? ids : [ids]);
    for (const p of this.fila.filter((p) => lista.has(p.id))) this.descartarPedido(p);
    if (this.atual && lista.has(this.atual.pedido.id)) this.cortarAtual(fadeMs);
  },

  parar({ fadeMs = CONFIG.falas.fadeMs.corte } = {}) {
    const fila = this.fila;
    this.fila = [];
    for (const p of fila) this.resolver(p, false);
    if (this.atual) this.cortarAtual(fadeMs);
    else this.avisarSeLivre();
  },

  quandoLivre({ maxMs = Infinity } = {}) {
    if (!this.ativas || this.livre()) return Promise.resolve(true);
    return new Promise((resolver) => {
      const item = { resolver, relogio: null };
      if (Number.isFinite(maxMs)) {
        item.relogio = setTimeout(() => {
          this.esperandoLivre = this.esperandoLivre.filter((i) => i !== item);
          resolver(false);
        }, maxMs);
      }
      this.esperandoLivre.push(item);
    });
  },

  avisarSeLivre() {
    if (!this.livre()) return;
    this.sons()?.abaixarFundo(false);
    const esperando = this.esperandoLivre;
    this.esperandoLivre = [];
    for (const item of esperando) {
      clearTimeout(item.relogio);
      item.resolver(true);
    }
  },

  tocarProxima() {
    if (this.esperarContexto()) return;
    const r = proximaDaFila(this.fila, performance.now());
    for (const p of r.descartadas) this.resolver(p, false);
    this.fila = r.fila;
    if (!r.pedido) {
      this.atual = null;
      this.falando = null;
      this.avisarSeLivre();
      return;
    }
    this.comecar(r.pedido);
  },

  esperarContexto() {
    const contexto = this.contexto();
    if (!contexto || contexto.state === 'running' || this.fila.length === 0) return false;
    if (this.aguardandoContexto) return true;
    this.aguardandoContexto = () => {
      if (contexto.state !== 'running') return;
      contexto.removeEventListener('statechange', this.aguardandoContexto);
      this.aguardandoContexto = null;
      if (!this.atual) this.tocarProxima();
    };
    contexto.addEventListener('statechange', this.aguardandoContexto);
    return true;
  },

  comecar(pedido) {
    const el = this.elemento(pedido.id, pedido.arquivo);
    const noContexto = this.ligarNoContexto(el);
    if (noContexto) {
      const agora = el.ganho.context.currentTime;
      el.ganho.gain.cancelScheduledValues(agora);
      el.ganho.gain.setValueAtTime(CONFIG.falas.volume, agora);
      el.audio.volume = 1;
    } else {
      el.audio.volume = CONFIG.falas.volume;
    }
    this.atual = { pedido, el };
    this.falando = pedido.id;
    this.ultima = pedido.id;
    this.memoria = anotarToque(this.memoria, pedido.id, performance.now(), pedido.chave);
    el.audio.onended = () => {
      if (this.atual?.el === el) this.encerrarAtual(true);
    };
    el.audio.currentTime = 0;
    el.audio.play().catch((erro) => {
      if (this.atual?.el !== el) return;
      if (erro?.name !== 'NotAllowedError' && erro?.name !== 'AbortError') {
        this.falhas.add(pedido.id);
        console.warn(`[falas] não carregou ${pedido.arquivo}`, erro);
      }
      this.encerrarAtual(false);
    });
    this.sons()?.abaixarFundo(true);
    if (DEBUG) console.log(`[falas] ▶ ${pedido.id} (${pedido.arquivo}) · ${pedido.prioridade}`);
    this.cena.emit(EVENTS.FALA_INICIO, { id: pedido.id, arquivo: pedido.arquivo, prioridade: pedido.prioridade });
  },

  encerrarAtual(terminou) {
    const atual = this.atual;
    if (!atual) return;
    this.atual = null;
    this.falando = null;
    atual.el.audio.onended = null;
    if (DEBUG) console.log(`[falas] ■ ${atual.pedido.id} (${terminou ? 'terminou' : 'cortada'})`);
    this.cena.emit(EVENTS.FALA_FIM, { id: atual.pedido.id, terminou });
    this.resolver(atual.pedido, terminou);
    if (!this.atual) this.tocarProxima();
  },

  cortarAtual(fadeMs) {
    const atual = this.atual;
    if (!atual) return;
    this.silenciar(atual.el, fadeMs);
    this.encerrarAtual(false);
  },

  silenciar(el, fadeMs) {
    if (!el.ganho || !fadeMs) {
      el.audio.pause();
      return;
    }
    const agora = el.ganho.context.currentTime;
    const g = el.ganho.gain;
    g.cancelScheduledValues(agora);
    g.setValueAtTime(g.value, agora);
    g.linearRampToValueAtTime(0, agora + fadeMs / 1000);
    setTimeout(() => {
      if (this.atual?.el !== el) el.audio.pause();
    }, fadeMs);
  },
});
