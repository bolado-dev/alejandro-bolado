/**
 * Texturas de la PCB, generadas en canvas en vez de cargadas como imagen.
 *
 * Son tres mapas sacados de la misma pasada de dibujo, porque un PCB real no
 * es una superficie uniforme: la máscara de soldadura es mate y absorbe, y los
 * pads de oro son metal pulido. Si todo comparte rugosidad, el render canta a
 * plástico pintado por mucho HDRI que le pongas encima.
 *
 *   color      — máscara de soldadura, serigrafía blanca y pads dorados
 *   roughness  — mate (~0.62) en la máscara, casi espejo (~0.18) en los pads
 *   metalness  — 0 en la máscara, 1 en los pads
 *
 * Las medidas son milímetros reales de una DOIT ESP32 DevKit v1 de 30 pines y
 * se escalan con PX_PER_MM, así que la serigrafía cae donde cae en la placa de
 * verdad y los pines coinciden con los headers del modelo 3D: la geometría y
 * la textura leen las mismas constantes.
 *
 *          x ──────────────────── 52 mm ────────────────────▶
 *        ┌───────────────────────────────────────────────────┐  ▲
 *        │ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣   (header inferior) │  │
 *        │        ┌─────────────────────────┐                │ 28 mm
 *   USB ═╡        │   módulo WROOM-32 (U1)   │        ○ ○     │  │
 *        │        └─────────────────────────┘      EN BOOT   │  │
 *        │ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣ ▣   (header superior) │  ▼
 *        └───────────────────────────────────────────────────┘
 */

/** Planta de la placa, en mm. */
export const BOARD_MM = { w: 52, h: 28, thickness: 1.6 } as const
/** 40 px por mm → 2080×1120: nítido con la placa a pantalla completa. */
const PX_PER_MM = 40

/** Paso del header, 2,54 mm. */
export const PITCH_MM = 2.54
/** Pines por fila en la DevKit v1 de 30 pines. */
export const PINS_PER_ROW = 15
/** Distancia del centro del pad al borde largo. */
export const PIN_INSET_MM = 1.6

/** Huella del módulo WROOM-32: 25,5 × 18 mm, centrado. */
export const MODULE_MM = { w: 25.5, h: 18, x: 14.5, y: 5 } as const

/**
 * Pinout real de la DOIT ESP32 DevKit v1 (30 pines). `A` es la fila del borde
 * y=0 y `B` la del borde y=28, ambas leídas desde el extremo del USB.
 */
export const PINS_A = [
  "D23",
  "D22",
  "TX0",
  "RX0",
  "D21",
  "GND",
  "D19",
  "D18",
  "D5",
  "TX2",
  "RX2",
  "D4",
  "D2",
  "D15",
  "GND",
] as const
export const PINS_B = [
  "VIN",
  "GND",
  "D13",
  "D12",
  "D14",
  "D27",
  "D26",
  "D25",
  "D33",
  "D32",
  "D35",
  "D34",
  "VN",
  "VP",
  "EN",
] as const

const MASK = "#0b0b0e"
const SILK = "#dfdfe6"
const SILK_DIM = "#9a9aa4"
const PAD = "#d7a742"

type Ctx = CanvasRenderingContext2D

const mm = (v: number) => v * PX_PER_MM

/** Centro X de un pad, en mm desde el borde del USB. */
export function pinXmm(index: number) {
  const span = (PINS_PER_ROW - 1) * PITCH_MM
  return (BOARD_MM.w - span) / 2 + index * PITCH_MM
}

/** Centro Y de cada fila, en mm. */
export const ROW_A_MM = PIN_INSET_MM
export const ROW_B_MM = BOARD_MM.h - PIN_INSET_MM

/**
 * Dibuja la placa una vez; `paint` es lo único que cambia entre mapas. Así el
 * color y los datos no pueden desincronizarse al tocar la geometría.
 */
