import { Fragment } from "react"

import { INTRO } from "@/lib/home-data"

/**
 * Presentación: los tres párrafos de entrada. El nombre y el oficio no se
 * repiten aquí porque los da la portada (`hero.tsx`); esta sección arranca ya
 * hablando, con el primer párrafo a cuerpo mayor para que haga de entradilla.
 */
export function Presentacion() {
  return (
    <section>
      <div className="space-y-5 text-[17px] leading-[1.6] text-muted-foreground">
        {INTRO.map((p, i) => (
          <p
            key={p.text}
            className={
              i === 0
                ? "text-[clamp(1.15rem,2.2vw,1.4rem)] leading-[1.5] text-foreground"
                : undefined
            }
          >
            <Resaltado text={p.text} strong={p.strong} />
          </p>
        ))}
      </div>
    </section>
  )
}

/**
 * Párrafo con fragmentos resaltados: las frases de `strong` se buscan literales
 * en el texto y se pintan al color de primer plano, que es el único recurso que
 * queda para destacar cuando no hay acento de color. Si una frase no aparece se
 * ignora sin romper nada.
 *
 * Es la misma lógica que `components/home/prose.tsx`, copiada aquí para que la
 * home nueva no dependa de los tokens --ink-* de la superficie antigua.
 */
function Resaltado({ text, strong = [] }: { text: string; strong?: string[] }) {
  const hits = strong
    .map((s) => ({ s, i: text.indexOf(s) }))
    .filter((h) => h.i >= 0)
    .sort((a, b) => a.i - b.i)

  const parts: React.ReactNode[] = []
  let cursor = 0
  for (const { s, i } of hits) {
    if (i < cursor) continue // solapado: nos quedamos con el primero
    if (i > cursor) parts.push(text.slice(cursor, i))
    parts.push(
      <strong key={`${s}-${i}`} className="font-medium text-foreground">
        {s}
      </strong>
    )
    cursor = i + s.length
  }
  if (cursor < text.length) parts.push(text.slice(cursor))

  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
    </>
  )
}
