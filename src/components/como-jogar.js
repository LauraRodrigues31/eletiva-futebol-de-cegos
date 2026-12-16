import { CONFIG } from '../config.js';
import { posicaoCabeca, noOculos } from '../head.js';
import { alturaDoTexto } from '../logic/cobranca.js';
import { texturaAlfa } from '../visual/canvas.js';
import {
  etapaDoComoJogar,
  parteDaEtapa,
  ladoDoControle,
  textoDaEtapa,
  alturasDaDemo,
  setaNoChao,
  formaDaSeta,
  alfaDoTraco,
  alfaDaCabeca,
  partesDaSeta,
  tempoDoAperto,
} from '../logic/como-jogar.js';

const CABECA = new THREE.Vector3();
const CENTRO = new THREE.Vector3();
const TAMANHO = new THREE.Vector3();
const TEXTO = { entrelinha: 1.3, respiroPx: 24, pxPorMetro: 1024 };
const GIRO = { direito: 90, esquerdo: -90 };
const MODELO = { direito: 'controleDireito', esquerdo: 'controleEsquerdo' };
const FALA_DA_ETAPA = { preparar: 'f1_06_preparar', chutar: 'f1_07_mirar_chutar' };

function pecaDaSeta(largura, altura, deslocamento, alfa) {
  const { pxPorMetro, ordem } = CONFIG.comoJogar.seta;
  const px = (m) => Math.max(4, Math.round(m * pxPorMetro));
  const textura = texturaAlfa(px(largura), px(altura), alfa).textura;
  const material = new THREE.MeshBasicMaterial({
    color: CONFIG.ondas.cor,
    map: textura,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
  });
  const geometria = new THREE.PlaneGeometry(largura, altura).translate(deslocamento, 0, 0).rotateX(-Math.PI / 2);
  const malha = new THREE.Mesh(geometria, material);
  malha.renderOrder = ordem;
  malha.frustumCulled = false;
  return malha;
}

function criarSeta() {
  const forma = formaDaSeta(CONFIG.comoJogar.seta);
  const { alcance, recuoCabeca, meiaAltura, espessura } = forma;
  const larguraCabeca = recuoCabeca + alcance;

  const cauda = pecaDaSeta(alcance, 2 * alcance, -alcance / 2, (x, y) =>
    alfaDoTraco(Math.hypot(((x - 1) / 2) * alcance, y * alcance), espessura),
  );
  const meio = pecaDaSeta(1, 2 * alcance, 0.5, (_x, y) => alfaDoTraco(Math.abs(y) * alcance, espessura));
  const cabeca = pecaDaSeta(larguraCabeca, 2 * meiaAltura, (alcance - recuoCabeca) / 2, (x, y) =>
    alfaDaCabeca(-recuoCabeca + ((x + 1) / 2) * larguraCabeca, y * meiaAltura, forma),
  );

  const corpo = new THREE.Group();
  corpo.add(cauda, meio, cabeca);
  const grupo = new THREE.Group();
  grupo.add(corpo);
  grupo.visible = false;
  grupo.position.y = CONFIG.comoJogar.seta.altura;
  return { forma, grupo, corpo, meio, cabeca, pecas: [cauda, meio, cabeca] };
}

