import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';

const GESTOS = ['pointerdown', 'keydown', 'touchstart'];
const INTRODUCAO_DO_VESTIARIO = ['vest_01_seguranca', 'vest_02_boas_vindas', 'vest_03_controles'];

AFRAME.registerComponent('falas-do-jogo', {
  init() {
    this.cena = this.el.sceneEl;
    this.locutor = this.cena.systems.locutor;
    this.estado = null;
    this.relogios = new Set();
    this.ouvintes = [];
    this.desbloqueado = false;
    this.encerrado = false;
    if (!this.locutor?.ativas) return;

    this.aoDesbloquear = () => this.desbloquear();
    for (const g of GESTOS) window.addEventListener(g, this.aoDesbloquear);
    this.ouvir(this.cena, 'enter-vr', this.aoDesbloquear);
    this.ouvir(this.cena, EVENTS.STATE_CHANGE, (e) => this.aoMudarEstado(e.detail.to));
    this.ouvir(this.cena, 'venda-pegando', () => this.aoPegarVenda());
    this.ouvir(this.cena, EVENTS.BLINDFOLD_DARK, () => this.aoEscurecer());
    this.ouvir(this.cena, EVENTS.TUNNEL_EXIT, () => this.locutor.novaPessoa());
    this.ouvir(this.cena, EVENTS.SLICE_END, () => this.encerrar());
  },

  remove() {
    if (this.aoDesbloquear) for (const g of GESTOS) window.removeEventListener(g, this.aoDesbloquear);
    for (const [alvo, evento, f] of this.ouvintes) alvo.removeEventListener(evento, f);
    this.limparRelogios();
  },

  ouvir(alvo, evento, f) {
    if (!alvo) return;
    alvo.addEventListener(evento, f);
    this.ouvintes.push([alvo, evento, f]);
  },

  depois(ms, f) {
    const id = setTimeout(() => {
      this.relogios.delete(id);
      f();
    }, ms);
    this.relogios.add(id);
    return id;
  },

  limparRelogios() {
    for (const id of this.relogios) clearTimeout(id);
    this.relogios.clear();
  },

  falar(id, opcoes) {
    if (this.encerrado) return Promise.resolve({ id, terminou: false });
    return this.locutor.falar(id, opcoes);
  },

  enfileirar(ids, opcoes) {
    return Promise.all(ids.map((id) => this.falar(id, opcoes)));
  },

  emEstado(estado) {
    return this.estado === estado && !this.encerrado;
  },

  desbloquear() {
    if (this.desbloqueado) return;
    this.desbloqueado = true;
    for (const g of GESTOS) window.removeEventListener(g, this.aoDesbloquear);
    if (this.estado === ESTADOS.VESTIARIO) this.agendarIntroducao();
  },

  encerrar() {
    this.encerrado = true;
    this.limparRelogios();
    this.locutor.parar();
  },

  aoMudarEstado(estado) {
    this.estado = estado;
    this.limparRelogios();
    if (estado === ESTADOS.VESTIARIO) this.entrarNoVestiario();
    if (this.encerrado) return;
    if (estado === ESTADOS.TUNEL) this.locutor.parar();
  },

  entrarNoVestiario() {
    this.encerrado = false;
    this.vendaPegando = false;
    this.lembretes = 0;
    if (this.desbloqueado) this.agendarIntroducao();
  },

  agendarIntroducao() {
    this.depois(CONFIG.falas.esperaInicialMs, () => this.introducaoDoVestiario());
  },

  async introducaoDoVestiario() {
    if (!this.emEstado(ESTADOS.VESTIARIO) || this.vendaPegando) return;
    await this.enfileirar(INTRODUCAO_DO_VESTIARIO, { vezes: 'pessoa' });
    if (!this.emEstado(ESTADOS.VESTIARIO) || this.vendaPegando) return;
    this.depois(CONFIG.falas.vestiario.lembreteVendaMs, () => this.lembrarDaVenda());
  },

  lembrarDaVenda() {
    const { lembreteMax, lembreteRepeteMs } = CONFIG.falas.vestiario;
    if (!this.emEstado(ESTADOS.VESTIARIO) || this.vendaPegando || this.lembretes >= lembreteMax) return;
    if (!this.locutor.livre()) {
      this.locutor.quandoLivre().then(() => {
        if (this.emEstado(ESTADOS.VESTIARIO)) this.depois(CONFIG.falas.esperaInicialMs, () => this.lembrarDaVenda());
      });
      return;
    }
    this.lembretes += 1;
    this.falar('vest_05_lembrete_venda');
    this.depois(lembreteRepeteMs, () => this.lembrarDaVenda());
  },

  aoPegarVenda() {
    if (!this.emEstado(ESTADOS.VESTIARIO)) return;
    this.vendaPegando = true;
    this.limparRelogios();
    this.locutor.parar({ fadeMs: CONFIG.falas.fadeMs.venda });
    this.falar('vest_06_venda');
  },

  aoEscurecer() {
    if (!this.emEstado(ESTADOS.VESTIARIO)) return;
    this.depois(CONFIG.falas.vestiario.escuroMinimoMs, () => this.falar('vest_07_entrada_estadio'));
  },
});
