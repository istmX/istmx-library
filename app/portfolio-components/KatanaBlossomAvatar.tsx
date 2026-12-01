"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode, SVGProps } from "react";

/* ────────────────────────────────────────────────────────────────────────────
   Types
──────────────────────────────────────────────────────────────────────────── */

export const KATANA_TYPES = ["katana", "wakizashi", "tanto", "nodachi", "ninjato"] as const;
export type KatanaType = (typeof KATANA_TYPES)[number];

export const FLOWER_VARIANTS = [
  "sakura",
  "plum",
  "camellia",
  "lotus",
  "wisteria",
  "maple",
  "bamboo",
  "spiderLily",
] as const;
export type FlowerVariant = (typeof FLOWER_VARIANTS)[number];

export type TriggerMode = "click" | "hover" | "both" | "none";

export interface KatanaConfig {
  /** Blade + handle proportions. Shorter blades only reach the flowers near the hilt. */
  type?: KatanaType;
  bladeColor?: string;
  /** Aura colour around the blade. */
  glowColor?: string;
  /** 0 – 1 */
  glow?: number;
  /** Colour of the handle (tsuka). */
  handleColor?: string;
  /** Colour of the criss-cross handle wrap (tsuka-ito). */
  wrapColor?: string;
  /** Colour of the guard (tsuba), collar and pommel. */
  guardColor?: string;
  /** Multiplies blade length. */
  lengthScale?: number;
}

export interface FlowerConfig {
  variant?: FlowerVariant;
  /** Any of these override the variant's default palette. */
  color?: string;
  accent?: string;
  center?: string;
  leafColor?: string;
  branchColor?: string;
  /** Multiplies every blossom's size. */
  scale?: number;
  showBranch?: boolean;
  /** Little petals that burst out of each cut blossom. */
  petalBurst?: boolean;
}

export interface KatanaBlossomAvatarProps {
  src?: string;
  alt?: string;
  /** Width in px (height follows the 375 : 357 aspect of the artwork). */
  size?: number | string;
  katana?: KatanaConfig | false;
  flowers?: FlowerConfig;
  /** ms between automatic swings. 0 disables. */
  autoSliceEvery?: number;
  trigger?: TriggerMode;
  /** 1 = normal, 2 = twice as fast. */
  swingSpeed?: number;
  /** Resting angle of the blade in degrees from vertical (clockwise +). */
  restAngle?: number;
  /** Where the swing ends, in degrees from vertical. */
  strikeAngle?: number;
  onSlice?: () => void;
  className?: string;
}

/* ────────────────────────────────────────────────────────────────────────────
   Geometry — everything is drawn in the 375 × 357 space of the artwork
──────────────────────────────────────────────────────────────────────────── */

const W = 375;
const H = 357;
/** The hand position the blade rotates around. */
const PIVOT = { x: 68.6, y: 328.3 };
/** Distance from the pivot to the base of the blade (tsuba). */
const TSUBA_OFFSET = 40;
const DEFAULT_REST = 16.6;
const DEFAULT_STRIKE = 114;
const DUR = 1250; // base ms of a blossom's split-and-rejoin

interface Preset {
  length: number;
  width: number;
  curve: number;
  handle: number;
  guard: "round" | "square";
}

const PRESETS: Record<KatanaType, Preset> = {
  katana: { length: 297, width: 7.5, curve: 5, handle: 70, guard: "round" },
  wakizashi: { length: 205, width: 7, curve: 4, handle: 58, guard: "round" },
  tanto: { length: 112, width: 6.5, curve: 2, handle: 48, guard: "round" },
  nodachi: { length: 400, width: 8.8, curve: 10, handle: 108, guard: "round" },
  ninjato: { length: 252, width: 7.5, curve: 0, handle: 64, guard: "square" },
};

type Kind = "bloom" | "bud" | "leaf";
interface Item {
  id: string;
  x: number;
  y: number;
  r: number;
  rot: number;
  kind: Kind;
}

