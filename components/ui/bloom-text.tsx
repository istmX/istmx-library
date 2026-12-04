'use client'

/**
 * BloomText: botanical typography.
 *
 * Every letter owns a flower (species + palette derived from the letter, lean
 * and leaf placement derived from its position). Hover (mouse) or tap (touch)
 * a single letter and a plant grows out of that glyph: rootlets, a curved
 * stem, unfolding leaves, a bud that opens into a layered flower, plus a vine
 * that winds around the letter's own shape (a ring for O, a helix for tall
 * stems, a drape for diagonals, a curl for the rest).
 *
 * Layers per letter (all pointer-events: none, overflow visible):
 *   z-0  garden (stem, leaves, flower) + back half of the vine  -> behind glyph
 *   z-10 the glyph itself
 *   z-20 front half of the vine + roots                          -> over glyph
 *
 * Nothing is mounted until a letter is first touched, and each letter keeps
 * its own state, so hovering one letter never re-renders the others.
 */

import {
  forwardRef,
  Fragment,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type Transition,
  type Variants,
} from 'motion/react'
import { cn } from '@/lib/utils'

export type BloomTextAs = 'h1' | 'h2' | 'h3' | 'p'
export type BloomTrigger = 'hover' | 'inView' | 'always' | 'wave'
export type BloomSpeciesName =
  | 'rose'
  | 'lily'
  | 'tulip'
  | 'daisy'
  | 'cosmos'
  | 'poppy'
  | 'phlox'
  | 'marigold'
  | 'sakura'
  | 'sunflower'
  | 'lotus'
  | 'dahlia'
  | 'bellflower'
  | 'dandelion'

export interface BloomTextProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  text: string
  as?: BloomTextAs
  className?: string
  flowerCount?: number
  species?: BloomSpeciesName
  trigger?: BloomTrigger
  prebloomIndices?: number[]
}

/* -------------------------------------------------------------------------- */
/*  Motion helpers                                                            */
/* -------------------------------------------------------------------------- */

type Bezier = [number, number, number, number]
const EASE_OUT: Bezier = [0.16, 1, 0.3, 1]
const EASE_IN: Bezier = [0.4, 0, 1, 1]
const INSTANT: Transition = { duration: 0 }
const CLOSE: Transition = { duration: 0.32, ease: EASE_IN }

type TFn = (t: Transition) => Transition
const passT: TFn = (t) => t
const instantT: TFn = () => INSTANT

const springT = (
  delay: number,
  stiffness = 140,
  damping = 13,
  mass = 0.8,
): Transition => ({ type: 'spring', stiffness, damping, mass, delay })

const popV = (delay: number, t: TFn): Variants => ({
  closed: { scale: 0, opacity: 0, transition: CLOSE },
  open: { scale: 1, opacity: 1, transition: t(springT(delay, 150, 12)) },
})

const r2 = (v: number) => Math.round(v * 100) / 100

function seeded(seed: number) {
  return (n: number) => {
    const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453
    return x - Math.floor(x)
  }
}

/* -------------------------------------------------------------------------- */
/*  Botanical data                                                            */
/* -------------------------------------------------------------------------- */

interface Palette {
  petal: string
  deep: string
  light: string
  core: string
}

const PALETTES: readonly Palette[] = [
  { petal: '#f4a6b7', deep: '#c93d68', light: '#fbd3dc', core: '#f3c64f' }, // blush rose
  { petal: '#ffb085', deep: '#e0562f', light: '#ffd9bf', core: '#7a3b1d' }, // coral
  { petal: '#c2a5f0', deep: '#6d44c2', light: '#e4d8fa', core: '#f3c64f' }, // lavender
  { petal: '#ffe178', deep: '#e69a12', light: '#fff2b8', core: '#6b3f1d' }, // butter
  { petal: '#9dc3ff', deep: '#3f6fd1', light: '#d3e3ff', core: '#f6d56a' }, // periwinkle
  { petal: '#ff6f61', deep: '#a8102c', light: '#ffb3a9', core: '#2b1b2e' }, // poppy red
  { petal: '#fff1dc', deep: '#d9a273', light: '#ffffff', core: '#e8b83d' }, // cream
  { petal: '#f48ad2', deep: '#9b1f79', light: '#fbc4ea', core: '#f6d56a' }, // orchid
  { petal: '#ffc994', deep: '#e57f2a', light: '#ffe5c7', core: '#5a2d14' }, // apricot
  { petal: '#f1f6ee', deep: '#8fb98a', light: '#ffffff', core: '#e8c24a' }, // white sage
  { petal: '#ffc4d6', deep: '#e0628a', light: '#ffe8f0', core: '#f5c249' },
  { petal: '#ffd43b', deep: '#d97706', light: '#fff3bf', core: '#4a2c11' },
  { petal: '#f9c6d7', deep: '#c44d7a', light: '#fff5f8', core: '#e6b83a' },
  { petal: '#93b4ff', deep: '#4353c9', light: '#dbe6ff', core: '#f7e27c' },
]

const LEAF_SETS: readonly (readonly [string, string])[] = [
  ['#78ad78', '#35703f'], // sage
  ['#4f9d6e', '#1f6045'], // emerald
  ['#9aa95c', '#566b2c'], // olive
]

const ROOT = '#8d6e53'

type ShapeKey =
  | 'round'
  | 'lily'
  | 'tulip'
  | 'thin'
  | 'notch'
  | 'ruffle'
  | 'pinwheel'
  | 'point'
  | 'sakura'
  | 'sunflower'
  | 'lotus'
  | 'bell'
  | 'quill'

/** Petals point up from (0,0); `len` is used for the central vein. */
const SHAPES: Record<ShapeKey, { d: string; len: number }> = {
  round: {
    d: 'M0 0 C-9 -3 -12 -15 -5 -18 C-2 -19.5 2 -19.5 5 -18 C12 -15 9 -3 0 0Z',
    len: 18,
  },
  lily: { d: 'M0 0 C-5 -6 -8 -17 0 -28 C8 -17 5 -6 0 0Z', len: 28 },
  tulip: {
    d: 'M0 0 C-11 -3 -13 -17 -5 -25 C-2 -27.5 2 -27.5 5 -25 C13 -17 11 -3 0 0Z',
    len: 26,
  },
  thin: { d: 'M0 0 C-2.8 -6 -3 -16 0 -22 C3 -16 2.8 -6 0 0Z', len: 21 },
  notch: {
    d: 'M0 0 C-9 -4 -12 -14 -8 -21 L-4 -18.5 L0 -21.5 L4 -18.5 L8 -21 C12 -14 9 -4 0 0Z',
    len: 19,
  },
  ruffle: {
    d: 'M0 0 C-14 -3 -19 -17 -9 -23 C-6 -25.5 -3 -23.5 0 -25 C3 -23.5 6 -25.5 9 -23 C19 -17 14 -3 0 0Z',
    len: 22,
  },
  pinwheel: {
    d: 'M0 0 C-5 -2 -14 -7 -10 -16 C-7 -22 3 -21.5 5.5 -16 C8 -10 3 -3 0 0Z',
    len: 18,
  },
  point: { d: 'M0 0 C-3.5 -5 -4 -16 0 -24 C4 -16 3.5 -5 0 0Z', len: 22 },
  sakura: {
    d: 'M0 0 C-7 -4 -11 -14 -6 -21 C-3 -22 -1 -19 0 -17.5 C1 -19 3 -22 6 -21 C11 -14 7 -4 0 0Z',
    len: 20,
  },
  sunflower: {
    d: 'M0 0 C-3.2 -7 -4.5 -18 0 -29 C4.5 -18 3.2 -7 0 0Z',
    len: 27,
  },
  lotus: {
    d: 'M0 0 C-10 -5 -13 -16 0 -24 C13 -16 10 -5 0 0Z',
    len: 23,
  },
  bell: {
    d: 'M0 0 C-7 -4 -10 -12 -11 -20 C-5 -18 5 -18 11 -20 C10 -12 7 -4 0 0Z',
    len: 19,
  },
  quill: {
    d: 'M0 0 C-2.2 -6 -2.5 -18 0 -25 C2.5 -18 2.2 -6 0 0Z',
    len: 24,
  },
}

