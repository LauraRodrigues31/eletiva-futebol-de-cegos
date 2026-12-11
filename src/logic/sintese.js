// Sons feitos no código, para o túnel soar antes de existir gravação: ar do túnel, chuva, rádio,
// lata, papel, martelo, golpes, "shh", respiração e o impulso do eco. Sem Web Audio: cada gerador
// devolve { canais: [Float32Array, …] } com amostras entre -1 e 1, sempre igual para a mesma semente.
// Uma gravação com o mesmo nome em CONFIG.sons.arquivos substitui o som feito aqui.

const DOIS_PI = Math.PI * 2;

export function aleatorio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canais(sr, segundos, quantos = 1) {
  const n = Math.max(1, Math.round(sr * segundos));
  return Array.from({ length: quantos }, () => new Float32Array(n));
}

function coeficiente(freq, sr) {
  return 1 - Math.exp((-DOIS_PI * freq) / sr);
}

function passaBaixa(c, freq, sr) {
  const k = coeficiente(freq, sr);
  let y = 0;
  for (let i = 0; i < c.length; i++) {
    y += k * (c[i] - y);
    c[i] = y;
  }
  return c;
}

function passaAlta(c, freq, sr) {
  const k = coeficiente(freq, sr);
  let y = 0;
  for (let i = 0; i < c.length; i++) {
    y += k * (c[i] - y);
    c[i] -= y;
  }
  return c;
}

export function normalizar(lista, pico) {
  let maior = 0;
  for (const c of lista) for (let i = 0; i < c.length; i++) maior = Math.max(maior, Math.abs(c[i]));
  if (maior < 1e-9) return lista;
  const f = pico / maior;
  for (const c of lista) for (let i = 0; i < c.length; i++) c[i] *= f;
  return lista;
}

// Funde o fim no começo para o laço não estalar: a amostra depois da última é a primeira.
export function fecharLaco(lista, sr, ms = 250) {
  return lista.map((c) => {
    const n = Math.min(Math.floor(c.length / 3), Math.round((sr * ms) / 1000));
    const saida = new Float32Array(c.length - n);
    for (let i = 0; i < saida.length; i++) {
      if (i < n) {
        const f = i / n;
        saida[i] = c[i] * f + c[c.length - n + i] * (1 - f);
      } else {
        saida[i] = c[i];
      }
    }
    return saida;
  });
}

function somar(c, sr, inicio, amostras) {
  const i0 = Math.round(inicio * sr);
  for (let i = 0; i < amostras.length && i0 + i < c.length; i++) if (i0 + i >= 0) c[i0 + i] += amostras[i];
}

// Batida metálica: parciais inarmônicas que somem em tempos diferentes, mais um estalo de ruído.
function impacto(sr, { parciais, decaimento, ganho = 1, estalo = 0.4, rnd, duracao = 0.6 }) {
  const n = Math.round(sr * duracao);
  const s = new Float32Array(n);
  parciais.forEach((f, k) => {
    const freq = f * (1 + (rnd() - 0.5) * 0.04);
    const tau = decaimento * (1 - k * 0.12);
    const fase = rnd() * DOIS_PI;
    const amp = 1 / (1 + k * 0.6);
    for (let i = 0; i < n; i++) s[i] += amp * Math.exp(-i / sr / tau) * Math.sin((DOIS_PI * freq * i) / sr + fase);
  });
  const nEstalo = Math.round(sr * 0.008);
  for (let i = 0; i < nEstalo && i < n; i++) s[i] += estalo * (rnd() * 2 - 1) * (1 - i / nEstalo);
  for (let i = 0; i < n; i++) s[i] *= ganho;
  return s;
}

function ruido(rnd, n) {
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = rnd() * 2 - 1;
  return s;
}

function gota(sr, rnd, ganho) {
  const n = Math.round(sr * 0.07);
  const s = new Float32Array(n);
  const f0 = 1600 + rnd() * 1300;
  let fase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    fase += (DOIS_PI * f0 * (1 + 0.6 * Math.exp(-t / 0.01))) / sr;
    s[i] = ganho * Math.exp(-t / 0.018) * Math.sin(fase);
  }
  return s;
}

