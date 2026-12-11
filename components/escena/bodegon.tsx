"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import {
  ContactShadows,
  Environment,
  Lightformer,
  useGLTF,
} from "@react-three/drei"
import { Bloom, EffectComposer, SMAA, Vignette } from "@react-three/postprocessing"
import * as THREE from "three"

/**
 * El bodegón de la portada.
 *
 * Una sola escena con los objetos del oficio juntos sobre una mesa: placa,
 * cámara, multímetro y destornilladores. La idea es que en tres segundos, sin
 * leer una palabra, se vea que esto va de electrónica, de cacharrear y de
 * imagen. El texto solo lo confirma.
 *
 * Los modelos son CC0 de Poly Haven (ver `public/models/CREDITS.md`) y vienen
 * a escala real en metros, así que no se normaliza nada: la cámara mide 21 cm
 * y la placa 40, y esa proporción es la que se ve. Lo único que se ajusta es
 * dónde se apoya cada pieza — cada una se baja hasta que su base toca y = 0,
 * medida de su propia caja envolvente, para que ninguna flote ni se hunda.
 */

const MODELOS = {
  placa: "/models/circuit_board/circuit_board_2k.gltf",
  camara: "/models/Camera_01/Camera_01_2k.gltf",
  multimetro: "/models/retro_multimeter/retro_multimeter_1k.gltf",
  destornilladores: "/models/screwdrivers_02/screwdrivers_02_1k.gltf",
} as const

/**
 * Coloca un modelo sobre la mesa.
 *
 * `x`/`z` son metros desde el centro de la composición; `rot` el giro en el
 * plano. La altura NO se pasa: se calcula de la caja envolvente para que la
 * base quede exactamente apoyada.
 */
function Pieza({
  url,
  x,
  z,
  rot = 0,
  inclina = 0,
}: {
  url: string
  x: number
  z: number
  rot?: number
  inclina?: number
}) {
  const { scene } = useGLTF(url)

  const nodo = useMemo(() => {
    const copia = scene.clone(true)
    copia.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })

    // Centrar en planta y apoyar en el suelo.
    const caja = new THREE.Box3().setFromObject(copia)
    const centro = caja.getCenter(new THREE.Vector3())
    copia.position.set(-centro.x, -caja.min.y, -centro.z)

    return copia
  }, [scene])

  return (
    <group position={[x, 0, z]} rotation={[inclina, rot, 0]}>
      <primitive object={nodo} />
    </group>
  )
}

/**
 * Plató.
 *
 * Son softboxes declaradas, no un HDRI descargado: pesan cero y dan reflejos
 * ALARGADOS, que es lo que hace que el metal de la cámara y los pads de la
 * placa se lean como metal. Una cúpula uniforme los dejaría planos.
 */
