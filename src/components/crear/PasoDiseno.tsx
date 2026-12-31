"use client";

import { MagnifyingGlass, Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LIMITE_CM } from "@/lib/basicas";
import type { MiPrenda, Parte } from "@/lib/mi-prenda";
import { coincide, puntosParaPrenda, rutaIlustracion, tx } from "@/lib/puntos";
import { AJUSTES, COLORES, infoMaterial, LARGOS, MANGAS, TELAS, type Opciones, type Prenda } from "@/lib/taller";
import { nom } from "@/lib/textos-crear";
import { textosMiPrenda } from "@/lib/textos-mi-prenda";
import { lienzoTela } from "@/lib/telas3d";
import { esEncaje, muestraTejido } from "@/lib/tejidos3d";
import { useIdioma } from "../Idioma";

const DE_A = 12;

const telas = new Map<string, string>();
/** Muestra de la tela en su color, para la lista. */
function muestraTela(id: string, color: string) {
  const clave = `${id}|${color}`;
  let url = telas.get(clave);
  if (!url) telas.set(clave, (url = lienzoTela(id, color, "color").toDataURL()));
  return url;
}

function MuestraTela({ id, color }: { id: string; color: string }) {
  const encaje = esEncaje(id);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!encaje) return;
    let vigente = true;
    muestraTejido(id, "red", color).then((u) => vigente && setUrl(u));
    return () => {
      vigente = false;
    };
  }, [id, color, encaje]);
  const fondo = encaje ? url : muestraTela(id, color);
  return (
    <span
      aria-hidden
      className="h-14 w-14 shrink-0 rounded-lg border border-borde"
      style={fondo ? { backgroundImage: `url(${fondo})`, backgroundSize: encaje ? "84px" : "190px" } : undefined}
    />
  );
}

