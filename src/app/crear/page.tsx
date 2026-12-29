"use client";

import Link from "next/link";
import { CornersOut, Dress, FloppyDisk, Needle, Ruler, Scissors } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GuiaPrenda from "@/components/GuiaPrenda";
import { useIdioma } from "@/components/Idioma";
import { TALLES } from "@/lib/medidas";
import { buscarPunto, calcularCadenaBase, tx } from "@/lib/puntos";
import { opcionesPara, PRENDAS } from "@/lib/taller";
import { armadoDe, crearPuente, guiaDe, recetaDe, recetaInicial, type ApiTaller, type DatosTaller, type DisenoGuardado, type PrendaTaller } from "@/lib/taller-unido";
import { fmt, nom, textosCrear, type ClaveCrear } from "@/lib/textos-crear";

declare global {
  interface Window {
    /** Puente con el taller 3D (public/taller-indumentaria), que lo lee desde su marco. */
    LunaTaller?: ReturnType<typeof crearPuente>;
  }
}

type Pestana = "disenar" | "molde" | "medidas" | "armado" | "guardar";
const PESTANAS: { id: Pestana; nombre: ClaveCrear; Icono: Icon }[] = [
  { id: "disenar", nombre: "crear.pestDisenar", Icono: Dress },
  { id: "molde", nombre: "crear.pestMolde", Icono: Scissors },
  { id: "medidas", nombre: "crear.pestPiezas", Icono: Ruler },
  { id: "armado", nombre: "crear.pestArmado", Icono: Needle },
  { id: "guardar", nombre: "crear.misDisenos", Icono: FloppyDisk },
];
/** Nombres de pestaña de los enlaces anteriores (/crear?pestana=…). */
const PESTANA_ANTERIOR: Record<string, Pestana> = { zona: "disenar", piezas: "medidas", guia: "armado" };
const CAMARAS: Record<string, number> = { frente: 0, tres_cuartos: 0.35, lado: 1.5708, espalda: 3.1416 };

const CLAVE_DISENOS = "disenos";
function leerDisenos(): DisenoGuardado[] {
  try {
    const l = JSON.parse(localStorage.getItem(CLAVE_DISENOS) ?? "[]");
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}

/** Campo numérico que avisa recién cuando el valor es válido, para poder borrar y volver a escribir. */
function Numero({ titulo, valor, min, max, onCambiar }: { titulo: string; valor: number; min: number; max: number; onCambiar: (n: number) => void }) {
  const [texto, setTexto] = useState(String(valor));
  useEffect(() => setTexto(String(valor)), [valor]);
  return (
    <label className="space-y-1 text-sm">
      <span className="text-tinta-suave">{titulo}</span>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          const n = Math.round(Number(e.target.value));
          if (n >= min && n <= max) onCambiar(n);
        }}
        onBlur={() => setTexto(String(valor))}
        className="w-full rounded-xl border border-borde bg-papel px-3 py-2 outline-none focus:border-vino"
      />
    </label>
  );
}

