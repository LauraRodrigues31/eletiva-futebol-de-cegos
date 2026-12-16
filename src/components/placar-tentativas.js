import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { totalDeTentativas } from '../logic/tentativas.js';
import { textoContador } from '../logic/placar.js';
import { noOculos } from '../head.js';

const DISTANCIA = 1.1;
const MARGEM = 0.04;
const CANTO_NO_VR = Object.freeze({ x: -0.45, y: 0.4 });

AFRAME.registerComponent('placar-tentativas', {
  init() {
    this.cena = this.el.sceneEl;
    this.textoDoContador = '';

    const { largura, altura, tamanhoFonte } = CONFIG.placar.contador;
    this.contador = document.createElement('a-entity');
    this.contador.setAttribute('painel-texto', {
      texto: '',
      largura,
      altura,
      tamanhoFonte,
      alinhamento: 'esquerda',
      cor: '#ffffff',
      fundo: 'nenhum',
      opacidade: 0,
      sobreTudo: true,
      ordem: CONFIG.placar.ordem,
    });
    document.querySelector('#camera').appendChild(this.contador);
    this.posicionar();

    this.ouvintes = [
      [EVENTS.STATE_CHANGE, () => this.atualizar()],
      [EVENTS.BALL_SPAWNED, () => this.atualizar()],
    ];
    for (const [evento, f] of this.ouvintes) this.cena.addEventListener(evento, f);
  },

  remove() {
    for (const [evento, f] of this.ouvintes) this.cena.removeEventListener(evento, f);
    this.contador.remove();
  },

  atualizar() {
    const jogo = this.cena.systems['game-state'];
    if (!jogo) return;
    const texto = textoContador(jogo.tentativaAtual(), totalDeTentativas(jogo.estadoAtual(), CONFIG));
    if (texto === this.textoDoContador) return;
    this.textoDoContador = texto;
    if (texto) this.contador.setAttribute('painel-texto', { texto, opacidade: 1 });
    else this.contador.setAttribute('painel-texto', 'opacidade', 0);
  },

  posicionar() {
    const p = this.contador.object3D.position;
    const camera = this.cena.camera;
    if (noOculos(this.cena) || !camera?.isPerspectiveCamera) {
      p.set(CANTO_NO_VR.x, CANTO_NO_VR.y, -DISTANCIA);
      return;
    }
    const { largura, altura } = CONFIG.placar.contador;
    const meiaAltura = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * DISTANCIA;
    const meiaLargura = meiaAltura * camera.aspect;
    p.set(-meiaLargura + MARGEM + largura / 2, meiaAltura - MARGEM - altura / 2, -DISTANCIA);
  },

  tick() {
    this.atualizar();
    if (this.textoDoContador) this.posicionar();
  },
});
