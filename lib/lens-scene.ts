import * as THREE from 'three'
import { LENS, getIntensity } from '@/lib/motion'
import { BLADE, beat, bladeAngle } from '@/lib/lens'

const INK = 0x16140f
/** Camera distance facing the lens, and past its back plate, in lens units. */
const NEAR = 7.2
const THROUGH = -1.7
const SEAL_Z = -1.62

export interface LensScene {
  /** Draw progress `p` with the lens axis `x`, `y` px off the stage's centre. */
  draw(p: number, x: number, y: number): void
  resize(width: number, height: number, dpr: number): void
  /** Compile every shader up front, so the first visible frame doesn't hitch. */
  ready(): Promise<unknown>
  dispose(): void
}

/** A small studio (softboxes, a rim strip, a front fill), baked once to an environment map. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x0a0907)
  const plane = new THREE.PlaneGeometry(1, 1)
  const box = (w: number, h: number, x: number, y: number, z: number, power: number, color = 0xfff1dd) => {
    const mesh = new THREE.Mesh(
      plane,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    mesh.scale.set(w, h, 1)
    mesh.position.set(x, y, z)
    mesh.lookAt(0, 0, 0)
    room.add(mesh)
  }
  box(5, 8, -7, 3, 5, 9)
  box(7, 2.2, -1, 5, 8, 3.2)
  box(3, 5, 6, -1, 7, 1.6, 0xffe2bd)
  box(2, 9, 7, 1, 3, 5, 0xffd9a8)
  box(9, 1.2, 0, 8, 1, 7)
  box(1.2, 1.2, 2, 2, 9, 10)
  box(6, 4, -1.4, 2.2, 10, 4.2)
  box(4, 4, 3, -3, 10, 1.3, 0xffe2bd)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(room, 0.008, 0.1, 100, { size: 512 })
  pmrem.dispose()
  plane.dispose()
  room.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose() })
  return target
}

/**
 * The lens: barrel, grip, glass and nine iris blades, all built in code. The
 * canvas is transparent only inside the barrel, so an open iris is a real hole
 * onto the page behind it. Throws where WebGL is missing or software-rendered.
 */
