/**
 * Stickman fight engine — Kai (blue ninja) vs Ren (yellow brawler).
 *
 * Architecture
 * ------------
 * Every attack is a CLIP of exactly CLIP_FRAMES (100) frames. A clip is built from
 * keyframes (see `Key`) for the attacker and the defender, so every move, dodge,
 * block, stagger, fall, stun, cheer and get-up shares the same frame system and
 * can be chained in any order. All positions are in real arena PIXELS, so the
 * fighters are aware of each other, of the arena walls, and of the distance
 * between them (melee approaches until contact, projectiles travel the real gap,
 * knockback is clamped by the wall).
 *
 * generateClip() → 100 PairFrames. The component only samples + draws them.
 */

export type Who = 'kai' | 'ren'
export type Expression = 'focused' | 'angry' | 'shout' | 'hit' | 'panic' | 'tired'
export type HandShape = 'fist' | 'open' | 'blade'
export type VfxType = 'burst' | 'slash' | 'pow' | 'dust' | 'text' | 'stars'
export type Outcome = 'hit' | 'block' | 'dodge' | 'down' | 'stun'
export type FallStyle = 'back' | 'front' | 'spin' | 'knee' | 'skid'
export type DodgeStyle = 'lean' | 'crouch' | 'hop' | 'back'
export type ProjectileKind = 'kunai' | 'shuriken' | 'spear' | 'wind' | 'shock'

export type MoveId =
  | 'combo'
  | 'roundhouse'
  | 'axe-kick'
  | 'uppercut'
  | 'flying-kick'
  | 'sweep'
  | 'spear-thrust'
  | 'spear-cleave'
  | 'blitz'
  | 'haymaker'
  | 'kunai'
  | 'shuriken'
  | 'spear-throw'
  | 'wind-slash'
  | 'ground-slam'

export const CLIP_FRAMES = 100
export const CLIP_FPS = 48

export const FIGHTERS = {
  kai: { name: 'Kai', color: '#3b82f6', band: '#1e3a8a', style: 'ninja' },
  ren: { name: 'Ren', color: '#eab308', band: '#92400e', style: 'brawler' },
} as const

export const OUTCOME_LABEL: Record<Outcome, string> = {
  hit: 'hit',
  block: 'blocked',
  dodge: 'dodged',
  down: 'knockdown',
  stun: 'stunned',
}

/* ------------------------------------------------------------------ */
/* Output types (what the renderer reads)                              */
/* ------------------------------------------------------------------ */

export interface Vfx {
  type: VfxType
  dx: number
  dy: number
  scale: number
  angle?: number
  label?: string
  color?: string
}

export interface Speech {
  text: string
  color: string
}

export interface Projectile {
  kind: ProjectileKind
  x: number
  y: number
  angle: number
  spin: number
  stuck: boolean
  dir: 1 | -1
  alpha: number
}

export interface FighterFrame {
  x: number
  y: number
  facing: 1 | -1
  lean: number
  lShoulder: number
  lElbow: number
  rShoulder: number
  rElbow: number
  lHand: HandShape
  rHand: HandShape
  lHip: number
  lKnee: number
  rHip: number
  rKnee: number
  expression: Expression
  weaponAlpha: number
  spearAngle: number
  spearExt: number
  afterimage: boolean
  clones: { x: number; alpha: number }[]
  vfx: Vfx[]
  say: Speech | null
}

export interface PairFrame {
  kai: FighterFrame
  ren: FighterFrame
  projectiles: Projectile[]
  /** playback speed multiplier (slow-mo during cheers) */
  speed: number
  /** screen shake amplitude in px */
  shake: number
}

export interface ClipRequest {
  move: MoveId
  attacker: Who
  outcome: Outcome
  kaiX: number
  renX: number
  minX: number
  maxX: number
  fall?: FallStyle
  dodge?: DodgeStyle
  rng?: () => number
}

export interface ClipResult {
  frames: PairFrame[]
  outcome: Outcome
  label: string
}

export interface MoveInfo {
  id: MoveId
  label: string
  kind: 'melee' | 'ranged'
  only?: Who
  outs: Outcome[]
}

/* ------------------------------------------------------------------ */
/* Math + generic frame mixing                                         */
/* ------------------------------------------------------------------ */

const TAU = Math.PI * 2
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const clamp01 = (v: number) => clamp(v, 0, 1)
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)
const easeIn = (t: number) => {
  const c = clamp01(t)
  return c * c * c
}
const easeInOut = (t: number) => {
  const c = clamp01(t)
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2
}

/** Recursively blends numbers / arrays / objects (used for sub-frame smoothing). */
export function mix<T>(a: T, b: T, t: number): T {
  if (typeof a === 'number' && typeof b === 'number') return (a + (b - a) * t) as T
  if (Array.isArray(a) && Array.isArray(b)) {
    return (a.length === b.length ? a.map((v, i) => mix(v, b[i], t)) : t < 0.5 ? a : b) as T
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const out: Record<string, unknown> = {}
    const A = a as Record<string, unknown>
    const B = b as Record<string, unknown>
    for (const k in B) out[k] = k in A ? mix(A[k], B[k], t) : B[k]
    return out as T
  }
  return t < 0.5 ? a : b
}

/* ------------------------------------------------------------------ */
/* Keyframe engine                                                     */
/* ------------------------------------------------------------------ */

/** Self-relative pose: positive = toward the opponent. x = px offset along attacker direction. */
interface L {
  x: number
  y: number
  lean: number
  lS: number
  lE: number
  rS: number
  rE: number
  lH: number
  lK: number
  rH: number
  rK: number
  sway: number
  run: number
  fl: number
  cl: number
  wa: number
  sa: number
  sx: number
  lHand: HandShape
  rHand: HandShape
  expr: Expression
  ai: boolean
}

type Pose = Partial<L>
type Ease = 'io' | 'o' | 'i' | 'l'
type Key = [number, Pose, Ease?]

const NUM = [
  'x', 'y', 'lean', 'lS', 'lE', 'rS', 'rE', 'lH', 'lK', 'rH', 'rK',
  'sway', 'run', 'fl', 'cl', 'wa', 'sa', 'sx',
] as const

const EASE: Record<Ease, (t: number) => number> = {
  io: easeInOut,
  o: easeOut,
  i: easeIn,
  l: clamp01,
}

const BASE: L = {
  x: 0, y: 0, lean: 0.08,
  lS: 0.65, lE: 1.7, rS: 0.35, rE: 1.55,
  lH: -0.28, lK: 0.28, rH: 0.32, rK: -0.22,
  sway: 0, run: 0, fl: 0, cl: 0, wa: 0, sa: 1.25, sx: 0,
  lHand: 'fist', rHand: 'fist', expr: 'focused', ai: false,
}

const STANCE: Record<Who, L> = {
  kai: BASE,
  ren: {
    ...BASE,
    lean: 0.04, lS: 0.85, lE: 1.35, rS: 0.2, rE: 1.85,
    lH: -0.34, lK: 0.32, rH: 0.36, rK: -0.28,
  },
}