type Tone = 0 | 1 | 2
type CoreKind =
  | 'swirl'
  | 'stamens'
  | 'none'
  | 'disc'
  | 'dots'
  | 'pod'
  | 'pip'
  | 'seeds'
  | 'sakura-stamens'
  | 'sunflower-disc'
  | 'lotus-pod'
  | 'bell-clapper'
  | 'pappus'

interface PetalDef {
  shape: ShapeKey
  angle: number
  scale: number
  tier: number
  tone: Tone
}

interface Species {
  name: string
  size: number
  petals: PetalDef[]
  core: CoreKind
}

const ring = (
  n: number,
  shape: ShapeKey,
  offset: number,
  scale: number,
  tier: number,
  tone: Tone,
): PetalDef[] =>
  Array.from({ length: n }, (_, i) => ({
    shape,
    angle: offset + (360 / n) * i,
    scale,
    tier,
    tone,
  }))

const SPECIES: readonly Species[] = [
  {
    name: 'rose',
    size: 1.1,
    core: 'swirl',
    petals: [
      ...ring(5, 'round', 0, 1, 0, 0),
      ...ring(5, 'round', 36, 0.76, 1, 1),
      ...ring(4, 'round', 18, 0.52, 2, 0),
      ...ring(3, 'round', 50, 0.3, 3, 2),
    ],
  },
  {
    name: 'lily',
    size: 0.8,
    core: 'stamens',
    petals: [...ring(3, 'lily', 60, 0.96, 0, 1), ...ring(3, 'lily', 0, 1, 1, 0)],
  },
  {
    name: 'tulip',
    size: 0.85,
    core: 'none',
    petals: [
      { shape: 'tulip', angle: -24, scale: 0.9, tier: 0, tone: 2 },
      { shape: 'tulip', angle: 24, scale: 0.9, tier: 0, tone: 2 },
      { shape: 'tulip', angle: -10, scale: 0.97, tier: 1, tone: 1 },
      { shape: 'tulip', angle: 10, scale: 0.97, tier: 1, tone: 1 },
      { shape: 'tulip', angle: 0, scale: 1, tier: 2, tone: 0 },
    ],
  },
  {
    name: 'daisy',
    size: 1,
    core: 'disc',
    petals: [...ring(14, 'thin', 0, 1, 0, 1), ...ring(14, 'thin', 12.8, 0.84, 1, 0)],
  },
  {
    name: 'cosmos',
    size: 1,
    core: 'dots',
    petals: [...ring(8, 'notch', 0, 1, 0, 0), ...ring(8, 'notch', 22.5, 0.7, 1, 1)],
  },
  {
    name: 'poppy',
    size: 0.9,
    core: 'pod',
    petals: [...ring(4, 'ruffle', 0, 1, 0, 0), ...ring(4, 'ruffle', 45, 0.8, 1, 1)],
  },
  {
    name: 'phlox',
    size: 1.05,
    core: 'pip',
    petals: [...ring(5, 'pinwheel', 0, 1, 0, 0), ...ring(5, 'pinwheel', 36, 0.5, 1, 1)],
  },
  {
    name: 'marigold',
    size: 0.92,
    core: 'seeds',
    petals: [
      ...ring(13, 'point', 0, 1, 0, 1),
      ...ring(13, 'point', 14, 0.8, 1, 0),
      ...ring(9, 'point', 5, 0.55, 2, 2),
    ],
  },
  {
    name: 'sakura',
    size: 1.02,
    core: 'sakura-stamens',
    petals: [
      ...ring(5, 'sakura', 0, 1, 0, 1),
      ...ring(5, 'sakura', 36, 0.72, 1, 0),
    ],
  },
  {
    name: 'sunflower',
    size: 0.96,
    core: 'sunflower-disc',
    petals: [
      ...ring(16, 'sunflower', 0, 1, 0, 1),
      ...ring(16, 'sunflower', 11.25, 0.86, 1, 0),
    ],
  },
  {
    name: 'lotus',
    size: 1.04,
    core: 'lotus-pod',
    petals: [
      ...ring(6, 'lotus', 0, 1, 0, 0),
      ...ring(6, 'lotus', 30, 0.82, 1, 1),
      ...ring(5, 'lotus', 15, 0.6, 2, 2),
    ],
  },
  {
    name: 'dahlia',
    size: 0.96,
    core: 'disc',
    petals: [
      ...ring(12, 'quill', 0, 1, 0, 2),
      ...ring(12, 'quill', 15, 0.8, 1, 0),
      ...ring(8, 'quill', 7, 0.56, 2, 1),
    ],
  },
  {
    name: 'bellflower',
    size: 0.92,
    core: 'bell-clapper',
    petals: [
      { shape: 'bell', angle: -38, scale: 0.86, tier: 0, tone: 2 },
      { shape: 'bell', angle: 38, scale: 0.86, tier: 0, tone: 2 },
      { shape: 'bell', angle: -18, scale: 0.96, tier: 1, tone: 0 },
      { shape: 'bell', angle: 18, scale: 0.96, tier: 1, tone: 0 },
      { shape: 'bell', angle: 0, scale: 1, tier: 2, tone: 1 },
    ],
  },
  {
    name: 'dandelion',
    size: 0.95,
    core: 'pappus',
    petals: [
      ...ring(18, 'thin', 0, 0.92, 0, 1),
      ...ring(14, 'quill', 10, 0.72, 1, 0),
    ],
  },
]

const SPECIES_NAMES = SPECIES.map((s) => s.name)

const SEEDS = Array.from({ length: 26 }, (_, i) => {
  const r = 1.05 * Math.sqrt(i + 1.5) * 1.18
  const a = i * 2.39996
  return { x: r2(r * Math.cos(a)), y: r2(r * Math.sin(a)) }
})

/* -------------------------------------------------------------------------- */
/*  Per-letter traits                                                         */
/* -------------------------------------------------------------------------- */

type OrnamentKind = 'ring' | 'helix' | 'drape' | 'curl'

