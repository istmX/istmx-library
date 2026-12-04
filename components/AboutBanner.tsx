import Image from 'next/image'

const RAMPUR_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Rampur+Bushahr,+Himachal+Pradesh'

export default function AboutBanner() {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] justify-center gap-12 px-5 pt-6 sm:px-8 sm:pt-8">
      <div className="hidden w-40 shrink-0 lg:block" aria-hidden="true" />
      <div className="w-full min-w-0 max-w-[65ch]">
        <a
        href={RAMPUR_MAPS_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="View Rampur, Himachal Pradesh on Google Maps"
        className="border-border bg-surface/30 focus-visible:outline-accent relative block h-[220px] w-full overflow-hidden rounded-2xl border focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-[340px]"
      >
        <Image
          src="/rampur.webp"
          alt="Rampur, Himachal Pradesh, with mountains behind the town"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 700px"
          className="object-cover object-[38%_58%]"
        />

        {/* Bottom fade into page background */}
        <div
          aria-hidden="true"
          className="from-background via-background/30 pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t to-transparent"
        />

        {/* Small handwritten label near the town */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-5 flex items-center gap-1.5 text-neutral-800/85 sm:bottom-4 sm:left-6 dark:text-neutral-200/85"
        >
          <span className="font-[family-name:var(--font-handwriting)] text-[14px] leading-none">
            Rampur, home.
          </span>
          <svg
            viewBox="0 0 28 18"
            fill="none"
            className="h-3.5 w-6 shrink-0 overflow-visible opacity-75"
          >
            <path
              d="M2 13C10 12 18 8 25 3"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path
              d="M20 2l5 1-1 5"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </a>
      </div>
    </div>
  )
}
