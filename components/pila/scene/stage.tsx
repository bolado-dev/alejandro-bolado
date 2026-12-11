"use client"

import { useEffect, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
} from "@react-three/drei"
import {
  Bloom,
  EffectComposer,
  SMAA,
  Vignette,
} from "@react-three/postprocessing"
import * as THREE from "three"

import { Esp32Board } from "./esp32-board"

/**
 * El plató donde vive la placa.
 *
 * Lo que hace que esto se lea como un render y no como "una web con un cubo":
 *
 *  1. El entorno son softboxes declaradas (`Lightformer`), no un preset de
 *     HDRI descargado de un CDN. Además de no depender de la red, da reflejos
 *     ALARGADOS sobre la chapa del módulo — ese barrido blanco que recorre el
 *     metal al girar es el 80 % de la sensación de "esto está renderizado".
 *  2. Suelo especular con desenfoque por distancia: el reflejo invertido de la
 *     placa es lo que la ancla a un sitio en vez de dejarla flotando en negro.
 *  3. Sombra de contacto de verdad, pegada al canto.
 *  4. ACESFilmic + bloom contenido: los specular clip a blanco y florecen, que
 *     es lo que hace un render físico y no hace un render de videojuego.
 */

/** Guarda el puntero normalizado para que la placa se incline hacia él. */
function PointerTracker({
  target,
}: {
  target: React.RefObject<THREE.Vector2>
}) {
  const { pointer } = useThree()
  useFrame(() => {
    target.current.set(pointer.x, pointer.y)
  })
  return null
}

/** Diagonal de la placa, lo que hay que encajar en cuadro. */
const BOARD_SPAN = 5.4
/** Dirección de la cámara: tres cuartos desde arriba. Solo cambia la distancia. */
const EYE = new THREE.Vector3(0.22, 0.66, 0.72).normalize()
const LOOK_AT = new THREE.Vector3(0, 0.02, 0)

/**
 * Encuadre explícito.
 *
 * r3f coloca la cámara por defecto pero no garantiza hacia dónde mira, así que
 * se fija aquí; y la distancia se recalcula con el aspecto, porque la placa es
 * muy apaisada y en móvil el limitante es el ancho, no el alto. Sin esto, la
 * banda se ve perfecta en escritorio y la placa se sale de cuadro en el móvil.
 */
function Rig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)

  useEffect(() => {
    const aspect = Math.max(size.width / size.height, 0.3)
    const vFov = (camera.fov * Math.PI) / 180
    // Distancia para que la diagonal entre por el eje más estrecho, con aire.
    const byHeight = BOARD_SPAN / 2 / Math.tan(vFov / 2)
    const byWidth = BOARD_SPAN / 2 / Math.tan(vFov / 2) / aspect
    const dist = Math.max(byHeight, byWidth) * 1.06

    camera.position.copy(EYE).multiplyScalar(dist).add(LOOK_AT)
    camera.lookAt(LOOK_AT)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  return null
}

function Studio() {
  return (
    <Environment resolution={256}>
      {/* Cúpula tenue: da un suelo de luz para que nada refleje negro puro,
          pero floja a propósito — si sube, se come los reflejos y todo el
          metal se vuelve una plancha de color uniforme. */}
      <Lightformer
        form="rect"
        intensity={0.22}
        position={[0, 9, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[26, 26, 1]}
        color="#6c7a93"
      />

      {/* LA tira. Va detrás de la placa y en alto porque es donde cae el rayo
          reflejado desde la cámara: eso la convierte en un barrido blanco que
          cruza la chapa y los pines, y es el 80 % del aspecto de render. */}
      <Lightformer
        form="rect"
        intensity={7}
        position={[0, 5.5, -3.5]}
        rotation={[-Math.PI / 2, 0, 0.26]}
        scale={[11, 0.7, 1]}
        color="#ffffff"
      />
      {/* Segunda tira cruzada, más fina: rompe la simetría del barrido. */}
      <Lightformer
        form="rect"
        intensity={5}
        position={[-2.2, 5, 1.6]}
        rotation={[-Math.PI / 2, 0, -0.55]}
        scale={[8, 0.34, 1]}
        color="#cfe0ff"
      />

      {/* Contraluz blanca: perfila el canto largo del fondo. */}
      <Lightformer
        form="rect"
        intensity={6}
        position={[-5, 2.4, -6.5]}
        rotation={[0.35, -Math.PI / 3.4, 0]}
        scale={[11, 5, 1]}
        color="#ffffff"
      />
      {/* Relleno frío por la derecha, para que el canto no se funda en negro. */}
      <Lightformer
        form="rect"
        intensity={2.6}
        position={[8, 2, 2.5]}
        rotation={[0, Math.PI / 2.4, 0]}
        scale={[9, 4, 1]}
        color="#9fb6e0"
      />
    </Environment>
  )
}

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]}>
      <planeGeometry args={[60, 60]} />
      <MeshReflectorMaterial
        resolution={256}
        mixBlur={1.1}
        mixStrength={46}
        blur={[170, 55]}
        depthScale={1.1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.3}
        color="#0c0c12"
        metalness={0.72}
        roughness={0.92}
        mirror={0}
      />
    </mesh>
  )
}

export function MateriaStage({
  className,
  /** Monta el canvas sin esperar al viewport. Solo para /lab y para pruebas:
      en la home la verja es justo lo que evita pagar la escena en la primera
      pintura. */
  eager = false,
}: {
  className?: string
  eager?: boolean
}) {
  const pointer = useRef(new THREE.Vector2(0, 0))
  const [ready, setReady] = useState(eager)

  // El canvas no se monta hasta que la banda está cerca del viewport: una
  // escena con reflector y composer cuesta demasiado para arrancarla en la
  // primera pintura de la home.
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (eager) return
    const el = host.current
    if (!el) return
    if (!("IntersectionObserver" in window)) return setReady(true)
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setReady(true), io.disconnect()),
      { rootMargin: "400px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [eager])

  return (
    <div ref={host} className={className}>
      {ready ? (
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{
            antialias: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.9,
          }}
          camera={{ position: [1.3, 6.3, 7.0], fov: 30, near: 0.1, far: 60 }}
        >
          <color attach="background" args={["#09090b"]} />
          <fog attach="fog" args={["#09090b", 9, 22]} />

          <Rig />
          <Studio />
          <PointerTracker target={pointer} />

          {/* Key direccional solo para la sombra proyectada; la iluminación
              real la pone el entorno. */}
          <directionalLight
            position={[4, 7, 3]}
            intensity={0.9}
            castShadow
            shadow-mapSize={[512, 512]}
            shadow-camera-near={1}
            shadow-camera-far={20}
            shadow-bias={-0.0008}
          />

          <group position={[0, 0.15, 0]}>
            <Esp32Board pointer={pointer} />
          </group>

          <ContactShadows
            position={[0, -0.53, 0]}
            opacity={0.78}
            scale={16}
            blur={2.6}
            far={5}
            resolution={256}
            color="#000000"
          />
          <Floor />

          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.35}
              luminanceThreshold={0.92}
              luminanceSmoothing={0.28}
              mipmapBlur
            />
            <Vignette offset={0.32} darkness={0.72} />
            <SMAA />
          </EffectComposer>
        </Canvas>
      ) : null}
    </div>
  )
}
