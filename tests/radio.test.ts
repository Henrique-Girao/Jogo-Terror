import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { frequencies, reception } from '../src/simulation/radio'
import { addPage, fresh, go } from '../src/simulation/progress'
import { actions } from '../src/simulation/story'
import { decodeSave } from '../src/simulation/save'

test('A agulha atravessa chiado antes de captar cada uma das três rádios', () => {
  for (const [station, freq] of Object.entries(frequencies)) {
    assert.ok(existsSync('public/audio/' + station + '.mp3'))
    assert.equal(reception(freq - 1).locked, true)
    assert.equal(reception(freq + 1).locked, true)
    assert.equal(reception(freq - 2).locked, false)
    assert.equal(reception(freq + 2).locked, false)
    assert.equal(reception(freq).station, station)
    for (let i = 1; i < 6; i++) {
      assert.ok(reception(freq + i + 1).gain < reception(freq + i).gain)
      assert.ok(reception(freq + i + 1).hiss > reception(freq + i).hiss)
      assert.deepEqual(reception(freq + i), reception(freq - i))
    }
  }
  assert.equal(reception(992).station, undefined)
  assert.ok(reception(frequencies.swing, true).gain > reception(frequencies.swing).gain)
})

test('O placar é opcional, fica no caderno e muda o que Henry apresenta', () => {
  const s = fresh()
  go(s, 'declare')
  const mention = () =>
    actions(decodeSave(JSON.stringify(s))!, 'visitor').filter(
      (x) => x.kind === 'line' && x.text?.includes('Deu no rádio'),
    )
  assert.equal(mention().length, 0)
  addPage(s, 'score')
  addPage(s, 'score')
  assert.equal(mention().length, 1)
  assert.deepEqual(decodeSave(JSON.stringify(s))?.pages, ['score'])
})
