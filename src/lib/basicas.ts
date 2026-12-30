// Prendas básicas que se transforman: se eligen cuello, mangas, largo y ancho, y de ahí salen el molde y la forma del 3D.
// No importa valores de `taller` (solo tipos), porque `taller` arma con esto su catálogo.
import type { Molde } from "./patrones2d";
import { cintura, medidasTalle, type Medidas } from "./medidas";
import type { Contexto, EleccionZona, Opciones, Pieza, Prenda } from "./taller";

/** Una decisión de forma: «Cuello», «Mangas»… con sus opciones. */
export interface GrupoForma {
  id: string;
  nombre: string;
  valores: { id: string; nombre: string }[];
  defecto: string;
  /** Se puede ajustar de a un centímetro */
  cm?: boolean;
  /** Cuándo tiene sentido mostrarlo */
  si?: (f: Record<string, string>) => boolean;
}

/** Medidas de la forma, en cm, para dibujarla sobre el maniquí. */
export interface FormaTaller {
  base: "remera" | "vestido" | "pantalon" | "pollera";
  largo: number;
  holgura: number;
  cuello: string;
  escoteN: number;
  escoteP: number;
  /** 0 = sin mangas */
  manga: number;
  campana: boolean;
  corte: string;
}

export const LIMITE_CM = 15;
const v = (lista: [string, string][]) => lista.map(([id, nombre]) => ({ id, nombre }));

const CUELLO: GrupoForma = { id: "cuello", nombre: "Cuello", defecto: "redondo", valores: v([["redondo", "Redondo"], ["v", "En V"], ["cuadrado", "Cuadrado"], ["bote", "Bote"], ["alto", "Alto"]]) };
const MANGA: GrupoForma = { id: "manga", nombre: "Mangas", defecto: "corta", cm: true, valores: v([["sin", "Sin mangas"], ["corta", "Corta"], ["codo", "Al codo"], ["tres_cuartos", "3/4"], ["larga", "Larga"]]) };
const FORMA_MANGA: GrupoForma = { id: "boca", nombre: "Forma de la manga", defecto: "recta", valores: v([["recta", "Recta"], ["campana", "Acampanada"]]), si: (f) => f.manga !== "sin" };
const ANCHO: GrupoForma = { id: "ancho", nombre: "Ancho", defecto: "normal", valores: v([["ajustado", "Ajustado"], ["normal", "Normal"], ["suelto", "Suelto"], ["amplio", "Bien amplio"]]) };

const FORMAS: Record<FormaTaller["base"], GrupoForma[]> = {
  remera: [CUELLO, MANGA, FORMA_MANGA, { id: "largo", nombre: "Largo de la prenda", defecto: "cadera", cm: true, valores: v([["corto", "Top corto"], ["cadera", "A la cadera"], ["tunica", "Túnica"]]) }, ANCHO],
  vestido: [
    CUELLO,
    MANGA,
    FORMA_MANGA,
    { id: "largo", nombre: "Largo de la prenda", defecto: "rodilla", cm: true, valores: v([["corto", "Corto"], ["rodilla", "A la rodilla"], ["midi", "Midi"], ["largo", "Largo"]]) },
    { id: "corte", nombre: "Falda", defecto: "evase", valores: v([["recta", "Recta"], ["evase", "Evasé"], ["campana", "Con vuelo"]]) },
    ANCHO,
  ],
  pantalon: [
    { id: "largo", nombre: "Largo de la prenda", defecto: "largo", cm: true, valores: v([["short", "Short"], ["bermuda", "Bermuda"], ["capri", "Capri"], ["largo", "Largo"]]) },
    { id: "corte", nombre: "Pierna", defecto: "recto", valores: v([["ajustado", "Ajustada"], ["recto", "Recta"], ["ancho", "Ancha"], ["palazzo", "Palazzo"], ["oxford", "Oxford"]]) },
    { id: "tiro", nombre: "Tiro", defecto: "alto", valores: v([["alto", "Alto"], ["medio", "Medio"]]) },
  ],
  pollera: [
    { id: "largo", nombre: "Largo de la prenda", defecto: "rodilla", cm: true, valores: v([["mini", "Mini"], ["rodilla", "A la rodilla"], ["midi", "Midi"], ["largo", "Larga"]]) },
    { id: "corte", nombre: "Vuelo", defecto: "evase", valores: v([["recta", "Recta"], ["evase", "Evasé"], ["campana", "Con vuelo"]]) },
  ],
};

