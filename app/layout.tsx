// app/layout.tsx
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { SmoothScroll } from "@/components/smooth-scroll"
import { fontMono, fontSans } from "@/lib/fonts"
import { cn } from "@/lib/utils"
import type { Metadata } from "next"

export const metadata: Metadata = {
  metadataBase: new URL("https://alejandrobolado.es"),
  title: {
    default: "Alejandro Bolado",
    template: "%s",
  },
  description:
    "Portfolio de Alejandro Bolado: desarrollo full-stack, ciberseguridad y pentesting, fotografía y filmmaking. Entre el código y la cámara.",
  keywords: [
    "Alejandro Bolado",
    "desarrollo full-stack",
    "ciberseguridad",
    "pentesting",
    "hacking ético",
    "fotografía",
    "filmmaking",
    "wallpapers",
    "portfolio",
    "desarrollador",
    "Next.js",
  ],
  openGraph: {
    title: "Alejandro Bolado",
    description:
      "Portfolio de Alejandro Bolado: desarrollo full-stack, ciberseguridad y pentesting, fotografía y filmmaking. Entre el código y la cámara.",
    type: "website",
    locale: "es_ES",
    url: "https://alejandrobolado.es",
  },
  twitter: {
    card: "summary_large_image",
    title: "Alejandro Bolado",
    description:
      "Portfolio de Alejandro Bolado: desarrollo full-stack, ciberseguridad y pentesting, fotografía y filmmaking. Entre el código y la cámara.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={cn(fontSans.variable, fontMono.variable)}
    >
      <head>
        {/* Sin JS no hay IntersectionObserver que conmute data-shown, y el
            estado inicial de las entradas vive en CSS: sin esto el contenido
            se quedaría invisible para siempre. */}
        <noscript>
          <style>{`.ink-reveal,.ink-stagger > *{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body
        className={cn("bg-background font-sans text-foreground antialiased")}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
        >
          <SmoothScroll />
          <main>{children}</main>
        </ThemeProvider>
      </body>
    </html>
  )
}
