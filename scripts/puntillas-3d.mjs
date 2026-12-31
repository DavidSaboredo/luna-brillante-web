// Teje las puntillas del maniquí hilo por hilo: hilo fino, onda entera y borde terminado.
// Cada una es una repetición que empalma a los costados; arriba va cosida a la prenda y abajo termina.
// Uso: node scripts/puntillas-3d.mjs <carpeta de salida>
import sharp from "sharp";

const salida = process.argv[2];
const LADO = 512, SS = 2;

/** Mesa de tejido: guarda la altura y la luz del hilo más alto en cada punto. */
function mesa(ancho, alto) {
  const N = LADO * SS, sx = N / ancho, sy = N / alto;
  const z = new Float32Array(N * N).fill(-1), luz = new Float32Array(N * N);
  /** Hilo retorcido por una curva de puntos [x, y, altura]. */
  function hilo(pts, r, paso = r * 3.2) {
    let largo = 0;
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, ay, az] = pts[k], [bx, by, bz] = pts[k + 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-6;
      const y0 = Math.max(0, Math.floor((Math.min(ay, by) - r) * sy)), y1 = Math.min(N - 1, Math.ceil((Math.max(ay, by) + r) * sy));
      for (const c of [-ancho, 0, ancho]) {
        const x0 = Math.max(0, Math.floor((Math.min(ax, bx) + c - r) * sx)), x1 = Math.min(N - 1, Math.ceil((Math.max(ax, bx) + c + r) * sx));
        for (let y = y0; y <= y1; y++)
          for (let x = x0; x <= x1; x++) {
            const px = (x + 0.5) / sx - c - ax, py = (y + 0.5) / sy - ay;
            const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (L * L))), ex = px - dx * t, ey = py - dy * t, d = Math.hypot(ex, ey);
            if (d >= r) continue;
            const s = d / r, h = az + (bz - az) * t + Math.sqrt(1 - s * s) * r, q = y * N + x;
            if (h <= z[q]) continue;
            z[q] = h;
            const lado = ((px * dy - py * dx) / L / r), a = largo + t * L;
            // cabos retorcidos y luz que llega de arriba a la izquierda
            const cabo = Math.abs(Math.sin(Math.PI * (a / paso + lado * 0.55)));
            const nz = Math.sqrt(1 - s * s), l = nz * 0.75 + (-ex * 0.35 - ey * 0.55) / r;
            luz[q] = (0.42 + 0.62 * Math.max(0, l)) * (0.74 + 0.3 * Math.sqrt(cabo));
          }
      }
      largo += L;
    }
  }
  return { hilo, z, luz, N };
}

const arco = (cx, cy, rx, ry, a0, a1, h, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, h]; });

