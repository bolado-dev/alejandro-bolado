import Link from "next/link"

/**
 * Carcasa de sección y fila de listado, el patrón que repiten todas las
 * secciones de la portada: un rótulo al peso del cuerpo (no un titular), un
 * enlace opcional a la derecha, y debajo filas de tesela, nombre y dato.
 *
 * Las filas no llevan borde ni fondo: lo que las separa es el aire y la
 * alineación de las teselas. En blanco y negro, una caja por fila convierte
 * cualquier listado en una parrilla de cajas.
 */
export function Seccion({
  titulo,
  id,
  enlace,
  children,
}: {
  titulo: string
  id?: string
  enlace?: { href: string; label: string }
  children: React.ReactNode
}) {
  return (
    <section id={id} className="mt-16 scroll-mt-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-medium">{titulo}</h2>
        {enlace && (
          <Link
            href={enlace.href}
            className="text-[0.9em] text-muted-foreground transition-colors hover:text-foreground"
          >
            {enlace.label} →
          </Link>
        )}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

/** Tesela cuadrada del listado: el logo real cuando lo hay, y si no una inicial. */
export function Tesela({
  src,
  alt,
  inicial,
  dosTintas = false,
}: {
  src?: string
  alt?: string
  inicial?: string
  dosTintas?: boolean
}) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-border bg-secondary">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? ""}
          aria-hidden={alt ? undefined : true}
          className={
            dosTintas
              ? "size-5 object-contain grayscale dark:invert"
              : "size-5 object-contain grayscale"
          }
        />
      ) : (
        <span className="text-[13px] font-medium text-muted-foreground">
          {inicial}
        </span>
      )}
    </span>
  )
}

/** Fila de listado: tesela, nombre, dato a la derecha y pie opcional. */
export function Fila({
  href,
  tesela,
  nombre,
  dato,
  children,
}: {
  href?: string
  tesela: React.ReactNode
  nombre: string
  dato?: React.ReactNode
  children?: React.ReactNode
}) {
  const externo = href?.startsWith("http")
  const cuerpo = (
    <>
      <div className="flex items-center gap-3">
        {tesela}
        <span className="min-w-0 flex-1 font-medium">{nombre}</span>
        {dato && (
          <span className="shrink-0 text-[0.9em] text-muted-foreground">
            {dato}
          </span>
        )}
      </div>
      {children && (
        <div className="mt-2 pl-11 text-[0.95em] leading-[1.6] text-muted-foreground">
          {children}
        </div>
      )}
    </>
  )

  const clase = "group block py-3 transition-opacity hover:opacity-70"

  if (!href) return <div className="py-3">{cuerpo}</div>
  return externo ? (
    <a href={href} target="_blank" rel="noreferrer" className={clase}>
      {cuerpo}
    </a>
  ) : (
    <Link href={href} className={clase}>
      {cuerpo}
    </Link>
  )
}
