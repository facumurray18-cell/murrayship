export function getEmbedUrl(videoUrl: string): string | null {
  try {
    const url = new URL(videoUrl)

    if (url.hostname.includes('youtube.com')) {
      const id = url.searchParams.get('v')
      if (id) return `https://www.youtube.com/embed/${id}`
      const shortsMatch = url.pathname.match(/\/shorts\/([^/]+)/)
      if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}`
    }

    if (url.hostname === 'youtu.be') {
      const id = url.pathname.slice(1)
      if (id) return `https://www.youtube.com/embed/${id}`
    }

    if (url.hostname.includes('vimeo.com')) {
      const id = url.pathname.split('/').filter(Boolean).pop()
      if (id) return `https://player.vimeo.com/video/${id}`
    }

    return null
  } catch {
    return null
  }
}
