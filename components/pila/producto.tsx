import { CAPAS } from "@/lib/pila"
import { PROJECTS } from "@/lib/home-data"
import { CapaBanda } from "@/components/pila/capa"
import { InkReveal, InkStagger } from "@/components/ink-reveal"

/**
 * Capa 05 — Producto.
 *
 * Lo que llega a manos de alguien. Se sirve de `PROJECTS`, que ya existía, y
 * cambia la rejilla de tarjetas iguales por un ritmo: la primera pieza va a
 * doble ancho y las demás alternan, para que la banda se lea como una página
 * compuesta y no como un listado paginado.
 */
export function Producto() {
  const capa = CAPAS.find((c) => c.id === "producto")!

  return (
    <CapaBanda capa={capa}>
      <InkStagger
        className="grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-6"
        step={80}
      >
        {PROJECTS.map((p, i) => {
          // La primera ocupa el ancho entero; a partir de ahí, pares de 3 y
          // una suelta de 2 cuando toca, para romper la cuadrícula.
          const span = i === 0 ? "md:col-span-6" : "md:col-span-3"
          const ancho = i === 0

          return (
            <article key={p.title} className={`flex flex-col ${span}`}>
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.image}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  className={`mb-6 w-full rounded-[1.75rem] border border-[var(--ink-line)] object-cover ${
                    ancho ? "aspect-[21/9]" : "aspect-[16/10]"
                  }`}
                />
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {p.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.icon}
                      alt=""
                      aria-hidden
                      className="size-11 shrink-0 rounded-2xl border border-[var(--ink-line-strong)]"
                    />
                  ) : null}
                  <h3
                    className={`truncate text-[var(--ink-fg-strong)] ${
                      ancho ? "text-[1.75rem]" : "text-[1.3rem]"
                    }`}
                  >
                    {p.title}
                  </h3>
                </div>
                <span className="pila-medida shrink-0">{p.year}</span>
              </div>

              <p
                className={`mt-4 leading-[1.7] text-[var(--ink-fg)] ${
                  ancho ? "max-w-[78ch] text-[16px]" : "text-[14.5px]"
                }`}
              >
                {p.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {p.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-[var(--ink-line-strong)] px-3 py-1 text-[12.5px] text-[var(--ink-fg-dim)]"
                  >
                    {s}
                  </span>
                ))}
                {p.live ? (
                  <a
                    href={p.live}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[var(--ink-accent)] px-3.5 py-1 text-[12.5px] text-[var(--ink-accent)] transition-opacity hover:opacity-80"
                  >
                    Live ↗
                  </a>
                ) : null}
                {p.repo ? (
                  <a
                    href={p.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[var(--ink-line-strong)] px-3.5 py-1 text-[12.5px] transition-colors hover:border-[var(--ink-accent)] hover:text-[var(--ink-accent)]"
                  >
                    GitHub ↗
                  </a>
                ) : null}
              </div>
            </article>
          )
        })}
      </InkStagger>

      <InkReveal delay={120}>
        <p className="mt-14 max-w-[58ch] text-[15px] leading-[1.7] text-[var(--ink-fg)]">
          Cinco en marcha: una app de motor, un notch para bspwm, la web de un
          club de entrenamiento, una capa de compatibilidad para correr un
          título de consola en PC y los arreglos de Linux de un portátil que
          venía a medias.
        </p>
      </InkReveal>
    </CapaBanda>
  )
}
