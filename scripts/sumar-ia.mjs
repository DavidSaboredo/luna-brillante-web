// Pone en la app las muestras hechas con IA: mismo encuadre y mismo tono de hilo y de fondo.
// Uso: node scripts/sumar-ia.mjs <carpeta con id.webp>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ORIGEN = process.argv[2], DESTINO = "public/muestras", LISTA = "scripts/puntos-ia.json";
const ANCHO = 1000, ALTO = 750, OCUPA = 0.88;
const FONDO = [239, 231, 222], HILO = [212, 178, 138];

const mediana = (v) => v.sort((a, b) => a - b)[v.length >> 1] ?? 0;

async function sumar(id) {
  const { data, info: { width: w, height: h } } = await sharp(path.join(ORIGEN, `${id}.webp`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // El hilo es más saturado que el fondo claro.
  const esHilo = (i) => { const a = Math.max(data[i], data[i + 1], data[i + 2]), b = Math.min(data[i], data[i + 1], data[i + 2]); return a > 0 && (a - b) / a > 0.2; };
  const cols = new Uint32Array(w), filas = new Uint32Array(h), hilo = [[], [], []], fondo = [[], [], []];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3, s = esHilo(i);
    if (s) { cols[x]++; filas[y]++; }
    if ((x + y * 3) % 11 === 0) {
      if (s) hilo.forEach((v, c) => v.push(data[i + c]));
      else if (x < w * 0.04 || x > w * 0.96 || y < h * 0.04 || y > h * 0.96) fondo.forEach((v, c) => v.push(data[i + c]));
    }
  }
  const tramo = (a, min) => { let i = 0, j = a.length - 1; while (i < j && a[i] < min) i++; while (j > i && a[j] < min) j--; return [i, j]; };
  const [x0, x1] = tramo(cols, h * 0.03), [y0, y1] = tramo(filas, w * 0.03);
  // Mismo tamaño de muestra en el cuadro; nunca se sale de la foto.
  const ancho = Math.min(w, h * (4 / 3), Math.max((x1 - x0) / OCUPA, ((y1 - y0) / OCUPA) * (4 / 3))), alto = (ancho * 3) / 4;
  const ubicar = (centro, t, max) => Math.floor(Math.min(Math.max(0, centro - t / 2), max - t));
  const region = { left: ubicar((x0 + x1) / 2, ancho, w), top: ubicar((y0 + y1) / 2, alto, h), width: Math.floor(ancho), height: Math.floor(alto) };
  // Lleva la mediana del hilo y la del fondo al tono común.
  // El contraste es el mismo en los tres canales: si difiere, las sombras se tiñen de verde o rosa.
  const mh = hilo.map(mediana), mf = fondo.map(mediana);
  const a = [0, 1, 2].reduce((s, c) => s + Math.min(1.35, Math.max(0.75, (FONDO[c] - HILO[c]) / Math.max(1, mf[c] - mh[c]))), 0) / 3;
  const b = mh.map((m, c) => HILO[c] - a * m), resto = mf.map((m, c) => FONDO[c] - (a * m + b[c]));
  // Lo que le falta al fondo para llegar a su tono se suma solo en el fondo (poco saturado), sin tocar el hilo.
  for (let i = 0; i < data.length; i += 3) {
    const mx = Math.max(data[i], data[i + 1], data[i + 2]), sat = mx ? (mx - Math.min(data[i], data[i + 1], data[i + 2])) / mx : 1;
    const t = Math.min(1, Math.max(0, (0.24 - sat) / 0.12)), peso = t * t * (3 - 2 * t);
    for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, Math.max(0, Math.round(a * data[i + c] + b[c] + resto[c] * peso)));
  }
  await sharp(data, { raw: { width: w, height: h, channels: 3 } }).extract(region).resize(ANCHO, ALTO, { kernel: "lanczos3" }).webp({ quality: 86, effort: 5 }).toFile(path.join(DESTINO, `${id}.webp`));
  return `${id} a=${a.toFixed(2)} marco=${region.width}x${region.height} de ${w}x${h}`;
}

const ids = fs.readdirSync(ORIGEN).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5));
for (const linea of await Promise.all(ids.map(sumar))) console.log(linea);
const previos = fs.existsSync(LISTA) ? JSON.parse(fs.readFileSync(LISTA, "utf8")) : [];
fs.writeFileSync(LISTA, JSON.stringify([...new Set([...previos, ...ids])].sort(), null, 2) + "\n");
