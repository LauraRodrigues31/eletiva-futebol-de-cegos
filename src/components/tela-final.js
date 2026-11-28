import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { textoFinal } from '../logic/placar.js';
import { posicaoCabeca } from '../head.js';
import { Apontadores } from '../visual/apontadores.js';

const CLASSE_BOTAO = 'clicavel-final';
const PAINEL = { largura: 0.9, altura: 0.34, tamanhoFonte: 52 };
const BOTAO = { largura: 0.56, altura: 0.13, tamanhoFonte: 46, y: -0.27 };
const CORES = { fundo: '#0d1b2a', botao: '#1f6b3a', botaoHover: '#2e9e57', texto: '#ffffff', raio: '#ffd21f' };
const ESCALA_HOVER = 1.1;
const CABECA = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();
const FRENTE = new THREE.Vector3();

AFRAME.registerComponent('tela-final', {
  init() {
    this.cena = this.el.sceneEl;
    this.ativa = false;
    this.cursores = new Set();
    const ordem = CONFIG.placar.ordem;

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: PAINEL.largura,
      altura: PAINEL.altura,
      tamanhoFonte: PAINEL.tamanhoFonte,
      cor: CORES.texto,
      fundo: CORES.fundo,
      opacidadeFundo: 0.9,
      sobreTudo: true,
      ordem,
    });
    this.el.appendChild(this.painel);

    this.botao = document.createElement('a-entity');
    this.botao.classList.add(CLASSE_BOTAO);
    this.botao.setAttribute('position', { x: 0, y: BOTAO.y, z: 0.001 });
    this.botao.setAttribute('painel-texto', {
      texto: CONFIG.placar.botao,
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

    this.apontadores = new Apontadores({
      cena: this.cena,
      objetos: `.${CLASSE_BOTAO}`,
      corRaio: CORES.raio,
      ordem: ordem + 2,
    });

    this.el.object3D.visible = false;

    this.aoMudarEstado = (e) => {
      if (e.detail.to === ESTADOS.FIM_TUTORIAL) this.abrir();
      else this.fechar();
    };
    this.aoEntrarCursor = (e) => {
      this.cursores.add(e.detail?.cursorEl ?? e.target);
      this.destacar(true);
    };
    this.aoSairCursor = (e) => {
      this.cursores.delete(e.detail?.cursorEl ?? e.target);
      if (this.cursores.size === 0) this.destacar(false);
    };
    this.aoClicar = () => this.reiniciar();
    this.aoTeclar = (e) => {
      if (e.code === 'Enter' && !e.repeat) this.reiniciar();
    };

    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.botao.addEventListener('mouseenter', this.aoEntrarCursor);
    this.botao.addEventListener('mouseleave', this.aoSairCursor);
    this.botao.addEventListener('click', this.aoClicar);
    window.addEventListener('keydown', this.aoTeclar);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.botao.removeEventListener('mouseenter', this.aoEntrarCursor);
    this.botao.removeEventListener('mouseleave', this.aoSairCursor);
    this.botao.removeEventListener('click', this.aoClicar);
    window.removeEventListener('keydown', this.aoTeclar);
    this.apontadores.remover();
    this.painel.remove();
    this.botao.remove();
  },

  abrir() {
    const placar = this.cena.systems.tentativas?.placarFinal();
    const gols = placar?.gols ?? 0;
    const total = placar?.total ?? CONFIG.tentativas.tutorial;
    this.painel.setAttribute('painel-texto', 'texto', `${CONFIG.placar.titulo}\n${textoFinal(gols, total)}`);
    this.posicionarNaFrente();
    this.cursores.clear();
    this.destacar(false);
    this.el.object3D.visible = true;
    this.ativa = true;
    this.apontadores.ligar();
  },

  fechar() {
    this.ativa = false;
    this.el.object3D.visible = false;
    this.cursores.clear();
    this.destacar(false);
    this.apontadores.desligar();
  },

  posicionarNaFrente() {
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
    o.rotation.set(0, Math.atan2(-FRENTE.x, -FRENTE.z), 0);
  },

  destacar(ligado) {
    this.botao.object3D.scale.setScalar(ligado ? ESCALA_HOVER : 1);
    this.botao.setAttribute('painel-texto', 'fundo', ligado ? CORES.botaoHover : CORES.botao);
  },

  reiniciar() {
    if (!this.ativa) return;
    this.cena.emit(EVENTS.RESTART);
  },
});
