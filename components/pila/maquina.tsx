import { CAPAS } from "@/lib/pila"
import { CapaBanda } from "@/components/pila/capa"
import { InkReveal } from "@/components/ink-reveal"

/**
 * Capa 03 — Máquina.
 *
 * El escritorio propio. La captura de island va a sangre y grande porque la
 * pieza ES visual; debajo, solo los tres datos que explican por qué no es una
 * barra de estado más: se dibuja con cairo a 60 fps, se repliega para
 * devolver la pantalla, y las transiciones son muelles amortiguados porque el
 * destino puede cambiar a mitad de animación.
 */

const DATOS = [
  { k: "Dibujo", v: "GTK 3 + cairo, 60 fps" },
  { k: "Reposo", v: "replegado, 0 píxeles robados" },
  { k: "Transición", v: "muelle amortiguado, destino variable" },
]

export function Maquina() {
  const capa = CAPAS.find((c) => c.id === "maquina")!

  return (
    <CapaBanda capa={capa} sangre>
      <InkReveal>
        <div className="mx-auto w-full max-w-[1320px] px-6 sm:px-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/projects/island/screenshot.webp"
            alt="island desplegado sobre el escritorio, con el panel de notificaciones abierto"
            loading="lazy"
            className="w-full rounded-[2rem] border border-[var(--ink-line)] object-cover"
          />
        </div>
      </InkReveal>

      <InkReveal delay={90}>
        <div className="mx-auto mt-10 w-full max-w-[1320px] px-6 sm:px-10">
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[1fr_auto]">
            <p className="max-w-[58ch] text-[15px] leading-[1.7] text-[var(--ink-fg)]">
              island: un notch para bspwm con la mecánica del Dynamic Island.
              Una ventana GTK transparente que se dibuja con cairo en vez de ser
              una barra, y que se repliega para devolverle la pantalla entera a
              las ventanas. Trae lanzador, calendario y paneles de wifi, energía
              y mosaico.
            </p>

            <dl className="flex flex-col gap-3">
              {DATOS.map((d) => (
                <div
                  key={d.k}
                  className="flex items-baseline gap-4 border-b border-[var(--ink-line)] pb-3 lg:justify-end"
                >
                  <dt className="pila-rotulo">{d.k}</dt>
                  <dd className="pila-medida">{d.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <a
            href="https://github.com/bolado-dev/island"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-block rounded-full border border-[var(--ink-line-strong)] px-5 py-2.5 text-[13px] transition-colors hover:border-[var(--ink-accent)] hover:text-[var(--ink-accent)]"
          >
            El repo →
          </a>
        </div>
      </InkReveal>
    </CapaBanda>
  )
}
