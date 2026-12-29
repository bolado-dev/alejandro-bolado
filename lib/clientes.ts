import "server-only"

import {
  CARPETA,
  type DriveEntry,
  descendienteDe,
  listarCarpeta,
  listarVarias,
  metadatos,
} from "@/lib/drive"
import { firmaArchivo, secretoClientes, slugDeCarpeta } from "@/lib/enlaces"
import {
  type Archivo,
  type Carpeta,
  type Cliente,
  type Entrega,
  tipoDe,
} from "@/lib/entregas"
import { CLIENTE_DEMO, DEMO_ACTIVA, entregaDemo } from "@/lib/clientes-demo"

/**
 * El apartado privado de cada cliente: una carpeta de Drive servida como
 * galería de entrega.
 *
 * **Drive es el registro.** Cada carpeta que cuelga de `Clientes/` es un
 * cliente, su slug se deriva de su id (ver `lib/enlaces.ts`) y su descripción
 * en Drive es la entradilla. Dar de alta a alguien es crear una carpeta; dar de
 * baja es sacarla de ahí. El repo no guarda ni un nombre, así que no hay nada
 * que commitear ni que desplegar cuando entra un cliente nuevo.
 *
 * No hay índice ni enlace desde ninguna parte: a cada uno se llega por su
 * enlace, y `robots.ts` mantiene todo `/clientes` fuera de los buscadores.
 */

function raizClientes(): string {
  const id = process.env.CLIENTES_CARPETA
  if (!id) {
    throw new Error(
      "Falta CLIENTES_CARPETA: el id de la carpeta `Clientes/` de Drive."
    )
  }
  return id
}

export async function getClientes(): Promise<Cliente[]> {
  const secreto = secretoClientes()
  const entradas = await listarCarpeta(raizClientes())

  return entradas
    .filter((e) => e.mimeType === CARPETA)
    .map((e) => ({
      slug: slugDeCarpeta(e.name, e.id, secreto),
      nombre: e.name,
      carpeta: e.id,
      entradilla: e.description || undefined,
    }))
}

export async function getCliente(slug: string): Promise<Cliente | undefined> {
  // El cliente de ejemplo solo existe con CLIENTES_DEMO=1; ver lib/clientes-demo.ts.
  if (DEMO_ACTIVA && slug === CLIENTE_DEMO.slug) return CLIENTE_DEMO

  const clientes = await getClientes()
  return clientes.find((c) => c.slug === slug)
}

function aArchivo(entry: DriveEntry, slug: string, secreto: string): Archivo {
  const media = entry.imageMediaMetadata ?? entry.videoMediaMetadata
  const ms = entry.videoMediaMetadata?.durationMillis
  return {
    id: entry.id,
    nombre: entry.name,
    tipo: tipoDe(entry.mimeType),
    mimeType: entry.mimeType,
    peso: entry.size ? Number(entry.size) : undefined,
    width: media?.width,
    height: media?.height,
    duracion: ms ? Math.round(Number(ms) / 1000) : undefined,
    token: firmaArchivo(slug, entry.id, secreto),
  }
}

const esMedia = (e: DriveEntry) =>
  e.mimeType !== CARPETA && tipoDe(e.mimeType) !== "otro"

/**
 * Portada y recuento de cada carpeta, en dos consultas como mucho.
 *
 * La portada es el primer archivo que se encuentra bajando hasta dos niveles,
 * que es lo que hace falta con `Cliente / Sesión / Fotos`. Antes esto pedía una
 * lista por carpeta —seis viajes a Drive para una raíz con cinco entregas, y
 * hasta veintiséis si había que bajar—; ahora son dos rondas agrupadas.
 */
async function conPortada(
  carpetas: DriveEntry[],
  slug: string,
  secreto: string
): Promise<Carpeta[]> {
  const hijos = await listarVarias(carpetas.map((c) => c.id))

  // Las que no tienen media directa: se mira dentro de sus subcarpetas.
  const pendientes = carpetas.filter(
    (c) => !(hijos.get(c.id) ?? []).some(esMedia)
  )
  const nietos = await listarVarias(
    pendientes.flatMap((c) =>
      (hijos.get(c.id) ?? [])
        .filter((e) => e.mimeType === CARPETA)
        .slice(0, 4)
        .map((e) => e.id)
    )
  )

  return carpetas.map((c) => {
    const propios = hijos.get(c.id) ?? []
    const portada =
      propios.find(esMedia) ??
      propios
        .filter((e) => e.mimeType === CARPETA)
        .flatMap((sub) => nietos.get(sub.id) ?? [])
        .find(esMedia)

    return {
      id: c.id,
      nombre: c.name,
      modificado: c.modifiedTime,
      cuenta: propios.filter((e) => e.mimeType !== CARPETA).length,
      portada: portada?.id,
      portadaToken: portada
        ? firmaArchivo(slug, portada.id, secreto)
        : undefined,
    }
  })
}

/**
 * El contenido de una carpeta del cliente, o `null` si la ruta no cuelga de la
 * suya. Cada tramo se comprueba contra la raíz: un id ajeno pegado a mano en la
 * URL no abre nada, ni siquiera para leer el nombre de la carpeta.
 */
export async function getEntrega(
  cliente: Cliente,
  ruta: string[] = []
): Promise<Entrega | null> {
  if (DEMO_ACTIVA && cliente.carpeta === CLIENTE_DEMO.carpeta) {
    return entregaDemo(ruta)
  }

  const secreto = secretoClientes()
  const camino: Carpeta[] = []

  for (const id of ruta) {
    if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) return null
    if (!(await descendienteDe(id, cliente.carpeta))) return null
    const entry = await metadatos(id)
    if (entry.mimeType !== CARPETA) return null
    camino.push({
      id: entry.id,
      nombre: entry.name,
      modificado: entry.modifiedTime,
    })
  }

  const actual = ruta.at(-1) ?? cliente.carpeta
  const entradas = await listarCarpeta(actual)

  return {
    camino,
    carpetas: await conPortada(
      entradas.filter((e) => e.mimeType === CARPETA),
      cliente.slug,
      secreto
    ),
    archivos: entradas
      .filter((e) => e.mimeType !== CARPETA)
      .map((e) => aArchivo(e, cliente.slug, secreto)),
  }
}
