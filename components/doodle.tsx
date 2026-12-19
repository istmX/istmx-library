'use client'

/**
 * doodle.tsx
 * Hand-drawn annotations for a portfolio: handwritten notes with curly arrows,
 * wavy underlines, and sketchy badges.
 *
 * - React + Tailwind CSS + Motion (`npm i motion`)
 * - Light/dark aware: every colour is a Tailwind `text-*` / `dark:text-*` pair.
 * - Nothing floats: every doodle is either a child of the element it points at
 *   (`<Doodle>` wraps its target and anchors to its corners/edges) or sits in
 *   normal text flow (`<DoodleNote>`, `<DoodleUnderline>`, `<DoodleBadge>`).
 */

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const cx = (...a: (string | false | null | undefined)[]) =>
  a.filter(Boolean).join(' ')

const handFont = {
  fontFamily:
    "var(--font-handwriting), var(--font-hand), 'Caveat', 'Kalam', 'Comic Sans MS', cursive",
} as const

export type DoodleTone = 'blue' | 'green' | 'amber' | 'rose' | 'muted'

// Static strings so Tailwind's scanner picks every class up.
const TEXT: Record<DoodleTone, string> = {
  blue: 'text-blue-600 dark:text-blue-400',
  green: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  rose: 'text-rose-500 dark:text-rose-400',
  muted: 'text-neutral-500 dark:text-neutral-400',
}

const TINT: Record<DoodleTone, string> = {
  blue: 'bg-blue-500/10',
  green: 'bg-emerald-500/10',
  amber: 'bg-amber-500/10',
  rose: 'bg-rose-500/10',
  muted: 'bg-neutral-500/10',
}

/** Shared "draw the stroke when it scrolls into view" behaviour. */
function useDraw(delay = 0, duration = 0.7) {
  const reduce = useReducedMotion()
  return {
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, margin: '-8% 0px' },
    transition: {
      pathLength: { duration, delay, ease: 'easeInOut' as const },
      opacity: { duration: 0.01, delay },
    },
  }
}

/* ------------------------------------------------------------------ */
/* Hand-drawn arrow                                                    */
/* ------------------------------------------------------------------ */

export type ArrowDir = 'up-left' | 'up-right' | 'down-left' | 'down-right'

// Base arrow points UP-LEFT (tip at 8,8). Other directions are mirrored.
const FLIP: Record<ArrowDir, string> = {
  'up-left': '',
  'up-right': '-scale-x-100',
  'down-left': '-scale-y-100',
  'down-right': '-scale-100',
}

