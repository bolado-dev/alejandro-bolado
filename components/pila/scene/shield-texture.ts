/**
 * Textura del blindaje del módulo.
 *
 * Una lata de apantallamiento no es un espejo ni una plancha de color: es
 * hojalata embutida, con el cepillado del laminado, el escalón del troquel
 * por todo el perímetro y la retícula de puntos de soldadura. Sin eso, el
 * módulo sale como un rectángulo blanco plano y se come el render entero —
 * que es exactamente lo que hacía antes de existir este archivo.
 *
 * Lo que se modula es la RUGOSIDAD, no el color: en un metal, la variación de
 * rugosidad es lo que produce el dibujo. Un mapa de color aquí no se vería.
 */

const SIZE = 512

/** Ruido de valor con interpolación suave, para el cepillado del laminado. */
function brushedRow(width: number, cells: number, rng: () => number) {
  const pts = Array.from({ length: cells + 1 }, () => rng())
  const out = new Float32Array(width)
  for (let x = 0; x < width; x++) {
    const t = (x / width) * cells
    const i = Math.floor(t)
    const f = t - i
    const s = f * f * (3 - 2 * f)
    out[x] = pts[i] * (1 - s) + pts[i + 1] * s
  }
  return out
}

/** Generador reproducible: la placa debe verse igual en cada carga. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Mapa de rugosidad de la lata. Gris medio = la rugosidad base del material;
 * más claro, más mate.
 */
export function createShieldRoughness() {
  const c = document.createElement("canvas")
  c.width = c.height = SIZE
  const ctx = c.getContext("2d")!
  const rng = mulberry32(0x5e32)

  ctx.fillStyle = "#808080"
  ctx.fillRect(0, 0, SIZE, SIZE)

  // Cepillado horizontal: franjas finas de rugosidad ligeramente distinta.
  // Es lo que convierte el reflejo de la softbox en un barrido con grano en
  // vez de en una mancha limpia.
  const img = ctx.getImageData(0, 0, SIZE, SIZE)
  const coarse = brushedRow(SIZE, 48, rng)
  const fine = brushedRow(SIZE, 420, rng)
  for (let y = 0; y < SIZE; y++) {
    const rowJitter = (rng() - 0.5) * 10
    for (let x = 0; x < SIZE; x++) {
      const v = 128 + (coarse[x] - 0.5) * 42 + (fine[x] - 0.5) * 10 + rowJitter
      const i = (y * SIZE + x) * 4
      const g = Math.max(0, Math.min(255, v))
      img.data[i] = img.data[i + 1] = img.data[i + 2] = g
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)

  // Escalón del troquel: el perímetro embutido queda más mate.
  ctx.strokeStyle = "rgba(255,255,255,0.5)"
  ctx.lineWidth = SIZE * 0.035
  ctx.strokeRect(SIZE * 0.045, SIZE * 0.045, SIZE * 0.91, SIZE * 0.91)
  ctx.strokeStyle = "rgba(0,0,0,0.3)"
  ctx.lineWidth = SIZE * 0.008
  ctx.strokeRect(SIZE * 0.062, SIZE * 0.062, SIZE * 0.876, SIZE * 0.876)

  // Retícula de puntos de soldadura de la tapa.
  const step = SIZE / 9
  ctx.fillStyle = "rgba(255,255,255,0.13)"
  for (let gx = 1; gx < 9; gx++) {
    for (let gy = 1; gy < 9; gy++) {
      ctx.beginPath()
      ctx.arc(gx * step, gy * step, SIZE * 0.009, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  return c
}
