import { ESTADOS, ehFaseJogavel } from './state-machine.js';
import { limitesAreaVirtual, posicaoGol } from './area.js';
import { posicoesPessoas } from './estadio.js';

// Fora do vestiário o estádio fica em silêncio, menos no túnel, onde ele começa ao longe e abafado.
export function volumeAmbiente(estado, config, vendado = false) {
  if (estado === ESTADOS.TUNEL) return config.tunel.ambiente.volumeInicial;
  if (estado !== ESTADOS.VESTIARIO) return 0;
  return vendado ? config.sons.ambiente.rumoAoCampo : config.sons.ambiente.vestiario;
}

export function filtroAmbiente(estado, config, vendado = false) {
  if (estado === ESTADOS.TUNEL) return config.tunel.ambiente.filtroInicial;
  if (estado !== ESTADOS.VESTIARIO || vendado) return null;
  return config.sons.ambiente.filtroVestiario;
}

export function guizoParadoToca(estado, estadoBola, modo, config) {
  if (!ehFaseJogavel(estado) || !config.sons.guizoParadoModos.includes(modo)) return false;
  return estadoBola === 'esperando';
}

export function guizoRolandoToca(estado, estadoBola, modo) {
  if (!ehFaseJogavel(estado)) return false;
  if (estadoBola === 'rolando' || estadoBola === 'decidida') return true;
  return estadoBola === 'esperando' && modo === 'passeio';
}

export function volumeDoSom(nome, config) {
  const base = config.sons.arquivos[nome]?.volume ?? 1;
  return config.sons.foraDosEfeitos.includes(nome) ? base : base * config.sons.volumeEfeitos;
}

export function maoNaBandaToca(estado, config) {
  return !config.area.semMaoNaBanda.includes(estado);
}

export function chamadorAutomatico(modo, config) {
  return !config.cobranca.semChamador.includes(modo);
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

export function pontoNaBandaDireita(cabeca, config) {
  const { maxX, minZ, maxZ } = limitesAreaVirtual(config);
  return { x: maxX, y: 0.5, z: Math.min(Math.max(cabeca.z, minZ), maxZ) };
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