export function DoodleArrow({
  dir = 'up-left',
  delay = 0.2,
  className,
}: {
  dir?: ArrowDir
  delay?: number
  className?: string
}) {
  const stem = useDraw(delay, 0.6)
  const head = useDraw(delay + 0.5, 0.25)
  return (
    <svg
      aria-hidden
      viewBox="0 0 56 44"
      fill="none"
      className={cx('h-8 w-10 shrink-0 overflow-visible', FLIP[dir], className)}
    >
      <motion.path
        d="M52 40 C50 25 37 11 9 8"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        {...stem}
      />
      <motion.path
        d="M9 8 Q15 6 20 2 M9 8 Q14 12 18 17"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...head}
      />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* DoodleNote: handwritten label + arrow, in normal flow               */
/* ------------------------------------------------------------------ */

export function DoodleNote({
  children,
  dir = 'up-left',
  tone = 'muted',
  arrow = true,
  className,
}: {
  children: ReactNode
  /** Direction the arrow points. */
  dir?: ArrowDir
  tone?: DoodleTone
  arrow?: boolean
  className?: string
}) {
  const reduce = useReducedMotion()
  const arrowFirst = dir.endsWith('left')
  const pointsUp = dir.startsWith('up')

  const arrowEl = arrow ? <DoodleArrow dir={dir} /> : null

  return (
    <motion.span
      aria-hidden
      initial={reduce ? false : { opacity: 0, y: pointsUp ? 4 : -4 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={handFont}
      className={cx(
        'pointer-events-none inline-flex gap-1 whitespace-nowrap select-none',
        pointsUp ? 'items-end' : 'items-start',
        TEXT[tone],
        className,
      )}
    >
      {arrowFirst && arrowEl}
      <span className="text-[15px] leading-none tracking-wide italic">
        {children}
      </span>
      {!arrowFirst && arrowEl}
    </motion.span>
  )
}

/* ------------------------------------------------------------------ */
/* Doodle: wraps a target and anchors a note to it                     */
/* ------------------------------------------------------------------ */

export type DoodlePlacement =
  // outside the corners, arrow tip touches the corner
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  // flush with an edge, arrow points at the target's edge
  | 'above-start'
  | 'above-end'
  | 'below-start'
  | 'below-end'

const PLACE: Record<DoodlePlacement, { pos: string; dir: ArrowDir }> = {
  'top-left': { pos: 'bottom-full right-full -mb-1 -mr-1', dir: 'down-right' },
  'top-right': { pos: 'bottom-full left-full -mb-1 -ml-1', dir: 'down-left' },
  'bottom-left': { pos: 'top-full right-full -mt-1 -mr-1', dir: 'up-right' },
  'bottom-right': { pos: 'top-full left-full -mt-1 -ml-1', dir: 'up-left' },
  'above-start': { pos: 'bottom-full left-0', dir: 'down-right' },
  'above-end': { pos: 'bottom-full right-0', dir: 'down-left' },
  'below-start': { pos: 'top-full left-0', dir: 'up-left' },
  'below-end': { pos: 'top-full right-0', dir: 'up-right' },
}

export function Doodle({
  children,
  label,
  placement = 'bottom-right',
  tone = 'muted',
  block = false,
  showOnMobile = false,
  className,
  noteClassName,
}: {
  /** The element the doodle is attached to. */
  children: ReactNode
  /** The handwritten text. */
  label: ReactNode
  placement?: DoodlePlacement
  tone?: DoodleTone
  /** Use a block-level wrapper (full-width rows). Default is inline-flex. */
  block?: boolean
  /** Notes are hidden under `sm` by default so they never overflow phones. */
  showOnMobile?: boolean
  className?: string
  /** Tweak the note's offset, e.g. "ml-2 mt-1". */
  noteClassName?: string
}) {
  const { pos, dir } = PLACE[placement]
  return (
    <span
      className={cx('relative', block ? 'block' : 'inline-flex', className)}
    >
      {children}
      <span
        aria-hidden
        className={cx(
          'pointer-events-none absolute z-10',
          pos,
          !showOnMobile && 'max-sm:hidden',
          noteClassName,
        )}
      >
        <DoodleNote dir={dir} tone={tone}>
          {label}
        </DoodleNote>
      </span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* DoodleUnderline: wavy underline attached under inline text          */
/* ------------------------------------------------------------------ */

// Deterministic wobble so it looks hand-drawn but never shifts on re-render.
const WAVE = (() => {
  let d = 'M0 4 Q2.5 0.5 5 4'
  for (let i = 2; i <= 20; i++) {
    d += ` T${i * 5} ${(4 + Math.sin(i * 2.3) * 0.7).toFixed(2)}`
  }
  return d
})()

export function DoodleUnderline({
  children,
  tone = 'blue',
  highlight = true,
  className,
}: {
  children: ReactNode
  tone?: DoodleTone
  /** Soft tinted chip behind the text. */
  highlight?: boolean
  className?: string
}) {
  const draw = useDraw(0.1, 0.8)
  return (
    <span
      className={cx(
        'relative inline-block rounded px-1 pb-0.5',
        highlight && TINT[tone],
        TEXT[tone],
        className,
      )}
    >
      <span className="text-neutral-900 dark:text-neutral-100">{children}</span>
      <svg
        aria-hidden
        viewBox="0 0 100 8"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-x-0 -bottom-1 h-2 w-full overflow-visible"
      >
        <motion.path
          d={WAVE}
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          {...draw}
        />
      </svg>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* DoodleBadge: italic handwritten label inside a sketchy outline      */
/* ------------------------------------------------------------------ */

// Slightly open, overshooting loops, like a pen that doesn't quite close.
const OVAL =
  'M52 2.5 C80 1 98 9 97.5 21 C97 33 76 38 48 37.5 C22 37 3 31 3.5 19.5 C4 8 27 3 56 4.5'
const BOX =
  'M7 3.5 L93 2.5 Q98 2.5 97.5 8 L96.5 31 Q96.5 37 91 37 L8 38 Q2.5 38 3 32 L3.5 8 Q3.5 3.5 9 3.5 L16 3'

export function DoodleBadge({
  children,
  tone = 'blue',
  shape = 'oval',
  tint = true,
  className,
}: {
  children: ReactNode
  tone?: DoodleTone
  shape?: 'oval' | 'box'
  tint?: boolean
  className?: string
}) {
  const draw = useDraw(0.15, 0.7)
  return (
    <span
      style={handFont}
      className={cx(
        'relative inline-flex items-center px-2.5 py-0.5 align-middle select-none',
        shape === 'oval' ? 'rounded-full' : 'rounded-md',
        tint && TINT[tone],
        TEXT[tone],
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <motion.path
          d={shape === 'oval' ? OVAL : BOX}
          stroke="currentColor"
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          {...draw}
        />
      </svg>
      <span className="relative text-[13px] leading-5 italic">{children}</span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Tiny doodle heart (for "<3 TS & Python ♡")                          */
/* ------------------------------------------------------------------ */

export function DoodleHeart({ className }: { className?: string }) {
  const draw = useDraw(0.3, 0.6)
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 18"
      fill="none"
      className={cx('inline-block h-3.5 w-3.5 align-[-2px]', className)}
    >
      <motion.path
        d="M10 16.5 C4 12 1.5 9 2 5.5 C2.5 2.5 6.5 1.5 8.5 4 C9.3 5 9.8 5.8 10 6.5 C10.5 5 11.5 3.5 13 2.8 C15.5 1.8 18.5 3.5 18 7 C17.5 10 14 13 10 16.5"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...draw}
      />
    </svg>
  )
}