AFRAME.registerComponent('como-jogar', {
  init() {
    this.cena = this.el.sceneEl;
    this.etapa = undefined;
    this.alturaPainel = 0;
    this.meiaAlturaModelo = 0;
    this.inicio = 0;
    this.mixer = null;
    this.clipes = [];
    this.acao = null;
    this.lado = ladoDoControle(CONFIG.chute.maos);
    this.bolaEl = document.querySelector('#bola');
    this.rigEl = document.querySelector('#rig');

    this.seta = criarSeta();
    this.cena.object3D.add(this.seta.grupo);
    this.criarDemonstracao();
  },

  criarDemonstracao() {
    const c = CONFIG.comoJogar.controle;
    const p = CONFIG.comoJogar.painel;

    this.demo = document.createElement('a-entity');
    this.demo.setAttribute('visible', false);
    this.demo.object3D.position.set(0, 0, -c.distancia);

    const inclinado = document.createElement('a-entity');
    inclinado.object3D.rotation.x = THREE.MathUtils.degToRad(c.inclinacao);
    inclinado.object3D.scale.setScalar(c.escala);

    this.modelo = document.createElement('a-entity');
    this.modelo.object3D.rotation.y = THREE.MathUtils.degToRad(GIRO[this.lado]);
    this.aoCarregar = () => this.prepararModelo();
    this.modelo.addEventListener('model-loaded', this.aoCarregar);
    this.modelo.setAttribute('controle-cores', { brilho: c.brilho });
    this.modelo.setAttribute('gltf-model', CONFIG.modelos[MODELO[this.lado]]);

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: p.largura,
      altura: 0.1,
      tamanhoFonte: p.tamanhoFonte,
      cor: c.cor,
      fundo: '#0d1b2a',
      opacidadeFundo: 0.88,
      opacidade: 0,
      sobreTudo: true,
      ordem: c.ordem + 1,
    });

    inclinado.appendChild(this.modelo);
    this.demo.append(inclinado, this.painel);
    document.querySelector('#camera').appendChild(this.demo);
  },

  prepararModelo() {
    const malha = this.modelo.getObject3D('mesh');
    if (!malha) return;
    const { ordem } = CONFIG.comoJogar.controle;
    malha.traverse((m) => {
      if (!m.isMesh) return;
      m.renderOrder = ordem;
      m.frustumCulled = false;
      m.material.transparent = true;
      m.material.depthTest = true;
      m.material.depthWrite = true;
      m.material.needsUpdate = true;
    });
    this.centralizar(malha);
    this.mixer = new THREE.AnimationMixer(malha);
    this.clipes = malha.animations ?? [];
    this.tocar(parteDaEtapa(this.etapa));
  },

  centralizar(malha) {
    this.modelo.object3D.updateWorldMatrix(true, true);
    const inversa = new THREE.Matrix4().copy(this.modelo.object3D.matrixWorld).invert();
    const matriz = new THREE.Matrix4();
    const parcial = new THREE.Box3();
    const caixa = new THREE.Box3();
    malha.traverse((m) => {
      if (!m.isMesh) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      parcial.copy(m.geometry.boundingBox).applyMatrix4(matriz.multiplyMatrices(inversa, m.matrixWorld));
      caixa.union(parcial);
    });
    if (caixa.isEmpty()) return;
    malha.position.sub(caixa.getCenter(CENTRO));
    this.meiaAlturaModelo = (caixa.getSize(TAMANHO).y / 2) * CONFIG.comoJogar.controle.escala;
  },

  situacao() {
    const bola = this.bolaEl?.components?.ball;
    return {
      fase: this.cena.systems['game-state']?.estadoAtual() ?? null,
      tentativa: this.cena.systems['game-state']?.tentativaAtual() ?? 0,
      pausa: this.cena.systems.tentativas?.ciclo === 'pausa',
      estadoBola: bola?.estadoBola,
      proximidade: bola?.estadoProximidade,
      preparado: Boolean(this.rigEl?.components?.kicker?.preparado),
    };
  },

  tick(t) {
    const etapa = etapaDoComoJogar(this.situacao(), CONFIG);
    if (etapa !== this.etapa) {
      this.inicio = t;
      this.etapa = etapa;
      this.aplicar(etapa);
    }
    if (this.alturaPainel || this.demoVisivel) this.posicionar();
    const decorrido = t - this.inicio;
    if (etapa === 'andar') this.atualizarSeta(decorrido);
    if (this.acao) {
      const { periodoApertoMs } = CONFIG.comoJogar.controle;
      this.mixer.setTime(tempoDoAperto(decorrido, this.acao.getClip().duration, periodoApertoMs));
    }
  },

  aplicar(etapa) {
    const parte = parteDaEtapa(etapa);
    this.seta.grupo.visible = false;
    this.demoVisivel = Boolean(parte);
    this.demo.setAttribute('visible', this.demoVisivel);
    this.tocar(parte);

    const falada = this.cena.systems.locutor?.textoSubstituido(FALA_DA_ETAPA[etapa]);
    const texto = falada ? '' : textoDaEtapa(etapa, CONFIG);
    if (!texto) {
      this.alturaPainel = 0;
      this.painel.setAttribute('painel-texto', 'opacidade', 0);
      if (this.demoVisivel) this.posicionar();
      return;
    }
    const { tamanhoFonte } = CONFIG.comoJogar.painel;
    this.alturaPainel = alturaDoTexto(texto, { tamanhoFonte, ...TEXTO });
    this.painel.setAttribute('painel-texto', { texto, altura: this.alturaPainel, opacidade: 1 });
    this.posicionar();
  },

  posicionar() {
    const camera = this.cena.camera;
    const naTela = !noOculos(this.cena) && camera?.isPerspectiveCamera;
    const { distancia } = CONFIG.comoJogar.controle;
    const meiaAltura = naTela ? Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distancia : null;
    const { texto, controle } = alturasDaDemo(meiaAltura, this.alturaPainel, this.meiaAlturaModelo, CONFIG);
    this.demo.object3D.position.y = controle;
    this.painel.object3D.position.y = texto - controle;
  },

  tocar(parte) {
    this.acao?.stop();
    this.acao = null;
    const cores = { grip: '', gatilho: '' };
    if (parte) cores[parte] = CONFIG.comoJogar.controle.cor;
    this.modelo.setAttribute('controle-cores', cores);
    if (!parte || !this.mixer) return;
    const clipe = THREE.AnimationClip.findByName(this.clipes, `${this.lado}_${parte}_pressionar`);
    if (!clipe) return;
    this.acao = this.mixer.clipAction(clipe);
    this.acao.play();
  },

  atualizarSeta(decorrido) {
    const { forma, grupo, corpo, meio, cabeca, pecas } = this.seta;
    const bola = this.bolaEl?.object3D.position;
    posicaoCabeca(this.cena, CABECA);
    const seta = bola ? setaNoChao({ x: CABECA.x, z: CABECA.z }, { x: bola.x, z: bola.z }, decorrido, CONFIG) : null;
    const partes = seta ? partesDaSeta(seta.comprimento, forma) : null;
    grupo.visible = Boolean(partes?.escala);
    if (!grupo.visible) return;

    grupo.position.set(seta.origem.x, CONFIG.comoJogar.seta.altura, seta.origem.z);
    grupo.rotation.y = seta.angulo;
    corpo.scale.setScalar(partes.escala);
    meio.visible = partes.meio > 0;
    meio.scale.x = Math.max(partes.meio, 1e-4);
    cabeca.position.x = partes.meio + forma.recuoCabeca;
    for (const peca of pecas) peca.material.opacity = seta.opacidade;
  },

  remove() {
    this.modelo.removeEventListener('model-loaded', this.aoCarregar);
    this.mixer?.stopAllAction();
    this.demo.remove();
    this.seta.grupo.removeFromParent();
    for (const peca of this.seta.pecas) {
      peca.geometry.dispose();
      peca.material.map.dispose();
      peca.material.dispose();
    }
  },
});
