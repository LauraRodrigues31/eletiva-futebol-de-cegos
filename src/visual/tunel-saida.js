import { pontoDoTrecho, medidasDoTrecho, inicioDosTrechos } from '../logic/tunel.js';
import { criarMalhaVenda } from '../components/vestiario.js';
import { texturaBanda } from './canvas.js';
import { criarGol, iluminar } from './tunel-cenario.js';
import { texturaNumero } from './tunel-paineis.js';

const MEIO = Math.PI / 2;
const ESCALA_VENDA = 1.35;

function basico(cor, opcoes = {}) {
  const m = new THREE.MeshBasicMaterial({ color: cor, ...opcoes });
  m.userData.base = new THREE.Color(cor);
  return m;
}

function criarAtleta(dados, S, corCamisa) {
  const g = new THREE.Group();
  const materiais = [];
  const mat = (cor, opcoes) => {
    const m = basico(cor, opcoes);
    materiais.push(m);
    return m;
  };
  const altura = S.alturaAtleta;
  const pernas = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, altura * 0.45, 12), mat(S.camisa.pele));
  pernas.position.y = altura * 0.225;
  const calcao = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, altura * 0.14, 12), mat(S.camisa.calcao));
  calcao.position.y = altura * 0.47;
  const tronco = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, altura * 0.18, 4, 12), mat(corCamisa));
  tronco.position.y = altura * 0.66;
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mat(S.camisa.pele));
  cabeca.position.y = altura * 0.9;
  const numero = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.22),
    mat('#ffffff', { map: texturaNumero(dados.numero, S.camisa.numero), transparent: true }),
  );
  numero.position.set(0, altura * 0.68, 0.205);
  g.add(pernas, calcao, tronco, cabeca, numero);
  if (dados.venda) colocarVenda(cabeca);
  return { grupo: g, cabeca, materiais, numero: dados.numero };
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
  const z = inicioDosTrechos(T.trechos, T.comprimentoPadrao)[indice];
  const zBoca = z - medidasDoTrecho(trecho, T).comprimento + T.layout.atrasDaPessoa;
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
  const { largura: w, altura: h } = medidasDoTrecho(trecho, T);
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
  for (const dados of S.atletas) {
    const a = criarAtleta(dados, S, S.camisa.cor);
    const p = pontoDoTrecho(indice, `atleta${dados.numero}`, config);
    a.grupo.position.set(p.x, 0, p.z);
    grupo.add(a.grupo);
    materiais.push(...a.materiais);
    atletas.set(dados.numero, a);
  }
  const goleiro = criarAtleta({ numero: S.goleiro.numero, venda: false }, S, S.goleiro.cor);
  const pg = pontoDoTrecho(indice, 'goleiro', config);
  goleiro.grupo.position.set(pg.x, 0, pg.z);
  grupo.add(goleiro.grupo);
  materiais.push(...goleiro.materiais);

  const bola = new THREE.Mesh(new THREE.SphereGeometry(config.bola.raio, 20, 14), basico(T.bola.cor));
  bola.visible = false;
  grupo.add(bola);

  const hemi = new THREE.HemisphereLight('#ffffff', '#335533', 0);
  grupo.add(hemi);

  return {
    grupo,
    atletas,
    goleiro,
    bola,
    definirLuz(v) {
      for (const m of materiais) iluminar(m, 0.03 + 0.97 * v);
      hemi.intensity = S.luz * v;
    },
  };
}
