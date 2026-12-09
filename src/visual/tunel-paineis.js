import { caberNoQuadro, ENTRELINHA } from '../logic/texto.js';
import { linhasDaFicha, textoDoTrecho, fontesVisiveis } from '../logic/tunel.js';

const FONTE = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
const GIZ = { fundo: '#3b3630', tinta: '#efe9dc' };

function criarCanvas(largura, altura) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(largura);
  canvas.height = Math.round(altura);
  return { canvas, ctx: canvas.getContext('2d') };
}

export function paraTextura(canvas, repetir = null) {
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  if (repetir) {
    textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(repetir.x, repetir.y);
  }
  return textura;
}

function escreverNoQuadro(ctx, texto, { x, y, w, h, tamanho, peso = 600, cor, alinhamento = 'left', meio = false }) {
  const medir = (s, t) => {
    ctx.font = `${peso} ${t}px ${FONTE}`;
    return ctx.measureText(s).width;
  };
  const { tamanho: t, linhas } = caberNoQuadro(medir, texto, tamanho, w, h);
  ctx.font = `${peso} ${t}px ${FONTE}`;
  ctx.fillStyle = cor;
  ctx.textAlign = alinhamento;
  ctx.textBaseline = 'top';
  const entrelinha = t * ENTRELINHA;
  const topo = meio ? y + (h - linhas.length * entrelinha) / 2 : y;
  const px = alinhamento === 'center' ? x + w / 2 : x;
  linhas.forEach((linha, i) => ctx.fillText(linha, px, topo + i * entrelinha + (entrelinha - t) / 2));
}

function caixa(ctx, x, y, w, h, cor, r = 6) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

