/**
 * Construye el atlas de avatares de máquinas para el muro de la home.
 *
 * El muro pinta las 305 máquinas de Hack The Box a la vez. Servirlas como 305
 * PNG de 300×300 son 23 MB y 305 peticiones; como un único atlas de 56 px son
 * unos cientos de KB y una. La rejilla se recorta con background-position, así
 * que el orden del atlas ES el contrato: `content/machine-atlas.json` guarda
 * el índice de cada slug y el componente no puede desalinearse.
 *
 *   node scripts/build-machine-atlas.mjs
 *
 * Hay que volver a lanzarlo cuando entren máquinas nuevas en machines.json o
 * se descarguen avatares con `pnpm sync:machine-images`.
 *
 * Usa el binario `magick` de ImageMagick en vez de sharp: es una tarea manual
 * de preparación de assets, no de build, y el repo ya tiene precedente de
 * scripts que tiran de herramientas del sistema (sync-machine-images).
 */

import { promises as fs } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { spawnSync } from "node:child_process"

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const SRC = path.join(ROOT, "public", "machines")
const OUT_IMG = path.join(SRC, "atlas.webp")
const OUT_JSON = path.join(ROOT, "content", "machine-atlas.json")

/** Lado de cada celda. 56 px cubre el muro a 2× en pantallas densas. */
const CELL = 56

if (spawnSync("magick", ["-version"], { stdio: "ignore" }).status !== 0) {
  console.error("Falta ImageMagick: instala `magick` y vuelve a lanzarlo.")
  process.exit(1)
}

const data = JSON.parse(
  await fs.readFile(path.join(ROOT, "content", "machines.json"), "utf8"),
)

const have = new Set(
  (await fs.readdir(SRC)).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)),
)

const slugs = data.machines.map((m) => m.slug).filter((s) => have.has(s))
const cols = Math.ceil(Math.sqrt(slugs.length))
const rows = Math.ceil(slugs.length / cols)

console.log(`${slugs.length} avatares → atlas ${cols}×${rows} de ${CELL} px`)

// `montage` respeta el orden de los argumentos, que es justo el del índice.
const args = [
  "montage",
  "-background", "none",
  "-tile", `${cols}x${rows}`,
  "-geometry", `${CELL}x${CELL}+0+0`,
  ...slugs.map((s) => path.join(SRC, `${s}.png`)),
  "-quality", "82",
  OUT_IMG,
]

const run = spawnSync("magick", args, { stdio: "inherit" })
if (run.status !== 0) {
  console.error("magick montage falló")
  process.exit(1)
}

await fs.writeFile(
  OUT_JSON,
  JSON.stringify({ cell: CELL, cols, rows, slugs }, null, 2) + "\n",
)

const { size } = await fs.stat(OUT_IMG)
console.log(
  `atlas.webp ${(size / 1024).toFixed(0)} KB · índice en content/machine-atlas.json`,
)