export const formaInicial = (grupos: GrupoForma[]) => Object.fromEntries(grupos.map((g) => [g.id, g.defecto]));

const r = Math.round;
const r5 = (n: number) => Math.round(n * 2) / 2;
const f2 = (n: number) => Math.round(n * 100) / 100;

const HOLGURA: Record<string, number> = { ajustado: 2, normal: 8, suelto: 16, amplio: 28 };
/** Medio ancho y profundidad del escote (cm) para un talle 42 */
const ESCOTE: Record<string, [number, number]> = { redondo: [9, 9], v: [8.5, 17], cuadrado: [9, 12], bote: [13, 3.5], alto: [8, 6] };
/** De la axila al borde de la manga (cm) */
const LARGO_MANGA: Record<string, (m: Medidas) => number> = { sin: () => 0, corta: () => 13, codo: () => 24, tres_cuartos: (m) => r(m.manga * 0.75), larga: (m) => m.manga };
/** Del hombro a la cintura (cm) */
const talleEspalda = (m: Medidas) => r(41 + (m.busto - 88) * 0.06);
const ALTO_BORDE = 4;
const ALTO_PRETINA = 4;

function leer(base: FormaTaller["base"], o: Opciones) {
  const f = { ...formaInicial(FORMAS[base]), ...o.forma };
  const cm = (id: string) => Math.max(-LIMITE_CM, Math.min(LIMITE_CM, o.cm?.[id] ?? 0));
  return { f, cm };
}

/** Medidas de remera y vestido. */
function superior(base: "remera" | "vestido", o: Opciones) {
  const m = medidasTalle(o.talle);
  const { f, cm } = leer(base, o);
  const holgura = HOLGURA[f.ancho];
  const panel = r((Math.max(m.busto, m.cadera) + holgura) / 2);
  const hombros = Math.min(panel - 6, r(35 + (m.busto - 88) * 0.22 + (holgura - 2) * 0.35));
  const [n0, prof] = ESCOTE[f.cuello];
  const n = Math.min(r5(n0 + (m.busto - 88) * 0.03), hombros / 2 - 3);
  const sisa = r5(m.sisa + 2 + holgura * 0.1);
  const manga = f.manga === "sin" ? 0 : Math.max(6, LARGO_MANGA[f.manga](m) + cm("manga"));
  const talleCm = talleEspalda(m);
  const largos: Record<string, number> = base === "remera" ? { corto: talleCm + 1, cadera: m.total, tunica: m.total + 14 } : { corto: 84, rodilla: 97, midi: 116, largo: 137 };
  // nunca más corto que unos centímetros por debajo de la axila
  const largo = Math.max(largos[f.largo] + cm("largo"), Math.ceil(sisa) + 10);
  const brazo = r(m.busto * 0.34 + holgura / 2);
  const copa = r(m.sisa * (holgura > 20 ? 0.42 : 0.6));
  const campana = f.boca === "campana";
  const boca = campana ? r(brazo * (1 + (0.45 * manga) / m.manga)) : r(brazo + (m.puno + 7 - brazo) * Math.min(1, manga / m.manga));
  return { m, f, holgura, panel, hombros, baja: (panel - hombros) / 2, n, prof, sisa, manga, largo, brazo, copa, campana, boca, talleCm };
}
type Superior = ReturnType<typeof superior>;

