export function posicaoCabeca(sceneEl, alvo) {
  const camera = sceneEl.camera;
  if (!camera) return alvo.set(0, 0, 0);
  return camera.getWorldPosition(alvo);
}

// Óculos de verdade (sessão WebXR). O botão do A-Frame no computador também liga o 'vr-mode',
// mas aí é só tela cheia: a tela, o mouse e os quadros nos cantos continuam valendo.
export function noOculos(sceneEl) {
  return sceneEl.is('vr-mode') && Boolean(sceneEl.xrSession);
}
