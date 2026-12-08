import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { atualizarArea } from '../logic/area.js';
import { posicaoCabeca } from '../head.js';

AFRAME.registerComponent('play-area', {
  init() {
    this.cena = this.el.sceneEl;
    this.pos = new THREE.Vector3();
    this.cameraEl = document.querySelector('#camera');
    this.estado = 'dentro';
    this.tick = AFRAME.utils.throttleTick(this.checar, CONFIG.intervalos.area, this);
  },

  checar() {
    posicaoCabeca(this.cena, this.pos);
    const fisica = this.cameraEl.object3D.position;
    const { estado, evento } = atualizarArea(this.estado, fisica, CONFIG);
    this.estado = estado;
    if (!evento) return;

    const position = { x: this.pos.x, y: this.pos.y, z: this.pos.z };
    this.cena.emit(evento === 'exit' ? EVENTS.AREA_EXIT : EVENTS.AREA_ENTER, { position });
  },
});