export default function PaginaCrear() {
  const { idioma } = useIdioma();
  const router = useRouter();
  const k = (c: ClaveCrear, v?: Record<string, string | number>) => (v ? fmt(textosCrear[idioma][c], v) : textosCrear[idioma][c]);
  const caja = useRef<HTMLDivElement>(null);
  const api = useRef<ApiTaller | null>(null);
  const [margen, setMargen] = useState({ top: 72, bottom: 0 });
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const [puente, setPuente] = useState<string | null>(null);
  const [listo, setListo] = useState(false);
  const [pestana, setPestana] = useState<Pestana>("disenar");
  const [datos, setDatos] = useState<DatosTaller | null>(null);
  const [guiaActiva, setGuiaActiva] = useState("");
  const [nombre, setNombre] = useState("");
  const [notas, setNotas] = useState("");
  const [guardados, setGuardados] = useState<DisenoGuardado[]>([]);
  const [aviso, setAviso] = useState("");
  const enPanel = pestana === "medidas" || pestana === "armado" || pestana === "guardar";
  const panelAbierto = useRef(enPanel);

  useEffect(() => {
    setGuardados(leerDisenos());
    setPantallaCompleta(document.fullscreenEnabled === true);
    const arriba = document.querySelector<HTMLElement>("body > header");
    const abajo = document.querySelector<HTMLElement>("body > nav");
    const medir = () => setMargen({ top: arriba?.offsetHeight ?? 0, bottom: abajo?.offsetHeight ?? 0 });
    medir();
    const ro = new ResizeObserver(medir);
    if (arriba) ro.observe(arriba);
    if (abajo) ro.observe(abajo);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, []);

  // El puente tiene que existir antes que el marco: el taller lo lee apenas arranca. Al cambiar de idioma se vuelve a cargar.
  useEffect(() => {
    const t = setTimeout(() => {
      window.LunaTaller = crearPuente(idioma, {
        listo: (a) => {
          api.current = a;
          setListo(true);
          aplicarEnlace(a);
        },
        cambio: () => {
          if (panelAbierto.current && api.current) setDatos(api.current.datos());
        },
        irPunto: (id) => router.push(`/puntos/${id}`),
        // "Ver molde", dentro del taller, también cambia la pestaña de la página
        vista: (v) => setPestana(v === "molde" ? "molde" : "disenar"),
      });
      setPuente(idioma);
    }, 0);
    return () => {
      clearTimeout(t);
      api.current = null;
      setListo(false);
      setPuente(null);
      delete window.LunaTaller;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idioma]);

  // Pasa la pestaña elegida al taller y, en los paneles, lee las piezas del diseño actual
  useEffect(() => {
    panelAbierto.current = enPanel;
    const a = api.current;
    if (!listo || !a) return;
    if (!enPanel) a.vista(pestana === "molde" ? "molde" : "taller");
    a.pausa(enPanel);
    if (enPanel) setDatos(a.datos());
  }, [pestana, enPanel, listo]);

  /** Enlaces directos: /crear?prenda=kimono&talle=44&vista=espalda&pestana=medidas · /crear?punto=shell_stitch */
  function aplicarEnlace(a: ApiTaller) {
    const q = new URLSearchParams(window.location.search);
    if (![...q.keys()].length) return;
    const talle = Number(q.get("talle"));
    const prenda = PRENDAS.find((p) => p.id === q.get("prenda"));
    if (prenda) a.receta(recetaInicial(prenda, TALLES.some((t) => t.talle === talle) ? talle : undefined));
    const punto = q.get("punto");
    if (punto && buscarPunto(punto)) a.punto(punto);
    const vista = CAMARAS[q.get("vista") ?? ""];
    if (vista !== undefined) a.camara(vista);
    const t = q.get("pestana") ?? "";
    const destino = PESTANA_ANTERIOR[t] ?? PESTANAS.find((x) => x.id === t)?.id;
    if (destino) setPestana(destino);
    // sin los parámetros, recargar la página no pisa lo que se haya cambiado después
    window.history.replaceState(null, "", "/crear");
  }

  const persistir = (lista: DisenoGuardado[]) => {
    try {
      localStorage.setItem(CLAVE_DISENOS, JSON.stringify(lista));
      setGuardados(lista);
      return true;
    } catch {
      setAviso(k("crear.sinLugar"));
      return false;
    }
  };

  // Primero lo que se va a tejer o coser; al final, lo que solo acompaña con la tela original del modelo
  const orden = (p: PrendaTaller) => (p.dis ? 0 : p.piezas.some((x) => x.mat) ? 1 : 2);
  const prendas = (datos?.prendas ?? [])
    .map((p) => {
      const d = PRENDAS.find((x) => x.id === p.dis);
      return d ? { ...p, n: nom(d.nombre, idioma) } : p;
    })
    .sort((a, b) => orden(a) - orden(b));
  const principal = prendas[0];

  const guardar = () => {
    const a = api.current;
    if (!a || !principal) return;
    const d: DisenoGuardado = {
      id: crypto.randomUUID(),
      nombre: nombre.trim() || principal.n,
      prenda: principal.dis,
      zonas: {},
      notas,
      creado: new Date().toISOString(),
      taller: a.instantanea(),
      foto: a.foto(),
    };
    if (persistir([d, ...guardados])) setAviso(k("crear.guardado"));
  };

  const abrir = (d: DisenoGuardado) => {
    const a = api.current;
    if (!a) return;
    if (d.taller) {
      if (!a.cargar(d.taller)) return setAviso(k("crear.noSeAbre"));
    } else {
      const p = PRENDAS.find((x) => x.id === d.prenda);
      if (!p) return setAviso(k("crear.noSeAbre"));
      // Las zonas que falten toman el material inicial de la prenda; la aplicación es opcional
      const inicial = { ...p.inicial };
      delete inicial.aplicacion;
      a.receta(recetaDe(p, opcionesPara(p, d.opciones), { ...inicial, ...d.zonas }), true);
    }
    setNombre(d.nombre);
    setNotas(d.notas ?? "");
    setAviso("");
    setPestana("disenar");
  };

  const borrar = (d: DisenoGuardado) => {
    if (window.confirm(k("crear.confirmaEliminar", { n: d.nombre }))) persistir(guardados.filter((x) => x.id !== d.id));
  };

  const editar = (key: string) => {
    setPestana("disenar");
    api.current?.elegir(key);
  };

  return (
    <div ref={caja} className="fixed inset-x-0 z-10 flex flex-col bg-crema" style={margen}>
      <h1 className="sr-only">{k("crear.titulo")}</h1>
      <div className="flex shrink-0 items-center gap-2 border-b border-borde bg-papel px-2 sm:justify-center sm:px-4">
        <div role="tablist" aria-label={k("crear.titulo")} className="sin-barra flex min-w-0 flex-1 overflow-x-auto sm:gap-2">
          {PESTANAS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={pestana === t.id}
              onClick={() => {
                setAviso("");
                setPestana(t.id);
              }}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 border-b-2 px-1 py-2 text-center text-[0.75rem] leading-tight transition sm:flex-none sm:flex-row sm:gap-2 sm:whitespace-nowrap sm:px-3 sm:py-3 sm:text-base ${pestana === t.id ? "border-vino font-semibold text-vino" : "border-transparent text-tinta-suave hover:text-vino"}`}
            >
              <t.Icono aria-hidden weight={pestana === t.id ? "duotone" : "light"} className="h-6 w-6 shrink-0" /> {k(t.nombre)}
            </button>
          ))}
        </div>
        {pantallaCompleta && (
          <button
            onClick={() => (document.fullscreenElement ? document.exitFullscreen() : caja.current?.requestFullscreen())?.catch(() => {})}
            className="chip shrink-0 !px-3 !py-1"
            aria-label={k("crear.pantallaCompleta")}
            title={k("crear.pantallaCompleta")}
          >
            <CornersOut aria-hidden weight="light" className="h-6 w-6" />
          </button>
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        {puente === idioma && (
          <iframe
            key={puente}
            src="/taller-indumentaria/index.html"
            title={k("crear.titulo")}
            className={`absolute inset-0 h-full w-full border-0 bg-crema ${enPanel ? "invisible" : ""}`}
          />
        )}

        {enPanel && (
          <div role="tabpanel" className="absolute inset-0 overflow-y-auto">
            <div className="mx-auto max-w-4xl space-y-5 px-4 py-5">
              {pestana !== "guardar" && !principal && <p className="tarjeta p-5 text-tinta-suave">{k(listo ? "crear.sinPrendas" : "crear.cargando3d")}</p>}

              {pestana === "medidas" && datos && principal && (
                <>
                  <section className="tarjeta grid gap-5 p-5 md:grid-cols-2">
                    <div className="space-y-2">
                      <h2 className="text-2xl">{k("crear.talle")}</h2>
                      <div className="flex flex-wrap gap-1.5">
                        {TALLES.map((t) => (
                          <button
                            key={t.talle}
                            aria-pressed={datos.talle === String(t.talle)}
                            onClick={() => api.current?.talle(t.talle)}
                            className={`chip !px-3 !py-1.5 ${datos.talle === String(t.talle) ? "!border-vino !bg-rubor/40" : ""}`}
                          >
                            {t.talle}
                          </button>
                        ))}
                      </div>
                      <p className="text-sm text-tinta-suave">{k("crear.medidasUnidas", { b: datos.busto, c: datos.cintura, h: datos.cadera })}</p>
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-2xl">{k("crear.tuMuestra")}</h2>
                      <p className="text-sm text-tinta-suave">{k("crear.muestraAyuda")}</p>
                      <div className="grid grid-cols-2 gap-3">
                        <Numero titulo={k("crear.puntos10")} valor={datos.pts} min={4} max={60} onCambiar={(n) => api.current?.muestra(n, datos.vue)} />
                        <Numero titulo={k("crear.hileras10")} valor={datos.vue} min={4} max={80} onCambiar={(n) => api.current?.muestra(datos.pts, n)} />
                      </div>
                    </div>
                  </section>
                  {prendas.map((p) => (
                    <PiezasDePrenda key={p.gid} prenda={p} k={k} idioma={idioma} onEditar={editar} />
                  ))}
                  <p className="text-sm text-tinta-suave">{k("crear.piezasPie")}</p>
                </>
              )}

              {pestana === "armado" && principal && (
                <Armado prendas={prendas} actual={prendas.find((p) => p.gid === guiaActiva) ?? principal} onElegir={setGuiaActiva} datos={datos!} k={k} avisoEs={idioma !== "es"} />
              )}

              {pestana === "guardar" && (
                <>
                  <section className="tarjeta space-y-3 p-5">
                    <h2 className="text-2xl">{k("crear.guardar")}</h2>
                    <input
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder={k("crear.nombreDiseno")}
                      aria-label={k("crear.nombreDiseno")}
                      className="w-full rounded-xl border border-borde px-4 py-2.5 outline-none focus:border-vino"
                    />
                    <textarea
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                      placeholder={k("crear.notas")}
                      aria-label={k("crear.notas")}
                      rows={2}
                      className="w-full resize-none rounded-xl border border-borde px-4 py-2.5 outline-none focus:border-vino"
                    />
                    <button onClick={guardar} disabled={!principal} className="boton w-full disabled:opacity-40">
                      {k("crear.guardar")}
                    </button>
                    {!principal && <p className="text-sm text-tinta-suave">{k("crear.sinPrendas")}</p>}
                    <p role="status" className="text-sm">
                      {aviso}
                    </p>
                  </section>
                  <section>
                    <h2 className="mb-2 text-2xl">{k("crear.misDisenos")}</h2>
                    {!guardados.length && <p className="text-tinta-suave">{k("crear.sinDisenos")}</p>}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {guardados.map((d) => {
                        const p = PRENDAS.find((x) => x.id === d.prenda);
                        return (
                          <div key={d.id} className="tarjeta p-3">
                            <button onClick={() => abrir(d)} className="block w-full text-left">
                              <span className="flex aspect-[15/19] items-center justify-center overflow-hidden rounded-xl bg-crema text-4xl">
                                {d.foto?.startsWith("data:image/") ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={d.foto} alt="" className="h-full w-full object-cover" />
                                ) : (
                                  <Dress weight="thin" aria-hidden className="h-20 w-20 text-vino" />
                                )}
                              </span>
                              <span className="mt-2 block truncate font-semibold">{d.nombre}</span>
                              <span className="block truncate text-sm text-tinta-suave">{d.notas || (p ? nom(p.nombre, idioma) : "")}</span>
                              <span className="block text-sm text-vino">{k("crear.abrir")}</span>
                            </button>
                            <button onClick={() => borrar(d)} className="mt-1 w-full py-1 text-sm text-tinta-suave hover:text-rosa-fuerte">
                              {k("crear.eliminar")}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

type T = (c: ClaveCrear, v?: Record<string, string | number>) => string;

/** Piezas de una prenda: cadena base e hileras si va en crochet, medidas de corte si va en tela. */
function PiezasDePrenda({ prenda, k, idioma, onEditar }: { prenda: PrendaTaller; k: T; idioma: "es" | "en" | "pt"; onEditar: (key: string) => void }) {
  const sinMaterial = prenda.piezas.length > 0 && prenda.piezas.every((p) => !p.mat);
  return (
    <section className="tarjeta p-5">
      <h2 className="text-2xl">{prenda.n}</h2>
      {sinMaterial && (
        <p className="mt-1 text-sm">
          {k("crear.sinMaterial")}{" "}
          <button onClick={() => onEditar(prenda.piezas[0].key)} className="text-vino underline">
            {k("crear.cambiar")}
          </button>
        </p>
      )}
      <ul className={sinMaterial ? "hidden" : "mt-3 grid gap-3 md:grid-cols-2"}>
        {prenda.piezas.map((p) => {
          const punto = p.punto ? buscarPunto(p.punto) : undefined;
          const cal = punto ? calcularCadenaBase(punto, p.ancho, p.pts) : null;
          const cambia = p.ini && p.fin && Math.abs(p.ini - p.fin) >= 2;
          return (
            <li key={p.key} className="rounded-xl bg-crema/60 px-3 py-2">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium">
                  <span className="mr-2 inline-block h-3 w-3 rounded-full border border-borde" style={{ background: p.mat ? p.color : "transparent" }} />
                  {p.cant > 1 ? `${p.cant} × ` : ""}
                  {p.nombre}
                </p>
                <button onClick={() => onEditar(p.key)} className="shrink-0 text-sm text-vino underline">
                  {k("crear.cambiar")}
                </button>
              </div>
              <p className="text-sm text-tinta-suave">
                {p.ancho} × {p.alto} cm
                {cambia ? ` · ${k("crear.deA", { a: p.ini!, b: p.fin! })}` : ""}
              </p>
              {p.mat === "tela" && (
                <p className="first-letter:uppercase">
                  {k("crear.telaDe", { n: p.matn.toLowerCase() })}. {k("crear.cortar", { a: p.ancho + 2, b: p.alto + 2 })}
                </p>
              )}
              {p.mat === "crochet" && (
                <p>
                  {punto ? (
                    <Link href={`/puntos/${punto.id}`} className="text-vino underline">
                      {tx(punto.name, idioma)}
                    </Link>
                  ) : (
                    p.matn
                  )}
                  . {k("crear.cadenaBaseDos")} <strong>{cal ? cal.cadenas : Math.round((p.ancho * p.pts) / 10)}</strong>
                  {cal ? ` (${k("crear.veces", { n: cal.repeticiones })})` : ""} ·{" "}
                  <strong>{Math.max(1, Math.round((p.alto * p.vue) / 10))}</strong> {k("crear.hileras")}
                </p>
              )}
              {!p.mat && <p className="text-sm">{k("crear.sinMaterial")}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Armado({ prendas, actual, onElegir, datos, k, avisoEs }: { prendas: PrendaTaller[]; actual: PrendaTaller; onElegir: (gid: string) => void; datos: DatosTaller; k: T; avisoEs: boolean }) {
  return (
    <>
      {prendas.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {prendas.map((p) => (
            <button key={p.gid} aria-pressed={p.gid === actual.gid} onClick={() => onElegir(p.gid)} className={`chip ${p.gid === actual.gid ? "!border-vino !bg-rubor" : ""}`}>
              {p.n}
            </button>
          ))}
        </div>
      )}
      {avisoEs && <p className="text-sm text-tinta-suave">{k("crear.avisoEs")}</p>}
      <section className="tarjeta p-5">
        <h2 className="mb-3 text-2xl">{k("crear.pestArmado")}</h2>
        <ol className="space-y-2">
          {armadoDe(actual).map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-menta text-sm">{i + 1}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </section>
      <GuiaPrenda prendaId={guiaDe(actual)} puntos={datos.pts} vueltas={datos.vue} />
    </>
  );
}
