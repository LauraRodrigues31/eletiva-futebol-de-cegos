import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { placarDaFicha, textoDaFicha, alturaDoTexto } from '../logic/ficha.js';
import { posicaoCabeca } from '../head.js';
import { Apontadores } from '../visual/apontadores.js';

const CLASSE_BOTAO = 'clicavel-ficha';
const BOTAO = { largura: 0.5, altura: 0.13, tamanhoFonte: 46, espaco: 0.1 };
const CORES = { fundo: '#0d1b2a', botao: '#1f6b3a', botaoHover: '#2e9e57', texto: '#ffffff', raio: '#ffd21f' };
const ESCALA_HOVER = 1.1;
const CABECA = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();
const FRENTE = new THREE.Vector3();

// Ficha da peneira: primeira coisa do resultado. Continuar (botão, Enter ou gatilho) fecha a ficha
// e emite 'ficha-fechada' neste elemento; o #replay só começa aí.
AFRAME.registerComponent('ficha-peneira', {
  init() {
    this.cena = this.el.sceneEl;
    this.ativa = false;
    this.cursores = new Set();
    const ordem = CONFIG.placar.ordem;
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
      ordem,
    });
    this.el.appendChild(this.painel);

    this.botao = document.createElement('a-entity');
    this.botao.classList.add(CLASSE_BOTAO);
    this.botao.setAttribute('painel-texto', {
      texto: CONFIG.ficha.botao,
      largura: BOTAO.largura,
      altura: BOTAO.altura,
      tamanhoFonte: BOTAO.tamanhoFonte,
      cor: CORES.texto,
      fundo: CORES.botao,
      opacidadeFundo: 1,
      sobreTudo: true,
      ordem: ordem + 1,
    });
    this.el.appendChild(this.botao);

    this.apontadores = new Apontadores({ cena: this.cena, objetos: `.${CLASSE_BOTAO}`, corRaio: CORES.raio, ordem: ordem + 2 });
    this.el.object3D.visible = false;

    this.ouvintesBotao = {
      mouseenter: (e) => {
        this.cursores.add(e.detail?.cursorEl ?? e.target);
        this.destacar(true);
      },
      mouseleave: (e) => {
        this.cursores.delete(e.detail?.cursorEl ?? e.target);
        if (this.cursores.size === 0) this.destacar(false);
      },
      click: () => this.continuar(),
    };
    for (const [evento, f] of Object.entries(this.ouvintesBotao)) this.botao.addEventListener(evento, f);

    this.aoMudarEstado = (e) => {
      if (e.detail.to === ESTADOS.RESULTADO) this.abrir();
      else this.fechar();
    };
    this.aoTeclar = (e) => {
      if (e.code === 'Enter' && !e.repeat) this.continuar();
    };
    this.aoGatilho = () => this.continuar();
    this.maos = [document.querySelector('#mao-direita'), document.querySelector('#mao-esquerda')].filter(Boolean);

    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.addEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) mao.addEventListener('triggerdown', this.aoGatilho);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.removeEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) mao.removeEventListener('triggerdown', this.aoGatilho);
    for (const [evento, f] of Object.entries(this.ouvintesBotao)) this.botao.removeEventListener(evento, f);
    this.apontadores.remover();
    this.painel.remove();
    this.botao.remove();
  },

  abrir() {
    const total = this.cena.systems.tentativas?.ficha().total;
    const soPlacar = Boolean(this.cena.systems.locutor?.textoSubstituido('ficha_01_mensagem'));
    const texto = textoDaFicha(placarDaFicha(total), CONFIG.ficha, { soPlacar });
    const altura = alturaDoTexto(texto, CONFIG.ficha.tamanhoFonte);
    this.painel.setAttribute('painel-texto', { texto, altura });
    this.painel.object3D.position.set(0, BOTAO.altura / 2 + BOTAO.espaco / 2, 0);
    this.botao.object3D.position.set(0, -altura / 2 - BOTAO.espaco / 2, 0.001);
    this.posicionarNaFrente(altura);
    this.cursores.clear();
    this.destacar(false);
    this.el.object3D.visible = true;
    this.ativa = true;
    this.apontadores.ligar();
  },

  fechar() {
    if (!this.ativa) return;
    this.ativa = false;
    this.el.object3D.visible = false;
    this.cursores.clear();
    this.destacar(false);
    this.apontadores.desligar();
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

  destacar(ligado) {
    this.botao.object3D.scale.setScalar(ligado ? ESCALA_HOVER : 1);
    this.botao.setAttribute('painel-texto', 'fundo', ligado ? CORES.botaoHover : CORES.botao);
  },
});
