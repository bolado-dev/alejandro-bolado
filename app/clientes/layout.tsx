import type { Metadata } from "next"

import { ModeToggle } from "@/components/mode-toggle"
import { Pie } from "@/components/pie"

export const metadata: Metadata = {
  title: {
    default: "Entrega · Bolado Visuals",
    template: "%s · Bolado Visuals",
  },
  // Un apartado privado no se indexa aunque alguien pegue el enlace en un sitio
  // público. La cabecera equivalente la ponen también las rutas de archivo.
  robots: { index: false, follow: false, nocache: true },
  icons: { icon: "/visuals/favicon.png" },
}

/** El pie no lleva el índice del sitio: desde aquí solo se sale hacia fuera. */
const PIE = [
  { href: "/visuals", label: "Visuals" },
  { href: "/", label: "Portfolio" },
  { href: "https://instagram.com/bolado.visuals", label: "Instagram" },
]

/**
 * Carcasa del apartado de clientes: la misma que /visuals —sin cabecera fija,
 * con el conmutador de tema flotando abajo a la derecha— porque para el cliente
 * esto es Bolado Visuals, no otra web.
 */
export default function ClientesLayout({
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
