import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ondasDaFase, arcosNoTempo, alfaDaOnda } from '../logic/ondas.js';
import { texturaAlfa } from '../visual/canvas.js';

const POSICAO = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();

let texturaCompartilhada = null;
let usos = 0;

function pegarTextura() {
  if (!texturaCompartilhada) {
    const { resolucao, espessura, abertura } = CONFIG.ondas;
    texturaCompartilhada = texturaAlfa(resolucao, resolucao, (x, y) => alfaDaOnda(x, y, { espessura, abertura })).textura;
  }
  usos += 1;
  return texturaCompartilhada;
}

function soltarTextura() {
  usos -= 1;
  if (usos > 0 || !texturaCompartilhada) return;
  texturaCompartilhada.dispose();
  texturaCompartilhada = null;
}

AFRAME.registerComponent('ondas-sonoras', {
  // escala: tamanho das ondas (1 = o da bola). A apresentação dos sons usa maior nos sons longe.
  schema: {
    escala: { type: 'number', default: 1 },
  },

  init() {
    this.cena = this.el.sceneEl;
    this.cameraEl = document.querySelector('#camera');
    this.fase = ondasDaFase(null, CONFIG);

    this.grupo = new THREE.Group();
    this.grupo.visible = false;
    this.geometria = new THREE.PlaneGeometry(2, 2);
    const textura = pegarTextura();
    this.arcos = [];
    for (let i = 0; i < CONFIG.ondas.arcos; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: CONFIG.ondas.cor,
        map: textura,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthTest: false,
        depthWrite: false,
      });
      const malha = new THREE.Mesh(this.geometria, material);
      malha.renderOrder = CONFIG.ondas.ordem;
      malha.frustumCulled = false;
      this.grupo.add(malha);
      this.arcos.push({ material, malha });
    }
    this.cena.object3D.add(this.grupo);

    this.estado = null;
    this.aoMudarEstado = (e) => {
      this.estado = e.detail.to;
      this.fase = ondasDaFase(this.estado, CONFIG, e.detail.attempt);
    };
    this.aoSpawn = () => {
      const tentativa = this.cena.systems['game-state']?.tentativaAtual();
      this.fase = ondasDaFase(this.estado, CONFIG, tentativa);
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.addEventListener(EVENTS.BALL_SPAWNED, this.aoSpawn);
  },

  tick(t) {
    if (!this.fase.ativa || !this.el.object3D.visible) {
      this.grupo.visible = false;
      return;
    }
    this.grupo.visible = true;
    this.el.object3D.getWorldPosition(POSICAO);
    this.grupo.position.copy(POSICAO);
    this.cameraEl.object3D.getWorldQuaternion(ROTACAO);
    this.grupo.quaternion.copy(ROTACAO);

    arcosNoTempo(t, CONFIG.ondas).forEach(({ raio, opacidade }, i) => {
      const { material, malha } = this.arcos[i];
      material.opacity = opacidade * this.fase.opacidade;
      malha.scale.setScalar(raio * this.data.escala);
    });
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.removeEventListener(EVENTS.BALL_SPAWNED, this.aoSpawn);
    this.grupo.removeFromParent();
    this.geometria.dispose();
    for (const { material } of this.arcos) material.dispose();
    soltarTextura();
  },
});
