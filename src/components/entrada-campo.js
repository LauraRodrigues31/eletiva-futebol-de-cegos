import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { Animador } from '../logic/animador.js';

const PAUSA_ANTES_DO_TUTORIAL = 1600;

AFRAME.registerComponent('entrada-campo', {
  init() {
    this.cena = this.el.sceneEl;
    this.animador = new Animador();

    this.aoMudarEstado = (e) => {
      this.animador.parar();
      if (e.detail.to === ESTADOS.ENTRADA_CAMPO) this.entrarEmCampo();
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
  },

  async entrarEmCampo() {
    if (!(await this.animador.esperar(PAUSA_ANTES_DO_TUTORIAL))) return;
    this.cena.emit(EVENTS.FIELD_ENTERED);
  },

  tick(tempo) {
    this.animador.atualizar(tempo);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.animador.parar();
  },
});
