# Luna Brillante Tejidos – App

App web (funciona en celular y computadora) con tres secciones:

| Sección | Qué hace | Archivos principales |
|---|---|---|
| **Puntos** | Biblioteca de puntos con buscador (por nombre y otros nombres), filtros por categoría y nivel, diagrama, paso a paso, puntos relacionados y calculadora de cadena base. | `src/app/puntos/`, `src/data/puntos.json`, `public/diagramas/` |
| **Crear prenda** | Un solo taller: maniquí 3D con prendas, telas, los puntos de la biblioteca (con sugerencias por zona), detalles de crochet (canesú, entredós, franjas), apliques, moldería, piezas a tejer con cadena base por talle, armado, guía y diseños guardados. El 3D es una página propia dentro de un marco; `taller-unido.ts` le pasa los datos de la app. Conservar los créditos CC-BY de sus modelos. | `src/app/crear/`, `src/lib/taller-unido.ts`, `src/lib/taller.ts`, `public/taller-indumentaria/` |
| **Luna IA** | Chat con IA (Claude) que genera patrones vuelta por vuelta y guía paso a paso. | `src/app/asistente/`, `src/app/api/asistente/route.ts` |

## Cómo abrirla en tu computadora

1. Instalar dependencias (solo la primera vez):
   ```
   npm install
   ```
2. Copiar `.env.example` como `.env.local` y pegar tu clave de IA de https://console.anthropic.com
3. Iniciar:
   ```
   npm run dev
   ```
4. Abrir http://localhost:3000

## Agregar más puntos

Los puntos están en `src/data/puntos.json` (dentro de `stitches`) y sus diagramas en `public/diagramas/`.
Para sumar un punto, agrega una entrada con el mismo formato que las existentes y su SVG con el nombre `<id>.svg`.

- `repeat` (múltiplo + extra) es lo que usa la calculadora de cadena base y Luna IA.
- `category` decide en qué zonas de "Crear prenda" se sugiere el punto.

## Antes de publicar

Las imágenes de Wikimedia Commons marcadas `verify_before_publishing` necesitan autor y licencia: abre cada `source_page` y completa `author` y `license`.

## Personalizar la estética

Los colores y tipografías están en `src/app/globals.css` (bloque `@theme`).

## Imágenes mejoradas

Las fotos, ilustraciones y revistas tienen copias editadas en `public/mejoradas/`.
Los originales permanecen en `public/fotos/`, `public/ilustraciones/` y `public/revista/`.
La app resuelve las versiones desde `src/data/imagenes-mejoradas.json`; las imágenes
nuevas que todavía no se procesaron conservan su ruta original.

- `npm run imagenes:mejorar`: regenera todas las copias mediante edición local con Sharp.
- `node scripts/mejorar-imagenes.mjs wheel_filet`: regenera solo los archivos que coincidan con ese nombre.
- `npm run imagenes:revisar`: comprueba archivos, referencias y originales, y genera
  `output/image-quality/antes-despues.html`, un comparador que se puede abrir directamente.

Los recortes y las máscaras de prendas se configuran en `scripts/ajustes-imagenes.mjs`.
La edición unifica los tejidos en lavanda, ajusta el contraste y aplica enfoque moderado.
Los diagramas conservan sus símbolos, numeración y colores de referencia. No se
reconstruyen puntadas ni texto ilegible; ampliar un escaneo no recupera información perdida.
Algunos pasos conservan el color del hilo cuando se confunde con la piel.
El informe de cada archivo está en `output/image-quality/informe.json`.

## Imágenes de los puntos

Todas las muestras comparten lienzo (1000 × 750), fondo claro, sombra e hilo beige; las técnicas de varios colores usan beige, rosa y salvia.

1. Guardar la foto original como `public/puntos3d/<id>.webp` (e incluir el id en `src/data/puntos3d.json`).
2. Ejecutar `node scripts/unificar-puntos.mjs <id>` (sin id, procesa todas). El resultado queda en `public/muestras/`.

Los casos particulares (recortes, colores, fondos) están en `scripts/ajustes-puntos.mjs`.

Las muestras hechas con IA (a partir de la foto original) se suman con `node scripts/sumar-ia.mjs <carpeta>`, que empareja encuadre y tono y anota los id en `scripts/puntos-ia.json`. El paso 2 no las pisa.
