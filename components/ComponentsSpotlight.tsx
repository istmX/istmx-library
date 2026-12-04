import Link from 'next/link'
import {
  IconAdjustmentsHorizontal,
  IconArrowRight,
  IconCards,
  IconCarouselHorizontal,
  IconCat,
  IconChevronRight,
  IconFish,
  IconFolder,
  IconGridDots,
  IconLayersIntersect,
  IconLetterT,
  IconMessageChatbot,
  IconPhoto,
  IconPhotoCheck,
  IconSparkles,
  IconStack2,
  IconTool,
  IconVideo,
  IconWaveSine,
} from '@tabler/icons-react'
import {
  COMPONENT_SEARCH_ITEMS,
  TOTAL_LIBRARY_COMPONENTS,
} from './component-search-data'
import MarginScribbles from './MarginScribbles'
import { UI_LIBRARY_URL } from './site'

export const COMPONENT_ICONS = {
  'ai-chat-input': IconMessageChatbot,
  'image-marquee': IconPhoto,
  'image-disclosure': IconPhotoCheck,
  'fan-deck': IconCards,
  'coverflow-carousel': IconCarouselHorizontal,
  'file-tree': IconFolder,
  'selection-toolbar': IconTool,
  'snap-deck': IconStack2,
  'animated-text': IconLetterT,
  'pixel-cat': IconCat,
  'video-shader': IconVideo,
  'luminous-wave-grid': IconWaveSine,
  'silk-fold-field': IconLayersIntersect,
  'pixel-dither-field': IconGridDots,
  'guided-gallery': IconSparkles,
  'morph-slider': IconAdjustmentsHorizontal,
  'aquarium-prompt': IconFish,
  'wordmark-ripple-matrix': IconLetterT,
} as const

export default function ComponentsSpotlight() {
  return (
    <section
      id="components"
      aria-labelledby="components-spotlight-title"
      className="border-border relative border-b py-10"
    >
      <MarginScribbles section="components" />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="components-spotlight-title"
            className="font-display text-foreground text-lg font-semibold tracking-tight sm:text-xl"
          >
            Components
            <span className="text-muted ml-1.5 font-mono text-xs font-normal tabular-nums">
              ({TOTAL_LIBRARY_COMPONENTS})
            </span>
          </h2>
          <p className="text-muted font-secondary mt-1 text-sm italic">
            Highlights from{' '}
            <a
              href={UI_LIBRARY_URL}
              target="_blank"
              rel="noreferrer"
              className="text-accent decoration-accent/40 hover:decoration-accent font-mono text-xs font-medium not-italic underline underline-offset-4"
            >
              ui.istmx.xyz
            </a>{' '}
            — editable React, shader &amp; interaction components via{' '}
            <code className="text-foreground font-mono text-xs font-medium not-italic">
              @istmx/ui
            </code>
            .
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Link
            href={`${UI_LIBRARY_URL}/components`}
            target="_blank"
            rel="noreferrer"
            className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Browse all {TOTAL_LIBRARY_COMPONENTS}
            <IconArrowRight aria-hidden="true" size={14} stroke={1.8} />
          </Link>
          <div className="text-muted/85 pointer-events-none flex items-center gap-1.5 pr-1">
            <span className="font-secondary text-xs italic">
              try ISTMX UI
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 46 42"
              fill="none"
              className="text-accent/75 h-8 w-9 overflow-visible"
            >
              <path
                d="M4 5c12-2 22 4 19 11-2 5-10 4-10-1 0-5 11-8 19-1 7 6 6 15 3 23"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              <path
                d="M30 33l5 5 6-5"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {COMPONENT_SEARCH_ITEMS.map((item) => {
          const Icon = COMPONENT_ICONS[item.slug]

          return (
            <li key={item.slug}>
              <Link
                href={`${UI_LIBRARY_URL}/components?item=${item.slug}`}
                target="_blank"
                rel="noreferrer"
                className="group border-border/80 bg-background hover:border-accent/45 hover:bg-surface/50 focus-visible:outline-accent flex items-center justify-between gap-2.5 rounded-lg border px-3 py-2.5 transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="bg-surface text-muted group-hover:bg-accent/10 group-hover:text-accent inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors">
                    <Icon aria-hidden="true" size={15} stroke={1.75} />
                  </span>
                  <span className="text-foreground group-hover:text-accent truncate text-xs font-medium transition-colors sm:text-[13px]">
                    {item.name}
                  </span>
                </span>
                <IconChevronRight
                  aria-hidden="true"
                  size={14}
                  stroke={1.75}
                  className="text-muted/60 group-hover:text-accent shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
