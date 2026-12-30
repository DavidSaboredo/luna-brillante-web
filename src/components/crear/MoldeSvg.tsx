import type { Molde } from "@/lib/patrones2d";

/** Dibujo de un molde con sus dos medidas, sobre una cuadrícula de 5 cm. */
export default function MoldeSvg({ molde, color, id, titulo, numero }: { molde: Molde; color: string; id: string; titulo: string; numero: (n: number) => string }) {
  const { w, h } = molde;
  // las tiras larguísimas se muestran acortadas: la medida escrita es la que vale
  const largo = Math.max(w, h);
  const corto = Math.min(w, h);
  const cortar = molde.forma === "rect" && largo > corto * 5;
  const W = cortar && w > h ? corto * 5 : w;
  const H = cortar && h > w ? corto * 5 : h;
  const u = Math.max(W, H * 0.8) / 20; // tamaño de letra según la escala
  const d = cortar ? `M0 0 H${W} V${H} H0 Z` : molde.d;
  const x0 = -u * 0.6;
  const y0 = -u * 0.6;
  const vw = W + u * 4.4;
  const vh = H + u * 3;

  return (
    <svg viewBox={`${x0} ${y0} ${vw} ${vh}`} role="img" aria-label={`${titulo}: ${numero(w)} × ${numero(h)} cm`} className="mx-auto block max-h-72 w-full">
      <defs>
        <pattern id={`cuad-${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M5 0H0V5" fill="none" stroke="#3b2730" strokeOpacity="0.13" strokeWidth={u * 0.05} />
        </pattern>
      </defs>
      <path d={d} fill={color} />
      <path d={d} fill={`url(#cuad-${id})`} stroke="#3b2730" strokeWidth={u * 0.12} strokeLinejoin="round" />
      {molde.guias.map((g) => (
        <path key={g} d={g} fill="none" stroke="#8f3f52" strokeWidth={u * 0.08} strokeDasharray={`${u * 0.4} ${u * 0.3}`} />
      ))}
      {cortar && (
        // marca de «sigue»: dos cortes en zigzag
        <path
          d={w > h ? `M${W / 2 - u * 0.3} ${-u * 0.3} l${u * 0.4} ${H / 2 + u * 0.3} l${-u * 0.4} ${H / 2 + u * 0.3}` : `M${-u * 0.3} ${H / 2 - u * 0.3} l${W / 2 + u * 0.3} ${u * 0.4} l${W / 2 + u * 0.3} ${-u * 0.4}`}
          fill="none"
          stroke="#fffdfa"
          strokeWidth={u * 0.45}
        />
      )}
      <g stroke="#735c62" strokeWidth={u * 0.07} fill="none">
        <path d={`M0 ${H + u * 0.8} H${W} M0 ${H + u * 0.5} v${u * 0.6} M${W} ${H + u * 0.5} v${u * 0.6}`} />
        <path d={`M${W + u * 0.8} 0 V${H} M${W + u * 0.5} 0 h${u * 0.6} M${W + u * 0.5} ${H} h${u * 0.6}`} />
      </g>
      <g fill="#3b2730" fontSize={u * 1.05}>
        <text x={W / 2} y={H + u * 2} textAnchor="middle">
          {numero(w)} cm
        </text>
        <text x={W + u * 1.3} y={H / 2} dominantBaseline="middle" fontSize={u * 0.95}>
          {numero(h)}
        </text>
      </g>
    </svg>
  );
}
