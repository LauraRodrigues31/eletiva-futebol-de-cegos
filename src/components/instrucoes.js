import { Animador } from '../logic/animador.js';
import { noOculos } from '../head.js';

const DURACAO_FADE = 300;
const PX_POR_METRO = 1024;
const ENTRELINHA = 1.3;
const RESPIRO_VERTICAL_PX = 24;
const CENTRO_NO_VR = Object.freeze({ x: -0.56, y: -0.44 });

AFRAME.registerComponent('instrucoes', {
  schema: {
    distancia: { type: 'number', default: 1.1 },
    margem: { type: 'number', default: 0.04 },
    largura: { type: 'number', default: 0.62 },
    tamanhoFonte: { type: 'number', default: 24 },
  },

  init() {
    this.cena = this.el.sceneEl;
    this.animador = new Animador();
    this.opacidade = 0;
    this.altura = this.alturaPara('');

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: this.data.largura,
      altura: this.altura,
      tamanhoFonte: this.data.tamanhoFonte,
      alinhamento: 'esquerda',
      fundo: '#0d1b2a',
      opacidadeFundo: 0.8,
      opacidade: 0,
      sobreTudo: true,
      ordem: 1002,
    });
    document.querySelector('#camera').appendChild(this.painel);
    this.posicionar();
  },

  alturaPara(texto) {
    const linhas = String(texto).split('\n').length;
    const px = linhas * this.data.tamanhoFonte * ENTRELINHA + RESPIRO_VERTICAL_PX * 2;
    return px / PX_POR_METRO;
  },

  mostrar(texto) {
    if (texto === this.textoAtual && this.opacidade === 1) return;
    this.textoAtual = texto;
    this.altura = this.alturaPara(texto);
    this.painel.setAttribute('painel-texto', { texto, altura: this.altura });
    this.posicionar();
    this.fadePara(1);
  },

  esconder() {
    this.textoAtual = null;
    this.fadePara(0);
  },

  fadePara(alvo) {
    this.animador.parar();
    this.animador.animar({
      duracao: DURACAO_FADE,
      de: this.opacidade,
      para: alvo,
      easing: 'saida',
      aoAtualizar: (v) => {
        this.opacidade = v;
        this.painel.setAttribute('painel-texto', 'opacidade', v);
      },
    });
  },

  posicionar() {
    const { distancia, margem, largura } = this.data;
    const p = this.painel.object3D.position;
    const camera = this.cena.camera;
    if (noOculos(this.cena) || !camera?.isPerspectiveCamera) {
      p.set(CENTRO_NO_VR.x, CENTRO_NO_VR.y, -distancia);
      return;
    }
    const meiaAltura = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distancia;
    const meiaLargura = meiaAltura * camera.aspect;
    p.set(-meiaLargura + margem + largura / 2, -meiaAltura + margem + this.altura / 2, -distancia);
  },

  tick(tempo) {
    this.animador.atualizar(tempo);
    if (this.opacidade > 0) this.posicionar();
  },

  remove() {
    this.painel.remove();
  },
});
