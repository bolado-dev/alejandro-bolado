import Link from "next/link"
import { notFound } from "next/navigation"

import { Fila, TeselaIcono } from "@/components/seccion"
import { CabeceraCliente } from "@/components/clientes/cabecera"
import { Galeria } from "@/components/clientes/galeria"
import { PROFILE } from "@/lib/home-data"
import { getCliente, getEntrega } from "@/lib/clientes"
import { CLIENTE_DEMO, DEMO_ACTIVA } from "@/lib/clientes-demo"
import { pesoLegible, type Carpeta, type Cliente } from "@/lib/entregas"
import { driveConfigurado } from "@/lib/drive"
import { cn } from "@/lib/utils"

function DocumentoIcono({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V7.5zM14 3v4.5h4.5" />
    </svg>
  )
}

const fecha = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

function fechaCorta(iso?: string): string | undefined {
  return iso ? fecha.format(new Date(iso)) : undefined
}

/**
 * El ancho del apartado de clientes: toda la pantalla, con un margen de aire.
 *
 * Es la excepción declarada a la medida del sitio. En la portada, en /cybersec
 * y en /visuals manda el texto y por eso la columna no pasa de 640 ni el
 * contenedor de 1200. Aquí el contenido es la entrega: el cliente abre el
 * enlace para ver sus fotos grandes, no para leer. El texto sigue midiendo lo
 * que debe (`Lectura`), pero las imágenes llegan al borde.
 */
