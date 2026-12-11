// Sincroniza los wallpapers locales con la galería del portfolio.
//
//   pnpm sync:wallpapers
//   pnpm sync:wallpapers --force
//   WALLPAPERS_DIR="/otra/ruta" pnpm sync:wallpapers
//
// Por defecto lee ~/Imágenes/Wallpapers. Convierte cada imagen a WebP (máx.
// 2560 px, calidad 88) en public/wallpapers/ y regenera content/wallpapers.json,
// que es lo que consume la página /visuals/wallpapers.
//
// Los títulos y categorías que edites a mano en content/wallpapers.json se
// conservan entre ejecuciones (se cruzan por el campo `source`). Es aditivo:
// no borra imágenes antiguas de public/wallpapers/.

import { promises as fs } from "node:fs"
import { existsSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { imageSize } from "image-size"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, "..")
const OUT_DIR = path.join(ROOT, "public", "wallpapers")
const MANIFEST = path.join(ROOT, "content", "wallpapers.json")

const FORCE = process.argv.includes("--force")
const cliDir = process.argv.slice(2).find((arg) => !arg.startsWith("--"))
const SOURCE_DIR =
  process.env.WALLPAPERS_DIR ||
  cliDir ||
  path.join(os.homedir(), "Imágenes", "Wallpapers")

const IMG_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"])
const MAX_SIDE = 2560
const QUALITY = 88

const TITLES = {
  bmw: "BMW",
  gtr: "GTR",
  noporsche: "No Porsche",
  norisk: "No Risk",
  "porsche-gt3": "Porsche GT3",
  whoami: "whoami",
}

const CATEGORY_RULES = [
  [/^(monterey|whitesur)/i, "macOS"],
  [/^(bmw|ferrari|gtr|noporsche|norisk|porsche)/i, "Coches"],
  [/^openai playground/i, "Abstracto"],
]

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function titleFromSource(file) {
  const base = path.basename(file, path.extname(file))
  const known = TITLES[base.toLowerCase()]
  if (known) return known

  // "OpenAI Playground 2026-10-27 at 16.23.42" → "OpenAI Playground 16:23"
  if (/^openai playground/i.test(base)) {
    const time = base.match(/(\d{1,2})[.:](\d{2})/)
    return `OpenAI Playground${time ? ` ${time[1]}:${time[2]}` : ""}`
  }

  return base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

function categoryFromSource(file) {
  const base = path.basename(file, path.extname(file))
  for (const [pattern, category] of CATEGORY_RULES) {
    if (pattern.test(base)) return category
  }
  return "Personal"
}

function outputSlug(file) {
  const base = path.basename(file, path.extname(file))
  if (/^openai playground/i.test(base)) {
    const time = base.match(/(\d{1,2})[.:](\d{2})/)
    return `openai-playground${time ? `-${time[1]}-${time[2]}` : ""}`
  }
  return slugify(base)
}

function hasMagick() {
  return spawnSync("magick", ["-version"], { stdio: "ignore" }).status === 0
}

function convert(src, dst) {
  const result = spawnSync(
    "magick",
    [
      src,
      "-auto-orient",
      "-strip",
      "-resize",
      `${MAX_SIDE}x${MAX_SIDE}>`,
      "-quality",
      String(QUALITY),
      "-define",
      "webp:method=6",
      dst,
    ],
    { encoding: "utf8" }
  )
  if (result.status !== 0) {
    const reason = (result.stderr || result.stdout || "").trim().split("\n").pop()
    throw new Error(reason || `magick salió con código ${result.status}`)
  }
}

async function needsUpdate(src, dst) {
  if (FORCE) return true
  try {
    const [s, d] = await Promise.all([fs.stat(src), fs.stat(dst)])
    return s.mtimeMs > d.mtimeMs
  } catch {
    return true
  }
}

async function readPrevious() {
  try {
    const raw = JSON.parse(await fs.readFile(MANIFEST, "utf8"))
    const map = new Map()
    for (const item of raw.wallpapers ?? []) {
      if (item?.source) map.set(item.source, item)
    }
    return map
  } catch {
    return new Map()
  }
}

async function main() {
  if (!existsSync(SOURCE_DIR)) {
    throw new Error(`No existe la carpeta de wallpapers: ${SOURCE_DIR}`)
  }

  const files = (await fs.readdir(SOURCE_DIR, { withFileTypes: true }))
    .filter(
      (entry) =>
        entry.isFile() && IMG_EXT.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "es"))

  if (!files.length) {
    throw new Error(`No hay imágenes en ${SOURCE_DIR}`)
  }

  await fs.mkdir(OUT_DIR, { recursive: true })
  const previous = await readPrevious()
  const magick = hasMagick()
  const usedSlugs = new Set()

  let converted = 0
  let skipped = 0
  const wallpapers = []

  console.log(
    `→ ${files.length} imágenes en ${SOURCE_DIR}` +
      (magick ? "" : " (sin ImageMagick: se copian sin optimizar)")
  )

  for (const source of files) {
    const src = path.join(SOURCE_DIR, source)
    const old = previous.get(source)

    let baseSlug = outputSlug(source)
    let slug = baseSlug
    let n = 2
    while (usedSlugs.has(slug)) slug = `${baseSlug}-${n++}`
    usedSlugs.add(slug)

    const ext = magick ? ".webp" : path.extname(source).toLowerCase()
    const dstName = `${slug}${ext}`
    const dst = path.join(OUT_DIR, dstName)

    if (!existsSync(dst) || (await needsUpdate(src, dst))) {
      if (magick) {
        convert(src, dst)
      } else {
        await fs.copyFile(src, dst)
      }
      converted++
      console.log(`✓ ${source} → ${path.relative(ROOT, dst)}`)
    } else {
      skipped++
    }

    const buffer = await fs.readFile(dst)
    const dimensions = imageSize(buffer)

    wallpapers.push({
      src: `/wallpapers/${dstName}`,
      source,
      title: old?.title || titleFromSource(source),
      category: old?.category || categoryFromSource(source),
      width: dimensions.width ?? 0,
      height: dimensions.height ?? 0,
    })
  }

  const payload = {
    total: wallpapers.length,
    wallpapers,
  }

  await fs.writeFile(MANIFEST, JSON.stringify(payload, null, 2) + "\n", "utf8")
  console.log(
    `\n✓ ${wallpapers.length} wallpapers · ${converted} actualizados · ${skipped} al día`
  )
  console.log(`✓ manifiesto → ${path.relative(ROOT, MANIFEST)}`)
}

main().catch((err) => {
  console.error("✗", err.message)
  process.exit(1)
})
