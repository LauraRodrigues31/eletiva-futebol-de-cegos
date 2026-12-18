import { texturaMadeira } from './canvas.js';
import { texturaZebrada, texturaSacoCimento, texturaGranulado, texturaChapaPintada } from './tunel-texturas.js';

const MEIO = Math.PI / 2;
const BRANCO = '#ffffff';
const PARADO = [0, 0, 0];
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function sorteio(semente) {
  let s = semente >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function criarMontador() {
  const lotes = new Map();

  function juntar(material, geometria, matriz, cor) {
    const g = geometria.index ? geometria.toNonIndexed() : geometria.clone();
    g.applyMatrix4(matriz);
    if (!lotes.has(material)) lotes.set(material, { position: [], normal: [], uv: [], color: [] });
    const lote = lotes.get(material);
    for (const nome of ['position', 'normal', 'uv']) lote[nome].push(g.attributes[nome].array);
    const c = new THREE.Color(cor);
    const cores = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < cores.length; i += 3) cores.set([c.r, c.g, c.b], i);
    lote.color.push(cores);
  }

  function lugar([x, y, z], giro = 0) {
    const base = new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z);
    const peca = new THREE.Object3D();
    return (material, geometria, cor = BRANCO, pos = PARADO, rot = PARADO) => {
      peca.position.set(...pos);
      peca.rotation.set(...rot);
      peca.updateMatrix();
      juntar(material, geometria, base.clone().multiply(peca.matrix), cor);
    };
  }

  function montar(pai) {
    for (const [material, lote] of lotes) {
      const g = new THREE.BufferGeometry();
      for (const [nome, partes] of Object.entries(lote)) {
        const dados = new Float32Array(partes.reduce((n, p) => n + p.length, 0));
        let em = 0;
        for (const p of partes) {
          dados.set(p, em);
          em += p.length;
        }
        g.setAttribute(nome, new THREE.BufferAttribute(dados, nome === 'uv' ? 2 : 3));
      }
      pai.add(new THREE.Mesh(g, material));
    }
  }

  return { lugar, montar };
}

function superficie(aneis, { fecharFim = false, uv } = {}) {
  const n = aneis[0].length;
  const pontos = aneis.flat();
  const indice = [];
  for (let i = 0; i < aneis.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      indice.push(a, a + n, b, b, a + n, b + n);
    }
  }
  if (fecharFim) {
    const ultimo = (aneis.length - 1) * n;
    const centro = pontos.length;
    pontos.push(aneis.at(-1).reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(n));
    for (let j = 0; j < n; j++) indice.push(ultimo + j, centro, ultimo + ((j + 1) % n));
  }
  const g = new THREE.BufferGeometry().setFromPoints(pontos);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(pontos.flatMap(uv), 2));
  g.setIndex(indice);
  g.computeVertexNormals();
  return g;
}

function anelRetangular({ meiaLargura, z0, z1, y, raio, passos = 5 }) {
  const cantos = [
    [meiaLargura - raio, z1 - raio, 0],
    [-meiaLargura + raio, z1 - raio, MEIO],
    [-meiaLargura + raio, z0 + raio, 2 * MEIO],
    [meiaLargura - raio, z0 + raio, 3 * MEIO],
  ];
  return cantos.flatMap(([cx, cz, inicio]) =>
    Array.from({ length: passos + 1 }, (_, k) => {
      const a = inicio + (k / passos) * MEIO;
      return V(cx + Math.cos(a) * raio, y, cz + Math.sin(a) * raio);
    }),
  );
}

const entreAneis = (a, b, f) => a.map((p, i) => p.clone().lerp(b[i], f));

function tubo(pontos, raio, { segmentos = 24, lados = 10, fechado = false, tensao = 0.15 } = {}) {
  const curva = new THREE.CatmullRomCurve3(pontos.map((p) => (p.isVector3 ? p : V(...p))), fechado, 'catmullrom', tensao);
  return new THREE.TubeGeometry(curva, segmentos, raio, lados, fechado);
}

function reta(de, ate, raio, lados = 10) {
  const a = V(...de);
  const b = V(...ate);
  const g = new THREE.CylinderGeometry(raio, raio, a.distanceTo(b), lados);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  const m = a.add(b).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
}

const torno = (perfil, lados = 24) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), lados);
const bloco = (w, h, d) => new THREE.BoxGeometry(w, h, d);

