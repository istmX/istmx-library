import type { Metadata } from 'next'
import {
  Bricolage_Grotesque,
  Caveat,
  Geist_Mono,
  Newsreader,
} from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import ClickSound from '@/components/ClickSound'
import ScrollToHome from '@/components/ScrollToHome'
import PortfolioPreloader from '@/components/PortfolioPreloader'
import ThemeInit from '@/components/ThemeInit'
import {
  ARYAN_IMAGE,
  GITHUB_USERNAME,
  SITE_URL,
  X_USERNAME,
} from '@/components/site'
import './globals.css'

const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE_URL}/#aryan`,
  name: 'Aryan',
  url: SITE_URL,
  image: ARYAN_IMAGE,
  jobTitle: 'AI Engineer and Full-Stack Developer',
  sameAs: [
    `https://github.com/${GITHUB_USERNAME}`,
    `https://x.com/${X_USERNAME}`,
    'https://www.linkedin.com/in/aryan-xf/',
  ],
}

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
    default: 'Aryan | AI Engineer & Full-Stack Developer',
    template: '%s | Aryan',
  },
  description:
    'Aryan is an Indian AI engineer and full-stack developer building web apps, autonomous AI agents, and open-source developer tools.',
  applicationName: 'Aryan',
  authors: [{ name: 'Aryan', url: SITE_URL }],
  creator: 'Aryan',
  category: 'technology',
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Aryan',
    title: 'Aryan | AI Engineer & Full-Stack Developer',
    description:
      'Aryan is an Indian AI engineer and full-stack developer building web apps, autonomous AI agents, and open-source developer tools.',
    locale: 'en_IN',
    images: [
      {
        url: ARYAN_IMAGE,
        width: 1024,
        height: 1024,
        alt: 'Portrait of Aryan',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: `@${X_USERNAME}`,
    creator: `@${X_USERNAME}`,
    title: 'Aryan | AI Engineer & Full-Stack Developer',
    description:
      'Aryan is an Indian AI engineer and full-stack developer building web apps, autonomous AI agents, and open-source developer tools.',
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(PERSON_SCHEMA).replace(/</g, '\\u003c'),
          }}
        />
        <ThemeInit />
        <ClickSound />
        <ScrollToHome />
        <PortfolioPreloader />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
