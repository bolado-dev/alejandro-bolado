// Qué máquina toca: cruza content/machines.json con content/writeups y dice
// cuál es la siguiente pendiente siguiendo el orden del sheet de S4vitar.
//
//   node scripts/next-machine.mjs                 resumen + siguiente de cada dificultad
//   node scripts/next-machine.mjs facil           las próximas fáciles
//   node scripts/next-machine.mjs media -n 10     las 10 próximas medias
//   node scripts/next-machine.mjs facil --saltadas  incluye las que me dejé atrás
//
// "Siguiente" = la pendiente con el sheetIndex más bajo por encima de la última
// que hice en esa dificultad. Las pendientes por debajo de ese punto son las
// que salté en su día: salen aparte con --saltadas, no como siguiente.

import { promises as fs } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, "..")

const ALIASES = {
  facil: "Fácil",
  faciles: "Fácil",
  easy: "Fácil",
  media: "Media",
  medias: "Media",
  medium: "Media",
  dificil: "Difícil",
  dificiles: "Difícil",
  hard: "Difícil",
  insane: "Insane",
}

function norm(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
}

async function writeupSlugs() {
  const dir = path.join(ROOT, "content", "writeups")
  const entries = await fs.readdir(dir, { withFileTypes: true })
  return new Set(entries.filter((e) => e.isDirectory()).map((e) => e.name))
}

function line(m) {
  const certs = m.certs.length ? ` · ${m.certs.join(", ")}` : ""
  return `  ${String(m.sheetIndex).padStart(3)}  ${m.name.padEnd(16)} ${m.os.padEnd(8)}${certs}`
}

function detail(m) {
  const out = [
    `  ${m.name} — ${m.os} · ${m.difficulty} · ${m.ip}`,
    `  técnicas: ${m.techniques.join(", ") || "—"}`,
    `  certs:    ${m.certs.join(", ") || "—"}`,
  ]
  if (m.video) out.push(`  vídeo:    ${m.video}`)
  out.push(`  writeup:  content/writeups/${m.slug}/index.md`)
  return out.join("\n")
}

async function main() {
  const args = process.argv.slice(2)
  const showSkipped = args.includes("--saltadas")
  const nIdx = args.indexOf("-n")
  const limit = nIdx !== -1 ? Number(args[nIdx + 1]) || 5 : 5
  const wanted = args.find((a) => !a.startsWith("-") && a !== String(limit))

  const data = JSON.parse(
    await fs.readFile(path.join(ROOT, "content", "machines.json"), "utf8")
  )
  const done = await writeupSlugs()
  const all = data.machines
    .map((m) => ({ ...m, done: done.has(m.slug) }))
    .sort((a, b) => a.sheetIndex - b.sheetIndex)

  const difficulties = ["Fácil", "Media", "Difícil", "Insane"]
  const target = wanted ? ALIASES[norm(wanted)] : null
  if (wanted && !target) {
    console.error(`✗ dificultad desconocida: ${wanted} (facil, media, dificil, insane)`)
    process.exit(1)
  }

  for (const diff of target ? [target] : difficulties) {
    const group = all.filter((m) => m.difficulty === diff)
    const hechas = group.filter((m) => m.done)
    const frontier = hechas.length
      ? Math.max(...hechas.map((m) => m.sheetIndex))
      : -1
    const pending = group.filter((m) => !m.done)
    const next = pending.filter((m) => m.sheetIndex > frontier)
    const skipped = pending.filter((m) => m.sheetIndex < frontier)

    console.log(
      `\n${diff}: ${hechas.length}/${group.length} hechas · ${pending.length} pendientes`
    )
    if (!next.length) {
      console.log("  ¡no queda ninguna por delante!")
    } else if (target) {
      console.log(detail(next[0]))
      if (next.length > 1) {
        console.log("\n  después:")
        next.slice(1, limit).forEach((m) => console.log(line(m)))
      }
    } else {
      console.log(`  siguiente →${line(next[0]).slice(2)}`)
    }

    if (skipped.length) {
      if (showSkipped) {
        console.log(`\n  saltadas (${skipped.length}):`)
        skipped.forEach((m) => console.log(line(m)))
      } else {
        console.log(`  (${skipped.length} saltadas por el camino: --saltadas)`)
      }
    }
  }
  console.log()
}

main().catch((err) => {
  console.error("✗", err.message)
  process.exit(1)
})
