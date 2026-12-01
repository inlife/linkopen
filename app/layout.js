import './globals.css'
import { Geist, Geist_Mono } from 'next/font/google'
import SiteAnalytics from 'components/site-analytics'
import Reveal from 'components/reveal'

// Self-hosted at build time by next/font: no render-blocking request to Google.
// globals.css makes these variables the site's font-sans and font-mono.
const geist = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-geist-face',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-geist-mono-face',
})

export const metadata = {
  metadataBase: new URL('https://linkopen.app'),
  title: {
    default: 'LinkOpen — Fix Custom Scheme URLs',
    template: '%s | LinkOpen',
  },
  description: 'Turn slack://, obsidian:// and zoommtg:// links into https links that stay clickable in Notion, GitHub, email and chat. Free, no signup.',
  authors: [{ name: 'inlife', url: 'https://github.com/inlife' }],
  creator: 'inlife',
  publisher: 'LinkOpen',
  icons: {
    icon: '/favicon.svg',
    apple: '/brand/icon-256.png', // iOS ignores SVG touch icons
  },
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'LinkOpen — Fix Custom Scheme URLs',
    description: 'Turn slack://, obsidian:// and zoommtg:// links into https links that stay clickable in Notion, GitHub, email and chat. Free, no signup.',
    url: 'https://linkopen.app',
    siteName: 'LinkOpen',
    images: [
      {
        url: '/brand/preview-1200x630.png',
        width: 1200,
        height: 630,
        alt: 'LinkOpen: make custom scheme links clickable',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@inlife360',
    title: 'LinkOpen — Fix Custom Scheme URLs',
    description: 'Turn slack://, obsidian:// and zoommtg:// links into https links that stay clickable in Notion, GitHub, email and chat.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1.0,
  themeColor: '#dcd8d0',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <head>
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="HandheldFriendly" content="True" />
        <meta property="fb:admins" content="100000470641337" />
        <meta property="fb:profile_id" content="100000470641337" />
      </head>
      <body suppressHydrationWarning>
        <SiteAnalytics />
        <Reveal />
        {children}
      </body>
    </html>
  )
}
