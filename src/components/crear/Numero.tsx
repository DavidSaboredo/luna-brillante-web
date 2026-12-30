"use client";

import { useEffect, useState } from "react";

/** Campo numérico que avisa recién cuando el valor es válido, para poder borrar y volver a escribir. */
export default function Numero({ titulo, valor, min, max, onCambiar }: { titulo: string; valor: number; min: number; max: number; onCambiar: (n: number) => void }) {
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
        className="w-full rounded-xl border border-borde bg-papel px-3 py-2.5 outline-none focus:border-vino"
      />
    </label>
  );
}
