"use client";

import { CaretDown, FilePdf, Printer } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useState } from "react";
import { GUIA_PRENDAS } from "@/lib/guia-prendas";
import { comprasDe, cuentas, HILOS, piezasDelPatron, prendaDe, type MiPrenda, type Muestra, type PiezaPatron } from "@/lib/mi-prenda";
import { rutaIlustracion, tx } from "@/lib/puntos";
import { AJUSTES, infoMaterial, LARGOS, MANGAS, nombreColor } from "@/lib/taller";
import { fmt, nom } from "@/lib/textos-crear";
import type { Idioma } from "@/lib/textos";
import { numero, textosMiPrenda, type TextosMiPrenda } from "@/lib/textos-mi-prenda";
import { videosDePrenda } from "@/lib/videos";
import { VideosDePrenda } from "../GuiaPrenda";
import { useIdioma } from "../Idioma";
import { hojasDe } from "./Hojas";
import MoldeSvg from "./MoldeSvg";
import Numero from "./Numero";

const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Medidas que hacen falta para trazar la pieza, además del ancho y el alto. */
function medidasDe(x: PiezaPatron, t: TextosMiPrenda, n: (v: number) => string) {
  const m = x.molde.medidas;
  const l: [string, string][] = [];
  if (m.hombros && x.molde.forma !== "recto_escote") l.push([x.molde.forma.startsWith("medio") ? t.mHombro : t.mHombros, `${n(m.hombros)} cm`]);
  if (m.sisa) l.push([x.molde.forma === "torso_bajo" ? t.mSisaBaja : t.mSisa, `${n(m.sisa)} cm`]);
  if (m.escoteAncho && m.escoteProf) l.push([t.mEscote, fmt(t.mEscoteV, { a: n(m.escoteAncho), p: `${n(m.escoteProf)} cm` })]);
  if (m.copa) l.push([t.mCopa, `${n(m.copa)} cm`]);
  if (m.boca) l.push([x.molde.forma === "pierna" ? t.mRuedo : t.mBoca, `${n(m.boca)} cm`]);
  if (m.caderaPieza) l.push([t.mCadera, `${n(m.caderaPieza)} cm`]);
  if (m.tiro) l.push([t.mTiro, `${n(m.tiro)} cm`]);
  if (m.entrepierna) l.push([t.mEntrepierna, `${n(m.entrepierna)} cm`]);
  if (m.arriba) l.push([t.mArriba, `${n(m.arriba)} cm`], [t.mAbajo, `${n(x.pieza.ancho)} cm`]);
  return l;
}

