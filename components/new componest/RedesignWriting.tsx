import Link from 'next/link'
import { IconArrowRight } from '@tabler/icons-react'
import { BLOG_POSTS, formatBlogDate } from '@/app/blogs/blogData'
import { ScribbleBadge } from '@/components/new componest/RedesignProjects'

export default function RedesignWriting() {
  const featured = BLOG_POSTS.filter((post) => post.featuredOnHome).slice(0, 5)
  const posts = featured.length > 0 ? featured : BLOG_POSTS.slice(0, 5)

  return (
    <section
      id="writing"
      aria-labelledby="writing-heading"
      className="border-border/50 border-t py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <h2 id="writing-heading" className="text-muted text-sm font-normal">
            Writing
          </h2>
        </div>

        <div>
          <ul className="space-y-1.5">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blogs/${post.slug}`}
                  className="hover:bg-surface/55 focus-visible:outline-accent group -mx-2.5 flex items-baseline justify-between gap-4 rounded-lg px-2.5 py-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span className="flex min-w-0 items-baseline gap-2 text-sm sm:text-[15px]">
                    <span className="text-foreground group-hover:text-accent truncate font-medium transition-colors duration-150">
                      {post.title}
                    </span>
                    {post.isNew && (
                      <ScribbleBadge label="New" tone="accent" variant="oval" />
                    )}
                  </span>

                  <time
                    dateTime={post.publishedAt}
                    className="text-muted shrink-0 font-mono text-xs tabular-nums"
                  >
                    {formatBlogDate(post.publishedAt, 'full')}
                  </time>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/blogs"
            className="text-muted hover:text-foreground focus-visible:outline-accent mt-4 inline-flex items-center gap-1 rounded text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span>All {BLOG_POSTS.length} articles</span>
            <IconArrowRight aria-hidden="true" size={14} stroke={1.75} />
          </Link>
        </div>
      </div>
    </section>
  )
}
