/**
 * Contenido de la home. Todo lo editable vive aquí para no tener que tocar
 * componentes.
 *
 * Los proyectos y el stack salen de lo que ya había en el repo
 * (`components/sections.tsx` y `components/sobre-mi/skills.tsx`). Los campos
 * marcados con REVISAR son suposiciones mías que tienes que confirmar.
 */

export const PROFILE = {
  name: "Alejandro Bolado",
  /** Frase en serif itálica sobre el banner. */
  tagline: "Entre el código y la cámara.",
  role: "Desarrollo full-stack · Ciberseguridad y pentesting",
  /** Versión corta para el bloque de identidad de la portada. */
  roleShort: "Desarrollo y pentesting",
  location: "Cantabria, España",
  email: "a.bolado.dev@gmail.com",
  github: "https://github.com/bolado-dev",
  linkedin: "https://linkedin.com/in/alejandrobolado",
  banner: "/hero.webp",
  avatar: "/alejandro.webp",
  /** Variante solo-icono en blanco, la que sirve sobre #0a0a0a. */
  logo: "/Logo ICON-02.png",
  portrait: "/alejandro-bw.webp",
} as const

/**
 * Párrafos de entrada.
 *
 * Lo que va entre llaves lo resuelve `components/inicio/prosa.tsx`:
 * `{texto|icono|enlace}`, con icono y enlace opcionales. `%maquinas%` y
 * `%writeups%` se sustituyen por las cifras reales en cada build, así que el
 * texto no envejece: antes decía "42+ máquinas" con 51 resueltas.
 */
export const INTRO: string[] = [
  "{Construyo cosas y luego intento romperlas.} Desarrollo full-stack con {TypeScript|typescript}, {React|react} y {Next.js|nextjs} por un lado, pentesting por otro, y la {cámara|camara|/visuals} cuando me canso de la pantalla.",
  "Llevo {%maquinas% máquinas de Hack The Box|hackthebox|/cybersec/maquinas} resueltas y {%writeups% writeups|writeup|/cybersec/writeups} publicados explicando cómo, paso a paso, porque documentar el proceso es la mitad del aprendizaje.",
  "Lo último: un {driver de kernel y un parche de tabla ACPI|c|https://github.com/bolado-dev/medion-14-s1-oled-linux} para que un portátil que {Linux|linux} no soportaba del todo funcione como debería.",
  // REVISAR: este párrafo de cierre lo he redactado yo a partir de los enlaces
  // que ya había en la sección de contacto. Cámbialo si no suena a ti.
  "Si quieres hablar de algo, escríbeme al {correo|correo|mailto:a.bolado.dev@gmail.com}, mira el código en {GitHub|github|https://github.com/bolado-dev} o búscame en {LinkedIn|linkedin|https://linkedin.com/in/alejandrobolado}.",
]

export type Experience = {
  company: string
  role: string
  /** "Activo", "Adquirida", "Finalizado"… Opcional. */
  status?: string
  period: string
  logo?: string
  /** Fallback cuando no hay logo: inicial sobre fondo sutil. */
  initial?: string
  bullets?: string[]
}

/**
 * REVISAR — no tengo tu historial laboral y no me lo puedo inventar. Esto es
 * un marcador de posición con lo único que consta en el repo (la formación).
 * Pásame puestos, fechas y dos o tres resultados concretos de cada uno y lo
 * relleno.
 */
export const EXPERIENCE: Experience[] = [
  {
    company: "IES Miguel Herrero",
    role: "ASIR · Administración de Sistemas Informáticos en Red",
    status: "En curso",
    period: "2024 — Presente",
    initial: "M",
  },
]

export type Project = {
  title: string
  /** "Activo" | "Completado" | "Archivado" */
  status: string
  year: string
  description: string
  stack: string[]
  image?: string
  /**
   * Logo del proyecto: un tile cuadrado en `public/projects/<slug>/`, SVG
   * cuando la marca es vectorial y WebP cuando es una ilustración que no se
   * puede vectorizar. Sale junto al título y es la marca real del proyecto, no
   * un icono genérico; si no hay, la tarjeta simplemente no muestra badge.
   */
  icon?: string
  /**
   * Variante del logo para tema oscuro. Solo hace falta cuando la marca lleva
   * una tinta casi negra que se perdería sobre el fondo; los iconos de app, que
   * traen su propio plano de color, no la necesitan.
   */
  iconDark?: string
  live?: string
  repo?: string
}

