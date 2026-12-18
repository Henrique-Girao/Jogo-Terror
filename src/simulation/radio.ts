/** The dial is in tenths of a MHz. Fade through the sidebands, but let the
 * station lock at +/- 0.1 MHz to allow for the shorter travel on a phone. */
export const frequencies = { swing: 931, poolroom: 973, ident: 1017 } as const
export type Transmission = keyof typeof frequencies
export type Reception = {
  station: Transmission | undefined
  gain: number
  hiss: number
  locked: boolean
}

export function reception(frequency: number, boost = false): Reception {
  let station: Transmission | undefined
  let distance = 6
  for (const id of Object.keys(frequencies) as Transmission[]) {
    const delta = Math.abs(frequencies[id] - frequency)
    if (delta < distance) {
      station = id
      distance = delta
    }
  }
  const locked = distance <= 1
  const strength = locked ? 1 : Math.max(0, (6 - distance) / 5) ** 1.44
  const volume = station === 'swing' && boost ? 0.68 : station === 'poolroom' && boost ? 0.49 : 0.32
  return { station, locked, gain: volume * strength, hiss: 0.37 - 0.34 * strength }
}
