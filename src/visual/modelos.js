const cache = new Map();

export function carregarModelo(url) {
  if (!cache.has(url)) {
    cache.set(
      url,
      new Promise((resolver, rejeitar) => {
        new THREE.GLTFLoader().load(url, (gltf) => resolver(gltf.scene), undefined, rejeitar);
      }),
    );
  }
  return cache.get(url);
}

export function prepararSombras(objeto, { projeta = true, recebe = true } = {}) {
  objeto.traverse((m) => {
    if (!m.isMesh) return;
    m.castShadow = projeta;
    m.receiveShadow = recebe;
  });
  return objeto;
}

export function imagemDaCamisa(cena) {
  let imagem = null;
  cena.traverse((m) => {
    if (!imagem && m.isMesh && m.material?.map && m.material.name === 'Camisa_Web') imagem = m.material.map.image;
  });
  return imagem;
}

export function clonarCamisa(cena, textura) {
  const copia = cena.clone(true);
  copia.traverse((m) => {
    if (!m.isMesh || m.material?.name !== 'Camisa_Web') return;
    const original = m.material;
    m.material = new THREE.MeshStandardMaterial({
      name: original.name,
      map: textura,
      normalMap: original.normalMap,
      normalScale: original.normalScale?.clone() ?? new THREE.Vector2(1, 1),
      roughness: 0.78,
      metalness: 0,
      side: THREE.DoubleSide,
    });
  });
  return prepararSombras(copia);
}

export function imagemDoModelo(cena) {
  let imagem = null;
  cena.traverse((m) => {
    if (!imagem && m.isMesh && m.material?.map) imagem = m.material.map.image;
  });
  return imagem;
}

export function clonarComTextura(cena, textura) {
  const copia = cena.clone(true);
  const materiais = new Map();
  copia.traverse((m) => {
    if (!m.isMesh) return;
    if (!materiais.has(m.material)) {
      const novo = m.material.clone();
      novo.map = textura;
      materiais.set(m.material, novo);
    }
    m.material = materiais.get(m.material);
  });
  return prepararSombras(copia);
}

export function clonarChuteiras(cena, cores) {
  const copia = cena.clone(true);
  const materiais = new Map();
  const corDe = { forro: '#1a1a1a', ...cores };
  copia.traverse((m) => {
    if (!m.isMesh) return;
    const nome = m.material?.name;
    if (!materiais.has(nome)) {
      const novo = m.material.clone();
      if (corDe[nome]) novo.color.set(corDe[nome]);
      if (nome === 'cabedal') novo.roughness = 0.32;
      materiais.set(nome, novo);
    }
    m.material = materiais.get(nome);
  });
  return prepararSombras(copia);
}

export function clonarCamisetaDobrada(cena, cor) {
  const copia = cena.clone(true);
  const tom = new THREE.Color(cor);
  const materiais = new Map();
  copia.traverse((m) => {
    if (!m.isMesh) return;
    const original = m.material;
    if (!materiais.has(original)) {
      const novo = original.clone();
      novo.color.multiply(tom);
      materiais.set(original, novo);
    }
    m.material = materiais.get(original);
  });
  return prepararSombras(copia);
}

export function apoiarNoChao(objeto, afundar = 0) {
  objeto.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(objeto, true);
  objeto.position.y -= caixa.min.y + afundar;
  return objeto;
}
