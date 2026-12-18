import * as T from 'three'
import { Torch } from './torch'
import { View } from './view'
import { SoftwareSampling } from './sampling'
import { softwareDevice } from './quality'
import { Visitor } from './visitor'
import { Walk, actual, viewpoint, direction, dist, aim, type Motion } from '../simulation/walk'
import {
  chores,
  has,
  householdTime,
  displacedPortrait,
  between,
  normal,
  weatherBroadcast,
  since,
  shown,
  targetId,
  usable,
  type State,
} from '../simulation/progress'
import type { Settings } from '../simulation/save'
import type { Soundtrack } from '../simulation/audio'
import type { Controller } from '../ui/input'
import type { Hud } from '../ui/hud'
import { type Vec, type Room, type Focus } from '../world/plan'

type Frame = { eye: Vec; yaw: number; pitch: number; roll?: number; fov?: number }
const { lerp, clamp } = T.MathUtils
const approach = (v: number, t: number, rate: number, dt: number) => lerp(v, t, 1 - Math.exp(-rate * dt))
export const arrival: Vec = [-0.568, 0, 3.71]
const talkingPoint: Focus = {
  id: 'visitor',
  kind: 'story',
  room: 'hall',
  at: [arrival[0], 1.17, arrival[2]],
  size: [0.66, 2.18, 0.4],
  radius: 5.87,
  yaw: 0,
}
export const guestReady = (s: State) => s.stage === 'encounter' || s.stage === 'declare'
const clockRate = Math.PI / 30