function Studio() {
  return (
    <Environment resolution={256}>
      {/* Cúpula floja: suelo de luz para que nada refleje negro puro. */}
      <Lightformer
        form="rect"
        intensity={0.25}
        position={[0, 4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[14, 14, 1]}
        color="#6f7c92"
      />
      {/* Tira principal, detrás y en alto: el barrido que cruza los metales. */}
      <Lightformer
        form="rect"
        intensity={9}
        position={[0, 2.2, -1.4]}
        rotation={[-Math.PI / 2, 0, 0.22]}
        scale={[5, 0.45, 1]}
        color="#ffffff"
      />
      {/* Segunda tira cruzada, más fina, para romper la simetría. */}
      <Lightformer
        form="rect"
        intensity={5}
        position={[-0.9, 2, 0.7]}
        rotation={[-Math.PI / 2, 0, -0.6]}
        scale={[3.4, 0.22, 1]}
        color="#cfe0ff"
      />
      {/* Contra en el azul de marca: perfila los cantos del fondo. */}
      <Lightformer
        form="rect"
        intensity={5}
        position={[-2, 0.9, -2.2]}
        rotation={[0.3, -Math.PI / 3.4, 0]}
        scale={[4, 2, 1]}
        color="#1354f4"
      />
      {/* Relleno frío por la derecha. */}
      <Lightformer
        form="rect"
        intensity={2.2}
        position={[2.6, 0.8, 0.9]}
        rotation={[0, Math.PI / 2.4, 0]}
        scale={[3.4, 1.6, 1]}
        color="#9fb6e0"
      />
    </Environment>
  )
}

/** Guarda el puntero para el paralaje de cámara. */
function Puntero({ target }: { target: React.RefObject<THREE.Vector2> }) {
  const { pointer } = useThree()
  useFrame(() => target.current.set(pointer.x, pointer.y))
  return null
}

/** Radio de la composición en planta, para encajarla en cuadro. */
const EXTENSION = 0.62
const MIRA = new THREE.Vector3(0, 0.06, 0)
const OJO = new THREE.Vector3(0.1, 0.52, 0.85).normalize()

/**
 * Encuadre y paralaje.
 *
 * La distancia se recalcula con el aspecto porque la composición es ancha: en
 * móvil manda el ancho y, sin esto, los destornilladores se salen de cuadro.
 * El puntero mueve la cámara, no los objetos: así la escena se comporta como
 * un bodegón al que rodeas, no como un carrusel que gira.
 */
function Rig({ puntero }: { puntero: React.RefObject<THREE.Vector2> }) {
  const camara = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const base = useRef(new THREE.Vector3())

  useEffect(() => {
    const aspecto = Math.max(size.width / size.height, 0.4)
    const vFov = (camara.fov * Math.PI) / 180
    const porAlto = EXTENSION / Math.tan(vFov / 2)
    const porAncho = porAlto / aspecto
    const dist = Math.max(porAlto, porAncho) * 1.1

    base.current.copy(OJO).multiplyScalar(dist).add(MIRA)
    camara.position.copy(base.current)
    camara.lookAt(MIRA)
    camara.updateProjectionMatrix()
  }, [camara, size.width, size.height])

  useFrame((state, dt) => {
    const p = puntero.current
    const t = state.clock.elapsedTime
    // Deriva lenta constante + desvío hacia el puntero, ambos pequeños: el
    // bodegón tiene que respirar, no marearte.
    const objetivo = base.current.clone()
    objetivo.x += p.x * 0.14 + Math.sin(t * 0.17) * 0.03
    objetivo.y += p.y * 0.07 + Math.sin(t * 0.23) * 0.015

    const k = 1 - Math.pow(0.002, dt)
    camara.position.lerp(objetivo, k)
    camara.lookAt(MIRA)
  })

  return null
}

function Mesa() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 14]} />
      <meshStandardMaterial color="#0c0c10" roughness={0.78} metalness={0.15} />
    </mesh>
  )
}

export function Bodegon({
  className,
  /** Monta sin esperar al viewport. Para /lab y para capturar el póster. */
  eager = false,
}: {
  className?: string
  eager?: boolean
}) {
  const puntero = useRef(new THREE.Vector2(0, 0))
  const [listo, setListo] = useState(eager)
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (eager) return
    const el = host.current
    if (!el) return
    if (!("IntersectionObserver" in window)) return setListo(true)
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setListo(true), io.disconnect()),
      { rootMargin: "300px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [eager])

  return (
    <div ref={host} className={className}>
      {listo ? (
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{
            antialias: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          camera={{ fov: 34, near: 0.05, far: 40 }}
        >
          <color attach="background" args={["#09090b"]} />

          <Rig puntero={puntero} />
          <Puntero target={puntero} />
          <Studio />

          <directionalLight
            position={[1.4, 2.4, 1}
            intensity={0.8}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={0.5}
            shadow-camera-far={8}
            shadow-camera-left={-1.2}
            shadow-camera-right={1.2}
            shadow-camera-top={1.2}
            shadow-camera-bottom={-1.2}
            shadow-bias={-0.0006}
          />

          {/* La placa hace de base de la composición; el resto se apoya
              alrededor con la cámara en primer término. */}
          <Pieza url={MODELOS.placa} x={-0.02} z={-0.06} rot={-0.38} />
          <Pieza url={MODELOS.camara} x={0.21} z={0.28} rot={0.62} />
          <Pieza url={MODELOS.multimetro} x={-0.38} z={-0.18} rot={0.42} />
          <Pieza url={MODELOS.destornilladores} x={-0.2} z={0.32} rot={-1.15} />

          <Mesa />
          <ContactShadows
            position={[0, 0.001, 0]}
            opacity={0.75}
            scale={3}
            blur={2.2}
            far={0.8}
            resolution={512}
            color="#000000"
          />

          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.3}
              luminanceThreshold={0.93}
              luminanceSmoothing={0.3}
              mipmapBlur
            />
            <Vignette offset={0.3} darkness={0.7} />
            <SMAA />
          </EffectComposer>
        </Canvas>
      ) : null}
    </div>
  )
}

Object.values(MODELOS).forEach((u) => useGLTF.preload(u))
