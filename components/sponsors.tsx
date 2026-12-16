'use client'

import { motion, useReducedMotion } from 'motion/react'
import {
  IconBrandGithub,
  IconBrandX,
  IconCoffee,
  IconMessageCircle,
  IconPlus,
} from '@tabler/icons-react'

const GITHUB_SPONSORS_URL = 'https://github.com/sponsors/aryynx'
const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/aryynx'
const X_URL = 'https://x.com/aryyanx0'
const CLAIM_MAILTO = 'mailto:xparyan68@gmail.com?subject=Sponsor%20Claim'

const OPEN_SLOTS = [1, 2, 3, 4] as const

const SPRING_TRANSITION = {
  type: 'spring',
  stiffness: 420,
  damping: 24,
} as const

export default function RedesignSponsors() {
  const prefersReducedMotion = useReducedMotion()

  const hoverAnimation = prefersReducedMotion
    ? undefined
    : { y: -3, scale: 1.05 }
  const tapAnimation = prefersReducedMotion ? undefined : { scale: 0.95 }

  return (
    <section
      id="sponsors"
      aria-labelledby="sponsors-heading"
      className="border-border/50 border-t py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <h2 id="sponsors-heading" className="text-muted text-sm font-normal">
            Sponsors
          </h2>
        </div>

        <div className="min-w-0 space-y-4">
          <p className="text-muted text-sm leading-relaxed">
            Help keep my open-source tools, UI components, and AI experiments
            free. Already backing?{' '}
            <a
              href={CLAIM_MAILTO}
              className="text-foreground hover:text-accent focus-visible:outline-accent rounded font-medium underline underline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Claim your spot
            </a>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {OPEN_SLOTS.map((slot) => (
              <motion.a
                key={slot}
                href={GITHUB_SPONSORS_URL}
                target="_blank"
                rel="noreferrer"
                title="Become a sponsor"
                aria-label={`Open sponsor slot ${slot} — become a sponsor on GitHub`}
                whileHover={hoverAnimation}
                whileTap={tapAnimation}
                transition={SPRING_TRANSITION}
                className="group border-border/80 bg-surface/40 text-muted hover:border-accent/50 hover:bg-surface/80 hover:text-foreground focus-visible:outline-accent inline-flex size-12 items-center justify-center rounded-2xl border border-dashed transition-colors duration-150 [-webkit-tap-highlight-color:transparent] hover:border-solid focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <IconPlus
                  aria-hidden="true"
                  size={18}
                  stroke={1.65}
                  className="transition-transform duration-150 group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                />
              </motion.a>
            ))}

            <motion.a
              href={GITHUB_SPONSORS_URL}
              target="_blank"
              rel="noreferrer"
              title="GitHub Sponsors"
              aria-label="Sponsor via GitHub Sponsors"
              whileHover={hoverAnimation}
              whileTap={tapAnimation}
              transition={SPRING_TRANSITION}
              className="group border-border/80 bg-surface/75 text-foreground hover:border-accent/45 hover:bg-surface focus-visible:outline-accent relative inline-flex size-12 items-center justify-center rounded-2xl border transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconBrandGithub aria-hidden="true" size={20} stroke={1.7} />
              <span
                aria-hidden="true"
                className="bg-foreground text-background ring-background absolute -top-1 -right-1 inline-flex size-4.5 items-center justify-center rounded-full ring-2 transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              >
                <IconPlus size={11} stroke={2.4} />
              </span>
            </motion.a>

            <motion.a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noreferrer"
              title="Buy Me a Coffee"
              aria-label="Sponsor via Buy Me a Coffee"
              whileHover={hoverAnimation}
              whileTap={tapAnimation}
              transition={SPRING_TRANSITION}
              className="group focus-visible:outline-accent relative inline-flex size-12 items-center justify-center rounded-2xl bg-[#FFDD00] text-[#1A1400] ring-1 ring-amber-950/10 transition-[filter] duration-150 [-webkit-tap-highlight-color:transparent] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconCoffee aria-hidden="true" size={20} stroke={1.75} />
              <span
                aria-hidden="true"
                className="ring-background absolute -top-1 -right-1 inline-flex size-4.5 items-center justify-center rounded-full bg-orange-500 text-white ring-2 transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              >
                <IconPlus size={11} stroke={2.4} />
              </span>
            </motion.a>

            <motion.a
              href={X_URL}
              target="_blank"
              rel="noreferrer"
              title="DM on X to sponsor"
              aria-label="Reach out on X to sponsor"
              whileHover={hoverAnimation}
              whileTap={tapAnimation}
              transition={SPRING_TRANSITION}
              className="group border-border/80 bg-surface/75 text-foreground hover:border-accent/45 hover:bg-surface focus-visible:outline-accent relative inline-flex size-12 items-center justify-center rounded-2xl border transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconBrandX aria-hidden="true" size={19} stroke={1.75} />
              <span
                aria-hidden="true"
                className="bg-foreground text-background ring-background absolute -top-1 -right-1 inline-flex size-4.5 items-center justify-center rounded-full ring-2 transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              >
                <IconMessageCircle size={10} stroke={2.2} />
              </span>
            </motion.a>
          </div>

          <p className="text-muted/80 text-xs leading-relaxed">
            No sponsors yet — open slots will showcase your name and link here
            for as long as your sponsorship is active.
          </p>
        </div>
      </div>
    </section>
  )
}
