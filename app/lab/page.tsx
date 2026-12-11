"use client"

/**
 * Banco de pruebas del 3D. Ruta temporal: existe solo para mirar la escena a
 * pantalla completa mientras se ajustan materiales y luces, y para que los
 * errores del subárbol de three salgan en el DOM — dentro del Canvas se los
 * come el error boundary y la pantalla se queda negra sin decir por qué.
 *
 * Se borra cuando la banda de Materia esté integrada en la home.
 */

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

const MateriaStage = dynamic(
  () => import("@/components/pila/scene/stage").then((m) => m.MateriaStage),
  { ssr: false }
)

function useErrorSink() {
  const [log, setLog] = useState<string[]>([])
  useEffect(() => {
    const push = (s: string) => setLog((l) => (l.includes(s) ? l : [...l, s]))
    const onErr = (e: ErrorEvent) => push(`error: ${e.message}`)
    const onRej = (e: PromiseRejectionEvent) =>
      push(`rejection: ${String(e.reason)}`)
    const original = console.error
    console.error = (...args: unknown[]) => {
      push(
        args.map((a) => (a instanceof Error ? a.message : String(a))).join(" ")
      )
      original(...args)
    }
    window.addEventListener("error", onErr)
    window.addEventListener("unhandledrejection", onRej)
    return () => {
      console.error = original
      window.removeEventListener("error", onErr)
      window.removeEventListener("unhandledrejection", onRej)
    }
  }, [])
  return log
}

export default function LabPage() {
  const log = useErrorSink()
  return (
    <div data-surface="ink" className="relative h-screen w-full bg-[#09090b]">
      <MateriaStage eager className="h-full w-full" />
      {log.length ? (
        <pre
          id="lab-errors"
          className="absolute top-0 left-0 z-50 max-h-[60vh] overflow-auto bg-black/85 p-3 font-mono text-[11px] whitespace-pre-wrap text-red-400"
        >
          {log.join("\n")}
        </pre>
      ) : null}
    </div>
  )
}