export const PROJECTS: Project[] = [
  {
    title: "Instep",
    status: "Activo",
    year: "2026",
    description:
      "Panel para peluquerías y barberías: cuánta gente espera, qué butacas están libres, cuánto dura cada servicio y a qué horas se llena el local, en vivo y desde el móvil. Después vendrán retail, restauración, gimnasios, clínicas y oficinas.",
    // REVISAR: Next.js y Tailwind se ven en el propio sitio; el resto de la
    // pila (base de datos, auth, cobros) no se deduce desde fuera. Complétalo.
    stack: ["Next.js", "Tailwind CSS"],
    icon: "/projects/instep/icon.svg",
    live: "https://instep.es",
  },
  {
    title: "tiale",
    status: "Activo",
    year: "2026",
    description:
      "Estudio de software a medida: webs, apps y sistemas, y el trabajo de que te encuentren igual en Google que en las IA — SEO, GEO y growth.",
    stack: ["Astro"],
    icon: "/projects/tiale/icon.svg",
    iconDark: "/projects/tiale/icon-dark.svg",
    live: "https://tiale.es",
  },
  {
    title: "ReSim",
    status: "Activo",
    year: "2026",
    description:
      "Launcher para Assetto Corsa en Windows y Linux. Lee tu biblioteca real de coches y circuitos, monta la carrera con sus rivales y te enseña los resultados al terminar. Convive con Content Manager: puedes tener los dos instalados y usar el que quieras.",
    stack: ["Rust", "Tauri", "TypeScript"],
    icon: "/projects/resim/icon.svg",
    live: "https://github.com/bolado-dev/resim-releases/releases/latest",
  },
  {
    title: "GS3 Training Club",
    status: "Activo",
    year: "2026",
    description:
      "Web del club, en sustitución de su landing de Harbiz. Astro estático: la portada no carga ni una línea de framework. El contenido no está inventado — titular, servicios, FAQ y cifras salen del WebSocket DDP con el que la landing original se servía a sí misma, y las tarifas buenas están transcritas de los dos tablones de recepción, que iban por delante de lo digital. Encima, una demo de panel de socio con reserva de clases y gráficas propias; es lo único que monta React, como isla.",
    stack: ["Astro", "TypeScript", "React", "Tailwind CSS", "D3"],
    image: "/projects/gs3trainingclub/screenshot.webp",
    icon: "/projects/gs3trainingclub/icon.svg",
  },
  {
    title: "Spotted",
    status: "Activo", // REVISAR
    year: "2026",
    description:
      "App para amantes del motor: fotografía los coches que te encuentras, guárdalos en tu garaje y descúbrelos en un mapa por ubicación.",
    stack: ["React Native", "TypeScript", "Node.js", "PostgreSQL"], // REVISAR
    image: "/projects/spotted/screenshot.webp",
    icon: "/projects/spotted/icon.svg",
    live: "https://spotted.es",
  },
  {
    title: "dock",
    status: "Activo",
    year: "2026",
    description:
      "Un dock para bspwm que se esconde solo: tus aplicaciones, el estado del equipo, los avisos y los paneles, en una barra que sale al llevar el ratón al borde. Es la continuación de island, con el mismo motor de cairo y muelles.",
    stack: ["Python", "GTK 3", "cairo", "X11"],
    icon: "/projects/dock/icon.svg",
    repo: "https://github.com/bolado-dev/dock",
  },
  {
    title: "Cajón",
    status: "Activo",
    year: "2026",
    description:
      "Explorador de archivos para Linux, rápido y ligero, que también es el selector que abren los demás programas. Buscar es escribir, la barra espaciadora enseña una vista previa y hay una carpeta privada cifrada.",
    stack: ["Rust", "GTK 4"],
    icon: "/projects/cajon/icon.svg",
    repo: "https://github.com/bolado-dev/cajon",
  },
  {
    title: "island",
    status: "Activo",
    year: "2026",
    description:
      "Notch para bspwm con la mecánica del Dynamic Island: una ventana GTK transparente que se dibuja con cairo a 60 fps en vez de una barra de estado. Se repliega para devolverle la pantalla entera a las ventanas y se despliega con notificaciones, volumen o carga; las transiciones usan muelles amortiguados porque el destino puede cambiar a mitad de animación. Trae lanzador, calendario y paneles de wifi, energía y mosaico.",
    stack: ["Python", "GTK 3", "cairo", "X11"],
    image: "/projects/island/screenshot.webp",
    icon: "/projects/island/icon.svg",
    repo: "https://github.com/bolado-dev/island",
  },
  {
    title: "MEDION 14 S1 OLED — Linux fixes",
    status: "Activo", // REVISAR
    year: "2026", // REVISAR
    description:
      "Driver a medida para el teclado interno (scancodes corruptos y LED de Bloq Mayús nunca implementado) y parche de la tabla ACPI DSDT que arregla que la batería nunca reportase “Charging”, cargado en caliente vía initrd sin flashear la BIOS.",
    stack: ["C", "Python", "Bash", "ACPI"],
    image: "/projects/medion-linux-fixes/laptop.webp",
    icon: "/projects/medion-linux-fixes/icon.svg",
    repo: "https://github.com/bolado-dev/medion-14-s1-oled-linux",
  },
]