/** Contorno del escote terminado (cm): espalda más delantero. */
function contornoEscote(s: Superior) {
  const atras = 2 * s.n + 2;
  if (s.f.cuello === "v") return r(atras + 2 * Math.hypot(s.n, s.prof));
  if (s.f.cuello === "cuadrado") return r(atras + 2 * s.n + 2 * s.prof);
  if (s.f.cuello === "bote") return r(atras + 2 * s.n + 3);
  return r(atras + Math.PI * Math.sqrt((s.n ** 2 + s.prof ** 2) / 2));
}

function moldeTorso(s: Superior, h: number, espalda: boolean): Molde {
  const w = s.panel;
  const b = s.baja;
  const c = w / 2;
  const n = s.n;
  const p = espalda ? 2.5 : s.prof;
  const curva = `C${f2(c - n)} ${f2(p * 0.75)} ${f2(c - n * 0.55)} ${f2(p)} ${f2(c)} ${f2(p)} C${f2(c + n * 0.55)} ${f2(p)} ${f2(c + n)} ${f2(p * 0.75)} ${f2(c + n)} 0`;
  const escote = espalda ? curva : s.f.cuello === "v" ? `L${f2(c)} ${f2(p)} L${f2(c + n)} 0` : s.f.cuello === "cuadrado" ? `V${f2(p)} H${f2(c + n)} V0` : curva;
  const y = 3; // caída del hombro
  const a = s.sisa;
  return {
    forma: "torso",
    enV: !espalda && s.f.cuello === "v",
    w,
    h,
    simetrica: true,
    d: `M${f2(b)} ${y} L${f2(c - n)} 0 ${escote} L${f2(w - b)} ${y} C${f2(w - b)} ${f2(y + (a - y) * 0.55)} ${f2(w - b * 0.75)} ${f2(a)} ${f2(w)} ${f2(a)} V${f2(h)} H0 V${f2(a)} C${f2(b * 0.75)} ${f2(a)} ${f2(b)} ${f2(y + (a - y) * 0.55)} ${f2(b)} ${y} Z`,
    guias: [`M0 ${f2(a)} H${f2(w)}`],
    medidas: { hombros: s.hombros, sisa: a, baja: b, escoteAncho: n * 2, escoteProf: p },
  };
}

function moldeManga(w: number, h: number, copa: number, boca: number): Molde {
  const W = Math.max(w, boca);
  const x = (W - w) / 2;
  const a = (W - boca) / 2;
  return {
    forma: "manga",
    w: W,
    h,
    simetrica: true,
    d: `M${f2(x)} ${copa} C${f2(x + w * 0.16)} ${f2(copa * 0.9)} ${f2(x + w * 0.24)} 0 ${f2(W / 2)} 0 C${f2(x + w * 0.76)} 0 ${f2(x + w * 0.84)} ${f2(copa * 0.9)} ${f2(x + w)} ${copa} L${f2(W - a)} ${f2(h)} H${f2(a)} Z`,
    guias: [`M${f2(x)} ${copa} H${f2(x + w)}`],
    medidas: { copa, boca },
  };
}

const piezasTorso = (s: Superior, h: number): Pieza[] => [
  { nombre: "Delantero", ancho: s.panel, alto: h, cantidad: 1, molde: moldeTorso(s, h, false) },
  { nombre: "Espalda", ancho: s.panel, alto: h, cantidad: 1, molde: moldeTorso(s, h, true) },
];
function piezasManga(s: Superior): Pieza[] {
  if (!s.manga) return [];
  const alto = s.manga + s.copa - ALTO_BORDE;
  return [{ nombre: "Manga", ancho: s.brazo, fin: s.boca, alto, cantidad: 2, molde: moldeManga(s.brazo, alto, s.copa, s.boca) }];
}
const piezaCuello = (s: Superior): Pieza[] => [
  s.f.cuello === "alto"
    ? { nombre: "Cuello", ancho: contornoEscote(s), alto: 14, cantidad: 1, nota: "se dobla al medio: queda de 7 cm" }
    : { nombre: "Ribete de escote", ancho: contornoEscote(s), alto: 2.5, cantidad: 1 },
];
const bordeMangas = (s: Superior): Pieza[] => (s.manga ? [{ nombre: "Borde de manga", ancho: s.boca, alto: ALTO_BORDE, cantidad: 2 }] : []);

