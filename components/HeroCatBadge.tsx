'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

export default function HeroCatBadge() {
  const [meowed, setMeowed] = useState(false)

  return (
    <span className="relative inline-flex items-center">
      <motion.button
        type="button"
        onClick={() => setMeowed((prev) => !prev)}
        whileTap={{ scale: 0.9 }}
        whileHover={{ rotate: -6 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        aria-label="Say hi to the cat"
        aria-pressed={meowed}
        className="text-muted/65 hover:text-accent focus-visible:outline-accent inline-flex cursor-pointer items-center justify-center rounded p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 28 22"
          fill="none"
          className="h-4 w-5 shrink-0"
        >
          <path
            d="M5 10L6 3l5 4h6l5-4 1 7c1 4-2 9-9 9s-10-5-9-9Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10.5" cy="11.5" r="1" fill="currentColor" />
          <circle cx="17.5" cy="11.5" r="1" fill="currentColor" />
          <path
            d="M12.5 14c1 1 2 1 3 0M2 12h4M2 14.5h3.5M22 12h4M22.5 14.5H26"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      </motion.button>

      <AnimatePresence>
        {meowed && (
          <motion.span
            initial={{ opacity: 0, x: -4, y: 2, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -2, scale: 0.9 }}
            transition={{ duration: 0.18 }}
            className="text-accent pointer-events-none ml-1 font-[family-name:var(--font-handwriting)] text-sm leading-none select-none"
          >
            meow.
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
