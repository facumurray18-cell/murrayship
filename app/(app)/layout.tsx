import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile, getSectionsWithVideos, getCompletedVideoIds } from '@/lib/data'
import { logout } from '@/app/actions/auth'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  const sections = await getSectionsWithVideos()
  const completed = await getCompletedVideoIds()

  return (
    <div className="flex flex-1 min-h-0">
      <aside className="w-72 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col">
        <div className="p-4 border-b border-[var(--border)]">
          <Link href="/" className="flex flex-col items-center gap-2">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--champagne-dark)]/40 text-xl font-serif font-bold text-[var(--champagne)]"
              style={{ background: 'linear-gradient(160deg, #262a3a, var(--logo-bg))' }}
            >
              M
            </span>
            <span className="font-semibold text-lg tracking-tight text-[var(--foreground)]">
              Murrayship
            </span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          {sections.length === 0 && (
            <p className="text-sm text-[var(--muted)] p-2">Todavía no hay contenido.</p>
          )}

          {sections.map((section) => (
            <div key={section.id} className="mb-4">
              <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                {section.title}
              </p>
              <ul>
                {section.videos.map((video) => (
                  <li key={video.id}>
                    <Link
                      href={`/curso/${video.id}`}
                      className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                    >
                      <span
                        className={completed.has(video.id) ? 'text-[var(--success)]' : 'text-[var(--muted)]'}
                      >
                        {completed.has(video.id) ? '✓' : '○'}
                      </span>
                      {video.title}
                    </Link>
                  </li>
                ))}
              </ul>

              {section.resources.length > 0 && (
                <ul className="mt-1">
                  {section.resources.map((resource) => (
                    <li key={resource.id}>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                      >
                        <span>{resource.type === 'file' ? '📄' : '🔗'}</span>
                        {resource.title}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>

        <div className="p-2 border-t border-[var(--border)] flex flex-col gap-1">
          {profile.is_admin && (
            <Link
              href="/admin"
              className="rounded-md px-2 py-1.5 text-sm text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
            >
              Panel de administración
            </Link>
          )}
          <form action={logout}>
            <button
              type="submit"
              className="w-full text-left rounded-md px-2 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
            >
              Cerrar sesión ({profile.email})
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto bg-[var(--background)]">{children}</main>
    </div>
  )
}
