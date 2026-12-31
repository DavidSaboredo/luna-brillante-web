/** Telas del maniquí tejidas hilo por hilo: urdimbre y trama que pasan una por arriba de la otra. */

export type ModoTela = "color" | "bump";

interface Tela {
  /** Hilos por lado de la baldosa */
  hilos: number;
  /** Ancho del hilo respecto del lugar que ocupa (0 a 0.5) */
  ancho: number;
  /** ¿En este cruce la urdimbre (vertical) va por arriba? */
  arriba?: (i: number, j: number) => boolean;
  /** Diferencia de tono entre hilos y a lo largo de cada hilo */
  tono: number;
  /** Cuánto cambia el grosor a lo largo del hilo (el lino es irregular) */
  grosor: number;
  /** Contraste entre lo alto y lo hundido */
  sombra: number;
  /** Cuánto se aclara la trama (el jean tiene la trama casi blanca) */
  trama?: number;
  /** Profundidad del surco en diagonal del jean */
  surco?: number;
  /** Hilos del segundo color */
  dos?: (i: number, j: number, urdimbre: boolean) => boolean;
}

const LISA = (i: number, j: number) => (i + j) % 2 === 0;
const TELAS: Record<string, Tela> = {
  popelina: { hilos: 32, ancho: 0.47, tono: 0.05, grosor: 0.04, sombra: 0.34 },
  lino: { hilos: 26, ancho: 0.43, tono: 0.15, grosor: 0.2, sombra: 0.5 },
  jean: { hilos: 48, ancho: 0.49, arriba: (i, j) => (i + j) % 4 !== 0, tono: 0.13, grosor: 0.08, sombra: 0.46, trama: 0.6, surco: 0.16 },
  gasa: { hilos: 32, ancho: 0.27, tono: 0.07, grosor: 0.14, sombra: 0.3 },
  georgette: { hilos: 44, ancho: 0.4, arriba: (i, j) => (i * 7 + j * 3 + ((i * j) % 5)) % 2 === 0, tono: 0.08, grosor: 0.14, sombra: 0.3 },
  tafeta: { hilos: 40, ancho: 0.5, tono: 0.07, grosor: 0.03, sombra: 0.24, trama: 0.14 },
  rayas: { hilos: 32, ancho: 0.47, tono: 0.04, grosor: 0.04, sombra: 0.32, dos: (i, _j, u) => u && i % 4 === 1 },
  vichy: { hilos: 32, ancho: 0.47, tono: 0.04, grosor: 0.04, sombra: 0.32, dos: (i, j, u) => (u ? i : j) % 8 < 4 },
};
TELAS.algodon = TELAS.popelina;
TELAS.denim = TELAS.jean;