interface Traits {
  /** Horizontal anchor, 0..1 of the glyph advance width. */
  ax: number
  /** Anchor height above the baseline, in em. */
  rise: number
  /** Glyph top above the baseline, in em. */
  top: number
  /** The stem starts in an open counter (O, H, U...) instead of on a stroke. */
  counter: boolean
  orn: OrnamentKind
}

const SPOTS: Record<string, { ax: number; rise: number }> = {
  O: { ax: 0.5, rise: 0.35 },
  Q: { ax: 0.5, rise: 0.35 },
  '0': { ax: 0.5, rise: 0.35 },
  o: { ax: 0.5, rise: 0.25 },
  D: { ax: 0.55, rise: 0.35 },
  H: { ax: 0.5, rise: 0.36 },
  X: { ax: 0.5, rise: 0.35 },
  Y: { ax: 0.5, rise: 0.34 },
  U: { ax: 0.5, rise: 0.12 },
  u: { ax: 0.5, rise: 0.1 },
  V: { ax: 0.5, rise: 0.14 },
  v: { ax: 0.5, rise: 0.1 },
  L: { ax: 0.28, rise: 0.62 },
  J: { ax: 0.66, rise: 0.62 },
}

const RING_SET = 'OQ0oD'
const DRAPE_SET = 'AVWXYKZMNvwxyz47'
const HELIX_SET = 'IlijtfLTHhbdpqJFEPBRrnmu1'
const TALL_SET = 'bdfhklt'

function traitsFor(ch: string): Traits {
  const upper = ch !== ch.toLowerCase()
  const digit = /[0-9]/.test(ch)
  const tall = upper || digit || TALL_SET.includes(ch)
  const top = ch === 'i' || ch === 'j' ? 0.66 : tall ? 0.7 : 0.5
  const spot = SPOTS[ch]
  const orn: OrnamentKind = RING_SET.includes(ch)
    ? 'ring'
    : DRAPE_SET.includes(ch)
      ? 'drape'
      : HELIX_SET.includes(ch)
        ? 'helix'
        : 'curl'
  return {
    ax: spot?.ax ?? 0.5,
    rise: spot?.rise ?? top - 0.08,
    top,
    counter: Boolean(spot) && ch !== 'L' && ch !== 'J',
    orn,
  }
}

/* -------------------------------------------------------------------------- */
/*  Letter specification (stem geometry, leaves, species)                     */
/* -------------------------------------------------------------------------- */

type Pt = readonly [number, number]
const BASE: Pt = [60, 150]

function cubicAt(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const c = 3 * u * t * t
  const d = t * t * t
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
  ]
}

function cubicTangentDeg(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number) {
  const u = 1 - t
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0])
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])
  return (Math.atan2(dx, -dy) * 180) / Math.PI
}

interface LeafSpec {
  x: number
  y: number
  a: number
  len: number
  delay: number
}

interface LetterSpec {
  species: Species
  palette: Palette
  leafCols: readonly [string, string]
  traits: Traits
  stemD: string
  tip: Pt
  leaves: LeafSpec[]
  tendril: { x: number; y: number; a: number; side: number }
  headScale: number
  headRot: number
  swayDur: number
}

const SPECIES_PALETTE: Partial<Record<BloomSpeciesName, number>> = {
  sakura: 10,
  sunflower: 11,
  lotus: 12,
  bellflower: 13,
  dandelion: 3,
  poppy: 5,
  rose: 0,
}

function makeSpec(
  char: string,
  index: number,
  flowerCount: number,
  speciesName?: BloomSpeciesName,
): LetterSpec {
  const lower = char.toLowerCase()
  const code = lower.charCodeAt(0) || 97
  const alpha = code >= 97 && code <= 122 ? code - 97 : code % 26
  const nSpecies = Math.min(SPECIES.length, Math.max(1, Math.floor(flowerCount) || 1))
  const rand = seeded(code * 31 + index * 17 + 7)
  const traits = traitsFor(char)

  const lift = traits.counter ? 0.8 : 0.95
  const len = Math.min(120, Math.max(34, (traits.top + lift - traits.rise) * 50 + (rand(2) - 0.5) * 5))
  const leanMax = traits.counter ? 5 : 14
  const lean = (rand(1) - 0.5) * 2 * leanMax

  const p0 = BASE
  const p1: Pt = [BASE[0] - lean * 0.9, BASE[1] - len * 0.38]
  const p2: Pt = [BASE[0] + lean * 1.6, BASE[1] - len * 0.72]
  const p3: Pt = [BASE[0] + lean, BASE[1] - len]

  const count = traits.counter ? 2 : rand(3) > 0.5 ? 3 : 2
  const ts = count === 3 ? [0.3, 0.54, 0.77] : [0.34, 0.68]
  const firstSide = rand(4) > 0.5 ? 1 : -1
  let lastSide = firstSide
  const leaves = ts.map((tt, i) => {
    const side = i % 2 === 0 ? firstSide : -firstSide
    lastSide = side
    const [x, y] = cubicAt(p0, p1, p2, p3, tt)
    const tang = cubicTangentDeg(p0, p1, p2, p3, tt)
    const l = ((traits.counter ? 11 : 15) + rand(5 + i) * 5) * (1 - 0.22 * tt)
    return {
      x: r2(x),
      y: r2(y),
      a: r2(tang + side * (50 + rand(8 + i) * 16)),
      len: r2(l),
      delay: r2(0.12 + tt * 0.7),
    }
  })
  const [tx, ty] = cubicAt(p0, p1, p2, p3, 0.5)

  const forcedSpecies = speciesName ? SPECIES.find((s) => s.name === speciesName) : undefined
  const palIdx =
    speciesName && SPECIES_PALETTE[speciesName] !== undefined
      ? SPECIES_PALETTE[speciesName]!
      : (alpha * 3 + 1) % PALETTES.length

  return {
    species: forcedSpecies ?? SPECIES[alpha % nSpecies],
    palette: PALETTES[palIdx],
    leafCols: LEAF_SETS[alpha % LEAF_SETS.length],
    traits,
    stemD: `M${p0[0]} ${p0[1]} C${r2(p1[0])} ${r2(p1[1])} ${r2(p2[0])} ${r2(p2[1])} ${r2(p3[0])} ${r2(p3[1])}`,
    tip: [r2(p3[0]), r2(p3[1])],
    leaves,
    tendril: {
      x: r2(tx),
      y: r2(ty),
      a: r2(cubicTangentDeg(p0, p1, p2, p3, 0.5)),
      side: -lastSide,
    },
    headScale: 0.92 + rand(6) * 0.16,
    headRot: r2((rand(7) - 0.5) * 50),
    swayDur: 5 + rand(9) * 2,
  }
}

/* -------------------------------------------------------------------------- */
/*  Ornament plans: vines that follow each glyph's own structure              */
/*  Frame: 1 unit = 0.01em, y = 100 is the baseline, x spans the advance.     */
/* -------------------------------------------------------------------------- */

