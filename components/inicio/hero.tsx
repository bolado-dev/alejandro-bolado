import { LogoLockup } from "@/components/logo"
import { PROFILE } from "@/lib/home-data"

/**
 * Portada: el logo a tamaño de cartel y nada más. Ocupa la primera pantalla
 * entera menos la cabecera, así que lo primero que se ve es la marca y no una
 * sección de contenido a medio cortar.
 *
 * El nombre no se repite en texto debajo del lockup porque el wordmark ya lo
 * dice; para lectores de pantalla y para el SEO va en el `h1` como texto
 * oculto, y el SVG queda marcado como decorativo.
 *
 * La animación de entrada vive en `.logo-intro` (globals.css): el monograma se
 * dibuja a trazo, se rellena, y las quince letras suben escalonadas detrás.
 */
export function Hero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto flex min-h-[calc(100svh-3.5rem)] w-full max-w-[1200px] flex-col items-center justify-center gap-12 px-6 py-20 text-center sm:px-10">
        <h1 className="w-full">
          <span className="sr-only">{PROFILE.name}</span>
          <LogoLockup
            animated
            className="logo-intro mx-auto block w-full max-w-[min(620px,100%)]"
          />
        </h1>

        <div className="flex flex-col items-center gap-5">
          <p
            className="hero-late text-[clamp(1.15rem,2.6vw,1.6rem)] leading-[1.3] tracking-[-0.02em]"
            style={{ "--d": "1.55s" } as React.CSSProperties}
          >
            {PROFILE.tagline}
          </p>
          <p
            className="hero-late text-[12px] tracking-[0.18em] text-muted-foreground uppercase"
            style={{ "--d": "1.75s" } as React.CSSProperties}
          >
            {PROFILE.role} · {PROFILE.location}
          </p>
        </div>
      </div>
    </section>
  )
}
