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
} from '../src/logic/falas.js';

const T = CONFIG.falas.pastas.tecnico;
const N = CONFIG.falas.pastas.narrador;
const P = CONFIG.falas.prioridades;
const pedido = (id, extra = {}) => ({ id, prioridade: prioridadeDa(id, CONFIG), ...extra });

test('as falas com variante escolhem o arquivo pelo dispositivo', () => {
  assert.equal(arquivoDaFala('f1_06_preparar', true, CONFIG), `${T}f1_06_preparar_quest.mp3`);
  assert.equal(arquivoDaFala('f1_06_preparar', false, CONFIG), `${T}f1_06_preparar_pc.mp3`);
});

test('falas só de Quest ou só de computador não tocam no outro dispositivo', () => {
  assert.equal(arquivoDaFala('vest_01_seguranca', true, CONFIG), `${T}vest_01_seguranca_quest.mp3`);
  assert.equal(arquivoDaFala('vest_01_seguranca', false, CONFIG), null);
  assert.equal(arquivoDaFala('f1_04_bussola', false, CONFIG), `${T}f1_04_bussola_pc.mp3`);
  assert.equal(arquivoDaFala('f1_04_bussola', true, CONFIG), null);
});

test('as falas dos atletas são do narrador, e as outras do técnico', () => {
  assert.equal(arquivoDaFala('atleta_nonato', true, CONFIG), `${N}atleta_nonato.mp3`);
  assert.equal(arquivoDaFala('f1_01_intro', false, CONFIG), `${T}f1_01_intro.mp3`);
});

test('a lista de arquivos não repete nenhum', () => {
  const todos = todosOsArquivos(CONFIG);
  assert.equal(new Set(todos).size, todos.length);
});

test('cada estado pré-carrega só as falas dele', () => {
  const vest = idsDoEstado('vestiario', CONFIG);
  assert.ok(vest.includes('vest_07_entrada_estadio'));
  assert.ok(vest.includes('atleta_damiao'));
  assert.ok(!vest.includes('f1_01_intro'));
  const fim1 = idsDoEstado('fim-tutorial', CONFIG);
  assert.ok(fim1.includes('fim1_placar_3') && fim1.includes('fim_continuar'));
  assert.deepEqual(idsDoEstado('tunel', CONFIG), []);
});

test('o placar falado fica entre zero e o máximo gravado', () => {
  assert.equal(falaDoPlacar('fim1', 2, CONFIG), 'fim1_placar_2');
  assert.equal(falaDoPlacar('fim1', 7, CONFIG), 'fim1_placar_3');
  assert.equal(falaDoPlacar('ficha', 6, CONFIG), 'ficha_placar_6');
  assert.equal(falaDoPlacar('ficha', -1, CONFIG), 'ficha_placar_0');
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
  for (const reason of ['fora', 'alto', 'trave', 'curta', 'saiu']) {
    assert.equal(falaDoResultado({ result: 'miss', reason }, 'tutorial', 0), `res_erro_${reason}`);
  }
  assert.equal(falaDoResultado({ result: 'miss', reason: 'tempo' }, 'fase2', 0), 'res_erro_tempo_f2');
  assert.equal(falaDoResultado({ result: 'miss', reason: 'tempo' }, 'fase3', 0), 'res_erro_tempo_f3');
  assert.equal(falaDoResultado({ result: 'miss', reason: 'outro' }, 'fase2', 0), null);
});

test('as prioridades seguem o tipo de fala', () => {
  assert.equal(prioridadeDa('seg_banda', CONFIG), P.seguranca);
  assert.equal(prioridadeDa('seg_espiando', CONFIG), P.instrucao);
  assert.equal(prioridadeDa('atleta_mizael', CONFIG), P.historia);
  assert.equal(prioridadeDa('dica_f1_perdido', CONFIG), P.dica);
  assert.equal(prioridadeDa('vest_05_lembrete_venda', CONFIG), P.dica);
  assert.equal(prioridadeDa('f1_01_intro', CONFIG), P.instrucao);
});

