"use client";

import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SECCIONES } from "@/components/Navegacion";
import TarjetaPunto from "@/components/TarjetaPunto";
import { buscarPunto, esGranny, puntos } from "@/lib/puntos";
import { useIdioma } from "@/components/Idioma";
import { TarjetaVideo } from "@/components/VideoYoutube";
import { revistasVenta } from "@/lib/catalogo";
import { DESTACADOS as IDS_VIDEOS, buscarVideo, textosVideos } from "@/lib/videos";

const DESTACADOS = ["shell_stitch", "puff_stitch", "v_stitch", "granny_square"]
  .map(buscarPunto)
  .filter((p) => p !== undefined);

const VIDEOS_DESTACADOS = IDS_VIDEOS.map(buscarVideo).filter((v) => v !== undefined);
const TOTAL_PUNTOS = puntos.filter((p) => !esGranny(p)).length;
/** Las tres tapas de la portada, en abanico. */
const ABANICO = ["-rotate-6 translate-y-4", "z-10 -translate-y-2", "rotate-6 translate-y-4"];

/** Título de sección con su enlace "ver todos". */
function Titulo({ children, sub, href, enlace }: { children: React.ReactNode; sub?: string; href: string; enlace: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2 className="text-[clamp(1.9rem,4vw,2.75rem)] leading-tight">{children}</h2>
        {sub && <p className="mt-1 text-tinta-suave">{sub}</p>}
      </div>
      <Link href={href} className="enlace">
        {enlace}
      </Link>
    </div>
  );
}

export default function Inicio() {
  const { t, idioma } = useIdioma();
  const tv = textosVideos[idioma];
  const TEXTOS: Record<string, string> = {
    herramientas: t.inicio.herrTexto,
    puntos: t.inicio.puntosTexto(TOTAL_PUNTOS),
    revista: t.inicio.revistaTexto,
    crear: t.inicio.crearTexto,
  };
  const accesos = SECCIONES.filter((s) => s.clave in TEXTOS);

  return (
    <div className="space-y-16 md:space-y-24">
      {/* Portada */}
      <section className="a-sangre relative -mt-8 overflow-hidden bg-rubor md:-mt-12">
        <div className="grid items-center gap-10 pb-20 pt-10 md:grid-cols-[1.15fr_1fr] md:pb-24 md:pt-16">
          <div className="aparece">
            <p className="font-firma text-[2.6rem] leading-none text-vino md:text-5xl">{t.inicio.bienvenida}</p>
            <h1 className="mt-4 text-[clamp(2.9rem,6.6vw,5.25rem)] leading-[1.02]">{t.inicio.titulo}</h1>
            <p className="mt-6 max-w-md text-lg">{t.inicio.texto}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/crear" className="boton">
                {t.nav.crear} <ArrowRight aria-hidden className="h-5 w-5" />
              </Link>
              <Link href="/herramientas" className="boton boton-linea">
                {t.inicio.boton}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-[min(66vw,21rem)] md:w-[min(32vw,23rem)]">
            {/* Luna fina detrás del arco */}
            <svg viewBox="0 0 200 200" aria-hidden className="absolute -left-[34%] -top-[4%] w-[70%] text-oro" fill="none" stroke="currentColor" strokeWidth="0.9">
              <path d="M122 14a86 86 0 1 0 64 128A72 72 0 1 1 122 14Z" />
            </svg>
            <div className="arco aparece relative aspect-[3/4.2] overflow-hidden bg-manteca [animation-delay:120ms]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/portada-blusa.webp" alt="" fetchPriority="high" className="h-full w-full object-cover object-top" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/tejedora/granny-flor.webp" alt="" className="aparece absolute -bottom-6 -left-[24%] w-[52%] -rotate-6 drop-shadow-[0_14px_16px_rgba(59,39,48,0.32)] [animation-delay:260ms]" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 rotate-180">
          <div className="puntilla text-crema" />
        </div>
      </section>

      {/* Accesos */}
      <section className="grid border-t border-borde sm:grid-cols-2 lg:grid-cols-4">
        {accesos.map(({ href, clave, Icono }) => (
          <Link key={href} href={href} className="group flex gap-5 border-b border-borde py-6 sm:block sm:px-6 sm:py-8 lg:border-r lg:first:pl-0 lg:last:border-r-0">
            <Icono weight="thin" className="h-12 w-12 shrink-0 text-vino" aria-hidden />
            <span className="block">
              <span className="flex items-center gap-2 font-titulo text-2xl font-medium sm:mt-4">
                {t.nav[clave]}
                <ArrowRight weight="light" aria-hidden className="h-5 w-5 text-vino transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block text-base text-tinta-suave">{TEXTOS[clave]}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="space-y-6">
        <Titulo href="/puntos" enlace={t.inicio.verTodos}>
          {t.inicio.empezar}
        </Titulo>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {DESTACADOS.map((p) => (
            <TarjetaPunto key={p.id} punto={p} />
          ))}
        </div>
      </section>

      {/* Revistas */}
      <section className="a-sangre relative overflow-hidden bg-vino text-[#fbeeea]">
        <div className="absolute inset-x-0 top-0">
          <div className="puntilla text-crema" />
        </div>
        <div className="grid items-center gap-10 pb-14 pt-20 md:grid-cols-2 md:pb-20 md:pt-28">
          <div>
            <h2 className="text-[clamp(2.2rem,4.6vw,3.4rem)] leading-[1.08] text-white">{t.revista.todas}</h2>
            <p className="mt-4 max-w-md text-lg">{t.revista.todasTexto}</p>
            <Link href="/proyectos" className="boton mt-7 !border-crema !bg-crema !text-vino hover:!bg-white">
              {t.inicio.verTodos.replace(" →", "")} <ArrowRight aria-hidden className="h-5 w-5" />
            </Link>
          </div>
          <div className="flex justify-center pl-[8%]">
            {revistasVenta.slice(0, 3).map((r, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={r.comprar}
                src={r.portada}
                alt={r.titulo[idioma]}
                loading="lazy"
                className={`-ml-[8%] aspect-[1/1.4] w-[38%] rounded-md object-cover object-top shadow-[0_18px_34px_-10px_rgba(30,8,16,0.6)] ${ABANICO[i]}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <Titulo href="/videos" enlace={tv.verTodos} sub={tv.destacadosSub}>
          {tv.destacados}
        </Titulo>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {VIDEOS_DESTACADOS.map((v) => (
            <TarjetaVideo key={v.id} video={v} href={`/videos#${v.id}`} />
          ))}
        </div>
      </section>
    </div>
  );
}
