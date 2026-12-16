"use client"

import * as React from "react"
import {
  Check,
  Circle,
  ExternalLink,
  ArrowUpRight,
} from "@/components/icons/solar"
import {
  Explorer,
  ExplorerCard,
  TagButton,
  type ExplorerFilter,
} from "@/components/cybersec/explorer"
import { OsIcon } from "@/components/cybersec/os-icon"
import type { Machine, MachineStats } from "@/lib/machines"

export function MachinesExplorer({
  machines,
  stats,
}: {
  machines: Machine[]
  stats: MachineStats
}) {
  const filters = React.useMemo<ExplorerFilter<Machine>[]>(
    () => [
      {
        key: "estado",
        label: "Estado",
        options: ["Todas", "Hechas", "Pendientes"],
        predicate: (m, v) => (v === "Hechas" ? m.done : !m.done),
      },
      {
        key: "os",
        label: "OS",
        options: ["Todos", ...Object.keys(stats.byOs).sort()],
        predicate: (m, v) => m.os === v,
      },
      {
        key: "difficulty",
        label: "Dificultad",
        options: ["Todas", ...stats.byDifficulty.map((d) => d.label)],
        predicate: (m, v) => m.difficulty === v,
      },
      {
        key: "cert",
        label: "Cert",
        options: ["Todas", ...stats.certs],
        predicate: (m, v) => m.certs.includes(v),
      },
    ],
    [stats]
  )

  const pct = Math.round((stats.done / stats.total) * 100)

  return (
    <Explorer
      items={machines}
      itemKey={(m) => m.slug}
      noun={{ one: "máquina", many: "máquinas" }}
      searchPlaceholder="Buscar por máquina, IP, técnica, OS o certificación…"
      emptyText="Ninguna máquina coincide con la búsqueda."
      filters={filters}
      searchText={(m) =>
        [
          m.name,
          m.ip,
          m.os,
          m.difficulty,
          m.done ? "hecha resuelta completada done" : "pendiente sin resolver",
          ...m.techniques,
          ...m.certs,
        ].join(" ")
      }
      summary={(items) => {
        const done = items.reduce((n, m) => n + (m.done ? 1 : 0), 0)
        return `· ${done} hechas · ${items.length - done} pendientes`
      }}
      header={
        // El progreso en el mismo registro que la ficha de cifras de la
        // portada: dos cifras en mono y un filete. Antes era una tarjeta con el
        // porcentaje a 3.5rem, el único cartel que quedaba en la sección.
        <div className="mb-10 max-w-[640px] text-[17px] leading-[1.65]">
          <dl className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <div className="flex items-baseline gap-2">
              <dd className="cifra font-medium">
                {stats.done}/{stats.total}
              </dd>
              <dt className="text-muted-foreground">máquinas resueltas</dt>
            </div>
            <div className="flex items-baseline gap-2">
              <dd className="cifra font-medium">{pct}%</dd>
              <dt className="text-muted-foreground">del recorrido</dt>
            </div>
          </dl>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-foreground transition-[width] duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      }
      renderCard={(m, { search }) => <MachineCard m={m} onSearch={search} />}
    />
  )
}

function MachineCard({
  m,
  onSearch,
}: {
  m: Machine
  onSearch: (q: string) => void
}) {
  return (
    <ExplorerCard
      href={m.writeup}
      linkLabel={`Ver writeup de ${m.name}`}
      image={m.image}
      fallbackChar={m.name.charAt(0)}
      title={m.name}
      dimmed={!m.done}
      subtitle={
        <p className="font-mono text-[11px] text-muted-foreground">
          {m.ip || "—"}
        </p>
      }
      topRight={<StatusPill done={m.done} />}
      meta={
        <>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <OsIcon os={m.os} className="h-3.5 w-3.5" />
            {m.os}
          </span>
          <span className="rounded-full border border-border px-2 py-px text-[11px] text-muted-foreground">
            {m.difficulty}
          </span>
          {m.techniques.length > 0 && (
            <span className="text-muted-foreground">
              {m.techniques.length}{" "}
              {m.techniques.length === 1 ? "técnica" : "técnicas"}
            </span>
          )}
        </>
      }
      tags={
        m.certs.length > 0 ? (
          <>
            {m.certs.slice(0, 3).map((c) => (
              <TagButton key={c} onClick={() => onSearch(c)}>
                {c}
              </TagButton>
            ))}
            {m.certs.length > 3 && (
              <span className="self-center text-[10px] text-muted-foreground">
                +{m.certs.length - 3}
              </span>
            )}
          </>
        ) : undefined
      }
      footer={
        <>
          {m.done ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
              Ver writeup
              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              Sin writeup aún
            </span>
          )}
          {m.video && (
            <a
              href={m.video}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              aria-label={`Vídeo de referencia de ${m.name}`}
            >
              <ExternalLink className="h-3 w-3" />
              Referencia
            </a>
          )}
        </>
      }
    />
  )
}

function StatusPill({ done }: { done: boolean }) {
  return done ? (
    <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-md bg-foreground px-2 py-0.5 text-[11px] font-medium text-background">
      <Check className="h-3 w-3" />
      Hecha
    </span>
  ) : (
    <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      <Circle className="h-2.5 w-2.5" />
      Pendiente
    </span>
  )
}