/** Bio de la sección "Mí". `strong` resalta en blanco. */
export const ABOUT: { text: string; strong?: string[] }[] = [
  {
    text: "Desarrollador y estudiante de ASIR en Cantabria. Empecé tocando sistemas por curiosidad y acabé partiendo el tiempo entre escribir código y entender por qué el código de otros se rompe.",
    strong: ["Desarrollador y estudiante de ASIR en Cantabria."],
  },
  {
    text: "Ahora mismo: 42+ máquinas de Hack The Box, 51 writeups publicados y un manual de pentesting propio con siete bloques, desde reconocimiento hasta Active Directory y binary exploitation.",
    strong: ["un manual de pentesting propio"],
  },
  {
    text: "Y cuando cierro el portátil, fotografía, filmmaking y wallpapers — que es la otra mitad de Bolado Visuals.",
    strong: ["Bolado Visuals"],
  },
]

/** Stack con slug de simple-icons para el logo. */
export const STACK: { name: string; slug: string }[] = [
  { name: "TypeScript", slug: "typescript" },
  { name: "React", slug: "react" },
  { name: "Next.js", slug: "nextdotjs" },
  { name: "Node.js", slug: "nodedotjs" },
  { name: "Python", slug: "python" },
  { name: "PostgreSQL", slug: "postgresql" },
  { name: "Tailwind CSS", slug: "tailwindcss" },
  { name: "Docker", slug: "docker" },
  { name: "Linux", slug: "linux" },
  { name: "Git", slug: "git" },
]

/** Herramientas de ciberseguridad y edición, en la fila de "Skills". */
export const TOOLS: { name: string; slug: string }[] = [
  { name: "Kali Linux", slug: "kalilinux" },
  { name: "Burp Suite", slug: "burpsuite" },
  { name: "Wireshark", slug: "wireshark" },
  { name: "Hack The Box", slug: "hackthebox" },
  { name: "Lightroom", slug: "adobelightroom" },
  { name: "DaVinci Resolve", slug: "davinciresolve" },
]

/** Entradas del bloque "Archivo". */
export const ARCHIVE: {
  title: string
  description: string
  year: string
  href: string
}[] = [
  {
    title: "Manual de pentesting",
    description:
      "Siete bloques, de reconocimiento a Active Directory y binary exploitation.",
    year: "2026",
    href: "/cybersec/manual",
  },
  {
    title: "Bolado Visuals",
    description: "La otra mitad: fotografía, filmmaking y wallpapers.",
    year: "2025",
    href: "/visuals",
  },
]

export const QUOTE = {
  text: "Lo que no se documenta, no se ha aprendido.",
  author: "",
} as const

/**
 * Notas cortas del acordeón. Vacío a propósito: son opiniones tuyas y no me
 * las voy a inventar. Añade `{ title, body }` y la sección aparece sola.
 */
export const THOUGHTS: { title: string; body: string }[] = []
