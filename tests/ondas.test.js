import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { ondasDaFase, bolaChutada, arcosNoTempo, forcaDaTentativa, alfaDaOnda, alfaDoAnel, aneisDoPulso, duracaoDoPulso, suave } from '../src/logic/ondas.js';

const O = CONFIG.ondas;
const perto = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

test('há um item por arco configurado', () => {
  assert.equal(arcosNoTempo(0, O).length, O.arcos);
  assert.equal(arcosNoTempo(0, { ...O, arcos: 5 }).length, 5);
});

test('o raio fica sempre entre o inicial e o final', () => {
  for (let t = 0; t < O.periodo * 3; t += 37) {
    for (const { raio } of arcosNoTempo(t, O)) {
      assert.ok(raio >= O.raioInicial - 1e-9 && raio < O.raioFinal + 1e-9, `t=${t} raio=${raio}`);
    }
  }
});

test('em t = 0 o primeiro arco nasce no raio inicial, apagado', () => {
  const [primeiro] = arcosNoTempo(0, O);
  assert.ok(perto(primeiro.raio, O.raioInicial));
  assert.ok(perto(primeiro.opacidade, 0));
});

test('o desenho se repete a cada período (loop)', () => {
  for (const t of [0, 123, 800, 1599]) {
    const a = arcosNoTempo(t, O);
    const b = arcosNoTempo(t + O.periodo * 4, O);
    a.forEach((arco, i) => {
      assert.ok(perto(arco.raio, b[i].raio, 1e-6));
      assert.ok(perto(arco.opacidade, b[i].opacidade, 1e-6));
    });
  }
});

test('os arcos ficam igualmente espaçados no ciclo', () => {
  const fases = arcosNoTempo(0, O).map((a) => a.fase);
  for (let i = 1; i < fases.length; i++) assert.ok(perto(fases[i] - fases[i - 1], 1 / O.arcos));
});

test('a onda desacelera ao se afastar: os arcos de fora ficam mais juntos', () => {
  const raios = arcosNoTempo(0, O).map((a) => a.raio);
  for (let i = 1; i < raios.length; i++) assert.ok(raios[i] > raios[i - 1]);
  for (let i = 2; i < raios.length; i++) assert.ok(raios[i] - raios[i - 1] < raios[i - 1] - raios[i - 2]);
});

test('suave vai de 0 a 1 sem quinas e fica presa nas pontas', () => {
  assert.equal(suave(-1), 0);
  assert.equal(suave(0), 0);
  assert.equal(suave(0.5), 0.5);
  assert.equal(suave(1), 1);
  assert.equal(suave(2), 1);
  assert.ok(suave(0.01) < 0.01, 'começa devagar');
  assert.ok(suave(0.99) > 0.99, 'termina devagar');
});

test('o arco acende no começo e apaga no fim do ciclo', () => {
  const um = { ...O, arcos: 1 };
  const opacidade = (fase) => arcosNoTempo(fase * O.periodo, um)[0].opacidade;
  assert.ok(perto(opacidade(0), 0));
  assert.ok(opacidade(O.entrada) > 0.8);
  assert.ok(opacidade(0.999) < 0.01);
  assert.ok(opacidade(O.entrada / 2) < opacidade(O.entrada));
});

test('por padrão só o tutorial tem ondas', () => {
  assert.deepEqual(ondasDaFase('tutorial', CONFIG), { ativa: true, opacidade: O.fases.tutorial.opacidade });
  assert.equal(ondasDaFase('fase2', CONFIG).ativa, false);
  assert.equal(ondasDaFase('fase3', CONFIG).ativa, false);
  assert.deepEqual(ondasDaFase('vestiario', CONFIG), { ativa: false, opacidade: 0 });
  assert.deepEqual(ondasDaFase('inexistente', CONFIG), { ativa: false, opacidade: 0 });
});

test('cada fase define se tem ondas e a opacidade, limitada entre 0 e 1', () => {
  const config = {
    ondas: {
      fases: {
        fase2: { ativa: true, opacidade: 0.3 },
        fase3: { ativa: true, opacidade: 4 },
        tutorial: { ativa: true, opacidade: -1 },
      },
    },
  };
  assert.deepEqual(ondasDaFase('fase2', config), { ativa: true, opacidade: 0.3 });
  assert.equal(ondasDaFase('fase3', config).opacidade, 1);
  assert.equal(ondasDaFase('tutorial', config).opacidade, 0);
  assert.equal(ondasDaFase('fase2', {}).ativa, false);
});

test('no treino, com um chute só, as ondas ficam com força total', () => {
  const base = O.fases.tutorial.opacidade;
  assert.deepEqual(O.fases.tutorial.porTentativa, [1]);
  assert.ok(perto(ondasDaFase('tutorial', CONFIG, 1).opacidade, base));
  assert.ok(perto(ondasDaFase('tutorial', CONFIG).opacidade, base), 'sem tentativa vale a primeira');
});

test('com várias tentativas no config, as ondas perdem força a cada uma', () => {
  const tutorial = { ...O.fases.tutorial, porTentativa: [1, 0.5, 0.2] };
  const config = { ...CONFIG, ondas: { ...O, fases: { ...O.fases, tutorial } } };
  const base = tutorial.opacidade;
  assert.ok(perto(ondasDaFase('tutorial', config, 2).opacidade, base * 0.5));
  assert.ok(perto(ondasDaFase('tutorial', config, 3).opacidade, base * 0.2));
});

