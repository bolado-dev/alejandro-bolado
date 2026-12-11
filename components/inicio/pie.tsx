import Link from "next/link"

import { LogoMark } from "@/components/logo"
import { PROFILE } from "@/lib/home-data"

/**
 * Pie de la home: una hairline, el copyright y los cuatro enlaces que ya no
 * caben en la cabecera. El SiteFooter grande se queda para /cybersec, que sí
 * tiene secciones que listar.
 */
export function PieMinimo() {
  const year = new Date().getFullYear()

  const links = [
    { href: "/cybersec", label: "Cybersec", external: false },
    { href: "/visuals", label: "Visuals", external: false },
    { href: PROFILE.github, label: "GitHub", external: true },
    { href: PROFILE.linkedin, label: "LinkedIn", external: true },
  ]

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-6 py-8 text-[13px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p className="flex items-center gap-2.5">
          <LogoMark className="h-4 w-auto" />© {year} {PROFILE.name}
        </p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          {links.map((l) =>
            l.external ? (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noreferrer"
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
