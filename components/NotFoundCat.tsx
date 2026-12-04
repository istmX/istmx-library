'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import CatSprite, { type CatSpritePose } from './CatSprite'

const POSES: { anim: CatSpritePose; note: string }[] = [
  { anim: 'sit', note: 'meow?' },
  { anim: 'alert', note: 'uh oh.' },
  { anim: 'happy', note: 'purr.' },
  { anim: 'sleep', note: 'zzz...' },
]

export default function NotFoundCat() {
  const [index, setIndex] = useState(0)
  const [clicked, setClicked] = useState(false)
  const current = POSES[index]

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence mode="wait">
        {clicked && (
          <motion.span
            key={current.note}
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.92 }}
            transition={{ duration: 0.18 }}
            className="text-accent pointer-events-none absolute -top-5 font-[family-name:var(--font-handwriting)] text-xl leading-none select-none"
          >
            {current.note}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => {
          setClicked(true)
          setIndex((prev) => (prev + 1) % POSES.length)
        }}
        whileTap={{ scale: 0.95 }}
        aria-label="Interact with the lost cat"
        className="focus-visible:outline-accent size-72 cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 sm:size-80 md:size-96"
      >
        <CatSprite anim={current.anim} animated />
      </motion.button>
    </div>
  )
}
