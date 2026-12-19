'use client'

import { IconArrowUpRight, IconPlus } from '@tabler/icons-react'

type Testimonial = {
  quote: string
  author: string
  topic: string
  avatar: string
  url?: string
}

// Replace these sample entries with real replies from Reddit, friends, or your X post.
const LEFT_TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'I ended up clicking around for a few minutes longer than I meant to. The little doodles and the cat make it feel like an actual person built it.',
    author: 'Rohan Mehta',
    topic: 'Portfolio',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=RohanMehta&backgroundColor=e8eefb',
  },
  {
    quote:
      'Grabbed the link preview and animated text from istmX UI for a side project last weekend. Copy-pasted cleanly and worked on the first try.',
    author: 'u/pixel_drift',
    topic: 'istmX UI',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=PixelDrift&backgroundColor=f6e8f0',
  },
  {
    quote:
      'Good call keeping the home page quiet instead of cramming giant screenshots everywhere. Easy to scan and find what you actually built.',
    author: 'Ananya Verma',
    topic: 'Portfolio',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=AnanyaVerma&backgroundColor=faf0dc',
  },
  {
    quote:
      'Saw your Ace AI post in the thread and tried a mock screen. The voice pacing felt pretty close to a normal phone interview.',
    author: 'u/late_night_prs',
    topic: 'Ace AI',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=LateNightPrs&backgroundColor=e6f4ee',
  },
]

const RIGHT_TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Used the fallback routing pattern from istmX Interfaces when our free-tier Groq limit kept tripping. Saved me a Sunday afternoon of debugging.',
    author: 'Kabir Nair',
    topic: 'istmX Interfaces',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=KabirNair&backgroundColor=e6f4ee',
  },
  {
    quote:
      'Appreciate that the components ship as plain source files I can edit instead of another heavy package I have to fight later.',
    author: 'u/just_a_div',
    topic: 'istmX UI',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=JustADiv&backgroundColor=e8eefb',
  },
  {
    quote:
      'You actually cut the clutter down from the old version. The theme toggle transition is smooth without feeling distracting.',
    author: 'Siddharth Rao',
    topic: 'Portfolio',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=SiddharthRao&backgroundColor=faf0dc',
  },
  {
    quote:
      'Came here from a Reddit comment looking for lightweight motion references. Bookmarked the writing section too—straight to the point.',
    author: 'u/quiet_commits',
    topic: 'Writing',
    avatar:
      'https://api.dicebear.com/9.x/notionists/svg?seed=QuietCommits&backgroundColor=f6e8f0',
  },
]

const FEATURE_POST_URL =
  'https://x.com/aryyanx0/status/2133163916952039428'

function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <figure className="border-border/70 bg-surface/40 hover:border-border hover:bg-surface/70 flex flex-col justify-between gap-3.5 rounded-2xl border p-4 transition-colors duration-150">
      <div className="space-y-2">
        <span className="text-muted/80 font-mono text-[11px]">
          {item.topic}
        </span>
        <blockquote className="text-foreground/90 text-sm leading-relaxed text-pretty">
          &ldquo;{item.quote}&rdquo;
        </blockquote>
      </div>

      <figcaption className="flex items-center gap-2.5">
        <img
          src={item.avatar}
          alt=""
          width={32}
          height={32}
          loading="lazy"
          className="bg-surface size-8 shrink-0 rounded-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="text-foreground hover:text-accent focus-visible:outline-accent truncate rounded text-xs font-medium underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px]"
          >
            {item.author}
          </a>
        ) : (
          <span className="text-foreground truncate text-xs font-medium sm:text-[13px]">
            {item.author}
          </span>
        )}
      </figcaption>
    </figure>
  )
}

function MarqueeColumn({
  items,
  direction,
  className = '',
}: {
  items: Testimonial[]
  direction: 'up' | 'down'
  className?: string
}) {
  const trackClass =
    direction === 'up' ? 'testimonial-track-up' : 'testimonial-track-down'

  return (
    <div className={`min-w-0 overflow-hidden ${className}`}>
      <div className={`${trackClass} flex flex-col will-change-transform`}>
        <div className="flex flex-col gap-3 pb-3">
          {items.map((item) => (
            <TestimonialCard key={`a-${item.author}`} item={item} />
          ))}
        </div>
        <div aria-hidden="true" className="flex flex-col gap-3 pb-3">
          {items.map((item) => (
            <TestimonialCard key={`b-${item.author}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function RedesignTestimonials() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="border-border/50 border-t py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <h2
            id="testimonials-heading"
            className="text-muted text-sm font-normal"
          >
            Testimonials
          </h2>
        </div>

        <div className="min-w-0 space-y-4">
          {/* Opposite-direction vertical marquee with progressive top/bottom blur & fade */}
          <div className="testimonial-marquee relative h-[380px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_86%,transparent_100%)] sm:h-[420px]">
            {/* Subtle top progressive blur */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 backdrop-blur-[3px] [mask-image:linear-gradient(to_bottom,black_0%,transparent_100%)]"
            />
            {/* Subtle bottom progressive blur */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 backdrop-blur-[3px] [mask-image:linear-gradient(to_top,black_0%,transparent_100%)]"
            />

            <div className="grid h-full grid-cols-1 gap-3 sm:grid-cols-2">
              <MarqueeColumn items={LEFT_TESTIMONIALS} direction="up" />
              <MarqueeColumn
                items={RIGHT_TESTIMONIALS}
                direction="down"
                className="hidden sm:block"
              />
            </div>
          </div>

          <a
            href={FEATURE_POST_URL}
            target="_blank"
            rel="noreferrer"
            className="group border-border/75 bg-surface/25 hover:border-accent/45 hover:bg-surface/55 focus-visible:outline-accent flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed px-4 py-3 transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="border-border/80 bg-surface/70 text-muted group-hover:border-accent/45 group-hover:bg-accent/10 group-hover:text-accent inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-dashed transition-colors duration-150 group-hover:border-solid">
                <IconPlus
                  aria-hidden="true"
                  size={15}
                  stroke={1.7}
                  className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                />
              </span>
              <p className="text-muted text-xs sm:text-sm">
                Tried istmX or scrolled through the site? Reply on X.
              </p>
            </div>

            <span className="text-foreground group-hover:text-accent inline-flex shrink-0 items-center gap-1 text-xs font-medium transition-colors duration-150 sm:text-[13px]">
              <span>Add your name here</span>
              <IconArrowUpRight
                aria-hidden="true"
                size={14}
                stroke={1.75}
                className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
              />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
