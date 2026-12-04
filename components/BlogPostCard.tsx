import Link from 'next/link'
import { formatBlogDate, type BlogPost } from '@/app/blogs/blogData'

type BlogPostCardProps = {
  post: BlogPost
  index?: number
  showCategory?: boolean
}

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

export default function BlogPostCard({
  post,
  showCategory = true,
}: BlogPostCardProps) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex items-baseline gap-4 py-3 transition-colors sm:gap-6"
    >
      <span className="text-muted w-20 shrink-0 text-xs sm:w-28">
        {showCategory ? post.category : ''}
      </span>
      <span className="border-border/60 flex min-w-0 flex-1 items-baseline justify-between gap-4 border-b pb-3 group-last:border-b-0">
        <span className="min-w-0 flex-1">
          <span className="text-foreground group-hover:text-accent text-sm font-medium tracking-tight transition-colors sm:text-[15px]">
            {post.isNew && <NewScribbleBadge />}
            {post.title}
          </span>
          <span className="text-muted mt-1 block line-clamp-1 text-xs">
            {post.excerpt}
          </span>
        </span>
        <span className="text-muted shrink-0 font-mono text-xs tabular-nums">
          {formatBlogDate(post.publishedAt, 'short')}
        </span>
      </span>
    </Link>
  )
}
