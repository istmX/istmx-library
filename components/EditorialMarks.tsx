const HIGHLIGHT_STYLES = [
  'bg-amber-400/20 decoration-amber-500/70 dark:bg-amber-400/15 dark:decoration-amber-400/70',
  'bg-emerald-400/18 decoration-emerald-500/65 dark:bg-emerald-400/14 dark:decoration-emerald-400/65',
  'bg-sky-400/18 decoration-sky-500/65 dark:bg-sky-400/14 dark:decoration-sky-400/65',
  'bg-rose-400/16 decoration-rose-500/60 dark:bg-rose-400/14 dark:decoration-rose-400/65',
] as const

export function HighlightedParagraph({
  text,
  phrases,
  className = 'text-foreground/90 text-sm leading-relaxed text-pretty sm:text-[15px]',
}: {
  text: string
  phrases?: string[]
  className?: string
}) {
  if (!phrases || phrases.length === 0) {
    return <p className={className}>{text}</p>
  }

  const escaped = phrases
    .filter(Boolean)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (escaped.length === 0) {
    return <p className={className}>{text}</p>
  }

  const regex = new RegExp(`(${escaped.join('|')})`, 'g')
  const parts = text.split(regex)
  let matchIndex = 0

  return (
    <p className={className}>
      {parts.map((part, i) => {
        if (phrases.includes(part)) {
          const style = HIGHLIGHT_STYLES[matchIndex % HIGHLIGHT_STYLES.length]
          matchIndex += 1
          return (
            <mark
              key={`${part}-${i}`}
              className={`${style} text-foreground relative inline rounded-sm px-1 py-0.5 font-medium underline decoration-wavy underline-offset-4`}
            >
              {part}
            </mark>
          )
        }
        return <span key={`${part}-${i}`}>{part}</span>
      })}
    </p>
  )
}

export function MarginArrow({ variant }: { variant: number }) {
  switch (variant % 4) {
    case 0:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 16"
          fill="none"
          className="text-accent/75 h-3.5 w-7 shrink-0 overflow-visible"
        >
          <path
            d="M30 11C21 10 12 7 3 4"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M8 1L2 4l4 5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 1:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 20"
          fill="none"
          className="text-accent/75 h-4 w-8 shrink-0 overflow-visible"
        >
          <path
            d="M34 11c-7-7-15-6-14 1 1 5 6 4 5-1-1-5-11-3-21 1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M8 8l-5 4 5 4"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 2:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 16"
          fill="none"
          className="text-accent/75 h-3.5 w-7 shrink-0 overflow-visible"
        >
          <path
            d="M30 5C21 2 12 4 3 10"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
          <path
            d="M7 5l-4 5 6 1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 16"
          fill="none"
          className="text-accent/75 h-3.5 w-8 shrink-0 overflow-visible"
        >
          <path
            d="M34 8q-5-4-9 0t-9 0q-5-4-12 0"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M8 4L3 8l5 4"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

function MarginUpArrow({ variant }: { variant: number }) {
  switch (variant % 3) {
    case 0:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 26"
          fill="none"
          className="text-accent/75 h-5 w-4 shrink-0 overflow-visible lg:hidden"
        >
          <path
            d="M12 24C14 16 12 9 8 3"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M4 8L8 2.5L13 7"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 1:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 22 26"
          fill="none"
          className="text-accent/75 h-5 w-4 shrink-0 overflow-visible lg:hidden"
        >
          <path
            d="M14 24c-5-4-6-10-1-12 4-1 4 4-1 3-4-1-3-7-1-12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M7 7l4-4.5L15 7.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 26"
          fill="none"
          className="text-accent/75 h-5 w-4 shrink-0 overflow-visible lg:hidden"
        >
          <path
            d="M8 24C6 16 8 9 11 3"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
          <path
            d="M6.5 7.5L11.5 2.5L15.5 8"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

export function MarginNote({
  note,
  variant,
}: {
  note: string
  variant: number
}) {
  return (
    <aside
      aria-label="Margin note"
      className="text-muted/90 mt-3 flex items-center gap-2 lg:absolute lg:top-0.5 lg:left-[calc(100%+12px)] lg:mt-0 lg:w-44 lg:flex-col lg:items-start lg:gap-1"
    >
      <MarginUpArrow variant={variant} />
      <div className="hidden lg:block">
        <MarginArrow variant={variant} />
      </div>
      <span className="font-secondary text-xs leading-snug italic">
        {note}
      </span>
    </aside>
  )
}

export function TitleScribbleUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 10"
      preserveAspectRatio="none"
      fill="none"
      className="text-accent/65 pointer-events-none absolute -bottom-1.5 left-0 h-2 w-full overflow-visible"
    >
      <path
        d="M1 6.5 Q 18 2, 35 6 T 70 5.5 T 105 6 T 139 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
