import { createClient } from '@/lib/supabase/server'
import type { Profile, SectionWithVideos } from '@/lib/types'

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  return data
}

export async function getSectionsWithVideos(): Promise<SectionWithVideos[]> {
  const supabase = await createClient()

  const { data: sections } = await supabase
    .from('sections')
    .select('*')
    .order('position', { ascending: true })

  const { data: videos } = await supabase
    .from('videos')
    .select('*')
    .order('position', { ascending: true })

  const { data: resources } = await supabase
    .from('resources')
    .select('*')
    .order('position', { ascending: true })

  return (sections ?? []).map((section) => ({
    ...section,
    videos: (videos ?? []).filter((video) => video.section_id === section.id),
    resources: (resources ?? []).filter((resource) => resource.section_id === section.id),
  }))
}

export async function getCompletedVideoIds(): Promise<Set<string>> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return new Set()

  const { data } = await supabase
    .from('progress')
    .select('video_id')
    .eq('user_id', user.id)
    .eq('completed', true)

  return new Set((data ?? []).map((row) => row.video_id))
}
