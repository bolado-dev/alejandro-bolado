import { Fila, Seccion } from "@/components/inicio/seccion"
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
              <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] border border-border bg-secondary">
                <Terminal className="size-4" />
              </span>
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
              <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] border border-border bg-secondary">
                <Camera className="size-4" />
              </span>
            }
          >
            <p>La otra mitad: fotografía, filmmaking y wallpapers.</p>
          </Fila>
        </li>
      </ul>
    </Seccion>
  )
}
