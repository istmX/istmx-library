import BloomText from '@/components/ui/bloom-text'
import MarginScribbles from './MarginScribbles'
import { UI_LIBRARY_URL } from './site'

function FlowerScribbleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 22 22"
      fill="none"
      className="size-4 shrink-0"
    >
      <path
        d="M11 8.5c0-2.5 2-4 3.5-2.5S14 9.5 11.5 10c2.5 0 4 2 2.5 3.5S10.5 13 10 10.5c0 2.5-2 4-3.5 2.5S7 9.5 9.5 9C7 9 5.5 7 7 5.5S10.5 6 11 8.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 11.5v7.5M11 16c2-1.5 3.5-1.5 4.5-3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function PortfolioFooter() {
  return (
    <footer
      aria-label="Footer"
      className="relative mx-auto w-full max-w-[700px] px-5 pb-20 sm:px-8 sm:pb-12"
    >
      <MarginScribbles section="footer" />
      <div className="border-border relative z-10 flex flex-col items-center justify-center border-t pt-14 pb-4 text-center">
        <BloomText
          as="p"
          text="Thanks for visiting"
          trigger="always"
          flowerCount={3}
          className="font-display text-foreground pb-2 text-2xl font-semibold tracking-tight sm:text-4xl"
        />
        <p className="text-muted font-secondary mt-2 flex flex-wrap items-center justify-center gap-1.5 text-xs italic sm:text-[13px]">
          <span>flowers for you — a small gift.</span>
          <a
            href={`${UI_LIBRARY_URL}/interactions/bloom-text`}
            target="_blank"
            rel="noreferrer"
            className="text-accent decoration-accent/40 hover:decoration-accent inline-flex items-center gap-1 font-medium underline underline-offset-4 transition-colors"
          >
            <FlowerScribbleIcon />
            <span>come pick yours</span>
          </a>
        </p>
      </div>
    </footer>
  )
}
