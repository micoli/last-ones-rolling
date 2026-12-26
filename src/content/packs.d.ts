declare module 'virtual:level-packs' {
  type Level = import('./types.ts').Level

  const packs: Partial<Record<number, () => Promise<{ default: Level[] }>>>
  export default packs
}
