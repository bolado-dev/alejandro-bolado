"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

import {
  BOARD_MM,
  MODULE_MM,
  PINS_PER_ROW,
  ROW_A_MM,
  ROW_B_MM,
  createPcbMaps,
  pinXmm,
} from "./pcb-texture"
import { createShieldRoughness } from "./shield-texture"

/**
 * Placa ESP32 DevKit v1 construida con geometría, no importada de un .glb.
 *
 * Se modela aquí por dos razones: no hay ningún STL de verdad en el repo que
 * importar, y una placa es de lo poco que se deja describir con medidas
 * exactas — 52 × 28 × 1,6 mm, paso de 2,54, módulo de 25,5 × 18. Todo sale de
 * las mismas constantes que la textura, así que los pines 3D caen sobre sus
 * pads dibujados sin cuadrar nada a ojo.
 *
 * La unidad de escena es 1 = 10 mm: la placa mide 5,2 × 2,8 y la cámara puede
 * trabajar con near/far cómodos sin z-fighting en los detalles de 0,6 mm.
 */

const U = 10 // mm por unidad de escena
const W = BOARD_MM.w / U
const D = BOARD_MM.h / U
const T = BOARD_MM.thickness / U

/** mm de la textura (origen arriba-izquierda) → coordenadas de escena. */
const xOf = (xmm: number) => xmm / U - W / 2
const zOf = (ymm: number) => D / 2 - ymm / U

/** Rectángulo redondeado como `Shape`, para extruir la placa con sus esquinas. */
function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r)
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r)
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return s
}

function useBoardGeometry() {
  return useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRect(W, D, 0.18), {
      depth: T,
      bevelEnabled: false,
      curveSegments: 10,
    })
    // Extruye en +Z; la placa se tumba en XZ y queda con la cara serigrafiada
    // mirando a +Y.
    geo.rotateX(-Math.PI / 2)
    geo.translate(0, T, 0)
    return geo
  }, [])
}

/**
 * Los tres mapas en texturas de three. El color va en sRGB y los de datos en
 * lineal: si se cuela sRGB en el mapa de rugosidad, los pads salen mates y se
 * pierde justo el contraste que hace que parezca metal.
 */
function usePcbMaterial() {
  return useMemo(() => {
    const { color, rough, metal } = createPcbMaps()

    const tex = (c: HTMLCanvasElement, srgb: boolean) => {
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
      t.anisotropy = 8
      t.repeat.set(1 / W, 1 / D)
      t.offset.set(0.5, 0.5)
      return t
    }

    const face = new THREE.MeshPhysicalMaterial({
      map: tex(color, true),
      roughnessMap: tex(rough, false),
      metalnessMap: tex(metal, false),
      // Ambos a 1: el valor efectivo lo pone el mapa, canal por canal.
      roughness: 1,
      metalness: 1,
      clearcoat: 0.08,
      clearcoatRoughness: 0.7,
      envMapIntensity: 0.55,
    })

    // El canto de una PCB no es máscara de soldadura, es fibra de vidrio
    // cortada: mate y tostada. ExtrudeGeometry deja las paredes en el grupo 1.
    const edge = new THREE.MeshStandardMaterial({
      color: "#c8b183",
      roughness: 0.85,
      metalness: 0,
    })

    return [face, edge] as THREE.Material[]
  }, [])
}

/** Pines del header: 30 postes dorados instanciados sobre sus pads. */
function Headers() {
  const pins = useRef<THREE.InstancedMesh>(null)

  const positions = useMemo(() => {
    const out: [number, number][] = []
    for (const row of [ROW_A_MM, ROW_B_MM]) {
      for (let i = 0; i < PINS_PER_ROW; i++)
        out.push([xOf(pinXmm(i)), zOf(row)])
    }
    return out
  }, [])

  return (
    <>
      {/* Postes cuadrados de 0,64 mm, 6 mm por encima de la placa. */}
      <instancedMesh
        ref={pins}
        args={[undefined, undefined, positions.length]}
        castShadow
        receiveShadow
        onUpdate={(self) => {
          const m = new THREE.Matrix4()
          positions.forEach(([x, z], i) => {
            m.makeTranslation(x, T + 0.3, z)
            self.setMatrixAt(i, m)
          })
          self.instanceMatrix.needsUpdate = true
        }}
      >
        <boxGeometry args={[0.064, 0.6, 0.064]} />
        <meshStandardMaterial
          color="#e9bb5e"
          metalness={1}
          roughness={0.24}
          envMapIntensity={1.3}
        />
      </instancedMesh>

      {/* Tira de plástico negro que sujeta cada fila. */}
      {[ROW_A_MM, ROW_B_MM].map((row) => (
        <mesh
          key={row}
          position={[xOf(BOARD_MM.w / 2), T + 0.125, zOf(row)]}
          castShadow
        >
          <boxGeometry
            args={[(PINS_PER_ROW - 1) * 0.254 + 0.254, 0.25, 0.254]}
          />
          <meshStandardMaterial
            color="#121214"
            roughness={0.65}
            metalness={0}
          />
        </mesh>
      ))}
    </>
  )
}

