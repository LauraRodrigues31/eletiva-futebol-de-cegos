import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { layoutCabines } from '../src/logic/vestiario.js';
import {
  arquivoDaFala,
  todosOsArquivos,
  idsDoEstado,
  falaDoPlacar,
  falaDoResultado,
  prioridadeDa,
  decidirEntrada,
  proximaDaFila,
  podeTocar,
  anotarToque,
  cabineNaFrente,
  acompanharParada,
  contagemDoPrazo,
  roteiroDaCobranca,
  golsDasTentativas,
  todosOsIds,
  falaNoSilencioDaCobranca,
} from '../src/logic/falas.js';
import { SEQUENCIA } from '../src/logic/state-machine.js';

const T = CONFIG.falas.pastas.tecnico;
const N = CONFIG.falas.pastas.narrador;
const P = CONFIG.falas.prioridades;
const pedido = (id, extra = {}) => ({ id, prioridade: prioridadeDa(id, CONFIG), ...extra });

test('as falas com variante escolhem o arquivo pelo dispositivo', () => {
  for (const id of ['vest_04_sua_cabine', 'f1_08_andar', 'f1_10_chutar']) {
    assert.equal(arquivoDaFala(id, true, CONFIG), `${T}${id}_quest.mp3`);
    assert.equal(arquivoDaFala(id, false, CONFIG), `${T}${id}_pc.mp3`);
  }
});

test('falas só de Quest ou só de computador não tocam no outro dispositivo', () => {
  assert.equal(arquivoDaFala('vest_01_seguranca', true, CONFIG), `${T}vest_01_seguranca_quest.mp3`);
  assert.equal(arquivoDaFala('vest_01_seguranca', false, CONFIG), null);
  assert.equal(arquivoDaFala('vest_03_controles', true, CONFIG), `${T}vest_03_controles_quest.mp3`);
  assert.equal(arquivoDaFala('vest_03_controles', false, CONFIG), null);
  assert.equal(arquivoDaFala('f1_09_bussola', false, CONFIG), `${T}f1_09_bussola_pc.mp3`);
  assert.equal(arquivoDaFala('f1_09_bussola', true, CONFIG), null);
});

test('as falas dos atletas são do narrador, e as outras do técnico, inclusive as do vestiário', () => {
  assert.equal(arquivoDaFala('atleta_nonato', true, CONFIG), `${N}atleta_nonato.mp3`);
  assert.equal(arquivoDaFala('f1_01_campo', false, CONFIG), `${T}f1_01_campo.mp3`);
  assert.equal(arquivoDaFala('vest_02_boas_vindas', false, CONFIG), `${T}vest_02_boas_vindas.mp3`);
  assert.equal(arquivoDaFala('tunel_01_despedida', true, CONFIG), `${T}tunel_01_despedida.mp3`);
});

const QUE_SAIRAM = [
  'f1_01_intro', 'f1_02_bola', 'f1_03_andar', 'f1_04_bussola', 'f1_05_gol', 'f1_06_preparar',
  'f1_07_mirar_chutar', 'f1_08_chamador_rapido', 'f1_09_segundo_chute', 'f1_10_extras', 'f1_11_ultimo_chute',
  'f2_03_segunda_bola', 'f2_04_ultima_bola', 'dica_recolocar', 'seg_espiando', 'seg_vendado',
  'vest_05_lembrete_venda', 'fim1_placar_2', 'fim1_placar_3', 'fim2_placar_3', 'ficha_placar_6',
];

// Versão 3: as falas que ainda eram da IA saíram (introdução longa do treino, preparo e mira
// separados, regras entre as fases, botões de continuar, replay e a bola que para antes do gol).
const QUE_SAIRAM_V3 = [
  'f1_02_apito', 'f1_03_guizo', 'f1_05_banda', 'f1_06_torcida', 'f1_10_preparar', 'f1_11_mirar_chutar',
  'f1_12_chamador_rapido', 'fim1_regras', 'fim2_regras', 'fim_continuar', 'ficha_continuar', 'replay_01',
  'res_erro_curta',
];

