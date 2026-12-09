import { ESTADOS, ehFaseJogavel } from './state-machine.js';
import { limitesAreaVirtual, posicaoGol } from './area.js';
import { posicoesPessoas } from './estadio.js';

// Volume da ambiência do estádio. "momento" é 'jogada' (bola esperando ou rolando)
// ou 'pausa' (entre tentativas); só importa nas fases jogáveis.
export function volumeAmbiente(estado, momento, config) {
  const a = config.sons.ambiente;
  if (estado === ESTADOS.VESTIARIO) return a.vestiario;
  if (estado === ESTADOS.RESULTADO) return a.resultado;
  if (estado === ESTADOS.TUNEL) return config.tunel.ambiente.volumeInicial;
  if (momento === 'escuta') return a.escuta;
  if (ehFaseJogavel(estado)) return momento === 'jogada' ? a.jogada : a.pausa;
  return a.entrada;
}

export function filtroAmbiente(estado, config) {
  if (estado === ESTADOS.TUNEL) return config.tunel.ambiente.filtroInicial;
  return estado === ESTADOS.VESTIARIO ? config.sons.ambiente.filtroVestiario : null;
}

// O guizo parado toca só com a bola esperando o chute, numa fase jogável.
export function guizoParadoToca(estado, estadoBola, modo) {
  return ehFaseJogavel(estado) && estadoBola === 'esperando' && modo !== 'passeio';
}

// O guizo rolando toca com a bola rolando depois do chute, entrando no lugar (fase 2)
// ou andando sozinha na fase 3.
export function guizoRolandoToca(estado, estadoBola, modo) {
  if (!ehFaseJogavel(estado)) return false;
  if (estadoBola === 'rolando' || estadoBola === 'decidida' || estadoBola === 'entrando') return true;
  return estadoBola === 'esperando' && modo === 'passeio';
}

export function ganhoRolando(velocidade, config) {
  const { velocidadeCheia, minimo } = config.sons.rolando;
  const v = Math.max(0, velocidade) / velocidadeCheia;
  return Math.min(1, minimo + (1 - minimo) * v);
}

// Onde a mão bate na banda: o ponto da borda da área mais perto da cabeça.
export function pontoNaBorda(cabeca, config) {
  const { minX, maxX, minZ, maxZ } = limitesAreaVirtual(config);
  const x = Math.min(Math.max(cabeca.x, minX), maxX);
  const z = Math.min(Math.max(cabeca.z, minZ), maxZ);
  const distancias = [
    { d: x - minX, p: { x: minX, z } },
    { d: maxX - x, p: { x: maxX, z } },
    { d: z - minZ, p: { x, z: minZ } },
    { d: maxZ - z, p: { x, z: maxZ } },
  ];
  distancias.sort((a, b) => a.d - b.d);
  return { ...distancias[0].p, y: 0.5 };
}

// Onde o chamador bate: meio da trave esquerda e meio da trave direita do gol do jogador.
export function batidasDasTraves(config) {
  const gol = posicaoGol(config);
  const meia = config.gol.largura / 2;
  const y = config.sons.chamador.alturaBatida;
  return [
    { lado: 'left', x: gol.x - meia, y, z: gol.z },
    { lado: 'right', x: gol.x + meia, y, z: gol.z },
  ];
}

// O apito vem do árbitro mais perto do gol do jogador.
export function posicaoApito(config) {
  const gol = posicaoGol(config);
  const arbitros = posicoesPessoas(config).filter((p) => p.papel === 'arbitro');
  arbitros.sort((a, b) => Math.abs(a.z - gol.z) - Math.abs(b.z - gol.z));
  const a = arbitros[0] ?? { x: 0, z: 0 };
  return { x: a.x, y: 1.6, z: a.z };
}
