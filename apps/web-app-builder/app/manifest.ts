import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OCodejs Web App Builder',
    short_name: 'OCodejs',
    description: 'Browser IDE and AI-assisted web app builder',
    start_url: '/',
    display: 'standalone',
    background_color: '#08090b',
    theme_color: '#08090b',
    icons: [],
  }
}
