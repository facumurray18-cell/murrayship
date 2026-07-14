export type Section = {
  id: string
  title: string
  position: number
  created_at: string
}

export type Video = {
  id: string
  section_id: string
  title: string
  description: string
  video_url: string
  position: number
  created_at: string
}

export type Profile = {
  id: string
  email: string
  is_admin: boolean
  created_at: string
}

export type Resource = {
  id: string
  section_id: string
  title: string
  type: 'file' | 'link'
  url: string
  storage_path: string | null
  position: number
  created_at: string
}

export type SectionWithVideos = Section & {
  videos: Video[]
  resources: Resource[]
}
