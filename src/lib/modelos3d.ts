import ids from "@/data/puntos3d.json";

const disponibles = new Set(ids as string[]);

/** Muestra del punto con el formato común (public/muestras, la genera scripts/unificar-puntos.mjs), o null si todavía no existe. */
export function renderPunto3D(id: string): string | null {
  return disponibles.has(id) ? `/muestras/${id}.webp` : null;
}