interface Seg {
  d: string
  front: boolean
  delay: number
  dur: number
  root?: boolean
}
interface OLeaf {
  x: number
  y: number
  a: number
  len: number
  delay: number
  front: boolean
}
interface Bud {
  x: number
  y: number
  delay: number
  front: boolean
}
interface OrnamentPlan {
  segs: Seg[]
  leaves: OLeaf[]
  buds: Bud[]
}

function planOrnament(kind: OrnamentKind, w: number, topY: number): OrnamentPlan {
  const segs: Seg[] = []
  const leaves: OLeaf[] = []
  const buds: Bud[] = []
  const bot = 100
  const cx = w / 2
  const leaf = (x: number, y: number, a: number, len: number, delay: number, front: boolean) =>
    leaves.push({ x: r2(x), y: r2(y), a: r2(a), len, delay, front })
  const bud = (x: number, y: number, delay: number, front: boolean) =>
    buds.push({ x: r2(x), y: r2(y), delay, front })

  if (kind === 'ring') {
    // Vine circles the counter: front half over the glyph, back half behind it.
    const cy = (topY + bot) / 2
    const ry = (bot - topY) / 2 + 3
    const rx = w / 2 - 3
    const pt = (deg: number): Pt => [
      cx + rx * Math.cos((deg * Math.PI) / 180),
      cy - ry * Math.sin((deg * Math.PI) / 180),
    ]
    segs.push({
      d: `M${r2(cx)} ${bot + 3} A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(cx)} ${topY - 3}`,
      front: true,
      delay: 0.5,
      dur: 1.1,
    })
    segs.push({
      d: `M${r2(cx)} ${topY - 3} A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(cx)} ${bot + 3}`,
      front: false,
      delay: 0.9,
      dur: 1.1,
    })
    ;[-52, 2, 48].forEach((deg, i) => {
      const [x, y] = pt(deg)
      leaf(x, y, 90 - deg + 32, 10 - i, 0.75 + i * 0.2, true)
    })
    ;[145, 200].forEach((deg, i) => {
      const [x, y] = pt(deg)
      leaf(x, y, 90 - deg - 32, 9, 1.1 + i * 0.2, false)
    })
    const [bx, by] = pt(26)
    bud(bx, by, 1.5, true)
    const [bx2, by2] = pt(162)
    bud(bx2, by2, 1.75, false)
    // Roots curl around the lower outer curve.
    const b = bot + 3
    segs.push({
      d: `M${r2(cx - 2)} ${b} C${r2(cx - 8)} ${b + 10} ${r2(cx - 20)} ${b + 13} ${r2(cx - 27)} ${b + 6} C${r2(cx - 30)} ${b + 2} ${r2(cx - 26)} ${b - 2} ${r2(cx - 22)} ${b + 1}`,
      front: true,
      delay: 0.25,
      dur: 0.9,
      root: true,
    })
    segs.push({
      d: `M${r2(cx + 2)} ${b} C${r2(cx + 8)} ${b + 10} ${r2(cx + 20)} ${b + 13} ${r2(cx + 27)} ${b + 6} C${r2(cx + 30)} ${b + 2} ${r2(cx + 26)} ${b - 2} ${r2(cx + 22)} ${b + 1}`,
      front: true,
      delay: 0.32,
      dur: 0.9,
      root: true,
    })
    segs.push({
      d: `M${r2(cx)} ${b} C${r2(cx + 2)} ${b + 7} ${r2(cx - 3)} ${b + 12} ${r2(cx - 1)} ${b + 16}`,
      front: true,
      delay: 0.4,
      dur: 0.7,
      root: true,
    })
  } else if (kind === 'helix') {
    // Vine twines up the stem(s), crossing in front and behind alternately.
    const nSeg = topY < 40 ? 5 : 4
    const amp = Math.min(w / 2 + 3, 24)
    const y0 = bot - 4
    const step = (y0 - (topY + 2)) / nSeg
    for (let k = 0; k < nSeg; k++) {
      const ya = y0 - k * step
      const yb = ya - step
      const ym = (ya + yb) / 2
      const s = k % 2 === 0 ? -1 : 1
      const xa = cx + s * amp
      const xb = cx - s * amp
      segs.push({
        d: `M${r2(xa)} ${r2(ya)} C${r2(xa)} ${r2(ym)} ${r2(xb)} ${r2(ym)} ${r2(xb)} ${r2(yb)}`,
        front: k % 2 === 0,
        delay: 0.5 + k * 0.15,
        dur: 0.6,
      })
      if (k % 2 === 0) leaf(xb, yb, xb < cx ? -58 : 58, 9, 0.9 + k * 0.15, !(k % 2 === 0))
    }
    bud(cx + amp * (nSeg % 2 === 0 ? -1 : 1), topY + 2, 1.5 + nSeg * 0.05, nSeg % 2 === 1)
  } else if (kind === 'drape') {
    // Vine drapes diagonally, following the strokes of A, V, X, Y, K, Z...
    const f: [Pt, Pt, Pt, Pt] = [
      [-2, topY + 8],
      [w * 0.35, topY + 30],
      [w * 0.65, bot - 34],
      [w + 2, bot - 6],
    ]
    const bk: [Pt, Pt, Pt, Pt] = [
      [w + 2, topY + 10],
      [w * 0.65, topY + 32],
      [w * 0.35, bot - 30],
      [-2, bot - 8],
    ]
    const d = (p: [Pt, Pt, Pt, Pt]) =>
      `M${r2(p[0][0])} ${r2(p[0][1])} C${r2(p[1][0])} ${r2(p[1][1])} ${r2(p[2][0])} ${r2(p[2][1])} ${r2(p[3][0])} ${r2(p[3][1])}`
    segs.push({ d: d(f), front: true, delay: 0.5, dur: 1.2 })
    segs.push({ d: d(bk), front: false, delay: 0.9, dur: 1.2 })
    ;[0.25, 0.52, 0.8].forEach((t, i) => {
      const [x, y] = cubicAt(...f, t)
      const tang = cubicTangentDeg(...f, t)
      leaf(x, y, tang + (i % 2 === 0 ? 55 : -55), 10, 0.8 + t * 0.9, true)
    })
    const [bx, by] = cubicAt(...bk, 0.6)
    bud(bx, by, 1.8, false)
  } else {
    // Curl: a looping tendril on the shoulder and a small one on the foot.
    segs.push({
      d: `M${r2(w * 0.8)} ${topY + 10} C${r2(w + 8)} ${topY + 2} ${r2(w + 16)} ${topY + 26} ${r2(w + 4)} ${topY + 32} C${r2(w - 4)} ${topY + 36} ${r2(w - 2)} ${topY + 22} ${r2(w + 3)} ${topY + 23}`,
      front: true,
      delay: 0.5,
      dur: 1,
    })
    segs.push({
      d: `M${r2(w * 0.2)} ${bot - 6} C-6 ${bot - 4} -12 ${bot - 22} -2 ${bot - 28} C5 ${bot - 31} 5 ${bot - 21} 0 ${bot - 21}`,
      front: true,
      delay: 0.8,
      dur: 0.9,
    })
    leaf(w * 0.8, topY + 10, 38, 11, 0.8, true)
    leaf(w * 0.2, bot - 6, -40, 9, 1.1, true)
    bud(w + 3, topY + 23, 1.5, true)
  }
  return { segs, leaves, buds }
}