/** Cómo se teje la forma de la pieza, con los puntos y las hileras ya contados. */
function pasosDeTejido(x: PiezaPatron, t: TextosMiPrenda, n: (v: number) => string): string[] {
  const c = cuentas(x);
  const { ancho, alto } = x.pieza;
  const m = x.molde.medidas;
  if (c.enRedondo) {
    return x.molde.forma === "motivo" ? [fmt(t.pRedondo, { v: c.enHileras(alto / 2), a: n(ancho), b: n(alto) })] : [fmt(t.pMotivos, { a: n(ancho), b: n(alto) })];
  }
  const recto = (cm: number, clave: "pRecto" | "pSeguir") => fmt(t[clave], { h: c.enHileras(cm), cm: n(cm) });
  const profundidad = m.escoteProf ?? 0;
  switch (x.molde.forma) {
    case "torso":
      return [
        recto(alto - m.sisa!, "pRecto"),
        fmt(t.pSisa, { n: c.enPuntos(m.baja!) }),
        recto(Math.max(1, m.sisa! - profundidad), "pSeguir"),
        x.molde.enV
          ? fmt(t.pEscoteV, { h: c.enHileras(profundidad), n: c.enPuntos(m.escoteAncho! / 2) })
          : fmt(t.pEscote, { h: c.enHileras(profundidad), n: c.enPuntos(m.escoteAncho!) }),
      ];
    case "torso_bajo":
      return [recto(alto - m.sisa!, "pRecto"), fmt(t.pSisa, { n: c.enPuntos(m.baja!) }), recto(m.sisa!, "pSeguir")];
    case "medio":
      return [
        recto(alto - m.sisa!, "pRecto"),
        fmt(t.pSisaUno, { n: c.enPuntos(m.baja!) }),
        recto(Math.max(1, m.sisa! - profundidad), "pSeguir"),
        fmt(t.pEscoteUno, { h: c.enHileras(profundidad), n: c.enPuntos(m.escoteAncho!) }),
      ];
    case "medio_recto":
      return [recto(alto - profundidad, "pRecto"), fmt(t.pEscoteUno, { h: c.enHileras(profundidad), n: c.enPuntos(m.escoteAncho!) })];
    case "recto_escote":
      return [recto(alto - profundidad, "pRecto"), fmt(t.pEscote, { h: c.enHileras(profundidad), n: c.enPuntos(m.escoteAncho!) })];
    case "pierna":
      return [
        fmt(t.pPierna, { n: c.enPuntos(ancho), h: c.enHileras(m.entrepierna!), cm: n(m.entrepierna!) }),
        fmt(t.pTiro, { n: c.enPuntos(m.baja!) }),
        recto(m.tiro!, "pSeguir"),
      ];
    case "manga":
      return [
        fmt(m.boca! > ancho ? t.pMangaCampana : t.pManga, { n: c.enPuntos(ancho), h: c.enHileras(alto - m.copa!), cm: n(alto - m.copa!) }),
        fmt(t.pCopa, { h: c.enHileras(m.copa!), cm: n(m.copa!), n: c.enPuntos(ancho * 0.3) }),
      ];
    case "abanico":
      return [fmt(t.pFalda, { n: c.enPuntos(m.arriba!), h: c.hileras, cm: n(alto) })];
    default:
      return [recto(alto, "pRecto")];
  }
}

function Titulo({ x, verbo, idioma }: { x: PiezaPatron; verbo: string; idioma: Idioma }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="text-xl leading-snug">{nom(x.pieza.nombre, idioma)}</h3>
      <span className="shrink-0 rounded-full bg-rubor px-3 py-1 text-sm font-semibold text-vino">{fmt(verbo, { n: x.pieza.cantidad })}</span>
    </div>
  );
}

