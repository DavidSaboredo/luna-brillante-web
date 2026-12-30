// Lógica del recorrido «Mi prenda» (/crear): qué partes se eligen, qué hay que cortar y tejer, y cuánto material lleva.
import { LIMITE_CM } from "./basicas";
import { medidasTalle } from "./medidas";
import { moldeDe, type Molde } from "./patrones2d";
import { buscarPunto, calcularCadenaBase, type Punto } from "./puntos";
import { contexto, infoMaterial, opcionesPara, PRENDAS, type EleccionZona, type Opciones, type Pieza, type Prenda } from "./taller";

export interface Muestra {
  pts: number;
  vue: number;
}
export type Hilo = "fino" | "mediano" | "grueso";
/** Medidas orientativas en punto vareta, para quien todavía no tejió su muestra. */
export const HILOS: { id: Hilo; muestra: Muestra; aguja: string; gramosM2: number }[] = [
  { id: "fino", muestra: { pts: 26, vue: 13 }, aguja: "2 – 3 mm", gramosM2: 260 },
  { id: "mediano", muestra: { pts: 18, vue: 9 }, aguja: "3 – 4 mm", gramosM2: 360 },
  { id: "grueso", muestra: { pts: 13, vue: 7 }, aguja: "4,5 – 5,5 mm", gramosM2: 460 },
];

/** Lo que la persona va eligiendo; se guarda solo en el dispositivo. */
export interface MiPrenda {
  prenda: string;
  opciones: Opciones;
  zonas: Record<string, EleccionZona>;
  hilo: Hilo;
  /** Muestra propia; si falta se usa la del hilo */
  muestra?: Muestra;
  /** Muestra propia de un punto en particular */
  porPunto: Record<string, Muestra>;
  nombre: string;
  foto?: string;
  /** Diseño guardado del que salió, para actualizarlo en vez de duplicarlo */
  guardado?: string;
}

export const prendaDe = (id: string) => PRENDAS.find((p) => p.id === id);

export function nuevaPrenda(p: Prenda, previa?: Partial<MiPrenda>): MiPrenda {
  return {
    prenda: p.id,
    opciones: opcionesPara(p, previa?.opciones?.talle ? { talle: previa.opciones.talle } : undefined),
    zonas: { ...p.inicial },
    hilo: previa?.hilo ?? "fino",
    muestra: previa?.muestra,
    porPunto: previa?.porPunto ?? {},
    nombre: "",
  };
}

/** Parte que se elige de una vez: el 3D muestra espalda y delantero juntos, así que van como «Cuerpo». */
export interface Parte {
  id: string;
  nombre: string;
  zonas: string[];
  sugeridas: string[];
  /** Conviene mirarla de espaldas */
  atras: boolean;
  /** Se puede dejar sin hacer */
  opcional: boolean;
}

export function partesDe(p: Prenda, o: Opciones): Parte[] {
  const c = contexto(p, o);
  const partes: Parte[] = [];
  const cuerpo = p.zonas.filter((z) => ["delantero", "delanteros", "espalda"].includes(z.id));
  if (cuerpo.length === 2) partes.push({ id: "cuerpo", nombre: "Cuerpo", zonas: cuerpo.map((z) => z.id), sugeridas: cuerpo[0].sugeridas, atras: false, opcional: false });
  for (const z of p.zonas) {
    if (cuerpo.length === 2 && cuerpo.includes(z)) continue;
    if (!z.piezas(c).length) continue; // sin mangas no hay puños que elegir
    partes.push({ id: z.id, nombre: z.nombre, zonas: [z.id], sugeridas: z.sugeridas, atras: z.id === "aplicacion" || z.nombre.includes("espalda"), opcional: z.id === "aplicacion" });
  }
  return partes;
}

export interface PiezaPatron {
  clave: string;
  zona: string;
  pieza: Pieza;
  molde: Molde;
  eleccion: EleccionZona;
  tecnica: "tela" | "crochet";
  material: string;
  punto?: Punto;
  muestra: Muestra;
}

/** Cuántas hileras entran donde entra una de vareta, según la altura del punto. */
function hilerasPorVareta(nombre: string) {
  if (/^punto bajo extendido/i.test(nombre)) return 1.6;
  if (/^(punto bajo|elástico de punto bajo|cordón de punto bajo|punto musgo|punto cangrejo)/i.test(nombre)) return 2;
  if (/medio punto vareta|mpa|pa y pb/i.test(nombre)) return 1.4;
  if (/^punto vareta doble/i.test(nombre)) return 0.75;
  if (/^punto vareta (triple|cuádruple)/i.test(nombre)) return 0.55;
  return 1;
}

