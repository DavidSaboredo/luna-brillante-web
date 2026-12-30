// Diseños guardados en el dispositivo: los comparten el recorrido paso a paso y el diseño libre.
import type { DisenoGuardado } from "./taller-unido";

const CLAVE = "disenos";

export function leerDisenos(): DisenoGuardado[] {
  try {
    const l = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}

/** Devuelve false si el dispositivo no tiene más lugar. */
export function escribirDisenos(lista: DisenoGuardado[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}
