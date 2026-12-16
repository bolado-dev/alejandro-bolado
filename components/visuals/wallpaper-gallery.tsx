"use client"

import { useMemo, useState } from "react"
import { Lightbox, type LightboxItem } from "@/components/lightbox"
import { wallpapers, wallpaperCategories } from "@/lib/wallpapers"
import { cn } from "@/lib/utils"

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

const FILTROS = ["Todos", ...wallpaperCategories]

/**
 * Los fondos, con su filtro por categoría. Los filtros son los mismos chips que
 * usa el buscador de /cybersec, no botones de marca; el rótulo y el titular los
 * pone la página.
 */
export function WallpaperGallery() {
  const [active, setActive] = useState("Todos")
  const [index, setIndex] = useState<number | null>(null)

  const filtered = useMemo(
    () =>
      active === "Todos"
        ? wallpapers
        : wallpapers.filter((wallpaper) => wallpaper.category === active),
    [active]
  )

  const items: LightboxItem[] = useMemo(
    () =>
      filtered.map((wallpaper) => ({
        type: "image",
        src: wallpaper.src,
        alt: wallpaper.title,
        title: `${wallpaper.title} · ${wallpaper.category} · ${wallpaper.width}×${wallpaper.height}`,
        download: wallpaper.src,
      })),
    [filtered]
  )

  if (wallpapers.length === 0) return null

  return (
    <>
      <div className="mt-10 flex flex-wrap gap-2">
        {FILTROS.map((filtro) => (
          <button
            key={filtro}
            type="button"
            aria-pressed={active === filtro}
            onClick={() => {
              setActive(filtro)
              setIndex(null)
            }}
            className={cn(
              "rounded-xl border px-3.5 py-1.5 text-[14px] transition-colors",
              active === filtro
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {filtro}
          </button>
        ))}
      </div>

      <p className="mt-6 text-[13px] text-muted-foreground">
        <span className="cifra">{filtered.length}</span>{" "}
        {filtered.length === 1 ? "fondo" : "fondos"}
      </p>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((wallpaper, i) => (
          <article
            key={wallpaper.src}
            className="group relative aspect-[16/9] overflow-hidden rounded-3xl border border-border bg-secondary"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={wallpaper.src}
              alt={wallpaper.title}
              loading={i < 6 ? "eager" : "lazy"}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />

            {/* El degradado es lo único que hay sobre la imagen: sin él, el pie
                no se lee en los fondos claros. */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 to-transparent" />

            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Abrir ${wallpaper.title}`}
              className="absolute inset-0 z-10"
            />

            <a
              href={wallpaper.src}
              download
              aria-label={`Descargar ${wallpaper.title}`}
              title={`Descargar ${wallpaper.title}`}
              onClick={(event) => event.stopPropagation()}
              className="absolute top-3 right-3 z-30 flex size-9 items-center justify-center rounded-xl border border-white/25 bg-black/35 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-black/55 focus-visible:opacity-100"
            >
              <DownloadIcon className="size-4" />
            </a>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-baseline justify-between gap-3 p-5 text-white">
              <p className="font-medium">{wallpaper.title}</p>
              <p className="cifra shrink-0 text-[12px] text-white/70">
                {wallpaper.width} × {wallpaper.height}
              </p>
            </div>
          </article>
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
