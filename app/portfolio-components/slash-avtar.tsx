'use client'

/**
 * <SlashAvatar />  –  every few seconds the katana slashes and cuts the sakura.
 *
 * TWO MODES
 *  1) Layered (pixel-perfect, recommended)
 *       <SlashAvatar src="/avatar-base.png" swordSrc="/avatar-sword.png" flowersSrc="/avatar-flowers.png" />
 *       The real sword swings, the real flowers are cut into 3 pieces that fall, then bloom back.
 *       Make the 3 files with:  python extract_layers.py my-avatar.png --out public/avatar
 *  2) Overlay (just one image, zero setup)
 *       <SlashAvatar src="/avatar.png" />
 *       The image stays as-is; a sharp slash arc, cut flashes, a blade glint and thick vector sakura
 *       petals burst over it.
 *
 * Pure CSS keyframes (transform + opacity only), one shared clock so every piece stays in sync,
 * pauses off-screen / in background tabs, static image when the user prefers reduced motion.
 * Put badges (like your QR button) in `children`; they sit above the animation.
 */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type Pt = [number, number]

export interface SlashGeometry {
  /** Hand position on the hilt, % of the avatar. The sword rotates around it. */
  pivot: Pt
  /** Blade angle at rest, degrees clockwise from straight up. */
  restAngle: number
  /** Where the blade starts / ends at rest (for the glint), %. */
  guard: Pt
  tip: Pt
  /** Extra swing angles (degrees) at which the two cuts land. */
  slash: [number, number]
  /** Flowers bloom back from here, %. */
  flowerOrigin: Pt
}

const DEFAULT_GEOMETRY: SlashGeometry = {
  pivot: [17, 90],
  restAngle: 16.5,
  guard: [19.5, 80],
  tip: [43.6, 0],
  slash: [52, 73],
  flowerOrigin: [82, 70],
}

export interface SlashAvatarProps {
  /** Layered mode: the avatar with sword + flowers removed. Overlay mode: the full avatar. */
  src: string
  swordSrc?: string
  flowersSrc?: string
  alt?: string
  /** px number or any CSS length. Works from ~64px to 400px. */
  size?: number | string
  /** CSS border-radius of the avatar. */
  radius?: string
  /** Seconds for one full loop (idle + slash + bloom). Min is clamped to fit the animation. */
  interval?: number
  /** Seconds of calm before each slash starts. */
  lead?: number
  /** Number of flying vector petals. */
  petals?: number
  geometry?: Partial<SlashGeometry>
  className?: string
  children?: ReactNode
}

/* ---------- helpers ---------- */

const rad = (d: number) => (d * Math.PI) / 180
const dir = (deg: number): Pt => [Math.sin(rad(deg)), -Math.cos(rad(deg))]
const n = (v: number) => +v.toFixed(3)

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A pie-slice polygon from the pivot, in CSS % coordinates (a half-plane when a1-a0 = 180). */
function wedge(p: Pt, a0: number, a1: number) {
  const pts: string[] = [`${n(p[0])}% ${n(p[1])}%`]
  const steps = Math.max(2, Math.ceil((a1 - a0) / 30))
  for (let i = 0; i <= steps; i++) {
    const [dx, dy] = dir(a0 + ((a1 - a0) * i) / steps)
    pts.push(`${n(p[0] + dx * 600)}% ${n(p[1] + dy * 600)}%`)
  }
  return `polygon(${pts.join(',')})`
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** true only while the avatar is on screen AND the tab is visible */
function useActive(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    const vis = () => setTabVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', vis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', vis)
    }
  }, [ref])
  return inView && tabVisible
}

/* ---------- component ---------- */

