import { pontoDoTrecho, comprimentoDoTrecho, inicioDosTrechos } from '../logic/tunel.js';
import { criarMalhaVenda } from '../components/vestiario.js';
import { texturaBanda } from './canvas.js';
import { criarGol, iluminar } from './tunel-memorias.js';
import { criarAtletaUniformizado } from './atleta.js';
import { texturaCeuTarde, texturaConcreto } from './tunel-texturas.js';

const MEIO = Math.PI / 2;
const ESCALA_VENDA = 1.35;

function basico(cor, opcoes = {}) {
  const m = new THREE.MeshBasicMaterial({ color: cor, ...opcoes });
  m.userData.base = new THREE.Color(cor);
  return m;
}

// Tons de pele e de cabelo que se alternam entre os atletas: genéricos, não são retratos.
const PELES = ['#8a5a3c', '#5e3a26', '#c99a74', '#6f4a33', '#a87a58'];
const CABELOS = ['#1c1410', '#2a1d14', '#3a2a1c', '#141010', '#2e2218'];

// Atleta uniformizado (o mesmo de Atenas), com material que recebe a luz do campo.
function criarAtleta(dados, S, cores, i) {
  const materiais = [];
  const material = (cor, opcoes = {}) => {
    const m = new THREE.MeshLambertMaterial({ color: cor, ...opcoes });
    m.userData.base = new THREE.Color(cor);
    materiais.push(m);
    return m;
  };
  const a = criarAtletaUniformizado(material, {
    ...cores,
    numero: dados.numero,
    numeroFrente: true,
    pele: PELES[i % PELES.length],
    cabelo: CABELOS[i % CABELOS.length],
    venda: false,
  }, S.alturaAtleta);
  if (dados.venda) colocarVenda(a.cabeca);
  return { grupo: a.grupo, cabeca: a.cabeca, materiais, numero: dados.numero };
}

// Degraus de concreto com público (instâncias de corpo e cabeça), virados para o campo.
// giro 0: a arquibancada sobe para -z; os lados giram para subir para fora.
function arquibancada(materiais, defs) {
  const lambert = (opcoes) => {
    // Sem neblina: a arquibancada é o fundo do estádio e não pode sumir no escuro do túnel.
    const m = new THREE.MeshLambertMaterial({ ...opcoes, fog: false });
    m.userData.base = new THREE.Color(opcoes.color ?? '#ffffff');
    materiais.push(m);
    return m;
  };
  const concreto = lambert({ color: '#ffffff', map: texturaConcreto({ repetir: { x: 6, y: 1 } }) });
  const grupo = new THREE.Group();
  const lugares = [];
  for (const d of defs) {
    const g = new THREE.Group();
    g.position.set(d.cx, 0, d.cz);
    g.rotation.y = d.giro;
    grupo.add(g);
    for (let k = 0; k < 7; k++) {
      const degrau = new THREE.Mesh(new THREE.BoxGeometry(d.comprimento, 0.5 * (k + 1), 0.75), concreto);
      degrau.position.set(0, 0.25 * (k + 1), -0.75 * k);
      g.add(degrau);
      for (let x = -d.comprimento / 2 + 0.3; x < d.comprimento / 2 - 0.2; x += 0.5) lugares.push({ g, x: x + (k % 2) * 0.22, y: 0.5 * (k + 1), z: -0.75 * k + 0.05 });
    }
    g.updateMatrix();
  }
  grupo.updateMatrixWorld(true);
  let semente = 777;
  const sorteio = () => {
    semente = (semente * 1664525 + 1013904223) >>> 0;
    return semente / 4294967296;
  };
  const corpos = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.16, 0.3, 3, 8), lambert({ color: '#ffffff' }), lugares.length);
  const cabecas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), lambert({ color: '#ffffff' }), lugares.length);
  const roupas = ['#ffd21f', '#ffd21f', '#1d6b35', '#1d3f8f', '#f2f2f2', '#e0e0e0', '#c0392b'];
  const peles = ['#8a5a3c', '#c99a74', '#5e3a26', '#e0b996', '#a8774f'];
  const m = new THREE.Matrix4();
  const cor = new THREE.Color();
  lugares.forEach((l, k) => {
    m.makeTranslation(l.x + (sorteio() - 0.5) * 0.12, l.y + 0.32, l.z).premultiply(l.g.matrix);
    corpos.setMatrixAt(k, m);
    corpos.setColorAt(k, cor.set(roupas[Math.floor(sorteio() * roupas.length)]));
    m.makeTranslation(l.x, l.y + 0.66, l.z).premultiply(l.g.matrix);
    cabecas.setMatrixAt(k, m);
    cabecas.setColorAt(k, cor.set(peles[Math.floor(sorteio() * peles.length)]));
  });
  grupo.add(corpos, cabecas);
  return grupo;
}

// A venda na cabeça de um atleta: o tapa-olho fica na frente (+z), virado para quem olha.
export function colocarVenda(cabeca, venda = criarMalhaVenda('#0b0b0b')) {
  venda.position.set(0, 0.005, 0);
  venda.rotation.set(0, 0, 0);
  venda.scale.setScalar(ESCALA_VENDA);
  cabeca.add(venda);
  return venda;
}

