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

// O placar de madeira da Natal: o ano (ou o resultado) grande e uma linha embaixo.
export function texturaPlacarAno(linha, detalhe) {
  const { canvas, ctx } = criarCanvas(720, 220);
  caixa(ctx, 0, 0, 720, 220, '#101010', 10);
  escreverNoQuadro(ctx, linha, { x: 16, y: 6, w: 688, h: 140, tamanho: 120, peso: 900, cor: '#ffd21f', alinhamento: 'center', meio: true });
  escreverNoQuadro(ctx, detalhe ?? '', { x: 16, y: 148, w: 688, h: 64, tamanho: 40, peso: 800, cor: '#e8e2d2', alinhamento: 'center', meio: true });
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

// ---------- Lugares (túnel v3): superfícies desenhadas para cada memória parecer um lugar ----------

function sorteio(semente) {
  let s = semente >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Manchas suaves por cima de uma superfície (sujeira, umidade, desgaste).
function manchas(ctx, w, h, r, quantas, cores, tamanho = 0.12) {
  for (let i = 0; i < quantas; i++) {
    const x = r() * w;
    const y = r() * h;
    const raio = (0.3 + r()) * tamanho * Math.max(w, h);
    const g = ctx.createRadialGradient(x, y, 0, x, y, raio);
    const cor = cores[Math.floor(r() * cores.length)];
    g.addColorStop(0, cor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2);
  }
}

function grao(ctx, w, h, r, forca = 18) {
  const dados = ctx.getImageData(0, 0, w, h);
  const p = dados.data;
  for (let i = 0; i < p.length; i += 4) {
    const n = (r() - 0.5) * forca;
    p[i] = Math.max(0, Math.min(255, p[i] + n));
    p[i + 1] = Math.max(0, Math.min(255, p[i + 1] + n));
    p[i + 2] = Math.max(0, Math.min(255, p[i + 2] + n));
  }
  ctx.putImageData(dados, 0, 0);
}

// Tijolo aparente de ginásio dos anos 70: fiadas alternadas, tijolos de tons diferentes, argamassa clara.
export function texturaTijolo({ repetir, semente = 21 } = {}) {
  const W = 512;
  const H = 512;
  const { canvas, ctx } = criarCanvas(W, H);
  const r = sorteio(semente);
  ctx.fillStyle = '#b9ab98';
  ctx.fillRect(0, 0, W, H);
  const alt = 32;
  const comp = 96;
  for (let fila = 0; fila < H / alt; fila++) {
    const desloc = fila % 2 ? comp / 2 : 0;
    for (let x = -comp; x < W + comp; x += comp) {
      const t = 0.82 + r() * 0.3;
      const base = [150 * t, 78 * t, 52 * t].map((v) => Math.round(Math.min(255, v + (r() - 0.5) * 18)));
      ctx.fillStyle = `rgb(${base.join(',')})`;
      ctx.fillRect(x + desloc + 3, fila * alt + 3, comp - 6, alt - 6);
    }
  }
  manchas(ctx, W, H, r, 40, ['rgba(40,25,15,0.18)', 'rgba(255,240,220,0.10)'], 0.08);
  grao(ctx, W, H, r, 16);
  return paraTextura(canvas, repetir);
}

// Cobogó de concreto: o desenho vazado; os furos são a luz de fora (vai como emissiveMap também).
export function texturaCobogo({ repetir } = {}) {
  const W = 256;
  const { canvas, ctx } = criarCanvas(W, W);
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(0, 0, W, W);
  ctx.fillStyle = '#a49a8a';
  ctx.strokeStyle = '#7d7466';
  ctx.lineWidth = 3;
  const c = W / 2;
  // Moldura e uma cruz de quatro folhas: o cobogó clássico.
  ctx.fillRect(0, 0, W, 18);
  ctx.fillRect(0, W - 18, W, 18);
  ctx.fillRect(0, 0, 18, W);
  ctx.fillRect(W - 18, 0, 18, W);
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.beginPath();
    ctx.ellipse(c + dx * 52, c + dy * 52, 46, 18, (dx * dy * Math.PI) / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(c, c, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  return paraTextura(canvas, repetir);
}

// Quadra de cimento pintada (verde gasto, linhas brancas). L × P em metros; linhas ao longo de x.
export function texturaQuadra({ largura, profundidade, semente = 31, margens = {} }) {
  // margens (m): lados (onde ficam os gols), frente e tras. A quadra é o retângulo que sobra.
  const { lados = 0.5, frente = 0.5, tras = 0.5 } = margens;
  const px = 64;
  const W = Math.round(largura * px);
  const H = Math.round(profundidade * px);
  const { canvas, ctx } = criarCanvas(W, H);
  const r = sorteio(semente);
  ctx.fillStyle = '#3f6b52';
  ctx.fillRect(0, 0, W, H);
  manchas(ctx, W, H, r, 70, ['rgba(20,40,30,0.18)', 'rgba(200,210,180,0.10)', 'rgba(120,110,90,0.10)'], 0.06);
  ctx.strokeStyle = 'rgba(240,240,230,0.85)';
  ctx.lineWidth = 0.08 * px;
  // O topo do canvas é a frente da sala.
  const x0 = lados * px;
  const x1 = W - lados * px;
  const y0 = frente * px;
  const y1 = H - tras * px;
  const ym = (y0 + y1) / 2;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.beginPath();
  ctx.moveTo(W / 2, y0);
  ctx.lineTo(W / 2, y1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, ym, 1.2 * px, 0, Math.PI * 2);
  ctx.stroke();
  const area = Math.min(2.8 * px, (y1 - y0) / 2 - 0.15 * px, (x1 - x0) / 2 - 0.6 * px);
  for (const lado of [0, 1]) {
    const xg = lado ? x1 : x0;
    ctx.beginPath();
    ctx.arc(xg, ym, area, lado ? Math.PI / 2 : -Math.PI / 2, lado ? (3 * Math.PI) / 2 : Math.PI / 2);
    ctx.stroke();
  }
  grao(ctx, W, H, r, 22);
  return paraTextura(canvas);
}

// Concreto aparente (arquibancada, rodapé), com marcas de forma e manchas de umidade.
export function texturaConcreto({ repetir, semente = 41, cor = '#9b978f' } = {}) {
  const W = 256;
  const { canvas, ctx } = criarCanvas(W, W);
  const r = sorteio(semente);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, W, W);
  manchas(ctx, W, W, r, 30, ['rgba(40,40,35,0.16)', 'rgba(255,255,250,0.10)'], 0.12);
  ctx.strokeStyle = 'rgba(60,55,50,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, W / 2);
  ctx.lineTo(W, W / 2);
  ctx.stroke();
  grao(ctx, W, W, r, 26);
  return paraTextura(canvas, repetir);
}

// Muro caiado (cal branca) com o reboco descascando e o tijolo aparecendo; barra de terra embaixo.
export function texturaCaiado({ repetir, semente = 51 } = {}) {
  const W = 512;
  const { canvas, ctx } = criarCanvas(W, W);
  const r = sorteio(semente);
  ctx.fillStyle = '#ece6d8';
  ctx.fillRect(0, 0, W, W);
  manchas(ctx, W, W, r, 50, ['rgba(150,130,100,0.10)', 'rgba(255,255,255,0.18)'], 0.1);
  // Reboco caído: poucas falhas de contorno irregular, com o tijolo velho aparecendo.
  for (let i = 0; i < 4; i++) {
    const cx = r() * W;
    const cy = 40 + r() * W * 0.6;
    const raio = 18 + r() * 40;
    ctx.beginPath();
    for (let a = 0; a <= 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const rr = raio * (0.55 + r() * 0.6);
      const x = cx + Math.cos(ang) * rr * 1.6;
      const y = cy + Math.sin(ang) * rr * 0.8;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(176,128,96,0.75)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,190,170,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Escorridos de chuva, de cima para baixo.
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    const g2 = ctx.createLinearGradient(0, 0, 0, W * (0.3 + r() * 0.5));
    g2.addColorStop(0, 'rgba(90,85,70,0.16)');
    g2.addColorStop(1, 'rgba(90,85,70,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(x, 0, 2 + r() * 8, W);
  }
  const g = ctx.createLinearGradient(0, W * 0.8, 0, W);
  g.addColorStop(0, 'rgba(120,95,65,0)');
  g.addColorStop(1, 'rgba(120,95,65,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, W * 0.8, W, W * 0.2);
  grao(ctx, W, W, r, 14);
  return paraTextura(canvas, repetir);
}

// Chão de terra batida, com pedrinhas e marcas de pés.
export function texturaTerra({ repetir, semente = 61 } = {}) {
  const W = 512;
  const { canvas, ctx } = criarCanvas(W, W);
  const r = sorteio(semente);
  ctx.fillStyle = '#9c7a55';
  ctx.fillRect(0, 0, W, W);
  manchas(ctx, W, W, r, 80, ['rgba(70,50,30,0.22)', 'rgba(200,170,120,0.18)', 'rgba(120,100,70,0.15)'], 0.07);
  for (let i = 0; i < 500; i++) {
    const v = 90 + r() * 120;
    ctx.fillStyle = `rgba(${v},${v * 0.85},${v * 0.65},0.7)`;
    ctx.beginPath();
    ctx.arc(r() * W, r() * W, 0.8 + r() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  grao(ctx, W, W, r, 24);
  return paraTextura(canvas, repetir);
}

// Céu de fim de tarde (de cima para baixo), para os lugares abertos quando acendem.
export function texturaCeuTarde({ topo = '#4f6f9a', meio = '#d9a877', horizonte = '#f2d3a0' } = {}) {
  const { canvas, ctx } = criarCanvas(4, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, topo);
  g.addColorStop(0.42, meio);
  g.addColorStop(0.5, horizonte);
  g.addColorStop(0.52, '#3b3328');
  g.addColorStop(1, '#2a241c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 512);
  return paraTextura(canvas);
}

// Faixa de pano pintada à mão, pendurada na parede (ambientação, não placa de conteúdo).
export function texturaFaixaPano(texto, { fundo = '#f4ecd8', tinta = '#1d4f91', largura = 2048, altura = 320 } = {}) {
  const { canvas, ctx } = criarCanvas(largura, altura);
  const r = sorteio(71);
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, largura, altura);
  manchas(ctx, largura, altura, r, 20, ['rgba(120,100,60,0.10)'], 0.2);
  // O texto encolhe até caber na faixa, com folga nas pontas.
  let tamanho = Math.round(altura * 0.46);
  ctx.font = `800 ${tamanho}px "Trebuchet MS", ${FONTE}`;
  while (tamanho > 12 && ctx.measureText(texto).width > largura * 0.9) {
    tamanho -= 2;
    ctx.font = `800 ${tamanho}px "Trebuchet MS", ${FONTE}`;
  }
  ctx.fillStyle = tinta;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, largura / 2, altura / 2 + 4);
  ctx.strokeStyle = 'rgba(80,60,30,0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, largura - 12, altura - 12);
  grao(ctx, largura, altura, r, 10);
  return paraTextura(canvas);
}

// Fachada de instituto de ensino antigo: dois andares de janelas altas de madeira com arco,
// porta central, cornija e barrado. Fica atrás do muro do pátio (troca-se por foto real se houver).
export function texturaFachada({ semente = 81 } = {}) {
  const W = 2048;
  const H = 896;
  const { canvas, ctx } = criarCanvas(W, H);
  const r = sorteio(semente);
  ctx.fillStyle = '#e6d9bc';
  ctx.fillRect(0, 0, W, H);
  manchas(ctx, W, H, r, 60, ['rgba(140,115,80,0.12)', 'rgba(255,255,245,0.14)', 'rgba(90,80,60,0.08)'], 0.08);
  ctx.fillStyle = '#c9b48f';
  ctx.fillRect(0, 0, W, 70);
  ctx.fillStyle = '#b8a27c';
  ctx.fillRect(0, 70, W, 16);
  ctx.fillRect(0, H * 0.5 - 8, W, 18);
  ctx.fillStyle = '#9b8763';
  ctx.fillRect(0, H - 90, W, 90);
  const janela = (cx, topo, w, h, porta = false) => {
    ctx.fillStyle = '#f4efe2';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 - 14, topo + h + 10);
    ctx.lineTo(cx - w / 2 - 14, topo + w / 2);
    ctx.arc(cx, topo + w / 2, w / 2 + 14, Math.PI, 0);
    ctx.lineTo(cx + w / 2 + 14, topo + h + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = porta ? '#4a3322' : '#3f5f46';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, topo + h);
    ctx.lineTo(cx - w / 2, topo + w / 2);
    ctx.arc(cx, topo + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(cx + w / 2, topo + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,25,20,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, topo + 10);
    ctx.lineTo(cx, topo + h);
    for (let k = 1; k < 4; k++) {
      ctx.moveTo(cx - w / 2, topo + w / 2 + ((h - w / 2) * k) / 4);
      ctx.lineTo(cx + w / 2, topo + w / 2 + ((h - w / 2) * k) / 4);
    }
    ctx.stroke();
    if (!porta) {
      ctx.fillStyle = '#d8cbb0';
      ctx.fillRect(cx - w / 2 - 20, topo + h + 8, w + 40, 14);
    }
  };
  const n = 9;
  for (let k = 0; k < n; k++) {
    const cx = (W / n) * (k + 0.5);
    janela(cx, 130, 96, 250);
    if (k === Math.floor(n / 2)) janela(cx, H * 0.5 + 70, 150, H * 0.5 - 160, true);
    else janela(cx, H * 0.5 + 70, 96, 250);
  }
  grao(ctx, W, H, r, 12);
  return paraTextura(canvas);
}

// Gramado sintético em faixas, com grão (campo de futebol de cinco).
export function texturaGramado({ largura, profundidade, faixa = 1.6, semente = 91, cores = ['#2f7a3c', '#2a6e36'] }) {
  const px = 48;
  const W = Math.round(largura * px);
  const H = Math.round(profundidade * px);
  const { canvas, ctx } = criarCanvas(W, H);
  const r = sorteio(semente);
  for (let i = 0; i * faixa * px < H; i++) {
    ctx.fillStyle = i % 2 ? cores[0] : cores[1];
    ctx.fillRect(0, i * faixa * px, W, faixa * px + 1);
  }
  manchas(ctx, W, H, r, 60, ['rgba(10,40,15,0.12)', 'rgba(160,200,120,0.08)'], 0.06);
  grao(ctx, W, H, r, 20);
  return paraTextura(canvas);
}

// Céu de noite com o brilho dos refletores perto do horizonte.
export function texturaCeuNoite() {
  const { canvas, ctx } = criarCanvas(4, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#05070f');
  g.addColorStop(0.3, '#0b1222');
  g.addColorStop(0.46, '#2a2c3a');
  g.addColorStop(0.5, '#4a4642');
  g.addColorStop(0.52, '#141414');
  g.addColorStop(1, '#0c0c0c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 512);
  return paraTextura(canvas);
}

// Cortina de palco: dobras verticais com luz e sombra alternadas, barra mais escura embaixo.
export function texturaCortina({ repetir, cor = '#6e1f24' } = {}) {
  const W = 256;
  const H = 256;
  const { canvas, ctx } = criarCanvas(W, H);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  const dobras = 6;
  for (let k = 0; k <= dobras * 2; k++) g.addColorStop(k / (dobras * 2), k % 2 ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.10)');
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const r = sorteio(71);
  grao(ctx, W, H, r, 10);
  return paraTextura(canvas, repetir);
}

// Painel acústico de auditório: placas de tecido com frisos entre elas.
export function texturaPainelAcustico({ repetir, cor = '#3b4250' } = {}) {
  const W = 256;
  const { canvas, ctx } = criarCanvas(W, W);
  const r = sorteio(77);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, W, W);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 3;
  for (const x of [0, W / 2]) {
    ctx.beginPath();
    ctx.moveTo(x + 1, 0);
    ctx.lineTo(x + 1, W);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, W - 2);
  ctx.lineTo(W, W - 2);
  ctx.stroke();
  grao(ctx, W, W, r, 14);
  return paraTextura(canvas, repetir);
}

// Bandeiras desenhadas de forma simples (sem brasões nem textos), para a torcida.
export function texturaBandeira(pais) {
  const W = 192;
  const H = 128;
  const { canvas, ctx } = criarCanvas(W, H);
  if (pais === 'brasil') {
    ctx.fillStyle = '#1e8f4e';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd21f';
    ctx.beginPath();
    ctx.moveTo(W / 2, 12);
    ctx.lineTo(W - 16, H / 2);
    ctx.lineTo(W / 2, H - 12);
    ctx.lineTo(16, H / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d3f8f';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 30, 0, Math.PI * 2);
    ctx.fill();
  } else if (pais === 'argentina') {
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k === 1 ? '#ffffff' : '#74acdf';
      ctx.fillRect(0, (k * H) / 3, W, H / 3);
    }
    ctx.fillStyle = '#f6b40e';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 11, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Grécia: nove listras azuis e brancas e a cruz no canto.
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = k % 2 ? '#ffffff' : '#0d5eaf';
      ctx.fillRect(0, (k * H) / 9, W, H / 9 + 1);
    }
    const q = (5 * H) / 9;
    ctx.fillStyle = '#0d5eaf';
    ctx.fillRect(0, 0, q, q);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, (2 * H) / 9, q, H / 9);
    ctx.fillRect((2 * H) / 9, 0, H / 9, q);
  }
  return paraTextura(canvas);
}

export function texturaGranulado({ repetir, semente = 103 } = {}) {
  const W = 256;
  const { canvas, ctx } = criarCanvas(W, W);
  const r = sorteio(semente);
  ctx.fillStyle = '#e9e7e3';
  ctx.fillRect(0, 0, W, W);
  manchas(ctx, W, W, r, 26, ['rgba(70,60,50,0.14)', 'rgba(255,255,255,0.22)'], 0.09);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = r() > 0.45 ? `rgba(60,48,38,${0.1 + r() * 0.22})` : `rgba(255,252,244,${0.15 + r() * 0.3})`;
    const t = 1 + r() * 2.2;
    ctx.fillRect(r() * W, r() * W, t, t);
  }
  grao(ctx, W, W, r, 34);
  return paraTextura(canvas, repetir);
}

export function texturaChapaPintada({ repetir, semente = 107, cor = '#d9701f' } = {}) {
  const W = 512;
  const { canvas, ctx } = criarCanvas(W, W);
  const r = sorteio(semente);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, W, W);
  manchas(ctx, W, W, r, 24, ['rgba(60,25,5,0.20)', 'rgba(255,215,170,0.14)'], 0.12);
  manchas(ctx, W, W, r, 16, ['rgba(196,190,178,0.55)'], 0.035);
  for (let i = 0; i < 70; i++) {
    const x = r() * W;
    const y = r() * W;
    const a = r() * Math.PI;
    const comp = 8 + r() * 46;
    ctx.strokeStyle = r() > 0.5 ? `rgba(92,58,38,${0.25 + r() * 0.4})` : `rgba(214,208,198,${0.2 + r() * 0.35})`;
    ctx.lineWidth = 0.6 + r() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * comp, y + Math.sin(a) * comp);
    ctx.stroke();
  }
  grao(ctx, W, W, r, 12);
  return paraTextura(canvas, repetir);
}

export function texturaSacoCimento({ semente = 109 } = {}) {
  const W = 512;
  const H = 768;
  const { canvas, ctx } = criarCanvas(W, H);
  const r = sorteio(semente);
  ctx.fillStyle = '#cdb994';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2d5f54';
  ctx.fillRect(0, 150, W, 190);
  ctx.fillStyle = '#e8b53a';
  ctx.fillRect(0, 340, W, 18);
  const centro = { x: 60, w: W - 120, alinhamento: 'center', meio: true };
  escreverNoQuadro(ctx, 'CIMENTO', { ...centro, y: 160, h: 170, tamanho: 84, peso: 900, cor: '#f6f0e0' });
  escreverNoQuadro(ctx, 'CP II', { ...centro, y: 385, h: 90, tamanho: 62, peso: 800, cor: '#2d5f54' });
  escreverNoQuadro(ctx, '50 kg', { ...centro, y: 480, h: 90, tamanho: 58, peso: 800, cor: '#4a3b28' });
  for (const y of [22, H - 26]) {
    ctx.fillStyle = '#efe6d2';
    ctx.fillRect(0, y - 10, W, 24);
    ctx.strokeStyle = '#8a7350';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(0, y + 2);
    ctx.lineTo(W, y + 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (let i = 0; i < 46; i++) {
    const x = r() * W;
    const y = r() * H;
    const a = (r() - 0.5) * 1.4 + (r() > 0.5 ? 0 : Math.PI / 2);
    const comp = 24 + r() * 90;
    ctx.strokeStyle = r() > 0.5 ? 'rgba(70,52,30,0.20)' : 'rgba(255,246,224,0.28)';
    ctx.lineWidth = 1 + r() * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * comp * 0.5 + 8, y + Math.sin(a) * comp * 0.5 - 8, x + Math.cos(a) * comp, y + Math.sin(a) * comp);
    ctx.stroke();
  }
  manchas(ctx, W, H, r, 26, ['rgba(225,222,214,0.45)', 'rgba(80,60,35,0.14)'], 0.07);
  grao(ctx, W, H, r, 14);
  return paraTextura(canvas);
}
