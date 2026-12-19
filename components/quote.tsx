import { IconHeartFilled } from '@tabler/icons-react'

export default function RedesignQuote() {
  return (
    <section
      aria-label="Note for a beloved"
      className="border-border/50 border-t py-10 sm:py-12"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div className="flex items-start sm:pt-1">
          <span className="inline-flex items-center gap-1.5 select-none">
            <span className="font-[family-name:var(--font-handwriting)] text-foreground/85 -rotate-2 text-lg leading-none sm:text-xl">
              Dear Beloved
            </span>
            <IconHeartFilled
              aria-hidden="true"
              size={15}
              className="shrink-0 text-[#8b1a1a] dark:text-[#a82020]"
            />
          </span>
        </div>

        <div className="relative">
          <span
            aria-hidden="true"
            className="font-serif text-foreground/[0.04] pointer-events-none absolute -top-5 right-0 text-8xl leading-none select-none"
          >
            &ldquo;
          </span>
          <blockquote className="font-serif text-xl leading-[1.4] tracking-tight italic sm:text-2xl">
            <span className="text-foreground/65 block">
              when death takes my hand
            </span>
            <span className="text-foreground/65 block">
              i will hold you with the other
            </span>
            <span className="text-foreground block">
              and promise to find you
            </span>
            <span className="text-foreground/65 block">
              in every lifetime
            </span>
          </blockquote>
        </div>
      </div>
    </section>
  )
}
