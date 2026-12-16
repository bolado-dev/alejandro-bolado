"use client"

import { useMemo, useState } from "react"
import { Lightbox, type LightboxItem } from "@/components/lightbox"
import { Play } from "@/components/icons/solar"
import { films, showreel } from "@/lib/gallery"

/**
 * Showreel grande arriba y el resto de piezas en rejilla. Como en fotografía, el
 * fotograma va en su color: la interfaz es la que se mantiene en blanco y negro.
 *
 * El rótulo y el titular los pone la página.
 */
export function FilmGallery() {
  const [index, setIndex] = useState<number | null>(null)

  const sequence = useMemo(
    () => [...(showreel ? [showreel] : []), ...films],
    []
  )
  const items: LightboxItem[] = sequence.map((f) => ({
    type: "video",
    src: f.src,
    embed: f.embed,
    poster: f.poster,
    title: f.title,
  }))

  if (sequence.length === 0) return null

  return (
    <>
      <div className="mt-12 space-y-5">
        {showreel && (
          <button
            onClick={() => setIndex(0)}
            className="group relative block aspect-video w-full overflow-hidden rounded-3xl border border-border bg-secondary"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={showreel.poster}
              alt={showreel.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-0 left-0 flex w-full items-center gap-4 p-6 text-left">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-background">
                <Play className="size-4 translate-x-px fill-current" />
              </span>
              <span>
                <span className="block text-[13px] text-muted-foreground">
                  {showreel.category}
                  {showreel.year ? ` · ${showreel.year}` : ""}
                </span>
                <span className="block text-[19px] font-medium tracking-[-0.02em]">
                  {showreel.title}
                </span>
              </span>
            </span>
          </button>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {films.map((f, i) => (
            <button
              key={f.title}
              onClick={() => setIndex((showreel ? 1 : 0) + i)}
              className="group relative block aspect-video w-full overflow-hidden rounded-3xl border border-border bg-secondary text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={f.poster}
                alt={f.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-xl bg-background">
                <Play className="size-3.5 translate-x-px fill-current" />
              </span>
              <span className="absolute bottom-4 left-4">
                <span className="block text-[13px] text-muted-foreground">
                  {f.category}
                </span>
                <span className="block font-medium">{f.title}</span>
              </span>
            </button>
          ))}
        </div>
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