function sombra(por, M, largura, fundo, [x, z] = [0, 0], giro = 0) {
  por(M.sombra, new THREE.PlaneGeometry(largura, fundo).rotateX(-MEIO), BRANCO, [x, 0.006, z], [0, giro, 0]);
}

function enxada(por, M, pos, rot) {
  const eixo = new THREE.Object3D();
  eixo.position.set(...pos);
  eixo.rotation.set(...rot);
  eixo.updateMatrix();
  const aqui = (material, g, cor) => por(material, g.applyMatrix4(eixo.matrix), cor);
  aqui(M.liso, reta([0, 0.16, 0], [0, 1.02, 0], 0.016), '#b98a55');
  aqui(M.liso, reta([0, 0.1, 0], [0, 0.34, 0], 0.021), '#5d6468');
  aqui(M.liso, tubo([[-0.055, 1.14, 0], [-0.05, 1.07, 0], [0, 1.01, 0], [0.05, 1.07, 0], [0.055, 1.14, 0]], 0.011), '#30343a');
  aqui(M.liso, reta([-0.065, 1.14, 0], [0.065, 1.14, 0], 0.016), '#30343a');
  const lamina = new THREE.PlaneGeometry(0.23, 0.3, 8, 8);
  const p = lamina.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const ponta = Math.max(0, (-y - 0.02) / 0.13);
    p.setXYZ(i, x * (1 - 0.6 * ponta * ponta), y, 1.6 * x * x - 0.02);
  }
  lamina.computeVertexNormals();
  aqui(M.duplo, lamina, '#8d979c');
}

function carrinho(por, M) {
  sombra(por, M, 1.15, 1.9, [0, -0.05]);

  const fundo = { meiaLargura: 0.17, z0: -0.24, z1: 0.24, y: 0.31, raio: 0.06 };
  const anelFundo = anelRetangular(fundo);
  const anelBoca = anelRetangular({ meiaLargura: 0.33, z0: -0.56, z1: 0.36, y: 0.61, raio: 0.11 });
  const anelBase = anelRetangular({ ...fundo, meiaLargura: 0.15, z0: -0.22, z1: 0.22, y: 0.303 });
  const chapas = [anelBoca, entreAneis(anelFundo, anelBoca, 0.5), entreAneis(anelFundo, anelBoca, 0.06), anelBase];
  por(M.chapa, superficie(chapas, { fecharFim: true, uv: (p) => [(p.x + p.z) * 1.1, p.y * 2] }));
  por(M.liso, tubo(anelBoca, 0.013, { segmentos: 72, lados: 8, fechado: true }), '#c8641c');

  const r = sorteio(17);
  const margem = entreAneis(anelFundo, anelBoca, 0.8);
  const zMonte = -0.08;
  const monte = [[0.985, 0], [0.82, 0.035], [0.6, 0.085], [0.36, 0.125], [0.15, 0.145]].map(([f, sobe]) =>
    margem.map((p) => V(p.x * f, p.y + sobe + (f < 0.9 ? (r() - 0.5) * 0.02 : 0), zMonte + (p.z - zMonte) * f)),
  );
  por(M.graoDuplo, superficie(monte, { fecharFim: true, uv: (p) => [p.x * 3, p.z * 3] }), '#cdb07a');
  enxada(por, M, [0.05, 0.63, -0.16], [-0.5, 0.5, -0.32]);

  const ferro = '#3c4248';
  for (const s of [-1, 1]) {
    const chassi = [[s * 0.075, 0.19, -0.74], [s * 0.1, 0.24, -0.5], [s * 0.17, 0.292, -0.2], [s * 0.205, 0.3, 0.22], [s * 0.265, 0.46, 0.62], [s * 0.285, 0.545, 0.92]];
    const pe = [[s * 0.2, 0.3, 0.14], [s * 0.235, 0.03, 0.2], [s * 0.24, 0.015, 0.25], [s * 0.24, 0.03, 0.31], [s * 0.232, 0.385, 0.44]];
    por(M.liso, tubo(chassi, 0.017, { segmentos: 40, tensao: 0.4 }), ferro);
    por(M.liso, reta([s * 0.272, 0.49, 0.74], [s * 0.287, 0.552, 0.945], 0.024, 14), '#151515');
    por(M.liso, tubo(pe, 0.014, { segmentos: 30 }), ferro);
    por(M.liso, reta([s * 0.078, 0.2, -0.72], [s * 0.15, 0.47, -0.43], 0.01, 8), ferro);
  }
  por(M.liso, reta([-0.237, 0.15, 0.175], [0.237, 0.15, 0.175], 0.011, 8), ferro);

  const zRoda = -0.74;
  const raio = 0.19;
  por(M.liso, new THREE.TorusGeometry(raio - 0.045, 0.045, 12, 32), '#1c1c1d', [0, raio, zRoda], [0, MEIO, 0]);
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2;
    por(M.liso, bloco(0.062, 0.012, 0.018), '#111112', [0, raio + Math.cos(a) * (raio - 0.003), zRoda + Math.sin(a) * (raio - 0.003)], [a, 0, 0]);
  }
  const aro = [[0.001, -0.02], [0.04, -0.024], [0.085, -0.008], [0.112, -0.02], [0.112, 0.02], [0.085, 0.008], [0.04, 0.024], [0.001, 0.02]];
  por(M.liso, torno(aro, 28), '#d7d3c8', [0, raio, zRoda], [0, 0, MEIO]);
  por(M.liso, new THREE.CylinderGeometry(0.014, 0.014, 0.2, 12), '#8d979c', [0, raio, zRoda], [0, 0, MEIO]);
}

