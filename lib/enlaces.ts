import crypto from "node:crypto"

/**
 * Los enlaces del apartado de clientes: cómo se deriva el slug de una carpeta
 * de Drive y cómo se firma cada archivo.
 *
 * No hay registro en el repo. El slug sale de la propia carpeta —nombre legible
 * más un trozo de HMAC de su id—, así que **dar de alta a un cliente es crear
 * la carpeta en Drive** y nada más: ni commit, ni despliegue, ni base de datos.
 * Sacar la carpeta de `Clientes/` revoca el enlace.
 *
 * Este módulo es puro a propósito (solo `node:crypto`): lo importan tanto la
 * web como `scripts/enlaces.mjs`. Si cada uno derivara el slug por su cuenta y
 * se despistara un carácter, la CLI imprimiría enlaces que no abren.
 */

export function secretoClientes(): string {
  const secreto = process.env.CLIENTES_SECRETO
  if (!secreto || secreto.length < 16) {
    throw new Error(
      "Falta CLIENTES_SECRETO (mínimo 16 caracteres): es lo que hace que los enlaces no se puedan adivinar."
    )
  }
  return secreto
}

export function slugify(valor: string): string {
  return valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Las partes se separan con "/" y ninguna lo contiene: nada de colisiones. */
function hmac(secreto: string, ...partes: string[]): string {
  return crypto
    .createHmac("sha256", secreto)
    .update(partes.join("/"))
    .digest("hex")
}

/** `ejemplo-9f3c21a4`: legible para ti, inadivinable para los demás. */
export function slugDeCarpeta(
  nombre: string,
  id: string,
  secreto: string
): string {
  const base = slugify(nombre) || "cliente"
  return `${base}-${hmac(secreto, "cliente", id).slice(0, 8)}`
}

/**
 * Firma de un archivo dentro de la entrega de un cliente.
 *
 * Sustituye a la comprobación de ancestros en cada petición: la URL solo la
 * puede haber emitido el servidor, y solo la emite después de listar la carpeta
 * de ese cliente. Va atada al slug para que la URL de un cliente no sirva
 * colgada de la ruta de otro.
 */
export function firmaArchivo(
  slug: string,
  fileId: string,
  secreto: string
): string {
  return hmac(secreto, "archivo", slug, fileId).slice(0, 16)
}

export function firmaValida(
  slug: string,
  fileId: string,
  firma: string,
  secreto: string
): boolean {
  const esperada = firmaArchivo(slug, fileId, secreto)
  const a = Buffer.from(esperada)
  const b = Buffer.from(firma)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
