import { TEJIDOS } from "./tejidos-datos";
import { esTela, lienzoTela, tenir } from "./telas3d";
import { lienzoTextura, normalDesdeAltura } from "./texturas3d";

/**
 * Texturas del maniquí. Los puntos salen de las fotos de las muestras (public/tejidos),
 * teñidas del color elegido; las telas se tejen hilo por hilo.
 */

/** Los puntos sin baldosa propia usan la de la muestra más parecida de su familia. */
const PARECIDO: Record<string, string> = {
  bajo: "single_crochet",
  vareta: "double_crochet",
  relieve: "front_post_double_crochet",
  motas: "bobble_stitch",
  tunecino: "tunisian_simple_stitch",
  concha: "fan_stitch",
  abanico: "fan_stitch",
  red: "chain_arc_mesh",
  filete: "filet_mesh",
  filete_bloques: "dc_blocks_with_arches",
  uves: "v_stitch",
  granny_filas: "granny_stitch",
  granny: "granny_square",
  flores: "puff_petal_flower",
};
const PROPIO: Record<string, string> = { solomon_net: "solomon_knot", solomon_crossed_dc: "solomon_knot" };

export function tejidoDe(puntoId: string, textura: string) {
  const id = TEJIDOS[puntoId] ? puntoId : (PROPIO[puntoId] ?? PARECIDO[textura] ?? "single_crochet");
  const [ancho, alto, calado] = TEJIDOS[id];
  return { tejido: id, ancho, alto, calado: calado === 1 };
}

/**
 * Puntillas para ruedos, puños y escotes: tejidas con scripts/puntillas-3d.mjs, una onda por baldosa,
 * [ancho, alto] en cm. Arriba van cosidas y abajo terminan.
 */
const PUNTILLAS: Record<string, [number, number]> = {
  abanico: [2.6, 4],
  abanico_fino: [1.1, 1.4],
  picot: [1.6, 4],
  picot_fino: [0.7, 1.4],
  picos: [2.4, 4],
  red: [2, 4],
};

/** La puntilla que le toca a un punto cuando va en un borde; los puntos tupidos no llevan: hacen una franja lisa. */
export function puntillaDe(puntoId: string, categoria: string): string | null {
  if (/triangle|peaked/.test(puntoId)) return "picos";
  if (/picot/.test(puntoId)) return "picot";
  if (/fan|shell|scallop|artistic/.test(puntoId)) return "abanico";
  return categoria === "calados" ? "red" : null;
}

/** Medidas de la puntilla para una franja de `alto` cm: en las angostas va la versión fina. */
function puntilla(tipo: string, alto: number) {
  const fino = alto < 2.4;
  const id = fino ? (tipo === "abanico" ? "abanico_fino" : "picot_fino") : tipo;
  const [ancho, largo] = PUNTILLAS[id];
  return { tejido: `puntilla_${id}`, ancho: (ancho * alto) / largo };
}

/**
 * Encajes comprados por metro. Con el nombre solo van calados, del color elegido;
 * con «_forro» el color es el del forro y el encaje va en crudo por encima.
 */
const FORRO = "_forro";
export const esEncaje = (id: string) => id.startsWith("encaje_");
const archivo = (id: string) => id.replace(FORRO, "");

interface Foto {
  /** Luz de cada punto del hilo (168 = tono normal) y si hay hilo o hueco */
  luz: Uint8ClampedArray;
  hilo: Uint8ClampedArray | null;
  lado: number;
}
const fotos = new Map<string, Foto | "falla">();
const enCurso = new Map<string, Promise<void>>();

/** Baja la baldosa de un punto. Nunca falla: sin conexión se usa el dibujo de antes. */
export function cargarTejido(tejido: string): Promise<void> {
  const id = archivo(tejido);
  if (fotos.has(id)) return Promise.resolve();
  let p = enCurso.get(id);
  if (!p) {
    p = (async () => {
      try {
        const img = new Image();
        img.src = `/tejidos/${id}.webp`;
        await img.decode();
        const n = img.naturalWidth,
          alto = img.naturalHeight;
        const c = document.createElement("canvas");
        c.width = n;
        c.height = alto;
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        const px = ctx.getImageData(0, 0, n, alto).data;
        const canal = (desde: number) => Uint8ClampedArray.from({ length: n * n }, (_, i) => px[(desde + i) * 4]);
        fotos.set(id, { luz: canal(0), hilo: alto > n ? canal(n * n) : null, lado: n });
      } catch {
        // el corte puede ser pasajero: se vuelve a intentar la próxima vez que se elija el punto
        fotos.set(id, "falla");
        setTimeout(() => fotos.delete(id), 30000);
      }
      enCurso.delete(id);
    })();
    enCurso.set(id, p);
  }
  return p;
}

