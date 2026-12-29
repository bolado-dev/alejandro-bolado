import crypto from "node:crypto"

/**
 * Cliente mínimo de Google Drive para el apartado de clientes.
 *
 * No usa `googleapis` a propósito: para lo que hace falta aquí —pedir un token,
 * listar una carpeta y servir un archivo— basta con firmar un JWT de cuenta de
 * servicio con `node:crypto` y hablar con la API REST. Son cien líneas frente a
 * un paquete de varios megas que arrastra medio Google Cloud.
 *
 * No lleva `server-only` a propósito: `scripts/enlaces.mjs` lo importa tal cual
 * desde Node para imprimir los enlaces sin levantar la web. Quien sí lo lleva
 * es `lib/clientes.ts`, que es el que no debe cruzar al navegador.
 *
 * La cuenta de servicio solo necesita permiso de lectura sobre la carpeta
 * `Clientes/` de Drive: se comparte con su correo como se comparte con una
 * persona. Credenciales en `.env.local`:
 *
 *   GOOGLE_DRIVE_CLIENT_EMAIL=...@....iam.gserviceaccount.com
 *   GOOGLE_DRIVE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END..."
 */

/** Etiqueta de caché común a todas las respuestas de Drive. */
export const ETIQUETA = "drive"

const TOKEN_URL = "https://oauth2.googleapis.com/token"
const API = "https://www.googleapis.com/drive/v3"
const SCOPE = "https://www.googleapis.com/auth/drive.readonly"

/** Los campos que pide cualquier listado: lo justo para pintar una entrega. */
const CAMPOS =
  "id,name,mimeType,description,size,modifiedTime,thumbnailLink,imageMediaMetadata(width,height),videoMediaMetadata(width,height,durationMillis)"

export type DriveEntry = {
  id: string
  name: string
  mimeType: string
  /** Lo que escribas en "Detalles → Descripción" de la carpeta en Drive. */
  description?: string
  size?: string
  modifiedTime?: string
  thumbnailLink?: string
  parents?: string[]
  imageMediaMetadata?: { width?: number; height?: number }
  videoMediaMetadata?: {
    width?: number
    height?: number
    durationMillis?: string
  }
}

export const CARPETA = "application/vnd.google-apps.folder"

/** `true` si hay credenciales en el entorno; la UI lo usa para avisar en vez de reventar. */
export function driveConfigurado(): boolean {
  return Boolean(
    process.env.GOOGLE_DRIVE_CLIENT_EMAIL &&
    process.env.GOOGLE_DRIVE_PRIVATE_KEY
  )
}

function credenciales(): { email: string; key: string } {
  const email = process.env.GOOGLE_DRIVE_CLIENT_EMAIL
  const key = process.env.GOOGLE_DRIVE_PRIVATE_KEY
  if (!email || !key) {
    throw new Error(
      "Faltan GOOGLE_DRIVE_CLIENT_EMAIL y GOOGLE_DRIVE_PRIVATE_KEY en el entorno."
    )
  }
  // En los paneles de entorno la clave viaja en una línea, con los saltos
  // escapados; y a veces entrecomillada.
  return {
    email,
    key: key.replace(/^"|"$/g, "").replace(/\\n/g, "\n"),
  }
}

function base64url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

let cache: { token: string; expira: number } | null = null

/** Token de acceso, reutilizado hasta un minuto antes de caducar. */
async function token(): Promise<string> {
  if (cache && Date.now() < cache.expira) return cache.token

  const { email, key } = credenciales()
  const ahora = Math.floor(Date.now() / 1000)
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))
  const claim = base64url(
    JSON.stringify({
      iss: email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: ahora,
      exp: ahora + 3600,
    })
  )
  const firma = base64url(
    crypto.createSign("RSA-SHA256").update(`${header}.${claim}`).sign(key)
  )

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claim}.${firma}`,
    }),
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`Drive: no se pudo obtener el token (${res.status})`)
  }

  const data = (await res.json()) as {
    access_token: string
    expires_in: number
  }
  cache = {
    token: data.access_token,
    expira: Date.now() + (data.expires_in - 60) * 1000,
  }
  return cache.token
}

async function api<T>(
  ruta: string,
  params: Record<string, string>,
  revalidate = 300
): Promise<T> {
  const url = new URL(`${API}${ruta}`)
  url.searchParams.set("supportsAllDrives", "true")
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${await token()}` },
    // La etiqueta permite tirar toda la caché de Drive de golpe cuando el cron
    // detecta un cambio, en vez de esperar a que expire cada `revalidate`.
    next: { revalidate, tags: [ETIQUETA] },
  })

  if (!res.ok) {
    throw new Error(`Drive ${res.status} en ${ruta}: ${await res.text()}`)
  }
  return res.json() as Promise<T>
}

/** Metadatos de un archivo o carpeta. */
export async function metadatos(id: string): Promise<DriveEntry> {
  return api<DriveEntry>(`/files/${id}`, { fields: CAMPOS })
}

/** Padres de un archivo, para comprobar de quién cuelga. */
async function padres(id: string): Promise<string[]> {
  // La jerarquía cambia poco y se consulta en cada archivo que se sirve, así
  // que se cachea más tiempo que un listado.
  const { parents } = await api<{ parents?: string[] }>(
    `/files/${id}`,
    { fields: "parents" },
    3600
  )
  return parents ?? []
}

