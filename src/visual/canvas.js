import { caberNoQuadro, ENTRELINHA } from '../logic/texto.js';
import { recolorirLuva } from '../logic/luva.js';

const RESPIRO_VERTICAL = 8;
const FONTE = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

function criarCanvas(largura, altura) {
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  return { canvas, ctx: canvas.getContext('2d') };
}

function paraTextura(canvas, { repetir = null, anisotropia = 4 } = {}) {
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = anisotropia;
  if (repetir) {
    textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(repetir.x, repetir.y);
  }
  return textura;
}

function retanguloArredondado(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function desenharTexto(
  canvasInfo,
  {
    texto,
    tamanhoFonte = 48,
    cor = '#ffffff',
    fundo = null,
    opacidadeFundo = 0.75,
    peso = 600,
    margem = 40,
    alinhamento = 'centro',
    sombra = false,
    contorno = null,
  },
) {
  const { canvas, ctx } = canvasInfo;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);

  if (fundo) {
    ctx.globalAlpha = opacidadeFundo;
    ctx.fillStyle = fundo;
    retanguloArredondado(ctx, 0, 0, w, h, Math.min(w, h) * 0.12);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Se o texto não cabe no quadro, a fonte diminui até caber (nunca corta).
  const medir = (s, t) => {
    ctx.font = `${peso} ${t}px ${FONTE}`;
    return ctx.measureText(s).width;
  };
  const alturaUtil = h - Math.min(RESPIRO_VERTICAL, h * 0.1) * 2;
  const { tamanho, linhas } = caberNoQuadro(medir, texto, tamanhoFonte, w - margem * 2, alturaUtil);
  ctx.font = `${peso} ${tamanho}px ${FONTE}`;
  ctx.fillStyle = cor;
  const esquerda = alinhamento === 'esquerda';
  ctx.textAlign = esquerda ? 'left' : 'center';
  ctx.textBaseline = 'middle';
  const entrelinha = tamanho * ENTRELINHA;
  const topo = h / 2 - ((linhas.length - 1) * entrelinha) / 2;
  const x = esquerda ? margem : w / 2;
  // Sombra: texto sem caixa que ainda se lê sobre qualquer fundo (escuro ou iluminado).
  if (sombra) {
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = Math.max(6, tamanho * 0.28);
    ctx.shadowOffsetY = Math.max(1, tamanho * 0.05);
  }
  // Contorno escuro em volta da letra: o título se lê até sobre um fundo claro e cheio.
  if (contorno) {
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = contorno;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, tamanho * 0.09);
    linhas.forEach((linha, i) => ctx.strokeText(linha, x, topo + i * entrelinha));
    ctx.restore();
  }
  linhas.forEach((linha, i) => ctx.fillText(linha, x, topo + i * entrelinha));
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

export function texturaTexto(largura, altura, opcoes) {
  const info = criarCanvas(largura, altura);
  desenharTexto(info, opcoes);
  return { ...info, textura: paraTextura(info.canvas) };
}

export function texturaAlfa(largura, altura, alfa) {
  const { canvas, ctx } = criarCanvas(largura, altura);
  const imagem = ctx.createImageData(largura, altura);
  for (let j = 0; j < altura; j++) {
    const y = 1 - ((j + 0.5) / altura) * 2;
    for (let i = 0; i < largura; i++) {
      const x = ((i + 0.5) / largura) * 2 - 1;
      const k = (j * largura + i) * 4;
      imagem.data[k] = imagem.data[k + 1] = imagem.data[k + 2] = 255;
      imagem.data[k + 3] = Math.round(255 * Math.min(1, Math.max(0, alfa(x, y))));
    }
  }
  ctx.putImageData(imagem, 0, 0);
  return { canvas, textura: paraTextura(canvas) };
}

function aleatorio(semente) {
  let s = semente >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function escreverEmArco(ctx, texto, cx, cy, raio, espacamento) {
  const larguras = [...texto].map((l) => ctx.measureText(l).width + espacamento);
  const total = larguras.reduce((a, b) => a + b, 0) - espacamento;
  let angulo = -Math.PI / 2 - total / raio / 2;
  [...texto].forEach((letra, i) => {
    const meio = angulo + (larguras[i] - espacamento) / 2 / raio;
    ctx.save();
    ctx.translate(cx + raio * Math.cos(meio), cy + raio * Math.sin(meio));
    ctx.rotate(meio + Math.PI / 2);
    ctx.fillText(letra, 0, 0);
    ctx.restore();
    angulo += larguras[i] / raio;
  });
}

export function texturaCamisaJogador(imagemBase, { nome, numero, cor = '#0d6b34', camisa = null }) {
  const L = 1024;
  const A = 512;
  const { canvas, ctx } = criarCanvas(L, A);
  ctx.drawImage(imagemBase, 0, 0, L, A);
  if (camisa) tingir(ctx, camisa, L, A);

  const centro = L * 0.252;
  ctx.fillStyle = cor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 34px ${FONTE}`;
  const tamanhoNome = Math.min(34, (34 * 200) / Math.max(1, ctx.measureText(nome).width));
  ctx.font = `800 ${tamanhoNome}px ${FONTE}`;
  escreverEmArco(ctx, nome, centro, 520, 410, 2);

  ctx.font = `900 150px ${FONTE}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.strokeText(String(numero), centro, 232);
  ctx.fillText(String(numero), centro, 232);

  ctx.font = `900 38px ${FONTE}`;
  ctx.fillText(String(numero), L * 0.75, 196);

  const textura = paraTextura(canvas, { anisotropia: 8 });
  textura.flipY = false;
  return textura;
}

export function texturaLuva(imagemBase, cores, tamanho = 1024) {
  const { canvas, ctx } = criarCanvas(tamanho, tamanho);
  ctx.drawImage(imagemBase, 0, 0, tamanho, tamanho);
  const pixels = ctx.getImageData(0, 0, tamanho, tamanho);
  recolorirLuva(pixels.data, cores);
  ctx.putImageData(pixels, 0, 0);
  const textura = paraTextura(canvas, { anisotropia: 8 });
  textura.flipY = false;
  return textura;
}

function tingir(ctx, cor, L, A) {
  ctx.save();
  ctx.globalCompositeOperation = 'saturation';
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, L, A);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, L, A);
  ctx.restore();
}

