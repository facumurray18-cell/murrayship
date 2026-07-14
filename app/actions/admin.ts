'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getProfile } from '@/lib/data'

async function requireAdmin() {
  const profile = await getProfile()
  if (!profile?.is_admin) throw new Error('No autorizado')
  return profile
}

export async function createSection(formData: FormData) {
  await requireAdmin()
  const title = String(formData.get('title') ?? '').trim()
  if (!title) return

  const supabase = await createClient()
  const { count } = await supabase.from('sections').select('*', { count: 'exact', head: true })
  await supabase.from('sections').insert({ title, position: count ?? 0 })

  revalidatePath('/', 'layout')
}

export async function deleteSection(sectionId: string) {
  await requireAdmin()
  const supabase = await createClient()
  await supabase.from('sections').delete().eq('id', sectionId)
  revalidatePath('/', 'layout')
}

export async function createVideo(formData: FormData) {
  await requireAdmin()
  const sectionId = String(formData.get('section_id') ?? '')
  const title = String(formData.get('title') ?? '').trim()
  const videoUrl = String(formData.get('video_url') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  if (!sectionId || !title || !videoUrl) return

  const supabase = await createClient()
  const { count } = await supabase
    .from('videos')
    .select('*', { count: 'exact', head: true })
    .eq('section_id', sectionId)

  await supabase.from('videos').insert({
    section_id: sectionId,
    title,
    video_url: videoUrl,
    description,
    position: count ?? 0,
  })

  revalidatePath('/', 'layout')
}

export async function deleteVideo(videoId: string) {
  await requireAdmin()
  const supabase = await createClient()
  await supabase.from('videos').delete().eq('id', videoId)
  revalidatePath('/', 'layout')
}

const MAX_RESOURCE_FILE_SIZE = 20 * 1024 * 1024 // 20 MB

export async function uploadResourceFile(formData: FormData) {
  await requireAdmin()
  const sectionId = String(formData.get('section_id') ?? '')
  const title = String(formData.get('title') ?? '').trim()
  const file = formData.get('file')
  if (!sectionId || !title || !(file instanceof File) || file.size === 0) return
  if (file.size > MAX_RESOURCE_FILE_SIZE) return

  const supabase = await createClient()
  const storagePath = `${sectionId}/${crypto.randomUUID()}-${file.name}`

  const { error: uploadError } = await supabase.storage
    .from('resources')
    .upload(storagePath, file)
  if (uploadError) return

  const { data: publicUrl } = supabase.storage.from('resources').getPublicUrl(storagePath)

  const { count } = await supabase
    .from('resources')
    .select('*', { count: 'exact', head: true })
    .eq('section_id', sectionId)

  await supabase.from('resources').insert({
    section_id: sectionId,
    title,
    type: 'file',
    url: publicUrl.publicUrl,
    storage_path: storagePath,
    position: count ?? 0,
  })

  revalidatePath('/', 'layout')
}

export async function addResourceLink(formData: FormData) {
  await requireAdmin()
  const sectionId = String(formData.get('section_id') ?? '')
  const title = String(formData.get('title') ?? '').trim()
  const url = String(formData.get('url') ?? '').trim()
  if (!sectionId || !title || !url) return

  const supabase = await createClient()
  const { count } = await supabase
    .from('resources')
    .select('*', { count: 'exact', head: true })
    .eq('section_id', sectionId)

  await supabase.from('resources').insert({
    section_id: sectionId,
    title,
    type: 'link',
    url,
    position: count ?? 0,
  })

  revalidatePath('/', 'layout')
}

export async function deleteResource(resourceId: string) {
  await requireAdmin()
  const supabase = await createClient()

  const { data: resource } = await supabase
    .from('resources')
    .select('*')
    .eq('id', resourceId)
    .single()

  if (resource?.storage_path) {
    await supabase.storage.from('resources').remove([resource.storage_path])
  }

  await supabase.from('resources').delete().eq('id', resourceId)
  revalidatePath('/', 'layout')
}

export async function moveVideo(videoId: string, direction: 'up' | 'down') {
  await requireAdmin()
  const supabase = await createClient()

  const { data: video } = await supabase.from('videos').select('*').eq('id', videoId).single()
  if (!video) return

  const { data: siblings } = await supabase
    .from('videos')
    .select('*')
    .eq('section_id', video.section_id)
    .order('position', { ascending: true })

  if (!siblings) return
  const index = siblings.findIndex((v) => v.id === videoId)
  const swapWith = direction === 'up' ? index - 1 : index + 1
  if (swapWith < 0 || swapWith >= siblings.length) return

  const other = siblings[swapWith]
  await supabase.from('videos').update({ position: other.position }).eq('id', video.id)
  await supabase.from('videos').update({ position: video.position }).eq('id', other.id)

  revalidatePath('/', 'layout')
}
