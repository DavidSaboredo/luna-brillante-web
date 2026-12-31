// Saca de cada foto de punto (public/puntos3d) una baldosa que se repite sin costura, para tejer las prendas del 3D.
// Uso: node scripts/tejidos-3d.mjs <carpeta de salida> [parte/total] [id id…]
import { readdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const [salida, parte = "0/1", ...ids] = process.argv.slice(2);
const [k, n] = parte.split("/").map(Number);
const DIR = "public/puntos3d";
const LADO = 512;
// motivos que se repiten enteros, de borde a borde de la foto
const ENTERAS = new Set(["granny_square"]);
const E = 4; // la búsqueda se hace en chico

const lista = (ids.length ? ids : readdirSync(DIR).map((f) => f.replace(".webp", ""))).filter((_, i) => i % n === k);

/** Rectángulo más grande sin píxeles malos (máximo de barras). */
function rectangulo(mal, W, H) {
  const alto = new Int32Array(W + 1);
  let mejor = { a: 0 };
  for (let y = 0; y < H; y++) {
    const pila = [];
    for (let x = 0; x <= W; x++) {
      alto[x] = x < W && !mal[y * W + x] ? alto[x] + 1 : 0;
      let ini = x;
      while (pila.length && pila[pila.length - 1][1] >= alto[x]) {
        const [x0, h] = pila.pop();
        const w = x - x0, a = Math.min(w, h * 1.6) * Math.min(h, w * 1.6);
        if (a > mejor.a) mejor = { a, x: x0, y: y - h + 1, w, h };
        ini = x0;
      }
      pila.push([ini, alto[x]]);
    }
  }
  return mejor;
}

/** Suma acumulada, para medias de ventana. */
function desenfocar(g, W, H, r) {
  const t = new Float32Array(W * H), o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    let s = 0, c = 0;
    for (let x = -r; x < W; x++) {
      if (x + r < W) { s += g[y * W + x + r]; c++; }
      if (x - r - 1 >= 0) { s -= g[y * W + x - r - 1]; c--; }
      if (x >= 0) t[y * W + x] = s / c;
    }
  }
  for (let x = 0; x < W; x++) {
    let s = 0, c = 0;
    for (let y = -r; y < H; y++) {
      if (y + r < H) { s += t[(y + r) * W + x]; c++; }
      if (y - r - 1 >= 0) { s -= t[(y - r - 1) * W + x]; c--; }
      if (y >= 0) o[y * W + x] = s / c;
    }
  }
  return o;
}