const MIDIAS = {
  ficha(ctx, b, s, { ficha, tinta }) {
    caixa(ctx, b.x, b.y, b.w, b.h, '#ffffff', 10 * s);
    ctx.strokeStyle = tinta;
    ctx.lineWidth = 2 * s;
    ctx.strokeRect(b.x + 6 * s, b.y + 6 * s, b.w - 12 * s, b.h - 12 * s);
    const [titulo, ...linhas] = linhasDaFicha(ficha);
    escreverNoQuadro(ctx, titulo, { x: b.x + 18 * s, y: b.y + 16 * s, w: b.w - 36 * s, h: 44 * s, tamanho: 34 * s, peso: 800, cor: tinta });
    escreverNoQuadro(ctx, linhas.join('\n'), {
      x: b.x + 18 * s, y: b.y + 66 * s, w: b.w - 36 * s, h: b.h - 84 * s, tamanho: 30 * s, cor: '#0d6b34',
    });
  },
  giz(ctx, b, s) {
    ctx.strokeStyle = GIZ.tinta;
    ctx.lineCap = 'round';
    ctx.lineWidth = 5 * s;
    const gx = b.x + b.w * 0.08;
    const gw = b.w * 0.55;
    const gy = b.y + b.h * 0.2;
    ctx.beginPath();
    ctx.moveTo(gx, b.y + b.h * 0.92);
    ctx.lineTo(gx, gy);
    ctx.lineTo(gx + gw, gy);
    ctx.lineTo(gx + gw, b.y + b.h * 0.92);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(gx + 10 * s, gy + 12 * s);
    ctx.lineTo(gx + gw - 10 * s, b.y + b.h * 0.88);
    ctx.moveTo(gx + 10 * s, b.y + b.h * 0.88);
    ctx.lineTo(gx + gw - 10 * s, gy + 12 * s);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.arc(b.x + b.w * 0.82, b.y + b.h * 0.8, b.h * 0.09, 0, Math.PI * 2);
    ctx.stroke();
    escreverNoQuadro(ctx, 'gol!', { x: b.x + b.w * 0.66, y: b.y + b.h * 0.3, w: b.w * 0.34, h: b.h * 0.2, tamanho: 40 * s, peso: 500, cor: GIZ.tinta });
  },
  faixa(ctx, b, s, { trecho }) {
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.rotate(-0.06);
    caixa(ctx, -b.w / 2, -b.h * 0.22, b.w, b.h * 0.44, '#c8402c', 4 * s);
    escreverNoQuadro(ctx, trecho.faixa ?? trecho.ano, {
      x: -b.w / 2 + 14 * s, y: -b.h * 0.2, w: b.w - 28 * s, h: b.h * 0.4, tamanho: 44 * s, peso: 800, cor: '#ffffff', alinhamento: 'center', meio: true,
    });
    ctx.restore();
  },
  foto(ctx, b, s, { cor }) {
    caixa(ctx, b.x, b.y, b.w, b.h, '#20262a', 4 * s);
    ctx.fillStyle = '#59625f';
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + b.h);
    ctx.lineTo(b.x + b.w * 0.3, b.y + b.h * 0.5);
    ctx.lineTo(b.x + b.w * 0.5, b.y + b.h * 0.72);
    ctx.lineTo(b.x + b.w * 0.66, b.y + b.h * 0.58);
    ctx.lineTo(b.x + b.w, b.y + b.h);
    ctx.fill();
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.arc(b.x + b.w * 0.74, b.y + b.h * 0.28, b.h * 0.07, 0, Math.PI * 2);
    ctx.fill();
    escreverNoQuadro(ctx, 'ilustração', { x: b.x, y: b.y + b.h - 30 * s, w: b.w - 10 * s, h: 26 * s, tamanho: 18 * s, peso: 500, cor: '#c9cfcc', alinhamento: 'right' });
  },
  gol(ctx, b, s, { trecho, tinta }) {
    ctx.strokeStyle = tinta;
    ctx.lineWidth = 6 * s;
    ctx.strokeRect(b.x + 6 * s, b.y + 6 * s, b.w - 12 * s, b.h * 1.4);
    ctx.lineWidth = 1 * s;
    for (let x = b.x + 20 * s; x < b.x + b.w - 8 * s; x += 18 * s) {
      ctx.beginPath();
      ctx.moveTo(x, b.y + 8 * s);
      ctx.lineTo(x, b.y + b.h);
      ctx.stroke();
    }
    for (let y = b.y + 22 * s; y < b.y + b.h; y += 18 * s) {
      ctx.beginPath();
      ctx.moveTo(b.x + 8 * s, y);
      ctx.lineTo(b.x + b.w - 8 * s, y);
      ctx.stroke();
    }
    caixa(ctx, b.x + b.w * 0.2, b.y + b.h * 0.34, b.w * 0.6, b.h * 0.36, '#ffffff', 4 * s);
    const placar = /\d+ × \d+/.exec(trecho.placar ?? '')?.[0] ?? '';
    escreverNoQuadro(ctx, placar, { x: b.x + b.w * 0.2, y: b.y + b.h * 0.34, w: b.w * 0.6, h: b.h * 0.36, tamanho: 64 * s, peso: 900, cor: tinta, alinhamento: 'center', meio: true });
  },
  medalhas(ctx, b, s, { trecho, tinta }) {
    const lista = trecho.medalhas ?? [];
    const passo = b.w / Math.max(1, lista.length);
    lista.forEach((m, k) => {
      const cx = b.x + passo * (k + 0.5);
      const r = Math.min(passo * 0.38, b.h * 0.2);
      ctx.fillStyle = '#0d6b34';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.6, b.y);
      ctx.lineTo(cx, b.y + b.h * 0.36);
      ctx.lineTo(cx + r * 0.6, b.y);
      ctx.fill();
      ctx.fillStyle = '#ffd21f';
      ctx.strokeStyle = '#a88a0e';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(cx, b.y + b.h * 0.5, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      escreverNoQuadro(ctx, m.ano, { x: cx - passo / 2, y: b.y + b.h * 0.74, w: passo, h: 30 * s, tamanho: 24 * s, peso: 800, cor: tinta, alinhamento: 'center' });
    });
  },
  placar(ctx, b, s, { trecho, cor, bronze }) {
    caixa(ctx, b.x, b.y, b.w, b.h * 0.62, '#141414', 6 * s);
    escreverNoQuadro(ctx, trecho.placar ?? '', { x: b.x, y: b.y, w: b.w, h: b.h * 0.42, tamanho: 76 * s, peso: 900, cor, alinhamento: 'center', meio: true });
    escreverNoQuadro(ctx, trecho.placarDetalhe ?? '', { x: b.x, y: b.y + b.h * 0.4, w: b.w, h: b.h * 0.2, tamanho: 24 * s, peso: 700, cor: '#d8d8d8', alinhamento: 'center', meio: true });
    if (bronze && trecho.placarBronze) {
      caixa(ctx, b.x, b.y + b.h * 0.7, b.w, b.h * 0.3, cor, 6 * s);
      escreverNoQuadro(ctx, trecho.placarBronze, { x: b.x, y: b.y + b.h * 0.7, w: b.w, h: b.h * 0.3, tamanho: 30 * s, peso: 800, cor: '#141414', alinhamento: 'center', meio: true });
    }
  },
  obra(ctx, b, s) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y + b.h * 0.3, b.w, b.h * 0.4);
    ctx.clip();
    const passo = 34 * s;
    for (let x = b.x - b.h; x < b.x + b.w + b.h; x += passo * 2) {
      ctx.fillStyle = '#f2c200';
      ctx.beginPath();
      ctx.moveTo(x, b.y + b.h * 0.7);
      ctx.lineTo(x + passo, b.y + b.h * 0.7);
      ctx.lineTo(x + passo + b.h * 0.4, b.y + b.h * 0.3);
      ctx.lineTo(x + b.h * 0.4, b.y + b.h * 0.3);
      ctx.fill();
    }
    ctx.restore();
    escreverNoQuadro(ctx, 'EM OBRA', { x: b.x, y: b.y + b.h * 0.76, w: b.w, h: b.h * 0.2, tamanho: 34 * s, peso: 900, cor: '#10130f', alinhamento: 'center' });
  },
};

