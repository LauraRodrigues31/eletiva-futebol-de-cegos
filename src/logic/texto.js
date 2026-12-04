export const ENTRELINHA = 1.3;
const REDUCAO = 0.94;
const MENOR_FRACAO = 0.35;

// Quebra o texto em linhas que caibam em larguraMax. medir(texto) devolve a largura em px.
export function quebrarLinhas(medir, texto, larguraMax) {
  const linhas = [];
  for (const paragrafo of String(texto).split('\n')) {
    let atual = '';
    for (const palavra of paragrafo.split(' ')) {
      const tentativa = atual ? `${atual} ${palavra}` : palavra;
      if (medir(tentativa) > larguraMax && atual) {
        linhas.push(atual);
        atual = palavra;
      } else {
        atual = tentativa;
      }
    }
    linhas.push(atual);
  }
  return linhas;
}

// Maior fonte (até "tamanho") em que o texto cabe no quadro sem cortar: nenhuma linha passa da
// largura e todas as linhas cabem na altura. medir(texto, fonte) devolve a largura em px.
export function caberNoQuadro(medir, texto, tamanho, larguraMax, alturaMax) {
  const menor = Math.max(8, tamanho * MENOR_FRACAO);
  let t = tamanho;
  for (;;) {
    const medirAqui = (s) => medir(s, t);
    const linhas = quebrarLinhas(medirAqui, texto, larguraMax);
    const cabe =
      linhas.length * t * ENTRELINHA <= alturaMax && linhas.every((l) => medirAqui(l) <= larguraMax);
    if (cabe || t <= menor) return { tamanho: t, linhas };
    t = Math.max(menor, t * REDUCAO);
  }
}