/** Blossom positions along the branch. Nudge these to line up with your own artwork. */
export const BLOSSOM_LAYOUT: Item[] = [
  { id: "a", x: 326, y: 132, r: 20, rot: 12, kind: "bloom" },
  { id: "b", x: 354, y: 170, r: 14, rot: -20, kind: "bloom" },
  { id: "c", x: 350, y: 206, r: 17, rot: 30, kind: "bloom" },
  { id: "d", x: 322, y: 236, r: 15, rot: -8, kind: "bloom" },
  { id: "e", x: 290, y: 262, r: 20, rot: 18, kind: "bloom" },
  { id: "f", x: 256, y: 290, r: 17, rot: -30, kind: "bloom" },
  { id: "g", x: 228, y: 318, r: 21, rot: 6, kind: "bloom" },
  { id: "h", x: 186, y: 332, r: 23, rot: 24, kind: "bloom" },
  { id: "i", x: 146, y: 326, r: 20, rot: -14, kind: "bloom" },
  { id: "j", x: 108, y: 340, r: 15, rot: 40, kind: "bloom" },
  { id: "k", x: 342, y: 112, r: 8, rot: 20, kind: "bud" },
  { id: "l", x: 366, y: 146, r: 7, rot: -40, kind: "bud" },
  { id: "m", x: 268, y: 312, r: 8, rot: 10, kind: "bud" },
  { id: "n", x: 338, y: 186, r: 11, rot: 80, kind: "leaf" },
  { id: "o", x: 306, y: 252, r: 11, rot: 215, kind: "leaf" },
  { id: "p", x: 212, y: 304, r: 11, rot: 250, kind: "leaf" },
];

const BRANCH_MAIN =
  "M318 122 C376 136 380 206 340 226 C308 242 292 258 262 286 C240 306 214 322 170 330 C150 334 125 340 100 338";
const BRANCH_TWIGS = [
  "M357 160 C350 168 348 176 350 190",
  "M262 286 C262 296 256 306 252 330",
  "M190 335 C200 328 212 326 232 320",
  "M318 122 C326 114 334 110 342 108",
];

const SHOW: Record<FlowerVariant, { bud: boolean; leaf: boolean }> = {
  sakura: { bud: true, leaf: false },
  plum: { bud: true, leaf: false },
  camellia: { bud: true, leaf: true },
  lotus: { bud: true, leaf: true },
  wisteria: { bud: false, leaf: true },
  maple: { bud: false, leaf: false },
  bamboo: { bud: false, leaf: true },
  spiderLily: { bud: true, leaf: true },
};

interface Palette {
  color: string;
  accent: string;
  center: string;
  leaf: string;
  branch: string;
}

const PALETTES: Record<FlowerVariant, Palette> = {
  sakura: { color: "#f9b9cd", accent: "#e0668f", center: "#fff4f8", leaf: "#6aa36b", branch: "#2a1226" },
  plum: { color: "#ef5f8b", accent: "#b8174f", center: "#ffd54a", leaf: "#5f8f4f", branch: "#2b1a12" },
  camellia: { color: "#e63950", accent: "#9d0b2c", center: "#ffd166", leaf: "#2f7d4f", branch: "#2a1a14" },
  lotus: { color: "#ffd6ea", accent: "#e0409a", center: "#ffe066", leaf: "#3b9b6b", branch: "#2a6b4a" },
  wisteria: { color: "#b794f6", accent: "#7c3aed", center: "#e9d8fd", leaf: "#5aa469", branch: "#4a2f1a" },
  maple: { color: "#f08a3c", accent: "#b3260f", center: "#ffd08a", leaf: "#d97706", branch: "#3b2316" },
  bamboo: { color: "#8fdc72", accent: "#2f8f3a", center: "#d6f5b8", leaf: "#4caf50", branch: "#3f7d3a" },
  spiderLily: { color: "#e11d48", accent: "#9f1239", center: "#fecdd3", leaf: "#4d7c0f", branch: "#14532d" },
};

/* ────────────────────────────────────────────────────────────────────────────
   Swing timeline (base milliseconds, divided by swingSpeed at runtime)
──────────────────────────────────────────────────────────────────────────── */

const T = { wind: 240, hold: 300, slash: 720, follow: 880, total: 1660 };
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function angleAt(t: number, rest: number, strike: number): number {
  const wind = rest - 16;
  const over = strike + 4;
  if (t < T.wind) return rest + (wind - rest) * easeOutCubic(t / T.wind);
  if (t < T.hold) return wind;
  if (t < T.slash) return wind + (strike - wind) * easeOutCubic((t - T.hold) / (T.slash - T.hold));
  if (t < T.follow) return strike + (over - strike) * easeOutCubic((t - T.slash) / (T.follow - T.slash));
  if (t < T.total) return over + (rest - over) * easeInOutCubic((t - T.follow) / (T.total - T.follow));
  return rest;
}

/** The moment (base ms) the blade crosses a given angle during the forward slash. */
function hitTime(theta: number, rest: number, strike: number): number {
  if (theta <= rest - 16) return T.hold;
  let lo = T.hold;
  let hi = T.slash;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (angleAt(mid, rest, strike) < theta) lo = mid;
    else hi = mid;
  }
  return hi;
}

