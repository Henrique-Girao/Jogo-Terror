import RAPIER from '@dimforge/rapier3d-compat'
import {
  grade,
  locate,
  relative,
  type Vec,
  type House,
  type Move,
  type Bounds,
  type Focus,
} from '../world/plan'
let ready: Promise<void> | undefined
export const startPhysics = () => (ready ??= RAPIER.init())
export type Motion = Record<string, number>
export function actual(b: Bounds, parts: Map<string, Move>, state: Motion): Bounds {
  const p = b.part ? parts.get(b.part) : undefined
  const t = p ? state[p.id] : 0
  if (!t || !p) return b
  return { ...b, at: relative(b.at, p, t), yaw: b.yaw + (p.rotate?.[1] ?? 0) * t }
}
const rot = (angle: number) => ({ x: 0, y: Math.sin(angle / 2), z: 0, w: Math.cos(angle / 2) })
export const eyeHeight = 1.609
export const dist = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
export const direction = (a: number, b: number): Vec => [
  -Math.sin(a) * Math.cos(b),
  Math.sin(b),
  -Math.cos(a) * Math.cos(b),
]
export function aim(from: Vec, to: Vec) {
  const dx = to[0] - from[0],
    dy = to[1] - from[1],
    dz = to[2] - from[2]
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }
}
/** Ray distance in the local frame of a rotated interactable. */
export function ray(from: Vec, dir: Vec, b: Bounds, expand = 0) {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    xx = from[0] - b.at[0],
    zz = from[2] - b.at[2]
  const f = [xx * c - zz * s, from[1] - b.at[1], zz * c + xx * s]
  const d = [dir[0] * c - dir[2] * s, dir[1], dir[2] * c + dir[0] * s]
  let tmin = 0,
    tmax = 1e4
  for (let i = 0; i < 3; i++) {
    const side = b.size[i] / 2 + expand
    if (Math.abs(d[i]) < 1e-6) {
      if (Math.abs(f[i]) > side) return Infinity
      continue
    }
    const a = (-side - f[i]) / d[i],
      b1 = (side - f[i]) / d[i]
    tmin = Math.max(tmin, Math.min(a, b1))
    tmax = Math.min(tmax, Math.max(a, b1))
    if (tmax < tmin) return Infinity
  }
  return tmin
}
export function inside(at: Vec, b: Bounds, radius = 0.23) {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    x = at[0] - b.at[0],
    z = at[2] - b.at[2]
  if (at[1] + 1.55 < b.at[1] - b.size[1] / 2 || at[1] + 0.095 > b.at[1] + b.size[1] / 2) return false
  return (
    Math.hypot(
      Math.max(0, Math.abs(x * c - z * s) - b.size[0] / 2),
      Math.max(0, Math.abs(z * c + x * s) - b.size[2] / 2),
    ) < radius
  )
}
export function viewpoint(at: Vec, height = eyeHeight): Vec {
  return [at[0], at[1] + height, at[2]]
}
export class Walk {
  private world = new RAPIER.World({ x: 0, y: 0, z: 0 })
  private body = this.world.createCollider(RAPIER.ColliderDesc.capsule(0.555, 0.207))
  private control = this.world.createCharacterController(0.013)
  private obstacles: { box: Bounds; collider: RAPIER.Collider; t: number; ghost: boolean }[] = []
  readonly parts = new Map<string, Move>()
  readonly barriers: Bounds[]
  constructor(public house: House) {
    this.barriers = house.blocks.filter(
      (b) => (b.size[1] >= 1.79 && Math.min(b.size[0], b.size[2]) < 0.25) || !!b.part,
    )
    for (const p of house.parts) this.parts.set(p.id, p)
    for (const box of house.blocks) {
      const [a, b, c] = box.size
      const desc = RAPIER.ColliderDesc.cuboid(a / 2, b / 2, c / 2)
        .setTranslation(...box.at)
        .setRotation(rot(box.yaw))
      const collider = this.world.createCollider(desc)
      if (box.part) this.obstacles.push({ box, collider, t: 0, ghost: false })
    }
    this.world.step()
    this.control.setSlideEnabled(true)
  }
  free() {
    this.world.free()
  }
  room(at: Vec) {
    return locate(this.house.rooms, at)
  }
  sync(motion: Motion, at: Vec) {
    let changed = false
    for (const o of this.obstacles) {
      const t = motion[o.box.part!] || 0
      if (o.t === t && !o.ghost) continue
      const b = actual(o.box, this.parts, motion)
      // During the swing a leaf may pass through the player. Never trap them
      // inside a collider on the first frame after the door finishes moving.
      const ghost = inside(at, b, 0.227)
      o.collider.setEnabled(!ghost)
      o.ghost = ghost
      o.collider.setTranslation({ x: b.at[0], y: b.at[1], z: b.at[2] })
      o.collider.setRotation(rot(b.yaw))
      o.t = t
      changed = true
    }
    if (changed) this.world.step()
  }
  move(at: Vec, x: number, z: number): Vec {
    const n = Math.max(1, Math.ceil(Math.hypot(x, z) / 0.083))
    let [u, y, v] = at
    for (let i = 0; i < n; i++) {
      this.body.setTranslation({ x: u, y: y + 0.833, z: v })
      this.control.computeColliderMovement(this.body, { x: x / n, y: 0, z: z / n })
      const step = this.control.computedMovement()
      const h = grade(u + step.x, y, v + step.z)
      if (Math.abs(h - y) > 0.21) break
      u += step.x
      v += step.z
      y = h
    }
    return [u, y, v]
  }
  visible(eye: Vec, d: Vec, max: number, motion: Motion, ignore?: string) {
    for (const obstacle of this.barriers) {
      if (ignore && obstacle.part === ignore) continue
      const hit = ray(eye, d, actual(obstacle, this.parts, motion))
      if (hit > 0.004 && hit < max - 0.061) return false
    }
    return true
  }
  select(eye: Vec, d: Vec, motion: Motion, enabled: (obj: Focus) => boolean, priority = '') {
    let nearest: Focus | undefined,
      best = Infinity
    for (const o of this.house.focus) {
      if (dist(o.at, eye) > o.radius + 2.4 || !enabled(o)) continue
      const bounds = actual(o, this.parts, motion)
      const target = o.id === priority
      const hit = ray(eye, d, bounds, target ? 0.127 : 0.029)
      if (hit > o.radius) continue
      const inner = ray(eye, d, bounds)
      const score = hit + (inner === Infinity ? 0.143 : 0) - (target ? 0.253 : 0)
      if (score >= best || !this.visible(eye, d, hit, motion, o.part)) continue
      nearest = o
      best = score
    }
    return nearest
  }
}
