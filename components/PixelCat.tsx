'use client'

import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import { CAT_SIZE } from '@/components/cat/sprite'
import CatSprite, { type CatSpritePose } from './CatSprite'

type Pose = CatSpritePose
type Controls = { stop: () => void; pause: () => void; play: () => void }

const MESSAGES = ['meow', 'meow!', 'purrr...', 'mrrp', ':3']
const PAT_MESSAGES = [
  'you found the cat! ♥',
  'purring at 60fps ♥',
  'meowing in TypeScript ♥',
  'shipping AI agents ♥',
  'check out istmX UI ♥',
  'powered by caffeine ♥',
  'thanks for stopping by ♥',
  'have a great day! ♥',
  '*happy purr* ♥',
  '*headbonk* ♥',
  ':3 ♥',
]

const rand = (min: number, max: number) => min + Math.random() * (max - min)

function PixelCat() {
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const [pose, setPose] = useState<Pose>('sit')
  const [facing, setFacing] = useState<1 | -1>(1)
  const [message, setMessage] = useState<string | null>(null)
  const [patKey, setPatKey] = useState(0)
  const [arenaVisible, setArenaVisible] = useState(false)

  const cursor = useRef<{ x: number; y: number } | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const controls = useRef(new Set<Controls>())
  const dialogOpen = useRef(false)
  const wantPose = useRef<Pose>('sit')
  const patTimer = useRef<number | null>(null)

  /** Sets the pose the cat wants; shown immediately unless being patted. */
  function applyPose(p: Pose) {
    wantPose.current = p
    if (!dialogOpen.current) setPose(p)
  }

  function patCat() {
    if (patTimer.current) window.clearTimeout(patTimer.current)
    dialogOpen.current = true
    controls.current.forEach((c) => c.pause())
    setPose('sit')
    setPatKey((k) => k + 1)
    setMessage((prev) => {
      const choices = PAT_MESSAGES.filter((m) => m !== prev)
      return choices[Math.floor(Math.random() * choices.length)]
    })

    patTimer.current = window.setTimeout(() => {
      dialogOpen.current = false
      setMessage(null)
      controls.current.forEach((c) => c.play())
      setPose(wantPose.current)
      patTimer.current = null
    }, 2600)
  }

  // Hide PixelCat when the footer stickman arena is visible on screen.
  useEffect(() => {
    const arena = document.querySelector('[data-stickman-arena]')
    if (!arena) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setArenaVisible(Boolean(entry?.isIntersecting))
      },
      { rootMargin: '40px 0px', threshold: 0 },
    )
    observer.observe(arena)
    return () => observer.disconnect()
  }, [])

  // Track the cursor passively and broadcast cat coordinates for DOM-aware elements.
  useEffect(() => {
    function onMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      cursor.current = { x: event.clientX, y: event.clientY }
    }
    const publishPos = () => {
      const s = root.current?.offsetWidth ?? CAT_SIZE
      const detail = { x: x.get() + s / 2, y: y.get() + s / 2 }
      ;(window as Window & { __pixelCatPos?: { x: number; y: number } }).__pixelCatPos =
        detail
      window.dispatchEvent(new CustomEvent('pixelcat:move', { detail }))
    }
    const unsubX = x.on('change', publishPos)
    const unsubY = y.on('change', publishPos)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      unsubX()
      unsubY()
      window.removeEventListener('pointermove', onMove)
      if (patTimer.current) window.clearTimeout(patTimer.current)
    }
  }, [x, y])

  useEffect(() => {
    let cancelled = false
    const timers = new Set<number>()
    const pending = new Set<() => void>()
    const active = controls.current

    const size = () => root.current?.offsetWidth ?? CAT_SIZE

    function wait(ms: number, wakeOnCursor = false) {
      return new Promise<void>((resolve) => {
        let poll = 0
        const finish = () => {
          window.clearTimeout(t)
          window.clearInterval(poll)
          timers.delete(t)
          pending.delete(finish)
          resolve()
        }
        const t = window.setTimeout(finish, ms)
        timers.add(t)
        pending.add(finish)
        if (wakeOnCursor) {
          poll = window.setInterval(() => {
            if (distanceToCursor() < 90) finish()
          }, 300)
        }
      })
    }

    function distanceToCursor() {
      const c = cursor.current
      if (!c) return Infinity
      return Math.hypot(
        c.x - (x.get() + size() / 2),
        c.y - (y.get() + size() / 2),
      )
    }

    function bounds() {
      const s = size()
      const pad = 12
      const small = window.innerWidth < 640
      const stripHeight = small ? 56 : 88
      let minY = Math.max(pad, window.innerHeight - s - stripHeight)
      let maxY = Math.max(pad, window.innerHeight - s - pad)

      // Keep the cat out of the footer stickman arena.
      const arena = document.querySelector('[data-stickman-arena]')
      if (arena) {
        const rect = arena.getBoundingClientRect()
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          const ceilingY = Math.max(pad, rect.top - s - 8)
          maxY = Math.min(maxY, ceilingY)
          minY = Math.min(minY, maxY)
        }
      }

      return {
        minX: pad,
        maxX: Math.max(pad, window.innerWidth - s - pad),
        minY,
        maxY,
      }
    }

    const clamp = (v: number, min: number, max: number) =>
      Math.min(max, Math.max(min, v))

    async function walkTo(tx: number, ty: number) {
      while (dialogOpen.current && !cancelled) await wait(300)
      if (cancelled) return
      const dx = tx - x.get()
      const dy = ty - y.get()
      const dist = Math.hypot(dx, dy)
      if (dist < 4) return
      setFacing(dx >= 0 ? 1 : -1)
      const duration = dist / rand(28, 44)
      applyPose('walk')
      const a = animate(x, tx, { duration, ease: 'linear' })
      const b = animate(y, ty, { duration, ease: 'linear' })
      active.add(a)
      active.add(b)
      await Promise.all([a, b]).catch(() => {})
      active.delete(a)
      active.delete(b)
    }

    async function maybeMeow() {
      if (dialogOpen.current || Math.random() > 0.14) return
      setMessage(MESSAGES[Math.floor(Math.random() * MESSAGES.length)])
      await wait(1600)
      setMessage(null)
    }

    async function run() {
      const b = bounds()
      x.set(rand(b.minX, b.maxX))
      y.set(rand(b.minY, b.maxY))

      while (!cancelled) {
        const { minX, maxX, minY, maxY } = bounds()
        const d = distanceToCursor()

        if (d < 56) {
          // Cozy distance from the cursor: look toward it and sit happily.
          const c = cursor.current!
          setFacing(c.x >= x.get() + size() / 2 ? 1 : -1)
          applyPose('sit')
          await wait(rand(800, 1500))
        } else if (d < 460) {
          // Follow the cursor smoothly to a comfortable spot nearby.
          const c = cursor.current!
          const cx = x.get() + size() / 2
          const cy = y.get() + size() / 2
          const ang = Math.atan2(c.y - cy, c.x - cx)
          await walkTo(
            clamp(c.x - Math.cos(ang) * 42 - size() / 2, minX, maxX),
            clamp(c.y - Math.sin(ang) * 42 - size() / 2, minY, maxY),
          )
        } else {
          const roll = Math.random()
          if (roll < 0.6) {
            await walkTo(rand(minX, maxX), rand(minY, maxY))
          } else if (roll < 0.8) {
            applyPose('sit')
            await maybeMeow()
            await wait(rand(3000, 7000), true)
          } else if (roll < 0.9) {
            applyPose('sleep')
            await wait(rand(7000, 14000), true)
          } else {
            applyPose('idle')
            if (Math.random() < 0.4) setFacing((f) => (f === 1 ? -1 : 1))
            await wait(rand(1200, 3000), true)
          }
        }
        if (cancelled) break
        applyPose('idle')
        await maybeMeow()
        await wait(rand(600, 2200), true)
      }
    }

    if (reduceMotion) {
      // Static, limited-motion version: sit in the bottom-left margin, rarely say meow.
      const s = size()
      x.set(12)
      y.set(window.innerHeight - s - 12)
      const onResize = () => y.set(window.innerHeight - size() - 12)
      window.addEventListener('resize', onResize)
      let alive = true
      const loop = async () => {
        while (alive) {
          await wait(rand(15000, 30000))
          if (!alive) break
          if (dialogOpen.current) continue
          setMessage('meow')
          await wait(1600)
          setMessage(null)
        }
      }
      loop()
      return () => {
        alive = false
        cancelled = true
        window.removeEventListener('resize', onResize)
        timers.forEach((t) => window.clearTimeout(t))
        pending.forEach((f) => f())
      }
    }

    run()

    return () => {
      cancelled = true
      active.forEach((c) => c.stop())
      active.clear()
      timers.forEach((t) => {
        window.clearTimeout(t)
        window.clearInterval(t)
      })
      pending.forEach((f) => f())
    }
  }, [reduceMotion, x, y])

  return (
    <motion.div
      ref={root}
      aria-hidden={arenaVisible || undefined}
      animate={{ opacity: arenaVisible ? 0 : 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      className="pointer-events-none fixed top-0 left-0 z-[60] h-9 w-9 select-none sm:h-10 sm:w-10"
      style={{ x, y }}
    >
      <div className="h-full w-full" style={{ transform: `scaleX(${facing})` }}>
        <CatSprite anim={pose} animated={!reduceMotion && !arenaVisible} />
      </div>

      {/* Small hit area so the cat can be patted without making the whole page interactive. */}
      <button
        type="button"
        tabIndex={-1}
        disabled={arenaVisible}
        aria-label="Pat the cat"
        className={`absolute -inset-1 ${arenaVisible ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'}`}
        onClick={patCat}
      />

      <AnimatePresence>
        {patKey > 0 && (
          <motion.span
            key={`heart-${patKey}`}
            aria-hidden="true"
            initial={{ opacity: 0.95, y: 0, scale: 0.8 }}
            animate={{ opacity: 0, y: -18, scale: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-xs leading-none text-red-500"
          >
            ♥
          </motion.span>
        )}
        {message && (
          <motion.span
            key={message}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.25 }}
            className="border-border bg-surface font-secondary text-foreground pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded border px-1.5 py-0.5 text-[10px] leading-none whitespace-nowrap"
          >
            {message}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default PixelCat