/* ────────────────────────────────────────────────────────────────────────────
   Small helpers
──────────────────────────────────────────────────────────────────────────── */

const rad = (d: number) => (d * Math.PI) / 180;

function parseHex(h: string): [number, number, number] | null {
  const m = h.trim().replace("#", "");
  const f = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  if (!/^[0-9a-f]{6}$/i.test(f)) return null;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)) as [number, number, number];
}

/** Mix colour a toward colour b by t (0–1). Non-hex colours are returned unchanged. */
function mix(a: string, b: string, t: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  if (!pa || !pb) return a;
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function defined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}

const roundPetal = (len: number, wid: number) =>
  `M0 0 C${-wid * 0.75} ${-len * 0.2} ${-wid * 0.7} ${-len} 0 ${-len} C${wid * 0.7} ${-len} ${wid * 0.75} ${-len * 0.2} 0 0Z`;

const pointPetal = (len: number, wid: number) =>
  `M0 0 C${-wid} ${-len * 0.35} ${-wid * 0.55} ${-len * 0.8} 0 ${-len} C${wid * 0.55} ${-len * 0.8} ${wid} ${-len * 0.35} 0 0Z`;

const SAKURA_PETAL = "M0 0 C-9.5 -4 -10.5 -16.5 -4.6 -19.6 L0 -15.8 L4.6 -19.6 C10.5 -16.5 9.5 -4 0 0Z";
const BURST_PETAL = "M0 0 C-2.4 -1.5 -2.4 -5.4 0 -6.4 C2.4 -5.4 2.4 -1.5 0 0Z";
const MAPLE =
  "M0 -20 L4 -11 L11 -14 L9 -4 L19 -6 L12 3 L16 7 L5 9 L5 14 L0 11 L-5 14 L-5 9 L-16 7 L-12 3 L-19 -6 L-9 -4 L-11 -14 L-4 -11 Z";

type PathProps = SVGProps<SVGPathElement>;
const ring = (n: number, off: number, d: string, props: PathProps) =>
  Array.from({ length: n }, (_, i) => (
    <path key={`${off}-${i}`} d={d} transform={`rotate(${off + (360 / n) * i})`} {...props} />
  ));

/* ────────────────────────────────────────────────────────────────────────────
   Blossoms — each is drawn around (0,0) inside a radius of ~20 units
──────────────────────────────────────────────────────────────────────────── */