/** Paños de falda: arriba y abajo miden medio contorno; el lateral, `alto`. */
function piezaFalda(nombre: string, arriba: number, corte: string, alto: number): Pieza {
  const abre: Record<string, number> = { recta: 0, evase: 0.35, campana: 0.95 };
  return { nombre, ancho: r(arriba + alto * abre[corte]), fin: r(arriba), alto, cantidad: 2, nota: "delantera y trasera" };
}

// ───────────── Pantalón ─────────────
const ENTREPIERNA: Record<string, number> = { short: 9, bermuda: 27, capri: 52, largo: 76 };
const HOLGURA_CADERA: Record<string, number> = { ajustado: 2, recto: 6, ancho: 12, palazzo: 10, oxford: 4 };
/** Contorno del ruedo de una pierna larga en talle 42 (cm) */
const RUEDO_PIERNA: Record<string, number> = { ajustado: 32, recto: 42, ancho: 58, palazzo: 86, oxford: 62 };

function pantalon(o: Opciones) {
  const m = medidasTalle(o.talle);
  const { f, cm } = leer("pantalon", o);
  const cadera = m.cadera + HOLGURA_CADERA[f.corte];
  const cuarto = cadera / 4;
  const adelante = { cad: cuarto - 0.5, tiro: cadera / 20 };
  const atras = { cad: cuarto + 0.5, tiro: cadera / 10 };
  const muslo = adelante.cad + adelante.tiro + atras.cad + atras.tiro;
  const largo = Math.max(5, ENTREPIERNA[f.largo] + cm("largo"));
  const extra = (m.cadera - 90) * 0.18;
  // ancho del ruedo según hasta dónde llega la pierna
  const a = (y: number) => {
    const rodilla = Math.min(muslo, 40 + extra);
    if (f.corte === "oxford") return y < 45 ? muslo + ((rodilla - muslo) * y) / 45 : rodilla + ((RUEDO_PIERNA.oxford + extra - rodilla) * (y - 45)) / 31;
    return muslo + ((RUEDO_PIERNA[f.corte] + extra - muslo) * y) / 76;
  };
  const altoTiro = r5(m.cadera / 4 + 4 - (f.tiro === "medio" ? 5 : 0) - ALTO_PRETINA);
  return { m, f, adelante, atras, largo, contorno: a, altoTiro, cadera };
}
type Pantalon = ReturnType<typeof pantalon>;

function piezaPierna(q: Pantalon, espalda: boolean): Pieza {
  const { cad, tiro } = espalda ? q.atras : q.adelante;
  const W = cad + tiro;
  const lp = Math.max(3, q.largo - ALTO_BORDE);
  const dif = espalda ? 1 : -1;
  const ancho = (y: number) => q.contorno(y) / 2 + dif;
  const boca = ancho(lp);
  const sube = espalda ? 2.5 : 0; // la cintura de atrás sube al centro
  const ct = q.altoTiro + sube;
  const cx = W / 2;
  const izq = Math.min(0, cx - boca / 2);
  const x = (n: number) => f2(n - izq);
  const total = Math.max(W, cx + boca / 2) - izq;
  const h = ct + lp;
  const rodilla = q.f.corte === "oxford" && lp > 45 ? { y: 45, w: ancho(45) } : null;
  const lado = (s: 1 | -1) => (rodilla ? `${f2(x(cx + (s * rodilla.w) / 2))} ${f2(ct + rodilla.y)}` : "");
  const inclina = espalda ? 2.5 : 0.5;
  return {
    nombre: espalda ? "Trasero" : "Delantero",
    ancho: r5(W),
    fin: r5(boca),
    alto: r5(h),
    cantidad: 2,
    nota: espalda ? "la cintura sube hacia el centro de la espalda" : undefined,
    molde: {
      forma: "pierna",
      w: total,
      h,
      simetrica: false,
      d: `M${x(0.5)} ${f2(sube)} L${x(cad - inclina)} 0 L${x(cad)} ${f2(ct * 0.62)} C${x(cad)} ${f2(ct * 0.88)} ${x(cad + tiro * 0.35)} ${f2(ct * 0.98)} ${x(W)} ${f2(ct)} ${rodilla ? `L${lado(1)} ` : ""}L${x(cx + boca / 2)} ${f2(h)} H${x(cx - boca / 2)} ${rodilla ? `L${lado(-1)} ` : ""}L${x(0)} ${f2(ct)} L${x(0)} ${f2(ct * 0.62)} Z`,
      guias: [`M${x(0)} ${f2(ct)} H${x(W)}`, `M${x(cx)} ${f2(ct * 0.3)} V${f2(h)}`],
      medidas: { boca: r5(boca), tiro: r5(ct), entrepierna: r5(lp), baja: r5(tiro), caderaPieza: r5(cad) },
    },
  };
}

