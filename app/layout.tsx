import type { Metadata, Viewport } from 'next'
import { ArkalonNetworkWidget } from '@/components/ui/ArkalonNetworkWidget'
import './globals.css'

export const metadata: Metadata = {
  title: 'Arkalon Nexus',
  description:
    'Live, anonymous stats from the Arkalon universe: players, hours played and community milestones.',
  icons: {
    icon: '/brand/nexus-emblem.svg'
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
        {children}
        <div className="fixed right-4 bottom-4 z-30 [&_.top-full]:top-auto [&_.top-full]:bottom-full [&_.top-full]:mt-0 [&_.top-full]:mb-2">
          <ArkalonNetworkWidget theme="dark" />
        </div>
      </body>
    </html>
  )
}