function Pantalla({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("w-full px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  )
}

/** Lo que sí se lee: titular, entradilla, documentos y pie. */
function Lectura({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("max-w-[680px] text-[17px] leading-[1.65]", className)}>
      {children}
    </div>
  )
}

/** Lo que ve el cliente cuando Drive no contesta: un aviso, no un 500. */
function SinDrive({ nombre }: { nombre?: string }) {
  return (
    <Pantalla className="entra">
      <Lectura>
        <p className="text-[0.9em] text-muted-foreground">Bolado Visuals</p>
        <h1 className="mt-3 text-[clamp(1.6rem,3.4vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.02em]">
          {nombre ?? "Tu entrega"}
        </h1>
        <p className="mt-5 text-muted-foreground">
          No he podido conectar con Drive para traer tu material. No es cosa
          tuya: dame un momento y vuelve a cargar, o escríbeme a{" "}
          <a
            href={`mailto:${PROFILE.email}`}
            className="text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
          >
            {PROFILE.email}
          </a>
          .
        </p>
      </Lectura>
    </Pantalla>
  )
}

/** Carpeta como tarjeta con portada: una entrega se reconoce por su foto. */
function TarjetaCarpeta({
  href,
  carpeta,
  base,
}: {
  href: string
  carpeta: Carpeta
  base: string
}) {
  const pie = [
    carpeta.cuenta
      ? `${carpeta.cuenta} ${carpeta.cuenta === 1 ? "archivo" : "archivos"}`
      : undefined,
    fechaCorta(carpeta.modificado),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Link
      href={href}
      className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-secondary"
    >
      {carpeta.portada && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${base}/${carpeta.portada}?v=thumb&w=1200&t=${carpeta.portadaToken}`}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        </>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 p-5",
          carpeta.portada ? "text-white" : "text-foreground"
        )}
      >
        <p className="text-[19px] font-medium tracking-[-0.02em]">
          {carpeta.nombre}
        </p>
        {pie && (
          <p
            className={cn(
              "mt-1 text-[14px]",
              carpeta.portada ? "text-white/70" : "text-muted-foreground"
            )}
          >
            {pie}
          </p>
        )}
      </div>
    </Link>
  )
}

/**
 * El cuerpo del apartado de un cliente, igual en la raíz que en cualquier
 * carpeta de dentro: migas, cabecera, las carpetas como tarjetas y los archivos
 * a sangre.
 *
 * Lo pintan las dos rutas —`/clientes/<slug>` y `/clientes/<slug>/c/<ids>`—
 * porque son la misma página a distinta profundidad.
 */
export async function PaginaEntrega({
  slug,
  ruta = [],
}: {
  slug: string
  ruta?: string[]
}) {
  // La demo no habla con Drive, así que no le hace falta credencial ninguna.
  const demo = DEMO_ACTIVA && slug === CLIENTE_DEMO.slug

  if (!driveConfigurado() && !demo) {
    return (
      <Pantalla className="entra">
        <Lectura>
          <p className="text-[0.9em] text-muted-foreground">Bolado Visuals</p>
          <h1 className="mt-3 text-[clamp(1.6rem,3.4vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.02em]">
            Falta conectar Drive
          </h1>
          <p className="mt-5 text-muted-foreground">
            No hay credenciales de la cuenta de servicio en el entorno (
            <code className="cifra">GOOGLE_DRIVE_CLIENT_EMAIL</code> y{" "}
            <code className="cifra">GOOGLE_DRIVE_PRIVATE_KEY</code>). Cómo
            sacarlas está en <code className="cifra">.env.example</code>.
          </p>
        </Lectura>
      </Pantalla>
    )
  }

  // Si Drive no contesta —credenciales caducadas, carpeta descompartida, corte
  // de la API— el cliente no puede comerse un 500: esta página la abre gente
  // que solo quiere ver sus fotos. Desde que Drive es también el registro, eso
  // incluye el paso de averiguar de quién es el enlace.
  let cliente: Cliente | undefined
  let entrega
  try {
    cliente = await getCliente(slug)
    if (cliente) entrega = await getEntrega(cliente, ruta)
  } catch (error) {
    console.error(`[clientes] ${slug}:`, error)
    return <SinDrive nombre={cliente?.nombre} />
  }

  if (!cliente || !entrega) notFound()

  const { camino, carpetas, archivos } = entrega
  const media = archivos.filter(
    (a) => a.tipo === "imagen" || a.tipo === "video"
  )
  const documentos = archivos.filter((a) => a.tipo === "otro")
  const base = `/clientes/${cliente.slug}/archivo`
  const aqui = camino.at(-1)
  const vacio = carpetas.length === 0 && archivos.length === 0

  const cuenta = [
    carpetas.length
      ? `${carpetas.length} ${carpetas.length === 1 ? "carpeta" : "carpetas"}`
      : null,
    archivos.length
      ? `${archivos.length} ${archivos.length === 1 ? "archivo" : "archivos"}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Pantalla>
      <CabeceraCliente cliente={cliente} camino={camino} className="entra" />

      <header
        className="entra mt-12"
        style={{ "--d": "60ms" } as React.CSSProperties}
      >
        <Lectura>
          <p className="text-[0.9em] text-muted-foreground">
            {["Bolado Visuals", cuenta].filter(Boolean).join(" · ")}
          </p>
          <h1 className="mt-3 text-[clamp(1.9rem,4.2vw,2.8rem)] leading-[1.1] font-medium tracking-[-0.025em]">
            {aqui?.nombre ?? cliente.nombre}
          </h1>
          <div className="mt-5 text-muted-foreground">
            {aqui ? (
              fechaCorta(aqui.modificado) && (
                <p>Última actualización: {fechaCorta(aqui.modificado)}.</p>
              )
            ) : (
              <p>
                {cliente.entradilla ??
                  "Tu material, listo para ver y descargar."}{" "}
                Lo que subo a la carpeta aparece aquí solo; si echas en falta
                algo, dímelo y lo tienes en un rato.
              </p>
            )}
          </div>
        </Lectura>
      </header>

      {vacio && (
        <Lectura className="mt-12 text-muted-foreground">
          <p>Aquí todavía no hay nada. En cuanto suba el material, aparece.</p>
        </Lectura>
      )}

      {carpetas.length > 0 && (
        <section className="mt-14">
          <h2 className="font-medium">
            {camino.length === 0 ? "Entregas" : "Carpetas"}
          </h2>
          <div
            className={cn(
              "mt-6 grid gap-4",
              // Dos entregas en una rejilla de cuatro dejan media pantalla en
              // blanco: las columnas no pasan del número de carpetas.
              carpetas.length <= 2
                ? "sm:grid-cols-2"
                : carpetas.length === 3
                  ? "sm:grid-cols-2 lg:grid-cols-3"
                  : "sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
            )}
          >
            {carpetas.map((carpeta) => (
              <TarjetaCarpeta
                key={carpeta.id}
                href={`/clientes/${cliente.slug}/c/${[...camino.map((c) => c.id), carpeta.id].join("/")}`}
                carpeta={carpeta}
                base={base}
              />
            ))}
          </div>
        </section>
      )}

      {media.length > 0 && (
        <section className="mt-14">
          <h2 className="font-medium">Fotos y vídeos</h2>
          <Galeria base={base} archivos={media} />
        </section>
      )}

      {documentos.length > 0 && (
        <section className="mt-14">
          <h2 className="font-medium">Documentos</h2>
          <Lectura className="mt-5">
            <div className="divide-y divide-border">
              {documentos.map((doc) => (
                <Fila
                  key={doc.id}
                  href={`${base}/${doc.id}?v=full&dl=1&t=${doc.token}`}
                  descarga
                  tesela={
                    <TeselaIcono>
                      <DocumentoIcono className="size-4 text-muted-foreground" />
                    </TeselaIcono>
                  }
                  nombre={doc.nombre}
                  dato={pesoLegible(doc.peso)}
                />
              ))}
            </div>
          </Lectura>
        </section>
      )}

      <Lectura className="mt-20 text-muted-foreground">
        <p>
          ¿Falta algo, quieres otra versión o un corte distinto? Escríbeme a{" "}
          <a
            href={`mailto:${PROFILE.email}`}
            className="text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
          >
            {PROFILE.email}
          </a>
          .
        </p>
      </Lectura>
    </Pantalla>
  )
}
