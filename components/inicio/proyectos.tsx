import { PROJECTS } from "@/lib/home-data"

const ENLACE =
  "underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"

/**
 * Proyectos como lista, no como galería: filas separadas por hairlines con la
 * descripción entera. Las capturas se han ido a propósito — en blanco y negro
 * una rejilla de pantallazos es ruido, y lo que distingue a estos proyectos se
 * cuenta leyendo.
 */
export function Proyectos() {
  return (
    <section id="proyectos" className="scroll-mt-20 pt-20">
      <h2 className="text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
        Proyectos
      </h2>

      <div className="mt-8">
        {PROJECTS.map((p) => (
          <article
            key={p.title}
            className="grid gap-x-8 gap-y-4 border-t border-border py-7 last:border-b sm:grid-cols-[1fr_auto]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                {p.icon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.icon}
                    alt=""
                    aria-hidden
                    className="size-5 rounded-[3px] grayscale"
                  />
                )}
                <h3 className="text-[17px] font-medium">{p.title}</h3>
              </div>

              <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-muted-foreground">
                {p.description}
              </p>

              <p className="mt-3 text-[13px] text-muted-foreground">
                {p.stack.join(" · ")}
              </p>

              {(p.live || p.repo) && (
                <p className="mt-4 flex flex-wrap gap-x-5 text-[14px]">
                  {p.live && (
                    <a
                      href={p.live}
                      target="_blank"
                      rel="noreferrer"
                      className={ENLACE}
                    >
                      Web ↗
                    </a>
                  )}
                  {p.repo && (
                    <a
                      href={p.repo}
                      target="_blank"
                      rel="noreferrer"
                      className={ENLACE}
                    >
                      Código ↗
                    </a>
                  )}
                </p>
              )}
            </div>

            <p className="text-[13px] text-muted-foreground tabular-nums sm:text-right">
              {p.year} · {p.status}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