/** Blindaje del módulo WROOM: chapa estampada, el metal que más se ve. */
function Module() {
  // Se genera una sola vez: es un canvas de 512², no algo que rehacer en
  // cada render.
  const shieldMap = useMemo(() => {
    const t = new THREE.CanvasTexture(createShieldRoughness())
    t.colorSpace = THREE.NoColorSpace
    t.anisotropy = 8
    return t
  }, [])

  const w = MODULE_MM.w / U
  const d = MODULE_MM.h / U
  const cx = xOf(MODULE_MM.x + MODULE_MM.w / 2)
  const cz = zOf(MODULE_MM.y + MODULE_MM.h / 2)

  return (
    <group position={[cx, T, cz]}>
      {/* Sustrato del módulo, visible como un reborde bajo la chapa. */}
      <mesh castShadow receiveShadow position={[0, 0.04, 0]}>
        <boxGeometry args={[w, 0.08, d]} />
        <meshStandardMaterial color="#0c0c0f" roughness={0.7} metalness={0} />
      </mesh>
      {/* La lata. Rugosidad baja pero no cero: es hojalata, no cromo, y el
          dibujo lo pone el mapa de rugosidad, no el color. */}
      <mesh castShadow receiveShadow position={[0, 0.08 + 0.145, 0]}>
        <boxGeometry args={[w - 0.04, 0.29, d - 0.04]} />
        <meshPhysicalMaterial
          color="#848b98"
          metalness={1}
          roughness={0.46}
          roughnessMap={shieldMap}
          envMapIntensity={0.75}
        />
      </mesh>
      {/* La antena impresa asoma por fuera de la chapa, en el extremo. */}
      <mesh position={[w / 2 - 0.16, 0.085, 0]}>
        <boxGeometry args={[0.3, 0.012, d - 0.3]} />
        <meshStandardMaterial color="#d7a742" metalness={1} roughness={0.35} />
      </mesh>
    </group>
  )
}

/** Conector USB, botones y regulador: los bultos que rompen la silueta. */
function Hardware() {
  return (
    <group>
      {/* USB micro-B asomando por el canto. */}
      <mesh castShadow position={[xOf(1.2), T + 0.13, zOf(14)]}>
        <boxGeometry args={[0.75, 0.26, 0.78]} />
        <meshPhysicalMaterial
          color="#bcc2cc"
          metalness={1}
          roughness={0.3}
          envMapIntensity={1.0}
        />
      </mesh>

      {/* EN y BOOT. */}
      {[44.2, 48.4].map((x) => (
        <group key={x} position={[xOf(x), T, zOf(24.2)]}>
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.14, 0.36]} />
            <meshStandardMaterial color="#17171b" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.115, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.09, 20]} />
            <meshStandardMaterial color="#2b2b33" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Regulador LDO y su condensador, en SOT-223 y electrolítico. */}
      <mesh castShadow position={[xOf(44.8), T + 0.055, zOf(7.7)]}>
        <boxGeometry args={[0.46, 0.11, 0.3]} />
        <meshStandardMaterial color="#0e0e11" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[xOf(38), T + 0.2, zOf(24)]}>
        <cylinderGeometry args={[0.2, 0.2, 0.4, 24]} />
        <meshStandardMaterial
          color="#1a1c22"
          roughness={0.42}
          metalness={0.3}
        />
      </mesh>

      {/* Dos LED: el de alimentación encendido, el de usuario apagado. */}
      <mesh position={[xOf(41.5), T + 0.03, zOf(21)]}>
        <boxGeometry args={[0.16, 0.06, 0.1]} />
        <meshStandardMaterial
          color="#8d2230"
          emissive="#ff3b50"
          emissiveIntensity={3.2}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[xOf(39.6), T + 0.03, zOf(21)]}>
        <boxGeometry args={[0.16, 0.06, 0.1]} />
        <meshStandardMaterial color="#20333f" roughness={0.4} />
      </mesh>
    </group>
  )
}

/**
 * La placa entera. Flota con una deriva muy lenta y se inclina hacia el
 * puntero: lo justo para que las luces del entorno barran la chapa y se vea
 * que es metal, sin convertirlo en un carrusel.
 */
export function Esp32Board({
  pointer,
}: {
  pointer?: React.RefObject<THREE.Vector2>
}) {
  const group = useRef<THREE.Group>(null)
  const geometry = useBoardGeometry()
  const materials = usePcbMaterial()

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const p = pointer?.current

    // Positivo inclina el canto cercano HACIA ABAJO: con la cámara arriba, es
    // lo que deja la cara serigrafiada de frente en vez de verla de canto.
    const targetX = 0.14 + (p ? p.y * 0.12 : 0) + Math.sin(t * 0.32) * 0.03
    const targetY = -0.52 + (p ? p.x * 0.3 : 0) + Math.sin(t * 0.21) * 0.1
    const k = 1 - Math.pow(0.0015, dt) // amortiguado e independiente del frame

    g.rotation.x += (targetX - g.rotation.x) * k
    g.rotation.y += (targetY - g.rotation.y) * k
    g.position.y = Math.sin(t * 0.55) * 0.045
  })

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={materials} castShadow receiveShadow />
      <Module />
      <Headers />
      <Hardware />
    </group>
  )
}

export const BOARD_SIZE = { w: W, d: D, t: T }
export { xOf as boardX, zOf as boardZ }
