import type { Idioma } from "@/lib/textos";

// Láminas propias que acompañan la ficha de un punto (el diagrama principal es el SVG de cada punto).
export interface Diagrama {
  archivo: string;
  nombre: Record<Idioma, string>;
}

const fijo = (archivo: string, es: string, en: string, pt: string): Diagrama => ({
  archivo: `/diagramas/${archivo}.webp`,
  nombre: { es, en, pt },
});

/** Láminas de paso a paso que se muestran debajo del punto. */
const pasoAPaso: Record<string, Diagrama> = {
  broomstick_lace: fijo("punto-peruano-pasos", "Punto peruano, paso a paso", "Broomstick lace, step by step", "Ponto peruano, passo a passo"),
};
export const pasosDe = (id: string): Diagrama | undefined => pasoAPaso[id];

/** Puntos armados en etapas: una lámina de Monica por cada tramo de vueltas, en orden. */
const porVueltas: Record<string, Diagrama[]> = {
  granny_square_flower: [
    fijo("granny-flor-1", "1 · Centro y primera capa (vueltas 1 a 3)", "1 · Center and first layer (rounds 1–3)", "1 · Centro e primeira camada (carreiras 1 a 3)"),
    fijo("granny-flor-2", "2 · Segunda capa de pétalos (vueltas 4 y 5)", "2 · Second layer of petals (rounds 4–5)", "2 · Segunda camada de pétalas (carreiras 4 e 5)"),
    fijo("granny-flor-3", "3 · De la flor al cuadrado (vueltas 6 a 8)", "3 · From flower to square (rounds 6–8)", "3 · Da flor ao quadrado (carreiras 6 a 8)"),
  ],
};

export const diagramasPorVueltas = (id: string): Diagrama[] => porVueltas[id] ?? [];

export const textosDiagramas = {
  es: { pasoAPaso: "Paso a paso" },
  en: { pasoAPaso: "Step by step" },
  pt: { pasoAPaso: "Passo a passo" },
};
