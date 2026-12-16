'use client'

import { motion, useReducedMotion } from 'motion/react'
import { IconArrowUpRight, IconPlus } from '@tabler/icons-react'

type Testimonial = {
  quote: string
  author: string
  role: string
  url?: string
}

const TESTIMONIALS: Testimonial[] = []

// Update this to your specific X post URL once published.
const FEATURE_POST_URL = 'https://x.com/aryyanx0'

const SPRING_TRANSITION = {
  type: 'spring',
  stiffness: 420,
  damping: 24,
} as const

export default function RedesignTestimonials() {
  const prefersReducedMotion = useReducedMotion()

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

        <div className="min-w-0">
          {TESTIMONIALS.length > 0 ? (
            <ul className="space-y-4">
              {TESTIMONIALS.map((item) => (
                <li key={item.author} className="space-y-1.5">
                  <blockquote className="text-foreground text-sm leading-relaxed sm:text-[15px]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <p className="text-muted text-xs">
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-accent underline underline-offset-4 transition-colors duration-150"
                      >
                        {item.author}
                      </a>
                    ) : (
                      item.author
                    )}{' '}
                    · {item.role}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <motion.a
              href={FEATURE_POST_URL}
              target="_blank"
              rel="noreferrer"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
              transition={SPRING_TRANSITION}
              className="group border-border/75 bg-surface/30 hover:border-accent/45 hover:bg-surface/60 focus-visible:outline-accent relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-dashed p-4 transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 sm:p-5"
            >
              <span
                aria-hidden="true"
                className="font-serif text-foreground/[0.04] pointer-events-none absolute -top-3 right-4 text-8xl leading-none select-none"
              >
                &ldquo;
              </span>

              <div className="flex min-w-0 items-center gap-3.5">
                <span className="border-border/80 bg-surface/70 text-muted group-hover:border-accent/45 group-hover:bg-accent/10 group-hover:text-accent inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-dashed transition-colors duration-150 group-hover:border-solid">
                  <IconPlus
                    aria-hidden="true"
                    size={18}
                    stroke={1.7}
                    className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                  />
                </span>

                <div className="min-w-0 space-y-0.5">
                  <p className="text-foreground group-hover:text-accent text-sm font-medium transition-colors duration-150">
                    No testimonials yet
                  </p>
                  <p className="text-muted text-xs leading-relaxed sm:text-sm">
                    Worked with me or used something from istmX? Share a quick
                    note on X.
                  </p>
                </div>
              </div>

              <span className="border-border/80 bg-background/70 text-foreground group-hover:border-accent/45 group-hover:text-accent relative inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150">
                <span>Be featured here</span>
                <IconArrowUpRight
                  aria-hidden="true"
                  size={13}
                  stroke={1.75}
                  className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                />
              </span>
            </motion.a>
          )}
        </div>
      </div>
    </section>
  )
}
