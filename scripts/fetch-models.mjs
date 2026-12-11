/**
 * Descarga los modelos 3D CC0 del bodegón de la portada.
 *
 * Todo lo que baja aquí es de Poly Haven y es **CC0 / dominio público**: se
 * puede usar sin atribución y sin condiciones. Aun así se deja constancia del
 * origen en `public/models/CREDITS.md`, porque citar de dónde viene un asset
 * es higiene, no obligación legal.
 *
 *   node scripts/fetch-models.mjs
 *
 * Los archivos van a `public/models/<id>/` conservando las rutas relativas que
 * el .gltf espera (`textures/...`, `.bin`), así que el modelo se sirve tal
 * cual sin reescribir el JSON.
 *
 * IMPORTANTE: estos objetos ilustran la disciplina, no son proyectos suyos.
 * Las piezas que SÍ son de Alejandro (sus impresiones 3D) van aparte, en
 * `public/models/propios/`, y son las únicas que la web presenta como obra
 * propia.
 */

import { promises as fs } from "node:fs"
import fsSync from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { spawnSync } from "node:child_process"

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const OUT = path.join(ROOT, "public", "models")

/**
 * Qué se baja y a qué resolución. 1k basta para objetos que se ven a tamaño
 * medio en el bodegón; la cámara va a 2k porque es la pieza protagonista y se
 * acerca más a cámara.
 */
const ASSETS = [
  // `res` es la variante que publica Poly Haven; `px` el lado máximo al que se
  // recomprime después. La cámara es la pieza protagonista y se acerca más a
  // cámara, así que conserva 1024; el resto baja a 768 sin que se note.
  { id: "Camera_01", res: "2k", px: 1024, para: "Foto y vídeo" },
  { id: "circuit_board", res: "2k", px: 1024, para: "Hardware y firmware" },
  { id: "retro_multimeter", res: "1k", px: 768, para: "Electrónica" },
  { id: "screwdrivers_02", res: "1k", px: 768, para: "Trastear" },
]

/**
 * Recomprime las texturas descargadas.
 *
 * Poly Haven sirve JPEG a tamaño completo: los cuatro modelos juntos pesaban
 * 18,6 MB, de los cuales 17 eran textura. Para una portada web eso no vale, y
 * la geometría (1,8 MB) no es el problema.
 *
 * Se mantienen el formato y el nombre de archivo a propósito: así el .gltf
 * sigue apuntando a lo mismo y no hay que reescribir su JSON ni declarar
 * extensiones (EXT_texture_webp) que compliquen la carga.
 *
 * La calidad no es uniforme, porque los tres mapas no sufren igual: un mapa
 * de normales con artefactos de JPEG produce relieve sucio y se nota mucho
 * más que una difusa algo comprimida.
 */
function optimizarTexturas(dir, maxPx) {
  const calidad = (f) =>
    f.includes("nor_") ? 88 : f.includes("arm") ? 84 : 76

  let antes = 0
  let despues = 0

  const texturas = path.join(dir, "textures")
  for (const f of fsSync.readdirSync(texturas)) {
    const p = path.join(texturas, f)
    antes += fsSync.statSync(p).size
    const r = spawnSync("magick", [
      p,
      "-resize", `${maxPx}x${maxPx}>`,
      "-quality", String(calidad(f)),
      "-strip",
      p,
    ])
    if (r.status !== 0) throw new Error(`magick falló con ${f}`)
    despues += fsSync.statSync(p).size
  }

  return { antes, despues }
}

async function descargar(url, destino) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} — ${url}`)
  await fs.mkdir(path.dirname(destino), { recursive: true })
  await fs.writeFile(destino, Buffer.from(await r.arrayBuffer()))
  return (await fs.stat(destino)).size
}

let total = 0
const creditos = []

for (const { id, res, px, para } of ASSETS) {
  const meta = await (await fetch(`https://api.polyhaven.com/files/${id}`)).json()
  const entrada = meta.gltf?.[res]?.gltf
  if (!entrada) {
    console.error(`· ${id}: no hay glTF a ${res}, se salta`)
    continue
  }

  const dir = path.join(OUT, id)

  let bytes = await descargar(entrada.url, path.join(dir, path.basename(entrada.url)))

  // `include` es un mapa { ruta relativa que usa el .gltf → {url, size, md5} }.
  // La URL de cada archivo viene dentro: no se puede componer desde la del
  // .gltf porque las texturas cuelgan de otra rama del CDN.
  for (const [rel, info] of Object.entries(entrada.include ?? {})) {
    bytes += await descargar(info.url, path.join(dir, rel))
  }

  const { antes, despues } = optimizarTexturas(dir, px)
  bytes = bytes - antes + despues

  total += bytes
  creditos.push({ id, res, px, para, mb: bytes / 1024 / 1024 })
  console.log(
    `· ${id} (${res} → ${px}px) ${(antes / 1024 / 1024).toFixed(1)} MB de textura` +
      ` → ${(despues / 1024 / 1024).toFixed(1)} MB · total ${(bytes / 1024 / 1024).toFixed(2)} MB`,
  )
}

await fs.writeFile(
  path.join(OUT, "CREDITS.md"),
  [
    "# Modelos 3D de terceros",
    "",
    "Los modelos de esta carpeta vienen de [Poly Haven](https://polyhaven.com)",
    "y son **CC0 (dominio público)**: sin atribución obligatoria ni",
    "restricciones de uso. Se listan igualmente por higiene.",
    "",
    "Ilustran una disciplina; **no son proyectos de Alejandro Bolado**. Las",
    "piezas propias viven en `propios/` y son las únicas que el sitio presenta",
    "como obra suya.",
    "",
    "| Modelo | Textura | Ilustra | Peso |",
    "| --- | --- | --- | --- |",
    ...creditos.map(
      (c) => `| [${c.id}](https://polyhaven.com/a/${c.id}) | ${c.px}px | ${c.para} | ${c.mb.toFixed(2)} MB |`,
    ),
    "",
    `Total: ${(total / 1024 / 1024).toFixed(2)} MB`,
    "",
    "Regenerar con `node scripts/fetch-models.mjs`.",
    "",
  ].join("\n"),
)

console.log(`\nTotal ${(total / 1024 / 1024).toFixed(2)} MB en public/models/`)
