import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Small glass hearts and silk ribbons placed along the depth axis.
// The camera flies through them as the film is scrolled.
const HEARTS = [
  [-5.2, 2.2, -2, 0.34, '#2fbdc7'],
  [5.6, -2.4, -4, 0.42, '#f9b058'],
  [-4.4, -2.6, -8, 0.5, '#f47236'],
  [4.8, 2.8, -11, 0.36, '#2fbdc7'],
  [-6, 0.6, -15, 0.44, '#f85e8a'],
  [5.2, -0.8, -19, 0.4, '#2fbdc7'],
  [-3.8, 2.8, -23, 0.52, '#f9b058'],
  [4.2, -2.6, -27, 0.46, '#f47236'],
]

function heartGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, -1)
  s.bezierCurveTo(-0.2, -0.75, -1.25, -0.15, -1.25, 0.45)
  s.bezierCurveTo(-1.25, 1.15, -0.35, 1.3, 0, 0.65)
  s.bezierCurveTo(0.35, 1.3, 1.25, 1.15, 1.25, 0.45)
  s.bezierCurveTo(1.25, -0.15, 0.2, -0.75, 0, -1)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.25, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.18, bevelSegments: 12, curveSegments: 32,
  })
  g.center()
  return g
}

function ribbonGeometry(seed) {
  const pts = Array.from({ length: 6 }, (_, i) =>
    new THREE.Vector3(i * 0.9 - 2.25, Math.sin(i * 1.4 + seed) * 0.45, Math.cos(i + seed) * 0.5))
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.018, 8, false)
}

function Scene({ progress, pointer }) {
  const group = useRef()
  const items = useRef([])
  const heart = useMemo(heartGeometry, [])
  const ribbons = useMemo(() => [ribbonGeometry(0), ribbonGeometry(2.2), ribbonGeometry(4.1)], [])
  const { camera } = useThree()

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const ease = 1 - Math.pow(0.02, Math.min(delta, 0.1))
    camera.position.x += (pointer.current.x * 0.7 - camera.position.x) * ease
    camera.position.y += (-pointer.current.y * 0.45 - camera.position.y) * ease
    camera.position.z += (7 - progress.current * 30 - camera.position.z) * ease
    camera.lookAt(0, 0, camera.position.z - 8)
    items.current.forEach((m, i) => {
      if (!m) return
      m.rotation.y = Math.sin(t * 0.4 + i) * 0.7
      m.rotation.z = Math.sin(t * 0.25 + i * 2) * 0.2
      m.position.y = HEARTS[i][1] + Math.sin(t * 0.6 + i) * 0.18
    })
    group.current.children.forEach((c, i) => { c.rotation.x = Math.sin(t * 0.3 + i) * 0.5 })
  })

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[6, 3, 4]} intensity={3.2} color="#ffc98a" />
      <directionalLight position={[-6, 1, 2]} intensity={1.6} color="#7fdbe1" />
      {HEARTS.map(([x, y, z, s, color], i) => (
        <mesh key={i} ref={(m) => (items.current[i] = m)} geometry={heart} position={[x, y, z]} scale={s}>
          <meshPhysicalMaterial color={color} roughness={0.08} metalness={0.15} clearcoat={1} transparent opacity={0.78} emissive={color} emissiveIntensity={0.18} />
        </mesh>
      ))}
      <group ref={group}>
        {ribbons.map((g, i) => (
          <mesh key={i} geometry={g} position={[i % 2 ? 4.4 : -4.6, i - 1.4, -6 - i * 9]}>
            <meshBasicMaterial color={i === 1 ? '#f9b058' : '#f47236'} transparent opacity={0.7} />
          </mesh>
        ))}
      </group>
    </>
  )
}

export default function HeroDepth({ progress, active }) {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const move = (e) => {
      pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 }
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.5]} camera={{ position: [0, 0, 7], fov: 50 }} gl={{ alpha: true, antialias: true }}>
        <Scene progress={progress} pointer={pointer} />
      </Canvas>
    </div>
  )
}
