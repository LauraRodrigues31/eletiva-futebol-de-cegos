import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import {
  inicioDosTrechos,
  ladoDoTrecho,
  pontoDoTrecho,
  rotacaoDoPainel,
  posicaoDoGrupo,
  valorNoTempo,
  eventosEntre,
  momentoDo,
  prontoEm,
  roteiroDoTrecho,
  luzesDoTrecho,
  anguloAte,
  atualizarOlhar,
  opacidadeDaPiscada,
  ambienteDoTunel,
  luzDoTunel,
  fatorDaParede,
  linhasDaFicha,
  minutosDaPeneira,
  textoDaPonte,
  textoDoTrecho,
  fontesVisiveis,
  temFontePendente,
  proximoMarcoDaSaida,
  trechoInicial,
} from '../src/logic/tunel.js';

const T = CONFIG.tunel;
const perto = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

test('início dos trechos soma os comprimentos, com o padrão onde não há', () => {
  const trechos = [{ comprimento: 6 }, { comprimento: 6 }, { comprimento: 7 }, {}];
  assert.deepEqual(inicioDosTrechos(trechos, 6), [0, -6, -12, -19]);
  assert.deepEqual(inicioDosTrechos([], 6), []);
});

test('o grupo põe o ponto do trecho na origem e o -z local na frente', () => {
  const casos = [
    { origem: { x: 0, z: 0 }, frente: { x: 0, z: -1 }, z: -12, esperado: { x: 0, z: 12, rotY: 0 } },
    { origem: { x: 0, z: 0 }, frente: { x: 1, z: 0 }, z: -12, esperado: { x: -12, z: 0, rotY: -Math.PI / 2 } },
  ];
  for (const { origem, frente, z, esperado } of casos) {
    const g = posicaoDoGrupo({ origem, frente }, z);
    assert.ok(perto(g.x, esperado.x) && perto(g.z, esperado.z) && perto(g.rotY, esperado.rotY), JSON.stringify(g));
  }
  const origem = { x: 1.3, z: -0.7 };
  const frente = { x: Math.sin(0.4), z: -Math.cos(0.4) };
  for (const zLocal of [0, -6, -19.5]) {
    const g = posicaoDoGrupo({ origem, frente }, zLocal);
    const mundoX = g.x + Math.cos(g.rotY) * 0 + Math.sin(g.rotY) * zLocal;
    const mundoZ = g.z - Math.sin(g.rotY) * 0 + Math.cos(g.rotY) * zLocal;
    assert.ok(perto(mundoX, origem.x) && perto(mundoZ, origem.z), `z ${zLocal}`);
    const frenteX = -Math.sin(g.rotY);
    const frenteZ = -Math.cos(g.rotY);
    assert.ok(perto(frenteX, frente.x) && perto(frenteZ, frente.z));
  }
});

test('valorNoTempo interpola e segura as pontas', () => {
  const q = [[100, 0], [300, 1], [400, 0.5]];
  assert.equal(valorNoTempo(q, 0), 0);
  assert.equal(valorNoTempo(q, 200), 0.5);
  assert.equal(valorNoTempo(q, 350), 0.75);
  assert.equal(valorNoTempo(q, 9999), 0.5);
  assert.equal(valorNoTempo([], 50), 0);
  assert.equal(valorNoTempo([[0, 1]], 50), 1);
  assert.equal(valorNoTempo([[0, 0], [100, 0], [100, 1]], 100), 0);
});

test('eventosEntre: aberto embaixo, fechado em cima, nenhum perdido em quadros seguidos', () => {
  const roteiro = [{ emMs: 0 }, { emMs: 400 }, { emMs: 650 }, { emMs: 2600 }];
  assert.deepEqual(eventosEntre(roteiro, -1, 0).map((e) => e.emMs), [0]);
  assert.deepEqual(eventosEntre(roteiro, 0, 400).map((e) => e.emMs), [400]);
  assert.deepEqual(eventosEntre(roteiro, 400, 649).map((e) => e.emMs), []);
  let de = -1;
  const vistos = [];
  for (let t = 0; t <= 10000; t += 16) {
    vistos.push(...eventosEntre(roteiro, de, t));
    de = t;
  }
  assert.equal(vistos.length, roteiro.length);
});

