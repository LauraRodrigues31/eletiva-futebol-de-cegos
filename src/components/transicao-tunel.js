import { CONFIG } from '../config.js';
import { EVENTS } from '../events.js';
import { ESTADOS } from '../logic/state-machine.js';
import { Animador } from '../logic/animador.js';

const RAIO_ESFERA = 0.35;

AFRAME.registerComponent('transicao-tunel', {
  init() {
    this.cena = this.el.sceneEl;
    this.animador = new Animador();
    this.geracao = 0;
    this.zerar();

    this.esfera = new THREE.Mesh(
      new THREE.SphereGeometry(RAIO_ESFERA, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.esfera.renderOrder = CONFIG.falas.transicaoTunel.ordem;
    this.esfera.frustumCulled = false;
    this.esfera.visible = false;
    document.querySelector('#camera').object3D.add(this.esfera);

    // Sem replay: a transição começa quando a ficha da peneira fecha (fim da fala ou plano B).
    this.ficha = document.querySelector('#ficha');
    this.aoFecharFicha = () => (this.ativa ? this.pular() : this.comecar());
    this.aoMudarEstado = (e) => {
      if (e.detail.to === ESTADOS.RESULTADO) {
        if (!CONFIG.fluxo.ficha) this.comecar();
        return;
      }
      this.geracao += 1;
      this.animador.parar();
      this.zerar();
      this.esconder();
    };
    this.ficha?.addEventListener('ficha-fechada', this.aoFecharFicha);
    this.cena.addEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
  },

  remove() {
    this.ficha?.removeEventListener('ficha-fechada', this.aoFecharFicha);
    this.cena.removeEventListener(EVENTS.STATE_CHANGE, this.aoMudarEstado);
    this.animador.parar();
    this.esfera.removeFromParent();
    this.esfera.geometry.dispose();
    this.esfera.material.dispose();
  },

  zerar() {
    this.ativa = false;
    this.continuou = false;
    this.inicio = 0;
  },

  esconder() {
    this.esfera.visible = false;
    this.esfera.material.opacity = 0;
  },

  async comecar() {
    const { escurecerMs, esperaAntesMs, esperaDepoisMs, despedidaMaxMs } = CONFIG.falas.transicaoTunel;
    const locutor = this.cena.systems.locutor;
    const geracao = ++this.geracao;
    this.ativa = true;
    this.inicio = performance.now();
    this.esfera.visible = true;
    locutor?.parar({ fadeMs: escurecerMs });
    this.animador.animar({
      duracao: escurecerMs,
      easing: 'entrada',
      aoAtualizar: (o) => (this.esfera.material.opacity = o),
    });
    if (!(await this.animador.esperar(esperaAntesMs)) || geracao !== this.geracao) return;
    const despedida = locutor ? locutor.falar('tunel_01_despedida') : Promise.resolve();
    const limite = new Promise((resolver) => setTimeout(resolver, despedidaMaxMs));
    await Promise.race([despedida, limite]);
    if (geracao !== this.geracao) return;
    if (!(await this.animador.esperar(esperaDepoisMs)) || geracao !== this.geracao) return;
    this.continuar();
  },

  pular() {
    if (performance.now() - this.inicio < CONFIG.falas.transicaoTunel.guardaMs) return;
    this.cena.systems.locutor?.descartar('tunel_01_despedida');
    this.continuar();
  },

  continuar() {
    if (this.continuou) return;
    this.continuou = true;
    this.geracao += 1;
    this.cena.emit(EVENTS.CONTINUE);
  },

  tick(t) {
    this.animador.atualizar(t);
  },
});
