import type { Metadata } from "next"

import { PaginaEntrega } from "@/components/clientes/entrega"
import { getCliente } from "@/lib/clientes"

/**
 * La raíz del apartado de un cliente.
 *
 * No hay `generateStaticParams` a propósito: la página se renderiza a demanda y
 * se revalida cada pocos minutos, que es lo que hace que subir un vídeo a Drive
 * baste para que aparezca, sin desplegar nada.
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

export default async function ClientePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  return (
    <main className="pt-12 pb-24">
      <PaginaEntrega slug={slug} />
    </main>
  )
}
