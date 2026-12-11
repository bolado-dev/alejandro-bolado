import { Areas } from "@/components/inicio/areas"
import { Ficha } from "@/components/inicio/ficha"
import { Identidad } from "@/components/inicio/identidad"
import { PieMinimo } from "@/components/inicio/pie"
import { Presentacion } from "@/components/inicio/presentacion"
import { Proyectos } from "@/components/inicio/proyectos"
import { ModeToggle } from "@/components/mode-toggle"
import { getMachines, getMachineStats } from "@/lib/machines"
import { getManualNav } from "@/lib/manual"
import { getAllWriteups } from "@/lib/writeups"

/**
 * La home es una sola columna de 640px: quién eres, en qué andas, qué has
 * hecho y dónde encontrarte. No hay portada ni titular a tamaño de cartel, y es
 * deliberado: el nombre ya lo dice el logo de arriba, y repetirlo a 4rem solo
 * añade una pantalla que hay que pasar antes de leer nada.
 *
 * Tampoco monta la cabecera pegajosa del resto del sitio: en esta página el
 * bloque de identidad hace de cabecera, y el conmutador de tema se queda
 * flotando en una esquina para no robarle sitio al texto.
 *
 * Las cifras se leen del contenido real en cada build, así que la portada no
 * puede desincronizarse de /cybersec.
 */
export default async function Page() {
  const [writeups, machineList, manual] = await Promise.all([
    getAllWriteups(),
    getMachines(),
    getManualNav(),
  ])
  const machines = getMachineStats(machineList)
  const manualPaginas = manual.reduce((total, s) => total + s.pages.length, 0)

  return (
    <>
      <div className="mx-auto w-full max-w-[640px] px-6 pt-20 pb-24 text-[17px] leading-[1.65] sm:pt-28">
        <div className="entra">
          <Identidad />
        </div>
        <div
          className="entra"
          style={{ "--d": "120ms" } as React.CSSProperties}
        >
          <Presentacion writeups={writeups.length} maquinas={machines.done} />
          <Ficha
            writeups={writeups.length}
            machines={machines}
            manual={manualPaginas}
          />
        </div>
        <div
          className="entra"
          style={{ "--d": "220ms" } as React.CSSProperties}
        >
          <Proyectos />
          <Areas writeups={writeups.length} machines={machines} />
        </div>
      </div>

      <PieMinimo />

      <div className="fixed right-5 bottom-5 z-50">
        <ModeToggle className="border border-border bg-background shadow-none" />
      </div>
    </>
  )
}
