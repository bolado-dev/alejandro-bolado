import { Fragment } from "react"
import Link from "next/link"
import {
  SiAstro,
  SiC,
  SiDocker,
  SiGit,
  SiGnubash,
  SiGtk,
  SiHackthebox,
  SiLinux,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRust,
  SiTailwindcss,
  SiTypescript,
} from "@icons-pack/react-simple-icons"

import { GithubIcon } from "@/components/icons/github-icon"
import { LinkedinIcon } from "@/components/icons/linkedin-icon"
import {
  BookOpen,
  Camera,
  Clapperboard,
  FileText,
  Mail,
  Server,
  Terminal,
} from "@/components/icons/solar"

/**
 * Prosa con referencias en línea.
 *
 * El texto vive en `lib/home-data.ts` como una cadena normal, y lo que debe
 * destacar se escribe entre llaves: `{texto|icono|enlace}`. El icono y el
 * enlace son opcionales, así que `{Linux|linux}` marca sin enlazar y
 * `{writeups||/cybersec/writeups}` enlaza sin icono.
 *
 * La alternativa era guardar los párrafos como arrays de fragmentos, que es
 * ilegible de editar, o escribirlos como JSX, que saca el contenido del
 * fichero de datos. Así el texto se sigue leyendo de corrido.
 */
const ICONOS = {
  astro: SiAstro,
  bash: SiGnubash,
  c: SiC,
  docker: SiDocker,
  git: SiGit,
  gtk: SiGtk,
  hackthebox: SiHackthebox,
  linux: SiLinux,
  nextjs: SiNextdotjs,
  node: SiNodedotjs,
  postgresql: SiPostgresql,
  python: SiPython,
  react: SiReact,
  rust: SiRust,
  tailwind: SiTailwindcss,
  typescript: SiTypescript,
  github: GithubIcon,
  linkedin: LinkedinIcon,
  camara: Camera,
  correo: Mail,
  manual: BookOpen,
  maquina: Server,
  terminal: Terminal,
  video: Clapperboard,
  writeup: FileText,
} as const

type Icono = keyof typeof ICONOS

const TROZO = /(\{[^}]+\})/g
const REF = /^\{([^|}]+)(?:\|([^|}]*))?(?:\|([^}]*))?\}$/

export function Prosa({ children }: { children: string }) {
  return (
    <>
      {children.split(TROZO).map((trozo, i) => {
        const m = trozo.match(REF)
        if (!m) return <Fragment key={i}>{trozo}</Fragment>

        const [, texto, icono, href] = m
        const Icono = icono && icono in ICONOS ? ICONOS[icono as Icono] : null
        const contenido = (
          <>
            {Icono && (
              <Icono
                aria-hidden
                className="size-[0.95em] shrink-0 translate-y-[0.06em]"
              />
            )}
            {texto}
          </>
        )

        // El subrayado va en el borde del contorno y se oscurece al pasar por
        // encima: es el único realce posible sin color de acento.
        const clase =
          "inline-flex items-baseline gap-[0.3em] font-medium text-foreground"

        if (!href) {
          return (
            <span key={i} className={clase}>
              {contenido}
            </span>
          )
        }

        const externo = href.startsWith("http")
        return externo ? (
          <a
            key={i}
            href={href}
            target="_blank"
            rel="noreferrer"
            className={`${clase} underline decoration-border underline-offset-[3px] transition-colors hover:decoration-foreground`}
          >
            {contenido}
          </a>
        ) : (
          <Link
            key={i}
            href={href}
            className={`${clase} underline decoration-border underline-offset-[3px] transition-colors hover:decoration-foreground`}
          >
            {contenido}
          </Link>
        )
      })}
    </>
  )
}