export function texturaMadeira({ clara = '#c89b6a', veio = 'rgba(110,70,35,0.22)', semente = 7, repetir = null } = {}) {
  const { canvas, ctx } = criarCanvas(512, 512);
  const r = aleatorio(semente);
  ctx.fillStyle = clara;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) {
    const y0 = r() * 512;
    const amp = 2 + r() * 8;
    const freq = 0.004 + r() * 0.012;
    const fase = r() * Math.PI * 2;
    ctx.strokeStyle = r() > 0.5 ? veio : 'rgba(255,235,200,0.12)';
    ctx.lineWidth = 0.6 + r() * 2.4;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 8) {
      const y = y0 + Math.sin(x * freq + fase) * amp + Math.sin(x * freq * 3.1) * amp * 0.25;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '255,240,220' : '80,50,25'},${0.03 + r() * 0.05})`;
    ctx.fillRect(r() * 512, r() * 512, 1 + r() * 6, 1);
  }
  return paraTextura(canvas, { repetir, anisotropia: 8 });
}

export function texturaPiso({ cor = '#c9c3b8', corJunta = '#8f897f', semente = 11, repetir = { x: 1, y: 1 } } = {}) {
  const { canvas, ctx } = criarCanvas(512, 512);
  const r = aleatorio(semente);
  ctx.fillStyle = corJunta;
  ctx.fillRect(0, 0, 512, 512);
  for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) {
    ctx.fillStyle = cor;
    ctx.fillRect(x + 2, y + 2, 252, 252);
    const tom = (r() - 0.5) * 0.08;
    ctx.fillStyle = tom > 0 ? `rgba(255,255,255,${tom})` : `rgba(0,0,0,${-tom})`;
    ctx.fillRect(x + 2, y + 2, 252, 252);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '60,55,50'},${0.02 + r() * 0.05})`;
      const s = 2 + r() * 10;
      ctx.beginPath();
      ctx.ellipse(x + 2 + r() * 252, y + 2 + r() * 252, s, s * (0.3 + r() * 0.7), r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return paraTextura(canvas, { repetir, anisotropia: 16 });
}

