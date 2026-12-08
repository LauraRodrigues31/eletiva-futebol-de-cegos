import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ehFaseJogavel } from '../logic/state-machine.js';
import { anguloDoAlvo, ladoDoAlvo, precisaDaSeta, passoDaSeta, alfaDaSeta } from '../logic/bussola.js';
import { suave, arcosNoTempo } from '../logic/ondas.js';
import { posicaoCabeca, noOculos } from '../head.js';
import { texturaAlfa } from '../visual/canvas.js';

const DISTANCIA = 1.1;
const MARGEM = 0.004;
const ESCALA_INICIAL = 0.8;
const NO_VR = { meiaAltura: 0.35, meiaLargura: 0.5 };
const GIRO = { cima: 0, esquerda: Math.PI / 2, baixo: Math.PI, direita: -Math.PI / 2 };
const CABECA = new THREE.Vector3();
const OLHAR = new THREE.Vector3();
const BOLA = new THREE.Vector3();

AFRAME.registerComponent('bussola', {
  init() {
    const { seta, pulso, ordem } = CONFIG.bussola;
    this.cena = this.el.sceneEl;
    this.bola = document.querySelector('#bola');
    this.ativa = false;
    this.estado = { lado: null, nivel: 0 };
    this.desejado = null;
    this.ultimoT = null;

    const proporcao = seta.largura / seta.altura;
    const alturaPx = Math.max(16, Math.round(seta.resolucao / proporcao));
    this.textura = texturaAlfa(seta.resolucao, alturaPx, (x, y) =>
      alfaDaSeta(x, y, { proporcao, espessura: seta.espessura }),
    ).textura;
    this.geometria = new THREE.PlaneGeometry(seta.largura, seta.altura);

    this.grupo = new THREE.Group();
    this.grupo.visible = false;
    this.setas = [];
    for (let i = 0; i < pulso.arcos; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: CONFIG.ondas.cor,
        map: this.textura,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      });
      const malha = new THREE.Mesh(this.geometria, material);
      malha.renderOrder = ordem;
      malha.frustumCulled = false;
      this.grupo.add(malha);
      this.setas.push({ material, malha });
    }
    document.querySelector('#camera').object3D.add(this.grupo);

    this.aoMudarEstado = (e) => {
      this.ativa = CONFIG.bussola.fases.includes(e.detail.to) && ehFaseJogavel(e.detail.to);
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
  },

  vendado() {
    return document.querySelector('#venda-efeito')?.components?.blindfold?.vendado() ?? false;
  },

  bordas() {
    const camera = this.cena.camera;
    if (noOculos(this.cena) || !camera?.isPerspectiveCamera) return NO_VR;
    const meiaAltura = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * DISTANCIA;
    return { meiaAltura, meiaLargura: meiaAltura * camera.aspect };
  },

  posicionar(lado) {
    const { seta, pulso } = CONFIG.bussola;
    const { meiaAltura, meiaLargura } = this.bordas();
    const recuo = MARGEM + seta.altura / 2 + pulso.raioFinal;
    const y = meiaAltura - recuo;
    const x = meiaLargura - recuo;
    const posicoes = { cima: [0, y], baixo: [0, -y], direita: [x, 0], esquerda: [-x, 0] };
    const [px, py] = posicoes[lado];
    this.grupo.position.set(px, py, -DISTANCIA);
    this.grupo.rotation.set(0, 0, GIRO[lado]);
  },

  bolaPerdida() {
    return precisaDaSeta({
      estadoBola: this.bola.components?.ball?.estadoBola,
      preparado: document.querySelector('#rig')?.components?.kicker?.preparado,
    });
  },

  ladoDaBola(camera) {
    camera.getWorldDirection(OLHAR);
    posicaoCabeca(this.cena, CABECA);
    this.bola.object3D.getWorldPosition(BOLA);
    const angulo = anguloDoAlvo(CABECA, { x: OLHAR.x, z: OLHAR.z }, BOLA);
    return ladoDoAlvo(angulo, this.desejado, CONFIG.bussola.histereseGraus);
  },

  tick(t) {
    const dt = this.ultimoT === null ? 0 : t - this.ultimoT;
    this.ultimoT = t;
    const camera = this.cena.camera;
    const noComputador = !noOculos(this.cena) || !CONFIG.bussola.soNoComputador;
    const mostrar =
      this.ativa && noComputador && Boolean(camera) && Boolean(this.bola?.object3D.visible) && this.vendado();
    if (!mostrar) {
      this.grupo.visible = false;
      this.estado = { lado: null, nivel: 0 };
      this.desejado = null;
      return;
    }

    this.desejado = this.bolaPerdida() ? this.ladoDaBola(camera) : null;
    this.estado = passoDaSeta(this.estado, this.desejado, dt, CONFIG.bussola.transicaoMs);
    if (!this.estado.lado || this.estado.nivel <= 0) {
      this.grupo.visible = false;
      return;
    }

    this.posicionar(this.estado.lado);
    const nivel = suave(this.estado.nivel);
    arcosNoTempo(t, CONFIG.bussola.pulso).forEach(({ fase, raio, opacidade }, i) => {
      const { material, malha } = this.setas[i];
      malha.position.set(0, raio, 0);
      malha.scale.setScalar(ESCALA_INICIAL + (1 - ESCALA_INICIAL) * fase);
      material.opacity = opacidade * nivel;
    });
    this.grupo.visible = true;
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.grupo.removeFromParent();
    this.geometria.dispose();
    this.textura.dispose();
    for (const { material } of this.setas) material.dispose();
  },
});
