import { contenido, metadatos, miniatura } from "@/lib/drive"
import { getCliente } from "@/lib/clientes"
import { firmaValida, secretoClientes } from "@/lib/enlaces"
import { CLIENTE_DEMO, DEMO_ACTIVA, archivoDemo } from "@/lib/clientes-demo"

/**
 * Sirve un archivo de la carpeta del cliente sin exponer Drive.
 *
 * El cliente no tiene cuenta de Google: pide la foto a este dominio y aquí
 * dentro se baja con la cuenta de servicio. Lo que autoriza la petición es la
 * firma `t` que lleva la URL, emitida al listar la carpeta de ese cliente
 * (`lib/enlaces.ts`). Antes esto se comprobaba subiendo por los padres en cada
 * petición; la firma dice lo mismo sin viajar a Drive y, sobre todo, permite
 * cachear: una URL firmada es inmutable, así que el CDN puede guardarla y la
 * segunda visita no toca ni el servidor ni Google.
 *
 *   ?v=thumb[&w=1200]  miniatura que genera Drive (vale para foto y vídeo)
 *   ?v=full            el archivo entero, pasando el Range para que el vídeo busque
 *   &dl=1              fuerza la descarga con su nombre
 *   &t=<firma>         obligatorio salvo en la demo
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    return await servir(req, await params)
  } catch (error) {
    // Un fallo de Drive no puede salir como 500 con su traza: para un <img> es
    // lo mismo, y un 404 no cuenta si el id existe o no.
    console.error("[clientes/archivo]", error)
    return new Response("Not found", { status: 404 })
  }
}

async function servir(
  req: Request,
  { slug, id }: { slug: string; id: string }
) {
  if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) {
    return new Response("Not found", { status: 404 })
  }

  const cliente = await getCliente(slug)
  if (!cliente) return new Response("Not found", { status: 404 })

  const url = new URL(req.url)
  const vista = url.searchParams.get("v") ?? "full"
  const descarga = url.searchParams.get("dl") === "1"

  // En la demo los archivos son los de public/: se redirige y Next los sirve.
  if (DEMO_ACTIVA && cliente.slug === CLIENTE_DEMO.slug) {
    const publico = archivoDemo(id, vista)
    if (!publico) return new Response("Not found", { status: 404 })
    return Response.redirect(new URL(publico, url.origin), 307)
  }

  const firma = url.searchParams.get("t")
  if (!firma || !firmaValida(slug, id, firma, secretoClientes())) {
    return new Response("Not found", { status: 404 })
  }

  if (vista === "thumb") {
    const ancho = Math.min(
      Math.max(Number(url.searchParams.get("w")) || 1200, 120),
      2048
    )
    const res = await miniatura(id, ancho)
    if (!res) return new Response("Not found", { status: 404 })

    return new Response(res.body, {
      headers: {
        "Content-Type": res.headers.get("content-type") ?? "image/jpeg",
        // `public` para que la guarde el CDN. La URL va firmada y es
        // inadivinable, que es el mismo trato que ya hace el enlace del
        // cliente: quien tiene la dirección, ve el archivo.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Robots-Tag": "noindex, nofollow",
      },
    })
  }

  const meta = await metadatos(id)
  const res = await contenido(id, req.headers.get("range"))

  if (!res.ok && res.status !== 206) {
    return new Response("Not found", { status: 404 })
  }

  const headers = new Headers({
    "Content-Type": res.headers.get("content-type") ?? meta.mimeType,
    "Accept-Ranges": "bytes",
    // El original no se cachea en el CDN: son los archivos pesados y el vídeo
    // viaja por trozos. Lo guarda el navegador y para.
    "Cache-Control": "private, max-age=3600",
    "X-Robots-Tag": "noindex, nofollow",
  })

  for (const cabecera of ["content-length", "content-range"]) {
    const valor = res.headers.get(cabecera)
    if (valor) headers.set(cabecera, valor)
  }

  if (descarga) {
    // El nombre viaja dos veces: ASCII a secas y UTF-8 para tildes y eñes.
    const ascii = meta.name.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "")
    headers.set(
      "Content-Disposition",
      `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(meta.name)}`
    )
  }

  return new Response(res.body, { status: res.status, headers })
}
