import { redirect } from 'next/navigation'
import { getProfile, getSectionsWithVideos } from '@/lib/data'
import {
  createSection,
  createVideo,
  deleteSection,
  deleteVideo,
  moveVideo,
  uploadResourceFile,
  addResourceLink,
  deleteResource,
} from '@/app/actions/admin'
import SubmitButton from './submit-button'

export default async function AdminPage() {
  const profile = await getProfile()
  if (!profile?.is_admin) redirect('/')

  const sections = await getSectionsWithVideos()

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-semibold mb-6 text-[var(--foreground)]">
        Panel de administración
      </h1>

      <section className="mb-10">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)] mb-2">
          Nueva sección
        </h2>
        <form action={createSection} className="flex gap-2">
          <input
            name="title"
            placeholder="Título de la sección"
            required
            className="flex-1 rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
          />
          <SubmitButton className="rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] px-4 py-2 text-sm font-medium">
            Crear
          </SubmitButton>
        </form>
      </section>

      <div className="flex flex-col gap-8">
        {sections.map((section) => (
          <section
            key={section.id}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-[var(--foreground)]">{section.title}</h3>
              <form action={deleteSection.bind(null, section.id)}>
                <button type="submit" className="text-sm text-[var(--danger)] hover:underline">
                  Eliminar sección
                </button>
              </form>
            </div>

            <ul className="flex flex-col gap-2 mb-4">
              {section.videos.map((video, index) => (
                <li
                  key={video.id}
                  className="flex items-center justify-between gap-2 rounded-md bg-[var(--surface-hover)] px-3 py-2 text-sm text-[var(--foreground)]"
                >
                  <span className="truncate">{video.title}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <form action={moveVideo.bind(null, video.id, 'up')}>
                      <button
                        type="submit"
                        disabled={index === 0}
                        className="px-2 py-1 text-[var(--foreground)] disabled:opacity-30"
                        aria-label="Subir"
                      >
                        ↑
                      </button>
                    </form>
                    <form action={moveVideo.bind(null, video.id, 'down')}>
                      <button
                        type="submit"
                        disabled={index === section.videos.length - 1}
                        className="px-2 py-1 text-[var(--foreground)] disabled:opacity-30"
                        aria-label="Bajar"
                      >
                        ↓
                      </button>
                    </form>
                    <form action={deleteVideo.bind(null, video.id)}>
                      <button type="submit" className="px-2 py-1 text-[var(--danger)]">
                        Eliminar
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>

            <form action={createVideo} className="flex flex-col gap-2">
              <input type="hidden" name="section_id" value={section.id} />
              <input
                name="title"
                placeholder="Título del video"
                required
                className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
              />
              <input
                name="video_url"
                placeholder="URL de YouTube o Vimeo"
                required
                className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
              />
              <textarea
                name="description"
                placeholder="Descripción (opcional)"
                rows={2}
                className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
              />
              <SubmitButton className="self-start rounded-md border border-[var(--border)] text-[var(--foreground)] px-3 py-1.5 text-sm font-medium">
                Agregar video
              </SubmitButton>
            </form>

            <hr className="border-[var(--border)] my-4" />

            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-2">
              Recursos (archivos y links)
            </h4>

            {section.resources.length > 0 && (
              <ul className="flex flex-col gap-2 mb-4">
                {section.resources.map((resource) => (
                  <li
                    key={resource.id}
                    className="flex items-center justify-between gap-2 rounded-md bg-[var(--surface-hover)] px-3 py-2 text-sm text-[var(--foreground)]"
                  >
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate hover:underline"
                    >
                      {resource.type === 'file' ? '📄' : '🔗'} {resource.title}
                    </a>
                    <form action={deleteResource.bind(null, resource.id)} className="shrink-0">
                      <button type="submit" className="px-2 py-1 text-[var(--danger)]">
                        Eliminar
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <form action={uploadResourceFile} className="flex flex-1 flex-col gap-2">
                <input type="hidden" name="section_id" value={section.id} />
                <input
                  name="title"
                  placeholder="Título del archivo"
                  required
                  className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                />
                <input
                  type="file"
                  name="file"
                  required
                  className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] file:mr-2 file:rounded file:border-0 file:bg-[var(--primary)] file:text-[var(--primary-foreground)] file:px-2 file:py-1"
                />
                <p className="text-xs text-[var(--muted)]">Word, Excel, PDF, etc. Máx. 20 MB.</p>
                <SubmitButton className="self-start rounded-md border border-[var(--border)] text-[var(--foreground)] px-3 py-1.5 text-sm font-medium">
                  Subir archivo
                </SubmitButton>
              </form>

              <form action={addResourceLink} className="flex flex-1 flex-col gap-2">
                <input type="hidden" name="section_id" value={section.id} />
                <input
                  name="title"
                  placeholder="Título del link"
                  required
                  className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                />
                <input
                  name="url"
                  placeholder="URL (Miro, Google Docs, etc.)"
                  required
                  className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                />
                <SubmitButton className="self-start rounded-md border border-[var(--border)] text-[var(--foreground)] px-3 py-1.5 text-sm font-medium">
                  Agregar link
                </SubmitButton>
              </form>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
