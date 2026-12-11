import { Areas } from "@/components/inicio/areas"
import { Contacto } from "@/components/inicio/contacto"
import { Hero } from "@/components/inicio/hero"
import { PieMinimo } from "@/components/inicio/pie"
import { Presentacion } from "@/components/inicio/presentacion"
import { Proyectos } from "@/components/inicio/proyectos"
import { SiteHeader } from "@/components/site-header"
import { getMachines, getMachineStats } from "@/lib/machines"
import { getAllWriteups } from "@/lib/writeups"

/**
 * La home son dos piezas: una portada a pantalla completa con el logo, y debajo
 * una columna de texto de 760px con la presentación, los proyectos, las dos
 * áreas del sitio y el contacto, separados por hairlines. Es lo opuesto a lo que
 * había (seis capas a sangre con escena 3D y muro de máquinas), y es deliberado:
 * en blanco y negro puro lo único que se puede componer sin ruido es la marca y
 * la tipografía, así que la página se lee en vez de mirarse.
 *
 * Las cifras de /cybersec se leen del contenido real en cada build, no se
 * escriben a mano.
 */
export default async function Page() {
  const [writeups, machineList] = await Promise.all([
    getAllWriteups(),
    getMachines(),
  ])
  const machines = getMachineStats(machineList)

  return (
    <>
      <SiteHeader />
      <Hero />
      <div className="mx-auto w-full max-w-[760px] px-6 pt-20 pb-24 sm:pt-28">
        <Presentacion />
        <Proyectos />
        <Areas writeups={writeups.length} machines={machines} />
        <Contacto />
      </div>
      <PieMinimo />
    </>
  )
}
