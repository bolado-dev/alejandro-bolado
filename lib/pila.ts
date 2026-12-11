/**
 * La pila: el esqueleto de la home.
 *
 * La home ya no es una lista de secciones etiquetadas (Intro, Experiencia,
 * Proyectos, Sobre mí…) porque ese orden no dice nada de nadie: lo tiene
 * cualquier plantilla. Aquí el eje es una afirmación concreta y comprobable —
 * que el trabajo va de un extremo al otro de las capas que hay entre el átomo
 * y la imagen — y se sube por ellas al hacer scroll.
 *
 * Cada capa se enseña con SU artefacto, no con una tarjeta: el firmware en
 * bytes, el adversario como las 305 máquinas, la imagen como hoja de
 * contactos. El texto acompaña; no sustituye.
 */

export type Capa = {
  /** Ancla de la URL y de la navegación lateral. */
  id: string
  /** Ordinal que se pinta en grande al abrir la banda. */
  n: string
  /** Nombre de la capa, en versalitas. */
  nombre: string
  /** Una línea. La idea entera de la capa, sin adjetivos. */
  claim: string
  /** Dato medible de la capa; va en la cornisa, en monoespaciada. */
  medida: string
}

export const CAPAS: Capa[] = [
  {
    id: "materia",
    n: "01",
    nombre: "Materia",
    claim: "Lo que se puede tocar.",
    medida: "52 × 28 × 1,6 mm",
  },
  {
    id: "silicio",
    n: "02",
    nombre: "Silicio",
    claim: "Lo que corre antes de que haya sistema.",
    medida: "DSDT · 4 bytes",
  },
  {
    id: "maquina",
    n: "03",
    nombre: "Máquina",
    claim: "El escritorio me lo hago yo.",
    medida: "60 fps · GTK + cairo",
  },
  {
    id: "adversario",
    n: "04",
    nombre: "Adversario",
    claim: "Romper lo que otros construyeron, y contarlo.",
    medida: "51 / 305",
  },
  {
    id: "producto",
    n: "05",
    nombre: "Producto",
    claim: "Hasta que hay alguien al otro lado usándolo.",
    medida: "5 en marcha",
  },
  {
    id: "imagen",
    n: "06",
    nombre: "Imagen",
    claim: "Y cuando cierro el portátil.",
    medida: "50 mm · f/1.8",
  },
]

/** La tesis de la portada. Es la única frase larga de la home. */
export const TESIS = {
  nombre: "Alejandro Bolado",
  linea1: "Trabajo en todas las capas",
  linea2: "entre el átomo y la imagen.",
  pie: "Cantabria · desarrollo, seguridad, firmware y cámara",
} as const
