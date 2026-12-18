import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutCabines, cabineDoJogador, atualizarAlcanceVenda, podePegarVenda } from '../src/logic/vestiario.js';
import { dentroDaArea, limitesArea } from '../src/logic/area.js';
import { CONFIG } from '../src/config.js';

const { cabines } = CONFIG.vestiario;

test('10 cabines, 5 por fileira, centralizadas em x = 0', () => {
  const todas = layoutCabines(CONFIG);
  assert.equal(todas.length, 10);
  for (const fileira of [0, 1]) {
    const xs = todas.filter((c) => c.fileira === fileira).map((c) => c.x);
    assert.deepEqual(xs, [-1.8, -0.9, 0, 0.9, 1.8]);
  }
});

test('as duas fileiras ficam uma de frente para a outra', () => {
  const todas = layoutCabines(CONFIG);
  const frente = todas.filter((c) => c.fileira === 0);
  const fundo = todas.filter((c) => c.fileira === 1);
  assert.ok(frente.every((c) => c.sentido === 1 && c.rotacaoY === 0));
  assert.ok(fundo.every((c) => c.sentido === -1 && Math.abs(c.rotacaoY - Math.PI) < 1e-9));
  assert.ok(frente[0].borda < fundo[0].borda);
});

test('só uma cabine é do jogador, e ela leva o nome do jogador', () => {
  const doJogador = layoutCabines(CONFIG).filter((c) => c.ehDoJogador);
  assert.equal(doJogador.length, 1);
  assert.equal(doJogador[0].indice, cabines.doJogador);
  assert.equal(doJogador[0].nome, cabines.nomeJogador);
  assert.deepEqual(cabineDoJogador(CONFIG), doJogador[0]);
});

test('o Ricardinho fica ao lado da cabine do jogador, na mesma fileira', () => {
  const jogador = cabineDoJogador(CONFIG);
  const ricardinho = layoutCabines(CONFIG).find((c) => c.nome === 'RICARDINHO');
  assert.ok(ricardinho);
  assert.equal(ricardinho.fileira, jogador.fileira);
  assert.ok(Math.abs(Math.abs(ricardinho.x - jogador.x) - cabines.espacamento) < 1e-9);
});

test('nomes e números não se repetem', () => {
  const todas = layoutCabines(CONFIG);
  assert.equal(new Set(todas.map((c) => c.nome)).size, todas.length);
  assert.equal(new Set(todas.map((c) => c.numero)).size, todas.length);
});

test('cada par de chuteiras tem uma combinação de cores própria', () => {
  const todas = layoutCabines(CONFIG);
  assert.equal(new Set(todas.map((c) => c.chuteira.cabedal)).size, todas.length);
});

test('a área 3×3 fica no meio do corredor, sem encostar em nenhuma fileira', () => {
  const { minZ, maxZ } = limitesArea(CONFIG);
  const [frente, fundo] = cabines.fileiras;
  assert.ok(frente.borda < minZ);
  assert.ok(fundo.borda > maxZ);
  assert.ok(Math.abs((frente.borda + fundo.borda) / 2) < 0.01);
});

test('a sala fica centrada na área e cabe as cabines das duas fileiras', () => {
  const { sala } = CONFIG.vestiario;
  const [frente, fundo] = cabines.fileiras;
  assert.equal(sala.minX + sala.maxX, 0);
  assert.ok(Math.abs(sala.minZ + sala.maxZ) < 0.01);
  assert.ok(frente.borda - cabines.profundidade >= sala.minZ);
  assert.ok(fundo.borda + cabines.profundidade <= sala.maxZ);
});

test('a venda do jogador fica à frente da marca, sobre o banco', () => {
  const { posVenda } = cabineDoJogador(CONFIG);
  assert.equal(posVenda.x, 0);
  assert.ok(posVenda.z < 0);
  assert.equal(posVenda.y, cabines.assento.altura);
});

test('dá para pegar a venda sem sair da área, mesmo longe da borda', () => {
  const { posVenda } = cabineDoJogador(CONFIG);
  const margem = CONFIG.area.margemAviso;
  const { minX, maxX, minZ, maxZ } = limitesArea(CONFIG);
  const prender = (v, a, b) => Math.min(Math.max(v, a + margem), b - margem);
  const ponto = { x: prender(posVenda.x, minX, maxX), z: prender(posVenda.z, minZ, maxZ) };
  assert.ok(dentroDaArea(ponto, CONFIG, margem));
  assert.ok(Math.hypot(posVenda.x - ponto.x, posVenda.z - ponto.z) < CONFIG.vestiario.alcance.entrar);
});

