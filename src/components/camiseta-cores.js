// Pinta as partes de camiseta_dobrada.glb. Cada atributo tem o nome de um material do modelo.
// Atributo vazio mantém a cor original do GLB.
//
// <a-entity gltf-model="url(src/assets/modelos/camiseta_dobrada.glb)"
//           camiseta-cores="peito: #f2c230; gola: #0d6b34"></a-entity>

const PARTES = ['peito', 'costas', 'gola', 'manga_esquerda', 'manga_direita', 'interior', 'costura', 'etiqueta'];

AFRAME.registerComponent('camiseta-cores', {
  schema: Object.fromEntries(PARTES.map((parte) => [parte, { type: 'string', default: '' }])),

  init() {
    this.materiais = new Map();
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

  // Clona os materiais para que cada camiseta da cena tenha as próprias cores.
  prepararMateriais() {
    this.materiais.clear();
    this.el.getObject3D('mesh').traverse((m) => {
      if (!m.isMesh || !PARTES.includes(m.material.name)) return;
      const nome = m.material.name;
      if (!this.materiais.has(nome)) {
        const material = m.material.clone();
        this.materiais.set(nome, { material, original: material.color.clone() });
      }
      m.material = this.materiais.get(nome).material;
    });
  },

  pintar() {
    if (!this.materiais) return;
    for (const [nome, { material, original }] of this.materiais) {
      if (this.data[nome]) material.color.set(this.data[nome]);
      else material.color.copy(original);
    }
  },

  remove() {
    this.el.removeEventListener('model-loaded', this.aoCarregar);
    for (const { material } of this.materiais.values()) material.dispose();
  },
});
