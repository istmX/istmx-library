'use client'

import { motion, useReducedMotion } from 'motion/react'
import { TechIcon, type TechIconName } from '@/components/icons'

type TechItem = {
  label: string
  icon: TechIconName
}

type TechGroup = {
  category: string
  doodle: string
  doodleTone: string
  items: TechItem[]
}

const TECH_GROUPS: TechGroup[] = [
  {
    category: 'Core & Web',
    doodle: '<3 TS & Python',
    doodleTone: 'text-accent',
    items: [
      { label: 'TypeScript', icon: 'TypeScript' },
      { label: 'Python', icon: 'Python' },
      { label: 'React', icon: 'React' },
      { label: 'Next.js', icon: 'Next.js' },
      { label: 'Tailwind CSS', icon: 'Tailwind CSS' },
    ],
  },
  {
    category: 'Backend & Data',
    doodle: 'APIs & data',
    doodleTone: 'text-emerald-600 dark:text-emerald-400',
    items: [
      { label: 'Node.js', icon: 'Node.js' },
      { label: 'Express', icon: 'Express' },
      { label: 'FastAPI', icon: 'FastAPI' },
      { label: 'MongoDB', icon: 'MongoDB' },
      { label: 'Postgres', icon: 'PostgreSQL' },
      { label: 'Prisma', icon: 'Prisma' },
    ],
  },
  {
    category: 'AI & Motion',
    doodle: 'agents & smooth UI ~',
    doodleTone: 'text-amber-600 dark:text-amber-400',
    items: [
      { label: 'LangChain', icon: 'LangChain' },
      { label: 'LangGraph', icon: 'LangGraph' },
      { label: 'RAG', icon: 'RAG' },
      { label: 'Motion', icon: 'Motion' },
      { label: 'GSAP', icon: 'GSAP' },
      { label: 'Lenis', icon: 'Lenis' },
    ],
  },
  {
    category: 'Cloud, Hosting & Dev',
    doodle: 'ship & scale',
    doodleTone: 'text-sky-600 dark:text-sky-400',
    items: [
      { label: 'AWS', icon: 'AWS' },
      { label: 'Vercel', icon: 'Vercel' },
      { label: 'Docker', icon: 'Docker' },
      { label: 'Git', icon: 'Git' },
      { label: 'GitHub', icon: 'GitHub' },
    ],
  },
]

const SPRING_TRANSITION = {
  type: 'spring',
  stiffness: 420,
  damping: 22,
} as const

function GroupDoodle({
  groupIndex,
  doodle,
  tone,
}: {
  groupIndex: number
  doodle: string
  tone: string
}) {
  return (
    <span
      aria-hidden="true"
      className={`${tone} inline-flex items-center gap-1 select-none`}
    >
      <span className="font-[family-name:var(--font-handwriting)] text-[14px] leading-none">
        {doodle}
      </span>

      {groupIndex === 0 && (
        <svg
          viewBox="0 0 16 14"
          fill="none"
          className="text-rose-500 h-3 w-3.5 shrink-0"
        >
          <path
            d="M8 12.2S2 8.4 2 4.5C2 2.7 3.4 1.5 5 1.5c1.1 0 2.1.6 3 1.7.9-1.1 1.9-1.7 3-1.7 1.6 0 3 1.2 3 3 0 3.9-6 7.7-6 7.7Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {groupIndex === 3 && (
        <svg
          viewBox="0 0 20 14"
          fill="none"
          className="text-sky-500 h-3 w-4 shrink-0"
        >
          <path
            d="M5.5 11.5h9a3 3 0 0 0 .4-5.97A4.2 4.2 0 0 0 7 4.2a3.3 3.3 0 0 0-1.5 7.3Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <svg
        viewBox="0 0 18 16"
        fill="none"
        className="h-3.5 w-3.5 shrink-0 translate-y-1 overflow-visible opacity-80"
      >
        <path
          d="M14 2C8 3 5 7 5 13"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M2.2 10.2L5 13.4L8.2 10.5"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export default function RedesignTech() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section
      id="technologies"
      aria-labelledby="technologies-heading"
      className="border-border/50 border-t py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <h2
            id="technologies-heading"
            className="text-muted text-sm font-normal"
          >
            Stack
          </h2>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
          {TECH_GROUPS.map((group, groupIndex) => (
            <div key={group.category} className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-foreground text-xs font-medium tracking-wide uppercase">
                  {group.category}
                </h3>
                <GroupDoodle
                  groupIndex={groupIndex}
                  doodle={group.doodle}
                  tone={group.doodleTone}
                />
              </div>

              <ul className="flex flex-wrap gap-2">
                {group.items.map((tech, itemIndex) => (
                  <motion.li
                    key={tech.label}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: -2.5,
                            rotate: itemIndex % 2 === 0 ? -1.5 : 1.5,
                            scale: 1.04,
                          }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.96 }
                    }
                    transition={SPRING_TRANSITION}
                    className="border-border/70 bg-surface/45 text-foreground/90 hover:border-accent/50 hover:bg-surface/90 hover:text-foreground inline-flex cursor-default items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 select-none sm:text-[13px]"
                  >
                    <TechIcon
                      name={tech.icon}
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                    />
                    <span>{tech.label}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