function puntos(m, g) {
  // un eslabón de cadena: gota de dos hebras, con una punta por debajo de la siguiente
  const eslabon = (x, y, ang, largo, w = g * 1.9) => {
    const p = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2, u = (Math.cos(a) * largo) / 2, v = (Math.sin(a) * w) / 2 * (1 - 0.35 * Math.cos(a));
      p.push([x + Math.cos(ang) * u - Math.sin(ang) * v, y + Math.sin(ang) * u + Math.cos(ang) * v, 0.16 + 0.05 * Math.cos(a)]);
    }
    m.hilo(p, g * 0.52);
  };
  const cadena = (curva, n) => {
    const L = [0];
    for (let i = 1; i < curva.length; i++) L.push(L[i - 1] + Math.hypot(curva[i][0] - curva[i - 1][0], curva[i][1] - curva[i - 1][1]));
    const T = L[L.length - 1];
    n = n ?? Math.max(1, Math.round(T / (g * 3)));
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) / n) * T;
      let i = 1;
      while (i < L.length - 1 && L[i] < s) i++;
      const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = curva[i - 1], b = curva[i];
      eslabon(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0]), (T / n) * 1.35);
    }
  };
  // vareta: poste de dos hebras retorcidas y la lazada cruzada
  const vareta = (x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, c = g * 0.55;
    for (const s of [-1, 1]) {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, o = s * c * Math.cos(t * Math.PI * 1.6);
        p.push([x0 + dx * t - uy * o, y0 + dy * t + ux * o, 0.05 + 0.03 * s * Math.sin(t * Math.PI * 1.6)]);
      }
      m.hilo(p, g * 0.74);
    }
    const mx = x0 + dx * 0.45, my = y0 + dy * 0.45, a = g * 1.2;
    m.hilo([[mx - uy * a - ux * a * 0.6, my + ux * a - uy * a * 0.6, 0.08], [mx, my, 0.14], [mx + uy * a + ux * a * 0.6, my - ux * a + uy * a * 0.6, 0.08]], g * 0.46);
  };
  const picot = (x, y, ang, r = g * 1.5) => m.hilo(arco(x + Math.cos(ang) * r, y + Math.sin(ang) * r, r, r, 0, Math.PI * 2, 0.17), g * 0.6);
  const recta = (y, W) => [[0, y, 0], [W, y, 0]];
  // vuelta de varetas y cadenas, como una red de filet
  const red = (y0, y1, W, n) => { for (let i = 0; i < n; i++) vareta(((i + 0.5) * W) / n, y0, ((i + 0.5) * W) / n, y1); cadena(recta(y1, W), n * 2); };
  const bajos = (y, W, n) => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) * W) / n; m.hilo([[x - g * 0.8, y, 0.1], [x, y + g * 2.4, 0.06], [x + g * 0.8, y, 0.1]], g * 0.55); } cadena(recta(y, W), n); };
  const abanico = (cx, cy, R, n, abre, conPicot) => {
    const t = (k) => Math.PI / 2 - abre + (2 * abre * k) / (n - 1);
    for (let k = 0; k < n; k++) vareta(cx + Math.cos(t(k)) * g, cy + Math.sin(t(k)) * g, cx + Math.cos(t(k)) * R, cy + Math.sin(t(k)) * R);
    cadena(arco(cx, cy, R, R, Math.PI / 2 - abre, Math.PI / 2 + abre, 0), (n - 1) * 2);
    if (conPicot) for (let k = 0; k < n; k += 2) picot(cx + Math.cos(t(k)) * (R + g * 0.6), cy + Math.sin(t(k)) * (R + g * 0.6), t(k));
  };
  return { cadena, vareta, picot, red, bajos, abanico };
}

const DISENOS = {
  // ancho y alto de una repetición, en cm
  abanico: [2.6, 4, 0.092, (p, W) => {
    p.bajos(0.1, W, 9);
    p.red(0.16, 0.84, W, 7);
    p.red(0.88, 1.5, W, 7);
    p.cadena(arco(W / 2, 1.6, W / 2, 0.42, Math.PI, 0, 0), 12);
    p.abanico(W / 2, 2.02, 1.42, 11, 1.17, true);
    p.vareta(0, 1.62, 0, 2.42);
    p.picot(0, 2.45, Math.PI / 2, 0.1);
  }],
  abanico_fino: [1.1, 1.4, 0.066, (p, W) => {
    p.bajos(0.08, W, 5);
    p.cadena([[0, 0.26, 0], [W, 0.26, 0]], 6);
    p.abanico(W / 2, 0.4, 0.62, 7, 1.12, true);
    p.vareta(0, 0.34, 0, 0.66);
  }],
  picot: [1.6, 4, 0.092, (p, W) => {
    p.bajos(0.1, W, 6);
    for (let f = 0; f < 3; f++) p.red(0.16 + f * 0.75, 0.86 + f * 0.75, W, 5);
    p.bajos(2.45, W, 6);
    for (let i = 0; i < 2; i++) {
      const x = (i + 0.5) * (W / 2), c = arco(x, 2.75, W / 4, 0.62, Math.PI, 0, 0);
      p.cadena(c, 8);
      for (const a of [0.9, Math.PI / 2, Math.PI - 0.9]) p.picot(x + (Math.cos(a) * W) / 4 * 1.05, 2.75 + Math.sin(a) * 0.68, a, 0.15);
    }
  }],
  picot_fino: [0.7, 1.4, 0.066, (p, W) => {
    p.bajos(0.08, W, 3);
    p.red(0.14, 0.66, W, 3);
    p.cadena(arco(W / 2, 0.7, W / 2, 0.34, Math.PI, 0, 0), 6);
    p.picot(W / 2, 1.06, Math.PI / 2, 0.11);
    p.picot(0, 0.74, Math.PI / 2, 0.09);
  }],
  picos: [2.4, 4, 0.092, (p, W) => {
    p.bajos(0.1, W, 8);
    p.red(0.16, 0.92, W, 6);
    for (let f = 0; f < 5; f++) {
      const y = 1 + f * 0.55, n = 6 - f, a = (W * n) / 6;
      if (n < 2) break;
      for (let i = 0; i < n; i++) p.vareta(W / 2 - a / 2 + ((i + 0.5) * a) / n, y - 0.05, W / 2 - a / 2 + ((i + 0.5) * a) / n, y + 0.46);
      p.cadena([[W / 2 - a / 2 + 0.1, y + 0.5, 0], [W / 2 + a / 2 - 0.1, y + 0.5, 0]]);
      for (const s of [-1, 1]) p.picot(W / 2 + s * (a / 2 - 0.06), y + 0.5, s > 0 ? 0.6 : Math.PI - 0.6, 0.09);
    }
    p.picot(W / 2, 3.72, Math.PI / 2, 0.11);
  }],
  red: [2, 4, 0.092, (p, W) => {
    p.bajos(0.1, W, 7);
    p.red(0.16, 0.92, W, 6);
    for (let f = 0; f < 4; f++) {
      const y = 1 + f * 0.62, c = f % 2 ? 0 : W / 4;
      for (const x of [c, c + W / 2]) {
        p.cadena(arco(x, y, W / 4, 0.62, Math.PI, 0, 0), 8);
        if (f === 3) for (const a of [0.95, Math.PI / 2, Math.PI - 0.95]) p.picot(x + ((Math.cos(a) * W) / 4) * 1.05, y + Math.sin(a) * 0.68, a, 0.12);
        else p.picot(x, y + 0.6, Math.PI / 2, 0.07);
      }
    }
  }],
};