function sacoDeCimento(semente) {
  const r = sorteio(semente);
  const fases = [r() * 6, r() * 6, r() * 6];
  const largura = 0.42;
  const comprimento = 0.64;
  const cortes = 18;
  const lados = 28;
  const aneis = Array.from({ length: cortes + 1 }, (_, i) => {
    const v = (i / cortes) * 2 - 1;
    const cheio = Math.pow(1 - Math.pow(Math.abs(v), 5), 0.6);
    const a = (largura / 2) * (0.95 + 0.05 * cheio);
    const b = 0.006 + 0.072 * cheio;
    return Array.from({ length: lados }, (__, j) => {
      const ang = (j / lados) * Math.PI * 2;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const ruga = cheio * 0.005 * (Math.sin(v * 9 + fases[0] + c * 3) + Math.sin(c * 8 + fases[1] + v * 4));
      return V(
        Math.sign(c) * Math.pow(Math.abs(c), 0.7) * a,
        Math.sign(s) * Math.pow(Math.abs(s), 0.72) * b + ruga,
        (v * comprimento) / 2 + 0.006 * Math.sin(c * 5 + fases[2]),
      );
    });
  });
  return superficie(aneis, { uv: (p) => [p.x / largura + 0.5, 0.5 - p.z / comprimento] });
}

function paleteDeCimento(por, M) {
  sombra(por, M, 1.35, 1.6);
  for (const x of [-0.39, 0, 0.39]) por(M.madeira, bloco(1.06, 0.095, 0.07), '#b59a7c', [x, 0.0475, 0], [0, MEIO, 0]);
  for (let k = 0; k < 6; k++) por(M.madeira, bloco(0.88, 0.02, 0.12), k % 2 ? '#cbb293' : '#bda283', [0, 0.105, -0.46 + k * 0.184]);
  const sacos = [
    [-0.215, 0.19, 0.01, 0.03], [0.215, 0.19, -0.01, -0.04],
    [0.01, 0.325, -0.22, MEIO + 0.04], [-0.01, 0.325, 0.22, MEIO - 0.05],
    [-0.03, 0.46, 0.04, 0.22],
  ];
  sacos.forEach(([x, y, z, giro], k) => por(M.saco, sacoDeCimento(31 + k * 7), k % 2 ? '#f3efe6' : BRANCO, [x, y, z], [0, giro, 0]));
}

const TIJOLO = { c: 0.21, h: 0.065, l: 0.1 };
const TONS = ['#a8573a', '#b5613f', '#964b32', '#bd6d49', '#8c4630', '#ad5e42'];

