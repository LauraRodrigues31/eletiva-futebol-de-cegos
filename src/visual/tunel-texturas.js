// Texturas do túnel, desenhadas em canvas. Nenhuma imita mídia real: placas, medalhas, placar e
// cartões são desenho da equipe; foto, vídeo e manchete de verdade entram por tunel-midia.js.
import { caberNoQuadro, ENTRELINHA } from '../logic/texto.js';

const FONTE = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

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

export function escreverNoQuadro(ctx, texto, { x, y, w, h, tamanho, peso = 600, cor, alinhamento = 'left', meio = false }) {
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

// A placa de cada memória: o ano grande, o lugar e, embaixo, as fontes conferidas. Fundo transparente.
export function texturaPlaca({ ano, lugar, fontes = [], nota = null }, { largura, altura, pxPorMetro }) {
  const w = Math.round(largura * pxPorMetro);
  const h = Math.round(altura * pxPorMetro);
  const { canvas, ctx } = criarCanvas(w, h);
  escreverNoQuadro(ctx, ano, { x: 0, y: 0, w, h: h * 0.52, tamanho: Math.round(h * 0.46), peso: 900, cor: '#ffffff', alinhamento: 'center', meio: true });
  escreverNoQuadro(ctx, lugar ?? '', { x: w * 0.04, y: h * 0.52, w: w * 0.92, h: h * 0.2, tamanho: Math.round(h * 0.11), peso: 600, cor: '#ffffff', alinhamento: 'center', meio: true });
  const rodape = [fontes.length ? `Fonte: ${fontes.join(' · ')}` : '', nota ?? ''].filter(Boolean).join('\n');
  if (rodape) escreverNoQuadro(ctx, rodape, { x: w * 0.04, y: h * 0.76, w: w * 0.92, h: h * 0.22, tamanho: Math.round(h * 0.065), peso: 500, cor: 'rgba(255,255,255,0.75)', alinhamento: 'center', meio: true });
  return paraTextura(canvas);
}

// Cartão de papel (a ficha da pessoa na saída): linhas de texto, a primeira em destaque.
export function texturaCartao(linhas, { largura = 600, altura = 420, fundo = '#efe9dc', tinta = '#10130f' } = {}) {
  const { canvas, ctx } = criarCanvas(largura, altura);
  caixa(ctx, 0, 0, largura, altura, fundo, 14);
  const [titulo, ...resto] = linhas;
  escreverNoQuadro(ctx, titulo ?? '', { x: 30, y: 24, w: largura - 60, h: altura * 0.28, tamanho: 44, peso: 900, cor: tinta, alinhamento: 'center', meio: true });
  escreverNoQuadro(ctx, resto.join('\n'), { x: 30, y: altura * 0.34, w: largura - 60, h: altura * 0.6, tamanho: 48, peso: 700, cor: tinta, alinhamento: 'center', meio: true });
  return paraTextura(canvas);
}

// Etiqueta de crédito de uma mídia real: veículo, data e licença.
export function texturaCredito(texto) {
  return texturaRotulo(texto, { largura: 768, altura: 64, fundo: 'rgba(0,0,0,0.7)', cor: '#e8e8e8', tamanho: 26, peso: 600 });
}
