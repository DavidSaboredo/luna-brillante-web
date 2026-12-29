// Casos particulares para scripts/unificar-puntos.mjs, por id de punto.

/** Zona útil de la foto [x, y, ancho, alto] en proporción, para dejar afuera mesas y fondos. */
export const recortes = {
  filet_spider: [0.02, 0.3, 0.68, 0.66],
  eyelets_and_shells: [0.24, 0.14, 0.52, 0.72],
  staggered_filet_blocks: [0.1, 0.06, 0.82, 0.56],
  chain_lattice_spikes: [0.13, 0.17, 0.74, 0.66],
  fans_and_clusters: [0.02, 0.24, 0.96, 0.74],
  grand_shells: [0.01, 0.07, 0.98, 0.5],
};

/** Puntos que se tejen con más de un color: del hilo más crudo al más intenso. */
const dos = ["marfil", "rosa"];
const tres = ["marfil", "salvia", "rosa"];
export const colores = {
  bicolor_spike_stitch: dos,
  chain_lattice_spikes: dos,
  cluster_fan_scallops: dos,
  cluster_fans: dos,
  corner_to_corner: dos,
  dc_sc_stripes: dos,
  grand_shells: dos,
  raised_sc_ridges: dos,
  spike_dc_stripes: dos,
  two_color_shells: dos,
  five_petal_flower: dos,
  four_petal_flower: dos,
  leaf_corner_square: dos,
  raised_zigzag_lines: tres,
  multicolor_granny_square: tres,
  star_clusters_sc: tres,
  two_color_chevron: tres,
  // Mango de la aguja, en rosa.
  camel_stitch: dos,
  crossed_double_crochet: dos,
  suzette_stitch: dos,
  trinity_stitch: dos,
};

/** Fotos con papel blanco alrededor en lugar de transparencia. */
export const fondoBlanco = new Set(["grand_shells"]);

/** Huecos que no son blancos: función (r, g, b) → 0..1. */
const papel = (r, g, b) => { const max = Math.max(r, g, b), min = Math.min(r, g, b); return max > 135 && (max - min) / max < 0.17 ? 1 : 0; };
export const fondoPorColor = {
  butterfly_filet: papel,
  net_stitch: papel,
  v_and_crossed_dc: (r, g, b) => (Math.min(r, g, b) > 128 ? 1 : 0),
  fan_star_lace: (r, g) => (g > 172 && r > 188 ? 1 : 0),
  spring_filet: papel,
  filet_flower_square: (r) => (r > 190 ? 1 : 0),
  lace_zigzag: (r, g, b) => (r > 118 && g > 48 && b > 185 ? 1 : 0),
};

/** Otra foto del mismo punto cuando la principal tiene mal color. */
export const fuentes = { fans_on_dc: "output/imagenes-de-revistas/mejoradas/fotos/fans_on_dc-1.webp" };

/** Reparto manual de hilos: (r, g, b) → número de color en `colores`. */
export const separar = {
  leaf_corner_square: (r, g, b) => (g > r + 6 && g > b + 14 ? 1 : 0),
  multicolor_granny_square: (r, g, b) => (g > r + 6 && g >= b - 4 ? 1 : b > g + 10 || r > g + 16 ? 2 : 0),
  star_clusters_sc: (r, g, b) => (b > r ? 2 : g > r - 4 ? 1 : 0),
  two_color_chevron: (r, g) => (g > r - 4 ? 1 : (r - g) / r > 0.27 ? 2 : 0),
  raised_zigzag_lines: (r, g) => (g > r - 4 ? 1 : (r - g) / r > 0.27 ? 2 : 0),
};

/** Hilos matizados en rojo: el canal rojo muestra el relieve sin las manchas de color. */
export const porRojo = new Set(["wheel_filet", "solomon_net"]);

/** Hilos con brillos tan claros que se confunden con papel. */
export const sinHuecos = new Set(["a_frame_mesh", "wheel_filet", "solomon_net", "bicolor_spike_stitch", "shells_between_arches", "staggered_filet_blocks", "spike_dc_stripes"]);

/** Forzar el tratamiento cuando la detección automática no alcanza. */
export const comoRetazo = new Set(["solomon_knot", "broomstick_lace"]);
export const comoRecorte = new Set([]);
