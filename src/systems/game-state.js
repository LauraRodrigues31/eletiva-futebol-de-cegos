import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG, ESTADO_DA_URL, MODO_FATIA, registrarLogDeEventos } from '../debug.js';
import { fimDaFatia } from '../logic/fatia.js';
import {
  estadoInicial,
  estadoValido,
  entrarEm,
  transicionar,
  podeIr,
  avancarTentativa,
  destinoPorEvento,
  proximoNaSequencia,
  detalheStateChange,
  GATILHOS,
  ESTADOS,
} from '../logic/state-machine.js';

AFRAME.registerSystem('game-state', {
  init() {
    this.dados = estadoInicial();
    this.inicioEstado = performance.now();

    if (DEBUG) registrarLogDeEventos(this.el);

    for (const evento of Object.keys(GATILHOS)) {
      this.el.addEventListener(evento, () => this.aoEvento(evento));
    }

    const iniciar = () => {
      const inicial = ESTADO_DA_URL && estadoValido(ESTADO_DA_URL) ? ESTADO_DA_URL : this.dados.estado;
      if (ESTADO_DA_URL && !estadoValido(ESTADO_DA_URL)) {
        console.warn(`[game-state] estado da URL inválido: "${ESTADO_DA_URL}"`);
      }
      this.aplicar(entrarEm(inicial), null);
    };
    if (this.el.hasLoaded) iniciar();
    else this.el.addEventListener('loaded', iniciar, { once: true });
  },

  estadoAtual() {
    return this.dados.estado;
  },

  tentativaAtual() {
    return this.dados.tentativa;
  },

  tempoNoEstado() {
    return performance.now() - this.inicioEstado;
  },

  podeIr(proximo) {
    return podeIr(this.dados.estado, proximo);
  },

  ir(proximo) {
    const r = transicionar(this.dados, proximo);
    if (!r.ok) {
      console.warn(`[game-state] transição inválida ignorada: ${this.dados.estado} → ${proximo}`);
      return false;
    }
    this.aplicar(r.dados, this.dados.estado);
    return true;
  },

  avancarTentativa() {
    this.dados = avancarTentativa(this.dados);
    return this.dados.tentativa;
  },

  avancarDebug() {
    const proximo = proximoNaSequencia(this.dados.estado, CONFIG.fluxo);
    if (proximo) this.ir(proximo);
  },

  aoEvento(evento) {
    if (MODO_FATIA && fimDaFatia(this.dados.estado, evento)) {
      if (!this.fatiaEncerrada) {
        this.fatiaEncerrada = true;
        this.el.emit(EVENTS.SLICE_END, { durationMs: performance.now() - this.inicioFatia });
      }
      return;
    }
    const destino = destinoPorEvento(this.dados.estado, evento, CONFIG.fluxo);
    if (destino) this.ir(destino);
  },

  aplicar(novosDados, from) {
    this.dados = novosDados;
    this.inicioEstado = performance.now();
    if (novosDados.estado === ESTADOS.VESTIARIO || this.inicioFatia === undefined) {
      this.inicioFatia = this.inicioEstado;
      this.fatiaEncerrada = false;
    }
    this.el.emit(EVENTS.STATE_CHANGE, detalheStateChange(from, novosDados));
  },
});