test('todas as vendas ficam sobre o assento da própria cabine', () => {
  for (const c of layoutCabines(CONFIG)) {
    const dentro = (c.borda - c.posVenda.z) * c.sentido;
    assert.ok(dentro > 0 && dentro < cabines.assento.profundidade);
  }
});

test('o jogador continua com a camisa 9', () => {
  assert.equal(cabineDoJogador(CONFIG).numero, 9);
});

test('alcance da venda com histerese (0,9 m para entrar, 1,1 m para sair)', () => {
  assert.deepEqual(atualizarAlcanceVenda('longe', 0.89, CONFIG), { estado: 'perto', evento: 'reached' });
  assert.deepEqual(atualizarAlcanceVenda('longe', 1.0, CONFIG), { estado: 'longe', evento: null });
  assert.deepEqual(atualizarAlcanceVenda('perto', 1.0, CONFIG), { estado: 'perto', evento: null });
  assert.deepEqual(atualizarAlcanceVenda('perto', 1.11, CONFIG), { estado: 'longe', evento: 'left' });
});

test('no óculos a venda é pega de qualquer distância; no computador, só de perto', () => {
  assert.equal(podePegarVenda('longe', true), true);
  assert.equal(podePegarVenda('perto', true), true);
  assert.equal(podePegarVenda('longe', false), false);
  assert.equal(podePegarVenda('perto', false), true);
});

test('cada cabine de atleta, goleiros incluídos, leva o id da fala dele; a do jogador não tem fala', () => {
  const todas = layoutCabines(CONFIG);
  for (const c of todas) {
    if (c.ehDoJogador) assert.equal(c.fala, null);
    else assert.match(c.fala, /^atleta_[a-z_]+$/);
  }
  assert.equal(todas[0].fala, 'atleta_mizael');
  assert.deepEqual(todas.filter((c) => c.goleiro).map((c) => c.fala), ['atleta_luan', 'atleta_matheus']);
  assert.equal(new Set(todas.map((c) => c.fala).filter(Boolean)).size, 9);
});

test('oito jogadores de linha e dois goleiros, como na convocação da seleção', () => {
  const todas = layoutCabines(CONFIG);
  const goleiros = todas.filter((c) => c.goleiro);
  assert.deepEqual(goleiros.map((c) => c.nome), ['LUAN', 'MATHEUS']);
  assert.deepEqual(goleiros.map((c) => c.numero), [1, 12]);
  assert.equal(todas.filter((c) => !c.goleiro).length, 8);
  assert.ok(!cabineDoJogador(CONFIG).goleiro);
});

test('os goleiros ficam lado a lado, na fileira do fundo', () => {
  const goleiros = layoutCabines(CONFIG).filter((c) => c.goleiro);
  assert.ok(goleiros.every((c) => c.fileira === 1));
  assert.ok(Math.abs(Math.abs(goleiros[0].x - goleiros[1].x) - cabines.espacamento) < 1e-9);
});

test('o uniforme do goleiro tem cor própria, diferente da camisa da linha', () => {
  const { goleiro, camisa, numeroCamisa } = CONFIG.vestiario.cores;
  assert.notEqual(goleiro.camisa, camisa);
  assert.notEqual(goleiro.numero, numeroCamisa);
});

test('cada goleiro tem luvas com cores próprias, e só os goleiros têm luvas', () => {
  const todas = layoutCabines(CONFIG);
  for (const c of todas) {
    if (!c.goleiro) {
      assert.equal(c.luvas, null);
      continue;
    }
    for (const parte of ['dorso', 'palma', 'detalhe']) assert.match(c.luvas[parte], /^#[0-9a-f]{6}$/i);
  }
  const [a, b] = todas.filter((c) => c.goleiro).map((c) => c.luvas);
  assert.notEqual(a.dorso, b.dorso);
  assert.notEqual(a.detalhe, b.detalhe);
});

test('as luvas cabem no banco, ao lado da pilha de camisetas que fica', () => {
  const { luvasGoleiro, largura, assento } = cabines;
  const metade = luvasGoleiro.comprimento / 2;
  assert.ok(luvasGoleiro.x - metade >= -largura / 2);
  assert.ok(luvasGoleiro.x + metade <= 0.265 - 0.15);
  assert.ok(luvasGoleiro.z < 0 && luvasGoleiro.z > -assento.profundidade);
});
