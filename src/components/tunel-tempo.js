import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG, TRECHO_DA_URL } from '../debug.js';
import { ESTADOS } from '../logic/state-machine.js';
import { EASINGS } from '../logic/animador.js';
import {
  inicioDosTrechos,
  pontoDoTrecho,
  posicaoDoGrupo,
  valorNoTempo,
  eventosEntre,
  momentoDo,
  prontoEm,
  roteiroDoTrecho,
  luzesDoTrecho,
  anguloAte,
  atualizarOlhar,
  opacidadeDaPiscada,
  ambienteDoTunel,
  luzDoTunel,
  fatorDaParede,
  minutosDaPeneira,
  textoDaPonte,
  proximoMarcoDaSaida,
  trechoInicial,
} from '../logic/tunel.js';
import { posicaoCabeca } from '../head.js';
import { criarTunel } from '../visual/tunel-cenario.js';
import { criarSaida, colocarVenda } from '../visual/tunel-saida.js';
import { criarMalhaVenda } from './vestiario.js';

const T = CONFIG.tunel;
const S = T.saida;
const TOTAL = T.trechos.length;
const SAIDA = TOTAL - 1;
const ZS = inicioDosTrechos(T.trechos, T.comprimentoPadrao);
const LUZES = T.trechos.map((t) => luzesDoTrecho(t, T));
const DISTANCIA_TEXTO = 1.1;
const RAIO_ESFERA = 0.35;
const MAX_DT = 100;
const MEIO = Math.PI / 2;

const CABECA = new THREE.Vector3();
const OLHAR = new THREE.Vector3();
const ALVO = new THREE.Vector3();
const AUX = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();

function esferaNaCamera(cor, ordem) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(RAIO_ESFERA, 24, 16),
    new THREE.MeshBasicMaterial({ color: cor, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }),
  );
  m.renderOrder = ordem;
  m.frustumCulled = false;
  m.visible = false;
  return m;
}

function definirOpacidade(malha, v) {
  malha.material.opacity = v;
  malha.visible = v > 0.001;
}

