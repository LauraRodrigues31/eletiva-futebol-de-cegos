import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { Animador } from '../logic/animador.js';
import { ehFaseJogavel } from '../logic/state-machine.js';
import { totalDeTentativas } from '../logic/tentativas.js';
import { apresentacaoDaFase, DICA_DO_GUIZO } from '../logic/apresentacao.js';

const DISTANCIA = 1.1;
const LARGURA = 0.82;
const TAMANHO_FONTE = 34;
const PX_POR_METRO = 1024;
const ENTRELINHA = 1.3;
const RESPIRO_PX = 36;

// Cartão no centro da visão ao entrar no treino e nas fases 2 e 3: diz o que muda e o que fazer.
AFRAME.registerComponent('apresentacao-fase', {
  init() {
    this.cena = this.el.sceneEl;
    this.animador = new Animador();
    this.opacidade = 0;

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: LARGURA,
      altura: 0.3,
      tamanhoFonte: TAMANHO_FONTE,
      cor: '#ffffff',
      fundo: '#0d1b2a',
      opacidadeFundo: 0.92,
      opacidade: 0,
      sobreTudo: true,
      ordem: CONFIG.apresentacao.ordem,
    });
    this.painel.object3D.position.set(0, 0.05, -DISTANCIA);
    document.querySelector('#camera').appendChild(this.painel);

    this.aoMudarEstado = (e) => {
      const estado = e.detail.to;
      const cartao = ehFaseJogavel(estado) ? apresentacaoDaFase(estado, totalDeTentativas(estado, CONFIG)) : '';
      if (cartao) this.mostrar(cartao);
      else {
        this.cancelarDica();
        this.fade(0);
      }
    };
    this.aoPreparar = () => this.fade(0);
    this.aoSpawn = () => this.agendarDica();
    this.aoAcharBola = () => this.cancelarDica();
    this.ouvintes = [
      [EVENTS.STATE_CHANGE, this.aoMudarEstado],
      [EVENTS.KICK_READY, this.aoPreparar],
      [EVENTS.KICK_READY, this.aoAcharBola],
      [EVENTS.BALL_SPAWNED, this.aoSpawn],
      [EVENTS.BALL_REACHED, this.aoAcharBola],
      [EVENTS.ATTEMPT_END, this.aoAcharBola],
    ];
    for (const [evento, f] of this.ouvintes) this.cena.addEventListener(evento, f);
  },

  // Se a pessoa passa um tempo sem chegar perto da bola, explica como achar o guizo.
  agendarDica() {
    this.cancelarDica();
    const estado = this.cena.systems['game-state']?.estadoAtual();
    if (!ehFaseJogavel(estado)) return;
    this.relogioDica = setTimeout(() => this.mostrar(DICA_DO_GUIZO, CONFIG.apresentacao.dicaDuracaoMs), CONFIG.apresentacao.dicaDepoisMs);
  },

  cancelarDica() {
    clearTimeout(this.relogioDica);
    this.relogioDica = null;
  },

  async mostrar(texto, duracao = CONFIG.apresentacao.duracaoMs) {
    const linhas = texto.split('\n').length;
    const altura = (linhas * TAMANHO_FONTE * ENTRELINHA + RESPIRO_PX * 2) / PX_POR_METRO;
    this.painel.setAttribute('painel-texto', { texto, altura });
    if (!(await this.fade(1))) return;
    if (!(await this.animador.esperar(duracao))) return;
    this.fade(0);
  },

  fade(alvo) {
    this.animador.parar();
    if (this.opacidade === alvo) return Promise.resolve(true);
    return this.animador.animar({
      duracao: CONFIG.apresentacao.duracaoFade,
      de: this.opacidade,
      para: alvo,
      easing: 'saida',
      aoAtualizar: (v) => {
        this.opacidade = v;
        this.painel.setAttribute('painel-texto', 'opacidade', v);
      },
    });
  },

  tick(tempo) {
    this.animador.atualizar(tempo);
  },

  remove() {
    for (const [evento, f] of this.ouvintes) this.cena.removeEventListener(evento, f);
    this.cancelarDica();
    this.animador.parar();
    this.painel.remove();
  },
});
