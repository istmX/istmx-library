'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const POEM_LINES = [
  { text: 'when death', focal: false },
  { text: 'takes my hand', focal: false },
  { text: 'i will hold you', focal: false },
  { text: 'with the other', focal: false },
  { text: 'and promise to find you', focal: true },
  { text: 'in every lifetime', focal: false },
] as const

export default function QuoteBanner() {
  const cardRef = useRef<HTMLElement>(null)
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([])
  const attributionRef = useRef<HTMLElement>(null)
  const connectorPathRef = useRef<SVGPathElement>(null)
  const arrowShaftRef = useRef<SVGPathElement>(null)
  const arrowHeadRef = useRef<SVGPathElement>(null)
  const annotationRef = useRef<HTMLSpanElement>(null)
  const heartRef = useRef<HTMLDivElement>(null)
  const accentRefs = useRef<(SVGPathElement | null)[]>([])

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const lines = lineRefs.current.filter(Boolean) as HTMLSpanElement[]
    const connector = connectorPathRef.current
    const arrowShaft = arrowShaftRef.current
    const arrowHead = arrowHeadRef.current
    const annotation = annotationRef.current
    const heart = heartRef.current
    const attribution = attributionRef.current
    const accents = accentRefs.current.filter(Boolean) as SVGPathElement[]

    const prepStroke = (path: SVGPathElement | null) => {
      if (!path) return 0
      const length = path.getTotalLength()
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
      })
      return length
    }

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set([...lines, attribution, annotation, heart].filter(Boolean), {
        opacity: 1,
        y: 0,
        scale: 1,
      })
      ;[connector, arrowShaft, arrowHead, ...accents].forEach((path) => {
        if (!path) return
        gsap.set(path, { strokeDashoffset: 0, opacity: 1 })
      })
    })

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      prepStroke(connector)
      prepStroke(arrowShaft)
      prepStroke(arrowHead)
      accents.forEach((p) => prepStroke(p))

      gsap.set(lines, { y: 20, opacity: 0 })
      if (attribution) gsap.set(attribution, { y: 10, opacity: 0 })
      if (annotation) gsap.set(annotation, { y: 6, opacity: 0 })
      if (heart) gsap.set(heart, { scale: 0.72, opacity: 0 })

      let pulseTween: gsap.core.Tween | null = null

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          once: true,
        },
      })

      // 1. Poem lines reveal one by one
      tl.to(lines, {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power3.out',
      })

      if (attribution) {
        tl.to(
          attribution,
          { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' },
          '-=0.3',
        )
      }

      // 2. Curved pencil connector draws itself
      if (connector) {
        tl.to(
          connector,
          { strokeDashoffset: 0, duration: 0.85, ease: 'power2.out' },
          '-=0.25',
        )
      }

      // 3. Annotation text & hand-drawn arrow draw in
      if (annotation) {
        tl.to(
          annotation,
          { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' },
          '-=0.35',
        )
      }

      if (arrowShaft) {
        tl.to(
          arrowShaft,
          { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' },
          '-=0.3',
        )
      }

      if (arrowHead) {
        tl.to(
          arrowHead,
          { strokeDashoffset: 0, duration: 0.25, ease: 'power2.out' },
          '-=0.15',
        )
      }

      // 4. Heart scales in, then settles into slow pulse
      if (heart) {
        tl.to(
          heart,
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: 'back.out(1.6)',
            onComplete: () => {
              pulseTween = gsap.to(heart, {
                scale: 1.06,
                duration: 1.4,
                yoyo: true,
                repeat: -1,
                ease: 'sine.inOut',
              })
            },
          },
          '-=0.25',
        )
      }

      if (accents.length > 0) {
        tl.to(
          accents,
          {
            strokeDashoffset: 0,
            duration: 0.35,
            stagger: 0.08,
            ease: 'power2.out',
          },
          '-=0.3',
        )
      }

      return () => {
        pulseTween?.kill()
      }
    })

    return () => {
      mm.revert()
    }
  }, [])

  return (
    <figure
      ref={cardRef}
      className="border-border/80 bg-surface/60 relative w-full overflow-hidden rounded-2xl border px-6 pt-7 pb-14 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:px-8 sm:pt-8 sm:pb-16 dark:bg-[#121214]"
    >
      {/* Subtle grain/noise texture overlay (2-3% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Oversized faint opening quote mark behind poem (~6% opacity, ~10rem) */}
      <span
        aria-hidden="true"
        className="font-serif text-foreground/[0.06] pointer-events-none absolute -top-6 left-3 leading-none select-none sm:left-5"
        style={{ fontSize: '10rem' }}
      >
        &ldquo;
      </span>

      {/* Two-column editorial layout on desktop, stacked on mobile */}
      <div className="relative z-10 grid grid-cols-1 items-center gap-8 md:grid-cols-[1.25fr_0.85fr] md:gap-6">
        {/* Left Column: Poem + Attribution (left-aligned with Aryan/bio below) */}
        <div className="relative">
          <blockquote className="font-serif text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.35] tracking-[-0.02em] italic">
            {POEM_LINES.map((line, index) => (
              <span
                key={line.text}
                ref={(el) => {
                  lineRefs.current[index] = el
                }}
                className={`block ${
                  line.focal
                    ? 'text-foreground dark:text-white'
                    : 'text-foreground/60 dark:text-white/60'
                }`}
              >
                {line.focal ? (
                  <>
                    <span className="text-foreground/60 dark:text-white/60">
                      and{' '}
                    </span>
                    <span>promise to find you</span>
                  </>
                ) : (
                  line.text
                )}
              </span>
            ))}
          </blockquote>

          <figcaption
            ref={attributionRef}
            className="text-muted/80 mt-4 font-mono text-xs tracking-wide"
          >
            &mdash; author
          </figcaption>

          {/* Subtle pencil-scribble curved connector from poem toward heart (desktop) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 64"
            fill="none"
            className="text-foreground/25 pointer-events-none absolute -right-10 -bottom-2 hidden h-14 w-40 overflow-visible md:block dark:text-white/25"
          >
            <path
              ref={connectorPathRef}
              d="M6 48C46 58 92 46 118 26C132 15 152 14 174 22"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeDasharray="4 5"
            />
          </svg>
        </div>

        {/* Right Column: Heart illustration + Handwritten annotation + Soft red glow */}
        <div className="relative flex items-center justify-end gap-3 self-end md:self-center md:justify-center">
          {/* Soft red radial-gradient glow bleeding gently into background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 size-44 -translate-y-1/2 rounded-full opacity-60 blur-2xl md:right-auto md:left-1/2 md:-translate-x-1/4"
            style={{
              background:
                'radial-gradient(circle, rgba(225, 29, 72, 0.16) 0%, rgba(225, 29, 72, 0.04) 55%, transparent 75%)',
            }}
          />

          {/* Handwritten annotation + curving arrow */}
          <div className="relative z-10 flex items-center gap-2 select-none">
            <span
              ref={annotationRef}
              className="font-[family-name:var(--font-handwriting)] text-lg leading-none text-rose-500/90 sm:text-xl dark:text-rose-400/90"
            >
              my heart when i saw you
            </span>

            <svg
              aria-hidden="true"
              viewBox="0 0 42 24"
              fill="none"
              className="h-5 w-9 shrink-0 overflow-visible text-rose-500/80 sm:w-10 dark:text-rose-400/80"
            >
              <path
                ref={arrowShaftRef}
                d="M2 15C11 19 20 14 23 8C25 4 19 3 18 7C17 11 26 14 38 11"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                ref={arrowHeadRef}
                d="M33 7.5L39 10.8L34.5 15.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Enlarged (~1.5x) Red Heart with Arrow + subtle hand-drawn sparkles */}
          <div className="relative z-10 flex shrink-0 items-center justify-center">
            {/* Tiny hand-drawn sparkles near heart */}
            <svg
              aria-hidden="true"
              viewBox="0 0 88 88"
              fill="none"
              className="pointer-events-none absolute -inset-2.5 size-[calc(100%+20px)] overflow-visible text-rose-400/65"
            >
              <path
                ref={(el) => {
                  accentRefs.current[0] = el
                }}
                d="M14 14L15.2 18.2L19.4 19.4L15.2 20.6L14 24.8L12.8 20.6L8.6 19.4L12.8 18.2L14 14Z"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              <path
                ref={(el) => {
                  accentRefs.current[1] = el
                }}
                d="M72 64V72M68 68H76"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            </svg>

            <div
              ref={heartRef}
              className="relative flex size-16 items-center justify-center sm:size-[72px]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                fill="none"
                className="size-full overflow-visible text-[#e11d48]"
              >
                {/* Heart body */}
                <path
                  d="M24 39.5C24 39.5 8 29 8 17.8C8 12.6 12.1 8.8 16.9 8.8C20 8.8 22.6 10.4 24 12.7C25.4 10.4 28 8.8 31.1 8.8C35.9 8.8 40 12.6 40 17.8C40 29 24 39.5 24 39.5Z"
                  fill="currentColor"
                />
                {/* Cutout gap around lower arrow shaft */}
                <path
                  d="M9.5 34.5L22.5 21.5"
                  stroke="currentColor"
                  strokeWidth="6.2"
                  strokeLinecap="round"
                  className="text-surface dark:text-[#121214]"
                />
                {/* Arrow shaft + fletching (bottom-left) */}
                <path
                  d="M7.5 36.5L22.5 21.5"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M6.5 32.5L11.5 32.5L11.5 37.5M10.5 28.5L15.5 28.5L15.5 33.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Arrow shaft exiting top-right + arrowhead */}
                <path
                  d="M35.5 11.5L41 6"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M35 5.5L42.5 4.5L41.5 12L35 5.5Z"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}
