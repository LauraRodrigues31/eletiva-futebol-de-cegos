import { noOculos } from '../head.js';

export const RAIO_PADRAO = {
  left: {
    origin: { x: 0.0065, y: -0.0186, z: -0.05 },
    direction: { x: 0.12394785839500175, y: -0.5944043672340157, z: -0.7945567170519814 },
  },
  right: {
    origin: { x: -0.0065, y: -0.0186, z: -0.05 },
    direction: { x: -0.12394785839500175, y: -0.5944043672340157, z: -0.7945567170519814 },
  },
};

const MAOS = [
  { seletor: '#mao-esquerda', lado: 'left' },
  { seletor: '#mao-direita', lado: 'right' },
];

const DISTANCIA_MIRA = 0.5;

const ORDEM_PADRAO = 1004;

function criarMira(ordem) {
  const mira = new THREE.Mesh(
    new THREE.RingGeometry(0.0028, 0.005, 24),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthTest: false }),
  );
  mira.position.z = -DISTANCIA_MIRA;
  mira.renderOrder = ordem;
  mira.visible = false;
  return mira;
}

export class Apontadores {
  constructor({ cena, objetos, corRaio, alcanceMira = 30, alcanceMaos = 5, ordem = null }) {
    this.cena = cena;
    this.objetos = objetos;
    this.corRaio = corRaio;
    this.alcanceMira = alcanceMira;
    this.alcanceMaos = alcanceMaos;
    this.ordem = ordem;
    this.ligado = false;
    this.raios = { ...RAIO_PADRAO };
    this.cameraEl = document.querySelector('#camera');
    this.mira = criarMira(ordem ?? ORDEM_PADRAO);
    this.cameraEl.object3D.add(this.mira);

    this.ouvintes = [];
    const ouvir = (alvo, evento, f) => {
      alvo.addEventListener(evento, f);
      this.ouvintes.push([alvo, evento, f]);
    };
    for (const { seletor, lado } of MAOS) {
      const mao = document.querySelector(seletor);
      if (!mao) continue;
      ouvir(mao, 'controllermodelready', (e) => {
        if (e.detail?.rayOrigin) this.raios[lado] = e.detail.rayOrigin;
        if (this.ligado && noOculos(this.cena)) this.ligarMaos();
      });
    }
    ouvir(this.cena, 'enter-vr', () => {
      if (!this.ligado || !noOculos(this.cena)) return;
      this.desligarMira();
      this.ligarMaos();
    });
    ouvir(this.cena, 'exit-vr', () => {
      if (!this.ligado) return;
      this.desligarMaos();
      this.ligarMira();
    });
  }

  ligar() {
    this.ligado = true;
    if (noOculos(this.cena)) this.ligarMaos();
    else this.ligarMira();
  }

  desligar() {
    if (!this.ligado) return;
    this.ligado = false;
    this.desligarMira();
    this.desligarMaos();
  }

  remover() {
    this.desligar();
    for (const [alvo, evento, f] of this.ouvintes) alvo.removeEventListener(evento, f);
    this.mira.removeFromParent();
    this.mira.geometry.dispose();
    this.mira.material.dispose();
  }

  ligarMira() {
    this.cameraEl.setAttribute('raycaster', { objects: this.objetos, far: this.alcanceMira });
    this.cameraEl.setAttribute('cursor', { rayOrigin: 'entity', fuse: false });
    this.mira.visible = true;
  }

  desligarMira() {
    this.cameraEl.removeAttribute('cursor');
    this.cameraEl.removeAttribute('raycaster');
    this.mira.visible = false;
  }

  ligarMaos() {
    for (const { seletor, lado } of MAOS) {
      const mao = document.querySelector(seletor);
      if (!mao) continue;
      const raio = this.raios[lado];
      mao.setAttribute('cursor', {
        rayOrigin: 'entity',
        fuse: false,
        downEvents: ['triggerdown'],
        upEvents: ['triggerup'],
      });
      mao.setAttribute('raycaster', {
        objects: this.objetos,
        far: this.alcanceMaos,
        showLine: true,
        lineColor: this.corRaio,
        lineOpacity: 0.9,
        origin: raio.origin,
        direction: raio.direction,
      });
      if (this.ordem !== null) this.porCima(mao);
    }
  }

  porCima(mao) {
    const linha = mao.getObject3D('line');
    if (!linha) return;
    linha.material.depthTest = false;
    linha.material.transparent = true;
    linha.renderOrder = this.ordem;
  }

  desligarMaos() {
    for (const { seletor } of MAOS) {
      const mao = document.querySelector(seletor);
      if (!mao) continue;
      mao.removeAttribute('cursor');
      mao.removeAttribute('raycaster');
      mao.removeAttribute('line');
    }
  }
}
