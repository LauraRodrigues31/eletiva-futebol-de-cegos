import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG } from '../debug.js';
import { ESTADOS } from '../logic/state-machine.js';
import { textoDaConfirmacao } from '../logic/placar.js';
import { alturaDoTexto } from '../logic/ficha.js';
import { posicaoCabeca } from '../head.js';

const PAINEL = { largura: 1.15, tamanhoFonte: 38 };
const CORES = { fundo: '#0d1b2a', texto: '#ffffff' };
const TELAS = [ESTADOS.FIM_TUTORIAL, ESTADOS.FIM_FASE2];
const FALAS_DA_PROXIMA = {
  [ESTADOS.FIM_TUTORIAL]: ['fim1_fase2'],
  [ESTADOS.FIM_FASE2]: ['fim2_fase3'],
};
const CABECA = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();
const FRENTE = new THREE.Vector3();

// Tela entre as fases: título, placar e, quando a explicação não é falada, a próxima fase por
// escrito. Não tem botão: com as falas, o falas-do-jogo segue quando a voz termina; sem elas, a
// tela segue sozinha depois de CONFIG.falas.avancoSemFalaMs. Enter pula só no ?debug=1.
AFRAME.registerComponent('tela-final', {
  init() {
    this.cena = this.el.sceneEl;
    this.ativa = false;
    this.relogio = null;

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: PAINEL.largura,
      altura: 0.3,
      tamanhoFonte: PAINEL.tamanhoFonte,
      cor: CORES.texto,
      fundo: CORES.fundo,
      opacidadeFundo: 0.9,
      sobreTudo: true,
      ordem: CONFIG.placar.ordem,
    });
    this.el.appendChild(this.painel);
    this.el.object3D.visible = false;

    this.aoMudarEstado = (e) => {
      if (TELAS.includes(e.detail.to)) this.abrir(e.detail.to);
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

  abrir(estado) {
    const placar = this.cena.systems.tentativas?.placarFinal();
    const gols = placar?.gols ?? 0;
    const total = placar?.total ?? CONFIG.tentativas.tutorial;
    const locutor = this.cena.systems.locutor;
    const semProxima = Boolean(locutor) && FALAS_DA_PROXIMA[estado].every((id) => locutor.textoSubstituido(id));
    const texto = textoDaConfirmacao(estado, gols, total, CONFIG, { semProxima });
    const altura = alturaDoTexto(texto, PAINEL.tamanhoFonte);
    this.painel.setAttribute('painel-texto', { texto, altura });
    this.painel.object3D.position.set(0, 0, 0);
    this.posicionarNaFrente(altura);
    this.el.object3D.visible = true;
    this.ativa = true;
    this.cancelarRelogio();
    if (!locutor?.ativas) this.relogio = setTimeout(() => this.continuar(), CONFIG.falas.avancoSemFalaMs);
  },

  fechar() {
    this.ativa = false;
    this.cancelarRelogio();
    this.el.object3D.visible = false;
  },

  cancelarRelogio() {
    if (this.relogio !== null) clearTimeout(this.relogio);
    this.relogio = null;
  },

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
    o.position.copy(CABECA).addScaledVector(FRENTE, CONFIG.placar.distanciaTela);
    o.position.y -= Math.max(0, (altura - 1) / 2);
    o.rotation.set(0, Math.atan2(-FRENTE.x, -FRENTE.z), 0);
  },

  continuar() {
    if (!this.ativa) return;
    this.cancelarRelogio();
    this.cena.emit(EVENTS.CONTINUE);
  },
});