// O pedaço de campo no fim do túnel, em coordenadas locais do grupo do túnel.
export function criarSaida(config) {
  const T = config.tunel;
  const S = T.saida;
  const indice = T.trechos.length - 1;
  const trecho = T.trechos[indice];
  const z = inicioDosTrechos(T.trechos, T)[indice];
  const zBoca = z - comprimentoDoTrecho(trecho, T) + S.boca;
  const grupo = new THREE.Group();
  grupo.name = 'saida';
  const materiais = [];
  const mat = (cor, opcoes) => {
    const m = basico(cor, opcoes);
    materiais.push(m);
    return m;
  };

  const { largura, profundidade, cor } = S.campo;
  const gramado = new THREE.Mesh(new THREE.PlaneGeometry(largura, profundidade), mat(cor));
  gramado.rotation.x = -MEIO;
  gramado.position.set(0, -0.005, zBoca - profundidade / 2);
  grupo.add(gramado);

  const textura = texturaBanda({ texto: 'FUTEBOL DE CEGOS', cor: '#1d3f8f', corDetalhe: '#ffd21f', repetir: { x: profundidade / 4, y: 1 } });
  const banda = mat('#ffffff', { map: textura, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(profundidade, 1), banda);
    b.position.set((s * largura) / 2, 0.5, zBoca - profundidade / 2);
    b.rotation.y = -s * MEIO;
    grupo.add(b);
  }

  const boca = mat(trecho.cor);
  const { largura: w, altura: h } = S;
  const e = 0.05;
  for (const [dim, pos] of [
    [[e, h, e], [-w / 2, h / 2, zBoca]],
    [[e, h, e], [w / 2, h / 2, zBoca]],
    [[w, e, e], [0, h, zBoca]],
  ]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...dim), boca);
    m.position.set(...pos);
    grupo.add(m);
  }

  const gol = criarGol(config);
  gol.grupo.position.set(0, 0, z - S.gol.distancia);
  grupo.add(gol.grupo);
  materiais.push(...gol.materiais);

  const atletas = new Map();
  const linha = { camisa: S.camisa.cor, numeroCor: S.camisa.numero, calcao: S.camisa.calcao, meiao: S.camisa.meiao ?? '#f2f2f2' };
  for (const [i, dados] of S.atletas.entries()) {
    const a = criarAtleta(dados, S, linha, i);
    const p = pontoDoTrecho(indice, `atleta${dados.numero}`, config);
    a.grupo.position.set(p.x, 0, p.z);
    grupo.add(a.grupo);
    materiais.push(...a.materiais);
    atletas.set(dados.numero, a);
  }
  const corGoleiro = { camisa: S.goleiro.cor, numeroCor: '#f4f4f4', calcao: '#1b1b1b', meiao: S.goleiro.cor, luvas: '#e8e8e8' };
  const goleiro = criarAtleta({ numero: S.goleiro.numero, venda: false }, S, corGoleiro, S.atletas.length);
  const pg = pontoDoTrecho(indice, 'goleiro', config);
  goleiro.grupo.position.set(pg.x, 0, pg.z);
  grupo.add(goleiro.grupo);
  materiais.push(...goleiro.materiais);

  // O estádio de hoje em volta do campo: céu de fim de tarde e arquibancada cheia nos três lados.
  const ceu = new THREE.MeshBasicMaterial({ map: texturaCeuTarde({ topo: '#3d5f8f', meio: '#e0a571', horizonte: '#f6d7a4' }), side: THREE.BackSide, fog: false, depthWrite: false });
  ceu.userData.base = new THREE.Color('#ffffff');
  materiais.push(ceu);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(45, 32, 16), ceu);
  cupula.position.set(0, 0, zBoca - profundidade / 2);
  cupula.renderOrder = -1;
  grupo.add(cupula);
  const estadio = arquibancada(materiais, [
    { cx: 0, cz: zBoca - profundidade - 1.2, giro: 0, comprimento: largura + 4 },
    { cx: -largura / 2 - 1.4, cz: zBoca - profundidade / 2, giro: MEIO, comprimento: profundidade - 2 },
    { cx: largura / 2 + 1.4, cz: zBoca - profundidade / 2, giro: -MEIO, comprimento: profundidade - 2 },
  ]);
  grupo.add(estadio);

  const bola = new THREE.Mesh(new THREE.SphereGeometry(config.bola.raio, 20, 14), basico(T.bola.cor));
  bola.visible = false;
  grupo.add(bola);

  // Luz de fim de tarde no campo: o céu por cima e um sol baixo vindo da frente, para os atletas
  // terem volume (frente iluminada, costas na sombra).
  const hemi = new THREE.HemisphereLight('#fff6e6', '#335533', 0);
  const sol = new THREE.DirectionalLight('#ffe2b8', 0);
  sol.position.set(3, 6, zBoca + 4);
  sol.target.position.set(0, 0, zBoca - 8);
  grupo.add(hemi, sol, sol.target);

  return {
    grupo,
    atletas,
    goleiro,
    bola,
    definirLuz(v) {
      for (const m of materiais) iluminar(m, 0.03 + 0.97 * v);
      hemi.intensity = S.luz * v;
      sol.intensity = S.luz * 0.8 * v;
    },
  };
}
