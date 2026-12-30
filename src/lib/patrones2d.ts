// Moldes planos de las prendas de tela y crochet: cada pieza dibujada en centímetros reales, sin margen de costura.
import { altoCopa, medidasTorso, type Contexto, type Pieza, type Prenda } from "./taller";

export type Forma = "rect" | "torso" | "torso_bajo" | "medio" | "medio_recto" | "recto_escote" | "manga" | "abanico" | "pierna" | "motivo";

export interface Molde {
  forma: Forma;
  /** Trazo en cm, con el origen en la esquina superior izquierda */
  d: string;
  /** Tamaño del dibujo (cm). En los paneles curvos no coincide con el ancho de la pieza. */
  w: number;
  h: number;
  /** Escote en V: se teje dividiendo la labor */
  enV?: boolean;
  /** Las dos mitades son iguales: se puede cortar al doblez */
  simetrica: boolean;
  /** Líneas de ayuda, punteadas */
  guias: string[];
  /** Medidas que hacen falta para trazarla o tejerla (cm) */
  medidas: { hombros?: number; sisa?: number; baja?: number; escoteAncho?: number; escoteProf?: number; copa?: number; boca?: number; arriba?: number; tiro?: number; entrepierna?: number; caderaPieza?: number };
}

const f = (n: number) => Math.round(n * 100) / 100;
/** Caída del hombro (cm) */
const HOMBRO = 3;
const ESCOTE_ESPALDA = 2.5;
const ESCOTE_DELANTERO = 7;

function formaDe(prenda: Prenda, p: Pieza): Forma {
  const kimono = prenda.id === "kimono";
  switch (p.nombre) {
    case "Aplicación":
      return "motivo";
    case "Manga":
      return kimono ? "rect" : "manga";
    case "Espalda":
      return kimono ? "recto_escote" : prenda.zonas.some((z) => z.id === "canesu") ? "torso_bajo" : "torso";
    case "Medio delantero":
      return "medio";
    case "Delantero":
      return kimono ? "medio_recto" : "torso";
    case "Canesú":
      return prenda.id === "vestido_canesu" ? "torso" : "recto_escote";
    case "Falda":
    case "Panel":
      return "abanico";
    default:
      return "rect";
  }
}

