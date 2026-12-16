import type { Metadata } from "next"
import { Ancho, Cabecera, Medida } from "@/components/pagina"
import { Rastro } from "@/components/rastro"
import { PhotoGallery } from "@/components/visuals/photo-gallery"
import { Servicios } from "@/components/visuals/servicios"
import { Contacto } from "@/components/visuals/contacto"
import { photos } from "@/lib/gallery"

export const metadata: Metadata = {
  title: "Fotografía",
  description:
    "Fotografía de Alejandro Bolado (Bolado Visuals): retrato, eventos, bodas, comercial y producto.",
  openGraph: {
    title: "Fotografía · Bolado Visuals",
    description: "Retrato, eventos, bodas, comercial y producto.",
    type: "website",
    locale: "es_ES",
    url: "https://alejandrobolado.es/visuals/fotografia",
  },
}

export default function FotografiaPage() {
  return (
    <main className="pt-16 pb-24">
      <Ancho className="entra">
        <Rastro className="mb-14" />
        <Cabecera
          rotulo={`Bolado Visuals · ${photos.length} ${photos.length === 1 ? "foto" : "fotos"}`}
          titulo="Fotografía"
        >
          <p>
            Retrato, calle y paisaje. Una selección de trabajos: composición,
            luz y el momento justo. Abre cualquiera para verla a pantalla
            completa.
          </p>
        </Cabecera>

        <PhotoGallery />

        <Medida className="mt-20">
          <Servicios area="foto" />
          <Contacto />
        </Medida>
      </Ancho>
    </main>
  )
}
