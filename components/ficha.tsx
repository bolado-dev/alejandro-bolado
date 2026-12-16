import type { MachineStats } from "@/lib/machines"

/**
 * Tira de cifras: el dato en mono y su etiqueta al lado. Es el único sitio del
 * sitio donde un número se lee antes que una palabra, y aun así va al cuerpo del
 * texto, no a tamaño de cartel.
 */
export function Cifras({
  datos,
}: {
  datos: { etiqueta: string; valor: string }[]
}) {
  return (
    <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
      {datos.map((d) => (
        <div key={d.etiqueta} className="flex items-baseline gap-2">
          <dd className="cifra font-medium">{d.valor}</dd>
          <dt className="text-muted-foreground">{d.etiqueta}</dt>
        </div>
      ))}
    </dl>
  )
}

/**
 * Lo que hay publicado, en tres cifras. Salen del contenido real en cada build,
 * así que la página no puede prometer un número que la sección no cumple.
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
  return (
    <Cifras
      datos={[
        { etiqueta: "writeups", valor: String(writeups) },
        {
          etiqueta: "máquinas resueltas",
          valor: `${machines.done}/${machines.total}`,
        },
        { etiqueta: "páginas de manual", valor: String(manual) },
      ]}
    />
  )
}
