// Túnel do tempo: posições, roteiro, olhar, gestos e piscada. Sem THREE nem DOM.
// Coordenadas locais do grupo do túnel: o eixo é -z e a pessoa fica na memória i em (0, 0, z_i).
// Cada memória é uma sala em volta da pessoa (com "atras" metros atrás dela), seguida de um
// corredor até a próxima. Pontos do config: [x, y, frente], frente medida a partir da pessoa.

const GRAUS = 180 / Math.PI;
const SEM_FILTRO = 20000;

export function medidasDaSala(trecho, tunel) {
  return {
    largura: trecho.sala?.largura ?? tunel.sala.largura,
    profundidade: trecho.sala?.profundidade ?? tunel.sala.profundidade,
    altura: trecho.sala?.altura ?? tunel.sala.altura,
    atras: trecho.sala?.atras ?? tunel.sala.atras,
  };
}

export function comprimentoDoTrecho(trecho, tunel) {
  if (Number.isFinite(trecho.comprimento)) return trecho.comprimento;
  return medidasDaSala(trecho, tunel).profundidade + tunel.corredor.comprimento;
}

export function inicioDosTrechos(trechos, tunel) {
  const inicios = [];
  let z = 0;
  for (const trecho of trechos) {
    inicios.push(z);
    z -= comprimentoDoTrecho(trecho, tunel);
  }
  return inicios;
}

function atletaPorNumero(saida, numero) {
  return saida.atletas.find((a) => a.numero === numero) ?? null;
}

// Medalha k da roda dos ouros: num círculo em volta da pessoa, girando devagar (giroGraus).
export function pontoDaRoda(roda, k, giroGraus = 0) {
  const a = (roda.angulos[k] + giroGraus) / GRAUS;
  return { x: Math.sin(a) * roda.raio, y: roda.y, frente: Math.cos(a) * roda.raio, angulo: a };
}

// Um ponto da memória, em coordenadas locais do grupo. onde desconhecido → null.
export function pontoDoTrecho(indice, onde, config) {
  const tunel = config.tunel;
  const trecho = tunel.trechos[indice];
  if (!trecho || typeof onde !== 'string') return null;
  const z = inicioDosTrechos(tunel.trechos, tunel)[indice];
  const raio = config.bola.raio;
  const p = (x, y, frente) => ({ x, y, z: z - frente });

  if (onde === 'pessoa') return p(0, 1.2, 0);
  if (onde === 'bola') return p(0, raio, tunel.bola.frente);
  if (onde === 'chao') return p(0, 0.05, tunel.bola.frente);

  const ponto = trecho.pontos?.[onde];
  if (Array.isArray(ponto)) return p(ponto[0], ponto[1], ponto[2]);

  const medalha = /^medalha(\d)$/.exec(onde);
  if (medalha && trecho.roda) {
    const r = pontoDaRoda(trecho.roda, Number(medalha[1]));
    return p(r.x, r.y, r.frente);
  }

  const frenteGol = trecho.gol?.frente ?? (trecho.espaco === 'saida' ? tunel.saida.gol.distancia : null);
  if (onde === 'traveEsq' || onde === 'traveDir' || onde === 'gol') {
    if (frenteGol === null) return null;
    if (onde === 'gol') return p(0, 0.6, frenteGol + 0.5);
    const x = config.gol.largura / 2;
    return p(onde === 'traveEsq' ? -x : x, config.sons.chamador.alturaBatida, frenteGol);
  }

  if (trecho.espaco === 'saida') {
    const s = tunel.saida;
    if (onde === 'goleiro') return p(0, 1.6, s.goleiro.distancia);
    const atleta = /^(pe|cabeca)?[aA]tleta(\d+)$/.exec(onde);
    if (atleta) {
      const a = atletaPorNumero(s, Number(atleta[2]));
      if (!a) return null;
      if (atleta[1] === 'pe') return p(a.x + 0.15, raio, s.distanciaAtletas - 0.35);
      return p(a.x, 1.6, s.distanciaAtletas);
    }
  }
  return null;
}

// A caixa da sala em coordenadas locais (para iluminar a obra apontando para as paredes).
export function caixaDaSala(indice, config) {
  const tunel = config.tunel;
  const trecho = tunel.trechos[indice];
  const z = inicioDosTrechos(tunel.trechos, tunel)[indice];
  const m = medidasDaSala(trecho, tunel);
  return {
    min: { x: -m.largura / 2, y: 0, z: z - (m.profundidade - m.atras) },
    max: { x: m.largura / 2, y: m.altura, z: z + m.atras },
  };
}

