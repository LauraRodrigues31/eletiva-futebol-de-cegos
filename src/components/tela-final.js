import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { textoDaConfirmacao } from '../logic/placar.js';
import { alturaDoTexto } from '../logic/ficha.js';
import { posicaoCabeca } from '../head.js';
import { Apontadores } from '../visual/apontadores.js';

const CLASSE_BOTAO = 'clicavel-final';
const PAINEL = { largura: 1.15, tamanhoFonte: 38 };
const BOTAO = { largura: 0.5, altura: 0.13, tamanhoFonte: 46, espaco: 0.1 };
const CORES = { fundo: '#0d1b2a', botao: '#1f6b3a', botaoHover: '#2e9e57', texto: '#ffffff', raio: '#ffd21f' };
const ESCALA_HOVER = 1.1;
const TELAS = [ESTADOS.FIM_TUTORIAL, ESTADOS.FIM_FASE2];
const FALAS_DA_PROXIMA = {
  [ESTADOS.FIM_TUTORIAL]: ['fim1_regras', 'fim1_fase2'],
  [ESTADOS.FIM_FASE2]: ['fim2_regras', 'fim2_fase3'],
};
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
      altura: 0.3,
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
    this.botao.setAttribute('painel-texto', {
      texto: CONFIG.placar.botaoContinuar,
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

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.removeEventListener('keydown', this.aoTeclar);
    for (const [evento, f] of Object.entries(this.ouvintesBotao)) this.botao.removeEventListener(evento, f);
    this.apontadores.remover();
    this.painel.remove();
    this.botao.remove();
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
    this.ativa = false;
    this.el.object3D.visible = false;
    this.cursores.clear();
    this.destacar(false);
    this.apontadores.desligar();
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

  destacar(ligado) {
    this.botao.object3D.scale.setScalar(ligado ? ESCALA_HOVER : 1);
    this.botao.setAttribute('painel-texto', 'fundo', ligado ? CORES.botaoHover : CORES.botao);
  },

  continuar() {
    if (!this.ativa) return;
    this.cena.emit(EVENTS.CONTINUE);
  },
});