function borroso(f, N, r) {
  const t = new Float32Array(N * N), o = new Float32Array(N * N), W = 2 * r + 1;
  for (let y = 0; y < N; y++) { let s = 0; for (let k = -r; k <= r; k++) s += f[y * N + ((k + N) % N)]; for (let x = 0; x < N; x++) { t[y * N + x] = s / W; s += f[y * N + ((x + r + 1) % N)] - f[y * N + ((x - r + N) % N)]; } }
  const c = (y) => Math.max(0, Math.min(N - 1, y));
  for (let x = 0; x < N; x++) { let s = 0; for (let k = -r; k <= r; k++) s += t[c(k) * N + x]; for (let y = 0; y < N; y++) { o[y * N + x] = s / W; s += t[c(y + r + 1) * N + x] - t[c(y - r) * N + x]; } }
  return o;
}

await Promise.all(Object.entries(DISENOS).map(async ([id, [W, H, g, dibujar]]) => {
  const m = mesa(W, H);
  dibujar(puntos(m, g), W, H);
  const { N, z, luz } = m, alto = Float32Array.from(z, (v) => Math.max(0, v)), lejos = borroso(alto, N, 14);
  const n = LADO, sal = Buffer.alloc(n * n * 2 * 3);
  const vals = new Float32Array(n * n), tapa = new Float32Array(n * n);
  let suma = 0, peso = 0;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let l = 0, a = 0;
      for (let j = 0; j < SS; j++)
        for (let i = 0; i < SS; i++) {
          const q = (y * SS + j) * N + x * SS + i;
          if (z[q] < 0) continue;
          a++;
          // lo que queda debajo de otro hilo recibe menos luz
          l += luz[q] * Math.max(0.55, Math.min(1.12, 1 + (alto[q] - lejos[q]) * 2.2 - 0.12));
        }
      const q = y * n + x;
      vals[q] = a ? l / a : 0;
      tapa[q] = a / (SS * SS);
      suma += l;
      peso += a;
    }
  // el hilo queda, en promedio, del color elegido; el hueco lleva ese mismo tono para que de lejos no se ensucie
  const medio = suma / peso;
  for (let q = 0; q < n * n; q++) {
    const v = tapa[q] ? Math.max(60, Math.min(255, 180 * (1 + (vals[q] / medio - 1) * 0.8))) : 180;
    sal.fill(Math.round(v), q * 3, q * 3 + 3);
    sal.fill(Math.round(tapa[q] * 255), (n * n + q) * 3, (n * n + q) * 3 + 3);
  }
  await sharp(sal, { raw: { width: n, height: n * 2, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile(`${salida}/puntilla_${id}.webp`);
}));
