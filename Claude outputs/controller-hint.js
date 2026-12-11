/**
 * controller-hint
 * Rótulo flutuante preso a um botão do controle (Quest 3), sem caixa de fundo.
 * Mostra um anel pulsando sobre o botão + um texto curto acima dele.
 *
 * Uso (vários por controle, usando o sufixo __nome):
 *
 * <a-entity id="rightHand" meta-touch-controls="hand: right"
 *   controller-hint__trigger="text: Chutar; position: 0 -0.02 -0.03; hideOn: triggerdown"
 *   controller-hint__a="text: Passar; position: 0.01 0.005 0.01; hideOn: abuttondown">
 * </a-entity>
 *
 * Mostrar/esconder por código:
 *   rightHand.emit('hint-show')   // se showOn: hint-show
 *   rightHand.components['controller-hint__a'].hide()
 *
 * Eventos de botão do Quest (emitidos no próprio controle):
 *   triggerdown, gripdown, abuttondown, bbuttondown, xbuttondown, ybuttondown,
 *   thumbstickdown, thumbstickmoved
 */
AFRAME.registerComponent('controller-hint', {
  schema: {
    text:     { type: 'string', default: '' },
    // posição do botão no espaço local do controle (metros) — ajustar a olho
    position: { type: 'vec3', default: { x: 0, y: 0.01, z: 0 } },
    lift:     { type: 'number', default: 0.05 },   // altura do texto acima do botão
    color:    { type: 'color',  default: '#FFD93D' },
    size:     { type: 'number', default: 0.16 },   // largura do bloco de texto (m)
    autoShow: { type: 'boolean', default: true },
    showOn:   { type: 'string', default: '' },     // evento no controle que mostra a dica
    hideOn:   { type: 'string', default: '' },     // evento no controle que esconde a dica
    timeout:  { type: 'number', default: 0 }       // ms; 0 = não some sozinho
  },

  init: function () {
    var d = this.data;
    this.timer = null;
    this.hideTimer = null;

    // raiz da dica, na posição do botão
    var root = this.hint = document.createElement('a-entity');
    root.setAttribute('position', d.position);
    root.setAttribute('scale', '0.001 0.001 0.001');
    root.setAttribute('visible', false);

    // anel pulsando sobre o botão (deitado, normal apontando pra cima)
    var ring = document.createElement('a-ring');
    ring.setAttribute('radius-inner', 0.009);
    ring.setAttribute('radius-outer', 0.012);
    ring.setAttribute('rotation', '-90 0 0');
    ring.setAttribute('material', { color: d.color, shader: 'flat', side: 'double', transparent: true, opacity: 0.9 });
    ring.setAttribute('animation', {
      property: 'scale', from: '1 1 1', to: '1.7 1.7 1.7',
      dir: 'alternate', loop: true, dur: 650, easing: 'easeInOutSine'
    });
    root.appendChild(ring);

    // texto sempre virado pro jogador
    var label = document.createElement('a-entity');
    label.setAttribute('position', { x: 0, y: d.lift, z: 0 });
    label.setAttribute('look-at', '[camera]');
    label.setAttribute('text', {
      value: d.text, align: 'center', color: d.color,
      width: d.size, wrapCount: 14, shader: 'msdf', side: 'double'
    });
    root.appendChild(label);

    this.el.appendChild(root);

    // eventos
    this.onShow = this.show.bind(this);
    this.onHide = this.hide.bind(this);
    if (d.showOn) this.el.addEventListener(d.showOn, this.onShow);
    if (d.hideOn) this.el.addEventListener(d.hideOn, this.onHide);

    if (d.autoShow) this.show();
  },

  show: function () {
    clearTimeout(this.timer);
    clearTimeout(this.hideTimer);
    this.hint.removeAttribute('animation__out');
    this.hint.setAttribute('visible', true);
    this.hint.setAttribute('animation__in', {
      property: 'scale', to: '1 1 1', dur: 250, easing: 'easeOutBack'
    });
    if (this.data.timeout > 0) {
      this.timer = setTimeout(this.hide.bind(this), this.data.timeout);
    }
  },

  hide: function () {
    var hint = this.hint;
    clearTimeout(this.timer);
    hint.removeAttribute('animation__in');
    hint.setAttribute('animation__out', {
      property: 'scale', to: '0.001 0.001 0.001', dur: 200, easing: 'easeInQuad'
    });
    this.hideTimer = setTimeout(function () { hint.setAttribute('visible', false); }, 220);
  },

  remove: function () {
    clearTimeout(this.timer);
    clearTimeout(this.hideTimer);
    if (this.data.showOn) this.el.removeEventListener(this.data.showOn, this.onShow);
    if (this.data.hideOn) this.el.removeEventListener(this.data.hideOn, this.onHide);
    if (this.hint.parentNode) this.hint.parentNode.removeChild(this.hint);
  }
});