function Bloom({ variant, p, uid }: { variant: FlowerVariant; p: Palette; uid: string }) {
  const pg = `url(#${uid}-pg)`;
  const tg = `url(#${uid}-tg)`;

  switch (variant) {
    case "sakura":
      return (
        <g>
          {ring(5, 0, SAKURA_PETAL, { fill: pg, stroke: p.accent, strokeWidth: 0.5, strokeOpacity: 0.4 })}
          {ring(5, 0, "M0 -3 L0 -13", {
            fill: "none",
            stroke: p.accent,
            strokeWidth: 0.7,
            strokeOpacity: 0.55,
            strokeLinecap: "round",
          })}
          <circle r="3.4" fill={p.center} />
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 36})`}>
              <line y1="-3" y2="-9" stroke={p.accent} strokeWidth="0.6" />
              <circle cy="-9.4" r="0.95" fill={p.accent} />
            </g>
          ))}
        </g>
      );

    case "plum":
      return (
        <g>
          {ring(5, 0, roundPetal(17, 15), { fill: pg, stroke: p.accent, strokeWidth: 0.5, strokeOpacity: 0.45 })}
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 30 + 8})`}>
              <line y1="-2" y2={-8 - (i % 2) * 2} stroke={mix(p.accent, "#ffffff", 0.3)} strokeWidth="0.5" />
              <circle cy={-8.6 - (i % 2) * 2} r="1.25" fill={p.center} />
            </g>
          ))}
          <circle r="2.4" fill={p.center} />
        </g>
      );

    case "camellia":
      return (
        <g>
          {ring(6, 0, roundPetal(20, 19), { fill: pg, stroke: p.accent, strokeWidth: 0.6, strokeOpacity: 0.5 })}
          {ring(5, 18, roundPetal(14, 13), {
            fill: mix(p.color, p.accent, 0.35),
            stroke: p.accent,
            strokeWidth: 0.5,
            strokeOpacity: 0.5,
          })}
          {ring(5, 0, roundPetal(8.5, 8), { fill: mix(p.color, p.accent, 0.6), stroke: p.accent, strokeWidth: 0.4 })}
          {Array.from({ length: 14 }, (_, i) => (
            <circle
              key={i}
              cx={Math.cos(rad(i * 25.7)) * (2 + (i % 3) * 1.6)}
              cy={Math.sin(rad(i * 25.7)) * (2 + (i % 3) * 1.6)}
              r="1.15"
              fill={p.center}
            />
          ))}
        </g>
      );

    case "lotus":
      return (
        <g>
          {ring(8, 0, pointPetal(21, 8.5), { fill: tg, stroke: p.accent, strokeWidth: 0.45, strokeOpacity: 0.55 })}
          {ring(8, 22.5, pointPetal(17, 8), { fill: tg, stroke: p.accent, strokeWidth: 0.45, strokeOpacity: 0.55 })}
          {ring(6, 10, pointPetal(11, 6.2), { fill: tg, stroke: p.accent, strokeWidth: 0.4, strokeOpacity: 0.6 })}
          <circle r="3.8" fill={p.center} stroke={p.accent} strokeWidth="0.4" />
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} cx={Math.cos(rad(i * 51.4)) * 1.8} cy={Math.sin(rad(i * 51.4)) * 1.8} r="0.55" fill={p.accent} />
          ))}
        </g>
      );

    case "wisteria":
      return (
        <g>
          <path d="M0 -19 L0 17" stroke={p.leaf} strokeWidth="1" strokeLinecap="round" />
          {Array.from({ length: 9 }, (_, i) => {
            const s = 1 - i * 0.085;
            const x = (i % 2 ? 4.2 : -4.2) * s;
            const y = -16 + i * 3.9;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <ellipse
                  rx={4.6 * s}
                  ry={3.6 * s}
                  fill={i % 3 === 0 ? mix(p.color, "#ffffff", 0.4) : p.color}
                  stroke={p.accent}
                  strokeWidth="0.4"
                  strokeOpacity="0.6"
                />
                <ellipse cx={(i % 2 ? -1 : 1) * 2 * s} cy="-1" rx={2.4 * s} ry={1.8 * s} fill={p.center} opacity="0.8" />
              </g>
            );
          })}
          <ellipse cy="19" rx="1.6" ry="2.2" fill={p.color} />
        </g>
      );

    case "maple":
      return (
        <g>
          <path d="M0 11 L0 22" stroke={p.accent} strokeWidth="1.3" strokeLinecap="round" />
          <path d={MAPLE} fill={tg} stroke={p.accent} strokeWidth="0.6" strokeLinejoin="round" />
          {["M0 11 L0 -16", "M0 10 L-14 -4", "M0 10 L14 -4", "M0 11 L-9 -10", "M0 11 L9 -10"].map((d) => (
            <path key={d} d={d} stroke={p.accent} strokeWidth="0.5" strokeOpacity="0.6" fill="none" />
          ))}
        </g>
      );

    case "bamboo":
      return (
        <g>
          {[-62, -32, 0, 32, 62].map((a, i) => {
            const len = [16, 21, 24, 21, 16][i];
            return (
              <g key={a} transform={`rotate(${a})`}>
                <path d={pointPetal(len, 3.6)} fill={pg} stroke={p.accent} strokeWidth="0.4" strokeOpacity="0.6" />
                <path d={`M0 -1 L0 ${-len + 3}`} stroke="#ffffff" strokeOpacity="0.4" strokeWidth="0.5" />
              </g>
            );
          })}
          <circle r="1.8" fill={p.accent} />
        </g>
      );

    case "spiderLily":
      return (
        <g>
          {ring(6, 0, "M0 0 C3 -9 9 -18 19 -16 C12 -14 6 -8 0 0Z", {
            fill: p.color,
            stroke: p.accent,
            strokeWidth: 0.45,
            strokeOpacity: 0.7,
          })}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 60 + 22})`}>
              <path d="M0 0 C2 -12 8 -22 18 -22" fill="none" stroke={p.accent} strokeWidth="0.7" strokeLinecap="round" />
              <circle cx="18" cy="-22" r="1.4" fill={p.accent} />
            </g>
          ))}
          <circle r="2.2" fill={p.center} />
        </g>
      );
  }
}

function Bud({ p, uid }: { p: Palette; uid: string }) {
  return (
    <g>
      <path d="M0 0 C-6 -3 -6 -14 0 -18 C6 -14 6 -3 0 0Z" fill={`url(#${uid}-pg)`} stroke={p.accent} strokeWidth="0.5" strokeOpacity="0.5" />
      <path d="M-3.4 1 Q0 -5 3.4 1 Z" fill={p.leaf} />
    </g>
  );
}

