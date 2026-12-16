import type { Metadata } from "next"
import { Ancho, Cabecera, Medida } from "@/components/pagina"
import { Rastro } from "@/components/rastro"
import { FilmGallery } from "@/components/visuals/film-gallery"
import { Servicios } from "@/components/visuals/servicios"
import { Contacto } from "@/components/visuals/contacto"
import { films, showreel } from "@/lib/gallery"

export const metadata: Metadata = {
  title: "Filmmaking",
  description:
    "Filmmaking de Alejandro Bolado (Bolado Visuals): vídeo corporativo, videoclips, reels y piezas de redes.",
  openGraph: {
    title: "Filmmaking · Bolado Visuals",
    description: "Vídeo corporativo, videoclips, reels y piezas de redes.",
    type: "website",
    locale: "es_ES",
    url: "https://alejandrobolado.es/visuals/filmmaking",
  },
}

export default function FilmmakingPage() {
  const piezas = films.length + (showreel ? 1 : 0)

  return (
    <main className="pt-16 pb-24">
      <Ancho className="entra">
        <Rastro className="mb-14" />
        <Cabecera
          rotulo={`Bolado Visuals · ${piezas} ${piezas === 1 ? "pieza" : "piezas"}`}
          titulo="Filmmaking"
        >
          <p>
            Del concepto al montaje final: rodaje, color y ritmo para contar
            historias en movimiento.
          </p>
        </Cabecera>

        <FilmGallery />

        <Medida className="mt-20">
          <Servicios area="video" />
          <Contacto />
        </Medida>
      </Ancho>
    </main>
  )
}
