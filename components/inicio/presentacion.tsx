import { Prosa } from "@/components/inicio/prosa"
import { INTRO } from "@/lib/home-data"

/**
 * Presentación: los párrafos de entrada, con las tecnologías y las secciones
 * del sitio marcadas en línea. Es lo primero que se lee, así que las cifras
 * que cita son las reales, no un número escrito a mano hace meses.
 */
export function Presentacion({
  writeups,
  maquinas,
}: {
  writeups: number
  maquinas: number
}) {
  return (
    <section className="mt-12 space-y-5">
      {INTRO.map((parrafo) => {
        const texto = parrafo
          .replace("%writeups%", String(writeups))
          .replace("%maquinas%", String(maquinas))
        return (
          <p key={parrafo} className="text-muted-foreground">
            <Prosa>{texto}</Prosa>
          </p>
        )
      })}
    </section>
  )
}