function meiaParede(por, M) {
  const r = sorteio(5);
  const junta = 0.011;
  const passo = TIJOLO.c + junta;
  const alt = TIJOLO.h + junta;
  const comprimento = 2.8;
  sombra(por, M, 0.75, 3.3, [0.05, 0]);
  for (let f = 0; f < 17; f++) {
    const degrau = Math.ceil(Math.max(0, f - 8) / 2);
    const inicio = -comprimento / 2 + degrau * passo + (f % 2 ? passo / 2 : 0);
    const y = junta + f * alt + TIJOLO.h / 2;
    let fim = inicio;
    for (let z = inicio; z + TIJOLO.c <= comprimento / 2 + 0.001; z += passo) {
      por(M.grao, bloco(TIJOLO.l, TIJOLO.h, TIJOLO.c), TONS[Math.floor(r() * TONS.length)], [(r() - 0.5) * 0.006, y, z + TIJOLO.c / 2], [0, (r() - 0.5) * 0.02, 0]);
      fim = z + TIJOLO.c;
    }
    por(M.grao, bloco(TIJOLO.l - 0.018, alt, fim - inicio - 0.01), '#b3ab9c', [0, y - junta / 2, (inicio + fim) / 2]);
  }
}

function pilhaDeTijolos(por, M) {
  const r = sorteio(9);
  const um = (x, y, z, giro, tombo = 0) => por(M.grao, bloco(TIJOLO.c, TIJOLO.h, TIJOLO.l), TONS[Math.floor(r() * TONS.length)], [x, y, z], [tombo, giro, 0]);
  sombra(por, M, 1.05, 0.95);
  for (let f = 0; f < 7; f++) {
    const y = TIJOLO.h / 2 + f * (TIJOLO.h + 0.002);
    for (let k = 0; k < (f === 6 ? 3 : 8); k++) {
      const a = (k % 4) * 0.107 - 0.16 + (r() - 0.5) * 0.006;
      const b = k < 4 ? -0.108 : 0.108;
      const torto = (r() - 0.5) * 0.05;
      if (f % 2) um(a, y, b, MEIO + torto);
      else um(b, y, a, torto);
    }
  }
  sombra(por, M, 0.4, 0.26, [0.48, 0.12], 0.5);
  um(0.48, TIJOLO.h / 2, 0.12, 0.5);
  sombra(por, M, 0.4, 0.26, [0.38, 0.4], -0.9);
  um(0.38, TIJOLO.l / 2, 0.4, -0.9, MEIO);
}

function balde(por, M, pos, cor = '#23262a') {
  const [x, y, z] = pos;
  por(M.duplo, torno([[0.001, 0.006], [0.1, 0.006], [0.108, 0.02], [0.142, 0.25], [0.15, 0.25], [0.15, 0.266], [0.14, 0.266]], 26), cor, pos);
  por(M.liso, tubo([[-0.148, 0.245, 0], [-0.13, 0.17, 0.1], [0, 0.12, 0.155], [0.13, 0.17, 0.1], [0.148, 0.245, 0]], 0.004, { lados: 6, tensao: 0.5 }), '#9aa3a8', pos);
  por(M.grao, new THREE.CircleGeometry(0.128, 22).rotateX(-MEIO), '#8f8c85', [x, y + 0.17, z]);
}

function masseira(por, M) {
  sombra(por, M, 0.85, 1.1);
  const fundo = anelRetangular({ meiaLargura: 0.2, z0: -0.31, z1: 0.31, y: 0.012, raio: 0.05 });
  const boca = anelRetangular({ meiaLargura: 0.27, z0: -0.39, z1: 0.39, y: 0.17, raio: 0.07 });
  por(M.duplo, superficie([boca, fundo], { fecharFim: true, uv: (p) => [p.x, p.z] }), '#2a2d31');
  por(M.liso, tubo(boca, 0.011, { segmentos: 64, lados: 8, fechado: true }), '#34383d');
  const r = sorteio(23);
  const nivel = entreAneis(fundo, boca, 0.62);
  const massa = [[0.99, 0], [0.7, 0.012], [0.42, 0.045], [0.18, 0.06]].map(([f, sobe]) =>
    nivel.map((p) => V(p.x * f, p.y + sobe + (f < 0.9 ? (r() - 0.5) * 0.02 : 0), p.z * f + (1 - f) * 0.1)),
  );
  por(M.graoDuplo, superficie(massa, { fecharFim: true, uv: (p) => [p.x * 3, p.z * 3] }), '#8f8c85');

  const lamina = new THREE.BufferGeometry();
  lamina.setAttribute('position', new THREE.Float32BufferAttribute([-0.055, 0, 0.1, 0.055, 0, 0.1, 0, 0, -0.1], 3));
  lamina.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  lamina.computeVertexNormals();
  const onde = [0.1, 0.2, -0.04];
  const giro = [0.12, 0.7, 0.1];
  por(M.duplo, lamina, '#b4bcc0', onde, giro);
  por(M.liso, tubo([[0, 0, 0.08], [0, 0.04, 0.12], [0, 0.045, 0.16]], 0.006, { lados: 6 }), '#9aa3a8', onde, giro);
  por(M.liso, reta([0, 0.045, 0.15], [0, 0.05, 0.27], 0.015), '#a9743f', onde, giro);
}

