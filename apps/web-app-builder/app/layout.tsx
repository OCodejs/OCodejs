import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OCodejs Web App Builder',
  description: 'Browser IDE and AI-assisted SPA, PWA and web application builder.',
  applicationName: 'OCodejs Web App Builder',
  manifest: '/manifest.webmanifest',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