test('a segurança interrompe qualquer fala e passa à frente da fila', () => {
  const fila = [pedido('f1_02_bola')];
  const r = decidirEntrada(pedido('f1_01_intro'), fila, pedido('seg_banda'), CONFIG);
  assert.equal(r.interromperAtual, true);
  assert.deepEqual(r.fila.map((p) => p.id), ['seg_banda', 'f1_02_bola']);
});

test('instrução corta história e dica, mas espera atrás de outra instrução', () => {
  assert.equal(decidirEntrada(pedido('atleta_jardiel'), [], pedido('vest_06_venda'), CONFIG).interromperAtual, true);
  assert.equal(decidirEntrada(pedido('dica_f1_perdido'), [], pedido('f1_06_preparar'), CONFIG).interromperAtual, true);
  const r = decidirEntrada(pedido('f1_01_intro'), [pedido('f1_02_bola')], pedido('f1_03_andar'), CONFIG);
  assert.equal(r.interromperAtual, false);
  assert.deepEqual(r.fila.map((p) => p.id), ['f1_02_bola', 'f1_03_andar']);
});

test('história e dica só começam com o locutor livre e a fila vazia', () => {
  assert.equal(decidirEntrada(null, [], pedido('atleta_cassio'), CONFIG).aceita, true);
  assert.equal(decidirEntrada(pedido('vest_02_boas_vindas'), [], pedido('atleta_cassio'), CONFIG).aceita, false);
  assert.equal(decidirEntrada(null, [pedido('vest_03_controles')], pedido('dica_f1_perdido'), CONFIG).aceita, false);
  assert.equal(decidirEntrada(pedido('atleta_cassio'), [], pedido('dica_f1_perdido'), CONFIG).aceita, false);
});

test('uma dica na fila é descartada quando chega uma instrução', () => {
  const r = decidirEntrada(null, [pedido('dica_f2_perdido')], pedido('f2_03_segunda_bola'), CONFIG);
  assert.deepEqual(r.fila.map((p) => p.id), ['f2_03_segunda_bola']);
});

test('a contagem corta uma instrução comum, mas não outra contagem', () => {
  const cont = (id) => pedido(id, { interrompe: true });
  assert.equal(decidirEntrada(pedido('f2_01_intro'), [], cont('cont_3'), CONFIG).interromperAtual, true);
  assert.equal(decidirEntrada(cont('cont_3'), [], cont('cont_2'), CONFIG).interromperAtual, false);
  const r = decidirEntrada(pedido('f2_01_intro'), [pedido('f2_02_volte')], cont('cont_2'), CONFIG);
  assert.deepEqual(r.fila.map((p) => p.id), ['cont_2', 'f2_02_volte']);
});

test('uma fala vencida sai da fila sem tocar', () => {
  const fila = [pedido('res_gol_1', { expiraEm: 1000 }), pedido('f1_09_segundo_chute')];
  const r = proximaDaFila(fila, 1500);
  assert.equal(r.pedido.id, 'f1_09_segundo_chute');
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

test('a contagem fala três, dois e um ao cruzar 3, 2 e 1 segundo', () => {
  let falados = [];
  const ditas = [];
  for (let restante = 3000; restante > 0; restante -= 20) {
    const r = contagemDoPrazo(restante, falados);
    falados = r.falados;
    if (r.fala) ditas.push(r.fala);
  }
  assert.deepEqual(ditas, ['cont_3', 'cont_2', 'cont_1']);
});

test('se um quadro pula dois limiares, só o último é falado', () => {
  const r = contagemDoPrazo(1500, ['cont_3']);
  assert.equal(r.fala, 'cont_2');
  assert.equal(contagemDoPrazo(900, r.falados).fala, 'cont_1');
  assert.equal(contagemDoPrazo(null, []).fala, null);
  assert.equal(contagemDoPrazo(0, []).fala, null);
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
