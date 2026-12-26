export const SETTING_IDS = ['suburb', 'industry', 'bridge', 'tunnel', 'snow', 'desert', 'harbour', 'jungle', 'base', 'ruins'] as const
export type SettingId = (typeof SETTING_IDS)[number]

export const LEVELS_PER_SETTING = 20

export const settingOf = (level: number): SettingId => SETTING_IDS[Math.floor((level - 1) / LEVELS_PER_SETTING) % SETTING_IDS.length]!
