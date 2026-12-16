import Link from 'next/link'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  HighlightedParagraph,
  MarginNote,
  TitleScribbleUnderline,
} from '@/components/EditorialMarks'
import RedesignNavbar from '@/components/Navbar'
import RedesignFooter from '@/components/footer'
import ProgressiveBlur from '@/components/progressive-blur'
import PixelCat from '@/components/PixelCat'
import ProjectToc from '@/components/ProjectToc'
import { BLOG_POSTS, formatBlogDate, getBlogPost } from '../blogData'
import { ARYAN_IMAGE, SITE_URL, X_USERNAME } from '@/components/site'

type BlogPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) return { title: 'Article not found' }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: {
      type: 'article',
      url: `${SITE_URL}/blogs/${post.slug}`,
      siteName: 'Aryan — Portfolio',
      title: post.title,
      description: post.excerpt,
      locale: 'en_IN',
      images: [post.image ?? ARYAN_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      site: `@${X_USERNAME}`,
      creator: `@${X_USERNAME}`,
      title: post.title,
      description: post.excerpt,
      images: [post.image ?? ARYAN_IMAGE],
    },
  }
}

export default async function BlogPostPage({ params }: BlogPageProps) {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) notFound()

  const articleSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_URL}/blogs/${post.slug}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Writing',
            item: `${SITE_URL}/blogs`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: `${SITE_URL}/blogs/${post.slug}`,
          },
        ],
      },
      {
        '@type': 'BlogPosting',
        '@id': `${SITE_URL}/blogs/${post.slug}#article`,
        headline: post.title,
        description: post.excerpt,
        articleSection: post.category,
        inLanguage: 'en',
        author: { '@id': `${SITE_URL}/#aryan` },
        publisher: { '@id': `${SITE_URL}/#aryan` },
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/blogs/${post.slug}`,
        },
        ...(post.image ? { image: post.image } : {}),
      },
    ],
  }
  const safeArticleSchema = JSON.stringify(articleSchema).replace(
    /</g,
    '\\u003c',
  )

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

  const tocItems = post.sections.map((section) => ({
    id: slugify(section.heading),
    label: section.heading,
  }))

  const currentIndex = BLOG_POSTS.findIndex((p) => p.slug === post.slug)
  const prevPost =
    currentIndex >= 0
      ? BLOG_POSTS[(currentIndex - 1 + BLOG_POSTS.length) % BLOG_POSTS.length]
      : null
  const nextPost =
    currentIndex >= 0
      ? BLOG_POSTS[(currentIndex + 1) % BLOG_POSTS.length]
      : null

  return (
    <main className="min-h-dvh overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeArticleSchema }}
      />
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <RedesignNavbar />
      </div>

      <div className="mx-auto flex w-full max-w-5xl justify-center gap-12 px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
        <aside className="hidden w-40 shrink-0 lg:block">
          <div className="sticky top-12">
            <Link
              href="/blogs"
              className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft size={13} stroke={1.8} aria-hidden="true" />
              <span>Writing</span>
            </Link>

            <ProjectToc items={tocItems} />
          </div>
        </aside>

        <article className="w-full min-w-0 max-w-[65ch]">
          <div className="mb-6 lg:hidden">
            <Link
              href="/blogs"
              className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft size={14} stroke={1.8} aria-hidden="true" />
              <span>Back to writing</span>
            </Link>
          </div>

          <header className="border-border border-b pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                {post.category}
              </p>
              <span className="text-muted font-mono text-xs tabular-nums">
                {post.readTime}
              </span>
            </div>

            <h1 className="font-display text-foreground relative mt-3 inline-block text-2xl font-semibold tracking-tight sm:text-3xl">
              <span>{post.title}</span>
              <TitleScribbleUnderline />
            </h1>

            <p className="text-muted font-secondary mt-3 text-sm italic sm:text-base">
              {post.excerpt}
            </p>

            <div className="text-muted mt-4 flex items-center gap-2 text-xs">
              <Link
                href="/"
                className="text-foreground hover:text-accent font-medium transition-colors"
              >
                Aryan <span className="text-muted">(@aryynx)</span>
              </Link>
              <span aria-hidden="true">·</span>
              <time dateTime={post.publishedAt} className="font-mono tabular-nums">
                {formatBlogDate(post.publishedAt, 'full')}
              </time>
            </div>
          </header>

          <div>
            {post.sections.map((section, index) => {
              const id = slugify(section.heading)
              return (
                <section
                  key={section.heading}
                  id={id}
                  aria-labelledby={`${id}-heading`}
                  className={`relative scroll-mt-10 py-7 ${
                    index === 0 ? '' : 'border-border border-t'
                  }`}
                >
                  <h2
                    id={`${id}-heading`}
                    className="font-display text-foreground text-base font-semibold tracking-tight sm:text-lg"
                  >
                    {section.heading}
                  </h2>
                  <div className="relative mt-3 space-y-3.5">
                    {section.paragraphs?.map((paragraph, pIdx) => (
                      <HighlightedParagraph
                        key={paragraph}
                        text={paragraph}
                        phrases={pIdx === 0 ? section.highlightPhrases : undefined}
                      />
                    ))}
                    {section.marginNote && (
                      <MarginNote note={section.marginNote} variant={index} />
                    )}
                  </div>
                  {section.points && (
                    <ul className="mt-4 space-y-2.5">
                      {section.points.map((point) => (
                        <li
                          key={point}
                          className="text-muted flex items-start gap-2.5 text-sm leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className="bg-accent mt-2 size-1.5 shrink-0 rounded-full"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        </article>
      </div>

      {(prevPost || nextPost) && (
        <nav
          aria-label="Adjacent articles"
          className="mx-auto flex w-full max-w-[700px] items-center justify-between gap-4 px-5 pb-10 text-xs sm:px-8"
        >
          {prevPost ? (
            <Link
              href={`/blogs/${prevPost.slug}`}
              aria-label={`Previous article: ${prevPost.title}`}
              title={prevPost.title}
              className="group text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft
                size={13}
                stroke={1.8}
                aria-hidden="true"
                className="shrink-0 transition-transform group-hover:-translate-x-0.5"
              />
              <span>Previous</span>
            </Link>
          ) : (
            <span />
          )}
          {nextPost ? (
            <Link
              href={`/blogs/${nextPost.slug}`}
              aria-label={`Next article: ${nextPost.title}`}
              title={nextPost.title}
              className="group text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span>Next</span>
              <IconArrowRight
                size={13}
                stroke={1.8}
                aria-hidden="true"
                className="shrink-0 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <RedesignFooter />
      </div>
      <ProgressiveBlur />
      <PixelCat />
    </main>
  )
}
