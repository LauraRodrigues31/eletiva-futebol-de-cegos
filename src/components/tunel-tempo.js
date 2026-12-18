import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG, TRECHO_DA_URL, ACESA_DA_URL, OLHAR_DA_URL } from '../debug.js';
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
  luzesDoTrecho,
  anguloAte,
  atualizarOlhar,
  opacidadeDaPiscada,
  ambienteDoTunel,
  minutosDaPeneira,
  textoDaPonte,
  textoDoTrecho,
  linhasDaFicha,
  proximoMarcoDaSaida,
  trechoInicial,
  raioNaEsfera,
  raioNaCaixa,
  pertoDaBoca,
  atualizarQuietude,
  detectarSacudida,
  seguirAngulo,
  escalaDeLeitura,
  sonsDoTrecho,
  instanteNaFala,
  momentosDaFala,
  duracaoDaFala,
} from '../logic/tunel.js';
import { posicaoCabeca, noOculos } from '../head.js';
import { criarTunel } from '../visual/tunel-memorias.js';
import { criarSaida, colocarVenda } from '../visual/tunel-saida.js';
import { texturaCartao } from '../visual/tunel-texturas.js';
import { RAIO_PADRAO } from '../visual/apontadores.js';
import { criarMalhaVenda } from './vestiario.js';
import { MesaDoTunel } from '../audio/mesa-tunel.js';
import { Narrador } from '../audio/narrador.js';

const T = CONFIG.tunel;
const S = T.saida;
const TOTAL = T.trechos.length;
const SAIDA = TOTAL - 1;
const ZS = inicioDosTrechos(T.trechos, T);
const LUZES = T.trechos.map((t) => luzesDoTrecho(t));
const RAIO_ESFERA = 0.35;
const MAX_DT = 100;
const MEIO = Math.PI / 2;
const ALCANCE_RAIO = 12;

const CABECA = new THREE.Vector3();
const OLHAR = new THREE.Vector3();
const ALVO = new THREE.Vector3();
const AUX = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();
const ORIGEM = new THREE.Vector3();
const DIRECAO = new THREE.Vector3();
const LOCAL_O = new THREE.Vector3();
const LOCAL_D = new THREE.Vector3();
const INVERSA = new THREE.Matrix4();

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