export const tejidoListo = (id: string) => fotos.has(archivo(id));

function lienzoFoto(f: Foto, color: string, modo: "color" | "bump"): HTMLCanvasElement {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = f.lado;
  const ctx = lienzo.getContext("2d")!;
  const img = ctx.createImageData(f.lado, f.lado);
  const n = parseInt(color.slice(1), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  for (let i = 0; i < f.luz.length; i++) {
    const p = i * 4,
      h = f.hilo ? f.hilo[i] : 255;
    if (modo === "color") {
      tenir(c, f.luz[i] / 168, img.data, p);
      img.data[p + 3] = h;
    } else {
      img.data[p] = img.data[p + 1] = img.data[p + 2] = (f.luz[i] * h) / 255;
      img.data[p + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return lienzo;
}

/** Encaje en crudo sobre un forro liso del color elegido. */
function conForro(f: Foto, color: string): HTMLCanvasElement {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = f.lado;
  const ctx = lienzo.getContext("2d")!;
  const n = parseInt(color.slice(1), 16);
  const claro = 0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) > 215;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, f.lado, f.lado);
  // sobre un forro muy claro el encaje se perdería: ahí el forro va apenas más oscuro
  if (claro) {
    ctx.fillStyle = "rgba(120,85,70,.2)";
    ctx.fillRect(0, 0, f.lado, f.lado);
  }
  ctx.drawImage(lienzoFoto(f, claro ? "#fbf7f0" : "#f3ece1", "color"), 0, 0);
  return lienzo;
}

/** Color o relieve de un punto ya bajado (`tejido`), con el dibujo de antes si no se pudo bajar. */
export function lienzoTejido(tejido: string, textura: string, color: string, modo: "color" | "bump") {
  const f = fotos.get(archivo(tejido));
  if (f && f !== "falla" && modo === "color" && tejido.endsWith(FORRO)) return conForro(f, color);
  return f && f !== "falla" ? lienzoFoto(f, color, modo) : lienzoTextura(textura, color, modo);
}

const muestras = new Map<string, string>();
/** Miniatura cuadrada del punto o la tela en su color, como se ve en la prenda. */
export async function muestraTejido(id: string, textura: string, color: string): Promise<string> {
  const clave = `${id}|${color}`;
  const hecha = muestras.get(clave);
  if (hecha) return hecha;
  const chica = document.createElement("canvas");
  chica.width = chica.height = 160;
  const ctx = chica.getContext("2d")!;
  if (esTela(id)) ctx.drawImage(lienzoTela(id, color, "color"), 0, 0, 200, 200, 0, 0, 160, 160);
  else if (esEncaje(id)) {
    await cargarTejido(id);
    // el calado se muestra sobre un fondo, si no los hilos claros no se ven
    ctx.fillStyle = "#b98a86";
    ctx.fillRect(0, 0, 160, 160);
    ctx.drawImage(lienzoTejido(id, textura, color, "color"), 0, 0, 160, 160);
  } else {
    const t = tejidoDe(id, textura);
    await cargarTejido(t.tejido);
    // 4 cm de tejido
    const w = (160 * t.ancho) / 4,
      h = (160 * t.alto) / 4,
      l = lienzoTejido(t.tejido, textura, color, "color");
    for (let y = 0; y < 160; y += h) for (let x = 0; x < 160; x += w) ctx.drawImage(l, x, y, w, h);
  }
  const url = chica.toDataURL("image/webp", 0.85);
  muestras.set(clave, url);
  return url;
}

/** Lo que el taller 3D (que corre en su propia página) necesita para vestir al maniquí. */
export const texturasTaller = {
  listo: tejidoListo,
  cargar: cargarTejido,
  tejido: lienzoTejido,
  puntilla,
  esTela,
  tela: lienzoTela,
  normal: normalDesdeAltura,
};
