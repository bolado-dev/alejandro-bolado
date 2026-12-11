"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, ArrowUpRight } from "@/components/icons/solar"
import { cn } from "@/lib/utils"
import { ModeToggle } from "@/components/mode-toggle"
import { Magnetic } from "@/components/animated/magnetic"

const NAV = [
  { href: "/visuals#disciplinas", label: "Portfolio" },
  { href: "/visuals/wallpapers", label: "Wallpapers" },
  { href: "/visuals#servicios", label: "Servicios" },
  { href: "/visuals#sobre", label: "Sobre" },
]

function scrollTo(id: string) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: "smooth" })
}

export function VisualsHeader() {
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)

  function handleNavClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) {
    if (href.startsWith("/visuals#") && pathname === "/visuals") {
      event.preventDefault()
      scrollTo(href.split("#")[1])
    }
  }

  return (
    <div className="fixed inset-x-0 top-4 z-50 px-4">
      {/* Sin sombra al hacer scroll: la barra ya se separa del contenido por su
          borde y su fondo opaco, y una sombra sobre blanco puro solo ensucia. */}
      <nav className="mx-auto flex max-w-4xl items-center justify-between gap-4 rounded-sm border border-border bg-background py-2 pr-2 pl-5">
        <Magnetic>
          <button
            onClick={() => scrollTo("top")}
            className="flex items-center"
            aria-label="Bolado Visuals"
          >
            {/* El logo es azul de origen: `brightness-0` lo lleva a negro y en
                tema oscuro `invert` lo pone en blanco. Así no hace falta un
                segundo asset. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/visuals/logo-dark.svg"
              alt="Bolado Visuals"
              className="h-5 w-auto dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/visuals/logo-light.svg"
              alt=""
              aria-hidden
              className="hidden h-5 w-auto dark:block"
            />
          </button>
        </Magnetic>

        <div className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={(event) => handleNavClick(event, item.href)}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "text-sm transition-colors hover:text-foreground",
                pathname === item.href
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Alejandro Bolado
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <ModeToggle />
          <Magnetic className="hidden sm:inline-flex">
            <button
              onClick={() => scrollTo("contacto")}
              className="rounded-sm bg-brand px-5 py-2 text-sm font-medium text-brand-foreground transition-colors hover:opacity-90"
            >
              Hablemos
            </button>
          </Magnetic>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-sm border md:hidden"
            aria-label="Menú"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-4xl rounded-3xl border border-border bg-background p-3 md:hidden">
          <div className="flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  handleNavClick(event, item.href)
                  setOpen(false)
                }}
                aria-current={pathname === item.href ? "page" : undefined}
                className={cn(
                  "rounded-2xl px-4 py-3 text-left text-sm hover:bg-secondary hover:text-foreground",
                  pathname === item.href
                    ? "font-medium text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={() => {
                scrollTo("contacto")
                setOpen(false)
              }}
              className="rounded-2xl px-4 py-3 text-left text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              Contacto
            </button>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-1.5 rounded-2xl px-4 py-3 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              Alejandro Bolado
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
