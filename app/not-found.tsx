import type { Metadata } from 'next'
import Link from 'next/link'
import NotFoundCat from '@/components/NotFoundCat'
import { buttonSizes, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Lost? | Aryan',
  description: 'This page could not be found. Head back to Aryan’s portfolio.',
  robots: { index: false, follow: true },
}

const QUICK_LINKS = [
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Writing', href: '/blogs' },
] as const

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-12">
      {/* Faint background pencil scribbles */}
      <div
        aria-hidden="true"
        className="text-foreground/[0.12] pointer-events-none absolute inset-0 mx-auto max-w-4xl select-none"
      >
        <svg
          viewBox="0 0 80 80"
          fill="none"
          className="absolute top-[14%] left-[8%] hidden size-14 sm:block"
        >
          <path
            d="M28 24c0-10 24-10 24 2 0 9-12 10-12 19"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="40" cy="54" r="1.8" fill="currentColor" />
        </svg>

        <svg
          viewBox="0 0 90 60"
          fill="none"
          className="absolute right-[10%] bottom-[18%] hidden h-12 w-16 sm:block"
        >
          <path
            d="M8 46 Q 36 16, 76 22 M64 13 L 78 22 L 66 32"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <section
        aria-labelledby="lost-title"
        className="relative z-10 flex w-full max-w-3xl flex-col items-center justify-center text-center"
      >
        <div className="relative mb-5 sm:mb-7">
          <NotFoundCat />

          <div
            aria-hidden="true"
            className="text-muted/85 pointer-events-none absolute top-14 -right-32 hidden items-center gap-1.5 select-none md:flex"
          >
            <svg
              viewBox="0 0 28 16"
              fill="none"
              className="text-accent/75 h-3.5 w-6 shrink-0"
            >
              <path
                d="M26 10C18 12 10 9 3 4 M7 3L2.5 4.2L4.2 8.5"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-[family-name:var(--font-handwriting)] text-sm leading-none">
              even the cat has no idea.
            </span>
          </div>
        </div>

        <p className="text-muted font-mono text-[10px] tracking-[0.2em] uppercase">
          404 · page not found
        </p>

        <h1
          id="lost-title"
          className="font-display mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-5xl"
        >
          Did you get{' '}
          <span className="bg-accent/12 text-foreground decoration-accent/65 relative inline-block rounded-sm px-1.5 underline decoration-wavy underline-offset-6">
            lost
          </span>{' '}
          or something?
        </h1>

        <p className="text-muted mt-3 max-w-sm text-sm leading-6 sm:text-base">
          This little corner doesn&apos;t exist. The cat looks just as confused
          as you do.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-5">
          <Link
            href="/"
            className={cn(
              'inline-flex items-center justify-center font-medium tracking-tight',
              buttonVariants.primary,
              buttonSizes.md,
            )}
          >
            Take me home
          </Link>
        </div>

        <nav
          aria-label="Helpful links"
          className="mt-6 flex flex-wrap items-center justify-center gap-4"
        >
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted hover:text-accent focus-visible:outline-accent font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {item.label} →
            </Link>
          ))}
        </nav>
      </section>
    </main>
  )
}