function mixL(a: L, b: L, u: number, src: L = u >= 1 ? b : a): L {
  const o: L = { ...src }
  for (const k of NUM) o[k] = a[k] + (b[k] - a[k]) * u
  return o
}

interface Track {
  t: number
  p: L
  e: Ease
}

/** Keys carry over: a key only needs the fields that change. */
function resolve(keys: Key[], base: L): Track[] {
  const sorted = keys.map((k, i) => ({ k, i })).sort((a, b) => a.k[0] - b.k[0] || a.i - b.i)
  const out: Track[] = []
  let cur = base
  for (const { k } of sorted) {
    cur = { ...cur, ...k[1] }
    out.push({ t: k[0], p: cur, e: k[2] ?? 'io' })
  }
  return out
}

function sample(tr: Track[], t: number): L {
  if (t <= tr[0].t) return tr[0].p
  for (let i = 1; i < tr.length; i++) {
    const b = tr[i]
    if (t <= b.t) {
      const a = tr[i - 1]
      const span = b.t - a.t
      const u = span <= 1e-6 ? 1 : EASE[b.e]((t - a.t) / span)
      return mixL(a.p, b.p, u)
    }
  }
  return tr[tr.length - 1].p
}

/* ------------------------------------------------------------------ */
/* Speech pools                                                        */
/* ------------------------------------------------------------------ */

const LINES = {
  hurt: [
    'Ow!', 'Argh!', 'Not bad...', 'Tch!', 'That stung!', 'Ugh!', 'Lucky shot!',
    'Whoa!', 'Okay, I felt that!', 'Watch it!', 'Good hit!',
  ],
  block: [
    'Not enough!', 'Nice try!', 'Hmph.', 'Is that it?',
    'Blocked!', 'Too weak!', 'Try harder!', 'Saw that coming!',
  ],
  dodge: [
    'Too slow!', 'Missed me!', 'Nope!', 'Whoosh!', 'Predictable!',
    'Not even close!', 'Over here!', 'Try again!',
  ],
  groan: [
    '...ow', 'Give me a sec...', 'Ouch...', 'Okay, that hurt',
    'My back...', 'Need a breather...', 'Didn’t see that...',
  ],
  dizzy: [
    'Dizzy...', 'Whoa...', 'Stars...', 'Wha...?',
    'Room is spinning...', 'Hold on...', 'Ugh, my head...',
  ],
  win: [
    'I won!', 'I won, I won!', 'Too easy!', 'Gotcha!',
    'And stay down!', 'Better luck next time!', 'That’s game!',
  ],
  roast: [
    'Is that your best?', 'Wake up!', 'You call that guard?',
    'Slow motion today?', 'Eat this!', 'Watch your chin!',
    'Still standing?', 'Blink and you miss it!', 'My turn!',
    'Nice haircut, hold this!', 'You’re wide open!',
  ],
}

const FALLS: FallStyle[] = ['back', 'front', 'spin', 'knee', 'skid']

/* ------------------------------------------------------------------ */
/* Move definitions                                                    */
/* ------------------------------------------------------------------ */

type Height = 'high' | 'mid' | 'low' | 'crush' | 'launch'

interface Hit {
  t: number
  label: string
  dy: number
  power: number
  h: Height
}

const H = (t: number, label: string, dy: number, power: number, h: Height): Hit => ({
  t, label, dy, power, h,
})

interface Built {
  A: Key[]
  hits: Hit[]
  endX: number
}

interface C {
  g: L
  appr: number
  s0: number
  s1: number
  u: (x: number) => number
  /** approach (run) → windup pose at s0 */
  pre: (windup: Pose, back?: number, runExtra?: Pose) => Key[]
  /** recovery to guard at the end of the strike window */
  rec: (x: number) => Key
  /** fire a projectile; returns the arrival time at the defender */
  shoot: (kind: ProjectileKind, tFire: number, y0: number, v: number, arc?: number) => number
  fx: (who: 'A' | 'D', t0: number, t1: number, make: (u: number) => Vfx) => void
}

interface MoveSpec extends MoveInfo {
  reach: number
  dodges: DodgeStyle[]
  cries: string[]
  build: (c: C) => Built
}

