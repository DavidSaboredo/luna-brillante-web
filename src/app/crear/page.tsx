"use client";

import { ArrowLeft, ArrowDown, ArrowRight, ArrowUp, ArrowsClockwise, Check, CornersOut, FilePdf, Minus, Plus, Printer, X } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import Hojas from "@/components/crear/Hojas";
import PasoDiseno from "@/components/crear/PasoDiseno";
import PasoPrenda from "@/components/crear/PasoPrenda";
import PasoTalle from "@/components/crear/PasoTalle";
import Patron from "@/components/crear/Patron";
import { useIdioma } from "@/components/Idioma";
import { escribirDisenos, leerDisenos } from "@/lib/disenos-guardados";
import { TALLES } from "@/lib/medidas";
import { conPunto, nuevaPrenda, partesDe, piezasDelPatron, prendaDe, revisar, type MiPrenda, type PiezaPatron } from "@/lib/mi-prenda";
import { buscarPunto } from "@/lib/puntos";
import { crearPuente, recetaDe, zonaTocada, type ApiTaller, type DisenoGuardado } from "@/lib/taller-unido";
import { fmt, nom } from "@/lib/textos-crear";
import { textosMiPrenda } from "@/lib/textos-mi-prenda";

const CLAVE = "prenda-en-curso";
type Paso = 1 | 2 | 3 | 4;
const DE_FRENTE = 0.35;
const DE_ATRAS = Math.PI;

const pasoDeUrl = (): Paso => {
  const n = Number(new URLSearchParams(window.location.search).get("paso"));
  return n >= 2 && n <= 4 ? (n as Paso) : 1;
};

