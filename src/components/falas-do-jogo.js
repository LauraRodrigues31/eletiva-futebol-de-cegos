import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG } from '../debug.js';
import { ESTADOS, ehFaseJogavel } from '../logic/state-machine.js';
import { prazoDoChute } from '../logic/fases.js';
import {
  falaDoResultado,
  falaDoPlacar,
  golsDasTentativas,
  contagemDoPrazo,
  falaNoSilencioDaCobranca,
} from '../logic/falas.js';

const GESTOS = ['pointerdown', 'keydown', 'touchstart'];
const INTRODUCAO_DO_VESTIARIO = ['vest_01_seguranca', 'vest_02_boas_vindas', 'vest_03_controles'];
const INTRODUCAO_DO_TREINO = ['f1_01_campo', 'f1_04_chamador', 'f1_07_ajudas'];
const ANTES_DA_BOLA = ['f1_08_andar', 'f1_09_bussola'];
const TELAS_DE_FIM = [ESTADOS.FIM_TUTORIAL, ESTADOS.FIM_FASE2];
// Sem botão entre as fases: a tela de fim segue sozinha quando a última fala termina.
const FIM_DA_FASE = {
  [ESTADOS.TUTORIAL]: { placar: 'fim1', proxima: ['fim1_fase2'], tela: ESTADOS.FIM_TUTORIAL },
  [ESTADOS.FASE2]: { placar: 'fim2', proxima: ['fim2_fase3'], tela: ESTADOS.FIM_FASE2 },
};
const PROXIMA_BOLA = {
  [ESTADOS.FASE2]: { 2: ['f2_03_ultima_bola'] },
};
const PENALTIS = ['f3_01_intro', 'f3_02_segundo_penalti', 'f3_03_ultimo_penalti'];
const DICAS = {
  [ESTADOS.TUTORIAL]: ['dica_f1_perdido'],
  [ESTADOS.FASE2]: ['dica_f2_perdido'],
};
const FASES_COM_CONTAGEM = [ESTADOS.FASE2, ESTADOS.FASE3];
const CONTAGEM = ['cont_5', 'cont_4', 'cont_3', 'cont_2', 'cont_1'];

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
    this.ouvir(this.cena, EVENTS.BALL_LEFT, () => this.aoAfastar());
    this.ouvir(this.cena, EVENTS.PHASE_END, (e) => this.aoTerminarFase(e.detail));
    this.ouvir(document.querySelector('#bola'), 'cobranca-preparada', () => this.aoPrepararCobranca());
    this.ouvir(document.querySelector('#cobranca'), 'cobranca-comecou', () => (this.silencioDaCobranca = true));
    this.ouvir(this.cena, EVENTS.KICK_READY, () => this.aoPreparar());
    this.ouvir(this.cena, EVENTS.ATTEMPT_END, (e) => this.aoTerminarTentativa(e.detail));
    this.ouvir(this.cena, EVENTS.AREA_EXIT, () => this.aoSairDaArea());
    this.ouvir(this.cena, EVENTS.TUNNEL_EXIT, () => this.locutor.novaPessoa());
    this.ouvir(this.cena, EVENTS.SLICE_END, () => this.encerrar());
  },

  remove() {
    if (this.aoDesbloquear) for (const g of GESTOS) window.removeEventListener(g, this.aoDesbloquear);
    for (const [alvo, evento, f] of this.ouvintes) alvo.removeEventListener(evento, f);
    this.limparRelogios();
    this.segurarChute(false);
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

  esperar(ms) {
    return new Promise((resolver) => this.depois(ms, resolver));
  },

  limparRelogios() {
    for (const id of this.relogios) clearTimeout(id);
    this.relogios.clear();
  },

  falar(id, opcoes) {
    const calado = this.encerrado || (this.silencioDaCobranca && !falaNoSilencioDaCobranca(id));
    if (calado) return Promise.resolve({ id, terminou: false });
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
    return `${this.jogo()?.estadoAtual()}#${this.tentativa()}`;
  },

  zerarFase() {
    this.alcancou = false;
    this.preparou = false;
    this.introducaoTerminou = false;
    this.fimDaIntroducao = Promise.resolve();
    this.relogioDica = null;
    this.contados = [];
    this.silencioDaCobranca = false;
  },

  bola() {
    return document.querySelector('#bola')?.components?.ball ?? null;
  },

  segurarChute(segurar) {
    const kicker = document.querySelector('#rig')?.components?.kicker;
    if (kicker) kicker.preparoLiberado = !segurar;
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
    this.segurarChute(false);
    this.locutor.parar();
  },

  aoMudarEstado(estado) {
    const anterior = this.estado;
    this.estado = estado;
    if (TELAS_DE_FIM.includes(anterior)) this.locutor.parar({ fadeMs: CONFIG.falas.pararNoContinuarMs });
    this.limparRelogios();
    this.zerarFase();
    this.segurarChute(false);
    if (estado === ESTADOS.VESTIARIO) this.entrarNoVestiario();
    if (this.encerrado) return;
    if (estado === ESTADOS.TUNEL) this.locutor.parar();
    if (estado === ESTADOS.TUTORIAL) this.entrarNoTreino();
    if (estado === ESTADOS.FASE2) this.entrarNaFase2();
    if (estado === ESTADOS.RESULTADO) this.entrarNoResultado();
  },

  entrarNoVestiario() {
    this.encerrado = false;
    this.golsDaPessoa = 0;
    this.vendaPegando = false;
    if (this.desbloqueado) this.agendarIntroducao();
  },

  agendarIntroducao() {
    this.depois(CONFIG.falas.esperaInicialMs, () => this.introducaoDoVestiario());
  },

  introducaoDoVestiario() {
    if (!this.emEstado(ESTADOS.VESTIARIO) || this.vendaPegando) return;
    this.enfileirar(INTRODUCAO_DO_VESTIARIO, { vezes: 'pessoa' });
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
    this.segurarChute(CONFIG.falas.treinoSegurarChute && !DEBUG);
    this.fimDaIntroducao = this.introducaoDoTreino().then(() => {
      if (!this.emEstado(ESTADOS.TUTORIAL)) return;
      this.introducaoTerminou = true;
      this.segurarChute(false);
      if (!this.alcancou) this.agendarDica();
    });
  },

  // O apito que abre a fase toca junto com a entrada no treino; a primeira fala ("Ouviu o apito?")
  // espera ele soar.
  async introducaoDoTreino() {
    await this.esperar(CONFIG.falas.depoisDoApitoMs);
    if (!this.emEstado(ESTADOS.TUTORIAL)) return;
    const introducao = this.enfileirar(INTRODUCAO_DO_TREINO);
    if (!this.alcancou) for (const id of ANTES_DA_BOLA) this.falar(id, { obsoletaEm: [EVENTS.BALL_REACHED] });
    await introducao;
  },

  aoSpawn() {
    const estado = this.jogo()?.estadoAtual();
    if (this.encerrado || estado !== this.estado || !ehFaseJogavel(estado)) return;
    this.contados = [];
    const falas = PROXIMA_BOLA[estado]?.[this.tentativa()];
    if (falas) this.enfileirar(falas);
    this.agendarDica();
  },

  agendarDica() {
    this.cancelarDica();
    const dicas = DICAS[this.estado];
    if (!dicas) return;
    if (this.estado === ESTADOS.TUTORIAL && !this.introducaoTerminou) return;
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
    this.fimDaIntroducao.then(() => {
      if (!this.emEstado(ESTADOS.TUTORIAL) || this.preparou) return;
      this.falar('f1_10_chutar', { obsoletaEm: [EVENTS.KICK] });
    });
  },

  aoPreparar() {
    this.cancelarDica();
    if (!this.emEstado(ESTADOS.TUTORIAL) || this.preparou) return;
    this.preparou = true;
  },

  aoTerminarTentativa(detalhe) {
    this.cancelarDica();
    this.silencioDaCobranca = false;
    if (this.encerrado || !ehFaseJogavel(detalhe.phase)) return;
    const id = falaDoResultado(detalhe, detalhe.phase, this.golsDaPessoa);
    if (detalhe.result === 'goal') this.golsDaPessoa += 1;
    if (id) this.falar(id, { validadeMs: CONFIG.falas.resultadoValidadeMs });
  },

  aoSairDaArea() {
    if (this.encerrado || !ehFaseJogavel(this.estado)) return;
    this.falar('seg_banda', { vezes: CONFIG.falas.bandaIntervaloMs });
  },

  entrarNaFase2() {
    this.falar('f2_01_intro');
    this.agendarDica();
  },

  aoTerminarFase({ phase, attempts }) {
    const fim = FIM_DA_FASE[phase];
    if (this.encerrado || !fim) return;
    const placar = falaDoPlacar(fim.placar, golsDasTentativas(attempts), CONFIG);
    this.enfileirar([placar, ...fim.proxima]).then(() =>
      this.seguirDepoisDaFala(fim.tela, fim.proxima, () => this.cena.emit(EVENTS.CONTINUE)),
    );
  },

  // Sem botão: quando a última fala da tela termina, espera um pouco e segue. Se a explicação não
  // tocou (arquivo que não carregou), o texto voltou para a tela: espera o tempo de lê-lo.
  // Com as falas desligadas, quem segue é a própria tela (tela-final e ficha-peneira).
  seguirDepoisDaFala(estado, ids, seguir) {
    if (!this.emEstado(estado)) return;
    const falou = ids.every((id) => this.locutor.textoSubstituido(id));
    const { avancoDepoisDaFalaMs, avancoSemFalaMs } = CONFIG.falas;
    this.depois(falou ? avancoDepoisDaFalaMs : avancoSemFalaMs, () => {
      if (this.emEstado(estado)) seguir();
    });
  },

  aoAfastar() {
    if (!this.emEstado(ESTADOS.FASE2) || this.bola()?.prazoRestante == null) return;
    this.falar('f2_02_volte', { validadeMs: CONFIG.falas.volteValidadeMs, vezes: 'tentativa', chave: this.chaveDaTentativa() });
  },

  tick() {
    if (this.encerrado || !FASES_COM_CONTAGEM.includes(this.estado)) return;
    const restante = this.bola()?.prazoRestante ?? null;
    if (restante === null) {
      this.contados = [];
      return;
    }
    const prazo = prazoDoChute(this.estado, CONFIG);
    const { fala, falados } = contagemDoPrazo(restante, prazo, this.contados);
    this.contados = falados;
    if (!fala) return;
    const noApito = this.estado === ESTADOS.FASE3 && fala === `cont_${Math.floor(prazo / 1000)}`;
    const atraso = noApito ? CONFIG.falas.contagemAtrasoNoApitoMs : 0;
    if (atraso > 0) this.depois(atraso, () => this.contar(fala));
    else this.contar(fala);
  },

  // Cada número gravado dura um pouco mais de 1 s, com respiro no começo e no fim: o número novo
  // corta o anterior (já no respiro final), para cada um cair no seu segundo.
  contar(fala) {
    if (this.bola()?.prazoRestante == null) return;
    this.locutor.descartar(CONTAGEM.filter((id) => id !== fala), { fadeMs: CONFIG.falas.contagemCorteMs });
    this.falar(fala, {
      interrompe: true,
      validadeMs: CONFIG.falas.contagemValidadeMs,
      obsoletaEm: [EVENTS.KICK, EVENTS.KICK_CANCEL, EVENTS.MISS, EVENTS.STATE_CHANGE],
    });
  },

  aoPrepararCobranca() {
    if (this.encerrado || this.jogo()?.estadoAtual() !== ESTADOS.FASE3) return;
    this.silencioDaCobranca = false;
    const id = PENALTIS[this.tentativa() - 1];
    if (id) this.falar(id, { vezes: 'tentativa', chave: this.chaveDaTentativa() });
  },

  entrarNoResultado() {
    const gols = this.cena.systems.tentativas?.ficha().total.goals ?? 0;
    this.enfileirar([falaDoPlacar('ficha', gols, CONFIG), 'ficha_01_mensagem']).then(() =>
      this.seguirDepoisDaFala(ESTADOS.RESULTADO, ['ficha_01_mensagem'], () =>
        document.querySelector('#ficha')?.components['ficha-peneira']?.continuar(),
      ),
    );
  },
});
