import { PARTES_CONTROLE, parteDaMalha } from '../logic/controle-cores.js';

AFRAME.registerComponent('controle-cores', {
  schema: {
    ...Object.fromEntries(PARTES_CONTROLE.map((parte) => [parte, { type: 'string', default: '' }])),
    brilho: { type: 'number', default: 0.4 },
  },

  init() {
    this.pecas = [];
    this.aoCarregar = () => {
      this.prepararMateriais();
      this.pintar();
    };
    this.el.addEventListener('model-loaded', this.aoCarregar);
    if (this.el.getObject3D('mesh')) this.aoCarregar();
  },

  update() {
    this.pintar();
  },

  prepararMateriais() {
    this.pecas = [];
    this.el.getObject3D('mesh').traverse((malha) => {
      if (!malha.isMesh) return;
      const parte = parteDaMalha(malha) ?? parteDaMalha(malha.parent);
      if (!parte) return;
      const original = malha.material;
      malha.material = original.clone();
      this.pecas.push({ parte, malha, original, material: malha.material });
    });
  },

  pintar() {
    for (const { parte, original, material } of this.pecas) {
      const cor = this.data[parte];
      if (cor) {
        material.color.set(cor);
        material.emissive.set(cor).multiplyScalar(this.data.brilho);
      } else {
        material.color.copy(original.color);
        material.emissive.copy(original.emissive);
      }
    }
  },

  remove() {
    this.el.removeEventListener('model-loaded', this.aoCarregar);
    for (const { malha, original, material } of this.pecas) {
      malha.material = original;
      material.dispose();
    }
    this.pecas = [];
  },
});