/* -------------------------------------------------------------------------- */
/*  SVG building blocks                                                       */
/* -------------------------------------------------------------------------- */

function leafPath(len: number, w: number) {
  return `M0 0 C${r2(-w)} ${r2(-len * 0.3)} ${r2(-w * 0.9)} ${r2(-len * 0.8)} 0 ${-len} C${r2(w * 0.9)} ${r2(-len * 0.8)} ${r2(w)} ${r2(-len * 0.3)} 0 0Z`
}

interface LeafProps {
  x: number
  y: number
  a: number
  len: number
  delay: number
  cols: readonly [string, string]
  t: TFn
  reduce: boolean
}

function Leaf({ x, y, a, len, delay, cols, t, reduce }: LeafProps) {
  const w = len * 0.4
  const unfold: Variants = {
    closed: { scale: 0, rotate: -18, opacity: 0, transition: CLOSE },
    open: { scale: 1, rotate: 0, opacity: 1, transition: t(springT(delay, 120, 13, 0.9)) },
  }
  const sway: Variants = {
    closed: { rotate: 0, transition: { duration: 0.3 } },
    open: {
      rotate: [0, 3, -2.4, 0],
      transition: reduce
        ? INSTANT
        : { duration: 4 + (delay % 1) * 2, ease: 'easeInOut', repeat: Infinity, delay: delay + 1.6 },
    },
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <motion.g style={{ originX: 0.5, originY: 1 }} variants={unfold}>
        <motion.g style={{ originX: 0.5, originY: 1 }} variants={sway}>
          <path
            d={leafPath(len, w)}
            fill={cols[0]}
            stroke={cols[1]}
            strokeWidth={0.5}
            strokeOpacity={0.55}
            strokeLinejoin="round"
          />
          <path
            d={`M0 0 C${r2(-w)} ${r2(-len * 0.3)} ${r2(-w * 0.9)} ${r2(-len * 0.8)} 0 ${-len}Z`}
            fill={cols[1]}
            opacity={0.22}
          />
          <path
            d={`M0 -0.5 L0 ${r2(-len * 0.86)}`}
            stroke={cols[1]}
            strokeWidth={0.55}
            strokeLinecap="round"
            opacity={0.6}
            fill="none"
          />
        </motion.g>
      </motion.g>
    </g>
  )
}

function Core({ kind, p }: { kind: CoreKind; p: Palette }) {
  switch (kind) {
    case 'swirl':
      return (
        <path
          d="M0 -1 C3 -1 3.2 -5 0 -5 C-4 -5 -5 0 -1 2.5 C3 5 8 2 7 -3"
          fill="none"
          stroke={p.deep}
          strokeWidth={0.8}
          strokeLinecap="round"
          opacity={0.55}
        />
      )
    case 'stamens':
      return (
        <g stroke={p.core} strokeWidth={0.7} strokeLinecap="round" fill={p.core}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i * 60 + 12) * (Math.PI / 180)
            const x = r2(Math.sin(a) * 10)
            const y = r2(-Math.cos(a) * 10)
            return (
              <g key={i}>
                <line x1={0} y1={0} x2={x} y2={y} />
                <ellipse cx={x} cy={y} rx={1.5} ry={2.2} stroke="none" transform={`rotate(${i * 60 + 12} ${x} ${y})`} />
              </g>
            )
          })}
          <circle r={1.6} stroke="none" fill={p.deep} />
        </g>
      )
    case 'disc':
      return (
        <g>
          <circle r={5.2} fill={p.core} />
          <circle r={5.2} fill="none" stroke={p.deep} strokeWidth={0.5} opacity={0.4} />
          <circle r={2.2} fill="#fff" opacity={0.25} cx={-1} cy={-1} />
        </g>
      )
    case 'dots':
      return (
        <g fill={p.core}>
          <circle r={3.6} />
          {Array.from({ length: 10 }, (_, i) => (
            <circle
              key={i}
              r={0.85}
              cx={r2(Math.cos(i * 0.628) * 5.8)}
              cy={r2(Math.sin(i * 0.628) * 5.8)}
              opacity={0.9}
            />
          ))}
        </g>
      )
    case 'pod':
      return (
        <g>
          {Array.from({ length: 14 }, (_, i) => (
            <circle
              key={i}
              r={0.9}
              cx={r2(Math.cos(i * 0.449) * 8)}
              cy={r2(Math.sin(i * 0.449) * 8)}
              fill={p.core}
              opacity={0.85}
            />
          ))}
          <circle r={4.2} fill={p.core} />
          <circle r={4.2} fill="none" stroke={p.petal} strokeWidth={0.5} opacity={0.5} />
        </g>
      )
    case 'pip':
      return (
        <g>
          <circle r={2.6} fill={p.light} />
          <circle r={1.1} fill={p.core} />
        </g>
      )
    case 'seeds':
      return (
        <g>
          <circle r={8} fill={p.core} />
          {SEEDS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={0.75} fill="#f6d56a" opacity={0.75} />
          ))}
        </g>
      )
    case 'sakura-stamens':
      return (
        <g>
          <circle r={3.2} fill={p.deep} opacity={0.45} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * 30 + 6) * (Math.PI / 180)
            const len = i % 2 === 0 ? 8.5 : 6.2
            const x = r2(Math.sin(a) * len)
            const y = r2(-Math.cos(a) * len)
            return (
              <g key={i}>
                <line x1={0} y1={0} x2={x} y2={y} stroke={p.deep} strokeWidth={0.55} strokeLinecap="round" />
                <circle cx={x} cy={y} r={1.05} fill={p.core} />
              </g>
            )
          })}
          <circle r={1.5} fill={p.core} />
        </g>
      )
    case 'sunflower-disc':
      return (
        <g>
          <circle r={9.6} fill={p.core} />
          <circle r={9.6} fill="none" stroke={p.deep} strokeWidth={0.9} opacity={0.7} />
          {SEEDS.map((s, i) => (
            <circle key={i} cx={r2(s.x * 1.15)} cy={r2(s.y * 1.15)} r={0.85} fill="#f6d56a" opacity={0.75} />
          ))}
        </g>
      )
    case 'lotus-pod':
      return (
        <g>
          <circle r={5.4} fill={p.core} />
          <circle r={5.4} fill="none" stroke={p.deep} strokeWidth={0.5} opacity={0.5} />
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i * 51.4) * (Math.PI / 180)
            const r = i === 0 ? 0 : 3
            return (
              <circle
                key={i}
                cx={r2(Math.cos(a) * r)}
                cy={r2(Math.sin(a) * r)}
                r={0.8}
                fill={p.deep}
                opacity={0.7}
              />
            )
          })}
        </g>
      )
    case 'bell-clapper':
      return (
        <g stroke={p.core} strokeWidth={0.75} strokeLinecap="round" fill={p.core}>
          <path d="M-1.5 0 Q-3 -7 -2 -12" fill="none" />
          <path d="M1.5 0 Q3 -7 2 -12" fill="none" />
          <circle cx={-2} cy={-12} r={1.2} stroke="none" />
          <circle cx={2} cy={-12} r={1.2} stroke="none" />
          <circle cx={0} cy={-1} r={1.5} stroke="none" fill={p.deep} />
        </g>
      )
    case 'pappus':
      return (
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i * 22.5) * (Math.PI / 180)
            const x = r2(Math.sin(a) * 14)
            const y = r2(-Math.cos(a) * 14)
            const x1 = r2(Math.sin(a - 0.14) * 17)
            const y1 = r2(-Math.cos(a - 0.14) * 17)
            const x2 = r2(Math.sin(a + 0.14) * 17)
            const y2 = r2(-Math.cos(a + 0.14) * 17)
            return (
              <g key={i} stroke={p.light} strokeWidth={0.5} strokeLinecap="round" opacity={0.85}>
                <line x1={0} y1={0} x2={x} y2={y} />
                <line x1={x} y1={y} x2={x1} y2={y1} />
                <line x1={x} y1={y} x2={x2} y2={y2} />
              </g>
            )
          })}
          <circle r={3.2} fill={p.core} />
        </g>
      )
    default:
      return null
  }
}

