import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG } from '../debug.js';
import { ESTADOS } from '../logic/state-machine.js';
import { jogadasDoReplay, duracaoDaJogada, amostraNoTempo, outraJogada, textoDaJogada } from '../logic/replay.js';

const LIMIAR_ALAVANCA = 0.7;
const ALTURA_CORPO = 1.3;
const SEM_JOGADAS = 'Replay\nNenhuma jogada gravada';
const DICA = '← → ou alavanca: outra jogada\nEnter ou gatilho: seguir para o túnel';

function criar(pai, atributos) {
  const el = document.createElement('a-entity');
  for (const [nome, valor] of Object.entries(atributos)) el.setAttribute(nome, valor);
  pai.appendChild(el);
  return el;
}

AFRAME.registerComponent('replay', {
  init() {
    this.cena = this.el.sceneEl;
    this.rig = document.querySelector('#rig');
    this.ativo = false;
    this.jogadas = [];
    this.indice = 0;
    this.inicio = null;
    this.alavancaSolta = true;
    this.montar();
    this.el.setAttribute('visible', false);

    // No resultado, a ficha da peneira vem primeiro: o replay só começa quando ela fecha.
    this.ficha = document.querySelector('#ficha');
    this.esperandoFicha = false;
    this.ativadoEm = -Infinity;
    this.aoMudarEstado = (e) => (e.detail.to === ESTADOS.RESULTADO ? this.esperarFicha() : this.sair());
    this.aoFecharFicha = () => {
      if (!this.esperandoFicha) return;
      this.esperandoFicha = false;
      this.entrar();
    };
    // O Enter ou gatilho que fechou a ficha não pode também terminar o replay.
    this.depoisDeAtivar = (e) => this.ativo && e.timeStamp > this.ativadoEm;
    this.aoTeclar = (e) => {
      if (e.repeat || !this.depoisDeAtivar(e)) return;
      if (e.code === 'ArrowRight') this.trocar(1);
      if (e.code === 'ArrowLeft') this.trocar(-1);
      if (e.code === 'Enter') this.terminar();
    };
    this.aoGatilho = (e) => {
      if (this.depoisDeAtivar(e)) this.terminar();
    };
    this.aoMoverAlavanca = (e) => {
      if (!this.ativo) return;
      const x = e.detail?.x ?? 0;
      if (Math.abs(x) < LIMIAR_ALAVANCA / 2) this.alavancaSolta = true;
      else if (this.alavancaSolta && Math.abs(x) >= LIMIAR_ALAVANCA) {
        this.alavancaSolta = false;
        this.trocar(x > 0 ? 1 : -1);
      }
    };
    this.maos = [document.querySelector('#mao-direita'), document.querySelector('#mao-esquerda')].filter(Boolean);

    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.ficha?.addEventListener('ficha-fechada', this.aoFecharFicha);
    window.addEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) {
      mao.addEventListener('thumbstickmoved', this.aoMoverAlavanca);
      mao.addEventListener('triggerdown', this.aoGatilho);
    }
  },

  remove() {
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.ficha?.removeEventListener('ficha-fechada', this.aoFecharFicha);
    window.removeEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) {
      mao.removeEventListener('thumbstickmoved', this.aoMoverAlavanca);
      mao.removeEventListener('triggerdown', this.aoGatilho);
    }
    this.rotulo.remove();
  },

  montar() {
    const cor = CONFIG.replay.cor;
    this.avatar = criar(this.el, {});
    criar(this.avatar, {
      geometry: { primitive: 'cylinder', radius: 0.18, height: ALTURA_CORPO },
      material: { color: cor, opacity: 0.85, transparent: true },
      position: { x: 0, y: ALTURA_CORPO / 2, z: 0 },
    });
    this.cabeca = criar(this.avatar, {
      geometry: { primitive: 'sphere', radius: 0.13 },
      material: { color: cor },
      position: { x: 0, y: 1.6, z: 0 },
    });
    criar(this.cabeca, {
      geometry: { primitive: 'cone', radiusBottom: 0.05, radiusTop: 0, height: 0.14 },
      material: { color: CONFIG.replay.corChute },
      position: { x: 0, y: 0, z: -0.17 },
      rotation: { x: -90, y: 0, z: 0 },
    });
    this.bola = criar(this.el, {
      geometry: { primitive: 'sphere', radius: CONFIG.bola.raio },
      material: { color: '#f5c518' },
    });
    this.linha = criar(this.el, {
      line: { start: '0 0 0', end: '0 0 0', color: CONFIG.replay.corChute },
      visible: false,
    });
    this.rotulo = criar(document.querySelector('#camera'), {
      position: { x: 0, y: -0.3, z: -1.1 },
      'painel-texto': { texto: '', largura: 0.9, altura: 0.3, tamanhoFonte: 40, sobreTudo: true, opacidadeFundo: 0.75 },
      visible: false,
    });
  },

  esperarFicha() {
    if (!this.ficha?.components?.['ficha-peneira']) {
      this.entrar();
      return;
    }
    this.esperandoFicha = true;
  },

  entrar() {
    this.ativadoEm = performance.now();
    this.encerrando = false;
    const tentativas = this.cena.systems.tentativas;
    this.jogadas = jogadasDoReplay(tentativas ? tentativas.registros() : []);
    this.total = tentativas ? tentativas.ficha().total : null;
    this.ativo = true;
    this.el.setAttribute('visible', this.jogadas.length > 0);
    this.rotulo.setAttribute('visible', true);
    this.mostrar(this.jogadas.length - 1);
    if (DEBUG) console.log(`[replay] ${this.jogadas.length} jogadas`);
  },

  sair() {
    this.esperandoFicha = false;
    if (!this.ativo) return;
    this.ativo = false;
    this.el.setAttribute('visible', false);
    this.rotulo.setAttribute('visible', false);
  },

  terminar() {
    if (!this.cena.systems.locutor?.ativas) {
      this.cena.emit(EVENTS.CONTINUE);
      return;
    }
    this.encerrando = true;
    this.el.emit('replay-fim', null, false);
  },

  trocar(passo) {
    if (!this.jogadas.length || this.encerrando) return;
    this.mostrar(outraJogada(this.indice, this.jogadas.length, passo));
  },

  mostrar(indice) {
    this.indice = Math.max(0, indice);
    this.inicio = null;
    const jogada = this.jogadas[this.indice];
    const total = this.total?.maxPoints ? `Total: ${this.total.points} de ${this.total.maxPoints} pontos\n` : '';
    const jogadaTexto = jogada ? textoDaJogada(jogada, this.indice, this.jogadas.length) : SEM_JOGADAS;
    const dica = this.cena.systems.locutor?.textoSubstituido('replay_01') ? '' : `\n${DICA}`;
    const texto = `${total}${jogadaTexto}${dica}`;
    this.rotulo.setAttribute('painel-texto', 'texto', texto);
    this.linha.setAttribute('visible', false);
    const kick = jogada?.kick;
    if (kick?.position) {
      const d = kick.direction;
      const fim = kick.target ?? { x: kick.position.x + d.x * 6, y: CONFIG.bola.raio, z: kick.position.z + d.z * 6 };
      this.linha.setAttribute('line', { start: kick.position, end: fim });
    }
  },

  tick(t) {
    if (!this.ativo) return;
    const { x, y, z } = CONFIG.replay.vista;
    const p = this.rig.object3D.position;
    p.set(p.x + x, y, p.z + z);

    const jogada = this.jogadas[this.indice];
    if (!jogada || this.encerrando) return;
    if (this.inicio === null) this.inicio = t;
    let decorrido = t - this.inicio;
    if (decorrido > duracaoDaJogada(jogada) + CONFIG.replay.pausaFinalMs) {
      this.inicio = t;
      decorrido = 0;
    }
    const a = amostraNoTempo(jogada.path, decorrido);
    this.avatar.object3D.position.set(a.head.x, 0, a.head.z);
    this.cabeca.object3D.position.y = a.head.y;
    if (a.look) this.avatar.object3D.rotation.y = Math.atan2(-a.look.x, -a.look.z);
    if (a.ball) this.bola.object3D.position.set(a.ball.x, a.ball.y, a.ball.z);
    const chutou = Boolean(jogada.kick && decorrido >= jogada.kick.atMs);
    if (chutou && !this.linha.object3D.visible) this.el.emit('replay-chute', { position: jogada.kick.position });
    this.linha.object3D.visible = chutou;
  },
});
