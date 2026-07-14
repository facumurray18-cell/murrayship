import { notFound } from 'next/navigation'
import { getSectionsWithVideos, getCompletedVideoIds } from '@/lib/data'
import { getEmbedUrl } from '@/lib/embed'
import MarkCompleteButton from './mark-complete-button'

export default async function VideoPage({
  params,
}: {
  params: Promise<{ videoId: string }>
}) {
  const { videoId } = await params

  const sections = await getSectionsWithVideos()
  const video = sections.flatMap((section) => section.videos).find((v) => v.id === videoId)

  if (!video) notFound()

  const completed = await getCompletedVideoIds()
  const embedUrl = getEmbedUrl(video.video_url)

  return (
    <div className="p-8 max-w-3xl">
      <div className="aspect-video w-full rounded-lg overflow-hidden bg-black mb-6">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white text-sm">
            No se pudo interpretar la URL del video.
          </div>
        )}
      </div>

      <h1 className="text-xl font-semibold mb-2 text-[var(--foreground)]">{video.title}</h1>
      {video.description && (
        <p className="text-sm text-[var(--muted)] mb-6 whitespace-pre-wrap">{video.description}</p>
      )}

      <MarkCompleteButton videoId={video.id} initialCompleted={completed.has(video.id)} />
    </div>
  )
}