test('pronto e momentoDo acham o primeiro evento do tipo, ou Infinity', () => {
  assert.equal(prontoEm([{ emMs: 10, tipo: 'som' }, { emMs: 2600, tipo: 'pronto' }]), 2600);
  assert.equal(prontoEm([]), Infinity);
  assert.equal(momentoDo(T.saida.depois, 'clarao'), 8800);
});

test('roteiro padrão usa o som do trecho nos toques sem som', () => {
  const r = roteiroDoTrecho({ som: 'apito' }, T);
  assert.equal(r.find((e) => e.tipo === 'toque').som, 'apito');
  assert.equal(T.roteiroPadrao[0].som, undefined, 'não altera o config');
});

test('luzes do trecho caem no padrão do painel', () => {
  const l = luzesDoTrecho({}, T);
  assert.deepEqual(l.painel, T.luzPadrao.painel);
  assert.deepEqual(l.tunel, [[0, 1]]);
});

test('olhar sustentado: 1 s dentro dispara; um quadro fora antes não', () => {
  const cfg = T.olhar;
  let e = { acumuladoMs: 0 };
  for (let i = 0; i < 100; i++) e = atualizarOlhar(e, 5, 10, cfg);
  assert.equal(e.disparou, true);
  e = { acumuladoMs: 0 };
  for (let i = 0; i < 99; i++) e = atualizarOlhar(e, 5, 10, cfg);
  e = atualizarOlhar(e, 40, 10, cfg);
  assert.equal(e.disparou, false);
  assert.equal(e.acumuladoMs, 990 - 10 * cfg.decaimento);
  for (let i = 0; i < 1000; i++) e = atualizarOlhar(e, 40, 10, cfg);
  assert.equal(e.acumuladoMs, 0);
  assert.equal(e.progresso, 0);
});

test('ângulo até o alvo', () => {
  assert.ok(perto(anguloAte({ x: 0, y: 0, z: -1 }, { x: 0, y: 1.6, z: 0 }, { x: 0, y: 1.6, z: -3 }), 0, 1e-6));
  assert.ok(perto(anguloAte({ x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }), 90, 1e-6));
  assert.equal(anguloAte({ x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }), 180);
});

test('piscada fecha, fica no escuro e abre', () => {
  const p = T.piscada;
  assert.equal(opacidadeDaPiscada(0, p).opacidade, 0);
  assert.equal(opacidadeDaPiscada(p.fecharMs + 1, p).opacidade, 1);
  assert.equal(opacidadeDaPiscada(p.fecharMs + 1, p).escuro, true);
  assert.equal(opacidadeDaPiscada(p.fecharMs - 1, p).escuro, false);
  const total = p.fecharMs + p.escuroMs + p.abrirMs;
  assert.equal(opacidadeDaPiscada(total, p).opacidade, 0);
  assert.equal(opacidadeDaPiscada(total, p).fim, true);
  assert.equal(opacidadeDaPiscada(total - 1, p).fim, false);
});

test('o ambiente vai do abafado ao aberto, sem voltar', () => {
  const n = T.trechos.length;
  const lista = T.trechos.map((_, i) => ambienteDoTunel(i, n, CONFIG));
  assert.equal(lista[0].volume, T.ambiente.volumeInicial);
  assert.equal(lista[0].filtro, T.ambiente.filtroInicial);
  assert.equal(lista[n - 1].filtro, null);
  assert.ok(perto(lista[n - 1].volume, T.ambiente.volumeFinal));
  for (let i = 1; i < n; i++) {
    assert.ok(lista[i].volume >= lista[i - 1].volume);
    if (lista[i].filtro !== null) assert.ok(lista[i].filtro > lista[i - 1].filtro);
  }
});

