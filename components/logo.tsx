/**
 * El logo, inline y en `currentColor`.
 *
 * Los dos SVG de `public/` (`Logo SVG-01` blanco, `Logo SVG-02` negro) obligaban
 * a elegir archivo según el tema y, metidos en un `<img>`, no se pueden animar.
 * Aquí el trazado es el mismo del archivo negro, pero hereda el color del
 * texto: sirve igual sobre blanco que sobre negro, y se puede dibujar.
 *
 * Las coordenadas salen de `public/Logo SVG-02.svg` sin tocarlas: el monograma
 * es la caja 395.64 0 443.72 340.89 de ese archivo.
 */

/** Monograma: una sola silueta con su contorno interior. */
const MARK =
  "M670.99,0h-106.98l-168.37,271.15,76.36,50.29,29.52,19.45,115.98-62.37,115.98,62.37,29.52-19.45,76.36-50.29L670.99,0ZM742.51,295.68l-8.46,6.15-116.23-63.4-.31-.16-.31.16-116.23,63.4-8.46-6.15-2.65-1.94,2.65-4.31,77.08-125.12.07-.12,47.54-77.18v-1.01l.31.51.31-.51v1.01l47.54,77.18.07.12,77.08,125.12,2.65,4.31-2.65,1.94Z"

/**
 * Monograma, para la cabecera, la portada y los pies.
 *
 * Con `animated` se dibuja a trazo y luego se rellena; el grosor del trazo va
 * en unidades del viewBox (ver `.logo-dibujo` en globals.css), así que se ve
 * igual de fino a 44px que a 300px.
 */
export function LogoMark({
  className,
  animated = false,
}: {
  className?: string
  animated?: boolean
}) {
  return (
    <svg
      viewBox="395.64 0 443.72 340.89"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className={className}
    >
      <path
        d={MARK}
        className={animated ? "logo-dibujo" : undefined}
        pathLength={animated ? 1 : undefined}
      />
    </svg>
  )
}
