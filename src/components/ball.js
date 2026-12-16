import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ehFaseJogavel } from '../logic/state-machine.js';
import { distanciaNoChao, atualizarProximidade } from '../logic/proximity.js';
import { passoBola, rebaterNasBandas, noAr } from '../logic/physics.js';
import {
  classificarNoGol,
  pontoDeCruzamento,
  rebaterNaTrave,
  rebaterNoTravessao,
  limitesDoCampo,
  foraDoCampo,
} from '../logic/goal.js';
import { posicaoGol, posicaoMarcaPenalti } from '../logic/area.js';
import { modoDaBola, sortearPosicaoBola, passoPasseio, prazoDoChute, prazoDesdeDe, contarPrazo } from '../logic/fases.js';
import { posicaoCabeca } from '../head.js';

const EIXO = new THREE.Vector3();
const GIRO = new THREE.Quaternion();
const arredondar = (n) => Math.round(n * 1000) / 1000;

AFRAME.registerComponent('ball', {
  init() {
    this.cena = this.el.sceneEl;
    this.cabeca = new THREE.Vector3();
    this.ativa = false;
    this.estadoBola = 'esperando';
    this.estadoProximidade = 'longe';
    this.distancia = Infinity;
    this.momentoSpawn = 0;
    this.posicaoSaida = posicaoMarcaPenalti(CONFIG);
    this.vel = { x: 0, y: 0, z: 0 };
    this.tempoRolando = 0;
    this.ultimoResultado = null;
    this.acumuladoProximidade = 0;
    this.gol = posicaoGol(CONFIG);
    this.modo = null;
    this.fase = null;
    this.alvoPasseio = null;
    this.prazoRestante = null;
    this.segurada = false;

    this.aoFalharModelo = () => this.criarBolaSimples();
    this.el.addEventListener('model-error', this.aoFalharModelo, { once: true });
    this.el.setAttribute('gltf-model', CONFIG.bola.modelo);
    this.el.setAttribute('visible', false);

    this.aoMudarEstado = (e) => this.reagirAoEstado(e.detail.to);
    this.aoChutar = (e) => this.iniciarRolagem(e.detail);
    this.aoPreparar = () => this.prepararChute();
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.addEventListener(EVENTS.KICK, this.aoChutar);
    this.cena.addEventListener(EVENTS.KICK_READY, this.aoPreparar);
  },

  remove() {
    this.el.removeEventListener('model-error', this.aoFalharModelo);
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.cena.removeEventListener(EVENTS.KICK, this.aoChutar);
    this.cena.removeEventListener(EVENTS.KICK_READY, this.aoPreparar);
  },

  // Reserva: se o .glb não carregar, volta a esfera amarela com faixa.
  criarBolaSimples() {
    this.el.removeAttribute('gltf-model');
    this.el.setAttribute('geometry', {
      primitive: 'sphere',
      radius: CONFIG.bola.raio,
      segmentsWidth: 24,
      segmentsHeight: 16,
    });
    this.el.setAttribute('material', { color: '#f5c518', roughness: 0.6 });
    const faixa = document.createElement('a-entity');
    faixa.setAttribute('geometry', {
      primitive: 'torus',
      radius: CONFIG.bola.raio * 1.001,
      radiusTubular: CONFIG.bola.raio * 0.08,
      segmentsTubular: 24,
    });
    faixa.setAttribute('material', { color: '#3a2f00' });
    this.el.appendChild(faixa);
  },

  reagirAoEstado(estado) {
    this.prazoRestante = null;
    this.segurada = false;
    if (ehFaseJogavel(estado)) {
      this.ativa = true;
      this.fase = estado;
      this.modo = modoDaBola(estado);
      this.el.setAttribute('visible', true);
      this.posicaoSaida = this.novaPosicaoSaida();
      this.colocarEm(this.posicaoSaida);
    } else {
      this.ativa = false;
      this.fase = null;
      this.modo = null;
      this.alvoPasseio = null;
      this.el.setAttribute('visible', false);
      this.estadoBola = 'esperando';
      this.estadoProximidade = 'longe';
      this.distancia = Infinity;
      this.vel = { x: 0, y: 0, z: 0 };
    }
  },

  colocarEm(destino) {
    if (this.modo !== 'penalti') {
      this.finalizarColocacao(destino);
      return;
    }
    this.el.object3D.position.set(destino.x, CONFIG.bola.raio, destino.z);
    this.vel = { x: 0, y: 0, z: 0 };
    this.estadoBola = 'preparando';
    this.estadoProximidade = 'longe';
    this.distancia = Infinity;
    this.alvoPasseio = null;
    this.el.emit('cobranca-preparada', { position: { x: destino.x, y: CONFIG.bola.raio, z: destino.z } }, false);
  },

  liberar() {
    if (!this.ativa || this.estadoBola !== 'preparando') return;
    const p = this.el.object3D.position;
    this.finalizarColocacao({ x: p.x, z: p.z });
  },

  finalizarColocacao({ x, z }) {
    this.el.object3D.position.set(x, CONFIG.bola.raio, z);
    this.vel = { x: 0, y: 0, z: 0 };
    this.estadoBola = 'esperando';
    this.estadoProximidade = 'longe';
    this.distancia = Infinity;
    this.acumuladoProximidade = 0;
    this.prazoRestante = prazoDesdeDe(this.fase, CONFIG) === 'liberacao' ? prazoDoChute(this.fase, CONFIG) : null;
    this.segurada = false;
    this.momentoSpawn = performance.now();
    this.alvoPasseio = this.modo === 'passeio' ? sortearPosicaoBola(CONFIG, { x, z }, Math.random) : null;
    this.cena.emit(EVENTS.BALL_SPAWNED, { position: { x, y: CONFIG.bola.raio, z } });
  },

  novaPosicaoSaida() {
    if (this.modo !== 'passeio') return posicaoMarcaPenalti(CONFIG);
    posicaoCabeca(this.cena, this.cabeca);
    return sortearPosicaoBola(CONFIG, { x: this.cabeca.x, z: this.cabeca.z }, Math.random);
  },

  recolocar(nova = false) {
    if (!this.ativa) return;
    this.ultimoResultado = null;
    const naPausa = this.cena.systems.tentativas?.ciclo === 'pausa';
    if (nova || naPausa) this.posicaoSaida = this.novaPosicaoSaida();
    this.colocarEm(this.posicaoSaida);
  },

  passoDoPasseio(dt) {
    if (!this.alvoPasseio) return;
    const p = this.el.object3D.position;
    const anterior = { x: p.x, y: p.y, z: p.z };
    const r = passoPasseio(anterior, this.alvoPasseio, dt, CONFIG);
    this.girar(anterior, r.pos);
    p.set(r.pos.x, CONFIG.bola.raio, r.pos.z);
    if (r.chegou) this.alvoPasseio = sortearPosicaoBola(CONFIG, r.pos, Math.random);
  },

  velocidade() {
    return Math.hypot(this.vel.x, this.vel.y, this.vel.z);
  },

  iniciarRolagem({ direction, power, velocity }) {
    if (!this.ativa || this.estadoBola !== 'esperando') return;
    if (velocity) {
      this.vel = { x: velocity.x, y: velocity.y ?? 0, z: velocity.z };
    } else {
      const v = CONFIG.chute.velocidade * (power ?? 1);
      this.vel = { x: direction.x * v, y: 0, z: direction.z * v };
    }
    this.tempoRolando = 0;
    this.saiuDoCampo = false;
    this.ultimoResultado = null;
    this.prazoRestante = null;
    this.segurada = false;
    this.estadoBola = 'rolando';
  },

  prepararChute() {
    if (!this.ativa || this.estadoBola !== 'esperando' || this.segurada) return;
    this.segurada = true;
    if (prazoDesdeDe(this.fase, CONFIG) !== 'liberacao') this.prazoRestante = prazoDoChute(this.fase, CONFIG);
  },

  esgotarPrazo() {
    this.prazoRestante = null;
    this.estadoBola = 'parada';
    this.ultimoResultado = 'miss (tempo)';
    this.cena.emit(EVENTS.MISS, { reason: 'tempo' });
    const p = this.el.object3D.position;
    this.cena.emit(EVENTS.BALL_STOPPED, {
      position: { x: arredondar(p.x), y: CONFIG.bola.raio, z: arredondar(p.z) },
    });
  },

  tick(_t, dtMs) {
    if (!this.ativa || !dtMs) return;

    if (this.estadoBola === 'esperando' && this.prazoRestante !== null) {
      const r = contarPrazo(this.prazoRestante, dtMs);
      this.prazoRestante = r.restante;
      if (r.esgotou) {
        this.esgotarPrazo();
        return;
      }
    }

    if (this.estadoBola === 'esperando') {
      if (this.modo === 'passeio' && !this.segurada) {
        const fator = this.estadoProximidade === 'perto' ? CONFIG.bola.fatorPertoPasseio : 1;
        this.passoDoPasseio(Math.min(dtMs / 1000, CONFIG.fisica.dtMaximo) * fator);
      }
      this.acumuladoProximidade += dtMs;
      if (this.acumuladoProximidade >= CONFIG.intervalos.proximidade) {
        this.acumuladoProximidade = 0;
        this.checarProximidade();
      }
    } else if (this.estadoBola === 'rolando' || this.estadoBola === 'decidida') {
      this.passoDaRolagem(dtMs / 1000);
    }
  },

  checarProximidade() {
    posicaoCabeca(this.cena, this.cabeca);
    this.distancia = distanciaNoChao(this.cabeca, this.el.object3D.position);
    const { estado, evento } = atualizarProximidade(this.estadoProximidade, this.distancia, CONFIG);
    this.estadoProximidade = estado;

    const distance = arredondar(this.distancia);
    if (evento === 'reached') {
      this.cena.emit(EVENTS.BALL_REACHED, {
        distance,
        timeMs: Math.round(performance.now() - this.momentoSpawn),
      });
    } else if (evento === 'left') {
      this.cena.emit(EVENTS.BALL_LEFT, { distance });
    }
  },

  parada(pos) {
    return !noAr(pos, this.vel, CONFIG) && Math.hypot(this.vel.x, this.vel.z) <= CONFIG.fisica.velocidadeParada;
  },

  passoDaRolagem(dt) {
    const p = this.el.object3D.position;
    const anterior = { x: p.x, y: p.y, z: p.z };
    const r = passoBola(anterior, this.vel, dt, CONFIG);
    let pos = r.pos;
    let parou = r.parou;
    this.vel = r.vel;
    this.tempoRolando += Math.min(dt, CONFIG.fisica.dtMaximo);

    if (this.estadoBola === 'rolando') {
      const c = pontoDeCruzamento(anterior, pos, this.gol.z);
      if (c !== null) {
        const tipo = classificarNoGol({ x: c.x - this.gol.x, y: c.y }, CONFIG);
        const naLinha = { x: arredondar(c.x), y: arredondar(c.y), z: this.gol.z };
        if (tipo === 'gol') {
          this.decidir('gol', () => this.cena.emit(EVENTS.GOAL, { position: naLinha }));
        } else if (tipo === 'fora' || tipo === 'alto') {
          this.decidir(`miss (${tipo})`, () => this.cena.emit(EVENTS.MISS, { reason: tipo }));
        } else {
          const side = { 'trave-esquerda': 'left', 'trave-direita': 'right', travessao: 'top' }[tipo];
          pos = { x: c.x, y: Math.max(c.y, CONFIG.bola.raio), z: this.gol.z + 0.001 };
          const antes = r.parou ? { x: 0, y: 0, z: 0 } : this.vel;
          this.vel = tipo === 'travessao' ? rebaterNoTravessao(antes, CONFIG) : rebaterNaTrave(antes, CONFIG);
          parou = this.parada(pos);
          this.cena.emit(EVENTS.POST_HIT, { side, position: naLinha });
          this.decidir('miss (trave)', () => this.cena.emit(EVENTS.MISS, { reason: 'trave' }));
        }
      }
    }

    const banda = rebaterNasBandas(pos, this.vel, CONFIG);
    if (banda.bateu) {
      pos = banda.pos;
      this.vel = banda.vel;
      parou = parou || this.parada(pos);
    }

    if (foraDoCampo(pos, CONFIG)) {
      const l = limitesDoCampo(CONFIG);
      pos = {
        x: Math.min(Math.max(pos.x, l.minX), l.maxX),
        y: pos.y,
        z: Math.min(Math.max(pos.z, l.minZ), l.maxZ),
      };
      this.vel = { x: 0, y: this.vel.y, z: 0 };
      this.saiuDoCampo = true;
      parou = this.parada(pos);
    }

    if (this.tempoRolando >= CONFIG.fisica.tempoMaximo) {
      pos = { ...pos, y: CONFIG.bola.raio };
      parou = true;
    }

    this.girar(anterior, pos);
    p.set(pos.x, pos.y, pos.z);

    if (parou) {
      this.vel = { x: 0, y: 0, z: 0 };
      p.y = CONFIG.bola.raio;
      if (this.estadoBola === 'rolando') {
        const reason = this.saiuDoCampo ? 'saiu' : 'curta';
        this.decidir(`miss (${reason})`, () => this.cena.emit(EVENTS.MISS, { reason }));
      }
      this.estadoBola = 'parada';
      this.cena.emit(EVENTS.BALL_STOPPED, {
        position: { x: arredondar(pos.x), y: CONFIG.bola.raio, z: arredondar(pos.z) },
      });
    }
  },

  decidir(rotulo, emitir) {
    if (this.estadoBola !== 'rolando') return;
    this.estadoBola = 'decidida';
    this.ultimoResultado = rotulo;
    emitir();
  },

  girar(de, para) {
    const dx = para.x - de.x;
    const dz = para.z - de.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1e-6) return;
    EIXO.set(dz / dist, 0, -dx / dist);
    GIRO.setFromAxisAngle(EIXO, dist / CONFIG.bola.raio);
    this.el.object3D.quaternion.premultiply(GIRO);
  },
});