export class HouseRuntime {
  walk!: Walk
  visitor: Visitor
  moving: Motion = {}
  camera?: Frame
  mode: 'free' | 'talk' | 'hidden' | 'fade' | 'fall' = 'free'
  actor?: { at: Vec; yaw: number; gait: number; light: number; tilt: number; turn?: number }
  get eye() {
    return viewpoint(this.state.pose.at, this.height + this.headBob)
  }
  room: Room = 'hall'
  target?: Focus
  height = 1.609
  headBob = 0
  lamp = 0
  climbing = false
  socket = 0
  storm = 0
  dark = 0
  blue = 0
  red = 0
  edge = 0
  shake = 0
  time = 0
  headSway = 0
  private pos = new T.Vector3()
  private stride = 0
  private speed = 0
  private oldYaw = 0
  private stepCounter = 0.17
  private torch = new Torch()
  private lastRaised = false
  private flash = 0
  private energy = 1
  private waking = 1
  private auto = 1
  private frameCount = 0
  private sample = 0
  private sampler?: SoftwareSampling
  private animate = 0
  private focusId = ''
  private fov = 67
  private previousFov = 0
  constructor(
    public v: View,
    private state: State,
    private cfg: Settings,
  ) {
    this.visitor = new Visitor(v.scene)
    if (softwareDevice()) {
      this.sampler = new SoftwareSampling()
      this.auto = 0.47
    }
  }
  async load() {
    await Promise.all([this.v.load(), this.visitor.load()])
    this.v.house.focus.push(talkingPoint)
    const lamp = this.v.house.focus.find((f) => f.id === 'highLamp')!.at
    this.v.mat.uniforms.uBulb.value.set(lamp[0], lamp[1] - 0.044, lamp[2], 0)
    this.walk = new Walk(this.v.house)
    this.resize()
  }
  resize() {
    const res = this.cfg.resolution / 100 || this.auto
    this.v.resize(res)
    this.sampler?.reset()
  }
  adapt(dt: number) {
    if (this.cfg.resolution || dt <= 0) return
    if (this.sampler) {
      this.sampler.sample(dt)
      return
    }
    this.frameCount++
    this.sample += dt
    if (this.frameCount >= 50 || (this.frameCount > 5 && this.sample > 1.61)) {
      const avg = this.sample / this.frameCount
      const old = this.auto
      if (avg > 0.043) this.auto = Math.max(0.48, old - 0.135)
      else if (avg < 0.019) this.auto = Math.min(1, old + 0.05)
      if (old !== this.auto) this.resize()
      this.sample = this.frameCount = 0
    }
  }
  reset(s: State) {
    this.state = s
    this.moving = {}
    this.mode = 'free'
    this.actor = undefined
    this.camera = undefined
    this.visitor.hide()
    this.climbing = false
    this.socket = this.lamp = this.dark = this.blue = this.red = this.shake = this.storm = this.edge = 0
    this.sampler?.reset()
    this.time = s.elapsed
    this.flash = Number(s.flash)
    this.lastRaised = false
    this.target = undefined
    this.height = 1.609
    this.headBob = this.headSway = this.stride = this.speed = 0
    this.oldYaw = s.pose.yaw
    this.room = this.walk.room(s.pose.at)
    this.fov = this.cfg.fov
    this.furnish(1, true)
    this.light(1, true)
    this.updateCamera(0.5, true)
  }
  setPose(at: Vec, face: Vec) {
    const p = this.state.pose
    p.at = [...at]
    Object.assign(p, aim(viewpoint(at), face))
    this.oldYaw = p.yaw
    this.height = 1.609
    this.headSway = this.headBob = 0
    this.speed = 0
    this.room = this.walk.room(at)
    this.walk.sync(this.moving, at)
  }
  private isUsable = (f: Focus) => {
    const s = this.state
    if (f.id === 'visitor') return guestReady(s) && this.room === 'hall' && Math.abs(s.pose.at[1]) < 0.29
    if (f.id === 'highLamp' && s.stage === 'height' && s.pose.at[1] < 2.66) return false
    return usable(s, f, f.part ? this.walk.parts.get(f.part)?.type : undefined)
  }
  select() {
    const { pose } = this.state
    this.focusId = targetId(this.state)
    this.target = this.walk.select(
      this.eye,
      direction(pose.yaw, pose.pitch),
      this.moving,
      this.isUsable,
      this.focusId,
    )
    return this.target
  }
  /** Evaluate a sighting from the player's eye, including moving obstacles.
   * Use the current pose, since the render camera is updated after the script. */
  sees(point: Vec, margin = 0.91) {
    const eye = this.eye
    const l = dist(point, eye)
    if (l < 0.02) return false
    const { yaw, pitch } = this.state.pose
    const d: Vec = [(point[0] - eye[0]) / l, (point[1] - eye[1]) / l, (point[2] - eye[2]) / l]
    const forward = -d[0] * Math.sin(yaw) - d[2] * Math.cos(yaw)
    const depth = forward * Math.cos(pitch) + d[1] * Math.sin(pitch)
    const y = d[1] * Math.cos(pitch) - forward * Math.sin(pitch)
    const x = d[0] * Math.cos(yaw) - d[2] * Math.sin(yaw)
    const c = this.v.camera
    const half = margin * depth * Math.tan((c.fov * Math.PI) / 360)
    return (
      Math.abs(y) < half && Math.abs(x) < half * c.aspect && this.walk.visible(eye, d, l, this.moving)
    )
  }
  hint(hud: Hud) {
    hud.pin()
    if (!this.cfg.hints || this.target || !this.focusId || this.mode !== 'free') return
    const s = this.state
    const focus = this.v.house.focus.find((f) => f.id === this.focusId)
    if (!focus || !this.isUsable(focus)) return
    const eye = this.eye
    const at = actual(focus, this.walk.parts, this.moving).at
    if (focus.room !== this.room && focus.room !== 'pantry' && focus.id !== 'highLamp') return
    const gap = dist(eye, at)
    if (gap > 5.31 || (s.areaTime < 4 && gap > 3.4)) return
    const { yaw, pitch } = aim(eye, at)
    if (
      !this.walk.visible(eye, direction(yaw, pitch), Math.max(0.01, gap - 0.16), this.moving, focus.part)
    )
      return
    const { x, y, z } = this.pos.fromArray(at).project(this.v.camera)
    if (Math.abs(x) < 0.97 && Math.abs(y) < 0.89 && z < 1 && z > 0) hud.pin((x + 1) * 50, (1 - y) * 50)
  }
  move(c: Controller, sound: Soundtrack, dt: number, allow: boolean) {
    const input = c.axis(dt),
      p = this.state.pose
    if (allow) {
      p.yaw += input.a
      p.pitch = clamp(p.pitch + input.b, -1.55, 1.51)
    }
    const magnitude = allow ? Math.hypot(input.x, input.z) : 0
    const amount = Math.min(1, magnitude)
    const low = allow && input.low
    const speed = (low ? 1.16 : input.quick ? 3.67 : 2.17) * amount
    const forward = -input.z / Math.max(magnitude, 1),
      side = input.x / Math.max(magnitude, 1)
    const a = p.yaw
    const before = p.at
    if (magnitude > 0.05) {
      const step = speed * dt
      p.at = this.walk.move(
        before,
        (Math.cos(a) * side + Math.sin(a) * forward) * step,
        (Math.cos(a) * forward - Math.sin(a) * side) * step,
      )
    }
    const delta = dist(p.at, before)
    this.room = this.walk.room(p.at)
    this.speed = approach(this.speed, Math.min(delta / dt, 4.5), 13, dt)
    const onSteps = Math.abs(before[1] - p.at[1]) > 0.0001
    this.stepCounter += delta
    const stride = onSteps ? 0.477 : low ? 0.56 : input.quick ? 0.91 : 0.795
    if (this.stepCounter > stride) {
      this.stepCounter = 0
      sound.foot(this.room, low ? 0.44 : input.quick ? 1.24 : 0.92, onSteps)
    }
    this.stride += (delta * Math.PI) / stride
    const motion = this.cfg.motion ? Math.min(this.speed * 0.45, 1) : 0
    this.headBob = -Math.cos(this.stride * 2) * 0.017 * motion
    this.headSway = approach(
      this.headSway,
      Math.sin(this.stride) * motion * 0.006 +
        clamp((p.yaw - this.oldYaw) * -0.045, -0.009, 0.009) * motion,
      13,
      dt,
    )
    this.oldYaw = p.yaw
    this.height = approach(this.height, low ? 1.097 : 1.609, 13, dt)
  }
  furnish(dt: number, init = false) {
    const s = this.state,
      time = householdTime(s)
    for (const [id, { object, def }] of this.v.moving) {
      if (def.type === 'clock') {
        // This clock faces +X on the west wall. The hands turn in its YZ plane.
        object.rotation.x =
          id === 'clockHour'
            ? (-(time.h + time.m / 60) * Math.PI) / 6
            : id === 'clockMin'
              ? -time.m * clockRate
              : between(s, 'stopped', 'quiet')
                ? 0.095
                : Math.sin(this.time * Math.PI) * 0.15
        continue
      }
      const show = def.type === 'show'
      const goal = show
        ? Number(id === 'fire' ? this.lamp > 0.2 : id === 'placedStool' ? this.climbing : shown(s, id))
        : id.startsWith('sw')
          ? Number(s.off.includes(def.room))
          : s.motion[id] || 0
      let t = this.moving[id] ?? 0
      if (t === goal && !init && this.moving[id] !== undefined) continue
      const max = dt * (def.type === 'slide' ? 2.82 : def.type === 'hinge' ? 2.07 : 3.1)
      t = init || show || Math.abs(t - goal) <= max ? goal : t + Math.sign(goal - t) * max
      this.animate = 0.23
      this.moving[id] = t
      this.v.set(id, t)
    }
    this.walk.sync(this.moving, s.pose.at)
  }
  private light(dt: number, init = false) {
    const u = this.v.mat.uniforms,
      s = this.state,
      t = this.time
    const danger = between(s, 'danger', 'attic'),
      out = s.stage === 'blackout',
      blue = between(s, 'blackout', 'quiet')
    const power = out
      ? 0.001
      : danger
        ? 0.083
        : blue
          ? 0.535
          : s.stage === 'signal'
            ? 0.464
            : s.stage === 'portrait'
              ? 0.39
              : between(s, 'stopped', 'signal')
                ? 0.73
                : 1
    const daylight =
      s.stage === 'home'
        ? 1 - 0.089 * chores.filter((k) => has(s, k)).length
        : s.stage === 'cook'
          ? 0.274
          : s.stage === 'meal'
            ? 0.158
            : 0
    this.waking = init ? daylight : approach(this.waking, daylight, 1.45, dt)
    this.energy = init ? power : approach(this.energy, power, out ? 16 : 2.3, dt)
    this.flash = approach(this.flash, s.flash && this.mode === 'free' ? 1 : 0, 17, dt)
    u.uBulb.value.w = this.socket
    u.uDay.value = this.waking
    u.uStorm.value = this.storm * (this.cfg.safe ? 0.32 : 1)
    u.uPower.value = this.energy * (1 - this.dark) * (this.shake && this.cfg.safe ? 0.93 : 1)
    u.uBright.value = this.cfg.bright * 0.01
    u.uBlue.value =
      this.mode === 'talk'
        ? 0.63
        : blue
          ? 0.31 + this.blue * 0.42
          : between(s, 'stopped', 'blackout')
            ? 0.127
            : 0
    u.uDarkroom.value = this.red
    u.uFlash.value = this.flash + (danger && this.mode === 'free' ? 0.116 : 0)
    u.uMist.value = normal(s) ? 0 : blue ? 0.56 : 0.23
    u.uInFrame.value = this.v.mat.prints[displacedPortrait(s) ? 'visitor' : 'family']
    u.uRainTime.value = this.cfg.motion ? t : 0
    u.uSignal.value = s.stage === 'signal' ? 1 : weatherBroadcast(s) ? 2 : 0
    if (
      u.uSignal.value === 2 &&
      (this.room === 'living' || this.room === 'hall' || this.room === 'kitchen')
    ) {
      const { h, m } = householdTime(s)
      this.v.mat.tv.update(t, h, m, since(s, 'quiet'))
    }
    for (const [room, m] of this.v.mat.rooms) {
      let factor = 1
      if (blue && this.mode !== 'talk') {
        if (room === 'hall' || room === 'landing') factor = 0.82
        if (room === 'guest' && danger) factor = 0.017
        if (room === 'darkroom' && s.stage === 'expose') factor = 0.67
      }
      const level = (key: string, last: number) => {
        const target = factor * (s.off.includes(key) ? 0.014 : 1)
        if (Math.abs(target - last) > 0.03) this.animate = 0.22
        return init ? target : approach(last, target, 19, dt)
      }
      m.uniforms.uRoom.value = level(room, m.uniforms.uRoom.value)
      const ids = this.v.mat.switches.get(room)!
      const lamps = m.uniforms.uLamps.value as T.Vector2
      lamps.set(
        ids[0] ? level(ids[0], lamps.x) : m.uniforms.uRoom.value,
        ids[1] ? level(ids[1], lamps.y) : m.uniforms.uRoom.value,
      )
    }
  }
  updateCamera(dt: number, instant = false) {
    const { pose } = this.state
    const cam = this.camera
    const yaw = cam?.yaw ?? pose.yaw
    const pitch = cam?.pitch ?? pose.pitch
    const shake = this.cfg.motion ? this.shake : 0
    this.v.pose(
      cam?.eye ?? this.eye,
      yaw + Math.sin(this.time * 37) * shake * 0.017,
      pitch + Math.sin(this.time * 42) * shake * 0.012,
      (cam?.roll ?? this.headSway) + shake * 0.023,
    )
    const desired = cam?.fov ?? this.cfg.fov
    this.fov = instant ? desired : approach(this.fov, desired, 3, dt)
    const target = this.fov + (this.camera ? 0 : Math.max(0, 1 - innerWidth / innerHeight) * 22)
    if (Math.abs(this.previousFov - target) > 0.02) {
      this.previousFov = target
      this.v.camera.fov = target
      this.v.camera.updateProjectionMatrix()
    }
  }
  render(dt: number, voice: number, viewfinder = false) {
    const s = this.state
    this.time += dt
    const actor = this.actor
    if (actor) {
      this.visitor.place(actor.at, actor.yaw)
      this.visitor.update(dt, voice, actor.gait, actor.light, actor.tilt, actor.turn)
    } else if (guestReady(s) && this.mode === 'free') {
      const yaw = Math.atan2(s.pose.at[0] - arrival[0], s.pose.at[2] - arrival[2])
      this.visitor.place(arrival, yaw)
      this.visitor.update(dt, 0, 0, 0.435, 0.07)
    } else this.visitor.hide()
    this.light(dt)
    this.updateCamera(dt)
    this.animate = Math.max(0, this.animate - dt)
    const raised = this.cfg.showTorch && !viewfinder && this.mode === 'free' && this.flash > 0.035
    if (raised !== this.lastRaised) {
      this.animate = 0.3
      this.lastRaised = raised
    }
    if (this.sampler && !this.cfg.resolution) {
      const transition =
        this.animate > 0 ||
        this.dark > 0.003 ||
        this.storm > 0.01 ||
        this.mode === 'fall' ||
        this.mode === 'fade' ||
        Math.abs(this.flash - Number(s.flash && this.mode === 'free')) > 0.03 ||
        s.stage === 'danger'
      const signal = this.room === 'living' ? this.v.mat.uniforms.uSignal.value : 0
      if (!this.sampler.ready(this.v, dt, transition, this.visitor.root.visible, signal)) return
    }
    this.v.draw(this.time)
    if (raised) {
      const mat = this.v.mat,
        u = mat.uniforms,
        here = mat.rooms.get(this.room)
      const power = u.uPower.value * (here?.uniforms.uRoom.value ?? 1)
      const motion = this.cfg.motion ? Math.min(0.96, this.speed * 0.38) : 0
      const dx = Math.sin(this.stride) * motion * 0.46 - 34 * this.headSway
      const dy = Math.sin(2 * this.stride) * motion * 0.38
      this.torch.draw(
        this.v.renderer,
        this.v.camera.aspect,
        this.cfg.motion ? this.flash : 1,
        power,
        u.uDay.value,
        this.room === 'darkroom' ? this.red : 0,
        u.uBright.value,
        dx,
        dy,
        this.headSway * 3,
      )
    }
  }
}
