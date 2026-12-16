import type { Metadata } from "next"
import { Pie } from "@/components/pie"
import { ModeToggle } from "@/components/mode-toggle"

export const metadata: Metadata = {
  title: {
    default: "Bolado Visuals · Fotografía, filmmaking & wallpapers",
    template: "%s · Bolado Visuals",
  },
  description:
    "Bolado Visuals: fotografía, filmmaking y wallpapers. Retrato, eventos, comercial, vídeo y fondos propios, desde Cantabria.",
  openGraph: {
    title: "Bolado Visuals · Fotografía, filmmaking & wallpapers",
    description:
      "Fotografía, filmmaking y wallpapers con una mirada limpia y cuidada.",
    type: "website",
    locale: "es_ES",
    url: "https://alejandrobolado.es/visuals",
  },
  icons: {
    icon: "/visuals/favicon.png",
  },
}

/** El pie de la sección enlaza hacia dentro, a la otra mitad y a la portada. */
const PIE = [
  { href: "/", label: "Portfolio" },
  { href: "/visuals/fotografia", label: "Fotografía" },
  { href: "/visuals/filmmaking", label: "Filmmaking" },
  { href: "/visuals/wallpapers", label: "Wallpapers" },
  { href: "/cybersec", label: "Cybersec" },
  { href: "https://instagram.com/bolado.visuals", label: "Instagram" },
]

/**
 * /visuals ya no tiene cabecera propia —era una barra flotante con su CTA— ni
 * pie propio: la navegación va en el flujo de la columna (`Rastro`) y el pie es
 * el del sitio, como en la portada y en /cybersec. La submarca sigue firmando:
 * su monograma abre la portada de la sección.
 */
export default function VisualsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div id="top" className="relative min-h-screen">
      {children}
      <Pie enlaces={PIE} />

      <div className="fixed right-5 bottom-5 z-50">
        <ModeToggle className="border border-border bg-background shadow-none" />
      </div>
    </div>
  )
}
