import { CONFIG } from '../config.js';
import { avisoDoChute } from '../logic/aviso-chute.js';
import { alturaDoTexto } from '../logic/cobranca.js';

const AVISO = { largura: 0.46, y: -0.22, distancia: 1.1, tamanhoFonte: 34, entrelinha: 1.3, respiroPx: 24, pxPorMetro: 1024, ordem: 1005 };

AFRAME.registerComponent('aviso-chute', {
  init() {
    this.chave = '';
    this.kickerEl = document.querySelector('#rig');
    this.bolaEl = document.querySelector('#bola');

    this.painel = document.createElement('a-entity');
    this.painel.setAttribute('painel-texto', {
      texto: '',
      largura: AVISO.largura,
      altura: 0.1,
      tamanhoFonte: AVISO.tamanhoFonte,
      cor: CONFIG.chute.aviso.cores.normal,
      fundo: '#0d1b2a',
      opacidadeFundo: 0.88,
      opacidade: 0,
      sobreTudo: true,
      ordem: AVISO.ordem,
    });
    this.painel.object3D.position.set(0, AVISO.y, -AVISO.distancia);
    document.querySelector('#camera').appendChild(this.painel);
  },

  remove() {
    this.painel.remove();
  },

  tick() {
    const preparado = this.kickerEl?.components?.kicker?.preparado ?? null;
    const bola = this.bolaEl?.components?.ball;
    const falado = this.el.sceneEl.systems.locutor?.textoSubstituido('cont_3');
    const aviso = falado ? null : avisoDoChute(bola?.fase ?? null, preparado, bola?.prazoRestante ?? null, CONFIG);
    const chave = aviso ? `${aviso.cor}|${aviso.texto}` : '';
    if (chave === this.chave) return;
    this.chave = chave;
    if (!aviso) {
      this.painel.setAttribute('painel-texto', 'opacidade', 0);
      return;
    }
    this.painel.setAttribute('painel-texto', {
      texto: aviso.texto,
      cor: aviso.cor,
      altura: alturaDoTexto(aviso.texto, AVISO),
      opacidade: 1,
    });
  },
});
