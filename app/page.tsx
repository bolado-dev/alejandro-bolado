import { BottomBlur } from "@/components/bottom-blur"
import { SiteFooter } from "@/components/ui/site-footer"
import { Apertura } from "@/components/pila/apertura"
import { Materia } from "@/components/pila/materia"
import { Silicio } from "@/components/pila/silicio"
import { Maquina } from "@/components/pila/maquina"
import { Adversario } from "@/components/pila/adversario"
import { Producto } from "@/components/pila/producto"
import { Imagen } from "@/components/pila/imagen"

/**
 * La home es una sola pieza: un ascenso por las capas que van del átomo a la
 * imagen. No hay secciones de plantilla (Intro / Experiencia / Sobre mí /
 * Contacto) porque ese índice no distingue a nadie; el orden de aquí es una
 * afirmación, y cada banda la sostiene con su propio artefacto.
 *
 * El orden importa y no es cronológico ni de importancia: sube de lo físico a
 * lo visual, y es lo único que explica por qué un parche de ACPI y un retrato
 * caben en la misma página.
 */
export default function Page() {
  return (
    <div data-surface="ink" className="relative min-h-screen">
      <div aria-hidden className="ink-glow" />

      <div className="relative z-10">
        <Apertura />
        <Materia />
        <Silicio />
        <Maquina />
        <Adversario />
        <Producto />
        <Imagen />
        <div aria-hidden className="pila-cota" />
        <SiteFooter wordmark="bolado" />
      </div>

      <BottomBlur size="md" strength={18} hideWithin={460} />
    </div>
  )
}
