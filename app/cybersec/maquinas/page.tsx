import type { Metadata } from "next"
import { getMachines, getMachineStats } from "@/lib/machines"
import { MachinesExplorer } from "@/components/cybersec/machines-explorer"

export const metadata: Metadata = {
  title: "Máquinas",
  description:
    "Listado completo de máquinas de Hack The Box: resueltas y pendientes, con buscador por técnica, OS, dificultad y certificación.",
}

export default async function MachinesPage() {
  const machines = await getMachines()
  const stats = getMachineStats(machines)

  return (
    <main className="pt-14 pb-24">
      <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-10">
        <p className="rotulo">Hack The Box · Roadmap</p>
        <h1 className="mt-3 text-[clamp(1.6rem,3.4vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.02em]">
          Máquinas
        </h1>
        <p className="mt-5 max-w-[62ch] text-[17px] leading-[1.65] text-muted-foreground">
          El listado completo que estoy trabajando: las que ya he resuelto
          enlazan a mi writeup, las pendientes marcan el camino. Filtra por
          estado, sistema operativo, dificultad, certificación o busca por
          cualquier técnica.
        </p>

        <div aria-hidden className="cota mt-8 mb-10" />

        <MachinesExplorer machines={machines} stats={stats} />
      </div>
    </main>
  )
}
