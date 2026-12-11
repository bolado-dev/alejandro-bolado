import { PROFILE } from "@/lib/home-data"

const ENLACE =
  "underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"

/** Cierre de la home: las tres vías por las que se me localiza, sin formulario. */
export function Contacto() {
  return (
    <section id="contacto" className="scroll-mt-20 pt-20">
      <h2 className="text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
        Contacto
      </h2>

      <ul className="mt-8 space-y-3 text-[17px]">
        <li>
          <a href={`mailto:${PROFILE.email}`} className={ENLACE}>
            {PROFILE.email}
          </a>
        </li>
        <li>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className={ENLACE}
          >
            GitHub ↗
          </a>
        </li>
        <li>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className={ENLACE}
          >
            LinkedIn ↗
          </a>
        </li>
      </ul>
    </section>
  )
}
