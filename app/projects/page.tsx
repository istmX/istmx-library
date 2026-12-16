import type { Metadata } from 'next'
import Link from 'next/link'
import {
  IconAlertCircle,
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
} from '@tabler/icons-react'
import RedesignNavbar from '@/components/Navbar'
import RedesignFooter from '@/components/footer'
import ProgressiveBlur from '@/components/progressive-blur'
import PixelCat from '@/components/PixelCat'
import ProjectToc, { type TocItem } from '@/components/ProjectToc'
import { ScribbleBadge } from '@/components/projects'
import { TechIcon } from '@/components/icons'
import { PROJECTS, type Project } from '@/components/projectData'
import { ARYAN_IMAGE, SITE_URL, X_USERNAME } from '@/components/site'

export const metadata: Metadata = {
  title: 'Projects | Aryan',
  description:
    'AI-powered applications, autonomous multi-agent platforms, and source-first developer tools built by Aryan.',
  alternates: { canonical: '/projects' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/projects`,
    title: 'Projects | Aryan',
    description:
      'AI-powered applications, autonomous multi-agent platforms, and source-first developer tools built by Aryan.',
    images: [ARYAN_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    site: `@${X_USERNAME}`,
    creator: `@${X_USERNAME}`,
    title: 'Projects | Aryan',
    description:
      'AI-powered applications, autonomous multi-agent platforms, and source-first developer tools built by Aryan.',
    images: [ARYAN_IMAGE],
  },
}

const STOPPED_SLUGS = new Set(['codecat', 'noiseless'])

const DISPLAY_NAMES: Record<string, string> = {
  ace: 'Ace AI',
  'istmx-interfaces': 'istmX Interfaces',
  'istmx-ui': 'istmX UI',
  'istmx-skills': 'istmX Skills',
  crew: 'Crew',
  codecat: 'CodeCat',
  noiseless: 'Noiseless',
}

const TOC_ITEMS: TocItem[] = PROJECTS.map((project) => ({
  id: project.slug,
  label: DISPLAY_NAMES[project.slug] ?? project.name,
}))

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

export default function ProjectsPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 sm:px-8">
      <RedesignNavbar />

      <main className="flex-1 pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[180px_1fr] lg:gap-12">
          {/* Sticky Left Navigation */}
          <aside className="hidden lg:block">
            <div className="sticky top-10">
              <Link
                href="/"
                className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 rounded text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <IconArrowLeft aria-hidden="true" size={13} stroke={1.8} />
                <span>Home</span>
              </Link>
              <ProjectToc items={TOC_ITEMS} />
            </div>
          </aside>

          {/* Main Projects Column */}
          <div className="min-w-0">
            <div className="mb-6 lg:hidden">
              <Link
                href="/"
                className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 rounded text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <IconArrowLeft aria-hidden="true" size={14} stroke={1.8} />
                <span>Back home</span>
              </Link>
            </div>

            <header className="border-border/50 mb-4 border-b pb-6">
              <div className="flex items-baseline justify-between gap-4">
                <h1 className="font-display text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
                  Projects
                </h1>
                <span className="text-muted font-mono text-xs tabular-nums">
                  {String(PROJECTS.length).padStart(2, '0')} projects
                </span>
              </div>
              <p className="text-muted font-secondary mt-2 max-w-[60ch] text-sm italic sm:text-base">
                Voice AI platforms, autonomous multi-agent systems, and
                source-first developer tools.
              </p>
            </header>

            <ul className="divide-border/50 divide-y">
              {PROJECTS.map((project, index) => {
                const title = DISPLAY_NAMES[project.slug] ?? project.name
                const liveLink = project.links.find((l) => l.label === 'Live')
                const showWarning =
                  (STOPPED_SLUGS.has(project.slug) ||
                    project.slug === 'crew') &&
                  project.warning
                const visibleStack = project.technologies.slice(0, 5)
                const extraStackCount = Math.max(
                  0,
                  project.technologies.length - visibleStack.length,
                )

                return (
                  <li
                    key={project.slug}
                    id={project.slug}
                    className="scroll-mt-10 py-6 first:pt-4 last:pb-2"
                  >
                    <div className="hover:bg-surface/40 -mx-3 rounded-xl px-3 py-2 transition-colors duration-150">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <span className="text-muted/70 font-mono text-xs tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <Link
                            href={`/projects/${project.slug}`}
                            className="text-foreground hover:text-accent focus-visible:outline-accent rounded text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
                          >
                            {title}
                          </Link>
                          <span className="text-muted text-sm">
                            — {project.eyebrow}
                          </span>
                        </div>

                        <ProjectStatusBadge project={project} />
                      </div>

                      <p className="text-muted mt-2 max-w-[65ch] text-sm leading-relaxed">
                        {project.description}
                      </p>

                      {showWarning && (
                        <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300/90">
                          <IconAlertCircle
                            aria-hidden="true"
                            size={13}
                            stroke={1.75}
                            className="shrink-0"
                          />
                          <span>{project.warning}</span>
                        </p>
                      )}

                      {visibleStack.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          {visibleStack.map((tech) => (
                            <span
                              key={tech}
                              className="bg-surface/70 text-muted border-border/60 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                            >
                              <TechIcon
                                name={tech}
                                aria-hidden="true"
                                className="size-3 shrink-0"
                              />
                              <span>{tech}</span>
                            </span>
                          ))}
                          {extraStackCount > 0 && (
                            <span className="text-muted/80 font-mono text-[11px]">
                              +more
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="text-foreground hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1 rounded font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                          <span>Details</span>
                          <IconArrowRight
                            aria-hidden="true"
                            size={13}
                            stroke={1.75}
                          />
                        </Link>

                        {liveLink && (
                          <a
                            href={liveLink.href}
                            target="_blank"
                            rel="noreferrer"
                            className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1 rounded font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
                          >
                            <span>Visit</span>
                            <IconArrowUpRight
                              aria-hidden="true"
                              size={13}
                              stroke={1.75}
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </main>

      <RedesignFooter />
      <ProgressiveBlur />
      <PixelCat />
    </div>
  )
}
