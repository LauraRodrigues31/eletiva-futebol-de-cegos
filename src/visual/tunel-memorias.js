import {
  inicioDosTrechos,
  medidasDaSala,
  comprimentoDoTrecho,
  pontoDoTrecho,
  pontoDaRoda,
  caixaDaSala,
  fontesVisiveis,
  midiaValida,
} from '../logic/tunel.js';
import { texturaMadeira, texturaRede, texturaPlacaNome } from './canvas.js';
import {
  texturaMancha,
  texturaRotulo,
  texturaMedalha,
  texturaPlacar,
  texturaZebrada,
  texturaTorre,
  texturaSacola,
  texturaPlaca,
} from './tunel-texturas.js';
import { criarPulsos } from './tunel-pulsos.js';
import { criarMidia } from './tunel-midia.js';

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
      criarPlaca(mem, c);
      colocarMidias(mem, c);
      mem.caixa = caixaDaSala(i, config);
    }
    mem.luz.espaco ??= (v) => mem.espaco.forEach((m) => pulsos.definirLuz(m, v));
    return mem;
  });

  for (let i = 0; i < memorias.length - 1; i++) criarCorredor(grupo, memorias[i], memorias[i + 1], c);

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
function construirSala(mem, c, { teto = true, paredes = true, alturaParede = null, corChao = null, mapaChao = null, gradeChao = 0.5, baseParede = null } = {}) {
  const { T, pulsos } = c;
  const m = mem.medidas;
  const frente = mem.z - (m.profundidade - m.atras);
  const tras = mem.z + m.atras;
  const zc = (frente + tras) / 2;
  const hp = alturaParede ?? m.altura;
  const cor = T.cores;
  const base = baseParede ?? T.pulsos.base.parede;
  const chao = pulsos.material({ cor: corChao ?? cor.chao, base: T.pulsos.base.chao, eixos: [1, 0, 1], grade: gradeChao, lados: THREE.DoubleSide });
  if (mapaChao) chao.map = mapaChao;
  plano(mem.grupo, chao, m.largura, m.profundidade, [0, 0, zc], [-MEIO, 0, 0]);
  mem.espaco.push(chao);
  if (teto) {
    const mt = pulsos.material({ cor: cor.teto, base, eixos: [1, 0, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
    plano(mem.grupo, mt, m.largura, m.profundidade, [0, m.altura, zc], [MEIO, 0, 0]);
    mem.espaco.push(mt);
  }
  if (!paredes) return;
  const lateral = pulsos.material({ cor: cor.parede, base, eixos: [0, 1, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
  for (const s of [-1, 1]) plano(mem.grupo, lateral, m.profundidade, hp, [(s * m.largura) / 2, hp / 2, zc], [0, MEIO, 0]);
  const frontal = pulsos.material({ cor: cor.parede, base, eixos: [1, 1, 0], grade: T.pulsos.grade, lados: THREE.DoubleSide });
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
  const chao = pulsos.material({ cor: T.cores.chao, base: T.pulsos.base.chao, eixos: [1, 0, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
  const parede = pulsos.material({ cor: T.cores.parede, base, eixos: [0, 1, 1], grade: T.pulsos.grade, lados: THREE.DoubleSide });
  plano(g, chao, largura, comp, [0, 0, zc], [-MEIO, 0, 0]);
  plano(g, parede, largura, comp, [0, altura, zc], [MEIO, 0, 0]);
  for (const s of [-1, 1]) plano(g, parede, comp, altura, [(s * largura) / 2, altura / 2, zc], [0, MEIO, 0]);
  a.corredor = { chao, parede };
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
    mem.midias.push(midia);
    mem.alvos[`midia${mem.midias.length - 1}`] = { obj: midia.alvo, raio: midia.raio, tipos: m.tipo === 'video' ? ['olhar', 'video'] : ['pegar'], midia };
    if (ancora.esconder) ancora.esconder();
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

const ESPACOS = {
  sala(mem, c) {
    construirSala(mem, c);
  },

  // Anos 1950: um pátio aberto, de muro baixo, com a lata, a garrafa e a bola de sacola.
  patio(mem, c) {
    construirSala(mem, c, { teto: false, alturaParede: 2.2, corChao: '#7a6a52', gradeChao: 1.0 });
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

  // 1978: um ginásio de madeira e um rádio em cima da mesa.
  ginasio(mem, c) {
    const madeira = texturaMadeira({ repetir: { x: mem.medidas.largura / 1.2, y: mem.medidas.profundidade / 1.2 } });
    construirSala(mem, c, { corChao: '#b08860', mapaChao: madeira, gradeChao: 1.2 });
    const pm = mem.local('mesa');
    const madeiraEscura = objeto(c, '#6b4a2e', 0.04);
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
  },

  // Atenas: o campo, a torcida nas arquibancadas, o gol contra a luz dos refletores.
  campo(mem, c) {
    const { config, pulsos } = c;
    construirSala(mem, c, { teto: false, paredes: false, corChao: '#2f6a3a', gradeChao: 1.0 });
    const m = mem.medidas;
    const frente = mem.z - (m.profundidade - m.atras);
    const degrau = pulsos.material({ cor: '#7f8f9a', base: 0.01, eixos: [1, 1, 1], grade: 0.6, lados: THREE.DoubleSide });
    mem.espaco.push(degrau);
    const lugares = [];
    const arquibancada = (cx, cz, comprimento, giro) => {
      const g = new THREE.Group();
      g.position.set(cx, 0, cz);
      g.rotation.y = giro;
      mem.grupo.add(g);
      for (let k = 0; k < 4; k++) {
        caixa(g, degrau, [comprimento, 0.45 * (k + 1), 0.8], [0, 0.225 * (k + 1), -0.8 * k]);
        for (let s = -comprimento / 2 + 0.35; s < comprimento / 2 - 0.2; s += 0.55) lugares.push({ g, x: s + (k % 2) * 0.2, y: 0.45 * (k + 1), z: -0.8 * k });
      }
      return g;
    };
    const grupos = [
      arquibancada(-m.largura / 2, mem.z - 4, m.profundidade - 2, MEIO),
      arquibancada(m.largura / 2, mem.z - 4, m.profundidade - 2, -MEIO),
      arquibancada(0, frente, m.largura - 2, 0),
    ];
    grupos.forEach((g) => g.updateMatrix());
    const pessoa = objeto(c, '#9fb2c2', 0.015);
    const torcida = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.17, 0.42, 3, 8), pessoa, lugares.length);
    const mat = new THREE.Matrix4();
    lugares.forEach((l, k) => {
      mat.makeTranslation(l.x, l.y + 0.38, l.z).premultiply(l.g.matrix);
      torcida.setMatrixAt(k, mat);
    });
    torcida.frustumCulled = false;
    mem.grupo.add(torcida);
    mem.espaco.push(pessoa);

    const pg = mem.local('gol');
    const gol = criarGol(config, (cor, opcoes = {}) => {
      const mm = pulsos.material({ cor, base: 0.03, transparente: Boolean(opcoes.transparent), lados: THREE.DoubleSide });
      if (opcoes.map) mm.map = opcoes.map;
      if (opcoes.transparent) mm.depthWrite = false;
      return mm;
    });
    gol.grupo.position.set(0, 0, pg.z + 0.5);
    mem.grupo.add(gol.grupo);
    mem.espaco.push(...gol.materiais);

    const pr = mem.local('refletor');
    const halo = aditivo('#fff4d6', c.recursos.mancha, 0);
    const brilho = plano(mem.grupo, halo, 16, 9, [pr.x, pr.y - 1.2, pr.z]);
    voltarParaPessoa(brilho, mem.z);
    const lampada = basico('#fff6de');
    const lampadas = [];
    for (const dx of [-4.5, -1.5, 1.5, 4.5]) {
      const l = malha(mem.grupo, new THREE.CircleGeometry(0.45, 20), lampada, [pr.x + dx, pr.y, pr.z - 0.1]);
      voltarParaPessoa(l, mem.z);
      lampadas.push(l);
    }

    const sombra = basico(c.T.cores.silhueta);
    const cobrador = criarSilhueta(sombra);
    const pc = mem.local('cobrador');
    cobrador.grupo.position.set(pc.x, 0, pc.z);
    cobrador.grupo.rotation.y = Math.PI;
    mem.grupo.add(cobrador.grupo);
    const goleiro = criarSilhueta(sombra, 1.8);
    const pgo = mem.local('goleiro');
    goleiro.grupo.position.set(pgo.x, 0, pgo.z);
    mem.grupo.add(goleiro.grupo);

    const pb = mem.local('marca');
    const bolaMat = basico(c.T.bola.cor);
    const bola = malha(mem.grupo, new THREE.SphereGeometry(config.bola.raio, 18, 12), bolaMat, [pb.x, config.bola.raio, pb.z]);

    const placarMat = basico('#ffffff', { map: texturaPlacar(mem.trecho.placar, mem.trecho.placarDetalhe), transparent: true });
    const placar = plano(mem.grupo, placarMat, 3.6, 1.0, [0, config.gol.altura + 2.4, pg.z - 1.5]);
    voltarParaPessoa(placar, mem.z);

    mem.luz.refletor = (v) => {
      halo.opacity = 0.75 * v;
      iluminar(lampada, 0.2 + 0.8 * v);
      iluminar(bolaMat, 0.15 + 0.85 * v);
    };
    mem.luz.placar = (v) => iluminar(placarMat, v);

    const torcidaPontos = ['torcidaEsq', 'torcidaDir', 'torcidaFundo', 'torcidaTras'];
    mem.acoes.shh = (e, api) => {
      for (let k = 0; k < 9; k++) {
        const base = mem.local(torcidaPontos[k % 3]);
        const p = base.clone().add(new THREE.Vector3((k % 3) - 1, 0, ((k * 7) % 5) - 2));
        api.depois(k * 140, () => {
          api.tocarEm(`shh${k + 1}`, p, { grupo: 'memoria', volume: 0.9 });
          api.pulsar(p, { alcance: 3.5, intensidade: 0.45, velocidade: 3 });
        });
      }
    };
    const de = { cobrador: cobrador.grupo.position.clone(), bola: bola.position.clone() };
    mem.acoes.cobrar = (e, api) => {
      api.animar(500, 'entrada', (f) => {
        cobrador.grupo.position.lerpVectors(de.cobrador, new THREE.Vector3(pb.x + 0.25, 0, pb.z + 0.35), f);
        cobrador.corpo.rotation.x = -0.25 * f;
      }, () => {
        const alvo = new THREE.Vector3(-1.1, 0.7, pg.z - 0.2);
        api.animar(420, 'saida', (f) => bola.position.lerpVectors(de.bola, alvo, f));
        api.animar(380, 'suave', (f) => {
          goleiro.grupo.rotation.z = -1.1 * f;
          goleiro.grupo.position.x = pgo.x + 0.9 * f;
        });
      });
    };
    mem.reiniciar = () => {
      cobrador.grupo.position.copy(de.cobrador);
      cobrador.corpo.rotation.x = 0;
      bola.position.copy(de.bola);
      goleiro.grupo.rotation.z = 0;
      goleiro.grupo.position.x = pgo.x;
    };
    mem.ancoras.telaoCampo = { pos: [-4.2, 3.4, 8.5], largura: 3.2, altura: 1.8 };
  },

  // Os cinco ouros: medalhas numa roda em volta da pessoa, um golpe para cada uma.
  roda(mem, c) {
    construirSala(mem, c, {});
    const roda = mem.trecho.roda;
    const acesas = [];
    const medalhas = (mem.trecho.medalhas ?? []).map((dados, k) => {
      const material = basico('#ffffff', { map: texturaMedalha(dados), transparent: true });
      iluminar(material, 0.03);
      const halo = aditivo('#ffd21f', c.recursos.mancha, 0);
      const g = new THREE.Group();
      mem.grupo.add(g);
      plano(g, material, 0.56, 0.7, [0, 0, 0]);
      plano(g, halo, 1.3, 1.3, [0, 0, -0.03]);
      mem.alvos[`medalha${k}`] = { obj: g, raio: 0.42, tipos: ['pegar'] };
      acesas.push(false);
      return { g, material, halo, k };
    });
    let giro = 0;
    const posicionar = () => {
      for (const md of medalhas) {
        if (md.g.userData.segurando) continue;
        const r = pontoDaRoda(roda, md.k, giro);
        md.g.position.set(r.x, r.y, mem.z - r.frente);
        voltarParaPessoa(md.g, mem.z);
      }
    };
    posicionar();
    mem.ticks.push((dt) => {
      if (!acesas.some(Boolean)) return;
      giro += (roda.giroGrausPorSegundo * dt) / 1000;
      posicionar();
    });
    mem.acoes.medalha = (e, api) => {
      const md = medalhas[e.indice];
      if (!md) return;
      acesas[e.indice] = true;
      const p = md.g.position.clone();
      api.tocarEm('golpe', p, { grupo: 'memoria', volume: 1 });
      api.pulsar(p, { alcance: 10, intensidade: 1.1, velocidade: 6 });
      api.vibrar(0.7, 140);
      api.animar(600, 'saida', (f) => {
        iluminar(md.material, 0.03 + 0.97 * f);
        md.halo.opacity = 0.45 * f;
      });
    };
    mem.reiniciar = () => {
      giro = 0;
      medalhas.forEach((md, k) => {
        acesas[k] = false;
        iluminar(md.material, 0.03);
        md.halo.opacity = 0;
      });
      posicionar();
    };
    mem.ancoras.parede = { pos: [-mem.medidas.largura / 2 + 0.05, 1.9, 2.4], largura: 2.4, altura: 1.35, giro: MEIO };
  },

  // 2017: um palco escuro, um microfone e o telão.
  palco(mem, c) {
    construirSala(mem, c, {});
    const pp = mem.local('palco');
    const tablado = objeto(c, '#5a6470', 0.03);
    caixa(mem.grupo, tablado, [4.2, 0.5, 2.2], [pp.x, 0.25, pp.z]);
    const pm = mem.local('microfone');
    const ferro = objeto(c, '#c9d3da', 0.05);
    cilindro(mem.grupo, ferro, 0.012, pm.y, [pm.x, pm.y / 2, pm.z]);
    malha(mem.grupo, new THREE.SphereGeometry(0.045, 12, 8), ferro, [pm.x, pm.y + 0.04, pm.z]);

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
    mem.ancoras.telao = { pos: [pt.x, pt.y, -(pt.z - mem.z)], largura: 3.1, altura: 1.74, canal: 'telao', esconder: () => (grafico.visible = false) };
  },

  // Paris: o campo na chuva, a Torre ao fundo e o placar.
  paris(mem, c) {
    construirSala(mem, c, { teto: false, paredes: false, corChao: '#25432e', gradeChao: 1.0 });
    const t = mem.trecho;
    const pt = mem.local('torre');
    const torreMat = basico(t.cor, { map: texturaTorre(), transparent: true, depthWrite: false });
    iluminar(torreMat, 0);
    const torre = plano(mem.grupo, torreMat, 4.4, 8.8, [pt.x, 4.4, pt.z]);
    voltarParaPessoa(torre, mem.z);
    const pp = mem.local('placar');
    const placarMat = basico('#ffffff', { map: texturaPlacar(t.placar, t.placarDetalhe), transparent: true });
    const placar = plano(mem.grupo, placarMat, 1.8, 0.5, [pp.x, pp.y, pp.z]);
    voltarParaPessoa(placar, mem.z);
    mem.luz.torre = (v) => iluminar(torreMat, v);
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
      if (!bronze) return;
      bronze = false;
      placarMat.map.dispose();
      placarMat.map = texturaPlacar(t.placar, t.placarDetalhe);
      placarMat.needsUpdate = true;
    };
    mem.ancoras.telaoParis = { pos: [3.4, 3.8, 5.8], largura: 2.4, altura: 1.35 };
  },

  // Futebol de cegas: o túnel em obra. As paredes só aparecem onde a pessoa ilumina.
  obra(mem, c) {
    construirSala(mem, c, { baseParede: 0 });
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
