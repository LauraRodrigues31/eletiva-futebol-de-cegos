// Um atleta de futebol de cinco feito de formas simples, uniformizado: camisa com número, calção,
// meião, chuteira, braços, cabeça, cabelo e, quando joga de linha, a venda. Genérico de propósito:
// não é retrato de ninguém. Frente para +z, pés em y = 0.
// material(cor, opcoes) decide o tipo de material (de pulso no túnel, básico na saída).

import { texturaNumero } from './tunel-texturas.js';

const PADRAO = {
  camisa: '#ffd21f',
  numeroCor: '#0d6b34',
  calcao: '#1d3f8f',
  meiao: '#f2f2f2',
  chuteira: '#141414',
  pele: '#8a5a3c',
  cabelo: '#1c1410',
  venda: false,
  numero: null,
  luvas: null,
  // numeroFrente: o número grande também no peito (para quem vê o atleta de frente, como na saída).
  numeroFrente: false,
};

function peca(pai, geometria, material, [x, y, z], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Mesh(geometria, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  pai.add(m);
  return m;
}

export function criarAtletaUniformizado(material, opcoes = {}, altura = 1.75) {
  const o = { ...PADRAO, ...opcoes };
  const k = altura / 1.75;
  const g = new THREE.Group();
  const corpo = new THREE.Group();
  g.add(corpo);
  const camisa = material(o.camisa);
  const calcao = material(o.calcao);
  const meiao = material(o.meiao);
  const chuteira = material(o.chuteira);
  const pele = material(o.pele);
  const cabelo = material(o.cabelo);
  const maos = o.luvas ? material(o.luvas) : pele;

  // Pernas: coxa (pele), canela (meião) e chuteira.
  for (const s of [-1, 1]) {
    const x = s * 0.1 * k;
    peca(corpo, new THREE.CapsuleGeometry(0.068 * k, 0.3 * k, 4, 10), pele, [x, 0.72 * k, 0]);
    peca(corpo, new THREE.CapsuleGeometry(0.058 * k, 0.3 * k, 4, 10), meiao, [x, 0.3 * k, 0]);
    peca(corpo, new THREE.BoxGeometry(0.1 * k, 0.07 * k, 0.24 * k), chuteira, [x, 0.035 * k, 0.04 * k]);
  }
  // Calção e camisa.
  peca(corpo, new THREE.CylinderGeometry(0.17 * k, 0.19 * k, 0.24 * k, 14), calcao, [0, 0.9 * k, 0]);
  peca(corpo, new THREE.CapsuleGeometry(0.175 * k, 0.32 * k, 6, 14), camisa, [0, 1.2 * k, 0]).scale.set(1.12, 1, 0.78);
  // Braços: manga da camisa e antebraço.
  for (const s of [-1, 1]) {
    const x = s * 0.25 * k;
    peca(corpo, new THREE.CapsuleGeometry(0.055 * k, 0.16 * k, 4, 10), camisa, [x, 1.3 * k, 0], [0, 0, s * 0.2]);
    peca(corpo, new THREE.CapsuleGeometry(0.045 * k, 0.24 * k, 4, 10), maos, [x + s * 0.05 * k, 1.04 * k, 0.02 * k], [0, 0, s * 0.12]);
  }
  // Pescoço, cabeça e cabelo.
  peca(corpo, new THREE.CylinderGeometry(0.05 * k, 0.055 * k, 0.08 * k, 10), pele, [0, 1.48 * k, 0]);
  const cabeca = peca(corpo, new THREE.SphereGeometry(0.105 * k, 18, 14), pele, [0, 1.6 * k, 0]);
  cabeca.scale.set(0.92, 1.08, 1);
  peca(cabeca, new THREE.SphereGeometry(0.108, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), cabelo, [0, 0.012, -0.01]);

  if (o.numero !== null && o.numero !== undefined) {
    const mat = material('#ffffff', { map: texturaNumero(o.numero, o.numeroCor), transparent: true });
    peca(corpo, new THREE.PlaneGeometry(0.2 * k, 0.2 * k), mat, [0, 1.22 * k, -0.148 * k], [0, Math.PI, 0]);
    if (o.numeroFrente) peca(corpo, new THREE.PlaneGeometry(0.18 * k, 0.18 * k), mat, [0, 1.22 * k, 0.15 * k]);
    else peca(corpo, new THREE.PlaneGeometry(0.11 * k, 0.11 * k), mat, [0.07 * k, 1.3 * k, 0.15 * k]);
  }
  if (o.venda) {
    const faixa = material('#0b0b0b');
    peca(cabeca, new THREE.CylinderGeometry(0.112, 0.112, 0.045, 20, 1, true), faixa, [0, 0.01, 0]).material.side = THREE.DoubleSide;
    peca(cabeca, new THREE.BoxGeometry(0.15, 0.05, 0.03), faixa, [0, 0.01, 0.1]);
  }
  return { grupo: g, corpo, cabeca };
}
