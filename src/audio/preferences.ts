import { create } from 'zustand'

const KEY = 'last-ones-rolling.feedback'

export interface Feedback {
  sound: boolean
  vibration: boolean
}

const load = (): Feedback => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return { sound: stored?.sound !== false, vibration: stored?.vibration !== false }
  } catch {
    return { sound: true, vibration: true }
  }
}

export const useFeedback = create<Feedback>(load)

useFeedback.subscribe((feedback) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(feedback))
  } catch {
    // Without storage the choice only lasts for this visit.
  }
})

export const canVibrate = () => 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches

export const vibrate = (pattern: number | number[]) => {
  if (useFeedback.getState().vibration && canVibrate()) navigator.vibrate(pattern)
}
