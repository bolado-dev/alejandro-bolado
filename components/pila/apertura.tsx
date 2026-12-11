import { CAPAS, TESIS } from "@/lib/pila"
import { InkReveal, InkStagger } from "@/components/ink-reveal"
import { ANCHO_PILA } from "@/components/pila/capa"

/**
 * Portada.
 *
 * No hay banner con foto ni "hola, soy X y hago Y". Hay una afirmación —
 * concreta y comprobable por todo lo que viene debajo — y el índice de las
 * seis capas, que hace de sumario y de navegación a la vez. Quien llega sabe
 * en dos segundos qué va a encontrar y en qué orden.
 */
export function Apertura() {
  return (
    <header className="relative overflow-hidden">
      <div className={`${ANCHO_PILA} pt-24 pb-16 sm:pt-36 sm:pb-24`}>
        <InkReveal>
          <p className="pila-rotulo">{TESIS.nombre}</p>
        </InkReveal>

        <InkReveal delay={80}>
          <h1 className="pila-registro mt-8 max-w-[16ch] text-[clamp(2.6rem,8.2vw,6.5rem)] leading-[0.98] font-[var(--font-serif)] tracking-[-0.025em] text-[var(--ink-fg-strong)]">
            {TESIS.linea1}
            <br />
            <span className="text-[var(--ink-fg-dim)]">{TESIS.linea2}</span>
          </h1>
        </InkReveal>

        <InkReveal delay={160}>
          <p className="pila-medida mt-10">{TESIS.pie}</p>
        </InkReveal>

        {/* Índice de capas: sumario y navegación. Las seis de un vistazo. */}
        <InkStagger
          className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-[var(--ink-line)] bg-[var(--ink-line)] sm:mt-24 sm:grid-cols-2 lg:grid-cols-3"
          step={60}
        >
          {CAPAS.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="group flex items-baseline justify-between gap-4 bg-[var(--ink-bg)] px-6 py-7 transition-colors hover:bg-[var(--ink-surface)]"
            >
              <span className="min-w-0">
                <span className="pila-rotulo block">{c.n}</span>
                <span className="mt-2 block text-[1.15rem] text-[var(--ink-fg-strong)]">
                  {c.nombre}
                </span>
                <span className="mt-1 block truncate text-[13px] text-[var(--ink-fg-dim)]">
                  {c.claim}
                </span>
              </span>
              <span
                aria-hidden
                className="shrink-0 text-[var(--ink-line-strong)] transition-colors group-hover:text-[var(--ink-accent)]"
              >
                ↓
              </span>
            </a>
          ))}
        </InkStagger>
      </div>
    </header>
  )
}
