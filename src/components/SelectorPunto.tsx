"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Nivel } from "./TarjetaPunto";
import { categorias, coincide, nombreCategoria, puntosParaPrenda, rutaIlustracion, tx } from "@/lib/puntos";
import { textosPuntos } from "@/lib/textos-puntos";
import { useIdioma } from "./Idioma";
import { texturaDePunto } from "@/lib/taller";
import { muestraTejido } from "@/lib/tejidos3d";
import type { Punto } from "@/lib/puntos";

/** Miniatura con la misma baldosa que se aplica sobre la pieza en 3D, en el color de la zona.
 *  Se dibuja recién cuando entra en pantalla, para no generar todas las texturas de golpe. */
function MiniTextura({ punto, color }: { punto: Punto; color: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "120px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    let vigente = true;
    muestraTejido(punto.id, texturaDePunto(punto), color).then(
      (u) => vigente && setUrl(u),
      () => vigente && setUrl(null),
    );
    return () => {
      vigente = false;
    };
  }, [visible, punto, color]);
  return (
    <span
      ref={ref}
      aria-hidden
      className="h-12 w-16 shrink-0 rounded-lg border border-borde bg-crema"
      style={url ? { backgroundImage: `url(${url})`, backgroundSize: "64px 64px" } : undefined}
    />
  );
}

const CATEGORIAS_PRENDA = categorias.filter((c) => puntosParaPrenda.some((p) => p.category === c.id));

/** Lista buscable de puntos de la biblioteca, empezando por los sugeridos para la zona. */
export default function SelectorPunto({
  sugeridas,
  seleccionado,
  color,
  onElegir,
}: {
  sugeridas: string[];
  seleccionado?: string;
  /** color de la zona: la miniatura muestra el punto con ese color */
  color?: string;
  onElegir: (id: string) => void;
}) {
  const { idioma } = useIdioma();
  const k = textosPuntos[idioma].puntos;
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState<string>("sugeridos");

  const lista = useMemo(
    () =>
      puntosParaPrenda.filter((p) => {
        if (texto.trim()) return coincide(p, texto);
        if (filtro === "sugeridos") return sugeridas.includes(p.category);
        return filtro === "todos" || p.category === filtro;
      }),
    [texto, filtro, sugeridas],
  );

  return (
    <div className="space-y-3">
      <input
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={k.buscarPunto}
        aria-label={k.buscarPunto}
        className="w-full rounded-xl border border-borde px-4 py-2.5 text-sm outline-none focus:border-vino"
      />
      {!texto.trim() && (
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 text-xs">
          {[{ id: "sugeridos", nombre: k.sugeridos }, { id: "todos", nombre: k.todos }]
            .concat(CATEGORIAS_PRENDA.map((c) => ({ id: c.id, nombre: tx(c.name, idioma) })))
            .map((c) => (
              <button
                key={c.id}
                onClick={() => setFiltro(c.id)}
                className={`chip shrink-0 !py-1 !text-xs ${filtro === c.id ? "!border-vino !bg-rubor" : ""}`}
              >
                {c.nombre}
              </button>
            ))}
        </div>
      )}
      <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
        {lista.map((p) => (
          <li key={p.id}>
            <button
              onClick={() => onElegir(p.id)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left text-sm transition ${
                seleccionado === p.id ? "border-vino bg-rubor/30" : "border-borde hover:bg-crema"
              }`}
            >
              {color ? (
                <MiniTextura punto={p} color={color} />
              ) : (
                rutaIlustracion(p) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={rutaIlustracion(p)!} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                )
              )}
              <span className="flex-1">
                <span className="block font-semibold">{tx(p.name, idioma)}</span>
                <span className="text-xs text-tinta-suave">
                  {nombreCategoria(p.category, idioma)}
                  {p.repeat && ` · ${k.multiplo(p.repeat.multiple, p.repeat.plus)}`}
                </span>
              </span>
              <Nivel nivel={p.difficulty} />
            </button>
          </li>
        ))}
        {!lista.length && <li className="p-3 text-sm text-tinta-suave">{k.sinNombre}</li>}
      </ul>
      {seleccionado && (
        <Link href={`/puntos/${seleccionado}`} className="block text-xs text-vino">
          {k.verComoSeTeje}
        </Link>
      )}
    </div>
  );
}
