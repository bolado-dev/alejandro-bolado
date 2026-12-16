import type { Metadata } from "next"
import { Pie } from "@/components/pie"
import {
  CommandPalette,
  type PaletteItem,
} from "@/components/cybersec/command-palette"
import { getAllWriteups } from "@/lib/writeups"
import { getManualNav } from "@/lib/manual"
import { getMachines } from "@/lib/machines"
import { ModeToggle } from "@/components/mode-toggle"

export const metadata: Metadata = {
  title: {
    default: "Cybersec · Alejandro Bolado",
    template: "%s · Ciberseguridad",
  },
  description:
    "Writeups de Hack The Box y un manual técnico de ciberseguridad.",
}

/** El pie de la sección enlaza hacia dentro, a la otra mitad y a la portada. */
const PIE = [
  { href: "/", label: "Portfolio" },
  { href: "/cybersec/maquinas", label: "Máquinas" },
  { href: "/cybersec/writeups", label: "Writeups" },
  { href: "/cybersec/manual", label: "Manual" },
  { href: "/visuals", label: "Visuals" },
  { href: "mailto:a.bolado.dev@gmail.com", label: "Correo" },
]

export default async function CybersecLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [writeups, manual, machines] = await Promise.all([
    getAllWriteups(),
    getManualNav(),
    getMachines(),
  ])

  const items: PaletteItem[] = [
    {
      title: "Máquinas",
      href: "/cybersec/maquinas",
      kind: "machine" as const,
      sub: "Roadmap · resueltas y pendientes",
      keywords: "htb hack the box listado roadmap progreso",
    },
    ...machines.map((m) => ({
      title: m.name,
      href: m.done ? (m.writeup as string) : "/cybersec/maquinas",
      kind: "machine" as const,
      sub: `${m.os} · ${m.difficulty} · ${m.done ? "Hecha" : "Pendiente"}`,
      keywords: [m.ip, ...m.techniques, ...m.certs].join(" "),
    })),
    ...writeups.map((w) => ({
      title: w.title,
      href: `/cybersec/writeups/${w.slug}`,
      kind: "writeup" as const,
      sub: [w.category, w.difficulty].filter(Boolean).join(" · "),
      keywords: w.tags.join(" "),
    })),
    ...manual.flatMap((s) =>
      s.pages.map((p) => ({
        title: p.title,
        href: p.href,
        kind: "manual" as const,
        sub: `Manual · ${s.title}`,
        keywords: p.description,
      }))
    ),
  ]

  return (
    <div className="relative min-h-screen">
      {children}
      <Pie enlaces={PIE} />
      <CommandPalette items={items} />

      {/* Igual que en la portada: el conmutador flota en una esquina en vez de
          ocupar una barra. */}
      <div className="fixed right-5 bottom-5 z-50">
        <ModeToggle className="border border-border bg-background shadow-none" />
      </div>
    </div>
  )
}
