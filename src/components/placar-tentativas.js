import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { Animador } from '../logic/animador.js';
import { totalDeTentativas } from '../logic/tentativas.js';
import { textoContador, textoResultado } from '../logic/placar.js';
import { nomeDaFase, textoDaVenda } from '../logic/apresentacao.js';
import { noOculos } from '../head.js';

const DISTANCIA = 1.1;
const MARGEM = 0.04;
const CANTO_NO_VR = Object.freeze({ x: -0.45, y: 0.4 });
const ALTURA_MENSAGEM = 0.06;
const CONTADOR = { largura: 0.54, altura: 0.11, tamanhoFonte: 32 };
const MENSAGEM = { largura: 0.9, altura: 0.2, tamanhoFonte: 110 };
const CORES = { goal: '#ffd21f', miss: '#ffffff' };
const FUNDO = '#0d1b2a';

AFRAME.registerComponent('placar-tentativas', {
  init() {
    this.cena = this.el.sceneEl;
    this.animador = new Animador();
    this.opacidadeMensagem = 0;
    this.textoDoContador = '';

    const camera = document.querySelector('#camera');
    this.contador = this.criarPainel(camera, CONTADOR, '#ffffff');
    this.mensagem = this.criarPainel(camera, MENSAGEM, CORES.miss);
    this.mensagem.object3D.position.set(0, ALTURA_MENSAGEM, -DISTANCIA);
    this.posicionarContador();

    this.ouvintes = [
      [EVENTS.STATE_CHANGE, () => {
        this.esconderMensagem();
        this.atualizarContador();
      }],
      [EVENTS.BALL_SPAWNED, () => {
        this.esconderMensagem();
        this.atualizarContador();
      }],
      [EVENTS.ATTEMPT_END, (e) => this.mostrarMensagem(e.detail.result)],
    ];
    for (const [evento, f] of this.ouvintes) this.cena.addEventListener(evento, f);

    this.bolaEl = document.querySelector('#bola');
    this.aoPrepararCobranca = () => this.esconderMensagem();
    this.bolaEl?.addEventListener('cobranca-preparada', this.aoPrepararCobranca);
  },

  remove() {
    for (const [evento, f] of this.ouvintes) this.cena.removeEventListener(evento, f);
    this.bolaEl?.removeEventListener('cobranca-preparada', this.aoPrepararCobranca);
    this.animador.parar();
    this.contador.remove();
    this.mensagem.remove();
  },

  criarPainel(pai, { largura, altura, tamanhoFonte }, cor) {
    const el = document.createElement('a-entity');
    el.setAttribute('painel-texto', {
      texto: '',
      largura,
      altura,
      tamanhoFonte,
      cor,
      fundo: FUNDO,
      opacidadeFundo: 0.85,
      opacidade: 0,
      sobreTudo: true,
      ordem: CONFIG.placar.ordem,
    });
    pai.appendChild(el);
    return el;
  },

  jogo() {
    return this.cena.systems['game-state'];
  },

  atualizarContador() {
    const jogo = this.jogo();
    if (!jogo) return;
    const estado = jogo.estadoAtual();
    const contador = textoContador(jogo.tentativaAtual(), totalDeTentativas(estado, CONFIG), nomeDaFase(estado));
    const venda = document.querySelector('#venda-efeito')?.components?.blindfold;
    const texto = contador && venda ? `${contador}\n${textoDaVenda(venda.vendado())}` : contador;
    if (texto === this.textoDoContador) return;
    this.textoDoContador = texto;
    if (texto) this.contador.setAttribute('painel-texto', { texto, opacidade: 1 });
    else this.contador.setAttribute('painel-texto', 'opacidade', 0);
  },

  mostrarMensagem(resultado) {
    const texto = textoResultado(resultado, CONFIG.placar);
    this.mensagem.setAttribute('painel-texto', { texto, cor: CORES[resultado] ?? CORES.miss });
    this.fadeMensagem(1);
  },

  esconderMensagem() {
    if (this.opacidadeMensagem === 0 && !this.animador.ocupado) return;
    this.fadeMensagem(0);
  },

  fadeMensagem(alvo) {
    this.animador.parar();
    this.animador.animar({
      duracao: CONFIG.placar.duracaoFade,
      de: this.opacidadeMensagem,
      para: alvo,
      easing: 'saida',
      aoAtualizar: (v) => {
        this.opacidadeMensagem = v;
        this.mensagem.setAttribute('painel-texto', 'opacidade', v);
      },
    });
  },

  posicionarContador() {
    const p = this.contador.object3D.position;
    const camera = this.cena.camera;
    if (noOculos(this.cena) || !camera?.isPerspectiveCamera) {
      p.set(CANTO_NO_VR.x, CANTO_NO_VR.y, -DISTANCIA);
      return;
    }
    const meiaAltura = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * DISTANCIA;
    const meiaLargura = meiaAltura * camera.aspect;
    p.set(-meiaLargura + MARGEM + CONTADOR.largura / 2, meiaAltura - MARGEM - CONTADOR.altura / 2, -DISTANCIA);
  },

  tick(tempo) {
    this.animador.atualizar(tempo);
    this.atualizarContador();
    if (this.textoDoContador) this.posicionarContador();
  },
});
