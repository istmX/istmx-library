import type { Metadata } from 'next'
import Contanier from '@/app/portfolio-components/Contanier'
import ScrollBlur from '@/app/portfolio-components/ScrollBlur'
import MigrationBanner from '@/app/portfolio-components/MigrationBanner'
import { LIBRARY_ITEMS } from '@/app/portfolio-components/library/library-items'
import { ARYAN_IMAGE, SITE_URL, UI_LIBRARY_URL } from '@/app/portfolio-components/site'

export const metadata: Metadata = {
  title: 'ISTMX Component Library — Editable React Components',
  description:
    'Explore ISTMX, Aryan’s (istmX) source-first React component library. Browse editable components with live previews, installation commands, usage examples, and API references.',
  alternates: { canonical: `${UI_LIBRARY_URL}/library` },
  robots: { index: false, follow: false },
  authors: [{ name: 'Aryan', url: SITE_URL }],
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/library`,
    siteName: 'Aryan (istmX) — Portfolio',
    title: 'ISTMX Component Library — Editable React Components',
    description:
      'Source-first React components by Aryan (istmX), with editable code, live previews, installation instructions, and API documentation.',
    locale: 'en_IN',
    images: [
      { url: ARYAN_IMAGE, alt: 'Aryan (istmX), creator of ISTMX' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ISTMX Component Library — Editable React Components',
    description:
      'Browse editable React components with source code, previews, and documentation by Aryan.',
    images: [ARYAN_IMAGE],
  },
}

export default function LibraryPage() {
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/library#page`,
    name: 'ISTMX Component Library',
    description: metadata.description,
    url: `${SITE_URL}/library`,
    author: { '@id': `${SITE_URL}/#aryan` },
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: LIBRARY_ITEMS.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: `${SITE_URL}/library/${item.slug}`,
      })),
    },
  }
  const safeCollectionSchema = JSON.stringify(collectionSchema).replace(
    /</g,
    '\\u003c',
  )

  return (
    <>
      <main className="min-h-dvh">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeCollectionSchema }}
        />
        <Contanier>
          <MigrationBanner />
        </Contanier>
      </main>
      <ScrollBlur />
    </>
  )
}
