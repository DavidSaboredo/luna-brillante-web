import { jsPDF } from "jspdf";
import { svg2pdf } from "svg2pdf.js";
import { MULISH, MULISH_FUERTE, PLAYFAIR } from "./fuentes-pdf";

// Arma un PDF de verdad (texto y líneas, no una foto) a partir de lo que se dibuja para imprimir.
// Todo en mm, hoja A4.
const ANCHO = 210;
const ALTO = 297;
const MARGEN = 12;
const MARGEN_MOLDE = 10;
const UTIL_W = ANCHO - MARGEN * 2;
const UTIL_H = ALTO - MARGEN * 2 - 6; // deja lugar para el pie
const PT = 72 / 25.4;

type Rgba = [number, number, number, number];
type Letra = "Mulish" | "Playfair";

const lienzo = () => document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;

/** Cualquier color de CSS (también oklab o con transparencia) en rojo, verde, azul y opacidad. */
function lectorDeColor() {
  const c = lienzo();
  c.canvas.width = c.canvas.height = 1;
  const vistos = new Map<string, Rgba>();
  return (css: string) => {
    let v = vistos.get(css);
    if (!v) {
      c.clearRect(0, 0, 1, 1);
      c.fillStyle = css;
      c.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
      vistos.set(css, (v = [r, g, b, a / 255]));
    }
    return v;
  };
}

/** La opacidad se resuelve sobre blanco: alcanza para los bordes suaves. */
const sobreBlanco = ([r, g, b, a]: Rgba): [number, number, number] => [r, g, b].map((v) => Math.round(v * a + 255 * (1 - a))) as [number, number, number];

/** Dónde cortar cada hoja sin partir una pieza ni dejar un título solo al final. */
function cortes(raiz: HTMLElement, alto: number, y0: number) {
  const caja = (e: Element) => {
    const r = e.getBoundingClientRect();
    return [r.top - y0, r.bottom - y0] as [number, number];
  };
  const enteros = [...raiz.querySelectorAll(".no-cortar, header, li, p, dl")].map(caja);
  for (const h of raiz.querySelectorAll("h2")) {
    const sigue = h.closest("section")?.querySelector("li");
    if (sigue) enteros.push([caja(h)[0], caja(sigue)[1]]);
  }
  const total = caja(raiz)[1];
  const l = [0];
  while (total - l[l.length - 1] > alto) {
    const s = l[l.length - 1];
    let b = s + alto;
    for (let cambio = true; cambio; ) {
      cambio = false;
      for (const [a, z] of enteros) {
        if (a > s + 1 && a < b - 0.5 && z > b + 0.5) {
          b = a;
          cambio = true;
        }
      }
    }
    l.push(b);
  }
  return l;
}

function nuevoDoc(titulo: string) {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  for (const [archivo, datos, familia, estilo] of [
    ["mulish.ttf", MULISH, "Mulish", "normal"],
    ["mulish-fuerte.ttf", MULISH_FUERTE, "Mulish", "bold"],
    ["playfair.ttf", PLAYFAIR, "Playfair", "normal"],
  ]) {
    doc.addFileToVFS(archivo, datos);
    doc.addFont(archivo, familia, estilo);
  }
  doc.setProperties({ title: titulo, creator: "Luna Brillante" });
  doc.viewerPreferences({ PrintScaling: "None" }); // que el lector no achique los moldes
  return doc;
}

/** El PDF no respeta la escala de los fondos repetidos: la cuadrícula de 5 cm se dibuja línea por línea. */
function cuadricula(svg: SVGSVGElement) {
  const patron = svg.querySelector("pattern");
  const pieza = patron && svg.querySelector(`[fill="url(#${patron.id})"]`);
  if (!patron || !pieza) return;
  const nuevo = (n: string, a: Record<string, string>) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", n);
    for (const k in a) e.setAttribute(k, a[k]);
    return e;
  };
  const { x, y, width, height } = svg.viewBox.baseVal;
  let lineas = "";
  for (let i = 5; i < x + width; i += 5) lineas += `M${i} ${y}V${y + height}`;
  for (let i = 5; i < y + height; i += 5) lineas += `M${x} ${i}H${x + width}`;
  const recorte = nuevo("clipPath", { id: `${patron.id}-recorte` });
  recorte.append(nuevo("path", { d: pieza.getAttribute("d")! }));
  const trama = nuevo("g", { "clip-path": `url(#${patron.id}-recorte)` });
  const trazo = patron.querySelector("path")!;
  trama.append(nuevo("path", { d: lineas, fill: "none", stroke: trazo.getAttribute("stroke")!, "stroke-opacity": trazo.getAttribute("stroke-opacity")!, "stroke-width": trazo.getAttribute("stroke-width")! }));
  pieza.before(trama);
  pieza.setAttribute("fill", "none");
  patron.replaceWith(recorte);
}