/** La muestra de un punto: la que midió la persona o, si no, una orientativa. */
function muestraDePunto(d: MiPrenda, punto?: Punto): Muestra {
  const propia = (punto && d.porPunto[punto.id]) || d.muestra;
  if (propia) return propia;
  const { pts, vue } = muestraGeneral(d);
  return { pts, vue: Math.round(vue * (punto ? hilerasPorVareta(punto.name.es) : 1)) };
}

export const muestraGeneral = (d: MiPrenda): Muestra => d.muestra ?? HILOS.find((h) => h.id === d.hilo)!.muestra;

/** Todas las piezas del patrón, en el orden de la prenda. */
export function piezasDelPatron(d: MiPrenda): PiezaPatron[] {
  const p = prendaDe(d.prenda);
  if (!p) return [];
  const c = contexto(p, d.opciones);
  return p.zonas.flatMap((z) => {
    const e = d.zonas[z.id];
    const m = e && infoMaterial(e.material);
    if (!m) return [];
    return z.piezas(c).map((pieza, i) => ({
      clave: `${z.id}-${i}`,
      zona: z.id,
      pieza,
      molde: moldeDe(p, pieza, c),
      eleccion: e,
      tecnica: m.tecnica,
      material: m.nombre,
      punto: m.punto,
      muestra: muestraDePunto(d, m.punto),
    }));
  });
}

/** Costura que se suma en cada borde de la tela (cm) */
export const COSTURA = 1;
const ANCHO_TELA = 140;

/** Largo de tela a comprar (cm) en 1,40 m de ancho, acomodando las piezas en filas. */
function largoDeTela(piezas: PiezaPatron[]) {
  const cajas = piezas.flatMap((x) => {
    let w = x.molde.w + COSTURA * 2;
    let h = x.molde.h + COSTURA * 2;
    if (w > ANCHO_TELA && h <= ANCHO_TELA) [w, h] = [h, w];
    // las tiras más largas que el ancho de la tela se cortan en tramos y se unen
    const tramos = Math.ceil(w / ANCHO_TELA);
    return Array.from({ length: x.pieza.cantidad * tramos }, () => ({ w: Math.min(w, ANCHO_TELA), h }));
  });
  cajas.sort((a, b) => b.h - a.h);
  const filas: { libre: number; h: number }[] = [];
  for (const k of cajas) {
    const fila = filas.find((q) => q.libre >= k.w);
    if (fila) fila.libre -= k.w;
    else filas.push({ libre: ANCHO_TELA - k.w, h: k.h });
  }
  const total = filas.reduce((s, q) => s + q.h, 0);
  return Math.ceil((total * 1.08) / 10) * 10;
}

export interface Compra {
  tecnica: "tela" | "crochet";
  /** Id de la tela; vacío en los hilos */
  tela: string;
  color: string;
  /** cm de tela o gramos de hilo */
  cantidad: number;
}

/** Tela e hilo que hacen falta, agrupados por color. Son cantidades aproximadas. */
export function comprasDe(d: MiPrenda, piezas: PiezaPatron[]): Compra[] {
  const grupos = new Map<string, PiezaPatron[]>();
  for (const x of piezas) {
    const k = `${x.tecnica}|${x.tecnica === "tela" ? x.eleccion.material : ""}|${x.eleccion.color}`;
    grupos.set(k, [...(grupos.get(k) ?? []), x]);
  }
  const hilo = HILOS.find((h) => h.id === d.hilo)!;
  return [...grupos.entries()]
    .map(([k, l]) => {
      const [tecnica, tela, color] = k.split("|");
      if (tecnica === "tela") return { tecnica: "tela" as const, tela, color, cantidad: largoDeTela(l) };
      const cm2 = l.reduce((s, x) => s + (x.molde.forma === "abanico" ? ((x.pieza.ancho + (x.pieza.fin ?? x.pieza.ancho)) / 2) * x.pieza.alto : x.pieza.ancho * x.pieza.alto) * x.pieza.cantidad, 0);
      return { tecnica: "crochet" as const, tela, color, cantidad: Math.max(25, Math.ceil(((cm2 / 10000) * hilo.gramosM2 * 1.15) / 25) * 25) };
    })
    .sort((a, b) => a.tecnica.localeCompare(b.tecnica) * -1);
}

