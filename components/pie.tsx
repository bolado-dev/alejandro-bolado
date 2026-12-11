import Link from "next/link"

import { PROFILE } from "@/lib/home-data"

type Enlace = { href: string; label: string }

const INICIO: Enlace[] = [
  { href: "/cybersec", label: "Cybersec" },
  { href: "/visuals", label: "Visuals" },
  { href: PROFILE.github, label: "GitHub" },
]

/**
 * Pie común de la portada y de /cybersec: una hairline, el año y los enlaces
 * que no caben arriba.
 *
 * Sustituye al pie de cuatro columnas con el wordmark gigante. Aquel venía de
 * cuando la página era ancha; debajo de una columna de 640px se abría de golpe
 * a 1200 y rompía la lectura justo al final.
 */
export function Pie({ enlaces = INICIO }: { enlaces?: Enlace[] }) {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[640px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-7 text-[0.9em] text-muted-foreground">
        <p>
          © {year} {PROFILE.name}
        </p>
        <nav className="flex flex-wrap gap-5">
          {enlaces.map((l) =>
            l.href.startsWith("http") || l.href.startsWith("mailto:") ? (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel={l.href.startsWith("http") ? "noreferrer" : undefined}
                className="transition-colors hover:text-foreground"
              >
                {l.label}
              </a>
            ) : (
              <Link
                key={l.label}
                href={l.href}
                className="transition-colors hover:text-foreground"
              >
                {l.label}
              </Link>
            )
          )}
        </nav>
      </div>
    </footer>
  )
}
