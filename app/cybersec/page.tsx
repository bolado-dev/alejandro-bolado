import { CyberHero } from "@/components/cybersec/cyber-hero"
import { GithubIcon } from "@/components/icons/github-icon"
import { BookOpen, FileText, Server, Terminal } from "@/components/icons/solar"
import { Fila, Seccion, TeselaIcono } from "@/components/seccion"
import { getMachines, getMachineStats } from "@/lib/machines"
import { getManualNav } from "@/lib/manual"
import { getAllWriteups } from "@/lib/writeups"

/**
 * Portada de /cybersec, construida con las mismas piezas que la del sitio:
 * columna de 640px, ficha de cifras, secciones numeradas con su cota y filas
 * de listado. Antes eran tres tarjetas grandes en rejilla; el listado dice lo
 * mismo en un tercio de alto y, sobre todo, suena a la misma persona.
 */
export default async function CybersecLanding() {
  const [writeups, manual, machineList] = await Promise.all([
    getAllWriteups(),
    getManualNav(),
    getMachines(),
  ])
  const machineStats = getMachineStats(machineList)
  const manualPages = manual.reduce((acc, s) => acc + s.pages.length, 0)

  return (
    <main className="mx-auto w-full max-w-[640px] px-6 pt-16 pb-24 text-[17px] leading-[1.65]">
      <CyberHero
        writeups={writeups.length}
        machines={machineStats}
        manualPages={manualPages}
      />

      <Seccion titulo="Secciones" ordinal="01" dato="Tres entradas">
        <ul className="divide-y divide-border">
          <li>
            <Fila
              href="/cybersec/maquinas"
              nombre="Máquinas"
              dato={`${machineStats.done}/${machineStats.total} resueltas`}
              tesela={
                <TeselaIcono>
                  <Server className="size-4" />
                </TeselaIcono>
              }
            >
              <p>
                El listado completo: resueltas y pendientes, con buscador por
                técnica, sistema operativo, dificultad y certificación.
              </p>
            </Fila>
          </li>
          <li>
            <Fila
              href="/cybersec/writeups"
              nombre="Writeups"
              dato={`${writeups.length} entradas`}
              tesela={
                <TeselaIcono>
                  <FileText className="size-4" />
                </TeselaIcono>
              }
            >
              <p>
                Máquinas de Hack The Box resueltas paso a paso, filtrables por
                dificultad y técnica.
              </p>
            </Fila>
          </li>
          <li>
            <Fila
              href="/cybersec/manual"
              nombre="Manual"
              dato={`${manual.length} ${manual.length === 1 ? "sección" : "secciones"}`}
              tesela={
                <TeselaIcono>
                  <BookOpen className="size-4" />
                </TeselaIcono>
              }
            >
              <p>
                Apuntes técnicos de referencia. Conceptos, protecciones y
                técnicas de explotación.
              </p>
            </Fila>
          </li>
        </ul>
      </Seccion>

      <Seccion titulo="Entorno" ordinal="02" dato="Escritorio">
        <ul className="divide-y divide-border">
          <li>
            <Fila
              href="https://github.com/bolado-dev/BoladoBSPWM"
              nombre="BoladoBSPWM"
              dato="bolado-dev"
              tesela={
                <TeselaIcono>
                  <Terminal className="size-4" />
                </TeselaIcono>
              }
            >
              <p>
                Mi entorno de hacking: escritorio sobre BSPWM con Polybar, Rofi,
                Kitty y scripts propios.
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-muted-foreground/80">
                <GithubIcon className="size-3.5" />
                bolado-dev/BoladoBSPWM
              </p>
            </Fila>
          </li>
        </ul>
      </Seccion>
    </main>
  )
}
