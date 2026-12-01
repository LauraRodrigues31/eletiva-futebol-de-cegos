import { posicaoGol } from './area.js';

const arredondar = (n, casas = 1) => Math.round(n * 10 ** casas) / 10 ** casas;

export function distanciaAndada(path, config) {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1].head;
    const b = path[i].head;
    total += Math.hypot(b.x - a.x, b.z - a.z);
  }
  return arredondar(total / config.escala, 2);
}

export function erroDeMira(kick, config) {
  if (!kick?.direction || !kick?.position) return null;
  const gol = posicaoGol(config);
  const paraGol = { x: gol.x - kick.position.x, z: gol.z - kick.position.z };
  const a = Math.atan2(kick.direction.x, -kick.direction.z);
  const b = Math.atan2(paraGol.x, -paraGol.z);
  let diferenca = Math.abs(a - b) * (180 / Math.PI);
  if (diferenca > 180) diferenca = 360 - diferenca;
  return arredondar(diferenca);
}

function parte(maximo, valor, limite) {
  if (valor === null || valor === undefined) return 0;
  return Math.round(maximo * Math.max(0, 1 - valor / limite));
}

export function pontosDaTentativa(metricas, fase, config) {
  const p = config.pontuacao;
  if (!p.fases.includes(fase)) return 0;
  return (
    (metricas.goal ? p.gol : 0) +
    parte(p.tempo.maximo, metricas.timeToBallMs, p.tempo.limiteMs) +
    parte(p.mira.maximo, metricas.aimErrorDeg, p.mira.limiteGraus)
  );
}

export function metricasDaTentativa(registro, config) {
  const metricas = {
    timeToBallMs: registro.timeToBallMs,
    aimErrorDeg: erroDeMira(registro.kick, config),
    distanceWalkedM: distanciaAndada(registro.path ?? [], config),
    goal: registro.result === 'goal',
  };
  return { ...metricas, points: pontosDaTentativa(metricas, registro.phase, config) };
}

const media = (valores) => {
  const v = valores.filter((x) => x !== null && x !== undefined);
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
};

export function fichaTecnica(registros, config) {
  const attempts = registros.map((r) => ({
    phase: r.phase,
    attempt: r.attempt,
    result: r.result,
    reason: r.reason,
    ...(r.metrics ?? metricasDaTentativa(r, config)),
  }));
  const valendo = attempts.filter((a) => config.pontuacao.fases.includes(a.phase));
  return {
    attempts,
    total: {
      points: valendo.reduce((soma, a) => soma + a.points, 0),
      maxPoints: valendo.length * (config.pontuacao.gol + config.pontuacao.tempo.maximo + config.pontuacao.mira.maximo),
      goals: valendo.filter((a) => a.goal).length,
      attempts: valendo.length,
      avgTimeToBallMs: media(valendo.map((a) => a.timeToBallMs)),
      avgAimErrorDeg: media(valendo.map((a) => a.aimErrorDeg)),
      distanceWalkedM: Math.round(valendo.reduce((soma, a) => soma + a.distanceWalkedM, 0) * 100) / 100,
    },
  };
}
