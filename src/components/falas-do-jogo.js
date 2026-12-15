import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS, ehFaseJogavel } from '../logic/state-machine.js';
import { falaDoResultado } from '../logic/falas.js';

const GESTOS = ['pointerdown', 'keydown', 'touchstart'];
const INTRODUCAO_DO_VESTIARIO = ['vest_01_seguranca', 'vest_02_boas_vindas', 'vest_03_controles'];
const ANTES_DA_BOLA = ['f1_02_bola', 'f1_03_andar', 'f1_04_bussola', 'f1_05_gol'];
const DICAS = {
  [ESTADOS.TUTORIAL]: ['dica_f1_perdido'],
  [ESTADOS.FASE2]: ['dica_f2_perdido', 'dica_recolocar'],
};

AFRAME.registerComponent('falas-do-jogo', {
  init() {
    this.cena = this.el.sceneEl;
    this.locutor = this.cena.systems.locutor;
    this.estado = null;
    this.relogios = new Set();
    this.ouvintes = [];
    this.desbloqueado = false;
    this.encerrado = false;
    this.golsDaPessoa = 0;
    this.zerarFase();
    if (!this.locutor?.ativas) return;

    this.aoDesbloquear = () => this.desbloquear();
    for (const g of GESTOS) window.addEventListener(g, this.aoDesbloquear);
    this.ouvir(this.cena, 'enter-vr', this.aoDesbloquear);
    this.ouvir(this.cena, EVENTS.STATE_CHANGE, (e) => this.aoMudarEstado(e.detail.to));
    this.ouvir(this.cena, 'venda-pegando', () => this.aoPegarVenda());
    this.ouvir(this.cena, EVENTS.BLINDFOLD_DARK, () => this.aoEscurecer());
    this.ouvir(this.cena, EVENTS.BALL_SPAWNED, () => this.aoSpawn());
    this.ouvir(this.cena, EVENTS.BALL_REACHED, () => this.aoAlcancar());
    this.ouvir(this.cena, EVENTS.KICK_READY, () => this.aoPreparar());
    this.ouvir(this.cena, EVENTS.ATTEMPT_END, (e) => this.aoTerminarTentativa(e.detail));
    this.ouvir(this.cena, EVENTS.AREA_EXIT, () => this.aoSairDaArea());
    this.ouvir(this.cena, EVENTS.VISAO_ALTERADA, (e) => this.aoMudarVisao(e.detail));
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

  jogo() {
    return this.cena.systems['game-state'];
  },

  tentativa() {
    return this.jogo()?.tentativaAtual() ?? 0;
  },

  chaveDaTentativa() {
    return `${this.estado}#${this.tentativa()}`;
  },

  zerarFase() {
    this.alcancou = false;
    this.preparou = false;
    this.golCompleto = false;
    this.relogioDica = null;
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
    this.zerarFase();
    if (estado === ESTADOS.VESTIARIO) this.entrarNoVestiario();
    if (this.encerrado) return;
    if (estado === ESTADOS.TUNEL) this.locutor.parar();
    if (estado === ESTADOS.TUTORIAL) this.entrarNoTreino();
  },

  entrarNoVestiario() {
    this.encerrado = false;
    this.golsDaPessoa = 0;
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

  entrarNoTreino() {
    const obsoletaEm = [EVENTS.BALL_REACHED];
    this.falar('f1_01_intro');
    for (const id of ANTES_DA_BOLA) {
      const fala = this.falar(id, { obsoletaEm });
      if (id === 'f1_05_gol') fala.then(({ terminou }) => (this.golCompleto ||= terminou));
    }
    this.agendarDica();
  },

  aoSpawn() {
    const estado = this.jogo()?.estadoAtual();
    if (this.encerrado || estado !== this.estado || !ehFaseJogavel(estado)) return;
    const tentativa = this.tentativa();
    if (estado === ESTADOS.TUTORIAL && tentativa === 2) this.enfileirar(['f1_09_segundo_chute', 'f1_10_extras']);
    if (estado === ESTADOS.TUTORIAL && tentativa === 3) this.falar('f1_11_ultimo_chute');
    this.agendarDica();
  },

  agendarDica() {
    this.cancelarDica();
    const dicas = DICAS[this.estado];
    if (!dicas) return;
    const chave = this.chaveDaTentativa();
    this.relogioDica = this.depois(CONFIG.falas.dicaPerdidoMs, () => {
      this.relogioDica = null;
      this.darDicas(dicas, chave);
    });
  },

  async darDicas(dicas, chave) {
    for (const id of dicas) {
      if (this.chaveDaTentativa() !== chave || !this.locutor.aceitaria(CONFIG.falas.prioridades.dica)) return;
      const { terminou } = await this.falar(id, { vezes: 'tentativa', chave });
      if (!terminou) return;
    }
  },

  cancelarDica() {
    if (this.relogioDica === null) return;
    clearTimeout(this.relogioDica);
    this.relogios.delete(this.relogioDica);
    this.relogioDica = null;
  },

  aoAlcancar() {
    this.cancelarDica();
    if (!this.emEstado(ESTADOS.TUTORIAL) || this.alcancou) return;
    this.alcancou = true;
    this.falar('f1_06_preparar', { obsoletaEm: [EVENTS.KICK_READY] });
  },

  aoPreparar() {
    this.cancelarDica();
    if (!this.emEstado(ESTADOS.TUTORIAL) || this.preparou) return;
    this.preparou = true;
    const obsoletaEm = [EVENTS.KICK];
    this.falar('f1_07_mirar_chutar', { obsoletaEm });
    if (!this.golCompleto) this.falar('f1_05_gol', { obsoletaEm }).then(({ terminou }) => (this.golCompleto ||= terminou));
    this.falar('f1_08_chamador_rapido', { obsoletaEm: [EVENTS.KICK, EVENTS.KICK_CANCEL] });
  },

  aoTerminarTentativa(detalhe) {
    this.cancelarDica();
    if (this.encerrado || !ehFaseJogavel(detalhe.phase)) return;
    const id = falaDoResultado(detalhe, detalhe.phase, this.golsDaPessoa);
    if (detalhe.result === 'goal') this.golsDaPessoa += 1;
    if (id) this.falar(id, { validadeMs: CONFIG.falas.resultadoValidadeMs });
  },

  aoSairDaArea() {
    if (this.encerrado || !ehFaseJogavel(this.estado)) return;
    this.falar('seg_banda', { vezes: CONFIG.falas.bandaIntervaloMs });
  },

  aoMudarVisao({ livre }) {
    if (this.encerrado || !ehFaseJogavel(this.estado) || this.silencioDaCobranca) return;
    this.falar(livre ? 'seg_espiando' : 'seg_vendado', { validadeMs: CONFIG.falas.visaoValidadeMs });
  },
});