export const esTela = (id: string) => id === "tul" || id in TELAS;

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Azar repetible, para que la misma tela salga siempre igual. */
function azar(semilla: number) {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Lleva una luz (1 = tono normal) al color: lo alto se aclara hacia el blanco y lo hundido se oscurece.
 * A los colores muy oscuros se les suma un poco de luz, si no el tejido negro queda plano.
 */
export function tenir(c: number[], luz: number, out: Uint8ClampedArray, p: number) {
  const oscuro = 1 - Math.max(c[0], c[1], c[2]) / 255;
  for (let k = 0; k < 3; k++) {
    const v = luz <= 1 ? c[k] * luz : c[k] + (255 - c[k]) * (luz - 1) * 0.55;
    out[p + k] = v + oscuro * 70 * Math.max(0, luz - 0.55);
  }
}

export function lienzoTela(id: string, color: string, modo: ModoTela, color2?: string, lado = 512): HTMLCanvasElement {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = lado;
  const ctx = lienzo.getContext("2d")!;
  const img = ctx.createImageData(lado, lado);
  const d = img.data;
  const base = rgb(color);
  if (id === "tul") tul(d, lado, base, modo);
  else tejer(d, lado, TELAS[id] ?? TELAS.popelina, base, color2 ? rgb(color2) : base, modo);
  ctx.putImageData(img, 0, 0);
  return lienzo;
}

function tejer(d: Uint8ClampedArray, S: number, t: Tela, base: number[], segundo: number[], modo: ModoTela) {
  const N = t.hilos,
    r = azar(N * 977 + Math.round(t.tono * 1000)),
    TR = 8; // tramos distintos a lo largo de cada hilo
  const tabla = () => Float32Array.from({ length: N * TR }, () => r() * 2 - 1);
  const tonoU = tabla(),
    tonoT = tabla(),
    grU = tabla(),
    grT = tabla();
  // valor suave a lo largo del hilo, que vuelve a empezar igual en el borde
  const suave = (tb: Float32Array, hilo: number, pos: number) => {
    const x = (pos / N) * TR,
      a = Math.floor(x),
      f = x - a,
      k = f * f * (3 - 2 * f);
    return tb[hilo * TR + (a % TR)] * (1 - k) + tb[hilo * TR + ((a + 1) % TR)] * k;
  };
  const claro = (c: number[]) => (t.trama ? c.map((v) => v + (240 - v) * t.trama!) : c);
  const arriba = t.arriba ?? LISA;
  const colores = { u: base, t: claro(base), u2: segundo, t2: claro(segundo) };
  const luces = new Float32Array(S * S),
    deUrdimbre = new Uint8Array(S * S);
  let suma = 0;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const u = ((x + 0.5) / S) * N,
        v = ((y + 0.5) / S) * N,
        i = Math.floor(u),
        j = Math.floor(v),
        fu = u - i - 0.5,
        fv = v - j - 0.5;
      const sube = arriba(i, j) ? 1 : -1;
      const au = t.ancho * (1 + t.grosor * suave(grU, i, v)),
        at = t.ancho * (1 + t.grosor * suave(grT, j, u));
      const pu = Math.abs(fu) < au ? Math.sqrt(1 - (fu / au) ** 2) : -1,
        pt = Math.abs(fv) < at ? Math.sqrt(1 - (fv / at) ** 2) : -1;
      const zu = pu < 0 ? -1 : 0.55 * pu + 0.45 * sube * Math.cos(Math.PI * fv),
        zt = pt < 0 ? -1 : 0.55 * pt - 0.45 * sube * Math.cos(Math.PI * fu);
      const esU = zu >= zt,
        z = Math.max(zu, zt, -0.45), // -0,45 a 1
        alto = (z + 0.45) / 1.45;
      const p = (y * S + x) * 4;
      d[p + 3] = 255;
      if (modo === "bump") {
        d[p] = d[p + 1] = d[p + 2] = 30 + alto * 215;
        continue;
      }
      // torsión del hilo: rayitas en diagonal
      const giro = Math.sin((esU ? v * 3 + fu * 5 : u * 3 + fv * 5) * Math.PI * 2) * 0.035;
      const tono = (esU ? suave(tonoU, i, v) : suave(tonoT, j, u)) * t.tono;
      const luz = alto * t.sombra * 1.5 + tono + giro + (t.surco ? t.surco * Math.cos(((u + v - 1) * Math.PI) / 2) : 0);
      luces[y * S + x] = luz;
      suma += luz;
      deUrdimbre[y * S + x] = esU ? 1 : 0;
    }
  if (modo === "bump") return;
  // el promedio de luz queda en 1, así la tela vista de lejos tiene justo el color elegido
  const medio = suma / luces.length;
  for (let q = 0; q < luces.length; q++) {
    const esU = deUrdimbre[q] === 1,
      dos = t.dos?.(Math.floor((((q % S) + 0.5) / S) * N), Math.floor(((Math.floor(q / S) + 0.5) / S) * N), esU);
    tenir(esU ? (dos ? colores.u2 : colores.u) : dos ? colores.t2 : colores.t, 1 + luces[q] - medio, d, q * 4);
  }
}

/** Tul: red de hexágonos, con aire entre los hilos. */
function tul(d: Uint8ClampedArray, S: number, base: number[], modo: ModoTela) {
  const C = 7,
    F = 8;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const u = (x / S) * C,
        v = (y / S) * F;
      let a = 9,
        b = 9;
      const j0 = Math.floor(v);
      for (let j = j0 - 1; j <= j0 + 2; j++) {
        const off = (((j % 2) + 2) % 2) * 0.5,
          i0 = Math.round(u - off);
        for (let i = i0 - 1; i <= i0 + 1; i++) {
          const q = Math.hypot(u - i - off, (v - j) * 0.875);
          if (q < a) {
            b = a;
            a = q;
          } else if (q < b) b = q;
        }
      }
      const borde = (b - a) / 2, // 0 en el medio del hilo
        alto = Math.max(0, 1 - borde / 0.125),
        p = (y * S + x) * 4;
      if (modo === "bump") {
        d[p] = d[p + 1] = d[p + 2] = alto * 255;
        d[p + 3] = 255;
      } else {
        tenir(base, 0.75 + alto * 0.4, d, p);
        d[p + 3] = Math.min(1, alto * 3) * 255;
      }
    }
}
