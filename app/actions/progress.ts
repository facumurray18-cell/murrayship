'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function toggleProgress(videoId: string, completed: boolean) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  if (completed) {
    await supabase
      .from('progress')
      .upsert({ user_id: user.id, video_id: videoId, completed: true })
  } else {
    await supabase.from('progress').delete().eq('user_id', user.id).eq('video_id', videoId)
  }

  revalidatePath('/', 'layout')
}
