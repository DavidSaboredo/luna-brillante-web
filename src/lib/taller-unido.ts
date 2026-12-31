// Une los datos de Crear prenda (prendas de tela y crochet, puntos, talles, armado) con el taller 3D
// que vive en public/taller-indumentaria. El taller lee `window.LunaTaller` y devuelve una `ApiTaller`.
import { formaTaller, type FormaTaller } from "./basicas";
import { cintura, TALLES } from "./medidas";
import { categorias, puntosParaPrenda, rutaIlustracion, tx } from "./puntos";
import { opcionesPara, PRENDAS, texturaDePunto, type Diseno, type EleccionZona, type Manga, type Opciones, type Prenda } from "./taller";
import { esEncaje, puntillaDe, tejidoDe, texturasTaller } from "./tejidos3d";
import { nom } from "./textos-crear";
import type { Idioma } from "./textos";

/** Una pieza a tejer o cortar, medida sobre la prenda 3D y llevada al talle. */
export interface PiezaTaller {
  key: string;
  nombre: string;
  cant: number;
  ancho: number;
  alto: number;
  /** Ancho al empezar y al terminar, en las piezas que cambian de ancho */
  ini?: number;
  fin?: number;
  /** "" = todavía muestra la tela original del modelo */
  mat: "" | "tela" | "crochet";
  matn: string;
  punto: string;
  color: string;
  pts: number;
  vue: number;
}

export interface PrendaTaller {
  gid: string;
  n: string;
  slot: string;
  grp: string;
  /** Diseño de tela y crochet del que salió, si corresponde */
  dis: string;
  piezas: PiezaTaller[];
}

export interface DatosTaller {
  talle: string;
  busto: number;
  cintura: number;
  cadera: number;
  pts: number;
  vue: number;
  prendas: PrendaTaller[];
}

export interface Receta {
  gid: string;
  dis: string;
  ins: string[];
  piezas: Record<string, { mat: string; color: string; vol?: number; len?: number }>;
  talle?: number;
  aplique?: { type: string; c: string[]; size: number };
  /** Medidas de una prenda básica, que se dibuja a medida */
  forma?: FormaTaller;
}

export interface ApiTaller {
  vista(v: "taller" | "molde"): void;
  pausa(si: boolean): void;
  camara(angulo: number): void;
  /** Mueve al maniquí en la pantalla o lo vuelve a encuadrar. */
  mover(que: "subir" | "bajar" | "centrar" | "acercar" | "alejar"): void;
  receta(r: Receta, limpio?: boolean): void;
  punto(id: string): void;
  talle(t: number): void;
  muestra(puntos: number, vueltas: number): void;
  datos(): DatosTaller;
  elegir(key: string): void;
  instantanea(): unknown;
  /** Foto de la prenda en vertical (15 × 19); `ancho` en píxeles, 150 si no se indica */
  foto(ancho?: number): string;
  cargar(d: unknown): boolean;
}

/** Diseño guardado: los nuevos llevan el estado completo del taller; los anteriores, prenda y zonas. */
export interface DisenoGuardado extends Diseno {
  taller?: unknown;
  foto?: string;
  /** Del recorrido paso a paso */
  hilo?: string;
  muestra?: { pts: number; vue: number };
  porPunto?: Record<string, { pts: number; vue: number }>;
}

interface Modelo {
  /** Modelo 3D según la manga pedida */
  modelo: (o: Opciones) => string;
  detalles: string[];
  /** Zona de la prenda original → zonas del modelo 3D */
  zonas: Record<string, string[]>;
  largoManga?: Partial<Record<Manga, number>>;
}

const MANGA: Record<Manga, number> = { sin: 0, corta: 40, tres_cuartos: 75, larga: 100 };

