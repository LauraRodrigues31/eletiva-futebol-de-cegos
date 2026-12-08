export function ligarSombras(renderer) {
  if (!renderer) return false;
  const mapa = renderer.shadowMap;
  if (!mapa.enabled) {
    mapa.enabled = true;
    mapa.type = THREE.PCFShadowMap;
    mapa.autoUpdate = false;
  }
  return true;
}

export function atualizarSombras(renderer) {
  if (renderer?.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
}
