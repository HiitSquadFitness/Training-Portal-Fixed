import '@/styles/globals.css'
import type { Metadata } from 'next'
import Nav from '@/components/Nav'

export const metadata: Metadata = {
  title: 'Hiit Squad Portal',
  description: 'Trainer & Client portal for programming, metrics, and habits.',
  manifest: '/manifest.json',
  themeColor: '#000000',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="container py-6">{children}</main>
      </body>
    </html>
  )
}
