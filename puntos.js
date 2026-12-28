// Dibujos hechos de puntos. Lo usan la web y el generador de imágenes del README.
(function (raiz) {
// Azar fijo: la misma celda da siempre el mismo valor entre 0 y 1.
function azar(x, y) {
  let n = Math.imul(x + 11, 374761393) ^ Math.imul(y + 7, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const DIA = { cielo: ['#f5dcb4', '#f8cd96'], sol: '#f0653f', lejos: ['#a9b8dc', '#98a9d2'], cerca: ['#5468a6', '#475a97'], ventana: '#ffd98a', obelisco: ['#fffdf6', '#e4d3bd'], rio: ['#5b93bd', '#4a82ae'], reflejo: '#f58a5f', flor: ['#9a72d6', '#8359c4', '#b793e6'], tronco: '#4b365c', pasto: ['#2d7a62', '#246652'], flores: '#ffc24d' };
const NOCHE = { cielo: ['#5a6bb0', '#c9d3ff'], sol: '#fbeab4', lejos: ['#2b3a77', '#26346d'], cerca: ['#3c4e98', '#34458b'], ventana: '#ffc85c', obelisco: ['#fff6dd', '#c8bfae'], rio: ['#23356f', '#1c2c61'], reflejo: '#f3dc9c', flor: ['#7450bd', '#6241a8', '#8c69d3'], tronco: '#2b2144', pasto: ['#1b4a4c', '#153d41'], flores: '#ffb347' };

// Buenos Aires. X va en alturas de pantalla para que nada se estire. Devuelve [color, orden].
function ciudad(i, j, x, y, prop, noche) {
  const c = noche ? NOCHE : DIA, r = azar(i, j), X = x * prop, k = Math.min(1, 0.55 + prop * 0.3);
  const obX = prop * 0.68, solX = noche ? prop * 0.91 : obX, solY = noche ? (prop < 0.8 ? 0.49 : 0.4) : 0.57, solR = (noche ? 0.075 : 0.16) * k;
  const copa = (cx, cy, rad) => {
    const a = Math.atan2(y - cy, X - cx), d = Math.hypot(X - cx, (y - cy) * 1.25);
    return d < rad * (0.86 + 0.1 * Math.sin(a * 7 + cx * 9) + 0.12 * r) && r > 0.05;
  };
  const suelo = 0.93 - 0.018 * Math.sin(X * 4 + 0.6);
  if (y > suelo) return [r > 0.94 ? c.flores : r > 0.88 ? c.flor[2] : c.pasto[r > 0.5 ? 0 : 1], 0];
  for (const [cx, cy, rad] of [[0.13 * k, 0.72, 0.17 * k], [prop - 0.07 * k, 0.78, 0.13 * k]]) {
    if (copa(cx, cy, rad)) return [c.flor[r > 0.75 ? 2 : y > cy + rad * 0.15 || X > cx + rad * 0.4 ? 1 : 0], 0.2];
    if (Math.abs(X - cx - (0.93 - y) * 0.08) < 0.011 && y > cy) return [c.tronco, 0.1];
  }
  const base = 0.815;
  if (y > base) {
    const ancho = (noche ? 0.05 : solR) * (0.35 + (y - base) * 5);
    if (Math.abs(X - solX) < ancho && r > 0.45 && j % 2) return [c.reflejo, 0.35];
    return r > 0.06 ? [c.rio[(j + (r > 0.7 ? 1 : 0)) % 2], 0.3] : null;
  }
  // Obelisco, delante del sol.
  const punta = 0.445, dx = X - obX, medio = 0.03 * k;
  const w = y < punta ? 0 : y < punta + 0.035 ? medio * 0.72 * (y - punta) / 0.035 : medio * (0.72 + 0.28 * (y - punta) / (base - punta));
  if (Math.abs(dx) < w) return [c.obelisco[dx > w * 0.3 ? 1 : 0], 0.2];
  if (Math.abs(dx) < medio * 2 && y > base - 0.022) return [c.obelisco[1], 0.2];
  // Edificios: dos filas de torres de alto fijo.
  const torre = (paso, min, extra, s) => { const b = Math.floor(X / paso); return base - min - extra * azar(b, s) * (Math.abs((b + 0.5) * paso - obX) < 0.12 * k ? 0.25 : 1); };
  if (y > torre(0.062, 0.035, 0.13, 3)) {
    const luz = i % 2 && j % 2 && azar(i * 3, j * 5) > (noche ? 0.45 : 0.72);
    return [luz ? c.ventana : c.cerca[Math.floor(X / 0.062) & 1], 0.5];
  }
  if (y > torre(0.047, 0.07, 0.17, 8)) return [noche && azar(i, j + 90) > 0.9 ? c.ventana : c.lejos[Math.floor(X / 0.047) & 1], 0.6];
  const s = Math.hypot(X - solX, y - solY);
  if (s < solR) return [c.sol, 0.12];
  if (noche) return r > 0.972 && (y > 0.42 || x > 0.84) ? [c.cielo[r > 0.985 ? 1 : 0], 0.85] : null;
  return y > 0.42 + 0.2 * r ? [c.cielo[s < solR * 1.55 ? 1 : 0], 0.85] : null;
}

const elipse = (x, y, cx, cy, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 < 1;
const caja = (x, y, cx, cy, a, b, q) => Math.max(Math.abs(x - cx) - a + q, 0) ** 2 + Math.max(Math.abs(y - cy) - b + q, 0) ** 2 < q * q;
function poligono(x, y, p) {
  let d = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [c, e] = p[j];
    if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) d = !d;
  }
  return d;
}
// Los que siguen van en un cuadrado de 0 a 1 y devuelven un color.
const PUNTA = [[0.3, 0.36], [0.4, 0.2], [0.47, 0.23], [0.56, 0.07], [0.66, 0.21], [0.75, 0.36]];
const HIELO = [[0.17, 0.4], [0.85, 0.4], [0.92, 0.53], [0.8, 0.68], [0.72, 0.83], [0.55, 0.97], [0.42, 0.88], [0.28, 0.76], [0.1, 0.56]];
function iceberg(i, j, x, y) {
  const r = azar(i, j), agua = 0.38 + 0.008 * Math.sin(x * 26);
  if (y < agua) return poligono(x, y, PUNTA) ? (x > 0.56 + (y - 0.07) * 0.1 ? '#b9d9ec' : '#ffffff') : null;
  if (y < agua + 0.018) return '#2f78ad';
  if (poligono(x, y, HIELO)) return x - 0.12 * Math.sin(y * 9) > 0.62 ? '#3f8fc4' : x - 0.1 * Math.sin(y * 13) > 0.38 ? '#62aeda' : '#8fcbea';
  return r > 0.55 + y * 0.42 ? (r > 0.9 ? '#2f78ad' : '#9ccbe2') : null;
}
function gato(i, j, x, y) {
  // Recuadro de etiquetado.
  const b = Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5));
  if (b > 0.47 && b < 0.49) return (i + j) % 3 ? '#3b2a5c' : null;
  const e = Math.abs(x - 0.5);
  if (e > 0.055 && e < 0.15 && elipse(e, y, 0.105 + 0.055, 0.5, 0.056, 0.062)) return elipse(e, y, 0.16, 0.5, 0.017, 0.05) ? '#2a1c3f' : '#7bc47f';
  if (elipse(e, y, 0.16, 0.5, 0.056, 0.062)) return elipse(e, y, 0.16, 0.5, 0.017, 0.05) ? '#2a1c3f' : '#7bc47f';
  if (y > 0.585 && y < 0.625 && e < (0.625 - y) * 0.9) return '#e2587a';
  if (y > 0.625 && y < 0.7 && (e < 0.007 || Math.abs(Math.hypot(e - 0.045, y - 0.655) - 0.043) < 0.009 && y > 0.655)) return '#5b2c23';
  if (e > 0.17 && e < 0.42 && y > 0.58 && y < 0.72 && [0.605, 0.645, 0.685].some((h, n) => Math.abs(y - h - (e - 0.17) * (n - 1) * 0.22) < 0.006)) return '#fffaf0';
  if (elipse(e, y, 0.055, 0.665, 0.095, 0.075)) return '#fff3df';
  const cabeza = elipse(x, y, 0.5, 0.55, 0.32, 0.29);
  if (cabeza) {
    if (y < 0.39 && (e < 0.014 || Math.abs(e - 0.06) < 0.013 && y < 0.36)) return '#b9481c';
    if (e > 0.21 && [0.5, 0.56].some(h => Math.abs(y - h - (e - 0.2) * 0.25) < 0.011)) return '#b9481c';
    return e > 0.2 && x > 0.5 ? '#e2702b' : '#f08a3c';
  }
  if (poligono(e, y, [[0.1, 0.34], [0.265, 0.13], [0.3, 0.46]])) return poligono(e, y, [[0.16, 0.33], [0.25, 0.2], [0.265, 0.4]]) ? '#f7b7a8' : '#e2702b';
  return null;
}
function robot(i, j, x, y) {
  const e = Math.abs(x - 0.5);
  if (elipse(x, y, 0.5, 0.07, 0.035, 0.035)) return '#ffcf5c';
  if (e < 0.01 && y > 0.07 && y < 0.18) return '#cdbdf5';
  if (caja(x, y, 0.5, 0.33, 0.2, 0.1, 0.05)) return elipse(e, y, 0.085, 0.325, 0.03, 0.037) ? '#6ff0cf' : e < 0.045 && Math.abs(y - 0.39 + e * e * 6) < 0.009 ? '#6ff0cf' : '#241a48';
  if (caja(x, y, 0.5, 0.33, 0.25, 0.15, 0.08)) return x > 0.67 ? '#a78fe8' : '#cdbdf5';
  if (e > 0.25 && e < 0.29 && Math.abs(y - 0.33) < 0.05) return '#ffcf5c';
  if (e < 0.05 && y > 0.47 && y < 0.52) return '#7f68c9';
  if (caja(x, y, 0.5, 0.655, 0.2, 0.145, 0.06)) {
    if (caja(x, y, 0.5, 0.65, 0.11, 0.07, 0.02)) return y < 0.625 ? '#ff7d5c' : y < 0.665 ? (x < 0.55 ? '#6ff0cf' : '#241a48') : (x < 0.46 ? '#ffcf5c' : '#241a48');
    return x > 0.64 ? '#a78fe8' : '#cdbdf5';
  }
  // Un brazo saluda, el otro cuelga.
  const tramo = (x1, y1, x2, y2, g) => { const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2))); return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)) < g; };
  if (elipse(x, y, 0.9, 0.36, 0.048, 0.048) || elipse(x, y, 0.2, 0.79, 0.045, 0.045)) return '#ffcf5c';
  if (tramo(0.72, 0.58, 0.84, 0.55, 0.026) || tramo(0.84, 0.55, 0.9, 0.38, 0.026) || tramo(0.28, 0.58, 0.2, 0.76, 0.026)) return '#7f68c9';
  if (Math.abs(e - 0.1) < 0.035 && y > 0.8 && y < 0.9) return '#7f68c9';
  if (caja(e, y, 0.115, 0.925, 0.075, 0.03, 0.025)) return '#ffcf5c';
  return y > 0.955 && y < 0.985 && azar(i, j) > 0.35 && e < 0.36 ? '#574591' : null;
}
// Cómo se entrena una IA: datos, personas, control y modelo, en ronda.
function circuito(i, j, x, y) {
  const dx = x - 0.5, dy = y - 0.5, d = Math.hypot(dx, dy);
  const nodos = [[0.5, 0.16, '#e8743b'], [0.84, 0.5, '#8359c4'], [0.5, 0.84, '#e2587a'], [0.16, 0.5, '#1f7a68']];
  for (let k = 0; k < 4; k++) {
    const [cx, cy, c] = nodos[k], u = (x - cx) / 0.125, v = (y - cy) / 0.125, q = Math.hypot(u, v), e = Math.abs(u);
    if (q > 1.18) continue;
    if (q > 1) return null;
    const dibujo = [
      e < 0.5 && (Math.abs(v + 0.42) < 0.15 || Math.abs(v) < 0.15 || Math.abs(v - 0.42) < 0.15),
      elipse(u, v, 0, -0.3, 0.27, 0.27) || (v > 0.08 && v < 0.6 && elipse(u, v, 0, 0.6, 0.52, 0.5)),
      Math.abs(u + v - 0.02) < 0.2 && u > -0.12 && u < 0.62 && v < 0.35 || Math.abs(v - u - 0.38) < 0.2 && u > -0.6 && u <= 0.02,
      Math.max(e, Math.abs(v)) < 0.42 && !(Math.max(e, Math.abs(v)) < 0.17) || (Math.max(e, Math.abs(v)) < 0.64 && (Math.abs(e - 0.24) < 0.08 || Math.abs(Math.abs(v) - 0.24) < 0.08)),
    ][k];
    return dibujo ? '#fff6dd' : c;
  }
  // Flechas en el sentido de las agujas del reloj.
  const g = ((Math.atan2(dy, dx) * 180 / Math.PI + 450) % 90), punta = g > 44 && g < 62;
  const ancho = punta ? 0.062 * (62 - g) / 18 : 0.017;
  if (Math.abs(d - 0.34) < ancho && !(g >= 62 && g < 65)) return '#3b2a5c';
  return null;
}
raiz.Puntos = { azar, ciudad, iceberg, gato, robot, circuito, poligono, extra: {} };
})(typeof window === 'undefined' ? globalThis : window);
