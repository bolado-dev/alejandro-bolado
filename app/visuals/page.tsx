import { Cifras } from "@/components/ficha"
import { Cabecera, Columna } from "@/components/pagina"
import { Rastro } from "@/components/rastro"
import { Fila, Seccion, Tesela } from "@/components/seccion"
import { Contacto } from "@/components/visuals/contacto"
import { VisualsMark } from "@/components/visuals/mark"
import { Servicios } from "@/components/visuals/servicios"
import { films, photos, showreel } from "@/lib/gallery"
import { visualsCards } from "@/lib/visuals"
import wallpapers from "@/content/wallpapers.json"

/**
 * Portada de Bolado Visuals con las piezas de la portada del sitio: columna de
 * 640px, identidad al cuerpo del texto, cifras, y las disciplinas como filas de
 * listado con su miniatura.
 *
 * Antes era una página de venta —hero de 6rem, dos botones, tres tarjetas de
 * 4:5, pilares Creative/Strategy/Impact y un bloque negro pidiendo
 * presupuesto—. Decía lo mismo que estas tres filas, pero sonaba a otra persona:
 * el portfolio entra hablando y esto entraba vendiendo. Lo que de verdad hacía
 * falta, el contacto, sigue abajo y ahora se llega antes.
 */
export default function VisualsPage() {
  const piezas = films.length + (showreel ? 1 : 0)
  const datos = [
    { etiqueta: "fotografías", valor: String(photos.length) },
    { etiqueta: "piezas de vídeo", valor: String(piezas) },
    { etiqueta: "wallpapers", valor: String(wallpapers.total) },
  ]

  const dato: Record<string, string> = {
    "/visuals/fotografia": `${photos.length} ${photos.length === 1 ? "foto" : "fotos"}`,
    "/visuals/filmmaking": `${piezas} ${piezas === 1 ? "pieza" : "piezas"}`,
    "/visuals/wallpapers": `${wallpapers.total} fondos`,
  }

  return (
    <main className="pt-16 pb-24">
      <Columna>
        <div className="entra">
          <Rastro className="mb-14" />

          {/* La submarca firma con su monograma junto al rótulo, en vez de con
              un segundo bloque de identidad debajo del rastro: dos marcas y dos
              nombres seguidos eran la misma presentación dicha dos veces. */}
          <Cabecera
            rotulo="Bolado Visuals"
            titulo="De la luz al montaje"
            marca={<VisualsMark className="h-5 w-auto" />}
          >
            <div className="space-y-5">
              <p>
                La otra mitad de lo que hago: fotografía y vídeo desde
                Cantabria, con la misma manía por el detalle con la que escribo
                código. Retrato, eventos, marca y piezas en movimiento.
              </p>
              <p>
                Trabajo con una estética limpia y honesta. Cada encargo empieza
                por una conversación sobre qué hay que contar, y de ahí salen la
                luz, el encuadre y el ritmo.
              </p>
            </div>
          </Cabecera>

          <Cifras datos={datos} />
        </div>

        <div
          className="entra"
          style={{ "--d": "120ms" } as React.CSSProperties}
        >
          <Seccion titulo="Disciplinas" id="disciplinas">
            <ul className="divide-y divide-border">
              {visualsCards.map((card) => (
                <li key={card.href}>
                  <Fila
                    href={card.href}
                    nombre={card.title}
                    dato={dato[card.href]}
                    tesela={<Tesela src={card.image} recorta />}
                  >
                    <p>{card.description}</p>
                  </Fila>
                </li>
              ))}
            </ul>
          </Seccion>

          <Servicios />

          <Contacto />
        </div>
      </Columna>
    </main>
  )
}
