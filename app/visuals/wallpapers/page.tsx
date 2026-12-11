import type { Metadata } from "next"
import { WallpaperGallery } from "@/components/visuals/wallpaper-gallery"
import { VisualsContact } from "@/components/visuals/visuals-contact"
import { VisualsFooter } from "@/components/visuals/visuals-footer"

export const metadata: Metadata = {
  title: "Wallpapers",
  description:
    "Colección de wallpapers de Alejandro Bolado: coches, macOS, arte abstracto y piezas propias en alta resolución.",
  openGraph: {
    title: "Wallpapers · Bolado Visuals",
    description:
      "Fondos propios en alta resolución: coches, macOS, arte abstracto y piezas propias.",
    type: "website",
    locale: "es_ES",
    url: "https://alejandrobolado.es/visuals/wallpapers",
  },
}

export default function WallpapersPage() {
  return (
    <>
      <WallpaperGallery />
      <VisualsContact />
      <VisualsFooter />
    </>
  )
}
