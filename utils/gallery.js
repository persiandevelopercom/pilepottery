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
  { p: 0.405, pos: [-2.15, 1.58, 18.35], look: [0.15, 0.95, 18.55], fov: 34, dwell: true, focus: 'center-riser' },
  { p: 0.45, pos: [-1.15, 1.55, 21.15], look: [-2.80, 1.35, 24.6], fov: 46, dwell: false, focus: 'mug-shelf' },
  { p: 0.50, pos: [0.25, 1.52, 23.85], look: [-3.35, 1.40, 24.3], fov: 40, dwell: false, focus: 'mug-shelf' },
  { p: 0.55, pos: [-1.45, 1.5, 26.7], look: [-3.9, 1.32, 26.75], fov: 36, dwell: true, focus: 'mug-niche' },
  { p: 0.60, pos: [0.05, 1.55, 29.55], look: [0.10, 1.15, 33.2], fov: 44, dwell: false, focus: 'detail-hero' },
  { p: 0.68, pos: [0.00, 1.46, 31.45], look: [0.04, 1.18, 33.25], fov: 34, dwell: false, focus: 'detail-hero' },
  { p: 0.75, pos: [0.00, 1.26, 32.15], look: [0.04, 1.20, 33.30], fov: 24, dwell: true, focus: 'detail-hero' },
  { p: 0.80, pos: [0.20, 1.58, 35.20], look: [0.00, 0.85, 40.5], fov: 46, dwell: false, focus: 'final-hero' },
  { p: 0.88, pos: [0.05, 1.50, 37.85], look: [0.00, 0.82, 40.45], fov: 40, dwell: true, focus: 'final-hero' },
  { p: 0.94, pos: [0.10, 1.88, 35.30], look: [0.00, 0.75, 40.5], fov: 54, dwell: true, focus: 'final-hero' },
  { p: 1.00, pos: [-0.10, 2.15, 34.35], look: [0.10, 0.70, 40.8], fov: 62, dwell: true, focus: 'final-hero' }
]

