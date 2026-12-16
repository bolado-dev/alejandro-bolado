// Crea el esqueleto de un writeup a partir de los datos del sheet.
//
//   node scripts/new-writeup.mjs bizness
//   node scripts/new-writeup.mjs "Monitors Two"
//
// Saca de content/machines.json el nombre, OS, IP, técnicas, certs y el vídeo,
// y deja content/writeups/<slug>/index.md con el frontmatter y la estructura
// habitual rellenada. Las etiquetas y las técnicas son un borrador: edítalas.
// Las capturas van en esa misma carpeta (1.png, 2.png…) y `pnpm build` las
// copia a public/ con sync:writeup-images.

import { promises as fs } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, "..")

// El sheet está en español y las etiquetas del writeup en inglés (lib/writeups.ts).
const DIFF_TAG = { Fácil: "Easy", Media: "Medium", Difícil: "Hard", Insane: "Insane" }

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Etiqueta corta a partir de una técnica: sin paréntesis ni coletillas. */
function techTag(t) {
  return t
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .trim()
}

function skeleton(m) {
  const tags = [
    DIFF_TAG[m.difficulty] ?? m.difficulty,
    ...m.techniques.map(techTag).filter((t) => t && t.length <= 36).slice(0, 3),
    ...m.certs,
  ]
  const today = new Date().toISOString().slice(0, 10)
  const tecnicas = m.techniques.map((t) => `- ${t}`).join("\n") || "- "
  const prep = m.certs.map((c) => `- ${c}`).join("\n") || "- "

  return `---
title: ${m.name}
os: ${m.os}
published: ${today}
tags: [${tags.join(", ")}]
category: HackTheBox
---

## Información Básica

### Técnicas vistas

${tecnicas}

### Preparación

${prep}

---

## Reconocimiento

### Nmap

Iniciaremos el escaneo de **Nmap** con la siguiente línea de comandos:

\`\`\`bash
nmap -p- --open -sS --min-rate 5000 -vvv -n -Pn ${m.ip || "<IP>"} -oG nmap/allPorts
\`\`\`

\`\`\`

\`\`\`

Ahora con la función **extractPorts** (_Función de S4vitar_), extraeremos los puertos abiertos y nos los copiaremos al clipboard para hacer un escaneo más profundo:

\`\`\`bash
nmap -sVC -p<PUERTOS> ${m.ip || "<IP>"} -oN nmap/targeted
\`\`\`

\`\`\`

\`\`\`

## Explotación

## Escalada de Privilegios
`
}

async function main() {
  const query = process.argv.slice(2).filter((a) => !a.startsWith("-")).join(" ")
  if (!query) {
    console.error("✗ uso: node scripts/new-writeup.mjs <máquina>")
    process.exit(1)
  }

  const data = JSON.parse(
    await fs.readFile(path.join(ROOT, "content", "machines.json"), "utf8")
  )
  const slug = slugify(query)
  const machine = data.machines.find((m) => m.slug === slug)
  if (!machine) {
    console.error(`✗ "${query}" no está en el sheet (slug buscado: ${slug})`)
    process.exit(1)
  }

  const dir = path.join(ROOT, "content", "writeups", machine.slug)
  const file = path.join(dir, "index.md")
  try {
    await fs.access(file)
    console.error(`✗ ya existe ${path.relative(ROOT, file)}`)
    process.exit(1)
  } catch {}

  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(file, skeleton(machine), "utf8")

  console.log(`✓ ${path.relative(ROOT, file)}`)
  console.log(`  ${machine.name} — ${machine.os} · ${machine.difficulty} · ${machine.ip}`)
  if (machine.video) console.log(`  vídeo: ${machine.video}`)
}

main().catch((err) => {
  console.error("✗", err.message)
  process.exit(1)
})
