import { cn } from "@/lib/utils"

/**
 * Carcasa de página: la columna de lectura y la cabecera con la que abre toda
 * sección del sitio.
 *
 * La portada fijó la medida —640px, cuerpo de 17px, interlínea de 1.65— y es la
 * que usan ahora /cybersec y /visuals. Las páginas con rejilla (máquinas,
 * writeups, galerías) ensanchan el contenedor pero NO el texto: su cabecera
 * sigue midiendo 640, así que el ojo encuentra el titular donde lo dejó.
 */
export function Columna({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[640px] px-6 text-[17px] leading-[1.65]",
        className
      )}
    >
      {children}
    </div>
  )
}

/**
 * Contenedor ancho para rejillas, con el texto limitado a la medida de la
 * columna. Mismo origen a la izquierda que `Columna` no tiene: aquí el titular
 * se alinea con la rejilla, no con el centro de la página.
 */
export function Ancho({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1200px] px-6 sm:px-10", className)}
    >
      {children}
    </div>
  )
}

/**
 * Bloque de texto a la medida de la columna dentro de un contenedor ancho: el
 * titular y los párrafos se alinean con el borde izquierdo de la rejilla, no con
 * el centro de la página.
 */
export function Medida({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("max-w-[640px] text-[17px] leading-[1.65]", className)}>
      {children}
    </div>
  )
}

/**
 * Cabecera de página: rótulo, titular y entradilla. El titular no pasa de
 * ~2.1rem a propósito; en este sitio lo que distingue a un titular es el peso y
 * el tracking, no el tamaño de cartel.
 */
export function Cabecera({
  rotulo,
  titulo,
  marca,
  children,
}: {
  rotulo: string
  titulo: string
  /** Monograma junto al rótulo, para las secciones que firman con el suyo. */
  marca?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <header className="max-w-[640px] text-[17px] leading-[1.65]">
      <div className="flex items-center gap-2.5">
        {marca}
        <p className="text-[0.9em] text-muted-foreground">{rotulo}</p>
      </div>
      <h1 className="mt-3 text-[clamp(1.6rem,3.4vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.02em]">
        {titulo}
      </h1>
      {children && <div className="mt-5 text-muted-foreground">{children}</div>}
    </header>
  )
}
