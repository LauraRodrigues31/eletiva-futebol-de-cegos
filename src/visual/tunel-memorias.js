import {
  inicioDosTrechos,
  medidasDaSala,
  comprimentoDoTrecho,
  pontoDoTrecho,
  caixaDaSala,
  fontesVisiveis,
  midiaValida,
} from '../logic/tunel.js';
import { texturaMadeira, texturaRede, texturaPlacaNome, texturaBanda } from './canvas.js';
import {
  texturaMancha,
  texturaRotulo,
  texturaMedalha,
  texturaPlacar,
  texturaZebrada,
  texturaTorre,
  texturaSacola,
  texturaPlaca,
  texturaTijolo,
  texturaCobogo,
  texturaQuadra,
  texturaConcreto,
  texturaCaiado,
  texturaTerra,
  texturaCeuTarde,
  texturaFaixaPano,
  texturaFachada,
  texturaGramado,
  texturaCeuNoite,
  texturaCortina,
  texturaPainelAcustico,
  texturaBandeira,
  texturaPlacarAno,
} from './tunel-texturas.js';
import { criarAtletaUniformizado } from './atleta.js';
import { criarPulsos } from './tunel-pulsos.js';
import { criarMidia, criarPanorama } from './tunel-midia.js';

const MEIO = Math.PI / 2;
const PRETO = new THREE.Color('#000000');

export function basico(cor, opcoes = {}) {
  const m = new THREE.MeshBasicMaterial({ color: cor, ...opcoes });
  m.userData.base = new THREE.Color(cor);
  return m;
}

// Cor do material = cor base × fator. Os materiais básicos não dependem de luz: acendem assim.
export function iluminar(material, fator) {
  material.color.copy(material.userData.base ?? PRETO).multiplyScalar(Math.max(0, fator));
}

