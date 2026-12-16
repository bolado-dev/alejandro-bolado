import type { Metadata } from "next"
import { getAllWriteups } from "@/lib/writeups"
import { WriteupsExplorer } from "@/components/cybersec/writeups-explorer"
import { Ancho, Cabecera } from "@/components/pagina"
import { Rastro } from "@/components/rastro"

export const metadata: Metadata = {
  title: "Writeups",
  description:
    "Writeups de Hack The Box: pentesting, explotación y escalada de privilegios paso a paso.",
}

export default async function WriteupsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const [writeups, { q }] = await Promise.all([getAllWriteups(), searchParams])

  return (
    <main className="pt-16 pb-24">
      <Ancho className="entra">
        <Rastro className="mb-14" />
        <Cabecera rotulo="Hack The Box · Apuntes" titulo="Writeups">
          <p>
            Resoluciones documentadas paso a paso. Enumeración, explotación,
            post-explotación y escalada de privilegios.
          </p>
        </Cabecera>

        <WriteupsExplorer writeups={writeups} initialQuery={q ?? ""} />
      </Ancho>
    </main>
  )
}
