// Scroll-driven gallery. One progress value in [0, 1] walks a single continuous building.
// Lenis owns the scroll; this module only reads it. Product meshes use the real catalogue photos.
import * as THREE from 'three'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const HALL = { half: 3.8, h: 3.85, back: 44, open: 1.32 }

export const galleryKeys = [
  { p: 0.00, pos: [0.00, 1.58, -2.45], look: [0.00, 1.15, 4.2], fov: 50, dwell: false, focus: 'entrance-table' },
  { p: 0.06, pos: [0.00, 1.56, 0.25], look: [0.00, 1.05, 3.8], fov: 46, dwell: false, focus: 'entrance-table' },
  { p: 0.11, pos: [1.25, 1.50, 2.15], look: [0.05, 0.95, 3.55], fov: 38, dwell: true, focus: 'entrance-table' },
  { p: 0.135, pos: [1.58, 1.52, 4.70], look: [0.40, 1.20, 8.0], fov: 44, dwell: false, focus: 'entrance-table' },
  { p: 0.15, pos: [0.15, 1.56, 5.85], look: [2.60, 1.75, 9.2], fov: 46, dwell: false, focus: 'wall-sun' },
  { p: 0.19, pos: [-0.15, 1.55, 8.15], look: [3.45, 1.85, 8.7], fov: 42, dwell: false, focus: 'wall-sun' },
  { p: 0.225, pos: [0.35, 1.55, 9.15], look: [3.55, 1.7, 9.3], fov: 42, dwell: true, focus: 'wall-sun' },
  { p: 0.265, pos: [0.85, 1.52, 12.15], look: [3.7, 1.68, 12.2], fov: 36, dwell: true, focus: 'wall-bird' },
  { p: 0.30, pos: [-0.25, 1.55, 14.35], look: [0.15, 0.95, 18.2], fov: 46, dwell: false, focus: 'center-riser' },
  { p: 0.35, pos: [-2.15, 1.50, 16.85], look: [0.10, 0.95, 18.4], fov: 42, dwell: false, focus: 'center-riser' },
  { p: 0.405, pos: [-1.55, 1.52, 16.85], look: [0.25, 0.92, 18.55], fov: 42, dwell: true, focus: 'center-riser' },
  { p: 0.45, pos: [-1.15, 1.55, 21.15], look: [-2.80, 1.35, 24.6], fov: 46, dwell: false, focus: 'mug-shelf' },
  { p: 0.50, pos: [0.25, 1.52, 23.85], look: [-3.35, 1.40, 24.3], fov: 40, dwell: false, focus: 'mug-shelf' },
  { p: 0.55, pos: [-1.45, 1.5, 26.7], look: [-3.9, 1.32, 26.75], fov: 36, dwell: true, focus: 'mug-niche' },
  { p: 0.60, pos: [0.05, 1.55, 29.55], look: [0.10, 1.02, 33.2], fov: 44, dwell: false, focus: 'detail-hero' },
  { p: 0.68, pos: [0.00, 1.32, 31.15], look: [0.10, 0.96, 33.30], fov: 36, dwell: false, focus: 'detail-hero' },
  { p: 0.75, pos: [-0.06, 1.16, 31.50], look: [0.14, 0.90, 33.38], fov: 30, dwell: true, focus: 'detail-hero' },
  { p: 0.80, pos: [0.20, 1.58, 35.20], look: [0.00, 0.85, 40.5], fov: 46, dwell: false, focus: 'final-hero' },
  { p: 0.88, pos: [0.05, 1.50, 37.85], look: [0.00, 0.82, 40.45], fov: 40, dwell: true, focus: 'final-hero' },
  { p: 0.94, pos: [0.00, 1.78, 34.15], look: [0.00, 0.80, 40.5], fov: 52, dwell: true, focus: 'final-hero' },
  { p: 1.00, pos: [-0.12, 2.02, 33.95], look: [0.10, 0.76, 40.55], fov: 58, dwell: true, focus: 'final-hero' }
]

const ribZ = [7.2, 14.8, 22.4, 30.0, 36.6]
export const galleryBlocks = [
  { minX: -0.98, maxX: 0.98, minZ: 2.95, maxZ: 4.30 },
  { minX: -1.40, maxX: 1.95, minZ: 17.65, maxZ: 19.50 },
  { minX: -0.48, maxX: 0.6, minZ: 32.92, maxZ: 33.66 },
  { minX: 0.90, maxX: 1.65, minZ: 33.55, maxZ: 34.30 },
  { minX: -2.15, maxX: 2.15, minZ: 39.75, maxZ: 41.15 },
  { minX: -3.95, maxX: -1.22, minZ: -0.32, maxZ: 0.32 },
  { minX: 1.22, maxX: 3.95, minZ: -0.32, maxZ: 0.32 }
]
for (const z of ribZ) {
  galleryBlocks.push({ minX: -3.95, maxX: -1.48, minZ: z - 0.18, maxZ: z + 0.18 })
  galleryBlocks.push({ minX: 1.48, maxX: 3.95, minZ: z - 0.18, maxZ: z + 0.18 })
}

const posCurve = new THREE.CatmullRomCurve3(galleryKeys.map(key => V(...key.pos)), false, 'centripetal')
const keyCount = galleryKeys.length - 1

function segEase(t, startDwell, endDwell) {
  if (startDwell && endDwell) return t * t * t * (t * (t * 6 - 15) + 10)
  if (startDwell) return 2 * t * t - t * t * t
  if (endDwell) return t + t * t - t * t * t
  return t
}
function locate(p) {
  let i = 0
  while (i < galleryKeys.length - 2 && galleryKeys[i + 1].p < p) i += 1
  const span = Math.max(1e-4, galleryKeys[i + 1].p - galleryKeys[i].p)
  const t = segEase(THREE.MathUtils.clamp((p - galleryKeys[i].p) / span, 0, 1), galleryKeys[i].dwell, galleryKeys[i + 1].dwell)
  return { i, t }
}
export function sampleGalleryPath(p) {
  const { i, t } = locate(p)
  const pos = posCurve.getPoint((i + t) / keyCount)
  return pushCamera(pos)
}
function pushCamera(pos) {
  pos.x = THREE.MathUtils.clamp(pos.x, -3.25, 3.25)
  pos.y = THREE.MathUtils.clamp(pos.y, 1.12, 3.2)
  pos.z = THREE.MathUtils.clamp(pos.z, -3.2, 43.4)
  for (const block of galleryBlocks) {
    if (pos.x <= block.minX || pos.x >= block.maxX || pos.z <= block.minZ || pos.z >= block.maxZ) continue
    const left = pos.x - block.minX
    const right = block.maxX - pos.x
    const near = pos.z - block.minZ
    const far = block.maxZ - pos.z
    const m = Math.min(left, right, near, far)
    if (m === left) pos.x = block.minX - 0.05
    else if (m === right) pos.x = block.maxX + 0.05
    else if (m === near) pos.z = block.minZ - 0.05
    else pos.z = block.maxZ + 0.05
  }
  return pos
}
function lookAtProgress(p) {
  const { i, t } = locate(p)
  return V(...galleryKeys[i].look).lerp(V(...galleryKeys[i + 1].look), t)
}
function fovAt(p) {
  const { i, t } = locate(p)
  return THREE.MathUtils.lerp(galleryKeys[i].fov, galleryKeys[i + 1].fov, THREE.MathUtils.smootherstep(t, 0, 1))
}
function focusSlot(p) {
  let best = galleryKeys[0]
  let score = 99
  for (const key of galleryKeys) {
    const d = Math.abs(key.p - p)
    if (d < score) { score = d; best = key }
  }
  return best.focus
}
const zoneNames = [[0.15, 'ورودی'], [0.30, 'دیوار سرامیک'], [0.45, 'میز میانی'], [0.60, 'طاق‌های ماگ'], [0.80, 'جزئیات'], [1.01, 'نمای پایانی']]
function zoneName(p) {
  return zoneNames.find(([end]) => p < end)?.[1] || 'نمای پایانی'
}

