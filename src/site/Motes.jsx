import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// A night sky in the brand colours: each star twinkles at its own pace,
// the brightest ones flash a four-point glint, and now and then one shoots past.
const DARK = ['#ffffff', '#ffffff', '#7fdbe1', '#2fbdc7', '#f9b058', '#f85e8a']
const LIGHT = ['#1a676d', '#2fbdc7', '#f47236', '#e08a1e', '#f85e8a', '#1a676d']

const vertexShader = /* glsl */ `
  attribute vec3 color;
  attribute float size;
  attribute float phase;
  attribute float speed;
  uniform float uTime;
  uniform float uScroll;
  uniform float uDpr;
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vBig;
  void main() {
    vColor = color;
    float wave = 0.5 + 0.5 * sin(uTime * speed + phase);
    vTwinkle = 0.12 + 0.88 * pow(wave, 3.0);
    vBig = step(15.0, size);
    vec3 p = position;
    // nearer (bigger) stars travel further, which gives depth while scrolling
    p.y = mod(p.y + uTime * 0.0035 * size * 0.12 + uScroll * size * 0.012 + 1.0, 2.0) - 1.0;
    p.x = mod(p.x + uTime * 0.0012 + 1.0, 2.0) - 1.0;
    gl_Position = vec4(p.xy, 0.0, 1.0);
    gl_PointSize = size * uDpr * (0.65 + 0.55 * vTwinkle);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vBig;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    float core = smoothstep(0.16, 0.0, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.35;
    float rays = (smoothstep(0.035, 0.0, abs(p.x)) + smoothstep(0.035, 0.0, abs(p.y))) * smoothstep(0.5, 0.0, d);
    float a = (core + halo + rays * vBig * 1.4 * vTwinkle) * vTwinkle * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, min(a, 1.0));
  }
`

function Stars({ count = 420, light }) {
  const material = useRef()
  const dpr = useThree((s) => s.viewport.dpr)
  const data = useMemo(() => {
    let s = 7
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    const palette = light ? LIGHT : DARK
    const position = new Float32Array(count * 3)
    const color = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const phase = new Float32Array(count)
    const speed = new Float32Array(count)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      position.set([rnd() * 2 - 1, rnd() * 2 - 1, 0], i * 3)
      c.set(palette[Math.floor(rnd() * palette.length)]).convertLinearToSRGB()
      color.set([c.r, c.g, c.b], i * 3)
      size[i] = i % 17 === 0 ? 16 + rnd() * 10 : 3 + rnd() * 7
      phase[i] = rnd() * Math.PI * 2
      speed[i] = 0.7 + rnd() * 2.4
    }
    return { position, color, size, phase, speed }
  }, [count, light])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uScroll: { value: 0 }, uDpr: { value: 1 }, uOpacity: { value: 1 } }), [])

  useFrame(({ clock }) => {
    const u = material.current.uniforms
    u.uTime.value = clock.elapsedTime
    u.uScroll.value = window.scrollY / window.innerHeight
    u.uDpr.value = dpr
    u.uOpacity.value = light ? 0.7 : 0.95
  })

  return (
    <points key={light ? 'light' : 'dark'} frustumCulled={false}>
      <bufferGeometry>
        {Object.entries(data).map(([name, array]) => (
          <bufferAttribute key={name} attach={`attributes-${name}`} args={[array, name === 'position' || name === 'color' ? 3 : 1]} />
        ))}
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
        transparent depthWrite={false} blending={light ? THREE.NormalBlending : THREE.AdditiveBlending} />
    </points>
  )
}

function ShootingStar() {
  return <span className="shooting" />
}

export default function Motes({ still, light }) {
  const wrap = useRef(null)
  useEffect(() => {
    if (still) return
    // vary where each shooting star starts
    const el = wrap.current
    const move = (e) => {
      e.target.style.top = `${5 + Math.random() * 45}%`
      e.target.style.left = `${25 + Math.random() * 70}%`
    }
    el.addEventListener('animationiteration', move)
    return () => el.removeEventListener('animationiteration', move)
  }, [still])

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      <Canvas frameloop={still ? 'demand' : 'always'} dpr={[1, 1.5]} gl={{ antialias: false, alpha: true }}>
        <Stars light={light} />
      </Canvas>
      {!still && (
        <>
          <ShootingStar />
          <ShootingStar />
        </>
      )}
    </div>
  )
}
