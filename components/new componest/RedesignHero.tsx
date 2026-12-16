'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { IconRosetteDiscountCheckFilled } from '@tabler/icons-react'
import SlashAvatar from '@/components/SlashAvatar'
import { AnimatedText } from '@/components/ui/animated-text'
import IndiaClock from '@/components/IndiaClock'
import { TechIcon, type TechIconName } from '@/components/icons'
import { ARYAN_IMAGE } from '@/components/site'
import SocialDoodleRow from '@/components/new componest/SocialDoodleRow'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const FULL_STACK_TECH: { name: string; icon: TechIconName }[] = [
  { name: 'TypeScript', icon: 'TypeScript' },
  { name: 'React', icon: 'React' },
  { name: 'Next.js', icon: 'Next.js' },
  { name: 'Express', icon: 'Express.js' },
]

const AI_TECH: { name: string; icon: TechIconName }[] = [
  { name: 'Python', icon: 'Python' },
  { name: 'FastAPI', icon: 'FastAPI' },
  { name: 'LangChain', icon: 'LangChain' },
  { name: 'LangGraph', icon: 'LangGraph' },
  { name: 'RAG', icon: 'RAG' },
]

function InlineTechCapsules({
  technologies,
}: {
  technologies: { name: string; icon: TechIconName }[]
}) {
  return technologies.map((technology, index) => (
    <span key={technology.name}>
      <span className="bg-surface/85 text-foreground/90 border-border/60 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 align-baseline text-[12px] leading-4 font-medium">
        <TechIcon name={technology.icon} className="size-3 shrink-0" />
        {technology.name}
      </span>
      {index < technologies.length - 2
        ? ', '
        : index === technologies.length - 2
          ? ', and '
          : ''}
    </span>
  ))
}

export default function RedesignHero() {
  const prefersReducedMotion = useReducedMotion()

  const enterProps = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 6 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.24, delay, ease: EASE_OUT },
        }

  return (
    <section
      aria-labelledby="hero-name"
      className="pt-12 pb-10 sm:pt-16 sm:pb-12"
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        {/* Left Rail: Photo + "me" doodle + Name + Clock */}
        <motion.div
          {...enterProps(0)}
          className="relative flex items-center gap-3.5 sm:flex-col sm:items-start sm:gap-3"
        >
          {/* Handwritten "me" doodle above photo (never clipped by viewport) */}
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: prefersReducedMotion ? 0 : 0.2,
              ease: EASE_OUT,
            }}
            className="text-muted/90 pointer-events-none absolute -top-6 left-1 flex items-end gap-1 whitespace-nowrap select-none"
          >
            <span className="font-[family-name:var(--font-handwriting)] text-[15px] leading-none">
              me
            </span>
            <svg
              viewBox="0 0 22 16"
              fill="none"
              className="text-accent/85 h-3.5 w-5 shrink-0 translate-y-1 overflow-visible"
            >
              <motion.path
                d="M2 3C8 2 14 6 16 13"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: 0.4,
                  delay: prefersReducedMotion ? 0 : 0.28,
                  ease: EASE_OUT,
                }}
              />
              <motion.path
                d="M11.5 10.5L16.3 13.5L18.8 8.8"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: 0.22,
                  delay: prefersReducedMotion ? 0 : 0.52,
                  ease: EASE_OUT,
                }}
              />
            </svg>
          </motion.div>

          <SlashAvatar
            className="bg-surface ring-border relative size-14 shrink-0 rounded-xl ring-1 sm:size-15"
            src={ARYAN_IMAGE}
            alt="Portrait of Aryan"
            sizes="60px"
            priority
          />

          <div>
            <div className="flex items-center gap-1.5">
              <h1
                id="hero-name"
                className="font-display text-foreground text-base font-semibold tracking-tight sm:text-lg"
              >
                Aryan
              </h1>
              <IconRosetteDiscountCheckFilled
                aria-hidden="true"
                size={15}
                className="text-accent shrink-0"
              />
            </div>
            <p className="text-muted mt-0.5 text-xs">India</p>
            <div className="mt-0.5">
              <IndiaClock />
            </div>
          </div>
        </motion.div>

        {/* Right Column: Minimal Editorial Bio + Socials */}
        <motion.div
          {...enterProps(0.05)}
          className="text-muted space-y-3.5 text-sm leading-relaxed sm:text-[15px]"
        >
          <p className="text-foreground font-medium">
            I&apos;m a Full-Stack Developer &amp;{' '}
            <AnimatedText
              items={['a Student', 'an AI Engineer']}
              className="text-accent"
            />
          </p>

          <p>
            18-year-old engineer building AI agents and full-stack web apps with{' '}
            <InlineTechCapsules technologies={FULL_STACK_TECH} />, plus{' '}
            <InlineTechCapsules technologies={AI_TECH} />.
          </p>

          <p>
            Currently shipping{' '}
            <Link
              href="/projects/istmx-interfaces"
              className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent inline rounded-sm px-1.5 py-0.5 font-medium underline decoration-wavy underline-offset-4 transition-colors duration-150"
            >
              istmX Interfaces
            </Link>{' '}
            and{' '}
            <Link
              href="/projects/istmx-ui"
              className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent inline rounded-sm px-1.5 py-0.5 font-medium underline decoration-wavy underline-offset-4 transition-colors duration-150"
            >
              istmX UI
            </Link>
            .
          </p>

          <p>
            Open to internships &amp; freelance — see my{' '}
            <a
              href="/Aryan-Resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="font-serif text-foreground inline rounded-sm bg-amber-400/20 px-1.5 py-0.5 italic underline decoration-amber-500/60 underline-offset-4 transition-colors duration-150 hover:bg-amber-400/30 hover:decoration-amber-500 dark:bg-amber-400/15 dark:hover:bg-amber-400/25"
            >
              Resume ↗
            </a>
            .
          </p>

          {/* Quiet Social Icons with downward hover arrow doodles (no text overlap) */}
          <SocialDoodleRow />
        </motion.div>
      </div>
    </section>
  )
}