/** Cuentas para tejer una pieza con el punto y la muestra elegidos. */
export function cuentas(x: PiezaPatron) {
  const { pts, vue } = x.muestra;
  const enPuntos = (cm: number) => Math.max(1, Math.round((cm * pts) / 10));
  const enHileras = (cm: number) => Math.max(1, Math.round((cm * vue) / 10));
  // la manga se empieza por el puño; el resto, por el borde de abajo
  const inicio = x.molde.forma === "manga" || x.molde.forma === "pierna" ? (x.molde.medidas.boca ?? x.pieza.ancho) : x.pieza.ancho;
  const cal = x.punto ? calcularCadenaBase(x.punto, inicio, pts) : null;
  return {
    enPuntos,
    enHileras,
    inicio,
    cadena: cal?.cadenas ?? enPuntos(inicio),
    repeticiones: cal?.repeticiones,
    hileras: enHileras(x.pieza.alto),
    /** Motivos que se empiezan en el centro y crecen en redondo */
    enRedondo: x.punto?.worked_in === "rounds",
  };
}

/** Pasa un diseño guardado o una sesión anterior a un estado válido; null si ya no se puede abrir. */
export function revisar(x: unknown): MiPrenda | null {
  if (!x || typeof x !== "object") return null;
  const d = x as Partial<MiPrenda>;
  const p = prendaDe(String(d.prenda));
  if (!p) return null;
  const base = nuevaPrenda(p);
  const num = (n: unknown, min: number, max: number) => typeof n === "number" && n >= min && n <= max;
  const esMuestra = (m: unknown): m is Muestra => !!m && num((m as Muestra).pts, 4, 60) && num((m as Muestra).vue, 2, 80);
  const zonas: Record<string, EleccionZona> = {};
  for (const z of p.zonas) {
    const e = d.zonas?.[z.id];
    if (e && infoMaterial(e.material) && /^#[0-9a-f]{6}$/i.test(e.color)) zonas[z.id] = { material: e.material, color: e.color };
    else if (z.id !== "aplicacion" && base.zonas[z.id]) zonas[z.id] = base.zonas[z.id];
  }
  const o = { ...base.opciones, ...d.opciones };
  if (p.formas) {
    const pedida = d.opciones?.forma ?? {};
    o.forma = Object.fromEntries(p.formas.map((g) => [g.id, g.valores.some((v) => v.id === pedida[g.id]) ? pedida[g.id] : g.defecto]));
    o.cm = Object.fromEntries(p.formas.filter((g) => g.cm && num(d.opciones?.cm?.[g.id], -LIMITE_CM, LIMITE_CM)).map((g) => [g.id, d.opciones!.cm![g.id]]));
  }
  return {
    ...base,
    opciones: { ...o, talle: medidasTalle(o.talle).talle },
    zonas,
    hilo: HILOS.some((h) => h.id === d.hilo) ? d.hilo! : base.hilo,
    muestra: esMuestra(d.muestra) ? d.muestra : undefined,
    porPunto: Object.fromEntries(Object.entries(d.porPunto ?? {}).filter(([k, m]) => buscarPunto(k) && esMuestra(m))),
    nombre: typeof d.nombre === "string" ? d.nombre : "",
    foto: typeof d.foto === "string" && d.foto.startsWith("data:image/") ? d.foto : undefined,
    guardado: typeof d.guardado === "string" ? d.guardado : undefined,
  };
}

/** Pone el punto pedido desde la biblioteca en la parte donde mejor queda. */
export function conPunto(d: MiPrenda, id: string): MiPrenda {
  const p = prendaDe(d.prenda);
  const punto = buscarPunto(id);
  if (!p || !punto) return d;
  const tejidas = p.zonas.filter((z) => infoMaterial(d.zonas[z.id]?.material ?? "")?.tecnica === "crochet" && z.id !== "aplicacion");
  const z = tejidas.find((q) => q.sugeridas.includes(punto.category)) ?? tejidas[0];
  return z ? { ...d, zonas: { ...d.zonas, [z.id]: { ...d.zonas[z.id], material: id } } } : d;
}
