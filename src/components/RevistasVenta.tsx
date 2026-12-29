"use client";

import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { useIdioma } from "./Idioma";
import { revistasVenta } from "@/lib/catalogo";

/** Página de revistas: cada una con su tapa, qué contiene y el botón de compra en Hotmart. */
export default function RevistasVenta() {
  const { idioma, t } = useIdioma();
  return (
    <div className="space-y-6">
      <header className="encabezado">
        <h1>{t.revista.todas}</h1>
        <p className="mt-1 max-w-2xl text-tinta-suave">{t.revista.todasTexto}</p>
      </header>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {revistasVenta.map((r) => {
          const titulo = r.titulo[idioma];
          return (
            <article key={r.comprar} className="tarjeta flex flex-col overflow-hidden">
              {/* Las tapas tienen formatos distintos: se ven enteras sobre un fondo difuminado de la misma imagen. */}
              <div className="relative aspect-[4/5] overflow-hidden border-b border-borde bg-rubor">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.portada} alt="" aria-hidden="true" className="hidden" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.portada} alt={titulo} loading="lazy" className="mx-auto h-full w-auto max-w-full object-contain py-5 drop-shadow-[0_12px_16px_rgba(59,39,48,0.35)]" />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h2 className="text-[1.65rem] leading-tight">{titulo}</h2>
                <p className="text-base leading-snug text-tinta-suave">{r.detalle[idioma]}</p>
                <a
                  href={r.comprar}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.revista.comprar}: ${titulo}`}
                  className="boton mt-auto"
                >
                  {t.revista.comprar} <ArrowUpRight aria-hidden weight="light" className="inline h-5 w-5 shrink-0 align-[-0.2em]" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