function andaime(por, M) {
  const L = 1.0;
  const H = 3.25;
  const [z0, z1] = [-0.9, 0.9];
  const galvanizado = '#a3abb0';
  const amarelo = '#d8a01d';
  const barra = (de, ate, raio = 0.016, cor = galvanizado) => por(M.liso, reta(de, ate, raio), cor);
  for (const z of [z0, z1]) {
    for (const x of [0, L]) {
      sombra(por, M, 0.36, 0.36, [x, z]);
      por(M.liso, bloco(0.16, 0.012, 0.16), '#7d858a', [x, 0.008, z]);
      barra([x, 0.012, z], [x, 0.2, z], 0.014, '#6d757a');
      por(M.liso, torno([[0.018, 0], [0.04, 0], [0.04, 0.022], [0.018, 0.022]], 12), amarelo, [x, 0.12, z]);
      barra([x, 0.14, z], [x, H, z], 0.024);
      for (const y of [1.1, 2.14]) por(M.liso, new THREE.CylinderGeometry(0.036, 0.036, 0.05, 12), amarelo, [x, y, z]);
      por(M.liso, new THREE.SphereGeometry(0.025, 12, 6, 0, Math.PI * 2, 0, MEIO), amarelo, [x, H, z]);
    }
    for (const y of [0.35, 1.1, 2.14]) barra([0, y, z], [L, y, z], 0.019);
    barra([0.36, 0.35, z], [0.36, 2.14, z], 0.014);
    for (let y = 0.6; y < 2.1; y += 0.25) barra([0, y, z], [0.36, y, z], 0.011);
  }
  for (const x of [0, L]) {
    for (const y of [0.35, 2.14]) barra([x, y, z0], [x, y, z1], 0.017);
    for (const y of [2.68, 3.15]) barra([x, y, z0], [x, y, z1], 0.015, amarelo);
  }
  barra([-0.03, 0.4, z0], [-0.03, 2.08, z1], 0.012);
  barra([-0.045, 2.08, z0], [-0.045, 0.4, z1], 0.012);
  barra([0, 3.15, z0], [L, 3.15, z0], 0.015, amarelo);
  ['#c9b08e', '#b99c78', '#d2ba98'].forEach((cor, k) => por(M.madeira, bloco(2.05 + (k % 2) * 0.1, 0.035, 0.29), cor, [0.2 + k * 0.3, 2.18, (k - 1) * 0.03], [0, MEIO, 0]));
  por(M.madeira, bloco(1.86, 0.14, 0.02), '#c2a67f', [L - 0.035, 2.27, 0], [0, MEIO, 0]);
  balde(por, M, [0.55, 2.198, 0.55], '#c8641c');
}

