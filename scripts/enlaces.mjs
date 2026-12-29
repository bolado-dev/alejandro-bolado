// Los enlaces de los clientes, sacados de Drive.
//
//   pnpm enlaces              todos los clientes con su URL
//   pnpm enlaces ejemplo      solo los que coincidan con ese texto
//
// No da de alta a nadie: dar de alta es crear la carpeta dentro de `Clientes/`
// en Drive, y entonces aparece aquí sola. Dar de baja es sacarla de ahí.
//
// Importa `lib/drive.ts` y `lib/enlaces.ts` tal cual —Node 24 ejecuta
// TypeScript— para que el slug se calcule con el mismo código que la web. Si
// esto lo duplicara y se despistara un carácter, imprimiría enlaces muertos.

import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")

// Las credenciales viven en .env.local, que Next carga solo y Node no.
for (const archivo of [".env.local", ".env"]) {
  try {
    const texto = readFileSync(path.join(RAIZ, archivo), "utf8")
    for (const linea of texto.split("\n")) {
      const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/)
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].trim().replace(/^"|"$/g, "")
      }
    }
  } catch {
    // Sin fichero no pasa nada: puede venir todo del entorno.
  }
}

const { CARPETA, listarCarpeta } = await import(
  path.join(RAIZ, "lib", "drive.ts")
)
const { slugDeCarpeta, secretoClientes } = await import(
  path.join(RAIZ, "lib", "enlaces.ts")
)

const SITIO = process.env.SITIO ?? "https://alejandrobolado.es"
const filtro = process.argv[2]?.toLowerCase()

const raiz = process.env.CLIENTES_CARPETA
if (!raiz) {
  console.error("Falta CLIENTES_CARPETA: el id de la carpeta `Clientes/`.")
  process.exit(1)
}

let secreto
let entradas
try {
  secreto = secretoClientes()
  entradas = await listarCarpeta(raiz)
} catch (error) {
  // Una CLI no tiene por qué escupir una traza de Node por una variable que
  // falta o una carpeta que no está compartida.
  console.error(error.message)
  process.exit(1)
}

const clientes = entradas
  .filter((e) => e.mimeType === CARPETA)
  .filter((e) => !filtro || e.name.toLowerCase().includes(filtro))

if (clientes.length === 0) {
  console.log(
    filtro ? `Ningún cliente coincide con "${filtro}".` : "No hay clientes."
  )
  process.exit(0)
}

for (const cliente of clientes) {
  const slug = slugDeCarpeta(cliente.name, cliente.id, secreto)
  console.log(`\n${cliente.name}`)
  console.log(`  ${SITIO}/clientes/${slug}`)
  if (cliente.description) console.log(`  ${cliente.description}`)
}
console.log()
