import type { Metadata } from "next"
import { getMachines, getMachineStats } from "@/lib/machines"
import { MachinesExplorer } from "@/components/cybersec/machines-explorer"
import { Ancho, Cabecera } from "@/components/pagina"
import { Rastro } from "@/components/rastro"

export const metadata: Metadata = {
  title: "Máquinas",
  description:
    "Listado completo de máquinas de Hack The Box: resueltas y pendientes, con buscador por técnica, OS, dificultad y certificación.",
}

export default async function MachinesPage() {
  const machines = await getMachines()
  const stats = getMachineStats(machines)

  return (
    <main className="pt-16 pb-24">
      <Ancho className="entra">
        <Rastro className="mb-14" />
        <Cabecera rotulo="Hack The Box · Roadmap" titulo="Máquinas">
          <p>
            El listado completo que estoy trabajando: las que ya he resuelto
            enlazan a mi writeup, las pendientes marcan el camino. Filtra por
            estado, sistema operativo, dificultad, certificación o busca por
            cualquier técnica.
          </p>
        </Cabecera>

        <MachinesExplorer machines={machines} stats={stats} />
      </Ancho>
    </main>
  )
}
