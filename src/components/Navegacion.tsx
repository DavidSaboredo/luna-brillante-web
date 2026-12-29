"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Icon } from "@phosphor-icons/react";
import { BookOpen, Calculator, DotsThree, Dress, Flower, MoonStars, PlayCircle, Yarn } from "@phosphor-icons/react/dist/ssr";
import LogoLuna from "./LogoLuna";
import { SelectorIdioma, useIdioma } from "./Idioma";

type Clave = "inicio" | "puntos" | "revista" | "crear" | "videos" | "modelos" | "herramientas";
export const SECCIONES: { href: string; clave: Clave; Icono: Icon }[] = [
  { href: "/", clave: "inicio", Icono: MoonStars },
  { href: "/puntos", clave: "puntos", Icono: Yarn },
  { href: "/crear", clave: "crear", Icono: Dress },
  { href: "/proyectos", clave: "revista", Icono: BookOpen },
  { href: "/videos", clave: "videos", Icono: PlayCircle },
  { href: "/modelos", clave: "modelos", Icono: Flower },
  { href: "/herramientas", clave: "herramientas", Icono: Calculator },
];
/** En el celular entran cómodas cuatro secciones; el resto va en "Más". */
const EN_BARRA = 4;
const MAS = { es: "Más", en: "More", pt: "Mais" };

export default function Navegacion() {
  const ruta = usePathname();
  const { t, idioma } = useIdioma();
  const [abierto, setAbierto] = useState(false);
  const barra = useRef<HTMLElement>(null);
  const activa = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));
  const resto = SECCIONES.slice(EN_BARRA);

  useEffect(() => setAbierto(false), [ruta]);
  useEffect(() => {
    if (!abierto) return;
    const afuera = (e: PointerEvent) => !barra.current?.contains(e.target as Node) && setAbierto(false);
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("pointerdown", afuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", afuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const item = "flex min-w-0 flex-col items-center gap-1 px-0.5 pb-2 pt-2.5 text-[0.8125rem] leading-tight transition";

  return (
    <>
      {/* Barra superior */}
      <header className="sticky top-0 z-20 border-b border-borde bg-crema/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoLuna size={38} />
            <span className="whitespace-nowrap font-titulo text-[1.45rem] font-semibold leading-none tracking-tight">Luna Brillante</span>
          </Link>
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
            {SECCIONES.slice(1).map((s) => (
              <Link
                key={s.href}
                href={s.href}
                aria-current={activa(s.href) ? "page" : undefined}
                className={`relative whitespace-nowrap py-2 text-base transition after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:bg-vino after:transition-transform ${
                  activa(s.href) ? "text-vino after:scale-x-100" : "text-tinta after:scale-x-0 hover:text-vino hover:after:scale-x-100"
                }`}
              >
                {t.nav[s.clave]}
              </Link>
            ))}
          </nav>
          <SelectorIdioma />
        </div>
      </header>

      {/* Barra inferior en celulares */}
      <nav ref={barra} className="fixed inset-x-0 bottom-0 z-20 border-t border-borde bg-papel lg:hidden">
        {abierto && (
          <div id="mas-secciones" className="absolute bottom-full right-3 mb-3 w-64 overflow-hidden rounded-[var(--radius-suave)] border border-borde bg-papel shadow-[0_18px_40px_-18px_rgb(59_39_48/0.45)]">
            {resto.map(({ href, clave, Icono }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setAbierto(false)}
                aria-current={activa(href) ? "page" : undefined}
                className={`flex items-center gap-3 border-b border-borde px-5 py-3.5 last:border-0 ${activa(href) ? "bg-rubor text-vino" : "hover:bg-crema"}`}
              >
                <Icono weight="light" className="h-6 w-6 text-vino" aria-hidden />
                {t.nav[clave]}
              </Link>
            ))}
          </div>
        )}
        <div className="mx-auto grid max-w-xl grid-cols-5 pb-[env(safe-area-inset-bottom)]">
          {SECCIONES.slice(0, EN_BARRA).map(({ href, clave, Icono }) => (
            <Link key={href} href={href} aria-current={activa(href) ? "page" : undefined} className={`${item} ${activa(href) ? "font-semibold text-vino" : "text-tinta-suave"}`}>
              <Icono weight={activa(href) ? "duotone" : "light"} className="h-7 w-7" aria-hidden />
              <span className="whitespace-nowrap">{t.nav[clave]}</span>
            </Link>
          ))}
          <button
            onClick={() => setAbierto((a) => !a)}
            aria-expanded={abierto}
            aria-controls="mas-secciones"
            className={`${item} ${abierto || resto.some((s) => activa(s.href)) ? "font-semibold text-vino" : "text-tinta-suave"}`}
          >
            <DotsThree weight="bold" className="h-7 w-7" aria-hidden />
            {MAS[idioma]}
          </button>
        </div>
      </nav>
    </>
  );
}
