import fotos from "@/data/fotos-revista.json";
import guia from "@/data/guia-revista.json";

export interface PasoRevista {
  titulo: string;
  pasos: string[];
  extra?: string;
}

const porPunto = fotos as Record<string, PasoRevista>;

/** Pasos explicados en palabras, por punto de la biblioteca. */
export function pasosRevista(idPunto: string): PasoRevista | null {
  return porPunto[idPunto] ?? null;
}

export const guiaRevista = guia;

/** Cómo llaman las tejedoras al punto (medio punto, vareta…). */
export function equivalenciaRevista(idPunto: string) {
  return guia.equivalencias.find((e) => e.punto === idPunto) ?? null;
}
