import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ehFaseJogavel } from '../logic/state-machine.js';
import { posicaoGol } from '../logic/area.js';
import { rumo, posicaoNaFaixa, marcasVisiveis, anguloDoGol } from '../logic/bussola.js';
import { posicaoCabeca, noOculos } from '../head.js';
import { texturaTexto } from '../visual/canvas.js';

const DISTANCIA = 1.1;
const LARGURA = 0.7;
const MAX_MARCAS = 16;
const COR = '#7fd8ff';
const COR_GOL = '#ffd21f';
const CABECA = new THREE.Vector3();
const OLHAR = new THREE.Vector3();

function plano(largura, altura, cor, opacidade, ordem) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(largura, altura),
    new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: opacidade, depthTest: false, depthWrite: false }),
  );
  m.renderOrder = ordem;
  m.frustumCulled = false;
  return m;
}

// Faixa no topo da visão enquanto a pessoa está vendada: as marcas correm quando ela gira
// e o marcador GOL mostra onde fica o gol. Dá referência ao mouse e à cabeça no escuro.
AFRAME.registerComponent('bussola', {
  init() {
    const { ordem } = CONFIG.bussola;
    this.cena = this.el.sceneEl;
    this.gol = posicaoGol(CONFIG);
    this.ativa = false;

    this.grupo = new THREE.Group();
    this.grupo.visible = false;
    this.grupo.add(plano(LARGURA, 0.003, COR, 0.7, ordem));

    this.marcas = [];
    for (let i = 0; i < MAX_MARCAS; i++) {
      const m = plano(0.004, 0.026, COR, 0.9, ordem + 1);
      this.marcas.push(m);
      this.grupo.add(m);
    }

    const info = texturaTexto(128, 48, { texto: 'GOL', tamanhoFonte: 30, cor: '#0d1b2a', fundo: COR_GOL, opacidadeFundo: 1 });
    this.marcadorGol = new THREE.Mesh(
      new THREE.PlaneGeometry(0.075, 0.028),
      new THREE.MeshBasicMaterial({ map: info.textura, transparent: true, depthTest: false, depthWrite: false }),
    );
    this.marcadorGol.renderOrder = ordem + 2;
    this.marcadorGol.frustumCulled = false;
    this.grupo.add(this.marcadorGol);

    document.querySelector('#camera').object3D.add(this.grupo);

    this.aoMudarEstado = (e) => {
      this.ativa = CONFIG.bussola.fases.includes(e.detail.to) && ehFaseJogavel(e.detail.to);
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
  },

  vendado() {
    return document.querySelector('#venda-efeito')?.components?.blindfold?.vendado() ?? false;
  },

  posicionar() {
    const camera = this.cena.camera;
    if (noOculos(this.cena) || !camera?.isPerspectiveCamera) {
      this.grupo.position.set(0, 0.3, -DISTANCIA);
      return;
    }
    const meiaAltura = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * DISTANCIA;
    this.grupo.position.set(0, meiaAltura - 0.2, -DISTANCIA);
  },

  tick() {
    const camera = this.cena.camera;
    const noComputador = !noOculos(this.cena) || !CONFIG.bussola.soNoComputador;
    this.grupo.visible = this.ativa && noComputador && Boolean(camera) && this.vendado();
    if (!this.grupo.visible) return;
    this.posicionar();

    camera.getWorldDirection(OLHAR);
    const direcao = { x: OLHAR.x, z: OLHAR.z };
    const campo = CONFIG.bussola.campoGraus;
    const meia = LARGURA / 2;

    const marcas = marcasVisiveis(rumo(direcao), campo, CONFIG.bussola.passoGraus);
    this.marcas.forEach((m, i) => {
      const marca = marcas[i];
      m.visible = Boolean(marca);
      if (!marca) return;
      m.position.set(marca.x * meia, 0, 0);
      m.scale.y = marca.principal ? 1.8 : 1;
    });

    posicaoCabeca(this.cena, CABECA);
    const g = posicaoNaFaixa(anguloDoGol(CABECA, direcao, this.gol), campo);
    this.marcadorGol.position.set(g.x * meia, 0.032, 0);
    this.marcadorGol.material.opacity = g.fora ? 0.5 : 1;
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.grupo.removeFromParent();
    this.grupo.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
  },
});
