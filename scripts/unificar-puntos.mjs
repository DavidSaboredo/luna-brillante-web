// Unifica las imágenes de los puntos: mismo lienzo (4:3), mismo fondo, misma sombra y mismo hilo beige.
// Lee public/puntos3d (los originales no se tocan) y escribe public/muestras.
// Saltea las muestras hechas con IA (scripts/puntos-ia.json), que se suman con scripts/sumar-ia.mjs.
// Uso: node scripts/unificar-puntos.mjs [id id ...]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { recortes, colores, fondoBlanco, fondoPorColor, comoRetazo, comoRecorte, fuentes, separar, porRojo, sinHuecos } from "./ajustes-puntos.mjs";

const ORIGEN = "public/puntos3d";
const DESTINO = process.env.DESTINO_PUNTOS ?? "public/muestras";
const ANCHO = 1000, ALTO = 750;
const CAJA_ANCHO = 880, CAJA_ALTO = 660, RADIO = 22;
const FONDO = [239, 231, 222];

// Rampas de sombra a luz de cada hilo: [luminosidad, r, g, b].
const RAMPAS = {
  marfil: [[0, 74, 48, 28], [0.3, 143, 105, 70], [0.6, 196, 159, 118], [0.72, 212, 178, 138], [0.86, 232, 205, 170], [1, 250, 234, 210]],
  rosa: [[0, 78, 30, 42], [0.3, 143, 70, 82], [0.6, 196, 122, 128], [0.82, 224, 166, 166], [1, 248, 218, 214]],
  salvia: [[0, 46, 52, 38], [0.3, 98, 110, 84], [0.6, 150, 164, 132], [0.82, 190, 202, 174], [1, 232, 238, 222]],
};

