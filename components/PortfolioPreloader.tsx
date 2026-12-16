'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import CatSprite from './CatSprite'

const GREETINGS = [
  'नमस्ते',
  'Hello',
  'Hola',
  'こんにちは',
  'Bonjour',
  '안녕하세요',
  'Ciao',
  'Hallo',
  'Olá',
  '你好',
  'مرحبا',
] as const
const GREETING_INTERVAL = 420
const CAT_WALK_DURATION = 2.6
const FULL_DURATION = GREETINGS.length * GREETING_INTERVAL + 200
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const START_KEY = 'istmx-preloader-started-at'
const FINISHED_KEY = 'istmx-preloader-finished'
const listeners = new Set<() => void>()
let fallbackVisible = true
let checkedReload = false

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function notifyListeners() {
  listeners.forEach((listener) => listener())
}

function getVisibilitySnapshot() {
  if (typeof window === 'undefined') return true

  try {
    if (!checkedReload) {
      checkedReload = true
      const navigation = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined
      if (navigation?.type === 'reload') {
        sessionStorage.removeItem(START_KEY)
        sessionStorage.removeItem(FINISHED_KEY)
      }
    }

    if (sessionStorage.getItem(FINISHED_KEY) === '1') return false
    const startedAt = Number(sessionStorage.getItem(START_KEY))
    return !startedAt || Date.now() - startedAt < FULL_DURATION
  } catch {
    return fallbackVisible
  }
}

function getServerVisibilitySnapshot() {
  return true
}

function WalkingPreloaderCat({ reducedMotion }: { reducedMotion: boolean }) {
  const [arrived, setArrived] = useState(false)

  useEffect(() => {
    if (reducedMotion) return
    const timer = window.setTimeout(
      () => setArrived(true),
      CAT_WALK_DURATION * 1000,
    )
    return () => window.clearTimeout(timer)
  }, [reducedMotion])

  return (
    <div
      aria-hidden="true"
      className="relative flex h-16 w-72 items-end justify-center overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)] sm:h-20 sm:w-96"
    >
      <motion.div
        className="size-14 sm:size-16"
        initial={reducedMotion ? { x: 0 } : { x: -135 }}
        animate={{ x: 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: CAT_WALK_DURATION, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <CatSprite
          anim={reducedMotion || arrived ? 'sit' : 'walk'}
          animated={!reducedMotion}
        />
      </motion.div>
    </div>
  )
}

export default function PortfolioPreloader() {
  const prefersReducedMotion = useReducedMotion()
  const [greetingIndex, setGreetingIndex] = useState(0)
  const visible = useSyncExternalStore(
    subscribe,
    getVisibilitySnapshot,
    getServerVisibilitySnapshot,
  )

  useEffect(() => {
    if (!visible || prefersReducedMotion) return

    const cycle = window.setInterval(() => {
      setGreetingIndex((prev) =>
        prev < GREETINGS.length - 1 ? prev + 1 : prev,
      )
    }, GREETING_INTERVAL)

    return () => window.clearInterval(cycle)
  }, [visible, prefersReducedMotion])

  useEffect(() => {
    if (!visible) return

    let startedAt = Date.now()
    try {
      const savedStart = Number(sessionStorage.getItem(START_KEY))
      if (savedStart) startedAt = savedStart
      else sessionStorage.setItem(START_KEY, String(startedAt))

      if (sessionStorage.getItem(FINISHED_KEY) === '1') return
    } catch {
      // The in-memory fallback still handles environments that block storage.
    }

    const duration = prefersReducedMotion ? 350 : FULL_DURATION
    const remaining = Math.max(0, duration - (Date.now() - startedAt))
    const finish = () => {
      fallbackVisible = false
      try {
        sessionStorage.setItem(FINISHED_KEY, '1')
      } catch {
        // The in-memory fallback is enough until the page is unloaded.
      }
      notifyListeners()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === ' ') {
        event.preventDefault()
        finish()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    if (remaining === 0) {
      finish()
      return () => window.removeEventListener('keydown', onKeyDown)
    }

    const timeout = window.setTimeout(finish, remaining)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [visible, prefersReducedMotion])

  const dismissNow = () => {
    fallbackVisible = false
    try {
      sessionStorage.setItem(FINISHED_KEY, '1')
    } catch {
      // Ignore storage errors.
    }
    notifyListeners()
  }

  const currentGreeting = GREETINGS[greetingIndex]

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading portfolio"
          id="portfolio-preloader"
          onClick={dismissNow}
          className="bg-background text-foreground fixed inset-0 z-[100] flex min-h-dvh cursor-pointer items-center justify-center"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: prefersReducedMotion ? 0 : -6,
            scale: prefersReducedMotion ? 1 : 0.985,
          }}
          transition={{
            duration: prefersReducedMotion ? 0.18 : 0.26,
            ease: EASE_OUT,
          }}
        >
          <div className="flex flex-col items-center gap-2 px-5">
            <div className="relative flex h-12 w-64 items-center justify-center overflow-hidden sm:h-14 sm:w-80">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={currentGreeting}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 12, scale: 0.94, filter: 'blur(4px)' }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                  }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: -12,
                          scale: 0.96,
                          filter: 'blur(4px)',
                        }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.24,
                    ease: EASE_OUT,
                  }}
                  className="font-display text-accent text-3xl font-semibold tracking-tight select-none sm:text-5xl"
                >
                  {currentGreeting}
                </motion.p>
              </AnimatePresence>
            </div>

            <WalkingPreloaderCat
              reducedMotion={Boolean(prefersReducedMotion)}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
