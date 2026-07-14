'use client'

import { useState, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { createResourceRecord } from '@/app/actions/admin'

const MAX_RESOURCE_FILE_SIZE = 50 * 1024 * 1024 // 50 MB (límite del bucket de Supabase)

export default function ResourceUploadForm({ sectionId }: { sectionId: string }) {
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const busy = uploading || isPending

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file || !title.trim()) return

    if (file.size > MAX_RESOURCE_FILE_SIZE) {
      setError('El archivo supera el máximo de 50 MB.')
      return
    }

    setError('')
    setUploading(true)

    const supabase = createClient()
    const storagePath = `${sectionId}/${crypto.randomUUID()}-${file.name}`

    const { error: uploadError } = await supabase.storage
      .from('resources')
      .upload(storagePath, file)

    setUploading(false)

    if (uploadError) {
      setError(`No se pudo subir el archivo: ${uploadError.message}`)
      return
    }

    startTransition(async () => {
      const result = await createResourceRecord(sectionId, title, storagePath)
      if (!result?.ok) {
        setError('El archivo se subió pero no se pudo guardar. Probá de nuevo.')
        return
      }
      setTitle('')
      setFile(null)
      const input = document.getElementById(`file-${sectionId}`) as HTMLInputElement | null
      if (input) input.value = ''
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título del archivo"
        required
        className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
      />
      <input
        id={`file-${sectionId}`}
        type="file"
        required
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] file:mr-2 file:rounded file:border-0 file:bg-[var(--primary)] file:text-[var(--primary-foreground)] file:px-2 file:py-1"
      />
      <p className="text-xs text-[var(--muted)]">Word, Excel, PDF, ZIP, etc. Máx. 50 MB.</p>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="self-start rounded-md border border-[var(--border)] text-[var(--foreground)] px-3 py-1.5 text-sm font-medium disabled:opacity-50"
      >
        {busy ? 'Subiendo…' : 'Subir archivo'}
      </button>
    </form>
  )
}
