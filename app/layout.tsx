import type { Metadata, Viewport } from 'next'
import { ArkalonNetworkWidget } from '@/components/ui/ArkalonNetworkWidget'
import './globals.css'
import { MusicPlayer } from '@/components/layout/MusicPlayer'

export const metadata: Metadata = {
  title: 'Arkalon Nexus',
  metadataBase: new URL('https://nexus.rpsleague.fi'),
  description:
    'Live, anonymous stats for the Arkalon ecosystem: players, hours played, trends and milestones.',
  icons: {
    icon: [
      { url: '/brand/favicon.ico', sizes: '48x48' },
      { url: '/brand/arkalon-nexus-icon-32.svg', type: 'image/svg+xml' }
    ],
    apple: '/brand/apple-touch-icon.png'
  },
  openGraph: {
    title: 'Arkalon Nexus',
    description: 'The Arkalon ecosystem in numbers.',
    url: 'https://nexus.rpsleague.fi',
    siteName: 'Arkalon Nexus',
    images: [{ url: '/brand/og-image.png', width: 1200, height: 630 }]
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/brand/og-image.png']
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080b10'
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="scheme-dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen min-w-80 bg-bg-base font-sans text-sm text-text-primary antialiased">
        <MusicPlayer />
        {children}
        <div className="fixed right-4 bottom-4 z-30 [&_.top-full]:top-auto [&_.top-full]:bottom-full [&_.top-full]:mt-0 [&_.top-full]:mb-2">
          <ArkalonNetworkWidget theme="dark" />
        </div>
      </body>
    </html>
  )
}
