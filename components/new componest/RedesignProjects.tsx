'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconAlertCircle, IconChevronDown } from '@tabler/icons-react'
import { PROJECTS, type Project } from '@/components/projectData'

const INITIAL_COUNT = 4
const STOPPED_SLUGS = new Set(['codecat', 'noiseless'])

const SHORT_DESCRIPTIONS: Record<string, string> = {
  ace: 'voice AI interviews for candidates and recruiters',
  'istmx-interfaces': 'source-first AI engineering ecosystem',
  'istmx-ui': 'components, interactions, and shaders',
  'istmx-skills': 'reusable workflows for AI coding agents',
  crew: 'autonomous multi-agent platform',
  codecat: 'AI-powered code review platform',
  noiseless: 'autonomous research agent',
}

const DISPLAY_NAMES: Record<string, string> = {
  ace: 'Ace AI',
  'istmx-interfaces': 'istmX Interfaces',
  'istmx-ui': 'istmX UI',
  'istmx-skills': 'istmX Skills',
  crew: 'Crew',
  codecat: 'CodeCat',
  noiseless: 'Noiseless',
}

type DoodleTone = 'accent' | 'amber' | 'emerald' | 'sky' | 'rose'

const TONE_CLASSES: Record<DoodleTone, string> = {
  accent: 'text-accent',
  amber: 'text-amber-600 dark:text-amber-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  sky: 'text-sky-600 dark:text-sky-400',
  rose: 'text-rose-600 dark:text-rose-400',
}

export function ScribbleBadge({
  label,
  tone = 'accent',
  variant = 'oval',
}: {
  label: string
  tone?: DoodleTone
  variant?: 'oval' | 'underline' | 'bracket'
}) {
  return (
    <span
      className={`${TONE_CLASSES[tone]} font-secondary relative inline-flex shrink-0 items-center px-2.5 py-0.5 text-[12px] leading-none font-medium italic`}
    >
      <span>{label}</span>

      {variant === 'oval' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 72 28"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible opacity-80"
        >
          <path
            d="M5 16C4 8 20 3 38 4c18 1 29 6 28 12-1 7-17 10-36 9C14 24 4 20 8 11"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      )}

      {variant === 'underline' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 72 10"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-1 left-0 h-2 w-full overflow-visible opacity-80"
        >
          <path
            d="M2 6C18 2 38 8 54 4C61 2.5 67 4.5 70 5.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}

      {variant === 'bracket' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 76 28"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible opacity-80"
        >
          <path
            d="M8 4C4 6 3 21 8 24M68 4C72 6 73 21 68 24"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  )
}

function ProjectStatusBadge({ project }: { project: Project }) {
  if (project.slug === 'ace') {
    return <ScribbleBadge label="New" tone="accent" variant="oval" />
  }
  if (project.slug === 'istmx-interfaces') {
    return <ScribbleBadge label="Building" tone="amber" variant="oval" />
  }
  if (project.slug === 'istmx-ui') {
    return <ScribbleBadge label="Live" tone="emerald" variant="underline" />
  }
  if (project.slug === 'istmx-skills') {
    return <ScribbleBadge label="Open source" tone="sky" variant="bracket" />
  }
  if (project.slug === 'crew') {
    return <ScribbleBadge label="Paused" tone="amber" variant="bracket" />
  }
  if (STOPPED_SLUGS.has(project.slug)) {
    return <ScribbleBadge label="Stopped" tone="rose" variant="underline" />
  }
  return null
}

export default function RedesignProjects() {
  const [showAll, setShowAll] = useState(false)
  const visibleProjects = showAll ? PROJECTS : PROJECTS.slice(0, INITIAL_COUNT)
  const remainingCount = Math.max(0, PROJECTS.length - INITIAL_COUNT)

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
        <div>
          <h2 id="projects-heading" className="text-muted text-sm font-normal">
            Projects
          </h2>
        </div>

        <div className="relative">
          {/* Handwritten "New · Ace AI" doodle pointing to the first row */}
          <div
            aria-hidden="true"
            className="text-accent pointer-events-none absolute -top-6 left-0 hidden items-end gap-1 whitespace-nowrap select-none sm:flex"
          >
            <span className="font-[family-name:var(--font-handwriting)] text-[14px] leading-none">
              New · Ace AI
            </span>
            <svg
              viewBox="0 0 22 14"
              fill="none"
              className="h-3 w-4 shrink-0 translate-y-1 overflow-visible"
            >
              <path
                d="M2 2C8 2 13 5 15 11"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              <path
                d="M11 8.5L15.2 11.4L17.6 7.2"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <ul className="space-y-3.5">
            {visibleProjects.map((project) => {
              const title = DISPLAY_NAMES[project.slug] ?? project.name
              const summary =
                SHORT_DESCRIPTIONS[project.slug] ??
                project.eyebrow.toLowerCase()
              const showWarning =
                (STOPPED_SLUGS.has(project.slug) || project.slug === 'crew') &&
                project.warning

              return (
                <li key={project.slug} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="group focus-visible:outline-accent inline-block rounded text-sm leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[15px]"
                    >
                      <span className="text-foreground group-hover:text-accent font-medium transition-colors duration-150">
                        {title}
                      </span>
                      <span className="text-muted">, {summary}</span>
                    </Link>

                    <ProjectStatusBadge project={project} />
                  </div>

                  {showWarning && (
                    <p className="inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300/90">
                      <IconAlertCircle
                        aria-hidden="true"
                        size={12}
                        stroke={1.75}
                        className="shrink-0"
                      />
                      <span>{project.warning}</span>
                    </p>
                  )}
                </li>
              )
            })}
          </ul>

          {remainingCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="text-muted hover:text-foreground focus-visible:outline-accent mt-4 inline-flex cursor-pointer items-center gap-1 rounded text-sm transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span>
                {showAll
                  ? 'Show less'
                  : `${remainingCount} more ${remainingCount === 1 ? 'project' : 'projects'}`}
              </span>
              <IconChevronDown
                aria-hidden="true"
                size={14}
                stroke={1.75}
                className={`transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                  showAll ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