const MOVES: Record<MoveId, MoveSpec> = {
  combo: {
    id: 'combo', label: 'Brawler Rush', kind: 'melee', reach: 26,
    outs: ['hit', 'block', 'dodge', 'down'], dodges: ['lean', 'crouch', 'back'],
    cries: ['Rush!', 'Take this!', 'Hyah!', 'Combo time!'],
    build: (c) => {
      const { u, appr: a } = c
      return {
        endX: a + 2,
        A: [
          ...c.pre({ lean: 0.14 }),
          [u(0.28), { rS: 1.65, rE: 0.04, lean: 0.3, x: a + 4, expr: 'angry' }, 'o'],
          [u(0.4), { rS: 0.35, rE: 1.55, lean: 0.14, x: a + 2 }],
          [u(0.54), { lS: 1.72, lE: 0.02, lean: 0.42, x: a + 7, lH: -0.48, rH: 0.5, expr: 'shout' }, 'o'],
          [u(0.66), { lS: 0.65, lE: 1.7, lean: 0.16, expr: 'angry' }],
          [u(0.82), { rS: 1.38, rE: 0.92, lean: 0.46, y: 3, x: a + 10 }, 'o'],
          c.rec(a + 2),
        ],
        hits: [
          H(u(0.28), 'POW!', -34, 0.6, 'high'),
          H(u(0.54), 'BAM!', -34, 0.8, 'high'),
          H(u(0.82), 'WHACK!', -24, 1, 'mid'),
        ],
      }
    },
  },

  roundhouse: {
    id: 'roundhouse', label: 'Roundhouse', kind: 'melee', reach: 28,
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['lean', 'crouch', 'back'],
    cries: ['Roundhouse!', 'Hyah!', 'Kick!', 'Watch this!'],
    build: (c) => {
      const { u, appr: a } = c
      c.fx('A', u(0.56), u(0.66), () => ({ type: 'slash', dx: 18, dy: -34, scale: 1.4, angle: -0.3 }))
      return {
        endX: a + 2,
        A: [
          ...c.pre({ lean: 0.08 }),
          [u(0.3), { lean: -0.12, y: -2, rH: 0.2, rK: -1.0, lS: -0.8, rS: 1.1, expr: 'angry' }],
          [u(0.58), { lean: -0.44, y: -6, rH: 2.05, rK: 0, x: a + 5, expr: 'shout', ai: true }, 'o'],
          [u(0.8), { rH: 0.5, rK: -0.5, lean: -0.1, y: 0, ai: false, x: a + 2, rS: 0.35, lS: 0.65 }],
          c.rec(a + 2),
        ],
        hits: [H(u(0.58), 'KICK!', -38, 1.1, 'high')],
      }
    },
  },

  'axe-kick': {
    id: 'axe-kick', label: 'Axe Kick', kind: 'melee', reach: 24,
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['back', 'lean'],
    cries: ['Axe kick!', 'Down you go!', 'Crush!'],
    build: (c) => {
      const { u, appr: a } = c
      return {
        endX: a + 3,
        A: [
          ...c.pre({ lean: 0.05 }),
          [u(0.38), { rH: 2.7, rK: -0.1, lean: -0.28, y: -4, lS: -0.7, rS: 1.0, expr: 'angry' }],
          [u(0.62), { rH: 1.0, rK: 0, lean: 0.3, y: -2, x: a + 3, expr: 'shout', ai: true }, 'o'],
          [u(0.85), { rH: 0.32, rK: -0.22, lean: 0.1, y: 0, ai: false, lS: 0.65, rS: 0.35 }],
          c.rec(a + 3),
        ],
        hits: [H(u(0.62), 'BAM!', -40, 1.2, 'crush')],
      }
    },
  },

  uppercut: {
    id: 'uppercut', label: 'Rising Uppercut', kind: 'melee', reach: 22,
    outs: ['hit', 'block', 'dodge', 'down'], dodges: ['back', 'lean', 'crouch'],
    cries: ['Uppercut!', 'Fly!', 'Rise!'],
    build: (c) => {
      const { u, appr: a } = c
      return {
        endX: a + 4,
        A: [
          ...c.pre({ lean: 0.05, y: 3, rS: 0.1, rE: 1.0, lH: -0.5, lK: 0.8 }),
          [u(0.62), { rS: 2.6, rE: 0.2, y: -14, lean: 0.1, rHand: 'open', x: a + 8, expr: 'shout', ai: true, lH: -0.2, lK: 0.1, rH: 0.2, rK: 0 }, 'o'],
          [u(0.82), { y: 0, rS: 0.5, rE: 1.4, rHand: 'fist', ai: false, x: a + 4, lH: -0.28, lK: 0.28, rH: 0.32, rK: -0.22 }],
          c.rec(a + 4),
        ],
        hits: [H(u(0.62), 'SMASH!', -46, 1.3, 'launch')],
      }
    },
  },

  'flying-kick': {
    id: 'flying-kick', label: 'Flying Kick', kind: 'melee', reach: 30,
    outs: ['hit', 'block', 'dodge', 'down'], dodges: ['crouch', 'back', 'lean'],
    cries: ['Flying kick!', 'Incoming!', 'Haaaa!'],
    build: (c) => {
      const { u, appr: a } = c
      c.fx('A', u(0.84), u(0.95), () => ({ type: 'dust', dx: 0, dy: -2, scale: 1.1 }))
      return {
        endX: a + 8,
        A: [
          ...c.pre({ y: 3, lean: 0.2, lH: -0.5, lK: 0.8, rH: 0.6, rK: -0.8 }, 60),
          [u(0.35), { x: a - 28, y: -22, lean: -0.5, rH: 1.8, rK: 0, lH: -0.9, lK: 1.2, lS: 1.1, rS: -0.6, expr: 'shout', ai: true }, 'o'],
          [u(0.62), { x: a + 2, y: -18 }, 'l'],
          [u(0.86), { x: a + 8, y: 0, lean: 0.1, rH: 0.32, rK: -0.22, lH: -0.28, lK: 0.28, lS: 0.65, rS: 0.35, ai: false, expr: 'angry' }, 'i'],
          c.rec(a + 8),
        ],
        hits: [H(u(0.62), 'KRAK!', -26, 1.4, 'mid')],
      }
    },
  },

  sweep: {
    id: 'sweep', label: 'Leg Sweep', kind: 'melee', reach: 24,
    outs: ['hit', 'dodge', 'down', 'stun'], dodges: ['hop', 'back'],
    cries: ['Sweep!', 'Trip!', 'Down low!'],
    build: (c) => {
      const { u, appr: a } = c
      return {
        endX: a + 2,
        A: [
          ...c.pre({ y: 4, lean: 0.2, lH: -0.9, lK: 1.3, rH: 0.8, rK: -1.0, lS: 0.9, rS: 0.7 }),
          [u(0.55), { y: 6, lean: -0.2, rH: 1.25, rK: -0.35, x: a + 4, expr: 'angry' }, 'o'],
          [u(0.8), { y: 3, lean: 0.1, rH: 0.8, rK: -1.0, x: a + 2 }],
          c.rec(a + 2),
        ],
        hits: [H(u(0.55), 'SWEEP!', -8, 1, 'low')],
      }
    },
  },

  'spear-thrust': {
    id: 'spear-thrust', label: 'Spear Barrage', kind: 'melee', reach: 52,
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['lean', 'back', 'hop'],
    cries: ['Spear barrage!', 'Pierce!', 'Back off!', 'Hyaa!'],
    build: (c) => {
      const { u, appr: a } = c
      const W: Pose = { wa: 1, sa: 1.25, sx: 0, rS: 0.7, rE: 1.1, lS: 1.0, lE: 1.0, lean: 0.12, expr: 'focused' }
      return {
        endX: a + 2,
        A: [
          ...c.pre(W),
          [u(0.22), { rS: 1.55, rE: 0.05, lS: 1.25, lE: 0.6, sa: 1.5, sx: 9, lean: 0.3, x: a + 6, expr: 'angry' }, 'o'],
          [u(0.34), { ...W, x: a }],
          [u(0.5), { rS: 1.55, rE: 0.05, lS: 1.25, lE: 0.6, sa: 1.5, sx: 11, lean: 0.32, x: a + 8, expr: 'angry' }, 'o'],
          [u(0.62), { ...W, x: a }],
          [u(0.8), { rS: 1.6, rE: 0, lS: 1.3, lE: 0.5, sa: 1.55, sx: 16, lean: 0.4, x: a + 12, expr: 'shout', ai: true }, 'o'],
          [u(0.94), { ...W, sx: 0, x: a + 4, ai: false }],
          c.rec(a + 2),
        ],
        hits: [
          H(u(0.22), 'POKE!', -30, 0.6, 'mid'),
          H(u(0.5), 'STAB!', -30, 0.7, 'mid'),
          H(u(0.8), 'SKEWER!', -30, 1.3, 'mid'),
        ],
      }
    },
  },

  'spear-cleave': {
    id: 'spear-cleave', label: 'Spear Cleave', kind: 'melee', reach: 40,
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['back', 'lean', 'hop'],
    cries: ['Cleave!', 'Split!', 'Spear strike!'],
    build: (c) => {
      const { u, appr: a } = c
      c.fx('A', u(0.58), u(0.7), () => ({ type: 'slash', dx: 26, dy: -42, scale: 1.7, angle: 0.5 }))
      return {
        endX: a + 8,
        A: [
          ...c.pre({ wa: 1, sa: 3.9, sx: 0, rS: 2.4, rE: 0.5, lS: 2.0, lE: 0.7, lean: -0.2, expr: 'angry' }),
          [u(0.35), { sa: 4.1, lean: -0.32 }],
          [u(0.62), { sa: 1.55, rS: 1.4, rE: 0.3, lS: 1.2, lE: 0.5, lean: 0.45, x: a + 8, expr: 'shout', ai: true }, 'o'],
          [u(0.82), { sa: 0.7, lean: 0.5 }],
          [u(0.95), { ai: false, lean: 0.2 }],
          c.rec(a + 8),
        ],
        hits: [H(u(0.62), 'CLEAVE!', -34, 1.5, 'crush')],
      }
    },
  },

  blitz: {
    id: 'blitz', label: 'Shadow Blitz', kind: 'melee', reach: 24, only: 'kai',
    outs: ['hit', 'block', 'dodge', 'down'], dodges: ['back', 'hop', 'lean'],
    cries: ['Shadow step!', 'Too fast!', 'Gone!'],
    build: (c) => {
      const { u, appr: a } = c
      return {
        endX: a + 3,
        A: [
          ...c.pre({ lean: 0.4, lHand: 'blade', rHand: 'blade', cl: 0, expr: 'angry' }, 0, { cl: 1, lHand: 'blade', rHand: 'blade' }),
          [u(0.14), { fl: 1, lean: 0.32, x: a + 3, expr: 'shout', ai: true, lS: 1.55, rS: 1.55, lE: 0.15, rE: 0.15, lH: -0.42, rH: 0.45 }, 'o'],
          [u(0.85), { fl: 1 }],
          [u(0.97), { fl: 0, ai: false, lean: 0.2, lHand: 'fist', rHand: 'fist' }],
          c.rec(a + 3),
        ],
        hits: [
          H(u(0.3), 'SLASH!', -32, 0.6, 'mid'),
          H(u(0.55), 'SLASH!', -30, 0.7, 'high'),
          H(u(0.8), 'KRAK!', -30, 1.3, 'mid'),
        ],
      }
    },
  },

  haymaker: {
    id: 'haymaker', label: 'Haymaker', kind: 'melee', reach: 28, only: 'ren',
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['lean', 'crouch', 'back'],
    cries: ['Haymaker!', 'Lights out!', 'RAAAH!'],
    build: (c) => {
      const { u, appr: a } = c
      return {
        endX: a + 4,
        A: [
          ...c.pre({ lean: -0.2, rS: -1.0, rE: 0.4, lS: 1.0, expr: 'angry' }),
          [u(0.55), { rS: 1.78, rE: 0.02, lean: 0.46, x: a + 9, lH: -0.5, rH: 0.6, expr: 'shout' }, 'i'],
          [u(0.8), { rS: 1.3, rE: 0.5, lean: 0.3, x: a + 5 }],
          c.rec(a + 4),
        ],
        hits: [H(u(0.55), 'SMASH!', -36, 1.5, 'high')],
      }
    },
  },

  kunai: {
    id: 'kunai', label: 'Kunai Volley', kind: 'ranged', reach: 0,
    outs: ['hit', 'block', 'dodge'], dodges: ['crouch', 'lean', 'hop'],
    cries: ['Kunai!', 'Catch!', 'Here!'],
    build: (c) => {
      const T = 0.18
      const t1 = c.shoot('kunai', T, -36, 16)
      const t2 = c.shoot('kunai', T + 0.05, -30, 15)
      const t3 = c.shoot('kunai', T + 0.1, -24, 17)
      return {
        endX: 0,
        A: [
          [0.03, { y: -3, lean: -0.1 }],
          [0.11, { lean: -0.28, rS: -2.0, rE: 0.4, rHand: 'open', y: -10, expr: 'angry', ai: true }, 'o'],
          [T, { lean: 0.3, rS: 1.5, rE: 0, y: -6, expr: 'shout' }, 'o'],
          [T + 0.14, { ...c.g }],
        ],
        hits: [
          H(t1, 'POW!', -34, 0.5, 'mid'),
          H(t2, 'POW!', -28, 0.5, 'mid'),
          H(t3, 'SLASH!', -22, 0.7, 'mid'),
        ],
      }
    },
  },

  shuriken: {
    id: 'shuriken', label: 'Twin Shuriken', kind: 'ranged', reach: 0,
    outs: ['hit', 'block', 'dodge'], dodges: ['crouch', 'hop'],
    cries: ['Shuriken!', 'Spin!', 'Twin stars!'],
    build: (c) => {
      const T = 0.2
      const t1 = c.shoot('shuriken', T, -32, 12, 14)
      const t2 = c.shoot('shuriken', T + 0.09, -30, 11, 6)
      return {
        endX: 0,
        A: [
          [0.04, { y: -2, lean: -0.1 }],
          [0.13, { lean: -0.24, lS: -1.6, rS: -1.6, lE: 0.3, rE: 0.3, lHand: 'open', rHand: 'open', y: -8, expr: 'angry' }, 'o'],
          [T, { lean: 0.32, lS: 1.5, rS: 1.6, lE: 0, rE: 0, y: -4, expr: 'shout' }, 'o'],
          [T + 0.16, { ...c.g }],
        ],
        hits: [H(t1, 'SLASH!', -32, 0.6, 'mid'), H(t2, 'SLASH!', -30, 0.8, 'mid')],
      }
    },
  },

  'spear-throw': {
    id: 'spear-throw', label: 'Spear Throw', kind: 'ranged', reach: 0,
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['lean', 'crouch', 'hop'],
    cries: ['Javelin!', 'Spear throw!', 'Get skewered!'],
    build: (c) => {
      const T = 0.22
      const t1 = c.shoot('spear', T, -34, 19)
      return {
        endX: 0,
        A: [
          [0.04, { wa: 1, sa: 1.25, rS: 0.7, rE: 1.1, lS: 1.0, lE: 1.0, lean: 0.1 }],
          [0.15, { lean: -0.3, rS: -2.3, rE: 0.3, sa: 1.35, expr: 'angry', y: -2 }, 'o'],
          [T, { lean: 0.4, rS: 1.8, rE: 0, sa: 1.5, sx: 6, expr: 'shout' }, 'o'],
          [T + 0.025, { wa: 0 }],
          [T + 0.16, { ...c.g }],
        ],
        hits: [H(t1, 'IMPALE!', -32, 1.4, 'mid')],
      }
    },
  },

  'wind-slash': {
    id: 'wind-slash', label: 'Wind Slash', kind: 'ranged', reach: 0, only: 'kai',
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['hop'],
    cries: ['Wind slash!', 'Cut the air!', 'Gale blade!'],
    build: (c) => {
      const T = 0.22
      const t1 = c.shoot('wind', T, -16, 11)
      c.fx('A', T, T + 0.05, () => ({ type: 'slash', dx: 22, dy: -30, scale: 1.5, angle: 0.2 }))
      return {
        endX: 0,
        A: [
          [0.04, { lean: -0.2 }],
          [0.13, { lean: -0.24, rS: -2.35, rE: 0.2, rHand: 'blade', expr: 'angry' }, 'o'],
          [T, { lean: 0.34, rS: 1.55, rE: 0, expr: 'shout' }, 'o'],
          [T + 0.04, { lean: 0.3 }],
          [T + 0.16, { ...c.g }],
        ],
        hits: [H(t1, 'KRAK!', -24, 1.3, 'mid')],
      }
    },
  },

  'ground-slam': {
    id: 'ground-slam', label: 'Ground Slam', kind: 'ranged', reach: 0, only: 'ren',
    outs: ['hit', 'block', 'dodge', 'down', 'stun'], dodges: ['hop'],
    cries: ['Ground slam!', 'Shake!', 'Quake!'],
    build: (c) => {
      const Ts = 0.24
      const t1 = c.shoot('shock', Ts, 0, 6.5)
      c.fx('A', Ts, Ts + 0.08, () => ({ type: 'burst', dx: 12, dy: -4, scale: 1.2 }))
      return {
        endX: 0,
        A: [
          [0.04, { y: 3, lH: -0.5, lK: 0.8, rH: 0.5, rK: -0.8, lean: 0.1, expr: 'angry' }],
          [0.13, { y: -24, lean: -0.1, lS: -2.4, lE: 0.2, rS: -2.4, rE: 0.2, lHand: 'open', rHand: 'open', lH: -0.6, lK: 1.0, rH: -0.4, rK: 0.9, expr: 'shout', ai: true }, 'o'],
          [Ts, { y: 0, lean: 0.4, lS: 0.3, lE: 0.1, rS: 0.8, rE: 0.1, lH: -0.3, lK: 0.3, rH: 0.3, rK: -0.2, ai: false }, 'i'],
          [Ts + 0.14, { ...c.g }],
        ],
        hits: [H(t1, 'POW!', -8, 1.3, 'low')],
      }
    },
  },
}

