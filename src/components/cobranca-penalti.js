import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { toquesEntre, posicaoDoToque, SOM_DO_TOQUE } from '../logic/apresentacao-sons.js';
import { duracaoDaCobranca } from '../logic/cobranca.js';
import { roteiroDaCobranca } from '../logic/falas.js';

const proximoQuadro = () => new Promise((resolver) => requestAnimationFrame(() => resolver()));
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

AFRAME.registerComponent('cobranca-penalti', {
  init() {
    this.cena = this.el.sceneEl;
    this.bolaEl = document.querySelector('#bola');
    this.ativa = false;
    this.geracao = 0;
    this.roteiro = roteiroDaCobranca(CONFIG);

    this.pulso = document.createElement('a-entity');
    this.pulso.setAttribute('pulso-chao', '');
    this.el.appendChild(this.pulso);

    this.aoPreparar = () => this.comecar();
    this.aoMudarEstado = (e) => {
      if (e.detail.to !== ESTADOS.FASE3) this.parar();
    };
    this.aoChutar = () => this.parar();
    this.bolaEl.addEventListener('cobranca-preparada', this.aoPreparar);
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.addEventListener(EVENTS.KICK, this.aoChutar);
  },

  remove() {
    this.bolaEl.removeEventListener('cobranca-preparada', this.aoPreparar);
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.removeEventListener(EVENTS.KICK, this.aoChutar);
    this.pulso.remove();
  },

  async comecar() {
    this.parar();
    const geracao = this.geracao;
    document.querySelector('#rig')?.components['controles-jogador']?.voltarAoCentro();
    await this.esperarAVoz();
    if (geracao !== this.geracao || this.cena.systems['game-state']?.estadoAtual() !== ESTADOS.FASE3) return;
    this.ativa = true;
    this.inicio = null;
    this.ultimoT = -1;
    this.el.emit('cobranca-comecou', null, false);
  },

  async esperarAVoz() {
    const locutor = this.cena.systems.locutor;
    if (!locutor?.ativas) return;
    await proximoQuadro();
    await locutor.quandoLivre({ maxMs: CONFIG.falas.aguardarMaxMs });
    await esperar(CONFIG.falas.respiroAntesDaCobrancaMs);
  },

  parar() {
    this.geracao += 1;
    this.ativa = false;
    this.pulso.components['pulso-chao']?.parar();
  },

  tick(t) {
    if (!this.ativa) return;
    if (this.inicio === null) this.inicio = t;
    const decorrido = t - this.inicio;
    for (const onde of toquesEntre(this.roteiro, this.ultimoT, decorrido)) this.executar(onde);
    this.ultimoT = decorrido;
    if (decorrido >= duracaoDaCobranca(this.roteiro)) this.ativa = false;
  },

  executar(onde) {
    if (onde === 'pulso') {
      this.pulso.components['pulso-chao']?.disparar(this.bolaEl.object3D.position);
      return;
    }
    if (onde === 'trave-esquerda' || onde === 'trave-direita') {
      document.querySelector('#sons')?.components?.sons?.tocarEm(SOM_DO_TOQUE[onde], posicaoDoToque(onde, null, CONFIG));
      return;
    }
    if (onde === 'apito') this.bolaEl.components.ball?.liberar();
  },
});