const ribZ = [7.2, 14.8, 22.4, 30.0, 36.6]
export const galleryBlocks = [
  { minX: -0.98, maxX: 0.98, minZ: 2.95, maxZ: 4.30 },
  { minX: -1.40, maxX: 1.95, minZ: 17.65, maxZ: 19.50 },
  { minX: -0.38, maxX: 0.48, minZ: 32.90, maxZ: 33.65 },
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
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.6))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.96
  renderer.shadowMap.enabled = !mobile
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf6efe4)
  scene.fog = new THREE.Fog(0xf4e7d6, 22, 78)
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
  const plasterMap = painted(512, 512, (g, w, h) => {
    g.fillStyle = '#f1e4d2'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 1800; i++) {
      const v = 180 + rand() * 50
      g.fillStyle = `rgba(${v},${v - 12},${v - 28},${0.05 + rand() * 0.09})`
      g.fillRect(rand() * w, rand() * h, 2 + rand() * 8, 2 + rand() * 6)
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
  const stoneMap = painted(512, 512, (g, w, h) => {
    g.fillStyle = '#e7d3b8'
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 3) {
      const shift = Math.sin(y * 0.08) * 10
      g.strokeStyle = `rgba(${150 + rand() * 40},${120 + rand() * 30},${90},${0.08 + rand() * 0.12})`
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(w * 0.3, y + shift, w * 0.6, y - shift, w, y + shift * 0.3)
      g.stroke()
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(120,90,55,${0.05 + rand() * 0.15})`
      g.beginPath()
      g.ellipse(rand() * w, rand() * h, 1 + rand() * 2.4, 0.6 + rand(), rand() * 6, 0, Math.PI * 2)
      g.fill()
    }
  })
  const woodMap = painted(512, 256, (g, w, h) => {
    g.fillStyle = '#8a5a34'
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y++) {
      const n = Math.sin(y * 0.35) * 18 + (rand() - 0.5) * 10
      g.fillStyle = `rgba(${90 + n},${48 + n * 0.4},${22},${0.18 + rand() * 0.2})`
      g.fillRect(0, y, w, 1)
    }
  })
  const plaster = new THREE.MeshStandardMaterial({ map: plasterMap, normalMap: plasterNormal, normalScale: new THREE.Vector2(0.28, 0.28), roughness: 0.94, metalness: 0 })
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, normalMap: plasterNormal, roughness: 0.82, metalness: 0.02, color: 0xf3e6d4 })
  const stoneDark = new THREE.MeshStandardMaterial({ map: stoneMap, roughness: 0.88, metalness: 0.02, color: 0xd9c3a6 })
  const wood = new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.62, metalness: 0.02, color: 0xfff1e4 })
  const cream = new THREE.MeshStandardMaterial({ color: 0xf6ecdf, roughness: 0.9 })
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x556043, roughness: 0.8 })
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x6d734c, roughness: 0.75 })
  const emissive = new THREE.MeshStandardMaterial({ color: 0xffe0bf, emissive: 0xffb56a, emissiveIntensity: 0.7, roughness: 0.45 })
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
      const glow = new THREE.PointLight(0xffc48a, woodLined ? 0.35 : 0.2, 1.8, 2)
      glow.position.set(face + side * 0.12, y - 0.04, z)
      scene.add(glow)
    }
    const nicheLight = new THREE.PointLight(0xffc990, woodLined ? 0.7 : 0.45, 2.6, 2)
    nicheLight.position.set(face + side * depth * 0.45, spring + width * 0.2, z)
    scene.add(nicheLight)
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
    const top = new THREE.ExtrudeGeometry(shape, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.045, bevelSegments: 2, curveSegments: 2 })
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
    const foot = new THREE.ExtrudeGeometry(footShape, { depth: height - 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 2, curveSegments: 2 })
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
    const pts = [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.12, 0.02), new THREE.Vector2(0.16, 0.16), new THREE.Vector2(0.1, 0.28), new THREE.Vector2(0.045, 0.3), new THREE.Vector2(0.001, 0.3)]
    const vase = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), stoneDark))
    vase.scale.setScalar(scale)
    vase.position.set(x, 0, z)
    vase.castShadow = true
    for (let i = 0; i < 11; i++) {
      const leaf = add(new THREE.Mesh(new THREE.SphereGeometry(0.09 * scale, 8, 6), i % 2 ? leafMat : leafMat2))
      leaf.scale.set(1.1, 0.45, 0.7)
      const ang = i * 0.9
      leaf.position.set(x + Math.cos(ang) * 0.12 * scale, 0.38 * scale + (i % 4) * 0.07 * scale, z + Math.sin(ang) * 0.1 * scale)
      leaf.rotation.z = ang
    }
  }

  const entranceTop = organicTable(0, 3.58, 0.82, 0.5, 0.74)
  const centerTop = organicTable(0.28, 18.55, 1.5, 0.78, 0.76)
  const centerRiser = riser(-0.05, centerTop, 18.35, 0.16, 0.11)
  const centerSide = riser(0.78, centerTop, 19.15, 0.13, 0.07)
  const detailTop = plinth(0.04, 33.25, 0.52, 0.46, 0.98)
  const smallTop = plinth(1.28, 33.95, 0.42, 0.36, 0.7)
  const finalTop = organicTable(0, 40.45, 2.0, 0.58, 0.72)
  plant(-2.65, 40.35, 1.15)
  plant(-2.55, 37.15, 0.85)
  plant(-2.55, 6.15, 0.75)

  // Plain backdrop behind the detail piece.
  // Lights: warm sun from the entrance, ceiling wells, focused product spots.
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0xe4d2bc, 0.55))
  scene.add(new THREE.AmbientLight(0xfff0e2, 0.28))
  const sun = new THREE.DirectionalLight(0xfff0d4, 1.15)
  sun.position.set(-1.6, 6.5, -4)
  sun.target.position.set(0, 0.5, 16)
  scene.add(sun, sun.target)
  if (!mobile) {
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 1
    sun.shadow.camera.far = 55
    sun.shadow.camera.left = -8
    sun.shadow.camera.right = 8
    sun.shadow.camera.top = 8
    sun.shadow.camera.bottom = -8
    sun.shadow.bias = -0.00035
    sun.shadow.radius = 3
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
  spot(0, 2.4, 0, 0.7, 3.58, 12, 0.55)
  spot(2.2, 8.6, 3.6, 1.8, 8.8, 10, 0.38)
  spot(2.2, 12.1, 3.4, 1.7, 12.2, 12, 0.42)
  spot(2.2, 13.7, 3.6, 1.8, 13.8, 8, 0.4)
  spot(0.2, 17.4, 0.1, 0.9, 18.4, 14, 0.36)
  spot(-1.2, 26.4, -3.4, 1.3, 26.75, 8, 0.5)
  const detailSpot = spot(0.04, 32.5, 0.04, 1.15, 33.28, mobile ? 10 : 16, 0.32)
  if (!mobile) {
    detailSpot.castShadow = true
    detailSpot.shadow.mapSize.set(1024, 1024)
    detailSpot.shadow.bias = -0.0004
  }
  spot(0, 39.2, 0, 0.8, 40.45, 11, 0.5)
  for (let z = 2; z < HALL.back; z += 3.2) ceilingWell(0, z)
  const detailFill = new THREE.PointLight(0xffe8cc, 0.4, 5, 2)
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

  const anchors = {
    'entrance-table': { kind: 'stand', pos: [0.05, entranceTop, 3.42], rotY: Math.PI, h: 0.26 },
    'entrance-side': { kind: 'stand', pos: [-0.42, entranceTop, 3.78], rotY: Math.PI * 0.85, h: 0.2 },
    'wall-sun': { kind: 'wall', pos: [3.74, 1.95, 8.75], rotY: -Math.PI / 2, h: 0.78 },
    'wall-bloom': { kind: 'wall', pos: [3.74, 1.18, 9.2], rotY: -Math.PI / 2, h: 0.46 },
    'wall-niche': { kind: 'wall', pos: [3.98, 1.28, 10.25], rotY: -Math.PI / 2, h: 0.34 },
    'wall-bird': { kind: 'wall', pos: [4.02, 1.78, 12.2], rotY: -Math.PI / 2, h: 0.78 },
    'wall-rose': { kind: 'wall', pos: [3.74, 2.15, 13.6], rotY: -Math.PI / 2, h: 0.58 },
    'wall-crow': { kind: 'wall', pos: [3.74, 1.35, 14.2], rotY: -Math.PI / 2, h: 0.5 },
    'center-riser': { kind: 'stand', pos: [-0.05, centerRiser, 18.35], rotY: -Math.PI / 2, h: 0.3 },
    'center-side': { kind: 'stand', pos: [0.78, centerSide, 19.15], rotY: -Math.PI / 2.4, h: 0.26 },
    'mug-shelf': { kind: 'stand', pos: [-4.02, 1.32, 24.35], rotY: Math.PI / 2, h: 0.22 },
    'mug-niche': { kind: 'stand', pos: [-4.0, 1.36, 26.75], rotY: Math.PI / 2, h: 0.18 },
    'mug-shelf-2': { kind: 'stand', pos: [-4.02, 1.32, 29.1], rotY: Math.PI / 2, h: 0.18 },
    'detail-hero': { kind: 'stand', pos: [0.04, detailTop, 33.18], rotY: Math.PI, h: 0.38 },
    'detail-small': { kind: 'stand', pos: [1.28, smallTop, 33.9], rotY: Math.PI * 0.92, h: 0.22 },
    'final-hero': { kind: 'stand', pos: [-0.35, finalTop, 40.35], rotY: Math.PI, h: 0.24 },
    'final-side': { kind: 'stand', pos: [0.85, finalTop, 40.62], rotY: Math.PI, h: 0.22 }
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
  function tryDisc(img) {
    const max = 480
    const scale = Math.min(1, max / Math.max(img.width, img.height))
    const w = Math.max(2, Math.round(img.width * scale))
    const h = Math.max(2, Math.round(img.height * scale))
    const src = document.createElement('canvas')
    src.width = w
    src.height = h
    const g = src.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0, w, h)
    const image = g.getImageData(0, 0, w, h)
    const d = image.data
    const samples = []
    const stepX = Math.max(1, Math.floor(w / 70))
    const stepY = Math.max(1, Math.floor(h / 70))
    const col = (x, y) => {
      const i = (y * w + x) * 4
      return [d[i], d[i + 1], d[i + 2]]
    }
    for (let x = 0; x < w; x += stepX) { samples.push(col(x, 0)); samples.push(col(x, h - 1)) }
    for (let y = 0; y < h; y += stepY) { samples.push(col(0, y)); samples.push(col(w - 1, y)) }
    const tol = 38
    const near = c => {
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i]
        const dr = c[0] - s[0]
        const dg = c[1] - s[1]
        const db = c[2] - s[2]
        if (dr * dr + dg * dg + db * db <= tol * tol) return true
      }
      return false
    }
    const bg = new Uint8Array(w * h)
    const qx = new Int32Array(w * h)
    const qy = new Int32Array(w * h)
    let qe = 0
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return
      const p = y * w + x
      if (bg[p] || !near(col(x, y))) return
      bg[p] = 1
      qx[qe] = x
      qy[qe] = y
      qe += 1
    }
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1) }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y) }
    let qs = 0
    while (qs < qe) {
      const x = qx[qs]
      const y = qy[qs]
      qs += 1
      push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1)
    }
    let minX = w
    let minY = h
    let maxX = 0
    let maxY = 0
    let count = 0
    for (let p = 0; p < w * h; p++) {
      if (bg[p]) continue
      count += 1
      const x = p % w
      const y = (p / w) | 0
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
    if (count < w * h * 0.18) return null
    const bw = maxX - minX
    const bh = maxY - minY
    if (bw < 24 || bh < 24) return null
    const ratio = bw / bh
    if (ratio < 0.82 || ratio > 1.22) return null
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    const rx = bw / 2
    const ry = bh / 2
    let rays = 0
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      const x = Math.round(cx + Math.cos(a) * rx * 0.72)
      const y = Math.round(cy + Math.sin(a) * ry * 0.72)
      if (x >= 0 && y >= 0 && x < w && y < h && !bg[y * w + x]) rays += 1
    }
    if (rays < 20) return null
    const side = Math.max(bw, bh) + 4
    const square = document.createElement('canvas')
    square.width = square.height = side
    const sg = square.getContext('2d')
    sg.drawImage(src, minX, minY, bw, bh, (side - bw) / 2, (side - bh) / 2, bw, bh)
    const tex = new THREE.CanvasTexture(square)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    disposables.push(tex)
    return tex
  }

  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xefe2d2, roughness: 0.86 })
  async function placeOne(placement) {
    const anchor = anchors[placement.slot]
    if (!anchor || !placement.image) return
    let tex = null
    let disc = false
    try {
      if (anchor.kind === 'wall') {
        const img = await loadImage(placement.image)
        tex = tryDisc(img)
        disc = !!tex
      }
      if (!tex) tex = await loadTexture(placement.image)
    } catch { return }
    const [x, y, z] = anchor.pos
    let mesh
    if (disc) {
      mesh = new THREE.Mesh(new THREE.CircleGeometry(anchor.h / 2, 40), new THREE.MeshBasicMaterial({
        map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide
      }))
      mesh.position.set(x, y, z)
      const ring = add(new THREE.Mesh(new THREE.TorusGeometry(anchor.h / 2 + 0.012, 0.012, 6, 32), stoneDark))
      ring.position.set(x, y, z)
      ring.rotation.y = anchor.rotY
      mesh.userData.depthMap = tex
    } else {
      const aspect = tex.image ? tex.image.width / tex.image.height : 1
      const height = anchor.h
      const width = THREE.MathUtils.clamp(height * aspect, height * 0.55, anchor.kind === 'wall' ? height * 0.9 : height * 1.7)
      const photo = new THREE.MeshBasicMaterial({ map: tex })
      mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.02), [edgeMat, edgeMat, edgeMat, edgeMat, photo, photo])
      mesh.position.set(x, y + (anchor.kind === 'wall' ? 0 : height / 2), z)
      const shade = add(new THREE.Mesh(new THREE.PlaneGeometry(width * 1.15, height * 0.28), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })))
      shade.rotation.x = -Math.PI / 2
      shade.position.set(x, y + 0.012, z)
      shade.renderOrder = 1
      fx.push(shade)
      mesh.userData.depthMap = whiteTex
    }
    mesh.rotation.y = anchor.rotY
    mesh.userData.slug = placement.active ? placement.slug : ''
    mesh.userData.slot = placement.slot
    add(mesh, mesh.userData.depthMap)
    products.push({ mesh, base: anchor.rotY, phase: x + z, slot: placement.slot })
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
      const [{ EffectComposer }, { RenderPass }, { BokehPass }] = await Promise.all([
        import('three/addons/postprocessing/EffectComposer.js'),
        import('three/addons/postprocessing/RenderPass.js'),
        import('three/addons/postprocessing/BokehPass.js')
      ])
      composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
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
    camera.position.copy(pushCamera(posCurve.getPoint((i + t) / keyCount)))
    camera.lookAt(lookAtProgress(p))
    camera.fov = fovAt(p)
    camera.updateProjectionMatrix()
    const time = clocks.getElapsedTime()
    for (const item of products) {
      const dist = camera.position.distanceTo(item.mesh.position)
      const near = THREE.MathUtils.smoothstep(dist, 3.4, 1.15)
      item.mesh.rotation.y = item.base + Math.sin(time * 0.7 + item.phase) * 0.045 * near
    }
    if (bokeh) {
      const detail = THREE.MathUtils.smoothstep(p, 0.66, 0.72) * (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.83))
      const hero = anchors['detail-hero'].pos
      bokeh.uniforms.focus.value = camera.position.distanceTo(V(hero[0], hero[1] + 0.15, hero[2]))
      bokeh.uniforms.aperture.value = 0.00012 + detail * 0.085
      bokeh.uniforms.maxblur.value = 0.004 + detail * 0.012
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
