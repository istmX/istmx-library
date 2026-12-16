'use client'

import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { IconArrowUp, IconArrowUpRight, IconMail } from '@tabler/icons-react'
import { Button, buttonSizes, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import SocialDoodleRow from '@/components/new componest/SocialDoodleRow'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const SIGNATURE_PATH =
  'M1528 221.5c-20.5 4.5-58.5 30.7-107.5 74.3-37.3 33.2-101 94.7-155 149.8-23.1 23.4-43 43-44.2 43.5-1.3.5-11.4 2.9-22.5 5.4-43.7 9.7-107.8 25.9-155.8 39.5-72.4 20.4-149.7 47.8-207 73.3-104.6 46.6-174.4 95.8-177.7 125.1-.5 4-.2 4.8 2.5 7.6 1.7 1.6 3.8 3 4.6 3 2.3 0 5.6-3.7 5.6-6.3 0-7.4 16.3-23.9 41.3-41.9 29-20.9 86.3-50.9 140.7-73.8 82.5-34.6 166.6-61.9 278-90.4 33.8-8.6 64.1-15.7 65.8-15.4 1 .2-10.6 12.9-30.8 33.8-49.1 51-84.6 89.2-132.6 142.5-34.3 38.3-43.3 49.2-45.3 55.7-1.4 4.2-.2 7.8 2.5 7.8.9 0 57.8-56.1 126.4-124.6 68.6-68.6 125.5-125.1 126.5-125.6 1.8-1.1 22.3-5.8 46-10.7 16.5-3.4 36.8-7.6 69.5-14.6 41.5-8.8 67.9-13.9 68.6-13.3.8.9-.9 6.1-7.1 20.8-29.4 70.5-51.8 142.9-58.6 189.9-2.4 16.5-2.5 17-5.2 18.1-1.2.5-12.1 3-24.2 5.6-109.8 23-186.5 42.3-260 65.4-64.4 20.2-113.1 41.9-118.2 52.5-1.6 3.3-1.5 3.6.2 5.5 1 1.1 2.7 2 3.8 2s7-2.4 13.1-5.4c37.5-18.2 105.1-40.4 193.6-63.5 36.1-9.4 150.6-36 166.5-38.6 2.2-.4 7.4-1.5 11.5-2.5s9.3-2 11.5-2.2l4-.3.8 13c1.9 33.1 9.9 59.6 23.3 77.4 5.3 7.1 11.5 12.1 15 12.1 3.4 0 3.6-1.3.9-6.1-13.1-23.3-17.4-37.2-19.6-62.3-1.1-13 .2-37.1 2-38.9 1.5-1.5 151.4-31.4 206.6-41.2 3-.5 3-.5 1 1.4-1.1 1-7.4 6.6-14.1 12.3-48.4 41.4-79.6 74.8-102.4 109.3-18.1 27.5-27.1 53-24.1 67.8 3.5 16.3 19.7 23.6 39.3 17.7 21-6.3 45-23.2 75.2-52.8 39.2-38.6 77.1-89.6 118.1-159 5-8.4 8.9-13.9 10.5-14.7 1.4-.7 12.2-3 24-5 11.8-2.1 26.2-4.6 32-5.6 22.5-3.9 77.1-13.3 133.5-23 32.5-5.5 72.1-12.3 88-15 91.5-15.8 262.2-44.5 307.5-51.8 20.6-3.4 44.5-7.2 53-8.6 93.4-15.1 212.1-31.3 257.9-35 10.6-.9 20.4-2 21.7-2.5 3.4-1.3 3-3.5-.8-5.1-4.7-2-40.5-1.7-62.8.5-62.3 6-143.6 16.7-232.5 30.6-14.3 2.2-31.8 4.9-39 6-30 4.5-106.9 16.9-232 37.5-18.1 3-45.6 7.5-61 10-76.4 12.5-164.4 27.1-193.5 32.1-60 10.2-85.3 14.4-85.7 14s21.1-40.2 22.9-42.4c1.1-1.3 46.9-38.1 63.7-51.2 5.3-4.1 9.1-6.5 8.7-5.4-2 5-2.9 14.5-1.7 18.4 1.6 5.3 6.3 10.6 10.8 12.1 5.5 1.8 14.8.6 22.3-2.8 7.4-3.4 26.3-16 39.2-26 21.4-16.8 28.8-22.3 28.8-21.6 0 .4-.7 3-1.5 5.7s-1.5 7.9-1.5 11.5c.1 11.8 5.2 18.9 15.5 21.2 4.7 1 6.4 1 11.8-.5 11.1-3.1 31.1-15.2 56.2-34.1 6.6-5 14.5-10.9 17.5-13.2l5.6-4-6.4 12.6c-4.1 8.1-6.6 14.3-6.9 17.3-.5 4.4-.3 5 3 8.3 2.8 2.8 4.3 3.5 7.5 3.5 2.3 0 5.1-.4 6.4-.9s10.8-8 21.3-16.7c36.6-30.3 73.7-56.4 83.8-58.9l2.7-.7-2.9 6.5c-5.4 12-10.2 28.5-10.8 37.2-1.7 24.1 14.9 34.5 41.7 26 25-8 67.5-29.7 122-62.3 23.3-14 44.1-27.4 46.1-29.8 1.9-2.3.2-2.9-5.5-1.7-9.1 1.9-17.4 5.7-68.1 30.8-52.5 26-69.8 34.2-84 39.8-12.2 4.9-24.7 8.1-27.9 7.3-2.3-.6-2.6-1.1-2.6-5.4 0-6.2 2.8-16.1 9.7-34 4.3-11.3 5.7-16.4 6.1-21.9.5-7.2.4-7.3-3-10.7-6.6-6.6-14.7-5.9-32.4 2.9-10.9 5.3-33.5 19.7-50.1 31.8-4.8 3.5-10.1 7.3-11.8 8.3l-3 1.9 2.5-4c1.3-2.2 5.4-8.7 9.1-14.5 11.8-18.5 12.8-21.5 8.7-24.4-2.8-2-10.4-2-14.1-.1-1.6.8-6.1 4.3-10 7.8-20.8 18.4-87.2 64.7-105.1 73.3-9.3 4.5-10.6 4.4-10.6-.4 0-5.3 5.5-17.7 14.3-32.7 8.9-15 9.3-17.2 4.3-22-3.4-3.2-10.4-5.3-12.8-3.9-.5.3-2.9-1.2-5.1-3.4-9-8.8-21.8-11-38-6.4-20.2 5.7-35.4 15.6-94.7 61.7-28.9 22.4-37.2 28.6-37.7 28.2-.2-.3 5-11 11.5-23.9s12.7-26.4 13.7-30c1.6-6.1 1.6-6.7 0-10.1-2.2-4.8-7.3-7.1-13.3-6.3-8.8 1.2-25.3 13.2-76.7 56.2-33.3 27.8-43.5 36-43.5 34.8 0-.4 2.9-6.2 6.4-12.8 7-13.4 18.4-31.6 29.5-47.5 9.4-13.5 9.8-14.4 7.7-17.5-1.8-2.8-6.8-4.2-11.8-3.2-1.8.3-9 4.4-15.9 9-13.5 8.9-33.5 19.5-42.7 22.7-7.7 2.6-15.6 2.7-19 .2-1.5-1.1-5.4-5.7-8.7-10.3s-8-9.8-10.3-11.5c-4.1-2.8-4.9-3-13.6-3-8.9 0-9.6.2-17.7 4.2-10.3 5.2-18.6 11.4-31.3 23.4-5.3 5-9.6 8.9-9.6 8.7 0-.5 2.8-8.9 5.4-16.6 3.2-9.1 3.4-14.2.5-16.8-2.6-2.3-8.7-2.4-12.1-.2-3.3 2.2-11.2 17.7-22.1 43.3-18.8 44.4-23.7 58.4-22.4 63.7 1.4 5.6 9.9 7.8 16.5 4.4 3.6-1.9 6.4-5.4 17.2-21.6 18.2-27.4 33.2-45.7 47.2-58 14.4-12.5 25.1-17.8 30.1-15 1.2.6 4.4 4.1 7.1 7.6 9.1 12.1 16.6 16.4 28.1 16.4 9.1 0 15.6-1.8 27.2-7.5 5.7-2.8 10.3-4.9 10.3-4.6 0 .2-2 3.9-4.5 8.2-8.8 15.2-15.6 32.1-17 41.6-.9 7 .8 12.4 5 16.2 3.1 2.7 4.3 3.1 9.3 3.1 9.9 0 17.5-4.7 42.1-25.9 7.4-6.4 18.4-15.8 24.5-21 6.1-5.1 14.3-12.1 18.1-15.5 8.8-7.8 27.2-22.6 28-22.6.7 0-5.1 11.1-19.9 38.4-15 27.5-19.2 34.8-22.3 38.3-2.7 3-58.6 45.7-70.8 54-5.4 3.7-7.2 4.3-18.5 6.3-32.8 5.6-128.6 24.1-188.8 36.5-17.1 3.6-31.9 6.5-32.8 6.5-2.3 0-1.5-4.9 5.1-30.5 11.8-46.2 34.1-108.1 63.6-176.9 5.8-13.6 10.1-22.3 11.4-23.1 2.9-1.9 63.3-12.6 118-21 33.3-5.1 62.3-8.8 81-10.5 34.2-3 36-3.4 33.6-7.8-1.8-3.5-10-5.3-26.7-5.9-31.1-1.2-80 4.2-164.3 18.2-18.4 3-33.6 5.4-33.8 5.1-.6-.5 15.4-36.6 40.2-90.6 37-80.6 41.5-91.3 44-103.7.8-3.9-1-10.8-3.8-14.7-4.1-5.8-14.9-8.4-25.7-6.1m-.9 26.7c-4.1 9.5-11.4 25.3-20.1 43.8-13.6 28.8-27.9 60.3-49.2 108-10.4 23.4-19.3 42.9-19.7 43.3-.5.5-17.2 4.2-37.2 8.3-31.4 6.4-124.1 25.5-130.6 26.9-1.3.3-2.3.1-2.3-.4 0-1.7 116.5-117.6 143.5-142.7 50.7-47.2 79.5-71.1 101.5-84 14.9-8.8 16.7-9.2 14.1-3.2M1903 474.8c1.3 1 2 2.4 1.6 3-1.6 2.6-38.2 30.9-58 44.9-14.4 10.1-27 17.7-28.6 17.1-1.5-.5 4.4-12.3 10-19.7 10.3-13.8 29.1-30.3 44.8-39.3 12.9-7.4 25.4-9.8 30.2-6m-230.5 155.1c-2.5 4.5-3.1 5-7.2 5.6-2.5.3-4.7.5-4.9.3-.4-.5 12.8-10.8 13.9-10.8.5 0-.4 2.2-1.8 4.9m-18.2 31.8c-17.8 31.9-55.5 87.6-77.7 114.8-39.2 48-78.3 80.7-99.6 83.2-4.3.5-5.1.3-7.4-2-5.2-5.2-2.6-17.5 7.8-38.2 8.4-16.5 16.9-29.6 30-45.9 10-12.6 32.3-37.2 40.3-44.6 27.5-25.6 43.8-40 60.8-53.5 19.4-15.5 18.7-15.2 33.1-17.9 18.2-3.4 17.2-3.8 12.7 4.1'

function AryanSignatureSvg({ replayKey }: { replayKey: number }) {
  const prefersReducedMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const isInView = useInView(containerRef, { once: true, amount: 'some' })
  const shouldShow = Boolean(prefersReducedMotion || isInView)

  return (
    <div ref={containerRef} className="w-56 sm:w-72">
      <motion.div
        key={replayKey}
        initial={
          prefersReducedMotion
            ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
            : { clipPath: 'inset(0 100% 0 0)', opacity: 0.45 }
        }
        animate={
          shouldShow
            ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
            : { clipPath: 'inset(0 100% 0 0)', opacity: 0.45 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 1.35, ease: EASE_OUT }
        }
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 3258 1086"
          className="text-foreground block aspect-[3/1] w-full overflow-visible"
        >
          <path d={SIGNATURE_PATH} fill="currentColor" />
        </svg>
      </motion.div>
    </div>
  )
}

export default function RedesignFooter() {
  const prefersReducedMotion = useReducedMotion()
  const [sigKey, setSigKey] = useState(0)

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <div>
      {/* Quote section */}
      <section
        aria-label="Personal quote"
        className="border-border/50 border-t py-10 sm:py-12"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
          <div>
            <p className="text-muted text-sm font-normal">Quote</p>
          </div>

          <div className="relative">
            <span
              aria-hidden="true"
              className="font-serif text-foreground/[0.04] pointer-events-none absolute -top-5 right-0 text-8xl leading-none select-none"
            >
              &ldquo;
            </span>
            <blockquote className="font-serif text-xl leading-[1.4] tracking-tight italic sm:text-2xl">
              <span className="text-foreground/65 block">
                when death takes my hand
              </span>
              <span className="text-foreground/65 block">
                i will hold you with the other
              </span>
              <span className="text-foreground block">
                and promise to find you
              </span>
              <span className="text-foreground/65 block">
                in every lifetime
              </span>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Final CTA section */}
      <section
        id="contact"
        aria-labelledby="final-cta-heading"
        className="border-border/50 border-t py-10 sm:py-12"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
          <div>
            <h2
              id="final-cta-heading"
              className="text-muted text-sm font-normal"
            >
              Let&apos;s talk
            </h2>
          </div>

          <div className="min-w-0 space-y-5">
            <div className="space-y-2">
              <p className="font-display text-foreground text-xl font-semibold tracking-tight sm:text-2xl">
                Have a project, role, or idea in mind?
              </p>
              <p className="text-muted max-w-lg text-sm leading-relaxed sm:text-[15px]">
                I&apos;m open to AI engineering &amp; full-stack roles,
                freelance builds, or just talking shop.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                color="#3073f0"
                onClick={() => {
                  window.location.href = 'mailto:xparyan68@gmail.com'
                }}
                className="h-9 gap-1.5 px-4 text-xs"
              >
                <IconMail size={14} stroke={1.8} aria-hidden="true" />
                <span>Let&apos;s talk</span>
              </Button>

              <a
                href="/Aryan-Resume.pdf"
                target="_blank"
                rel="noreferrer"
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs transition-colors',
                  buttonVariants.outline,
                  buttonSizes.sm,
                  'border-border bg-surface/50 text-muted hover:border-accent/40 hover:bg-surface hover:text-accent h-9 px-3.5',
                )}
              >
                <span>Resume</span>
                <IconArrowUpRight size={13} stroke={1.8} aria-hidden="true" />
              </a>
            </div>

            <SocialDoodleRow className="flex items-center gap-1.5 pt-2 pb-6" />
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer
        aria-label="Footer"
        className="border-border/50 relative overflow-hidden border-t pt-12 pb-28 sm:pt-14 sm:pb-32"
      >
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div className="max-w-lg space-y-3">
            <p className="font-display text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
              Thanks for{' '}
              <span className="font-serif text-accent font-normal italic">
                visiting.
              </span>
            </p>
            <p className="text-muted text-sm leading-relaxed">
              I&apos;m still learning, breaking things, and shipping whatever
              feels worth building. If something here sparked an idea or made
              you smile, I am happy to work with you and happy to chat and talk
              with you if you want.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <button
              type="button"
              onClick={() => setSigKey((k) => k + 1)}
              aria-label="Aryan signature — click to replay"
              className="focus-visible:outline-accent -ml-3 inline-block cursor-pointer rounded-xl p-1 transition-opacity hover:opacity-80 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 sm:ml-0"
            >
              <AryanSignatureSvg replayKey={sigKey} />
            </button>
          </div>
        </div>

        <div className="border-border/40 mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-xs">
          <p className="text-muted/80 font-mono text-[11px] tabular-nums">
            &copy; {new Date().getFullYear()} Aryan · India
          </p>

          <motion.button
            type="button"
            onClick={scrollToTop}
            whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            className="text-muted hover:text-foreground focus-visible:outline-accent group inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-1 transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span>Back to top</span>
            <IconArrowUp
              aria-hidden="true"
              size={13}
              stroke={1.75}
              className="transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
            />
          </motion.button>
        </div>
      </footer>
    </div>
  )
}