async function dibujarSvg(doc: jsPDF, svg: SVGSVGElement, x: number, y: number, width: number, height: number) {
  const copia = svg.cloneNode(true) as SVGSVGElement;
  copia.removeAttribute("class");
  copia.removeAttribute("style");
  copia.setAttribute("font-family", "Mulish");
  copia.setAttribute("font-weight", "normal");
  // los textos centrados se ubican con el ancho verdadero de la letra
  doc.setFont("Mulish", "normal");
  for (const e of copia.querySelectorAll('text[text-anchor="middle"]')) {
    const ancho = doc.getStringUnitWidth(e.textContent!) * Number(e.getAttribute("font-size") ?? e.parentElement!.getAttribute("font-size"));
    e.setAttribute("x", String(Number(e.getAttribute("x")) - ancho / 2));
    e.setAttribute("text-anchor", "start");
  }
  cuadricula(copia);
  copia.setAttribute("width", String(width));
  copia.setAttribute("height", String(height));
  await svg2pdf(copia, doc, { x, y, width, height });
}

/** Una foto recortada como se ve en pantalla, con las puntas redondeadas. */
function fotoRecortada(img: HTMLImageElement, ancho: number, alto: number, radio: number) {
  const k = 3;
  const c = lienzo();
  c.canvas.width = Math.round(ancho * k);
  c.canvas.height = Math.round(alto * k);
  const { width: W, height: H } = c.canvas;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, W, H);
  c.beginPath();
  c.roundRect(0, 0, W, H, radio * k);
  c.clip();
  const e = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const [w, h] = [img.naturalWidth * e, img.naturalHeight * e];
  c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  return c.canvas.toDataURL("image/jpeg", 0.88);
}

async function dibujarPatron(doc: jsPDF, raiz: HTMLElement, pie: string) {
  const base = raiz.getBoundingClientRect();
  const k = UTIL_W / base.width; // mm por px
  const altoHoja = UTIL_H / k;
  const inicios = cortes(raiz, altoHoja, base.top);
  const color = lectorDeColor();
  const medir = lienzo();
  const X = (x: number) => MARGEN + (x - base.left) * k;
  const hojaDe = (y: number) => {
    let i = inicios.length - 1;
    while (i > 0 && y < inicios[i]) i--;
    return i;
  };
  inicios.slice(1).forEach(() => doc.addPage());
  const Y = (y: number, i: number) => MARGEN + (y - base.top - inicios[i]) * k;

  const ponerTexto = (s: string, x: number, arriba: number, ancho: number | null, cs: CSSStyleDeclaration) => {
    const px = parseFloat(cs.fontSize);
    const letra: Letra = /playfair/i.test(cs.fontFamily) ? "Playfair" : "Mulish";
    medir.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const i = hojaDe(arriba - base.top + px / 2);
    doc.setPage(i + 1);
    doc.setFont(letra, letra === "Mulish" && Number(cs.fontWeight) >= 600 ? "bold" : "normal");
    doc.setFontSize(px * k * PT);
    doc.setTextColor(...sobreBlanco(color(cs.color)));
    // se ajusta apenas para que cada renglón ocupe lo mismo que en pantalla
    const propio = doc.getTextWidth(s);
    const escala = ancho && propio ? Math.min(1.08, Math.max(0.9, (ancho * k) / propio)) : 1;
    doc.text(s, X(x), Y(arriba + medir.measureText("x").fontBoundingBoxAscent, i), { horizontalScale: escala });
  };

  const caja = (e: HTMLElement, cs: CSSStyleDeclaration) => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const fondo = color(cs.backgroundColor);
    const lados = (["Top", "Right", "Bottom", "Left"] as const).map((l) => (cs[`border${l}Style`] === "none" ? 0 : parseFloat(cs[`border${l}Width`])));
    if (!fondo[3] && !lados.some(Boolean)) return;
    const radio = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2) * k;
    const desde = hojaDe(r.top - base.top + 0.5);
    const hasta = hojaDe(r.bottom - base.top - 0.5);
    for (let i = desde; i <= hasta; i++) {
      doc.setPage(i + 1);
      doc.saveGraphicsState();
      const fin = i + 1 < inicios.length ? (inicios[i + 1] - inicios[i]) * k : UTIL_H;
      doc.rect(0, MARGEN - 0.2, ANCHO, fin + 0.4, null).clip().discardPath();
      const [x, y, w, h] = [X(r.left), Y(r.top, i), r.width * k, r.height * k];
      if (fondo[3]) {
        doc.setFillColor(...sobreBlanco(fondo));
        doc.roundedRect(x, y, w, h, radio, radio, "F");
      }
      if (lados.every(Boolean)) {
        const g = lados[0] * k;
        doc.setDrawColor(...sobreBlanco(color(cs.borderTopColor)));
        doc.setLineWidth(g);
        doc.roundedRect(x + g / 2, y + g / 2, w - g, h - g, radio, radio, "S");
      } else {
        const linea = (g: number, c: string, yy: number) => {
          if (!g) return;
          doc.setDrawColor(...sobreBlanco(color(c)));
          doc.setLineWidth(g * k);
          doc.line(x, yy, x + w, yy);
        };
        linea(lados[0], cs.borderTopColor, y);
        linea(lados[2], cs.borderBottomColor, y + h);
      }
      doc.restoreGraphicsState();
    }
  };

  const recorrer = async (nodo: Node): Promise<void> => {
    if (nodo instanceof Text) {
      const cs = getComputedStyle(nodo.parentElement!);
      const rango = document.createRange();
      let s = "";
      let x = 0;
      let fin = 0;
      let arriba = 0;
      const cerrar = () => {
        if (s.trim()) ponerTexto(s.trimEnd(), x, arriba, fin - x, cs);
        s = "";
      };
      for (const m of nodo.data.matchAll(/\S+/g)) {
        rango.setStart(nodo, m.index);
        rango.setEnd(nodo, m.index + m[0].length);
        const r = rango.getClientRects()[0];
        if (!r?.width) continue;
        if (s && Math.abs(r.top - arriba) > 2) cerrar();
        if (!s) [x, arriba] = [r.left, r.top];
        s += (s ? " " : "") + m[0];
        fin = r.right;
      }
      cerrar();
      return;
    }
    if (nodo instanceof SVGSVGElement) {
      const r = nodo.getBoundingClientRect();
      if (!r.width) return;
      const i = hojaDe(r.top - base.top + r.height / 2);
      doc.setPage(i + 1);
      // el dibujo va centrado en su lugar, sin deformarse
      const v = nodo.viewBox.baseVal;
      const e = Math.min(r.width / v.width, r.height / v.height);
      const [w, h] = [v.width * e, v.height * e];
      await dibujarSvg(doc, nodo, X(r.left + (r.width - w) / 2), Y(r.top + (r.height - h) / 2, i), w * k, h * k);
      return;
    }
    if (!(nodo instanceof HTMLElement)) return;
    const cs = getComputedStyle(nodo);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    const r = nodo.getBoundingClientRect();
    if (nodo instanceof HTMLImageElement) {
      if (!nodo.naturalWidth || !r.width) return;
      const i = hojaDe(r.top - base.top + r.height / 2);
      doc.setPage(i + 1);
      doc.addImage(fotoRecortada(nodo, r.width, r.height, parseFloat(cs.borderTopLeftRadius) || 0), "JPEG", X(r.left), Y(r.top, i), r.width * k, r.height * k);
      return;
    }
    caja(nodo, cs);
    if (cs.display === "list-item" && cs.listStyleType !== "none" && nodo.tagName === "LI") {
      const marca = cs.listStyleType === "decimal" ? `${[...nodo.parentElement!.children].indexOf(nodo) + 1}.` : "•";
      const linea = document.createRange();
      linea.selectNodeContents(nodo);
      ponerTexto(marca, r.left - parseFloat(cs.fontSize) * 1.15, linea.getClientRects()[0]?.top ?? r.top, null, cs);
    }
    for (const h of nodo.childNodes) await recorrer(h);
  };
  await recorrer(raiz);

  inicios.forEach((_, i) => {
    doc.setPage(i + 1);
    doc.setFont("Mulish", "normal");
    doc.setFontSize(8);
    doc.setTextColor(115, 92, 98);
    doc.text(`Luna Brillante · ${pie}`, MARGEN, ALTO - MARGEN + 2);
    doc.text(`${i + 1} / ${inicios.length}`, ANCHO - MARGEN, ALTO - MARGEN + 2, { align: "right" });
  });
}

