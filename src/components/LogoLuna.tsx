/** Luna creciente en dorado antiguo. En fondos oscuros, pasar `claro`. */
export default function LogoLuna({ size = 36, claro = false }: { size?: number; claro?: boolean }) {
  const linea = claro ? "#e6cf9f" : "#a67c3d";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path d="M30 6a18 18 0 1 0 12 30A15 15 0 1 1 30 6Z" fill={claro ? "none" : "#f4e8d0"} stroke={linea} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M36 8.5c.5 3.6 1.9 5 5.5 5.5-3.6.5-5 1.9-5.5 5.5-.5-3.6-1.9-5-5.5-5.5 3.6-.5 5-1.9 5.5-5.5Z" fill={claro ? "#e6cf9f" : "#8f3f52"} />
      <circle cx="42.5" cy="24" r="1.1" fill={linea} />
    </svg>
  );
}
