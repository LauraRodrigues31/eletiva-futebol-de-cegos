import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG } from '../debug.js';
import { ESTADOS } from '../logic/state-machine.js';
import { textoDaFicha, alturaDoTexto } from '../logic/ficha.js';
import { posicaoCabeca } from '../head.js';

const CORES = { fundo: '#0d1b2a', texto: '#ffffff' };
const CABECA = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();
const FRENTE = new THREE.Vector3();

// Pausa do resultado: só mostra texto (a mensagem final) quando ela não é falada. Não tem botão:
// com as falas, o falas-do-jogo chama continuar() quando a mensagem termina; sem elas, segue
// sozinha depois de CONFIG.falas.avancoSemFalaMs. Ao continuar, emite 'ficha-fechada' neste elemento, e a
// transicao-tunel começa. Enter pula só no ?debug=1.
AFRAME.registerComponent('ficha-peneira', {
  init() {
    this.cena = this.el.sceneEl;
    this.ativa = false;
    this.relogio = null;
    const { largura, tamanhoFonte } = CONFIG.ficha;

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura,
      altura: 1,
      tamanhoFonte,
      cor: CORES.texto,
      fundo: CORES.fundo,
      opacidadeFundo: 0.95,
      sobreTudo: true,
      ordem: CONFIG.placar.ordem,
    });
    this.el.appendChild(this.painel);
    this.el.object3D.visible = false;

    this.aoMudarEstado = (e) => {
      if (e.detail.to === ESTADOS.RESULTADO && CONFIG.fluxo.ficha) this.abrir();
      else this.fechar();
    };
    this.aoTeclar = (e) => {
      if (DEBUG && e.code === 'Enter' && !e.repeat) this.continuar();
    };

    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.addEventListener('keydown', this.aoTeclar);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.removeEventListener('keydown', this.aoTeclar);
    this.cancelarRelogio();
    this.painel.remove();
  },

  abrir() {
    const locutor = this.cena.systems.locutor;
    const falada = Boolean(locutor?.textoSubstituido('ficha_01_mensagem'));
    const texto = textoDaFicha(CONFIG.ficha, { falada });
    if (texto) this.mostrar(texto);
    this.ativa = true;
    this.cancelarRelogio();
    if (!locutor?.ativas) this.relogio = setTimeout(() => this.continuar(), CONFIG.falas.avancoSemFalaMs);
  },

  mostrar(texto) {
    const altura = alturaDoTexto(texto, CONFIG.ficha.tamanhoFonte);
    this.painel.setAttribute('painel-texto', { texto, altura });
    this.posicionarNaFrente(altura);
    this.el.object3D.visible = true;
  },

  fechar() {
    this.cancelarRelogio();
    if (!this.ativa) return;
    this.ativa = false;
    this.el.object3D.visible = false;
  },

  cancelarRelogio() {
    if (this.relogio !== null) clearTimeout(this.relogio);
    this.relogio = null;
  },

  continuar() {
    if (!this.ativa) return;
    this.fechar();
    this.el.emit('ficha-fechada', null, false);
  },

  // Como a tela-final: o conjunto fica parado no mundo, de frente para a pessoa, na altura dos olhos.
  posicionarNaFrente(altura) {
    const camera = this.cena.camera;
    posicaoCabeca(this.cena, CABECA);
    if (camera) camera.getWorldQuaternion(ROTACAO);
    else ROTACAO.identity();
    FRENTE.set(0, 0, -1).applyQuaternion(ROTACAO);
    FRENTE.y = 0;
    if (FRENTE.lengthSq() < 1e-6) FRENTE.set(0, 0, -1);
    FRENTE.normalize();

    const o = this.el.object3D;
    o.position.copy(CABECA).addScaledVector(FRENTE, CONFIG.ficha.distanciaTela);
    o.position.y -= Math.max(0, (altura - 1) / 2);
    o.rotation.set(0, Math.atan2(-FRENTE.x, -FRENTE.z), 0);
  },
});
