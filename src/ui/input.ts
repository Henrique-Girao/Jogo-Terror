import type { Settings } from '../simulation/save'
type Touch = { id: number; x: number; y: number; dx: number; dy: number; travel: number }
export type InputKind = 'use' | 'book' | 'pause' | 'flash' | 'map' | 'lens'
export class Controller {
  keys = new Set<string>()
  dx = 0
  dy = 0
  padX = 0
  padY = 0
  private cursorOpen = true
  private expected = false
  private gesture?: Touch
  private stick?: Touch
  private leftDown = false
  private until = 0
  private pending = false
  touch = matchMedia('(pointer:coarse)').matches
  constructor(
    private canvas: HTMLCanvasElement,
    private cfg: Settings,
    private issue: (action: InputKind) => void,
  ) {
    // A hybrid computer can start with a mouse and switch to touch mid-game.
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') {
          this.touch = true
          if (this.captured) {
            this.expected = false
            document.exitPointerLock()
          }
        } else if (e.pointerType === 'mouse' && !this.stick && !this.gesture) this.touch = false
      },
      { capture: true },
    )
    document.addEventListener('pointerlockchange', () => {
      const was = this.expected
      this.expected = this.captured
      this.pending = false
      // Granting a lock is asynchronous. A second sheet may have opened in the meantime.
      if (this.expected && (this.cursorOpen || this.cfg.unlocked)) {
        this.expected = false
        document.exitPointerLock()
      } else if (was && !this.expected && !this.cursorOpen) {
        this.until = performance.now() + 1290
        this.issue('pause')
      }
    })
    document.addEventListener('pointerlockerror', () => {
      this.pending = false
    })
    document.addEventListener('mousemove', (e) => {
      if (!this.captured || this.cursorOpen) return
      if (Math.abs(e.movementX) > 440 || Math.abs(e.movementY) > 440) return
      this.turn(e.movementX, e.movementY)
    })
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || this.cursorOpen) return
      e.preventDefault()
      this.leftDown = true
      if (this.captured && e.pointerType !== 'touch') {
        this.issue('use')
        return
      }
      const p = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, travel: 0 }
      canvas.setPointerCapture(e.pointerId)
      if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.41 && !this.stick) this.stick = p
      else if (!this.gesture) this.gesture = p
    })
    canvas.addEventListener('pointermove', (e) => {
      if (this.cursorOpen || this.captured) return
      const g = this.gesture
      if (g && g.id === e.pointerId) {
        const u = e.clientX - g.x,
          v = e.clientY - g.y
        g.travel += Math.abs(u) + Math.abs(v)
        this.turn(u, v, e.pointerType === 'touch')
        g.x = e.clientX
        g.y = e.clientY
      }
      const s = this.stick
      if (s && s.id === e.pointerId) {
        const r = this.radius
        s.dx = e.clientX - s.x
        s.dy = e.clientY - s.y
        const mag = Math.max(r, Math.hypot(s.dx, s.dy))
        this.padX = s.dx / mag
        this.padY = -s.dy / mag
      }
    })
    const release = (e: PointerEvent) => {
      if (this.stick?.id === e.pointerId) {
        this.stick = undefined
        this.padX = 0
        this.padY = 0
      }
      if (this.gesture?.id === e.pointerId) {
        const use = this.gesture.travel < 7 && e.type === 'pointerup'
        this.gesture = undefined
        if (use && !this.cursorOpen) {
          this.issue('use')
          this.capture()
        }
      }
      this.leftDown = false
    }
    canvas.addEventListener('pointerup', release)
    canvas.addEventListener('pointercancel', release)
    canvas.addEventListener('lostpointercapture', release)
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
  }
  private turn(x: number, y: number, finger = false) {
    const speed = (finger ? 2.14 : this.precision) * 0.0021 * (this.cfg.sensitivity / 48) ** 1.14
    this.dx -= x * speed
    this.dy -= y * speed * (this.cfg.invert ? -1 : 1)
  }
  private get precision() {
    return this.keys.has('AltLeft') || this.keys.has('AltRight') ? 0.43 : 1
  }
  axis(time: number) {
    const key = (k: string) => (this.keys.has(k) ? 1 : 0)
    const normal = this.precision
    const a = this.dx + (key('ArrowLeft') - key('ArrowRight')) * time * 1.956 * normal
    const b = this.dy + (key('ArrowUp') - key('ArrowDown')) * time * 1.234 * normal
    this.dx = this.dy = 0
    return {
      a,
      b,
      x: key('KeyD') - key('KeyA') + this.padX,
      z: key('KeyW') - key('KeyS') + this.padY,
      quick: !!(key('ShiftLeft') || key('ShiftRight') || Math.hypot(this.padX, this.padY) > 0.92),
      low: !!key('KeyC'),
    }
  }
  get radius() {
    return Math.min(64, innerHeight * 0.14)
  }
  get joystick() {
    return this.stick
  }
  get held() {
    return this.keys.has('Space') || this.keys.has('KeyE') || this.leftDown
  }
  get captured() {
    return document.pointerLockElement === this.canvas
  }
  capture() {
    if (
      this.cfg.unlocked ||
      this.touch ||
      this.captured ||
      this.pending ||
      this.cursorOpen ||
      !this.canvas.requestPointerLock ||
      this.until > performance.now()
    )
      return
    if (navigator.userActivation && !navigator.userActivation.isActive) return
    this.pending = true
    try {
      void this.canvas.requestPointerLock()?.catch(() => {
        this.pending = false
      })
    } catch {
      this.pending = false
    }
  }
  cursor(open: boolean) {
    this.cursorOpen = open
    if (open || this.cfg.unlocked) {
      this.expected = false
      if (this.captured) document.exitPointerLock?.()
    } else {
      // Let the current chain of promises hand off directly to the next panel.
      requestAnimationFrame(() => this.capture())
    }
  }
  reset() {
    this.keys.clear()
    this.gesture = this.stick = undefined
    this.padX = this.padY = this.dx = this.dy = 0
    this.leftDown = false
  }
}