// O painel de um trecho: ano, lugar, desenho da mídia, texto (só o conferido) e fonte em letra pequena.
// dados: { ficha (total da ficha, no trecho "hoje"), bronze (Paris depois do gol do bronze) }.
export function criarTexturaDoPainel(trecho, medidas, tunel, dados = {}) {
  const P = tunel.painel;
  const largura = medidas.largura * P.pxPorMetro;
  const altura = medidas.altura * P.pxPorMetro;
  const info = criarCanvas(largura, altura);
  const textura = paraTextura(info.canvas);
  const desenhar = (novos) => {
    desenharPainel(info, trecho, tunel, { ...dados, ...novos });
    textura.needsUpdate = true;
  };
  desenhar({});
  return { textura, desenhar };
}

function desenharPainel({ canvas, ctx }, trecho, tunel, dados) {
  const P = tunel.painel;
  const W = canvas.width;
  const H = canvas.height;
  const s = Math.min(W / 1024, H / 640) || 1;
  const giz = trecho.midia === 'giz';
  const fundo = giz ? GIZ.fundo : P.fundo;
  const tinta = giz ? GIZ.tinta : P.tinta;
  const cor = trecho.cor ?? '#ffd21f';
  const m = 34 * s;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, W, 10 * s);

  const cabecalho = P.fonteAno * s * 1.05;
  escreverNoQuadro(ctx, trecho.ano, { x: m, y: m * 0.6, w: W * 0.42, h: cabecalho, tamanho: P.fonteAno * s, peso: 900, cor: tinta });
  escreverNoQuadro(ctx, trecho.lugar ?? '', {
    x: W * 0.44, y: m * 0.6, w: W * 0.56 - m, h: cabecalho, tamanho: P.fonteLugar * s, peso: 600, cor: giz ? GIZ.tinta : '#3f443f', meio: true,
  });

  const rodape = P.fonteFonte * s * 2.6;
  const topo = m * 0.6 + cabecalho + 16 * s;
  const corpo = H - topo - rodape - m * 0.4;
  const temMidia = Boolean(MIDIAS[trecho.midia]);
  const larguraMidia = temMidia ? W * 0.4 : 0;
  if (temMidia) {
    MIDIAS[trecho.midia](ctx, { x: m, y: topo, w: larguraMidia - m, h: corpo }, s, { trecho, tinta, cor, ficha: dados.ficha, bronze: dados.bronze });
  }
  const texto = textoDoTrecho(trecho) ?? '';
  escreverNoQuadro(ctx, texto, {
    x: m + larguraMidia, y: topo, w: W - larguraMidia - m * 2, h: corpo, tamanho: P.fonteTexto * s, peso: 600, cor: tinta, meio: true,
  });

  const notas = [];
  const fontes = fontesVisiveis(trecho);
  if (fontes.length) notas.push(`Fonte: ${fontes.join('; ')}`);
  if (trecho.id === tunel.trechos[0].id) notas.push(tunel.aviso);
  escreverNoQuadro(ctx, notas.join('\n'), {
    x: m, y: H - rodape - m * 0.3, w: W - m * 2, h: rodape, tamanho: P.fonteFonte * s, peso: 500, cor: giz ? '#c9c0b0' : '#6b6f6b', meio: true,
  });
}

