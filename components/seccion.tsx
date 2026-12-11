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
  ordinal,
  dato,
  id,
  enlace,
  children,
}: {
  titulo: string
  /** Número de sección, como en un plano: 01, 02, 03. */
  ordinal: string
  /** Dato de cabecera a la derecha: cuántas entradas, qué cubre. */
  dato?: string
  id?: string
  enlace?: { href: string; label: string }
  children: React.ReactNode
}) {
  return (
    <section id={id} className="mt-16 scroll-mt-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-3">
          <span className="cifra text-[12px] text-muted-foreground">
            {ordinal}
          </span>
          <span className="font-medium">{titulo}</span>
        </h2>
        {enlace ? (
          <Link
            href={enlace.href}
            className="rotulo transition-colors hover:text-foreground"
          >
            {enlace.label} →
          </Link>
        ) : (
          dato && <span className="rotulo">{dato}</span>
        )}
      </div>
      <div aria-hidden className="cota mt-3" />
      <div className="mt-5">{children}</div>
    </section>
  )
}

/**
 * Tesela cuadrada del listado: el logo del proyecto, en su color.
 *
 * La interfaz es blanco y negro, pero las marcas ajenas no: un logo en escala
 * de grises deja de ser el logo. El icono va a sangre dentro de la tesela
 * porque casi todos son fichas de app que ya traen su propio plano de color;
 * el borde solo se nota en los que son transparentes.
 */
export function Tesela({
  src,
  srcDark,
  alt,
  inicial,
}: {
  src?: string
  srcDark?: string
  alt?: string
  inicial?: string
}) {
  const clase = "size-full object-contain"
  return (
    <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-border bg-secondary">
      {src ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt ?? ""}
            aria-hidden={alt ? undefined : true}
            className={srcDark ? `${clase} dark:hidden` : clase}
          />
          {srcDark && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={srcDark}
              alt=""
              aria-hidden
              className={`${clase} hidden dark:block`}
            />
          )}
        </>
      ) : (
        <span className="text-[13px] font-medium text-muted-foreground">
          {inicial}
        </span>
      )}
    </span>
  )
}

/** Tesela con un icono de interfaz en vez de un logo de marca. */
export function TeselaIcono({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] border border-border bg-secondary">
      {children}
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
