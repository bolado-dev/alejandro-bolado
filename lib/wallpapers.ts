import data from "@/content/wallpapers.json"

export type Wallpaper = {
  /** Ruta pública del WebP optimizado. */
  src: string
  /** Nombre del archivo original, para conservar metadatos al resincronizar. */
  source: string
  title: string
  category: string
  width: number
  height: number
}

export const wallpapers = data.wallpapers as Wallpaper[]

const CATEGORY_ORDER = ["Coches", "macOS", "Abstracto", "Personal"]

export const wallpaperCategories = Array.from(
  new Set(wallpapers.map((wallpaper) => wallpaper.category))
).sort((a, b) => {
  const ai = CATEGORY_ORDER.indexOf(a)
  const bi = CATEGORY_ORDER.indexOf(b)
  return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
})
