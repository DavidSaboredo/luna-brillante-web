"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import { CANAL_URL, textosVideos } from "@/lib/videos";
import LogoLuna from "./LogoLuna";
import { SECCIONES } from "./Navegacion";
import { useIdioma } from "./Idioma";

const PRIVACIDAD = { es: "Privacidad", en: "Privacy", pt: "Privacidade" };

/** Pie de página azul noche. La puntilla de crema cuelga sobre él. */
export default function Pie() {
  const { t, idioma } = useIdioma();
  // El taller ocupa toda la pantalla
  if (usePathname().startsWith("/crear")) return null;
  return (
    <footer className="mt-16 bg-noche pb-24 text-[#e9e4dc] lg:pb-0">
      <div className="puntilla text-crema" />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.3fr_2fr] md:py-16">
        <div>
          <p className="flex items-center gap-3 font-titulo text-3xl font-medium text-white">
            <LogoLuna size={46} claro /> Luna Brillante
          </p>
          <p className="mt-4 max-w-xs text-[#c9cdd8]">{t.inicio.titulo}.</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
          {SECCIONES.slice(1).map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="inline-block py-2 hover:text-white hover:underline hover:underline-offset-4">
                {t.nav[s.clave]}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/privacidad" className="inline-block py-2 hover:text-white hover:underline hover:underline-offset-4">
              {PRIVACIDAD[idioma]}
            </Link>
          </li>
          <li className="col-span-2">
            <a href={CANAL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-2 hover:text-white hover:underline hover:underline-offset-4">
              <YoutubeLogo weight="light" className="h-6 w-6" aria-hidden /> {textosVideos[idioma].canal}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
