import type { Metadata } from "next"

import { PaginaEntrega } from "@/components/clientes/entrega"
import { getCliente } from "@/lib/clientes"

/**
 * Una carpeta de dentro de la entrega. La ruta es la cadena de ids de Drive
 * desde la carpeta del cliente; `getEntrega` comprueba tramo a tramo que
 * cuelguen de ella, así que un id ajeno pegado a mano no abre nada.
 */
export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  try {
    const cliente = await getCliente(slug)
    return { title: cliente ? cliente.nombre : "Entrega" }
  } catch {
    // El título no merece tumbar la página si Drive está caído.
    return { title: "Entrega" }
  }
}

export default async function CarpetaPage({
  params,
}: {
  params: Promise<{ slug: string; ruta: string[] }>
}) {
  const { slug, ruta } = await params

  return (
    <main className="pt-12 pb-24">
      <PaginaEntrega slug={slug} ruta={ruta} />
    </main>
  )
}
