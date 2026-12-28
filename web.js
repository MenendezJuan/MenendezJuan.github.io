// Una sola nube de puntos que cambia de forma mientras bajás.
{
const { azar, ciudad, iceberg, gato, robot, circuito, extra } = window.Puntos, R = window.RETRATO;
const cv = document.getElementById('lienzo'), ctx = cv.getContext('2d'), etiqueta = document.getElementById('etiqueta'), vuelta = document.getElementById('vuelta');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const secciones = [...document.querySelectorAll('main section')], textos = secciones.map(s => s.querySelector('.texto'));
const ids = secciones.map(s => s.id), YO = ids.indexOf('yo'), GATO = ids.indexOf('gato'), VUELTA = ids.indexOf('datos');
const COLOR = { inicio: [253, 243, 225], yo: [255, 226, 205], sistemas: [211, 234, 244], ruido: [255, 239, 205], gato: [255, 224, 168], datos: [226, 240, 222], agente: [64, 48, 107], contacto: [15, 22, 54] };
const FONDOS = ids.map(i => COLOR[i] || extra[i].color);
let W = 0, H = 0, N = 0, escenas = [], colores = [], indice = new Map(), cubos = [], marco = null;
let topes = [], intro = quieto.matches ? 1 : 0, inicio = 0, raton = { x: 0, y: 0, f: 0, meta: 0 }, pedido = 0, suelto = () => 1;

const idc = c => { if (!indice.has(c)) { indice.set(c, colores.length); colores.push(c); } return indice.get(c); };
const suave = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

function preparar() {
  W = innerWidth; H = cv.clientHeight;
  const e = Math.min(devicePixelRatio || 1, 2), chico = W <= 760;
  cv.width = W * e; cv.height = H * e; ctx.setTransform(e, 0, 0, e, 0, 0);
  const paso = Math.max(chico ? 6.5 : 9, Math.sqrt(W * H / 13500));
  const paisaje = noche => {
    const o = [];
    for (let j = 0; j * paso < H; j++) for (let i = 0; i * paso < W; i++) {
      const c = ciudad(i, j, i * paso / W, j * paso / H, W / H, noche);
      if (c) o.push([(i + .5) * paso, (j + .5) * paso, idc(c[0]), paso * .44, c[1]]);
    }
    return o;
  };
  // Los dibujos van a la derecha, o abajo si la pantalla es angosta.
  const lado = chico ? Math.min(W * .88, H * .5) : Math.min(W * .46, H * .8);
  const ox = chico ? (W - lado) / 2 : W * .94 - lado, oy = chico ? H * .93 - lado : (H - lado) / 2;
  const figura = (f, n) => {
    const o = [], s = lado / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const c = f(i, j, (i + .5) / n, (j + .5) / n);
      if (c) o.push([ox + (i + .5) * s, oy + (j + .5) * s, idc(c), s * (f === retrato ? .52 : .45), 0]);
    }
    return o;
  };
  const retrato = (i, j) => Math.hypot(i + .5 - R.n / 2, j + .5 - R.n / 2) < R.n / 2 ? R.colores[R.datos.charCodeAt(j * R.n + i) - 48] : null;
  const n = Math.round(lado / (chico ? 5.6 : 8.4)), felino = figura(gato, n);
  const ruido = felino.map(([, , c, s], k) => [ox + azar(k, 1) * lado, oy + azar(k, 2) * lado, c, s * (.4 + azar(k, 3) * .7), 0]);
  const DIBUJOS = { inicio: () => paisaje(false), yo: () => figura(retrato, R.n), sistemas: () => figura(iceberg, n), ruido: () => ruido, gato: () => felino, datos: () => figura(circuito, n), agente: () => figura(robot, n), contacto: () => paisaje(true) };
  const listas = ids.map(i => DIBUJOS[i] ? DIBUJOS[i]() : figura(extra[i].dibujo, Math.round(n * extra[i].detalle)));
  // La cara queda quieta cuando pasa el mouse; se mueve lo de alrededor.
  suelto = (x, y) => suave((Math.hypot(((x - ox) / lado - .455) / .19, ((y - oy) / lado - .40) / .25) - 1) / .35);
  marco = { x: ox + lado * .01, y: oy + lado * .01 };
  vuelta.style.cssText = `left:${ox}px;top:${oy}px;width:${lado}px;height:${lado}px`;
  N = Math.max(...listas.map(l => l.length));
  escenas = listas.map((l, q) => {
    // Ordenados por franjas: los puntos viajan juntos y no en desorden.
    l = l.map((p, k) => [p, Math.floor(p[0] / (W / 14)) + azar(k, q + 20) * 1.6]).sort((a, b) => a[1] - b[1]).map(p => p[0]);
    const o = { x: new Float32Array(N), y: new Float32Array(N), c: new Uint16Array(N), r: new Float32Array(N), n: new Float32Array(N), s: new Float32Array(N) };
    let previo = -1;
    for (let k = 0; k < N; k++) {
      const m = Math.floor(k * l.length / N), p = l[m];
      o.x[k] = p[0]; o.y[k] = p[1]; o.c[k] = p[2]; o.r[k] = m === previo ? 0 : p[3]; o.n[k] = p[4]; o.s[k] = q === YO ? suelto(p[0], p[1]) : 1; previo = m;
    }
    return o;
  });
  cubos = colores.map(() => []);
  medir();
}
function medir() { topes = secciones.map(s => s.offsetTop); pedir(); }

