'use client'

import Link from 'next/link'
import { IconArrowRight, IconMail } from '@tabler/icons-react'
import { Button, buttonSizes, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function ClosingCta() {
  return (
    <section
      aria-labelledby="closing-cta-heading"
      className="border-border border-t py-12 sm:py-14"
    >
      <h2
        id="closing-cta-heading"
        className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
      >
        Say hello
      </h2>

      <p className="font-display text-foreground mt-2.5 text-xl font-semibold tracking-tight sm:text-2xl">
        Have a project, role, or idea in mind?
      </p>

      <p className="text-muted font-secondary mt-2 max-w-md text-sm italic sm:text-[15px]">
        I&apos;m open to AI engineering &amp; frontend internships, freelance
        builds, or just talking shop.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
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
          <span>Email me</span>
        </Button>

        <Link
          href="/about"
          className={cn(
            'inline-flex items-center gap-1.5 font-mono text-xs transition-colors',
            buttonVariants.outline,
            buttonSizes.sm,
            'border-border bg-surface/50 text-muted hover:border-accent/40 hover:bg-surface hover:text-accent h-9 px-3.5',
          )}
        >
          <span>About me</span>
          <IconArrowRight size={13} stroke={1.8} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