// ───────────── Catálogo ─────────────
const CUERPO = ["texturas", "calados", "variaciones_lazada", "relieve"];
const BORDES = ["bordes", "calados"];
const DELICADO = ["calados", "racimos", "flores", "motivos_cuadrados", "granny"];
const ELASTICO = ["relieve", "variaciones_lazada", "texturas"];
const CRUDO = "#f3ece1";
const e = (material: string, color: string): EleccionZona => ({ material, color });

const zonasArriba = (base: "remera" | "vestido") => ({
  mangas: { id: "mangas", nombre: "Mangas", sugeridas: DELICADO, piezas: (c: Contexto) => piezasManga(superior(base, c.o)) },
  cuello: { id: "cuello", nombre: "Cuello", sugeridas: BORDES, piezas: (c: Contexto) => piezaCuello(superior(base, c.o)) },
});

const PASO_MUESTRA = "Tejé una muestra de cada punto y medila: si no coincide, cambiala en el patrón antes de empezar.";
const PASO_FINAL = "Escondé las hebras y planchá la tela al vapor, sin aplastar el crochet.";
function armadoArriba(base: "remera" | "vestido", o: Opciones) {
  const s = superior(base, o);
  return [
    PASO_MUESTRA,
    "Cortá las piezas de tela con 1 cm de costura y tejé las de crochet; bloqueá cada una a su medida.",
    "Uní los hombros del delantero y la espalda.",
    ...(s.f.cuello === "alto" || contornoEscote(s) < 58 ? ["Probá que pase la cabeza. Si la tela no estira, dejá una abertura de 12 cm en el centro de la espalda y cerrala con un botón."] : []),
    s.f.cuello === "alto" ? "Uní el cuello en redondo, doblalo al medio y cosé los dos bordes al escote." : "Cosé el ribete alrededor del escote, o tejelo directamente sobre el borde.",
    ...(s.manga ? ["Cosé las mangas a la sisa, haciendo coincidir el centro de la copa con la costura del hombro.", "Cerrá el costado y la manga en una sola costura, de abajo hacia arriba."] : ["Cerrá los costados y terminá las sisas con una vuelta de punto bajo o un dobladillo angosto."]),
    ...(base === "vestido" ? ["Cerrá los costados de la falda y unila al cuerpo por la cintura, haciendo coincidir las costuras."] : []),
    s.manga ? "Agregá el ruedo y el borde de las mangas." : "Agregá el ruedo.",
    PASO_FINAL,
  ];
}

const comun = { icono: "", opciones: ["talle"] as Prenda["opciones"], largoBase: () => 60, armado: [] as string[] };

