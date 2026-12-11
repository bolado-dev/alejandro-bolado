"use client"

import { useMemo, useState } from "react"
import { Reveal, StaggerReveal } from "@/components/animated/reveal"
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

const FILTERS = ["Todos", ...wallpaperCategories]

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
    <section id="wallpapers" className="px-6 pt-36 pb-24 md:pt-44 md:pb-32">
      <div className="mx-auto max-w-6xl">
        <Reveal y={20}>
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-sm bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
              Wallpapers · {wallpapers.length} fondos
            </span>
            <h1 className="visuals-display mt-6 text-[clamp(2.75rem,7vw,5.5rem)] leading-[1.02] text-balance">
              Wallpapers para tu escritorio
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Una colección de fondos propios en alta resolución: coches, macOS,
              piezas abstractas y arte digital. Abre cualquiera para verla a
              pantalla completa o descargarla.
            </p>
          </div>
        </Reveal>

        <Reveal y={16} delay={0.08}>
          <div className="mt-10 flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={active === filter}
                onClick={() => {
                  setActive(filter)
                  setIndex(null)
                }}
                className={cn(
                  "rounded-sm border px-4 py-2 text-sm transition-colors",
                  active === filter
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {filter}
              </button>
            ))}
          </div>
        </Reveal>

        <StaggerReveal
          key={active}
          selector="[data-wallpaper]"
          className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.06}
          y={20}
          once
        >
          {filtered.map((wallpaper, i) => (
            <article
              key={wallpaper.src}
              data-wallpaper
              className="group relative aspect-[16/9] overflow-hidden rounded-3xl border border-border bg-secondary"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={wallpaper.src}
                alt={wallpaper.title}
                loading={i < 6 ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

              <button
                type="button"
                onClick={() => setIndex(i)}
                data-cursor-label="Ver"
                aria-label={`Abrir ${wallpaper.title}`}
                className="absolute inset-0 z-10"
              />

              <span className="pointer-events-none absolute top-4 left-4 z-20 rounded-sm bg-black/35 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-white/90 uppercase backdrop-blur-sm">
                {wallpaper.category}
              </span>

              <a
                href={wallpaper.src}
                download
                aria-label={`Descargar ${wallpaper.title}`}
                title={`Descargar ${wallpaper.title}`}
                onClick={(event) => event.stopPropagation()}
                className="absolute top-3 right-3 z-30 flex h-9 w-9 items-center justify-center rounded-sm border border-white/25 bg-black/35 text-white opacity-0 backdrop-blur-sm transition hover:bg-black/55 focus-visible:opacity-100 group-hover:opacity-100"
              >
                <DownloadIcon className="h-4 w-4" />
              </a>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 text-white">
                <p className="text-base font-medium tracking-tight">
                  {wallpaper.title}
                </p>
                <p className="mt-1 text-[11px] tracking-[0.16em] text-white/60 uppercase">
                  {wallpaper.width} × {wallpaper.height}
                </p>
              </div>
            </article>
          ))}
        </StaggerReveal>
      </div>

      <Lightbox
        items={items}
        index={index}
        onClose={() => setIndex(null)}
        onIndexChange={setIndex}
      />
    </section>
  )
}