function dibujar(ahora) {
  pedido = 0;
  if (!inicio) inicio = ahora;
  if (intro < 1) intro = quieto.matches ? 1 : Math.min(1, (ahora - inicio) / 1500);
  raton.f += (raton.meta - raton.f) * .14;
  const y = scrollY, alto = innerHeight;
  let q = 0; while (q < topes.length - 2 && y > topes[q + 1]) q++;
  // Primero se lee, después se transforma.
  let t = (y - topes[q] - (topes[q + 1] - topes[q]) * .32) / ((topes[q + 1] - topes[q]) * .62);
  t = Math.max(0, Math.min(1, t));
  if (quieto.matches) t = t < .5 ? 0 : 1;
  const fondo = FONDOS[q].map((v, k) => Math.round(v + (FONDOS[q + 1][k] - v) * suave(t)));
  document.body.style.backgroundColor = `rgb(${fondo})`;
  ctx.clearRect(0, 0, W, H);
  textos.forEach((d, k) => { d.style.opacity = k === q ? 1 - suave(t * 2.2) : k === q + 1 ? suave(t * 2.2 - 1.2) : 0; d.style.visibility = d.style.opacity === '0' ? 'hidden' : 'visible'; });
  const visible = k => q === k ? 1 - suave(t * 4) : q === k - 1 ? suave(t * 4 - 3) : 0, enGato = visible(GATO);
  vuelta.style.opacity = visible(VUELTA);
  etiqueta.style.opacity = enGato; etiqueta.style.transform = `translate(${marco.x}px,${marco.y}px) translateY(-100%)`;
  // La ciudad entra a medio armar y se completa con el primer scroll.
  const armado = q === 0 ? intro * .62 + Math.min(1, y / (alto * .4)) * .75 : 9;
  const a = escenas[q], b = escenas[q + 1], fuerza = quieto.matches ? 0 : raton.f;
  const cara = q === YO ? 1 - suave(t * 2) : q === YO - 1 ? suave(t * 2 - 1) : 0, base = W <= 760 ? 110 : 170;
  const radio = base + cara * (50 + 125 * (1 - suelto(raton.x, raton.y)));
  for (const c of cubos) c.length = 0;
  for (let k = 0; k < N; k++) {
    const r1 = azar(k, 5), v = (t - r1 * .38) / .62, u = v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
    let r = a.r[k] + (b.r[k] - a.r[k]) * u;
    if (u === 0 && armado < 2) { const g = (armado - a.n[k] * .9 - r1 * .3) / .14 + (quieto.matches ? 9 : 0); r *= g < 0 ? 0 : g > 1 ? 1 : g; }
    if (r < .15) continue;
    const onda = Math.sin(u * Math.PI) * (azar(k, 6) - .5);
    let px = a.x[k] + (b.x[k] - a.x[k]) * u + onda * 110, py = a.y[k] + (b.y[k] - a.y[k]) * u - Math.abs(onda) * 170;
    if (fuerza > .01) {
      const dx = px - raton.x, dy = py - raton.y, d = Math.hypot(dx, dy);
      if (d < radio && d > .01) { const e = (1 - d / radio) ** 2 * (base * .68 + cara * 20) * (.35 + azar(k, 7) * 1.3) * fuerza * (a.s[k] + (b.s[k] - a.s[k]) * u); px += dx / d * e; py += dy / d * e; }
    }
    cubos[u < .5 ? a.c[k] : b.c[k]].push(px, py, r);
  }
  cubos.forEach((c, m) => {
    if (!c.length) return;
    ctx.fillStyle = colores[m]; ctx.beginPath();
    for (let k = 0; k < c.length; k += 3) { ctx.moveTo(c[k] + c[k + 2], c[k + 1]); ctx.arc(c[k], c[k + 1], c[k + 2], 0, 6.2832); }
    ctx.fill();
  });
  if (intro < 1 || Math.abs(raton.meta - raton.f) > .01) pedir();
}
function pedir() { if (!pedido) pedido = requestAnimationFrame(dibujar); }

addEventListener('scroll', pedir, { passive: true });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { raton.x = e.clientX; raton.y = e.clientY; raton.meta = 1; pedir(); } }, { passive: true });
// En el celular, tocar un dibujo también lo dispersa.
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { raton.x = e.clientX; raton.y = e.clientY; raton.meta = 1; pedir(); } }, { passive: true });
for (const fin of ['pointerup', 'pointercancel']) addEventListener(fin, e => { if (e.pointerType !== 'mouse') { raton.meta = 0; pedir(); } }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { raton.meta = 0; pedir(); });
quieto.addEventListener('change', pedir);
let ancho = 0, espera = 0;
addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => innerWidth !== ancho || Math.abs(cv.clientHeight - H) > 4 ? (ancho = innerWidth, preparar()) : medir(), 120); });

const html = document.documentElement, boton = document.getElementById('idioma');
const idioma = l => { html.lang = l; boton.textContent = l === 'es' ? 'English' : 'Español'; };
idioma(location.hash === '#en' || !(navigator.language || 'es').startsWith('es') ? 'en' : 'es');
boton.addEventListener('click', () => idioma(html.lang === 'es' ? 'en' : 'es'));
ancho = innerWidth; preparar();
}