test('luz do túnel e das paredes', () => {
  assert.equal(luzDoTunel(T.trechos.length - 1, CONFIG), T.luzMaxima);
  assert.equal(luzDoTunel(99, CONFIG), 0);
  assert.equal(fatorDaParede(10), 1);
  assert.equal(fatorDaParede(5, 0), 0);
});

test('painéis alternam de parede e giram para dentro', () => {
  assert.equal(ladoDoTrecho(0), -1);
  assert.equal(ladoDoTrecho(1), 1);
  for (let i = 0; i < T.trechos.length - 1; i++) {
    const painel = pontoDoTrecho(i, 'painel', CONFIG);
    assert.equal(Math.sign(painel.x), ladoDoTrecho(i), T.trechos[i].id);
    const r = rotacaoDoPainel(i, CONFIG);
    assert.equal(Math.sign(Math.sin(r)), -ladoDoTrecho(i), 'a frente do painel aponta para o meio');
    assert.ok(Math.cos(r) > 0, 'e um pouco para quem chega');
  }
});

test('pontos: a bola à frente da pessoa, desconhecido é null, gol só onde há gol', () => {
  const zs = inicioDosTrechos(T.trechos, T.comprimentoPadrao);
  const bola = pontoDoTrecho(2, 'bola', CONFIG);
  assert.equal(bola.z, zs[2] - T.layout.bola);
  assert.equal(pontoDoTrecho(0, 'bola', CONFIG).z, -T.layout.bolaInicio);
  assert.equal(pontoDoTrecho(2, 'nada', CONFIG), null);
  assert.equal(pontoDoTrecho(99, 'bola', CONFIG), null);
  assert.equal(pontoDoTrecho(2, 'gol', CONFIG), null);
  const atenas = T.trechos.findIndex((t) => t.id === 'atenas04');
  const esq = pontoDoTrecho(atenas, 'traveEsq', CONFIG);
  const dir = pontoDoTrecho(atenas, 'traveDir', CONFIG);
  assert.ok(esq.x < 0 && dir.x > 0);
  assert.ok(Math.abs(esq.x) < T.trechos[atenas].largura / 2, 'o gol cabe no túnel de Atenas');
  const saida = T.trechos.length - 1;
  assert.ok(pontoDoTrecho(saida, 'peAtleta9', CONFIG));
  assert.equal(pontoDoTrecho(saida, 'atleta99', CONFIG), null);
  assert.equal(pontoDoTrecho(2, 'atleta9', CONFIG), null);
});

test('a ficha mostra os pontos de verdade, ou que não houve chute', () => {
  assert.deepEqual(linhasDaFicha(null), ['PENEIRA · VOCÊ', 'sem chutes registrados']);
  assert.deepEqual(linhasDaFicha({ points: 0, maxPoints: 1200, goals: 0, attempts: 0 }), ['PENEIRA · VOCÊ', 'sem chutes registrados']);
  assert.deepEqual(linhasDaFicha({ points: 450, maxPoints: 1200, goals: 1, attempts: 6 }), [
    'PENEIRA · VOCÊ',
    '450 de 1200 pontos',
    '1 gol em 6 chutes',
  ]);
});

test('a ponte só fala em minutos quando eles foram medidos', () => {
  assert.equal(textoDaPonte(CONFIG, NaN), T.ponte.texto);
  assert.equal(textoDaPonte(CONFIG, 0), T.ponte.texto);
  assert.ok(textoDaPonte(CONFIG, 6).startsWith('Você fez 6 minutos'));
  assert.ok(Number.isNaN(minutosDaPeneira([])));
  assert.ok(Number.isNaN(minutosDaPeneira([{ startedAt: 0, durationMs: 20000 }])));
  assert.equal(minutosDaPeneira([{ startedAt: 1000, durationMs: 5000 }, { startedAt: 300000, durationMs: 61000 }]), 6);
});