export const BASICAS: Prenda[] = [
  {
    ...comun,
    id: "basica_remera",
    nombre: "Remera",
    grupo: "cuerpo",
    descripcion: "Cambiale el cuello, las mangas, el largo y el ancho.",
    formas: FORMAS.remera,
    zonas: [
      { id: "cuerpo", nombre: "Cuerpo", sugeridas: CUERPO, piezas: (c) => { const s = superior("remera", c.o); return piezasTorso(s, s.largo - ALTO_BORDE); } },
      zonasArriba("remera").mangas,
      zonasArriba("remera").cuello,
      { id: "ruedo", nombre: "Bordes", sugeridas: BORDES, piezas: (c) => { const s = superior("remera", c.o); return [{ nombre: "Ruedo", ancho: s.panel * 2, alto: ALTO_BORDE, cantidad: 1 }, ...bordeMangas(s)]; } },
    ],
    armadoPara: (o) => armadoArriba("remera", o),
    inicial: { cuerpo: e("algodon", "#f6d5dc"), mangas: e("algodon", "#f6d5dc"), cuello: e("shell_stitch", CRUDO), ruedo: e("shell_stitch", CRUDO) },
  },
  {
    ...comun,
    id: "basica_pantalon",
    nombre: "Pantalón",
    grupo: "abajo",
    descripcion: "Hacelo short, largo, ancho, palazzo u oxford.",
    formas: FORMAS.pantalon,
    zonas: [
      { id: "piernas", nombre: "Piernas", sugeridas: CUERPO, piezas: (c) => { const q = pantalon(c.o); return [piezaPierna(q, false), piezaPierna(q, true)]; } },
      {
        id: "pretina",
        nombre: "Pretina",
        sugeridas: ELASTICO,
        piezas: (c) => {
          const q = pantalon(c.o);
          return [{ nombre: "Pretina", ancho: r(q.cadera - 7), alto: ALTO_PRETINA, cantidad: 1, nota: `lleva un elástico de ${cintura(q.m) - 2} cm por dentro; si es de tela, cortala del doble de alto y doblala` }];
        },
      },
      { id: "ruedo", nombre: "Ruedo", sugeridas: BORDES, piezas: (c) => { const q = pantalon(c.o); return [{ nombre: "Ruedo", ancho: r(q.contorno(Math.max(3, q.largo - ALTO_BORDE))), alto: ALTO_BORDE, cantidad: 2, nota: "uno en cada pierna" }]; } },
    ],
    armadoPara: () => [
      PASO_MUESTRA,
      "Cortá o tejé dos delanteros y dos traseros, cada par en espejo.",
      "Uní un delantero con un trasero por el costado de afuera y por la entrepierna. Repetí con la otra pierna.",
      "Poné una pierna adentro de la otra, derecho con derecho, y cosé el tiro de adelante hacia atrás. Reforzalo con dos costuras.",
      "Probátelo y marcá el largo antes de seguir.",
      "Cosé la pretina a la cintura, pasá el elástico por dentro y cerrala.",
      "Agregá el ruedo en cada pierna.",
      PASO_FINAL,
    ],
    inicial: { piernas: e("lino", "#b9cbb1"), pretina: e("lino", "#b9cbb1"), ruedo: e("shell_stitch", CRUDO) },
  },
  {
    ...comun,
    id: "basica_pollera",
    nombre: "Pollera",
    grupo: "abajo",
    descripcion: "De mini a larga, recta o con vuelo.",
    formas: FORMAS.pollera,
    zonas: [
      { id: "falda", nombre: "Falda", sugeridas: CUERPO, piezas: (c) => { const q = pollera(c.o); return [piezaFalda("Falda", q.arriba, q.f.corte, q.largo - ALTO_PRETINA - ALTO_BORDE)]; } },
      {
        id: "pretina",
        nombre: "Pretina",
        sugeridas: ELASTICO,
        piezas: (c) => {
          const q = pollera(c.o);
          return [{ nombre: "Pretina", ancho: q.arriba * 2, alto: ALTO_PRETINA, cantidad: 1, nota: `lleva un elástico de ${cintura(q.m) - 2} cm por dentro; si es de tela, cortala del doble de alto y doblala` }];
        },
      },
      { id: "ruedo", nombre: "Ruedo", sugeridas: BORDES, piezas: (c) => { const q = pollera(c.o); return [{ nombre: "Ruedo", ancho: piezaFalda("Falda", q.arriba, q.f.corte, q.largo - ALTO_PRETINA - ALTO_BORDE).ancho * 2, alto: ALTO_BORDE, cantidad: 1 }]; } },
    ],
    armadoPara: () => [
      PASO_MUESTRA,
      "Cortá o tejé los dos paños y bloqueá los que sean de crochet.",
      "Uní los dos costados.",
      "Cosé la pretina a la cintura, pasá el elástico por dentro y cerrala.",
      "Probátela y dejala colgada un día: el borde puede ceder y conviene emparejarlo antes del ruedo.",
      "Agregá el ruedo.",
      PASO_FINAL,
    ],
    inicial: { falda: e("lino", "#d9cdf0"), pretina: e("lino", "#d9cdf0"), ruedo: e("shell_stitch", CRUDO) },
  },
  {
    ...comun,
    id: "basica_vestido",
    nombre: "Vestido",
    grupo: "cuerpo",
    descripcion: "Combiná el cuello, las mangas y la falda.",
    formas: FORMAS.vestido,
    zonas: [
      { id: "cuerpo", nombre: "Cuerpo", sugeridas: DELICADO, piezas: (c) => { const s = superior("vestido", c.o); return piezasTorso(s, s.talleCm); } },
      { id: "falda", nombre: "Falda", sugeridas: CUERPO, piezas: (c) => { const s = superior("vestido", c.o); return [piezaFalda("Falda", s.panel, s.f.corte, s.largo - s.talleCm - ALTO_BORDE)]; } },
      zonasArriba("vestido").mangas,
      zonasArriba("vestido").cuello,
      {
        id: "ruedo",
        nombre: "Bordes",
        sugeridas: BORDES,
        piezas: (c) => {
          const s = superior("vestido", c.o);
          return [{ nombre: "Ruedo", ancho: piezaFalda("Falda", s.panel, s.f.corte, s.largo - s.talleCm - ALTO_BORDE).ancho * 2, alto: ALTO_BORDE, cantidad: 1 }, ...bordeMangas(s)];
        },
      },
    ],
    armadoPara: (o) => armadoArriba("vestido", o),
    inicial: { cuerpo: e("filet_mesh", CRUDO), falda: e("gasa", "#f9d9c4"), mangas: e("gasa", "#f9d9c4"), cuello: e("shell_stitch", CRUDO), ruedo: e("shell_stitch", CRUDO) },
  },
];

