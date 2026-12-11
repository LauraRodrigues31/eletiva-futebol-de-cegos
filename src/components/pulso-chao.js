import { CONFIG } from '../config.js';
import { aneisDoPulso, duracaoDoPulso, alfaDoAnel } from '../logic/ondas.js';
import { texturaAlfa } from '../visual/canvas.js';

AFRAME.registerComponent('pulso-chao', {
  init() {
    const { resolucao, espessura } = CONFIG.ondas.anel;
    const { aneis } = CONFIG.cobranca.pulso;
    this.inicio = null;
    this.textura = texturaAlfa(resolucao, resolucao, (x, y) => alfaDoAnel(x, y, espessura)).textura;
    this.geometria = new THREE.PlaneGeometry(2, 2);

    this.grupo = new THREE.Group();
    this.grupo.visible = false;
    this.aneis = [];
    for (let i = 0; i < aneis; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: CONFIG.ondas.cor,
        map: this.textura,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthTest: false,
        depthWrite: false,
      });
      const malha = new THREE.Mesh(this.geometria, material);
      malha.rotation.x = -Math.PI / 2;
      malha.renderOrder = CONFIG.ondas.ordem;
      malha.frustumCulled = false;
      this.grupo.add(malha);
      this.aneis.push({ material, malha });
    }
    this.el.sceneEl.object3D.add(this.grupo);
  },

  disparar(posicao) {
    this.grupo.position.set(posicao.x, CONFIG.ondas.anel.altura, posicao.z);
    this.inicio = null;
    this.pendente = true;
  },

  parar() {
    this.pendente = false;
    this.inicio = null;
    this.grupo.visible = false;
  },

  tick(t) {
    if (this.pendente) {
      this.pendente = false;
      this.inicio = t;
    }
    if (this.inicio === null) return;
    const pulso = { ...CONFIG.ondas.anel, ...CONFIG.cobranca.pulso };
    const decorrido = t - this.inicio;
    if (decorrido >= duracaoDoPulso(pulso)) {
      this.parar();
      return;
    }
    this.grupo.visible = true;
    aneisDoPulso(decorrido, pulso).forEach((anel, i) => {
      const { material, malha } = this.aneis[i];
      material.opacity = anel ? anel.opacidade : 0;
      malha.scale.setScalar(anel ? anel.raio : 0.0001);
    });
  },

  remove() {
    this.grupo.removeFromParent();
    this.geometria.dispose();
    for (const { material } of this.aneis) material.dispose();
    this.textura.dispose();
  },
});
