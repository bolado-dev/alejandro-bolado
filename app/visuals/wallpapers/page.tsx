import type { Metadata } from "next"
import { Ancho, Cabecera, Medida } from "@/components/pagina"
import { Rastro } from "@/components/rastro"
import { WallpaperGallery } from "@/components/visuals/wallpaper-gallery"
import { Contacto } from "@/components/visuals/contacto"
import { wallpapers } from "@/lib/wallpapers"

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
    <main className="pt-16 pb-24">
      <Ancho className="entra">
        <Rastro className="mb-14" />
        <Cabecera
          rotulo={`Bolado Visuals · ${wallpapers.length} fondos`}
          titulo="Wallpapers"
        >
          <p>
            Fondos propios en alta resolución: coches, macOS, piezas abstractas
            y arte digital. Ábrelos a pantalla completa o descárgalos.
          </p>
        </Cabecera>

        <WallpaperGallery />

        <Medida className="mt-20">
          <Contacto />
        </Medida>
      </Ancho>
    </main>
  )
}
