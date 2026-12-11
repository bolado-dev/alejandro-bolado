import Link from "next/link"

import { ARCHIVE } from "@/lib/home-data"
import type { MachineStats } from "@/lib/machines"

/**
 * Las dos mitades del sitio que no son el portfolio: /cybersec y /visuals. Van
 * con su cifra real al lado (writeups, máquinas) porque es lo que dice si la
 * sección está viva, y una cifra se lee de un vistazo mejor que un adjetivo.
 */
export function Areas({
  writeups,
  machines,
}: {
  writeups: number
  machines: MachineStats
}) {
  const visuals = ARCHIVE.find((a) => a.href === "/visuals")

  const areas = [
    {
      href: "/cybersec",
      title: "Cybersec",
      description:
        "Writeups de Hack The Box y un manual técnico de ciberseguridad.",
      meta: `${writeups} writeups · ${machines.done}/${machines.total} máquinas`,
    },
    {
      href: "/visuals",
      title: "Visuals",
      description: visuals?.description ?? "",
      meta: "Fotografía · Filmmaking · Wallpapers",
    },
  ]

  return (
    <section className="pt-20">
      <h2 className="text-[13px] tracking-[0.12em] text-muted-foreground uppercase">
        Áreas
      </h2>

      <div className="mt-8">
        {areas.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="group grid gap-x-8 gap-y-2 border-t border-border py-7 last:border-b sm:grid-cols-[160px_1fr_auto]"
          >
            <span className="text-[17px] font-medium">{a.title}</span>
            <span className="max-w-[52ch] text-[15px] leading-[1.6] text-muted-foreground">
              {a.description}
            </span>
            <span className="flex items-center gap-3 text-[13px] text-muted-foreground tabular-nums">
              {a.meta}
              <span
                aria-hidden
                className="transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
