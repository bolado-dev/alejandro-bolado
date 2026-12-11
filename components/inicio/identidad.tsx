import Link from "next/link"

import { LogoMark } from "@/components/logo"
import { PROFILE } from "@/lib/home-data"

const NAV = [
  { href: "#proyectos", label: "Proyectos" },
  { href: "/cybersec", label: "Cybersec" },
  { href: "/visuals", label: "Visuals" },
  { href: `mailto:${PROFILE.email}`, label: "Contacto" },
]

/**
 * Identidad de la portada: el logo, el nombre y el oficio, en el cuerpo de
 * texto y no a tamaño de cartel.
 *
 * La home no monta la cabecera pegajosa del resto del sitio porque este bloque
 * ya hace de cabecera: duplicar nombre y navegación a dos alturas distintas es
 * justo lo que hacía que la portada anterior ocupase una pantalla entera antes
 * de decir nada.
 */
export function Identidad() {
  return (
    <header>
      <div className="flex items-center gap-3">
        <LogoMark animated className="h-11 w-auto" />
        <div className="leading-snug">
          <p className="font-medium">{PROFILE.name}</p>
          <p className="text-muted-foreground">{PROFILE.roleShort}</p>
        </div>
      </div>

      {/* La frase de la casa. Estaba en la portada que se quitó y es lo más
          suyo que hay en la página, así que vuelve como firma, en el mismo
          monoespaciado de los rótulos técnicos. */}
      <p className="rotulo mt-6">{PROFILE.tagline.replace(/\.$/, "")}</p>

      <nav className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
