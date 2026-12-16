const WORK_ITEMS = [
  {
    company: 'Freelance',
    role: 'full-stack & AI engineering for clients',
    period: 'Jul 2026 – Now',
  },
  {
    company: 'CodeZen',
    role: 'full-stack developer, MERN and GSAP',
    period: 'Aug 2025 – Jul 2026',
  },
  {
    company: 'Bug2Build',
    role: 'student developer, open-source JavaScript',
    period: 'Sep – Oct 2025',
  },
] as const

export default function RedesignExperience() {
  return (
    <section
      id="experience"
      aria-labelledby="work-heading"
      className="py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <h2 id="work-heading" className="text-muted text-sm font-normal">
            Work
          </h2>
        </div>

        <ul className="space-y-3">
          {WORK_ITEMS.map((item) => (
            <li
              key={item.company}
              className="flex items-baseline justify-between gap-4"
            >
              <p className="text-muted min-w-0 text-sm leading-relaxed sm:text-[15px]">
                <span className="text-foreground font-medium">
                  {item.company}
                </span>
                , {item.role}
              </p>

              <span className="text-muted shrink-0 font-mono text-xs tabular-nums">
                {item.period}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
