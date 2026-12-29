import "server-only"

import { readFileSync, statSync } from "node:fs"
import path from "node:path"

import { imageSize } from "image-size"

import type { Archivo, Cliente, Entrega } from "@/lib/entregas"

/**
 * Un cliente de mentira para ver el apartado sin tener Drive conectado.
 *
 * Solo existe con `CLIENTES_DEMO=1` en el entorno, así que en producción no hay
 * ni ruta ni slug que valga. El material sale de `public/`: los wallpapers hacen
 * de fotos de la sesión, el showreel de vídeo y el PDF del logo de documento
 * adjunto. La estructura imita la de tu Drive —una carpeta de preview por fecha
 * y una de entrega final—, que es lo que hay que poder juzgar: cómo se navega y
 * cómo se ve, no de dónde salen los bytes.
 *
 *   CLIENTES_DEMO=1 pnpm dev  →  /clientes/demo-bolado-visuals
 */

export const DEMO_ACTIVA = process.env.CLIENTES_DEMO === "1"

export const CLIENTE_DEMO: Cliente = {
  slug: "demo-bolado-visuals",
  nombre: "Cliente de ejemplo",
  carpeta: "demo-raiz-0000",
  entradilla: "Demostración del apartado con material del propio repo.",
}

/** Id de demo → archivo real dentro de `public/`. */
const ARCHIVOS: Record<string, { publico: string; poster?: string }> = {}

function registra(id: string, publico: string, poster?: string) {
  ARCHIVOS[id] = { publico, poster }
  return id
}

function pesoDe(publico: string): number | undefined {
  try {
    return statSync(path.join(process.cwd(), "public", publico)).size
  } catch {
    return undefined
  }
}

/** Las medidas reales del archivo, que es lo que Drive da de sus imágenes. */
function medidasDe(publico: string): { width?: number; height?: number } {
  try {
    const { width, height } = imageSize(
      readFileSync(path.join(process.cwd(), "public", publico))
    )
    return { width, height }
  } catch {
    return {}
  }
}

function foto(nombre: string, publico: string): Archivo {
  const id = registra(`demo-img-${nombre.replace(/[^a-z0-9]/gi, "")}`, publico)
  return {
    id,
    nombre,
    tipo: "imagen",
    mimeType: "image/webp",
    token: "demo",
    peso: pesoDe(publico),
    ...medidasDe(publico),
  }
}

function video(nombre: string, publico: string, poster: string): Archivo {
  const id = registra(
    `demo-vid-${nombre.replace(/[^a-z0-9]/gi, "")}`,
    publico,
    poster
  )
  return {
    id,
    nombre,
    tipo: "video",
    mimeType: "video/mp4",
    token: "demo",
    peso: pesoDe(publico),
    duracion: 74,
    ...medidasDe(poster),
  }
}

function documento(nombre: string, publico: string): Archivo {
  const id = registra(`demo-doc-${nombre.replace(/[^a-z0-9]/gi, "")}`, publico)
  return {
    id,
    nombre,
    tipo: "otro",
    mimeType: "application/pdf",
    token: "demo",
    peso: pesoDe(publico),
  }
}

const PREVIEW = "demo-preview-1912"
const FINAL = "demo-entrega-final"

const WALLPAPERS = [
  "agujero",
  "batman",
  "bmw",
  "caza",
  "ferrari",
  "gtr",
  "hands",
  "human",
  "maverick",
  "noporsche",
  "norisk",
  "porsche-gt3",
]

function comoFoto(slug: string, i: number): Archivo {
  return foto(
    `${String(i + 1).padStart(2, "0")}_${slug}.webp`,
    `/wallpapers/${slug}.webp`
  )
}

/** El árbol de la demo, con las mismas formas que devuelve Drive. */
export function entregaDemo(ruta: string[] = []): Entrega | null {
  const actual = ruta.at(-1)

  if (!actual) {
    return {
      camino: [],
      carpetas: [
        {
          id: PREVIEW,
          nombre: "Preview - 19/12/2026",
          modificado: "2026-12-19T10:00:00.000Z",
          portada: entregaDemo([PREVIEW])?.archivos[0]?.id,
          portadaToken: "demo",
          cuenta: 6,
        },
        {
          id: FINAL,
          nombre: "Entrega final",
          modificado: "2026-12-17T18:30:00.000Z",
          portada: entregaDemo([FINAL])?.archivos[0]?.id,
          portadaToken: "demo",
          cuenta: 7,
        },
      ],
      archivos: [documento("Dossier.pdf", "/Logo PDF.pdf")],
    }
  }

  if (actual === PREVIEW) {
    return {
      camino: [
        {
          id: PREVIEW,
          nombre: "Preview - 19/12/2026",
          modificado: "2026-12-19T10:00:00.000Z",
        },
      ],
      carpetas: [],
      archivos: [
        video(
          "Montaje_v2.mp4",
          "/film/showreel.mp4",
          "/film/showreel-poster.webp"
        ),
        ...WALLPAPERS.slice(0, 5).map(comoFoto),
      ],
    }
  }

  if (actual === FINAL) {
    return {
      camino: [
        {
          id: FINAL,
          nombre: "Entrega final",
          modificado: "2026-12-17T18:30:00.000Z",
        },
      ],
      carpetas: [],
      archivos: WALLPAPERS.slice(5).map(comoFoto),
    }
  }

  return null
}

/** La ruta pública del archivo de demo, para que el proxy redirija ahí. */
export function archivoDemo(id: string, vista: string): string | undefined {
  // `entregaDemo` es quien rellena el mapa, así que hay que haberlo recorrido.
  for (const r of [[], [PREVIEW], [FINAL]]) entregaDemo(r)

  const archivo = ARCHIVOS[id]
  if (!archivo) return undefined
  return vista === "thumb" && archivo.poster ? archivo.poster : archivo.publico
}