// Onde o grupo fica para o ponto local (0, 0, zDoTrecho) cair na origem, com o -z local na frente.
export function posicaoDoGrupo({ origem, frente }, zDoTrecho) {
  return {
    x: origem.x + frente.x * zDoTrecho,
    z: origem.z + frente.z * zDoTrecho,
    rotY: Math.atan2(-frente.x, -frente.z),
  };
}

// Interpolação linear em [[ms, valor], …]; antes do primeiro, o primeiro; depois do último, o último.
export function valorNoTempo(quadros, t) {
  if (!Array.isArray(quadros) || quadros.length === 0) return 0;
  if (t <= quadros[0][0]) return quadros[0][1];
  for (let i = 1; i < quadros.length; i++) {
    const [t1, v1] = quadros[i];
    if (t <= t1) {
      const [t0, v0] = quadros[i - 1];
      return t1 === t0 ? v1 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return quadros[quadros.length - 1][1];
}

export function eventosEntre(roteiro, de, ate) {
  return (roteiro ?? []).filter((e) => e.emMs > de && e.emMs <= ate).sort((a, b) => a.emMs - b.emMs);
}

export function momentoDo(roteiro, tipo) {
  const evento = (roteiro ?? []).find((e) => e.tipo === tipo);
  return evento ? evento.emMs : Infinity;
}

export function prontoEm(roteiro) {
  return momentoDo(roteiro, 'pronto');
}

// Os canais de luz da memória: espaço, placa e os extras de cada montagem (refletor, placar…).
export function luzesDoTrecho(trecho) {
  return { espaco: [[0, 0]], placa: [[0, 0]], ...(trecho.luz ?? {}) };
}

// Ângulo, em graus, entre a direção do olhar e a direção da origem até o alvo.
export function anguloAte(olhar, origem, alvo) {
  const d = { x: alvo.x - origem.x, y: alvo.y - origem.y, z: alvo.z - origem.z };
  const nd = Math.hypot(d.x, d.y, d.z);
  const no = Math.hypot(olhar.x, olhar.y, olhar.z);
  if (nd < 1e-9 || no < 1e-9) return 180;
  const cos = (olhar.x * d.x + olhar.y * d.y + olhar.z * d.z) / (nd * no);
  return Math.acos(Math.min(1, Math.max(-1, cos))) * GRAUS;
}

// Olhar sustentado: dentro do cone enche; fora esvazia mais rápido (decaimento), sem zerar de uma vez.
export function atualizarOlhar(estado, anguloGraus, dtMs, { coneGraus, tempoMs, decaimento }) {
  const antes = estado?.acumuladoMs ?? 0;
  const acumuladoMs = anguloGraus <= coneGraus ? antes + dtMs : Math.max(0, antes - dtMs * decaimento);
  return {
    acumuladoMs,
    progresso: Math.min(1, acumuladoMs / tempoMs),
    disparou: acumuladoMs >= tempoMs,
  };
}

// Distância ao longo do raio até a esfera (o primeiro toque à frente), ou null.
export function raioNaEsfera(origem, direcao, centro, raio) {
  const n = Math.hypot(direcao.x, direcao.y, direcao.z);
  if (n < 1e-9) return null;
  const d = { x: direcao.x / n, y: direcao.y / n, z: direcao.z / n };
  const oc = { x: origem.x - centro.x, y: origem.y - centro.y, z: origem.z - centro.z };
  const b = oc.x * d.x + oc.y * d.y + oc.z * d.z;
  const c = oc.x * oc.x + oc.y * oc.y + oc.z * oc.z - raio * raio;
  const disc = b * b - c;
  if (disc < 0) return null;
  const s = Math.sqrt(disc);
  const t0 = -b - s;
  const t1 = -b + s;
  if (t1 < 0) return null;
  return t0 >= 0 ? t0 : 0;
}

// De dentro de uma caixa, onde o raio sai dela (a parede, o chão ou o teto para onde se aponta).
export function raioNaCaixa(origem, direcao, caixa) {
  let saida = Infinity;
  for (const eixo of ['x', 'y', 'z']) {
    const d = direcao[eixo];
    if (Math.abs(d) < 1e-9) continue;
    const plano = d > 0 ? caixa.max[eixo] : caixa.min[eixo];
    const t = (plano - origem[eixo]) / d;
    if (t >= 0 && t < saida) saida = t;
  }
  if (!Number.isFinite(saida)) return null;
  return {
    distancia: saida,
    ponto: { x: origem.x + direcao.x * saida, y: origem.y + direcao.y * saida, z: origem.z + direcao.z * saida },
  };
}

// O gesto de "shh": a mão (o controle) bem perto da boca, um pouco abaixo e à frente dos olhos.
export function pertoDaBoca(mao, cabeca, frente, distanciaMax) {
  const boca = { x: cabeca.x + frente.x * 0.08, y: cabeca.y - 0.09, z: cabeca.z + frente.z * 0.08 };
  return Math.hypot(mao.x - boca.x, mao.y - boca.y, mao.z - boca.z) <= distanciaMax;
}

// Ficar parado (sem as mãos): a cabeça quase sem girar por quietoMs seguidos.
export function atualizarQuietude(acumuladoMs, grausPorSegundo, dtMs, { quietoMs, quietoGrausPorSegundo }) {
  const quieto = grausPorSegundo <= quietoGrausPorSegundo;
  const total = quieto ? acumuladoMs + dtMs : 0;
  return { acumuladoMs: total, disparou: total >= quietoMs };
}

// Sacudir: a mão passa da velocidade mínima; uma sacudida a cada intervalo, no máximo.
export function detectarSacudida(ultimaMs, velocidade, agoraMs, { sacudirVelocidade, sacudirIntervaloMs }) {
  if (velocidade < sacudirVelocidade) return { sacudiu: false, ultimaMs };
  if (Number.isFinite(ultimaMs) && agoraMs - ultimaMs < sacudirIntervaloMs) return { sacudiu: false, ultimaMs };
  return { sacudiu: true, ultimaMs: agoraMs };
}

// A legenda segue o olhar devagar: o ângulo anda uma fração por quadro, pelo caminho mais curto.
export function seguirAngulo(atual, alvo, taxaPorSegundo, dtMs) {
  let d = alvo - atual;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const f = 1 - Math.exp((-taxaPorSegundo * dtMs) / 1000);
  return atual + d * f;
}

export function escalaDeLeitura({ largura, altura }, { distancia, larguraGraus, alturaGraus }) {
  const cabe = (graus) => 2 * distancia * Math.tan(graus / 2 / GRAUS);
  return Math.min(1, cabe(larguraGraus) / largura, cabe(alturaGraus) / altura);
}

// Piscada: o preto fecha, fica, e abre. escuro: o preto está completo (é a hora de mexer no túnel).
export function opacidadeDaPiscada(t, { fecharMs, escuroMs, abrirMs }) {
  const total = fecharMs + escuroMs + abrirMs;
  let opacidade;
  if (t <= 0) opacidade = 0;
  else if (t < fecharMs) opacidade = t / fecharMs;
  else if (t < fecharMs + escuroMs) opacidade = 1;
  else if (t < total) opacidade = 1 - (t - fecharMs - escuroMs) / abrirMs;
  else opacidade = 0;
  return { opacidade, escuro: t >= fecharMs, fim: t >= total };
}

// O estádio ao longe: abafado e baixo no começo, aberto na última memória.
export function ambienteDoTunel(indice, total, config) {
  const { volumeInicial, volumeFinal, filtroInicial } = config.tunel.ambiente;
  const f = total > 1 ? Math.min(1, Math.max(0, indice / (total - 1))) : 1;
  return {
    volume: volumeInicial + (volumeFinal - volumeInicial) * f,
    filtro: f >= 1 ? null : filtroInicial * Math.pow(SEM_FILTRO / filtroInicial, f),
  };
}

export function ganhoDoAbaixar(abaixado, db) {
  return abaixado ? Math.pow(10, -Math.abs(db) / 20) : 1;
}

// Como a voz entra na mistura. Tratada: um pouco mais baixa, sem o grave de manuseio, com os agudos
// suavizados e um pouco de eco, e o resto abaixando menos, para ela soar dentro do túnel.
// Seca (?voz=seca na URL, para comparar): como era antes, sem filtro e sem eco.
export function ajusteDaVoz(config, seca = false) {
  const S = config.tunel.som;
  const V = S.voz;
  if (seca || !V) {
    return { volume: 1, eco: 0, abaixarDb: V?.abaixarSecaDb ?? S.abaixarDb, passaAlta: 0, agudos: { freq: 6000, db: 0 } };
  }
  return { volume: V.volume, eco: V.eco, abaixarDb: S.abaixarDb, passaAlta: V.passaAlta, agudos: { ...V.agudos } };
}

export function vozSecaNaUrl(busca) {
  return new URLSearchParams(busca ?? '').get('voz') === 'seca';
}

// Quando, numa fala de duracaoMs, a voz chega na frase (pela posição da frase no texto: a fala
// gravada anda num ritmo quase constante). Frase que não está no texto → null.
export function instanteNaFala(texto, frase, duracaoMs) {
  const t = String(texto ?? '');
  if (!t || !frase) return null;
  const i = t.indexOf(frase);
  if (i < 0) return null;
  return Math.round((duracaoMs * i) / t.length);
}

// Os momentos de um trecho presos a uma fala (trecho.naFala), por id da narração. Sem 'fala', o
// momento é da narração do próprio trecho.
export function momentosDaFala(trecho, id) {
  return (trecho?.naFala ?? []).filter((m) => (m.fala ?? trecho.narracao) === id);
}

// Tempo de leitura (e da voz do sistema), para a legenda e para quando não há voz.
export function duracaoDaFala(texto, { msPorPalavra, minimoMs }) {
  const palavras = String(texto ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(minimoMs, palavras * msPorPalavra);
}

export function linhasDaFicha(total) {
  const titulo = 'A SUA PENEIRA · HOJE';
  if (!total || !total.attempts) return [titulo, 'sem chutes registrados'];
  const gols = total.goals === 1 ? '1 gol' : `${total.goals} gols`;
  return [titulo, `${total.points} de ${total.maxPoints} pontos`, `${gols} em ${total.attempts} chutes`];
}

// Do começo da primeira tentativa ao fim da última, em minutos inteiros; NaN se não der para medir.
export function minutosDaPeneira(registros) {
  const validos = (registros ?? []).filter((r) => Number.isFinite(r.startedAt));
  if (validos.length === 0) return NaN;
  const inicio = Math.min(...validos.map((r) => r.startedAt));
  const fim = Math.max(...validos.map((r) => r.startedAt + (r.durationMs ?? 0)));
  const minutos = Math.round((fim - inicio) / 60000);
  return minutos >= 1 ? minutos : NaN;
}

export function textoDaPonte(config, minutos) {
  const { texto, comTempo } = config.tunel.ponte;
  return Number.isFinite(minutos) && minutos > 0 ? comTempo.replace('{minutos}', String(minutos)) : texto;
}

export function temFontePendente(trecho) {
  return (trecho.fontes ?? []).some((f) => !f.conferido);
}

// Texto que vai para a voz e para a legenda: com fonte ainda não conferida, só o que já foi (a não ser com exibir: true).
export function textoDoTrecho(trecho) {
  if (temFontePendente(trecho) && trecho.exibir !== true) return trecho.textoConferido ?? null;
  return trecho.texto;
}

export function fontesVisiveis(trecho) {
  const conferidas = (trecho.fontes ?? []).filter((f) => f.conferido || trecho.exibir === true);
  return conferidas.map((f) => f.nome);
}

// Os sons que a memória vai usar, para gerar os feitos no código antes de ela começar.
export function sonsDoTrecho(trecho) {
  const nomes = new Set();
  const daAcao = { medalha: ['golpe'], placar: ['trave'], jogadores: ['apito', 'chute', 'guizoRolando'], gol: ['chute', 'torcida', 'apito'] };
  for (const e of [...(trecho.roteiro ?? []), ...(trecho.naFala ?? [])]) {
    if (e.som) nomes.add(e.som);
    if (e.tipo === 'acao' && e.acao === 'shh') for (let k = 1; k <= 9; k++) nomes.add(`shh${k}`);
    if (e.tipo === 'acao') for (const n of daAcao[e.acao] ?? []) nomes.add(n);
    if (e.tipo === 'esperar' && e.interacao === 'sacudir') nomes.add('lata');
  }
  if ((trecho.midias ?? []).length > 0) nomes.add('papel');
  return [...nomes];
}

// Uma mídia real só entra com fonte, crédito e licença anotados.
export function midiaValida(m) {
  return Boolean(m && typeof m.src === 'string' && m.src && m.credito && m.licenca && ['foto', 'manchete', 'video'].includes(m.tipo));
}

const MARCOS_DA_SAIDA = Object.freeze({
  saidaAntes: 'espera',
  espera: 'saidaDepois',
  saidaDepois: 'clarao',
  clarao: 'final',
});

// Para onde o Enter do operador pula na saída.
export function proximoMarcoDaSaida(fase) {
  return MARCOS_DA_SAIDA[fase] ?? null;
}

export function trechoInicial(daUrl, total) {
  if (!Number.isFinite(daUrl)) return 0;
  return Math.min(total - 1, Math.max(0, Math.trunc(daUrl)));
}
