export function textoContador(tentativa, total) {
  if (!total) return '';
  return `Tentativa ${tentativa} de ${total}`;
}

export function textoResultado(result, { gol, erro }) {
  return result === 'goal' ? gol : erro;
}

export function textoFinal(gols, total) {
  const palavraGol = gols === 1 ? 'gol' : 'gols';
  const palavraPenalti = total === 1 ? 'pênalti' : 'pênaltis';
  return `Você fez ${gols} ${palavraGol} em ${total} ${palavraPenalti}`;
}
