'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type TargetAndTransition,
  type Transition,
} from 'motion/react'
import type { ScribbleItem } from './scribbles'

type SmokePuff = {
  id: number
  x: number
  y: number
  scale: number
}

export default function Scribble({
  item,
  order = 0,
  animateOnMount = false,
  className = '',
}: {
  item: ScribbleItem
  order?: number
  animateOnMount?: boolean
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const timersRef = useRef<number[]>([])

  const [active, setActive] = useState(false)
  const [hoverCount, setHoverCount] = useState(0)
  const [phase, setPhase] = useState<
    'idle' | 'anticipate' | 'flying' | 'gone' | 'respawn'
  >('idle')
  const [puffs, setPuffs] = useState<SmokePuff[]>([])
  const [showTrail, setShowTrail] = useState(false)
  const [bubblePlacement, setBubblePlacement] = useState<{
    vertical: 'above' | 'below'
    horizontal: 'center' | 'left' | 'right'
  }>({ vertical: 'above', horizontal: 'center' })

  const reduceMotion = useReducedMotion()
  const filterId = `pencil-${useId().replace(/:/g, '')}`

  const isRocket = item.motionType === 'rocket'
  const isPlane = item.motionType === 'plane'
  const isInteractiveMover = isRocket || isPlane
  const isLaunching = phase !== 'idle'

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t))
      timersRef.current = []
    }
  }, [])

  function schedule(fn: () => void, ms: number) {
    const t = window.setTimeout(fn, ms)
    timersRef.current.push(t)
    return t
  }

  let currentMessage = item.tooltip
  if (item.alternates && item.alternates.length > 0) {
    const all = [item.tooltip, ...item.alternates]
    currentMessage = all[Math.max(0, hoverCount - 1) % all.length]
  }

  function updatePlacement() {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const vertical = rect.top < 72 ? 'below' : 'above'
    let horizontal: 'center' | 'left' | 'right' = 'center'
    if (rect.left < 96) horizontal = 'left'
    else if (window.innerWidth - rect.right < 96) horizontal = 'right'
    setBubblePlacement({ vertical, horizontal })
  }

  function handleOpen() {
    if (isLaunching) return
    updatePlacement()
    setHoverCount((c) => c + 1)
    setActive(true)
  }

  function handleClose() {
    if (phase === 'anticipate') return
    setActive(false)
  }

  function handleLaunch() {
    if (!isInteractiveMover || isLaunching) return

    if (reduceMotion) {
      setPhase('gone')
      setActive(false)
      schedule(() => setPhase('idle'), 900)
      return
    }

    updatePlacement()
    setActive(true)
    setPhase('anticipate')

    if (isRocket) {
      // 1. 250ms shake + flame flicker with tooltip visible
      schedule(() => {
        setActive(false)
        setPhase('flying')
        setShowTrail(true)

        // Spawn sketchy smoke puffs along the upward path
        const puffOffsets = [0, 140, 290, 460, 640, 840]
        puffOffsets.forEach((delay, idx) => {
          schedule(() => {
            const puffId = Date.now() + idx
            setPuffs((prev) => [
              ...prev,
              {
                id: puffId,
                x: (idx % 2 === 0 ? -1 : 1) * (4 + (idx % 3) * 3),
                y: -idx * 78,
                scale: 0.7 + idx * 0.14,
              },
            ])
            schedule(() => {
              setPuffs((prev) => prev.filter((p) => p.id !== puffId))
            }, 950)
          }, delay)
        })

        // 4. Rocket leaves viewport -> wait 1.5s -> fade back in
        schedule(() => {
          setPhase('gone')
          setShowTrail(false)
          schedule(() => {
            setPhase('respawn')
            schedule(() => setPhase('idle'), 450)
          }, 1500)
        }, 1450)
      }, 250)
    } else if (isPlane) {
      // 1. 150ms nose-down tilt back anticipation
      schedule(() => {
        setActive(false)
        setPhase('flying')
        setShowTrail(true)

        // 3. Leaves top-right -> wait 1.5s -> fade back in
        schedule(() => {
          setPhase('gone')
          setShowTrail(false)
          schedule(() => {
            setPhase('respawn')
            schedule(() => setPhase('idle'), 450)
          }, 1500)
        }, 1350)
      }, 150)
    }
  }

  const drawTransition = (pathIdx: number) =>
    reduceMotion
      ? { duration: 0 }
      : {
          pathLength: {
            duration: 1.2,
            delay: order * 0.15 + pathIdx * 0.1,
            ease: [0.22, 1, 0.36, 1] as const,
          },
          opacity: {
            duration: 0.3,
            delay: order * 0.15 + pathIdx * 0.1,
          },
        }

  // Fixed opacity per tier — never changes on hover or focus
  const tierOpacityClass =
    item.tier === 'far'
      ? 'opacity-50 xl:scale-105'
      : item.tier === 'near'
        ? 'opacity-65 xl:scale-90'
        : 'opacity-60 xl:scale-95'

  const bubblePosClass = `${
    bubblePlacement.vertical === 'below'
      ? 'top-[calc(100%+8px)]'
      : 'bottom-[calc(100%+8px)]'
  } ${
    bubblePlacement.horizontal === 'left'
      ? 'left-0'
      : bubblePlacement.horizontal === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2'
  }`

  const ariaLabel = isRocket
    ? 'Launch rocket'
    : isPlane
      ? 'Throw paper plane'
      : currentMessage

  // Compute body transform/opacity keyframes
  let bodyAnimate: TargetAndTransition = {
    x: 0,
    y: 0,
    rotate: item.rotate,
    opacity: 1,
  }
  let bodyTransition: Transition = { duration: 0.2 }

  if (isRocket) {
    if (phase === 'anticipate') {
      bodyAnimate = {
        x: [-2, 2, -2, 2, 0],
        y: 0,
        rotate: item.rotate,
        opacity: 1,
      }
      bodyTransition = { duration: 0.25, ease: 'easeInOut' }
    } else if (phase === 'flying') {
      bodyAnimate = {
        x: [0, 6, -8, 12],
        y: [0, -120, -480, -1100],
        rotate: [item.rotate, item.rotate + 2, item.rotate - 2, item.rotate],
        opacity: [1, 1, 1, 0],
      }
      bodyTransition = { duration: 1.4, ease: 'easeIn' }
    } else if (phase === 'gone') {
      bodyAnimate = { x: 0, y: 0, rotate: item.rotate, opacity: 0 }
      bodyTransition = { duration: 0.15 }
    } else if (phase === 'respawn') {
      bodyAnimate = { x: 0, y: 0, rotate: item.rotate, opacity: 1 }
      bodyTransition = { duration: 0.45, ease: 'easeOut' }
    }
  } else if (isPlane) {
    if (phase === 'anticipate') {
      bodyAnimate = { x: -3, y: 3, rotate: item.rotate + 8, opacity: 1 }
      bodyTransition = { duration: 0.15, ease: 'easeOut' }
    } else if (phase === 'flying') {
      bodyAnimate = {
        x: [0, 90, 260, 560],
        y: [0, -45, -190, -480],
        rotate: [item.rotate, -16, -30, -36],
        opacity: [1, 1, 1, 0],
      }
      bodyTransition = { duration: 1.35, ease: [0.22, 1, 0.36, 1] }
    } else if (phase === 'gone') {
      bodyAnimate = { x: 0, y: 0, rotate: item.rotate, opacity: 0 }
      bodyTransition = { duration: 0.15 }
    } else if (phase === 'respawn') {
      bodyAnimate = { x: 0, y: 0, rotate: item.rotate, opacity: 1 }
      bodyTransition = { duration: 0.45, ease: 'easeOut' }
    }
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-auto relative inline-flex items-center justify-center overflow-visible ${className}`}
    >
      {/* Rocket dashed smoke line trail + sketchy puffs */}
      {isRocket && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          <AnimatePresence>
            {showTrail && (
              <motion.svg
                key="rocket-trail"
                viewBox="-20 -420 40 440"
                fill="none"
                initial={{ opacity: 0.55 }}
                animate={{ opacity: [0.55, 0.5, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="pointer-events-none absolute bottom-1/2 left-1/2 h-[420px] w-10 -translate-x-1/2 overflow-visible text-neutral-500 dark:text-neutral-400"
              >
                <motion.path
                  d="M0 10C4 -90 -6 -220 8 -410"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeDasharray="4 5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.35, ease: 'easeIn' }}
                />
              </motion.svg>
            )}
          </AnimatePresence>

          {puffs.map((puff) => (
            <motion.svg
              key={puff.id}
              viewBox="0 0 28 24"
              fill="none"
              initial={{ opacity: 0.55, scale: 0.4, x: puff.x, y: puff.y }}
              animate={{
                opacity: 0,
                scale: puff.scale * 1.6,
                y: puff.y + 18,
              }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="pointer-events-none absolute top-1/2 left-1/2 h-6 w-7 -translate-x-1/2 -translate-y-1/2 overflow-visible text-neutral-500 dark:text-neutral-400"
            >
              <path
                d="M7 16c-3 0-5-2-5-4.5S4 7 7 7c1-2.5 4-4 7-4 3.5 0 6 2 6.5 4.5C23 8 25 10 25 12.5S23 17 20 17H7Z"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          ))}
        </div>
      )}

      {/* Paper plane dashed flight curve trail */}
      {isPlane && showTrail && (
        <motion.svg
          aria-hidden="true"
          viewBox="0 -440 540 460"
          fill="none"
          initial={{ opacity: 0.55 }}
          animate={{ opacity: [0.55, 0.5, 0] }}
          transition={{ duration: 1.5, delay: 0.14, ease: 'easeOut' }}
          className="pointer-events-none absolute bottom-0 left-0 h-[460px] w-[540px] overflow-visible text-neutral-500 dark:text-neutral-400"
        >
          <motion.path
            d="M12 -10C105 -48 255 -165 520 -425"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="5 5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 1.1,
              delay: 0.14,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </motion.svg>
      )}

      <motion.div
        animate={bodyAnimate}
        transition={bodyTransition}
        className="relative"
      >
        <button
          type="button"
          tabIndex={0}
          aria-label={ariaLabel}
          onMouseEnter={handleOpen}
          onMouseLeave={handleClose}
          onFocus={handleOpen}
          onBlur={handleClose}
          onClick={isInteractiveMover ? handleLaunch : undefined}
          className={`text-neutral-600 dark:text-neutral-400 cursor-pointer rounded-lg p-1 focus-visible:outline-1 focus-visible:outline-dashed focus-visible:outline-neutral-500 focus-visible:outline-offset-4 ${tierOpacityClass}`}
        >
          <svg
            aria-hidden="true"
            width={item.width}
            height={item.height}
            viewBox={item.viewBox}
            fill="none"
            className="overflow-visible"
          >
            <defs>
              <filter
                id={filterId}
                x="-25%"
                y="-25%"
                width="150%"
                height="150%"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.055"
                  numOctaves="2"
                  result="noise"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="1.25"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
            <g filter={`url(#${filterId})`}>
              {item.paths.map((d, pathIdx) => (
                <motion.path
                  key={d}
                  d={d}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={
                    reduceMotion
                      ? { pathLength: 1, opacity: 1 }
                      : { pathLength: 0, opacity: 0.4 }
                  }
                  animate={
                    animateOnMount ? { pathLength: 1, opacity: 1 } : undefined
                  }
                  whileInView={
                    animateOnMount ? undefined : { pathLength: 1, opacity: 1 }
                  }
                  viewport={
                    animateOnMount ? undefined : { once: true, amount: 0.2 }
                  }
                  transition={drawTransition(pathIdx)}
                />
              ))}

              {/* Rocket flicker flame during launch */}
              {isRocket && (phase === 'anticipate' || phase === 'flying') && (
                <motion.path
                  d="M28 50l6 14 6-14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animate={{ scaleY: [0.85, 1.25, 0.95, 1.3] }}
                  transition={{ duration: 0.16, repeat: Infinity }}
                  style={{ transformOrigin: '34px 50px' }}
                />
              )}

              {/* Signature Smirking Cat eyes & smirk (static on hover, no big motion) */}
              {item.isSmirkingCat && (
                <>
                  <motion.path
                    d="M24 30h9M27.5 30.5v2M45 30h9M49.5 30.5v2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    initial={
                      reduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                    }
                    animate={
                      animateOnMount ? { pathLength: 1 } : undefined
                    }
                    whileInView={
                      animateOnMount ? undefined : { pathLength: 1 }
                    }
                    viewport={{ once: true, amount: 0.2 }}
                    transition={drawTransition(item.paths.length)}
                  />
                  <motion.path
                    d="M31 40c2.5 3 5.5 3 8 0 2.5 3.5 6.5 3 10-2.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={
                      reduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                    }
                    animate={
                      animateOnMount ? { pathLength: 1 } : undefined
                    }
                    whileInView={
                      animateOnMount ? undefined : { pathLength: 1 }
                    }
                    viewport={{ once: true, amount: 0.2 }}
                    transition={drawTransition(item.paths.length + 1)}
                  />
                </>
              )}
            </g>
          </svg>
        </button>

        <AnimatePresence>
          {active && (
            <motion.span
              role="tooltip"
              initial={
                reduceMotion ? { opacity: 1 } : { opacity: 0, y: 4, scale: 0.94 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.95 }
              }
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              style={{ transform: `rotate(${-item.rotate}deg)` }}
              className={`border-border bg-background text-foreground pointer-events-none absolute z-40 rounded-lg border px-2.5 py-1 font-[family-name:var(--font-handwriting)] text-[14px] leading-none whitespace-nowrap shadow-sm ${bubblePosClass}`}
            >
              {currentMessage}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
