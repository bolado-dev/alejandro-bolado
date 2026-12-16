import { Camera, Clapperboard, Target, User } from "@/components/icons/solar"
import { Fila, Seccion, TeselaIcono } from "@/components/seccion"
import { visualsServices, type VisualsService } from "@/lib/visuals"

const ICONOS = { User, Camera, Target, Clapperboard }

/**
 * Lo que se puede encargar, como filas de listado y no como tarjetas de agencia.
 *
 * Eran cuatro tarjetas de 8rem de padding con su icono grande y, debajo, un
 * bloque negro con "¿Tienes algo en mente?" y un botón. Cuatro filas dicen lo
 * mismo, y lo que de verdad hace falta —escribir— está dos secciones más abajo.
 */
export function Servicios({ area }: { area?: VisualsService["area"] }) {
  const servicios = area
    ? visualsServices.filter((s) => s.area === area)
    : visualsServices

  if (servicios.length === 0) return null

  return (
    <Seccion titulo="Servicios" id="servicios">
      <ul className="divide-y divide-border">
        {servicios.map((s) => {
          const Icon = ICONOS[s.icon]
          return (
            <li key={s.title}>
              <Fila
                nombre={s.title}
                tesela={
                  <TeselaIcono>
                    <Icon className="size-4" />
                  </TeselaIcono>
                }
              >
                <p>{s.desc}</p>
              </Fila>
            </li>
          )
        })}
      </ul>
    </Seccion>
  )
}