test('os ids que saíram nas versões 2 e 3 não existem nem são pedidos por nenhum estado', () => {
  const ids = todosOsIds(CONFIG);
  for (const id of [...QUE_SAIRAM, ...QUE_SAIRAM_V3]) assert.ok(!ids.includes(id), id);
  for (const estado of SEQUENCIA) {
    for (const id of [...QUE_SAIRAM, ...QUE_SAIRAM_V3]) assert.ok(!idsDoEstado(estado, CONFIG).includes(id), `${estado}: ${id}`);
  }
});

test('a fase 1 tem a introdução curta e uma fala só para o chute, e a fase 2 só a última bola', () => {
  const treino = idsDoEstado('tutorial', CONFIG);
  for (const id of ['f1_01_campo', 'f1_04_chamador', 'f1_07_ajudas', 'f1_08_andar', 'f1_09_bussola', 'f1_10_chutar']) {
    assert.ok(treino.includes(id), id);
  }
  assert.ok(idsDoEstado('fase2', CONFIG).includes('f2_03_ultima_bola'));
});

test('a lista de arquivos não repete nenhum', () => {
  const todos = todosOsArquivos(CONFIG);
  assert.equal(new Set(todos).size, todos.length);
});

test('cada estado pré-carrega só as falas dele', () => {
  const vest = idsDoEstado('vestiario', CONFIG);
  assert.ok(vest.includes('vest_07_entrada_estadio'));
  assert.ok(vest.includes('atleta_damiao'));
  assert.ok(!vest.includes('f1_01_campo'));
  const fim1 = idsDoEstado('fim-tutorial', CONFIG);
  for (const id of ['fim1_placar_1', 'fim1_fase2']) assert.ok(fim1.includes(id), id);
  const fim2 = idsDoEstado('fim-fase2', CONFIG);
  for (const id of ['fim2_placar_2', 'fim2_fase3']) assert.ok(fim2.includes(id), id);
  for (const id of ['cont_5', 'cont_4', 'cont_1']) assert.ok(idsDoEstado('fase2', CONFIG).includes(id), id);
  for (const id of ['cont_4', 'cont_1', 'f3_01_intro']) assert.ok(idsDoEstado('fase3', CONFIG).includes(id), id);
  assert.deepEqual(idsDoEstado('resultado', CONFIG).filter((id) => !id.startsWith('ficha_placar_')), ['ficha_01_mensagem', 'tunel_01_despedida']);
  assert.deepEqual(idsDoEstado('tunel', CONFIG), []);
});

test('o placar falado vai até 1 no treino, 2 na fase 2 e 5 na ficha', () => {
  assert.equal(falaDoPlacar('fim1', 1, CONFIG), 'fim1_placar_1');
  assert.equal(falaDoPlacar('fim1', 3, CONFIG), 'fim1_placar_1');
  assert.equal(falaDoPlacar('fim2', 2, CONFIG), 'fim2_placar_2');
  assert.equal(falaDoPlacar('fim2', 9, CONFIG), 'fim2_placar_2');
  assert.equal(falaDoPlacar('ficha', 5, CONFIG), 'ficha_placar_5');
  assert.equal(falaDoPlacar('ficha', 6, CONFIG), 'ficha_placar_5');
  assert.equal(falaDoPlacar('ficha', -1, CONFIG), 'ficha_placar_0');
});

test('os placares máximos são o número de chutes de cada fase', () => {
  const { tutorial, fase2, fase3 } = CONFIG.tentativas;
  assert.deepEqual(CONFIG.falas.placares, { fim1: tutorial, fim2: fase2, ficha: fase2 + fase3 });
});

test('o primeiro gol da pessoa tem fala própria; depois, as outras em rodízio', () => {
  const gol = { result: 'goal' };
  assert.equal(falaDoResultado(gol, 'tutorial', 0), 'res_gol_primeiro');
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((n) => falaDoResultado(gol, 'fase2', n)),
    ['res_gol_1', 'res_gol_2', 'res_gol_3', 'res_gol_1', 'res_gol_2'],
  );
});