export const MOVE_LIST: MoveInfo[] = (Object.values(MOVES) as MoveSpec[]).map((m) => ({
  id: m.id, label: m.label, kind: m.kind, only: m.only, outs: m.outs,
}))

export function moveInfo(id: MoveId): MoveInfo {
  return MOVE_LIST.find((m) => m.id === id) as MoveInfo
}

const OUTCOME_WEIGHT: Record<Outcome, number> = { hit: 28, block: 14, dodge: 24, down: 22, stun: 12 }

export function pickOutcome(outs: Outcome[], rng: () => number = Math.random): Outcome {
  const total = outs.reduce((s, o) => s + OUTCOME_WEIGHT[o], 0)
  let r = rng() * total
  for (const o of outs) {
    r -= OUTCOME_WEIGHT[o]
    if (r <= 0) return o
  }
  return outs[0]
}

/* ------------------------------------------------------------------ */
/* Reaction poses                                                      */
/* ------------------------------------------------------------------ */

const REACT: Record<Height, (p: number) => Pose> = {
  high: (p) => ({ lean: -0.42 - 0.2 * p, lS: -0.6, lE: 0.5, rS: -0.2, rE: 0.7, lHand: 'open', rHand: 'open', expr: 'hit' }),
  mid: (p) => ({ lean: 0.45 + 0.1 * p, y: 2.5, lS: -0.6, lE: -1.4, rS: -0.5, rE: -1.4, lH: 0.5, lK: -0.8, expr: 'hit' }),
  low: () => ({ y: -13, lean: -0.2, lH: -0.65, rH: 0.75, expr: 'panic' }),
  crush: () => ({ y: 4, lean: 0.35, lH: -0.95, lK: 1.4, rH: 0.85, rK: -1.1, expr: 'hit' }),
  launch: () => ({ y: -25, lean: -0.6, lS: 2.0, lE: 0.3, rS: 1.8, rE: 0.3, lHand: 'open', rHand: 'open', expr: 'hit', ai: true }),
}

