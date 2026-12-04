import type { Metadata } from 'next'
import {
  Bricolage_Grotesque,
  Caveat,
  Geist_Mono,
  Newsreader,
} from 'next/font/google'
import ScrollToHome from '@/components/ScrollToHome'
import PortfolioPreloader from '@/components/PortfolioPreloader'
import ThemeInit from '@/components/ThemeInit'
import { ARYAN_IMAGE, SITE_URL } from '@/components/site'
import './globals.css'

const Bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage-grotesque',
  subsets: ['latin'],
})

const NewsreaderSerif = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  style: ['normal', 'italic'],
})

const GeistMonoFont = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const CaveatFont = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Aryan (istmX) — Full-Stack Developer & AI Engineer',
    template: '%s | Aryan (istmX)',
  },
  description:
    'Aryan is the person behind the developer identity istmX. Full-stack developer and AI engineer building ISTMX Skills, ISTMX UI, Crew, CodeCat, and AI-powered developer tools.',
  applicationName: 'Aryan (istmX) Portfolio',
  authors: [{ name: 'Aryan', url: SITE_URL }],
  creator: 'Aryan',
  category: 'technology',
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Aryan (istmX) — Portfolio',
    title: 'Aryan (istmX) — Full-Stack Developer & AI Engineer',
    description:
      'Aryan is the person behind the developer identity istmX. Full-stack developer and AI engineer building ISTMX Skills, ISTMX UI, Crew, CodeCat, and AI-powered developer tools.',
    locale: 'en_IN',
    images: [
      {
        url: ARYAN_IMAGE,
        width: 1024,
        height: 1024,
        alt: 'Portrait of Aryan (istmX)',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aryan (istmX) — Full-Stack Developer & AI Engineer',
    description:
      "I'm Aryan, a full-stack developer and AI engineer working on AI-powered applications, developer tools, and thoughtful software experiences.",
    images: [ARYAN_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    google: 'googlebcdf164ce86ae3d1',
  },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${Bricolage.variable} ${NewsreaderSerif.variable} ${GeistMonoFont.variable} ${CaveatFont.variable} h-full scroll-smooth antialiased motion-reduce:scroll-auto`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground font-display flex min-h-full flex-col overflow-x-clip">
        <ThemeInit />
        <ScrollToHome />
        <PortfolioPreloader />
        {children}
      </body>
    </html>
  )
}
