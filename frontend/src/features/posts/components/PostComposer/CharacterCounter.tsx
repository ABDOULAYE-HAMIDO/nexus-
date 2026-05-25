import { clsx } from 'clsx'

interface CharacterCounterProps {
  current: number
  max?: number
}

const LIMITS: Record<string, number> = {
  short: 500,
  article: 50000,
  question: 300,
  debate: 2000,
  link: 300,
  photo: 300,
  video: 300,
  document: 300,
  poll: 300,
  event: 500,
}

export function CharacterCounter({ current, max }: CharacterCounterProps) {
  const limit = max || 500
  const ratio = current / limit
  const isNear = ratio >= 0.8
  const isOver = ratio > 1

  return (
    <span
      className={clsx(
        'text-xs tabular-nums transition-colors',
        isOver ? 'text-red-500 font-semibold' : isNear ? 'text-yellow-400' : 'text-text-secondary'
      )}
      title={`${current}/${limit}`}
    >
      {current}/{limit}
    </span>
  )
}

export { LIMITS }