const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a, b, v) => { const t = limitar((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function tono(rampa, v) {
  let i = 1;
  while (i < rampa.length - 1 && v > rampa[i][0]) i++;
  const a = rampa[i - 1], b = rampa[i], t = limitar((v - a[0]) / (b[0] - a[0]));
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
}

const gris = async (buffer, w, h, radio) =>
  sharp(buffer, { raw: { width: w, height: h, channels: 1 } }).blur(radio).toColourspace("b-w").raw().toBuffer();

/** Borra las manchas menores a `minimo` píxeles donde `alfa` está de un lado del umbral. */
function limpiarManchas(alfa, w, h, opaco, minimo) {
  const visto = new Uint8Array(w * h), pila = [];
  const es = (i) => alfa[i] > 127 === opaco;
  for (let inicio = 0; inicio < alfa.length; inicio++) {
    if (visto[inicio] || !es(inicio)) continue;
    const zona = [];
    pila.push(inicio); visto[inicio] = 1;
    while (pila.length) {
      const i = pila.pop(), x = i % w;
      zona.push(i);
      for (const v of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (v >= 0 && v < alfa.length && !visto[v] && es(v)) { visto[v] = 1; pila.push(v); }
    }
    if (zona.length < minimo) for (const i of zona) alfa[i] = opaco ? 0 : 255;
  }
}

/** Agrupa los hilos por color para los puntos que se tejen con más de uno. */
function agrupar(cromas, k) {
  const dist = (p, c) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2;
  let centros = [cromas[Math.floor(cromas.length / 2)]];
  while (centros.length < k) {
    let mejor = cromas[0], max = -1;
    for (const p of cromas) { const d = Math.min(...centros.map((c) => dist(p, c))); if (d > max) { max = d; mejor = p; } }
    centros.push(mejor);
  }
  for (let vuelta = 0; vuelta < 14; vuelta++) {
    const suma = centros.map(() => [0, 0, 0]);
    for (const p of cromas) {
      let m = 0;
      for (let c = 1; c < k; c++) if (dist(p, centros[c]) < dist(p, centros[m])) m = c;
      suma[m][0] += p[0]; suma[m][1] += p[1]; suma[m][2]++;
    }
    centros = suma.map((s, i) => (s[2] ? [s[0] / s[2], s[1] / s[2]] : centros[i]));
  }
  // El hilo más neutro (crudo) es el marfil; los demás se ordenan por cuánto se alejan de él.
  return centros.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
}

async function unificar(id) {
  const archivo = fuentes[id] ?? path.join(ORIGEN, `${id}.webp`);
  const meta = await sharp(archivo).metadata();
  const r = recortes[id] ?? [0.012, 0.012, 0.976, 0.976];
  const region = {
    left: Math.round(r[0] * meta.width), top: Math.round(r[1] * meta.height),
    width: Math.floor(r[2] * meta.width), height: Math.floor(r[3] * meta.height),
  };
  const base = await sharp(archivo).ensureAlpha().extract(region).raw().toBuffer({ resolveWithObject: true });
  let { data } = base;
  let w = base.info.width, h = base.info.height;

  // Un retazo llena su rectángulo; una pieza recortada tiene silueta propia.
  const lleno = (x, y) => (data[(y * w + x) * 4 + 3] > 128 ? 1 : 0);
  const lado = (n, f) => { let s = 0; for (let i = 0; i < n; i++) s += f(i); return s / n; };
  const bordes = [lado(w, (i) => lleno(i, 6)), lado(w, (i) => lleno(i, h - 7)), lado(h, (i) => lleno(6, i)), lado(h, (i) => lleno(w - 7, i))];
  const retazo = !comoRecorte.has(id) && !fondoBlanco.has(id) && (comoRetazo.has(id) || Math.min(...bordes) > 0.5);

  let escalado;
  if (retazo) {
    escalado = sharp(data, { raw: { width: w, height: h, channels: 4 } }).resize(CAJA_ANCHO, CAJA_ALTO, { fit: "cover", kernel: "lanczos3" });
  } else {
    let entrada = data;
    if (fondoBlanco.has(id)) {
      entrada = Buffer.from(data);
      for (let i = 0; i < entrada.length; i += 4) {
        const min = Math.min(entrada[i], entrada[i + 1], entrada[i + 2]), max = Math.max(entrada[i], entrada[i + 1], entrada[i + 2]);
        entrada[i + 3] = Math.round(entrada[i + 3] * (1 - suave(212, 238, min) * (1 - suave(12, 30, max - min))));
      }
    }
    const limpio = await sharp(entrada, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
    const justo = await sharp(limpio).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 40 }).png().toBuffer();
    escalado = sharp(justo).resize(CAJA_ANCHO, CAJA_ALTO, { fit: "inside", kernel: "lanczos3" });
  }
  ({ data, info: { width: w, height: h } } = await escalado.raw().toBuffer({ resolveWithObject: true }));

  const n = w * h, alfa = Buffer.alloc(n), lum = new Float32Array(n), hueco = Buffer.alloc(n);
  const porColor = fondoPorColor[id];
  // Saturación típica del hilo: en los hilos de color, lo claro y mucho menos saturado es papel.
  const sat = new Float32Array(n), histSat = new Uint32Array(101);
  for (let i = 0; i < n; i++) {
    const o = i * 4, max = Math.max(data[o], data[o + 1], data[o + 2]);
    sat[i] = max ? (max - Math.min(data[o], data[o + 1], data[o + 2])) / max : 0;
    if (data[o + 3] > 200 && max > 60) histSat[Math.round(sat[i] * 100)]++;
  }
  const totalSat = histSat.reduce((a, b) => a + b, 0);
  let tipica = 0;
  for (let s = 0; tipica < 100 && (s += histSat[tipica]) < totalSat * 0.6; ) tipica++;
  tipica /= 100;
  const deColor = tipica > 0.38;
  const flojo = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 4, R = data[o], G = data[o + 1], B = data[o + 2], max = Math.max(R, G, B), min = Math.min(R, G, B);
    alfa[i] = data[o + 3];
    lum[i] = porRojo.has(id) ? R / 255 : (0.3 * max + 0.7 * (0.35 * R + 0.45 * G + 0.2 * B)) / 255;
    // Por los huecos del calado se ve el papel blanco de la foto: pasa a verse el fondo común.
    let claro = suave(178, 214, min) * (1 - suave(0.09, 0.17, max ? (max - min) / max : 0));
    if (deColor && retazo) {
      claro = Math.max(claro, suave(0.66, 0.8, max / 255) * (1 - suave(0.34 * tipica, 0.5 * tipica, sat[i])));
      flojo[i] = suave(0.5, 0.66, max / 255) * (1 - suave(0.55 * tipica, 0.8 * tipica, sat[i]));
    }
    if (porColor) claro = Math.max(claro, porColor(R, G, B));
    hueco[i] = Math.round(claro * 255);
  }
  if (retazo && !sinHuecos.has(id)) {
    // Solo cuentan los huecos con cuerpo; los brillos finos del hilo se conservan.
    const nucleo = await gris(hueco, w, h, 3.2);
    const cerca = Buffer.alloc(n);
    for (let i = 0; i < n; i++) cerca[i] = nucleo[i] > 205 ? 255 : 0;
    const zona = await gris(cerca, w, h, 5);
    for (let i = 0; i < n; i++) hueco[i] = Math.round(Math.max(hueco[i] * suave(6, 40, zona[i]), flojo[i] * 255 * suave(40, 120, zona[i])));
    const fino = await gris(hueco, w, h, 0.8);
    for (let i = 0; i < n; i++) alfa[i] = Math.round((alfa[i] * (255 - fino[i])) / 255);
    limpiarManchas(alfa, w, h, false, 420);
    limpiarManchas(alfa, w, h, true, 1500);
    const orilla = await gris(alfa, w, h, 1.5);
    for (let i = 0; i < n; i++) alfa[i] = Math.round(255 * suave(125, 225, orilla[i]));
  } else if (!retazo) {
    // Afina apenas la silueta para sacar el filo blanco del recorte.
    const borde = await gris(alfa, w, h, 1.6);
    for (let i = 0; i < n; i++) alfa[i] = Math.min(alfa[i], Math.round(255 * suave(120, 215, borde[i])));
  }

  // Empareja la luz: saca las manchas y los degradés de la foto sin tocar el dibujo del punto.
  if (retazo) {
    const L = Buffer.alloc(n), P = Buffer.alloc(n);
    for (let i = 0; i < n; i++) { P[i] = alfa[i]; L[i] = Math.round(lum[i] * alfa[i]); }
    const [lb, pb] = await Promise.all([gris(L, w, h, 38), gris(P, w, h, 38)]);
    let media = 0, peso = 0;
    for (let i = 0; i < n; i += 7) { media += lum[i] * alfa[i]; peso += alfa[i]; }
    media /= peso || 1;
    for (let i = 0; i < n; i++) if (pb[i] > 20) lum[i] = limitar(lum[i] * (media / Math.max(0.08, lb[i] / pb[i])) ** 0.8);
  }

  // Reparto de hilos: uno solo, o los grupos de color que tiene la técnica.
  const plan = colores[id] ?? ["marfil"];
  const grupos = plan.map(() => new Float32Array(n));
  if (plan.length === 1) grupos[0].fill(1);
  else {
    const croma = (i) => { const o = i * 4, s = Math.max(40, data[o] + data[o + 1] + data[o + 2]); return [(data[o] - data[o + 1]) / s, (0.5 * (data[o] + data[o + 1]) - data[o + 2]) / s]; };
    const muestra = [];
    for (let i = 0; i < n; i += 23) if (alfa[i] > 200 && Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) > 80) muestra.push(croma(i));
    const centros = agrupar(muestra, plan.length);
    const capas = plan.map(() => Buffer.alloc(n));
    for (let i = 0; i < n; i++) {
      const p = croma(i);
      let m = 0, d = Infinity;
      if (separar[id]) m = separar[id](data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
      else centros.forEach((c, j) => { const e = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (e < d) { d = e; m = j; } });
      capas[m][i] = 255;
    }
    const suaves = await Promise.all(capas.map((c) => gris(c, w, h, 2.4)));
    for (let i = 0; i < n; i++) {
      const pesos = suaves.map((s) => (s[i] / 255) ** 3), total = pesos.reduce((a, b) => a + b, 0) || 1;
      pesos.forEach((p, j) => { grupos[j][i] = p / total; });
    }
  }

  // Cada hilo se lleva a la misma escala de luces, para que ninguna muestra quede más oscura que otra.
  const curvas = grupos.map((g) => {
    const hist = new Uint32Array(256);
    let total = 0;
    for (let i = 0; i < n; i++) if (alfa[i] > 200 && g[i] > 0.6) { hist[Math.round(lum[i] * 255)]++; total++; }
    const corte = (p) => { let s = 0; for (let i = 0; i < 256; i++) { s += hist[i]; if (s >= total * p) return i / 255; } return 1; };
    const bajo = corte(0.02), medio = corte(0.5), alto = Math.max(corte(0.985), bajo + 0.12);
    const m = limitar((medio - bajo) / (alto - bajo), 0.12, 0.88);
    const gamma = Math.log(0.69) / Math.log(m);
    return (v) => 0.1 + 0.88 * limitar((v - bajo) / (alto - bajo)) ** limitar(gamma, 0.35, 2.2);
  });

  const salida = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    const c = [0, 0, 0];
    grupos.forEach((g, j) => { if (g[i] > 0.004) { const t = tono(RAMPAS[plan[j]], curvas[j](lum[i])); c[0] += t[0] * g[i]; c[1] += t[1] * g[i]; c[2] += t[2] * g[i]; } });
    salida[i * 4] = c[0]; salida[i * 4 + 1] = c[1]; salida[i * 4 + 2] = c[2]; salida[i * 4 + 3] = alfa[i];
  }
  let pieza = await sharp(salida, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  if (retazo) {
    const marco = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${RADIO}"/></svg>`);
    pieza = await sharp(pieza).composite([{ input: marco, blend: "dest-in" }]).png().toBuffer();
  }

  // Sombra corta y pareja, con la forma de la pieza.
  const left = Math.round((ANCHO - w) / 2), top = Math.round((ALTO - h) / 2);
  const forma = await sharp(pieza).extractChannel(3).raw().toBuffer();
  const lienzo = Buffer.alloc(ANCHO * ALTO);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const Y = y + top + 9; if (Y < ALTO) lienzo[Y * ANCHO + x + left] = forma[y * w + x]; }
  const sombra = await gris(lienzo, ANCHO, ALTO, 9);
  const fondo = Buffer.alloc(ANCHO * ALTO * 3);
  for (let i = 0; i < ANCHO * ALTO; i++) {
    const s = (sombra[i] / 255) * 0.34;
    fondo[i * 3] = FONDO[0] * (1 - s) + 92 * s; fondo[i * 3 + 1] = FONDO[1] * (1 - s) + 72 * s; fondo[i * 3 + 2] = FONDO[2] * (1 - s) + 52 * s;
  }
  await sharp(fondo, { raw: { width: ANCHO, height: ALTO, channels: 3 } })
    .composite([{ input: pieza, left, top }])
    .webp({ quality: 84, effort: 4 })
    .toFile(path.join(DESTINO, `${id}.webp`));
  return retazo;
}

fs.mkdirSync(DESTINO, { recursive: true });
const pedidos = process.argv.slice(2);
const conIA = new Set(JSON.parse(fs.readFileSync("scripts/puntos-ia.json", "utf8")));
const ids = fs.readdirSync(ORIGEN).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)).filter((id) => !conIA.has(id)).filter((id) => !pedidos.length || pedidos.includes(id)).sort();
let retazos = 0;
const cola = [...ids];
await Promise.all(Array.from({ length: 4 }, async () => { for (let id; (id = cola.shift()); ) if (await unificar(id)) retazos++; }));
console.log(`${ids.length} puntos unificados (${retazos} retazos, ${ids.length - retazos} piezas recortadas).`);
