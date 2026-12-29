import { revalidateTag } from "next/cache"

import { ETIQUETA, cambiosDesde } from "@/lib/drive"

/**
 * El latido que mantiene las entregas al día.
 *
 * Lo llama el cron de Vercel cada minuto (`vercel.json`). Pregunta a Drive si
 * algo se ha tocado desde la última pasada —una sola petición, un solo
 * resultado— y, si es que sí, tira toda la caché de Drive con `revalidateTag`.
 * La página se repinta en la siguiente visita con lo que haya.
 *
 * Se eligió esto antes que los webhooks de Drive porque aquellos obligan a
 * verificar el dominio en Google Cloud y a renovar el canal cada pocas horas.
 * Esto no guarda estado ninguno: la ventana sale del propio intervalo.
 */
export const dynamic = "force-dynamic"

const VENTANA_SEGUNDOS = 180

export async function GET(req: Request) {
  const esperado = process.env.CRON_SECRET
  if (esperado) {
    const dado = req.headers.get("authorization")
    if (dado !== `Bearer ${esperado}`) {
      return new Response("No autorizado", { status: 401 })
    }
  }

  const desde = new Date(Date.now() - VENTANA_SEGUNDOS * 1000)

  try {
    const hay = await cambiosDesde(desde)
    // `{ expire: 0 }` es "caduca ya": en Next 16 revalidateTag pide un perfil.
    if (hay) revalidateTag(ETIQUETA, { expire: 0 })
    return Response.json({ cambios: hay, desde: desde.toISOString() })
  } catch (error) {
    console.error("[drive/cambios]", error)
    return Response.json({ error: "Drive no contesta" }, { status: 502 })
  }
}
