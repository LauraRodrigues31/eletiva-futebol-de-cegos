import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ESTADOS,
  SEQUENCIA,
  estadoInicial,
  estadoValido,
  podeIr,
  transicionar,
  destinoPorEvento,
  proximoNaSequencia,
  entrarEm,
  detalheStateChange,
  avancarTentativa,
} from '../src/logic/state-machine.js';

test('começa no vestiário, sem tentativa', () => {
  assert.deepEqual(estadoInicial(), { estado: 'vestiario', tentativa: 0 });
});

test('todas as transições da sequência são válidas, inclusive o reinício', () => {
  for (let i = 0; i < SEQUENCIA.length; i++) {
    const de = SEQUENCIA[i];
    const para = SEQUENCIA[(i + 1) % SEQUENCIA.length];
    assert.equal(podeIr(de, para), true, `${de} → ${para}`);
  }
});

test('transições fora da sequência são rejeitadas sem mudar nada', () => {
  const dados = estadoInicial();
  const r = transicionar(dados, ESTADOS.FASE2);
  assert.equal(r.ok, false);
  assert.equal(r.dados, dados);
  assert.equal(podeIr(ESTADOS.TUTORIAL, ESTADOS.VESTIARIO), false);
  assert.equal(podeIr(ESTADOS.FASE3, ESTADOS.FASE2), false, 'não volta de fase');
  assert.equal(podeIr(ESTADOS.TUTORIAL, ESTADOS.TUTORIAL), false, 'não repete o mesmo estado');
  assert.equal(podeIr('inexistente', ESTADOS.TUTORIAL), false);
});

test('fases jogáveis começam na tentativa 1; os outros estados, em 0', () => {
  assert.equal(entrarEm(ESTADOS.TUTORIAL).tentativa, 1);
  assert.equal(entrarEm(ESTADOS.FASE2).tentativa, 1);
  assert.equal(entrarEm(ESTADOS.FASE3).tentativa, 1);
  assert.equal(entrarEm(ESTADOS.FIM_TUTORIAL).tentativa, 0);
  assert.equal(entrarEm(ESTADOS.RESULTADO).tentativa, 0);
  assert.equal(entrarEm(ESTADOS.TUNEL).tentativa, 0);
});

test('percorrer o jogo inteiro e reiniciar', () => {
  let dados = estadoInicial();
  for (const proximo of [...SEQUENCIA.slice(1), ESTADOS.VESTIARIO]) {
    const r = transicionar(dados, proximo);
    assert.equal(r.ok, true, `${dados.estado} → ${proximo}`);
    dados = r.dados;
  }
  assert.deepEqual(dados, estadoInicial());
});

test('eventos só provocam transição no estado certo', () => {
  assert.equal(destinoPorEvento(ESTADOS.VESTIARIO, 'blindfold-on'), ESTADOS.TUTORIAL);
  assert.equal(destinoPorEvento(ESTADOS.FASE2, 'blindfold-on'), null);
  assert.equal(destinoPorEvento(ESTADOS.ENTRADA_CAMPO, 'field-entered'), ESTADOS.TUTORIAL);
  assert.equal(destinoPorEvento(ESTADOS.FIM_TUTORIAL, 'continue'), ESTADOS.FASE2);
  assert.equal(destinoPorEvento(ESTADOS.RESULTADO, 'continue'), ESTADOS.TUNEL);
  assert.equal(destinoPorEvento(ESTADOS.TUNEL, 'tunnel-exit'), ESTADOS.VESTIARIO);
  assert.equal(destinoPorEvento(ESTADOS.TUNEL, 'continue'), null, 'um Enter perdido não pula o túnel');
  assert.equal(destinoPorEvento(ESTADOS.RESULTADO, 'tunnel-exit'), null);
  assert.equal(destinoPorEvento(ESTADOS.TUTORIAL, 'continue'), null);
  assert.equal(destinoPorEvento(ESTADOS.TUTORIAL, 'evento-desconhecido'), null);
});

test('restart no fim do tutorial volta ao tutorial, na tentativa 1', () => {
  assert.equal(destinoPorEvento(ESTADOS.FIM_TUTORIAL, 'restart'), ESTADOS.TUTORIAL);
  const r = transicionar({ estado: ESTADOS.FIM_TUTORIAL, tentativa: 0 }, ESTADOS.TUTORIAL);
  assert.equal(r.ok, true);
  assert.deepEqual(r.dados, { estado: ESTADOS.TUTORIAL, tentativa: 1 });
});