export function texturaPlacaNome({ nome, numero, fundo = '#0f2350', destaque = false }) {
  const { canvas, ctx } = criarCanvas(512, 96);
  const g = ctx.createLinearGradient(0, 0, 0, 96);
  g.addColorStop(0, destaque ? '#ffe46b' : '#1b3772');
  g.addColorStop(1, destaque ? '#f2b600' : fundo);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = destaque ? '#0d6b34' : '#ffd21f';
  ctx.fillRect(0, 88, 512, 8);
  ctx.fillStyle = destaque ? '#111111' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 46px ${FONTE}`;
  const texto = `${numero}  ${nome}`;
  const largura = ctx.measureText(texto).width;
  if (largura > 470) ctx.font = `800 ${Math.floor((46 * 470) / largura)}px ${FONTE}`;
  ctx.fillText(texto, 256, 46);
  return paraTextura(canvas);
}

export function texturaFundoNicho({ nome }) {
  const { canvas, ctx } = criarCanvas(256, 512);
  const g = ctx.createLinearGradient(0, 0, 256, 512);
  g.addColorStop(0, '#1d4fa8');
  g.addColorStop(0.55, '#16408a');
  g.addColorStop(1, '#0d2a5e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = 'rgba(255,210,31,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 380);
  ctx.lineTo(256, 300);
  ctx.lineTo(256, 330);
  ctx.lineTo(0, 410);
  ctx.fill();
  ctx.fillStyle = 'rgba(25,150,70,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, 410);
  ctx.lineTo(256, 330);
  ctx.lineTo(256, 360);
  ctx.lineTo(0, 440);
  ctx.fill();
  ctx.save();
  ctx.translate(40, 256);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 60px ${FONTE}`;
  ctx.fillText(nome, 0, 0);
  ctx.restore();
  const sombra = ctx.createLinearGradient(0, 0, 0, 512);
  sombra.addColorStop(0, 'rgba(0,0,0,0.45)');
  sombra.addColorStop(0.25, 'rgba(0,0,0,0)');
  sombra.addColorStop(0.8, 'rgba(0,0,0,0)');
  sombra.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = sombra;
  ctx.fillRect(0, 0, 256, 512);
  for (const lado of [0, 1]) {
    const s = ctx.createLinearGradient(lado ? 256 : 0, 0, lado ? 216 : 40, 0);
    s.addColorStop(0, 'rgba(0,0,0,0.35)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = s;
    ctx.fillRect(lado ? 216 : 0, 0, 40, 512);
  }
  return paraTextura(canvas);
}

export function texturaFaixaTopo({ texto }) {
  const { canvas, ctx } = criarCanvas(2048, 128);
  const g = ctx.createLinearGradient(0, 0, 2048, 0);
  g.addColorStop(0, '#0b6b3a');
  g.addColorStop(0.5, '#123d8f');
  g.addColorStop(1, '#0b6b3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 2048, 128);
  ctx.fillStyle = '#ffd21f';
  ctx.fillRect(0, 0, 2048, 8);
  ctx.fillRect(0, 120, 2048, 8);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 64px ${FONTE}`;
  ctx.fillText(texto, 1024, 68);
  ctx.fillStyle = '#ffd21f';
  for (const x of [180, 1868]) {
    ctx.beginPath();
    ctx.arc(x, 64, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  return paraTextura(canvas, { anisotropia: 8 });
}

export function texturaGrade({ cor = '#f2f2f0', furo = '#2a2a2a' } = {}) {
  const { canvas, ctx } = criarCanvas(256, 128);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = furo;
  for (let y = 14; y < 120; y += 16) {
    for (let x = 14; x < 248; x += 16) ctx.fillRect(x - 4, y - 4, 8, 8);
  }
  const s = ctx.createLinearGradient(0, 0, 0, 128);
  s.addColorStop(0, 'rgba(0,0,0,0.25)');
  s.addColorStop(0.3, 'rgba(0,0,0,0)');
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, 256, 128);
  return paraTextura(canvas);
}

export function texturaSombraContato() {
  const { canvas, ctx } = criarCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.6, 'rgba(0,0,0,0.2)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return paraTextura(canvas);
}

export function texturaQuadroTatico() {
  const { canvas, ctx } = criarCanvas(1024, 512);
  ctx.fillStyle = '#f4f4f0';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#2f6b3f';
  ctx.fillRect(60, 50, 904, 412);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(80, 70, 864, 372);
  ctx.beginPath();
  ctx.moveTo(512, 70);
  ctx.lineTo(512, 442);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(512, 256, 60, 0, Math.PI * 2);
  ctx.stroke();
  for (const x of [80, 944]) {
    const dir = x === 80 ? 1 : -1;
    ctx.beginPath();
    ctx.arc(x, 256, 110, -Math.PI / 2, Math.PI / 2, dir < 0);
    ctx.stroke();
  }
  ctx.lineWidth = 7;
  ctx.font = `800 52px ${FONTE}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd21f';
  for (const [x, y] of [[300, 160], [300, 350], [420, 256], [620, 200]]) ctx.fillText('X', x, y);
  ctx.fillStyle = '#ff6b6b';
  for (const [x, y] of [[700, 300], [760, 180], [840, 256]]) ctx.fillText('O', x, y);
  ctx.strokeStyle = '#ffd21f';
  ctx.setLineDash([16, 12]);
  ctx.beginPath();
  ctx.moveTo(430, 256);
  ctx.quadraticCurveTo(560, 330, 880, 256);
  ctx.stroke();
  return paraTextura(canvas);
}

export function texturaFaixa() {
  const { canvas, ctx } = criarCanvas(256, 512);
  const borda = ctx.createLinearGradient(0, 0, 0, 512);
  borda.addColorStop(0, 'rgba(8,8,8,1)');
  borda.addColorStop(0.78, 'rgba(8,8,8,1)');
  borda.addColorStop(1, 'rgba(8,8,8,0)');
  ctx.fillStyle = borda;
  ctx.fillRect(0, 0, 256, 512);

  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(60,60,60,0.35)';
  for (let y = 0; y < 512; y += 6) ctx.fillRect(0, y, 256, 2);
  return paraTextura(canvas);
}

export function texturaCampo(
  { limites, segmentos, arcos, pontos },
  { espessura, raioMarca, faixa, cores, desgastes = [], semente = 3 },
) {
  const largura = limites.maxX - limites.minX;
  const comprimento = limites.maxZ - limites.minZ;
  const pxPorMetro = 1024 / largura;
  const { canvas, ctx } = criarCanvas(1024, Math.round(comprimento * pxPorMetro));
  const px = (x) => (x - limites.minX) * pxPorMetro;
  const pz = (z) => (z - limites.minZ) * pxPorMetro;

  const r = aleatorio(semente);
  const faixas = Math.ceil(comprimento / faixa);
  for (let i = 0; i < faixas; i++) {
    ctx.fillStyle = i % 2 === 0 ? cores.gramaClara : cores.gramaEscura;
    ctx.fillRect(0, pz(limites.minZ + i * faixa), canvas.width, faixa * pxPorMetro + 1);
  }

  const mancha = (x, y, raio, cor, alfa) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, raio);
    g.addColorStop(0, cor.replace('A', alfa));
    g.addColorStop(1, cor.replace('A', 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2);
  };
  for (let i = 0; i < 160; i++) {
    const clara = r() > 0.5;
    mancha(r() * canvas.width, r() * canvas.height, (0.8 + r() * 3.5) * pxPorMetro, clara ? 'rgba(190,210,120,A)' : 'rgba(10,40,15,A)', 0.05 + r() * 0.07);
  }

  const desgaste = new THREE.Color(cores.desgaste);
  const corDesgaste = `rgba(${Math.round(desgaste.r * 255)},${Math.round(desgaste.g * 255)},${Math.round(desgaste.b * 255)},A)`;
  for (const d of desgastes) {
    for (let i = 0; i < 14; i++) {
      const x = px(d.x + (r() - 0.5) * d.raio * 1.4);
      const y = pz(d.z + (r() - 0.5) * d.raio * 1.1);
      mancha(x, y, d.raio * (0.35 + r() * 0.5) * pxPorMetro, corDesgaste, 0.07 + r() * 0.08);
    }
  }

  const meia = (espessura * pxPorMetro) / 2;
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = cores.linha;
  ctx.fillStyle = cores.linha;
  ctx.lineWidth = espessura * pxPorMetro;
  ctx.lineCap = 'butt';
  const limitar = (v, min, max) => Math.min(max - meia, Math.max(min + meia, v));
  for (const { a, b } of segmentos) {
    ctx.beginPath();
    ctx.moveTo(limitar(px(a.x), 0, canvas.width), limitar(pz(a.z), 0, canvas.height));
    ctx.lineTo(limitar(px(b.x), 0, canvas.width), limitar(pz(b.z), 0, canvas.height));
    ctx.stroke();
  }
  for (const { centro, raio, inicio, fim } of arcos) {
    ctx.beginPath();
    ctx.arc(px(centro.x), pz(centro.z), raio * pxPorMetro, inicio, fim);
    ctx.stroke();
  }
  for (const p of pontos) {
    ctx.beginPath();
    ctx.arc(px(p.x), pz(p.z), raioMarca * pxPorMetro, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  granular(ctx, canvas.width, canvas.height, 22, r);
  return paraTextura(canvas, { anisotropia: 16 });
}

function granular(ctx, largura, altura, forca, r) {
  const dados = ctx.getImageData(0, 0, largura, altura);
  const p = dados.data;
  for (let i = 0; i < p.length; i += 4) {
    const n = (r() - 0.5) * forca;
    const verde = n * (0.7 + r() * 0.6);
    p[i] = Math.max(0, Math.min(255, p[i] + n * 0.8));
    p[i + 1] = Math.max(0, Math.min(255, p[i + 1] + verde));
    p[i + 2] = Math.max(0, Math.min(255, p[i + 2] + n * 0.5));
  }
  ctx.putImageData(dados, 0, 0);
}

export function texturaFibras({ semente = 5, repetir }) {
  const L = 256;
  const { canvas, ctx } = criarCanvas(L, L);
  const r = aleatorio(semente);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, L, L);
  ctx.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = r() * L;
    const y = r() * L;
    const comprimento = 3 + r() * 7;
    const angulo = -Math.PI / 2 + (r() - 0.5) * 1.6;
    const tom = Math.round(60 + r() * 140);
    ctx.strokeStyle = `rgb(${tom},${tom},${tom})`;
    ctx.lineWidth = 0.8 + r() * 1.2;
    for (const dx of [-L, 0, L]) {
      for (const dy of [-L, 0, L]) {
        ctx.beginPath();
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx + Math.cos(angulo) * comprimento, y + dy + Math.sin(angulo) * comprimento);
        ctx.stroke();
      }
    }
  }
  const textura = new THREE.CanvasTexture(canvas);
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(repetir.x, repetir.y);
  textura.anisotropy = 8;
  return textura;
}

