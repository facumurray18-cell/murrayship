'use client'

import { useTransition } from 'react'
import { toggleProgress } from '@/app/actions/progress'

export default function MarkCompleteButton({
  videoId,
  initialCompleted,
}: {
  videoId: string
  initialCompleted: boolean
}) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await toggleProgress(videoId, !initialCompleted)
        })
      }
      className={
        initialCompleted
          ? 'rounded-md border border-[var(--border)] text-[var(--foreground)] px-4 py-2 text-sm font-medium disabled:opacity-50'
          : 'rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] px-4 py-2 text-sm font-medium disabled:opacity-50'
      }
    >
      {initialCompleted ? '✓ Completado — desmarcar' : 'Marcar como completado'}
    </button>
  )
}
