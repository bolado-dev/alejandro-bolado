export type VisualsCard = {
  title: string
  description: string
  href: string
  image: string
  /** Si existe, se reproduce en bucle en vez de mostrar `image` como estática. */
  video?: string
}

export const visualsCards: VisualsCard[] = [
  {
    title: "Fotografía",
    description:
      "Retrato, calle y paisaje. Composición y luz con una mirada limpia y atenta al detalle.",
    href: "/visuals/fotografia",
    image: "/photography/01.webp",
  },
  {
    title: "Filmmaking",
    description:
      "De la idea al montaje final: rodaje, color y ritmo para contar historias en movimiento.",
    href: "/visuals/filmmaking",
    image: "/film/showreel-poster.webp",
    video: "/film/showreel.mp4",
  },
  {
    title: "Wallpapers",
    description:
      "Fondos propios para tu escritorio: coches, macOS y piezas abstractas en alta resolución.",
    href: "/visuals/wallpapers",
    image: "/wallpapers/topographic.webp",
  },
]

export type VisualsService = {
  /** Clave del icono en components/icons/solar. */
  icon: "User" | "Camera" | "Target" | "Clapperboard"
  title: string
  desc: string
  /** Disciplina a la que pertenece, para filtrar por página. */
  area: "foto" | "video"
}

export const visualsServices: VisualsService[] = [
  {
    icon: "User",
    title: "Retrato y marca personal",
    desc: "Sesiones de retrato para redes, web o prensa. Imágenes que transmiten quién eres.",
    area: "foto",
  },
  {
    icon: "Camera",
    title: "Eventos y bodas",
    desc: "Cobertura de eventos, celebraciones y bodas. Los momentos que importan, con naturalidad.",
    area: "foto",
  },
  {
    icon: "Target",
    title: "Comercial y producto",
    desc: "Producto, espacios y marca para catálogos, e-commerce y campañas.",
    area: "foto",
  },
  {
    icon: "Clapperboard",
    title: "Filmmaking y reels",
    desc: "Vídeo corporativo, videoclips y piezas de redes. Del guion al montaje final.",
    area: "video",
  },
]
