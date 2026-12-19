'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  CLIP_FPS,
  CLIP_FRAMES,
  FIGHTERS,
  generateClip,
  mix,
  MOVE_LIST,
  pickOutcome,
  type ClipResult,
  type FighterFrame,
  type HandShape,
  type Projectile,
  type Speech,
  type Vfx,
  type Who,
} from '@/components/stickman-frames'

type DomBounds = {
  width: number
  height: number
  minX: number
  maxX: number
  minYOffset: number
  groundY: number
}

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v))

function drawLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  hipAngle: number,
  kneeAngle: number,
  facing: 1 | -1,
  strokeColor: string,
) {
  const thighLen = 9.5
  const shinLen = 9.5
  const kx = hipX + Math.sin(hipAngle) * thighLen
  const ky = hipY + Math.cos(hipAngle) * thighLen
  const fx = kx + Math.sin(hipAngle + kneeAngle) * shinLen
  const fy = ky + Math.cos(hipAngle + kneeAngle) * shinLen

  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 2.15
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(hipX, hipY)
  ctx.lineTo(kx, ky)
  ctx.lineTo(fx, fy)
  ctx.lineTo(fx + facing * 3.8, fy)
  ctx.stroke()
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  a1: number,
  a2: number,
  strokeColor: string,
  width: number,
  hand: HandShape,
) {
  const upperLen = 8.5
  const foreLen = 8
  const jx = shoulderX + Math.sin(a1) * upperLen
  const jy = shoulderY + Math.cos(a1) * upperLen
  const ex = jx + Math.sin(a1 + a2) * foreLen
  const ey = jy + Math.cos(a1 + a2) * foreLen

  ctx.strokeStyle = strokeColor
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(shoulderX, shoulderY)
  ctx.lineTo(jx, jy)
  ctx.lineTo(ex, ey)
  ctx.stroke()

  ctx.fillStyle = strokeColor
  if (hand === 'open') {
    ctx.beginPath()
    ctx.arc(ex, ey, 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 1.05
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath()
      ctx.moveTo(ex, ey)
      ctx.lineTo(
        ex + Math.sin(a1 + a2 + k * 0.42) * 3.5,
        ey + Math.cos(a1 + a2 + k * 0.42) * 3.5,
      )
      ctx.stroke()
    }
  } else {
    ctx.beginPath()
    ctx.arc(ex, ey, 2.35, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawSpear(
  ctx: CanvasRenderingContext2D,
  angle: number,
  ext: number,
  alpha: number,
  ink: string,
  shaftColor: string,
) {
  if (alpha <= 0.01) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(0, -28)
  ctx.rotate(angle - Math.PI / 2)
  ctx.translate(ext, 0)

  ctx.strokeStyle = shaftColor
  ctx.lineWidth = 2.1
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-22, 0)
  ctx.lineTo(22, 0)
  ctx.stroke()

  ctx.fillStyle = '#cbd5e1'
  ctx.strokeStyle = ink
  ctx.lineWidth = 1.05
  ctx.beginPath()
  ctx.moveTo(22, -3)
  ctx.lineTo(31, 0)
  ctx.lineTo(22, 3)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function drawProjectile(
  ctx: CanvasRenderingContext2D,
  p: Projectile,
  bounds: DomBounds,
  ink: string,
  shaftColor: string,
) {
  if (p.alpha <= 0.01) return
  const px = clamp(p.x, bounds.minX - 16, bounds.maxX + 16)
  const py = clamp(bounds.groundY + p.y, 10, bounds.groundY)

  ctx.save()
  ctx.globalAlpha = p.alpha
  ctx.translate(px, py)

  if (p.kind === 'kunai') {
    ctx.rotate(p.angle)
    ctx.strokeStyle = ink
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(-8, 0)
    ctx.lineTo(-2, 0)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(-10, 0, 1.8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#94a3b8'
    ctx.beginPath()
    ctx.moveTo(-2, 0)
    ctx.lineTo(2, -3)
    ctx.lineTo(10, 0)
    ctx.lineTo(2, 3)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  } else if (p.kind === 'shuriken') {
    ctx.rotate(p.spin)
    ctx.fillStyle = '#cbd5e1'
    ctx.strokeStyle = ink
    ctx.lineWidth = 1.05
    ctx.beginPath()
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      const next = a + Math.PI / 4
      if (i === 0) ctx.moveTo(Math.cos(a) * 7.5, Math.sin(a) * 7.5)
      else ctx.lineTo(Math.cos(a) * 7.5, Math.sin(a) * 7.5)
      ctx.lineTo(Math.cos(next) * 2.2, Math.sin(next) * 2.2)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  } else if (p.kind === 'spear') {
    ctx.rotate(p.angle)
    ctx.strokeStyle = shaftColor
    ctx.lineWidth = 2.1
    ctx.beginPath()
    ctx.moveTo(-20, 0)
    ctx.lineTo(18, 0)
    ctx.stroke()
    ctx.fillStyle = '#cbd5e1'
    ctx.strokeStyle = ink
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(18, -3)
    ctx.lineTo(27, 0)
    ctx.lineTo(18, 3)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  } else if (p.kind === 'wind') {
    ctx.scale(p.dir, 1)
    ctx.strokeStyle = ink
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = p.alpha * (0.85 - i * 0.22)
      ctx.beginPath()
      ctx.arc(-i * 6, (i - 1) * 7, 13 - i * 2, -0.75, 0.75)
      ctx.stroke()
    }
  } else if (p.kind === 'shock') {
    ctx.strokeStyle = '#facc15'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.arc(0, 0, 10, Math.PI, 0)
    ctx.stroke()
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)'
    ctx.fill()
  }

  ctx.restore()
}

function drawVfx(
  ctx: CanvasRenderingContext2D,
  vfx: Vfx,
  x: number,
  y: number,
  bounds: DomBounds,
  ink: string,
  bg: string,
) {
  const vx = clamp(x + vfx.dx, bounds.minX - 8, bounds.maxX + 8)
  const vy = clamp(y + vfx.dy, 12, bounds.groundY)
  ctx.save()
  ctx.translate(vx, vy)
  if (vfx.angle && vfx.type !== 'stars') ctx.rotate(vfx.angle)
  ctx.scale(vfx.scale, vfx.scale)

  if (vfx.type === 'burst') {
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    for (let p = 0; p < 10; p++) {
      const ang = (p * Math.PI) / 5
      const rad = p % 2 === 0 ? 9 : 3
      const px = Math.cos(ang) * rad
      const py = Math.sin(ang) * rad
      if (p === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
  } else if (vfx.type === 'slash') {
    ctx.strokeStyle = ink
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(0, 0, 12, -0.8, 0.8)
    ctx.stroke()
  } else if (vfx.type === 'pow' || vfx.type === 'text') {
    const label = vfx.label ?? 'POW!'
    ctx.font = '800 11px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 3
    ctx.strokeStyle = bg
    ctx.strokeText(label, 0, 0)
    ctx.fillStyle = vfx.color ?? (vfx.type === 'text' ? '#34d399' : '#fbbf24')
    ctx.fillText(label, 0, 0)
  } else if (vfx.type === 'dust') {
    ctx.fillStyle = 'rgba(161, 161, 170, 0.45)'
    ctx.beginPath()
    ctx.arc(-5, 0, 3.5, 0, Math.PI * 2)
    ctx.arc(2, -1, 4.2, 0, Math.PI * 2)
    ctx.arc(7, 0.5, 2.8, 0, Math.PI * 2)
    ctx.fill()
  } else if (vfx.type === 'stars') {
    const rot = vfx.angle ?? 0
    ctx.fillStyle = '#fbbf24'
    for (let i = 0; i < 3; i++) {
      const a = rot + (i * Math.PI * 2) / 3
      const sx = Math.cos(a) * 10
      const sy = Math.sin(a) * 3.5
      ctx.beginPath()
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.restore()
}

function drawSpeech(
  ctx: CanvasRenderingContext2D,
  say: Speech,
  x: number,
  y: number,
  bounds: DomBounds,
  bg: string,
) {
  ctx.save()
  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
  const textW = ctx.measureText(say.text).width
  const padX = 6
  const boxW = textW + padX * 2
  const boxH = 17
  const bx = clamp(x - boxW / 2, bounds.minX - 18, bounds.maxX + 18 - boxW)
  const by = clamp(y - 68, 4, bounds.groundY - 30)

  ctx.fillStyle = bg
  ctx.strokeStyle = say.color
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.roundRect(bx, by, boxW, boxH, 6)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = say.color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(say.text, bx + boxW / 2, by + boxH / 2 + 0.5)
  ctx.restore()
}

function drawFighter(
  ctx: CanvasRenderingContext2D,
  fighter: FighterFrame,
  bounds: DomBounds,
  palette: {
    ink: string
    bg: string
    headFill: string
    outfit: string
    band: string
    shadow: string
    shaft: string
  },
  phase: number,
  alpha = 1,
) {
  const x = clamp(fighter.x, bounds.minX, bounds.maxX)
  const clampedYOffset = Math.max(bounds.minYOffset, fighter.y)
  const y = bounds.groundY + clampedYOffset
  const isLying = Math.abs(fighter.lean) > 1.2 && Math.abs(fighter.lean) < 2.5

  if (alpha === 1) {
    ctx.save()
    ctx.fillStyle = palette.shadow
    ctx.beginPath()
    ctx.ellipse(
      x,
      bounds.groundY,
      isLying ? 22 : Math.max(6, 10 - Math.abs(clampedYOffset) * 0.3),
      2.2,
      0,
      0,
      Math.PI * 2,
    )
    ctx.fill()
    ctx.restore()
  }

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate(fighter.lean)

  drawLeg(
    ctx,
    -fighter.facing * 2.2,
    -18,
    fighter.lHip,
    fighter.lKnee,
    fighter.facing,
    palette.ink,
  )
  drawLeg(
    ctx,
    fighter.facing * 2.2,
    -18,
    fighter.rHip,
    fighter.rKnee,
    fighter.facing,
    palette.ink,
  )

  drawArm(
    ctx,
    -fighter.facing * 3.2,
    -33,
    fighter.lShoulder,
    fighter.lElbow,
    palette.ink,
    1.85,
    fighter.lHand,
  )

  ctx.fillStyle = palette.outfit
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(-5.5, -35)
  ctx.lineTo(5.5, -35)
  ctx.lineTo(4.5, -18)
  ctx.lineTo(-4.5, -18)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.strokeStyle = palette.band
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-4.8, -22)
  ctx.lineTo(4.8, -22)
  ctx.stroke()

  ctx.save()
  ctx.translate(0, -43)
  ctx.fillStyle = palette.headFill
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 1.9
  ctx.beginPath()
  ctx.arc(0, 0, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.strokeStyle = palette.band
  ctx.lineWidth = 2.1
  ctx.beginPath()
  ctx.moveTo(-6.5, -3)
  ctx.quadraticCurveTo(0, -4.8, 6.5, -3)
  ctx.lineTo(-fighter.facing * 12.5, -3 + Math.sin(phase * 12) * 1.4)
  ctx.stroke()

  const look = fighter.facing * 1.5
  ctx.fillStyle = palette.ink
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 1.1

  if (fighter.expression === 'hit' || fighter.expression === 'tired') {
    ctx.beginPath()
    ctx.moveTo(look - 2.6, -1.8)
    ctx.lineTo(look - 0.6, -0.5)
    ctx.lineTo(look - 2.6, 0.8)
    ctx.moveTo(look + 2.8, -1.8)
    ctx.lineTo(look + 0.8, -0.5)
    ctx.lineTo(look + 2.8, 0.8)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(look - 1.4, 2.8)
    ctx.lineTo(look + 1.4, 2.4)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.moveTo(look - 2.6, -2.2)
    ctx.lineTo(look - 0.5, -1.3)
    ctx.moveTo(look + 2.8, -2.2)
    ctx.lineTo(look + 0.7, -1.3)
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(look - 1.4, -0.1, 0.9, 0, Math.PI * 2)
    ctx.arc(look + 1.8, -0.1, 0.9, 0, Math.PI * 2)
    ctx.fill()

    if (fighter.expression === 'shout') {
      ctx.beginPath()
      ctx.ellipse(look + 0.2, 2.9, 1.9, 1.5, 0, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.moveTo(look - 1.1, 2.8)
      ctx.lineTo(look + 1.4, 2.8)
      ctx.stroke()
    }
  }
  ctx.restore()

  drawSpear(
    ctx,
    fighter.spearAngle,
    fighter.spearExt,
    fighter.weaponAlpha,
    palette.ink,
    palette.shaft,
  )

  drawArm(
    ctx,
    fighter.facing * 3.2,
    -33,
    fighter.rShoulder,
    fighter.rElbow,
    palette.ink,
    2.05,
    fighter.rHand,
  )

  ctx.restore()

  if (alpha === 1) {
    for (const v of fighter.vfx) {
      drawVfx(ctx, v, x, y, bounds, palette.ink, palette.bg)
    }
    if (fighter.say) {
      drawSpeech(ctx, fighter.say, x, y, bounds, palette.bg)
    }
  }
}

export default function StickmanFight() {
  const prefersReducedMotion = useReducedMotion()
  const arenaRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const [hoveredFighter, setHoveredFighter] = useState<Who | null>(null)
  const [kaiX, setKaiX] = useState(0.36)
  const [renX, setRenX] = useState(0.64)

  const boundsRef = useRef<DomBounds>({
    width: 640,
    height: 128,
    minX: 28,
    maxX: 612,
    minYOffset: -64,
    groundY: 126.5,
  })

  const clipRef = useRef<ClipResult | null>(null)
  const frameCursorRef = useRef(0)

  const buildNextClip = useCallback((kx: number, rx: number): ClipResult => {
    const b = boundsRef.current
    const who: Who = Math.random() < 0.5 ? 'kai' : 'ren'
    const pool = MOVE_LIST.filter((mv) => !mv.only || mv.only === who)
    const info = pool[Math.floor(Math.random() * pool.length)]
    const outcome = pickOutcome(info.outs)

    return generateClip({
      move: info.id,
      attacker: who,
      outcome,
      kaiX: clamp(kx, b.minX, b.maxX),
      renX: clamp(rx, b.minX, b.maxX),
      minX: b.minX,
      maxX: b.maxX,
    })
  }, [])

  useEffect(() => {
    const arena = arenaRef.current
    const canvas = canvasRef.current
    if (!arena || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const measureDom = () => {
      const rect = arena.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(240, Math.floor(rect.width))
      const h = Math.max(108, Math.floor(rect.height))
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      boundsRef.current = {
        width: w,
        height: h,
        minX: 28,
        maxX: Math.max(28, w - 28),
        minYOffset: -(h - 56),
        groundY: h - 1.5,
      }
    }

    measureDom()
    const observer = new ResizeObserver(measureDom)
    observer.observe(arena)

    if (!clipRef.current) {
      const b = boundsRef.current
      clipRef.current = buildNextClip(b.width * 0.36, b.width * 0.64)
    }

    let rafId = 0
    let lastTime = performance.now()
    let lastKaiXKey = -1
    let lastRenXKey = -1

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const clip = clipRef.current!
      const idx = clamp(Math.floor(frameCursorRef.current), 0, CLIP_FRAMES - 1)
      const nextIdx = Math.min(CLIP_FRAMES - 1, idx + 1)
      const frac = frameCursorRef.current - idx

      const pair =
        frac > 0.01 && idx !== nextIdx
          ? mix(clip.frames[idx], clip.frames[nextIdx], frac)
          : clip.frames[idx]

      if (!prefersReducedMotion) {
        frameCursorRef.current += dt * CLIP_FPS * pair.speed
        if (frameCursorRef.current >= CLIP_FRAMES) {
          const lastF = clip.frames[CLIP_FRAMES - 1]
          clipRef.current = buildNextClip(lastF.kai.x, lastF.ren.x)
          frameCursorRef.current = 0
        }
      }

      const b = boundsRef.current
      const phase = (frameCursorRef.current / CLIP_FRAMES) * Math.PI * 2
      const root = document.documentElement
      const isDark =
        root.classList.contains('dark') ||
        root.getAttribute('data-theme') === 'dark'

      const ink = isDark ? '#e4e4e7' : '#18181b'
      const bg = isDark ? '#09090b' : '#ffffff'
      const headFill = isDark ? '#18181b' : '#ffffff'
      const shadow = isDark
        ? 'rgba(255, 255, 255, 0.16)'
        : 'rgba(0, 0, 0, 0.12)'
      const shaft = isDark ? '#d97706' : '#78350f'

      ctx.save()
      ctx.clearRect(0, 0, b.width, b.height)
      if (pair.shake > 0.05 && !prefersReducedMotion) {
        ctx.translate(
          (Math.random() - 0.5) * pair.shake * 2,
          (Math.random() - 0.5) * pair.shake * 2,
        )
      }

      const kaiPalette = {
        ink,
        bg,
        headFill,
        outfit: isDark ? '#60a5fa' : FIGHTERS.kai.color,
        band: isDark ? '#93c5fd' : FIGHTERS.kai.band,
        shadow,
        shaft,
      }
      const renPalette = {
        ink,
        bg,
        headFill,
        outfit: isDark ? '#facc15' : FIGHTERS.ren.color,
        band: isDark ? '#fb923c' : FIGHTERS.ren.band,
        shadow,
        shaft,
      }

      for (const c of pair.kai.clones) {
        drawFighter(
          ctx,
          { ...pair.kai, x: c.x },
          b,
          kaiPalette,
          phase,
          c.alpha,
        )
      }
      for (const c of pair.ren.clones) {
        drawFighter(
          ctx,
          { ...pair.ren, x: c.x },
          b,
          renPalette,
          phase,
          c.alpha,
        )
      }
      if (pair.kai.afterimage && idx >= 2 && !prefersReducedMotion) {
        drawFighter(ctx, clip.frames[idx - 2].kai, b, kaiPalette, phase, 0.22)
      }
      if (pair.ren.afterimage && idx >= 2 && !prefersReducedMotion) {
        drawFighter(ctx, clip.frames[idx - 2].ren, b, renPalette, phase, 0.22)
      }

      drawFighter(ctx, pair.ren, b, renPalette, phase, 1)
      drawFighter(ctx, pair.kai, b, kaiPalette, phase, 1)

      for (const p of pair.projectiles) {
        drawProjectile(ctx, p, b, ink, shaft)
      }

      ctx.restore()

      const kNorm = clamp(pair.kai.x, b.minX, b.maxX) / b.width
      const kKey = Math.round(kNorm * 50)
      if (kKey !== lastKaiXKey) {
        lastKaiXKey = kKey
        setKaiX(kNorm)
      }
      const rNorm = clamp(pair.ren.x, b.minX, b.maxX) / b.width
      const rKey = Math.round(rNorm * 50)
      if (rKey !== lastRenXKey) {
        lastRenXKey = rKey
        setRenX(rNorm)
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame)
      }
    }

    rafId = requestAnimationFrame(renderFrame)
    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [buildNextClip, prefersReducedMotion])

  return (
    <div className="mt-8">
      <div
        ref={arenaRef}
        data-stickman-arena
        aria-label="HTML canvas stickman spar: Kai and Ren"
        className="border-border/50 relative h-32 w-full overflow-hidden border-b select-none sm:h-36"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none block h-full w-full"
        />

        <div
          style={{ left: `${kaiX * 100}%` }}
          className="absolute bottom-0 -translate-x-1/2"
        >
          <AnimatePresence>
            {hoveredFighter === 'kai' && (
              <motion.span
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 4, scale: 0.92 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 2, scale: 0.95 }
                }
                transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                className="border-border/80 bg-background/95 pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded-full border px-2 py-0.5 font-mono text-[10px] leading-none font-medium whitespace-nowrap text-blue-600 shadow-xs dark:text-blue-400"
              >
                Kai
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="button"
            aria-label="Fighter Kai"
            onMouseEnter={() => setHoveredFighter('kai')}
            onMouseLeave={() => setHoveredFighter(null)}
            onFocus={() => setHoveredFighter('kai')}
            onBlur={() => setHoveredFighter(null)}
            className="focus-visible:outline-accent block h-16 w-14 cursor-default rounded-lg bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2"
          />
        </div>

        <div
          style={{ left: `${renX * 100}%` }}
          className="absolute bottom-0 -translate-x-1/2"
        >
          <AnimatePresence>
            {hoveredFighter === 'ren' && (
              <motion.span
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 4, scale: 0.92 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 2, scale: 0.95 }
                }
                transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                className="border-border/80 bg-background/95 pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded-full border px-2 py-0.5 font-mono text-[10px] leading-none font-medium whitespace-nowrap text-amber-600 shadow-xs dark:text-amber-400"
              >
                Ren
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="button"
            aria-label="Fighter Ren"
            onMouseEnter={() => setHoveredFighter('ren')}
            onMouseLeave={() => setHoveredFighter(null)}
            onFocus={() => setHoveredFighter('ren')}
            onBlur={() => setHoveredFighter(null)}
            className="focus-visible:outline-accent block h-16 w-14 cursor-default rounded-lg bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2"
          />
        </div>
      </div>
    </div>
  )
}