test('restart não faz nada fora do fim do tutorial', () => {
  for (const estado of [...SEQUENCIA.filter((e) => e !== ESTADOS.FIM_TUTORIAL), ESTADOS.ENTRADA_CAMPO]) {
    assert.equal(destinoPorEvento(estado, 'restart'), null, estado);
  }
});

test('a apresentação dos sons fica fora do fluxo: da venda vai direto para o treino', () => {
  assert.equal(SEQUENCIA.includes(ESTADOS.ENTRADA_CAMPO), false);
  assert.equal(proximoNaSequencia(ESTADOS.VESTIARIO), ESTADOS.TUTORIAL);
  assert.equal(podeIr(ESTADOS.VESTIARIO, ESTADOS.ENTRADA_CAMPO), false);
});

test('a entrada em campo continua no código e ainda abre pela URL de debug', () => {
  assert.equal(estadoValido(ESTADOS.ENTRADA_CAMPO), true);
  assert.equal(destinoPorEvento(ESTADOS.ENTRADA_CAMPO, 'field-entered'), ESTADOS.TUTORIAL);
});

test('o debug continua indo do fim do tutorial para a fase 2', () => {
  assert.equal(proximoNaSequencia(ESTADOS.FIM_TUTORIAL), ESTADOS.FASE2);
});

test('próximo na sequência dá a volta e rejeita estado inválido', () => {
  assert.equal(proximoNaSequencia(ESTADOS.RESULTADO), ESTADOS.TUNEL);
  assert.equal(proximoNaSequencia(ESTADOS.TUNEL), ESTADOS.VESTIARIO);
  assert.equal(proximoNaSequencia('xyz'), null);
});

test('detail do state-change na primeira emissão: from null', () => {
  assert.deepEqual(detalheStateChange(null, estadoInicial()), {
    from: null,
    to: 'vestiario',
    phase: 'vestiario',
    attempt: 0,
  });
});

test('detail do state-change ao entrar numa fase jogável', () => {
  const r = transicionar({ estado: ESTADOS.VESTIARIO, tentativa: 0 }, ESTADOS.TUTORIAL);
  assert.deepEqual(detalheStateChange(ESTADOS.VESTIARIO, r.dados), {
    from: 'vestiario',
    to: 'tutorial',
    phase: 'tutorial',
    attempt: 1,
  });
});

test('detail do state-change: phase sempre igual a to', () => {
  for (const estado of SEQUENCIA) {
    const d = detalheStateChange('x', entrarEm(estado));
    assert.equal(d.phase, d.to);
  }
});

test('estadoValido', () => {
  assert.equal(estadoValido('fase2'), true);
  assert.equal(estadoValido('fase4'), false);
});

test('phase-end leva cada fase jogável para a próxima etapa', () => {
  assert.equal(destinoPorEvento(ESTADOS.TUTORIAL, 'phase-end'), ESTADOS.FIM_TUTORIAL);
  assert.equal(destinoPorEvento(ESTADOS.FASE2, 'phase-end'), ESTADOS.FIM_FASE2);
  assert.equal(destinoPorEvento(ESTADOS.FASE3, 'phase-end'), ESTADOS.RESULTADO);
});

test('entre a fase 2 e a 3 há uma confirmação: só o continue leva ao pênalti', () => {
  assert.equal(podeIr(ESTADOS.FASE2, ESTADOS.FASE3), false);
  assert.equal(destinoPorEvento(ESTADOS.FIM_FASE2, 'continue'), ESTADOS.FASE3);
  assert.equal(destinoPorEvento(ESTADOS.FIM_FASE2, 'restart'), null);
  assert.equal(entrarEm(ESTADOS.FIM_FASE2).tentativa, 0);
  assert.equal(proximoNaSequencia(ESTADOS.FASE2), ESTADOS.FIM_FASE2);
  assert.equal(proximoNaSequencia(ESTADOS.FIM_FASE2), ESTADOS.FASE3);
});

test('phase-end não vale fora das fases jogáveis', () => {
  for (const estado of [ESTADOS.VESTIARIO, ESTADOS.ENTRADA_CAMPO, ESTADOS.FIM_TUTORIAL, ESTADOS.FIM_FASE2, ESTADOS.RESULTADO, ESTADOS.TUNEL]) {
    assert.equal(destinoPorEvento(estado, 'phase-end'), null, estado);
  }
});