/** Paso 4: el patrón completo. Es el mismo en pantalla y en papel (`impreso`). */
export default function Patron({
  d,
  impreso = false,
  onMuestra,
  onReal,
  onPdf,
}: {
  d: MiPrenda;
  impreso?: boolean;
  onMuestra?: (punto: string, m: Muestra) => void;
  /** Imprimir una pieza en tamaño real */
  onReal?: (x: PiezaPatron) => void;
  /** Guardar el molde de una pieza en PDF */
  onPdf?: (x: PiezaPatron) => void;
}) {
  const { idioma } = useIdioma();
  const t = textosMiPrenda[idioma];
  const n = (v: number) => numero(v, idioma);
  const [editando, setEditando] = useState<string | null>(null);
  const prenda = prendaDe(d.prenda)!;
  const guia = GUIA_PRENDAS[prenda.id];
  const piezas = piezasDelPatron(d);
  const telas = piezas.filter((x) => x.tecnica === "tela");
  const tejidas = piezas.filter((x) => x.tecnica === "crochet");
  const hilo = HILOS.find((h) => h.id === d.hilo)!;
  const compras = comprasDe(d, piezas);
  const pre = impreso ? "i" : "p";
  const videos = videosDePrenda(prenda.id);
  const o = d.opciones;
  const resumen = [
    fmt(t.talle, { t: o.talle }),
    ...(prenda.formas ?? [])
      .filter((g) => !g.si || g.si(o.forma ?? {}))
      .map((g) => `${nom(g.nombre, idioma)}: ${minuscula(nom(g.valores.find((q) => q.id === (o.forma?.[g.id] ?? g.defecto))!.nombre, idioma))}`),
    prenda.opciones.includes("manga") && `${t.mangas}: ${minuscula(nom(MANGAS.find((m) => m.id === o.manga)!.nombre, idioma))}`,
    prenda.opciones.includes("largo") && `${t.largo}: ${minuscula(nom(LARGOS.find((m) => m.id === o.largo)!.nombre, idioma))}`,
    prenda.opciones.includes("ajuste") && `${t.calce}: ${minuscula(nom(AJUSTES.find((m) => m.id === o.ajuste)!.nombre, idioma))}`,
  ].filter(Boolean);
  const color = (hex: string) => {
    const c = nombreColor(hex);
    return c === hex ? t.colores : minuscula(nom(c, idioma));
  };
  const muestra = (hex: string) => <span aria-hidden className="inline-block h-6 w-6 shrink-0 rounded-full border border-tinta/25" style={{ background: hex }} />;
  // lo que no sale de las cuentas: botones, alfileres, agujas de coser…
  const extras = (guia?.materiales ?? []).filter((m) => /^(Aguja e hilo|Aguja de coser|Alfileres|Botones|Cinta|Cierre|Elástico)/.test(m));
  const secciones = [
    ["materiales", t.secMateriales],
    ...(telas.length ? [["cortar", t.secMoldes]] : []),
    ...(tejidas.length ? [["tejer", t.secTejer]] : []),
    ["armar", t.secArmar],
  ];
  const segunda = (x: PiezaPatron) => (x.pieza.cantidad > 1 ? (x.molde.simetrica ? (x.molde.forma === "rect" ? "" : t.dos) : t.espejo) : "");

  return (
    <div className={impreso ? "space-y-7" : "mx-auto max-w-4xl space-y-9 px-4 pb-8 pt-5"}>
      <header className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.foto ?? `/prendas/${prenda.id}.webp`} alt="" className="aspect-[15/19] w-28 bg-rubor object-cover shrink-0 rounded-xl border border-borde sm:w-40" />
        <div className="min-w-0">
          <p className="text-sm text-vino">{t.t4}</p>
          <h1 className="text-[1.75rem] leading-tight sm:text-4xl">{d.nombre || nom(prenda.nombre, idioma)}</h1>
          <p className="mt-1 text-sm text-tinta-suave">{resumen.join(" · ")}</p>
          {guia && (
            <p className="text-sm text-tinta-suave">
              {t.nivel}: {minuscula(nom(guia.nivel, idioma))}
            </p>
          )}
        </div>
      </header>

      {!impreso && (
        <nav aria-label={t.t4} className="sin-barra sticky top-0 z-10 -mx-4 flex gap-2 overflow-x-auto border-y border-borde bg-crema px-4 py-2">
          {secciones.map(([id, nombre]) => (
            <button key={id} onClick={() => document.getElementById(`patron-${id}`)?.scrollIntoView({ behavior: "smooth" })} className="chip shrink-0">
              {nombre}
            </button>
          ))}
        </nav>
      )}

      <section id={impreso ? undefined : "patron-materiales"} className="scroll-mt-20">
        <h2 className="text-2xl">{t.materiales}</h2>
        <ul className="tarjeta mt-3 divide-y divide-borde px-4">
          {compras.map((c) => (
            <li key={`${c.tecnica}${c.tela}${c.color}`} className="flex items-center gap-3 py-3">
              {muestra(c.color)}
              <span>
                <span className="block">
                  {c.tecnica === "tela" ? fmt(t.telaDe, { n: nom(infoMaterial(c.tela)!.nombre, idioma), c: color(c.color) }) : fmt(t.hiloDe, { h: minuscula(t[d.hilo]), c: color(c.color) })}
                </span>
                <strong>{c.tecnica === "tela" ? fmt(t.telaLargo, { m: numero(c.cantidad / 100, idioma) }) : fmt(t.hiloPeso, { g: c.cantidad })}</strong>
              </span>
            </li>
          ))}
          {tejidas.length > 0 && <li className="py-3">{fmt(t.agujaCrochet, { a: hilo.aguja })}</li>}
          {extras.map((m) => (
            <li key={m} className="py-3">
              {m}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-tinta-suave">{t.aprox}</p>
      </section>

      {telas.length > 0 && (
        <section id={impreso ? undefined : "patron-cortar"} className="scroll-mt-20">
          <h2 className="text-2xl">{t.cortar}</h2>
          <p className="mt-1 text-tinta-suave">{t.cortarSub}</p>
          <ul className={`mt-4 grid gap-4 ${impreso ? "grid-cols-2" : "md:grid-cols-2"}`}>
            {telas.map((x) => {
              const hojas = hojasDe(x.molde).length;
              const tramos = Math.ceil((Math.min(x.molde.w, x.molde.h) > 140 ? Math.min(x.molde.w, x.molde.h) : x.molde.w > 140 && x.molde.h > 140 ? x.molde.w : 0) / 140);
              return (
                <li key={x.clave} className="tarjeta no-cortar flex flex-col gap-3 p-4">
                  <Titulo x={x} verbo={t.corta} idioma={idioma} />
                  <p className="flex items-center gap-2 text-sm">
                    {muestra(x.eleccion.color)} {fmt(t.telaDe, { n: nom(x.material, idioma), c: color(x.eleccion.color) })}
                  </p>
                  <MoldeSvg molde={x.molde} color={x.eleccion.color} id={`${pre}-${x.clave}`} titulo={nom(x.pieza.nombre, idioma)} numero={n} />
                  <Medidas l={medidasDe(x, t, n)} />
                  <Nota textos={[x.pieza.nota, tramos > 1 ? fmt(t.tramos, { n: tramos }) : ""]} />
                  {!impreso && onReal && x.molde.forma !== "rect" && (
                    <div className="mt-auto">
                      <BotonPdf texto={t.pdfMolde} onClick={() => onPdf?.(x)} />
                      <button onClick={() => onReal(x)} className="flex min-h-11 items-center gap-2 text-left text-vino underline underline-offset-4">
                        <Printer aria-hidden className="h-5 w-5 shrink-0" /> {fmt(t.real, { n: hojas })}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tejidas.length > 0 && (
        <section id={impreso ? undefined : "patron-tejer"} className="scroll-mt-20">
          <h2 className="text-2xl">{t.tejer}</h2>
          <p className="mt-1 text-tinta-suave">{t.tejerSub}</p>
          <ul className="mt-4 grid gap-4">
            {tejidas.map((x) => {
              const c = cuentas(x);
              const conForma = x.molde.forma !== "rect" && x.molde.forma !== "motivo";
              return (
                <li key={x.clave} className="tarjeta no-cortar space-y-3 p-4">
                  <Titulo x={x} verbo={t.teje} idioma={idioma} />
                  <div className={`grid gap-4 ${impreso ? "grid-cols-[13rem_1fr]" : "md:grid-cols-[17rem_1fr]"}`}>
                    <MoldeSvg molde={x.molde} color={x.eleccion.color} id={`${pre}-${x.clave}`} titulo={nom(x.pieza.nombre, idioma)} numero={n} />
                    <div className="space-y-3">
                      {x.punto && (
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={rutaIlustracion(x.punto) ?? ""} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                          <span>
                            <span className="block font-semibold">{tx(x.punto.name, idioma)}</span>
                            <span className="flex items-center gap-1.5 text-sm text-tinta-suave">
                              {muestra(x.eleccion.color)} {color(x.eleccion.color)}
                            </span>
                          </span>
                        </div>
                      )}
                      {!c.enRedondo && (
                        <dl className="grid grid-cols-2 gap-2">
                          <div className="rounded-xl bg-crema px-3 py-2">
                            <dt className="text-sm text-tinta-suave">{t.cadena}</dt>
                            <dd className="text-2xl font-semibold text-vino">{c.cadena}</dd>
                            {c.repeticiones && x.punto!.repeat!.multiple > 1 && <dd className="text-xs text-tinta-suave">{fmt(t.reps, { r: c.repeticiones })}</dd>}
                          </div>
                          <div className="rounded-xl bg-crema px-3 py-2">
                            <dt className="text-sm text-tinta-suave">{t.hileras}</dt>
                            <dd className="text-2xl font-semibold text-vino">{c.hileras}</dd>
                          </div>
                        </dl>
                      )}
                      <ol className="list-decimal space-y-1.5 pl-5">
                        {pasosDeTejido(x, t, n).map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ol>
                      {conForma && <Medidas l={medidasDe(x, t, n)} />}
                      {!impreso && onReal && conForma && (
                        <div>
                          <BotonPdf texto={t.pdfMolde} onClick={() => onPdf?.(x)} />
                          <button onClick={() => onReal(x)} className="flex min-h-11 items-center gap-2 text-left text-vino underline underline-offset-4">
                            <Printer aria-hidden className="h-5 w-5 shrink-0" /> {fmt(t.realTejer, { n: hojasDe(x.molde).length })}
                          </button>
                        </div>
                      )}
                      <Nota textos={[x.pieza.nota, segunda(x)]} />
                      <p className="text-sm text-tinta-suave">
                        {fmt(t.muestraDe, { p: x.muestra.pts, v: x.muestra.vue })}{" "}
                        {!impreso && onMuestra && x.punto && (
                          <button aria-expanded={editando === x.clave} onClick={() => setEditando(editando === x.clave ? null : x.clave)} className="py-2 text-vino underline underline-offset-4">
                            {t.cambiarMuestra}
                          </button>
                        )}
                      </p>
                      {!impreso && editando === x.clave && x.punto && (
                        <div className="grid grid-cols-2 gap-3">
                          <Numero titulo={t.puntos10} valor={x.muestra.pts} min={4} max={60} onCambiar={(pts) => onMuestra?.(x.punto!.id, { ...x.muestra, pts })} />
                          <Numero titulo={t.hileras10} valor={x.muestra.vue} min={2} max={80} onCambiar={(vue) => onMuestra?.(x.punto!.id, { ...x.muestra, vue })} />
                        </div>
                      )}
                      {!impreso && x.punto && (
                        <Link href={`/puntos/${x.punto.id}`} className="inline-block py-1 text-vino underline underline-offset-4">
                          {fmt(t.comoSeTeje, { n: minuscula(tx(x.punto.name, idioma)) })}
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-tinta-suave">{t.bloquear}</p>
        </section>
      )}

      <section id={impreso ? undefined : "patron-armar"} className="scroll-mt-20 space-y-4">
        <div>
          <h2 className="text-2xl">{t.armar}</h2>
          {t.armarNota && <p className="mt-1 text-sm text-tinta-suave">{t.armarNota}</p>}
          {guia && (
            <p className="mt-1 text-tinta-suave">
              {t.tiempo}: {minuscula(guia.tiempo)}
            </p>
          )}
        </div>
        <ol className="tarjeta divide-y divide-borde px-4">
          {(prenda.armadoPara?.(o) ?? prenda.armado).map((p, i) => (
            <li key={p} className="no-cortar flex gap-3 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rubor font-semibold text-vino">{i + 1}</span>
              <span className="pt-0.5">{p}</span>
            </li>
          ))}
        </ol>
        {guia && (
          <details open={impreso || undefined} className="group tarjeta no-cortar px-4">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
              {t.cuidado}
              {!impreso && <CaretDown aria-hidden className="h-5 w-5 text-vino transition group-open:rotate-180" />}
            </summary>
            <ul className="list-disc space-y-1.5 pb-4 pl-5">
              {guia.cuidado.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </details>
        )}
        {!impreso && videos.length > 0 && <VideosDePrenda videos={videos} />}
      </section>
    </div>
  );
}

function BotonPdf({ texto, onClick }: { texto: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex min-h-11 items-center gap-2 text-left text-vino underline underline-offset-4">
      <FilePdf aria-hidden className="h-5 w-5 shrink-0" /> {texto}
    </button>
  );
}

function Medidas({ l }: { l: [string, string][] }) {
  if (!l.length) return null;
  return (
    <dl className="text-sm">
      {l.map(([a, b]) => (
        <div key={a} className="flex justify-between gap-4 border-b border-borde py-1.5 last:border-0">
          <dt className="text-tinta-suave">{a}</dt>
          <dd className="text-right">{b}</dd>
        </div>
      ))}
    </dl>
  );
}

function Nota({ textos }: { textos: (string | undefined)[] }) {
  const l = textos.filter(Boolean) as string[];
  if (!l.length) return null;
  return <p className="text-sm text-tinta-suave">{l.map((x) => x.charAt(0).toUpperCase() + x.slice(1).replace(/\.$/, "")).join(". ")}.</p>;
}

