import Link from 'next/link'
import { getSectionsWithVideos, getCompletedVideoIds } from '@/lib/data'

export default async function DashboardPage() {
  const sections = await getSectionsWithVideos()
  const completed = await getCompletedVideoIds()

  const allVideos = sections.flatMap((section) => section.videos)
  const total = allVideos.length
  const done = allVideos.filter((video) => completed.has(video.id)).length
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  const nextVideo = allVideos.find((video) => !completed.has(video.id))

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-semibold mb-2 text-[var(--foreground)]">Tu progreso</h1>
      <p className="text-sm text-[var(--muted)] mb-4">
        {done} de {total} videos completados
      </p>

      <div className="h-2 w-full rounded-full bg-[var(--surface-hover)] mb-6">
        <div
          className="h-2 rounded-full bg-[var(--primary)] transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      {nextVideo ? (
        <Link
          href={`/curso/${nextVideo.id}`}
          className="inline-block rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] px-4 py-2 text-sm font-medium"
        >
          Continuar: {nextVideo.title}
        </Link>
      ) : total > 0 ? (
        <p className="text-sm font-medium text-[var(--foreground)]">
          ¡Completaste todo el contenido! 🎉
        </p>
      ) : (
        <p className="text-sm text-[var(--muted)]">Todavía no hay secciones ni videos cargados.</p>
      )}
    </div>
  )
}
