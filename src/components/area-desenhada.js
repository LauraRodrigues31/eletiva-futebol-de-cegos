import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { limitesArea, areaDesenhada, paredesDaArea, alfaDoDegrade } from '../logic/area.js';
import { texturaAlfa } from '../visual/canvas.js';

const RESOLUCAO = { largura: 4, altura: 128 };

AFRAME.registerComponent('area-desenhada', {
  init() {
    const { cor, altura, opacidade, acima } = CONFIG.area.desenho;
    this.cena = this.el.sceneEl;
    this.textura = texturaAlfa(RESOLUCAO.largura, RESOLUCAO.altura, (_x, y) => alfaDoDegrade((y + 1) / 2)).textura;
    this.material = new THREE.MeshBasicMaterial({
      color: cor,
      map: this.textura,
      transparent: true,
      opacity: opacidade,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.grupo = new THREE.Group();
    this.grupo.visible = false;
    this.geometrias = paredesDaArea(limitesArea(CONFIG)).map(({ x, z, comprimento, giro }) => {
      const geometria = new THREE.PlaneGeometry(comprimento, altura);
      const parede = new THREE.Mesh(geometria, this.material);
      parede.position.set(x, acima + altura / 2, z);
      parede.rotation.y = giro;
      this.grupo.add(parede);
      return geometria;
    });
    this.el.setObject3D('desenho', this.grupo);

    this.aoMudarEstado = (e) => (this.grupo.visible = areaDesenhada(e.detail.to, CONFIG));
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    const atual = this.cena.systems['game-state']?.estadoAtual();
    if (atual) this.grupo.visible = areaDesenhada(atual, CONFIG);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.el.removeObject3D('desenho');
    for (const g of this.geometrias) g.dispose();
    this.material.dispose();
    this.textura.dispose();
  },
});
