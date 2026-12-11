import type { Metadata } from "next"
import { getAllWriteups } from "@/lib/writeups"
import { WriteupsExplorer } from "@/components/cybersec/writeups-explorer"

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
    <main className="pt-14 pb-24">
      <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-10">
        <p className="rotulo">Hack The Box · Apuntes</p>
        <h1 className="mt-3 text-[clamp(1.6rem,3.4vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.02em]">
          Writeups
        </h1>
        <p className="mt-5 max-w-[62ch] text-[17px] leading-[1.65] text-muted-foreground">
          Resoluciones documentadas paso a paso. Enumeración, explotación,
          post-explotación y escalada de privilegios.
        </p>

        <div aria-hidden className="cota mt-8 mb-10" />

        <WriteupsExplorer writeups={writeups} initialQuery={q ?? ""} />
      </div>
    </main>
  )
}