function Opcion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">{titulo}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** Paso 3, debajo del 3D: una parte por vez, con su material, su color y su punto. */
export default function PasoDiseno({
  d,
  prenda,
  partes,
  parte,
  onParte,
  onCambiar,
}: {
  d: MiPrenda;
  prenda: Prenda;
  partes: Parte[];
  /** null = «Forma» */
  parte: Parte | null;
  onParte: (id: string) => void;
  onCambiar: (d: MiPrenda) => void;
}) {
  const { idioma } = useIdioma();
  const t = textosMiPrenda[idioma];
  const tira = useRef<HTMLDivElement>(null);
  const [texto, setTexto] = useState("");
  const [todos, setTodos] = useState(false);
  const [cuantos, setCuantos] = useState(DE_A);

  const activa = parte?.id ?? "forma";
  const eleccion = parte ? d.zonas[parte.zonas[0]] : undefined;
  const info = eleccion && infoMaterial(eleccion.material);
  // un granny aplicado siempre va en crochet
  const soloCrochet = parte?.id === "aplicacion";
  const [tecnica, setTecnica] = useState<"tela" | "crochet">("crochet");

  useEffect(() => {
    setTexto("");
    setTodos(false);
    setCuantos(DE_A);
    setTecnica(info?.tecnica ?? "crochet");
    tira.current?.querySelector(`[data-parte="${activa}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activa]);

  const lista = useMemo(() => {
    if (!parte) return [];
    if (texto.trim()) return puntosParaPrenda.filter((p) => coincide(p, texto));
    const l = todos ? puntosParaPrenda : puntosParaPrenda.filter((p) => parte.sugeridas.includes(p.category));
    // el elegido, primero
    const elegido = puntosParaPrenda.find((p) => p.id === eleccion?.material);
    return elegido ? [elegido, ...l.filter((p) => p !== elegido)] : l;
    // el orden no salta mientras se prueban puntos: se rearma al cambiar de parte o de filtro
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activa, texto, todos]);

  const poner = (cambio: { material?: string; color?: string }) => {
    if (!parte) return;
    const zonas = { ...d.zonas };
    for (const z of parte.zonas) {
      const antes = zonas[z] ?? prenda.inicial![z];
      zonas[z] = { material: cambio.material ?? antes.material, color: cambio.color ?? antes.color };
    }
    onCambiar({ ...d, zonas });
  };
  const opcion = (o: Partial<Opciones>) => onCambiar({ ...d, opciones: { ...d.opciones, ...o } });
  const chip = (si: boolean) => `chip shrink-0 ${si ? "!border-vino !bg-rubor font-semibold text-vino" : ""}`;

  const cambiarTecnica = (q: "tela" | "crochet") => {
    setTecnica(q);
    if (info?.tecnica === q || !parte) return;
    // al pasar de una a otra se propone algo enseguida, para que el maniquí lo muestre
    const inicial = prenda.inicial?.[parte.zonas[0]]?.material ?? "";
    const sugerido = puntosParaPrenda.find((p) => parte.sugeridas.includes(p.category))!.id;
    const deInicio = infoMaterial(inicial)?.tecnica === q ? inicial : null;
    const otraTela = Object.values(d.zonas).find((z) => infoMaterial(z.material)?.tecnica === "tela")?.material;
    poner({ material: deInicio ?? (q === "tela" ? (otraTela ?? "algodon") : sugerido) });
  };

  return (
    <>
      <div ref={tira} role="tablist" aria-label={t.t3} className="sin-barra sticky top-0 z-10 flex gap-2 overflow-x-auto border-b border-borde bg-crema px-4 py-2.5 lg:flex-wrap">
        {[{ id: "forma", nombre: t.forma }, ...partes.map((p) => ({ id: p.id, nombre: nom(p.nombre, idioma) }))].map((p) => (
          <button key={p.id} data-parte={p.id} role="tab" aria-selected={activa === p.id} onClick={() => onParte(p.id)} className={chip(activa === p.id)}>
            {p.nombre}
          </button>
        ))}
      </div>

      <div className="space-y-5 px-4 py-4">
        {!parte && prenda.formas && (
          <>
            {prenda.formas
              .filter((g) => !g.si || g.si(d.opciones.forma ?? {}))
              .map((g) => {
                const valor = d.opciones.forma?.[g.id] ?? g.defecto;
                const cm = d.opciones.cm?.[g.id] ?? 0;
                const mover = (n: number) => opcion({ cm: { ...d.opciones.cm, [g.id]: Math.max(-LIMITE_CM, Math.min(LIMITE_CM, cm + n)) } });
                return (
                  <div key={g.id} className="space-y-2">
                    <Opcion titulo={nom(g.nombre, idioma)}>
                      {g.valores.map((x) => (
                        <button
                          key={x.id}
                          aria-pressed={valor === x.id}
                          onClick={() => opcion({ forma: { ...d.opciones.forma, [g.id]: x.id }, cm: { ...d.opciones.cm, [g.id]: 0 } })}
                          className={chip(valor === x.id)}
                        >
                          {nom(x.nombre, idioma)}
                        </button>
                      ))}
                    </Opcion>
                    {g.cm && valor !== "sin" && (
                      <div className="flex items-center gap-2 text-sm text-tinta-suave">
                        <button aria-label={`${nom(g.nombre, idioma)}: −1 cm`} disabled={cm <= -LIMITE_CM} onClick={() => mover(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-borde bg-papel text-vino disabled:opacity-40">
                          <Minus aria-hidden className="h-5 w-5" />
                        </button>
                        <span aria-live="polite" className="min-w-28 text-center">
                          {cm ? `${cm > 0 ? "+" : "−"}${Math.abs(cm)} cm` : t.ajusteCm}
                        </span>
                        <button aria-label={`${nom(g.nombre, idioma)}: +1 cm`} disabled={cm >= LIMITE_CM} onClick={() => mover(1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-borde bg-papel text-vino disabled:opacity-40">
                          <Plus aria-hidden className="h-5 w-5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            <p className="text-sm text-tinta-suave">{t.formaNota}</p>
          </>
        )}
        {!parte && !prenda.formas && (
          <>
            {prenda.opciones.includes("manga") && (
              <Opcion titulo={t.mangas}>
                {MANGAS.map((x) => (
                  <button key={x.id} aria-pressed={d.opciones.manga === x.id} onClick={() => opcion({ manga: x.id })} className={chip(d.opciones.manga === x.id)}>
                    {nom(x.nombre, idioma)}
                  </button>
                ))}
              </Opcion>
            )}
            {prenda.opciones.includes("largo") && (
              <Opcion titulo={t.largo}>
                {LARGOS.map((x) => (
                  <button key={x.id} aria-pressed={d.opciones.largo === x.id} onClick={() => opcion({ largo: x.id })} className={chip(d.opciones.largo === x.id)}>
                    {nom(x.nombre, idioma)}
                  </button>
                ))}
              </Opcion>
            )}
            {prenda.opciones.includes("ajuste") && (
              <Opcion titulo={t.calce}>
                {AJUSTES.map((x) => (
                  <button key={x.id} aria-pressed={d.opciones.ajuste === x.id} onClick={() => opcion({ ajuste: x.id })} className={chip(d.opciones.ajuste === x.id)}>
                    {nom(x.nombre, idioma)}
                  </button>
                ))}
              </Opcion>
            )}
            <p className="text-sm text-tinta-suave">{t.formaNota}</p>
          </>
        )}

        {parte?.opcional && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={!!eleccion}
              onChange={(e) => {
                if (e.target.checked) return poner({});
                const zonas = { ...d.zonas };
                parte.zonas.forEach((z) => delete zonas[z]);
                onCambiar({ ...d, zonas });
              }}
              className="h-6 w-6 accent-vino"
            />
            {t.llevar}
          </label>
        )}

        {parte && eleccion && (
          <>
            <div>
              <p className="mb-1.5 font-semibold">{t.color}</p>
              <div className="-mx-4 sin-barra flex gap-2.5 overflow-x-auto px-4 py-1 lg:flex-wrap">
                {COLORES.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => poner({ color: c.hex })}
                    aria-pressed={eleccion.color === c.hex}
                    aria-label={nom(c.nombre, idioma)}
                    title={nom(c.nombre, idioma)}
                    className={`h-11 w-11 shrink-0 rounded-full border border-tinta/20 ${eleccion.color === c.hex ? "outline-2 outline-offset-2 outline-vino" : ""}`}
                    style={{ background: c.hex }}
                  />
                ))}
                <label
                  title={t.otroColor}
                  className={`relative h-11 w-11 shrink-0 cursor-pointer rounded-full border border-tinta/20 ${COLORES.some((c) => c.hex === eleccion.color) ? "" : "outline-2 outline-offset-2 outline-vino"}`}
                  style={{ background: "conic-gradient(#d98a8a,#e3c27a,#9dbb8b,#8fb4cf,#b39ccf,#d98a8a)" }}
                >
                  <input type="color" aria-label={t.otroColor} value={eleccion.color} onChange={(e) => poner({ color: e.target.value })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                </label>
              </div>
            </div>

            {!soloCrochet && (
              <div className="grid grid-cols-2 rounded-full border border-borde bg-papel p-1">
                {(["crochet", "tela"] as const).map((q) => (
                  <button key={q} aria-pressed={tecnica === q} onClick={() => cambiarTecnica(q)} className={`min-h-10 rounded-full ${tecnica === q ? "bg-vino font-semibold text-white" : "text-tinta-suave"}`}>
                    {t[q]}
                  </button>
                ))}
              </div>
            )}

            {tecnica === "tela" && !soloCrochet && (
              <ul className="space-y-2">
                {TELAS.map((x) => (
                  <li key={x.id}>
                    <button
                      onClick={() => poner({ material: x.id })}
                      aria-pressed={eleccion.material === x.id}
                      className={`flex w-full items-center gap-3 rounded-xl border bg-papel p-2 text-left ${eleccion.material === x.id ? "border-vino !bg-rubor" : "border-borde"}`}
                    >
                      <MuestraTela id={x.id} color={eleccion.color} />
                      <span>
                        <span className="block font-semibold">{nom(x.nombre, idioma)}</span>
                        <span className="block text-sm text-tinta-suave">{nom(x.descripcion, idioma)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {(tecnica === "crochet" || soloCrochet) && (
              <div className="space-y-3">
                {!soloCrochet && (
                  <>
                    <label className="flex items-center gap-2 rounded-full border border-borde bg-papel px-4 focus-within:border-vino">
                      <MagnifyingGlass aria-hidden className="h-5 w-5 shrink-0 text-tinta-suave" />
                      <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={t.buscar} aria-label={t.buscar} className="min-h-11 w-full bg-transparent outline-none" />
                    </label>
                    {!texto.trim() && (
                      <div className="flex gap-2">
                        <button aria-pressed={!todos} onClick={() => setTodos(false)} className={chip(!todos)}>
                          {t.sugeridos}
                        </button>
                        <button aria-pressed={todos} onClick={() => setTodos(true)} className={chip(todos)}>
                          {t.todos}
                        </button>
                      </div>
                    )}
                  </>
                )}
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
                  {lista.slice(0, cuantos).map((p) => (
                    <li key={p.id}>
                      <button
                        onClick={() => poner({ material: p.id })}
                        aria-pressed={eleccion.material === p.id}
                        className={`flex h-full w-full flex-col overflow-hidden rounded-xl border bg-papel text-left ${eleccion.material === p.id ? "border-vino !bg-rubor outline-1 outline-vino" : "border-borde"}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={rutaIlustracion(p) ?? ""} alt="" loading="lazy" className="aspect-square w-full bg-crema object-cover" />
                        <span className="px-2 py-1.5 text-xs leading-tight">{tx(p.name, idioma)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {!lista.length && <p className="text-tinta-suave">{t.nada}</p>}
                {lista.length > cuantos && (
                  <button onClick={() => setCuantos((n) => n + DE_A * 2)} className="chip w-full justify-center">
                    {t.verMas}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
