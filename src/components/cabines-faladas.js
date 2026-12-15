import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { layoutCabines } from '../logic/vestiario.js';
import { cabineNaFrente } from '../logic/falas.js';
import { posicaoCabeca } from '../head.js';

const CABECA = new THREE.Vector3();
const OLHAR = new THREE.Vector3();

AFRAME.registerComponent('cabines-faladas', {
  init() {
    this.cena = this.el.sceneEl;
    this.locutor = this.cena.systems.locutor;
    this.cabines = layoutCabines(CONFIG);
    this.ativo = false;
    this.zerar();

    this.aoMudarEstado = (e) => {
      this.pararHistoria(CONFIG.falas.vestiario.cabine.fadeMs);
      this.ativo = e.detail.to === ESTADOS.VESTIARIO && Boolean(this.locutor?.ativas);
      this.zerar();
    };
    this.aoPegarVenda = () => {
      this.ativo = false;
      this.pararHistoria(CONFIG.falas.vestiario.cabine.fadeMs);
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.el.addEventListener('venda-pegando', this.aoPegarVenda);
    this.tickLimitado = AFRAME.utils.throttleTick(this.checar, CONFIG.falas.vestiario.cabine.intervaloMs, this);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.el.removeEventListener('venda-pegando', this.aoPegarVenda);
  },

  zerar() {
    this.zona = null;
    this.paradoDesde = null;
    this.longeDaHistoriaDesde = null;
    this.ouvida = null;
    this.tocando = null;
    this.anterior = null;
    this.jogadorSaiu = false;
    this.jogadorUltimoMs = -Infinity;
  },

  tick(t, dt) {
    if (this.ativo && this.locutor.contexto()?.state === 'running') this.tickLimitado(t, dt);
  },

  checar(t) {
    const camera = this.cena.camera;
    if (!camera) return;
    const z = CONFIG.falas.vestiario.cabine;
    posicaoCabeca(this.cena, CABECA);
    camera.getWorldDirection(OLHAR);
    const cabeca = { x: CABECA.x, z: CABECA.z };
    const velocidade = this.anterior
      ? Math.hypot(cabeca.x - this.anterior.x, cabeca.z - this.anterior.z) / Math.max(1e-3, (t - this.anterior.t) / 1000)
      : 0;
    this.anterior = { ...cabeca, t };

    const zona = cabineNaFrente(cabeca, { x: OLHAR.x, z: OLHAR.z }, this.cabines, this.zona, CONFIG);
    if (zona !== this.zona) {
      this.zona = zona;
      this.paradoDesde = null;
      if (this.ouvida !== zona) this.ouvida = null;
      if (zona !== CONFIG.vestiario.cabines.doJogador) this.jogadorSaiu = true;
    }
    this.vigiarHistoria(t, z.sairMs);

    if (zona === null || velocidade > z.velocidadeParado) {
      this.paradoDesde = null;
      return;
    }
    if (this.paradoDesde === null) this.paradoDesde = t;
    if (t - this.paradoDesde >= z.pararMs) this.aoParar(zona, t);
  },

  vigiarHistoria(t, sairMs) {
    if (!this.tocando || this.tocando.indice === this.zona) {
      this.longeDaHistoriaDesde = null;
      return;
    }
    if (this.longeDaHistoriaDesde === null) this.longeDaHistoriaDesde = t;
    if (t - this.longeDaHistoriaDesde >= sairMs) this.pararHistoria(CONFIG.falas.vestiario.cabine.fadeMs);
  },

  aoParar(indice, t) {
    const cabine = this.cabines[indice];
    if (cabine.ehDoJogador) {
      this.falarDaCabineDoJogador(t);
      return;
    }
    if (!cabine.fala || this.tocando?.indice === indice || this.ouvida === indice) return;
    if (this.tocando) this.pararHistoria(CONFIG.falas.vestiario.cabine.fadeMs);
    if (!this.locutor.aceitaria(CONFIG.falas.prioridades.historia)) return;
    const tocando = { indice, id: cabine.fala };
    this.tocando = tocando;
    this.locutor.falar(cabine.fala).then(({ terminou }) => {
      if (this.tocando === tocando) this.tocando = null;
      if (terminou && this.zona === indice) this.ouvida = indice;
    });
  },

  falarDaCabineDoJogador(t) {
    const { cabineDoJogadorIntervaloMs } = CONFIG.falas.vestiario.cabine;
    if (!this.jogadorSaiu || t - this.jogadorUltimoMs < cabineDoJogadorIntervaloMs) return;
    this.jogadorSaiu = false;
    this.jogadorUltimoMs = t;
    this.locutor.falar('vest_04_sua_cabine');
  },

  pararHistoria(fadeMs) {
    const tocando = this.tocando;
    if (!tocando) return;
    this.tocando = null;
    this.longeDaHistoriaDesde = null;
    this.locutor?.descartar(tocando.id, { fadeMs });
  },
});
