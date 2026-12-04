import Link from 'next/link'
import { IconArrowRight } from '@tabler/icons-react'
import { BLOG_POSTS, formatBlogDate } from '@/app/blogs/blogData'
import MarginScribbles from './MarginScribbles'

function NewScribbleBadge() {
  return (
    <span className="text-accent font-secondary relative mr-2 inline-flex items-center px-2 py-0.5 align-baseline text-xs font-medium italic">
      <span>New</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 62 28"
        fill="none"
        className="text-accent/80 pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d="M5 16C4 8 18 3 33 4c16 1 25 6 24 12-1 7-14 10-30 9C13 24 4 20 8 11"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export default function BlogsSection() {
  const featuredPosts = BLOG_POSTS.filter((post) => post.featuredOnHome).slice(
    0,
    5,
  )

  return (
    <section
      id="blogs"
      aria-labelledby="blogs-heading"
      className="border-border relative border-b py-10"
    >
      <MarginScribbles section="writing" />
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2
          id="blogs-heading"
          className="text-muted text-sm font-medium tracking-tight"
        >
          Writing
        </h2>
        <Link
          href="/blogs"
          className="text-muted hover:text-accent focus-visible:outline-accent inline-flex shrink-0 items-center gap-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          All articles
          <IconArrowRight size={13} stroke={1.8} aria-hidden="true" />
        </Link>
      </div>

      <ul>
        {featuredPosts.map((post, index) => {
          const prevCategory =
            index > 0 ? featuredPosts[index - 1].category : null
          const showCategory = post.category !== prevCategory

          return (
            <li key={post.slug}>
              <Link
                href={`/blogs/${post.slug}`}
                className="group flex items-baseline gap-4 py-2.5 transition-colors sm:gap-6"
              >
                <span className="text-muted w-20 shrink-0 text-xs tabular-nums sm:w-24">
                  {showCategory ? post.category : ''}
                </span>
                <span className="border-border/60 flex min-w-0 flex-1 items-baseline justify-between gap-4 border-b pb-2.5 group-last:border-b-0 group-last:pb-0">
                  <span className="min-w-0 text-foreground group-hover:text-accent text-sm font-medium tracking-tight transition-colors">
                    {post.isNew && <NewScribbleBadge />}
                    {post.title}
                  </span>
                  <span className="text-muted shrink-0 font-mono text-xs tabular-nums">
                    {formatBlogDate(post.publishedAt, 'short')}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
