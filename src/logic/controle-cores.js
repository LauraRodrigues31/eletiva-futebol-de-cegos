export const PARTES_CONTROLE = Object.freeze([
  'corpo',
  'gatilho',
  'grip',
  'analogico',
  'botao_a',
  'botao_b',
  'botao_meta',
  'botao_x',
  'botao_y',
  'botao_menu',
]);

export function parteDaMalha(objeto) {
  if (!objeto) return null;
  const { name = '', userData = {} } = objeto;
  if (PARTES_CONTROLE.includes(userData.parte)) return userData.parte;
  const parte = name.replace(/^(esquerdo|direito)_/, '');
  return PARTES_CONTROLE.includes(parte) ? parte : null;
}
