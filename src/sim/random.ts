export interface Random {
  seed: number
}

export const random = (state: Random) => {
  state.seed = (state.seed + 0x6d2b79f5) | 0
  let t = Math.imul(state.seed ^ (state.seed >>> 15), 1 | state.seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const between = (state: Random, low: number, high: number) => low + (high - low) * random(state)

export const pick = <T>(state: Random, values: readonly T[]): T => values[Math.floor(random(state) * values.length)]!