// Túnel do tempo (docs/EVENTOS.md, estado 'tunel'): depois do replay, a história do esporte num túnel
// escuro em que a luz é feita de som. A pessoa fica parada; a bola com guizo é a seta e cada avanço
// é uma piscada. Tempos, textos e medidas: CONFIG.tunel. Sai com tunnel-exit, só pela operadora.
AFRAME.registerComponent('tunel-tempo', {
  init() {
    this.cena = this.el.sceneEl;
    this.cameraEl = document.querySelector('#camera');
    this.ativo = false;
    this.montado = null;
    this.animacoes = [];
    this.presos = new Set();
    this.rastros = [];
    this.el.setAttribute('visible', false);

    this.texto = this.criarTexto(0.16, 1.0, 0.3, 40);
    this.dica = this.criarTexto(-0.3, 0.8, 0.12, 34);

    const camera = this.cameraEl.object3D;
    this.piscada = esferaNaCamera('#000000', T.ordemPiscada);
    this.clarao = esferaNaCamera('#ffffff', T.ordemClarao);
    camera.add(this.piscada, this.clarao);

    this.ondas = Array.from({ length: T.ondas.quantas }, () => {
      const el = document.createElement('a-entity');
      el.setAttribute('ondas-sonoras', '');
      el.setAttribute('visible', false);
      this.cena.appendChild(el);
      return { el, ate: -Infinity };
    });

    this.bolaEl = document.createElement('a-entity');
    this.bolaEl.setAttribute('ondas-sonoras', '');
    this.bolaEl.setAttribute('visible', false);
    this.cena.appendChild(this.bolaEl);
    this.bolaEl.addEventListener('loaded', () => {
      const malha = new THREE.Mesh(
        new THREE.SphereGeometry(CONFIG.bola.raio, 24, 16),
        new THREE.MeshBasicMaterial({ color: T.bola.cor }),
      );
      this.bolaEl.setObject3D('mesh', malha);
    });

    // O anel do olhar: um trilho fraco e, por cima, o arco que enche enquanto a pessoa olha para a bola.
    const materialAnel = (opacidade) =>
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: opacidade, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    this.trilho = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.13, 48), materialAnel(0.22));
    this.anel = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.13, 48, 1, MEIO, 0.001), materialAnel(0.9));
    for (const m of [this.trilho, this.anel]) {
      m.renderOrder = CONFIG.ondas.ordem + 1;
      m.visible = false;
      this.cena.object3D.add(m);
    }
    this.progressoAnel = 0;

    this.geometriaRastro = new THREE.PlaneGeometry(T.rastro.largura, 1);
    this.geometriaRastro.translate(0, -0.5, 0);
    this.geometriaRastro.rotateX(MEIO);

    this.aoMudarEstado = (e) => {
      if (e.detail.to === ESTADOS.TUNEL) this.comecar();
      else this.encerrar();
    };
    this.aoTeclar = (e) => {
      if (!this.ativo || e.repeat || !this.podeAgir(e)) return;
      if (e.code === 'Enter' || e.code === 'ArrowRight') this.agir();
      if (!DEBUG) return;
      if (e.code === 'ArrowLeft' || e.code === 'BracketLeft') this.pularPara(this.indice - 1);
      if (e.code === 'BracketRight') this.pularPara(this.indice + 1);
      if (e.code === 'Backslash') this.pularPara(this.indice);
    };
    this.aoGatilho = (e) => {
      if (this.ativo && this.podeAgir(e)) this.agir();
    };
    this.maos = [document.querySelector('#mao-direita'), document.querySelector('#mao-esquerda')].filter(Boolean);
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.addEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) mao.addEventListener('triggerdown', this.aoGatilho);
  },

  remove() {
    this.encerrar();
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.removeEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) mao.removeEventListener('triggerdown', this.aoGatilho);
    for (const m of [this.piscada, this.clarao, this.anel, this.trilho]) {
      m.removeFromParent();
      m.geometry.dispose();
      m.material.dispose();
    }
    for (const { el } of this.ondas) el.remove();
    this.bolaEl.remove();
    this.texto.remove();
    this.dica.remove();
    this.geometriaRastro.dispose();
    if (this.montado) {
      this.el.removeObject3D('tunel');
      this.montado.tunel.dispose();
    }
  },

  criarTexto(y, largura, altura, tamanhoFonte) {
    const el = document.createElement('a-entity');
    el.setAttribute('painel-texto', {
      texto: '',
      largura,
      altura,
      tamanhoFonte,
      cor: '#ffffff',
      fundo: '#0d1b2a',
      opacidadeFundo: 0.85,
      opacidade: 0,
      sobreTudo: true,
      ordem: T.ordem,
    });
    el.object3D.position.set(0, y, -DISTANCIA_TEXTO);
    this.cameraEl.appendChild(el);
    return el;
  },

  // Texto preso à visão. Sobre o clarão branco, letra escura sem fundo.
  mostrarTexto(el, texto) {
    if (!texto) {
      el.setAttribute('painel-texto', 'opacidade', 0);
      return;
    }
    const claro = this.claraoAtivo;
    el.setAttribute('painel-texto', {
      texto,
      opacidade: 1,
      cor: claro ? '#141414' : '#ffffff',
      fundo: claro ? 'nenhum' : '#0d1b2a',
    });
  },

  // O relógio do tick do A-Frame (não é o performance.now()): todo tempo do túnel usa este.
  agora() {
    return this.cena.time;
  },

  sons() {
    return document.querySelector('#sons')?.components?.sons ?? null;
  },

  // O Enter ou gatilho que fechou o replay não pode também mexer no túnel.
  podeAgir(e) {
    return e.timeStamp > this.comecouEm + T.entradaIgnoradaMs;
  },

  montar() {
    if (this.montado) return this.montado;
    const tunel = criarTunel(CONFIG);
    const saida = criarSaida(CONFIG);
    tunel.grupo.add(saida.grupo);
    tunel.grupo.add(this.bolaEl.object3D);
    this.el.setObject3D('tunel', tunel.grupo);
    this.montado = { tunel, saida };
    return this.montado;
  },

  comecar() {
    this.encerrar();
    const { tunel } = this.montar();
    this.ativo = true;
    this.comecouEm = performance.now();
    this.inicioNaCena = this.agora();
    this.fase = 'ponte';
    this.ponteInicio = null;
    this.indice = null;
    this.tempos = new Array(TOTAL).fill(0);
    this.claraoAtivo = false;
    this.piscadaAtual = null;
    this.el.setAttribute('visible', true);

    const cena3d = this.cena.object3D;
    this.salvo = { fog: cena3d.fog, background: cena3d.background };
    cena3d.fog = new THREE.Fog(T.neblina.cor, T.neblina.perto, T.neblina.longe);
    cena3d.background = new THREE.Color(T.fundo);

    const tentativas = this.cena.systems.tentativas;
    const ficha = tentativas?.ficha().total ?? null;
    tunel.trechos[0].painel?.desenhar({ ficha });
    const minutos = minutosDaPeneira(tentativas?.registros() ?? []);

    definirOpacidade(this.piscada, 1);
    definirOpacidade(this.clarao, 0);
    this.mostrarTexto(this.texto, textoDaPonte(CONFIG, minutos));
    this.mostrarTexto(this.dica, null);
    this.sons()?.forcarAmbiente(ambienteDoTunel(0, TOTAL, CONFIG));
    if (DEBUG) console.log('[tunel] começou');
  },

  encerrar() {
    if (!this.ativo) return;
    this.ativo = false;
    this.soltarTodos();
    this.finalizarAnimacoes();
    this.sons()?.forcarAmbiente(null);
    const cena3d = this.cena.object3D;
    if (this.salvo) {
      cena3d.fog = this.salvo.fog;
      cena3d.background = this.salvo.background;
      this.salvo = null;
    }
    this.el.setAttribute('visible', false);
    definirOpacidade(this.piscada, 0);
    definirOpacidade(this.clarao, 0);
    this.mostrarTexto(this.texto, null);
    this.mostrarTexto(this.dica, null);
    this.esconderAnel();
    this.bolaEl.setAttribute('visible', false);
    for (const onda of this.ondas) {
      onda.ate = -Infinity;
      onda.el.setAttribute('visible', false);
    }
    this.limparSaida();
    this.limparRastros();
    for (const t of this.montado?.tunel.trechos ?? []) {
      for (const ef of Object.values(t.efeitos)) ef.parar?.();
    }
  },

  // Frente e origem da pessoa, fixadas quando o túnel começa (como na entrada em campo).
  fixarReferencia() {
    posicaoCabeca(this.cena, CABECA);
    const camera = this.cena.camera;
    if (camera) camera.getWorldDirection(OLHAR);
    else OLHAR.set(0, 0, -1);
    const tamanho = Math.hypot(OLHAR.x, OLHAR.z);
    this.referencia = {
      origem: { x: CABECA.x, z: CABECA.z },
      frente: tamanho > 1e-6 ? { x: OLHAR.x / tamanho, z: OLHAR.z / tamanho } : { x: 0, z: -1 },
    };
  },

  // ---------- quadro a quadro ----------

  tick(t, dtBruto) {
    if (!this.ativo) return;
    const dt = Math.min(MAX_DT, dtBruto || 16);
    this.atualizarAnimacoes(t);
    this.atualizarPiscada(t);
    this.atualizarOndas(t);
    const atual = this.trechoAtual();
    if (atual) {
      for (const ef of Object.values(atual.efeitos)) ef.tick?.(dt);
      if (atual.vitrine) atual.vitrine.conteudo.rotation.y += (T.vitrine.giro * dt) / 1000;
    }

    if (this.fase === 'ponte') {
      if (this.ponteInicio === null) this.ponteInicio = t;
      if (t - this.ponteInicio >= T.ponte.duracaoMs) this.iniciarTunel(t);
      return;
    }
    if (this.fase === 'roteiro' || this.fase === 'pronto') {
      this.rodarRoteiro(t);
      if (this.fase === 'roteiro' && t - this.chegouEm >= this.prontoT) this.entrarPronto(t);
      if (this.fase === 'pronto') this.atualizarPronto(t, dt);
      return;
    }
    if (this.fase === 'saidaAntes' || this.fase === 'saidaDepois' || this.fase === 'final') {
      this.rodarRoteiro(t);
      return;
    }
    if (this.fase === 'espera') this.atualizarEspera(t, dt);
  },

  trechoAtual() {
    return this.indice === null ? null : this.montado?.tunel.trechos[this.indice];
  },

  iniciarTunel(t) {
    this.fixarReferencia();
    this.mostrarTexto(this.texto, null);
    const inicial = trechoInicial(DEBUG ? TRECHO_DA_URL : NaN, TOTAL);
    this.irPara(inicial, t);
    this.fase = 'abrindo';
    this.piscadaAtual = {
      inicio: t - T.piscada.fecharMs - T.piscada.escuroMs,
      aoEscuro: null,
      chamou: true,
      aoFim: (tf) => this.comecarTrecho(tf),
    };
  },

  piscar(t, aoEscuro, aoFim) {
    this.fase = 'piscando';
    this.piscadaAtual = { inicio: t, aoEscuro, chamou: false, aoFim };
  },

  atualizarPiscada(t) {
    const p = this.piscadaAtual;
    if (!p) {
      if (this.fase !== 'ponte') definirOpacidade(this.piscada, 0);
      return;
    }
    const r = opacidadeDaPiscada(t - p.inicio, T.piscada);
    definirOpacidade(this.piscada, r.opacidade);
    if (r.escuro && !p.chamou) {
      p.chamou = true;
      p.aoEscuro?.(t);
    }
    if (r.fim) {
      this.piscadaAtual = null;
      p.aoFim?.(t);
    }
  },

  // ---------- trechos ----------

  // Põe o trecho i no lugar da pessoa (no meio da piscada) e acerta a luz de todo o túnel.
  irPara(i, t) {
    const { tunel, saida } = this.montado;
    const anterior = this.indice;
    if (anterior !== null) this.tempos[anterior] += t - this.chegouNoTrechoEm;
    this.chegouNoTrechoEm = t;
    this.indice = i;
    this.soltarTodos();
    this.finalizarAnimacoes();

    posicaoCabeca(this.cena, CABECA);
    this.referencia.origem = { x: CABECA.x, z: CABECA.z };
    const g = posicaoDoGrupo(this.referencia, ZS[i]);
    tunel.grupo.position.set(g.x, 0, g.z);
    tunel.grupo.rotation.set(0, g.rotY, 0);
    tunel.grupo.updateMatrixWorld(true);

    tunel.trechos.forEach((tr, j) => {
      for (const obj of tr.soQuandoAtual) obj.visible = j === i;
      for (const ef of Object.values(tr.efeitos)) ef.parar?.();
      if (j < i && tr.efeitos.placarBronze) tr.efeitos.placarBronze.iniciar();
      tr.bolasExtras.forEach((bola, k) => {
        bola.visible = j < i;
        if (bola.visible) bola.position.copy(pontoDoTrecho(j, `baseNicho${k}`, CONFIG));
      });
      this.aplicarLuzes(j, j < i ? Infinity : 0);
    });

    this.limparSaida();
    if (i === SAIDA) {
      this.bolaEl.setAttribute('visible', false);
    } else {
      this.bolaEl.object3D.position.copy(pontoDoTrecho(i, 'bola', CONFIG));
      this.bolaEl.setAttribute('visible', true);
    }
    saida.definirLuz(0);
    tunel.hemi.intensity = luzDoTunel(i, CONFIG);
    const vitrine = tunel.trechos[i].vitrine;
    if (vitrine) tunel.luzVitrine.position.copy(vitrine.posLuz);
    tunel.luzVitrine.intensity = 0;
    this.sons()?.forcarAmbiente(ambienteDoTunel(i, TOTAL, CONFIG));
    this.cena.emit(EVENTS.TUNNEL_SECTION, { index: i, id: T.trechos[i].id, from: anterior });
  },

  comecarTrecho(t) {
    this.chegouEm = t;
    this.tAnterior = -1;
    this.olhar = { acumuladoMs: 0 };
    this.mostrarTexto(this.dica, null);
    if (this.indice === SAIDA) {
      this.roteiro = S.antes;
      this.prontoT = Infinity;
      this.fase = 'saidaAntes';
      return;
    }
    this.roteiro = roteiroDoTrecho(T.trechos[this.indice], T);
    this.prontoT = prontoEm(this.roteiro);
    this.fase = 'roteiro';
  },

  rodarRoteiro(t) {
    const tt = t - this.chegouEm;
    for (const e of eventosEntre(this.roteiro, this.tAnterior, tt)) this.executar(e, t, false);
    this.tAnterior = tt;
    if (this.indice !== SAIDA) this.aplicarLuzes(this.indice, tt);
  },

  // Pula o roteiro até o momento "ate": executa o que muda o estado, sem tocar sons nem ondas.
  pularRoteiro(t, ate) {
    for (const e of eventosEntre(this.roteiro, this.tAnterior, ate)) this.executar(e, t, true);
    this.finalizarAnimacoes();
    this.chegouEm = t - ate;
    this.tAnterior = ate;
    if (this.indice !== SAIDA) this.aplicarLuzes(this.indice, ate);
  },

  aplicarLuzes(j, tt) {
    const { tunel } = this.montado;
    const tr = tunel.trechos[j];
    const l = LUZES[j];
    const mult = valorNoTempo(l.tunel, tt);
    tr.definirLuzParede(fatorDaParede(T.trechos[j].nivel, mult));
    tr.definirLuzPainel(valorNoTempo(l.painel, tt));
    tr.definirLuzVitrine(valorNoTempo(l.vitrine, tt));
    for (const [nome, quadros] of Object.entries(l.extras)) tr.definirExtra(nome, valorNoTempo(quadros, tt));
    tr.definirExtra('portal', j <= this.indice ? 0.5 * mult : 0);
    if (j === this.indice) {
      tunel.hemi.intensity = luzDoTunel(j, CONFIG) * mult;
      tunel.luzVitrine.intensity = (tr.vitrine?.luz ?? 0) * T.vitrine.luz;
    }
  },

  entrarPronto(t) {
    this.fase = 'pronto';
    this.prontoDesde = t;
    this.olhar = { acumuladoMs: 0 };
    this.soltar(this.guizo);
    this.guizo = this.prender('guizoParado', this.bolaEl.object3D);
  },

  atualizarPronto(t, dt) {
    this.bolaEl.object3D.getWorldPosition(ALVO);
    const angulo = this.anguloDoOlhar(ALVO);
    this.olhar = atualizarOlhar(this.olhar, angulo, dt, T.olhar);
    this.desenharAnel(ALVO, this.olhar.progresso);
    if (t - this.prontoDesde > T.olhar.dicaAposMs) this.mostrarTexto(this.dica, T.olhar.dica);
    if (this.olhar.disparou) this.avancar(t);
  },

  anguloDoOlhar(alvo) {
    posicaoCabeca(this.cena, CABECA);
    const camera = this.cena.camera;
    if (!camera) return 180;
    camera.getWorldDirection(OLHAR);
    return anguloAte(OLHAR, CABECA, alvo);
  },

  desenharAnel(pos, progresso) {
    this.cameraEl.object3D.getWorldQuaternion(ROTACAO);
    for (const m of [this.trilho, this.anel]) {
      m.visible = true;
      m.position.copy(pos);
      m.quaternion.copy(ROTACAO);
    }
    const voltouAZero = progresso === 0 && this.progressoAnel !== 0;
    if (Math.abs(progresso - this.progressoAnel) < 0.02 && !voltouAZero) return;
    this.progressoAnel = progresso;
    this.anel.geometry.dispose();
    this.anel.geometry = new THREE.RingGeometry(0.11, 0.13, 48, 1, MEIO, Math.max(0.001, progresso * Math.PI * 2));
  },

  esconderAnel() {
    this.trilho.visible = false;
    this.anel.visible = false;
  },

  // A bola rola até o próximo trecho deixando o rastro de luz; quando para, a piscada leva a pessoa até lá.
  avancar(t) {
    if (this.fase !== 'pronto' || this.indice >= SAIDA) return;
    const i = this.indice;
    this.fase = 'rolando';
    this.esconderAnel();
    this.mostrarTexto(this.dica, null);
    this.soltar(this.guizo);
    this.guizo = this.prender('guizoRolando', this.bolaEl.object3D);
    const bola = this.bolaEl.object3D;
    const de = bola.position.clone();
    const para = new THREE.Vector3().copy(pontoDoTrecho(i + 1, 'bola', CONFIG));
    const rastro = this.criarRastro(de, para, this.montado.tunel.trechos[i].cor);
    this.animar(t, T.bola.rolarMs, 'suave', (f) => {
      bola.position.lerpVectors(de, para, f);
      rastro.scale.z = Math.max(0.001, de.distanceTo(para) * f);
    }, (tf) => {
      this.soltar(this.guizo);
      this.guizo = null;
      if (this.fase !== 'rolando') return;
      this.piscar(tf ?? this.agora(), (te) => this.irPara(i + 1, te), (tf2) => this.comecarTrecho(tf2));
    });
  },

  criarRastro(de, para, cor) {
    const material = new THREE.MeshBasicMaterial({
      color: cor,
      transparent: true,
      opacity: T.rastro.opacidade,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(this.geometriaRastro, material);
    m.position.set(de.x, 0.006, de.z);
    m.rotation.y = Math.atan2(-(para.x - de.x), -(para.z - de.z));
    m.scale.z = 0.001;
    this.montado.tunel.grupo.add(m);
    this.rastros.push(m);
    return m;
  },

  limparRastros() {
    for (const m of this.rastros) {
      m.removeFromParent();
      m.material.dispose();
    }
    this.rastros = [];
  },

  // Debug e operadora: vai direto para um trecho, com uma piscada.
  pularPara(i) {
    if (!this.montado || this.fase === 'piscando') return;
    const destino = Math.min(SAIDA, Math.max(0, i));
    const t = this.agora();
    if (this.fase === 'ponte') this.fixarReferencia();
    this.mostrarTexto(this.texto, null);
    this.esconderAnel();
    this.claraoAtivo = false;
    definirOpacidade(this.clarao, 0);
    if (destino <= (this.indice ?? 0)) this.limparRastros();
    this.piscar(t, (te) => this.irPara(destino, te), (tf) => this.comecarTrecho(tf));
  },

  // Enter, → ou gatilho: o que a operadora quer agora depende da fase.
  agir() {
    const t = this.agora();
    switch (this.fase) {
      case 'ponte':
        this.iniciarTunel(t);
        break;
      case 'roteiro':
        this.pularRoteiro(t, this.prontoT);
        this.entrarPronto(t);
        break;
      case 'pronto':
        this.olhar = { ...this.olhar, disparou: true };
        this.avancar(t);
        break;
      case 'saidaAntes':
      case 'espera':
      case 'saidaDepois':
        this.pularNaSaida(t);
        break;
      case 'final':
        this.sair(t);
        break;
      default:
    }
  },

  pularNaSaida(t) {
    const fase = this.claraoAtivo ? 'clarao' : this.fase;
    const marco = proximoMarcoDaSaida(fase);
    if (marco === 'espera') this.pularRoteiro(t, momentoDo(S.antes, 'venda'));
    else if (marco === 'saidaDepois') this.voar(t);
    else if (marco === 'clarao') this.pularRoteiro(t, momentoDo(S.depois, 'clarao') - 1);
    else if (marco === 'final') this.pularRoteiro(t, momentoDo(S.depois, 'final'));
  },

  sair(t) {
    if (this.indice !== null) this.tempos[this.indice] += t - this.chegouNoTrechoEm;
    const detalhe = {
      durationMs: Math.round(t - this.inicioNaCena),
      sectionTimesMs: this.tempos.map((v) => Math.round(v)),
    };
    if (DEBUG) console.table(T.trechos.map((tr, i) => ({ trecho: tr.id, ms: detalhe.sectionTimesMs[i] })));
    this.cena.emit(EVENTS.TUNNEL_EXIT, detalhe);
  },

  // ---------- eventos do roteiro ----------

  ponto(onde) {
    const p = pontoDoTrecho(this.indice, onde, CONFIG);
    return p ? new THREE.Vector3(p.x, p.y, p.z) : null;
  },

  noMundo(local) {
    return local ? this.montado.tunel.grupo.localToWorld(local.clone()) : null;
  },

  executar(e, t, pulando) {
    const trecho = T.trechos[this.indice];
    const tr = this.trechoAtual();
    const sons = this.sons();
    const cor = trecho.cor ?? '#ffd21f';
    const ondaNoLugar = (onde, escala = 1, opacidade = 1) => {
      const pos = this.noMundo(this.ponto(onde));
      if (pos) this.ondaEm(pos, t, escala, cor, opacidade);
    };

    switch (e.tipo) {
      case 'toque': {
        if (pulando) break;
        const pos = this.noMundo(this.ponto(e.onde));
        sons?.tocarEm(e.som ?? trecho.som, pos, { volume: e.volume ?? 1, filtro: e.filtro ?? null });
        ondaNoLugar(e.onde, e.escalaOnda ?? 1, e.opacidadeOnda ?? 1);
        break;
      }
      case 'som':
        if (!pulando) sons?.tocarEm(e.som ?? trecho.som, this.noMundo(this.ponto(e.onde)), { volume: e.volume ?? 1, filtro: e.filtro ?? null });
        break;
      case 'onda':
        if (!pulando) ondaNoLugar(e.onde, e.escala ?? 1);
        break;
      case 'narracao':
        if (!pulando && trecho.narracao) sons?.tocar(trecho.narracao);
        break;
      case 'efeito':
        this.executarEfeito(tr, e);
        break;
      case 'ambiente': {
        const base = ambienteDoTunel(this.indice, TOTAL, CONFIG);
        sons?.forcarAmbiente(e.volume == null ? base : { volume: e.volume, filtro: e.filtro === undefined ? base.filtro : e.filtro });
        break;
      }
      case 'bola':
        this.executarBola(e, t, pulando);
        break;
      case 'bolaExtra':
        this.executarBolaExtra(tr, e, t, pulando);
        break;
      case 'luzCampo':
        if (pulando) this.montado.saida.definirLuz(1);
        else this.animar(t, e.ms, 'suave', (f) => this.montado.saida.definirLuz(f));
        break;
      case 'texto':
        this.mostrarTexto(this.texto, e.chave ? S.textos[e.chave] : null);
        break;
      case 'venda':
        this.entrarEspera(t);
        break;
      case 'clarao':
        this.claraoAtivo = true;
        this.mostrarTexto(this.texto, null);
        if (pulando) definirOpacidade(this.clarao, 1);
        else this.animar(t, e.ms, 'entrada', (f) => definirOpacidade(this.clarao, f));
        break;
      case 'final':
        this.fase = 'final';
        break;
      default:
    }
  },

  executarEfeito(tr, e) {
    const efeito = tr?.efeitos[e.efeito];
    if (!efeito) return;
    const ligar = e.acao === 'iniciar';
    if (ligar) efeito.iniciar?.();
    else efeito.parar?.();
    if (e.efeito === 'lata') this.bolaEl.setAttribute('visible', !ligar);
    if (e.efeito === 'chuva') {
      this.soltar(this.somChuva);
      this.somChuva = ligar ? this.prender('chuva', efeito.objeto) : null;
    }
  },

  // A bola guia nos trechos; na saída, a bola do jogo dos atletas.
  executarBola(e, t, pulando) {
    const naSaida = this.indice === SAIDA;
    const bola = naSaida ? this.montado.saida.bola : this.bolaEl.object3D;
    if (e.acao === 'aparecer') {
      bola.position.copy(this.ponto(e.em));
      bola.visible = true;
      return;
    }
    const para = this.ponto(e.ate);
    if (!para) return;
    if (!pulando && e.som) this.sons()?.tocarEm(e.som, bola.getWorldPosition(AUX).clone(), { volume: e.volume ?? 1 });
    if (pulando) {
      bola.position.copy(para);
      return;
    }
    const de = bola.position.clone();
    this.soltar(this.guizo);
    this.guizo = this.prender('guizoRolando', bola);
    this.animar(t, e.ms, e.acao === 'chutar' ? 'saida' : 'suave', (f) => bola.position.lerpVectors(de, para, f), () => {
      this.soltar(this.guizo);
      this.guizo = null;
    });
  },

  executarBolaExtra(tr, e, t, pulando) {
    const bola = tr?.bolasExtras[e.indice];
    if (!bola) return;
    const de = this.ponto(e.de);
    const para = this.ponto(e.ate);
    bola.visible = true;
    if (pulando) {
      bola.position.copy(para);
      return;
    }
    bola.position.copy(de);
    const som = this.prender('guizoRolando', bola);
    this.animar(t, e.ms, 'saida', (f) => bola.position.lerpVectors(de, para, f), (tf) => {
      this.soltar(som);
      const pos = this.noMundo(this.ponto(`nicho${e.indice}`));
      if (pos && tf !== null) this.ondaEm(pos, tf, 1, '#ffd21f', 1);
    });
  },

  // ---------- a venda devolvida ----------

  entrarEspera(t) {
    this.fase = 'espera';
    this.esperaDesde = t;
    this.olhar = { acumuladoMs: 0 };
    posicaoCabeca(this.cena, CABECA);
    const camera = this.cena.camera;
    if (camera) camera.getWorldDirection(OLHAR);
    else OLHAR.set(0, 0, -1);
    OLHAR.y = 0;
    if (OLHAR.lengthSq() < 1e-6) OLHAR.set(0, 0, -1);
    OLHAR.normalize();
    const v = S.venda;
    this.venda = criarMalhaVenda(CONFIG.vestiario.cores.venda);
    this.venda.scale.setScalar(v.escala);
    this.venda.position.copy(CABECA).addScaledVector(OLHAR, v.distancia);
    this.venda.position.y += v.altura;
    this.venda.rotation.y = Math.atan2(OLHAR.x, OLHAR.z) + Math.PI;
    this.cena.object3D.add(this.venda);
    this.mostrarTexto(this.texto, v.texto);
  },

  atualizarEspera(t, dt) {
    this.venda.rotation.y += (0.8 * dt) / 1000;
    this.venda.getWorldPosition(ALVO);
    this.olhar = atualizarOlhar(this.olhar, this.anguloDoOlhar(ALVO), dt, T.olhar);
    if (this.olhar.disparou || t - this.esperaDesde >= S.venda.esperaMaxMs) this.voar(t);
  },

  // A venda volta para o camisa 9, o único da fila ainda sem venda: o lugar "VOCÊ" do vestiário.
  voar(t) {
    if (this.fase !== 'espera') return;
    this.fase = 'voo';
    this.mostrarTexto(this.texto, null);
    const recebe = S.atletas.find((a) => a.recebeVenda);
    const atleta = this.montado.saida.atletas.get(recebe.numero);
    const venda = this.venda;
    const de = venda.position.clone();
    const para = atleta.cabeca.getWorldPosition(new THREE.Vector3());
    const giroDe = venda.rotation.y;
    const giroPara = this.montado.tunel.grupo.rotation.y;
    const escalaDe = venda.scale.x;
    this.animar(t, S.venda.vooMs, 'suave', (f) => {
      venda.position.lerpVectors(de, para, f);
      venda.position.y += S.venda.arco * Math.sin(Math.PI * f);
      venda.rotation.y = giroDe + (giroPara - giroDe) * f;
      venda.scale.setScalar(escalaDe + (1.35 - escalaDe) * f);
    }, (tf) => {
      if (this.fase !== 'voo') return;
      colocarVenda(atleta.cabeca, venda);
      this.vendaEntregue = venda;
      this.venda = null;
      this.chegouEm = tf ?? this.agora();
      this.tAnterior = -1;
      this.roteiro = S.depois;
      this.fase = 'saidaDepois';
    });
  },

  limparSaida() {
    if (this.venda) {
      this.venda.removeFromParent();
      this.venda = null;
    }
    if (this.vendaEntregue) {
      this.vendaEntregue.removeFromParent();
      this.vendaEntregue = null;
    }
    if (this.montado) this.montado.saida.bola.visible = false;
    this.claraoAtivo = false;
  },

  // ---------- sons, ondas e animações ----------

  prender(nome, objeto3D) {
    const a = this.sons()?.tocarPreso(nome, objeto3D) ?? null;
    if (a) this.presos.add(a);
    return a;
  },

  soltar(a) {
    if (!a) return;
    this.sons()?.pararPreso(a);
    this.presos.delete(a);
  },

  soltarTodos() {
    for (const a of [...this.presos]) this.soltar(a);
    this.guizo = null;
    this.somChuva = null;
  },

  ondaEm(pos, t, escala, cor, opacidade) {
    const livre = this.ondas.reduce((a, b) => (b.ate < a.ate ? b : a));
    livre.el.setAttribute('ondas-sonoras', { escala, cor, opacidade });
    livre.el.object3D.position.copy(pos);
    livre.el.setAttribute('visible', true);
    livre.ate = t + T.ondas.duracaoMs;
  },

  atualizarOndas(t) {
    for (const onda of this.ondas) {
      if (onda.ate < t && onda.el.object3D.visible) onda.el.setAttribute('visible', false);
    }
  },

  animar(t, ms, easing, aoAtualizar, aoFim = null) {
    this.animacoes.push({ inicio: t, ms: Math.max(1, ms), easing: EASINGS[easing] ?? EASINGS.linear, aoAtualizar, aoFim });
  },

  atualizarAnimacoes(t) {
    if (this.animacoes.length === 0) return;
    const terminadas = [];
    this.animacoes = this.animacoes.filter((a) => {
      const f = Math.min(1, Math.max(0, (t - a.inicio) / a.ms));
      a.aoAtualizar(a.easing(f));
      if (f < 1) return true;
      terminadas.push(a);
      return false;
    });
    for (const a of terminadas) a.aoFim?.(t);
  },

  // Leva toda animação ao fim de uma vez (pular, trocar de trecho, sair).
  finalizarAnimacoes() {
    const todas = this.animacoes;
    this.animacoes = [];
    for (const a of todas) {
      a.aoAtualizar(1);
      a.aoFim?.(null);
    }
  },

  estadoDebug() {
    if (!this.ativo) return null;
    const trecho = this.indice === null ? '-' : `${this.indice} ${T.trechos[this.indice].id}`;
    const tempo = this.chegouEm ? ((this.agora() - this.chegouEm) / 1000).toFixed(1) : '0.0';
    const olhar = Math.round((this.olhar?.progresso ?? 0) * 100);
    return `tunel: ${trecho} · ${this.fase} · ${tempo} s · olhar ${olhar}%`;
  },
});
