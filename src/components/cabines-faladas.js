import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { layoutCabines } from '../logic/vestiario.js';
import { cabineNaFrente, acompanharParada } from '../logic/falas.js';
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
      this.destacar(null);
      this.ativo = e.detail.to === ESTADOS.VESTIARIO && Boolean(this.locutor?.ativas);
      this.zerar();
    };
    this.aoPegarVenda = () => {
      this.ativo = false;
      this.pararHistoria(CONFIG.falas.vestiario.cabine.fadeMs);
      this.destacar(null);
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
    this.parada = null;
    this.longeDaHistoriaDesde = null;
    this.ouvida = null;
    this.tocando = null;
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

    const zona = cabineNaFrente(cabeca, { x: OLHAR.x, z: OLHAR.z }, this.cabines, this.zona, CONFIG);
    if (zona !== this.zona) {
      this.zona = zona;
      this.destacar(zona);
      if (this.ouvida !== zona) this.ouvida = null;
      if (zona !== CONFIG.vestiario.cabines.doJogador) this.jogadorSaiu = true;
    }
    this.vigiarHistoria(t, z.sairMs);
    this.parada = acompanharParada(this.parada, cabeca, zona, t, CONFIG);
    if (this.parada?.parou) this.aoParar(zona, t);
  },

  destacar(indice) {
    const placas = this.el.components.vestiario?.placas;
    if (!placas) return;
    const cabine = indice === null ? null : this.cabines[indice];
    const acesa = cabine?.fala ? placas[indice] : null;
    if (acesa === this.placaAcesa) return;
    this.placaAcesa?.color.setScalar(1);
    acesa?.color.setScalar(CONFIG.falas.vestiario.cabine.brilhoPlaca);
    this.placaAcesa = acesa;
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
