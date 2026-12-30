"use client";

import { COSTURA, prendaDe, type MiPrenda, type PiezaPatron } from "@/lib/mi-prenda";
import type { Molde } from "@/lib/patrones2d";
import { fmt, nom } from "@/lib/textos-crear";
import { textosMiPrenda } from "@/lib/textos-mi-prenda";
import { useIdioma } from "../Idioma";

// Lo que entra cómodo en A4 y en carta, en cm
const HOJA_W = 19;
const HOJA_H = 25;

/** Hojas que hacen falta para el molde en tamaño real. Las piezas simétricas van por la mitad, al doblez. */
export function hojasDe(m: Molde) {
  const ancho = (m.simetrica ? m.w / 2 : m.w + COSTURA) + COSTURA;
  const alto = m.h + COSTURA * 2;
  const cols = Math.ceil(ancho / HOJA_W);
  const filas = Math.ceil(alto / HOJA_H);
  return Array.from({ length: cols * filas }, (_, i) => ({ col: i % cols, fila: Math.floor(i / cols) }));
}

/** Parte un texto en renglones: el SVG no lo hace solo. */
function renglones(texto: string, largo: number) {
  const l = [""];
  for (const p of texto.split(" ")) {
    if ((l[l.length - 1] + p).length > largo) l.push("");
    l[l.length - 1] += (l[l.length - 1] ? " " : "") + p;
  }
  return l;
}

/** Molde en tamaño real, repartido en hojas para pegar. Solo se ve al imprimir. */
export default function Hojas({ d, x }: { d: MiPrenda; x: PiezaPatron }) {
  const { idioma } = useIdioma();
  const t = textosMiPrenda[idioma];
  const m = x.molde;
  const nombre = `${nom(prendaDe(d.prenda)!.nombre, idioma)} · ${nom(x.pieza.nombre, idioma)} · ${fmt(t.talle, { t: d.opciones.talle })}`;
  return (
    <div>
      {hojasDe(m).map(({ col, fila }, i) => {
        const x0 = -COSTURA + col * HOJA_W;
        const y0 = -COSTURA + fila * HOJA_H;
        const id = `corte-${i}`;
        return (
          <div key={i} className="hoja-real">
            <p style={{ fontSize: "10pt", height: "7mm", margin: 0 }}>
              {fmt(t.realTitulo, { p: nombre, f: String.fromCharCode(65 + fila), c: col + 1 })}
            </p>
            <svg width={`${HOJA_W}cm`} height={`${HOJA_H}cm`} viewBox={`${x0} ${y0} ${HOJA_W} ${HOJA_H}`} style={{ display: "block" }}>
              <defs>
                <clipPath id={id}>
                  <rect x={-COSTURA - 1} y={-COSTURA - 1} width={(m.simetrica ? m.w / 2 : m.w + 2) + COSTURA + 1} height={m.h + COSTURA * 2 + 2} />
                </clipPath>
              </defs>
              <g clipPath={`url(#${id})`} strokeLinejoin="round">
                {/* el borde de afuera de este trazo ancho queda a 1 cm: es la línea de corte */}
                <path d={m.d} fill="none" stroke="#3b2730" strokeWidth={COSTURA * 2 + 0.06} />
                <path d={m.d} fill="#fff" stroke="#fff" strokeWidth={COSTURA * 2 - 0.02} />
                <path d={m.d} fill="none" stroke="#3b2730" strokeWidth={0.05} strokeDasharray="0.4 0.25" />
                {m.guias.map((g) => (
                  <path key={g} d={g} fill="none" stroke="#8f3f52" strokeWidth={0.04} strokeDasharray="0.2 0.2" />
                ))}
              </g>
              {/* la letra de la hoja, para ubicarla al pegar */}
              <text x={x0 + HOJA_W / 2} y={y0 + 10.5} fontSize={3} fill="#8f3f52" fillOpacity={0.16} textAnchor="middle">
                {String.fromCharCode(65 + fila)}
                {col + 1}
              </text>
              {m.simetrica && (
                <g>
                  <path d={`M${m.w / 2} -1 V${m.h + 1}`} stroke="#8f3f52" strokeWidth={0.08} />
                  <text x={m.w / 2 - 0.4} y={m.h / 2} fontSize={0.55} fill="#8f3f52" textAnchor="middle" transform={`rotate(-90 ${m.w / 2 - 0.4} ${m.h / 2})`}>
                    {t.doblez}
                  </text>
                </g>
              )}
              <rect x={x0 + 0.02} y={y0 + 0.02} width={HOJA_W - 0.04} height={HOJA_H - 0.04} fill="none" stroke="#999" strokeWidth={0.03} strokeDasharray="0.1 0.3" />
              {i === 0 && (
                <g>
                  <rect x={x0 + 11} y={y0 + 13} width={5} height={5} fill="none" stroke="#3b2730" strokeWidth={0.04} />
                  <text x={x0 + 13.5} y={y0 + 15.7} fontSize={0.6} fill="#3b2730" textAnchor="middle">
                    5 cm
                  </text>
                  {renglones(t.realAyuda, 38).map((r, k) => (
                    <text key={r} x={x0 + 13.5} y={y0 + 18.7 + k * 0.5} fontSize={0.36} fill="#3b2730" textAnchor="middle">
                      {r}
                    </text>
                  ))}
                </g>
              )}
            </svg>
          </div>
        );
      })}
    </div>
  );
}
