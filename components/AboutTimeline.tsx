'use client'

import { motion, useReducedMotion } from 'motion/react'

export type TimelineEntry = {
  year: string
  text: string
}

export default function AboutTimeline({ items }: { items: TimelineEntry[] }) {
  const reduceMotion = useReducedMotion()

  return (
    <div className="relative mt-6 pl-5">
      {/* Vertical dotted/line track drawing downward on scroll */}
      <motion.span
        aria-hidden="true"
        initial={reduceMotion ? { scaleY: 1 } : { scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ transformOrigin: 'top' }}
        className="border-border absolute top-2 bottom-2 left-[5px] border-l border-dashed"
      />

      <ol className="space-y-4">
        {items.map((item, index) => (
          <li key={`${item.year}-${item.text}`} className="relative">
            <motion.span
              aria-hidden="true"
              initial={reduceMotion ? { scale: 1 } : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.25,
                      delay: index * 0.14,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              className="border-background bg-accent absolute top-1.5 -left-5 size-2.5 rounded-full border-2"
            />
            <div className="grid gap-0.5 sm:grid-cols-[56px_1fr] sm:items-baseline sm:gap-3">
              <span className="text-muted font-mono text-[11px] tabular-nums">
                {item.year}
              </span>
              <span className="text-foreground/90 text-sm leading-relaxed">
                {item.text}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
