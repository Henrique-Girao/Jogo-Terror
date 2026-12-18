import type { PerspectiveCamera } from 'three'
import type { View } from './view'

/** On CPU-backed WebGL choose a pixel budget, independent of device DPI.
 * The simulation stays live when we reuse an unchanged frame. */
export class SoftwareSampling {
  private previous = new Float64Array(8)
  private resolution = 0
  private idle = 0
  private until = 0
  private movingPixels = 101000
  private sum = 0
  private samples = 0
  private motion = false
  reset() {
    this.resolution = 0
    this.idle = 0
    this.until = 0
    this.motion = false
    this.previous.fill(NaN)
  }
  sample(time: number) {
    if (this.motion && time > 0.008 && time < 0.35) {
      this.samples++
      this.sum += time
      if (this.samples >= 20) {
        if (this.sum / this.samples < 0.049)
          this.movingPixels = Math.min(235000, this.movingPixels + 17280)
        else if (this.sum / this.samples > 0.108)
          this.movingPixels = Math.max(73800, this.movingPixels - 14280)
        this.sum = this.samples = 0
      }
    }
  }
  private changed(c: PerspectiveCamera) {
    const { position: p, rotation: r } = c
    const state = [p.x, p.y, p.z, r.x, r.y, r.z, c.fov, c.aspect]
    const changed = state.some((v, i) => !(Math.abs(v - this.previous[i]) < 0.00012))
    this.previous.set(state)
    return changed
  }
  ready(v: View, dt: number, transition: boolean, figure: boolean, signal: number) {
    const moving = this.changed(v.camera)
    this.motion = moving
    this.idle = moving || transition ? 0 : this.idle + dt
    const rest = this.idle > 0.39 && !figure && !signal
    const pixels = rest
      ? 727000
      : figure && !moving
        ? 258000
        : signal && !moving
          ? signal === 2
            ? 392000
            : 182000
          : this.movingPixels
    const w = innerWidth,
      h = innerHeight
    const effective = Math.min(window.devicePixelRatio || 1, 1.5, 1900 / Math.max(w, h))
    const target = Math.min(1, Math.sqrt(pixels / (w * h)) / effective)
    if (this.resolution !== target) {
      v.resize(target)
      this.resolution = target
      this.until = 0
    }
    this.until -= dt
    if (rest && this.until > 0) return false
    this.until = rest ? 0.66 : 0
    return true
  }
}
