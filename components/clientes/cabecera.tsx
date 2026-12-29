import Link from "next/link"

import { LogoMark } from "@/components/logo"
import { PROFILE } from "@/lib/home-data"
import type { Carpeta, Cliente } from "@/lib/entregas"
import { cn } from "@/lib/utils"

/**
 * La navegación del apartado del cliente, con el mismo material que el `Rastro`
 * del resto del sitio: dos líneas de texto corrido, sin fondo, sin filete y sin
 * `sticky`. Va dentro del contenedor de la página para medir lo mismo que el
 * texto que viene detrás.
 *
 * Cambia una cosa respecto a las secciones públicas: la segunda línea sí es una
 * miga de pan. En /cybersec sobra porque la primera línea ya dice dónde estás,
 * pero aquí las carpetas de Drive anidan sin límite y el camino *es* el
 * contenido; sin él no se sabe volver de "Preview - 15/12/2026" a la carpeta
 * de la sesión. Detrás del filete, como en todas, el salto a la otra mitad.
 */
export function CabeceraCliente({
  cliente,
  camino,
  className,
}: {
  cliente: Cliente
  camino: Carpeta[]
  className?: string
}) {
  const raiz = `/clientes/${cliente.slug}`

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
        <span aria-hidden className="text-muted-foreground/50 select-none">
          /
        </span>
        <Link
          href={raiz}
          aria-current={camino.length === 0 ? "page" : undefined}
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          {cliente.nombre}
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link
          href={raiz}
          className={cn(
            "transition-colors hover:text-foreground",
            camino.length === 0 ? "text-foreground" : "text-muted-foreground"
          )}
        >
          Entregas
        </Link>
        {camino.map((carpeta, i) => (
          <Link
            key={carpeta.id}
            href={`${raiz}/c/${camino
              .slice(0, i + 1)
              .map((c) => c.id)
              .join("/")}`}
            aria-current={i === camino.length - 1 ? "page" : undefined}
            className={cn(
              "transition-colors hover:text-foreground",
              i === camino.length - 1
                ? "text-foreground"
                : "text-muted-foreground"
            )}
          >
            {carpeta.nombre}
          </Link>
        ))}
        <span aria-hidden className="h-3.5 w-px bg-border" />
        <Link
          href="/visuals"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          Visuals
        </Link>
      </div>
    </nav>
  )
}
