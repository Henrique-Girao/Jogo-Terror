import * as T from 'three'
import { Parts, softwareDevice, portalPlanes } from './quality'
import { locate, levels, type Rect, type Room } from '../world/plan'
type WindowRect = [number, number, number, number]
interface Portal {
  a: Room
  b: Room
  corners: T.Vector3[]
  door?: string
}
function opening(
  a: Room,
  b: Room,
  x: number,
  z: number,
  level: number,
  dx: number,
  dz: number,
  door?: string,
  stair = false,
): Portal {
  const bottom = levels[level] - (stair ? 0.31 : 0.08),
    top = levels[level] + (stair ? 1.23 : 2.51)
  const corners = []
  for (const u of [-1, 1])
    for (const v of [-1, 1])
      for (const y of [bottom, top]) corners.push(new T.Vector3(x + dx * u, y, z + dz * v))
  return { a, b, corners, door }
}
const openings: Portal[] = [
  opening('hall', 'living', -2.2, 4.38, 1, 0.17, 1.12),
  opening('hall', 'kitchen', -2.2, -2.971, 1, 0.17, 0.986),
  opening('living', 'kitchen', -6.272, 0.3, 1, 0.827, 0.17),
  opening('hall', 'study', 2.2, 5.046, 1, 0.17, 0.734, 'officeDoor'),
  opening('hall', 'dining', 2.2, -3.566, 1, 0.17, 1.139),
  opening('landing', 'master', -2.2, 4.988, 2, 0.17, 0.726, 'bedDoor'),
  opening('landing', 'guest', 2.2, 4.988, 2, 0.17, 0.726, 'guestDoor'),
  opening('landing', 'spare', 2.2, -2.517, 2, 0.17, 0.726, 'spareDoor'),
  opening('landing', 'bath', -2.2, -2.517, 2, 0.17, 0.726, 'bathDoor'),
  opening('cellar', 'darkroom', -2.2, -2.512, 0, 0.17, 0.726, 'labDoor'),
  opening('cellar', 'laundry', -2.2, 3.876, 0, 0.17, 1.288),
  opening('cellar', 'boiler', 3, -2.235, 0, 0.17, 1.29),
  opening('cellar', 'shop', 3, 4.427, 0, 0.17, 1.44),
  opening('hall', 'cellar', 1.32, 1.4, 1, 0.93, 2.56, undefined, true),
  opening('hall', 'landing', 1.32, 1.4, 2, 0.93, 2.56, undefined, true),
  opening('landing', 'attic', -1.32, 1.4, 3, 0.93, 2.56, undefined, true),
]
/** Conservative screen-space bounds. Intersect each subsequent portal with its parent. */
export class Visibility {
  private projection = new T.Matrix4()
  private p = new T.Vector4()
  private visible = new Set<string>()
  private tiles = new Map<T.Mesh, Parts>()
  private optimized = softwareDevice()
  constructor(private rects: Rect[]) {}
  private clip(points: T.Vector3[], parent: WindowRect) {
    const { p } = this
    let l = Infinity,
      b = Infinity,
      r = -Infinity,
      t = -Infinity,
      front = 0
    for (const v of points) {
      p.set(v.x, v.y, v.z, 1).applyMatrix4(this.projection)
      if (p.w < 0.001) continue
      front++
      l = Math.min(l, p.x / p.w)
      r = Math.max(r, p.x / p.w)
      b = Math.min(b, p.y / p.w)
      t = Math.max(t, p.y / p.w)
    }
    if (!front) return
    if (front < points.length) {
      // A near-plane intersection needs clipping against w. Reject only on
      // planes which put all of the portal corners outside.
      let left = true,
        right = true,
        under = true,
        above = true
      for (const v of points) {
        p.set(v.x, v.y, v.z, 1).applyMatrix4(this.projection)
        left &&= p.x < parent[0] * p.w
        right &&= p.x > parent[2] * p.w
        under &&= p.y < parent[1] * p.w
        above &&= p.y > parent[3] * p.w
      }
      if (left || right || under || above) return
      return parent
    }
    if (r < parent[0] || l > parent[2] || t < parent[1] || b > parent[3]) return
    return [
      Math.max(parent[0], l),
      Math.max(parent[1], b),
      Math.min(parent[2], r),
      Math.min(parent[3], t),
    ] as WindowRect
  }
  update(cam: T.Camera, objects: T.Mesh[], amount: Record<string, number>) {
    cam.updateMatrixWorld()
    this.projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    const { x, y, z } = cam.position
    let room = locate(this.rects, [x, y - 1.609, z])
    if (room === 'pantry') room = 'kitchen'
    if (room === 'wc') room = 'dining'
    this.visible.clear()
    const bounds = new Map<Room, WindowRect>()
    const visit = (r: Room, rect: WindowRect, path: Set<Room>) => {
      this.visible.add(r)
      const last = bounds.get(r)
      bounds.set(
        r,
        last
          ? [
              Math.min(rect[0], last[0]),
              Math.min(rect[1], last[1]),
              Math.max(rect[2], last[2]),
              Math.max(rect[3], last[3]),
            ]
          : rect,
      )
      if (r === 'kitchen') this.visible.add('pantry')
      if (r === 'dining') this.visible.add('wc')
      for (const o of openings) {
        if (o.a !== r && o.b !== r) continue
        const other = o.a === r ? o.b : o.a
        if (path.has(other)) continue
        if (other === 'attic' && y < 2.7) continue
        if (other === 'shop' && y > 0.4 && r === 'cellar') continue
        if (o.door) {
          this.visible.add(o.door)
          if (!amount[o.door]) continue
        }
        const c = this.clip(o.corners, rect)
        if (!c) continue
        // The cellar mesh also contains the newel on the ground floor.
        // From the front of the stairs the risers hide the rooms below it.
        if (other === 'cellar' && z > 3.85 && y > 1.04) {
          this.visible.add('cellar')
          bounds.set('cellar', c)
          continue
        }
        path.add(other)
        visit(other, c, path)
        path.delete(other)
      }
    }
    const full: WindowRect = [-1.04, -1.04, 1.04, 1.04]
    visit(room, full, new Set([room]))
    // Some upper guards and wall decorations belong to the lower storey's mesh.
    if (this.visible.has('attic')) this.visible.add('landing')
    if (this.visible.has('landing')) this.visible.add('hall')
    if (Math.abs(x) < 2.15 && z > -1.12 && z < 3.95) {
      if (y < 1.65 && x > 0.48) {
        this.visible.add('cellar')
        this.visible.add('hall')
      }
      if (y > 1.62 && y < 4.9 && x > 0.48) {
        this.visible.add('hall')
        this.visible.add('landing')
      }
      if (y > 4.68 && x < -0.48) {
        this.visible.add('landing')
        this.visible.add('attic')
      }
    }
    const planes = new Map<Room, ReturnType<typeof portalPlanes>>()
    for (const o of objects) {
      const id = o.userData.room
      o.visible = this.visible.has(id) || this.visible.has(o.userData.part)
      if (
        o.visible &&
        this.optimized &&
        !o.userData.part &&
        o.geometry.index &&
        o.geometry.index.count > 2000
      ) {
        if (!this.tiles.has(o)) this.tiles.set(o, new Parts(o.geometry))
        // Stair rails are intentionally assigned to the adjacent landing.
        if (!planes.has(id))
          planes.set(
            id,
            portalPlanes(
              this.projection,
              id === 'hall' || id === 'landing' || id === 'attic' ? full : bounds.get(id) || full,
            ),
          )
        o.visible = this.tiles.get(o)!.update(planes.get(id)!)
      }
    }
  }
}
