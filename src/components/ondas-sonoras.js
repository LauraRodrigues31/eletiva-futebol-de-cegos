import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ondasDaFase, bolaChutada, arcosNoTempo, alfaDaOnda, alfaDoAnel } from '../logic/ondas.js';
import { texturaAlfa } from '../visual/canvas.js';

const POSICAO = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();

const texturas = {};

function desenhoDaTextura(deitada) {
  if (deitada) {
    const { resolucao, espessura } = CONFIG.ondas.anel;
    return { resolucao, alfa: (x, y) => alfaDoAnel(x, y, espessura) };
  }
  const { resolucao, espessura, abertura } = CONFIG.ondas;
  return { resolucao, alfa: (x, y) => alfaDaOnda(x, y, { espessura, abertura }) };
}

function pegarTextura(deitada) {
  const chave = deitada ? 'anel' : 'arco';
  if (!texturas[chave]) {
    const { resolucao, alfa } = desenhoDaTextura(deitada);
    texturas[chave] = { textura: texturaAlfa(resolucao, resolucao, alfa).textura, usos: 0 };
  }
  texturas[chave].usos += 1;
  return texturas[chave].textura;
}

function soltarTextura(deitada) {
  const chave = deitada ? 'anel' : 'arco';
  const t = texturas[chave];
  if (!t) return;
  t.usos -= 1;
  if (t.usos > 0) return;
  t.textura.dispose();
  delete texturas[chave];
}

AFRAME.registerComponent('ondas-sonoras', {
  // escala: tamanho das ondas (1 = o da bola). A apresentação dos sons usa maior nos sons longe.
  // cor e opacidade: o túnel do tempo pinta as ondas na cor da luz de cada trecho.
  schema: {
    escala: { type: 'number', default: 1 },
    deitada: { type: 'boolean', default: false },
    cor: { type: 'color', default: CONFIG.ondas.cor },
    opacidade: { type: 'number', default: 1 },
  },

  init() {
    this.cena = this.el.sceneEl;
    this.cameraEl = document.querySelector('#camera');
    this.fase = ondasDaFase(null, CONFIG);
    this.deitada = this.data.deitada;
    this.tempos = this.deitada ? { ...CONFIG.ondas, ...CONFIG.ondas.anel } : CONFIG.ondas;

    this.grupo = new THREE.Group();
    this.grupo.visible = false;
    this.geometria = new THREE.PlaneGeometry(2, 2);
    const textura = pegarTextura(this.deitada);
    this.arcos = [];
    for (let i = 0; i < CONFIG.ondas.arcos; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: this.data.cor,
        map: textura,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthTest: false,
        depthWrite: false,
      });
      const malha = new THREE.Mesh(this.geometria, material);
      if (this.deitada) malha.rotation.x = -Math.PI / 2;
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

  update(antigo) {
    if (!this.arcos || antigo.cor === undefined || antigo.cor === this.data.cor) return;
    for (const { material } of this.arcos) material.color.set(this.data.cor);
  },

  tick(t) {
    if (!this.fase.ativa || !this.el.object3D.visible || bolaChutada(this.el.components.ball?.estadoBola)) {
      this.grupo.visible = false;
      return;
    }
    this.grupo.visible = true;
    this.el.object3D.getWorldPosition(POSICAO);
    if (this.deitada) {
      this.grupo.position.set(POSICAO.x, CONFIG.ondas.anel.altura, POSICAO.z);
    } else {
      this.grupo.position.copy(POSICAO);
      this.cameraEl.object3D.getWorldQuaternion(ROTACAO);
      this.grupo.quaternion.copy(ROTACAO);
    }

    arcosNoTempo(t, this.tempos).forEach(({ raio, opacidade }, i) => {
      const { material, malha } = this.arcos[i];
      material.opacity = opacidade * this.fase.opacidade * this.data.opacidade;
      malha.scale.setScalar(raio * this.data.escala);
    });
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.removeEventListener(EVENTS.BALL_SPAWNED, this.aoSpawn);
    this.grupo.removeFromParent();
    this.geometria.dispose();
    for (const { material } of this.arcos) material.dispose();
    soltarTextura(this.deitada);
  },
});