export const GERADORES = {
  arDoTunel(sr, semente = 1) {
    const rnd = aleatorio(semente);
    const dur = 10;
    const [e, d] = canais(sr, dur, 2);
    let comum = 0;
    let pe = 0;
    let pd = 0;
    for (let i = 0; i < e.length; i++) {
      comum = (comum + 0.02 * (rnd() * 2 - 1)) / 1.02;
      pe = (pe + 0.02 * (rnd() * 2 - 1)) / 1.02;
      pd = (pd + 0.02 * (rnd() * 2 - 1)) / 1.02;
      const t = i / sr;
      const onda = 0.75 + 0.25 * Math.sin(DOIS_PI * 0.07 * t + 1.3);
      e[i] = onda * (0.7 * comum + 0.3 * pe);
      d[i] = onda * (0.7 * comum + 0.3 * pd);
    }
    passaBaixa(e, 320, sr);
    passaBaixa(d, 320, sr);
    normalizar([e, d], 0.5);
    for (let k = 0; k < 4; k++) {
      const quando = 0.8 + rnd() * (dur - 2);
      const g = gota(sr, rnd, 0.06 + rnd() * 0.05);
      somar(rnd() < 0.5 ? e : d, sr, quando, g);
    }
    return { canais: fecharLaco([e, d], sr) };
  },

  chuva(sr, semente = 2) {
    const rnd = aleatorio(semente);
    const [e, d] = canais(sr, 6, 2);
    for (const c of [e, d]) {
      for (let i = 0; i < c.length; i++) c[i] = rnd() * 2 - 1;
      passaAlta(c, 450, sr);
      passaBaixa(c, 6500, sr);
      for (let i = 0; i < c.length; i++) c[i] *= 0.35;
      const gotas = Math.round((c.length / sr) * 90);
      for (let k = 0; k < gotas; k++) {
        const i0 = Math.floor(rnd() * c.length);
        const amp = 0.15 + rnd() * 0.6;
        const n = Math.round(sr * 0.004);
        for (let i = 0; i < n && i0 + i < c.length; i++) c[i0 + i] += amp * (rnd() * 2 - 1) * Math.exp(-i / (n / 4));
      }
    }
    normalizar([e, d], 0.6);
    return { canais: fecharLaco([e, d], sr) };
  },

  chiado(sr, semente = 3) {
    const rnd = aleatorio(semente);
    const [c] = canais(sr, 4);
    for (let i = 0; i < c.length; i++) c[i] = rnd() * 2 - 1;
    passaAlta(c, 300, sr);
    passaBaixa(c, 5000, sr);
    for (let k = 0; k < 70; k++) {
      const i0 = Math.floor(rnd() * c.length);
      c[i0] += (rnd() * 2 - 1) * 3;
    }
    normalizar([c], 0.5);
    return { canais: fecharLaco([c], sr) };
  },

  // Rádio AM sintonizando: assobio que desce, chiado e pedaços de algo que parece voz.
  sintonia(sr, semente = 4) {
    const rnd = aleatorio(semente);
    const dur = 2.4;
    const [c] = canais(sr, dur);
    const chiado = ruido(rnd, c.length);
    passaAlta(chiado, 400, sr);
    let fase = 0;
    const voz = ruido(rnd, c.length);
    passaBaixa(voz, 1100, sr);
    for (let i = 0; i < c.length; i++) {
      const t = i / sr;
      const f = 2600 * Math.pow(900 / 2600, t / dur) * (1 + 0.02 * Math.sin(DOIS_PI * 6 * t));
      fase += (DOIS_PI * f) / sr;
      const assobio = 0.25 * Math.sin(fase) * (1 - t / dur);
      const silabas = Math.max(0, Math.sin(DOIS_PI * 4.7 * t + 2 * Math.sin(DOIS_PI * 1.3 * t)));
      const sintonizou = Math.min(1, Math.max(0, (t - 1.2) / 0.8));
      c[i] = assobio + 0.35 * chiado[i] * (1 - 0.6 * sintonizou) + 1.4 * voz[i] * silabas * sintonizou;
    }
    normalizar([c], 0.7);
    return { canais: [c] };
  },

  // Lata com pedrinhas: três batidas e o chocalho.
  lata(sr, semente = 5) {
    const rnd = aleatorio(semente);
    const [c] = canais(sr, 1.0);
    const parciais = [620, 1130, 1870, 2650, 3900];
    [[0, 1], [0.17, 0.6], [0.3, 0.35]].forEach(([quando, ganho]) => {
      somar(c, sr, quando, impacto(sr, { parciais, decaimento: 0.16, ganho, rnd, duracao: 0.55 }));
    });
    for (let k = 0; k < 18; k++) {
      const quando = 0.03 + rnd() * 0.5;
      somar(c, sr, quando, impacto(sr, { parciais: [3400, 5200], decaimento: 0.01, ganho: 0.12 + rnd() * 0.15, estalo: 0.6, rnd, duracao: 0.04 }));
    }
    normalizar([c], 0.9);
    return { canais: [c] };
  },

  papel(sr, semente = 6) {
    const rnd = aleatorio(semente);
    const [c] = canais(sr, 0.7);
    const base = ruido(rnd, c.length);
    passaAlta(base, 1800, sr);
    for (let k = 0; k < 9; k++) {
      const i0 = Math.floor(rnd() * c.length * 0.8);
      const n = Math.round(sr * (0.02 + rnd() * 0.05));
      const amp = 0.3 + rnd() * 0.7;
      for (let i = 0; i < n && i0 + i < c.length; i++) c[i0 + i] += base[i0 + i] * amp * Math.sin((Math.PI * i) / n);
    }
    normalizar([c], 0.6);
    return { canais: [c] };
  },

  martelo(sr, semente = 7) {
    const rnd = aleatorio(semente);
    const [c] = canais(sr, 0.8);
    somar(c, sr, 0, impacto(sr, { parciais: [1480, 2350, 3420], decaimento: 0.22, ganho: 0.5, estalo: 0.8, rnd, duracao: 0.8 }));
    const n = Math.round(sr * 0.25);
    for (let i = 0; i < n; i++) c[i] += 0.9 * Math.exp(-i / sr / 0.045) * Math.sin((DOIS_PI * 95 * i) / sr);
    normalizar([c], 0.85);
    return { canais: [c] };
  },

  // Golpe grave, para cada ouro: um bumbo enorme que desce de 70 para 38 Hz.
  golpe(sr, semente = 8) {
    const rnd = aleatorio(semente);
    const [e, d] = canais(sr, 2.2, 2);
    let fase = 0;
    const ar = ruido(rnd, e.length);
    passaBaixa(ar, 900, sr);
    for (let i = 0; i < e.length; i++) {
      const t = i / sr;
      const f = 38 + 32 * Math.exp(-t / 0.12);
      fase += (DOIS_PI * f) / sr;
      const corpo = Math.exp(-t / 0.55) * Math.sin(fase);
      const ataque = Math.exp(-t / 0.02) * ar[i] * 1.5;
      const v = corpo + ataque;
      e[i] = v;
      d[i] = v;
    }
    normalizar([e, d], 0.95);
    return { canais: [e, d] };
  },

  // O ar passando: a memória que fecha, a bola que some no escuro.
  sopro(sr, semente = 9) {
    const rnd = aleatorio(semente);
    const dur = 1.4;
    const [e, d] = canais(sr, dur, 2);
    for (const [c, desvio] of [[e, 0], [d, 0.08]]) {
      let y = 0;
      for (let i = 0; i < c.length; i++) {
        const t = i / sr / dur;
        const corte = 300 + 2700 * Math.sin(Math.PI * Math.min(1, t + desvio));
        y += coeficiente(corte, sr) * (rnd() * 2 - 1 - y);
        c[i] = y * Math.pow(Math.sin(Math.PI * t), 2);
      }
    }
    normalizar([e, d], 0.6);
    return { canais: [e, d] };
  },

  shh(sr, semente = 10) {
    const rnd = aleatorio(semente);
    const dur = 0.9 + rnd() * 0.5;
    const [c] = canais(sr, dur);
    for (let i = 0; i < c.length; i++) c[i] = rnd() * 2 - 1;
    passaAlta(c, 2400 + rnd() * 600, sr);
    passaBaixa(c, 7000, sr);
    const ataque = 0.12;
    const queda = 0.45;
    for (let i = 0; i < c.length; i++) {
      const t = i / sr;
      const sobe = Math.min(1, t / ataque);
      const desce = Math.min(1, (dur - t) / queda);
      c[i] *= Math.sin((Math.PI / 2) * sobe) * Math.sin((Math.PI / 2) * Math.max(0, desce));
    }
    normalizar([c], 0.7);
    return { canais: [c] };
  },

  passaros(sr, semente = 11) {
    const rnd = aleatorio(semente);
    const [e, d] = canais(sr, 8, 2);
    for (let k = 0; k < 14; k++) {
      const c = rnd() < 0.5 ? e : d;
      const quando = rnd() * 7.4;
      const notas = 2 + Math.floor(rnd() * 4);
      const f0 = 3000 + rnd() * 2500;
      for (let m = 0; m < notas; m++) {
        const n = Math.round(sr * (0.05 + rnd() * 0.06));
        const s = new Float32Array(n);
        let fase = 0;
        for (let i = 0; i < n; i++) {
          const t = i / n;
          fase += (DOIS_PI * f0 * (1 + 0.25 * Math.sin(Math.PI * t))) / sr;
          s[i] = 0.25 * Math.sin(Math.PI * t) * Math.sin(fase);
        }
        somar(c, sr, quando + m * 0.11, s);
      }
    }
    normalizar([e, d], 0.35);
    return { canais: fecharLaco([e, d], sr) };
  },

  respiracao(sr, semente = 12) {
    const rnd = aleatorio(semente);
    const [c] = canais(sr, 4.6);
    const entra = ruido(rnd, c.length);
    const sai = ruido(rnd, c.length);
    passaBaixa(entra, 1300, sr);
    passaAlta(entra, 250, sr);
    passaBaixa(sai, 700, sr);
    passaAlta(sai, 150, sr);
    for (let i = 0; i < c.length; i++) {
      const t = i / sr;
      const inspira = t < 1.6 ? Math.pow(Math.sin((Math.PI * t) / 1.6), 2) : 0;
      const expira = t > 2.0 && t < 4.4 ? Math.pow(Math.sin((Math.PI * (t - 2.0)) / 2.4), 2) : 0;
      c[i] = entra[i] * inspira + 1.3 * sai[i] * expira;
    }
    normalizar([c], 0.4);
    return { canais: [c] };
  },

  microfone(sr, semente = 13) {
    const rnd = aleatorio(semente);
    const [c] = canais(sr, 1.1);
    for (const quando of [0, 0.38]) {
      const n = Math.round(sr * 0.3);
      const s = new Float32Array(n);
      for (let i = 0; i < n; i++) s[i] = Math.exp(-i / sr / 0.05) * Math.sin((DOIS_PI * 115 * i) / sr) + (i < sr * 0.004 ? (rnd() * 2 - 1) * 0.5 : 0);
      somar(c, sr, quando, s);
    }
    normalizar([c], 0.8);
    return { canais: [c] };
  },

  // Projetor de filme: o motor e o estalo da película, 24 vezes por segundo.
  projetor(sr, semente = 14) {
    const rnd = aleatorio(semente);
    const [c] = canais(sr, 3);
    const ar = ruido(rnd, c.length);
    passaBaixa(ar, 2500, sr);
    for (let i = 0; i < c.length; i++) {
      const t = i / sr;
      const quadro = (t * 24) % 1;
      const estalo = quadro < 0.04 ? (1 - quadro / 0.04) * 0.6 : 0;
      c[i] = 0.25 * Math.sin(DOIS_PI * 100 * t) + 0.15 * ar[i] + estalo * ar[(i * 7) % c.length];
    }
    normalizar([c], 0.4);
    return { canais: fecharLaco([c], sr, 100) };
  },

  // Resposta ao impulso do eco do túnel: ruído que cai 60 dB em "segundos" e escurece no fim.
  impulso(sr, semente = 15, segundos = 1.8) {
    const rnd = aleatorio(semente);
    const [e, d] = canais(sr, segundos, 2);
    const atraso = Math.round(sr * 0.012);
    for (const c of [e, d]) {
      let y = 0;
      for (let i = atraso; i < c.length; i++) {
        const t = (i - atraso) / sr;
        const corte = 7000 * Math.exp(-t / (segundos * 0.35)) + 400;
        y += coeficiente(corte, sr) * (rnd() * 2 - 1 - y);
        c[i] = y * Math.exp((-6.9 * t) / segundos);
      }
    }
    normalizar([e, d], 0.9);
    return { canais: [e, d] };
  },
};

// Nomes como 'shh3' usam o gerador 'shh' com outra semente: vozes diferentes da mesma torcida.
export function gerarSom(nome, sr) {
  const m = /^([a-zA-Z]+?)(\d+)?$/.exec(nome);
  if (!m) return null;
  const gerador = GERADORES[m[1]];
  if (!gerador) return null;
  return m[2] ? gerador(sr, 100 + Number(m[2]) * 17) : gerador(sr);
}

export function existeSintetico(nome) {
  const m = /^([a-zA-Z]+?)(\d+)?$/.exec(nome);
  return Boolean(m && GERADORES[m[1]]);
}
