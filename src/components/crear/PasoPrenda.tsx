"use client";

import { ArrowRight, Dress, PersonSimple } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { GUIA_PRENDAS } from "@/lib/guia-prendas";
import type { MiPrenda } from "@/lib/mi-prenda";
import { buscarPunto, tx } from "@/lib/puntos";
import { PRENDAS } from "@/lib/taller";
import type { DisenoGuardado } from "@/lib/taller-unido";
import { fmt, nom } from "@/lib/textos-crear";
import { textosMiPrenda } from "@/lib/textos-mi-prenda";
import { useIdioma } from "../Idioma";

const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** Paso 1: elegir la prenda, seguir con la que quedó empezada o abrir una guardada. */
export default function PasoPrenda({
  enCurso,
  punto,
  guardados,
  onElegir,
  onSeguir,
  onAbrir,
  onEliminar,
}: {
  enCurso: MiPrenda | null;
  punto: string | null;
  guardados: DisenoGuardado[];
  onElegir: (id: string) => void;
  onSeguir: () => void;
  onAbrir: (d: DisenoGuardado) => void;
  onEliminar: (d: DisenoGuardado) => void;
}) {
  const { idioma } = useIdioma();
  const t = textosMiPrenda[idioma];
  const p = PRENDAS.find((x) => x.id === enCurso?.prenda);
  const pedido = punto ? buscarPunto(punto) : undefined;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-[2rem] leading-tight sm:text-4xl">{t.t1}</h1>
        <p className="mt-2 max-w-2xl text-tinta-suave">{pedido ? fmt(t.conPunto, { n: minuscula(tx(pedido.name, idioma)) }) : t.s1}</p>
      </div>

      {enCurso && p && !pedido && (
        <button onClick={onSeguir} className="flex w-full items-center gap-4 rounded-[var(--radius-suave)] border border-vino bg-rubor p-3 text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enCurso.foto ?? `/prendas/${p.id}.webp`} alt="" className="h-20 w-16 shrink-0 rounded-lg object-cover" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{fmt(t.seguir, { n: enCurso.nombre || minuscula(nom(p.nombre, idioma)) })}</span>
            <span className="block text-sm text-tinta-suave">{t.seguirSub}</span>
          </span>
          <ArrowRight aria-hidden className="h-6 w-6 shrink-0 text-vino" />
        </button>
      )}

      {[
        { titulo: t.basicas, sub: t.basicasSub, lista: PRENDAS.filter((x) => x.formas), cols: "md:grid-cols-4" },
        { titulo: t.modelos, sub: t.modelosSub, lista: PRENDAS.filter((x) => !x.formas), cols: "md:grid-cols-3" },
      ].map((grupo) => (
      <section key={grupo.titulo}>
      <h2 className="text-2xl">{grupo.titulo}</h2>
      <p className="mb-3 mt-1 text-tinta-suave">{grupo.sub}</p>
      <ul className={`grid grid-cols-2 gap-3 sm:gap-5 ${grupo.cols}`}>
        {grupo.lista.map((x) => {
          const g = GUIA_PRENDAS[x.id];
          return (
            <li key={x.id}>
              <button onClick={() => onElegir(x.id)} className="tarjeta group flex h-full w-full flex-col overflow-hidden text-left transition hover:border-vino">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/prendas/${x.id}.webp`} alt="" width={450} height={570} className="aspect-[15/18] w-full bg-rubor object-cover" />
                <span className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
                  <span className="font-titulo text-[1.2rem] leading-snug sm:text-xl">{nom(x.nombre, idioma)}</span>
                  <span className="hidden text-sm text-tinta-suave sm:block">{nom(x.descripcion, idioma)}</span>
                  {g && <span className="mt-auto pt-1 text-xs text-vino">{nom(g.nivel, idioma)}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </section>
      ))}

      {guardados.length > 0 && (
        <section>
          <h2 className="mb-3 text-2xl">{t.tusDisenos}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {guardados.map((d) => (
              <li key={d.id} className="tarjeta p-2.5">
                <button onClick={() => onAbrir(d)} className="block w-full text-left">
                  <span className="flex aspect-[15/19] items-center justify-center overflow-hidden rounded-lg bg-crema">
                    {d.foto?.startsWith("data:image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={d.foto} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Dress weight="thin" aria-hidden className="h-16 w-16 text-vino" />
                    )}
                  </span>
                  <span className="mt-2 block truncate font-semibold">{d.nombre}</span>
                </button>
                <button onClick={() => onEliminar(d)} className="mt-1 py-1 text-sm text-tinta-suave underline-offset-4 hover:text-vino hover:underline">
                  {t.eliminar}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/crear/libre" className="flex items-center gap-4 rounded-[var(--radius-suave)] border border-borde bg-papel p-4 hover:border-vino">
        <PersonSimple aria-hidden weight="light" className="h-8 w-8 shrink-0 text-vino" />
        <span>
          <span className="block font-semibold">{t.libre}</span>
          <span className="block text-sm text-tinta-suave">{t.libreSub}</span>
        </span>
      </Link>
    </div>
  );
}