/** Hacer una prenda de punta a punta: prenda → talle → diseño en 3D → patrón completo. */
export default function PaginaMiPrenda() {
  const { idioma } = useIdioma();
  const t = textosMiPrenda[idioma];
  const router = useRouter();
  const [cargado, setCargado] = useState(false);
  const [paso, setPaso] = useState<Paso>(1);
  const [d, setD] = useState<MiPrenda | null>(null);
  const [punto, setPunto] = useState<string | null>(null);
  const [guardados, setGuardados] = useState<DisenoGuardado[]>([]);
  const [aviso, setAviso] = useState("");
  const [margen, setMargen] = useState({ top: 72, bottom: 0 });
  // 3D
  const api = useRef<ApiTaller | null>(null);
  const [puente, setPuente] = useState<string | null>(null);
  const [listo, setListo] = useState(false);
  const [sin3d, setSin3d] = useState(false);
  const [parteId, setParteId] = useState("forma");
  const [atras, setAtras] = useState(false);
  const [imprimir, setImprimir] = useState<PiezaPatron | "patron" | null>(null);
  const [enPdf, setEnPdf] = useState<PiezaPatron | "patron" | null>(null);
  const contenido = useRef<HTMLDivElement>(null);
  const avanzados = useRef(0);
  const actual = useRef(d);

  const prenda = d ? prendaDe(d.prenda) : undefined;
  const partes = useMemo(() => (d && prenda ? partesDe(prenda, d.opciones) : []), [d, prenda]);
  const parte = partes.find((p) => p.id === parteId) ?? null;
  const tocar = useRef<(key: string) => void>(() => {});

  useEffect(() => {
    actual.current = d;
  }, [d]);
  useEffect(() => {
    tocar.current = (key) => {
      const z = d && zonaTocada(d.prenda, key);
      const p = z && partes.find((x) => x.zonas.includes(z));
      if (p) setParteId(p.id);
    };
  });

  // Al entrar: enlaces directos, la prenda que quedó empezada y los diseños guardados
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // los enlaces del taller anterior siguen funcionando en el diseño libre
    if (q.has("pestana") || q.has("vista")) {
      router.replace(`/crear/libre?${q}`);
      return;
    }
    let previa: MiPrenda | null = null;
    try {
      previa = revisar(JSON.parse(localStorage.getItem(CLAVE) ?? "null"));
    } catch {}
    setGuardados(leerDisenos());
    const pedida = prendaDe(q.get("prenda") ?? "");
    const talle = Number(q.get("talle"));
    if (pedida) {
      const nueva = nuevaPrenda(pedida, previa ?? undefined);
      if (TALLES.some((x) => x.talle === talle)) nueva.opciones.talle = talle;
      previa = nueva;
      setPaso(2);
      window.history.replaceState(null, "", "/crear?paso=2");
    } else {
      setPaso(previa ? pasoDeUrl() : 1);
      const p = q.get("punto");
      if (p && buscarPunto(p)) setPunto(p);
    }
    setD(previa);
    setCargado(true);
    const volver = () => {
      avanzados.current = Math.max(0, avanzados.current - 1);
      setPaso(actual.current ? pasoDeUrl() : 1);
    };
    window.addEventListener("popstate", volver);
    return () => window.removeEventListener("popstate", volver);
  }, [router]);

  // Lo que se va eligiendo queda guardado solo
  useEffect(() => {
    if (!cargado || !d) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(d));
    } catch {}
  }, [d, cargado]);

  useEffect(() => {
    const arriba = document.querySelector<HTMLElement>("body > header");
    const abajo = document.querySelector<HTMLElement>("body > nav");
    // después del primer paso la barra de la app deja su lugar a «Atrás» y «Seguir»
    const medir = () => setMargen({ top: arriba?.offsetHeight ?? 0, bottom: paso === 1 ? (abajo?.offsetHeight ?? 0) : 0 });
    medir();
    const ro = new ResizeObserver(medir);
    if (arriba) ro.observe(arriba);
    if (abajo) ro.observe(abajo);
    return () => ro.disconnect();
  }, [paso]);

  useEffect(() => {
    contenido.current?.scrollTo(0, 0);
    setAviso("");
  }, [paso]);
  useEffect(() => {
    if (paso === 3) contenido.current?.scrollTo(0, 0);
  }, [parteId, paso]);

  // El puente tiene que existir antes que el marco. Se empieza a cargar en el paso 2, para que en el 3 ya esté.
  const con3d = cargado && paso > 1;
  useEffect(() => {
    if (!con3d) return;
    const cargar = setTimeout(() => {
      window.LunaTaller = crearPuente(idioma, {
        listo: (a) => {
          api.current = a;
          setListo(true);
        },
        cambio: () => {},
        irPunto: () => {},
        vista: () => {},
        tocar: (key) => tocar.current(key),
      });
      setPuente(idioma);
    }, 0);
    const tarde = setTimeout(() => !api.current && setSin3d(true), 20000);
    return () => {
      clearTimeout(cargar);
      clearTimeout(tarde);
      api.current = null;
      setListo(false);
      setSin3d(false);
      setPuente(null);
      delete window.LunaTaller;
    };
  }, [idioma, con3d]);

  // Viste al maniquí con lo elegido
  const prendaId = d?.prenda;
  const opciones = d?.opciones;
  const zonas = d?.zonas;
  useEffect(() => {
    if (!listo || !prenda || !opciones || !zonas) return;
    const x = setTimeout(() => api.current?.receta(recetaDe(prenda, opciones, zonas), true), 60);
    return () => clearTimeout(x);
  }, [listo, prenda, prendaId, opciones, zonas]);
  useEffect(() => {
    if (listo) api.current?.pausa(paso !== 3);
  }, [listo, paso]);
  useEffect(() => {
    if (listo) api.current?.camara(atras ? DE_ATRAS : DE_FRENTE);
  }, [listo, atras]);
  const mirarAtras = parte?.atras ?? false;
  useEffect(() => setAtras(mirarAtras), [mirarAtras, parteId]);

  const ir = useCallback(
    (n: Paso) => {
      if (n === paso) return;
      if (paso === 3 && n === 4 && api.current) {
        const foto = api.current.foto(330);
        if (foto) setD((x) => x && { ...x, foto });
      }
      if (n > paso) {
        // solo se puede volver con el historial si no se saltearon pasos
        avanzados.current = n === paso + 1 ? avanzados.current + 1 : 0;
        window.history.pushState(null, "", `/crear?paso=${n}`);
        setPaso(n);
      } else if (n === paso - 1 && avanzados.current > 0) {
        window.history.back();
      } else {
        avanzados.current = 0;
        window.history.replaceState(null, "", n === 1 ? "/crear" : `/crear?paso=${n}`);
        setPaso(n);
      }
    },
    [paso],
  );

  const elegir = (id: string) => {
    const p = prendaDe(id)!;
    let nueva = nuevaPrenda(p, d ?? undefined);
    if (punto) nueva = conPunto(nueva, punto);
    setPunto(null);
    setD(nueva);
    setParteId("forma");
    ir(2);
  };

  const abrir = (g: DisenoGuardado) => {
    // los que se hicieron en el diseño libre guardan el maniquí entero: se abren allá
    if (g.taller) return router.push(`/crear/libre?abrir=${g.id}`);
    const x = revisar({ ...g, guardado: g.id });
    if (!x) return;
    setD(x);
    setParteId("forma");
    avanzados.current = 0;
    window.history.pushState(null, "", "/crear?paso=4");
    setPaso(4);
  };

  const guardar = () => {
    if (!d || !prenda) return;
    const id = d.guardado ?? crypto.randomUUID();
    const nombre = d.nombre.trim() || nom(prenda.nombre, idioma);
    const g: DisenoGuardado = {
      id,
      nombre,
      prenda: d.prenda,
      zonas: d.zonas,
      opciones: d.opciones,
      notas: "",
      creado: new Date().toISOString(),
      foto: d.foto,
      hilo: d.hilo,
      muestra: d.muestra,
      porPunto: d.porPunto,
    };
    const lista = [g, ...leerDisenos().filter((x) => x.id !== id)];
    if (!escribirDisenos(lista)) return setAviso(t.sinLugar);
    setGuardados(lista);
    setD({ ...d, nombre, guardado: id });
    setAviso(t.guardado);
  };

  const eliminar = (g: DisenoGuardado) => {
    if (!window.confirm(fmt(t.confirma, { n: g.nombre }))) return;
    const lista = leerDisenos().filter((x) => x.id !== g.id);
    if (escribirDisenos(lista)) setGuardados(lista);
    if (d?.guardado === g.id) setD({ ...d, guardado: undefined });
  };

  const mandarAImprimir = (que: PiezaPatron | "patron") => {
    flushSync(() => setImprimir(que));
    // las fotos de los puntos tienen que estar cargadas antes de abrir la impresión
    const fotos = [...document.querySelectorAll<HTMLImageElement>("#hoja img")].map((i) => i.decode().catch(() => {}));
    Promise.race([Promise.all(fotos), new Promise((r) => setTimeout(r, 4000))]).then(() => window.print());
  };
  // el armador de PDF es pesado: se trae al llegar al patrón, así después sale al toque
  useEffect(() => {
    if (paso === 4) import("@/lib/pdf").catch(() => {});
  }, [paso]);

  const hacerPdf = async (que: PiezaPatron | "patron") => {
    if (!d || !prenda || enPdf) return;
    flushSync(() => {
      setAviso(t.pdfArmando);
      setEnPdf(que);
    });
    try {
      const { crearPdf, guardarPdf } = await import("@/lib/pdf");
      const caja = document.getElementById("para-pdf")!;
      const fotos = [...caja.querySelectorAll("img")].map((i) => i.decode().catch(() => {}));
      await Promise.race([Promise.all([document.fonts.ready, ...fotos]), new Promise((r) => setTimeout(r, 4000))]);
      const nombre = d.nombre.trim() || nom(prenda.nombre, idioma);
      const titulo = [nombre, que !== "patron" && nom(que.pieza.nombre, idioma), fmt(t.talle, { t: d.opciones.talle })].filter(Boolean).join(" · ");
      const blob = await crearPdf({ titulo, patron: caja.querySelector<HTMLElement>("[data-patron]"), hojas: [...caja.querySelectorAll<HTMLElement>(".hoja-real")] });
      const archivo = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      setAviso((await guardarPdf(blob, `${archivo}.pdf`)) === "descargado" ? t.pdfListo : "");
    } catch (e) {
      console.error(e);
      setAviso(t.pdfError);
    } finally {
      setEnPdf(null);
    }
  };

  useEffect(() => {
    const fin = () => setImprimir(null);
    window.addEventListener("afterprint", fin);
    return () => window.removeEventListener("afterprint", fin);
  }, []);

  if (!cargado) return null;

  return (
    <>
      <div className={`fixed inset-x-0 flex flex-col bg-crema ${paso === 1 ? "z-10" : "z-30"}`} style={margen}>
        {paso > 1 && (
          <div className="flex shrink-0 items-center gap-1 border-b border-borde bg-papel pl-4 pr-1 lg:pl-8">
            <ol aria-label={fmt(t.paso, { n: paso })} className="flex min-w-0 flex-1 gap-1.5 lg:mx-auto lg:max-w-3xl">
              {t.pasos.map((nombre, i) => {
                const n = (i + 1) as Paso;
                return (
                  <li key={nombre} className="min-w-0 flex-1">
                    <button onClick={() => ir(n)} disabled={n > paso} aria-current={n === paso ? "step" : undefined} className="block min-h-11 w-full pb-1.5 pt-2 text-left">
                      <span className={`block h-1 rounded-full ${n <= paso ? "bg-vino" : "bg-borde"}`} />
                      <span className={`mt-1 block truncate text-[0.875rem] ${n === paso ? "font-semibold text-vino" : "text-tinta-suave"}`}>{nombre}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <button onClick={() => ir(1)} aria-label={t.salir} title={t.salir} className="flex h-11 w-11 shrink-0 items-center justify-center text-tinta-suave hover:text-vino">
              <X aria-hidden className="h-6 w-6" />
            </button>
          </div>
        )}

        <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* El visor queda siempre montado, aunque no se vea, para no volver a cargar el maniquí */}
          <div className={paso === 3 ? "relative h-[42%] shrink-0 overflow-hidden border-b border-borde bg-rubor lg:h-auto lg:w-[52%] lg:border-b-0 lg:border-r" : "invisible absolute left-0 top-0 h-[380px] w-[300px]"}>
            {puente === idioma && <iframe key={puente} src="/taller-indumentaria/index.html?solo=1" title={t.t3} tabIndex={paso === 3 ? 0 : -1} className="absolute inset-0 h-full w-full border-0" />}
            {paso === 3 && !listo && <p className="absolute inset-0 flex items-center justify-center bg-rubor px-8 text-center text-tinta-suave">{sin3d ? t.sin3d : t.cargando}</p>}
            {paso === 3 && listo && [
              { lado: "left-3", botones: [["subir", ArrowUp], ["centrar", CornersOut], ["bajar", ArrowDown]] as const },
              { lado: "right-3", botones: [["acercar", Plus], ["alejar", Minus]] as const },
            ].map(({ lado, botones }) => (
              <div key={lado} className={`absolute top-3 ${lado} flex flex-col overflow-hidden rounded-full border border-borde bg-papel`}>
                {botones.map(([que, Icono]) => (
                  <button key={que} onClick={() => api.current?.mover(que)} aria-label={t.mover[que]} title={t.mover[que]} className="flex h-11 w-11 items-center justify-center text-vino hover:bg-rubor">
                    <Icono aria-hidden className="h-5 w-5" />
                  </button>
                ))}
              </div>
            ))}
            {paso === 3 && listo && (
              <button onClick={() => setAtras((a) => !a)} className="chip absolute bottom-3 right-3 !bg-papel">
                <ArrowsClockwise aria-hidden className="h-5 w-5 text-vino" /> {atras ? t.verFrente : t.verDetras}
              </button>
            )}
          </div>

          <div ref={contenido} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {paso === 1 && (
              <PasoPrenda enCurso={d} punto={punto} guardados={guardados} onElegir={elegir} onSeguir={() => ir(d?.foto ? 4 : 2)} onAbrir={abrir} onEliminar={eliminar} />
            )}
            {paso === 2 && d && <PasoTalle d={d} onCambiar={setD} />}
            {paso === 3 && d && prenda && (
              <>
                <h1 className="sr-only">{t.t3}</h1>
                <PasoDiseno d={d} prenda={prenda} partes={partes} parte={parte} onParte={setParteId} onCambiar={setD} />
              </>
            )}
            {paso === 4 && d && prenda && (
              <>
                <Patron d={d} onMuestra={(id, m) => setD({ ...d, porPunto: { ...d.porPunto, [id]: m } })} onReal={mandarAImprimir} onPdf={hacerPdf} />
                <div className="mx-auto max-w-4xl px-4 pb-8">
                  <label className="block">
                    <span className="mb-1 block font-semibold">{t.nombre}</span>
                    <input
                      value={d.nombre}
                      onChange={(e) => setD({ ...d, nombre: e.target.value })}
                      placeholder={nom(prenda.nombre, idioma)}
                      maxLength={60}
                      className="w-full rounded-xl border border-borde bg-papel px-4 py-3 outline-none focus:border-vino"
                    />
                  </label>
                </div>
              </>
            )}
          </div>
        </div>

        {paso > 1 && (
          <div className="shrink-0 border-t border-borde bg-papel px-3 sm:px-4 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2.5">
            <p role="status" className={aviso && aviso !== t.guardado ? "pb-2 text-sm" : "sr-only"}>
              {aviso}
            </p>
            <div className="mx-auto flex max-w-3xl items-center gap-2 sm:gap-2.5">
              <button onClick={() => ir((paso - 1) as Paso)} aria-label={t.atras} className="flex h-11 w-11 shrink-0 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-borde text-vino hover:bg-rubor">
                <ArrowLeft aria-hidden className="h-6 w-6" />
              </button>
              {paso < 4 ? (
                <button onClick={() => ir((paso + 1) as Paso)} className="boton min-h-12 flex-1 justify-center">
                  {paso === 2 ? t.irDiseno : t.guardarPatron} <ArrowRight aria-hidden className="h-5 w-5" />
                </button>
              ) : (
                <>
                  <button onClick={guardar} className="boton boton-linea min-h-12 flex-1 justify-center !px-2 sm:!px-4">
                    {aviso === t.guardado && <Check aria-hidden className="hidden h-5 w-5 sm:block" />} {aviso === t.guardado ? t.guardado : t.guardar}
                  </button>
                  <button onClick={() => hacerPdf("patron")} disabled={!!enPdf} className="boton min-h-12 flex-[1.4] justify-center whitespace-nowrap !px-2 sm:!px-4">
                    <FilePdf aria-hidden className="hidden h-5 w-5 shrink-0 sm:block" /> {t.pdf}
                  </button>
                  <button onClick={() => mandarAImprimir("patron")} aria-label={t.imprimir} title={t.imprimir} className="flex h-11 w-11 shrink-0 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-borde text-vino hover:bg-rubor">
                    <Printer aria-hidden className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* fuera de la vista: de acá se copia el PDF */}
      {enPdf && d &&
        createPortal(
          <div id="para-pdf" aria-hidden className="pointer-events-none absolute left-[-10000px] top-0 w-[820px] print:hidden">
            {enPdf === "patron" && (
              <div data-patron>
                <Patron d={d} impreso />
              </div>
            )}
            {(enPdf === "patron" ? piezasDelPatron(d).filter((x) => x.tecnica === "tela" && x.molde.forma !== "rect") : [enPdf]).map((x) => (
              <Hojas key={x.clave} d={d} x={x} />
            ))}
          </div>,
          document.body,
        )}
      {imprimir && d && createPortal(<div id="hoja">{imprimir === "patron" ? <Patron d={d} impreso /> : <Hojas d={d} x={imprimir} />}</div>, document.body)}
    </>
  );
}
