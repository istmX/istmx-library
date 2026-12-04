'use client'

import { useEffect, useRef } from 'react'

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const

export default function AsciiRidgeField({
  className = '',
}: {
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const baseCanvasRef = useRef<HTMLCanvasElement>(null)
  const accentCanvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const baseCanvas = baseCanvasRef.current
    const accentCanvas = accentCanvasRef.current
    if (!container || !baseCanvas || !accentCanvas) return

    let disposed = false
    const img = new window.Image()
    img.src = '/hero-mountains.jpg'

    const draw = () => {
      if (disposed || !img.complete || img.naturalWidth === 0) return

      const width = container.clientWidth
      const height = container.clientHeight
      if (width === 0 || height === 0) return

      // Sample at 2px blocks so the Bayer dither pattern is visibly crisp
      const pixelSize = 2
      const sampleW = Math.max(1, Math.floor(width / pixelSize))
      const sampleH = Math.max(1, Math.floor(height / pixelSize))

      for (const canvas of [baseCanvas, accentCanvas]) {
        canvas.width = sampleW
        canvas.height = sampleH
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`
      }

      const offscreen = document.createElement('canvas')
      offscreen.width = sampleW
      offscreen.height = sampleH
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true })
      if (!offCtx) return

      // Crop the scenic snowy peaks + dark foreground ridge band (30%..70% height)
      const cropY = img.naturalHeight * 0.3
      const cropH = img.naturalHeight * 0.42
      const targetAspect = width / height
      const sourceAspect = img.naturalWidth / cropH

      let sx = 0
      let sy = cropY
      let sw = img.naturalWidth
      let sh = cropH

      if (sourceAspect > targetAspect) {
        sw = cropH * targetAspect
        sx = (img.naturalWidth - sw) * 0.5
      } else {
        sh = img.naturalWidth / targetAspect
        sy = cropY + (cropH - sh) * 0.35
      }

      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sampleW, sampleH)
      const src = offCtx.getImageData(0, 0, sampleW, sampleH)

      const baseCtx = baseCanvas.getContext('2d')
      const accentCtx = accentCanvas.getContext('2d')
      if (!baseCtx || !accentCtx) return

      const baseImg = baseCtx.createImageData(sampleW, sampleH)
      const accentImg = accentCtx.createImageData(sampleW, sampleH)

      const isDark = document.documentElement.classList.contains('dark')

      for (let y = 0; y < sampleH; y++) {
        for (let x = 0; x < sampleW; x++) {
          const i = (y * sampleW + x) * 4
          const r = src.data[i]
          const g = src.data[i + 1]
          const b = src.data[i + 2]

          const bayer = (BAYER_4X4[y % 4][x % 4] + 0.5) / 16 - 0.5
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255

          // Remap so uniform bright sky stays clean and only ridges/peaks dither
          const ridgeLum = Math.max(0, Math.min(1, (lum - 0.08) / 0.56))
          const threshold = ridgeLum + bayer * 0.36
          const isInk = isDark ? threshold > 0.58 : threshold < 0.52

          if (isInk) {
            // Pure monochrome ink (no red/brown tint) matching site foreground
            if (isDark) {
              baseImg.data[i] = 245
              baseImg.data[i + 1] = 245
              baseImg.data[i + 2] = 245
              baseImg.data[i + 3] = 52
            } else {
              baseImg.data[i] = 23
              baseImg.data[i + 1] = 23
              baseImg.data[i + 2] = 23
              baseImg.data[i + 3] = 56
            }

            // Accent layer: #3073f0 blue dithered highlight around cursor
            accentImg.data[i] = 48
            accentImg.data[i + 1] = 115
            accentImg.data[i + 2] = 240
            accentImg.data[i + 3] = 150
          }
        }
      }

      baseCtx.putImageData(baseImg, 0, 0)
      accentCtx.putImageData(accentImg, 0, 0)
    }

    img.onload = draw
    if (img.complete) draw()

    const resizeObserver = new ResizeObserver(draw)
    resizeObserver.observe(container)

    const themeObserver = new MutationObserver(draw)
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    let frame = 0
    let pointer: PointerEvent | null = null

    const updateCursor = () => {
      frame = 0
      if (!pointer) return
      const { left, top, right, bottom } = container.getBoundingClientRect()
      const { clientX, clientY } = pointer
      if (
        clientX < left ||
        clientX > right ||
        clientY < top ||
        clientY > bottom
      ) {
        container.style.setProperty('--ridge-x', '-200px')
        container.style.setProperty('--ridge-y', '-200px')
        return
      }
      container.style.setProperty('--ridge-x', `${clientX - left}px`)
      container.style.setProperty('--ridge-y', `${clientY - top}px`)
    }

    const onPointerMove = (event: PointerEvent) => {
      pointer = event
      if (!frame) frame = window.requestAnimationFrame(updateCursor)
    }

    const onPointerLeave = () => {
      pointer = null
      container.style.setProperty('--ridge-x', '-200px')
      container.style.setProperty('--ridge-y', '-200px')
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', onPointerLeave)

    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('blur', onPointerLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden select-none [mask-image:linear-gradient(to_bottom,black_45%,transparent_100%)] ${className}`}
    >
      <div className="relative h-full w-full [mask-image:linear-gradient(to_right,transparent_0%,black_6%,black_94%,transparent_100%)]">
        <canvas
          ref={baseCanvasRef}
          className="block h-full w-full [image-rendering:pixelated]"
        />
        <canvas
          ref={accentCanvasRef}
          className="pointer-events-none absolute inset-0 block h-full w-full [image-rendering:pixelated]"
          style={{
            maskImage:
              'radial-gradient(120px circle at var(--ridge-x, -200px) var(--ridge-y, -200px), black 0%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(120px circle at var(--ridge-x, -200px) var(--ridge-y, -200px), black 0%, transparent 100%)',
          }}
        />
      </div>
    </div>
  )
}