// Túnel do tempo (docs/EVENTOS.md, estado 'tunel'): depois do replay, a história do esporte num
// túnel escuro em que só aparece o que faz barulho. Cada memória começa com um som de lado, abre
// um espaço em volta da pessoa e espera que ela aja (sacudir, olhar, pedir silêncio, iluminar).
// A pessoa fica parada: chuta a bola guia (ou olha para ela) e a piscada a leva até a próxima.
// Tempos, textos e medidas: CONFIG.tunel. Sai com tunnel-exit, só pela operadora, no quadro final.
AFRAME.registerComponent('tunel-tempo', {
  init() {
    this.cena = this.el.sceneEl;
    this.cameraEl = document.querySelector('#camera');
    this.ativo = false;
    this.montado = null;
    this.animacoes = [];
    this.agendados = [];
    this.rastros = [];
    this.somDaMemoria = new Map();
    this.segurado = null;
    this.olhares = new Map();
    this.maos = [
      { el: document.querySelector('#mao-direita'), lado: 'right' },
      { el: document.querySelector('#mao-esquerda'), lado: 'left' },
    ].filter((m) => m.el);
    for (const m of this.maos) {
      m.raio = { ...RAIO_PADRAO[m.lado] };
      m.pos = new THREE.Vector3();
      m.antes = null;
      m.velocidade = 0;
      m.ultimaSacudida = -Infinity;
    }
    this.el.setAttribute('visible', false);

    this.quadro = document.createElement('a-entity');
    this.cena.appendChild(this.quadro);
    this.texto = this.criarTexto(0.12, 1.3, 0.36, 40);
    this.legenda = this.criarTexto(T.legenda.altura, T.legenda.largura, T.legenda.alturaPainel, T.legenda.fonte);
    this.dica = this.criarTexto(T.legenda.dicaAltura, 1.5, 0.14, 46);
    // O título de cada memória (ano grande, lugar embaixo): aparece na chegada e some.
    const ti = T.titulo;
    this.tituloAno = this.criarTexto(ti.alturaAno, ti.largura, ti.painelAno, ti.fonteAno);
    this.tituloLugar = this.criarTexto(ti.alturaLugar, ti.largura, ti.painelLugar, ti.fonteLugar);
    this.yawQuadro = 0;

    const camera = this.cameraEl.object3D;
    this.piscada = esferaNaCamera('#000000', T.ordemPiscada);
    this.clarao = esferaNaCamera('#ffffff', T.ordemClarao);
    camera.add(this.piscada, this.clarao);

    this.mira = new THREE.Mesh(
      new THREE.RingGeometry(0.006, 0.01, 24),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthTest: false }),
    );
    this.mira.position.z = -0.6;
    this.mira.renderOrder = T.ordem;
    this.mira.visible = false;
    camera.add(this.mira);

    for (const m of this.maos) {
      const geometria = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]);
      m.linha = new THREE.Line(geometria, new THREE.LineBasicMaterial({ color: '#9fb4c0', transparent: true, opacity: 0.5 }));
      m.linha.visible = false;
      m.linha.frustumCulled = false;
      m.el.object3D.add(m.linha);
      m.aoModelo = (e) => {
        if (e.detail?.rayOrigin) m.raio = e.detail.rayOrigin;
      };
      m.el.addEventListener('controllermodelready', m.aoModelo);
    }

    this.bolaEl = document.createElement('a-entity');
    this.bolaEl.setAttribute('ondas-sonoras', '');
    this.bolaEl.setAttribute('visible', false);
    this.cena.appendChild(this.bolaEl);
    this.bolaEl.addEventListener('loaded', () => {
      const malha = new THREE.Mesh(new THREE.SphereGeometry(CONFIG.bola.raio, 24, 16), new THREE.MeshBasicMaterial({ color: T.bola.cor }));
      this.bolaEl.setObject3D('mesh', malha);
    });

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
      if (e.code === 'KeyS') this.pediuSilencio = true;
      if (!DEBUG) return;
      if (e.code === 'ArrowLeft' || e.code === 'BracketLeft') this.pularPara(this.indice - 1);
      if (e.code === 'BracketRight') this.pularPara(this.indice + 1);
      if (e.code === 'Backslash') this.pularPara(this.indice);
    };
    this.aoMouse = (e) => {
      if (!this.ativo || e.button !== 0 || noOculos(this.cena) || !this.podeAgir(e)) return;
      this.acionar(null, 'clique');
    };
    this.aoSoltarMouse = (e) => {
      if (e.type === 'blur' || e.button === 0) this.soltarDaMao(null, 'clique');
    };
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.addEventListener('keydown', this.aoTeclar);
    window.addEventListener('mousedown', this.aoMouse);
    window.addEventListener('mouseup', this.aoSoltarMouse);
    window.addEventListener('blur', this.aoSoltarMouse);
    for (const m of this.maos) {
      m.aoGatilho = (e) => {
        if (this.ativo && this.podeAgir(e)) this.acionar(m, 'gatilho');
      };
      m.aoSoltarGatilho = () => this.soltarDaMao(m, 'gatilho');
      m.aoGrip = (e) => {
        if (this.ativo && this.podeAgir(e)) this.acionar(m, 'grip');
      };
      m.aoSoltarGrip = () => this.soltarDaMao(m, 'grip');
      m.el.addEventListener('triggerdown', m.aoGatilho);
      m.el.addEventListener('triggerup', m.aoSoltarGatilho);
      m.el.addEventListener('gripdown', m.aoGrip);
      m.el.addEventListener('gripup', m.aoSoltarGrip);
    }
  },

  remove() {
    this.encerrar();
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.removeEventListener('keydown', this.aoTeclar);
    window.removeEventListener('mousedown', this.aoMouse);
    window.removeEventListener('mouseup', this.aoSoltarMouse);
    window.removeEventListener('blur', this.aoSoltarMouse);
    for (const m of this.maos) {
      m.el.removeEventListener('triggerdown', m.aoGatilho);
      m.el.removeEventListener('triggerup', m.aoSoltarGatilho);
      m.el.removeEventListener('gripdown', m.aoGrip);
      m.el.removeEventListener('gripup', m.aoSoltarGrip);
      m.el.removeEventListener('controllermodelready', m.aoModelo);
      m.linha.removeFromParent();
      m.linha.geometry.dispose();
      m.linha.material.dispose();
    }
    for (const m of [this.piscada, this.clarao, this.anel, this.trilho, this.mira]) {
      m.removeFromParent();
      m.geometry.dispose();
      m.material.dispose();
    }
    this.bolaEl.remove();
    this.quadro.remove();
    this.geometriaRastro.dispose();
    this.mesa?.remover();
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
      fundo: 'nenhum',
      sombra: true,
      opacidade: 0,
      sobreTudo: true,
      ordem: T.ordem,
    });
    el.object3D.position.set(0, y, -T.legenda.distancia);
    this.quadro.appendChild(el);
    return el;
  },

  // Texto no mundo, na frente da pessoa (segue o olhar devagar), sem caixa: letra branca com sombra.
  // Sobre o clarão, letra escura sem sombra.
  mostrarTexto(el, texto) {
    if (!texto) {
      el.setAttribute('painel-texto', 'opacidade', 0);
      return;
    }
    const claro = this.claraoAtivo;
    el.setAttribute('painel-texto', { texto, opacidade: 1, cor: claro ? '#141414' : '#ffffff', fundo: 'nenhum', sombra: !claro });
  },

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

  prepararAudio() {
    if (this.mesa) return;
    const sons = this.sons();
    if (!sons?.contexto) return;
    this.mesa = new MesaDoTunel(sons);
    this.narrador = new Narrador(this.mesa);
  },

  montar() {
    if (this.montado) return this.montado;
    this.prepararAudio();
    const tunel = criarTunel(CONFIG, { mesa: this.mesa });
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
    this.espera = null;
    this.pediuSilencio = false;
    this.feito = { sacudir: new Set(), olhar: new Set() };
    this.el.setAttribute('visible', true);
    tunel.pulsos.limpar();
    for (const mem of tunel.memorias) this.aplicarLuzes(mem.indice, -1);

    const cena3d = this.cena.object3D;
    this.salvo = { fog: cena3d.fog, background: cena3d.background };
    cena3d.fog = new THREE.Fog(T.neblina.cor, T.neblina.perto, T.neblina.longe);
    cena3d.background = new THREE.Color(T.fundo);
    this.neblina = cena3d.fog;
    this.acesa = 0;
    this.acesaAlvo = 0;

    const tentativas = this.cena.systems.tentativas;
    this.ficha = tentativas?.ficha().total ?? null;
    const minutos = minutosDaPeneira(tentativas?.registros() ?? []);

    definirOpacidade(this.piscada, 1);
    definirOpacidade(this.clarao, 0);
    this.posicionarQuadro(true);
    this.mostrarTexto(this.texto, T.ponte.ativa === false ? null : textoDaPonte(CONFIG, minutos));
    this.mostrarTexto(this.legenda, null);
    this.mostrarTexto(this.dica, null);
    this.sons()?.forcarAmbiente(ambienteDoTunel(0, TOTAL, CONFIG));
    if (this.mesa) {
      this.mesa.ligar(1500);
      this.mesa.preparar(['arDoTunel', 'respiracao', 'sopro', ...sonsDoTrecho(T.trechos[0])]);
      this.ar = this.mesa.tocar('arDoTunel', { grupo: 'ambiente', laco: true, volume: T.som.ar.volume, entradaMs: 2500 });
      this.mesa.tocar('respiracao', { grupo: 'objetos', volume: T.som.respiracao.volume });
    }
    if (DEBUG) console.log('[tunel] começou');
  },

  encerrar() {
    if (!this.ativo) return;
    this.ativo = false;
    this.narrador?.parar();
    this.soltarSegurado(true);
    this.finalizarAnimacoes();
    this.agendados = [];
    this.pararSonsDaMemoria(0);
    this.mesa?.desligar(400);
    this.ar = null;
    this.guizo = null;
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
    for (const el of [this.texto, this.legenda, this.dica, this.tituloAno, this.tituloLugar]) this.mostrarTexto(el, null);
    this.esconderAnel();
    this.mira.visible = false;
    for (const m of this.maos) m.linha.visible = false;
    this.bolaEl.setAttribute('visible', false);
    this.limparSaida();
    this.limparRastros();
    for (const mem of this.montado?.tunel.memorias ?? []) {
      mem.reiniciar?.();
      for (const md of mem.midias) {
        md.pausar?.();
        if (md.aparece) {
          md.grupo.visible = false;
          md.fixarBrilho?.(0);
          md.aoSumir?.();
        }
      }
    }
    this.montado?.tunel.pulsos.limpar();
  },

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
    const tunel = this.montado.tunel;
    tunel.pulsos.atualizar(t / 1000);
    this.atualizarAnimacoes(t);
    this.atualizarAgendados(t);
    this.atualizarPiscada(t);
    this.posicionarQuadro(false, dt);
    this.atualizarCabeca(dt);
    this.atualizarMaos(dt);
    const mem = this.memoriaAtual();
    if (mem) for (const f of mem.ticks) f(dt, t);
    this.atualizarApontado();
    this.atualizarSegurado(t);

    if (this.fase === 'ponte') {
      if (this.ponteInicio === null) this.ponteInicio = t;
      if (t - this.ponteInicio < (T.ponte.ativa === false ? 0 : T.ponte.duracaoMs)) return;
      // O navegador só deixa tocar a voz e o som depois do primeiro clique, toque ou gatilho. Sem
      // isso, o prólogo e a primeira narração ficariam mudos: a história espera a pessoa.
      if (!this.somLiberado()) {
        this.mostrarTexto(this.texto, T.liberarSom);
        return;
      }
      this.mostrarTexto(this.texto, null);
      this.sons()?.contexto?.resume?.();
      this.iniciarTunel(t);
      return;
    }
    this.atualizarAcesa(t, dt);
    if (this.fase === 'roteiro' || this.fase === 'pronto') {
      if (this.espera) this.atualizarEspera(t, dt);
      else this.rodarRoteiro(t);
      this.atualizarAlvos(t, dt);
      // A bola guia só aparece quando a voz termina: a história não é cortada pelo convite a seguir.
      if (this.fase === 'roteiro' && !this.espera && t - this.chegouEm >= this.prontoT && !this.narrador?.atual) this.entrarPronto(t);
      if (this.fase === 'pronto') this.atualizarPronto(t, dt);
      return;
    }
    if (this.fase === 'rolando') {
      this.atualizarRolando(t);
      return;
    }
    if (this.fase === 'saidaAntes' || this.fase === 'saidaDepois' || this.fase === 'final') {
      this.rodarRoteiro(t);
      return;
    }
    if (this.fase === 'espera') this.atualizarEsperaVenda(t, dt);
  },

  memoriaAtual() {
    return this.indice === null ? null : this.montado?.tunel.memorias[this.indice];
  },

  // O quadro de textos (frase, legenda e dica) fica no mundo, na altura dos olhos, e gira devagar
  // atrás do olhar: lê-se sem que o texto fique colado na visão.
  posicionarQuadro(deUmaVez, dt = 16) {
    posicaoCabeca(this.cena, CABECA);
    const camera = this.cena.camera;
    if (camera) camera.getWorldDirection(OLHAR);
    else OLHAR.set(0, 0, -1);
    const yaw = Math.atan2(-OLHAR.x, -OLHAR.z);
    this.yawQuadro = deUmaVez ? yaw : seguirAngulo(this.yawQuadro, yaw, T.legenda.seguir, dt);
    this.quadro.object3D.position.copy(CABECA);
    this.quadro.object3D.rotation.set(0, this.yawQuadro, 0);
  },

  iniciarTunel(t) {
    this.fixarReferencia();
    this.mostrarTexto(this.texto, null);
    const inicial = trechoInicial(DEBUG ? TRECHO_DA_URL : NaN, TOTAL);
    this.irPara(inicial, t);
    const lc = this.cameraEl.components['look-controls'];
    if (Number.isFinite(OLHAR_DA_URL) && lc?.yawObject) lc.yawObject.rotation.y += (OLHAR_DA_URL * Math.PI) / 180;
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

  // ---------- memórias ----------

  irPara(i, t) {
    const { tunel, saida } = this.montado;
    const anterior = this.indice;
    if (anterior !== null) this.tempos[anterior] += t - this.chegouNoTrechoEm;
    this.chegouNoTrechoEm = t;
    this.indice = i;
    const fixa = Number.isFinite(ACESA_DA_URL) ? Math.min(1, Math.max(0, ACESA_DA_URL)) : 0;
    this.acesa = fixa;
    this.acesaAlvo = fixa;
    this.narrador?.parar();
    this.soltarSegurado(true);
    this.finalizarAnimacoes();
    this.agendados = [];
    this.pararSonsDaMemoria(0);
    this.espera = null;
    for (const el of [this.legenda, this.dica, this.tituloAno, this.tituloLugar]) this.mostrarTexto(el, null);
    tunel.pulsos.limpar();

    posicaoCabeca(this.cena, CABECA);
    this.referencia.origem = { x: CABECA.x, z: CABECA.z };
    const g = posicaoDoGrupo(this.referencia, ZS[i]);
    tunel.grupo.position.set(g.x, 0, g.z);
    tunel.grupo.rotation.set(0, g.rotY, 0);
    tunel.grupo.updateMatrixWorld(true);

    // Só a memória atual fica à mostra: as outras salas e os corredores, vistos de fora, seriam
    // blocos pretos no meio dos lugares abertos. O corredor da frente aparece quando a bola rola.
    for (const mem of tunel.memorias) {
      mem.grupo.visible = mem.indice === i;
      // Na saída, o último corredor é a boca do túnel por onde a pessoa sai: fica.
      if (mem.corredorGrupo) mem.corredorGrupo.visible = i === SAIDA && mem.indice === SAIDA - 1;
    }
    for (const mem of tunel.memorias) {
      for (const md of mem.midias) {
        md.pausar?.();
        // O vídeo imersivo da memória toca sozinho (o que tem 'aparece' começa quando surge).
        if (mem.indice === i && md.autoplay && !md.aparece) md.tocar();
      }
      if (mem.indice === i) mem.reiniciar?.();
      this.aplicarLuzes(mem.indice, -1);
    }

    this.limparSaida();
    if (i === SAIDA) {
      this.bolaEl.setAttribute('visible', false);
    } else {
      this.bolaEl.object3D.position.copy(pontoDoTrecho(i, 'bola', CONFIG));
      this.bolaEl.object3D.scale.setScalar(1);
      this.bolaEl.setAttribute('visible', false);
    }
    saida.definirLuz(0);
    if (this.mesa) {
      this.mesa.definirEpoca(T.trechos[i].epoca ?? 'memoria', 0);
      this.mesa.preparar([...sonsDoTrecho(T.trechos[i]), ...sonsDoTrecho(T.trechos[i + 1] ?? {})]);
    }
    this.sons()?.forcarAmbiente(ambienteDoTunel(i, TOTAL, CONFIG));
    this.cena.emit(EVENTS.TUNNEL_SECTION, { index: i, id: T.trechos[i].id, from: anterior });
  },

  comecarTrecho(t) {
    this.chegouEm = t;
    this.tAnterior = -1;
    this.olhar = { acumuladoMs: 0 };
    this.olhares = new Map();
    this.feito = { sacudir: new Set(), olhar: new Set() };
    this.pediuSilencio = false;
    this.quietude = 0;
    this.lanterna = false;
    this.iluminadoMs = 0;
    this.proximaLuz = 0;
    this.mostrarTexto(this.dica, null);
    if (this.indice === SAIDA) {
      this.roteiro = S.antes;
      this.prontoT = Infinity;
      this.fase = 'saidaAntes';
      return;
    }
    this.roteiro = T.trechos[this.indice].roteiro ?? [];
    this.prontoT = prontoEm(this.roteiro);
    this.fase = 'roteiro';
    this.mostrarTitulo(t, T.trechos[this.indice]);
  },

  // O relógio da memória para num 'esperar' até a pessoa agir; por isso cada evento avança tAnterior.
  rodarRoteiro(t) {
    const tt = t - this.chegouEm;
    for (const e of eventosEntre(this.roteiro, this.tAnterior, tt)) {
      this.executar(e, t, false);
      this.tAnterior = e.emMs;
      if (this.espera) {
        this.chegouEm = t - e.emMs;
        return;
      }
    }
    this.tAnterior = tt;
    if (this.indice !== SAIDA) this.aplicarLuzes(this.indice, tt);
  },

  pularRoteiro(t, ate) {
    for (const e of eventosEntre(this.roteiro, this.tAnterior, ate)) this.executar(e, t, true);
    this.finalizarAnimacoes();
    this.espera = null;
    this.mostrarTexto(this.dica, null);
    this.chegouEm = t - ate;
    this.tAnterior = ate;
    if (this.indice !== SAIDA) this.aplicarLuzes(this.indice, ate);
  },

  aplicarLuzes(j, tt) {
    const mem = this.montado.tunel.memorias[j];
    const acesa = j === this.indice ? this.acesa * T.acender.maximo : 0;
    for (const [canal, quadros] of Object.entries(LUZES[j])) {
      const v = tt < 0 ? 0 : valorNoTempo(quadros, tt);
      mem.luz[canal]?.(canal === 'espaco' ? Math.max(v, acesa) : v);
    }
  },

  // ---------- o som acende o lugar ----------

  acender(quanto) {
    if (this.indice === null || this.indice === SAIDA) return;
    this.acesaAlvo = Math.min(1, Math.max(this.acesaAlvo, 0) + quanto);
  },

  acenderAte(nivel) {
    if (this.indice === null || this.indice === SAIDA) return;
    this.acesaAlvo = Math.max(this.acesaAlvo, nivel);
  },

  // A luz do espaço anda até o alvo (sobe devagar, desce rápido) e a neblina abre junto com ela.
  atualizarAcesa(t, dt) {
    if (this.indice === null || this.indice === SAIDA) return;
    const A = T.acender;
    const d = this.acesaAlvo - this.acesa;
    const passo = ((d > 0 ? A.subirPorSegundo : A.descerPorSegundo) * dt) / 1000;
    this.acesa = Math.abs(d) <= passo ? this.acesaAlvo : this.acesa + Math.sign(d) * passo;
    if (this.neblina) {
      this.neblina.near = T.neblina.perto + (A.neblinaAcesa.perto - T.neblina.perto) * this.acesa;
      this.neblina.far = T.neblina.longe + (A.neblinaAcesa.longe - T.neblina.longe) * this.acesa;
    }
    if (this.fase === 'roteiro' || this.fase === 'pronto' || this.fase === 'rolando') this.aplicarLuzes(this.indice, Math.max(0, t - this.chegouEm));
  },

  // ---------- esperar pela pessoa ----------

  iniciarEspera(e, t) {
    this.espera = { evento: e, desde: t, dicaMostrada: false };
    if (e.interacao === 'iluminar') this.lanterna = true;
  },

  atualizarEspera(t, dt) {
    const { evento: e, desde } = this.espera;
    this.chegouEm += dt;
    if (e.dica && !this.espera.dicaMostrada && t - desde >= (T.legenda.dicaAposMs ?? 0)) {
      this.espera.dicaMostrada = this.falarDica(e.dica);
    }
    const resolvida =
      (e.interacao === 'sacudir' && this.feito.sacudir.has(e.alvo)) ||
      (e.interacao === 'olhar' && this.feito.olhar.has(e.alvo)) ||
      (e.interacao === 'silencio' && this.silencioPedido(dt)) ||
      (e.interacao === 'iluminar' && this.iluminadoMs >= T.iluminar.precisaMs) ||
      (e.interacao === 'voz' && !this.narrador?.atual) ||
      t - desde >= (e.maxMs ?? Infinity);
    const alvo = e.alvo ? this.memoriaAtual()?.alvos[e.alvo] : null;
    if (alvo?.material) this.montado.tunel.pulsos.definirLuz(alvo.material, resolvida ? 0 : 0.35 + 0.3 * Math.sin(t / 260));
    if (resolvida) this.resolverEspera(t);
  },

  resolverEspera(t) {
    if (!this.espera) return;
    const e = this.espera.evento;
    this.espera = null;
    this.tAnterior = e.emMs;
    this.chegouEm = t - e.emMs;
    this.mostrarTexto(this.dica, null);
    this.vibrar(0.4, 80);
    this.acender(T.acender.porGesto);
  },

  silencioPedido(dt) {
    if (this.pediuSilencio) return true;
    if (noOculos(this.cena)) {
      posicaoCabeca(this.cena, CABECA);
      this.cena.camera.getWorldDirection(OLHAR);
      for (const m of this.maos) {
        if (pertoDaBoca(m.pos, CABECA, OLHAR, T.silencio.distanciaBoca)) return true;
      }
    }
    const q = atualizarQuietude(this.quietude, this.grausPorSegundo ?? 0, dt, T.silencio);
    this.quietude = q.acumuladoMs;
    return q.disparou;
  },

  // ---------- cabeça, mãos e para onde se aponta ----------

  atualizarCabeca(dt) {
    const camera = this.cena.camera;
    if (!camera) return;
    camera.getWorldDirection(AUX);
    if (this.direcaoAntes) {
      const graus = (this.direcaoAntes.angleTo(AUX) * 180) / Math.PI;
      this.grausPorSegundo = (graus * 1000) / Math.max(1, dt);
    } else {
      this.direcaoAntes = new THREE.Vector3();
    }
    this.direcaoAntes.copy(AUX);
  },

  atualizarMaos(dt) {
    const vr = noOculos(this.cena);
    for (const m of this.maos) {
      m.el.object3D.getWorldPosition(m.pos);
      if (m.antes) m.velocidade = (m.pos.distanceTo(m.antes) * 1000) / Math.max(1, dt);
      else m.antes = new THREE.Vector3();
      m.antes.copy(m.pos);
      m.linha.visible = vr && this.fase !== 'ponte';
    }
    this.mira.visible = !vr && this.fase !== 'ponte';
    const s = this.segurado;
    if (!s?.mao || !s.alvo.tipos.includes('sacudir')) return;
    const r = detectarSacudida(s.mao.ultimaSacudida, s.mao.velocidade, this.agora(), T.pegar);
    s.mao.ultimaSacudida = r.ultimaMs;
    if (r.sacudiu) this.sacudir(s.nome, s.alvo, s.mao);
  },

  raioDe(m, origem, direcao) {
    if (!m) {
      const camera = this.cena.camera;
      camera.getWorldPosition(origem);
      camera.getWorldDirection(direcao);
      return;
    }
    const o = m.el.object3D;
    origem.set(m.raio.origin.x, m.raio.origin.y, m.raio.origin.z);
    o.localToWorld(origem);
    direcao.set(m.raio.direction.x, m.raio.direction.y, m.raio.direction.z).transformDirection(o.matrixWorld).normalize();
  },

  // O alvo mais perto no raio (de uma mão ou do centro da visão), entre os da memória atual.
  alvoNoRaio(m) {
    const mem = this.memoriaAtual();
    if (!mem || !this.cena.camera) return null;
    this.raioDe(m, ORIGEM, DIRECAO);
    let melhor = null;
    const testar = (nome, alvo) => {
      if (!alvo.obj.visible && alvo.obj !== this.bolaEl.object3D) return;
      alvo.obj.getWorldPosition(ALVO);
      const d = raioNaEsfera(ORIGEM, DIRECAO, ALVO, alvo.raio);
      if (d !== null && d < ALCANCE_RAIO && (!melhor || d < melhor.distancia)) melhor = { nome, alvo, distancia: d };
    };
    for (const [nome, alvo] of Object.entries(mem.alvos)) testar(nome, alvo);
    if (this.fase === 'pronto') testar('bola', { obj: this.bolaEl.object3D, raio: 0.3, tipos: ['chutar'] });
    if (this.fase === 'espera' && this.venda) testar('venda', { obj: this.venda, raio: 0.35, tipos: ['venda'] });
    return melhor;
  },

  atualizarApontado() {
    const vr = noOculos(this.cena);
    for (const m of this.maos) {
      m.apontado = vr ? this.alvoNoRaio(m) : null;
      const comprimento = m.apontado ? m.apontado.distancia : 1.2;
      const p = m.linha.geometry.attributes.position;
      p.setXYZ(0, m.raio.origin.x, m.raio.origin.y, m.raio.origin.z);
      p.setXYZ(1, m.raio.origin.x + m.raio.direction.x * comprimento, m.raio.origin.y + m.raio.direction.y * comprimento, m.raio.origin.z + m.raio.direction.z * comprimento);
      p.needsUpdate = true;
      m.linha.material.color.set(m.apontado ? '#ffd21f' : '#9fb4c0');
      m.linha.material.opacity = m.apontado ? 0.95 : 0.35;
    }
    this.apontadoCentro = vr ? null : this.alvoNoRaio(null);
    this.mira.material.color.set(this.apontadoCentro ? '#ffd21f' : '#ffffff');
    this.mira.scale.setScalar(this.apontadoCentro ? 1.6 : 1);

    if (!this.lanterna || (this.fase !== 'roteiro' && this.fase !== 'pronto')) return;
    const t = this.agora();
    if (t < this.proximaLuz) return;
    this.proximaLuz = t + T.iluminar.intervaloMs;
    const fontes = vr ? this.maos : [null];
    const mem = this.memoriaAtual();
    INVERSA.copy(this.montado.tunel.grupo.matrixWorld).invert();
    for (const m of fontes) {
      this.raioDe(m, ORIGEM, DIRECAO);
      LOCAL_O.copy(ORIGEM).applyMatrix4(INVERSA);
      LOCAL_D.copy(DIRECAO).transformDirection(INVERSA);
      const r = raioNaCaixa(LOCAL_O, LOCAL_D, mem.caixa);
      if (!r) continue;
      this.pulsarLocal(new THREE.Vector3(r.ponto.x, r.ponto.y, r.ponto.z), { alcance: T.iluminar.alcance, velocidade: 3, intensidade: 0.8, largura: 0.5 });
      this.iluminadoMs += T.iluminar.intervaloMs / fontes.length;
    }
  },

  // Olhar para um alvo: 'olhar' marca, 'sacudir' sacode uma vez, 'pegar' traz para perto, 'video' toca.
  atualizarAlvos(t, dt) {
    const mem = this.memoriaAtual();
    if (!mem || !this.cena.camera) return;
    posicaoCabeca(this.cena, CABECA);
    this.cena.camera.getWorldDirection(OLHAR);
    for (const [nome, alvo] of Object.entries(mem.alvos)) {
      alvo.obj.getWorldPosition(ALVO);
      if (alvo.midia?.grupo && !alvo.midia.grupo.visible) continue; // foto que ainda não apareceu
      const dentro = !alvo.obj.userData.segurando && anguloAte(OLHAR, CABECA, ALVO) <= T.alvo.coneGraus + (alvo.raio > 0.8 ? 8 : 0);
      const antes = this.olhares.get(nome) ?? { ms: 0, usado: false, fora: 0 };
      const agora = dentro ? { ms: antes.ms + dt, usado: antes.usado, fora: 0 } : { ms: 0, usado: false, fora: antes.fora + dt };
      this.olhares.set(nome, agora);
      if (alvo.midia?.tipo === 'video') {
        if (dentro && agora.ms >= T.alvo.olharMs) alvo.midia.tocar();
        else if (!dentro && agora.fora >= T.alvo.soltarVideoMs) alvo.midia.pausar();
      }
      if (!dentro || agora.usado) continue;
      if (alvo.tipos.includes('olhar') && agora.ms >= T.alvo.olharMs) {
        agora.usado = true;
        this.olhou(nome, alvo);
      } else if (alvo.tipos.includes('sacudir') && agora.ms >= T.alvo.olharMs) {
        agora.usado = true;
        this.sacudir(nome, alvo, null);
      } else if (alvo.tipos.includes('pegar') && !this.segurado && agora.ms >= T.alvo.pegarOlharMs) {
        agora.usado = true;
        this.pegar(nome, alvo, null, 'olhar');
      }
    }
  },

  // Gatilho, grip ou clique: no alvo apontado; sem alvo, só o que a operadora faria (sair, a venda).
  acionar(m, botao) {
    const apontado = m ? m.apontado : this.apontadoCentro;
    const guia = apontado?.nome === 'bola' || apontado?.nome === 'venda';
    if (this.segurado?.botao === 'olhar' && !guia) {
      this.segurado.mao = m;
      this.segurado.botao = botao;
      return;
    }
    if (apontado) {
      const { nome, alvo } = apontado;
      if (nome === 'bola') {
        if (this.fase === 'pronto') this.avancar(this.agora(), m);
        return;
      }
      if (nome === 'venda') {
        this.voar(this.agora());
        return;
      }
      if (alvo.tipos.includes('sacudir') && botao !== 'grip') {
        this.sacudir(nome, alvo, m);
        return;
      }
      if (alvo.tipos.includes('pegar') || (alvo.tipos.includes('sacudir') && botao === 'grip')) {
        if (!this.segurado) this.pegar(nome, alvo, m, botao);
        return;
      }
      if (alvo.tipos.includes('olhar')) this.olhou(nome, alvo);
      if (alvo.midia?.tipo === 'video') alvo.midia.tocar();
      return;
    }
    if (botao === 'grip') return;
    if (this.fase === 'final') this.sair(this.agora());
    else if (this.fase === 'espera') this.voar(this.agora());
    else if (this.fase === 'ponte') this.iniciarTunel(this.agora());
  },

  olhou(nome, alvo) {
    if (this.feito.olhar.has(nome)) return;
    this.feito.olhar.add(nome);
    alvo.obj.getWorldPosition(ALVO);
    this.montado.tunel.pulsos.pulsar(ALVO, this.agora() / 1000, { cor: T.trechos[this.indice].cor, alcance: 3, intensidade: 0.6, velocidade: 3 });
  },

  sacudir(nome, alvo, m) {
    this.feito.sacudir.add(nome);
    alvo.obj.getWorldPosition(ALVO);
    const pos = ALVO.clone();
    this.mesa?.tocar(alvo.som ?? 'lata', { em: pos, volume: 1, taxa: 0.9 + Math.random() * 0.2 });
    this.montado.tunel.pulsos.pulsar(pos, this.agora() / 1000, { cor: T.trechos[this.indice].cor, alcance: 6, intensidade: 1, velocidade: 4.5 });
    this.vibrar(0.6, 90, m);
    if (alvo.obj.userData.segurando) return;
    const giro = alvo.obj.rotation.y;
    this.animar(this.agora(), 380, 'linear', (f) => {
      alvo.obj.rotation.y = giro + 0.35 * Math.sin(f * Math.PI * 4) * (1 - f);
    });
  },

  // ---------- pegar para ler ----------

  pegar(nome, alvo, m, botao) {
    const obj = alvo.obj;
    if (obj.userData.segurando) return;
    this.cena.camera.getWorldDirection(OLHAR);
    const yaw = Math.atan2(-OLHAR.x, -OLHAR.z);
    this.segurado = {
      nome,
      alvo,
      obj,
      mao: m,
      botao,
      pai: obj.parent,
      pos: obj.position.clone(),
      quat: obj.quaternion.clone(),
      escala: obj.scale.clone(),
      inicio: this.agora(),
      yaw,
    };
    obj.userData.segurando = true;
    const naMao = m && alvo.tipos.includes('sacudir');
    if (naMao) m.el.object3D.attach(obj);
    const para = new THREE.Vector3(0, 0.02, -0.16);
    const quatPara = new THREE.Quaternion().setFromEuler(new THREE.Euler(naMao ? -0.9 : 0, naMao ? 0 : yaw, 0));
    const escalaPara = obj.scale.clone();
    if (!naMao) {
      const tamanho = alvo.midia?.tamanho() ?? { largura: alvo.raio * 2, altura: alvo.raio * 2 };
      posicaoCabeca(this.cena, CABECA);
      para.set(-Math.sin(yaw), 0, -Math.cos(yaw)).multiplyScalar(T.pegar.distancia).add(CABECA);
      obj.parent.worldToLocal(para);
      quatPara.premultiply(obj.parent.getWorldQuaternion(ROTACAO).invert());
      escalaPara.multiplyScalar(escalaDeLeitura(tamanho, T.pegar));
    }
    this.segurado.anim = { de: obj.position.clone(), quatDe: obj.quaternion.clone(), escalaDe: obj.scale.clone(), para, quatPara, escalaPara };
    this.mesa?.tocar(alvo.midia ? 'papel' : alvo.som ?? 'papel', { em: obj.getWorldPosition(new THREE.Vector3()), volume: 0.6 });
    this.vibrar(0.3, 60, m);
  },

  atualizarSegurado(t) {
    const s = this.segurado;
    if (!s) return;
    if (s.anim) {
      const f = EASINGS.suave(Math.min(1, (t - s.inicio) / T.pegar.vooMs));
      s.obj.position.lerpVectors(s.anim.de, s.anim.para, f);
      s.obj.quaternion.slerpQuaternions(s.anim.quatDe, s.anim.quatPara, f);
      s.obj.scale.lerpVectors(s.anim.escalaDe, s.anim.escalaPara, f);
      if (f >= 1) s.anim = null;
    }
    if (!s.mao && s.botao === 'olhar') {
      const camera = this.cena.camera;
      camera.getWorldDirection(OLHAR);
      const yaw = Math.atan2(-OLHAR.x, -OLHAR.z);
      let dv = yaw - s.yaw;
      while (dv > Math.PI) dv -= 2 * Math.PI;
      while (dv < -Math.PI) dv += 2 * Math.PI;
      if (Math.abs(dv) * (180 / Math.PI) > T.pegar.olharLongeGraus) this.soltarSegurado(false);
    }
  },

  soltarDaMao(m, botao) {
    const s = this.segurado;
    if (s && s.mao === m && s.botao === botao) this.soltarSegurado(false);
  },

  soltarSegurado(deUmaVez) {
    const s = this.segurado;
    if (!s) return;
    this.segurado = null;
    const alvos = this.memoriaAtual()?.alvos ?? {};
    for (const [nome, olhar] of this.olhares) if (alvos[nome]?.tipos.includes('pegar')) olhar.usado = true;
    if (s.obj.parent !== s.pai) s.pai.attach(s.obj);
    const fim = () => {
      s.obj.position.copy(s.pos);
      s.obj.quaternion.copy(s.quat);
      s.obj.scale.copy(s.escala);
      s.obj.userData.segurando = false;
      this.olhares.set(s.nome, { ms: 0, usado: true, fora: 0 });
    };
    if (deUmaVez) {
      fim();
      return;
    }
    const de = s.obj.position.clone();
    const quatDe = s.obj.quaternion.clone();
    const escalaDe = s.obj.scale.clone();
    this.animar(this.agora(), T.pegar.vooMs, 'suave', (f) => {
      s.obj.position.lerpVectors(de, s.pos, f);
      s.obj.quaternion.slerpQuaternions(quatDe, s.quat, f);
      s.obj.scale.lerpVectors(escalaDe, s.escala, f);
    }, fim);
  },

  // ---------- a bola guia ----------

  entrarPronto(t) {
    this.fase = 'pronto';
    this.prontoDesde = t;
    this.dicaProntoFalada = false;
    // A bola guia não fica no chão durante a memória (não se confunde com a bola do lance):
    // ela chega no fim, com o guizo, como um convite para o próximo capítulo.
    const bolaGuia = this.bolaEl.object3D;
    this.bolaEl.setAttribute('visible', true);
    bolaGuia.scale.setScalar(0.001);
    this.animar(t, 450, 'saida', (f) => bolaGuia.scale.setScalar(Math.max(0.001, f)));
    this.acenderAte(T.acender.noPronto);
    this.olhar = { acumuladoMs: 0 };
    this.mesa?.parar(this.guizo, 0);
    this.guizo = this.mesa?.tocar('guizoParado', { em: this.bolaEl.object3D, laco: true, volume: 0.9 }) ?? null;
    this.bolaEl.object3D.getWorldPosition(ALVO);
    this.montado.tunel.pulsos.pulsar(ALVO, t / 1000, { cor: '#ffd21f', alcance: 4, intensidade: 0.7, velocidade: 3 });
  },

  atualizarPronto(t, dt) {
    this.bolaEl.object3D.getWorldPosition(ALVO);
    const angulo = this.anguloDoOlhar(ALVO);
    this.olhar = atualizarOlhar(this.olhar, angulo, dt, T.olhar);
    this.desenharAnel(ALVO, this.olhar.progresso);
    if (!this.dicaProntoFalada && t - this.prontoDesde > T.olhar.dicaAposMs && !this.espera) this.dicaProntoFalada = this.falarDica(T.olhar.dica);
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

  // O chute: a memória recua no tempo (abafa e some), a bola rola no escuro com o guizo e desenha
  // o corredor com pulsos; quando para, a piscada leva a pessoa até lá.
  avancar(t, m = null) {
    if (this.fase !== 'pronto' || this.indice >= SAIDA) return;
    const i = this.indice;
    this.fase = 'rolando';
    this.acesaAlvo = 0;
    const memorias = this.montado.tunel.memorias;
    if (memorias[i].corredorGrupo) memorias[i].corredorGrupo.visible = true;
    if (memorias[i + 1]) memorias[i + 1].grupo.visible = true;
    this.esconderAnel();
    this.mostrarTexto(this.dica, null);
    this.mostrarTexto(this.legenda, null);
    this.narrador?.parar();
    this.soltarSegurado(false);
    this.vibrar(0.8, 120, m);
    const bola = this.bolaEl.object3D;
    if (this.mesa) {
      this.mesa.parar(this.guizo, 0);
      this.mesa.tocar('chute', { em: bola.getWorldPosition(new THREE.Vector3()), volume: 0.9 });
      this.guizo = this.mesa.tocar('guizoRolando', { em: bola, laco: true });
      this.mesa.definirEpoca('recuar', T.som.recuarMs);
      this.mesa.tocar('sopro', { grupo: 'objetos', volume: T.som.sopro.volume });
    }
    this.pararSonsDaMemoria(T.som.recuarMs);
    const de = bola.position.clone();
    const para = new THREE.Vector3().copy(pontoDoTrecho(i + 1, 'bola', CONFIG));
    const rastro = this.criarRastro(de, para, T.trechos[i].cor ?? '#ffd21f');
    this.proximoPulsoBola = t;
    this.animar(t, T.bola.rolarMs, 'suave', (f) => {
      bola.position.lerpVectors(de, para, f);
      rastro.scale.z = Math.max(0.001, de.distanceTo(para) * f);
    }, (tf) => {
      this.mesa?.parar(this.guizo, 200);
      this.guizo = null;
      if (this.fase !== 'rolando') return;
      this.piscar(tf ?? this.agora(), (te) => this.irPara(i + 1, te), (tf2) => this.comecarTrecho(tf2));
    });
  },

  atualizarRolando(t) {
    if (t < this.proximoPulsoBola) return;
    this.proximoPulsoBola = t + T.pulsos.rolandoMs;
    this.bolaEl.object3D.getWorldPosition(ALVO);
    this.montado.tunel.pulsos.pulsar(ALVO, t / 1000, { cor: '#ffd21f', alcance: 3.2, intensidade: 0.55, velocidade: 3.5 });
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

  // Debug e operadora: vai direto para uma memória, com uma piscada.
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

  // Enter ou →: o que a operadora quer agora depende da fase.
  agir() {
    const t = this.agora();
    switch (this.fase) {
      case 'ponte':
        this.iniciarTunel(t);
        break;
      case 'roteiro':
        if (this.espera) {
          this.resolverEspera(t);
          break;
        }
        this.narrador?.parar();
        this.pularRoteiro(t, this.prontoT);
        this.entrarPronto(t);
        break;
      case 'pronto':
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

  pulsarLocal(local, opcoes = {}) {
    const pos = this.noMundo(local);
    if (!pos) return;
    const P = T.pulsos;
    this.montado.tunel.pulsos.pulsar(pos, this.agora() / 1000, {
      cor: opcoes.cor ?? T.trechos[this.indice]?.cor ?? '#ffd21f',
      velocidade: opcoes.velocidade ?? P.velocidade,
      alcance: opcoes.alcance ?? P.alcance,
      intensidade: opcoes.intensidade ?? 1,
      largura: opcoes.largura ?? P.largura,
    });
  },

  // O que as montagens das memórias podem fazer (src/visual/tunel-memorias.js). Pulando, sem som nem animação.
  api(pulando) {
    return {
      animar: (ms, easing, aoAtualizar, aoFim) => {
        if (pulando) {
          aoAtualizar(1);
          aoFim?.(null);
        } else {
          this.animar(this.agora(), ms, easing, aoAtualizar, aoFim);
        }
      },
      tocarEm: (nome, local, opcoes = {}) => (pulando ? null : this.mesa?.tocar(nome, { em: this.noMundo(local), ...opcoes })),
      pulsar: (local, opcoes) => (pulando ? null : this.pulsarLocal(local, opcoes)),
      depois: (ms, fn) => {
        if (!pulando) this.agendados.push({ em: this.agora() + ms, fn });
      },
      vibrar: (f, ms) => (pulando ? null : this.vibrar(f, ms)),
    };
  },

  executar(e, t, pulando) {
    const trecho = T.trechos[this.indice];
    const mem = this.memoriaAtual();
    switch (e.tipo) {
      case 'epoca':
        this.mesa?.definirEpoca(e.epoca, e.ms ?? 0);
        break;
      case 'som': {
        if (pulando && !e.laco) break;
        const local = this.ponto(e.onde);
        const pos = this.noMundo(local);
        // ou: o som feito no código, para quando a gravação opcional ainda não está na pasta.
        const nome = e.ou && !this.mesa?.buffer(e.som) ? e.ou : e.som;
        const a = this.mesa?.tocar(nome, { em: pos, grupo: e.grupo ?? 'objetos', volume: e.volume ?? 1, laco: Boolean(e.laco), filtro: e.filtro ?? null, taxa: e.taxa ?? 1, entradaMs: e.entradaMs ?? 0, distancia: e.distancia ?? null });
        if (e.id && a) this.somDaMemoria.set(e.id, a);
        if (!pulando && e.pulso !== false && local) {
          this.pulsarLocal(local, { alcance: e.alcance, velocidade: e.velocidade, intensidade: e.intensidade });
          this.acender(T.acender.porSom);
        }
        if (pulando) this.acender(T.acender.porSom);
        break;
      }
      case 'pulso':
        if (!pulando) this.pulsarLocal(this.ponto(e.onde), e);
        this.acender(T.acender.porSom);
        break;
      case 'parar':
        this.mesa?.parar(this.somDaMemoria.get(e.id), pulando ? 0 : e.ms ?? 300);
        this.somDaMemoria.delete(e.id);
        break;
      case 'volume':
        this.mesa?.volume(this.somDaMemoria.get(e.id), e.volume, pulando ? 0 : e.ms ?? 300);
        break;
      case 'ambiente': {
        const base = ambienteDoTunel(this.indice, TOTAL, CONFIG);
        this.sons()?.forcarAmbiente(e.volume == null ? base : { volume: e.volume, filtro: e.filtro === undefined ? base.filtro : e.filtro });
        break;
      }
      case 'narracao':
        if (!pulando) this.narrar(trecho, e);
        break;
      case 'dica':
        if (pulando || !e.texto) this.mostrarTexto(this.dica, null);
        else this.falarDica(e.texto);
        break;
      case 'acao':
        mem?.acoes[e.acao]?.(e, this.api(pulando));
        break;
      case 'esperar':
        if (!pulando) this.iniciarEspera(e, t);
        break;
      case 'bola':
        this.executarBola(e, t, pulando);
        break;
      case 'luzCampo':
        if (pulando) this.montado.saida.definirLuz(1);
        else this.animar(t, e.ms, 'suave', (f) => this.montado.saida.definirLuz(f));
        break;
      case 'texto':
        this.mostrarTexto(this.texto, e.chave ? S.textos[e.chave] : null);
        break;
      case 'ficha':
        this.mostrarFicha();
        break;
      case 'venda':
        this.esconderFicha();
        this.entrarEsperaVenda(t);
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
      case 'mostrarMidia': {
        const md = e.midia;
        if (!md || md.grupo.visible) break;
        md.grupo.visible = true;
        md.fixarBrilho?.(1);
        md.aoAparecer?.();
        if (md.autoplay) md.tocar();
        if (pulando) break;
        const p = md.grupo.getWorldPosition(new THREE.Vector3());
        this.mesa?.tocar('papel', { em: p, grupo: 'memoria', volume: 0.5 });
        this.montado.tunel.pulsos.pulsar(p, t / 1000, { cor: trecho.cor, alcance: 3, intensidade: 0.6, velocidade: 3 });
        md.grupo.scale.setScalar(0.85);
        this.animar(t, 500, 'saida', (f) => md.grupo.scale.setScalar(0.85 + 0.15 * f));
        break;
      }
      default:
    }
  },

  // e.texto e e.id: uma fala extra do roteiro (o prólogo do túnel); sem eles, a narração do trecho.
  // e.acender: false → a fala acontece no escuro.
  narrar(trecho, e = {}) {
    if (e.acender !== false) this.acenderAte(T.acender.naNarracao);
    const texto = e.texto ?? textoDoTrecho(trecho);
    if (!texto) return;
    if (T.legenda.mostrar !== false) this.mostrarTexto(this.legenda, texto);
    const indice = this.indice;
    const fim = () => {
      if (this.indice === indice) this.mostrarTexto(this.legenda, null);
    };
    if (this.narrador) this.narrador.falar(e.id ?? trecho.narracao, texto, fim);
    this.agendarNaFala(trecho, e.id ?? trecho.narracao, texto);
  },

  // Os momentos presos à fala (trecho.naFala): cada um acontece quando a voz chega na sua frase.
  // Com a gravação, vale o aosMs medido nela (ou a posição da frase × a duração da gravação);
  // sem gravação, a posição da frase × a estimativa da voz do sistema.
  agendarNaFala(trecho, id, texto) {
    const momentos = momentosDaFala(trecho, id);
    // As fotos com 'aparece' surgem na frase delas (o nome do atleta, o lugar, o lance).
    for (const md of this.memoriaAtual()?.midias ?? []) {
      if (md.aparece && (md.fala ?? trecho.narracao) === id) momentos.push({ frase: md.aparece, aosMs: md.apareceMs, tipo: 'mostrarMidia', midia: md });
    }
    if (momentos.length === 0) return;
    const gravada = id ? this.mesa?.sons.buffers[id] : null;
    const duracao = gravada ? gravada.duration * 1000 : duracaoDaFala(texto, T.narracao);
    const inicio = this.agora();
    for (const m of momentos) {
      // aosMs: o instante medido na gravação (a frase dita pode não ser palavra por palavra o texto).
      const em = gravada && Number.isFinite(m.aosMs) ? m.aosMs : instanteNaFala(texto, m.frase, duracao);
      if (em === null) {
        if (DEBUG) console.warn(`[tunel] momento sem a frase na fala: "${m.frase}"`);
        continue;
      }
      this.agendados.push({ em: inicio + em + (m.atrasoMs ?? 0), fn: () => this.executar(m, this.agora(), false) });
    }
  },

  somLiberado() {
    // ?acesa= (capturas de tela automáticas) não tem clique: segue sem esperar.
    if (DEBUG && !Number.isNaN(ACESA_DA_URL)) return true;
    const ativacao = typeof navigator !== 'undefined' ? navigator.userActivation : null;
    return !ativacao || ativacao.hasBeenActive;
  },

  // As dicas são faladas, e a tela fica limpa. Devolve false se a voz ainda está falando,
  // para quem chamou tentar de novo no próximo quadro.
  falarDica(texto) {
    if (!texto) {
      this.mostrarTexto(this.dica, null);
      return true;
    }
    if (T.legenda.mostrar !== false) this.mostrarTexto(this.dica, texto);
    if (!this.narrador) return true;
    if (this.narrador.atual) return false;
    this.narrador.falar(null, texto.replace(/\n/g, ' '));
    return true;
  },

  // O título da memória: o ano grande e o lugar embaixo, entram devagar e somem sozinhos.
  mostrarTitulo(t, trecho) {
    const ti = T.titulo;
    const ano = trecho.ano;
    const lugar = trecho.lugarCurto ?? trecho.lugar;
    if (!ano || ti.mostrar === false) return;
    // Ano em amarelo e lugar em branco, os dois com contorno escuro: leem-se sobre qualquer cena.
    this.tituloAno.setAttribute('painel-texto', { texto: ano, cor: ti.corAno, contorno: '#0b0b0b', sombra: true, fundo: 'nenhum', opacidade: 0 });
    this.tituloLugar.setAttribute('painel-texto', { texto: lugar, cor: '#ffffff', contorno: '#0b0b0b', sombra: true, fundo: 'nenhum', opacidade: 0 });
    const opacidade = (v) => {
      for (const el of [this.tituloAno, this.tituloLugar]) el.setAttribute('painel-texto', 'opacidade', v);
    };
    opacidade(0);
    this.animar(t, ti.entradaMs, 'suave', opacidade, () => {
      this.animar(t + ti.entradaMs + ti.ficaMs, ti.saidaMs, 'suave', (f) => opacidade(1 - f));
    });
  },

  pararSonsDaMemoria(ms) {
    for (const a of this.somDaMemoria.values()) this.mesa?.parar(a, ms);
    this.somDaMemoria.clear();
  },

  executarBola(e, t, pulando) {
    const bola = this.montado.saida.bola;
    if (e.acao === 'aparecer') {
      bola.position.copy(this.ponto(e.em));
      bola.visible = true;
      return;
    }
    const para = this.ponto(e.ate);
    if (!para) return;
    if (!pulando && e.som) this.mesa?.tocar(e.som, { em: bola.getWorldPosition(AUX).clone(), volume: e.volume ?? 1 });
    if (pulando) {
      bola.position.copy(para);
      return;
    }
    const de = bola.position.clone();
    this.mesa?.parar(this.guizo, 0);
    this.guizo = this.mesa?.tocar('guizoRolando', { em: bola, laco: true }) ?? null;
    this.animar(t, e.ms, e.acao === 'chutar' ? 'saida' : 'suave', (f) => bola.position.lerpVectors(de, para, f), () => {
      this.mesa?.parar(this.guizo, 150);
      this.guizo = null;
    });
  },

  // ---------- a saída: a ficha e a venda devolvida ----------

  mostrarFicha() {
    this.esconderFicha();
    const F = S.ficha;
    const material = new THREE.MeshBasicMaterial({ map: texturaCartao(linhasDaFicha(this.ficha)), transparent: true, side: THREE.DoubleSide });
    const cartao = new THREE.Mesh(new THREE.PlaneGeometry(F.largura, F.altura2), material);
    posicaoCabeca(this.cena, CABECA);
    this.cena.camera.getWorldDirection(OLHAR);
    OLHAR.y = 0;
    if (OLHAR.lengthSq() < 1e-6) OLHAR.set(0, 0, -1);
    OLHAR.normalize();
    cartao.position.copy(CABECA).addScaledVector(OLHAR, F.distancia);
    cartao.position.y += F.altura;
    cartao.rotation.y = Math.atan2(-OLHAR.x, -OLHAR.z);
    this.cena.object3D.add(cartao);
    this.cartaoFicha = cartao;
    this.mesa?.tocar('papel', { em: cartao.position.clone(), volume: 0.7 });
  },

  esconderFicha() {
    if (!this.cartaoFicha) return;
    this.cartaoFicha.removeFromParent();
    this.cartaoFicha.material.map?.dispose();
    this.cartaoFicha.material.dispose();
    this.cartaoFicha.geometry.dispose();
    this.cartaoFicha = null;
  },

  entrarEsperaVenda(t) {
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

  atualizarEsperaVenda(t, dt) {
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
    this.mesa?.tocar('sopro', { grupo: 'objetos', volume: 0.4 });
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
    this.esconderFicha();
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

  // ---------- vibração, agenda e animações ----------

  vibrar(intensidade, ms, m = null) {
    const lista = m ? [m] : this.maos;
    for (const mao of lista) {
      try {
        mao.el.components?.['tracked-controls']?.controller?.gamepad?.hapticActuators?.[0]?.pulse?.(intensidade, ms);
      } catch {
      }
    }
  },

  atualizarAgendados(t) {
    if (this.agendados.length === 0) return;
    const prontos = this.agendados.filter((a) => a.em <= t);
    this.agendados = this.agendados.filter((a) => a.em > t);
    for (const a of prontos) a.fn();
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
    const espera = this.espera ? ` · esperando ${this.espera.evento.interacao}` : '';
    return `tunel: ${trecho} · ${this.fase}${espera} · ${tempo} s · olhar ${olhar}%`;
  },
});