const ARRIBA = { cuerpo: ["del", "esp"], mangas: ["mi", "md"], cuello: ["cue"] };
const MODELOS: Record<string, Modelo> = {
  basica_remera: { modelo: () => "base_remera", detalles: [], zonas: { ...ARRIBA, ruedo: ["rue", "pui", "pud"] } },
  basica_vestido: { modelo: () => "base_vestido", detalles: [], zonas: { ...ARRIBA, falda: ["fad", "fat"], ruedo: ["rue", "pui", "pud"] } },
  basica_pantalon: { modelo: () => "base_pantalon", detalles: [], zonas: { piernas: ["dil", "ddr", "til", "tdr"], pretina: ["pre"], ruedo: ["rud", "rui"] } },
  basica_pollera: { modelo: () => "base_pollera", detalles: [], zonas: { falda: ["fad", "fat"], pretina: ["pre"], ruedo: ["rue"] } },
  blusa_entredos: {
    modelo: (o) => (o.manga === "larga" || o.manga === "tres_cuartos" ? "janexx_old_female_sweater" : "joepal_crude_t_shirt_female"),
    detalles: ["en"],
    zonas: { espalda: ["zcu"], delantero: ["zcu"], entredos: ["zen"], mangas: ["zma"], escote: ["zco"], ruedo: ["zdo", "zpu"] },
    largoManga: { corta: 100 },
  },
  camisa_mangas: {
    modelo: () => "punkduck_lace_up_blouse",
    detalles: ["ce", "si"],
    zonas: { espalda: ["zcu"], delantero: ["zcu", "zdo"], cuello: ["zco"], canesu: ["zce"], mangas: ["zma"], punos: ["zpu"], union: ["zsi"] },
  },
  campera_jean: {
    modelo: () => "mindfront_lusekofta",
    detalles: ["ce"],
    zonas: { cuerpo: ["zcu"], mangas: ["zma"], cuello: ["zco"], canesu: ["zce"], punos_cintura: ["zpu", "zdo"] },
  },
  vestido_canesu: {
    modelo: () => "mindfront_f_dress_11",
    detalles: ["cj", "fc"],
    zonas: { canesu: ["zcj", "zcu", "zco"], falda: ["zfa"], mangas: ["zma", "zpu"], cintura: ["zfc"], ruedo: ["zdo"] },
    largoManga: { corta: 60, tres_cuartos: 100 },
  },
  kimono: {
    modelo: () => "mindfront_kimono",
    detalles: ["en"],
    zonas: { espalda: ["zcu", "zfa"], delanteros: ["zcu", "zfa"], mangas: ["zma"], solapa: ["zen", "zco"], ruedo: ["zdo", "zpu"] },
    largoManga: { tres_cuartos: 100 },
  },
  falda_franja: {
    modelo: () => "sonicteam998_maria_skirt",
    detalles: ["fr"],
    zonas: { pretina: ["zci"], paneles: ["zfa"], franja: ["zfr"], ruedo: ["zdo"] },
  },
};

const TELA_TALLER: Record<string, string> = { lino: "lino", algodon: "popelina", gasa: "gasa", tul: "tul", denim: "jean" };

/** Pasa una prenda de tela y crochet (con sus opciones y sus zonas) al taller 3D. */
export function recetaDe(p: Prenda, o: Opciones, zonas: Record<string, EleccionZona>): Receta {
  const m = MODELOS[p.id];
  const piezas: Receta["piezas"] = {};
  for (const [zona, destinos] of Object.entries(m.zonas)) {
    const e = zonas[zona];
    if (!e) continue;
    for (const z of destinos) piezas[z] = { mat: TELA_TALLER[e.material] ?? (esEncaje(e.material) ? e.material : `lb_${e.material}`), color: e.color };
  }
  if (piezas.zma) piezas.zma.len = m.largoManga?.[o.manga] ?? MANGA[o.manga];
  if (piezas.zfa) piezas.zfa.len = o.largo === "corto" ? 80 : 100;
  const vol = o.ajuste === "ajustado" ? -4 : o.ajuste === "suelto" ? 8 : 0;
  for (const z of ["zcu", "zma"]) if (piezas[z] && vol) piezas[z].vol = vol;
  const ap = zonas.aplicacion;
  return {
    gid: p.formas ? m.modelo(o) : `mh_${m.modelo(o)}`,
    forma: formaTaller(p, o),
    dis: p.id,
    ins: m.detalles,
    piezas,
    talle: o.talle,
    aplique: ap ? { type: "granny", c: [ap.color, "#f2c94c", "#6fa8dc"], size: 20 } : undefined,
  };
}

export const recetaInicial = (p: Prenda, talle?: number) => recetaDe(p, opcionesPara(p, talle ? { talle } : undefined), p.inicial ?? {});

/** Lo que el taller 3D necesita de la app. Va en `window.LunaTaller` antes de cargarlo. */
export function crearPuente(idioma: Idioma, acciones: { listo: (api: ApiTaller) => void; cambio: () => void; irPunto: (id: string) => void; vista: (v: "taller" | "molde") => void; tocar?: (key: string) => void }) {
  const cats = categorias.filter((c) => puntosParaPrenda.some((p) => p.category === c.id));
  return {
    idioma,
    puntos: puntosParaPrenda.map((p) => {
      const tex = texturaDePunto(p);
      return {
        id: p.id,
        n: tx(p.name, idioma),
        busca: [p.name.es, p.name.en, ...p.aka.es, ...p.aka.en, p.abbreviation.es].join(" "),
        cat: p.category,
        tex,
        ...tejidoDe(p.id, tex),
        puntilla: puntillaDe(p.id, p.category),
        rep: p.repeat && { m: p.repeat.multiple, p: p.repeat.plus ?? 0 },
        img: rutaIlustracion(p),
      };
    }),
    cats: cats.map((c) => ({ id: c.id, n: tx(c.name, idioma) })),
    talles: TALLES.map((t) => ({ t: String(t.talle), c: t.busto, w: cintura(t), h: t.cadera })),
    disenos: PRENDAS.filter((p) => MODELOS[p.id] && !p.formas).map((p) => {
      // sin talle: al elegir un diseño se respeta el talle que ya está puesto
      const receta = { ...recetaInicial(p), talle: undefined };
      return { id: p.id, n: nom(p.nombre, idioma), d: nom(p.descripcion, idioma), foto: receta.gid.slice(3), receta };
    }),
    texturas: texturasTaller,
    ...acciones,
  };
}

