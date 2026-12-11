import { cn } from "@/lib/utils"
import type { Capa } from "@/lib/pila"
import { InkReveal } from "@/components/ink-reveal"

/**
 * Carcasa de una capa de la pila.
 *
 * Todas las bandas se abren igual — cota, cornisa con rótulo y medida,
 * ordinal enorme al fondo y el claim — y a partir de ahí cada una enseña su
 * artefacto con la libertad que necesite. Esa repetición es lo que mantiene
 * unido un hexdump con una hoja de contactos; si cada banda se maquetara a su
 * aire, volvería a parecer tres sitios pegados.
 */

const ANCHO = "mx-auto w-full max-w-[1320px] px-6 sm:px-10"

export function CapaBanda({
  capa,
  children,
  /** `true` deja el artefacto a sangre, fuera del contenedor de 1320. */
  sangre = false,
  className,
}: {
  capa: Capa
  children: React.ReactNode
  sangre?: boolean
  className?: string
}) {
  return (
    <section id={capa.id} className={cn("pila-capa", className)}>
      <div aria-hidden className="pila-cota" />

      <div className={cn(ANCHO, "pt-14 sm:pt-20")}>
        {/* Cornisa: de qué capa vamos y su dato medido. */}
        <InkReveal>
          <div className="flex items-baseline justify-between gap-6 border-b border-[var(--ink-line)] pb-4">
            <span className="pila-rotulo">
              {capa.n} · {capa.nombre}
            </span>
            <span className="pila-medida">{capa.medida}</span>
          </div>
        </InkReveal>

        {/* El ordinal se solapa con el claim a propósito: numera la capa sin
            ocupar una fila propia. */}
        <InkReveal delay={70}>
          <div className="relative mt-10 sm:mt-14">
            <span
              aria-hidden
              className="pila-ordinal pointer-events-none absolute -top-6 -left-2 -z-10 sm:-top-10"
            >
              {capa.n}
            </span>
            <h2 className="pila-claim max-w-[18ch] pl-1 sm:max-w-[22ch]">
              {capa.claim}
            </h2>
          </div>
        </InkReveal>
      </div>

      <div className={cn("mt-12 sm:mt-16", sangre ? "w-full" : ANCHO)}>
        {children}
      </div>
    </section>
  )
}

/** Contenedor alineado con la cornisa, para el texto suelto de una capa. */
export function CapaTexto({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn(ANCHO, className)}>
      <div className="max-w-[58ch] text-[15px] leading-[1.7] text-[var(--ink-fg)]">
        {children}
      </div>
    </div>
  )
}

export { ANCHO as ANCHO_PILA }