export default function SlashAvatar({
  src,
  swordSrc,
  flowersSrc,
  alt = '',
  size = 192,
  radius = '12%',
  interval = 6,
  lead = 1.1,
  petals = 16,
  geometry,
  className,
  children,
}: SlashAvatarProps) {
  const rawId = useId()
  const id = `sa${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const rootRef = useRef<HTMLDivElement>(null)
  const active = useActive(rootRef)
  const reduced = usePrefersReducedMotion()
  const layered = Boolean(swordSrc && flowersSrc)
  const g = { ...DEFAULT_GEOMETRY, ...geometry }

  const { css, petalNodes, cutLines, glint } = useMemo(() => {
    const P = g.pivot
    const L = Math.max(0.5, lead)
    const w0 = L - 0.35
    const tw = L
    const t1 = L + 0.09
    const t2 = L + 0.16
    const tSettle = L + 0.42
    const tHold = L + 0.9
    const tBack = L + 1.8
    const R0 = L + 1.9
    const R1 = R0 + 0.7
    const T = Math.max(interval, R1 + 0.6)
    const pct = (s: number) => `${((s / T) * 100).toFixed(3)}%`

    const kf = (name: string, frames: Array<[number, string, string?]>) =>
      `@keyframes ${name}{${frames
        .map(([t, body, ease]) => `${pct(t)}{${body}${ease ? `animation-timing-function:${ease};` : ''}}`)
        .join('')}}`

    const [a1, a2] = g.slash
    const rot = (r: number) => `rotate(${r}deg)`
    const phi1 = g.restAngle + a1
    const phi2 = g.restAngle + a2
    const [d1x, d1y] = dir(phi1)
    const [d2x, d2y] = dir(phi2)
    const eps = 0.4

    const swing: Array<[number, number, string?]> = [
      [0, 0],
      [w0, 0, 'cubic-bezier(.4,0,.2,1)'],
      [tw, -9, 'cubic-bezier(.6,0,.9,.5)'],
      [t1, a1, 'linear'],
      [t2, a2, 'cubic-bezier(.1,.7,.3,1)'],
      [tSettle, a2 + 3, 'linear'],
      [tHold, a2 + 3, 'cubic-bezier(.5,0,.2,1)'],
      [tBack, 0],
      [T, 0],
    ]

    const glow = (on: boolean) =>
      `filter:brightness(${on ? 1.5 : 1}) drop-shadow(0 0 ${on ? 3 : 0}px #c084fc);`

    const sword = kf(
      `${id}-sw`,
      swing.map(([t, r, e]) => [t, `transform:${rot(r)};${glow(t >= tw && t <= tSettle)}`, e]),
    )

    // trail rotates with the blade, then fades out after the swing
    const trailFrames: Array<[number, string, string?]> = [
      [0, `transform:${rot(0)};opacity:0;`],
      [w0, `transform:${rot(0)};opacity:0;`, 'cubic-bezier(.4,0,.2,1)'],
      [tw, `transform:${rot(-9)};opacity:0;`, 'cubic-bezier(.6,0,.9,.5)'],
      [tw + 0.03, `transform:${rot(-6)};opacity:1;`, 'linear'],
      [t1, `transform:${rot(a1)};opacity:1;`, 'linear'],
      [t2, `transform:${rot(a2)};opacity:1;`, 'cubic-bezier(.1,.7,.3,1)'],
      [tSettle, `transform:${rot(a2 + 3)};opacity:0.9;`, 'ease-out'],
      [tSettle + 0.28, `transform:${rot(a2 + 3)};opacity:0;`],
      [T, `transform:${rot(0)};opacity:0;`],
    ]

    const flash = (name: string, tc: number) =>
      kf(name, [
        [0, 'opacity:0;transform:scale(.35);'],
        [tc - 0.02, 'opacity:0;transform:scale(.35);'],
        [tc + 0.02, 'opacity:1;transform:scale(1);'],
        [tc + 0.34, 'opacity:0;transform:scale(1);'],
        [T, 'opacity:0;transform:scale(.35);'],
      ])

    const rest = 'opacity:1;transform:translate(0%,0%) rotate(0deg) scale(1);'
    const gone = (x: number, y: number, r: number) =>
      `opacity:0;transform:translate(${x}%,${y}%) rotate(${r}deg) scale(.96);`
    const bloomFrom = 'opacity:0;transform:translate(0%,0%) rotate(0deg) scale(.86);'
    const bloom = [
      [R0, bloomFrom, 'cubic-bezier(.2,.9,.3,1.25)'],
      [R1, rest],
      [T, rest],
    ] as Array<[number, string, string?]>
    const fall = 'cubic-bezier(.4,0,.9,.6)'

    const bandA = kf(`${id}-ba`, [
      [0, rest],
      [t1, rest, 'cubic-bezier(.2,.7,.3,1)'],
      [t1 + 0.22, `opacity:1;transform:translate(-3%,-5%) rotate(-4deg) scale(1);`, fall],
      [t1 + 1.2, gone(-7, 26, -12)],
      ...bloom,
    ])
    const bandM = kf(`${id}-bm`, [
      [0, rest],
      [t1, rest, 'cubic-bezier(.2,.7,.3,1)'],
      [t2 + 0.2, `opacity:1;transform:translate(2%,3%) rotate(2deg) scale(1);`, fall],
      [t2 + 1.2, gone(5, 30, 10)],
      ...bloom,
    ])
    const bandB = kf(`${id}-bb`, [
      [0, rest],
      [t2, rest, 'cubic-bezier(.2,.7,.3,1)'],
      [t2 + 0.25, `opacity:1;transform:translate(2%,5%) rotate(3deg) scale(1);`, fall],
      [t2 + 1.25, gone(3, 34, 9)],
      ...bloom,
    ])

    const shake = kf(`${id}-sh`, [
      [0, 'transform:translate(0,0);'],
      [t1, 'transform:translate(0,0);'],
      [t1 + 0.04, 'transform:translate(1.6px,-1px);'],
      [t1 + 0.08, 'transform:translate(-1.2px,.8px);'],
      [t1 + 0.12, 'transform:translate(.8px,-.4px);'],
      [t1 + 0.17, 'transform:translate(0,0);'],
      [T, 'transform:translate(0,0);'],
    ])

    const petal = (name: string, tc: number) =>
      kf(name, [
        [0, 'opacity:0;transform:translate(0px,0px) rotate(0deg) scale(.4);'],
        [tc - 0.01, 'opacity:0;transform:translate(0px,0px) rotate(0deg) scale(.4);'],
        [tc + 0.03, 'opacity:1;transform:translate(0px,0px) rotate(0deg) scale(1);', 'cubic-bezier(.1,.8,.3,1)'],
        [
          tc + 0.55,
          'opacity:1;transform:translate(calc(var(--dx)*.5),calc(var(--dy)*.12 - 7px)) rotate(calc(var(--r)*.45)) scale(1);',
          'cubic-bezier(.45,0,.9,.7)',
        ],
        [tc + 1.7, 'opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(.85);'],
        [T, 'opacity:0;transform:translate(0px,0px) rotate(0deg) scale(.4);'],
      ])

    // blade glint: a bright streak runs hilt -> tip just before the wind-up
    const gs = Math.max(0.05, L - 0.85)
    const vx = g.tip[0] - g.guard[0]
    const vy = g.tip[1] - g.guard[1]
    const glintKf = kf(`${id}-gl`, [
      [0, 'opacity:0;transform:translate(0px,0px);'],
      [gs, 'opacity:0;transform:translate(0px,0px);', 'ease-in-out'],
      [gs + 0.06, 'opacity:1;transform:translate(0px,0px);', 'ease-in-out'],
      [gs + 0.4, `opacity:1;transform:translate(${n(vx)}px,${n(vy)}px);`],
      [gs + 0.46, `opacity:0;transform:translate(${n(vx)}px,${n(vy)}px);`],
      [T, 'opacity:0;transform:translate(0px,0px);'],
    ])

    const css = [
      sword,
      kf(`${id}-tr`, trailFrames),
      flash(`${id}-f1`, t1),
      flash(`${id}-f2`, t2),
      bandA,
      bandM,
      bandB,
      shake,
      petal(`${id}-p1`, t1),
      petal(`${id}-p2`, t2),
      glintKf,
      `.${id}[data-active="false"] *{animation-play-state:paused!important}`,
      `.${id} .a{animation-duration:${T}s;animation-iteration-count:infinite;animation-timing-function:linear;animation-fill-mode:both}`,
      `.${id} .o{transform-origin:${P[0]}% ${P[1]}%}`,
      `.${id} .os{transform-origin:${P[0]}px ${P[1]}px}`,
      `.${id} .fo{transform-origin:${g.flowerOrigin[0]}% ${g.flowerOrigin[1]}%}`,
      `.${id} .sw{animation-name:${id}-sw;will-change:transform,filter}`,
      `.${id} .tr{animation-name:${id}-tr;opacity:0}`,
      `.${id} .f1{animation-name:${id}-f1;opacity:0}`,
      `.${id} .f2{animation-name:${id}-f2;opacity:0}`,
      `.${id} .ba{animation-name:${id}-ba;will-change:transform,opacity}`,
      `.${id} .bm{animation-name:${id}-bm;will-change:transform,opacity}`,
      `.${id} .bb{animation-name:${id}-bb;will-change:transform,opacity}`,
      `.${id} .sh{animation-name:${id}-sh}`,
      `.${id} .p1{animation-name:${id}-p1;opacity:0}`,
      `.${id} .p2{animation-name:${id}-p2;opacity:0}`,
      `.${id} .gl{animation-name:${id}-gl;opacity:0}`,
    ].join('')

    // ---- petals: thick, sharp vector sakura scattered along the two cut lines ----
    const rnd = mulberry32(7)
    const petalNodes = Array.from({ length: Math.max(0, petals) }, (_, i) => {
      const line = i % 5 < 3 ? 1 : 2
      const [dx, dy] = line === 1 ? [d1x, d1y] : [d2x, d2y]
      const s = line === 1 ? 58 + rnd() * 34 : 18 + rnd() * 38
      const off = (rnd() - 0.5) * 8
      const x = P[0] + dx * s - dy * off
      const y = P[1] + dy * s + dx * off
      const w = 3.8 + rnd() * 2.6
      return {
        key: i,
        line,
        x: n(x),
        y: n(y),
        w: n(w),
        h: n(w * 1.2),
        style: {
          ['--dx' as string]: `${n((rnd() - 0.45) * 40)}px`,
          ['--dy' as string]: `${n(26 + rnd() * 26)}px`,
          ['--r' as string]: `${n((rnd() < 0.5 ? -1 : 1) * (120 + rnd() * 200))}deg`,
          animationDelay: `${n(rnd() * 0.12)}s`,
        } as CSSProperties,
      }
    })

    const cutLines = {
      one: [P[0], P[1], n(P[0] + d1x * 130), n(P[1] + d1y * 130)] as const,
      two: [P[0], P[1], n(P[0] + d2x * 130), n(P[1] + d2y * 130)] as const,
      clipA: wedge(P, phi1 - 180, phi1 + eps),
      clipM: wedge(P, phi1 - eps, phi2 + eps),
      clipB: wedge(P, phi2 - eps, phi2 + 180),
    }
    const ux = vx / Math.hypot(vx, vy)
    const uy = vy / Math.hypot(vx, vy)
    const glint = [g.guard[0], g.guard[1], n(g.guard[0] + ux * 9), n(g.guard[1] + uy * 9)] as const

    return { css, petalNodes, cutLines, glint }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, interval, lead, petals, JSON.stringify(g)])

  const layer: CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    userSelect: 'none',
    pointerEvents: 'none',
  }

  // static picture: reduced motion
  if (reduced) {
    return (
      <div
        className={className}
        style={{ position: 'relative', width: size, aspectRatio: '1 / 1', flexShrink: 0 }}
      >
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: radius }}>
          <img src={src} alt={alt} draggable={false} style={layer} />
          {layered && <img src={flowersSrc} alt="" aria-hidden draggable={false} style={layer} />}
          {layered && <img src={swordSrc} alt="" aria-hidden draggable={false} style={layer} />}
        </div>
        {children}
      </div>
    )
  }

  return (
    <div
      ref={rootRef}
      data-active={active}
      className={`${id}${className ? ` ${className}` : ''}`}
      style={{ position: 'relative', width: size, aspectRatio: '1 / 1', flexShrink: 0 }}
    >
      <style>{css}</style>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: radius, isolation: 'isolate' }}>
        <div className="a sh" style={{ position: 'absolute', inset: 0 }}>
          <img src={src} alt={alt} draggable={false} decoding="async" style={layer} />

          {layered && (
            <>
              {(
                [
                  ['ba', cutLines.clipA],
                  ['bm', cutLines.clipM],
                  ['bb', cutLines.clipB],
                ] as const
              ).map(([cls, clip]) => (
                <img
                  key={cls}
                  className={`a ${cls} fo`}
                  src={flowersSrc}
                  alt=""
                  aria-hidden
                  draggable={false}
                  decoding="async"
                  style={{ ...layer, clipPath: clip }}
                />
              ))}
              <img className="a sw o" src={swordSrc} alt="" aria-hidden draggable={false} decoding="async" style={layer} />
            </>
          )}

          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}
          >
            <defs>
              <linearGradient id={`${id}-pg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff4f9" />
                <stop offset=".5" stopColor="#ffbcd6" />
                <stop offset="1" stopColor="#ff6aa4" />
              </linearGradient>
              <linearGradient
                id={`${id}-tg`}
                gradientUnits="userSpaceOnUse"
                x1={n(g.pivot[0] + dir(g.restAngle - 42)[0] * 96)}
                y1={n(g.pivot[1] + dir(g.restAngle - 42)[1] * 96)}
                x2={n(g.pivot[0] + dir(g.restAngle)[0] * 96)}
                y2={n(g.pivot[1] + dir(g.restAngle)[1] * 96)}
              >
                <stop offset="0" stopColor="#a855f7" stopOpacity="0" />
                <stop offset=".6" stopColor="#c4a1ff" stopOpacity=".55" />
                <stop offset="1" stopColor="#ffffff" stopOpacity=".95" />
              </linearGradient>
              <symbol id={`${id}-petal`} viewBox="0 0 20 24" overflow="visible">
                <path
                  d="M10 23.2C4.2 19.6 1.2 12.6 3.4 5.2C4.2 2.6 7 2 8.9 4.4L10 6.2L11.1 4.4C13 2 15.8 2.6 16.6 5.2C18.8 12.6 15.8 19.6 10 23.2Z"
                  fill="#d6417f"
                  transform="translate(.7 1)"
                />
                <path
                  d="M10 23.2C4.2 19.6 1.2 12.6 3.4 5.2C4.2 2.6 7 2 8.9 4.4L10 6.2L11.1 4.4C13 2 15.8 2.6 16.6 5.2C18.8 12.6 15.8 19.6 10 23.2Z"
                  fill={`url(#${id}-pg)`}
                  stroke="#ff4f96"
                  strokeWidth=".8"
                  strokeLinejoin="round"
                />
                <path d="M10 21V9M10 17L6.6 11.2M10 17L13.4 11.2" stroke="#ff4f96" strokeWidth=".5" strokeLinecap="round" opacity=".45" fill="none" />
              </symbol>
            </defs>

            {/* crescent slash trail: sharp white edge + soft violet body */}
            {(() => {
              const [px, py] = g.pivot
              const R = 96
              const a0 = g.restAngle - 42
              const a1r = g.restAngle
              const s = dir(a0)
              const e = dir(a1r)
              const m = dir((a0 + a1r) / 2)
              const S = [n(px + s[0] * R), n(py + s[1] * R)]
              const E = [n(px + e[0] * R), n(py + e[1] * R)]
              const C = [n(px + m[0] * R * 0.9), n(py + m[1] * R * 0.9)]
              return (
                <g className="a tr os" style={{ filter: 'drop-shadow(0 0 2px #c084fc)' }}>
                  <path d={`M${S[0]} ${S[1]}A${R} ${R} 0 0 1 ${E[0]} ${E[1]}Q${C[0]} ${C[1]} ${S[0]} ${S[1]}Z`} fill={`url(#${id}-tg)`} />
                  <path d={`M${S[0]} ${S[1]}A${R} ${R} 0 0 1 ${E[0]} ${E[1]}`} fill="none" stroke="#fff" strokeWidth=".7" strokeLinecap="round" opacity=".9" />
                </g>
              )
            })()}

            {/* cut flashes along the two cut lines */}
            {(
              [
                ['f1', cutLines.one],
                ['f2', cutLines.two],
              ] as const
            ).map(([cls, l]) => (
              <g key={cls} className={`a ${cls} os`} style={{ filter: 'drop-shadow(0 0 1.6px #e9d5ff)' }}>
                <line x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#a855f7" strokeWidth="2.4" strokeLinecap="round" opacity=".35" />
                <line x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#fff" strokeWidth=".8" strokeLinecap="round" />
              </g>
            ))}

            {/* blade glint */}
            <g className="a gl" style={{ filter: 'drop-shadow(0 0 1.5px #d8b4fe)' }}>
              <line x1={glint[0]} y1={glint[1]} x2={glint[2]} y2={glint[3]} stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
            </g>

            {/* thick vector sakura petals */}
            <g style={{ filter: 'drop-shadow(0 0 1.3px rgba(255,95,168,.85))' }}>
              {petalNodes.map((p) => (
                <g key={p.key} transform={`translate(${p.x} ${p.y})`}>
                  <g className={`a p${p.line}`} style={p.style}>
                    <use href={`#${id}-petal`} x={-p.w / 2} y={-p.h / 2} width={p.w} height={p.h} />
                  </g>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>
      {children}
    </div>
  )
}