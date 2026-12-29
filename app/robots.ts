import type { MetadataRoute } from "next"

const SITE = "https://alejandrobolado.es"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Las entregas de clientes son privadas: se llega por enlace y no se
      // indexan. Las páginas mandan además su propia cabecera `noindex`.
      disallow: "/clientes/",
    },
    sitemap: `${SITE}/sitemap.xml`,
  }
}