/** Dibuja una pieza con las medidas del talle. */
export function moldeDe(prenda: Prenda, p: Pieza, c: Contexto): Molde {
  if (p.molde) return p.molde;
  const t = medidasTorso(c);
  const w = p.ancho;
  const h = p.alto;
  const forma = formaDe(prenda, p);
  const base = { forma, w, h, simetrica: true, guias: [] as string[] };
  // curva de la sisa, desde el hombro (xh, yh) hasta la axila (xa, ya)
  const sisa = (xh: number, yh: number, xa: number, ya: number) => `C${f(xh)} ${f(yh + (ya - yh) * 0.55)} ${f(xh + (xa - xh) * 0.25)} ${f(ya)} ${f(xa)} ${f(ya)}`;
  const sisaSube = (xa: number, ya: number, xh: number, yh: number) => `C${f(xh + (xa - xh) * 0.25)} ${f(ya)} ${f(xh)} ${f(yh + (ya - yh) * 0.55)} ${f(xh)} ${f(yh)}`;
  // escote simétrico de izquierda a derecha, entre los dos puntos altos del hombro
  const escote = (cx: number, n: number, prof: number) =>
    `L${f(cx - n)} 0 C${f(cx - n)} ${f(prof * 0.75)} ${f(cx - n * 0.55)} ${f(prof)} ${f(cx)} ${f(prof)} C${f(cx + n * 0.55)} ${f(prof)} ${f(cx + n)} ${f(prof * 0.75)} ${f(cx + n)} 0`;

  switch (forma) {
    case "torso": {
      const prof = p.nombre === "Espalda" ? ESCOTE_ESPALDA : ESCOTE_DELANTERO;
      const n = t.escote;
      const b = t.baja;
      const guias = [`M0 ${f(t.sisa)} H${f(w)}`];
      // el canesú del vestido se usa dos veces: el escote de la espalda va punteado
      if (p.nombre === "Canesú") guias.push(`M${f(w / 2 - n)} 0 C${f(w / 2 - n)} ${ESCOTE_ESPALDA} ${f(w / 2 + n)} ${ESCOTE_ESPALDA} ${f(w / 2 + n)} 0`);
      return {
        ...base,
        d: `M${f(b)} ${HOMBRO} ${escote(w / 2, n, prof)} L${f(w - b)} ${HOMBRO} ${sisa(w - b, HOMBRO, w, t.sisa)} V${f(h)} H0 V${f(t.sisa)} ${sisaSube(0, t.sisa, b, HOMBRO)} Z`,
        guias,
        medidas: { hombros: w - 2 * b, sisa: t.sisa, baja: b, escoteAncho: n * 2, escoteProf: prof },
      };
    }
    case "torso_bajo": {
      // empieza donde termina el canesú
      const alto = prenda.zonas.find((z) => z.id === "canesu")!.piezas(c)[0].alto;
      const s = t.sisa - alto;
      const b = t.baja;
      return {
        ...base,
        d: `M${f(b)} 0 H${f(w - b)} ${sisa(w - b, 0, w, s)} V${f(h)} H0 V${f(s)} ${sisaSube(0, s, b, 0)} Z`,
        guias: [`M0 ${f(s)} H${f(w)}`],
        medidas: { hombros: w - 2 * b, sisa: s, baja: b },
      };
    }
    case "medio": {
      // el borde recto es el centro del delantero; puede faltarle (entredós) o sobrarle (tapeta) respecto del centro real
      const centro = t.panel / 2;
      const n = t.escote;
      const b = t.baja;
      const extra = w - centro;
      const alto = extra >= 0 ? ESCOTE_DELANTERO : ESCOTE_DELANTERO * Math.sqrt(1 - (extra / n) ** 2);
      const x0 = centro - n;
      const fin = Math.min(centro, w);
      return {
        ...base,
        simetrica: false,
        d: `M${f(b)} ${HOMBRO} L${f(x0)} 0 C${f(x0)} ${f(alto * 0.75)} ${f(x0 + (fin - x0) * 0.45)} ${f(alto)} ${f(fin)} ${f(alto)} H${f(w)} V${f(h)} H0 V${f(t.sisa)} ${sisaSube(0, t.sisa, b, HOMBRO)} Z`,
        guias: [`M0 ${f(t.sisa)} H${f(w)}`, ...(extra > 0 ? [`M${f(centro)} ${f(alto)} V${f(h)}`] : [])],
        medidas: { hombros: x0 - b, sisa: t.sisa, baja: b, escoteAncho: w - x0, escoteProf: Math.round(alto * 2) / 2 },
      };
    }
    case "medio_recto": {
      const nn = Math.max(4, t.escote - 4);
      const prof = 20;
      return {
        ...base,
        simetrica: false,
        d: `M0 0 H${f(w - nn)} L${f(w)} ${prof} V${f(h)} H0 Z`,
        guias: [],
        medidas: { hombros: w - nn, escoteAncho: nn, escoteProf: prof },
      };
    }
    case "recto_escote": {
      const n = t.escote;
      const cae = p.nombre === "Canesú" ? HOMBRO : 0;
      return {
        ...base,
        d: `M0 ${cae} ${escote(w / 2, n, ESCOTE_ESPALDA)} L${f(w)} ${cae} V${f(h)} H0 Z`,
        medidas: { hombros: w, escoteAncho: n * 2, escoteProf: ESCOTE_ESPALDA },
      };
    }
    case "manga": {
      const copa = altoCopa(c.m);
      const boca = p.fin ?? w;
      const a = (w - boca) / 2;
      return {
        ...base,
        d: `M0 ${copa} C${f(w * 0.16)} ${f(copa * 0.9)} ${f(w * 0.24)} 0 ${f(w / 2)} 0 C${f(w * 0.76)} 0 ${f(w * 0.84)} ${f(copa * 0.9)} ${f(w)} ${copa} L${f(w - a)} ${f(h)} H${f(a)} Z`,
        guias: [`M0 ${copa} H${f(w)}`, `M${f(w / 2)} 0 V${f(h)}`],
        medidas: { copa, boca },
      };
    }
    case "abanico": {
      // sector de corona: las dos curvas miden justo lo que tienen que medir al coserse
      const arriba = Math.min(p.fin ?? w, w);
      const ang = (w - arriba) / h;
      if (ang < 0.05) return { ...base, d: `M0 0 H${f(w)} V${f(h)} H0 Z`, medidas: { arriba } };
      const r1 = arriba / ang;
      const r2 = r1 + h;
      const m = ang / 2;
      const W = 2 * r2 * Math.sin(m);
      const y0 = -r1 * Math.cos(m);
      const x1 = r1 * Math.sin(m);
      const yb = r2 * Math.cos(m) + y0;
      return {
        ...base,
        w: W,
        h: r2 + y0,
        d: `M${f(W / 2 - x1)} 0 A${f(r1)} ${f(r1)} 0 0 0 ${f(W / 2 + x1)} 0 L${f(W)} ${f(yb)} A${f(r2)} ${f(r2)} 0 0 1 0 ${f(yb)} Z`,
        guias: [`M${f(W / 2)} ${f(r1 + y0)} V${f(r2 + y0)}`],
        medidas: { arriba },
      };
    }
    default:
      return { ...base, d: `M0 0 H${f(w)} V${f(h)} H0 Z`, medidas: {} };
  }
}
