// Bússola no topo da tela: mostra para onde a pessoa está virada (marcas que correm ao girar)
// e onde fica o gol. Não mostra a bola.

const embrulhar = (graus) => ((((graus + 180) % 360) + 360) % 360) - 180;

// Rumo no chão, em graus: 0 olhando para o gol do jogador (-z), positivo girando para a direita.
export function rumo(direcao) {
  return (Math.atan2(direcao.x, -direcao.z) * 180) / Math.PI;
}

// Posição na faixa (-1 a 1) de algo que está "angulo" graus à direita (positivo) do olhar.
// fora: true quando está além da faixa (aí a posição fica presa na borda).
export function posicaoNaFaixa(angulo, campoGraus) {
  const a = embrulhar(angulo);
  const meia = campoGraus / 2;
  return { x: Math.max(-1, Math.min(1, a / meia)), fora: Math.abs(a) > meia };
}

// Marcas a cada "passo" graus que cabem na faixa, já na posição -1 a 1.
export function marcasVisiveis(rumoGraus, campoGraus, passo) {
  const meia = campoGraus / 2;
  const marcas = [];
  const primeira = Math.ceil((rumoGraus - meia) / passo) * passo;
  for (let m = primeira; m <= rumoGraus + meia + 1e-9; m += passo) {
    marcas.push({ x: (m - rumoGraus) / meia, principal: embrulhar(m) % 90 === 0 });
  }
  return marcas;
}

// Ângulo do gol em relação ao olhar, visto da cabeça. Positivo: gol à direita.
export function anguloDoGol(cabeca, direcao, gol) {
  return embrulhar(rumo({ x: gol.x - cabeca.x, z: gol.z - cabeca.z }) - rumo(direcao));
}
