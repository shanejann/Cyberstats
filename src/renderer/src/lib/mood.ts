import { SCORE_LIMIT } from './model'

const PHRASES: Record<number, string> = {
  [-4]: "I'm fuming.",
  [-3]: "I'm furious.",
  [-2]: "I'm irritated.",
  [-1]: "I'm feeling low.",
  [0]: "I'm feeling OK.",
  [1]: "I'm feeling decent.",
  [2]: "I'm feeling solid.",
  [3]: "I'm feeling great.",
  [4]: "I'm on top of the world."
}

/** One phrase per 5 points: -20…20 → bucket -4…4 */
export function moodBucket(score: number): number {
  return Math.round(Math.max(-SCORE_LIMIT, Math.min(SCORE_LIMIT, score)) / 5)
}

/** Canned statuses for the manual override, best first; `score` is the value each one sets. */
export const MOOD_OPTIONS = Object.keys(PHRASES)
  .map(Number)
  .sort((a, b) => b - a)
  .map((b) => ({ score: b * 5, phrase: PHRASES[b] }))

export const moodPhrase = (score: number): string => PHRASES[moodBucket(score)]

/** Short words for the trend chart's y axis, one per 5 points. */
const WORDS: Record<number, string> = {
  [-4]: 'Fuming',
  [-3]: 'Furious',
  [-2]: 'Irritated',
  [-1]: 'Low',
  [0]: 'Okay',
  [1]: 'Decent',
  [2]: 'Happy',
  [3]: 'Great',
  [4]: 'Elated'
}
export const moodWord = (score: number): string => WORDS[moodBucket(score)]

export type Face = 'angry' | 'sad' | 'neutral' | 'happy' | 'elated'

export function moodFace(score: number): Face {
  const b = moodBucket(score)
  if (b <= -3) return 'angry'
  if (b < 0) return 'sad'
  if (b === 0) return 'neutral'
  if (b < 3) return 'happy'
  return 'elated'
}

export const moodTone = (score: number): 'bad' | 'meh' | 'good' => {
  const b = moodBucket(score)
  return b < 0 ? 'bad' : b === 0 ? 'meh' : 'good'
}
