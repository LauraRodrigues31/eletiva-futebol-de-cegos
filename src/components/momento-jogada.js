import { ehFaseJogavel } from '../logic/state-machine.js';
import { textoDoMomento } from '../logic/apresentacao.js';
import { noOculos } from '../head.js';

const DISTANCIA = 1.1;
const PAINEL = { largura: 0.9, altura: 0.07, tamanhoFonte: 32 };
const ABAIXO_NO_VR = -0.3;
const MARGEM_BAIXO = 0.125;

// Legenda embaixo, no centro: em que momento da jogada a pessoa está (no escuro, sem isso ela se perde).
AFRAME.registerComponent('momento-jogada', {
  init() {
    this.cena = this.el.sceneEl;
    this.texto = '';
    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: PAINEL.largura,
      altura: PAINEL.altura,
      tamanhoFonte: PAINEL.tamanhoFonte,
      cor: '#ffffff',
      fundo: '#0d1b2a',
      opacidadeFundo: 0.85,
      opacidade: 0,
      sobreTudo: true,
      ordem: 1005,
    });
    document.querySelector('#camera').appendChild(this.painel);
  },

  situacao() {
    const jogo = this.cena.systems['game-state'];
    const bola = document.querySelector('#bola')?.components?.ball;
    const kicker = document.querySelector('#rig')?.components?.kicker;
    return {
      faseJogavel: ehFaseJogavel(jogo?.estadoAtual()),
      pausa: this.cena.systems.tentativas?.ciclo === 'pausa',
      estadoBola: bola?.estadoBola,
      modo: bola?.modo,
      proximidade: bola?.estadoProximidade,
      preparado: Boolean(kicker?.preparado),
    };
  },

  posicionar() {
    const p = this.painel.object3D.position;
    const camera = this.cena.camera;
    if (noOculos(this.cena) || !camera?.isPerspectiveCamera) {
      p.set(0, ABAIXO_NO_VR, -DISTANCIA);
      return;
    }
    const meiaAltura = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * DISTANCIA;
    p.set(0, -meiaAltura + MARGEM_BAIXO + PAINEL.altura / 2, -DISTANCIA);
  },

  tick() {
    const texto = textoDoMomento(this.situacao());
    if (texto) this.posicionar();
    if (texto === this.texto) return;
    this.texto = texto;
    if (texto) this.painel.setAttribute('painel-texto', { texto, opacidade: 1 });
    else this.painel.setAttribute('painel-texto', 'opacidade', 0);
  },

  remove() {
    this.painel.remove();
  },
});
