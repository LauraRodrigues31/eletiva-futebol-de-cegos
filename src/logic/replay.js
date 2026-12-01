const NOMES_FASE = Object.freeze({ tutorial: 'Tutorial', fase2: 'Fase 2', fase3: 'Fase 3' });

export function jogadasDoReplay(registros) {
  return registros.filter((r) => (r.path?.length ?? 0) >= 2);
}

export function duracaoDaJogada(registro) {
  const path = registro.path ?? [];
  return path.length ? path[path.length - 1].t : 0;
}

const misturar = (a, b, f) => a + (b - a) * f;

function misturarPonto(a, b, f) {
  if (!a || !b) return a ?? b ?? null;
  const r = {};
  for (const chave of Object.keys(a)) r[chave] = misturar(a[chave], b[chave] ?? a[chave], f);
  return r;
}

export function amostraNoTempo(path, t) {
  if (!path.length) return null;
  if (t <= path[0].t) return path[0];
  const ultimo = path[path.length - 1];
  if (t >= ultimo.t) return ultimo;
  let i = 1;
  while (path[i].t < t) i++;
  const a = path[i - 1];
  const b = path[i];
  const f = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
  return {
    t,
    head: misturarPonto(a.head, b.head, f),
    look: misturarPonto(a.look, b.look, f),
    ball: misturarPonto(a.ball, b.ball, f),
  };
}

export function outraJogada(indice, total, passo) {
  if (total <= 0) return 0;
  return (((indice + passo) % total) + total) % total;
}

export function textoDaJogada(registro, indice, total) {
  const fase = NOMES_FASE[registro.phase] ?? registro.phase;
  const resultado = registro.result === 'goal' ? 'GOL' : 'Não foi gol';
  const pontos = registro.metrics?.points ? ` · ${registro.metrics.points} pts` : '';
  return `Replay ${indice + 1} de ${total}\n${fase}, tentativa ${registro.attempt} · ${resultado}${pontos}`;
}