function draw(
  ctx: Ctx,
  paint: { mask: string; silk: string; dim: string; pad: string; text: boolean }
) {
  const W = mm(BOARD_MM.w)
  const H = mm(BOARD_MM.h)

  ctx.fillStyle = paint.mask
  ctx.fillRect(0, 0, W, H)

  // ── Pads pasantes de los dos headers ──────────────────────────────────────
  // Cuadrado redondeado con taladro: es lo que se ve de un pad real, y el
  // taladro oscuro es lo que hace legible la fila de lejos.
  const padR = mm(0.85)
  for (const rowY of [ROW_A_MM, ROW_B_MM]) {
    for (let i = 0; i < PINS_PER_ROW; i++) {
      const cx = mm(pinXmm(i))
      const cy = mm(rowY)
      ctx.fillStyle = paint.pad
      ctx.beginPath()
      ctx.roundRect(cx - padR, cy - padR, padR * 2, padR * 2, mm(0.3))
      ctx.fill()
      ctx.fillStyle = paint.mask
      ctx.beginPath()
      ctx.arc(cx, cy, mm(0.48), 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.strokeStyle = paint.dim
  ctx.lineWidth = mm(0.16)

  // Contorno del módulo y huellas de los discretos.
  ctx.strokeRect(
    mm(MODULE_MM.x),
    mm(MODULE_MM.y),
    mm(MODULE_MM.w),
    mm(MODULE_MM.h)
  )
  ctx.strokeRect(mm(2.6), mm(11.4), mm(8.4), mm(5.2)) // conversor USB
  ctx.strokeRect(mm(42.5), mm(6.2), mm(4.6), mm(3.0)) // regulador

  // Pin 1 marcado con un triángulo, como en la placa.
  ctx.fillStyle = paint.silk
  ctx.beginPath()
  const tx = mm(pinXmm(0))
  ctx.moveTo(tx - mm(0.65), mm(ROW_A_MM) - mm(1.35))
  ctx.lineTo(tx + mm(0.65), mm(ROW_A_MM) - mm(1.35))
  ctx.lineTo(tx, mm(ROW_A_MM) - mm(0.35))
  ctx.closePath()
  ctx.fill()

  if (paint.text) {
    // ── Etiquetas de pin ────────────────────────────────────────────────────
    // Giradas 90°, como en la placa: el nombre sale del pad hacia el centro.
    ctx.font = `600 ${mm(1.25)}px ui-monospace, "Geist Mono", monospace`
    ctx.textBaseline = "middle"
    ctx.fillStyle = SILK
    for (let i = 0; i < PINS_PER_ROW; i++) {
      const cx = mm(pinXmm(i))

      ctx.save()
      ctx.translate(cx, mm(ROW_A_MM + 2.7))
      ctx.rotate(-Math.PI / 2)
      ctx.textAlign = "left"
      ctx.fillText(PINS_A[i], 0, 0)
      ctx.restore()

      ctx.save()
      ctx.translate(cx, mm(ROW_B_MM - 2.7))
      ctx.rotate(-Math.PI / 2)
      ctx.textAlign = "right"
      ctx.fillText(PINS_B[i], 0, 0)
      ctx.restore()
    }

    // ── Rótulos ─────────────────────────────────────────────────────────────
    ctx.fillStyle = SILK_DIM
    ctx.textAlign = "center"
    ctx.font = `500 ${mm(1.1)}px ui-monospace, "Geist Mono", monospace`
    ctx.fillText("U1", mm(MODULE_MM.x + 1.6), mm(MODULE_MM.y + 1.4))
    ctx.fillText("EN", mm(44.2), mm(21.6))
    ctx.fillText("BOOT", mm(48.4), mm(21.6))
    ctx.font = `500 ${mm(0.95)}px ui-monospace, "Geist Mono", monospace`
    ctx.fillText("USB", mm(6.8), mm(18.6))
  }
}

function makeCanvas() {
  const c = document.createElement("canvas")
  c.width = Math.round(mm(BOARD_MM.w))
  c.height = Math.round(mm(BOARD_MM.h))
  return c
}

/**
 * Los tres mapas de la cara superior.
 *
 * En los de datos el gris es un VALOR, no un color: máscara mate (0.62) frente
 * a pads casi espejo (0.18) en rugosidad, y lo contrario en metalness.
 */
export function createPcbMaps() {
  const color = makeCanvas()
  draw(color.getContext("2d")!, {
    mask: MASK,
    silk: SILK,
    dim: SILK_DIM,
    pad: PAD,
    text: true,
  })

  const rough = makeCanvas()
  draw(rough.getContext("2d")!, {
    mask: "#9e9e9e",
    silk: "#b4b4b4",
    dim: "#b4b4b4",
    pad: "#2e2e2e",
    text: false,
  })

  const metal = makeCanvas()
  draw(metal.getContext("2d")!, {
    mask: "#000000",
    silk: "#000000",
    dim: "#000000",
    pad: "#ffffff",
    text: false,
  })

  return { color, rough, metal }
}
