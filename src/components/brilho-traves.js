import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import {
  brilhoDaFase,
  comprimentoContorno,
  pontoNoContorno,
  frenteNoTempo,
  alfaNoContorno,
  alfaDoPulso,
} from '../logic/brilho.js';

const LADOS_DO_TUBO = 12;

function caminhoDoGol(gol) {
  const total = comprimentoContorno(gol);
  const cantos = [0, gol.altura, gol.altura + gol.largura, total].map((d) => {
    const p = pontoNoContorno(d, gol);
    return new THREE.Vector3(p.x, p.y, 0);
  });
  const caminho = new THREE.CurvePath();
  for (let i = 0; i < cantos.length - 1; i++) caminho.add(new THREE.LineCurve3(cantos[i], cantos[i + 1]));
  return caminho;
}

AFRAME.registerComponent('brilho-traves', {
  init() {
    const c = CONFIG.brilhoTraves;
    this.cena = this.el.sceneEl;
    this.fase = brilhoDaFase(null, CONFIG);
    this.inicio = null;
    this.total = comprimentoContorno(CONFIG.gol);

    this.geometria = new THREE.TubeGeometry(caminhoDoGol(CONFIG.gol), c.segmentos, c.raio, LADOS_DO_TUBO, false);
    this.porAnel = LADOS_DO_TUBO + 1;
    this.aneis = c.segmentos + 1;
    const cores = new Float32Array(this.aneis * this.porAnel * 4).fill(1);
    this.cores = new THREE.BufferAttribute(cores, 4);
    this.cores.setUsage(THREE.DynamicDrawUsage);
    this.geometria.setAttribute('color', this.cores);

    this.material = new THREE.MeshBasicMaterial({
      color: CONFIG.ondas.cor,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthTest: false,
      depthWrite: false,
    });
    this.tubo = new THREE.Mesh(this.geometria, this.material);
    this.tubo.renderOrder = c.ordem;
    this.tubo.frustumCulled = false;
    this.tubo.visible = false;
    this.el.object3D.add(this.tubo);

    this.estado = null;
    this.aoMudarEstado = (e) => {
      this.estado = e.detail.to;
      this.fase = brilhoDaFase(this.estado, CONFIG, e.detail.attempt);
      this.inicio = null;
    };
    this.aoSpawn = () => {
      const tentativa = this.cena.systems['game-state']?.tentativaAtual();
      this.fase = brilhoDaFase(this.estado, CONFIG, tentativa);
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.addEventListener(EVENTS.BALL_SPAWNED, this.aoSpawn);
  },

  forcaDaMira() {
    return document.querySelector('#rig')?.components?.kicker?.guiaAtual().gol ?? 0;
  },

  destacar(ligado) {
    this.destaque = ligado;
  },

  pintar(alfaEm) {
    const dados = this.cores.array;
    let algum = false;
    for (let i = 0; i < this.aneis; i++) {
      const alfa = alfaEm((i / (this.aneis - 1)) * this.total);
      if (alfa > 0) algum = true;
      const base = i * this.porAnel * 4;
      for (let j = 0; j < this.porAnel; j++) dados[base + j * 4 + 3] = alfa;
    }
    this.cores.needsUpdate = true;
    return algum;
  },

  tick(t) {
    const forca = this.destaque ? 1 : this.forcaDaMira();
    if (this.el.object3D.visible && forca > 0) {
      this.material.opacity = forca;
      this.tubo.visible = this.pintar((d) => alfaDoPulso(d, t));
      return;
    }
    if (!this.fase.ativa || !this.el.object3D.visible) {
      this.tubo.visible = false;
      return;
    }
    if (this.inicio === null) this.inicio = t;
    const c = CONFIG.brilhoTraves;
    const frente = frenteNoTempo(t - this.inicio, c, CONFIG.gol);
    this.material.opacity = this.fase.opacidade;
    this.tubo.visible = frente !== null && this.pintar((d) => alfaNoContorno(d, frente, c.comprimento));
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.removeEventListener(EVENTS.BALL_SPAWNED, this.aoSpawn);
    this.tubo.removeFromParent();
    this.geometria.dispose();
    this.material.dispose();
  },
});
