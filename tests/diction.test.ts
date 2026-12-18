import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { diction,syllable } from '../src/simulation/diction'
test('A articulação acompanha as falas em qualquer taxa de amostragem e fecha nas pausas',()=>{
 for(const rate of [22050,44100,48000]){
  const signal=Float32Array.from({length:rate*2},(_,i)=>{
   const t=i/rate
   return Math.sin(200*Math.PI*t)*(t<.26?.009:t<.71?.36:t>1.36&&t<1.71?.13:0)
  })
  const movement=diction(signal,rate)
  assert.equal(syllable(movement,-.01),0)
  assert.equal(syllable(movement,.15),0)
  assert.ok(syllable(movement,.54)>.87)
  assert.ok(syllable(movement,1.06)<.002)
  const quiet=syllable(movement,1.5)
  assert.ok(quiet>.17&&quiet<.67)
  assert.equal(syllable(movement,2.2),0)
 }
})
