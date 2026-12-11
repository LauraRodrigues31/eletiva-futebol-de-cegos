import { efeitoDaFase, suave } from './ondas.js';

export function brilhoDaFase(estado, config, tentativa = 1) {
  return efeitoDaFase(config.brilhoTraves?.fases, estado, tentativa);
}

export function comprimentoContorno({ largura, altura }) {
  return 2 * altura + largura;
}

export function pontoNoContorno(distancia, { largura, altura }) {
  const total = comprimentoContorno({ largura, altura });
  const d = Math.min(total, Math.max(0, distancia));
  const meia = largura / 2;
  if (d <= altura) return { x: -meia, y: d };
  if (d <= altura + largura) return { x: -meia + (d - altura), y: altura };
  return { x: meia, y: altura - (d - altura - largura) };
}

export const PONTA = 0.15;

export function frenteNoTempo(tempoMs, { intervalo, duracao, comprimento }, gol) {
  const ciclo = ((tempoMs % intervalo) + intervalo) % intervalo;
  if (ciclo >= duracao) return null;
  const ponta = comprimento * PONTA;
  const percurso = ponta + comprimentoContorno(gol) + comprimento;
  return -ponta + (ciclo / duracao) * percurso;
}

export function alfaNoContorno(d, frente, comprimento) {
  if (frente === null) return 0;
  const atras = frente - d;
  const ponta = comprimento * PONTA;
  if (atras < -ponta || atras > comprimento) return 0;
  if (atras < 0) return suave(1 + atras / ponta);
  return 1 - suave(atras / comprimento);
}

export const ONDA_DO_PULSO = Object.freeze({ periodo: 1400, comprimento: 3, minimo: 0.45 });

export function alfaDoPulso(d, tempoMs, { periodo, comprimento, minimo } = ONDA_DO_PULSO) {
  const onda = 0.5 + 0.5 * Math.sin(2 * Math.PI * (tempoMs / periodo - d / comprimento));
  return minimo + (1 - minimo) * onda;
}
