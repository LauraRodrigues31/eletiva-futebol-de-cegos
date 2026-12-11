import { prazoDoChute } from './fases.js';

export function segundosRestantes(ms) {
  return Math.ceil(ms / 1000);
}

export function avisoDoChute(fase, preparado, prazoRestante, config) {
  if (prazoDoChute(fase, config) === null) return null;
  const a = config.chute.aviso;
  const temPrazo = prazoRestante !== null && prazoRestante !== undefined && prazoRestante > 0;
  if (!preparado && !temPrazo) return null;
  const titulo = preparado ? a.preparado : a.desfeito;
  if (!temPrazo) return { texto: titulo, cor: a.cores.normal };
  const linha = a.segundos.replace('{s}', segundosRestantes(prazoRestante));
  const cor = prazoRestante <= a.urgenteMs ? a.cores.urgente : a.cores.normal;
  return { texto: `${titulo}\n${linha}`, cor };
}