test('cada motivo de erro tem a sua fala, e o tempo depende da fase', () => {
  for (const reason of ['fora', 'alto', 'trave', 'saiu']) {
    assert.equal(falaDoResultado({ result: 'miss', reason }, 'tutorial', 0), `res_erro_${reason}`);
  }
  assert.equal(falaDoResultado({ result: 'miss', reason: 'curta' }, 'tutorial', 0), null);
  assert.equal(falaDoResultado({ result: 'miss', reason: 'tempo' }, 'fase2', 0), 'res_erro_tempo_f2');
  assert.equal(falaDoResultado({ result: 'miss', reason: 'tempo' }, 'fase3', 0), 'res_erro_tempo_f3');
  assert.equal(falaDoResultado({ result: 'miss', reason: 'outro' }, 'fase2', 0), null);
});

test('as prioridades seguem o tipo de fala', () => {
  assert.equal(prioridadeDa('seg_banda', CONFIG), P.seguranca);
  assert.equal(prioridadeDa('atleta_mizael', CONFIG), P.historia);
  assert.equal(prioridadeDa('dica_f1_perdido', CONFIG), P.dica);
  assert.equal(prioridadeDa('f1_01_campo', CONFIG), P.instrucao);
  assert.equal(prioridadeDa('cont_4', CONFIG), P.instrucao);
});

test('a segurança interrompe qualquer fala e passa à frente da fila', () => {
  const fila = [pedido('f1_04_chamador')];
  const r = decidirEntrada(pedido('f1_01_campo'), fila, pedido('seg_banda'), CONFIG);
  assert.equal(r.interromperAtual, true);
  assert.deepEqual(r.fila.map((p) => p.id), ['seg_banda', 'f1_04_chamador']);
});

test('instrução corta história e dica, mas espera atrás de outra instrução', () => {
  assert.equal(decidirEntrada(pedido('atleta_jardiel'), [], pedido('vest_06_venda'), CONFIG).interromperAtual, true);
  assert.equal(decidirEntrada(pedido('dica_f1_perdido'), [], pedido('f1_10_chutar'), CONFIG).interromperAtual, true);
  const r = decidirEntrada(pedido('f1_01_campo'), [pedido('f1_04_chamador')], pedido('f1_07_ajudas'), CONFIG);
  assert.equal(r.interromperAtual, false);
  assert.deepEqual(r.fila.map((p) => p.id), ['f1_04_chamador', 'f1_07_ajudas']);
});

test('história e dica só começam com o locutor livre e a fila vazia', () => {
  assert.equal(decidirEntrada(null, [], pedido('atleta_nonato'), CONFIG).aceita, true);
  assert.equal(decidirEntrada(pedido('vest_02_boas_vindas'), [], pedido('atleta_nonato'), CONFIG).aceita, false);
  assert.equal(decidirEntrada(null, [pedido('vest_03_controles')], pedido('dica_f1_perdido'), CONFIG).aceita, false);
  assert.equal(decidirEntrada(pedido('atleta_nonato'), [], pedido('dica_f1_perdido'), CONFIG).aceita, false);
});

test('uma dica na fila é descartada quando chega uma instrução', () => {
  const r = decidirEntrada(null, [pedido('dica_f2_perdido')], pedido('f2_03_ultima_bola'), CONFIG);
  assert.deepEqual(r.fila.map((p) => p.id), ['f2_03_ultima_bola']);
});

test('a contagem corta uma instrução comum, mas não outra contagem', () => {
  const cont = (id) => pedido(id, { interrompe: true });
  assert.equal(decidirEntrada(pedido('f2_01_intro'), [], cont('cont_3'), CONFIG).interromperAtual, true);
  assert.equal(decidirEntrada(cont('cont_3'), [], cont('cont_2'), CONFIG).interromperAtual, false);
  const r = decidirEntrada(pedido('f2_01_intro'), [pedido('f2_02_volte')], cont('cont_2'), CONFIG);
  assert.deepEqual(r.fila.map((p) => p.id), ['cont_2', 'f2_02_volte']);
});

test('uma fala vencida sai da fila sem tocar', () => {
  const fila = [pedido('res_gol_1', { expiraEm: 1000 }), pedido('f2_03_ultima_bola')];
  const r = proximaDaFila(fila, 1500);
  assert.equal(r.pedido.id, 'f2_03_ultima_bola');
  assert.deepEqual(r.descartadas.map((p) => p.id), ['res_gol_1']);
  assert.equal(proximaDaFila(fila, 900).pedido.id, 'res_gol_1');
  assert.equal(proximaDaFila([], 0).pedido, null);
});

