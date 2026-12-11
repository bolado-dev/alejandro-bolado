import { Fila, Seccion, Tesela } from "@/components/inicio/seccion"
import { PROJECTS } from "@/lib/home-data"

/**
 * Proyectos, como listado y no como tarjetas: el logo de cada uno, el nombre,
 * el año, y debajo qué es y con qué está hecho. Las capturas que hay en
 * `public/projects/` se quedan fuera a propósito; con cinco proyectos, una
 * rejilla de imágenes pesa más de lo que aporta y rompe la columna de lectura.
 */
export function Proyectos() {
  return (
    <Seccion titulo="Proyectos" id="proyectos">
      <ul className="divide-y divide-border">
        {PROJECTS.map((p) => {
          const enlace = p.live ?? p.repo
          return (
            <li key={p.title}>
              <Fila
                href={enlace}
                nombre={p.title}
                dato={p.year}
                tesela={
                  <Tesela
                    src={p.icon}
                    inicial={p.title[0]}
                    dosTintas={p.iconDosTintas}
                  />
                }
              >
                <p>{p.description}</p>
                <p className="mt-1.5 text-muted-foreground/80">
                  {p.stack.join(" · ")}
                </p>
              </Fila>
            </li>
          )
        })}
      </ul>
    </Seccion>
  )
}