const BLOCK_POSE: Pose = {
  lS: 0.95, lE: 2.05, rS: 0.85, rE: 2.1, lHand: 'open', rHand: 'open',
  lean: -0.08, lH: -0.42, lK: 0.52, rH: 0.38, rK: -0.25, expr: 'angry',
}

const LYING_BACK: Pose = {
  y: -5, lean: -Math.PI / 2, lS: 0.25, lE: 0.2, rS: -0.25, rE: 0.35,
  lH: 0.12, lK: 0.25, rH: -0.08, rK: 0.12, expr: 'tired', ai: false, lHand: 'open', rHand: 'open',
}
const LYING_FRONT: Pose = {
  y: -5, lean: Math.PI / 2, lS: 0.55, lE: 1.2, rS: -0.25, rE: 0.4,
  lH: -0.1, lK: -0.15, rH: 0.08, rK: -0.1, expr: 'tired', ai: false, lHand: 'open', rHand: 'open',
}

/* ------------------------------------------------------------------ */
/* Clip generator                                                      */
/* ------------------------------------------------------------------ */

interface FxRule { who: Who; t0: number; t1: number; make: (u: number) => Vfx }
interface SayRule { who: Who; t0: number; t1: number; text: string }
interface ProjDef {
  kind: ProjectileKind
  t0: number
  x0: number
  y0: number
  yT: number
  v: number
  arc: number
  dist: number
  tArr: number
}

