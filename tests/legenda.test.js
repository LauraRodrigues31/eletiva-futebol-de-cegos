import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ESTADOS, SEQUENCIA } from '../src/logic/state-machine.js';
import { LINHAS, LEGENDAS, tipoDeLegenda, legendaDoEstado } from '../src/logic/legenda.js';

const FORA_DA_QUADRA = [ESTADOS.VESTIARIO, ESTADOS.RESULTADO, ESTADOS.FIM_TUTORIAL, ESTADOS.FIM_FASE2, ESTADOS.TUNEL];
const QUADRA = SEQUENCIA.filter((e) => !FORA_DA_QUADRA.includes(e));

test('vestiário mostra andar, olhar e pegar a venda, sem os botões do chute', () => {
  const texto = legendaDoEstado(ESTADOS.VESTIARIO);
  for (const linha of [LINHAS.andar, LINHAS.olhar, LINHAS.pegarVenda]) assert.ok(texto.includes(linha));
  assert.ok(!texto.includes(LINHAS.chutar));
});

test('na quadra, o botão de chutar está sempre na legenda, e nada de espiar ou recolocar a bola', () => {
  for (const estado of QUADRA) {
    assert.equal(tipoDeLegenda(estado), 'quadra', estado);
    assert.ok(legendaDoEstado(estado).includes(LINHAS.chutar), estado);
    assert.doesNotMatch(legendaDoEstado(estado), /[Ee]spiar|[Rr]ecolocar/, estado);
  }
});

test('a legenda da quadra é a mesma em todo estado, então não entrega onde está a bola', () => {
  for (const estado of QUADRA) assert.equal(legendaDoEstado(estado), LEGENDAS.quadra, estado);
});

test('no fim do tutorial, a legenda mostra só olhar, continuar e reiniciar', () => {
  const texto = legendaDoEstado(ESTADOS.FIM_TUTORIAL);
  assert.equal(tipoDeLegenda(ESTADOS.FIM_TUTORIAL), 'fimTutorial');
  assert.ok(texto.includes(LINHAS.olhar));
  assert.ok(texto.includes(LINHAS.continuar));
  assert.ok(texto.includes(LINHAS.reiniciar));
  assert.ok(!texto.includes(LINHAS.chutar));
});

test('no fim da fase 2, a legenda mostra só olhar e continuar', () => {
  const texto = legendaDoEstado(ESTADOS.FIM_FASE2);
  assert.equal(tipoDeLegenda(ESTADOS.FIM_FASE2), 'fimFase2');
  assert.ok(texto.includes(LINHAS.olhar));
  assert.ok(texto.includes(LINHAS.continuar));
  assert.ok(!texto.includes(LINHAS.reiniciar));
  assert.ok(!texto.includes(LINHAS.chutar));
});

test('resultado e estado desconhecido ficam sem legenda', () => {
  assert.equal(legendaDoEstado(ESTADOS.RESULTADO), '');
  assert.equal(legendaDoEstado('inexistente'), '');
  assert.equal(tipoDeLegenda(undefined), null);
});

test('cada linha diz só como fazer: "Ação: Quest / computador"', () => {
  for (const [nome, linha] of Object.entries(LINHAS)) {
    assert.match(linha, /^[^:]+: [^/]+ \/ .+$/, nome);
  }
  for (const texto of Object.values(LEGENDAS)) {
    assert.ok(texto.startsWith('Controles (Quest / computador)\n'));
  }
});

test('no túnel do tempo, a legenda mostra só olhar e seguir, sem os botões do chute', () => {
  const texto = legendaDoEstado(ESTADOS.TUNEL);
  assert.equal(tipoDeLegenda(ESTADOS.TUNEL), 'tunel');
  assert.ok(texto.includes(LINHAS.olhar));
  assert.ok(texto.includes(LINHAS.seguirTunel));
  assert.ok(!texto.includes(LINHAS.chutar));
});