test('força da tentativa: além da lista vale o último valor; sem lista, 1', () => {
  assert.equal(forcaDaTentativa([1, 0.5, 0.2], 1), 1);
  assert.equal(forcaDaTentativa([1, 0.5, 0.2], 3), 0.2);
  assert.equal(forcaDaTentativa([1, 0.5, 0.2], 7), 0.2);
  assert.equal(forcaDaTentativa([1, 0.5, 0.2], 0), 1);
  assert.equal(forcaDaTentativa(undefined, 2), 1);
  assert.equal(forcaDaTentativa([], 2), 1);
});

test('a força por tentativa continua limitada entre 0 e 1', () => {
  const config = { ondas: { fases: { fase2: { ativa: true, opacidade: 0.8, porTentativa: [2, -1] } } } };
  assert.equal(ondasDaFase('fase2', config, 1).opacidade, 1);
  assert.equal(ondasDaFase('fase2', config, 2).opacidade, 0);
  assert.equal(ondasDaFase('fase3', config, 2).ativa, false);
});

test('o traço da onda é forte no miolo e some para dentro e para fora', () => {
  const miolo = 1 - O.espessura;
  assert.ok(perto(alfaDaOnda(miolo, 0, O), 1));
  assert.ok(alfaDaOnda(miolo - O.espessura / 2, 0, O) < 0.5);
  assert.ok(alfaDaOnda(miolo + O.espessura / 2, 0, O) < 0.5);
  assert.ok(alfaDaOnda(1, 0, O) < 0.01, 'na borda do quadro já sumiu');
  assert.equal(alfaDaOnda(0, 0, O), 0);
  assert.equal(alfaDaOnda(0.9, 0.9, O), 0, 'fora do círculo');
});

test('as pontas dos arcos se apagam antes da abertura total', () => {
  const miolo = 1 - O.espessura;
  const em = (graus) => {
    const r = (graus * Math.PI) / 180;
    return alfaDaOnda(miolo * Math.cos(r), miolo * Math.sin(r), O);
  };
  const meia = O.abertura / 2;
  assert.ok(perto(em(meia * 0.2), 1));
  assert.ok(em(meia * 0.7) < em(meia * 0.4));
  assert.equal(em(meia), 0);
  assert.equal(em(90), 0, 'em cima da bola não há onda');
});

test('a onda é igual dos dois lados da bola e em cima e embaixo do eixo', () => {
  const pontos = [[0.85, 0.2], [0.7, -0.3], [0.88, 0.05]];
  for (const [x, y] of pontos) {
    const a = alfaDaOnda(x, y, O);
    assert.ok(perto(a, alfaDaOnda(-x, y, O)));
    assert.ok(perto(a, alfaDaOnda(x, -y, O)));
  }
});

test('o anel do pulso é um círculo fechado: igual em todas as direções', () => {
  const e = CONFIG.ondas.anel.espessura;
  const r = 1 - e;
  const direita = alfaDoAnel(r, 0, e);
  assert.ok(direita > 0.9);
  for (let a = 0; a < 360; a += 15) {
    const rad = (a * Math.PI) / 180;
    assert.ok(perto(alfaDoAnel(r * Math.cos(rad), r * Math.sin(rad), e), direita, 1e-9), `ângulo ${a}`);
  }
  assert.equal(alfaDoAnel(0, 0, e), 0);
  assert.equal(alfaDoAnel(1.1, 0, e), 0);
  assert.ok(alfaDoAnel(0.3, 0, e) < 0.01, 'o miolo é vazio');
});

test('o pulso acontece uma vez só: anéis em sequência, que crescem e somem', () => {
  const P = { ...CONFIG.ondas.anel, ...CONFIG.cobranca.pulso };
  const fim = duracaoDoPulso(P);
  assert.equal(fim, P.duracaoMs + (P.aneis - 1) * P.atrasoMs);
  assert.equal(aneisDoPulso(0, P).length, P.aneis);
  const [primeiro, segundo] = aneisDoPulso(0, P);
  assert.ok(perto(primeiro.raio, P.raioInicial) && perto(primeiro.opacidade, 0));
  assert.equal(segundo, null, 'o segundo anel ainda não nasceu');
  const meio = aneisDoPulso(P.duracaoMs / 2, P)[0];
  assert.ok(meio.raio > P.raioInicial && meio.raio < P.raioFinal && meio.opacidade > 0);
  assert.ok(aneisDoPulso(fim, P).every((a) => a === null), 'depois do fim não sobra nada');
  assert.ok(aneisDoPulso(fim * 3, P).every((a) => a === null), 'não repete');
  assert.ok(aneisDoPulso(-10, P).every((a) => a === null));
});

test('as ondas da bola só existem antes do chute', () => {
  assert.equal(bolaChutada('preparando'), false);
  assert.equal(bolaChutada('esperando'), false);
  assert.equal(bolaChutada('rolando'), true);
  assert.equal(bolaChutada('decidida'), true);
  assert.equal(bolaChutada('parada'), true);
  assert.equal(bolaChutada(undefined), false, 'ondas que não são da bola não mudam');
});
