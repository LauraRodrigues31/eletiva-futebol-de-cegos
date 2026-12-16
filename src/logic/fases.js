import { ESTADOS } from './state-machine.js';
import { limitesAreaVirtual } from './area.js';

const MODOS = Object.freeze({
  [ESTADOS.TUTORIAL]: 'fixa',
  [ESTADOS.FASE2]: 'passeio',
  [ESTADOS.FASE3]: 'penalti',
});

export function modoDaBola(fase) {
  return MODOS[fase] ?? null;
}

export function avisaQuandoPerto(modo) {
  return modo !== 'penalti';
}

export function areaDeSorteio(config) {
  const l = limitesAreaVirtual(config);
  const m = config.bola.sorteio.margemBorda * config.escala;
  return { minX: l.minX + m, maxX: l.maxX - m, minZ: l.minZ + m, maxZ: l.maxZ - m };
}

const distancia = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function sortearPosicaoBola(config, longeDe, rng) {
  const a = areaDeSorteio(config);
  const minima = config.bola.sorteio.distanciaMinima * config.escala;
  for (let i = 0; i < config.bola.sorteio.tentativas; i++) {
    const p = { x: a.minX + rng() * (a.maxX - a.minX), z: a.minZ + rng() * (a.maxZ - a.minZ) };
    if (distancia(p, longeDe) >= minima) return p;
  }
  const cantos = [
    { x: a.minX, z: a.minZ },
    { x: a.maxX, z: a.minZ },
    { x: a.minX, z: a.maxZ },
    { x: a.maxX, z: a.maxZ },
  ];
  return cantos.reduce((melhor, c) => (distancia(c, longeDe) > distancia(melhor, longeDe) ? c : melhor));
}

export function passoPasseio(pos, alvo, dt, config, velocidade = config.bola.velocidadePasseio) {
  const passo = velocidade * dt;
  const falta = distancia(pos, alvo);
  if (falta <= passo) return { pos: { x: alvo.x, z: alvo.z }, chegou: true };
  return {
    pos: { x: pos.x + ((alvo.x - pos.x) / falta) * passo, z: pos.z + ((alvo.z - pos.z) / falta) * passo },
    chegou: false,
  };
}

export function prazoDoChute(fase, config) {
  return config.chute.prazoMs?.[fase] ?? null;
}

export function prazoDesdeDe(fase, config) {
  return config.chute.prazoDesde?.[fase] ?? 'preparo';
}

export function contarPrazo(restante, dtMs) {
  if (restante === null) return { restante: null, esgotou: false };
  const novo = Math.max(0, restante - dtMs);
  return { restante: novo, esgotou: novo === 0 };
}
