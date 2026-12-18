/** Measure the recorded performance once, before playback. The 40 ms
 * window follows syllables and ignores the faint reversed reverb. The
 * audio clock stays in sync on pause and at low frame rates. */
const fps = 60
export function diction(samples: Float32Array, rate: number) {
  const stride = rate / fps
  const frames = new Float32Array(Math.ceil(samples.length / stride) + 1)
  for (let i = 0; i < frames.length - 1; i++) {
    const a = Math.max(0, Math.floor((i - 0.35) * stride))
    const b = Math.min(samples.length, Math.ceil((i + 2.1) * stride))
    let energy = 0
    for (let k = a; k < b; k++) energy += samples[k] * samples[k]
    const rms = Math.sqrt(energy / Math.max(1, b - a))
    const target = Math.min(1, Math.max(0, (rms - 0.018) / 0.226)) ** 0.78
    const previous = frames[i - 1] || 0
    frames[i] = previous + (target - previous) * (target > previous ? 0.61 : 0.39)
  }
  return frames
}
export function syllable(curve: Float32Array, seconds: number) {
  const at = seconds * fps
  if (at < 0 || at >= curve.length - 1) return 0
  const i = Math.floor(at)
  const value = curve[i] + (at - i) * (curve[i + 1] - curve[i])
  return value < 0.001 ? 0 : value
}
