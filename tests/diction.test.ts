import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { diction, syllable } from '../src/simulation/diction'
test('A articulação acompanha as falas em qualquer taxa de amostragem e fecha nas pausas', () => {
  for (const rate of [22050, 44100, 48000]) {
    const signal = Float32Array.from({ length: rate * 2 }, (_, i) => {
      const t = i / rate
      return (
        Math.sin(200 * Math.PI * t) *
        (t < 0.26 ? 0.009 : t < 0.71 ? 0.36 : t > 1.36 && t < 1.71 ? 0.13 : 0)
      )
    })
    const movement = diction(signal, rate)
    assert.equal(syllable(movement, -0.01), 0)
    assert.equal(syllable(movement, 0.15), 0)
    assert.ok(syllable(movement, 0.54) > 0.87)
    assert.ok(syllable(movement, 1.06) < 0.002)
    const quiet = syllable(movement, 1.5)
    assert.ok(quiet > 0.17 && quiet < 0.67)
    assert.equal(syllable(movement, 2.2), 0)
  }
})
