export interface Profile {
  // Seconds between seeing and moving.
  reaction: number
  // Metres by which it misses the place it aims for.
  tremor: number
  // Share of the choices of lane made at random.
  blunders: number
}

export const STEADY: Profile = { reaction: 0.2, tremor: 0.1, blunders: 0 }
// As good as the steady one, but it tries other gates now and then: whoever plays again and again finds the way.
export const EXPLORER: Profile = { reaction: 0.2, tremor: 0.1, blunders: 0.2 }
export const CLUMSY: Profile = { reaction: 0.4, tremor: 0.7, blunders: 0.3 }
