'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import MarginScribbles from './MarginScribbles'

const INITIAL_MEOWS = 5
const MAX_MEOW_WORDS = 12

function SmallCatIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 20"
      fill="none"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M4.5 9L5.5 3l4.2 3.4h4.6L18.5 3l1 6c.8 3.6-1.8 7.5-7.5 7.5S3.7 12.6 4.5 9Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="10.2" r="0.85" fill="currentColor" />
      <circle cx="14.8" cy="10.2" r="0.85" fill="currentColor" />
      <path
        d="M10.8 12.6c.8.8 1.6.8 2.4 0M1.8 10.5h3.2M1.8 12.8h2.8M19 10.5h3.2M19.4 12.8h2.8"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function ClosingNote() {
  const reduceMotion = useReducedMotion()
  const [meowCount, setMeowCount] = useState(INITIAL_MEOWS)
  const [cappedMessage, setCappedMessage] = useState(false)
  const [popKey, setPopKey] = useState(0)
  const resetTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
    }
  }, [])

  function handleMeowClick() {
    if (cappedMessage) return

    // Initial state has INITIAL_MEOWS "meow"s + "mewww ~" (6 words)
    const currentWords = meowCount + 1
    if (currentWords >= MAX_MEOW_WORDS) {
      setCappedMessage(true)
      setPopKey((k) => k + 1)
      resetTimer.current = window.setTimeout(() => {
        setCappedMessage(false)
        setMeowCount(INITIAL_MEOWS)
        setPopKey((k) => k + 1)
      }, 2000)
      return
    }

    setMeowCount((c) => c + 1)
    setPopKey((k) => k + 1)
  }

  const pillText = cappedMessage
    ? "ok that's enough, human."
    : `${Array.from({ length: meowCount }, () => 'meow').join(' ')} mewww ~`

  return (
    <section
      aria-label="A small closing note"
      className="relative flex flex-col items-center py-16 text-center sm:py-24"
    >
      <MarginScribbles section="quote" />

      <blockquote className="mx-auto max-w-lg">
        <p className="font-secondary text-foreground text-xl leading-[1.35] font-normal text-balance italic tracking-tight sm:text-2xl">
          <motion.span
            className="block"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            }
          >
            “Even the{' '}
            <span className="relative inline-block">
              <span>quietest steps</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 130 10"
                preserveAspectRatio="none"
                fill="none"
                className="pointer-events-none absolute -bottom-1 left-0 h-2 w-full overflow-visible text-current opacity-50"
              >
                <motion.path
                  d="M2 6.5 Q 22 2.5, 42 6 T 84 5.5 T 128 4.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }
                  }
                />
              </svg>
            </span>
          </motion.span>

          <motion.span
            className="block"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }
            }
          >
            still carry you somewhere.”
          </motion.span>
        </p>

        <footer className="text-muted mt-6 inline-flex items-center justify-center gap-1.5 text-xs tracking-wide">
          <SmallCatIcon className="size-4" />
          <span>~ a wise cat</span>
        </footer>
      </blockquote>

      <div className="mt-8 flex flex-col items-center">
        <motion.button
          key={popKey}
          type="button"
          aria-label="Add a meow"
          onClick={handleMeowClick}
          initial={reduceMotion || popKey === 0 ? false : { scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.15, ease: [0.22, 1, 0.36, 1] }
          }
          className="border-border bg-surface/60 text-muted inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] leading-snug tracking-[0.04em] focus-visible:outline-1 focus-visible:outline-dashed focus-visible:outline-neutral-500 focus-visible:outline-offset-2"
        >
          <SmallCatIcon className="size-3.5" />
          <span className="break-words">{pillText}</span>
        </motion.button>

        <div className="text-muted mt-4 flex items-center justify-center gap-1.5 text-[11px] tracking-wide">
          <span>psst... a little cat is wandering around this page.</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 30 28"
            fill="none"
            className="-mt-6 h-7 w-7 shrink-0 overflow-visible opacity-55"
          >
            <path
              d="M25 25C19 23 12 16 7 3"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
            <path
              d="M3 8l4-5 5 4"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </section>
  )
}