/** `patron` es el patrón ya dibujado; `hojas`, cada hoja de molde en tamaño real (título y dibujo). */
export async function crearPdf({ titulo, patron, hojas }: { titulo: string; patron: HTMLElement | null; hojas: HTMLElement[] }) {
  const doc = nuevoDoc(titulo);
  if (patron) await dibujarPatron(doc, patron, titulo);
  for (const [i, hoja] of hojas.entries()) {
    if (patron || i) doc.addPage();
    doc.setPage(doc.getNumberOfPages());
    doc.setFont("Mulish", "normal");
    doc.setFontSize(10);
    doc.setTextColor(59, 39, 48);
    doc.text(hoja.querySelector("p")!.textContent!, MARGEN_MOLDE, MARGEN_MOLDE + 4);
    const svg = hoja.querySelector("svg")!;
    // la medida sale del propio dibujo: 1 unidad = 1 cm
    await dibujarSvg(doc, svg, MARGEN_MOLDE, MARGEN_MOLDE + 7, svg.viewBox.baseVal.width * 10, svg.viewBox.baseVal.height * 10);
  }
  return doc.output("blob");
}

/** Lo guarda en Descargas; en iPhone abre el menú para guardarlo en Archivos o mandarlo. */
export async function guardarPdf(blob: Blob, archivo: string): Promise<"descargado" | "compartido" | "cancelado"> {
  const iphone = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  if (iphone) {
    const files = [new File([blob], archivo, { type: "application/pdf" })];
    if (navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files });
        return "compartido";
      } catch (e) {
        if ((e as Error).name === "AbortError") return "cancelado";
      }
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = archivo;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return "descargado";
}
