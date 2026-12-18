import * as T from 'three'
let cached: boolean | undefined
export function softwareDevice() {
  if (cached !== undefined) return cached
  const target = document.createElement('canvas')
  const gl = target.getContext('webgl2')
  const ext = gl?.getExtension('WEBGL_debug_renderer_info')
  cached =
    !!ext &&
    /swiftshader|llvmpipe|software rasterizer/i.test(gl!.getParameter(ext!.UNMASKED_RENDERER_WEBGL))
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return cached
}
/** Reverse only cloth and the underside of thin lampshades. Keeping backface
 culling and early depth tests on for the rest avoids shading hidden walls. */
export function twoSidedCloth(g: T.BufferGeometry) {
  const prop = g.getAttribute('_finish')
  const src = g.getIndex()!
  const extra: number[] = []
  for (let i = 0; i < src.count; i += 3) {
    const a = src.getX(i)
    if (prop.getW(a) > 0) extra.push(a, src.getX(i + 2), src.getX(i + 1))
  }
  if (!extra.length) return
  const joined =
    src.array instanceof Uint32Array
      ? new Uint32Array(src.count + extra.length)
      : new Uint16Array(src.count + extra.length)
  joined.set(src.array)
  joined.set(extra, src.count)
  g.setIndex(new T.BufferAttribute(joined, 1))
}

// In Mesa / SwiftShader transforming a large hidden room is often more expensive
// than a dynamic index upload. Group nearby triangles without changing any vertex.
export type RectClip = [number, number, number, number]
type Zone = {
  x: number
  y: number
  z: number
  a: number
  b: number
  c: number
  indices: Uint32Array
  active: boolean
}
type Plane = [number, number, number, number]
export function portalPlanes(projection: T.Matrix4, rect: RectClip) {
  const a = projection.elements
  function p(i: number, n: number, s: number): Plane {
    return [
      a[i] * s + a[3] * n,
      a[i + 4] * s + a[7] * n,
      a[i + 8] * s + a[11] * n,
      a[i + 12] * s + a[15] * n,
    ]
  }
  return [p(0, -rect[0], 1), p(0, rect[2], -1), p(1, -rect[1], 1), p(1, rect[3], -1)]
}
export class Parts {
  zones: Zone[] = []
  dirty = true
  constructor(public geo: T.BufferGeometry) {
    const pos = geo.getAttribute('position')
    const index = geo.getIndex()!
    const map = new Map<number, number[]>()
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i),
        b = index.getX(i + 1),
        c = index.getX(i + 2)
      const x = pos.getX(a) + pos.getX(b) + pos.getX(c),
        y = pos.getY(a) + pos.getY(b) + pos.getY(c),
        z = pos.getZ(a) + pos.getZ(b) + pos.getZ(c)
      const key = Math.floor(x / 2.13) * 16384 + Math.floor(y / 2.13) * 128 + Math.floor(z / 2.13)
      let v = map.get(key)
      if (!v) {
        v = []
        map.set(key, v)
      }
      v.push(a, b, c)
    }
    for (const ids of map.values()) {
      let x0 = 1e5,
        y0 = 1e5,
        z0 = 1e5,
        x1 = -1e5,
        y1 = -1e5,
        z1 = -1e5
      for (const id of ids) {
        const x = pos.getX(id),
          y = pos.getY(id),
          z = pos.getZ(id)
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
        z0 = Math.min(z0, z)
        z1 = Math.max(z1, z)
      }
      this.zones.push({
        x: (x0 + x1) / 2,
        y: (y0 + y1) / 2,
        z: (z0 + z1) / 2,
        a: (x1 - x0) / 2 + 0.06,
        b: (y1 - y0) / 2 + 0.06,
        c: (z1 - z0) / 2 + 0.06,
        indices: Uint32Array.from(ids),
        active: true,
      })
    }
    index.setUsage(T.DynamicDrawUsage)
  }
  update(planes: Plane[]) {
    for (const z of this.zones) {
      let inView = true
      for (const p of planes) {
        if (
          z.x * p[0] +
            z.y * p[1] +
            z.z * p[2] +
            p[3] +
            z.a * Math.abs(p[0]) +
            z.b * Math.abs(p[1]) +
            z.c * Math.abs(p[2]) <
          0
        ) {
          inView = false
          break
        }
      }
      if (z.active !== inView) {
        this.dirty = true
        z.active = inView
      }
    }
    if (this.dirty) {
      const index = this.geo.getIndex()!
      let j = 0
      for (const z of this.zones) {
        if (z.active) {
          index.array.set(z.indices, j)
          j += z.indices.length
        }
      }
      this.geo.setDrawRange(0, j)
      index.clearUpdateRanges()
      index.addUpdateRange(0, j)
      index.needsUpdate = true
      this.dirty = false
    }
    return this.geo.drawRange.count > 0
  }
}
