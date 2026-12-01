import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG } from '../debug.js';
import { ESTADOS, ehFaseJogavel } from '../logic/state-machine.js';
import { Animador } from '../logic/animador.js';
import {
  EVENTOS_DO_REGISTRO,
  totalDeTentativas,
  proximoPasso,
  novoRegistro,
  anotarEvento,
  fecharRegistro,
  detalheAttemptEnd,
  detalhePhaseEnd,
  placarDaFase,
  semAFase,
  anotarAmostra,
} from '../logic/tentativas.js';
import { metricasDaTentativa, fichaTecnica } from '../logic/metricas.js';
import { posicaoCabeca } from '../head.js';

const CABECA = new THREE.Vector3();
const OLHAR = new THREE.Vector3();

AFRAME.registerSystem('tentativas', {
  init() {
    this.cena = this.el;
    this.animador = new Animador();
    this.ciclo = 'inativo';
    this.fase = null;
    this.aberto = null;
    this.registro = [];
    this.agora = 0;
    this.inicioPausa = 0;
    this.ultimoPlacar = null;
    this.ultimaAmostra = 0;

    this.ouvintes = [
      [EVENTS.STATE_CHANGE, (e) => this.aoMudarEstado(e.detail)],
      [EVENTS.BALL_SPAWNED, (e) => this.aoSpawn(e.detail)],
      [EVENTS.BALL_STOPPED, (e) => this.aoParar(e.detail)],
      ...EVENTOS_DO_REGISTRO.map((evento) => [evento, (e) => this.anotar(evento, e.detail)]),
    ];
    for (const [evento, f] of this.ouvintes) this.cena.addEventListener(evento, f);
  },

  remove() {
    for (const [evento, f] of this.ouvintes) this.cena.removeEventListener(evento, f);
    this.animador.parar();
  },

  tick(t) {
    this.agora = t;
    if (this.ciclo === 'jogando' && this.aberto && t - this.ultimaAmostra >= CONFIG.registro.intervaloTrajetoMs) {
      this.ultimaAmostra = t;
      this.gravarAmostra();
    }
    this.animador.atualizar(t);
  },

  jogo() {
    return this.cena.systems['game-state'];
  },

  gravarAmostra() {
    const bola = document.querySelector('#bola')?.object3D.position;
    posicaoCabeca(this.cena, CABECA);
    const camera = this.cena.camera;
    if (camera) camera.getWorldDirection(OLHAR);
    else OLHAR.set(0, 0, -1);
    const chao = Math.hypot(OLHAR.x, OLHAR.z) || 1;
    this.aberto = anotarAmostra(this.aberto, {
      t: performance.now() - this.aberto.startedAt,
      head: { x: CABECA.x, y: CABECA.y, z: CABECA.z },
      look: { x: OLHAR.x / chao, z: OLHAR.z / chao },
      ball: bola ? { x: bola.x, y: bola.y, z: bola.z } : null,
    });
  },

  ficha() {
    return fichaTecnica(this.registro, CONFIG);
  },

  registros() {
    return this.registro.map((r) => ({ ...r }));
  },

  total() {
    return totalDeTentativas(this.fase, CONFIG);
  },

  restantePausaMs() {
    if (this.ciclo !== 'pausa') return 0;
    return Math.max(0, CONFIG.tentativas.pausaMs - (this.agora - this.inicioPausa));
  },

  placar() {
    return placarDaFase(this.fase, this.registro);
  },

  placarFinal() {
    return this.ultimoPlacar ? { ...this.ultimoPlacar } : null;
  },

  aoMudarEstado({ to }) {
    this.animador.parar();
    this.aberto = null;
    if (to === ESTADOS.VESTIARIO) this.registro = [];
    if (to === ESTADOS.RESULTADO && DEBUG) {
      const { attempts, total } = this.ficha();
      console.log(`[ficha] ${total.points} de ${total.maxPoints} pontos, ${total.goals} gols em ${total.attempts}`, total);
      console.table(attempts);
    }
    if (ehFaseJogavel(to)) {
      this.registro = semAFase(this.registro, to);
      this.fase = to;
      this.ciclo = 'jogando';
    } else {
      this.fase = null;
      this.ciclo = 'inativo';
    }
  },

  aoSpawn(detail) {
    if (this.ciclo === 'inativo') return;
    if (this.ciclo === 'pausa') {
      const fase = this.fase;
      this.animador.parar();
      this.fimDaPausa(false);
      if (this.ciclo !== 'jogando' || this.fase !== fase) return;
    }
    this.aberto = novoRegistro(this.fase, this.jogo().tentativaAtual(), performance.now(), detail.position);
    this.ultimaAmostra = this.agora;
    this.gravarAmostra();
  },

  anotar(evento, detail) {
    if (this.ciclo !== 'jogando' || !this.aberto) return;
    this.aberto = anotarEvento(this.aberto, evento, detail, performance.now());
  },

  aoParar(detail) {
    if (this.ciclo !== 'jogando' || !this.aberto) return;
    const agora = performance.now();
    this.gravarAmostra();
    const parado = fecharRegistro(anotarEvento(this.aberto, EVENTS.BALL_STOPPED, detail, agora), agora);
    const fechado = { ...parado, metrics: metricasDaTentativa(parado, CONFIG) };
    this.aberto = null;
    this.registro.push(fechado);

    this.ciclo = 'pausa';
    this.inicioPausa = this.agora;
    queueMicrotask(() => this.encerrarTentativa(fechado));
  },

  encerrarTentativa(fechado) {
    if (this.ciclo !== 'pausa' || this.registro.at(-1) !== fechado) return;
    const fim = detalheAttemptEnd(fechado, CONFIG);
    if (DEBUG) {
      const motivo = fim.reason ? ` (${fim.reason})` : '';
      console.log(`[tentativa] ${fim.phase} ${fim.attempt}/${fim.total}: ${fim.result}${motivo}`);
    }
    this.cena.emit(EVENTS.ATTEMPT_END, fim);
    this.esperarPausa();
  },

  async esperarPausa() {
    if (!(await this.animador.esperar(CONFIG.tentativas.pausaMs))) return;
    this.fimDaPausa(true);
  },

  fimDaPausa(recolocar) {
    if (this.ciclo !== 'pausa') return;
    const fase = this.fase;
    if (proximoPasso(fase, this.jogo().tentativaAtual(), CONFIG) === 'proxima') {
      this.jogo().avancarTentativa();
      this.ciclo = 'jogando';
      if (recolocar) document.querySelector('#bola')?.components?.ball?.recolocar(true);
      return;
    }
    this.ciclo = 'inativo';
    this.ultimoPlacar = { fase, total: totalDeTentativas(fase, CONFIG), ...placarDaFase(fase, this.registro) };
    const fim = detalhePhaseEnd(fase, this.registro);
    if (DEBUG) {
      console.log(`[tentativa] fim da fase ${fase}`);
      console.table(this.registro.filter((r) => r.phase === fase));
    }
    this.cena.emit(EVENTS.PHASE_END, fim);
  },
});