function Leaf({ p }: { p: Palette }) {
  return (
    <g>
      <path d={pointPetal(22, 8)} fill={p.leaf} stroke={mix(p.leaf, "#000000", 0.35)} strokeWidth="0.6" />
      <path d="M0 -1 L0 -19" stroke={mix(p.leaf, "#ffffff", 0.45)} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Sword
──────────────────────────────────────────────────────────────────────────── */

interface ResolvedKatana {
  type: KatanaType;
  bladeColor: string;
  glowColor: string;
  glow: number;
  handleColor: string;
  wrapColor: string;
  guardColor: string;
  lengthScale: number;
}

const KATANA_DEFAULTS: ResolvedKatana = {
  type: "katana",
  bladeColor: "#cdb4ff",
  glowColor: "#a855f7",
  glow: 0.8,
  handleColor: "#4c1d95",
  wrapColor: "#f472b6",
  guardColor: "#f9739f",
  lengthScale: 1,
};

function Sword({ uid, k }: { uid: string; k: ResolvedKatana }) {
  const P = PRESETS[k.type];
  const L = P.length * k.lengthScale;
  const w = P.width;
  const c = P.curve;
  const hw = 10;
  const hLen = P.handle - 5;

  const body = `M${-w / 2} 0 Q${-w / 2 + c * 0.35} ${-L * 0.5} ${c - w / 2} ${-(L - w * 1.6)} L${c + w / 2} ${-L} Q${w / 2 + c * 0.35} ${-L * 0.5} ${w / 2} 0 Z`;
  const ridge = `M0 0 Q${c * 0.35} ${-L * 0.5} ${c} ${-(L - w * 1.4)}`;
  const glow = Math.min(1, Math.max(0, k.glow));
  const dark = mix(k.guardColor, "#000000", 0.5);

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-blade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mix(k.bladeColor, "#ffffff", 0.85)} />
          <stop offset="0.45" stopColor={mix(k.bladeColor, "#ffffff", 0.35)} />
          <stop offset="1" stopColor={mix(k.bladeColor, "#000000", 0.18)} />
        </linearGradient>
        <filter id={`${uid}-glow`} filterUnits="userSpaceOnUse" x="-90" y="-760" width="180" height="960">
          <feGaussianBlur in="SourceGraphic" stdDeviation={2.5 + 2 * glow} result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={7 + 7 * glow} result="b2" />
          <feMerge>
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
          </feMerge>
        </filter>
        <clipPath id={`${uid}-handle`}>
          <rect x={-hw / 2} y="5" width={hw} height={hLen} rx="2.4" />
        </clipPath>
      </defs>

      <g transform={`translate(0 ${-TSUBA_OFFSET})`}>
        {glow > 0 && (
          <path
            d={body}
            fill={k.glowColor}
            stroke={k.glowColor}
            strokeWidth="3"
            strokeLinejoin="round"
            filter={`url(#${uid}-glow)`}
            opacity={Math.min(1, 0.55 + 0.45 * glow)}
          />
        )}
        <path d={body} fill={`url(#${uid}-blade)`} stroke={mix(k.bladeColor, "#ffffff", 0.6)} strokeWidth="0.6" strokeLinejoin="round" />
        <path d={ridge} fill="none" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.1" strokeLinecap="round" />

        {/* handle */}
        <rect x={-hw / 2} y="5" width={hw} height={hLen} rx="2.4" fill={k.handleColor} />
        <g clipPath={`url(#${uid}-handle)`} fill="none" stroke={k.wrapColor} strokeWidth="1.5" strokeLinecap="round">
          {Array.from({ length: Math.ceil(hLen / 8) }, (_, i) => {
            const y = 5 + i * 8;
            return (
              <path
                key={i}
                d={`M${-hw / 2} ${y} L0 ${y + 8} L${hw / 2} ${y} M${-hw / 2} ${y + 8} L0 ${y} L${hw / 2} ${y + 8}`}
              />
            );
          })}
        </g>
        <rect x={-hw / 2 - 1} y={P.handle - 4} width={hw + 2} height="5" rx="2" fill={k.guardColor} stroke={dark} strokeWidth="0.8" />

        {/* collar + guard */}
        <rect x={-w / 2 - 1.2} y="-1" width={w + 2.4} height="6" rx="1" fill={mix(k.guardColor, "#ffffff", 0.35)} stroke={dark} strokeWidth="0.7" />
        {P.guard === "round" ? (
          <>
            <ellipse cy="1" rx="15" ry="5.6" fill={k.guardColor} stroke={dark} strokeWidth="1" />
            <ellipse cy="0.4" rx="10" ry="3" fill={mix(k.guardColor, "#ffffff", 0.45)} opacity="0.6" />
          </>
        ) : (
          <>
            <rect x="-13" y="-4" width="26" height="10" rx="1.5" fill={k.guardColor} stroke={dark} strokeWidth="1" />
            <rect x="-9" y="-2" width="18" height="6" rx="1" fill={mix(k.guardColor, "#ffffff", 0.4)} opacity="0.55" />
          </>
        )}
      </g>
    </g>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   A blossom that can be cut in two and rejoin
──────────────────────────────────────────────────────────────────────────── */

interface PlanItem extends Item {
  theta: number;
  cut: boolean;
  delay: number;
}

function Slicable({
  it,
  uid,
  live,
  swingId,
  dur,
  p,
  glow,
  burst,
  children,
}: {
  it: PlanItem;
  uid: string;
  live: boolean;
  swingId: number;
  dur: number;
  p: Palette;
  glow: string;
  burst: boolean;
  children: ReactNode;
}) {
  const key = `${uid}-${it.id}`;
  const R = it.r * 1.7 + 10;
  const phi = it.theta - 90;
  const th = rad(it.theta);
  const cx = Math.cos(th);
  const sy = Math.sin(th);
  const d = 4 + it.r * 0.42;
  const spin = 12 + (it.id.charCodeAt(0) % 4) * 4;
  const on = live && it.cut;

  const vars = (dx: number, dy: number, r: number, extra?: Record<string, string>) =>
    ({
      "--dx": `${dx.toFixed(2)}px`,
      "--dy": `${dy.toFixed(2)}px`,
      "--rot": `${r}deg`,
      "--kb-dur": `${dur}ms`,
      "--kb-delay": `${it.delay.toFixed(0)}ms`,
      ...extra,
    }) as CSSProperties;

  return (
    <g transform={`translate(${it.x} ${it.y})`}>
      <g key={`w${swingId}`} className={on ? "kb-whole" : undefined} style={on ? vars(0, 0, 0) : undefined}>
        {children}
      </g>

      {on && (
        <g key={`s${swingId}`}>
          <defs>
            <clipPath id={`${key}-a`}>
              <rect x={-R} y={-R} width={R * 2} height={R} transform={`rotate(${phi})`} />
            </clipPath>
            <clipPath id={`${key}-b`}>
              <rect x={-R} y="0" width={R * 2} height={R} transform={`rotate(${phi})`} />
            </clipPath>
          </defs>

          <g className="kb-half" style={vars(-cx * d, -sy * d, -spin)}>
            <g clipPath={`url(#${key}-a)`}>{children}</g>
          </g>
          <g className="kb-half" style={vars(cx * d, sy * d, spin)}>
            <g clipPath={`url(#${key}-b)`}>{children}</g>
          </g>

          <g style={vars(0, 0, 0)}>
            <g transform={`rotate(${phi})`}>
              <line className="kb-flash" x1={-R} x2={R} y1="0" y2="0" stroke={glow} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
              <line className="kb-flash" x1={-R} x2={R} y1="0" y2="0" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>

          {burst &&
            it.kind === "bloom" &&
            [-68, -34, 0, 34, 68].map((a, i) => {
              const ang = th + rad(a);
              const dd = it.r * 1.1 + 14 + (i % 2) * 10;
              return (
                <path
                  key={i}
                  className="kb-petal"
                  d={BURST_PETAL}
                  fill={p.color}
                  stroke={p.accent}
                  strokeWidth="0.4"
                  style={vars(0, 0, 0, {
                    "--px": `${(Math.cos(ang) * dd).toFixed(1)}px`,
                    "--py": `${(Math.sin(ang) * dd + 10).toFixed(1)}px`,
                    "--pr": `${200 + i * 55}deg`,
                  })}
                />
              );
            })}
        </g>
      )}
    </g>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Component
──────────────────────────────────────────────────────────────────────────── */

const CSS = `
.kb-half{transform-origin:0 0;animation:kb-split var(--kb-dur) both;animation-delay:var(--kb-delay)}
.kb-whole{animation:kb-hide var(--kb-dur) linear forwards;animation-delay:var(--kb-delay)}
.kb-flash{transform-origin:0 0;animation:kb-flash calc(var(--kb-dur) * .3) ease-out both;animation-delay:var(--kb-delay)}
.kb-petal{transform-origin:0 0;animation:kb-petal calc(var(--kb-dur) * .9) cubic-bezier(.2,.7,.3,1) both;animation-delay:var(--kb-delay)}
@keyframes kb-hide{0%,99.9%{visibility:hidden}100%{visibility:visible}}
@keyframes kb-split{
  0%{visibility:hidden;transform:translate(0px,0px) rotate(0deg);animation-timing-function:cubic-bezier(.12,.9,.2,1)}
  .01%{visibility:visible}
  18%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));animation-timing-function:ease-in-out}
  60%{transform:translate(calc(var(--dx) * 1.2),calc(var(--dy) * 1.2 + 4px)) rotate(calc(var(--rot) * 1.25));animation-timing-function:cubic-bezier(.5,0,.25,1)}
  100%{visibility:visible;transform:translate(0px,0px) rotate(0deg)}
}
@keyframes kb-flash{0%{opacity:0;transform:scaleX(.1)}25%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1.15)}}
@keyframes kb-petal{
  0%{opacity:0;transform:translate(0px,0px) rotate(0deg) scale(.5)}
  12%{opacity:1}
  100%{opacity:0;transform:translate(var(--px),var(--py)) rotate(var(--pr)) scale(1)}
}
@keyframes kb-trail{0%{stroke-dashoffset:34;opacity:1}78%{opacity:1}100%{stroke-dashoffset:-66;opacity:0}}
@media (prefers-reduced-motion:reduce){.kb-petal{display:none}}
`;

export default function KatanaBlossomAvatar({
  src = "https://ui.istmx.xyz/assets/devs/aryan.jpg",
  alt = "Avatar",
  size = 320,
  katana,
  flowers,
  autoSliceEvery = 4500,
  trigger = "click",
  swingSpeed = 1,
  restAngle = DEFAULT_REST,
  strikeAngle = DEFAULT_STRIKE,
  onSlice,
  className = "",
}: KatanaBlossomAvatarProps) {
  const uid = useId().replace(/:/g, "");
  const hasKatana = katana !== false;
  const kat: ResolvedKatana = { ...KATANA_DEFAULTS, ...(katana ? defined(katana) : {}) };
  const variant = flowers?.variant ?? "sakura";
  const palette: Palette = {
    ...PALETTES[variant],
    ...defined({
      color: flowers?.color,
      accent: flowers?.accent,
      center: flowers?.center,
      leaf: flowers?.leafColor,
      branch: flowers?.branchColor,
    }),
  };
  const scale = flowers?.scale ?? 1;
  const showBranch = flowers?.showBranch ?? true;
  const burst = flowers?.petalBurst ?? true;
  const speed = Math.max(0.25, swingSpeed);

  const preset = PRESETS[kat.type];
  const bladeLen = preset.length * kat.lengthScale;
  const reach = TSUBA_OFFSET + bladeLen;

  /* Which blossoms the blade reaches, and the instant it crosses each one. */
  const plan: PlanItem[] = useMemo(() => {
    const vis = SHOW[variant];
    return BLOSSOM_LAYOUT.filter((i) => (i.kind === "bud" ? vis.bud : i.kind === "leaf" ? vis.leaf : true)).map((i) => {
      const item = { ...i, r: i.r * scale };
      const dx = item.x - PIVOT.x;
      const dy = item.y - PIVOT.y;
      const dist = Math.hypot(dx, dy);
      const theta = (Math.atan2(dx, -dy) * 180) / Math.PI;
      const angularHalf = ((item.r * 0.6) / dist) * (180 / Math.PI);
      const cut = hasKatana && dist - item.r * 0.4 <= reach && theta - angularHalf <= strikeAngle;
      const t = cut ? hitTime(Math.min(theta, strikeAngle - 0.5), restAngle, strikeAngle) : 0;
      return { ...item, theta, cut, delay: t / speed };
    });
  }, [variant, scale, hasKatana, reach, strikeAngle, restAngle, speed]);

  const dur = DUR / speed;
  const totalMs = useMemo(() => {
    const lastHit = plan.reduce((m, i) => (i.cut ? Math.max(m, i.delay) : m), 0);
    return Math.max(T.total / speed, lastHit + dur) + 80;
  }, [plan, speed, dur]);

  /* Animation driver */
  const swordRef = useRef<SVGGElement>(null);
  const rafRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const busyRef = useRef(false);
  const [active, setActive] = useState(false);
  const [swingId, setSwingId] = useState(0);

  const place = useCallback((a: number) => {
    swordRef.current?.setAttribute("transform", `translate(${PIVOT.x} ${PIVOT.y}) rotate(${a})`);
  }, []);

  const slice = useCallback(() => {
    if (!hasKatana || busyRef.current) return;
    busyRef.current = true;
    setSwingId((n) => n + 1);
    setActive(true);
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) * speed;
      place(angleAt(t, restAngle, strikeAngle));
      if (t < T.total) rafRef.current = requestAnimationFrame(tick);
      else {
        place(restAngle);
        busyRef.current = false;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    timerRef.current = setTimeout(() => setActive(false), totalMs);
    onSlice?.();
  }, [hasKatana, speed, restAngle, strikeAngle, place, totalMs, onSlice]);

  const sliceRef = useRef(slice);
  sliceRef.current = slice;

  useEffect(() => {
    if (!busyRef.current) place(restAngle);
  }, [restAngle, place]);

  useEffect(() => {
    if (!autoSliceEvery || autoSliceEvery <= 0) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden) sliceRef.current();
    }, autoSliceEvery);
    return () => clearInterval(id);
  }, [autoSliceEvery]);

  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(timerRef.current);
    },
    [],
  );

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (trigger === "none") return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      slice();
    }
  };

  /* Slash trail: an arc along the blade tip from the wind-up to the strike. */
  const trail = useMemo(() => {
    const R = reach - 6;
    const a1 = restAngle - 16;
    const pt = (a: number) => [PIVOT.x + R * Math.sin(rad(a)), PIVOT.y - R * Math.cos(rad(a))];
    const [x1, y1] = pt(a1);
    const [x2, y2] = pt(strikeAngle);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 ${strikeAngle - a1 > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }, [reach, restAngle, strikeAngle]);

  const trailStyle = (extra: CSSProperties): CSSProperties => ({
    strokeDasharray: "34 300",
    animation: `kb-trail ${(T.slash - T.hold) / speed}ms cubic-bezier(.215,.61,.355,1) both`,
    animationDelay: `${T.hold / speed}ms`,
    ...extra,
  });

  const canClick = trigger === "click" || trigger === "both";
  const canHover = trigger === "hover" || trigger === "both";

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Slice the blossoms"
      onClick={canClick ? slice : undefined}
      onPointerEnter={canHover ? slice : undefined}
      onKeyDown={onKey}
      style={{ width: size, aspectRatio: `${W} / ${H}` }}
      className={`relative isolate cursor-pointer select-none overflow-hidden rounded-[22px] bg-neutral-200 outline-none ring-1 ring-black/10 transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-fuchsia-400 active:scale-[0.985] ${className}`}
    >
      <style>{CSS}</style>

      <img src={src} alt={alt} draggable={false} className="absolute inset-0 h-full w-full object-cover" />

      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-pg`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-20">
            <stop offset="0" stopColor={palette.accent} />
            <stop offset="0.5" stopColor={palette.color} />
            <stop offset="1" stopColor={mix(palette.color, "#ffffff", 0.55)} />
          </linearGradient>
          <linearGradient id={`${uid}-tg`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-20">
            <stop offset="0" stopColor={mix(palette.center, "#ffffff", 0.4)} />
            <stop offset="0.5" stopColor={palette.color} />
            <stop offset="1" stopColor={palette.accent} />
          </linearGradient>
        </defs>

        {/* sword */}
        {hasKatana && (
          <g ref={swordRef} transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${restAngle})`}>
            <Sword uid={uid} k={kat} />
          </g>
        )}

        {/* branch */}
        {showBranch && (
          <g fill="none" stroke={palette.branch} strokeLinecap="round" strokeLinejoin="round">
            <path d={BRANCH_MAIN} strokeWidth="3.2" />
            {BRANCH_TWIGS.map((d) => (
              <path key={d} d={d} strokeWidth="1.8" />
            ))}
            {variant === "bamboo" && (
              <path d={BRANCH_MAIN} stroke={palette.accent} strokeWidth="6" strokeDasharray="1.5 16" />
            )}
          </g>
        )}

        {/* blossoms, buds and leaves */}
        {plan.map((it) => (
          <Slicable
            key={it.id}
            it={it}
            uid={uid}
            live={active}
            swingId={swingId}
            dur={dur}
            p={palette}
            glow={kat.glowColor}
            burst={burst}
          >
            <g transform={`rotate(${it.rot}) scale(${it.r / (it.kind === "bloom" ? 20 : it.kind === "bud" ? 10 : 12)})`}>
              {it.kind === "bloom" ? (
                <Bloom variant={variant} p={palette} uid={uid} />
              ) : it.kind === "bud" ? (
                <Bud p={palette} uid={uid} />
              ) : (
                <Leaf p={palette} />
              )}
            </g>
          </Slicable>
        ))}

        {/* slash trail */}
        {hasKatana && active && (
          <g key={`t${swingId}`} fill="none" strokeLinecap="round">
            <path d={trail} pathLength={100} stroke={kat.glowColor} strokeWidth="11" style={trailStyle({ opacity: 0.35 })} />
            <path d={trail} pathLength={100} stroke="#ffffff" strokeWidth="2.4" style={trailStyle({})} />
          </g>
        )}
      </svg>
    </div>
  );
}