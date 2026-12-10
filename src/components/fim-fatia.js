import { EVENTS } from '../events.js';
import { textoFimFatia } from '../logic/fatia.js';
import { posicaoCabeca } from '../head.js';

// Fim do vertical slice (?fatia=1): no slice-end, um cartão na frente da pessoa, por cima da venda,
// com o placar da fase 2 e a duração da fatia. Gatilho ou Enter recarregam a página para a próxima
// pessoa. A espera antes de aceitar o gatilho evita que o último chute já pule o cartão.
const PAINEL = { largura: 1.0, altura: 0.62, tamanhoFonte: 46, distancia: 1.3, ordem: 1008 };
const ESPERA_ANTES_DE_ACEITAR_MS = 1500;
const CABECA = new THREE.Vector3();
const ROTACAO = new THREE.Quaternion();
const FRENTE = new THREE.Vector3();

AFRAME.registerComponent('fim-fatia', {
  init() {
    this.cena = this.el.sceneEl;
    this.abertoEm = null;

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: PAINEL.largura,
      altura: PAINEL.altura,
      tamanhoFonte: PAINEL.tamanhoFonte,
      cor: '#ffffff',
      fundo: '#0d1b2a',
      opacidadeFundo: 0.95,
      sobreTudo: true,
      ordem: PAINEL.ordem,
    });
    this.el.appendChild(this.painel);
    this.el.object3D.visible = false;

    this.aoFim = (e) => this.abrir(e.detail?.durationMs ?? 0);
    this.aoTeclar = (e) => {
      if (e.code === 'Enter' && !e.repeat) this.proximaPessoa();
    };
    this.aoGatilho = () => this.proximaPessoa();
    this.maos = [document.querySelector('#mao-direita'), document.querySelector('#mao-esquerda')].filter(Boolean);

    this.cena.addEventListener(EVENTS.SLICE_END, this.aoFim);
    window.addEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) mao.addEventListener('triggerdown', this.aoGatilho);
  },

  remove() {
    this.cena.removeEventListener(EVENTS.SLICE_END, this.aoFim);
    window.removeEventListener('keydown', this.aoTeclar);
    for (const mao of this.maos) mao.removeEventListener('triggerdown', this.aoGatilho);
    this.painel.remove();
  },

  abrir(duracaoMs) {
    const placar = this.cena.systems.tentativas?.placarFinal();
    const texto = textoFimFatia({ gols: placar?.gols, total: placar?.total, duracaoMs });
    this.painel.setAttribute('painel-texto', 'texto', texto);
    console.log(`[fatia] fim: ${placar?.gols ?? 0} gols em ${placar?.total ?? 0}, ${Math.round(duracaoMs / 1000)} s`);
    this.posicionarNaFrente();
    this.el.object3D.visible = true;
    this.abertoEm = performance.now();
  },

  proximaPessoa() {
    if (this.abertoEm === null) return;
    if (performance.now() - this.abertoEm < ESPERA_ANTES_DE_ACEITAR_MS) return;
    window.location.reload();
  },

  posicionarNaFrente() {
    const camera = this.cena.camera;
    posicaoCabeca(this.cena, CABECA);
    if (camera) camera.getWorldQuaternion(ROTACAO);
    else ROTACAO.identity();
    FRENTE.set(0, 0, -1).applyQuaternion(ROTACAO);
    FRENTE.y = 0;
    if (FRENTE.lengthSq() < 1e-6) FRENTE.set(0, 0, -1);
    FRENTE.normalize();

    const o = this.el.object3D;
    o.position.copy(CABECA).addScaledVector(FRENTE, PAINEL.distancia);
    o.rotation.set(0, Math.atan2(-FRENTE.x, -FRENTE.z), 0);
  },
});
