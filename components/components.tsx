import {
  IconArrowRight,
  IconCards,
  IconCarouselHorizontal,
  IconChevronRight,
  IconFolder,
  IconMessageChatbot,
  IconPhotoCheck,
  IconWaveSine,
} from '@tabler/icons-react'
import {
  COMPONENT_SEARCH_ITEMS,
  TOTAL_LIBRARY_COMPONENTS,
} from '@/components/component-search-data'
import { UI_LIBRARY_URL } from '@/components/site'

const COMPONENT_ICONS = {
  'ai-chat-input': IconMessageChatbot,
  'image-disclosure': IconPhotoCheck,
  'fan-deck': IconCards,
  'coverflow-carousel': IconCarouselHorizontal,
  'file-tree': IconFolder,
  'luminous-wave-grid': IconWaveSine,
} as const

const HIGHLIGHT_SLUGS = new Set([
  'ai-chat-input',
  'image-disclosure',
  'fan-deck',
  'coverflow-carousel',
  'file-tree',
  'luminous-wave-grid',
])

const SHORT_DESCRIPTIONS: Record<string, string> = {
  'ai-chat-input': 'prompt composer & model selector',
  'image-disclosure': 'card with smooth bottom sheet',
  'fan-deck': 'overlapping fanned card stack',
  'coverflow-carousel': '3D perspective media carousel',
  'file-tree': 'collapsible directory tree',
  'luminous-wave-grid': 'interactive shader wave grid',
}

export default function RedesignComponents() {
  const highlights = COMPONENT_SEARCH_ITEMS.filter((item) =>
    HIGHLIGHT_SLUGS.has(item.slug),
  )

  return (
    <section
      id="components"
      aria-labelledby="components-heading"
      className="border-border/50 border-t py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <h2 id="components-heading" className="text-muted text-sm font-normal">
            Components{' '}
            <span className="text-muted/75 font-mono text-xs tabular-nums">
              ({TOTAL_LIBRARY_COMPONENTS})
            </span>
          </h2>
        </div>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <p className="text-muted max-w-md text-sm leading-relaxed">
              Highlights from{' '}
              <a
                href={UI_LIBRARY_URL}
                target="_blank"
                rel="noreferrer"
                className="text-accent decoration-accent/40 hover:decoration-accent focus-visible:outline-accent rounded font-mono text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                ui.istmx.xyz
              </a>{' '}
              — editable React, shader &amp; interaction components via{' '}
              <code className="text-foreground font-mono text-xs font-medium">
                @istmx/ui
              </code>
              .
            </p>

            <div className="relative flex flex-col items-end">
              <a
                href={`${UI_LIBRARY_URL}/component`}
                target="_blank"
                rel="noreferrer"
                className="text-muted hover:text-accent focus-visible:outline-accent inline-flex min-h-[28px] items-center gap-1 rounded text-xs font-medium transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span>Browse all {TOTAL_LIBRARY_COMPONENTS}</span>
                <IconArrowRight aria-hidden="true" size={14} stroke={1.65} />
              </a>

              <div
                aria-hidden="true"
                className="text-muted/85 pointer-events-none mt-1 mr-3 hidden items-start gap-1 select-none sm:flex"
              >
                <span className="font-[family-name:var(--font-handwriting)] translate-y-2 text-[14px] leading-none">
                  try istmX UI
                </span>
                <svg
                  viewBox="0 0 36 26"
                  fill="none"
                  className="text-accent/80 h-5 w-7 overflow-visible"
                >
                  <path
                    d="M2 20c9 1 17-3 18-10 1-5-5-6-7-2-2 4 4 9 11 5 4-2 7-6 9-10"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                  />
                  <path
                    d="M28 5l5-2 1 5"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2">
            {highlights.map((item) => {
              const Icon =
                COMPONENT_ICONS[item.slug as keyof typeof COMPONENT_ICONS] ??
                IconWaveSine
              const summary =
                SHORT_DESCRIPTIONS[item.slug] ?? item.category.toLowerCase()

              return (
                <li key={item.slug} className="min-w-0">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:bg-surface/55 focus-visible:outline-accent group -mx-2.5 flex min-h-[44px] items-center justify-between gap-3 rounded-lg px-2.5 py-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        aria-hidden="true"
                        size={16}
                        stroke={1.65}
                        className="text-muted group-hover:text-accent shrink-0 transition-colors duration-150"
                      />
                      <span className="min-w-0">
                        <span className="text-foreground group-hover:text-accent block truncate text-sm font-medium transition-colors duration-150 sm:text-[15px]">
                          {item.name}
                        </span>
                        <span className="text-muted block truncate text-xs">
                          {summary}
                        </span>
                      </span>
                    </span>

                    <IconChevronRight
                      aria-hidden="true"
                      size={14}
                      stroke={1.65}
                      className="text-muted/60 group-hover:text-accent shrink-0 transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
