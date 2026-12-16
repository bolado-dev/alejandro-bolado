/**
 * Las dos secciones del sitio y sus páginas. Una sola fuente para la cabecera
 * y el pie: si una sección estrena página, se añade aquí y aparece en los dos
 * sitios a la vez.
 */

export type Enlace = { href: string; label: string }

export type Seccion = {
  /** Ruta raíz de la sección; también la que marca "estás aquí". */
  raiz: string
  label: string
  /** Oficio de la sección, en la misma línea que el `roleShort` del perfil. */
  oficio: string
  nav: Enlace[]
}

export const SECCIONES: Seccion[] = [
  {
    raiz: "/cybersec",
    label: "Cybersec",
    oficio: "Hack The Box y apuntes",
    nav: [
      { href: "/cybersec/maquinas", label: "Máquinas" },
      { href: "/cybersec/writeups", label: "Writeups" },
      { href: "/cybersec/manual", label: "Manual" },
    ],
  },
  {
    raiz: "/visuals",
    label: "Visuals",
    oficio: "Fotografía y filmmaking",
    nav: [
      { href: "/visuals/fotografia", label: "Fotografía" },
      { href: "/visuals/filmmaking", label: "Filmmaking" },
      { href: "/visuals/wallpapers", label: "Wallpapers" },
    ],
  },
]

/** La sección en la que estás, si estás en alguna. */
export function seccionDe(pathname: string): Seccion | undefined {
  return SECCIONES.find(
    (s) => pathname === s.raiz || pathname.startsWith(`${s.raiz}/`)
  )
}

/** La otra mitad del sitio: el único salto lateral que ofrece la cabecera. */
export function hermanaDe(seccion: Seccion): Seccion {
  return SECCIONES.find((s) => s.raiz !== seccion.raiz) ?? seccion
}
