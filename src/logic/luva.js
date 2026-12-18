const REFERENCIA = { escuro: 0.35, branco: 0.92, detalhe: 0.85 };

export function rgbDoHex(hex) {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function suave(a, b, x) {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}

export function pesosDoPixel(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const brilho = max / 255;
  const saturacao = max === 0 ? 0 : (max - min) / max;
  const detalhe = suave(0.4, 0.65, saturacao) * suave(0.25, 0.45, brilho);
  const branco = (1 - detalhe) * suave(0.5, 0.75, brilho);
  return { brilho, escuro: 1 - detalhe - branco, branco, detalhe };
}

export function recolorirLuva(dados, cores) {
  const dorso = rgbDoHex(cores.dorso);
  const palma = rgbDoHex(cores.palma);
  const detalhe = rgbDoHex(cores.detalhe);
  for (let i = 0; i < dados.length; i += 4) {
    const p = pesosDoPixel(dados[i], dados[i + 1], dados[i + 2]);
    const kEscuro = p.escuro * Math.min(p.brilho / REFERENCIA.escuro, 1.6);
    const kBranco = p.branco * Math.min(p.brilho / REFERENCIA.branco, 1.05);
    const kDetalhe = p.detalhe * Math.min(p.brilho / REFERENCIA.detalhe, 1.1);
    for (let c = 0; c < 3; c++) {
      dados[i + c] = dorso[c] * kEscuro + palma[c] * kBranco + detalhe[c] * kDetalhe;
    }
  }
  return dados;
}
