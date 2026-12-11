"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { LogoMark } from "@/components/logo"
import { ModeToggle } from "@/components/mode-toggle"
import { PROFILE } from "@/lib/home-data"
import { cn } from "@/lib/utils"

/**
 * Cabecera común del portfolio y de /cybersec. Fondo opaco y una hairline
 * abajo: sin blur ni sombra, porque la sombra es lo único que no se puede
 * dibujar en blanco y negro puro sin que parezca suciedad.
 *
 * /visuals no la monta: tiene su propia cabecera flotante (la de la submarca).
 */
const NAV = [
  { href: "/#proyectos", label: "Proyectos" },
  { href: "/cybersec", label: "Cybersec" },
  { href: "/visuals", label: "Visuals" },
]

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-6 sm:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[15px] font-medium"
        >
          <LogoMark className="h-5 w-auto" />
          {PROFILE.name}
        </Link>

        <nav className="flex items-center gap-6">
          {NAV.map((item) => {
            // "Proyectos" es un ancla dentro de la home, no una sección: nunca
            // se marca como activa.
            const active =
              item.href.startsWith("/") &&
              !item.href.includes("#") &&
              pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-[14px] transition-colors hover:text-foreground",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
          <ModeToggle className="-mr-2" />
        </nav>
      </div>
    </header>
  )
}
