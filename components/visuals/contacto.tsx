"use client"

import { useState } from "react"
import { SiInstagram } from "@icons-pack/react-simple-icons"
import { Mail } from "@/components/icons/solar"
import { Seccion } from "@/components/seccion"
import { PROFILE } from "@/lib/home-data"

const EMAIL = PROFILE.email
const INSTAGRAM = "https://instagram.com/bolado.visuals"

const campo =
  "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-[15px] outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground"

/**
 * Contacto de la submarca: el mismo formulario de antes —abre el cliente de
 * correo con el mensaje ya escrito—, pero dentro de la columna y sin el titular
 * de 4rem ni el botón de marca.
 *
 * Sigue habiendo formulario porque aquí sí sirve: quien encarga una sesión no
 * suele escribir un correo a pelo. Debajo, los dos sitios donde contestar.
 */
export function Contacto() {
  const [nombre, setNombre] = useState("")
  const [email, setEmail] = useState("")
  const [mensaje, setMensaje] = useState("")

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    const asunto = encodeURIComponent(
      `Bolado Visuals: consulta de ${nombre || "un proyecto"}`
    )
    const cuerpo = encodeURIComponent(
      `${mensaje}\n\n${nombre}${email ? ` (${email})` : ""}`
    )
    window.location.href = `mailto:${EMAIL}?subject=${asunto}&body=${cuerpo}`
  }

  return (
    <Seccion
      titulo="Contacto"
      id="contacto"
      enlace={{ href: `mailto:${EMAIL}`, label: "Escribir directamente" }}
    >
      <p className="text-muted-foreground">
        Cuéntame qué necesitas —sesión, evento, marca o vídeo— y te respondo con
        ideas y presupuesto, sin compromiso.
      </p>

      <form onSubmit={enviar} className="mt-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[0.9em] text-muted-foreground">
              Nombre
            </span>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              className={campo}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[0.9em] text-muted-foreground">
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className={campo}
            />
          </label>
        </div>
        <label className="mt-3 block">
          <span className="mb-1.5 block text-[0.9em] text-muted-foreground">
            Mensaje
          </span>
          <textarea
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            rows={4}
            placeholder="Cuéntame tu proyecto…"
            className={`${campo} resize-none`}
          />
        </label>
        <button
          type="submit"
          className="mt-4 rounded-xl bg-foreground px-5 py-2.5 text-[15px] font-medium text-background transition-opacity hover:opacity-80"
        >
          Enviar
        </button>
      </form>

      <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.9em]">
        <a
          href={`mailto:${EMAIL}`}
          className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <Mail className="size-4" />
          {EMAIL}
        </a>
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <SiInstagram className="size-4" />
          bolado.visuals
        </a>
      </div>
    </Seccion>
  )
}
