'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'

type WireframeLinkPreviewProps = {
  children: ReactNode
  title: string
  subtitle?: string
  urlLabel: string
  iframeUrl?: string
  status?: string
  className?: string
}

export default function WireframeLinkPreview({
  children,
  title,
  iframeUrl,
  className = '',
}: WireframeLinkPreviewProps) {
  const triggerRef = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const [placement, setPlacement] = useState<{
    vertical: 'above' | 'below'
    horizontal: 'left' | 'right'
  }>({ vertical: 'above', horizontal: 'left' })
  const reduceMotion = useReducedMotion()

  function updatePlacement() {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const previewHeight = iframeUrl ? 210 : 112
    const previewWidth = 320

    const vertical = rect.top < previewHeight + 16 ? 'below' : 'above'
    const horizontal =
      rect.left + previewWidth > window.innerWidth - 16 ? 'right' : 'left'

    setPlacement({ vertical, horizontal })
  }

  function handleOpen() {
    updatePlacement()
    setOpen(true)
  }

  const verticalClass =
    placement.vertical === 'below'
      ? 'top-[calc(100%+10px)]'
      : 'bottom-[calc(100%+10px)]'
  const horizontalClass =
    placement.horizontal === 'right' ? 'right-0' : 'left-0'
  const enterY = placement.vertical === 'below' ? -6 : 6

  return (
    <span
      ref={triggerRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={handleOpen}
      onMouseLeave={() => setOpen(false)}
      onFocus={handleOpen}
      onBlur={() => setOpen(false)}
    >
      {children}

      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={
              reduceMotion ? { opacity: 1 } : { opacity: 0, y: enterY, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: enterY * 0.6, scale: 0.98 }
            }
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className={`border-border bg-background pointer-events-none absolute z-40 block w-72 overflow-hidden rounded-xl border shadow-xl sm:w-80 ${verticalClass} ${horizontalClass}`}
          >
            {iframeUrl ? (
              <span className="bg-surface/30 relative block h-44 w-full overflow-hidden sm:h-48">
                <iframe
                  src={iframeUrl}
                  title={`Live preview of ${title}`}
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin"
                  className="pointer-events-none h-[720px] w-[1280px] origin-top-left scale-[0.225] border-0 bg-white sm:scale-[0.25]"
                />
              </span>
            ) : (
              <span className="text-muted flex h-24 items-center justify-center px-4 text-center font-mono text-[11px]">
                No preview available
              </span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