async function hacer(id) {
  const { data, info } = await sharp(`${DIR}/${id}.webp`).resize(1000).flatten({ background: "#fff" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, w = Math.floor(W / E), h = Math.floor(H / E);
  // en chico: luz, fondo blanco y aguja
  const luz = new Float32Array(w * h), blanco = new Uint8Array(w * h), aguja = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let l = 0, b = 0, g = 0;
      for (let j = 0; j < E; j++)
        for (let i = 0; i < E; i++) {
          const p = ((y * E + j) * W + x * E + i) * 3, r = data[p], v = data[p + 1], a = data[p + 2], mx = Math.max(r, v, a), mn = Math.min(r, v, a);
          l += 0.3 * r + 0.59 * v + 0.11 * a;
          if (mn > 238) b++;
          else if (mx - mn < 14) g++;
        }
      const q = y * w + x;
      luz[q] = l / 16;
      blanco[q] = b > 8 ? 1 : 0;
      aguja[q] = g > 10 ? 1 : 0;
    }
  // el fondo de afuera es blanco en zonas anchas; los huecos del calado no
  const fondo = desenfocar(Float32Array.from(blanco), w, h, 11), ag = desenfocar(aguja, w, h, 2);
  const mal0 = new Float32Array(w * h);
  for (let q = 0; q < w * h; q++) mal0[q] = fondo[q] > 0.93 || ag[q] > 0.7 ? 1 : 0;
  const cerca = desenfocar(mal0, w, h, 8);
  const mal = cerca.map((v) => (v > 0 ? 1 : 0));
  let R = rectangulo(mal, w, h);
  if (ENTERAS.has(id)) {
    const medio = (lista) => lista.findIndex((v) => v > 0.5);
    const fila = (y) => 1 - blanco.subarray(y * w, y * w + w).reduce((p, v) => p + v, 0) / w, col = (x) => { let c = 0; for (let y = 0; y < h; y++) c += blanco[y * w + x]; return 1 - c / h; };
    const fs = Array.from({ length: h }, (_, y) => fila(y)), cs = Array.from({ length: w }, (_, x) => col(x));
    const y = medio(fs) + 2, x = medio(cs) + 2;
    R = { x, y, w: w - 1 - medio(cs.slice().reverse()) - x - 2, h: h - 1 - medio(fs.slice().reverse()) - y - 2 };
  }
  if (!R.w || R.w < 60 || R.h < 45) return { id, no: "sin zona" };
  // parecido entre la zona y ella misma corrida (dx, dy), sin las sombras grandes
  const suave = desenfocar(luz, w, h, 16), d = luz.map((v, i) => v - suave[i]);
  const ncc = (dx, dy, sub = 2) => {
    let sab = 0, saa = 0, sbb = 0;
    const x0 = Math.max(R.x, R.x - dx), x1 = Math.min(R.x + R.w, R.x + R.w - dx), y0 = Math.max(R.y, R.y - dy), y1 = Math.min(R.y + R.h, R.y + R.h - dy);
    for (let y = y0; y < y1; y += sub)
      for (let x = x0; x < x1; x += sub) {
        const a = d[y * w + x], b = d[(y + dy) * w + x + dx];
        sab += a * b; saa += a * a; sbb += b * b;
      }
    return sab / Math.sqrt(saa * sbb + 1);
  };
  const buscar = (horizontal) => {
    const L = horizontal ? R.w : R.h, c = [];
    for (let a = Math.round(L * 0.28); a <= L * 0.8; a++) {
      const m = Math.max(2, Math.round(a * 0.09));
      for (let b = -m; b <= m; b++) c.push([horizontal ? a : b, horizontal ? b : a, 0]);
    }
    for (const v of c) v[2] = ncc(v[0], v[1], 3) + (0.06 * Math.hypot(v[0], v[1])) / L;
    return c.sort((p, q) => q[2] - p[2]).slice(0, 14);
  };
  const entera = ENTERAS.has(id);
  const as = entera ? [] : buscar(true), bs = entera ? [] : buscar(false);
  let mejor = null;
  // mejor par y mejor origen: donde los bordes opuestos se parecen más
  const T = 26;
  for (const a of as.slice(0, 8))
    for (const b of bs.slice(0, 8)) {
      const mx = Math.min(0, a[0], b[0], a[0] + b[0]), Mx = Math.max(0, a[0], b[0], a[0] + b[0]), my = Math.min(0, a[1], b[1], a[1] + b[1]), My = Math.max(0, a[1], b[1], a[1] + b[1]);
      for (let oy = R.y - my + 1; oy + My < R.y + R.h - 1; oy += 4)
        for (let ox = R.x - mx + 1; ox + Mx < R.x + R.w - 1; ox += 4) {
          let e = 0, v = 0;
          for (let i = 0; i < T; i++) {
            const t = i / T;
            for (const s of [-1, 0, 1]) {
              // costura vertical (lado a) y horizontal (lado b)
              const p = [Math.round(ox + b[0] * t) + s, Math.round(oy + b[1] * t)], q = [Math.round(ox + a[0] * t), Math.round(oy + a[1] * t) + s];
              const p1 = d[p[1] * w + p[0]], p2 = d[(p[1] + a[1]) * w + p[0] + a[0]], q1 = d[q[1] * w + q[0]], q2 = d[(q[1] + b[1]) * w + q[0] + b[0]];
              e += (p1 - p2) ** 2 + (q1 - q2) ** 2;
              v += p1 * p1 + p2 * p2 + q1 * q1 + q2 * q2;
            }
          }
          const nota = e / (v + 1) - (a[2] + b[2]) * 0.45;
          if (!mejor || nota < mejor.nota) mejor = { nota, a, b, ox, oy };
        }
    }
  if (entera) mejor = { nota: 0, a: [R.w, 0, 0], b: [0, R.h, 0], ox: R.x, oy: R.y };
  if (!mejor) return { id, no: "no entra" };
  const { a, b, ox, oy } = mejor;
  // baldosa en grande, fundiendo los bordes con lo que sigue del otro lado
  const A = [a[0] * E, a[1] * E], B = [b[0] * E, b[1] * E], O = [ox * E, oy * E];
  const aw = Math.hypot(...A), bh = Math.hypot(...B);
  const TW = LADO, TH = LADO, out = Buffer.alloc(TW * TH * 4);
  const leer = (x, y, c) => {
    x = Math.max(0, Math.min(W - 1.01, x)); y = Math.max(0, Math.min(H - 1.01, y));
    const i = x | 0, j = y | 0, u = x - i, v = y - j, p = (j * W + i) * 3 + c;
    return (data[p] * (1 - u) + data[p + 3] * u) * (1 - v) + (data[p + W * 3] * (1 - u) + data[p + W * 3 + 3] * u) * v;
  };
  // si los bordes no son iguales, conviene una unión corta: fundir mucho deja el hilo borroso
  const f = Math.min(a[2], b[2]) > 0.55 ? 0.08 : entera ? 1e-6 : 0.035;
  const dentro = (u, v) => {
    const x = O[0] + A[0] * u + B[0] * v, y = O[1] + A[1] * u + B[1] * v;
    return x > R.x * E - 14 && x < (R.x + R.w) * E + 14 && y > R.y * E - 14 && y < (R.y + R.h) * E + 14;
  };
  const px = new Float32Array(TW * TH * 3);
  for (let y = 0; y < TH; y++)
    for (let x = 0; x < TW; x++) {
      const u = x / TW, v = y / TH;
      // cada punto mezcla su lugar con el equivalente de la baldosa vecina, si entra en la foto
      const cu = [[u, 1]], cv = [[v, 1]];
      if (u < f) cu.push([u + 1, 0.5 - (0.5 * u) / f]); if (u > 1 - f) cu.push([u - 1, 0.5 - (0.5 * (1 - u)) / f]);
      if (v < f) cv.push([v + 1, 0.5 - (0.5 * v) / f]); if (v > 1 - f) cv.push([v - 1, 0.5 - (0.5 * (1 - v)) / f]);
      if (cu[1]) cu[0][1] = 1 - cu[1][1]; if (cv[1]) cv[0][1] = 1 - cv[1][1];
      let s = 0, r = [0, 0, 0];
      for (const [uu, pu] of cu)
        for (const [vv, pv] of cv) {
          const p = pu * pv * (dentro(uu, vv) ? 1 : 0.0001);
          s += p;
          for (let c = 0; c < 3; c++) r[c] += p * leer(O[0] + A[0] * uu + B[0] * vv, O[1] + A[1] * uu + B[1] * vv, c);
        }
      for (let c = 0; c < 3; c++) px[(y * TW + x) * 3 + c] = r[c] / s;
    }
  // hilo o hueco, y luz del hilo sin el color
  const N = TW * TH, L = new Float32Array(N), al = new Float32Array(N);
  let hueco = 0;
  for (let q = 0; q < N; q++) {
    const r = px[q * 3], g = px[q * 3 + 1], c = px[q * 3 + 2], mn = Math.min(r, g, c), sat = Math.max(r, g, c) - mn;
    L[q] = 0.3 * r + 0.59 * g + 0.11 * c;
    al[q] = Math.max(0, Math.min(1, (246 - mn) / 22 + (sat > 22 ? 1 : 0)));
    if (al[q] < 0.5) hueco++;
  }
  hueco /= N;
  const calado = hueco > 0.05;
  if (!calado) al.fill(1);
  // se emparejan las sombras grandes y el contraste
  const ext = (q) => L[q] * al[q];
  const env = (g, r) => {
    const M = LADO * 2, t = new Float32Array(M * M);
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) t[y * M + x] = g[((y + LADO / 2) % LADO) * LADO + ((x + LADO / 2) % LADO)];
    const o = desenfocar(desenfocar(t, M, M, r), M, M, r), s = new Float32Array(N);
    for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) s[y * LADO + x] = o[(y + LADO / 2) * M + x + LADO / 2];
    return s;
  };
  const num = env(Float32Array.from(L, (_, q) => ext(q)), 60), den = env(al, 60);
  let s1 = 0, s2 = 0, sa = 0;
  for (let q = 0; q < N; q++) {
    L[q] = L[q] / Math.max(40, num[q] / Math.max(0.05, den[q]));
    s1 += L[q] * al[q]; s2 += L[q] * L[q] * al[q]; sa += al[q];
  }
  const m = s1 / sa, sd = Math.sqrt(Math.max(1e-6, s2 / sa - m * m)), kk = Math.min(1.9, 0.17 / sd);
  for (let q = 0; q < N; q++) {
    const v = Math.max(0, Math.min(255, Math.round(168 * (1 + (L[q] / m - 1) * kk))));
    out[q * 4] = out[q * 4 + 1] = out[q * 4 + 2] = v;
    out[q * 4 + 3] = Math.round(al[q] * 255);
  }
  // grosor típico del dibujo, para que todos los puntos se vean de un tamaño parecido
  let g1 = 0, g2 = 0;
  for (let y = R.y; y < R.y + R.h - 1; y++)
    for (let x = R.x; x < R.x + R.w - 1; x++) {
      const q = y * w + x;
      g1 += d[q] * d[q];
      g2 += (d[q + 1] - d[q]) ** 2 + (d[q + w] - d[q]) ** 2;
    }
  // arriba la luz del hilo; abajo, si es calado, dónde hay hilo
  const alto = calado ? TH * 2 : TH, gris = Buffer.alloc(TW * alto * 3);
  for (let q = 0; q < N; q++) {
    gris.fill(out[q * 4], q * 3, q * 3 + 3);
    if (calado) gris.fill(out[q * 4 + 3], (N + q) * 3, (N + q) * 3 + 3);
  }
  await sharp(gris, { raw: { width: TW, height: alto, channels: 3 } }).webp({ quality: 74, effort: 6 }).toFile(`${salida}/${id}.webp`);
  return { id, w: Math.round(aw), h: Math.round(bh), c: calado ? 1 : 0, e: +Math.sqrt(g1 / g2).toFixed(2), nota: +(mejor.nota).toFixed(2), ca: +a[2].toFixed(2), cb: +b[2].toFixed(2) };
}

const res = [];
for (const id of lista) res.push(await hacer(id).catch((e) => ({ id, no: String(e) })));
writeFileSync(`${salida}/parte-${k}.json`, JSON.stringify(res));