/* -------------------------------------------------------------------------- */
/*  Ornament layer (vines, roots, tiny buds on the glyph itself)              */
/* -------------------------------------------------------------------------- */

interface OrnamentLayerProps {
  plan: OrnamentPlan
  front: boolean
  spec: LetterSpec
  t: TFn
  reduce: boolean
}

function OrnamentLayer({ plan, front, spec, t, reduce }: OrnamentLayerProps) {
  const [, ld] = spec.leafCols
  const p = spec.palette
  return (
    <>
      {plan.segs
        .filter((s) => s.front === front)
        .map((s, i) => (
          <motion.path
            key={`s${i}`}
            d={s.d}
            fill="none"
            stroke={s.root ? ROOT : ld}
            strokeWidth={s.root ? 1.1 : 1.6}
            strokeLinecap="round"
            variants={{
              closed: { pathLength: 0, opacity: 0, transition: CLOSE },
              open: {
                pathLength: 1,
                opacity: s.root ? 0.85 : 0.9,
                transition: t({
                  pathLength: { duration: s.dur, delay: s.delay, ease: EASE_OUT },
                  opacity: { duration: 0.05, delay: s.delay },
                }),
              },
            }}
          />
        ))}
      {plan.leaves
        .filter((l) => l.front === front)
        .map((l, i) => (
          <Leaf
            key={`l${i}`}
            x={l.x}
            y={l.y}
            a={l.a}
            len={l.len}
            delay={l.delay}
            cols={spec.leafCols}
            t={t}
            reduce={reduce}
          />
        ))}
      {plan.buds
        .filter((b) => b.front === front)
        .map((b, i) => (
          <g key={`b${i}`} transform={`translate(${b.x} ${b.y})`}>
            <motion.g style={{ originX: 0.5, originY: 0.5 }} variants={popV(b.delay, t)}>
              {[0, 1, 2, 3, 4].map((k) => (
                <circle
                  key={k}
                  cx={r2(Math.sin(k * 1.2566) * 2.7)}
                  cy={r2(-Math.cos(k * 1.2566) * 2.7)}
                  r={2.1}
                  fill={p.petal}
                  stroke={p.deep}
                  strokeWidth={0.3}
                  strokeOpacity={0.6}
                />
              ))}
              <circle r={1.2} fill={p.core} />
            </motion.g>
          </g>
        ))}
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*  Garden: the plant itself                                                  */
/* -------------------------------------------------------------------------- */

interface Metrics {
  /** Distance from the letter box top to the baseline, in em. */
  base: number
  /** Advance width, in em. */
  w: number
}

interface GardenProps {
  char: string
  index: number
  flowerCount: number
  speciesName?: BloomSpeciesName
  open: boolean
  reduce: boolean
  pointer: MotionValue<number>
  metrics: Metrics
}

function Garden({
  char,
  index,
  flowerCount,
  speciesName,
  open,
  reduce,
  pointer,
  metrics,
}: GardenProps) {
  const gid = `bt${useId().replace(/:/g, '')}`
  const t = reduce ? instantT : passT
  const spec = useMemo(
    () => makeSpec(char, index, flowerCount, speciesName),
    [char, index, flowerCount, speciesName],
  )
  const plan = useMemo(
    () => planOrnament(spec.traits.orn, metrics.w * 100, 100 - spec.traits.top * 100),
    [spec, metrics.w],
  )

  const lean = useSpring(pointer, { stiffness: 70, damping: 11, mass: 0.7 })
  const leanDeg = useTransform(lean, [-0.5, 0.5], reduce ? [0, 0] : [-8, 8])

  const state = open ? 'open' : 'closed'
  const { palette: p, species, traits } = spec
  const [lc, ld] = spec.leafCols
  const [tx, ty] = spec.tip

  const gardenStyle = {
    top: `${metrics.base - traits.rise - 3}em`,
    left: `${traits.ax * metrics.w - 1.2}em`,
    width: '2.4em',
    height: '4em',
  }
  const overlayStyle = {
    top: `${metrics.base - 1}em`,
    left: 0,
    width: `${metrics.w}em`,
    height: '1.2em',
  }
  const overlayBox = `0 0 ${r2(metrics.w * 100)} 120`

  const stemVariants: Variants = {
    closed: { pathLength: 0, opacity: 0, transition: CLOSE },
    open: {
      pathLength: 1,
      opacity: 1,
      transition: t({
        pathLength: { duration: 1.05, ease: EASE_OUT },
        opacity: { duration: 0.05 },
      }),
    },
  }
  const swayV: Variants = {
    closed: { rotate: 0, transition: { duration: 0.4 } },
    open: {
      rotate: [0, 1.7, -1.3, 0],
      transition: reduce
        ? INSTANT
        : { duration: spec.swayDur, ease: 'easeInOut', repeat: Infinity, delay: 1.8 },
    },
  }
  const nodV: Variants = {
    closed: { rotate: 0, transition: { duration: 0.4 } },
    open: {
      rotate: [0, -3.5, 3, 0],
      transition: reduce
        ? INSTANT
        : { duration: spec.swayDur + 1.2, ease: 'easeInOut', repeat: Infinity, delay: 2 },
    },
  }
  const budV: Variants = {
    closed: { scale: 0, opacity: 0, transition: CLOSE },
    open: {
      scale: [0, 1, 1.12],
      opacity: [0, 1, 0],
      transition: t({ duration: 0.95, delay: 0.78, times: [0, 0.55, 1], ease: 'easeOut' }),
    },
  }

  return (
    <>
      {/* Back: garden + back half of the vine (behind the glyph) */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 120 200"
        className="pointer-events-none absolute z-0 overflow-visible"
        style={gardenStyle}
        initial="closed"
        animate={state}
      >
        <defs>
          {([0, 1, 2] as const).map((tone) => (
            <linearGradient
              key={tone}
              id={`${gid}-${tone}`}
              gradientUnits="userSpaceOnUse"
              x1={0}
              y1={0}
              x2={0}
              y2={-26}
            >
              {tone === 0 && (
                <>
                  <stop offset="0" stopColor={p.deep} />
                  <stop offset="1" stopColor={p.petal} />
                </>
              )}
              {tone === 1 && (
                <>
                  <stop offset="0" stopColor={p.petal} />
                  <stop offset="1" stopColor={p.light} />
                </>
              )}
              {tone === 2 && (
                <>
                  <stop offset="0" stopColor={p.deep} />
                  <stop offset="0.7" stopColor={p.deep} />
                  <stop offset="1" stopColor={p.petal} />
                </>
              )}
            </linearGradient>
          ))}
        </defs>

        {traits.counter &&
          [
            'M60 150 C59 156 55 160 50 161',
            'M60 150 C61 157 66 161 71 160',
            'M60 150 C60 158 60 163 58 167',
          ].map((d, i) => (
            <motion.path
              key={d}
              d={d}
              fill="none"
              stroke={ROOT}
              strokeWidth={1.1}
              strokeLinecap="round"
              variants={{
                closed: { pathLength: 0, opacity: 0, transition: CLOSE },
                open: {
                  pathLength: 1,
                  opacity: 0.85,
                  transition: t({
                    pathLength: { duration: 0.5, delay: i * 0.07, ease: EASE_OUT },
                    opacity: { duration: 0.05, delay: i * 0.07 },
                  }),
                },
              }}
            />
          ))}

        {/* Cursor lean (spring) wraps idle sway wraps the plant */}
        <motion.g style={{ rotate: leanDeg, originX: 0.5, originY: 1 }}>
          <motion.g style={{ originX: 0.5, originY: 1 }} variants={swayV}>
            <motion.path
              d={spec.stemD}
              fill="none"
              stroke={ld}
              strokeWidth={2.4}
              strokeLinecap="round"
              variants={stemVariants}
            />
            <motion.path
              d={spec.stemD}
              fill="none"
              stroke={lc}
              strokeWidth={1}
              strokeLinecap="round"
              variants={stemVariants}
            />

            {spec.leaves.map((l, i) => (
              <Leaf key={i} {...l} cols={spec.leafCols} t={t} reduce={reduce} />
            ))}

            <g
              transform={`translate(${spec.tendril.x} ${spec.tendril.y}) rotate(${spec.tendril.a}) scale(${spec.tendril.side} 1)`}
            >
              <motion.path
                d="M0 0 C5 -2 11 -1 11 5 C11 10 6 10 6 6.5"
                fill="none"
                stroke={ld}
                strokeWidth={0.8}
                strokeLinecap="round"
                variants={{
                  closed: { pathLength: 0, opacity: 0, transition: CLOSE },
                  open: {
                    pathLength: 1,
                    opacity: 0.85,
                    transition: t({
                      pathLength: { duration: 0.8, delay: 0.55, ease: EASE_OUT },
                      opacity: { duration: 0.05, delay: 0.55 },
                    }),
                  },
                }}
              />
            </g>

            {/* Flower head */}
            <g
              transform={`translate(${tx} ${ty}) rotate(${spec.headRot}) scale(${r2(species.size * spec.headScale)})`}
            >
              <motion.g style={{ originX: 0.5, originY: 1.5 }} variants={nodV}>
                <motion.path
                  d="M-4 1 C-4 -5 4 -5 4 1 C2 3.4 -2 3.4 -4 1Z"
                  fill={lc}
                  stroke={ld}
                  strokeWidth={0.4}
                  strokeOpacity={0.6}
                  variants={popV(0.8, t)}
                />
                <motion.ellipse
                  cx={0}
                  cy={-5}
                  rx={4.2}
                  ry={7}
                  fill={`url(#${gid}-0)`}
                  style={{ originX: 0.5, originY: 1 }}
                  variants={budV}
                />
                {species.petals.map((pd, i) => {
                  const sh = SHAPES[pd.shape]
                  const delay = 1.08 + pd.tier * 0.11 + i * 0.018
                  return (
                    <g key={i} transform={`rotate(${pd.angle})`}>
                      <motion.g
                        style={{ originX: 0.5, originY: 1 }}
                        variants={{
                          closed: { scale: 0, rotate: -26, opacity: 0, transition: CLOSE },
                          open: {
                            scale: pd.scale,
                            rotate: 0,
                            opacity: 1,
                            transition: t(springT(delay, 105, 10.5, 0.85)),
                          },
                        }}
                      >
                        <path
                          d={sh.d}
                          fill={`url(#${gid}-${pd.tone})`}
                          stroke={p.deep}
                          strokeWidth={0.5}
                          strokeOpacity={0.45}
                          strokeLinejoin="round"
                        />
                        <path
                          d={`M0 -2 L0 ${r2(-sh.len * 0.7)}`}
                          stroke={p.deep}
                          strokeWidth={0.45}
                          strokeOpacity={0.35}
                          strokeLinecap="round"
                          fill="none"
                        />
                      </motion.g>
                    </g>
                  )
                })}
                <motion.g style={{ originX: 0.5, originY: 0.5 }} variants={popV(1.55, t)}>
                  <Core kind={species.core} p={p} />
                </motion.g>
                {!reduce &&
                  [
                    [-16, -26, 0],
                    [14, -30, 0.9],
                    [2, -36, 1.7],
                  ].map(([mx, my, md]) => (
                    <motion.circle
                      key={`${mx}`}
                      cx={mx}
                      cy={my}
                      r={0.9}
                      fill={p.core}
                      variants={{
                        closed: { opacity: 0, transition: { duration: 0.2 } },
                        open: {
                          opacity: [0, 0.8, 0],
                          y: [0, -14],
                          x: [0, mx > 0 ? 5 : -5],
                          transition: {
                            duration: 2.8,
                            repeat: Infinity,
                            delay: 2 + md,
                            ease: 'easeOut',
                          },
                        },
                      }}
                    />
                  ))}
              </motion.g>
            </g>
          </motion.g>
        </motion.g>
      </motion.svg>

      <motion.svg
        aria-hidden="true"
        viewBox={overlayBox}
        preserveAspectRatio="none"
        className="pointer-events-none absolute z-0 overflow-visible"
        style={overlayStyle}
        initial="closed"
        animate={state}
      >
        <OrnamentLayer plan={plan} front={false} spec={spec} t={t} reduce={reduce} />
      </motion.svg>

      {/* Front: vine segments and roots passing over the glyph */}
      <motion.svg
        aria-hidden="true"
        viewBox={overlayBox}
        preserveAspectRatio="none"
        className="pointer-events-none absolute z-20 overflow-visible"
        style={overlayStyle}
        initial="closed"
        animate={state}
      >
        <OrnamentLayer plan={plan} front spec={spec} t={t} reduce={reduce} />
      </motion.svg>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*  Letter                                                                    */
/* -------------------------------------------------------------------------- */

interface BloomLetterProps {
  char: string
  index: number
  total: number
  stagger: number
  reduce: boolean
  flowerCount: number
  speciesName?: BloomSpeciesName
  trigger: BloomTrigger
  inView: boolean
  prebloom?: boolean
}

const BloomLetter = memo(function BloomLetter({
  char,
  index,
  total,
  stagger,
  reduce,
  flowerCount,
  speciesName,
  trigger,
  inView,
  prebloom = false,
}: BloomLetterProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const probeRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const openRef = useRef(false)
  const [open, setOpenState] = useState(false)
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const pointer = useMotionValue(0)

  const setOpen = useCallback((v: boolean) => {
    openRef.current = v
    setOpenState(v)
  }, [])

  const measure = useCallback(() => {
    const el = rootRef.current
    const probe = probeRef.current
    if (!el || !probe) return
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16
    const r = el.getBoundingClientRect()
    const pr = probe.getBoundingClientRect()
    const next = { base: (pr.bottom - r.top) / fs, w: r.width / fs }
    setMetrics((prev) =>
      prev && Math.abs(prev.base - next.base) < 0.002 && Math.abs(prev.w - next.w) < 0.002
        ? prev
        : next,
    )
  }, [])

  const closeLater = useCallback(
    (ms: number) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setOpen(false)
        pointer.set(0)
      }, ms)
    },
    [pointer, setOpen],
  )

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (prebloom) {
      const start = window.setTimeout(() => {
        measure()
        setOpen(true)
      }, reduce ? 0 : 120)
      return () => window.clearTimeout(start)
    }
    if (trigger === 'hover') return
    if (trigger === 'inView' && !inView) return

    if (trigger === 'always' || trigger === 'inView') {
      const start = window.setTimeout(() => {
        measure()
        setOpen(true)
      }, reduce ? 0 : index * 95)
      return () => window.clearTimeout(start)
    }

    if (trigger === 'wave') {
      let cycleTimer: number | undefined
      let closeTimer: number | undefined
      const runCycle = () => {
        measure()
        setOpen(true)
        closeTimer = window.setTimeout(() => {
          setOpen(false)
        }, 2800)
      }
      const initial = window.setTimeout(() => {
        runCycle()
        cycleTimer = window.setInterval(runCycle, Math.max(4600, total * 220 + 2400))
      }, reduce ? 0 : index * 180)
      return () => {
        window.clearTimeout(initial)
        window.clearTimeout(closeTimer)
        window.clearInterval(cycleTimer)
      }
    }
  }, [trigger, inView, prebloom, index, total, reduce, measure, setOpen])

  const handleEnter = (e: ReactPointerEvent) => {
    if (e.pointerType === 'touch') return
    window.clearTimeout(timer.current)
    measure()
    setOpen(true)
  }
  const handleLeave = (e: ReactPointerEvent) => {
    if (e.pointerType === 'touch') return
    if (trigger === 'hover' || trigger === 'always' || (trigger === 'inView' && inView)) return
    closeLater(reduce ? 200 : 650)
  }
  const handleMove = (e: ReactPointerEvent) => {
    if (e.pointerType === 'touch' || reduce) return
    const r = rootRef.current?.getBoundingClientRect()
    if (r && r.width > 0) pointer.set((e.clientX - r.left) / r.width - 0.5)
  }
  const handleDown = (e: ReactPointerEvent) => {
    if (e.pointerType !== 'touch') return
    if (openRef.current) {
      closeLater(0)
    } else {
      window.clearTimeout(timer.current)
      measure()
      setOpen(true)
      closeLater(4500)
    }
  }

  const unit: Variants = {
    hidden: { y: '112%', opacity: 0 },
    visible: {
      y: '0%',
      opacity: 1,
      transition: {
        duration: reduce ? 0 : 0.85,
        delay: reduce ? 0 : (index / Math.max(total - 1, 1)) * stagger,
        ease: EASE_OUT,
      },
    },
  }

  return (
    <motion.span
      ref={rootRef}
      variants={unit}
      initial="hidden"
      animate="visible"
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onPointerMove={handleMove}
      onPointerDown={handleDown}
      data-bloom={open ? 'open' : undefined}
      className={cn(
        'relative inline-block cursor-default pb-[0.08em] -mb-[0.08em]',
        open ? 'z-30' : 'z-0',
      )}
    >
      {/* Zero-size probe sitting on the baseline, measured on first interaction */}
      <span
        ref={probeRef}
        aria-hidden="true"
        className="pointer-events-none inline-block h-0 w-0 align-baseline"
      />
      {metrics && (
        <Garden
          char={char}
          index={index}
          flowerCount={flowerCount}
          speciesName={speciesName}
          open={open}
          reduce={reduce}
          pointer={pointer}
          metrics={metrics}
        />
      )}
      <span className="relative z-10 inline-block">{char}</span>
    </motion.span>
  )
})

