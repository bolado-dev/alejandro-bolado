import { Fila, Seccion, TeselaIcono } from "@/components/seccion"
import { Camera, Terminal } from "@/components/icons/solar"
import type { MachineStats } from "@/lib/machines"

/**
 * Las dos mitades del sitio. Las cifras salen del contenido real, igual que en
 * la presentación, así que la portada nunca promete un número que la sección
 * no cumple.
 */
export function Areas({
  writeups,
  machines,
}: {
  writeups: number
  machines: MachineStats
}) {
  return (
    <Seccion titulo="Secciones" ordinal="02" dato="Dos mitades">
      <ul className="divide-y divide-border">
        <li>
          <Fila
            href="/cybersec"
            nombre="Cybersec"
            dato={`${writeups} writeups · ${machines.done}/${machines.total} máquinas`}
            tesela={
              <TeselaIcono>
                <Terminal className="size-4" />
              </TeselaIcono>
            }
          >
            <p>
              Writeups de Hack The Box y un manual técnico de ciberseguridad.
            </p>
          </Fila>
        </li>
        <li>
          <Fila
            href="/visuals"
            nombre="Bolado Visuals"
            dato="Fotografía · Filmmaking"
            tesela={
              <TeselaIcono>
                <Camera className="size-4" />
              </TeselaIcono>
            }
          >
            <p>La otra mitad: fotografía, filmmaking y wallpapers.</p>
          </Fila>
        </li>
      </ul>
    </Seccion>
  )
}