export function createLensScene(canvas: HTMLCanvasElement): LensScene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, failIfMajorPerformanceCaveat: true })
  // Chrome can grant that flag to its CPU renderer, where one frame takes seconds.
  const gl = renderer.getContext()
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  if (info && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) {
    renderer.dispose()
    throw new Error('software WebGL')
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(LENS.fov, 1, 0.02, 100)
  const env = studio(renderer)
  scene.environment = env.texture
  const lens = new THREE.Group()
  scene.add(lens)

  const metal = new THREE.MeshStandardMaterial({ color: 0x1b1a18, metalness: 0.92, roughness: 0.36, side: THREE.DoubleSide })
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0f0e0c, metalness: 0.1, roughness: 0.78 })
  const brass = new THREE.MeshStandardMaterial({ color: 0xb08a4e, metalness: 1, roughness: 0.28 })
  const steel = new THREE.MeshStandardMaterial({ color: 0x2a2825, metalness: 0.85, roughness: 0.42, side: THREE.DoubleSide })

  // Profiles are [radius, z] pairs revolved around the lens axis.
  const lathe = (profile: number[][], material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 160), material)
    mesh.rotation.x = Math.PI / 2
    lens.add(mesh)
    return mesh
  }
  lathe(
    [
      [1.25, -1.6], [1.62, -1.6], [1.62, -0.9], [1.7, -0.86], [1.7, 0.1], [1.62, 0.14], [1.62, 0.62], [1.74, 0.7],
      [1.74, 1.2], [1.68, 1.24], [1.56, 1.24], [1.52, 1.1], [1.42, 1.1], [1.42, 0.8], [1.3, 0.8], [1.3, 0.45],
      [1.18, 0.45], [1.18, 0.07], [1.6, 0.07], [1.6, -1.6],
    ],
    metal,
  )
  lathe([[1.745, 0.98], [1.755, 0.985], [1.755, 1.02], [1.745, 1.025]], brass)

  const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, 0.09, 0.8), rubber, 84)
  const at = new THREE.Object3D()
  for (let i = 0; i < ribs.count; i++) {
    const a = (i / ribs.count) * Math.PI * 2
    at.position.set(Math.cos(a) * 1.72, Math.sin(a) * 1.72, -0.38)
    at.rotation.z = a + Math.PI / 2
    at.updateMatrix()
    ribs.setMatrixAt(i, at.matrix)
  }
  lens.add(ribs)

  // Glass is reflection only: additive, no transmission pass (that would
  // render the scene twice).
  const glass = [
    { r: 1.41, z: 0.98, curve: 3.2, color: 0x7fa6c9 },
    { r: 1.17, z: 0.32, curve: 2.6, color: 0xb48ad0 },
    { r: 1.17, z: -0.5, curve: 3, color: 0xd8b070 },
  ].map(({ r, z, curve, color }) => {
    const profile = Array.from({ length: 25 }, (_, i) => {
      const q = (r * i) / 24
      return [q, Math.sqrt(curve ** 2 - q ** 2) - Math.sqrt(curve ** 2 - r ** 2)]
    })
    const material = new THREE.MeshStandardMaterial({
      color, metalness: 1, roughness: 0.04, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    })
    lathe(profile, material).position.z = z
    return material
  })

  const outline = new THREE.Shape()
  const edge = (r: number, t: number): [number, number] => {
    const a = BLADE.from + t * (BLADE.to - BLADE.from)
    return [Math.cos(a) * r - BLADE.pivot, Math.sin(a) * r]
  }
  outline.moveTo(...edge(BLADE.outer, 0))
  for (let i = 1; i <= 48; i++) outline.lineTo(...edge(BLADE.outer, i / 48))
  for (let i = 48; i >= 0; i--) outline.lineTo(...edge(BLADE.inner, i / 48))
  const bladeShape = new THREE.ShapeGeometry(outline)
  const blades = Array.from({ length: LENS.blades }, (_, i) => {
    const seat = new THREE.Group()
    seat.rotation.z = (i / LENS.blades) * Math.PI * 2
    const pivot = new THREE.Group()
    pivot.position.x = BLADE.pivot
    const blade = new THREE.Mesh(bladeShape, steel)
    blade.rotation.y = 0.05
    blade.position.z = i * 0.002
    pivot.add(blade)
    seat.add(pivot)
    lens.add(seat)
    return pivot
  })
  const bladeRing = new THREE.Mesh(new THREE.RingGeometry(1, 1.6, 128), steel)
  bladeRing.position.z = 0.06
  lens.add(bladeRing)

  // Page ink everywhere outside the barrel.
  const seal = new THREE.Mesh(new THREE.RingGeometry(1.5, 60, 128), new THREE.MeshBasicMaterial({ color: INK, toneMapped: false }))
  seal.position.z = SEAL_Z
  lens.add(seal)

  let width = 1
  let height = 1

  return {
    draw(p, x, y) {
      const turned = beat(p, LENS.turn)
      const open = beat(p, LENS.iris)
      const tilt = (1 - turned) * Math.min(1.2, LENS.tilt * getIntensity())
      lens.rotation.set(0.18 * (1 - turned), -tilt, 0)
      blades.forEach((blade) => { blade.rotation.z = bladeAngle(open) })
      // Reflections leave as the iris moves: nothing may tint the photograph.
      const glare = 0.17 * (1 - beat(p, LENS.glareOut))
      glass.forEach((material) => { material.opacity = glare })

      // Narrow screens stand further back so the whole barrel fits the width.
      const start = NEAR * Math.max(1, (0.95 * height) / width)
      const travel = Math.pow(beat(p, LENS.dolly), 1.5)
      camera.position.z = THREE.MathUtils.lerp(start * (1.2 - 0.2 * turned), THROUGH, travel)
      // Off-axis shift: the barrel stays concentric while it sits off centre.
      camera.setViewOffset(width, height, -x * turned, -y * turned, width, height)
      renderer.render(scene, camera)
    },
    resize(w, h, dpr) {
      width = w
      height = h
      camera.aspect = w / h
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
    },
    ready: () => renderer.compileAsync(scene, camera),
    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        o.geometry.dispose()
        ;(o.material as THREE.Material).dispose()
      })
      ribs.dispose()
      env.dispose()
      renderer.dispose()
    },
  }
}
