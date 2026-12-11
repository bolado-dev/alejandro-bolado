"use client"

import dynamic from "next/dynamic"

import { CAPAS } from "@/lib/pila"
import { CapaBanda } from "@/components/pila/capa"
import { PINS_A, PINS_B } from "@/components/pila/scene/pcb-texture"

/**
 * Capa 01 — Materia.
 *
 * La placa no es una foto ni un icono: es geometría real, con sus medidas y su
 * pinout, iluminada en un plató. Es lo primero que se ve después de la portada
 * porque es lo que ningún portfolio de desarrollador tiene, y porque fija el
 * tono: aquí las cosas se enseñan, no se enumeran.
 *
 * El canvas se carga aparte (`ssr: false`) y no se monta hasta que la banda se
 * acerca al viewport: three + drei + postprocessing son ~450 KB y no pueden
 * entrar en la primera pintura de la home.
 */

const MateriaStage = dynamic(
  () => import("@/components/pila/scene/stage").then((m) => m.MateriaStage),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full animate-pulse bg-[var(--ink-surface)]/40" />
    ),
  },
)

export function Materia() {
  const capa = CAPAS.find((c) => c.id === "materia")!

  return (
    <CapaBanda capa={capa} sangre>
      <div className="relative">
        <div className="h-[clamp(380px,62vh,680px)] w-full">
          <MateriaStage className="h-full w-full" />
        </div>

        {/* Cota del pinout: los 30 nombres reales, los mismos que lee la
            serigrafía del modelo. No es decoración, es el dato de la placa. */}
        <div className="mx-auto mt-8 w-full max-w-[1320px] px-6 sm:px-10">
          <div className="grid gap-x-10 gap-y-6 sm:grid-cols-[1fr_auto]">
            <p className="max-w-[52ch] text-[15px] leading-[1.7] text-[var(--ink-fg)]">
              ESP32-WROOM-32 sobre DevKit v1. Modelada a medidas reales —placa
              de 52 × 28 × 1,6 mm, paso de 2,54, módulo de 25,5 × 18— y
              renderizada en el navegador: la serigrafía y los 30 pines salen de
              las mismas constantes, así que ni un pad está puesto a ojo.
            </p>

            <div className="pila-medida flex flex-col gap-1.5 sm:text-right">
              <span className="flex flex-wrap gap-x-1.5 sm:justify-end">
                {PINS_A.map((p) => (
                  <span key={`a-${p}`}>{p}</span>
                ))}
              </span>
              <span className="flex flex-wrap gap-x-1.5 text-[var(--ink-line-strong)] sm:justify-end">
                {PINS_B.map((p) => (
                  <span key={`b-${p}`}>{p}</span>
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </CapaBanda>
  )
}
