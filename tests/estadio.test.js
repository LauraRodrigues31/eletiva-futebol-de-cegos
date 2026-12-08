import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  limitesCampo,
  larguraAreaGoleiro,
  marcacoesCampo,
  bandasLaterais,
  linhasDosTercos,
  posicoesPessoas,
  bancosEMesa,
  olharPara,
  placasBanda,
} from '../src/logic/estadio.js';
import { posicaoGol, posicaoMarcaPenalti, dentroDaArea } from '../src/logic/area.js';
import { CONFIG } from '../src/config.js';

const perto = (a, b) => Math.abs(a - b) < 1e-6;

test('gol com a medida oficial da IBSA', () => {
  assert.equal(CONFIG.gol.largura, 3.66);
  assert.equal(CONFIG.gol.altura, 2.14);
});

test('campo de 40 × 20 começando na linha do gol da frente', () => {
  const c = limitesCampo(CONFIG);
  assert.equal(c.minZ, posicaoGol(CONFIG).z);
  assert.ok(perto(c.maxZ - c.minZ, 40));
  assert.ok(perto(c.maxX - c.minX, 20));
  assert.ok(perto(c.centroZ, (c.minZ + c.maxZ) / 2));
});

test('área do goleiro: 1 m além de cada trave, 5,82 m de largura', () => {
  assert.equal(larguraAreaGoleiro(CONFIG), 5.82);
});

const distanciaDoFundo = (z, limites) => Math.min(Math.abs(z - limites.minZ), Math.abs(z - limites.maxZ));

test('uma marca do pênalti a 8 m de cada linha do gol, e a bola do tutorial em cima dela', () => {
  const { pontos, limites } = marcacoesCampo(CONFIG);
  const penaltis = pontos.filter((p) => p.tipo === 'penalti');
  assert.deepEqual(penaltis.map((p) => distanciaDoFundo(p.z, limites)), [8, 8]);
  assert.deepEqual(new Set(pontos.map((p) => p.tipo)), new Set(['centro', 'penalti']));
  assert.equal(pontos.filter((p) => p.tipo === 'centro').length, 1);
  assert.equal(penaltis[0].z, posicaoMarcaPenalti(CONFIG).z);
});

test('círculo central de 5 m', () => {
  const { arcos, limites } = marcacoesCampo(CONFIG);
  const circulo = arcos.filter((a) => perto(a.fim - a.inicio, Math.PI * 2));
  assert.equal(circulo.length, 1);
  assert.equal(circulo[0].raio, 5);
  assert.equal(circulo[0].centro.z, limites.centroZ);
});

test('área de pênalti: 11 × 6 m com os cantos da frente arredondados, e a marca fora dela', () => {
  const { arcos, segmentos, limites } = marcacoesCampo(CONFIG);
  const { largura, profundidade, raioCanto } = CONFIG.estadio.areaPenalti;
  assert.deepEqual({ largura, profundidade, raioCanto }, { largura: 11, profundidade: 6, raioCanto: 3 });
  const cantos = arcos.filter((a) => a.raio === raioCanto);
  assert.equal(cantos.length, 4);
  for (const a of cantos) {
    assert.ok(perto(Math.abs(a.centro.x), largura / 2 - raioCanto));
    assert.ok(perto(distanciaDoFundo(a.centro.z, limites), profundidade - raioCanto));
    assert.ok(perto(a.fim - a.inicio, Math.PI / 2));
    const ponta = (t) => ({ x: a.centro.x + Math.cos(t) * a.raio, z: a.centro.z + Math.sin(t) * a.raio });
    const [p1, p2] = [ponta(a.inicio), ponta(a.fim)];
    const xs = [p1.x, p2.x].map((x) => Math.abs(x)).sort((m, n) => m - n);
    assert.ok(perto(xs[0], largura / 2 - raioCanto) && perto(xs[1], largura / 2), 'arco liga a frente à lateral da área');
    const ds = [p1.z, p2.z].map((z) => distanciaDoFundo(z, limites)).sort((m, n) => m - n);
    assert.ok(perto(ds[0], profundidade - raioCanto) && perto(ds[1], profundidade), 'arco fica no canto da frente');
  }
  const frentes = segmentos.filter((s) => s.a.z === s.b.z && perto(distanciaDoFundo(s.a.z, limites), profundidade));
  assert.equal(frentes.length, 2);
  for (const s of frentes) assert.ok(perto(Math.abs(s.b.x - s.a.x), largura - 2 * raioCanto));
  const laterais = segmentos.filter((s) => s.a.x === s.b.x && perto(Math.abs(s.a.x), largura / 2));
  assert.equal(laterais.length, 4);
  for (const s of laterais) assert.ok(perto(Math.abs(s.b.z - s.a.z), profundidade - raioCanto));
  assert.ok(CONFIG.estadio.marcas.penalti > profundidade, 'a marca do pênalti não cai na linha da área');
});

