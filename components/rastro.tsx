"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { LogoMark } from "@/components/logo"
import { PROFILE } from "@/lib/home-data"
import { SECCIONES, hermanaDe, seccionDe } from "@/lib/navegacion"
import { cn } from "@/lib/utils"

/**
 * La navegación de las secciones, con el mismo material que la portada: el
 * logo, el nombre y unos enlaces en texto corrido. Nada de barra pegajosa.
 *
 * La portada nunca ha montado cabecera: su bloque de identidad hace de cabecera
 * y se va con el scroll. Una barra fija en /cybersec y /visuals las delataba
 * como otra web, así que no hay ninguna en todo el sitio. Esto es ese mismo
 * bloque, una línea más apretado: el rastro arriba (nombre / sección, los dos
 * enlazan) y debajo las páginas de la sección, acabando en la otra mitad del
 * sitio tras un filete.
 *
 * Va dentro de la columna de cada página, no en el layout, para que mida lo
 * mismo que el texto que viene detrás.
 */
export function Rastro({ className }: { className?: string }) {
  const pathname = usePathname()
  const seccion = seccionDe(pathname)
  const hermana = seccion ? hermanaDe(seccion) : undefined
  const nav =
    seccion?.nav ?? SECCIONES.map((s) => ({ href: s.raiz, label: s.label }))

  const esActivo = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  return (
    <nav className={cn("text-[15px]", className)}>
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-medium transition-opacity hover:opacity-70"
        >
          <LogoMark className="h-5 w-auto" />
          {PROFILE.name}
        </Link>
        {seccion && (
          <>
            <span aria-hidden className="text-muted-foreground/50 select-none">
              /
            </span>
            <Link
              href={seccion.raiz}
              aria-current={pathname === seccion.raiz ? "page" : undefined}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {seccion.label}
            </Link>
          </>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={esActivo(item.href) ? "page" : undefined}
            className={cn(
              "transition-colors hover:text-foreground",
              esActivo(item.href) ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {item.label}
          </Link>
        ))}
        {hermana && (
          <>
            <span aria-hidden className="h-3.5 w-px bg-border" />
            <Link
              href={hermana.raiz}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {hermana.label}
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
