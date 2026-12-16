export default function RedesignQuote() {
  return (
    <section
      aria-label="Personal quote"
      className="border-border/50 border-t py-10 sm:py-12"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <p className="text-muted text-sm font-normal">Quote</p>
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