test('uma vez por pessoa, uma vez por tentativa ou com intervalo mínimo', () => {
  let m = {};
  assert.equal(podeTocar('vest_02_boas_vindas', m, 0, { vezes: 'pessoa' }), true);
  m = anotarToque(m, 'vest_02_boas_vindas', 0);
  assert.equal(podeTocar('vest_02_boas_vindas', m, 99999, { vezes: 'pessoa' }), false);

  m = anotarToque(m, 'dica_f1_perdido', 0, 'tutorial#1');
  assert.equal(podeTocar('dica_f1_perdido', m, 0, { vezes: 'tentativa', chave: 'tutorial#1' }), false);
  assert.equal(podeTocar('dica_f1_perdido', m, 0, { vezes: 'tentativa', chave: 'tutorial#2' }), true);

  m = anotarToque(m, 'seg_banda', 1000);
  assert.equal(podeTocar('seg_banda', m, 20000, { vezes: 30000 }), false);
  assert.equal(podeTocar('seg_banda', m, 31000, { vezes: 30000 }), true);
  assert.equal(podeTocar('seg_banda', m, 0), true);
});

const cabines = layoutCabines(CONFIG);
const frenteDe = (c, d, dx = 0) => ({ x: c.x + dx, z: c.borda + c.sentido * d });
const olharPara = (c) => ({ x: 0, z: -c.sentido });

test('parado em frente a uma cabine e olhando para ela, a pessoa está na zona dela', () => {
  for (const c of cabines) {
    assert.equal(cabineNaFrente(frenteDe(c, 0.5), olharPara(c), cabines, null, CONFIG), c.indice);
  }
});

test('olhando para o outro lado, a zona não conta', () => {
  const c = cabines[0];
  assert.equal(cabineNaFrente(frenteDe(c, 0.5), { x: 0, z: c.sentido }, cabines, null, CONFIG), null);
  assert.equal(cabineNaFrente(frenteDe(c, 0.5), { x: 1, z: 0 }, cabines, null, CONFIG), null);
});

test('longe demais ou de lado demais, fora da zona', () => {
  const c = cabines[3];
  assert.equal(cabineNaFrente(frenteDe(c, 1.2), olharPara(c), cabines, null, CONFIG), null);
  assert.equal(cabineNaFrente(frenteDe(c, 0.05), olharPara(c), cabines, null, CONFIG), null);
});

test('histerese: quem já está numa cabine só sai dela fora da zona larga', () => {
  const c = cabines[1];
  const ponto = frenteDe(c, 1.2);
  assert.equal(cabineNaFrente(ponto, { x: 1, z: 0 }, cabines, c.indice, CONFIG), c.indice);
  assert.equal(cabineNaFrente(frenteDe(c, 1.4), olharPara(c), cabines, c.indice, CONFIG), null);
});

test('de uma cabine para a vizinha, a troca só vem bem dentro da zona da vizinha', () => {
  const [a, b] = [cabines[0], cabines[1]];
  const quase = { x: a.x + 0.55, z: a.borda + a.sentido * 0.5 };
  assert.equal(cabineNaFrente(quase, olharPara(b), cabines, a.indice, CONFIG), a.indice);
  const dentro = { x: b.x - 0.2, z: b.borda + b.sentido * 0.5 };
  assert.equal(cabineNaFrente(dentro, olharPara(b), cabines, a.indice, CONFIG), b.indice);
});

const contarAte = (prazo, inicio = prazo, passo = 20) => {
  let falados = [];
  const ditas = [];
  for (let restante = inicio; restante > 0; restante -= passo) {
    const r = contagemDoPrazo(restante, prazo, falados);
    falados = r.falados;
    if (r.fala) ditas.push(r.fala);
  }
  return ditas;
};

test('fase 2: com 5 s de prazo, a contagem fala cinco, quatro, três, dois e um, sem repetir', () => {
  assert.equal(CONFIG.chute.prazoMs.fase2, 5000);
  assert.deepEqual(contarAte(5000), ['cont_5', 'cont_4', 'cont_3', 'cont_2', 'cont_1']);
});

test('fase 3: com 4 s de prazo, a contagem fala quatro, três, dois e um, sem repetir', () => {
  assert.equal(CONFIG.chute.prazoMs.fase3, 4000);
  assert.deepEqual(contarAte(4000), ['cont_4', 'cont_3', 'cont_2', 'cont_1']);
});

