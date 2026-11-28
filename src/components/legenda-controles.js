import { EVENTS } from '../events.js';
import { legendaDoEstado } from '../logic/legenda.js';

AFRAME.registerComponent('legenda-controles', {
  init() {
    this.cena = this.el.sceneEl;
    this.aoMudarEstado = (e) => this.mostrar(e.detail.to);
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
  },

  mostrar(estado) {
    const instrucoes = this.el.components.instrucoes;
    const texto = legendaDoEstado(estado);
    if (texto) instrucoes?.mostrar(texto);
    else instrucoes?.esconder();
  },
});