function aditivo(cor, map, opacidade = 0) {
  const m = new THREE.MeshBasicMaterial({
    color: cor,
    map,
    transparent: true,
    opacity: opacidade,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  m.userData.base = new THREE.Color(cor);
  return m;
}

function malha(pai, geometria, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Mesh(geometria, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  pai.add(m);
  return m;
}

function plano(pai, material, w, h, pos, rot) {
  return malha(pai, new THREE.PlaneGeometry(w, h), material, pos, rot);
}

function caixa(pai, material, [w, h, d], pos, rot) {
  return malha(pai, new THREE.BoxGeometry(w, h, d), material, pos, rot);
}

function cilindro(pai, material, raio, altura, pos, rot) {
  return malha(pai, new THREE.CylinderGeometry(raio, raio, altura, 14), material, pos, rot);
}

// Vira um plano (normal +z) para olhar para a pessoa, em (0, z).
function voltarParaPessoa(obj, zPessoa) {
  obj.rotation.set(0, Math.atan2(-obj.position.x, zPessoa - obj.position.z), 0);
}

// Gol de traves e rede, de frente para +z, com a linha do gol em z = 0 do grupo.
// material(cor, opcoes) decide o tipo de material (básico, ou de pulso no túnel).
export function criarGol(config, material = (cor, opcoes) => basico(cor, opcoes)) {
  const grupo = new THREE.Group();
  const { largura, altura, raioTrave, profundidadeRede } = config.gol;
  const trave = material('#f2f2f2');
  cilindro(grupo, trave, raioTrave, altura, [-largura / 2, altura / 2, 0]);
  cilindro(grupo, trave, raioTrave, altura, [largura / 2, altura / 2, 0]);
  cilindro(grupo, trave, raioTrave, largura, [0, altura, 0], [0, 0, MEIO]);
  const rede = material('#ffffff', { map: texturaRede({ repetir: { x: largura / 0.12, y: altura / 0.12 } }), transparent: true, side: THREE.DoubleSide, depthWrite: false });
  plano(grupo, rede, largura, altura, [0, altura / 2, -profundidadeRede]);
  const lateral = material('#ffffff', { map: texturaRede({ repetir: { x: profundidadeRede / 0.12, y: altura / 0.12 } }), transparent: true, side: THREE.DoubleSide, depthWrite: false });
  plano(grupo, lateral, profundidadeRede, altura, [-largura / 2, altura / 2, -profundidadeRede / 2], [0, MEIO, 0]);
  plano(grupo, lateral, profundidadeRede, altura, [largura / 2, altura / 2, -profundidadeRede / 2], [0, MEIO, 0]);
  return { grupo, materiais: [trave, rede, lateral] };
}

// Uma silhueta de atleta em pé (preta: aparece contra a luz do fundo). Frente para +z.
function criarSilhueta(material, altura = 1.75) {
  const g = new THREE.Group();
  const corpo = new THREE.Group();
  g.add(corpo);
  for (const x of [-0.1, 0.1]) cilindro(corpo, material, 0.075, altura * 0.47, [x, altura * 0.235, 0]);
  malha(corpo, new THREE.CapsuleGeometry(0.19, altura * 0.22, 4, 10), material, [0, altura * 0.64, 0]);
  for (const x of [-0.27, 0.27]) malha(corpo, new THREE.CapsuleGeometry(0.055, altura * 0.26, 4, 8), material, [x, altura * 0.6, 0], [0, 0, x > 0 ? -0.18 : 0.18]);
  malha(corpo, new THREE.SphereGeometry(0.11, 14, 10), material, [0, altura * 0.9, 0]);
  return { grupo: g, corpo };
}

export function criarTunel(config, { mesa = null } = {}) {
  const T = config.tunel;
  const grupo = new THREE.Group();
  grupo.name = 'tunel-do-tempo';
  const pulsos = criarPulsos();
  const recursos = { mancha: texturaMancha() };
  const zs = inicioDosTrechos(T.trechos, T);
  const c = { config, T, pulsos, recursos, mesa };

  const memorias = T.trechos.map((trecho, i) => {
    const mem = {
      indice: i,
      trecho,
      z: zs[i],
      grupo: new THREE.Group(),
      medidas: medidasDaSala(trecho, T),
      alvos: {},
      luz: {},
      acoes: {},
      ticks: [],
      espaco: [],
      midias: [],
      ancoras: {},
      ultima: i === T.trechos.length - 1,
    };
    mem.grupo.name = `memoria-${trecho.id}`;
    mem.local = (onde) => {
      const p = pontoDoTrecho(i, onde, config);
      return p ? new THREE.Vector3(p.x, p.y, p.z) : null;
    };
    grupo.add(mem.grupo);
    if (trecho.espaco !== 'saida') {
      (ESPACOS[trecho.espaco] ?? ESPACOS.sala)(mem, c);
      if (T.placa.mostrar !== false) criarPlaca(mem, c);
      colocarMidias(mem, c);
      mem.caixa = caixaDaSala(i, config);
      // O som acende o lugar inteiro: todo material de pulso da memória entra na luz do espaço.
      const doEspaco = new Set(mem.espaco);
      mem.grupo.traverse((o) => {
        for (const m of [].concat(o.material ?? [])) if (m.userData?.pulso && !doEspaco.has(m)) doEspaco.add(m);
      });
      mem.espaco = [...doEspaco];
    }
    mem.luz.espaco ??= (v) => {
      mem.espaco.forEach((m) => pulsos.definirLuz(m, v));
      for (const m of mem.ceu ?? []) m.opacity = Math.min(1, Math.max(0, v));
    };
    return mem;
  });

  for (let i = 0; i < memorias.length - 1; i++) criarCorredor(grupo, memorias[i], memorias[i + 1], c);

  // Luz quente do túnel (a mesma do vestiário): só aparece onde a memória já acendeu.
  const luz = T.luz ?? {};
  grupo.add(new THREE.HemisphereLight(luz.ceu ?? '#fff4e2', luz.chao ?? '#6b5a48', luz.intensidade ?? 1.1));
  const sol = new THREE.DirectionalLight(luz.ceu ?? '#fff4e2', luz.sol ?? 0.9);
  sol.position.set(2, 6, 3);
  grupo.add(sol);

  return {
    grupo,
    pulsos,
    memorias,
    dispose() {
      const vistos = new Set();
      grupo.traverse((o) => {
        for (const r of [o.geometry, ...[].concat(o.material ?? [])]) {
          if (!r || vistos.has(r)) continue;
          vistos.add(r);
          r.map?.dispose();
          r.dispose();
        }
      });
      for (const mem of memorias) for (const m of mem.midias) m.dispose();
      recursos.mancha.dispose();
    },
  };
}

// Paredes, chão e teto da sala em volta da pessoa, com uma porta para o corredor na frente
// (e atrás, a partir da segunda). Tudo de material de pulso: só aparece com som.
function construirSala(mem, c, { teto = true, paredes = true, alturaParede = null, corChao = null, mapaChao = null, gradeChao = 0.5, baseParede = null, corParede = null, mapaParede = null, corTeto = null, mapaTeto = null } = {}) {
  const { T, pulsos } = c;
  const m = mem.medidas;
  const frente = mem.z - (m.profundidade - m.atras);
  const tras = mem.z + m.atras;
  const zc = (frente + tras) / 2;
  const hp = alturaParede ?? m.altura;
  const cor = T.cores;
  const base = baseParede ?? T.pulsos.base.parede;
  const chao = pulsos.material({ cor: corChao ?? cor.chao, base: T.pulsos.base.chao, eixos: [1, 0, 1], grade: gradeChao, lados: THREE.DoubleSide });
  if (mapaChao) {
    chao.map = mapaChao;
    chao.color.set(corChao ?? '#ffffff');
  }
  plano(mem.grupo, chao, m.largura, m.profundidade, [0, 0, zc], [-MEIO, 0, 0]);
  mem.espaco.push(chao);
  if (teto) {
    const mt = pulsos.material({ cor: corTeto ?? cor.teto, base, eixos: [1, 0, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
    if (mapaTeto) mt.map = mapaTeto;
    plano(mem.grupo, mt, m.largura, m.profundidade, [0, m.altura, zc], [MEIO, 0, 0]);
    mem.espaco.push(mt);
  }
  if (!paredes) return;
  const lateral = pulsos.material({ cor: corParede ?? cor.parede, base, eixos: [0, 1, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
  if (mapaParede) lateral.map = mapaParede;
  for (const s of [-1, 1]) plano(mem.grupo, lateral, m.profundidade, hp, [(s * m.largura) / 2, hp / 2, zc], [0, MEIO, 0]);
  const frontal = pulsos.material({ cor: corParede ?? cor.parede, base, eixos: [1, 1, 0], grade: T.pulsos.grade, lados: THREE.DoubleSide });
  if (mapaParede) frontal.map = mapaParede;
  paredeComPorta(mem.grupo, frontal, m.largura, hp, frente, T.corredor, !mem.ultima);
  paredeComPorta(mem.grupo, frontal, m.largura, hp, tras, T.corredor, mem.indice > 0);
  mem.espaco.push(lateral, frontal);
}

function paredeComPorta(pai, material, largura, altura, z, porta, comPorta) {
  if (!comPorta) {
    plano(pai, material, largura, altura, [0, altura / 2, z]);
    return;
  }
  const lado = (largura - porta.largura) / 2;
  for (const s of [-1, 1]) plano(pai, material, lado, altura, [s * (porta.largura / 2 + lado / 2), altura / 2, z]);
  if (altura > porta.altura) plano(pai, material, porta.largura, altura - porta.altura, [0, porta.altura + (altura - porta.altura) / 2, z]);
}

function criarCorredor(raiz, a, b, c) {
  const { T, pulsos } = c;
  const zA = a.z - (a.medidas.profundidade - a.medidas.atras);
  const zB = b.trecho.espaco === 'saida' ? b.z - comprimentoDoTrecho(b.trecho, T) + T.saida.boca : b.z + b.medidas.atras;
  const comp = zA - zB;
  if (comp <= 0.01) return;
  const { largura, altura } = T.corredor;
  const zc = (zA + zB) / 2;
  const g = new THREE.Group();
  g.name = `corredor-${a.trecho.id}`;
  raiz.add(g);
  const base = T.pulsos.base.parede;
  const corredor = T.cores.corredor ?? T.cores.parede;
  const chao = pulsos.material({ cor: corredor, base: T.pulsos.base.chao, eixos: [1, 0, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
  const parede = pulsos.material({ cor: corredor, base, eixos: [0, 1, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
  plano(g, chao, largura, comp, [0, 0, zc], [-MEIO, 0, 0]);
  plano(g, parede, largura, comp, [0, altura, zc], [MEIO, 0, 0]);
  for (const s of [-1, 1]) plano(g, parede, comp, altura, [(s * largura) / 2, altura / 2, zc], [0, MEIO, 0]);
  a.corredor = { chao, parede };
  a.corredorGrupo = g;
}

// O ano grande e o lugar, no ar, na frente da pessoa. placaEm: [x, y, frente, escala].
function criarPlaca(mem, c) {
  const { T } = c;
  const P = T.placa;
  const [x, y, frente, escala] = mem.trecho.placaEm ?? [0, P.y, P.frente, 1];
  const nota = mem.indice === 0 ? T.aviso : null;
  const textura = texturaPlaca({ ano: mem.trecho.ano, lugar: mem.trecho.lugar, fontes: fontesVisiveis(mem.trecho), nota }, P);
  const material = basico(mem.trecho.cor ?? '#ffffff', { map: textura, transparent: true, depthWrite: false });
  const placa = plano(mem.grupo, material, P.largura * escala, P.altura * escala, [x, y, mem.z - frente]);
  voltarParaPessoa(placa, mem.z);
  iluminar(material, 0);
  mem.luz.placa = (v) => iluminar(material, v);
}

// Fotos, vídeos e manchetes reais (CONFIG.tunel.trechos[i].midias), nas âncoras do espaço.
// A mídia acende junto com um canal de luz da memória: a placa, ou o da âncora (o telão do palco).
function colocarMidias(mem, c) {
  const ocupadas = new Map();
  const porCanal = new Map();
  for (const m of mem.trecho.midias ?? []) {
    if (!midiaValida(m)) {
      console.warn(`[tunel] mídia sem fonte, crédito ou licença não entra: ${m?.src ?? '?'}`);
      continue;
    }
    // em: 'curva' → o vídeo imersivo em volta da pessoa (não usa âncora). Acende no canal da placa (ou m.canal).
    if (m.em === 'curva') {
      const pano = criarPanorama(m);
      pano.grupo.position.set(0, 0, mem.z);
      pano.aparece = m.aparece ?? null;
      pano.apareceMs = m.apareceMs ?? null;
      pano.fala = m.fala ?? null;
      if (pano.aparece) pano.grupo.visible = false;
      mem.grupo.add(pano.grupo);
      mem.midias.push(pano);
      const canal = m.canal ?? 'placa';
      if (!porCanal.has(canal)) porCanal.set(canal, []);
      porCanal.get(canal).push(pano);
      continue;
    }
    const nomes = Object.keys(mem.ancoras);
    const nome = m.em && mem.ancoras[m.em] ? m.em : nomes[0];
    const ancora = mem.ancoras[nome];
    if (!ancora) continue;
    const vezes = ocupadas.get(nome) ?? 0;
    ocupadas.set(nome, vezes + 1);
    const midia = criarMidia(m, { largura: ancora.largura, altura: ancora.altura, mesa: c.mesa });
    const [x, y, frente] = ancora.pos;
    midia.grupo.position.set(x, y, mem.z - frente);
    midia.grupo.rotation.y = ancora.giro ?? 0;
    if (ancora.giro === undefined) voltarParaPessoa(midia.grupo, mem.z);
    midia.grupo.translateX(vezes * (ancora.largura + 0.25));
    midia.grupo.translateZ(0.04);
    mem.grupo.add(midia.grupo);
    // aparece: a frase da narração em que a foto surge (ex.: o nome do atleta). Até lá, escondida.
    midia.aparece = m.aparece ?? null;
    midia.apareceMs = m.apareceMs ?? null;
    midia.fala = m.fala ?? null;
    if (midia.aparece) midia.grupo.visible = false;
    mem.midias.push(midia);
    mem.alvos[`midia${mem.midias.length - 1}`] = { obj: midia.alvo, raio: midia.raio, tipos: m.tipo === 'video' ? ['olhar', 'video'] : ['pegar'], midia };
    // O que a âncora mostra antes (o cartão do telão) some quando a foto entra: já, ou na fala.
    if (midia.aparece) {
      midia.aoAparecer = ancora.esconder ?? null;
      midia.aoSumir = ancora.reexibir ?? null;
    } else if (ancora.esconder) ancora.esconder();
    const canal = ancora.canal ?? 'placa';
    if (!porCanal.has(canal)) porCanal.set(canal, []);
    porCanal.get(canal).push(midia);
  }
  for (const [canal, midias] of porCanal) {
    const antes = mem.luz[canal];
    mem.luz[canal] = (v) => {
      antes?.(v);
      for (const md of midias) md.definirBrilho(v);
    };
    for (const md of midias) md.definirBrilho(0);
  }
}

function objeto(c, cor, base = 0.05) {
  return c.pulsos.material({ cor, base, eixos: [0, 0, 0] });
}

// Arquibancadas de concreto com a torcida sentada (corpos e cabeças instanciados, de cores sorteadas).
// defs: [{ cx, cz, comprimento, giro, cores, degraus? }] em coordenadas do grupo da memória.
function arquibancadas(mem, c, defs) {
  const concreto = texturizado(c, texturaConcreto({ repetir: { x: 6, y: 1 } }), 0.01);
  const lugares = [];
  for (const d of defs) {
    const g = new THREE.Group();
    g.position.set(d.cx, 0, d.cz);
    g.rotation.y = d.giro;
    mem.grupo.add(g);
    const degraus = d.degraus ?? 6;
    for (let k = 0; k < degraus; k++) {
      caixa(g, concreto, [d.comprimento, 0.5 * (k + 1), 0.75], [0, 0.25 * (k + 1), -0.75 * k]);
      for (let s = -d.comprimento / 2 + 0.3; s < d.comprimento / 2 - 0.2; s += 0.48) lugares.push({ g, x: s + (k % 2) * 0.2, y: 0.5 * (k + 1), z: -0.75 * k + 0.05, cores: d.cores });
    }
    g.updateMatrix();
  }
  let semente = 12345;
  const sorteio = () => {
    semente = (semente * 1664525 + 1013904223) >>> 0;
    return semente / 4294967296;
  };
  const roupa = objeto(c, '#ffffff', 0.02);
  const rosto = objeto(c, '#ffffff', 0.02);
  const corpos = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.16, 0.3, 3, 8), roupa, lugares.length);
  const cabecas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), rosto, lugares.length);
  const mat = new THREE.Matrix4();
  const cor = new THREE.Color();
  const peles = ['#8a5a3c', '#c99a74', '#5e3a26', '#e0b996', '#a8774f'];
  const pular = (l, salto) => {
    mat.makeTranslation(l.x + l.dx, l.y + 0.32 + salto, l.z).premultiply(l.g.matrix);
    corpos.setMatrixAt(l.k, mat);
    mat.makeTranslation(l.x + l.dx, l.y + 0.66 + salto * 1.15, l.z).premultiply(l.g.matrix);
    cabecas.setMatrixAt(l.k, mat);
  };
  lugares.forEach((l, k) => {
    l.k = k;
    l.dx = (sorteio() - 0.5) * 0.12;
    l.fase = sorteio() * Math.PI * 2;
    l.ritmo = 0.8 + sorteio() * 0.5;
    pular(l, 0);
    corpos.setColorAt(k, cor.set(l.cores[Math.floor(sorteio() * l.cores.length)]));
    cabecas.setColorAt(k, cor.set(peles[Math.floor(sorteio() * peles.length)]));
  });
  for (const im of [corpos, cabecas]) {
    im.frustumCulled = false;
    mem.grupo.add(im);
  }
  // A torcida se mexe com o som: agito 0 é todo mundo parado (silêncio com a bola em jogo),
  // 1 é o estádio pulando no gol. alvo muda pelas ações do roteiro; o agito chega nele aos poucos.
  const torcida = { alvo: 0, agito: 0, parado: true };
  mem.ticks.push((dt) => {
    const passo = Math.min(1, (dt / 1000) * (torcida.alvo > torcida.agito ? 3 : 1.4));
    torcida.agito += (torcida.alvo - torcida.agito) * passo;
    if (torcida.agito < 0.004) {
      if (torcida.parado) return;
      torcida.agito = 0;
      torcida.parado = true;
    } else {
      torcida.parado = false;
    }
    const agora = performance.now() / 1000;
    for (const l of lugares) {
      const salto = torcida.agito * 0.22 * Math.max(0, Math.sin(agora * 7 * l.ritmo + l.fase));
      pular(l, salto);
    }
    corpos.instanceMatrix.needsUpdate = true;
    cabecas.instanceMatrix.needsUpdate = true;
  });
  return torcida;
}

// Uma foto real em curva, em volta da pessoa (um pedaço de cilindro visto por dentro), que acende
// com a luz do espaço. arcoGraus: quanto da volta a foto ocupa; centro no ângulo 0 (frente).
function fotoEmCurva(mem, c, src, { raio, altura, arcoGraus, y = 0, giroGraus = 0 }) {
  const material = c.pulsos.material({ cor: '#ffffff', base: 0.0, lados: THREE.BackSide });
  new THREE.TextureLoader().load(src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    // Vista por dentro do cilindro a foto sairia espelhada: inverte na horizontal.
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    t.offset.x = 1;
    material.map = t;
    material.needsUpdate = true;
  });
  const arco = (arcoGraus * Math.PI) / 180;
  const geo = new THREE.CylinderGeometry(raio, raio, altura, 48, 1, true, Math.PI - arco / 2 + (giroGraus * Math.PI) / 180, arco);
  const curva = new THREE.Mesh(geo, material);
  curva.position.set(0, y + altura / 2, mem.z);
  mem.grupo.add(curva);
  return curva;
}

// Material de pulso com textura (cor branca: a textura dá a cor).
function texturizado(c, mapa, base = 0.03) {
  const m = c.pulsos.material({ cor: '#ffffff', base, lados: THREE.DoubleSide });
  m.map = mapa;
  return m;
}

// O céu dos lugares abertos: uma cúpula que aparece junto com a luz do espaço (opacidade = luz).
function ceu(mem, mapa) {
  const material = new THREE.MeshBasicMaterial({ map: mapa, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(38, 32, 16), material);
  cupula.position.set(0, 0, mem.z - 2);
  cupula.renderOrder = -1;
  mem.grupo.add(cupula);
  (mem.ceu ??= []).push(material);
}

// Uma árvore de copa larga (mangueira): tronco e blocos de folhas de luz chapada.
function arvore(pai, c, [x, y, z], escala = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(escala);
  pai.add(g);
  const tronco = objeto(c, '#5a4232', 0.02);
  malha(g, new THREE.CylinderGeometry(0.14, 0.22, 2.4, 9), tronco, [0, 1.2, 0]);
  malha(g, new THREE.CylinderGeometry(0.06, 0.1, 1.2, 7), tronco, [0.35, 2.3, 0.1], [0, 0, -0.6]);
  const folhas = objeto(c, '#355f34', 0.02);
  folhas.flatShading = true;
  const escura = objeto(c, '#27492a', 0.02);
  escura.flatShading = true;
  const blocos = [[0, 3.1, 0, 1.25], [0.9, 2.8, 0.3, 0.95], [-0.8, 2.9, -0.2, 1.0], [0.2, 3.7, -0.4, 0.85], [-0.3, 2.6, 0.8, 0.8], [0.5, 3.0, -0.9, 0.85]];
  blocos.forEach(([bx, by, bz, r], k) => malha(g, new THREE.IcosahedronGeometry(r, 1), k % 2 ? escura : folhas, [bx, by, bz], [k, k * 0.7, 0]));
  return g;
}

const ESPACOS = {
  sala(mem, c) {
    construirSala(mem, c);
  },

  // Anos 1950: o pátio de um instituto para cegos, ao fim da tarde. Chão de terra batida, muro
  // caiado descascando, o prédio do instituto atrás do muro, mangueiras e um banco. No chão, a
  // lata, a garrafa e a bola de sacola: os primeiros "jogos" que faziam barulho.
  patio(mem, c) {
    const m = mem.medidas;
    construirSala(mem, c, {
      teto: false,
      alturaParede: 2.2,
      corChao: '#ffffff',
      mapaChao: texturaTerra({ repetir: { x: m.largura / 3, y: m.profundidade / 3 } }),
      gradeChao: 1.0,
      corParede: '#ffffff',
      mapaParede: texturaCaiado({ repetir: { x: m.profundidade / 2.6, y: 1 } }),
    });
    ceu(mem, texturaCeuTarde());
    const frente = mem.z - (m.profundidade - m.atras);
    const zc = (frente + mem.z + m.atras) / 2;

    // Capa do muro (a fiada de cima, em cimento).
    const capa = texturizado(c, texturaConcreto({ repetir: { x: 6, y: 1 }, cor: '#b9b3a6' }));
    for (const s of [-1, 1]) caixa(mem.grupo, capa, [0.3, 0.08, m.profundidade], [(s * m.largura) / 2, 2.24, zc]);

    // O instituto, atrás do muro da frente: fachada de dois andares.
    const fachada = texturizado(c, texturaFachada());
    plano(mem.grupo, fachada, 18, 7.9, [0, 3.95, frente - 2.4]);
    const telhado = objeto(c, '#7a3f2a', 0.03);
    malha(mem.grupo, new THREE.BoxGeometry(18.6, 0.5, 2.4), telhado, [0, 8.1, frente - 3.6], [0.35, 0, 0]);

    // Mangueiras: tronco e copa em blocos (luz chapada, como recorte).
    arvore(mem.grupo, c, [-3.1, 0, mem.z - 4.9], 1.0);
    arvore(mem.grupo, c, [5.6, 0, mem.z - 2.2], 1.25);
    arvore(mem.grupo, c, [-5.8, 0, mem.z - 0.6], 1.1);

    // Banco de madeira encostado no muro da direita.
    const madeira = texturizado(c, texturaMadeira({ repetir: { x: 2, y: 1 } }));
    const bx = m.largura / 2 - 0.45;
    caixa(mem.grupo, madeira, [0.4, 0.05, 1.8], [bx, 0.45, mem.z - 3.2]);
    caixa(mem.grupo, madeira, [0.06, 0.4, 1.8], [bx + 0.18, 0.72, mem.z - 3.2]);
    for (const dz of [-0.8, 0.8]) caixa(mem.grupo, madeira, [0.36, 0.45, 0.06], [bx, 0.225, mem.z - 3.2 + dz]);

    const pLata = mem.local('lata');
    const lataMat = objeto(c, '#d5dade', 0.08);
    const lata = cilindro(mem.grupo, lataMat, 0.045, 0.13, [pLata.x, pLata.y, pLata.z], [0, 0.4, MEIO]);
    mem.alvos.lata = { obj: lata, raio: 0.32, tipos: ['sacudir', 'pegar'], som: 'lata', material: lataMat };

    const pg = mem.local('garrafa');
    const vidro = objeto(c, '#3f8f5a', 0.04);
    cilindro(mem.grupo, vidro, 0.04, 0.2, [pg.x, 0.1, pg.z]);
    cilindro(mem.grupo, vidro, 0.014, 0.08, [pg.x, 0.24, pg.z]);
    const ps = mem.local('sacola');
    const sacola = c.pulsos.material({ cor: '#f1f1ec', base: 0.04 });
    sacola.map = texturaSacola();
    malha(mem.grupo, new THREE.IcosahedronGeometry(0.09, 1), sacola, [ps.x, 0.09, ps.z]);

    const muro = mem.local('muro');
    mem.acoes.lataRola = (e, api) => {
      if (mem.alvos.lata.obj.userData.segurando) return;
      const de = new THREE.Vector3(muro.x - 0.4, 0.06, muro.z + 0.3);
      const para = pLata.clone();
      api.animar(900, 'suave', (f) => {
        lata.position.lerpVectors(de, para, f);
        lata.rotation.x = f * 14;
      });
    };
    mem.ancoras.muro = { pos: [-mem.medidas.largura / 2 + 0.05, 1.3, 2.2], largura: 1.4, altura: 1.0, giro: MEIO };
  },

  // Natal, 1978: um ginásio de quadra de cimento, do lado da linha lateral. Tijolo aparente,
  // barrado pintado, cobogós deixando entrar a luz, arquibancada de concreto, luminárias penduradas
  // e a faixa das Olimpíadas das APAEs. O rádio fica numa mesa, na beira da quadra.
  ginasio(mem, c) {
    const { config } = c;
    const m = mem.medidas;
    // A quadra fica fora da arquibancada (frente) e deixa nos lados o fundo dos gols (a rede).
    const fundoGol = config.gol.profundidadeRede + 0.1;
    const margens = { lados: fundoGol, frente: 1.85, tras: 0.35 };
    construirSala(mem, c, {
      corChao: '#ffffff',
      mapaChao: texturaQuadra({ largura: m.largura, profundidade: m.profundidade, margens }),
      gradeChao: 1.2,
      corParede: '#ffffff',
      mapaParede: texturaTijolo({ repetir: { x: m.profundidade / 2.4, y: m.altura / 2.4 } }),
      corTeto: '#4d4a45',
    });
    const frente = mem.z - (m.profundidade - m.atras);
    const tras = mem.z + m.atras;
    const zc = (frente + tras) / 2;

    // Barrado pintado de verde nas paredes dos lados, até 1,2 m.
    const barrado = objeto(c, '#2f5d46', 0.03);
    for (const s of [-1, 1]) plano(mem.grupo, barrado, m.profundidade, 1.2, [s * (m.largura / 2 - 0.015), 0.6, zc], [0, -s * MEIO, 0]);

    // Faixa de cobogós no alto das paredes dos lados: a luz de fora entrando.
    const cobogo = texturaCobogo({ repetir: { x: m.profundidade / 0.45, y: 1.1 / 0.45 } });
    const furos = c.pulsos.material({ cor: '#ffffff', base: 0.04, lados: THREE.DoubleSide });
    furos.map = cobogo;
    furos.emissive = new THREE.Color('#ffe2a8');
    furos.emissiveMap = cobogo;
    furos.emissiveIntensity = 0.55;
    for (const s of [-1, 1]) plano(mem.grupo, furos, m.profundidade - 0.4, 1.1, [s * (m.largura / 2 - 0.02), m.altura - 1.0, zc], [0, -s * MEIO, 0]);

    // Treliças do telhado.
    const ferro = objeto(c, '#3b3d40', 0.02);
    for (const dz of [1.2, 3.6, 6.0]) caixa(mem.grupo, ferro, [m.largura, 0.14, 0.1], [0, m.altura - 0.12, mem.z - dz]);
    caixa(mem.grupo, ferro, [0.1, 0.1, m.profundidade], [0, m.altura - 0.05, zc]);

    // Luminárias penduradas (cúpula verde, lâmpada que acende).
    const cupula = objeto(c, '#29473a', 0.02);
    const lampada = c.pulsos.material({ cor: '#fff6dc', base: 0.06 });
    lampada.emissive = new THREE.Color('#fff1c8');
    for (const [x, f] of [[-2, 2.0], [2, 2.0], [-2, 4.6], [2, 4.6]]) {
      const y = m.altura - 1.0;
      cilindro(mem.grupo, ferro, 0.008, 0.9, [x, y + 0.5, mem.z - f]);
      malha(mem.grupo, new THREE.ConeGeometry(0.32, 0.22, 18, 1, true), cupula, [x, y, mem.z - f]).material.side = THREE.DoubleSide;
      malha(mem.grupo, new THREE.SphereGeometry(0.09, 12, 8), lampada, [x, y - 0.08, mem.z - f]);
    }

    // Arquibancada de concreto encostada na parede da frente, dos dois lados da porta.
    const concreto = texturizado(c, texturaConcreto({ repetir: { x: 2, y: 1 } }));
    const largBloco = (m.largura - c.T.corredor.largura) / 2 - 0.1;
    for (const s of [-1, 1]) {
      const xc = s * (c.T.corredor.largura / 2 + 0.05 + largBloco / 2);
      for (let k = 0; k < 3; k++) {
        const h = 0.42 * (k + 1);
        caixa(mem.grupo, concreto, [largBloco, h, 0.55], [xc, h / 2, frente + 0.275 + 0.55 * (2 - k)]);
      }
    }

    // Os dois gols na linha de fundo da quadra, um em cada lado, com a rede encostando na parede.
    const zGol = frente + margens.frente + (m.profundidade - margens.frente - margens.tras) / 2;
    for (const s of [-1, 1]) {
      const gol = criarGol(config, (cor, opcoes = {}) => {
        const mm = c.pulsos.material({ cor, base: 0.03, transparente: Boolean(opcoes.transparent), lados: THREE.DoubleSide });
        if (opcoes.map) mm.map = opcoes.map;
        if (opcoes.transparent) mm.depthWrite = false;
        return mm;
      });
      gol.grupo.position.set(s * (m.largura / 2 - fundoGol), 0, zGol);
      gol.grupo.rotation.y = -s * MEIO;
      mem.grupo.add(gol.grupo);
    }

    // A faixa das Olimpíadas das APAEs, por cima da porta.
    const faixa = texturizado(c, texturaFaixaPano('OLIMPÍADAS DAS APAEs · NATAL · 1978'));
    plano(mem.grupo, faixa, 4.6, 0.72, [0, m.altura - 0.95, frente + 0.03]);

    const pm = mem.local('mesa');
    const madeiraEscura = texturizado(c, texturaMadeira({ clara: '#7a5434', repetir: { x: 1, y: 1 } }));
    caixa(mem.grupo, madeiraEscura, [0.9, 0.05, 0.55], [pm.x, 0.75, pm.z]);
    for (const [dx, dz] of [[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]]) cilindro(mem.grupo, madeiraEscura, 0.025, 0.75, [pm.x + dx, 0.375, pm.z + dz]);

    const pr = mem.local('radio');
    const radio = new THREE.Group();
    radio.position.copy(pr);
    voltarParaPessoa(radio, mem.z);
    mem.grupo.add(radio);
    const caixaMat = basico('#7a4f2c');
    const frenteMat = basico('#d9c7a0');
    const dial = aditivo('#ffb347', c.recursos.mancha, 0);
    caixa(radio, caixaMat, [0.38, 0.24, 0.16], [0, 0, 0]);
    plano(radio, frenteMat, 0.2, 0.16, [-0.07, 0, 0.081]);
    plano(radio, dial, 0.12, 0.12, [0.12, 0.03, 0.082]);
    cilindro(radio, caixaMat, 0.006, 0.4, [0.14, 0.3, -0.04], [0, 0, -0.35]);
    mem.alvos.radio = { obj: radio, raio: 0.4, tipos: ['olhar'] };
    mem.luz.radio = (v) => {
      iluminar(caixaMat, 0.1 + 0.9 * v);
      iluminar(frenteMat, 0.1 + 0.9 * v);
      dial.opacity = 0.9 * v;
    };
    mem.ancoras.parede = { pos: [-mem.medidas.largura / 2 + 0.05, 1.6, 2.6], largura: 1.6, altura: 1.1, giro: MEIO };

    // ---- A narração acontece na quadra (momentos em trecho.naFala) ----
    // O placar de madeira na parede da frente, à direita da porta, por cima da arquibancada:
    // vira de ano conforme a voz conta (1978, 1984, 1998).
    const madeira = texturizado(c, texturaMadeira({ clara: '#6b4a2e', repetir: { x: 1, y: 1 } }));
    const xPlacar = 2.55;
    const yPlacar = 2.28;
    caixa(mem.grupo, madeira, [2.78, 0.98, 0.08], [xPlacar, yPlacar, frente + 0.04]);
    const placarMat = basico('#ffffff', { map: texturaPlacar(' ', ' '), transparent: true });
    iluminar(placarMat, 0);
    const placar = plano(mem.grupo, placarMat, 2.6, 0.79, [xPlacar, yPlacar, frente + 0.09]);
    const trocarPlacar = (api, linha, detalhe) => {
      const p = new THREE.Vector3(xPlacar, yPlacar, frente + 0.2);
      api.tocarEm('trave', p, { grupo: 'memoria', volume: 0.45, taxa: 0.7 });
      api.pulsar(p, { alcance: 4, intensidade: 0.5, velocidade: 4 });
      api.animar(160, 'entrada', (f) => (placar.scale.y = Math.max(0.01, 1 - f)), () => {
        placarMat.map?.dispose();
        placarMat.map = texturaPlacarAno(linha, detalhe);
        placarMat.needsUpdate = true;
        iluminar(placarMat, 1);
        api.animar(220, 'saida', (f) => (placar.scale.y = Math.max(0.01, f)));
      });
    };
    mem.acoes.placar = (e, api) => trocarPlacar(api, e.linha, e.detalhe);
    mem.acoes.faixa = (e, api) => {
      const p = new THREE.Vector3(0, m.altura - 0.95, frente + 0.1);
      api.pulsar(p, { alcance: 5, intensidade: 0.8, velocidade: 3 });
    };

    // Os jogadores: dois times de três na quadra, na frente da pessoa. Entram com o apito.
    const camisas = [];
    const jogadores = [];
    const times = [
      { cor: '#f2f2f2', calcao: '#1b1b1b', casa: [[-2.5, 3.5], [-1.3, 2.9], [-0.7, 4.3]] },
      { cor: '#2f62b8', calcao: '#f2f2f2', casa: [[0.8, 3.1], [1.4, 4.4], [2.5, 3.6]] },
    ];
    for (const [ti, time] of times.entries()) {
      for (const [x, f] of time.casa) {
        let k = 0;
        const doJogador = (cor, opcoes = {}) => {
          const mm = c.pulsos.material({ cor, base: 0.05, transparente: Boolean(opcoes.transparent), lados: THREE.FrontSide });
          if (opcoes.map) mm.map = opcoes.map;
          if (k < 2) camisas.push({ mm, time: ti, parte: k }); // 0: camisa, 1: calção
          k++;
          return mm;
        };
        const a = criarAtletaUniformizado(doJogador, { camisa: time.cor, calcao: time.calcao, meiao: time.cor, numero: null });
        const casa = new THREE.Vector3(x, 0, mem.z - f);
        a.grupo.position.copy(casa);
        a.grupo.visible = false;
        mem.grupo.add(a.grupo);
        jogadores.push({ ...a, casa, time: ti, pulo: 0 });
      }
    }

    // A bola de guizo do jogo (couro claro, não a bola guia do túnel), que corre de passe em passe.
    const raioBola = config.bola.raio;
    const bolaMat = c.pulsos.material({ cor: '#e8dcc0', base: 0.12, eixos: [0, 0, 0] });
    const bola = malha(mem.grupo, new THREE.SphereGeometry(raioBola, 16, 12), bolaMat, [0, raioBola, mem.z - 3]);
    bola.visible = false;
    mem.alvos.bolaJogo = { obj: bola, raio: 0.35, tipos: ['olhar'] };
    const jogo = { ativo: false, api: null, de: new THREE.Vector3(), para: new THREE.Vector3(), t: 0, dur: 1, com: 0, espera: 0, gol: false };
    // Passes quase sempre entre o mesmo time, às vezes o outro time rouba.
    let semente = 7;
    const sortear = () => ((semente = (semente * 9301 + 49297) % 233280) / 233280);
    const proximoPasse = () => {
      const atual = jogadores[jogo.com];
      const mesmoTime = sortear() < 0.75;
      const opcoes = jogadores.filter((j, i) => i !== jogo.com && (mesmoTime ? j.time === atual.time : j.time !== atual.time));
      const alvo = opcoes[Math.floor(sortear() * opcoes.length)];
      jogo.com = jogadores.indexOf(alvo);
      jogo.de.copy(bola.position);
      jogo.para.set(alvo.grupo.position.x, raioBola, alvo.grupo.position.z + 0.3);
      jogo.t = 0;
      jogo.dur = 650 + jogo.de.distanceTo(jogo.para) * 380;
      jogo.api?.tocarEm('chute', jogo.de, { grupo: 'memoria', volume: 0.5 });
      jogo.api?.tocarEm('guizoRolando', jogo.de.clone().lerp(jogo.para, 0.5), { grupo: 'memoria', volume: 0.35, taxa: 1.2 });
    };
    mem.acoes.jogadores = (e, api) => {
      jogo.api = api;
      for (const j of jogadores) j.grupo.visible = true;
      bola.visible = true;
      jogo.com = 1;
      bola.position.set(jogadores[1].casa.x, raioBola, jogadores[1].casa.z + 0.3);
      api.tocarEm('apito', new THREE.Vector3(0, 1.6, mem.z - 4.2), { grupo: 'memoria', volume: 1 });
      api.pulsar(new THREE.Vector3(0, 0.2, mem.z - 3), { alcance: 7, intensidade: 0.9, velocidade: 4 });
      jogo.ativo = true;
      jogo.espera = 700;
      jogo.t = jogo.dur;
    };
    // 1998: os times viram Brasil (amarelo) e Argentina (celeste).
    mem.acoes.cores = (e, api) => {
      const novas = [['#ffd21f', '#1d3f8f'], ['#8fc7ef', '#1b1b1b']];
      for (const { mm, time, parte } of camisas) mm.color.set(novas[time][parte]);
      api.pulsar(new THREE.Vector3(0, 1, mem.z - 3), { alcance: 6, intensidade: 0.6, velocidade: 4 });
    };
    // O gol do Brasil na final: chute no gol da direita, a torcida e o apito.
    const xGol = m.largura / 2 - fundoGol;
    mem.acoes.gol = (e, api) => {
      jogo.ativo = false;
      jogo.gol = true;
      const chutador = jogadores.filter((j) => j.time === 0).sort((a, b) => b.grupo.position.x - a.grupo.position.x)[0];
      const de = new THREE.Vector3(chutador.grupo.position.x + 0.3, raioBola, chutador.grupo.position.z + 0.2);
      const para = new THREE.Vector3(xGol + 0.35, 0.35, zGol + 0.2);
      bola.position.copy(de);
      api.tocarEm('chute', de, { grupo: 'memoria', volume: 1 });
      api.animar(650, 'saida', (f) => bola.position.lerpVectors(de, para, f), () => {
        api.pulsar(para, { alcance: 9, intensidade: 1.1, velocidade: 5 });
        api.tocarEm('torcida', new THREE.Vector3(0, 1.5, frente + 1), { grupo: 'memoria', volume: 0.9 });
        api.vibrar?.(0.6, 160);
        for (const j of jogadores) if (j.time === 0) j.pulo = 1;
        api.depois(1400, () => api.tocarEm('apito', new THREE.Vector3(0, 1.6, mem.z - 4.2), { grupo: 'memoria', volume: 0.8 }));
      });
    };

    let relogio = 0;
    mem.ticks.push((dt) => {
      relogio += dt;
      if (jogo.ativo) {
        if (jogo.t >= jogo.dur) {
          jogo.espera -= dt;
          if (jogo.espera <= 0) {
            proximoPasse();
            jogo.espera = 250 + sortear() * 450;
          }
        } else {
          jogo.t += dt;
          const f = Math.min(1, jogo.t / jogo.dur);
          bola.position.lerpVectors(jogo.de, jogo.para, 1 - (1 - f) * (1 - f));
          bola.rotation.x -= dt * 0.012;
        }
      }
      // Cada jogador vira para a bola e anda um pouco atrás dela, sem sair da sua zona.
      for (const j of jogadores) {
        if (!j.grupo.visible) continue;
        const alvoX = j.casa.x + Math.max(-0.6, Math.min(0.6, (bola.position.x - j.casa.x) * 0.35));
        const alvoZ = j.casa.z + Math.max(-0.5, Math.min(0.5, (bola.position.z - j.casa.z) * 0.35));
        j.grupo.position.x += (alvoX - j.grupo.position.x) * Math.min(1, dt / 600);
        j.grupo.position.z += (alvoZ - j.grupo.position.z) * Math.min(1, dt / 600);
        j.grupo.rotation.y = Math.atan2(bola.position.x - j.grupo.position.x, bola.position.z - j.grupo.position.z);
        // A comemoração: pulos que vão diminuindo.
        if (j.pulo > 0) {
          j.pulo = Math.max(0, j.pulo - dt / 2600);
          j.grupo.position.y = Math.abs(Math.sin(relogio * 0.011 + j.casa.x)) * 0.28 * j.pulo;
        }
      }
    });

    const reiniciarAntes = mem.reiniciar;
    mem.reiniciar = () => {
      reiniciarAntes?.();
      jogo.ativo = false;
      jogo.gol = false;
      jogo.api = null;
      semente = 7;
      bola.visible = false;
      for (const j of jogadores) {
        j.grupo.visible = false;
        j.grupo.position.copy(j.casa);
        j.pulo = 0;
      }
      for (const { mm, time, parte } of camisas) mm.color.set(parte === 0 ? times[time].cor : times[time].calcao);
      placarMat.map?.dispose();
      placarMat.map = texturaPlacar(' ', ' ');
      placarMat.needsUpdate = true;
      iluminar(placarMat, 0);
      placar.scale.y = 1;
    };
  },

  // Atenas, 2004: a final à noite. Gramado com as bandas laterais, arquibancadas de concreto
  // cheias (verde e amarelo de um lado, azul-celeste e branco do outro), torres de refletores, o
  // gol com o goleiro, o chamador atrás dele e o cobrador vendado na marca do pênalti.
  campo(mem, c) {
    const { config, pulsos } = c;
    const m = mem.medidas;
    construirSala(mem, c, {
      teto: false,
      paredes: false,
      corChao: '#ffffff',
      mapaChao: texturaGramado({ largura: m.largura, profundidade: m.profundidade }),
      gradeChao: 1.0,
    });
    ceu(mem, texturaCeuNoite());
    // Atenas no horizonte: a Acrópole iluminada à noite (foto real de hoje, CC0), por cima das arquibancadas.
    // Mistura aditiva: o céu preto da foto some e só ficam as luzes da Acrópole sobre o nosso céu.
    const acropole = fotoEmCurva(mem, c, 'src/assets/tunel/atenas-acropole-panorama.jpg', { raio: 26, altura: 7.5, arcoGraus: 70, y: 3.6 });
    acropole.material.transparent = true;
    acropole.material.blending = THREE.AdditiveBlending;
    acropole.material.depthWrite = false;
    const frente = mem.z - (m.profundidade - m.atras);
    const material = (cor, opcoes = {}) => {
      const mm = pulsos.material({ cor, base: 0.03, transparente: Boolean(opcoes.transparent), lados: opcoes.side ?? THREE.FrontSide });
      if (opcoes.map) mm.map = opcoes.map;
      if (opcoes.transparent) mm.depthWrite = false;
      return mm;
    };

    // Bandas laterais (as placas de 1 m que seguram a bola no campo).
    const comprimentoBanda = m.profundidade - 1.4;
    const banda = texturizado(c, texturaBanda({ texto: 'ATENAS 2004 · FUTEBOL DE 5', cor: '#1d4f91', corDetalhe: '#ffffff', repetir: { x: comprimentoBanda / 5, y: 1 } }), 0.03);
    const xBanda = m.largura / 2 - 1.6;
    for (const s of [-1, 1]) {
      const b = plano(mem.grupo, banda, comprimentoBanda, 1.0, [s * xBanda, 0.5, mem.z - (m.profundidade - m.atras) / 2 - 0.2], [0, -s * MEIO, 0]);
      b.material.side = THREE.DoubleSide;
    }

    // Arquibancadas de concreto, com degraus altos e a torcida sentada.
    const brasil = ['#ffd21f', '#ffd21f', '#1e8f4e', '#f2f2f2', '#ffd21f', '#1d3f8f'];
    const argentina = ['#8fc6ee', '#f4f4f4', '#8fc6ee', '#1d2a44', '#f4f4f4'];
    const misto = ['#ffd21f', '#8fc6ee', '#f2f2f2', '#c2463a', '#2b2b2b', '#1e8f4e'];
    const torcida = arquibancadas(mem, c, [
      { cx: -m.largura / 2 - 0.4, cz: mem.z - 4, comprimento: m.profundidade - 1, giro: MEIO, cores: brasil },
      { cx: m.largura / 2 + 0.4, cz: mem.z - 4, comprimento: m.profundidade - 1, giro: -MEIO, cores: argentina },
      { cx: 0, cz: frente - 0.4, comprimento: m.largura + 1, giro: 0, cores: misto },
      { cx: 0, cz: mem.z + m.atras + 2.2, comprimento: m.largura + 1, giro: Math.PI, cores: misto },
    ]);

    // Bandeiras tremulando na torcida: Brasil de um lado, Argentina do outro, Grécia (a casa) no fundo.
    const mastro = objeto(c, '#2a2a2a', 0.02);
    const panos = { brasil: texturizado(c, texturaBandeira('brasil'), 0.03), argentina: texturizado(c, texturaBandeira('argentina'), 0.03), grecia: texturizado(c, texturaBandeira('grecia'), 0.03) };
    const flamulas = [];
    const bandeira = (pais, x, y, z, giro) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = giro;
      mem.grupo.add(g);
      cilindro(g, mastro, 0.015, 1.6, [0, 0.8, 0]);
      const pano = new THREE.Group();
      pano.position.set(0, 1.25, 0);
      g.add(pano);
      plano(pano, panos[pais], 0.9, 0.6, [0.45, 0, 0]);
      flamulas.push({ pano, fase: x * 1.7 + z });
    };
    for (const [k, z] of [-1.5, -4, -6.5, -9].entries()) {
      bandeira('brasil', -m.largura / 2 - 1.6 - (k % 2) * 1.2, 1.5 + (k % 2) * 0.8, mem.z + z, MEIO);
      bandeira('argentina', m.largura / 2 + 1.6 + (k % 2) * 1.2, 1.5 + (k % 2) * 0.8, mem.z + z - 0.7, -MEIO);
    }
    for (const x of [-4.5, -1.5, 2, 5]) bandeira(x > 0 ? 'grecia' : 'brasil', x, 2.6, frente - 1.6, 0);
    // As bandeiras seguem a torcida: tremulam com o barulho e caem paradas no silêncio.
    mem.ticks.push(() => {
      const agora = performance.now() / 1000;
      const a = torcida.agito;
      for (const f of flamulas) {
        f.pano.rotation.y = (0.08 + 0.6 * a) * Math.sin(agora * (1.5 + 4 * a) + f.fase);
        f.pano.rotation.z = -0.5 * (1 - Math.min(1, a * 2));
      }
    });
    // A faixa dos Jogos, pendurada na arquibancada do fundo (em grego e em português).
    const faixaJogos = texturizado(c, texturaFaixaPano('ΑΘΗΝΑ 2004 · JOGOS PARALÍMPICOS', { fundo: '#f4f1ea', tinta: '#0d5eaf' }), 0.03);
    plano(mem.grupo, faixaJogos, 7.5, 0.9, [0, 0.75, frente - 0.02]);
    mem.acoes.torcida = (e) => {
      torcida.alvo = e.agito ?? 0;
    };

    // Torres de refletores nos cantos do fundo.
    const ferro = objeto(c, '#4a4d52', 0.02);
    const painel = c.pulsos.material({ cor: '#fffbe8', base: 0.25 });
    painel.emissive = new THREE.Color('#fff6dc');
    for (const s of [-1, 1]) {
      const x = s * (m.largura / 2 + 1.5);
      const z = frente - 3.5;
      cilindro(mem.grupo, ferro, 0.16, 11, [x, 5.5, z]);
      const lampadas = new THREE.Group();
      lampadas.position.set(x, 11.2, z);
      lampadas.rotation.set(0.25, -s * 0.5, 0);
      mem.grupo.add(lampadas);
      caixa(lampadas, ferro, [2.6, 1.5, 0.2], [0, 0, -0.08]);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) malha(lampadas, new THREE.CircleGeometry(0.17, 14), painel, [-1.0 + b * 0.5, -0.45 + a * 0.45, 0.03]);
    }

    const pg = mem.local('gol');
    const gol = criarGol(config, (corGol, opcoes = {}) => material(corGol, { ...opcoes, side: THREE.DoubleSide }));
    gol.grupo.position.set(0, 0, pg.z + 0.5);
    mem.grupo.add(gol.grupo);

    const pr = mem.local('refletor');
    const halo = aditivo('#fff4d6', c.recursos.mancha, 0);
    const brilho = plano(mem.grupo, halo, 22, 12, [pr.x, pr.y + 2, pr.z - 2]);
    voltarParaPessoa(brilho, mem.z);
    const lampada = basico('#fff6de');

    // O cobrador do Brasil (vendado, de costas para a pessoa), o goleiro e o chamador atrás do gol.
    const cobrador = criarAtletaUniformizado(material, { camisa: '#ffd21f', calcao: '#1d3f8f', meiao: '#f2f2f2', numero: 7, numeroCor: '#0d6b34', venda: true });
    const pc = mem.local('cobrador');
    cobrador.grupo.position.set(pc.x, 0, pc.z);
    cobrador.grupo.rotation.y = Math.PI;
    mem.grupo.add(cobrador.grupo);
    const goleiro = criarAtletaUniformizado(material, { camisa: '#3a3f47', calcao: '#1b1b1b', meiao: '#3a3f47', numero: 1, numeroCor: '#f4f4f4', luvas: '#e8e8e8', pele: '#c99a74', cabelo: '#3a2a1c' }, 1.82);
    const pgo = mem.local('goleiro');
    goleiro.grupo.position.set(pgo.x, 0, pgo.z);
    mem.grupo.add(goleiro.grupo);
    const chamador = criarAtletaUniformizado(material, { camisa: '#0d6b34', calcao: '#0d6b34', meiao: '#0d6b34', chuteira: '#f2f2f2', pele: '#5e3a26' }, 1.78);
    chamador.grupo.position.set(0.6, 0, pg.z - 1.9);
    mem.grupo.add(chamador.grupo);

    const pb = mem.local('marca');
    const bolaMat = basico(c.T.bola.cor);
    const bola = malha(mem.grupo, new THREE.SphereGeometry(config.bola.raio, 18, 12), bolaMat, [pb.x, config.bola.raio, pb.z]);

    // O placar do estádio, numa estrutura própria por cima da arquibancada do fundo.
    const placarMat = basico('#ffffff', { map: texturaPlacar(mem.trecho.placar, mem.trecho.placarDetalhe), transparent: true });
    const placar = plano(mem.grupo, placarMat, 3.6, 1.0, [0, 4.9, frente - 4.6]);
    voltarParaPessoa(placar, mem.z);
    caixa(mem.grupo, ferro, [3.9, 1.25, 0.15], [0, 4.9, frente - 4.7]);
    for (const s of [-1, 1]) cilindro(mem.grupo, ferro, 0.07, 4.2, [s * 1.6, 2.2, frente - 4.7]);

    mem.luz.refletor = (v) => {
      halo.opacity = 0.6 * v;
      iluminar(lampada, 0.2 + 0.8 * v);
      iluminar(bolaMat, 0.15 + 0.85 * v);
      pulsos.definirLuz(painel, v);
    };
    mem.luz.placar = (v) => iluminar(placarMat, v);

    const torcidaPontos = ['torcidaEsq', 'torcidaDir', 'torcidaFundo', 'torcidaTras'];
    mem.acoes.shh = (e, api) => {
      torcida.alvo = 0;
      // A gravação da torcida pedindo silêncio, se estiver na pasta; senão, os nove "shh" do código.
      const gravado = api.tocarEm('torcidaShh', mem.local(torcidaPontos[2]), { grupo: 'memoria', volume: 1 });
      for (let k = 0; k < 9; k++) {
        const base = mem.local(torcidaPontos[k % 3]);
        const p = base.clone().add(new THREE.Vector3((k % 3) - 1, 0, ((k * 7) % 5) - 2));
        api.depois(k * 140, () => {
          if (!gravado) api.tocarEm(`shh${k + 1}`, p, { grupo: 'memoria', volume: 0.9 });
          api.pulsar(p, { alcance: 3.5, intensidade: 0.45, velocidade: 3 });
        });
      }
    };
    const de = { cobrador: cobrador.grupo.position.clone(), bola: bola.position.clone() };
    const naBola = new THREE.Vector3(pb.x + 0.25, 0, pb.z + 0.35);
    const noGol = new THREE.Vector3(-1.1, 0.7, pg.z - 0.2);
    const posicionarCobranca = () => {
      cobrador.grupo.position.copy(de.cobrador);
      cobrador.corpo.rotation.x = 0;
      bola.position.copy(de.bola);
      goleiro.grupo.rotation.z = 0;
      goleiro.grupo.position.x = pgo.x;
    };
    // A cobrança; lento > 1 é o replay em câmera lenta (mesmo lance, tempos multiplicados).
    const cobranca = (api, lento = 1) => {
      api.animar(500 * lento, 'entrada', (f) => {
        cobrador.grupo.position.lerpVectors(de.cobrador, naBola, f);
        cobrador.corpo.rotation.x = -0.25 * f;
      }, () => {
        api.animar(420 * lento, 'saida', (f) => bola.position.lerpVectors(de.bola, noGol, f));
        api.animar(380 * lento, 'suave', (f) => {
          goleiro.grupo.rotation.z = -1.1 * f;
          goleiro.grupo.position.x = pgo.x + 0.9 * f;
        });
      });
    };
    mem.acoes.cobrar = (e, api) => cobranca(api);
    // O replay: o lance volta e passa de novo, devagar, com o som esticado e abafado (como numa
    // lembrança) e a torcida explodindo em câmera lenta quando a bola entra.
    mem.acoes.replay = (e, api) => {
      const lento = e.lento ?? 3;
      posicionarCobranca();
      api.pulsar(pb, { alcance: 6, intensidade: 0.5, velocidade: 2 });
      api.tocarEm('guizoParado', pb, { grupo: 'memoria', volume: 0.6, taxa: 0.7, filtro: 2200 });
      cobranca(api, lento);
      api.depois(500 * lento, () => api.tocarEm('chuteReplay', pb, { grupo: 'memoria', volume: 1, taxa: 0.6, filtro: 2000 }));
      api.depois((500 + 420) * lento, () => {
        torcida.alvo = 0.8;
        api.depois(1800, () => (torcida.alvo = 0.3));
        api.tocarEm('torcida', mem.local('torcidaFundo'), { grupo: 'memoria', volume: 1, taxa: 0.75, filtro: 2500 });
        api.pulsar(noGol, { alcance: 12, intensidade: 0.8, velocidade: 4 });
      });
    };
    mem.reiniciar = () => {
      posicionarCobranca();
      torcida.alvo = 0;
    };
    // Dois telões nos cantos do fundo, com fotos reais dos Jogos de 2004; acendem com os refletores.
    const telao = objeto(c, '#121417', 0.02);
    for (const s of [-1, 1]) {
      const x = s * 4.2;
      const z = mem.z - 8.5;
      caixa(mem.grupo, telao, [3.5, 2.1, 0.12], [x, 3.4, z - 0.1]);
      for (const dx of [-1.2, 1.2]) cilindro(mem.grupo, ferro, 0.06, 2.4, [x + dx, 1.2, z - 0.12]);
    }
    mem.ancoras.telaoCampo = { pos: [-4.2, 3.4, 8.5], largura: 3.2, altura: 1.8, canal: 'refletor', giro: 0 };
    mem.ancoras.telaoCampoDir = { pos: [4.2, 3.4, 8.5], largura: 3.2, altura: 1.8, canal: 'refletor', giro: 0 };
  },

  // Os cinco ouros: uma cerimônia de pódio. Arena escura, cinco mastros; a cada golpe um ouro
  // acende, a bandeira do Brasil sobe no seu mastro e a arena estoura em flashes.
  roda(mem, c) {
    // 2008–2020: o momento da medalha. Nada de campo nem de arquibancada: o escuro de uma arena
    // cheia, o pódio na frente, os mastros atrás, e os telões das fotos dos lados.
    construirSala(mem, c, { teto: false, paredes: false, corChao: '#1a1c22', gradeChao: 1.0 });
    // A arena fechada no escuro: uma cúpula preta, para o resto do mundo não aparecer atrás.
    const breu = new THREE.Mesh(
      new THREE.SphereGeometry(30, 32, 16),
      new THREE.MeshBasicMaterial({ color: '#020306', side: THREE.BackSide, fog: false }),
    );
    breu.position.set(0, 0, mem.z - 2);
    breu.renderOrder = -1;
    mem.grupo.add(breu);
    const xMastros = [-2, -1, 0, 1, 2];
    const fMastro = 5.6;
    const zMastro = mem.z - fMastro;
    const alturaMastro = 4.6;

    // O pódio: três degraus (o do meio mais alto), brancos, com a faixa dourada no topo.
    const podio = objeto(c, '#ecebe7', 0.05);
    const ouro = objeto(c, '#ffd21f', 0.08);
    const zp = mem.z - 3.4;
    for (const [x, h, n] of [[-1.05, 0.42, '2'], [0, 0.66, '1'], [1.05, 0.3, '3']]) {
      caixa(mem.grupo, podio, [1, h, 0.9], [x, h / 2, zp]);
      caixa(mem.grupo, ouro, [1.01, 0.05, 0.91], [x, h - 0.03, zp]);
      const numero = basico('#ffffff', { map: texturaRotulo(n, { largura: 128, altura: 128, fundo: null, cor: '#3a3a3a', tamanho: 96, peso: 800 }), transparent: true });
      iluminar(numero, 0.05);
      plano(mem.grupo, numero, 0.34, 0.34, [x, h / 2, zp + 0.452]);
      (mem.numeros ??= []).push(numero);
    }

    // Os mastros, com a bandeira em cada um (começa embaixo), o ouro do ano na frente
    // e um holofote que desce de cima quando aquele ouro acende.
    const metal = objeto(c, '#c9ccd2', 0.06);
    const acesas = [];
    const mastros = (mem.trecho.medalhas ?? []).map((dados, k) => {
      const x = xMastros[k] ?? (k - 2) * 1.0;
      cilindro(mem.grupo, metal, 0.035, alturaMastro, [x, alturaMastro / 2, zMastro]);
      malha(mem.grupo, new THREE.SphereGeometry(0.06, 12, 8), metal, [x, alturaMastro + 0.04, zMastro]);
      // A bandeira: um pano em faixas (que ondula), preso ao mastro pela borda esquerda.
      const geo = new THREE.PlaneGeometry(0.84, 0.56, 14, 1);
      geo.translate(0.42 + 0.035, 0, 0);
      const pano = basico('#ffffff', { map: texturaBandeira('brasil'), side: THREE.DoubleSide });
      iluminar(pano, 0.04);
      const bandeira = new THREE.Mesh(geo, pano);
      bandeira.position.set(x, 0.5, zMastro);
      bandeira.visible = false; // só aparece quando o seu ouro acende, e sobe
      mem.grupo.add(bandeira);
      // O ouro, de frente para a pessoa, na altura do olhar.
      const material = basico('#ffffff', { map: texturaMedalha(dados), transparent: true, alphaTest: 0.1 });
      iluminar(material, 0.03);
      const halo = aditivo('#ffd21f', c.recursos.mancha, 0);
      const g = new THREE.Group();
      g.position.set(x, 1.75, zMastro + 0.18);
      voltarParaPessoa(g, mem.z);
      mem.grupo.add(g);
      plano(g, material, 0.76, 0.95, [0, 0, 0]);
      plano(g, halo, 1.7, 1.7, [0, 0, -0.03]);
      // Só dá para pegar o ouro (olhar e trazer para perto) depois da cerimônia: durante ela,
      // uma medalha voando até o rosto taparia as bandeiras subindo.
      mem.alvos[`medalha${k}`] = { obj: g, raio: 0.5, tipos: [] };
      // O holofote: um cone de luz aditiva de cima até o chão, e a mancha de luz no chão.
      const facho = aditivo('#fff3cf', null, 0);
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.75, 7, 24, 1, true), facho);
      cone.position.set(x, 3.5, zMastro + 0.1);
      mem.grupo.add(cone);
      const poca = aditivo('#fff0c4', c.recursos.mancha, 0);
      plano(mem.grupo, poca, 1.8, 1.8, [x, 0.02, zMastro + 0.1], [-MEIO, 0, 0]);
      acesas.push(false);
      return { g, inicio: g.position.clone(), material, halo, bandeira, pano, geo, base: geo.attributes.position.array.slice(), facho, poca, k };
    });

    // A arena no escuro: os flashes das câmeras e dos celulares da torcida, num anel em volta.
    const N = 260;
    const pos = new Float32Array(N * 3);
    const cores = new Float32Array(N * 3);
    const brilho = [];
    for (let i = 0; i < N; i++) {
      const a = (Math.random() - 0.5) * Math.PI * 1.75;
      const r = 11 + Math.random() * 5;
      pos.set([Math.sin(a) * r, 0.6 + Math.random() * 6.5 * (r / 16), mem.z - Math.cos(a) * r], i * 3);
      brilho.push({ v: 0, fase: Math.random() * 1000 });
    }
    const geoFlash = new THREE.BufferGeometry();
    geoFlash.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geoFlash.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    const flashes = new THREE.Points(geoFlash, new THREE.PointsMaterial({
      size: 0.32, map: c.recursos.mancha, vertexColors: true, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    mem.grupo.add(flashes);
    let agito = 0; // 0: arena quieta; 1: cada ouro acende uma rajada de flashes
    let rajada = 0;

    // O anel de LED da arena, no alto, dando a volta (acima dos telões): acende no último ouro.
    const anelMat = new THREE.MeshBasicMaterial({
      map: texturaBanda({ texto: 'PEQUIM 2008 · LONDRES 2012 · RIO 2016 · TÓQUIO 2020', cor: '#07090d', corDetalhe: '#ffd21f', repetir: { x: 3, y: 1 } }),
      side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false,
    });
    const anel = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 0.9, 64, 1, true), anelMat);
    anel.position.set(0, 5.6, mem.z);
    mem.grupo.add(anel);
    if (anelMat.map) {
      anelMat.map.wrapS = THREE.RepeatWrapping;
      anelMat.map.repeat.x = -3; // visto por dentro: desespelha
    }

    let tempo = 0;
    mem.ticks.push((dt) => {
      tempo += dt;
      // As bandeiras hasteadas ondulam.
      for (const md of mastros) {
        if (!acesas[md.k]) continue;
        const p = md.geo.attributes.position.array;
        for (let i = 0; i < p.length; i += 3) {
          const dx = md.base[i] - 0.035;
          p[i + 2] = md.base[i + 2] + Math.sin(dx * 5.5 - tempo * 0.006 + md.k) * 0.07 * Math.min(1, dx / 0.3);
        }
        md.geo.attributes.position.needsUpdate = true;
      }
      // Os flashes piscam: uns poucos sempre, muitos logo depois de cada ouro.
      rajada = Math.max(0, rajada - dt / 900);
      const chance = agito * (0.004 + 0.05 * rajada);
      for (let i = 0; i < N; i++) {
        const b = brilho[i];
        if (Math.random() < chance) b.v = 1;
        b.v = Math.max(0, b.v - dt / 140);
        cores[i * 3] = cores[i * 3 + 1] = cores[i * 3 + 2] = b.v;
      }
      geoFlash.attributes.color.needsUpdate = true;
      anel.rotation.y += dt * 0.00004;
    });

    mem.acoes.medalha = (e, api) => {
      const md = mastros[e.indice];
      if (!md) return;
      acesas[e.indice] = true;
      const p = md.g.position.clone();
      api.tocarEm('golpe', p, { grupo: 'memoria', volume: 1 });
      api.pulsar(p, { alcance: 10, intensidade: 1.1, velocidade: 6 });
      api.vibrar(0.7, 140);
      agito = 1;
      rajada = 1;
      api.animar(600, 'saida', (f) => {
        iluminar(md.material, 0.03 + 0.97 * f);
        md.halo.opacity = 0.4 * f;
        md.facho.opacity = 0.07 * f;
        md.poca.opacity = 0.45 * f;
        iluminar(md.pano, 0.04 + 0.96 * f);
        for (const n of mem.numeros) iluminar(n, Math.max(n.color.r, 0.05 + 0.6 * (e.indice + f) / mastros.length));
      });
      // A bandeira sobe até o alto do mastro.
      md.bandeira.visible = true;
      api.animar(1700, 'suave', (f) => {
        md.bandeira.position.y = 0.5 + f * (alturaMastro - 0.35 - 0.5);
      });
      if (e.indice === mastros.length - 1) {
        api.animar(1500, 'suave', (f) => (anelMat.opacity = f), () => {
          for (const m of mastros) mem.alvos[`medalha${m.k}`].tipos = ['pegar'];
        });
      }
    };

    // "Cinco ouros": a arena inteira estoura em flashes.
    mem.acoes.ovacao = (e, api) => {
      agito = 1;
      rajada = 1.6;
      api.pulsar(new THREE.Vector3(0, 2, zMastro), { alcance: 14, intensidade: 0.9, velocidade: 5 });
    };

    mem.reiniciar = () => {
      agito = 0;
      rajada = 0;
      anelMat.opacity = 0;
      for (const n of mem.numeros) iluminar(n, 0.05);
      for (const b of brilho) b.v = 0;
      cores.fill(0);
      geoFlash.attributes.color.needsUpdate = true;
      for (const md of mastros) {
        acesas[md.k] = false;
        iluminar(md.material, 0.03);
        iluminar(md.pano, 0.04);
        mem.alvos[`medalha${md.k}`].tipos = [];
        md.halo.opacity = 0;
        md.facho.opacity = 0;
        md.poca.opacity = 0;
        md.bandeira.position.y = 0.5;
        md.bandeira.visible = false;
        md.geo.attributes.position.array.set(md.base);
        md.geo.attributes.position.needsUpdate = true;
        if (!md.g.userData.segurando) {
          md.g.position.copy(md.inicio);
          voltarParaPessoa(md.g, mem.z);
        }
      }
    };

    // Os telões das fotos: dois de cada lado, em ângulo, longe dos mastros; nada passa na frente.
    const moldura = objeto(c, '#111318', 0.03);
    const filete = objeto(c, '#ffd21f', 0.05);
    const telao = (nome, graus) => {
      const a = (graus * Math.PI) / 180;
      const d = 5.6;
      const pos = [Math.sin(a) * d, 2.2, Math.cos(a) * d];
      mem.ancoras[nome] = { pos, largura: 2.6, altura: 1.46 };
      const g = new THREE.Group();
      g.position.set(pos[0], pos[1], mem.z - pos[2]);
      voltarParaPessoa(g, mem.z);
      mem.grupo.add(g);
      caixa(g, moldura, [2.84, 1.7, 0.1], [0, 0, -0.06]);
      caixa(g, filete, [2.84, 0.03, 0.11], [0, -0.86, -0.06]);
      cilindro(mem.grupo, moldura, 0.05, pos[1] - 0.85, [pos[0], (pos[1] - 0.85) / 2, mem.z - pos[2] - 0.15]);
    };
    telao('parede', -43);
    telao('parede2', -72);
    telao('paredeDir', 43);
    telao('paredeDir2', 72);
  },

  // 2017: um palco escuro, um microfone e o telão.
  palco(mem, c) {
    // 2017: o auditório do anúncio. Painéis acústicos, carpete, cortina, refletores no teto e as
    // fileiras de poltronas onde quem chega está de pé, no corredor.
    const m = mem.medidas;
    construirSala(mem, c, {
      corParede: '#ffffff',
      mapaParede: texturaPainelAcustico({ repetir: { x: m.profundidade / 1.2, y: m.altura / 1.2 } }),
      corTeto: '#26282d',
      corChao: '#7a3b3b',
    });
    const pp = mem.local('palco');
    const tablado = objeto(c, '#2a2c31', 0.03);
    caixa(mem.grupo, tablado, [m.largura - 0.4, 0.5, 2.2], [pp.x, 0.25, pp.z]);
    const borda = objeto(c, '#c9a64a', 0.04);
    caixa(mem.grupo, borda, [m.largura - 0.4, 0.04, 0.04], [pp.x, 0.5, pp.z + 1.1]);
    // Cortina nas laterais do palco e o bandô em cima.
    const cortina = texturizado(c, texturaCortina({ repetir: { x: 2, y: 1 } }), 0.02);
    const zc = pp.z - 0.9;
    for (const s of [-1, 1]) plano(mem.grupo, cortina, 1.5, m.altura, [s * (m.largura / 2 - 0.8), m.altura / 2, zc]);
    plano(mem.grupo, cortina, m.largura, 0.7, [0, m.altura - 0.35, zc + 0.05]);
    // Refletores numa vara de luz no teto, apontados para o palco.
    const ferro = objeto(c, '#1b1c20', 0.02);
    const lente = c.pulsos.material({ cor: '#fff1c8', base: 0.3 });
    lente.emissive = new THREE.Color('#fff1c8');
    const zv = mem.z - 1.2;
    cilindro(mem.grupo, ferro, 0.03, m.largura - 0.6, [0, m.altura - 0.4, zv], [0, 0, MEIO]);
    for (const x of [-2.2, -0.8, 0.8, 2.2]) {
      const g = new THREE.Group();
      g.position.set(x, m.altura - 0.62, zv);
      g.rotation.x = -0.55;
      mem.grupo.add(g);
      malha(g, new THREE.CylinderGeometry(0.11, 0.14, 0.32, 12), ferro, [0, 0, 0], [MEIO, 0, 0]);
      malha(g, new THREE.CircleGeometry(0.11, 14), lente, [0, 0, -0.17], [0, Math.PI, 0]);
    }
    // Poltronas: três fileiras de cada lado do corredor, viradas para o palco.
    const tecido = objeto(c, '#7d1f28', 0.02);
    const pe = objeto(c, '#222', 0.02);
    for (let fila = 0; fila < 3; fila++) {
      const z = mem.z + 0.2 - fila * 0.95 + 1.6;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const x = s * (0.85 + k * 0.6);
          caixa(mem.grupo, tecido, [0.5, 0.1, 0.45], [x, 0.45, z]);
          caixa(mem.grupo, tecido, [0.5, 0.55, 0.08], [x, 0.75, z + 0.24]);
          caixa(mem.grupo, pe, [0.06, 0.4, 0.4], [x - 0.28, 0.2, z]);
        }
      }
    }
    const pm = mem.local('microfone');
    const cromado = objeto(c, '#c9d3da', 0.05);
    cilindro(mem.grupo, cromado, 0.012, pm.y, [pm.x, pm.y / 2, pm.z]);
    malha(mem.grupo, new THREE.SphereGeometry(0.045, 12, 8), cromado, [pm.x, pm.y + 0.04, pm.z]);

    const pt = mem.local('telao');
    const telao = new THREE.Group();
    telao.position.copy(pt);
    voltarParaPessoa(telao, mem.z);
    mem.grupo.add(telao);
    const moldura = basico('#0c0e10');
    caixa(telao, moldura, [3.4, 2.0, 0.08], [0, 0, -0.05]);
    const tela = basico('#1b2a44');
    plano(telao, tela, 3.2, 1.8, [0, 0, 0]);
    const nome = basico('#ffffff', { map: texturaPlacaNome({ nome: mem.trecho.placaNome.nome, numero: mem.trecho.placaNome.numero }), transparent: true });
    const cargo = basico('#ffffff', { map: texturaRotulo(mem.trecho.cargo, { largura: 768, altura: 128, fundo: null, cor: '#ffd21f', tamanho: 56 }), transparent: true });
    const grafico = new THREE.Group();
    telao.add(grafico);
    plano(grafico, nome, 2.6, 0.49, [0, 0.3, 0.01]);
    plano(grafico, cargo, 2.6, 0.43, [0, -0.4, 0.01]);
    mem.alvos.telao = { obj: telao, raio: 1.3, tipos: ['olhar'] };
    mem.luz.telao = (v) => {
      iluminar(tela, 0.05 + 0.95 * v);
      iluminar(nome, v);
      iluminar(cargo, v);
    };
    mem.acoes.acenderTelao = (e, api) => {
      api.pulsar(pt, { alcance: 7, intensidade: 0.8, cor: mem.trecho.cor });
      for (const md of mem.midias) md.tocar?.();
    };
    mem.ancoras.telao = { pos: [pt.x, pt.y, -(pt.z - mem.z)], largura: 3.1, altura: 1.74, canal: 'telao', esconder: () => (grafico.visible = false), reexibir: () => (grafico.visible = true) };
  },

  // Paris: o campo na chuva, a Torre ao fundo e o placar.
  paris(mem, c) {
    const m = mem.medidas;
    construirSala(mem, c, {
      teto: false,
      paredes: false,
      corChao: '#ffffff',
      mapaChao: texturaGramado({ largura: m.largura, profundidade: m.profundidade, cores: ['#2bb3a8', '#27a69b'] }),
      gradeChao: 1.0,
    });
    ceu(mem, texturaCeuTarde({ topo: '#1f2838', meio: '#4a5367', horizonte: '#6f7889' }));
    const t = mem.trecho;
    const frente = mem.z - (m.profundidade - m.atras);

    // O estádio de verdade: a foto da Torre Eiffel sobre a arquibancada, em curva na frente.
    fotoEmCurva(mem, c, 'src/assets/tunel/paris2024-estadio-2.jpg', { raio: 11, altura: 11, arcoGraus: 85, y: -1.2 });

    // Bandas laterais do campo, arquibancadas dos lados e atrás.
    const banda = objeto(c, '#1f4f7a', 0.03);
    const xBanda = m.largura / 2 - 1.3;
    for (const s of [-1, 1]) caixa(mem.grupo, banda, [0.06, 1.0, m.profundidade - 1.2], [s * xBanda, 0.5, mem.z - (m.profundidade - m.atras) / 2]);
    const franca = ['#1d3f8f', '#f2f2f2', '#d62839', '#1d3f8f', '#f2f2f2'];
    const brasil = ['#ffd21f', '#1e8f4e', '#ffd21f', '#f2f2f2', '#1d3f8f'];
    const torcida = arquibancadas(mem, c, [
      { cx: -m.largura / 2 - 0.2, cz: mem.z - 3, comprimento: m.profundidade - 2, giro: MEIO, cores: brasil, degraus: 5 },
      { cx: m.largura / 2 + 0.2, cz: mem.z - 3, comprimento: m.profundidade - 2, giro: -MEIO, cores: franca, degraus: 5 },
      { cx: 0, cz: mem.z + m.atras + 2.2, comprimento: m.largura, giro: Math.PI, cores: brasil, degraus: 5 },
    ]);

    const gol = criarGol(c.config, (corGol, opcoes = {}) => {
      const mm = c.pulsos.material({ cor: corGol, base: 0.03, transparente: Boolean(opcoes.transparent), lados: THREE.DoubleSide });
      if (opcoes.map) mm.map = opcoes.map;
      if (opcoes.transparent) mm.depthWrite = false;
      return mm;
    });
    gol.grupo.position.set(0, 0, frente + 0.4);
    mem.grupo.add(gol.grupo);

    const pp = mem.local('placar');
    const placarMat = basico('#ffffff', { map: texturaPlacar(t.placar, t.placarDetalhe), transparent: true });
    const placar = plano(mem.grupo, placarMat, 1.8, 0.5, [pp.x, pp.y, pp.z]);
    voltarParaPessoa(placar, mem.z);
    mem.luz.torre = () => {};
    mem.luz.placar = (v) => iluminar(placarMat, v);

    const ch = t.chuva;
    const risco = 0.16;
    const altura = 5;
    const posicoes = new Float32Array(ch.gotas * 6);
    for (let i = 0; i < ch.gotas; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * ch.raio;
      const x = Math.cos(a) * r;
      const z = mem.z + Math.sin(a) * r;
      const y = Math.random() * altura;
      posicoes.set([x, y, z, x, y + risco, z], i * 6);
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    const gotas = new THREE.LineSegments(geometria, new THREE.LineBasicMaterial({ color: ch.cor, transparent: true, opacity: ch.opacidade, depthWrite: false }));
    gotas.visible = false;
    gotas.frustumCulled = false;
    mem.grupo.add(gotas);
    mem.ticks.push((dt) => {
      if (!gotas.visible) return;
      const p = geometria.attributes.position.array;
      const queda = (ch.velocidade * dt) / 1000;
      for (let i = 1; i < p.length; i += 6) {
        p[i] -= queda;
        if (p[i] < 0) p[i] += altura;
        p[i + 3] = p[i] + risco;
      }
      geometria.attributes.position.needsUpdate = true;
    });
    mem.acoes.chuva = (e) => {
      gotas.visible = e.ligar !== false;
    };
    // A torcida da Torre Eiffel: parada no "Shhh", pulando no "GET LOUD" e no gol.
    mem.acoes.torcida = (e) => {
      torcida.alvo = e.agito ?? 0;
    };
    let bronze = false;
    mem.acoes.bronze = () => {
      if (bronze) return;
      bronze = true;
      placarMat.map.dispose();
      placarMat.map = texturaPlacar(t.placarBronze, t.placarDetalhe, '#e3a868');
      placarMat.needsUpdate = true;
    };
    mem.reiniciar = () => {
      gotas.visible = false;
      torcida.alvo = 0;
      if (!bronze) return;
      bronze = false;
      placarMat.map.dispose();
      placarMat.map = texturaPlacar(t.placar, t.placarDetalhe);
      placarMat.needsUpdate = true;
    };
    mem.ancoras.telaoParis = { pos: [3.4, 3.8, 5.8], largura: 2.4, altura: 1.35 };
    // Um retrato do lado esquerdo, por cima da arquibancada: o atleta que a voz cita.
    mem.ancoras.retratoParis = { pos: [-3.3, 3.5, 6.0], largura: 1.1, altura: 1.5 };
  },

  // Futebol de cegas: o túnel em obra. As paredes só aparecem onde a pessoa ilumina.
  obra(mem, c) {
    // 2023 →: a obra. Concreto cru, uma parede de tijolo pela metade, lâmpada pendurada no fio,
    // sacos de cimento; pelo tapume aparece o campo que as atletas estão construindo.
    const m = mem.medidas;
    construirSala(mem, c, {
      baseParede: 0,
      corParede: '#ffffff',
      mapaParede: texturaConcreto({ repetir: { x: m.profundidade / 2.5, y: m.altura / 2.5 }, cor: '#a8a49b' }),
      corTeto: '#ffffff',
      mapaTeto: texturaConcreto({ repetir: { x: 3, y: 3 }, semente: 43, cor: '#8f8b83' }),
      corChao: '#ffffff',
      mapaChao: texturaConcreto({ repetir: { x: 3, y: 3 }, semente: 47, cor: '#7f7a70' }),
    });
    const tijolos = texturizado(c, texturaTijolo({ repetir: { x: 1.5, y: 1 } }), 0.02);
    const xMeia = -m.largura / 2 + 0.12;
    caixa(mem.grupo, tijolos, [0.2, 1.3, 2.8], [xMeia + 0.1, 0.65, mem.z - 0.4]);
    const fio = objeto(c, '#111', 0.01);
    const bulbo = c.pulsos.material({ cor: '#ffe7a8', base: 0.4 });
    bulbo.emissive = new THREE.Color('#ffd27a');
    cilindro(mem.grupo, fio, 0.006, 1.2, [0.3, m.altura - 0.6, mem.z - 2.2]);
    malha(mem.grupo, new THREE.SphereGeometry(0.06, 12, 10), bulbo, [0.3, m.altura - 1.25, mem.z - 2.2]);
    const saco = objeto(c, '#cfc3a6', 0.02);
    for (const [x, y, z, g] of [[-1.6, 0.11, -2.6, 0.1], [-1.15, 0.11, -2.55, -0.2], [-1.38, 0.33, -2.6, 0.3]]) {
      malha(mem.grupo, new THREE.BoxGeometry(0.42, 0.2, 0.62), saco, [x, y, mem.z + z], [0, g, 0]).scale.set(1, 1, 1);
    }
    const carrinho = objeto(c, '#2f5f8a', 0.02);
    const roda = objeto(c, '#151515', 0.02);
    const pc = [1.2, 0, mem.z - 1.0];
    malha(mem.grupo, new THREE.CylinderGeometry(0.42, 0.26, 0.3, 14, 1, true), carrinho, [pc[0], 0.42, pc[2]]).material.side = THREE.DoubleSide;
    malha(mem.grupo, new THREE.TorusGeometry(0.13, 0.04, 8, 16), roda, [pc[0], 0.17, pc[2] - 0.5], [0, MEIO, 0]);
    for (const s of [-1, 1]) cilindro(mem.grupo, fio, 0.02, 1.2, [pc[0] + s * 0.22, 0.4, pc[2] + 0.35], [MEIO - 0.25, 0, 0]);
    const pa = mem.local('andaime');
    const ferro = objeto(c, '#8c949a', 0.01);
    for (const dz of [-0.9, 0.9]) {
      for (const dx of [0, 1.0]) cilindro(mem.grupo, ferro, 0.025, 3.2, [pa.x + dx, 1.6, pa.z + dz]);
    }
    for (const y of [1.1, 2.2]) {
      cilindro(mem.grupo, ferro, 0.02, 1.8, [pa.x, y, pa.z], [MEIO, 0, 0]);
      cilindro(mem.grupo, ferro, 0.02, 1.8, [pa.x + 1.0, y, pa.z], [MEIO, 0, 0]);
    }
    const tabua = objeto(c, '#8a6a45', 0.01);
    caixa(mem.grupo, tabua, [1.1, 0.04, 1.9], [pa.x + 0.5, 2.22, pa.z]);
    const tijolo = objeto(c, '#9a5a3c', 0.01);
    for (let k = 0; k < 9; k++) caixa(mem.grupo, tijolo, [0.22, 0.08, 0.11], [1.6 + (k % 3) * 0.24, 0.04 + Math.floor(k / 3) * 0.085, mem.z - 2.2]);
    const fita = basico('#ffffff', { map: texturaZebrada({ x: 10, y: 1 }), side: THREE.DoubleSide, transparent: true });
    iluminar(fita, 0.25);
    const zFrente = mem.z - (mem.medidas.profundidade - mem.medidas.atras) + 0.3;
    for (const giro of [0.32, -0.32]) {
      const f = plano(mem.grupo, fita, mem.medidas.largura * 0.9, 0.1, [0, 1.5, zFrente]);
      f.rotateZ(giro);
    }
    mem.luz.fita = (v) => iluminar(fita, 0.25 + 0.75 * v);
    mem.ancoras.tapume = { pos: [mem.medidas.largura / 2 - 0.05, 1.4, 3.0], largura: 1.4, altura: 1.0, giro: -MEIO };
  },
};
