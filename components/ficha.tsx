import type { MachineStats } from "@/lib/machines"

/**
 * Ficha de datos: lo que hay publicado, en cifras y en monoespaciada.
 *
 * Es el bloque que más separa esta página de cualquier otra columna de texto:
 * se lee como la hoja de características de un plano, no como una sección de
 * portfolio. Los números salen del contenido real, así que la ficha es
 * verdadera por construcción.
 */
export function Ficha({
  writeups,
  machines,
  manual,
}: {
  writeups: number
  machines: MachineStats
  manual: number
}) {
  const datos = [
    { rotulo: "Writeups", valor: String(writeups) },
    { rotulo: "Máquinas", valor: `${machines.done}/${machines.total}` },
    { rotulo: "Manual", valor: `${manual} pág.` },
  ]

  return (
    <dl className="mt-12 grid grid-cols-3 divide-x divide-border border-y border-border">
      {datos.map((d, i) => (
        <div key={d.rotulo} className={i === 0 ? "py-4 pr-4" : "px-4 py-4"}>
          <dt className="rotulo">{d.rotulo}</dt>
          <dd className="cifra mt-1.5 text-[1.5rem] leading-none">{d.valor}</dd>
        </div>
      ))}
    </dl>
  )
}
