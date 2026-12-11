import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS, destinoPorEvento } from '../logic/state-machine.js';
import { textoFinal } from '../logic/placar.js';
import { posicaoCabeca } from '../head.js';
import { Apontadores } from '../visual/apontadores.js';

const CLASSE_BOTAO = 'clicavel-final';
const PAINEL = { largura: 0.9, altura: 0.34, tamanhoFonte: 52 };
const BOTAO = { largura: 0.56, altura: 0.13, tamanhoFonte: 46, y: -0.27, espaco: 0.16 };
const CORES = { fundo: '#0d1b2a', botao: '#1f6b3a', botaoHover: '#2e9e57', texto: '#ffffff', raio: '#ffd21f' };
const ESCALA_HOVER = 1.1;
const TELAS = [ESTADOS.FIM_TUTORIAL, ESTADOS.FIM_FASE2];
const CABECA = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();
const FRENTE = new THREE.Vector3();

AFRAME.registerComponent('tela-final', {
  init() {
    this.cena = this.el.sceneEl;
    this.ativa = false;
    this.cursores = new Map();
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

    this.botoes = [
      this.criarBotao(CONFIG.placar.botaoContinuar, BOTAO.y, () => this.continuar(), ordem + 1),
      this.criarBotao(CONFIG.placar.botao, BOTAO.y - BOTAO.espaco, () => this.reiniciar(), ordem + 1),
    ];

    this.apontadores = new Apontadores({
      cena: this.cena,
      objetos: `.${CLASSE_BOTAO}`,
      corRaio: CORES.raio,
      ordem: ordem + 2,
    });

    this.el.object3D.visible = false;

    this.aoMudarEstado = (e) => {
      if (TELAS.includes(e.detail.to)) this.abrir(e.detail.to);
      else this.fechar();
    };
    this.aoTeclar = (e) => {
      if (e.code === 'Enter' && !e.repeat) this.continuar();
    };

    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.addEventListener('keydown', this.aoTeclar);
  },

  criarBotao(texto, y, acao, ordem) {
    const el = document.createElement('a-entity');
    el.classList.add(CLASSE_BOTAO);
    el.setAttribute('position', { x: 0, y, z: 0.001 });
    el.setAttribute('painel-texto', {
      texto,
      largura: BOTAO.largura,
      altura: BOTAO.altura,
      tamanhoFonte: BOTAO.tamanhoFonte,
      cor: CORES.texto,
      fundo: CORES.botao,
      opacidadeFundo: 1,
      sobreTudo: true,
      ordem,
    });
    this.el.appendChild(el);
    const cursores = new Set();
    this.cursores.set(el, cursores);
    const ouvintes = {
      mouseenter: (e) => {
        cursores.add(e.detail?.cursorEl ?? e.target);
        this.destacar(el, true);
      },
      mouseleave: (e) => {
        cursores.delete(e.detail?.cursorEl ?? e.target);
        if (cursores.size === 0) this.destacar(el, false);
      },
      click: acao,
    };
    for (const [evento, f] of Object.entries(ouvintes)) el.addEventListener(evento, f);
    return { el, ouvintes };
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.removeEventListener('keydown', this.aoTeclar);
    this.apontadores.remover();
    this.painel.remove();
    for (const { el, ouvintes } of this.botoes) {
      for (const [evento, f] of Object.entries(ouvintes)) el.removeEventListener(evento, f);
      el.remove();
    }
  },

  abrir(estado) {
    const placar = this.cena.systems.tentativas?.placarFinal();
    const gols = placar?.gols ?? 0;
    const total = placar?.total ?? CONFIG.tentativas.tutorial;
    this.podeReiniciar = destinoPorEvento(estado, EVENTS.RESTART) !== null;
    this.painel.setAttribute('painel-texto', 'texto', `${CONFIG.placar.titulos[estado]}\n${textoFinal(gols, total)}`);
    this.posicionarNaFrente();
    this.apagarDestaques();
    this.botoes[1].el.object3D.visible = this.podeReiniciar;
    this.el.object3D.visible = true;
    this.ativa = true;
    this.apontadores.ligar();
  },

  fechar() {
    this.ativa = false;
    this.el.object3D.visible = false;
    this.apagarDestaques();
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

  destacar(el, ligado) {
    el.object3D.scale.setScalar(ligado ? ESCALA_HOVER : 1);
    el.setAttribute('painel-texto', 'fundo', ligado ? CORES.botaoHover : CORES.botao);
  },

  apagarDestaques() {
    for (const { el } of this.botoes) {
      this.cursores.get(el).clear();
      this.destacar(el, false);
    }
  },

  reiniciar() {
    if (!this.ativa || !this.podeReiniciar) return;
    this.cena.emit(EVENTS.RESTART);
  },

  continuar() {
    if (!this.ativa) return;
    this.cena.emit(EVENTS.CONTINUE);
  },
});
