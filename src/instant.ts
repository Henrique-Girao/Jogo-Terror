import * as T from 'three'
import type { Game } from './game'
import { inspectPhoto } from './ui/album'
import { el, icon, pad } from './ui/icon'
import { has, householdTime, type Snapshot } from './simulation/progress'
import type { Vec } from './world/plan'

function crop() {
  const h = Math.min(innerHeight * 0.716, innerWidth * 0.654)
  const w = (h * 4) / 3
  return { w, h, x: (innerWidth - w) * 0.5, y: (innerHeight - h) * 0.5 }
}

export class InstantCamera {
  private overlay = document.createElement('div')
  private indicator!: HTMLElement
  private instructions!: HTMLElement
  private counter!: HTMLElement
  private lastLabel = ''
  private target = new T.WebGLRenderTarget(848, 636)
  private point = new T.Vector3()
  private ray = new T.Vector3()
  active = false
  constructor(private g: Game) {
    this.overlay.className = 'finder'
    this.overlay.hidden = true
    this.overlay.innerHTML = `<div class="finder-view">
   <i></i><i></i><i></i><i></i><div class="split-lens"></div>
   <div class="camera-meter"><span class="film-count"></span><b>ASA 640</b></div>
   <span class="focused"></span>
  </div><div class="finder-bottom"></div>`
    this.indicator = el('.focused', this.overlay)
    this.counter = el('.film-count', this.overlay)
    this.instructions = el('.finder-bottom', this.overlay)
    g.hud.root.prepend(this.overlay)
  }
  close() {
    this.active = false
    this.overlay.hidden = true
    this.g.hud.root.classList.remove('shooting')
  }
  toggle() {
    if (this.active) {
      this.close()
      this.g.fx('click')
      return
    }
    const g = this.g
    if (!has(g.s, 'camera')) {
      g.hud.note('A câmera está na mesinha do escritório.')
      return
    }
    if (g.s.album.length >= 12) {
      g.hud.note('Álbum cheio. Retire uma foto no caderno.', 4.3, true)
      return
    }
    this.active = true
    this.g.fx('click')
    this.overlay.hidden = false
    g.hud.root.classList.add('shooting')
    this.lastLabel = ''
    this.counter.innerHTML = icon('camera') + ' ' + pad(g.s.album.length + 1) + ' / 12'
    this.instructions.innerHTML = g.input.touch
      ? 'Toque no botão de ação para fotografar.'
      : `<kbd>E</kbd> Fotografar   <span></span> <kbd>V</kbd> Abaixar câmera`
    this.update()
  }
  private fits(at: Vec, margin: number, far: number) {
    const { camera } = this.g.world.v
    const v = this.point.fromArray(at)
    const distance = v.distanceTo(camera.position)
    if (distance > far || distance < 0.17) return false
    const ray = this.ray.subVectors(v, camera.position).normalize()
    v.project(camera)
    const { w, h } = crop()
    if (
      v.z > 1 ||
      v.z < 0 ||
      Math.abs(v.x) > (w / innerWidth) * margin ||
      Math.abs(v.y) > (h / innerHeight) * margin
    )
      return false
    const eye = camera.position.toArray()
    return this.g.world.walk.visible(
      eye,
      ray.toArray(),
      Math.max(0.1, distance - 0.145),
      this.g.world.moving,
    )
  }
  private hasClock() {
    const w = this.g.world
    if (w.room !== 'hall') return false
    const p = this.g.house.focus.find((f) => f.id === 'clock')!.at
    return this.fits([p[0] + 0.084, p[1] + 0.149, p[2]], 0.82, 4.975)
  }
  update() {
    if (!this.active) return
    const label = this.hasClock()
      ? 'Relógio em foco'
      : this.g.s.stage === 'home' && !has(this.g.s, 'clockPrint')
        ? 'Centralize o mostrador'
        : ''
    if (label !== this.lastLabel || !label) {
      this.indicator.textContent = label
      this.indicator.hidden = !label
      this.overlay.classList.toggle('in-focus', label === 'Relógio em foco')
      this.lastLabel = label
    }
  }
  /** Crop the actual 3D view with an off-screen camera projection. Saving the
   * negative at a fixed resolution keeps it legible at reduced render scales. */
  private expose() {
    const w = this.g.world,
      v = w.v,
      c = v.camera,
      r = v.renderer
    const { w: width, h: height, x, y } = crop()
    const target = this.target
    const res = v.mat.uniforms.uRes.value
    const saved = r.getRenderTarget(),
      old = res.clone()
    const pixels = new Uint8Array(target.width * target.height * 4)
    const visitor = w.visitor.root
    const wasThere = visitor.visible
    const frameLayer = v.mat.uniforms.uInFrame
    const layer = frameLayer.value
    const family = w.v.house.focus.find((f) => f.id === 'family')!
    const restored =
      layer === v.mat.prints.visitor && w.room === 'hall' && this.fits(family.at, 0.79, 3.17)
    let empty = false
    if (wasThere) {
      const p = visitor.position
      empty = this.fits([p.x, p.y + 1.49, p.z], 1, 9.45)
      visitor.visible = false
      v.mat.beam.dirty = true
    }
    try {
      frameLayer.value = v.mat.prints.family
      c.setViewOffset(innerWidth, innerHeight, x, y, width, height)
      res.set(target.width, target.height)
      r.setRenderTarget(target)
      v.draw(w.time)
      r.readRenderTargetPixels(target, 0, 0, target.width, target.height, pixels)
    } finally {
      frameLayer.value = layer
      visitor.visible = wasThere
      if (wasThere) v.mat.beam.dirty = true
      c.clearViewOffset()
      r.setRenderTarget(saved)
      res.copy(old)
    }
    const out = document.createElement('canvas')
    out.width = target.width
    out.height = target.height
    const ctx = out.getContext('2d')!
    const frame = ctx.createImageData(out.width, out.height)
    const line = out.width * 4
    for (let k = 0; k < out.height; k++) {
      frame.data.set(pixels.subarray(k * line, (k + 1) * line), (out.height - 1 - k) * line)
    }
    ctx.putImageData(frame, 0, 0)
    return { image: out.toDataURL('image/jpeg', 0.851), empty, restored }
  }
  async shoot(): Promise<boolean> {
    const g = this.g,
      s = g.s
    const clock = s.stage === 'home' && !has(s, 'clockPrint') && this.hasClock()
    if (!has(s, 'clockPrint') && !clock && s.album.length >= 11) {
      this.close()
      g.hud.note('A última foto é para Jo. Aponte para o relógio do hall.', 4.2, true)
      return false
    }
    const { image, empty, restored } = this.expose()
    if (empty) g.scenes.dismiss(false)
    this.close()
    g.fx('snap')
    const shot: Snapshot = {
      image,
      room: g.world.room,
      stamp: householdTime(s).label,
      tag: clock ? 'clock' : empty ? 'empty' : 'room',
    }
    if (!(await g.wait(0.37, (v) => g.hud.shade((1 - v) ** 2)))) return false
    g.fx('rustle')
    s.album.push(shot)
    if (!(await inspectPhoto(g.ui, shot, 'new'))) return false
    if (clock) {
      // One exposure starts the story of the clock. Other snapshots are entirely free.
      return true
    }
    if (empty) await g.say('Ele estava bem na minha frente.')
    else if (restored) await g.say('Na cópia saiu a casa. E o carvalho inteiro.')
    else if (!has(s, 'clockPrint') && g.world.room === 'hall')
      await g.say('Preciso enquadrar o mostrador para a Jo.')
    return false
  }
  async compare() {
    const g = this.g
    const print = g.s.album.find((f) => f.tag === 'clock')
    if (!print) return true
    if (!(await g.say('A foto de hoje…'))) return false
    if (!(await inspectPhoto(g.ui, print, 'compare'))) return false
    return g.say('Eu anotei as oito e dezessete? Ainda era de tarde.')
  }
}
