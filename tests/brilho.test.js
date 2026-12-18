import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import {
  brilhoDaFase,
  comprimentoContorno,
  pontoNoContorno,
  frenteNoTempo,
  alfaNoContorno,
  alfaDoPulso,
  PONTA,
  ONDA_DO_PULSO,
} from '../src/logic/brilho.js';

const B = CONFIG.brilhoTraves;
const GOL = CONFIG.gol;
const TOTAL = comprimentoContorno(GOL);
const perto = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const igualPonto = (p, x, y) => assert.ok(perto(p.x, x) && perto(p.y, y), `(${p.x}, ${p.y}) ≠ (${x}, ${y})`);

test('o contorno tem as duas traves e o travessão', () => {
  assert.ok(perto(TOTAL, 2 * GOL.altura + GOL.largura));
});

test('o caminho sobe a trave esquerda, atravessa o travessão e desce a direita', () => {
  const meia = GOL.largura / 2;
  const { altura, largura } = GOL;
  igualPonto(pontoNoContorno(0, GOL), -meia, 0);
  igualPonto(pontoNoContorno(altura / 2, GOL), -meia, altura / 2);
  igualPonto(pontoNoContorno(altura, GOL), -meia, altura);
  igualPonto(pontoNoContorno(altura + largura / 2, GOL), 0, altura);
  igualPonto(pontoNoContorno(altura + largura, GOL), meia, altura);
  igualPonto(pontoNoContorno(TOTAL, GOL), meia, 0);
});

test('distâncias fora do contorno ficam presas nas pontas', () => {
  igualPonto(pontoNoContorno(-5, GOL), -GOL.largura / 2, 0);
  igualPonto(pontoNoContorno(999, GOL), GOL.largura / 2, 0);
});

test('fora da passagem não há cometa até o próximo ciclo', () => {
  for (const t of [B.duracao, (B.duracao + B.intervalo) / 2, B.intervalo - 1]) {
    assert.equal(frenteNoTempo(t, B, GOL), null, `t=${t}`);
  }
});

test('a passagem recomeça a cada intervalo', () => {
  for (const t of [50, 300, 600]) {
    assert.ok(perto(frenteNoTempo(t, B, GOL), frenteNoTempo(t + B.intervalo * 3, B, GOL), 1e-9));
  }
});

test('a frente anda sempre para a frente, entrando antes da base esquerda e saindo depois da direita', () => {
  const ponta = B.comprimento * PONTA;
  assert.ok(perto(frenteNoTempo(0, B, GOL), -ponta));
  let anterior = -Infinity;
  for (let t = 0; t < B.duracao; t += 25) {
    const frente = frenteNoTempo(t, B, GOL);
    assert.ok(frente > anterior);
    anterior = frente;
  }
  assert.ok(perto(frenteNoTempo(B.duracao - 1e-6, B, GOL), TOTAL + B.comprimento, 1e-4));
});

test('o cometa é forte na frente e a cauda se apaga aos poucos', () => {
  const frente = TOTAL / 2;
  assert.ok(perto(alfaNoContorno(frente, frente, B.comprimento), 1));
  const cauda = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => alfaNoContorno(frente - f * B.comprimento, frente, B.comprimento));
  for (let i = 1; i < cauda.length; i++) assert.ok(cauda[i] < cauda[i - 1]);
  assert.equal(alfaNoContorno(frente - B.comprimento - 0.01, frente, B.comprimento), 0);
});

test('à frente do cometa, uma ponta curta acende suave', () => {
  const frente = TOTAL / 2;
  const ponta = B.comprimento * PONTA;
  assert.ok(alfaNoContorno(frente + ponta / 2, frente, B.comprimento) > 0);
  assert.ok(alfaNoContorno(frente + ponta / 2, frente, B.comprimento) < 1);
  assert.equal(alfaNoContorno(frente + ponta + 0.01, frente, B.comprimento), 0);
  assert.equal(alfaNoContorno(frente, null, B.comprimento), 0);
});

test('no gol inteiro, a onda de brilho corre pelo contorno e nunca apaga', () => {
  const { periodo, comprimento, minimo } = ONDA_DO_PULSO;
  for (let d = 0; d <= TOTAL; d += 0.25) {
    for (const t of [0, 300, 700, 1100]) {
      const a = alfaDoPulso(d, t);
      assert.ok(a >= minimo - 1e-9 && a <= 1 + 1e-9);
    }
  }
  const atraso = (comprimento / 4 / comprimento) * periodo;
  assert.ok(perto(alfaDoPulso(1, 0), alfaDoPulso(1 + comprimento / 4, atraso), 1e-9), 'o mesmo brilho anda pelo contorno');
  assert.ok(perto(alfaDoPulso(1, 0), alfaDoPulso(1, periodo), 1e-9));
});

test('por padrão só o tutorial tem brilho, e cada fase define a opacidade', () => {
  assert.deepEqual(brilhoDaFase('tutorial', CONFIG), { ativa: true, opacidade: B.fases.tutorial.opacidade });
  assert.equal(brilhoDaFase('fase2', CONFIG).ativa, false);
  assert.equal(brilhoDaFase('resultado', CONFIG).ativa, false);
  const config = { brilhoTraves: { fases: { fase3: { ativa: true, opacidade: 0.4 } } } };
  assert.deepEqual(brilhoDaFase('fase3', config), { ativa: true, opacidade: 0.4 });
});

test('no treino, com um chute só, o brilho fica com força total', () => {
  const base = B.fases.tutorial.opacidade;
  assert.deepEqual(B.fases.tutorial.porTentativa, [1]);
  assert.ok(perto(brilhoDaFase('tutorial', CONFIG, 1).opacidade, base));
});

test('com várias tentativas no config, o brilho perde força a cada uma', () => {
  const tutorial = { ...B.fases.tutorial, porTentativa: [1, 0.5, 0.2] };
  const config = { ...CONFIG, brilhoTraves: { ...B, fases: { ...B.fases, tutorial } } };
  assert.ok(brilhoDaFase('tutorial', config, 2).opacidade < brilhoDaFase('tutorial', config, 1).opacidade);
  assert.ok(brilhoDaFase('tutorial', config, 3).opacidade < brilhoDaFase('tutorial', config, 2).opacidade);
});