const SO_TREINO = { fase2: false, fase3: false };
const ATE_FASE2 = { fase2: true, fase3: false };
const COMPLETO = { fase2: true, fase3: true };

test('só treino: o fim do treino vai direto ao resultado, sem fase 2 nem fase 3', () => {
  assert.equal(destinoPorEvento(ESTADOS.TUTORIAL, 'phase-end', SO_TREINO), ESTADOS.RESULTADO);
  assert.equal(podeIr(ESTADOS.TUTORIAL, ESTADOS.RESULTADO), true);
  assert.equal(proximoNaSequencia(ESTADOS.TUTORIAL, SO_TREINO), ESTADOS.RESULTADO);
  assert.equal(proximoNaSequencia(ESTADOS.RESULTADO, SO_TREINO), ESTADOS.TUNEL);
});

test('até a fase 2: treino, fase 2 e resultado, sem a confirmação nem a fase 3', () => {
  assert.equal(destinoPorEvento(ESTADOS.TUTORIAL, 'phase-end', ATE_FASE2), ESTADOS.FIM_TUTORIAL);
  assert.equal(destinoPorEvento(ESTADOS.FIM_TUTORIAL, 'continue', ATE_FASE2), ESTADOS.FASE2);
  assert.equal(destinoPorEvento(ESTADOS.FASE2, 'phase-end', ATE_FASE2), ESTADOS.RESULTADO);
  assert.equal(podeIr(ESTADOS.FASE2, ESTADOS.RESULTADO), true);
  assert.equal(proximoNaSequencia(ESTADOS.FASE2, ATE_FASE2), ESTADOS.RESULTADO);
  let dados = estadoInicial();
  const caminho = [ESTADOS.TUTORIAL, ESTADOS.FIM_TUTORIAL, ESTADOS.FASE2, ESTADOS.RESULTADO, ESTADOS.TUNEL, ESTADOS.VESTIARIO];
  for (const proximo of caminho) {
    const r = transicionar(dados, proximo);
    assert.equal(r.ok, true, `${dados.estado} → ${proximo}`);
    dados = r.dados;
  }
});

test('fluxo completo ou sem fluxo: nada é desviado', () => {
  for (const fluxo of [COMPLETO, null, undefined]) {
    assert.equal(destinoPorEvento(ESTADOS.TUTORIAL, 'phase-end', fluxo), ESTADOS.FIM_TUTORIAL);
    assert.equal(destinoPorEvento(ESTADOS.FASE2, 'phase-end', fluxo), ESTADOS.FIM_FASE2);
    assert.equal(proximoNaSequencia(ESTADOS.TUTORIAL, fluxo), ESTADOS.FIM_TUTORIAL);
    assert.equal(proximoNaSequencia(ESTADOS.FASE2, fluxo), ESTADOS.FIM_FASE2);
  }
});

test('o fluxo só desvia o phase-end: os outros eventos seguem a tabela normal', () => {
  assert.equal(destinoPorEvento(ESTADOS.VESTIARIO, 'blindfold-on', SO_TREINO), ESTADOS.TUTORIAL);
  assert.equal(destinoPorEvento(ESTADOS.RESULTADO, 'continue', SO_TREINO), ESTADOS.TUNEL);
  assert.equal(destinoPorEvento(ESTADOS.TUNEL, 'tunnel-exit', SO_TREINO), ESTADOS.VESTIARIO);
  assert.equal(destinoPorEvento(ESTADOS.FIM_TUTORIAL, 'continue', ATE_FASE2), ESTADOS.FASE2);
  assert.equal(destinoPorEvento(ESTADOS.FASE3, 'phase-end', ATE_FASE2), ESTADOS.RESULTADO);
});

test('avancarTentativa soma 1 só em fase jogável e não altera o original', () => {
  const dados = { estado: ESTADOS.TUTORIAL, tentativa: 1 };
  assert.deepEqual(avancarTentativa(dados), { estado: 'tutorial', tentativa: 2 });
  assert.deepEqual(dados, { estado: 'tutorial', tentativa: 1 });
  const fora = { estado: ESTADOS.FIM_TUTORIAL, tentativa: 0 };
  assert.equal(avancarTentativa(fora), fora);
});
