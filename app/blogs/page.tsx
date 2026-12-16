import type { Metadata } from 'next'
import RedesignNavbar from '@/components/Navbar'
import RedesignFooter from '@/components/footer'
import ProgressiveBlur from '@/components/progressive-blur'
import PixelCat from '@/components/PixelCat'
import BlogPostCard from '@/components/BlogPostCard'
import { BLOG_POSTS } from './blogData'
import { ARYAN_IMAGE, SITE_URL, X_USERNAME } from '@/components/site'

export const metadata: Metadata = {
  title: 'Writing & Technical Notes',
  description:
    'Practical articles by Aryan on AI agents, Python, FastAPI, backend engineering, full-stack development, and mobile apps.',
  alternates: { canonical: '/blogs' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/blogs`,
    title: 'Writing on AI and Software Engineering | Aryan',
    description:
      'Practical notes on AI agents, Python, FastAPI, backend systems, and product development.',
    siteName: 'Aryan',
    locale: 'en_IN',
    images: [ARYAN_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    site: `@${X_USERNAME}`,
    creator: `@${X_USERNAME}`,
    title: 'Writing on AI and Software Engineering | Aryan',
    description:
      'Practical notes on AI agents, Python, FastAPI, backend systems, and product development.',
    images: [ARYAN_IMAGE],
  },
}

export default function BlogsPage() {
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Writing on AI and Software Engineering | Aryan',
    description:
      'Practical articles on AI agents, Python, FastAPI, backend systems, full-stack development, and mobile apps.',
    url: `${SITE_URL}/blogs`,
    inLanguage: 'en',
    author: { '@id': `${SITE_URL}/#aryan` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: BLOG_POSTS.map((post, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: post.title,
        url: `${SITE_URL}/blogs/${post.slug}`,
      })),
    },
  }
  const safeCollectionSchema = JSON.stringify(collectionSchema).replace(
    /</g,
    '\\u003c',
  )

  return (
    <main className="min-h-dvh">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeCollectionSchema }}
      />
      <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 sm:px-8">
        <RedesignNavbar />
        <section
          aria-labelledby="all-blogs-heading"
          className="pt-10 pb-16 sm:pt-14 sm:pb-20"
        >
          <div className="border-border mb-8 border-b pb-6">
            <div className="flex items-baseline justify-between gap-4">
              <h1
                id="all-blogs-heading"
                className="font-display text-foreground text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Writing
              </h1>
              <span className="text-muted font-mono text-xs tabular-nums">
                {String(BLOG_POSTS.length).padStart(2, '0')} articles
              </span>
            </div>
            <p className="text-muted font-secondary mt-2 max-w-[60ch] text-sm italic sm:text-base">
              Field notes on building AI agents that get useful work done, the
              products around them, and the developer tools I make along the
              way.
            </p>
          </div>
          <ul>
            {BLOG_POSTS.map((post, index) => {
              const prevCategory =
                index > 0 ? BLOG_POSTS[index - 1].category : null
              return (
                <li key={post.slug}>
                  <BlogPostCard
                    post={post}
                    index={index}
                    showCategory={post.category !== prevCategory}
                  />
                </li>
              )
            })}
          </ul>
        </section>
        <RedesignFooter />
      </div>
      <ProgressiveBlur />
      <PixelCat />
    </main>
  )
}