function bancada(por, M) {
  sombra(por, M, 1.9, 1.1);
  for (const s of [-1, 1]) {
    const x = s * 0.48;
    por(M.madeira, bloco(0.66, 0.07, 0.05), '#c4a87f', [x, 0.755, 0], [0, MEIO, 0]);
    for (const d of [-1, 1]) {
      for (const z of [-0.26, 0.26]) por(M.madeira, bloco(0.77, 0.045, 0.06), '#b3966e', [x + d * 0.1, 0.378, z], [0, 0, MEIO + d * 0.22]);
      por(M.madeira, bloco(0.55, 0.06, 0.02), '#c4a87f', [x + d * 0.135, 0.22, 0], [0, MEIO, 0]);
    }
  }
  ['#d2ba98', '#bfa27b', '#cbb08a'].forEach((cor, k) => por(M.madeira, bloco(1.5 + (k % 2) * 0.08, 0.03, 0.195), cor, [(k - 1) * 0.02, 0.805, (k - 1) * 0.2]));

  const topo = 0.82;
  const onde = [-0.28, topo + 0.02, 0.08];
  const giro = [0, 0.55, 0];
  por(M.liso, reta([-0.15, 0, 0], [0.13, 0, 0], 0.014), '#b5532a', onde, giro);
  por(M.liso, reta([0.145, 0.004, 0.01], [0.145, 0.004, 0.06], 0.016, 14), '#8d979c', onde, giro);
  por(M.liso, reta([0.145, 0.004, 0.055], [0.145, 0.004, 0.075], 0.021, 14), '#a9b2b6', onde, giro);
  for (const d of [-1, 1]) {
    const unha = [[0.145 + d * 0.004, 0.004, 0.015], [0.145 + d * 0.012, 0.006, -0.03], [0.145 + d * 0.018, -0.006, -0.075]];
    por(M.liso, tubo(unha, 0.008, { lados: 6 }), '#8d979c', onde, giro);
  }

  const virado = [0, 0.6, 0];
  por(M.duplo, new THREE.SphereGeometry(0.125, 28, 12, 0, Math.PI * 2, 0, MEIO).scale(0.94, 1.04, 1.12), '#f2b91d', [0.36, topo + 0.018, 0], virado);
  por(M.liso, torno([[0.116, 0], [0.142, 0], [0.142, 0.012], [0.116, 0.016]], 28).scale(0.96, 1, 1.16), '#e0a615', [0.36, topo + 0.006, 0.006], virado);
  por(M.liso, new THREE.TorusGeometry(0.131, 0.009, 8, 24, Math.PI).rotateY(MEIO), '#e0a615', [0.36, topo + 0.018, 0], virado);
  sombra(por, M, 0.4, 0.4, [-0.95, 0.15]);
  balde(por, M, [-0.95, 0.005, 0.15]);
}

function cone(por, M) {
  sombra(por, M, 0.62, 0.62);
  por(M.liso, bloco(0.36, 0.03, 0.36), '#26282b', [0, 0.016, 0]);
  const raioEm = (y) => 0.135 - y * 0.175;
  const faixas = [[0.03, 0.22, '#e8571c'], [0.22, 0.34, '#f1efe9'], [0.34, 0.45, '#e8571c'], [0.45, 0.53, '#f1efe9'], [0.53, 0.64, '#e8571c']];
  for (const [a, b, cor] of faixas) por(M.liso, torno([[raioEm(a), a], [raioEm(b), b]], 26), cor);
  por(M.liso, torno([[raioEm(0.64), 0.64], [0.012, 0.65], [0.001, 0.65]], 26), '#c94a15');
}

function fitaEsticada(x, ya, yb, z, fase) {
  const g = new THREE.PlaneGeometry(1, 0.085, 32, 1);
  const p = g.attributes.position;
  const lado = V(ya - yb, 2 * x, 0).normalize();
  for (let i = 0; i < p.count; i++) {
    const f = p.getX(i) + 0.5;
    const l = p.getY(i);
    const meio = Math.sin(f * Math.PI);
    const torcao = Math.sin(f * Math.PI * 2 + fase) * 0.45 * meio;
    p.setXYZ(
      i,
      -x + f * 2 * x + lado.x * l * Math.cos(torcao),
      ya + (yb - ya) * f - 0.09 * meio + lado.y * l * Math.cos(torcao),
      z + l * Math.sin(torcao),
    );
  }
  g.computeVertexNormals();
  return g;
}

function porta(por, M, { largura, altura }) {
  const x = largura / 2 + 0.05;
  for (const s of [-1, 1]) {
    por(M.madeira, bloco(altura, 0.11, 0.11), '#b99c78', [s * x, altura / 2, 0.06], [0, 0, MEIO]);
    sombra(por, M, 0.4, 0.4, [s * x, 0.08]);
  }
  por(M.madeira, bloco(largura + 0.5, 0.12, 0.12), '#c9b08e', [0, altura + 0.055, 0.06]);

  [[2.1, 0.95], [0.95, 2.1]].forEach(([ya, yb], k) => {
    por(M.fita, fitaEsticada(x, ya, yb, 0.13 + k * 0.025, k));
    for (const [s, y] of [[-1, ya], [1, yb]]) {
      const volta = bloco(0.122, 0.085, 0.122);
      const uv = volta.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.06);
      por(M.fita, volta, BRANCO, [s * x, y, 0.06]);
    }
    const ponta = new THREE.PlaneGeometry(0.34, 0.07);
    const uv = ponta.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.15);
    por(M.fita, ponta, BRANCO, [k ? -x : x, 0.75, 0.126], [0, 0, MEIO + (k ? 0.1 : -0.12)]);
  });
}