test('terços marcados por linhas tracejadas de uma lateral à outra', () => {
  const { segmentos, limites: c } = marcacoesCampo(CONFIG);
  const { traco } = CONFIG.estadio.linhas.tracejado;
  for (const z of linhasDosTercos(CONFIG)) {
    const tracos = segmentos.filter((s) => s.a.z === z && s.b.z === z);
    assert.ok(tracos.length > 10);
    for (const t of tracos) assert.ok(t.b.x - t.a.x <= traco + 1e-9);
    assert.equal(Math.min(...tracos.map((t) => t.a.x)), c.minX);
    assert.ok(Math.max(...tracos.map((t) => t.b.x)) > c.maxX - 1);
  }
});

test('todas as marcações ficam dentro do campo', () => {
  const { segmentos, pontos, limites: c } = marcacoesCampo(CONFIG);
  const dentro = (p) => p.x >= c.minX - 1e-9 && p.x <= c.maxX + 1e-9 && p.z >= c.minZ - 1e-9 && p.z <= c.maxZ + 1e-9;
  for (const s of segmentos) assert.ok(dentro(s.a) && dentro(s.b));
  for (const p of pontos) assert.ok(dentro(p));
});

test('terços de 12 / 16 / 12 m', () => {
  const c = limitesCampo(CONFIG);
  const [a, b] = linhasDosTercos(CONFIG);
  assert.ok(perto(a - c.minZ, 12));
  assert.ok(perto(b - a, 16));
  assert.ok(perto(c.maxZ - b, 12));
});

test('bandas cobrem as duas laterais inteiras, do lado de fora do campo', () => {
  const c = limitesCampo(CONFIG);
  const bandas = bandasLaterais(CONFIG);
  assert.equal(bandas.length, 2);
  for (const b of bandas) {
    assert.equal(b.minZ, c.minZ);
    assert.equal(b.maxZ, c.maxZ);
    assert.ok(Math.abs(b.x) > c.maxX);
    assert.equal(b.altura, 1);
  }
});

test('nenhuma pessoa dentro da área de jogo 3 × 3', () => {
  for (const p of posicoesPessoas(CONFIG)) {
    assert.ok(!dentroDaArea(p, CONFIG, -0.5), `${p.papel} em (${p.x}, ${p.z})`);
  }
});

test('goleiro da frente fica na área do goleiro, mas fora do vão do gol', () => {
  const c = limitesCampo(CONFIG);
  const goleiro = posicoesPessoas(CONFIG).find((p) => p.papel === 'goleiro' && Math.abs(p.z - c.minZ) < 3);
  assert.ok(goleiro);
  assert.ok(Math.abs(goleiro.x) > CONFIG.gol.largura / 2 + 2 * CONFIG.gol.raioTrave);
  assert.ok(Math.abs(goleiro.x) <= larguraAreaGoleiro(CONFIG) / 2);
  assert.ok(goleiro.z > c.minZ && goleiro.z <= c.minZ + CONFIG.estadio.areaGoleiro.profundidade);
});