function pollera(o: Opciones) {
  const m = medidasTalle(o.talle);
  const { f, cm } = leer("pollera", o);
  const largos: Record<string, number> = { mini: 38, rodilla: 58, midi: 76, largo: 98 };
  // con elástico: la cintura tiene que pasar por la cadera
  return { m, f, largo: largos[f.largo] + cm("largo"), arriba: r((m.cadera + 4) / 2) };
}

/** La forma en centímetros para el maniquí, que tiene el cuerpo de un talle 42. */
export function formaTaller(p: Prenda, o: Opciones): FormaTaller | undefined {
  if (!p.formas) return undefined;
  const base = p.id.replace("basica_", "") as FormaTaller["base"];
  const o42 = { ...o, talle: 42 };
  const vacia = { base, holgura: 0, cuello: "", escoteN: 0, escoteP: 0, manga: 0, campana: false };
  if (base === "remera" || base === "vestido") {
    const s = superior(base, o42);
    return { base, largo: s.largo, holgura: s.holgura, cuello: s.f.cuello, escoteN: s.n, escoteP: s.prof, manga: s.manga ? s.manga + s.copa : 0, campana: s.campana, corte: s.f.corte ?? "" };
  }
  if (base === "pantalon") {
    const q = pantalon(o42);
    return { ...vacia, largo: q.largo, corte: q.f.corte, cuello: q.f.tiro };
  }
  const q = pollera(o42);
  return { ...vacia, largo: q.largo, corte: q.f.corte };
}
