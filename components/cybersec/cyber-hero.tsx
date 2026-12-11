import { Ficha } from "@/components/ficha"
import type { MachineStats } from "@/lib/machines"

/**
 * Cabecera de la sección, en el mismo idioma que la portada del sitio: rótulo
 * técnico, titular al peso de los demás y la ficha de cifras debajo.
 *
 * Antes era un cartel de 6rem con las cifras en grande. Funcionaba cuando la
 * home también gritaba; ahora desentonaba con una portada que entra hablando.
 */
export function CyberHero({
  writeups,
  machines,
  manualPages,
}: {
  writeups: number
  machines: MachineStats
  manualPages: number
}) {
  return (
    <header>
      <p className="text-[0.9em] text-muted-foreground">Ciberseguridad</p>
      <h1 className="mt-3 text-[clamp(1.6rem,3.4vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.02em]">
        Del recon a root
      </h1>
      <p className="mt-5 text-muted-foreground">
        Seguridad ofensiva: resoluciones de máquinas de Hack The Box y un manual
        técnico de referencia. Enumeración, explotación, post-explotación y
        escalada de privilegios.
      </p>

      <Ficha writeups={writeups} machines={machines} manual={manualPages} />
    </header>
  )
}
