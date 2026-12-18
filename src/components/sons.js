import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { DEBUG } from '../debug.js';
import { ehFaseJogavel } from '../logic/state-machine.js';
import {
  volumeAmbiente,
  filtroAmbiente,
  guizoParadoToca,
  guizoRolandoToca,
  ganhoRolando,
  volumeDoSom,
  pontoNaBorda,
  batidasDasTraves,
  posicaoApito,
  chamadorAutomatico,
  maoNaBandaToca,
} from '../logic/sons.js';

const SEM_FILTRO = 20000;
const GESTOS = ['pointerdown', 'keydown', 'touchstart'];

// Todos os sons do jogo. Os posicionais usam HRTF (binaural nos fones do Quest).
// Mapa sonoro e inventário: docs/MAPA-SONORO.md.
AFRAME.registerComponent('sons', {
  init() {
    this.cena = this.el.sceneEl;
    this.buffers = {};
    this.estado = null;
    this.momento = 'pausa';
    this.proximaBatida = Infinity;
    this.bolaEl = document.querySelector('#bola');

    this.ouvinte = new THREE.AudioListener();
    this.ouvinte.setMasterVolume(CONFIG.sons.volumeGeral);
    document.querySelector('#camera').object3D.add(this.ouvinte);
    this.contexto = this.ouvinte.context;
    this.fundo = this.contexto.createGain();
    this.fundo.connect(this.ouvinte.getInput());

    this.emissores = new THREE.Group();
    this.cena.object3D.add(this.emissores);

    this.acordar = () => {
      if (this.contexto.state !== 'running') this.contexto.resume();
    };
    for (const g of GESTOS) window.addEventListener(g, this.acordar);
    this.cena.addEventListener('enter-vr', this.acordar);

    this.ouvintes = {
      [EVENTS.STATE_CHANGE]: (e) => this.aoMudarEstado(e.detail.to),
      [EVENTS.BLINDFOLD_DARK]: () => {
        this.rumoAoCampo = true;
        this.ajustarAmbiente();
      },
      [EVENTS.BALL_SPAWNED]: () => this.aoSpawn(),
      [EVENTS.KICK]: (e) => {
        this.chamarRapido(false);
        this.tocarEm('chute', e.detail.position);
      },
      [EVENTS.KICK_READY]: () => this.chamarRapido(true),
      [EVENTS.KICK_CANCEL]: () => this.chamarRapido(false),
      [EVENTS.POST_HIT]: (e) => this.tocarEm('trave', e.detail.position),
      [EVENTS.GOAL]: () => this.aoGol(),
      [EVENTS.ATTEMPT_END]: () => {
        this.apagarTorcida(CONFIG.tentativas.pausaMs);
        this.mudarMomento('pausa');
      },
      [EVENTS.AREA_EXIT]: (e) => {
        const estado = this.cena.systems['game-state']?.estadoAtual() ?? this.estado;
        if (maoNaBandaToca(estado, CONFIG)) this.tocarEm('maoLateral', pontoNaBorda(e.detail.position, CONFIG));
      },
    };
    for (const [nome, fn] of Object.entries(this.ouvintes)) this.cena.addEventListener(nome, fn);

    this.aoChuteReplay = () => this.tocar('chuteReplay');
    document.querySelector('#replay')?.addEventListener('replay-chute', this.aoChuteReplay);

    this.aoPrepararCobranca = () => this.cortarTorcida();
    this.bolaEl?.addEventListener('cobranca-preparada', this.aoPrepararCobranca);

    this.carregar();
  },

  remove() {
    for (const g of GESTOS) window.removeEventListener(g, this.acordar);
    this.cena.removeEventListener('enter-vr', this.acordar);
    for (const [nome, fn] of Object.entries(this.ouvintes)) this.cena.removeEventListener(nome, fn);
    document.querySelector('#replay')?.removeEventListener('replay-chute', this.aoChuteReplay);
    this.bolaEl?.removeEventListener('cobranca-preparada', this.aoPrepararCobranca);
    for (const a of[this.ambiente, this.guizoParado, this.guizoRolando]) {
      if (a?.isPlaying) a.stop();
      a?.removeFromParent();
    }
    this.emissores.removeFromParent();
    this.fundo.disconnect();
    this.ouvinte.removeFromParent();
  },

  async carregar() {
    const loader = new THREE.AudioLoader();
    const entradas = Object.entries(CONFIG.sons.arquivos);
    await Promise.all(
      entradas.map(async ([nome, s]) => {
        try {
          this.buffers[nome] = await loader.loadAsync(CONFIG.sons.pasta + s.arquivo);
        } catch (erro) {
          console.warn(`[sons] não carregou ${s.arquivo}`, erro);
        }
      }),
    );
    // Gravações opcionais do túnel: carregam se o arquivo estiver na pasta, sem aviso se faltar.
    await Promise.all(
      Object.entries(CONFIG.sons.opcionais ?? {}).map(async ([nome, s]) => {
        try {
          this.buffers[nome] = await loader.loadAsync(CONFIG.sons.pasta + s.arquivo);
        } catch {
          if (DEBUG) console.info(`[sons] gravação opcional ausente: ${s.arquivo}`);
        }
      }),
    );
    this.montarFixos();
    if (DEBUG) console.log(`[sons] ${Object.keys(this.buffers).length} de ${entradas.length} sons carregados`);
  },

  posicional(nome) {
    const a = new THREE.PositionalAudio(this.ouvinte);
    a.setRefDistance(CONFIG.sons.arquivos[nome].distanciaReferencia ?? CONFIG.sons.distanciaReferencia);
    a.setMaxDistance(CONFIG.sons.distanciaMaxima);
    a.setRolloffFactor(CONFIG.sons.rolloff);
    a.setDistanceModel('inverse');
    a.panner.panningModel = 'HRTF';
    a.setBuffer(this.buffers[nome]);
    a.setVolume(volumeDoSom(nome, CONFIG));
    return a;
  },

  montarFixos() {
    if (this.buffers.ambiente) {
      this.ambiente = new THREE.Audio(this.ouvinte);
      this.ambiente.setBuffer(this.buffers.ambiente);
      this.ambiente.setLoop(true);
      this.ambiente.setVolume(0);
      this.filtro = this.contexto.createBiquadFilter();
      this.filtro.type = 'lowpass';
      this.filtro.frequency.value = SEM_FILTRO;
      this.ambiente.setFilter(this.filtro);
      this.mandarParaOFundo(this.ambiente, 'ambiente');
    }
    const bola = this.bolaEl?.object3D;
    if (bola && this.buffers.guizoParado) {
      this.guizoParado = this.posicional('guizoParado');
      const [de, ate] = CONFIG.sons.arquivos.guizoParado.laco;
      this.guizoParado.setLoop(true);
      this.guizoParado.setLoopStart(de);
      this.guizoParado.setLoopEnd(ate);
      bola.add(this.guizoParado);
    }
    if (bola && this.buffers.guizoRolando) {
      this.guizoRolando = this.posicional('guizoRolando');
      this.guizoRolando.setLoop(true);
      bola.add(this.guizoRolando);
    }
    this.ajustarAmbiente();
  },

  aoMudarEstado(estado) {
    this.estado = estado;
    this.rumoAoCampo = false;
    if (!ehFaseJogavel(estado)) {
      this.momento = 'pausa';
      this.proximaBatida = Infinity;
    }
    this.ajustarAmbiente();
  },

  // A bola emite ball-spawned dentro do state-change, antes de este componente ouvir a troca:
  // por isso o estado vem do game-state, e não de this.estado.
  aoSpawn() {
    this.cortarTorcida();
    this.estado = this.cena.systems['game-state'].estadoAtual();
    if (!ehFaseJogavel(this.estado)) return;
    this.mudarMomento('jogada');
    this.tocarEm('apito', posicaoApito(CONFIG));
  },

  aoGol() {
    this.cortarTorcida();
    this.torcida = this.tocar('torcida');
    this.mudarMomento('pausa');
  },

  cortarTorcida() {
    this.apagarTorcida(CONFIG.sons.arquivos.torcida.corteMs);
  },

  apagarTorcida(emMs) {
    const a = this.torcida;
    if (!a?.isPlaying) return;
    const agora = this.contexto.currentTime;
    const fim = agora + emMs / 1000;
    const inicio = Math.max(agora, fim - CONFIG.sons.arquivos.torcida.fadeMs / 1000);
    const ganho = a.gain.gain;
    ganho.cancelScheduledValues(agora);
    ganho.setValueAtTime(ganho.value, inicio);
    ganho.linearRampToValueAtTime(0, fim);
    a.source.stop(fim);
  },

  // Com o chute preparado, o chamador bate logo e depois mais rápido, para guiar a mira.
  chamarRapido(ligado) {
    if (this.mirando === ligado) return;
    this.mirando = ligado;
    if (ligado && this.chamadorLigado()) this.proximaBatida = this.contexto.currentTime * 1000 + 150;
  },

  // momento: 'jogada', 'pausa' ou 'escuta' (apresentação dos sons: torcida baixa, sem chamador automático).
  mudarMomento(momento) {
    if (momento !== 'jogada') this.mirando = false;
    this.momento = momento;
    this.proximaBatida = this.chamadorLigado() ? this.contexto.currentTime * 1000 + 1500 : Infinity;
    this.ajustarAmbiente();
  },

  chamadorLigado() {
    return this.momento === 'jogada' && chamadorAutomatico(this.bolaEl?.components.ball?.modo, CONFIG);
  },

  ajustarAmbiente() {
    if (!this.ambiente || !this.estado) return;
    if (!this.ambiente.isPlaying) this.ambiente.play();
    const agora = this.contexto.currentTime;
    const fim = agora + CONFIG.sons.ambiente.transicaoMs / 1000;
    const ganho = this.ambiente.gain.gain;
    const forcado = this.ambienteForcado;
    const volume = forcado?.volume ?? volumeAmbiente(this.estado, CONFIG, this.rumoAoCampo);
    const filtro = forcado ? forcado.filtro : filtroAmbiente(this.estado, CONFIG, this.rumoAoCampo);
    const alvo = volume * CONFIG.sons.arquivos.ambiente.volume;
    ganho.cancelScheduledValues(agora);
    ganho.setValueAtTime(ganho.value, agora);
    ganho.linearRampToValueAtTime(alvo, fim);
    const freq = this.filtro.frequency;
    freq.cancelScheduledValues(agora);
    freq.setValueAtTime(freq.value, agora);
    freq.exponentialRampToValueAtTime(filtro ?? SEM_FILTRO, fim);
  },

  // O túnel do tempo controla o estádio ao longe: { volume, filtro } (filtro null = aberto).
  // Com null, o ambiente volta a seguir o estado.
  forcarAmbiente(alvo) {
    this.ambienteForcado = alvo ? { volume: alvo.volume ?? null, filtro: alvo.filtro ?? null } : null;
    this.ajustarAmbiente();
  },

  // Som em laço preso a um objeto (a bola de demonstração da apresentação dos sons).
  // Devolve o áudio para quem chamou parar com pararPreso().
  tocarPreso(nome, objeto3D, opcoes = {}) {
    if (!this.buffers[nome] || !objeto3D || this.contexto.state !== 'running') return null;
    const a = this.posicional(nome);
    this.aplicarOpcoes(a, nome, opcoes);
    a.setLoop(true);
    const laco = CONFIG.sons.arquivos[nome].laco;
    if (laco) {
      a.setLoopStart(laco[0]);
      a.setLoopEnd(laco[1]);
    }
    objeto3D.add(a);
    a.play();
    return a;
  },

  pararPreso(a) {
    if (!a) return;
    if (a.isPlaying) a.stop();
    a.removeFromParent();
  },

  // Som sem posição (estéreo, igual nos dois ouvidos).
  tocar(nome) {
    if (!this.buffers[nome]) return;
    const a = new THREE.Audio(this.ouvinte);
    a.setBuffer(this.buffers[nome]);
    a.setVolume(volumeDoSom(nome, CONFIG));
    this.mandarParaOFundo(a, nome);
    this.disparar(a, nome);
    return a;
  },

  mandarParaOFundo(a, nome) {
    if (!CONFIG.sons.foraDosEfeitos.includes(nome)) return;
    a.gain.disconnect();
    a.gain.connect(this.fundo);
  },

  abaixarFundo(ligado) {
    const { abaixarFundoDb, abaixarMs, soltarMs } = CONFIG.falas;
    const agora = this.contexto.currentTime;
    const alvo = ligado ? 10 ** (-abaixarFundoDb / 20) : 1;
    const ganho = this.fundo.gain;
    ganho.cancelScheduledValues(agora);
    ganho.setValueAtTime(ganho.value, agora);
    ganho.linearRampToValueAtTime(alvo, agora + (ligado ? abaixarMs : soltarMs) / 1000);
  },

  // Som posicional, tocado uma vez num ponto do mundo.
  // opcoes: { volume (multiplica o do config), filtro (passa-baixa em Hz, para um som abafado) }.
  tocarEm(nome, pos, opcoes = {}) {
    if (!this.buffers[nome] || !pos) return;
    const a = this.posicional(nome);
    this.aplicarOpcoes(a, nome, opcoes);
    a.position.set(pos.x, pos.y ?? 0, pos.z);
    this.emissores.add(a);
    this.disparar(a, nome);
  },

  aplicarOpcoes(a, nome, { volume = 1, filtro = null }) {
    a.setVolume(volumeDoSom(nome, CONFIG) * volume);
    if (!filtro) return;
    const f = this.contexto.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filtro;
    a.setFilter(f);
  },

  disparar(a, nome) {
    const trecho = CONFIG.sons.arquivos[nome].trecho;
    if (trecho) {
      a.offset = trecho[0];
      a.duration = trecho[1] - trecho[0];
    }
    a.onEnded = () => {
      a.isPlaying = false;
      a.removeFromParent();
    };
    a.play();
  },

  tick() {
    if (!this.guizoParado && !this.guizoRolando) return;
    const bola = this.bolaEl?.components.ball;
    const visivel = this.bolaEl?.object3D.visible;
    const estadoBola = visivel ? bola?.estadoBola : null;
    const modo = bola?.modo;

    this.ligar(this.guizoParado, guizoParadoToca(this.estado, estadoBola, modo, CONFIG));
    const rolando = guizoRolandoToca(this.estado, estadoBola, modo);
    this.ligar(this.guizoRolando, rolando);
    if (rolando) {
      const v = bola.estadoBola === 'esperando' ? CONFIG.bola.velocidadePasseio : bola.velocidade();
      this.guizoRolando.setVolume(volumeDoSom('guizoRolando', CONFIG) * ganhoRolando(v, CONFIG));
    }

    const agoraMs = this.contexto.currentTime * 1000;
    if (this.momento === 'jogada' && agoraMs >= this.proximaBatida) {
      const { intervalo, intervaloMirando, entreBatidas } = CONFIG.sons.chamador;
      this.proximaBatida = agoraMs + (this.mirando ? intervaloMirando : intervalo);
      const [esquerda, direita] = batidasDasTraves(CONFIG);
      this.tocarEm('trave', esquerda);
      setTimeout(() => {
        if (this.momento === 'jogada') this.tocarEm('trave', direita);
      }, entreBatidas);
    }
  },

  ligar(audio, tocar) {
    if (!audio || this.contexto.state !== 'running') return;
    if (tocar && !audio.isPlaying) audio.play();
    else if (!tocar && audio.isPlaying) audio.stop();
  },
});
