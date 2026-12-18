import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { CONFIG } from '../src/config.js';
import { todosOsArquivos } from '../src/logic/falas.js';

const { pastas } = CONFIG.falas;
const esperados = todosOsArquivos(CONFIG);
const daPasta = (pasta) =>
  esperados
    .filter((a) => a.startsWith(pasta))
    .map((a) => a.slice(pasta.length))
    .sort();
const naPasta = (pasta) => readdirSync(new URL(`../${pasta}`, import.meta.url)).filter((n) => n.endsWith('.mp3')).sort();

test('a lista de falas tem 53 arquivos do técnico e 9 do narrador', () => {
  assert.equal(daPasta(pastas.tecnico).length, 53);
  assert.equal(daPasta(pastas.narrador).length, 9);
  assert.equal(esperados.length, 62);
});

test('todos os arquivos do técnico existem, com os nomes exatos, e nenhum sobra', () => {
  assert.deepEqual(naPasta(pastas.tecnico), daPasta(pastas.tecnico));
});

test('todos os arquivos do narrador existem, com os nomes exatos, e nenhum sobra', () => {
  assert.deepEqual(naPasta(pastas.narrador), daPasta(pastas.narrador));
});
