import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { batidasDasTraves } from '../logic/sons.js';
import {
  momentoNoRoteiro,
  batidasEntre,
  posicaoDaBolaDemo,
  momentoDaTorcida,
} from '../logic/apresentacao-sons.js';
import { posicaoCabeca } from '../head.js';

const DISTANCIA_TEXTO = 1.1;
const LARGURA_TEXTO = 0.9;
const TAMANHO_FONTE = 40;
const PX_POR_METRO = 1024;
const ENTRELINHA = 1.3;
const RESPIRO_PX = 36;
const CABECA = new THREE.Vector3();
const OLHAR = new THREE.Vector3();

// Entrada em campo: apresenta os sons do jogo antes do treino, um por vez (CONFIG.apresentacaoSons):
// o guizo parado, o guizo rolando, o chamador nas traves e a torcida se calando.
// No fim (ou com Enter / gatilho), emite field-entered, que leva ao tutorial.
AFRAME.registerComponent('entrada-campo', {
  init() {
    this.cena = this.el.sceneEl;
    this.ativa = false;

    this.texto = document.createElement('a-entity');
    this.texto.setAttribute('painel-texto', {
      texto: '',
      largura: LARGURA_TEXTO,
      altura: 0.2,
      tamanhoFonte: TAMANHO_FONTE,
      cor: '#ffffff',
      fundo: '#0d1b2a',
      opacidadeFundo: 0.9,
      opacidade: 0,
      sobreTudo: true,
      ordem: CONFIG.apresentacao.ordem,
    });
    this.texto.object3D.position.set(0, 0.12, -DISTANCIA_TEXTO);
    document.querySelector('#camera').appendChild(this.texto);

    // Bola só da apresentação: não é a #bola do jogo, que só existe nas fases jogáveis.
    this.bolaDemo = document.createElement('a-entity');
    this.bolaDemo.setAttribute('geometry', { primitive: 'sphere', radius: CONFIG.bola.raio });
    this.bolaDemo.setAttribute('material', { color: '#f5c518', roughness: 0.6 });
    this.bolaDemo.setAttribute('ondas-sonoras', '');
    this.bolaDemo.setAttribute('visible', false);
    this.cena.appendChild(this.bolaDemo);

    this.aoMudarEstado = (e) => {
      if (e.detail.to === ESTADOS.ENTRADA_CAMPO) this.comecar();
      else this.encerrar();
    };
    this.aoPular = (e) => {
      if (!this.ativa || e.timeStamp <= this.comecouEm) return;
      if (e.type === 'keydown' && (e.code !== 'Enter' || e.repeat)) return;
      this.terminar();
    };
    this.maos = [document.querySelector('#mao-direita'), document.querySelector('#mao-esquerda')].filter(Boolean);

    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.addEventListener('keydown', this.aoPular);
    for (const mao of this.maos) mao.addEventListener('triggerdown', this.aoPular);
  },

  remove() {
    this.encerrar();
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    window.removeEventListener('keydown', this.aoPular);
    for (const mao of this.maos) mao.removeEventListener('triggerdown', this.aoPular);
    this.texto.remove();
    this.bolaDemo.remove();
  },

  sons() {
    return document.querySelector('#sons')?.components?.sons ?? null;
  },

  brilho() {
    return document.querySelector('#gol')?.components?.['brilho-traves'] ?? null;
  },

  comecar() {
    this.encerrar();
    this.ativa = true;
    this.comecouEm = performance.now();
    this.inicio = null;
    this.ultimoT = 0;
    this.etapaAtual = null;
    this.momentoTorcida = null;
    this.frente = null;
  },

  // Frente e lado da pessoa, fixados quando a apresentação começa: a bola fica à frente dela.
  fixarReferencia() {
    posicaoCabeca(this.cena, CABECA);
    const camera = this.cena.camera;
    if (camera) camera.getWorldDirection(OLHAR);
    else OLHAR.set(0, 0, -1);
    const tamanho = Math.hypot(OLHAR.x, OLHAR.z);
    const fx = tamanho > 1e-6 ? OLHAR.x / tamanho : 0;
    const fz = tamanho > 1e-6 ? OLHAR.z / tamanho : -1;
    this.origem = { x: CABECA.x, z: CABECA.z };
    this.frente = { x: fx, z: fz };
    this.lado = { x: -fz, z: fx };
  },

  tick(t) {
    if (!this.ativa) return;
    if (this.inicio === null) {
      this.inicio = t;
      this.fixarReferencia();
    }
    const decorrido = t - this.inicio;
    const roteiro = CONFIG.apresentacaoSons;
    const momento = momentoNoRoteiro(roteiro, decorrido);
    if (!momento) {
      this.terminar();
      return;
    }

    const sons = this.sons();
    const torcida = momentoDaTorcida(momento, roteiro.torcidaAltaMs);
    if (sons && torcida !== this.momentoTorcida) {
      this.momentoTorcida = torcida;
      sons.mudarMomento(torcida);
    }

    const etapa = momento.tipo === 'etapa' ? momento.etapa : null;
    if (etapa?.id !== this.etapaAtual?.id) this.trocarEtapa(etapa);
    if (!etapa) return;

    if (etapa.id === 'guizo' || etapa.id === 'rolando') this.moverBola(etapa, momento.t);
    if (etapa.id === 'guizo' && !this.somDemo) this.somDemo = sons?.tocarPreso('guizoParado', this.bolaDemo.object3D);
    if (etapa.id === 'rolando' && !this.somDemo) this.somDemo = sons?.tocarPreso('guizoRolando', this.bolaDemo.object3D);
    if (etapa.id === 'chamador' && sons) {
      const [esquerda, direita] = batidasDasTraves(CONFIG);
      for (const lado of batidasEntre(roteiro.batidas, this.ultimoT, momento.t)) {
        sons.tocarEm('trave', lado === 'left' ? esquerda : direita);
      }
    }
    this.ultimoT = momento.t;
  },

  trocarEtapa(etapa) {
    this.etapaAtual = etapa;
    this.ultimoT = 0;
    this.sons()?.pararPreso(this.somDemo);
    this.somDemo = null;
    this.bolaDemo.setAttribute('visible', etapa?.id === 'guizo' || etapa?.id === 'rolando');
    this.brilho()?.destacar(etapa?.id === 'chamador');
    if (etapa && CONFIG.apresentacaoSons.mostrarTextos) this.mostrarTexto(`${etapa.texto}\n\n${CONFIG.apresentacaoSons.pular}`);
    else this.texto.setAttribute('painel-texto', 'opacidade', 0);
  },

  moverBola(etapa, t) {
    const { frente, lado } = posicaoDaBolaDemo(etapa.id, t, etapa.duracaoMs, CONFIG.apresentacaoSons);
    const anterior = this.bolaDemo.object3D.position.clone();
    const x = this.origem.x + this.frente.x * frente + this.lado.x * lado;
    const z = this.origem.z + this.frente.z * frente + this.lado.z * lado;
    this.bolaDemo.object3D.position.set(x, CONFIG.bola.raio, z);
    const passo = Math.hypot(x - anterior.x, z - anterior.z);
    if (passo > 1e-6 && passo < 1) {
      const eixo = new THREE.Vector3((z - anterior.z) / passo, 0, -(x - anterior.x) / passo);
      this.bolaDemo.object3D.rotateOnWorldAxis(eixo, passo / CONFIG.bola.raio);
    }
  },

  mostrarTexto(texto) {
    const linhas = texto.split('\n').length;
    const altura = (linhas * TAMANHO_FONTE * ENTRELINHA + RESPIRO_PX * 2) / PX_POR_METRO;
    this.texto.setAttribute('painel-texto', { texto, altura, opacidade: 1 });
  },

  terminar() {
    if (!this.ativa) return;
    this.encerrar();
    this.cena.emit(EVENTS.FIELD_ENTERED);
  },

  encerrar() {
    this.ativa = false;
    this.sons()?.pararPreso(this.somDemo);
    this.somDemo = null;
    this.etapaAtual = null;
    this.bolaDemo?.setAttribute('visible', false);
    this.brilho()?.destacar(false);
    this.texto?.setAttribute('painel-texto', 'opacidade', 0);
  },
});