test('um chamador atrás de cada gol, fora do campo', () => {
  const c = limitesCampo(CONFIG);
  const chamadores = posicoesPessoas(CONFIG).filter((p) => p.papel === 'chamador');
  assert.equal(chamadores.length, 2);
  assert.ok(chamadores.some((p) => p.z < c.minZ));
  assert.ok(chamadores.some((p) => p.z > c.maxZ));
  for (const p of chamadores) assert.equal(p.x, 0);
});

test('técnicos fora da banda, no terço do meio', () => {
  const c = limitesCampo(CONFIG);
  const [a, b] = linhasDosTercos(CONFIG);
  const tecnicos = posicoesPessoas(CONFIG).filter((p) => p.papel === 'tecnico');
  assert.equal(tecnicos.length, 2);
  for (const t of tecnicos) {
    assert.ok(t.x < c.minX);
    assert.ok(t.z > a && t.z < b);
  }
});

test('reservas sentados e vendados, um grupo por banco', () => {
  const reservas = posicoesPessoas(CONFIG).filter((p) => p.papel === 'reserva');
  assert.equal(reservas.length, 2 * CONFIG.estadio.pessoas.reservasPorBanco);
  for (const r of reservas) {
    assert.equal(r.pose, 'sentado');
    assert.equal(r.venda, true);
  }
  assert.equal(bancosEMesa(CONFIG).filter((b) => b.tipo === 'banco').length, 2);
});

test('olharPara: rotação em y que aponta o +z local para o alvo', () => {
  const rot = olharPara({ x: 0, z: 0 }, { x: 1, z: 0 });
  assert.ok(perto(Math.sin(rot), 1) && perto(Math.cos(rot), 0));
});

test('placas das bandas: 20 por lateral, encostadas de uma linha de fundo à outra', () => {
  const c = limitesCampo(CONFIG);
  const largura = CONFIG.estadio.banda.larguraPlaca;
  for (const lado of [-1, 1]) {
    const placas = placasBanda(CONFIG, 9).filter((p) => p.lado === lado);
    assert.equal(placas.length, 20);
    assert.ok(perto(placas[0].z - largura / 2, c.minZ));
    assert.ok(perto(placas.at(-1).z + largura / 2, c.maxZ));
    for (let i = 1; i < placas.length; i++) assert.ok(perto(placas[i].z - placas[i - 1].z, largura));
  }
});

test('placas das bandas: frente na linha lateral, virada para o campo', () => {
  const c = limitesCampo(CONFIG);
  for (const p of placasBanda(CONFIG, 9)) {
    assert.equal(Math.abs(p.x), c.maxX);
    assert.ok(perto(Math.sin(p.rotY), -Math.sign(p.x)));
    assert.ok(perto(Math.cos(p.rotY), 0));
  }
});

test('placas das bandas: os 9 modelos se repetem em ordem, da esquerda para a direita de quem olha a banda', () => {
  const ordem = [0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 1];
  const direita = placasBanda(CONFIG, 9).filter((p) => p.lado === 1).sort((a, b) => a.z - b.z);
  const esquerda = placasBanda(CONFIG, 9).filter((p) => p.lado === -1).sort((a, b) => b.z - a.z);
  assert.deepEqual(direita.slice(0, 11).map((p) => p.modelo), ordem);
  assert.deepEqual(esquerda.slice(0, 11).map((p) => p.modelo), ordem);
});

test('juntas das placas caem nas linhas dos terços', () => {
  const c = limitesCampo(CONFIG);
  const largura = CONFIG.estadio.banda.larguraPlaca;
  for (const z of linhasDosTercos(CONFIG)) {
    const resto = (z - c.minZ) / largura;
    assert.ok(perto(resto, Math.round(resto)));
  }
});