/** Zona de la prenda a la que corresponde una parte tocada en el 3D («mh_modelo.zcu»). */
export function zonaTocada(prendaId: string, key: string): string | null {
  const z = key.split(".")[1];
  return Object.entries(MODELOS[prendaId]?.zonas ?? {}).find(([, destinos]) => destinos.includes(z))?.[0] ?? null;
}

/** Guía escrita que mejor le corresponde a cada prenda del taller. */
export function guiaDe(p: PrendaTaller): string {
  if (p.dis) return p.dis;
  if (/kimono/.test(p.gid)) return "kimono";
  if (/cardigan|coat|lusekofta/.test(p.gid)) return "cardigan";
  const fijas: Record<string, string> = {
    dress: "vestido", vestido: "vestido", skirt: "falda", falda: "falda", minifalda: "falda", pants: "short", pantalon: "short", palazzo: "short",
    short: "short", sweater: "sueter", suit: "campera_jean", vest: "chaleco", capa: "poncho", crop: "blusa", blusa: "blusa", bandeau: "musculosa",
  };
  if (p.grp === "top" && !p.piezas.some((x) => x.key.endsWith(".zma"))) return "musculosa";
  return fijas[p.grp] ?? "blusa";
}

const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const listar = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}`);

/** Orden de armado (en español, como el resto de las guías): el de la prenda original, o uno según las piezas que tenga. */
export function armadoDe(p: PrendaTaller): string[] {
  const original = PRENDAS.find((x) => x.id === p.dis);
  if (original?.armado.length) return original.armado;
  const tiene = (z: string) => p.piezas.some((x) => x.key.endsWith(`.z${z}`));
  const nombres = (mat: string) => listar(p.piezas.filter((x) => x.mat === mat).map((x) => minuscula(x.nombre)));
  const telas = nombres("tela"),
    crochet = nombres("crochet"),
    pasos: string[] = [];
  if (crochet) pasos.push("Tejé una muestra de 15 cm con cada punto, medila y cargala en «Tu muestra» antes de empezar.");
  if (telas) pasos.push(`Cortá en tela: ${telas}. Dejá 1 cm de costura en cada borde.`);
  if (crochet) pasos.push(`Tejé: ${crochet}. Bloqueá cada pieza a la medida antes de coserla.`);
  if (tiene("cj") || tiene("ce")) pasos.push("Uní el canesú al resto de la pieza con una costura prolija, antes de cerrar hombros y costados.");
  if (tiene("en")) pasos.push("Cosé el entredós al centro del delantero, entre las dos mitades.");
  if (tiene("fr")) pasos.push("Cosé la franja en diagonal sobre el panel delantero, desde la pretina hasta el ruedo.");
  const pantalon = p.grp === "pants" || /^(pantalon|palazzo|short)$/.test(p.grp);
  if (pantalon) pasos.push("Cerrá la entrepierna y el costado de cada pierna; después uní las dos piernas por el tiro.");
  else if (p.slot === "bottom") pasos.push("Uní los paneles por los costados y dejá una abertura para el cierre o el botón.");
  else pasos.push("Uní los hombros y probá la prenda antes de seguir.");
  if (tiene("si")) pasos.push("Cosé la tira de unión alrededor de cada sisa.");
  if (tiene("ma")) pasos.push("Pegá las mangas a la sisa, haciendo coincidir el centro con la costura del hombro, y cerrá mangas y costados en una sola costura.");
  else if (p.slot !== "bottom") pasos.push("Cerrá los costados y terminá las sisas con una vuelta de punto bajo o un dobladillo.");
  if (tiene("fc")) pasos.push("Cosé la franja de cintura al borde inferior del cuerpo.");
  if (tiene("fa") && p.slot === "dress") pasos.push("Uní la falda al cuerpo por la cintura.");
  const bordes = [tiene("co") && "el cuello", tiene("pu") && "los puños", tiene("ci") && "la pretina", tiene("do") && "el ruedo"].filter(Boolean) as string[];
  if (bordes.length) pasos.push(`Agregá ${listar(bordes)}.`);
  pasos.push("Escondé las hebras y planchá la tela al vapor, sin aplastar el crochet.");
  return pasos;
}
