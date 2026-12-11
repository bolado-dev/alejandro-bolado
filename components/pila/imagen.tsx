import { CAPAS } from "@/lib/pila"
import { photos, showreel } from "@/lib/gallery"
import { CapaBanda } from "@/components/pila/capa"
import { InkReveal } from "@/components/ink-reveal"

/**
 * Capa 06 — Imagen.
 *
 * El cierre de la pila: lo que pasa cuando se cierra el portátil. Se monta
 * como hoja de contactos porque es el objeto del fotógrafo y porque rima con
 * las marcas de registro del resto del sitio.
 *
 * OJO — esta banda está servida con lo único real que hay en el repo: una
 * foto en public/photography y el showreel. `lib/gallery.ts` sigue teniendo
 * placeholders (01.jpg … 06.jpg, "Proyecto en movimiento") que NO se pintan
 * aquí a propósito: se filtran los archivos que no existen, porque una hoja de
 * contactos con huecos inventados es peor que una corta. En cuanto entren las
 * fotos de verdad en public/photography, la rejilla crece sola.
 */

/** Solo lo que está realmente en public/: el resto de gallery.ts es relleno. */
const REALES = new Set(["/photography/01.webp"])

export function Imagen() {
  const capa = CAPAS.find((c) => c.id === "imagen")!
  const fotos = photos.filter((p) => REALES.has(p.src))
  const tieneReel = Boolean(showreel?.src)

  return (
    <CapaBanda capa={capa}>
      <InkReveal>
        <div className="grid gap-5 lg:grid-cols-3">
          {tieneReel ? (
            <figure className="lg:col-span-2">
              <video
                src={showreel!.src}
                poster={showreel!.poster}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                aria-label="Showreel"
                className="aspect-[16/9] w-full rounded-[1.75rem] border border-[var(--ink-line)] object-cover"
              />
              <figcaption className="pila-medida mt-3 flex justify-between">
                <span>Showreel</span>
                <span>{showreel!.year}</span>
              </figcaption>
            </figure>
          ) : null}

          {fotos.map((f) => (
            <figure key={f.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={f.src}
                alt={f.alt}
                loading="lazy"
                className="h-full w-full rounded-[1.75rem] border border-[var(--ink-line)] object-cover"
              />
              <figcaption className="pila-medida mt-3">{f.category}</figcaption>
            </figure>
          ))}
        </div>
      </InkReveal>

      <InkReveal delay={90}>
        <div className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-[1fr_auto]">
          <p className="max-w-[58ch] text-[15px] leading-[1.7] text-[var(--ink-fg)]">
            Fotografía y filmmaking. La otra mitad del trabajo, y la que explica
            por qué el resto del sitio está encuadrado como está: retrato,
            calle, paisaje y vídeo, de la idea al montaje.
          </p>
          <a
            href="/visuals"
            className="h-fit rounded-full border border-[var(--ink-line-strong)] px-5 py-2.5 text-[13px] whitespace-nowrap transition-colors hover:border-[var(--ink-accent)] hover:text-[var(--ink-accent)]"
          >
            Ver la galería →
          </a>
        </div>
      </InkReveal>
    </CapaBanda>
  )
}
