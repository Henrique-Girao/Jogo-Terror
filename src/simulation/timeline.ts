interface Block {
  time: number
  duration: number
  resolve: (ok: boolean) => void
  frame?: (v: number, t: number) => void
  skip: boolean
}
/** A single, pausable timeline for speech, staging and camera moves. */
export class Timeline {
  private blocks = new Set<Block>()
  delay(duration: number, frame?: Block['frame'], skip = false) {
    return new Promise<boolean>((resolve) => {
      const e = { time: 0, duration, resolve, frame, skip }
      this.blocks.add(e)
      frame?.(0, 0)
    })
  }
  tick(dt: number) {
    for (const e of this.blocks) {
      e.time = Math.min(e.duration, e.time + dt)
      e.frame?.(e.time / e.duration, e.time)
      if (e.time >= e.duration) {
        this.blocks.delete(e)
        e.resolve(true)
      }
    }
  }
  skip() {
    for (const e of this.blocks) {
      if (!e.skip) continue
      this.blocks.delete(e)
      e.resolve(true)
    }
  }
  cancel() {
    for (const e of this.blocks) e.resolve(false)
    this.blocks.clear()
  }
}
