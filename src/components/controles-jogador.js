import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { deslocamentoDoRig } from '../logic/area.js';
import { noOculos } from '../head.js';
import { DEBUG } from '../debug.js';

const RECOMECAM_NO_CENTRO = [ESTADOS.VESTIARIO, ESTADOS.ENTRADA_CAMPO];
// No vestiário e no túnel do tempo, 1 m andado vale 1 m.
const ESCALA_REAL = [ESTADOS.VESTIARIO, ESTADOS.TUNEL];

AFRAME.registerComponent('controles-jogador', {
  init() {
    this.cena = this.el.sceneEl;
    this.cameraEl = document.querySelector('#camera');
    this.maoDireita = document.querySelector('#mao-direita');
    this.maos = [this.maoDireita, document.querySelector('#mao-esquerda')].filter(Boolean);
    this.escala = 1;
    this.escalaReal = true;
    this.devagar = false;

    this.aoMudarEstado = (e) => this.reagirAoEstado(e.detail);
    this.aoTeclar = (e) => {
      if (DEBUG && e.code === 'KeyR' && !e.repeat) this.recolocarBola();
      if (e.key === 'Shift') this.andarDevagar(true);
    };
    this.aoSoltar = (e) => {
      if (e.key === 'Shift') this.andarDevagar(false);
    };
    this.aoPerderFoco = () => this.andarDevagar(false);
    this.aoBotaoA = () => this.recolocarBola();
    this.aoCarregarModelo = (e) => {
      const modelo = e.target.getObject3D('mesh');
      if (modelo) modelo.visible = false;
    };

    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    for (const mao of this.maos) mao.addEventListener('controllermodelready', this.aoCarregarModelo);
    window.addEventListener('keydown', this.aoTeclar);
    window.addEventListener('keyup', this.aoSoltar);
    window.addEventListener('blur', this.aoPerderFoco);
    if (DEBUG) this.maoDireita?.addEventListener('abuttondown', this.aoBotaoA);
    this.aplicarVelocidade();
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    for (const mao of this.maos) mao.removeEventListener('controllermodelready', this.aoCarregarModelo);
    window.removeEventListener('keydown', this.aoTeclar);
    window.removeEventListener('keyup', this.aoSoltar);
    window.removeEventListener('blur', this.aoPerderFoco);
    this.maoDireita?.removeEventListener('abuttondown', this.aoBotaoA);
    this.el.object3D.position.set(0, 0, 0);
  },

  reagirAoEstado({ from, to }) {
    this.escalaReal = ESCALA_REAL.includes(to);
    this.escala = this.escalaReal ? 1 : CONFIG.escala;
    this.aplicarVelocidade();
    if (from !== null && (RECOMECAM_NO_CENTRO.includes(to) || from === ESTADOS.VESTIARIO)) this.voltarAoCentro();
  },

  andarDevagar(ligado) {
    if (this.devagar === ligado) return;
    this.devagar = ligado;
    this.aplicarVelocidade();
  },

  aplicarVelocidade() {
    const { aceleracaoAndar, aceleracaoVestiario, aceleracaoDevagar } = CONFIG.computador;
    const normal = this.escalaReal ? aceleracaoVestiario : aceleracaoAndar;
    this.cameraEl.setAttribute('wasd-controls', 'acceleration', this.devagar ? aceleracaoDevagar : normal);
  },

  tick() {
    const d = deslocamentoDoRig(this.cameraEl.object3D.position, this.escala);
    this.el.object3D.position.set(d.x, 0, d.z);
    this.amortecerGiro();
  },

  // O look-controls não tem sensibilidade: com a venda, reduz o giro que o mouse fez desde o último quadro.
  amortecerGiro() {
    const olhar = this.cameraEl.components['look-controls'];
    if (!olhar?.yawObject) return;
    const yaw = olhar.yawObject.rotation;
    const pitch = olhar.pitchObject.rotation;
    const venda = document.querySelector('#venda-efeito')?.components?.blindfold;
    const amortecer = !noOculos(this.cena) && venda?.vendado() && this.giroAnterior;
    if (amortecer) {
      const f = CONFIG.computador.sensibilidadeVendado;
      yaw.y = this.giroAnterior.yaw + (yaw.y - this.giroAnterior.yaw) * f;
      pitch.x = this.giroAnterior.pitch + (pitch.x - this.giroAnterior.pitch) * f;
    }
    this.giroAnterior = { yaw: yaw.y, pitch: pitch.x };
  },

  voltarAoCentro() {
    if (noOculos(this.cena)) return;
    const camera = this.cameraEl.object3D;
    camera.position.x = 0;
    camera.position.z = 0;
    this.cameraEl.components['wasd-controls']?.velocity.set(0, 0, 0);
    const olhar = this.cameraEl.components['look-controls'];
    if (olhar) {
      olhar.yawObject.rotation.y = 0;
      olhar.pitchObject.rotation.x = 0;
    }
    this.giroAnterior = null;
    camera.rotation.set(0, 0, 0);
  },

  recolocarBola() {
    document.querySelector('#bola')?.components?.ball?.recolocar();
  },
});