// Mancha de luz redonda, branca: a cor vem do material (poças no chão e halos nas paredes).
export function texturaMancha() {
  const { canvas, ctx } = criarCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return paraTextura(canvas);
}

export function texturaRotulo(texto, { largura = 512, altura = 128, fundo = '#141414', cor = '#ffffff', tamanho = 40, peso = 700 } = {}) {
  const { canvas, ctx } = criarCanvas(largura, altura);
  if (fundo) caixa(ctx, 0, 0, largura, altura, fundo, 10);
  escreverNoQuadro(ctx, texto, { x: 16, y: 8, w: largura - 32, h: altura - 16, tamanho, peso, cor, alinhamento: 'center', meio: true });
  return paraTextura(canvas);
}

export function texturaMedalha({ ano, placar }) {
  const { canvas, ctx } = criarCanvas(256, 320);
  ctx.fillStyle = '#0d6b34';
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.lineTo(128, 120);
  ctx.lineTo(186, 0);
  ctx.fill();
  ctx.fillStyle = '#ffd21f';
  ctx.strokeStyle = '#a88a0e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 160, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  escreverNoQuadro(ctx, ano, { x: 58, y: 120, w: 140, h: 80, tamanho: 48, peso: 900, cor: '#5a4600', alinhamento: 'center', meio: true });
  escreverNoQuadro(ctx, placar, { x: 4, y: 246, w: 248, h: 64, tamanho: 34, peso: 800, cor: '#ffffff', alinhamento: 'center', meio: true });
  return paraTextura(canvas);
}

export function texturaPlacar(linha, detalhe, cor = '#ffd21f') {
  const { canvas, ctx } = criarCanvas(720, 200);
  caixa(ctx, 0, 0, 720, 200, '#101010', 12);
  escreverNoQuadro(ctx, linha, { x: 20, y: 10, w: 680, h: 120, tamanho: 64, peso: 900, cor, alinhamento: 'center', meio: true });
  escreverNoQuadro(ctx, detalhe ?? '', { x: 20, y: 130, w: 680, h: 60, tamanho: 30, peso: 700, cor: '#cfcfcf', alinhamento: 'center', meio: true });
  return paraTextura(canvas);
}

export function texturaZebrada(repetir) {
  const { canvas, ctx } = criarCanvas(128, 32);
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, 128, 32);
  ctx.fillStyle = '#f2c200';
  for (let x = -32; x < 160; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 32);
    ctx.lineTo(x + 16, 32);
    ctx.lineTo(x + 32, 0);
    ctx.lineTo(x + 16, 0);
    ctx.fill();
  }
  return paraTextura(canvas, repetir);
}

export function texturaAzulejo(repetir) {
  const { canvas, ctx } = criarCanvas(128, 128);
  ctx.fillStyle = '#1f262b';
  ctx.fillRect(0, 0, 128, 128);
  const cores = ['#e8ecef', '#c9d3da', '#dfe5ea', '#b9c5ce'];
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = cores[(i * 2 + j) % cores.length];
      ctx.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
    }
  }
  return paraTextura(canvas, repetir);
}

export function texturaTorre() {
  const { canvas, ctx } = criarCanvas(256, 512);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(136, 120);
  ctx.lineTo(150, 230);
  ctx.lineTo(176, 330);
  ctx.lineTo(226, 512);
  ctx.lineTo(176, 512);
  ctx.quadraticCurveTo(128, 400, 80, 512);
  ctx.lineTo(30, 512);
  ctx.lineTo(80, 330);
  ctx.lineTo(106, 230);
  ctx.lineTo(120, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(84, 322, 88, 12);
  ctx.fillRect(100, 222, 56, 10);
  return paraTextura(canvas);
}

export function texturaNumero(numero, cor) {
  const { canvas, ctx } = criarCanvas(128, 128);
  escreverNoQuadro(ctx, String(numero), { x: 0, y: 0, w: 128, h: 128, tamanho: 96, peso: 900, cor, alinhamento: 'center', meio: true });
  return paraTextura(canvas);
}

export function texturaSacola() {
  const { canvas, ctx } = criarCanvas(128, 128);
  ctx.fillStyle = '#f1f1ec';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(120,120,110,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.moveTo((i * 37) % 128, (i * 53) % 128);
    ctx.lineTo((i * 71 + 40) % 128, (i * 29 + 60) % 128);
    ctx.stroke();
  }
  return paraTextura(canvas);
}