export function generateClip(req: ClipRequest): ClipResult {
  const N = CLIP_FRAMES
  const last = N - 1
  const rnd = req.rng ?? Math.random
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]

  const spec = MOVES[req.move]
  const A = req.attacker
  const D: Who = A === 'kai' ? 'ren' : 'kai'
  const a0 = A === 'kai' ? req.kaiX : req.renX
  const d0 = A === 'kai' ? req.renX : req.kaiX
  const dir: 1 | -1 = d0 >= a0 ? 1 : -1
  const gap = Math.abs(d0 - a0)
  const { minX, maxX } = req
  const outcome: Outcome = spec.outs.includes(req.outcome) ? req.outcome : 'hit'
  const gA = STANCE[A]
  const gD = STANCE[D]
  const nameD = FIGHTERS[D].name
  const colD = FIGHTERS[D].color
  const colA = FIGHTERS[A].color

  const roomD = Math.max(0, (dir === 1 ? maxX - d0 : d0 - minX) - 2)
  const kb = (px: number) => Math.min(px, roomD)

  const ranged = spec.kind === 'ranged'
  const appr = ranged ? 0 : gap - spec.reach
  const s0 = ranged ? 0.05 : clamp(0.05 + Math.abs(appr) / 600, 0.07, 0.2)
  const s1 = s0 + (ranged ? 0.25 : 0.22)

  const fxs: FxRule[] = []
  const says: SayRule[] = []
  const shakes: { t: number; amp: number }[] = []
  const slow: { t0: number; t1: number }[] = []
  const projs: ProjDef[] = []

  const c: C = {
    g: gA, appr, s0, s1,
    u: (x) => s0 + (s1 - s0) * x,
    pre: (windup, back = 0, runExtra = {}) => {
      const far = appr > 0 ? Math.max(0, appr - back) : appr
      const fast = Math.abs(far) > 110
      return [
        [0, { run: 1, x: 0, ai: fast, ...runExtra }],
        [s0 - 0.03, { x: far, run: 1, ai: fast }],
        [s0, { ...windup, run: 0, ai: false }],
      ]
    },
    rec: (x) => [s1, { ...gA, x }],
    shoot: (kind, tFire, y0, v, arc = 0) => {
      const x0 = a0 + dir * 10
      const xT = d0 - dir * 4
      const dist = Math.max(8, Math.abs(xT - x0))
      const tArr = tFire + dist / v / last
      projs.push({ kind, t0: tFire, x0, y0, yT: -30, v, arc, dist, tArr })
      return tArr
    },
    fx: (who, t0, t1, make) => fxs.push({ who: who === 'A' ? A : D, t0, t1, make }),
  }

  const built = spec.build(c)
  const hits = [...built.hits].sort((p, q) => p.t - q.t)
  const th0 = hits[0].t
  const thL = hits[hits.length - 1].t

  /* ---- timeline ---- */
  let landT = 0
  let g1 = 0
  let g2 = 0
  let stun1 = 0
  let r0: number
  if (outcome === 'down') {
    landT = thL + 0.11
    const hold = Math.max(0.1, Math.min(0.27, 0.86 - (landT + 0.15)))
    g1 = landT + hold
    g2 = g1 + 0.13
    r0 = Math.min(0.9, g2 + 0.02)
  } else if (outcome === 'stun') {
    stun1 = Math.min(0.86, thL + 0.42)
    r0 = Math.min(0.92, stun1 + 0.05)
  } else {
    r0 = Math.min(0.9, Math.max(thL + 0.26, 0.72))
  }

  /* ---- defender keys ---- */
  const dk: Key[] = [[0, {}]]
  let dx = 0
  const recover = (t: number) => dk.push([t, { ...gD, x: dx }])

  const impactFx = (h: Hit, label?: string) => {
    fxs.push({ who: D, t0: h.t, t1: h.t + 0.07, make: () => ({ type: 'pow', dx: -dir * 10, dy: h.dy, scale: 0.8 + h.power * 0.3, label: label ?? h.label }) })
    fxs.push({ who: D, t0: h.t, t1: h.t + 0.025, make: () => ({ type: 'burst', dx: -dir * 8, dy: h.dy + 2, scale: 0.5 + h.power * 0.5 }) })
    shakes.push({ t: h.t, amp: h.power * 2.6 })
  }

  const stagger = (h: Hit, next: number, k: number) => {
    dx += kb(k * h.power)
    dk.push([h.t - 0.01, {}], [h.t + 0.012, { ...REACT[h.h](h.power), x: dx }, 'o'])
    const air = h.h === 'launch' ? 0.11 : 0.07
    const st = Math.min(h.t + air, next - 0.012)
    if (st > h.t + 0.02) {
      dk.push([st, { y: 0, lean: h.h === 'mid' ? 0.15 : -0.1, ai: false, x: dx }, h.h === 'launch' ? 'i' : 'io'])
    }
  }

  const fall = (h: Hit) => {
    const style = req.fall ?? pick(FALLS)
    const desired = h.power * (style === 'skid' ? 40 : 24)
    const kbF = kb(desired)
    if (kbF < desired * 0.55) {
      fxs.push({ who: D, t0: landT, t1: landT + 0.07, make: () => ({ type: 'pow', dx: -dir * 6, dy: -40, scale: 1, label: 'CRASH!' }) })
    }
    const open: Pose = { lHand: 'open', rHand: 'open' }
    let xF: number
    if (style === 'knee') {
      xF = dx + kb(8)
      dk.push(
        [h.t - 0.01, {}],
        [h.t + 0.03, { x: dx + kb(6), y: 4, lean: 0.5, lS: -0.6, lE: -1.4, rS: -0.5, rE: -1.4, lH: -0.9, lK: 1.3, rH: 0.8, rK: -1.0, expr: 'hit', ...open }, 'o'],
        [landT - 0.06, { x: xF, y: 7, lean: 0.7, lH: -1.15, lK: 1.9, rH: 0.6, rK: -0.9, expr: 'tired' }, 'o'],
        [landT - 0.015, { lean: 0.9, y: 3 }, 'i'],
        [landT, LYING_FRONT, 'i'],
      )
    } else {
      const sg = style === 'front' ? 1 : -1
      const x1 = dx + kbF * 0.55
      const x2 = dx + kbF
      xF = style === 'skid' ? x2 + 12 : x2
      const midT = (h.t + landT) / 2
      dk.push(
        [h.t - 0.01, {}],
        [h.t + 0.02, { x: x1, y: -14, lean: sg * 0.9, lS: 2.2, lE: 0.3, rS: 1.9, rE: 0.3, lH: 0.5, lK: 0.2, rH: -0.3, rK: 0.3, expr: 'hit', ai: true, ...open }, 'o'],
      )
      if (style === 'spin') {
        dk.push([midT, { x: (x1 + x2) / 2, y: -26, lean: -4.0 }, 'l'])
        dk.push([landT, { ...LYING_BACK, x: x2, lean: -Math.PI * 2.5 }, 'i'])
        dk.push([landT, { lean: -Math.PI / 2 }])
      } else {
        dk.push([midT, { x: (x1 + x2) / 2, y: -18, lean: sg * 1.45 }])
        dk.push([landT, { ...(sg === 1 ? LYING_FRONT : LYING_BACK), x: x2 }, 'i'])
      }
      dk.push([landT + 0.035, { y: -9 }, 'o'], [landT + 0.07, { y: -5 }, 'i'])
      if (style === 'skid') dk.push([landT + 0.09, { x: xF }, 'o'])
    }
    const dustEnd = style === 'skid' ? 0.12 : 0.07
    fxs.push({ who: D, t0: landT, t1: landT + dustEnd, make: () => ({ type: 'dust', dx: -dir * 4, dy: 2, scale: 1.1 }) })
    shakes.push({ t: landT, amp: 2.4 })
    const s = style === 'front' || style === 'knee' ? 1 : -1
    void s
    dk.push(
      [g1, {}],
      [g1 + (g2 - g1) * 0.5, { lean: 0.35, y: 2, lS: 1.0, lE: 0.8, rS: 0.6, rE: 0.9, lH: -0.9, lK: 1.3, rH: 0.8, rK: -1.0, expr: 'tired', lHand: 'fist', rHand: 'fist' }, 'o'],
      [g2, { ...gD, x: xF }],
    )
    dx = xF
    if (rnd() < 0.6) says.push({ who: D, t0: landT + 0.05, t1: landT + 0.22, text: pick(LINES.groan) })
  }

  const dodgeKeys = (style: DodgeStyle, t0: number, t1: number) => {
    dk.push([t0, {}])
    if (style === 'lean') {
      dk.push([t0 + 0.045, { lean: -0.74, y: 2, lS: 0.2, lE: 0.9, rS: 0, rE: 1.0, lH: -0.5, lK: 0.9, expr: 'angry' }, 'o'])
    } else if (style === 'crouch') {
      dk.push([t0 + 0.045, { y: 4, lean: 0.28, lH: -0.9, lK: 1.3, rH: 0.82, rK: -1.0, lS: 0.7, lE: 1.85, rS: 0.45, rE: 1.75 }, 'o'])
    } else if (style === 'hop') {
      dk.push([t0 + 0.04, { y: -20, lH: -0.85, lK: 1.3, rH: 0.7, rK: -1.1, lS: 1.2, lE: 0.6, rS: -0.6, rE: 0.6, expr: 'shout' }, 'o'])
    } else {
      dx += kb(30)
      dk.push([t0 + 0.05, { x: dx, y: -12, lean: -0.35, ai: true, lS: 1.0, lE: 0.8 }, 'o'], [t0 + 0.11, { y: 0, lean: 0.05, ai: false }, 'i'])
      fxs.push({ who: D, t0: t0 + 0.1, t1: t0 + 0.17, make: () => ({ type: 'dust', dx: -dir * 4, dy: 2, scale: 1 }) })
    }
    const endT = Math.max(t1, t0 + 0.12)
    dk.push([endT, {}], [endT + (style === 'hop' ? 0.06 : 0.07), { ...gD, x: dx }, style === 'hop' ? 'i' : 'io'])
    if (style === 'hop') {
      fxs.push({ who: D, t0: endT + 0.05, t1: endT + 0.11, make: () => ({ type: 'dust', dx: 0, dy: 2, scale: 0.9 }) })
    }
  }

  if (outcome === 'dodge') {
    const style = req.dodge && spec.dodges.includes(req.dodge) ? req.dodge : pick(spec.dodges)
    dodgeKeys(style, th0 - 0.085, thL + 0.05)
    fxs.push({
      who: D, t0: th0 - 0.03, t1: th0 + 0.22,
      make: (u) => ({ type: 'text', dx: 0, dy: -60 - u * 10, scale: 1, label: `${nameD} dodged!`, color: colD }),
    })
    says.push({ who: D, t0: th0 + 0.04, t1: th0 + 0.3, text: pick(LINES.dodge) })
  } else if (outcome === 'block') {
    dk.push([th0 - 0.05, {}], [th0 - 0.015, { ...BLOCK_POSE, x: dx }, 'o'])
    for (const h of hits) {
      dx += kb(3 * h.power)
      dk.push([h.t + 0.01, { x: dx, lean: -0.22, expr: 'hit' }, 'o'], [h.t + 0.055, { lean: -0.08, expr: 'angry' }])
      impactFx({ ...h, dy: -30 }, 'CLANG!')
    }
    recover(thL + 0.13)
    says.push({ who: D, t0: thL + 0.05, t1: thL + 0.3, text: pick(LINES.block) })
  } else {
    hits.forEach((h, i) => {
      const next = hits[i + 1]?.t ?? 9
      const isLast = i === hits.length - 1
      impactFx(h)
      if (isLast && outcome === 'down') fall(h)
      else stagger(h, next, isLast ? (outcome === 'stun' ? 14 : 10) : 5)
    })
    if (outcome === 'hit') recover(thL + 0.15)
    if (outcome === 'stun') {
      const sT = thL + 0.06
      dk.push(
        [sT, { x: dx, y: 0, lean: -0.1, expr: 'panic', sway: 0.3, lS: -0.35, lE: -0.5, rS: 0.35, rE: 0.5, lHand: 'open', rHand: 'open', ai: false, lH: -0.34, lK: 0.32, rH: 0.36, rK: -0.28 }, 'o'],
        [stun1, {}],
        [stun1 + 0.05, { ...gD, x: dx, sway: 0 }],
      )
      fxs.push({ who: D, t0: sT, t1: stun1, make: (u) => ({ type: 'stars', dx: 0, dy: -58, scale: 0.9, angle: u * TAU * 3 }) })
      says.push({ who: D, t0: sT + 0.04, t1: sT + 0.24, text: pick(LINES.dizzy) })
    }
    if (rnd() < 0.75) says.push({ who: D, t0: thL + 0.02, t1: thL + 0.26, text: pick(LINES.hurt) })
  }

  /* ---- attacker keys (+ cheer when the other falls or is stunned) ---- */
  const ak: Key[] = [[0, {}], ...built.A]
  if (rnd() < 0.88) {
    const line = rnd() < 0.55 ? pick(LINES.roast) : pick(spec.cries)
    says.push({ who: A, t0: ranged ? 0.05 : s0, t1: (ranged ? 0.05 : s0) + 0.32, text: line })
  }

  if (outcome === 'down' || outcome === 'stun') {
    const t0 = outcome === 'down' ? landT + 0.02 : thL + 0.1
    const t1 = outcome === 'down' ? g1 - 0.02 : stun1 - 0.02
    ak.push([t0, { ...gA, x: built.endX, lS: 2.65, lE: 0.15, rS: -2.65, rE: -0.15, lHand: 'open', rHand: 'open', expr: 'shout', lean: 0 }])
    const n = Math.max(1, Math.floor((t1 - t0) / 0.07))
    for (let i = 0; i < n; i++) {
      ak.push([t0 + 0.07 * i + 0.035, { y: -11 }, 'o'], [t0 + 0.07 * (i + 1), { y: 0 }, 'i'])
    }
    ak.push([t1, { ...gA, x: built.endX }])
    const mid = (t0 + t1) / 2
    const win1 = pick(LINES.win)
    const win2 = pick(LINES.win)
    says.push({ who: A, t0, t1: mid, text: win1 }, { who: A, t0: mid, t1, text: win2 })
    slow.push({ t0: t0 + 0.02, t1: t1 - 0.02 })
  }

  /* ---- build tracks + reset overlay ---- */
  const trA = resolve(ak, gA)
  const trD = resolve(dk, gD)
  const lA0 = { ...sample(trA, r0) }
  const lD0 = { ...sample(trD, r0) }
  const pA0 = clamp(a0 + dir * lA0.x, minX, maxX)
  const pD0 = clamp(d0 + dir * lD0.x, minX, maxX)
  const S = clamp((maxX - minX) * 0.32, 96, 220)
  const sep = clamp(Math.abs(pD0 - pA0), S * 0.8, S * 1.4)
  const mid = clamp((pA0 + pD0) / 2, minX + sep / 2, maxX - sep / 2)
  const rA: L = { ...gA, x: dir * (mid - dir * sep / 2 - a0) }
  const rD: L = { ...gD, x: dir * (mid + dir * sep / 2 - d0) }

  const place = (tr: Track[], l0: L, r: L, t: number): L => {
    if (t <= r0) return { ...sample(tr, t) }
    const p = easeInOut((t - r0) / (1 - r0))
    const o = mixL(l0, r, p, p > 0.25 ? r : l0)
    o.run = 0.55 * Math.sin(p * Math.PI)
    o.cl = 0
    return o
  }

  const lAs: L[] = []
  const lDs: L[] = []
  const wxA: number[] = []
  const wxD: number[] = []
  for (let f = 0; f < N; f++) {
    const t = f / last
    lAs.push(place(trA, lA0, rA, t))
    lDs.push(place(trD, lD0, rD, t))
    wxA.push(clamp(a0 + dir * lAs[f].x, minX, maxX))
    wxD.push(clamp(d0 + dir * lDs[f].x, minX, maxX))
  }

  /* ---- projectiles ---- */
  const pass = outcome === 'dodge'
  const xEnd = dir === 1 ? maxX + 6 : minX - 6
  const projectilesAt = (t: number): Projectile[] => {
    const out: Projectile[] = []
    for (const p of projs) {
      if (t < p.t0) continue
      if (!pass && t > p.tArr + 0.07) continue
      const travelled = (t - p.t0) * last * p.v
      const limit = pass ? Math.abs(xEnd - p.x0) : p.dist
      const tr = Math.min(travelled, limit)
      const k = Math.min(1, tr / p.dist)
      const y = pass ? p.y0 - p.arc * Math.sin(Math.PI * k) : lerp(p.y0, p.yT, k) - p.arc * Math.sin(Math.PI * k)
      const stuck = travelled >= limit
      out.push({
        kind: p.kind,
        x: p.x0 + dir * tr,
        y,
        angle: p.kind === 'wind' ? 0 : (dir === 1 ? 0 : Math.PI) + dir * (stuck ? 0.18 : 0.06),
        spin: stuck ? 0.4 : tr * 0.12 * dir,
        stuck,
        dir,
        alpha: t > 0.9 ? clamp01(1 - (t - 0.9) / 0.1) : 1,
      })
    }
    return out
  }

  /* ---- solve frames ---- */
  const ph: Record<Who, number> = { kai: 0, ren: 0 }
  const solve = (who: Who, f: number, t: number, l: L, wx: number[], face: 1 | -1): FighterFrame => {
    const x = wx[f]
    const dxp = f > 0 ? x - wx[f - 1] : 0
    const spd = Math.abs(dxp)
    ph[who] += Math.min(0.75, spd * 0.21)
    const gate = clamp(spd / 1.5, 0, 1)
    const run = l.run * gate
    if (run > 0.01) {
      const s = Math.sin(ph[who])
      l.y += -Math.abs(s) * 4.5 * run
      l.lH = lerp(l.lH, s * 0.85, run)
      l.rH = lerp(l.rH, -s * 0.85, run)
      l.lK = lerp(l.lK, -(0.72 - 0.2 * s), run)
      l.rK = lerp(l.rK, -(0.72 + 0.2 * s), run)
      const armW = clamp((l.run - 0.5) * 2, 0, 1) * gate
      if (armW > 0.01) {
        const ninja = FIGHTERS[who].style === 'ninja'
        const cs = Math.cos(ph[who])
        const T = ninja
          ? { lean: 0.4, lS: -(0.95 + s * 0.18), lE: -0.25, rS: -(1.25 + cs * 0.18), rE: -0.3 }
          : { lean: 0.22, lS: -s * 0.85, lE: 1.45, rS: s * 0.85, rE: 1.45 }
        l.lean = lerp(l.lean, T.lean, armW)
        l.lS = lerp(l.lS, T.lS, armW)
        l.lE = lerp(l.lE, T.lE, armW)
        l.rS = lerp(l.rS, T.rS, armW)
        l.rE = lerp(l.rE, T.rE, armW)
        if (armW > 0.5) {
          l.lHand = ninja ? 'open' : 'fist'
          l.rHand = ninja ? 'open' : 'fist'
        }
      }
    }
    if (l.fl > 0.01) {
      const sw = Math.sin(f * 1.45) * 0.65 * l.fl
      l.lS += sw
      l.rS -= sw
      l.lE += Math.cos(f * 1.45) * 0.2 * l.fl
      l.rE -= Math.cos(f * 1.45) * 0.2 * l.fl
    }
    if (l.sway > 0.001) {
      const sw = Math.sin(f * 0.5)
      l.lean += sw * l.sway
      l.lS += Math.sin(f * 0.5 + 1) * l.sway * 1.2
      l.rS -= Math.sin(f * 0.5 + 1) * l.sway * 1.2
    }
    l.y += Math.sin(f * 0.22 + (who === 'ren' ? 1.1 : 0)) * 0.8 * clamp(1 - Math.abs(l.lean) * 3, 0, 1) * clamp(1 - Math.abs(l.y) / 2, 0, 1)

    const clones: FighterFrame['clones'] = []
    if (l.cl > 0.05 && spd > 1) {
      const md = Math.sign(dxp)
      clones.push({ x: x - md * 20, alpha: 0.3 * l.cl }, { x: x - md * 42, alpha: 0.18 * l.cl })
    }

    const vfx: Vfx[] = []
    for (const r of fxs) if (r.who === who && t >= r.t0 && t <= r.t1) vfx.push(r.make((t - r.t0) / (r.t1 - r.t0 || 1)))
    let say: Speech | null = null
    for (const r of says) if (r.who === who && t >= r.t0 && t <= r.t1) say = { text: r.text, color: FIGHTERS[who].color }

    return {
      x, y: l.y, facing: face, lean: l.lean * face,
      lShoulder: l.lS * face, lElbow: l.lE * face, rShoulder: l.rS * face, rElbow: l.rE * face,
      lHand: l.lHand, rHand: l.rHand,
      lHip: l.lH * face, lKnee: l.lK * face, rHip: l.rH * face, rKnee: l.rK * face,
      expression: l.expr,
      weaponAlpha: clamp01(l.wa), spearAngle: l.sa * face, spearExt: l.sx,
      afterimage: l.ai, clones, vfx, say,
    }
  }

  const frames: PairFrame[] = new Array(N)
  for (let f = 0; f < N; f++) {
    const t = f / last
    const fa = solve(A, f, t, lAs[f], wxA, dir)
    const fd = solve(D, f, t, lDs[f], wxD, -dir as 1 | -1)
    let shake = 0
    for (const s of shakes) if (t >= s.t && t < s.t + 0.06) shake = Math.max(shake, s.amp * (1 - (t - s.t) / 0.06))
    let speed = 1
    for (const s of slow) if (t >= s.t0 && t <= s.t1) speed = 0.6
    frames[f] = {
      kai: A === 'kai' ? fa : fd,
      ren: A === 'kai' ? fd : fa,
      projectiles: projectilesAt(t),
      speed,
      shake,
    }
  }

  void colA
  return {
    frames,
    outcome,
    label: `${FIGHTERS[A].name} · ${spec.label} → ${OUTCOME_LABEL[outcome]}`,
  }
}
