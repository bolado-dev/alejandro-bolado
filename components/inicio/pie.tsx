import Link from "next/link"

import { PROFILE } from "@/lib/home-data"

/**
 * Pie de la home: una hairline, el año y poco más. Los enlaces que importan ya
 * están en la navegación de arriba y en el párrafo de cierre, así que repetir
 * aquí cuatro columnas sería relleno.
 */
export function PieMinimo() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[640px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-7 text-[0.9em] text-muted-foreground">
        <p>
          © {year} {PROFILE.name}
        </p>
        <nav className="flex gap-5">
          <Link
            href="/cybersec"
            className="transition-colors hover:text-foreground"
          >
            Cybersec
          </Link>
          <Link
            href="/visuals"
            className="transition-colors hover:text-foreground"
          >
            Visuals
          </Link>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  )
}