test('o primeiro número não é pulado, mesmo se o primeiro quadro já chega depois do início', () => {
  assert.deepEqual(contarAte(4000, 3950, 33), ['cont_4', 'cont_3', 'cont_2', 'cont_1']);
  assert.equal(contagemDoPrazo(2999, 3000, []).fala, 'cont_3');
});

test('se um quadro pula dois números, só o último é falado', () => {
  const r = contagemDoPrazo(1500, 3000, ['cont_3']);
  assert.equal(r.fala, 'cont_2');
  assert.equal(contagemDoPrazo(900, 3000, r.falados).fala, 'cont_1');
  assert.equal(contagemDoPrazo(1500, 4000, []).fala, 'cont_2');
});

test('sem prazo, ou com o prazo esgotado, não há contagem', () => {
  assert.equal(contagemDoPrazo(null, 3000, []).fala, null);
  assert.equal(contagemDoPrazo(0, 3000, []).fala, null);
  assert.equal(contagemDoPrazo(500, null, []).fala, null);
});

test('na cobrança do pênalti só a contagem e a segurança falam', () => {
  for (const id of ['cont_4', 'cont_3', 'cont_2', 'cont_1', 'seg_banda']) assert.ok(falaNoSilencioDaCobranca(id), id);
  for (const id of ['f3_02_segundo_penalti', 'res_gol_1', 'dica_f2_perdido', 'f2_02_volte']) {
    assert.ok(!falaNoSilencioDaCobranca(id), id);
  }
});

test('o roteiro da cobrança sai em ordem e sem o pulso quando ele está desligado', () => {
  const roteiro = [
    { emMs: 3000, onde: 'apito' },
    { emMs: 0, onde: 'pulso' },
    { emMs: 0, onde: 'trave-esquerda' },
  ];
  const com = (ativo) => ({ ...CONFIG, cobranca: { ...CONFIG.cobranca, roteiro, pulso: { ativo } } });
  assert.deepEqual(roteiroDaCobranca(com(false)).map((p) => p.onde), ['trave-esquerda', 'apito']);
  assert.deepEqual(roteiroDaCobranca(com(true)).map((p) => p.onde), ['pulso', 'trave-esquerda', 'apito']);
});

test('os gols vêm das tentativas do phase-end', () => {
  assert.equal(golsDasTentativas([{ result: 'goal' }, { result: 'miss' }, { result: 'goal' }]), 2);
  assert.equal(golsDasTentativas(undefined), 0);
});

const Z = CONFIG.falas.vestiario.cabine;
const seguir = (passos) => passos.reduce((p, [x, z, t, zona = 2]) => acompanharParada(p, { x, z }, zona, t, CONFIG), null);

test('parada: quem fica dentro do raio por pararMs parou', () => {
  assert.equal(seguir([[0, 0, 0], [0.05, 0, Z.pararMs - 1]]).parou, false);
  assert.equal(seguir([[0, 0, 0], [0.05, 0, Z.pararMs]]).parou, true);
});

test('parada: o balanço da cabeça dentro do raio não zera a espera', () => {
  const r = Z.raioParado * 0.9;
  const p = seguir([[0, 0, 0], [r, 0, 100], [-r, 0, 200], [0, r, 300], [0, -r, Z.pararMs]]);
  assert.equal(p.parou, true);
});

test('parada: andar devagar pela frente da cabine não conta como parar', () => {
  const passos = [];
  for (let t = 0; t <= 2000; t += 100) passos.push([0.5 * (t / 1000), 0, t]);
  let p = null;
  for (const [x, z, t] of passos) {
    p = acompanharParada(p, { x, z }, 2, t, CONFIG);
    assert.equal(p.parou, false);
  }
});

test('parada: sair do raio ou trocar de zona recomeça a espera; fora da zona não há parada', () => {
  assert.equal(seguir([[0, 0, 0], [Z.raioParado * 1.5, 0, Z.pararMs]]).parou, false);
  assert.equal(seguir([[0, 0, 0], [0, 0, Z.pararMs, 3]]).parou, false);
  assert.equal(seguir([[0, 0, 0, null]]), null);
});