/* -------------------------------------------------------------------------- */
/*  BloomText                                                                 */
/* -------------------------------------------------------------------------- */

const BloomText = forwardRef<HTMLDivElement, BloomTextProps>(function BloomText(
  {
    text,
    as: Tag = 'h2',
    className,
    flowerCount = SPECIES.length,
    species,
    trigger = 'hover',
    prebloomIndices,
    ...props
  },
  ref,
) {
  const reduce = Boolean(useReducedMotion())
  const count = Math.min(SPECIES.length, Math.max(1, Math.floor(flowerCount) || 1))
  const containerRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(trigger === 'always')

  useEffect(() => {
    if (trigger !== 'inView') return
    const el = containerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [trigger])

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  const tokens = useMemo(() => {
    return text
      .split(/(\s+)/)
      .filter(Boolean)
      .reduce<{ chars: string[]; start: number; space: boolean; next: number }[]>(
        (acc, tok) => {
          const chars = Array.from(tok)
          const start = acc.length > 0 ? acc[acc.length - 1].next : 0
          acc.push({ chars, start, space: /^\s+$/.test(tok), next: start + chars.length })
          return acc
        },
        [],
      )
  }, [text])
  const total = useMemo(() => Array.from(text).length, [text])

  return (
    <div
      ref={setRefs}
      data-slot="bloom-text"
      data-flowers={species ?? SPECIES_NAMES.slice(0, count).join(',')}
      data-trigger={trigger}
      className={cn('relative pb-8', className)}
      {...props}
    >
      <Tag className="relative z-10 font-grotesk font-semibold tracking-tight">
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {tokens.map((tok, ti) =>
            tok.space ? (
              <Fragment key={ti}> </Fragment>
            ) : (
              <span key={ti} className="inline-block whitespace-nowrap">
                {tok.chars.map((char, ci) => (
                  <BloomLetter
                    key={`${char}-${tok.start + ci}`}
                    char={char}
                    index={tok.start + ci}
                    total={total}
                    stagger={0.9}
                    reduce={reduce}
                    flowerCount={count}
                    speciesName={species}
                    trigger={trigger}
                    inView={inView}
                    prebloom={prebloomIndices?.includes(tok.start + ci)}
                  />
                ))}
              </span>
            ),
          )}
        </span>
      </Tag>
    </div>
  )
})

export { BloomText }
export default BloomText