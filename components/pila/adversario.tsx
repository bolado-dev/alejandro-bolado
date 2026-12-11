import atlas from "@/content/machine-atlas.json"
import { getMachines } from "@/lib/machines"
import { CapaBanda } from "@/components/pila/capa"
import { CAPAS } from "@/lib/pila"
import { InkReveal } from "@/components/ink-reveal"

/**
 * Capa 04 — Adversario.
 *
 * Las 305 máquinas de Hack The Box, todas a la vez. Las 51 resueltas van a
 * color y enlazan a su writeup; las 254 que quedan se apagan pero siguen ahí,
 * porque la proporción ES el contenido: cuánto hay hecho y cuánto no, de un
 * vistazo y sin un solo adjetivo.
 *
 * Se pinta recortando un único atlas (535 KB) en vez de 305 PNG de 300 px
 * (23 MB y 305 peticiones). El índice del atlas lo fija
 * `scripts/build-machine-atlas.mjs`; aquí solo se consulta, nunca se recalcula
 * el orden, para que una celda no pueda acabar enseñando otra máquina.
 */

const indice = new Map(atlas.slugs.map((s, i) => [s, i]))

/** Posición del recorte, en porcentaje, para una celda del atlas. */
function recorte(i: number) {
  const col = i % atlas.cols
  const row = Math.floor(i / atlas.cols)
  return {
    backgroundPosition: `${(col * 100) / (atlas.cols - 1)}% ${
      (row * 100) / (atlas.rows - 1)
    }%`,
  }
}

export async function Adversario() {
  const capa = CAPAS.find((c) => c.id === "adversario")!
  const machines = await getMachines()

  // Solo las que están en el atlas: si falta un avatar, la máquina no tiene
  // celda, y es mejor eso que un hueco negro sin explicación.
  const celdas = machines.filter((m) => indice.has(m.slug))
  const hechas = celdas.filter((m) => m.done).length

  return (
    <CapaBanda capa={capa}>
      <InkReveal>
        <div
          className="muro"
          style={
            {
              "--atlas": "url(/machines/atlas.webp)",
              "--cols": atlas.cols,
              "--rows": atlas.rows,
            } as React.CSSProperties
          }
        >
          {celdas.map((m) => {
            const estilo = { ...recorte(indice.get(m.slug)!) }
            const común = {
              className: "muro-celda",
              "data-done": String(m.done),
              style: estilo,
            } as const

            return m.done && m.writeup ? (
              <a
                key={m.slug}
                href={m.writeup}
                title={`${m.name} · ${m.os} · ${m.difficulty} — leer writeup`}
                aria-label={`Writeup de ${m.name}`}
                {...común}
              />
            ) : (
              <span
                key={m.slug}
                aria-hidden
                title={`${m.name} · ${m.os} · ${m.difficulty}`}
                {...común}
              />
            )
          })}
        </div>
      </InkReveal>

      {/* El muro ya vive dentro del contenedor de la banda, así que este pie
          no vuelve a envolverse: solo se alinea con él. */}
      <div className="mt-10 flex flex-wrap items-baseline gap-x-8 gap-y-3">
        <p className="max-w-[52ch] text-[15px] leading-[1.7] text-[var(--ink-fg)]">
          Cada cuadro es una máquina de Hack The Box. Las{" "}
          <strong className="font-medium text-[var(--ink-fg-strong)]">
            {hechas} encendidas
          </strong>{" "}
          están resueltas y llevan a su writeup; las {celdas.length - hechas}{" "}
          apagadas siguen esperando.
        </p>
        <a
          href="/cybersec"
          className="rounded-full border border-[var(--ink-line-strong)] px-5 py-2.5 text-[13px] whitespace-nowrap transition-colors hover:border-[var(--ink-accent)] hover:text-[var(--ink-accent)]"
        >
          El manual y los writeups →
        </a>
      </div>
    </CapaBanda>
  )
}
