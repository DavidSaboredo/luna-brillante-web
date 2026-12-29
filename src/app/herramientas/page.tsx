"use client";

import { useState } from "react";
import { useIdioma } from "@/components/Idioma";
import Contador from "@/components/Contador";
import CalculadoraLana from "@/components/CalculadoraLana";
import Terminos from "@/components/Terminos";
import CopiaSeguridad from "@/components/CopiaSeguridad";

const PESTANAS = ["contador", "lana", "terminos"] as const;

export default function Herramientas() {
  const { t } = useIdioma();
  const [activa, setActiva] = useState<(typeof PESTANAS)[number]>("contador");

  return (
    <div className="space-y-5">
      <header className="encabezado">
        <h1>{t.herr.titulo}</h1>
        <p className="mt-1 max-w-2xl text-tinta-suave">{t.herr.texto}</p>
      </header>

      <div role="tablist" className="grid grid-cols-3 border-b border-borde">
        {PESTANAS.map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={activa === p}
            onClick={() => setActiva(p)}
            className={`min-w-0 -mb-px border-b-2 px-1 py-3 font-titulo text-[1.05rem] min-[380px]:text-xl ${activa === p ? "border-vino text-vino" : "border-transparent text-tinta-suave hover:text-tinta"}`}
          >
            {t.herr.pestanas[p]}
          </button>
        ))}
      </div>

      <p className="max-w-2xl text-tinta-suave">{t.herr.ayuda[activa]}</p>

      {activa === "contador" && <Contador />}
      {activa === "lana" && <CalculadoraLana />}
      {activa === "terminos" && <Terminos />}

      <CopiaSeguridad />
    </div>
  );
}
