"use client"

import { useMemo, useState } from "react"

import { Lightbox, type LightboxItem } from "@/components/lightbox"
import { Play } from "@/components/icons/solar"
import { cn } from "@/lib/utils"
import { type Archivo, duracionLegible, pesoLegible } from "@/lib/entregas"

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
    </svg>
  )
}

/**
 * La rejilla de una entrega: a sangre y sin recortar.
 *
 * Es la única parte del sitio que no se mete en los 1200px: aquí el contenido
 * es la imagen, no el texto, y un cliente que abre su entrega quiere verla
 * grande. Por lo mismo es mampostería y no una parrilla de teselas iguales: un
 * reel vertical metido en un 4:3 se queda sin cabeza ni pies.
 *
 * Las miniaturas y los vídeos no apuntan a Drive, sino a la ruta del propio
 * dominio que los baja con la cuenta de servicio. El cliente no necesita cuenta
 * de Google ni ver una pantalla de permisos.
 */
export function Galeria({
  base,
  archivos,
}: {
  /** `/clientes/<slug>/archivo` */
  base: string
  archivos: Archivo[]
}) {
  const [index, setIndex] = useState<number | null>(null)
  // Drive tarda un rato en generar la miniatura de un vídeo recién subido. Sin
  // esto, el cliente vería el icono de imagen rota en su propia entrega.
  const [sinMiniatura, setSinMiniatura] = useState<Record<string, boolean>>({})

  const media = useMemo(
    () => archivos.filter((a) => a.tipo === "imagen" || a.tipo === "video"),
    [archivos]
  )

  const items: LightboxItem[] = useMemo(
    () =>
      media.map((a) => ({
        type: a.tipo === "video" ? "video" : "image",
        // La foto se abre en la versión grande de la miniatura, no en el
        // original: un RAW de 40 MB tarda demasiado en abrir y la descarga ya
        // da el archivo tal cual. El vídeo sí va entero, con su Range.
        src:
          a.tipo === "video"
            ? `${base}/${a.id}?v=full&t=${a.token}`
            : `${base}/${a.id}?v=thumb&w=2048&t=${a.token}`,
        poster:
          a.tipo === "video"
            ? `${base}/${a.id}?v=thumb&w=1600&t=${a.token}`
            : undefined,
        alt: a.nombre,
        title: [a.nombre, pesoLegible(a.peso)].filter(Boolean).join(" · "),
        download: `${base}/${a.id}?v=full&dl=1&t=${a.token}`,
      })),
    [media, base]
  )

  if (media.length === 0) return null

  return (
    <>
      <div
        className={cn(
          "mt-6 gap-4",
          // Por el mismo motivo que las carpetas: tres columnas para dos fotos
          // las deja enanas y descolgadas a la izquierda.
          media.length <= 1
            ? "columns-1"
            : media.length === 2
              ? "columns-1 sm:columns-2"
              : media.length <= 5
                ? "columns-1 sm:columns-2 lg:columns-3"
                : "columns-1 sm:columns-2 lg:columns-3 2xl:columns-4"
        )}
      >
        {media.map((a, i) => {
          const roto = sinMiniatura[a.id]
          const pie = [
            a.tipo === "video" ? duracionLegible(a.duracion) : undefined,
            pesoLegible(a.peso),
          ]
            .filter(Boolean)
            .join(" · ")

          return (
            <article
              key={a.id}
              className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-border bg-secondary"
              // Reserva el hueco antes de que cargue la miniatura: sin esto la
              // mampostería baila entera cada vez que entra una imagen.
              style={
                a.width && a.height
                  ? { aspectRatio: `${a.width} / ${a.height}` }
                  : undefined
              }
            >
              {roto ? (
                <span className="flex aspect-[4/3] items-center justify-center px-8 text-center text-[14px] text-muted-foreground">
                  {a.nombre}
                </span>
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${base}/${a.id}?v=thumb&w=1600&t=${a.token}`}
                    alt={a.nombre}
                    loading={i < 8 ? "eager" : "lazy"}
                    onError={() =>
                      setSinMiniatura((previo) => ({ ...previo, [a.id]: true }))
                    }
                    className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />

                  {/* Lo único que va sobre la imagen: sin el degradado, el pie
                      no se lee en las fotos claras. */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                </>
              )}

              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Abrir ${a.nombre}`}
                className="absolute inset-0 z-10"
              />

              {a.tipo === "video" && (
                <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-background/90 backdrop-blur-sm">
                    <Play className="size-5 translate-x-px fill-current" />
                  </span>
                </span>
              )}

              <a
                href={`${base}/${a.id}?v=full&dl=1&t=${a.token}`}
                download
                aria-label={`Descargar ${a.nombre}`}
                title={`Descargar ${a.nombre}`}
                onClick={(event) => event.stopPropagation()}
                className="absolute top-3 right-3 z-30 flex size-9 items-center justify-center rounded-xl border border-white/25 bg-black/35 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-black/55 focus-visible:opacity-100"
              >
                <DownloadIcon className="size-4" />
              </a>

              {!roto && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-baseline justify-between gap-3 p-4 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <p className="min-w-0 truncate text-[14px] font-medium">
                    {a.nombre}
                  </p>
                  {pie && (
                    <p className="cifra shrink-0 text-[12px] text-white/70">
                      {pie}
                    </p>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>

      <Lightbox
        items={items}
        index={index}
        onClose={() => setIndex(null)}
        onIndexChange={setIndex}
      />
    </>
  )
}
