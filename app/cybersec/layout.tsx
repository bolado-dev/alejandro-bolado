import type { Metadata } from "next"
import { CyberFooter } from "@/components/cybersec/cyber-footer"
import {
  CommandPalette,
  type PaletteItem,
} from "@/components/cybersec/command-palette"
import { getAllWriteups } from "@/lib/writeups"
import { getManualNav } from "@/lib/manual"
import { getMachines, getMachineStats } from "@/lib/machines"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: {
    default: "Cybersec · Alejandro Bolado",
    template: "%s · Ciberseguridad",
  },
  description:
    "Writeups de Hack The Box y un manual técnico de ciberseguridad.",
}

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

  const machineStats = getMachineStats(machines)
  const manualPages = manual.reduce((acc, s) => acc + s.pages.length, 0)

  return (
    // `data-surface="ink"` ya no trae paleta: la de /cybersec es la global.
    // Se conserva porque de él penden los raíles de sección (.ink-rail), la
    // hairline (.ink-hr) y el inset del footer halftone.
    <div data-surface="ink" className="relative min-h-screen">
      <SiteHeader />
      <div>
        {children}
        <CyberFooter
          writeupsCount={writeups.length}
          machineStats={machineStats}
          manualPages={manualPages}
        />
      </div>
      <CommandPalette items={items} />
    </div>
  )
}