test('texto com fonte pendente só aparece com exibir: true', () => {
  const trecho = { texto: 'A e B', textoConferido: 'B', fontes: [{ nome: 'x', conferido: false }, { nome: 'y', conferido: true }] };
  assert.equal(temFontePendente(trecho), true);
  assert.equal(textoDoTrecho(trecho), 'B');
  assert.deepEqual(fontesVisiveis(trecho), ['y']);
  assert.equal(textoDoTrecho({ ...trecho, exibir: true }), 'A e B');
  assert.equal(textoDoTrecho({ texto: 'C', fontes: [{ nome: 'z', conferido: true }] }), 'C');
});

test('o Enter da operadora percorre os marcos da saída até o fim', () => {
  let fase = 'saidaAntes';
  const vistos = [];
  while (fase) {
    vistos.push(fase);
    fase = proximoMarcoDaSaida(fase);
  }
  assert.deepEqual(vistos, ['saidaAntes', 'espera', 'saidaDepois', 'clarao', 'final']);
});

test('trecho da URL fica dentro do túnel', () => {
  assert.equal(trechoInicial(NaN, 10), 0);
  assert.equal(trechoInicial(4, 10), 4);
  assert.equal(trechoInicial(40, 10), 9);
  assert.equal(trechoInicial(-2, 10), 0);
});

test('config: todo trecho é completo e os ids são únicos', () => {
  const ids = new Set();
  for (const t of T.trechos) {
    assert.ok(t.id && t.ano, JSON.stringify(t));
    assert.ok(!ids.has(t.id), t.id);
    ids.add(t.id);
    assert.ok(Number.isInteger(t.nivel) && t.nivel >= 1 && t.nivel <= 10, t.id);
    if (t.cor) assert.match(t.cor, /^#[0-9a-f]{6}$/i, t.id);
    assert.ok(textoDoTrecho(t), `${t.id}: nenhum texto para mostrar`);
  }
});

test('config: nenhum dado sem conferência vai para a parede sem querer', () => {
  for (const t of T.trechos) {
    if (!temFontePendente(t)) continue;
    assert.ok(t.exibir === true || typeof t.textoConferido === 'string', `${t.id}: fonte pendente sem textoConferido`);
  }
});

test('config: cada roteiro tem um pronto, e todo lugar usado existe', () => {
  T.trechos.forEach((t, i) => {
    if (t.efeito === 'saida') return;
    const roteiro = roteiroDoTrecho(t, T);
    assert.equal(roteiro.filter((e) => e.tipo === 'pronto').length, 1, t.id);
    for (const e of roteiro) {
      for (const onde of [e.onde, e.ate, e.de].filter(Boolean)) {
        assert.ok(pontoDoTrecho(i, onde, CONFIG), `${t.id}: "${onde}" não existe`);
      }
    }
  });
  const saida = T.trechos.length - 1;
  for (const e of [...T.saida.antes, ...T.saida.depois]) {
    for (const onde of [e.onde, e.ate, e.em].filter(Boolean)) {
      assert.ok(pontoDoTrecho(saida, onde, CONFIG), `saída: "${onde}" não existe`);
    }
    if (e.tipo === 'texto' && e.chave) assert.ok(T.saida.textos[e.chave], e.chave);
  }
  assert.equal(T.saida.depois.filter((e) => e.tipo === 'final').length, 1);
  assert.equal(T.saida.antes.filter((e) => e.tipo === 'venda').length, 1);
});

test('config: os jogadores das vitrines existem no vestiário', () => {
  const nomes = CONFIG.vestiario.cabines.jogadores.map((j) => j.nome);
  for (const t of T.trechos) {
    if (t.vitrine?.jogador) assert.ok(nomes.includes(t.vitrine.jogador), t.vitrine.jogador);
  }
});

test('config: um atleta da saída, e só um, recebe a venda, e é o que está sem', () => {
  const recebem = T.saida.atletas.filter((a) => a.recebeVenda);
  assert.equal(recebem.length, 1);
  assert.equal(recebem[0].venda, false);
});
