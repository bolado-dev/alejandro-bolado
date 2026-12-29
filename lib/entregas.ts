/**
 * Los tipos y el formateo de una entrega, sin nada de servidor.
 *
 * Vive aparte de `lib/clientes.ts` porque la rejilla es un componente de
 * cliente y aquello es `server-only`: importar de allí se llevaba `node:fs` al
 * navegador. Aquí no hay más que datos y dos funciones de pintar cifras.
 */

export type TipoArchivo = "imagen" | "video" | "otro"

export type Archivo = {
  id: string
  nombre: string
  tipo: TipoArchivo
  mimeType: string
  /** Bytes, cuando Drive los da (los Documentos de Google no tienen). */
  peso?: number
  width?: number
  height?: number
  /** Duración en segundos, solo para vídeo. */
  duracion?: number
  /** Firma que autoriza a servirlo; la emite el servidor al listar. */
  token: string
}

export type Carpeta = {
  id: string
  nombre: string
  modificado?: string
  /** Id del archivo que hace de portada de la tarjeta, si hay alguno dentro. */
  portada?: string
  /** Firma de la portada, igual que la de cualquier archivo. */
  portadaToken?: string
  /** Cuántos archivos cuelgan directamente de ella. */
  cuenta?: number
}

export type Entrega = {
  /** De la raíz del cliente hasta aquí, para la línea de migas. */
  camino: Carpeta[]
  carpetas: Carpeta[]
  archivos: Archivo[]
}

export type Cliente = {
  /** Nombre legible + HMAC de la carpeta: `ejemplo-9f3c21a4`. */
  slug: string
  nombre: string
  /** Id de la carpeta del cliente en Drive. */
  carpeta: string
  /** La descripción de la carpeta en Drive, si le has puesto una. */
  entradilla?: string
}

export function tipoDe(mimeType: string): TipoArchivo {
  if (mimeType.startsWith("image/")) return "imagen"
  if (mimeType.startsWith("video/")) return "video"
  return "otro"
}

/** Peso en unidades humanas, para el pie de cada archivo. */
export function pesoLegible(bytes?: number): string | undefined {
  if (!bytes) return undefined
  const unidades = ["B", "KB", "MB", "GB"]
  let valor = bytes
  let i = 0
  while (valor >= 1024 && i < unidades.length - 1) {
    valor /= 1024
    i++
  }
  return `${valor >= 10 || i === 0 ? Math.round(valor) : valor.toFixed(1)} ${unidades[i]}`
}

/** Duración en m:ss. */
export function duracionLegible(segundos?: number): string | undefined {
  if (!segundos) return undefined
  const m = Math.floor(segundos / 60)
  const s = String(segundos % 60).padStart(2, "0")
  return `${m}:${s}`
}
