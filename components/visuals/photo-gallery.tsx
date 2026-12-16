"use client"

import { useState } from "react"
import { Lightbox, type LightboxItem } from "@/components/lightbox"
import { photos } from "@/lib/gallery"

/**
 * Las fotos, en mosaico. La interfaz es blanco y negro; las fotos no. Antes
 * entraban en escala de grises y solo recuperaban el color al pasar el ratón, lo
 * mismo que hacíamos con los logos de marca y por lo mismo dejamos de hacerlo:
 * una foto en gris deja de ser la foto.
 *
 * El componente es solo la rejilla; el rótulo y el titular los pone la página,
 * con la misma `Cabecera` que el resto del sitio.
 */
export function PhotoGallery() {
  const [index, setIndex] = useState<number | null>(null)

  const items: LightboxItem[] = photos.map((p) => ({
    type: "image",
    src: p.src,
    alt: p.alt,
    title: p.category ?? p.alt,
  }))

  if (photos.length === 0) return null

  return (
    <>
      <div className="mt-12 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
        {photos.map((p, i) => (
          <button
            key={p.src}
            onClick={() => setIndex(i)}
            className="group relative block w-full overflow-hidden rounded-3xl border border-border bg-secondary"
            style={{ aspectRatio: `${p.width} / ${p.height}` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.src}
              alt={p.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
            {p.category && (
              <span className="absolute bottom-4 left-4 rounded-lg bg-background px-2.5 py-1 text-[13px] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                {p.category}
              </span>
            )}
          </button>
        ))}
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