/** Hijos directos de una carpeta, carpetas primero y por nombre. */
export async function listarCarpeta(id: string): Promise<DriveEntry[]> {
  const entradas: DriveEntry[] = []
  let pageToken: string | undefined

  do {
    const page: { files?: DriveEntry[]; nextPageToken?: string } = await api(
      "/files",
      {
        q: `'${id}' in parents and trashed = false`,
        fields: `nextPageToken,files(${CAMPOS})`,
        pageSize: "200",
        orderBy: "folder,name_natural",
        includeItemsFromAllDrives: "true",
        ...(pageToken ? { pageToken } : {}),
      }
    )
    entradas.push(...(page.files ?? []))
    pageToken = page.nextPageToken
  } while (pageToken)

  return entradas
}

/**
 * Los hijos de varias carpetas en **una sola consulta**, agrupados por padre.
 *
 * Es la diferencia entre pintar una raíz con cinco entregas en seis viajes a
 * Drive o en uno: `files.list` acepta `or`, así que no hay motivo para pedir
 * una carpeta cada vez. Devuelve un mapa id de carpeta → hijos.
 */
export async function listarVarias(
  ids: string[]
): Promise<Map<string, DriveEntry[]>> {
  const grupos = new Map<string, DriveEntry[]>(ids.map((id) => [id, []]))
  if (ids.length === 0) return grupos

  // Drive se atraganta con cláusulas enormes; de cien en cien va sobrado.
  for (let i = 0; i < ids.length; i += 100) {
    const lote = ids.slice(i, i + 100)
    const q = `(${lote.map((id) => `'${id}' in parents`).join(" or ")}) and trashed = false`
    let pageToken: string | undefined

    do {
      const page: { files?: DriveEntry[]; nextPageToken?: string } = await api(
        "/files",
        {
          q,
          fields: `nextPageToken,files(${CAMPOS},parents)`,
          pageSize: "1000",
          orderBy: "folder,name_natural",
          includeItemsFromAllDrives: "true",
          ...(pageToken ? { pageToken } : {}),
        }
      )

      for (const file of page.files ?? []) {
        for (const padre of file.parents ?? []) {
          grupos.get(padre)?.push(file)
        }
      }
      pageToken = page.nextPageToken
    } while (pageToken)
  }

  return grupos
}

/**
 * Si `id` cuelga de `raiz`, directa o indirectamente.
 *
 * Es la cerradura del apartado: sin esto, la ruta que sirve archivos sería un
 * lector de todo el Drive para cualquiera que acierte un id. Sube por los
 * padres con un tope de saltos para no colgarse en un ciclo.
 */
export async function descendienteDe(
  id: string,
  raiz: string,
  saltos = 12
): Promise<boolean> {
  if (id === raiz) return true

  let frontera = [id]
  const vistos = new Set(frontera)

  for (let i = 0; i < saltos && frontera.length; i++) {
    const siguiente: string[] = []
    for (const actual of frontera) {
      for (const padre of await padres(actual)) {
        if (padre === raiz) return true
        if (!vistos.has(padre)) {
          vistos.add(padre)
          siguiente.push(padre)
        }
      }
    }
    frontera = siguiente
  }

  return false
}

/**
 * Si se ha tocado algo en el Drive desde esa fecha.
 *
 * Una petición mínima: pide un solo archivo modificado después de `desde` y
 * mira si viene vacía. No distingue si el cambio fue en `Clientes/` o en otra
 * carpeta cualquiera, y da igual: invalidar de más solo cuesta que la próxima
 * visita vuelva a listar.
 */
export async function cambiosDesde(desde: Date): Promise<boolean> {
  const { files } = await api<{ files?: DriveEntry[] }>(
    "/files",
    {
      q: `modifiedTime > '${desde.toISOString()}' and trashed = false`,
      fields: "files(id)",
      pageSize: "1",
      includeItemsFromAllDrives: "true",
    },
    // Esta sí se pregunta de verdad cada vez: es la que detecta el cambio.
    0
  )
  return (files?.length ?? 0) > 0
}

/** Descarga el archivo tal cual, pasando el `Range` para que el vídeo busque. */
export async function contenido(
  id: string,
  range?: string | null
): Promise<Response> {
  const url = new URL(`${API}/files/${id}`)
  url.searchParams.set("alt", "media")
  url.searchParams.set("supportsAllDrives", "true")

  return fetch(url, {
    headers: {
      Authorization: `Bearer ${await token()}`,
      ...(range ? { Range: range } : {}),
    },
    cache: "no-store",
  })
}

/**
 * La miniatura que genera Drive, al tamaño que se le pida.
 *
 * Vale igual para foto que para vídeo (devuelve un fotograma), y evita bajar un
 * RAW de 40 MB para pintar una rejilla. El enlace va firmado y caduca, así que
 * se pide fresco cada vez en lugar de guardarlo en la página.
 */
export async function miniatura(
  id: string,
  ancho = 1200
): Promise<Response | null> {
  const { thumbnailLink } = await metadatos(id)
  if (!thumbnailLink) return null

  // Drive las sirve con un sufijo de tamaño (=s220); se cambia por el que toque.
  const grande = thumbnailLink.replace(/=s\d+(-c)?$/, `=s${ancho}`)
  const res = await fetch(grande, { cache: "no-store" })
  return res.ok ? res : null
}
