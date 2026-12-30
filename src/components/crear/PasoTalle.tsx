"use client";

import { cintura, medidasTalle, TALLES } from "@/lib/medidas";
import { HILOS, muestraGeneral, type MiPrenda } from "@/lib/mi-prenda";
import { fmt } from "@/lib/textos-crear";
import { textosMiPrenda } from "@/lib/textos-mi-prenda";
import { useIdioma } from "../Idioma";
import Numero from "./Numero";

const ELEGIDO = "!border-vino !bg-rubor";

/** Paso 2: talle y grosor del hilo (o la muestra propia). */
export default function PasoTalle({ d, onCambiar }: { d: MiPrenda; onCambiar: (d: MiPrenda) => void }) {
  const { idioma } = useIdioma();
  const t = textosMiPrenda[idioma];
  const m = medidasTalle(d.opciones.talle);
  const muestra = muestraGeneral(d);

  return (
    <div className="mx-auto max-w-2xl space-y-9 px-4 py-6">
      <section>
        <h1 className="text-[2rem] leading-tight sm:text-4xl">{t.t2}</h1>
        <p className="mt-2 text-tinta-suave">{t.s2}</p>
        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-9">
          {TALLES.map((x) => (
            <button
              key={x.talle}
              aria-pressed={x.talle === d.opciones.talle}
              onClick={() => onCambiar({ ...d, opciones: { ...d.opciones, talle: x.talle } })}
              className={`min-h-12 rounded-xl border border-borde bg-papel text-lg ${x.talle === d.opciones.talle ? `${ELEGIDO} font-semibold text-vino` : ""}`}
            >
              {x.talle}
            </button>
          ))}
        </div>
        <dl className="tarjeta mt-4 grid grid-cols-3 divide-x divide-borde py-3 text-center">
          {[
            [t.busto, m.busto],
            [t.cintura, cintura(m)],
            [t.cadera, m.cadera],
          ].map(([n, v]) => (
            <div key={n}>
              <dt className="text-sm text-tinta-suave">{n}</dt>
              <dd className="text-xl">{v} cm</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm text-tinta-suave">{t.entreTalles}</p>
      </section>

      <section>
        <h2 className="text-2xl">{t.t2b}</h2>
        <p className="mt-1 text-tinta-suave">{t.s2b}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {HILOS.map((h, i) => {
            const si = !d.muestra && d.hilo === h.id;
            return (
              <button
                key={h.id}
                aria-pressed={si}
                onClick={() => onCambiar({ ...d, hilo: h.id, muestra: undefined })}
                className={`flex flex-col items-center gap-2 rounded-xl border border-borde bg-papel px-1 py-3 text-center ${si ? ELEGIDO : ""}`}
              >
                <span aria-hidden className="flex h-5 items-center">
                  <span className="block w-14 rounded-full bg-vino" style={{ height: 3 + i * 5 }} />
                </span>
                <span className="font-semibold">{t[h.id]}</span>
                <span className="text-xs leading-tight text-tinta-suave">{fmt(t.aguja, { a: h.aguja })}</span>
              </button>
            );
          })}
        </div>
        <div className={`mt-2 rounded-xl border border-borde bg-papel ${d.muestra ? ELEGIDO : ""}`}>
          <button aria-expanded={!!d.muestra} onClick={() => onCambiar({ ...d, muestra: d.muestra ? undefined : muestra })} className="block w-full px-4 py-3 text-left">
            <span className="block font-semibold">{t.tengoMuestra}</span>
            <span className="block text-sm text-tinta-suave">{t.tengoMuestraSub}</span>
          </button>
          {d.muestra && (
            <div className="grid grid-cols-2 gap-3 px-4 pb-4">
              <Numero titulo={t.puntos10} valor={d.muestra.pts} min={4} max={60} onCambiar={(pts) => onCambiar({ ...d, muestra: { ...muestra, pts } })} />
              <Numero titulo={t.hileras10} valor={d.muestra.vue} min={2} max={80} onCambiar={(vue) => onCambiar({ ...d, muestra: { ...muestra, vue } })} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