function luzDeObra(mem, c, montador, [x, y, z]) {
  const mancha = c.recursos.mancha;
  const vidro = c.pulsos.material({ cor: '#ffe7a8', base: 0.4 });
  vidro.emissive = new THREE.Color('#ffd27a');
  const perfil = [[0.02, 0.055], [0.024, 0.035], [0.046, 0.0], [0.052, -0.028], [0.044, -0.056], [0.024, -0.074], [0.001, -0.079]];
  montador.lugar([x, y, z])(vidro, torno(perfil.reverse(), 20));

  const brilho = { color: '#ffc46b', map: mancha, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false };
  const halo = new THREE.Sprite(new THREE.SpriteMaterial(brilho));
  halo.position.set(x, y - 0.03, z);
  halo.scale.setScalar(0.75);
  const poca = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2).rotateX(-MEIO), new THREE.MeshBasicMaterial(brilho));
  poca.position.set(x, 0.012, z);
  mem.grupo.add(halo, poca);
  mem.ticks.push(() => {
    const luz = vidro.userData.pulso.uLuzPulso.value;
    halo.material.opacity = 0.2 + 0.35 * luz;
    poca.material.opacity = 0.16 * luz;
  });
}

export function montarObra(mem, c) {
  const m = mem.medidas;
  const pulso = (mapa = null, lados = THREE.FrontSide) => {
    const mm = c.pulsos.material({ cor: BRANCO, base: 0.02, lados });
    mm.vertexColors = true;
    mm.map = mapa;
    return mm;
  };
  const repetir = { x: 1, y: 1 };
  const granulado = texturaGranulado({ repetir });
  const M = {
    liso: pulso(),
    duplo: pulso(null, THREE.DoubleSide),
    grao: pulso(granulado),
    graoDuplo: pulso(granulado, THREE.DoubleSide),
    chapa: pulso(texturaChapaPintada({ repetir }), THREE.DoubleSide),
    madeira: pulso(texturaMadeira({ clara: '#e6d3b8' })),
    saco: pulso(texturaSacoCimento()),
    sombra: new THREE.MeshBasicMaterial({ color: '#000000', map: c.recursos.mancha, transparent: true, opacity: 0.7, depthWrite: false }),
    fita: new THREE.MeshBasicMaterial({ color: BRANCO, map: texturaZebrada({ x: 7, y: 1 }), side: THREE.DoubleSide }),
  };
  M.fita.userData.base = new THREE.Color(BRANCO);

  const montador = criarMontador();
  const em = (x, frente, giro) => montador.lugar([x, 0, mem.z - frente], giro);
  carrinho(em(1.75, 2.15, 0.62), M);
  meiaParede(em(-m.largura / 2 + 0.2, 0.4), M);
  pilhaDeTijolos(em(-2.55, 1.55, 0.25), M);
  masseira(em(-2.5, 0.35, 0.12), M);
  const pa = mem.local('andaime');
  andaime(montador.lugar([pa.x, 0, pa.z]), M);
  paleteDeCimento(montador.lugar([pa.x + 0.52, 0, pa.z], 0.06), M);
  const pm = mem.local('martelo');
  bancada(montador.lugar([pm.x + 0.1, 0, pm.z], -0.35), M);
  cone(em(-1.65, 5.75, 0.4), M);
  cone(em(1.6, 5.7, -0.3), M);
  porta(em(0, m.profundidade - m.atras), M, c.T.corredor);

  const lampada = [0.3, m.altura - 1.22, mem.z - 2.2];
  const fio = montador.lugar(lampada);
  fio(M.liso, reta([0, 0.11, 0], [0, 1.22, 0], 0.006, 6), '#17181a');
  fio(M.liso, torno([[0.021, 0.05], [0.026, 0.06], [0.026, 0.12], [0.016, 0.145], [0.001, 0.15]], 16), '#202226');
  fio(M.liso, tubo([[0, 1.2, 0], [0.7, 1.13, -0.1], [1.4, 1.2, -0.2], [2.2, 1.12, -0.3], [3.17, 1.2, -0.4]], 0.007, { segmentos: 50, lados: 6, tensao: 0.5 }), '#17181a');
  luzDeObra(mem, c, montador, lampada);
  montador.montar(mem.grupo);

  return { fita: M.fita };
}
