import { CAPAS } from "@/lib/pila"
import { CapaBanda } from "@/components/pila/capa"
import { InkReveal } from "@/components/ink-reveal"

/**
 * Capa 02 — Silicio.
 *
 * Un firmware no se cuenta, se enseña. Esto es el `_BST` real de la DSDT del
 * MEDION 14 S1 OLED: a la izquierda lo que traía de fábrica, a la derecha lo
 * que carga el parche. Las líneas en azul son la diferencia, y la diferencia
 * entera es dejar de creerse un byte del EC que la propia firmware nunca pone.
 *
 * El código está transcrito del README del repo del proyecto
 * (bolado-dev/medion-14-s1-oled-linux), no inventado.
 */

type Linea = { t: string; marca?: "nueva" | "mala" }

const ANTES: Linea[] = [
  { t: "Method (_BST, 0, NotSerialized)" },
  { t: "{" },
  { t: "    ..." },
  { t: "    PKG1 [Zero] = (B1ST & 0x07)", marca: "mala" },
  { t: "    ..." },
  { t: "}" },
]

const DESPUES: Linea[] = [
  { t: "PKG1 [Zero] = (B1ST & 0x07)" },
  { t: "Local3 = (B1ST & 0x04)", marca: "nueva" },
  { t: "If ((ECWR & One))", marca: "nueva" },
  { t: "{" },
  { t: "    If ((BPCN < 0x64))", marca: "nueva" },
  { t: "    {" },
  { t: "        PKG1 [Zero] = (0x02 | Local3)", marca: "nueva" },
  { t: "    }" },
  { t: "    Else" },
  { t: "    {" },
  { t: "        PKG1 [Zero] = (Zero | Local3)", marca: "nueva" },
  { t: "    }" },
  { t: "}" },
  { t: "Else" },
  { t: "{" },
  { t: "    PKG1 [Zero] = (One | Local3)", marca: "nueva" },
  { t: "}" },
]

function Bloque({
  titulo,
  pie,
  lineas,
}: {
  titulo: string
  pie: string
  lineas: Linea[]
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--ink-line)] bg-[var(--ink-surface)]">
      <div className="flex items-baseline justify-between gap-4 border-b border-[var(--ink-line)] px-5 py-3.5">
        <span className="pila-rotulo">{titulo}</span>
        <span className="pila-medida">{pie}</span>
      </div>
      <pre className="overflow-x-auto px-5 py-5 text-[12.5px] leading-[1.75] font-[var(--font-mono)]">
        {lineas.map((l, i) => (
          <div
            key={i}
            className={
              l.marca === "nueva"
                ? "text-[var(--ink-accent)]"
                : l.marca === "mala"
                  ? "text-[var(--ink-fg-strong)]"
                  : "text-[var(--ink-fg-dim)]"
            }
          >
            {l.t || " "}
          </div>
        ))}
      </pre>
    </div>
  )
}

export function Silicio() {
  const capa = CAPAS.find((c) => c.id === "silicio")!

  return (
    <CapaBanda capa={capa}>
      <InkReveal>
        <div className="grid gap-5 lg:grid-cols-2">
          <Bloque
            titulo="DSDT de fábrica"
            pie="status: Discharging, siempre"
            lineas={ANTES}
          />
          <Bloque
            titulo="DSDT parcheada"
            pie="status: Charging"
            lineas={DESPUES}
          />
        </div>
      </InkReveal>

      <InkReveal delay={90}>
        <div className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-[1fr_auto]">
          <p className="max-w-[58ch] text-[15px] leading-[1.7] text-[var(--ink-fg)]">
            La batería cargaba y el porcentaje subía, pero el sistema decía
            «Discharging» para siempre: el EC nunca pone el bit de carga y{" "}
            <code className="font-[var(--font-mono)] text-[var(--ink-fg-strong)]">
              _BST
            </code>{" "}
            se lo creía. El parche deriva el estado de los dos campos del EC que
            sí son fiables —presencia de corriente y porcentaje— y se carga en
            caliente por initrd: la tabla corregida solo vive en RAM, sin tocar
            la BIOS. Al lado, el driver del teclado interno, con los scancodes
            corruptos y el LED de Bloq Mayús que nadie había implementado.
          </p>
          <a
            href="https://github.com/bolado-dev/medion-14-s1-oled-linux"
            target="_blank"
            rel="noreferrer"
            className="h-fit rounded-full border border-[var(--ink-line-strong)] px-5 py-2.5 text-[13px] whitespace-nowrap transition-colors hover:border-[var(--ink-accent)] hover:text-[var(--ink-accent)]"
          >
            El repo →
          </a>
        </div>
      </InkReveal>
    </CapaBanda>
  )
}