function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = a + 0x6D2B79F5 | 0
    let t = Math.imul(a ^ a >>> 15, 1 | a)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

/**
 * @param {{
 *  canvas: HTMLCanvasElement,
 *  cta?: HTMLElement | null,
 *  bar?: HTMLElement | null,
 *  track: HTMLElement,
 *  placements?: { slot: string, slug: string, name: string, image: string, active: boolean }[],
 *  onFrame?: (frame: { p: number, zone: string, focus: string, past: boolean }) => void,
 *  onOpen?: (slug: string) => void
 * }} options
 */
export async function mountGallery({ canvas, cta, bar, track, placements = [], onFrame, onOpen }) {
  const mobile = Math.min(innerWidth, innerHeight) < 820
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.15 : 1.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.96
  renderer.shadowMap.enabled = !mobile
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf7f1e8)
  scene.fog = new THREE.Fog(0xf6efe4, 28, 90)
  const camera = new THREE.PerspectiveCamera(48, 1, 0.08, 80)
  const disposables = []
  const fx = []
  const products = []
  const clocks = new THREE.Clock()

  const rand = mulberry32(7)
  function painted(w, h, paint, colorSpace = true) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d'), w, h)
    const tex = new THREE.CanvasTexture(c)
    if (colorSpace) tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.anisotropy = 8
    disposables.push(tex)
    return tex
  }
  function heightPaint(g, w, h, base, specks) {
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < specks; i++) {
      const x = rand() * w
      const y = rand() * h
      const r = 1 + rand() * 3.2
      g.fillStyle = `rgba(90,70,40,${0.04 + rand() * 0.12})`
      g.beginPath()
      g.ellipse(x, y, r * (1.4 + rand()), r, rand() * 3, 0, Math.PI * 2)
      g.fill()
    }
  }
  const texSize = mobile ? 384 : 512
  const plasterMap = painted(texSize, texSize, (g, w, h) => {
    g.fillStyle = '#f4eadc'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 2200; i++) {
      const v = 214 + rand() * 36
      g.fillStyle = `rgba(${v},${v - 8},${v - 22},${0.035 + rand() * 0.07})`
      g.fillRect(rand() * w, rand() * h, 1 + rand() * 5, 1 + rand() * 4)
    }
  })
  const plasterNormal = painted(256, 256, (g, w, h) => {
    const src = document.createElement('canvas')
    src.width = w
    src.height = h
    heightPaint(src.getContext('2d'), w, h, '#808080', 700)
    const sctx = src.getContext('2d', { willReadFrequently: true })
    const data = sctx.getImageData(0, 0, w, h).data
    const out = g.createImageData(w, h)
    const sample = (x, y) => data[(((y + h) % h) * w + ((x + w) % w)) * 4]
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) / 255
      const dy = (sample(x, y + 1) - sample(x, y - 1)) / 255
      const nx = -dx * 2.4
      const ny = -dy * 2.4
      const nz = 1
      const len = Math.hypot(nx, ny, nz)
      const i = (y * w + x) * 4
      out.data[i] = (nx / len * 0.5 + 0.5) * 255
      out.data[i + 1] = (ny / len * 0.5 + 0.5) * 255
      out.data[i + 2] = 255
      out.data[i + 3] = 255
    }
    g.putImageData(out, 0, 0)
  }, false)
  const stoneMap = painted(texSize, texSize, (g, w, h) => {
    g.fillStyle = '#efe3d2'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 1600; i++) {
      const v = 170 + rand() * 60
      g.fillStyle = `rgba(${v},${v - 18},${v - 40},${0.04 + rand() * 0.1})`
      g.beginPath()
      g.ellipse(rand() * w, rand() * h, 0.6 + rand() * 2.2, 0.4 + rand() * 1.2, rand() * 6, 0, Math.PI * 2)
      g.fill()
    }
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(176,148,112,${0.05 + rand() * 0.06})`
      g.beginPath()
      const y = rand() * h
      g.moveTo(0, y)
      g.bezierCurveTo(w * 0.3, y + 6, w * 0.7, y - 4, w, y + 2)
      g.stroke()
    }
  })
  const woodMap = painted(texSize, texSize / 2, (g, w, h) => {
    g.fillStyle = '#c6a36e'
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y++) {
      const n = Math.sin(y * 0.55) * 8
      g.fillStyle = `rgba(${120 + n},${78 + n * 0.3},${40},${0.05 + rand() * 0.08})`
      g.fillRect(0, y, w, 1)
    }
  })
  const plaster = new THREE.MeshStandardMaterial({ map: plasterMap, normalMap: plasterNormal, normalScale: new THREE.Vector2(0.1, 0.1), roughness: 0.94, metalness: 0 })
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, normalMap: plasterNormal, normalScale: new THREE.Vector2(0.28, 0.28), roughness: 0.82, metalness: 0.02, color: 0xf4e7d6 })
  const stoneDark = new THREE.MeshStandardMaterial({ map: stoneMap, roughness: 0.88, metalness: 0.02, color: 0xe4d0b8 })
  const wood = new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.62, metalness: 0.02, color: 0xf3e2c8 })
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x5d6a3e, roughness: 0.84 })
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x8b9460, roughness: 0.8 })
  const emissive = new THREE.MeshStandardMaterial({ color: 0xf6e2c4, emissive: 0xf0c48a, emissiveIntensity: 0.28, roughness: 0.5 })
  const whiteTex = painted(2, 2, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2) }, false)

  const planeCache = new Map()
  function planeGeo(w, h) {
    const key = `${w.toFixed(3)}x${h.toFixed(3)}`
    if (planeCache.has(key)) return planeCache.get(key)
    const geo = new THREE.PlaneGeometry(w, h)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h)
    planeCache.set(key, geo)
    return geo
  }
  function add(mesh, depthMap = whiteTex) {
    mesh.userData.depthMap = depthMap
    mesh.onBeforeRender = (_r, _s, _c, _g, material) => {
      if (material?.isMeshDepthMaterial) material.map = mesh.userData.depthMap
    }
    scene.add(mesh)
    return mesh
  }
  function panel(w, h, material, x, y, z, rotY = 0, rotX = 0) {
    const mesh = new THREE.Mesh(planeGeo(w, h), material)
    mesh.position.set(x, y, z)
    mesh.rotation.set(rotX, rotY, 0)
    mesh.receiveShadow = true
    return add(mesh)
  }

  // Continuous shell: porch, portal, one hall, transverse arches.
  panel(HALL.half * 2 + 1.6, HALL.back + 6.2, stone, 0, 0, (HALL.back - 3) / 2, 0, -Math.PI / 2)
  panel(HALL.half * 2, HALL.back - 0.2, plaster, 0, HALL.h, HALL.back / 2 + 0.1, 0, Math.PI / 2)
  panel(1.7, HALL.h, plaster, -HALL.half, HALL.h / 2, -0.8, Math.PI / 2)
  panel(1.7, HALL.h, plaster, HALL.half, HALL.h / 2, -0.8, -Math.PI / 2)
  const pierMat = plaster
  const pierL = add(new THREE.Mesh(new THREE.BoxGeometry(HALL.half - HALL.open, HALL.h, 0.46), pierMat))
  pierL.position.set(-(HALL.half + HALL.open) / 2, HALL.h / 2, 0)
  pierL.castShadow = pierL.receiveShadow = true
  const pierR = add(new THREE.Mesh(new THREE.BoxGeometry(HALL.half - HALL.open, HALL.h, 0.46), pierMat))
  pierR.position.set((HALL.half + HALL.open) / 2, HALL.h / 2, 0)
  pierR.castShadow = pierR.receiveShadow = true
  addArchSoffit({ width: HALL.open * 2, spring: 2.18, ceiling: HALL.h, depth: 0.46, along: 'x', z: 0 })
  archTrim(HALL.open, 2.18, 0, -0.27)
  archTrim(HALL.open, 2.18, 0, 0.27)

  function addArchSoffit({ width, spring, ceiling, depth, along, x = 0, z = 0 }) {
    const r = width / 2
    const shape = new THREE.Shape()
    shape.moveTo(-r - 0.01, spring)
    shape.lineTo(r + 0.01, spring)
    shape.lineTo(r + 0.01, ceiling)
    shape.lineTo(-r - 0.01, ceiling)
    shape.closePath()
    const hole = new THREE.Path()
    hole.moveTo(-r, spring)
    hole.absarc(0, spring, r, Math.PI, 0, true)
    hole.lineTo(-r, spring)
    shape.holes.push(hole)
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 28 })
    geo.translate(0, 0, -depth / 2)
    if (along !== 'x') geo.rotateY(Math.PI / 2)
    geo.computeVertexNormals()
    const mesh = add(new THREE.Mesh(geo, plaster))
    mesh.position.set(x, 0, z)
    mesh.receiveShadow = true
    mesh.castShadow = true
  }
  function archTrim(radius, spring, x, z) {
    const trim = add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 8, 36, Math.PI), stoneDark))
    trim.position.set(x, spring, z)
    return trim
  }

  const wallRuns = {
    east: [[0.3, 9.84], [10.66, 11.35], [13.05, HALL.back]],
    west: [[0.3, 2.425], [4.475, 23.71], [24.99, 26.14], [27.36, 28.46], [29.74, HALL.back]]
  }
  for (const [z0, z1] of wallRuns.east) panel(z1 - z0, HALL.h, plaster, HALL.half, HALL.h / 2, (z0 + z1) / 2, -Math.PI / 2)
  for (const [z0, z1] of wallRuns.west) panel(z1 - z0, HALL.h, plaster, -HALL.half, HALL.h / 2, (z0 + z1) / 2, Math.PI / 2)
  panel(HALL.half * 2, HALL.h, plaster, 0, HALL.h / 2, HALL.back, Math.PI)
  for (const z of ribZ) {
    const left = add(new THREE.Mesh(new THREE.BoxGeometry(HALL.half - 1.58, HALL.h, 0.22), plaster))
    left.position.set(-(HALL.half + 1.58) / 2, HALL.h / 2, z)
    left.receiveShadow = true
    const right = add(new THREE.Mesh(new THREE.BoxGeometry(HALL.half - 1.58, HALL.h, 0.22), plaster))
    right.position.set((HALL.half + 1.58) / 2, HALL.h / 2, z)
    right.receiveShadow = true
    addArchSoffit({ width: 3.16, spring: 2.12, ceiling: HALL.h, depth: 0.22, along: 'x', z })
    archTrim(1.58, 2.12, 0, z - 0.14)
    archTrim(1.58, 2.12, 0, z + 0.14)
  }

  // Base shadow line so walls sit on the floor.
  const gapMat = new THREE.MeshBasicMaterial({ color: 0xcbb89f })
  for (const side of [-1, 1]) {
    const gap = add(new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.025, HALL.back), gapMat))
    gap.position.set(side * (HALL.half - 0.01), 0.012, HALL.back / 2)
  }

  function alcove({ side, z, width, sill, spring, depth, shelves, woodLined }) {
    const face = side * HALL.half
    const back = face + side * depth
    const crown = spring + width / 2
    addArchSoffit({ width, spring, ceiling: HALL.h, depth: 0.1, along: 'z', x: face - side * 0.02, z })
    const trim = add(new THREE.Mesh(new THREE.TorusGeometry(width / 2, 0.028, 8, 28, Math.PI), woodLined ? wood : stoneDark))
    trim.geometry.rotateY(Math.PI / 2)
    trim.position.set(face - side * 0.1, spring, z)
    const lining = woodLined ? wood : plaster
    const backPanel = panel(width, crown - sill, lining, back - side * 0.02, (crown + sill) / 2, z, side > 0 ? -Math.PI / 2 : Math.PI / 2)
    backPanel.receiveShadow = true
    for (const dir of [-1, 1]) {
      const sidePanel = panel(depth, crown - sill, lining, face + side * depth / 2, (crown + sill) / 2, z + dir * width / 2, dir > 0 ? Math.PI : 0)
      sidePanel.receiveShadow = true
    }
    const cap = add(new THREE.Mesh(new THREE.BoxGeometry(depth, 0.06, width), lining))
    cap.position.set(face + side * depth / 2, crown, z)
    const apron = add(new THREE.Mesh(new THREE.BoxGeometry(0.12, Math.max(0.08, sill), width), plaster))
    apron.position.set(face, Math.max(0.08, sill) / 2, z)
    apron.receiveShadow = true
    const shelfYs = shelves
    for (const y of shelfYs) {
      const shelf = add(new THREE.Mesh(new THREE.BoxGeometry(depth - 0.04, 0.03, width - 0.08), wood))
      shelf.position.set(face + side * depth / 2, y, z)
      shelf.castShadow = shelf.receiveShadow = true
      const led = add(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, width - 0.18), emissive))
      led.position.set(face + side * 0.06, y - 0.02, z)
      fx.push(led)
    }
    if (!mobile) {
      const nicheLight = new THREE.PointLight(0xffc990, woodLined ? 0.28 : 0.18, 2.2, 2)
      nicheLight.position.set(face + side * depth * 0.45, spring + width * 0.15, z)
      scene.add(nicheLight)
    }
    return { face, back, sill, z, width }
  }

  // Entrance shelves — architecture only, a first glimpse of built-in oak.
  alcove({ side: -1, z: 3.45, width: 2.05, sill: 0.72, spring: 1.15, depth: 0.42, shelves: [0.78, 1.22, 1.66], woodLined: true })
  // Wall niches.
  alcove({ side: 1, z: 10.25, width: 0.82, sill: 0.95, spring: 1.42, depth: 0.36, shelves: [1.02], woodLined: false })
  alcove({ side: 1, z: 12.2, width: 1.7, sill: 0.9, spring: 1.32, depth: 0.5, shelves: [], woodLined: false })
  // Mug arches.
  alcove({ side: -1, z: 24.35, width: 1.28, sill: 0.82, spring: 1.18, depth: 0.48, shelves: [0.88, 1.32, 1.74], woodLined: true })
  alcove({ side: -1, z: 26.75, width: 1.22, sill: 0.86, spring: 1.22, depth: 0.5, shelves: [0.92, 1.36], woodLined: true })
  alcove({ side: -1, z: 29.1, width: 1.28, sill: 0.82, spring: 1.18, depth: 0.48, shelves: [0.88, 1.32, 1.74], woodLined: true })

  function organicTable(x, z, rx, rz, height) {
    const shape = new THREE.Shape()
    const n = 48
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const wobble = 1 + 0.035 * Math.sin(a * 3 + 0.5) + 0.018 * Math.cos(a * 5)
      const px = Math.cos(a) * rx * wobble
      const py = Math.sin(a) * rz * wobble
      if (i === 0) shape.moveTo(px, py)
      else shape.lineTo(px, py)
    }
    const top = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.07, bevelSegments: 3, curveSegments: 3 })
    top.rotateX(-Math.PI / 2)
    top.computeBoundingBox()
    top.translate(0, -top.boundingBox.max.y, 0)
    const topMesh = add(new THREE.Mesh(top, stone))
    topMesh.position.set(x, height, z)
    topMesh.castShadow = topMesh.receiveShadow = true
    const footShape = new THREE.Shape()
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const px = Math.cos(a) * rx * 0.72
      const py = Math.sin(a) * rz * 0.68
      if (i === 0) footShape.moveTo(px, py)
      else footShape.lineTo(px, py)
    }
    const foot = new THREE.ExtrudeGeometry(footShape, { depth: Math.max(0.18, height - 0.16), bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.08, bevelSegments: 3, curveSegments: 3 })
    foot.rotateX(-Math.PI / 2)
    foot.computeBoundingBox()
    foot.translate(0, -foot.boundingBox.max.y, 0)
    const footMesh = add(new THREE.Mesh(foot, stoneDark))
    footMesh.position.set(x, height - 0.1, z)
    footMesh.castShadow = footMesh.receiveShadow = true
    return height
  }
  function riser(x, y, z, radius, height) {
    const pts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(radius * 0.86, 0),
      new THREE.Vector2(radius, 0.025),
      new THREE.Vector2(radius * 0.94, height - 0.02),
      new THREE.Vector2(radius * 0.62, height),
      new THREE.Vector2(0.001, height)
    ]
    const mesh = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), stone))
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    return y + height
  }
  function plinth(x, z, w, d, h) {
    const mesh = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone))
    mesh.position.set(x, h / 2, z)
    mesh.castShadow = mesh.receiveShadow = true
    const cap = add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.035, d + 0.04), stoneDark))
    cap.position.set(x, h, z)
    return h + 0.035
  }
  function plant(x, z, scale = 1) {
    const pts = [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.14, 0.02), new THREE.Vector2(0.18, 0.16), new THREE.Vector2(0.1, 0.3), new THREE.Vector2(0.05, 0.36), new THREE.Vector2(0.001, 0.36)]
    const vase = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 22), stoneDark))
    vase.scale.setScalar(scale)
    vase.position.set(x, 0, z)
    vase.castShadow = true
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x6a7348, roughness: 0.86 })
    for (let i = 0; i < 4; i++) {
      const ang = i * 1.5 + 0.3
      const stem = add(new THREE.Mesh(new THREE.CylinderGeometry(0.007 * scale, 0.012 * scale, 0.58 * scale, 5), stemMat))
      stem.position.set(x + Math.cos(ang) * 0.03 * scale, 0.55 * scale, z + Math.sin(ang) * 0.03 * scale)
      stem.rotation.z = Math.cos(ang) * 0.4
      stem.rotation.x = Math.sin(ang) * 0.28
    }
    const leaves = mobile ? 8 : 18
    for (let i = 0; i < leaves; i++) {
      const leaf = add(new THREE.Mesh(new THREE.SphereGeometry(0.04 * scale, 6, 4), i % 2 ? leafMat : leafMat2))
      leaf.scale.set(0.5, 1.7, 0.22)
      const ang = i * 0.85
      leaf.position.set(
        x + Math.cos(ang) * (0.05 + (i % 3) * 0.035) * scale,
        (0.46 + (i % 5) * 0.08) * scale,
        z + Math.sin(ang) * 0.07 * scale
      )
      leaf.rotation.z = ang * 0.4
      leaf.rotation.y = ang
    }
  }

  const entranceTop = organicTable(0, 3.58, 0.92, 0.56, 0.74)
  const centerTop = organicTable(0.28, 18.55, 1.55, 0.82, 0.76)
  const centerRiser = riser(-0.05, centerTop, 18.35, 0.16, 0.11)
  const centerSide = riser(0.78, centerTop, 19.15, 0.13, 0.07)
  const detailTop = plinth(0.06, 33.28, 1.05, 0.72, 0.74)
  const smallTop = plinth(1.28, 33.95, 0.42, 0.36, 0.7)
  const finalTop = organicTable(0, 40.45, 2.15, 0.62, 0.7)
  plant(-2.35, 1.25, 1.25)
  plant(2.55, 6.6, 0.95)
  plant(-2.45, 17.2, 1.15)
  plant(2.45, 38.7, 1.25)
  plant(-2.55, 40.7, 1.0)
  function tallVase(x, z, scale = 1, y = 0) {
    const pts = [
      new THREE.Vector2(0.001, 0), new THREE.Vector2(0.11, 0.02), new THREE.Vector2(0.14, 0.18),
      new THREE.Vector2(0.08, 0.42), new THREE.Vector2(0.1, 0.62), new THREE.Vector2(0.07, 0.78), new THREE.Vector2(0.001, 0.8)
    ]
    const vase = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 18), stone))
    vase.scale.setScalar(scale)
    vase.position.set(x, y, z)
    vase.castShadow = true
  }
  tallVase(4.08, 10.25, 0.55, 1.02)
  tallVase(2.55, 15.5, 0.95)
  tallVase(-2.4, 20.4, 0.85)
  function motifTexture(kind) {
    return painted(256, 256, (g, w, h) => {
      g.fillStyle = '#f4e7d6'
      g.beginPath()
      g.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = '#c9ae90'
      g.lineWidth = 12
      g.stroke()
      g.save()
      g.translate(w / 2, h / 2)
      g.strokeStyle = '#b08968'
      g.fillStyle = '#c4a07a'
      g.lineWidth = 4
      g.lineCap = 'round'
      if (kind === 'leaf') {
        g.rotate(-0.5)
        g.beginPath()
        g.moveTo(0, 72)
        g.bezierCurveTo(58, 18, 42, -46, 0, -74)
        g.bezierCurveTo(-42, -46, -58, 18, 0, 72)
        g.fill()
        g.beginPath()
        g.moveTo(0, 58)
        g.lineTo(0, -58)
        g.stroke()
      } else if (kind === 'spiral') {
        g.beginPath()
        for (let a = 0; a < 16; a += 0.18) {
          const r = 6 + a * 4.4
          const px = Math.cos(a) * r
          const py = Math.sin(a) * r
          if (a === 0) g.moveTo(px, py)
          else g.lineTo(px, py)
        }
        g.stroke()
      } else if (kind === 'sun') {
        g.beginPath()
        g.arc(0, 0, 16, 0, Math.PI * 2)
        g.fill()
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2
          g.beginPath()
          g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26)
          g.lineTo(Math.cos(a) * 78, Math.sin(a) * 78)
          g.stroke()
        }
      } else if (kind === 'tree') {
        g.fillRect(-5, 8, 10, 58)
        g.beginPath()
        g.arc(0, -8, 38, 0, Math.PI * 2)
        g.fill()
      } else {
        for (let i = 0; i < 8; i++) {
          g.rotate(Math.PI / 4)
          g.beginPath()
          g.ellipse(28, 0, 26, 12, 0, 0, Math.PI * 2)
          g.fill()
        }
        g.beginPath()
        g.arc(0, 0, 10, 0, Math.PI * 2)
        g.fill()
      }
      g.restore()
    })
  }
  function relief(x, y, z, rotY, radius, kind) {
    const mat = new THREE.MeshStandardMaterial({ map: motifTexture(kind), roughness: 0.8, color: 0xfff7ef })
    const disc = add(new THREE.Mesh(new THREE.CircleGeometry(radius, 40), mat))
    disc.position.set(x, y, z)
    disc.rotation.y = rotY
    const rim = add(new THREE.Mesh(new THREE.TorusGeometry(radius * 0.96, 0.012, 6, 32), stoneDark))
    rim.position.set(x - Math.sin(rotY) * 0.01, y, z + Math.cos(rotY) * 0.01)
    rim.rotation.y = rotY
  }
  // Decorative reliefs. These are not catalogue products.
  relief(3.7, 2.52, 7.45, -Math.PI / 2, 0.22, 'sun')
  relief(3.7, 2.58, 11.02, -Math.PI / 2, 0.18, 'leaf')
  relief(3.7, 1.15, 7.55, -Math.PI / 2, 0.15, 'spiral')
  relief(3.7, 2.2, 15.2, -Math.PI / 2, 0.2, 'tree')
  function fillerCup(x, y, z, color) {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
    const pts = [
      new THREE.Vector2(0.001, 0), new THREE.Vector2(0.046, 0), new THREE.Vector2(0.058, 0.018),
      new THREE.Vector2(0.052, 0.09), new THREE.Vector2(0.04, 0.1), new THREE.Vector2(0.001, 0.1)
    ]
    const cup = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 14), mat))
    cup.position.set(x, y, z)
    cup.castShadow = true
  }
  fillerCup(-4.12, 1.32, 24.02, 0xf6f1e8)
  fillerCup(-4.12, 1.32, 24.68, 0xd5d8c4)
  fillerCup(-4.1, 0.92, 26.42, 0xe7d3b0)
  fillerCup(-4.1, 1.36, 27.08, 0xf3eee4)
  fillerCup(-4.12, 1.32, 28.78, 0xd7c4a4)
  function fillerBowl(x, y, z, s = 1) {
    const pts = [new THREE.Vector2(0.001, 0.008), new THREE.Vector2(0.09, 0.008), new THREE.Vector2(0.11, 0.04), new THREE.Vector2(0.001, 0.04)]
    const bowl = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 18), stone))
    bowl.scale.setScalar(s)
    bowl.position.set(x, y, z)
    bowl.castShadow = true
  }
  fillerBowl(-0.85, centerTop, 18.85, 1)
  fillerBowl(1.15, centerTop, 18.15, 0.8)
  const flower = add(new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.001, 0.012), new THREE.Vector2(0.16, 0.012), new THREE.Vector2(0.2, 0.04),
    new THREE.Vector2(0.18, 0.065), new THREE.Vector2(0.001, 0.065)
  ], 28), stone))
  flower.position.set(0.24, detailTop, 33.46)
  flower.castShadow = true
  const flowerFace = add(new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshStandardMaterial({ map: motifTexture('flower'), roughness: 0.72, color: 0xfff8f2 })))
  flowerFace.rotation.x = -Math.PI / 2
  flowerFace.position.set(0.24, detailTop + 0.04, 33.46)

  // Plain backdrop behind the detail piece.
  // Lights: warm sun from the entrance, ceiling wells, focused product spots.
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0xf0e2d0, mobile ? 0.85 : 0.72))
  scene.add(new THREE.AmbientLight(0xfff3e8, mobile ? 0.38 : 0.28))
  const sun = new THREE.DirectionalLight(0xfff3df, mobile ? 0.55 : 0.7)
  sun.position.set(-2.2, 7.2, -6)
  sun.target.position.set(0, 0.4, 18)
  scene.add(sun, sun.target)
  if (!mobile) {
    for (const z of [5, 13, 21, 31, 39]) {
      const fill = new THREE.PointLight(0xffe7cc, 0.35, 14, 2)
      fill.position.set(0, 2.6, z)
      scene.add(fill)
    }
  }
  const wellMat = new THREE.MeshBasicMaterial({ color: 0x3a3128 })
  function ceilingWell(x, z) {
    const well = add(new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), wellMat))
    well.rotation.x = Math.PI / 2
    well.position.set(x, HALL.h - 0.03, z)
    fx.push(well)
  }
  function spot(x, z, tx, ty, tz, intensity, angle = 0.42) {
    const light = new THREE.SpotLight(0xffd7a8, intensity, 16, angle, 0.62, 1.4)
    light.position.set(x, HALL.h - 0.08, z)
    light.target.position.set(tx, ty, tz)
    scene.add(light, light.target)
    ceilingWell(x, z)
    return light
  }
  spot(0, 2.4, 0, 0.7, 3.58, mobile ? 3 : 5, 0.5)
  if (!mobile) {
    spot(2.2, 8.6, 3.6, 1.7, 8.6, 3.5, 0.36)
    spot(2.2, 12.1, 3.5, 1.7, 12.2, 4.5, 0.4)
    spot(2.2, 13.7, 3.6, 1.8, 13.8, 3, 0.38)
    spot(-1.2, 26.4, -3.5, 1.3, 26.75, 3.2, 0.48)
  }
  spot(0.2, 17.4, 0.1, 0.9, 18.4, mobile ? 3.5 : 5.5, 0.34)
  const detailSpot = spot(0.04, 32.4, 0.04, 1.15, 33.28, mobile ? 4 : 7, 0.3)
  if (!mobile) {
    detailSpot.castShadow = true
    detailSpot.shadow.mapSize.set(1024, 1024)
    detailSpot.shadow.bias = -0.0004
  }
  spot(0, 39.2, 0, 0.8, 40.45, mobile ? 3 : 4.5, 0.48)
  for (let z = 2; z < HALL.back; z += 3.2) ceilingWell(0, z)
  const detailFill = new THREE.PointLight(0xffe8cc, mobile ? 0.15 : 0.28, 4.5, 2)
  detailFill.position.set(0.2, 2.4, 32.4)
  scene.add(detailFill)

  try {
    const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.4
    pmrem.dispose()
  } catch { /* local lights still carry the room */ }

  const shadowTex = painted(128, 128, (g, w, h) => {
    const grad = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2)
    grad.addColorStop(0, 'rgba(40,28,16,0.45)')
    grad.addColorStop(1, 'rgba(40,28,16,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
  })
  function contactShadow(x, z, w, d) {
    const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })))
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, 0.02, z)
    mesh.renderOrder = 1
    fx.push(mesh)
  }
  contactShadow(0, 3.58, 2.1, 1.4)
  contactShadow(0.28, 18.55, 3.4, 1.9)
  contactShadow(0, 40.45, 4.4, 1.5)
  const sunPatch = painted(128, 128, (g, w, h) => {
    const grad = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2)
    grad.addColorStop(0, 'rgba(255,236,205,0.28)')
    grad.addColorStop(1, 'rgba(255,236,205,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
  })
  function sunlight(x, z, w, d) {
    const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({
      map: sunPatch, transparent: true, depthWrite: false
    })))
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, 0.03, z)
    mesh.renderOrder = 1
    fx.push(mesh)
  }
  if (!mobile) {
    sunlight(0.3, 2.1, 2.4, 3.2)
    sunlight(-0.4, 6.2, 1.8, 2.4)
    sunlight(0.6, 16.8, 2.2, 2.8)
  }

  const anchors = {
    'entrance-table': { kind: 'stand', pos: [0.05, entranceTop, 3.42], rotY: Math.PI, h: 0.32 },
    'entrance-side': { kind: 'stand', pos: [-0.42, entranceTop, 3.78], rotY: Math.PI * 0.85, h: 0.2 },
    'wall-sun': { kind: 'wall', pos: [3.74, 1.95, 8.75], rotY: -Math.PI / 2, h: 0.78 },
    'wall-bloom': { kind: 'wall', pos: [3.74, 1.18, 9.2], rotY: -Math.PI / 2, h: 0.46 },
    'wall-niche': { kind: 'wall', pos: [3.98, 1.28, 10.25], rotY: -Math.PI / 2, h: 0.34 },
    'wall-bird': { kind: 'wall', pos: [4.02, 1.78, 12.2], rotY: -Math.PI / 2, h: 0.78 },
    'wall-rose': { kind: 'wall', pos: [3.74, 2.15, 13.6], rotY: -Math.PI / 2, h: 0.58 },
    'wall-crow': { kind: 'wall', pos: [3.74, 1.35, 14.2], rotY: -Math.PI / 2, h: 0.5 },
    'center-riser': { kind: 'stand', pos: [-0.05, centerRiser, 18.35], rotY: -Math.PI / 2, h: 0.3 },
    'center-side': { kind: 'stand', pos: [0.78, centerSide, 19.15], rotY: -Math.PI / 2.4, h: 0.26 },
    'mug-shelf': { kind: 'stand', pos: [-4.02, 1.32, 24.35], rotY: Math.PI / 2, h: 0.26 },
    'mug-niche': { kind: 'stand', pos: [-4.0, 1.36, 26.75], rotY: Math.PI / 2, h: 0.24 },
    'mug-shelf-2': { kind: 'stand', pos: [-4.02, 1.32, 29.1], rotY: Math.PI / 2, h: 0.24 },
    'detail-hero': { kind: 'stand', pos: [-0.02, detailTop, 33.12], rotY: Math.PI, h: 0.42 },
    'detail-small': { kind: 'stand', pos: [1.28, smallTop, 33.9], rotY: Math.PI * 0.92, h: 0.22 },
    'final-hero': { kind: 'stand', pos: [-0.35, finalTop, 40.35], rotY: Math.PI, h: 0.4 },
    'final-side': { kind: 'stand', pos: [0.85, finalTop, 40.62], rotY: Math.PI, h: 0.34 }
  }

  const texCache = new Map()
  const imageCache = new Map()
  function loadImage(url) {
    if (!imageCache.has(url)) imageCache.set(url, new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = url
    }))
    return imageCache.get(url)
  }
  function loadTexture(url) {
    if (!texCache.has(url)) texCache.set(url, new Promise((resolve, reject) => {
      new THREE.TextureLoader().load(url, tex => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = 8
        disposables.push(tex)
        resolve(tex)
      }, undefined, reject)
    }))
    return texCache.get(url)
  }
  // Edge-stopping cutout. A strong rim blocks the flood so pale glaze is not eaten.
  // A second pass seals soft gaps only when the first mask is full of holes.
  function cutoutCanvas(img) {
    const max = mobile ? 480 : 640
    const scale = Math.min(1, max / Math.max(img.width, img.height))
    const w = Math.max(8, Math.round(img.width * scale))
    const h = Math.max(8, Math.round(img.height * scale))
    const src = document.createElement('canvas')
    src.width = w
    src.height = h
    const g = src.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0, w, h)
    const data = g.getImageData(0, 0, w, h).data
    const N = w * h
    const lum = new Uint8Array(N)
    for (let i = 0; i < N; i++) lum[i] = (data[i * 4] * 0.25 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.16) | 0
    const grad = new Uint16Array(N)
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      const i = y * w + x
      const g1 = Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + w] - lum[i - w])
      const g2 = Math.abs(lum[i + 2] - lum[i - 2]) + Math.abs(lum[i + 2 * w] - lum[i - 2 * w])
      grad[i] = Math.max(g1, g2 >> 1)
    }
    const samples = []
    for (let x = 0; x < w; x += 3) { samples.push([data[x * 4], data[x * 4 + 1], data[x * 4 + 2]]); const j = ((h - 1) * w + x) * 4; samples.push([data[j], data[j + 1], data[j + 2]]) }
    const mean = [0, 0, 0]
    for (const s of samples) { mean[0] += s[0]; mean[1] += s[1]; mean[2] += s[2] }
    mean[0] /= samples.length; mean[1] /= samples.length; mean[2] /= samples.length
    const nearBorder = i => {
      const o = i * 4
      const dr = data[o] - mean[0]
      const dg = data[o + 1] - mean[1]
      const db = data[o + 2] - mean[2]
      return dr * dr + dg * dg + db * db
    }
    function mask(edge, dilate, peel) {
      const barrier = new Uint8Array(N)
      for (let i = 0; i < N; i++) if (grad[i] >= edge) barrier[i] = 1
      for (let n = 0; n < dilate; n++) {
        const add = []
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          if (barrier[i]) continue
          if (barrier[i - 1] || barrier[i + 1] || barrier[i - w] || barrier[i + w]) add.push(i)
        }
        for (const i of add) barrier[i] = 1
      }
      const bg = new Uint8Array(N)
      const q = []
      const seed = (x, y) => {
        const i = y * w + x
        if (!barrier[i] && !bg[i]) { bg[i] = 1; q.push(i) }
      }
      for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1) }
      for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y) }
      for (let qi = 0; qi < q.length; qi++) {
        const i = q[qi]
        const x = i % w
        const y = (i / w) | 0
        const tryN = (nx, ny) => {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) return
          const j = ny * w + nx
          if (bg[j] || barrier[j]) return
          bg[j] = 1
          q.push(j)
        }
        tryN(x + 1, y); tryN(x - 1, y); tryN(x, y + 1); tryN(x, y - 1)
      }
      const fg = new Uint8Array(N)
      for (let i = 0; i < N; i++) if (!bg[i]) fg[i] = 1
      for (let n = 0; n < peel; n++) {
        const drop = []
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          if (!fg[i]) continue
          if ((!fg[i - 1] || !fg[i + 1] || !fg[i - w] || !fg[i + w]) && nearBorder(i) < 42 * 42) drop.push(i)
        }
        for (const i of drop) fg[i] = 0
      }
      return fg
    }
    function largest(fg) {
      const seen = new Uint8Array(N)
      let best = []
      for (let i0 = 0; i0 < N; i0++) {
        if (!fg[i0] || seen[i0]) continue
        const stack = [i0]
        seen[i0] = 1
        const comp = []
        while (stack.length) {
          const p = stack.pop()
          comp.push(p)
          const x = p % w
          const y = (p / w) | 0
          const step = j => { if (fg[j] && !seen[j]) { seen[j] = 1; stack.push(j) } }
          if (x > 0) step(p - 1)
          if (x < w - 1) step(p + 1)
          if (y > 0) step(p - w)
          if (y < h - 1) step(p + w)
        }
        if (comp.length > best.length) best = comp
      }
      return best
    }
    function score(fg) {
      const comp = largest(fg)
      if (!comp.length) return null
      let minX = w, minY = h, maxX = 0, maxY = 0
      for (const p of comp) {
        const x = p % w
        const y = (p / w) | 0
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
      const bw = maxX - minX + 1
      const bh = maxY - minY + 1
      return { comp, minX, minY, maxX, maxY, fill: comp.length / (bw * bh), cover: comp.length / N }
    }
    let chosen = score(mask(16, 1, 1))
    const sealed = score(mask(14, 3, 3))
    if (sealed && sealed.cover < 0.46 && (!chosen || sealed.fill > chosen.fill + 0.12)) chosen = sealed
    if (!chosen || chosen.comp.length < 80) return null
    const { comp, minX, minY, maxX, maxY } = chosen
    const keep = new Uint8Array(N)
    for (const p of comp) keep[p] = 1
    const pad = 2
    const x0 = Math.max(0, minX - pad)
    const y0 = Math.max(0, minY - pad)
    const x1 = Math.min(w - 1, maxX + pad)
    const y1 = Math.min(h - 1, maxY + pad)
    const cw = x1 - x0 + 1
    const ch = y1 - y0 + 1
    const out = document.createElement('canvas')
    out.width = cw
    out.height = ch
    const og = out.getContext('2d')
    const image = og.createImageData(cw, ch)
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const p = (y0 + y) * w + (x0 + x)
      const di = (y * cw + x) * 4
      if (!keep[p]) continue
      const s = p * 4
      image.data[di] = data[s]
      image.data[di + 1] = data[s + 1]
      image.data[di + 2] = data[s + 2]
      image.data[di + 3] = 255
    }
    og.putImageData(image, 0, 0)
    return { canvas: out, aspect: cw / ch }
  }

  function preparedCutout(url) {
    const match = String(url).match(/\/images\/products\/([a-z0-9-]+)\.webp(?:\?.*)?$/i)
    return match ? `/images/products/cutouts/${match[1]}.png` : null
  }
  function discCanvas(img) {
    const size = mobile ? 420 : 560
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const g = c.getContext('2d')
    g.beginPath()
    g.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2)
    g.clip()
    const scale = Math.max(size / img.width, size / img.height)
    const dw = img.width * scale
    const dh = img.height * scale
    g.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh)
    return c
  }
  async function placeOne(placement) {
    const anchor = anchors[placement.slot]
    if (!anchor || !placement.image) return
    let source = null
    let aspect = 1
    const ready = preparedCutout(placement.image)
    if (ready) {
      try {
        const img = await loadImage(ready)
        source = img
        aspect = img.width / img.height
      } catch { source = null }
    }
    if (!source) {
      let img = null
      try { img = await loadImage(placement.image) } catch { return }
      const cut = cutoutCanvas(img)
      if (cut) {
        source = cut.canvas
        aspect = cut.aspect
      } else if (anchor.kind === 'wall') {
        source = discCanvas(img)
        aspect = 1
      } else return
    }
    const tex = source instanceof HTMLCanvasElement ? new THREE.CanvasTexture(source) : new THREE.Texture(source)
    tex.needsUpdate = true
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    tex.premultiplyAlpha = false
    disposables.push(tex)
    const [x, y, z] = anchor.pos
    const height = anchor.h
    const width = height * aspect
    const geo = new THREE.PlaneGeometry(width, height)
    geo.translate(0, anchor.kind === 'wall' ? 0 : height / 2, 0)
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      map: tex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide
    }))
    mesh.position.set(x, y, z)
    mesh.rotation.y = anchor.rotY
    mesh.userData.slug = placement.active ? placement.slug : ''
    mesh.userData.slot = placement.slot
    mesh.userData.depthMap = tex
    add(mesh, tex)
    if (anchor.kind !== 'wall') {
      const shade = add(new THREE.Mesh(new THREE.PlaneGeometry(width * 0.85, Math.max(0.05, width * 0.22)), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })))
      shade.rotation.x = -Math.PI / 2
      shade.position.set(x, y + 0.012, z)
      shade.renderOrder = 1
      fx.push(shade)
    }
    products.push({ mesh, base: anchor.rotY, phase: x + z, slot: placement.slot, wall: anchor.kind === 'wall' })
  }
  await Promise.all(placements.filter(item => item?.image).map(placeOne))

  // Quiet wordmark on the entrance pier, if the Persian face is ready.
  try {
    await Promise.race([document.fonts.load('300 64px Farhang'), new Promise(resolve => setTimeout(resolve, 900))])
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = 256
    const g = c.getContext('2d')
    g.direction = 'rtl'
    g.textAlign = 'center'
    g.fillStyle = '#6d543c'
    g.font = '300 120px Farhang, Vazirmatn, serif'
    g.fillText('پیله پاتری', 512, 150)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    disposables.push(tex)
    const mark = add(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.29), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })))
    mark.position.set(-2.15, 2.15, -0.22)
  } catch { /* the architecture still reads without the wordmark */ }

  let composer = null
  let bokeh = null
  if (!mobile) {
    try {
      const [{ EffectComposer }, { RenderPass }, { BokehPass }, { UnrealBloomPass }] = await Promise.all([
        import('three/addons/postprocessing/EffectComposer.js'),
        import('three/addons/postprocessing/RenderPass.js'),
        import('three/addons/postprocessing/BokehPass.js'),
        import('three/addons/postprocessing/UnrealBloomPass.js')
      ])
      composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.1, 0.32, 0.92))
      bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.0001, maxblur: 0.012 })
      bokeh.materialDepth.map = whiteTex
      bokeh.materialDepth.alphaTest = 0.35
      bokeh.materialDepth.side = THREE.DoubleSide
      composer.addPass(bokeh)
      const original = bokeh.render.bind(bokeh)
      bokeh.render = (r, write, read) => {
        for (const mesh of fx) mesh.visible = false
        original(r, write, read)
        for (const mesh of fx) mesh.visible = true
      }
    } catch { composer = null }
  }

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let down = null
  const onDown = event => { down = [event.clientX, event.clientY] }
  const onMove = event => {
    pointer.x = (event.clientX / innerWidth) * 2 - 1
    pointer.y = -(event.clientY / innerHeight) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(products.map(item => item.mesh), false)[0]
    canvas.style.cursor = hit?.object.userData.slug ? 'pointer' : ''
  }
  const onUp = event => {
    if (!down || Math.hypot(event.clientX - down[0], event.clientY - down[1]) > 6) return
    pointer.x = (event.clientX / innerWidth) * 2 - 1
    pointer.y = -(event.clientY / innerHeight) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(products.map(item => item.mesh), false)[0]
    if (hit?.object.userData.slug) onOpen?.(hit.object.userData.slug)
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)

  function resize() {
    const w = innerWidth
    const h = innerHeight
    renderer.setSize(w, h, false)
    composer?.setSize(w, h)
    camera.aspect = w / Math.max(1, h)
    camera.updateProjectionMatrix()
    if (bokeh) bokeh.uniforms.aspect.value = camera.aspect
  }
  addEventListener('resize', resize)
  resize()

  let raf = 0
  let lastFocus = ''
  function frame() {
    const max = Math.max(1, track.offsetHeight - innerHeight)
    const top = track.getBoundingClientRect().top + window.scrollY
    const past = window.scrollY > top + max + 8
    const p = THREE.MathUtils.clamp((window.scrollY - top) / max, 0, 1)
    const { i, t } = locate(p)
    const look = lookAtProgress(p)
    const pos = posCurve.getPoint((i + t) / keyCount)
    const portrait = innerWidth < innerHeight
    if (portrait) {
      const away = pos.clone().sub(look)
      if (away.lengthSq() > 0.04) pos.addScaledVector(away.normalize(), 0.65)
    }
    camera.position.copy(pushCamera(pos))
    camera.lookAt(look)
    camera.fov = fovAt(p) * (portrait ? 1.3 : 1)
    camera.updateProjectionMatrix()
    const time = clocks.getElapsedTime()
    for (const item of products) {
      if (item.wall) continue
      const dist = camera.position.distanceTo(item.mesh.position)
      const near = THREE.MathUtils.smoothstep(dist, 3.4, 1.15)
      item.mesh.rotation.y = item.base + Math.sin(time * 0.7 + item.phase) * 0.04 * near
    }
    if (bokeh) {
      const detail = THREE.MathUtils.smoothstep(p, 0.66, 0.72) * (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.83))
      const hero = anchors['detail-hero'].pos
      bokeh.uniforms.focus.value = camera.position.distanceTo(V(hero[0], hero[1] + 0.15, hero[2]))
      bokeh.uniforms.aperture.value = 0.0001 + detail * 0.045
      bokeh.uniforms.maxblur.value = 0.003 + detail * 0.01
    }
    const focus = focusSlot(p)
    if (focus !== lastFocus || past) {
      lastFocus = focus
      onFrame?.({ p, zone: zoneName(p), focus, past })
    } else onFrame?.({ p, zone: zoneName(p), focus, past })
    if (cta) {
      const shown = past ? 0 : THREE.MathUtils.smoothstep(p, 0.965, 0.995)
      cta.style.opacity = String(shown)
      cta.style.pointerEvents = shown > 0.4 ? 'auto' : 'none'
    }
    if (bar) bar.style.opacity = past ? '0' : '1'
    if (past) {
      raf = requestAnimationFrame(frame)
      return
    }
    if (composer) composer.render()
    else renderer.render(scene, camera)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', resize)
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerup', onUp)
    scene.traverse(obj => {
      obj.geometry?.dispose?.()
      const material = obj.material
      if (!material) return
      for (const m of [].concat(material)) m.dispose?.()
    })
    for (const tex of disposables) tex.dispose?.()
    composer?.dispose?.()
    renderer.dispose()
  }
}