export function texturaEntorno({ cor, semente = 9, repetir }) {
  const L = 512;
  const { canvas, ctx } = criarCanvas(L, L);
  const r = aleatorio(semente);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, L, L);
  for (let i = 0; i < 40; i++) {
    const x = r() * L;
    const y = r() * L;
    const raio = 30 + r() * 120;
    const clara = r() > 0.5;
    for (const dx of [-L, 0, L]) {
      for (const dy of [-L, 0, L]) {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, raio);
        g.addColorStop(0, clara ? 'rgba(170,190,110,0.08)' : 'rgba(5,25,10,0.12)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - raio, y + dy - raio, raio * 2, raio * 2);
      }
    }
  }
  granular(ctx, L, L, 22, r);
  return paraTextura(canvas, { repetir, anisotropia: 16 });
}

export function texturaBanda({ texto, cor, corDetalhe, repetir }) {
  const { canvas, ctx } = criarCanvas(1024, 128);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = corDetalhe;
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = `800 58px ${FONTE}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 512, 72);
  return paraTextura(canvas, { repetir });
}

export function texturaRede({ repetir }) {
  const { canvas, ctx } = criarCanvas(64, 64);
  ctx.strokeStyle = 'rgba(245,245,245,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 64, 64);
  return paraTextura(canvas, { repetir });
}

export function texturaCeu() {
  const { canvas, ctx } = criarCanvas(4, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#02040a');
  g.addColorStop(0.3, '#060b18');
  g.addColorStop(0.46, '#0e1626');
  g.addColorStop(0.5, '#121a28');
  g.addColorStop(1, '#121a28');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 512);
  return paraTextura(canvas);
}
