import Link from 'next/link'
import { IconAlertCircle, IconArrowRight } from '@tabler/icons-react'
import { PROJECTS, type Project } from './projectData'
import { TechIcon } from './icons'
import MarginScribbles from './MarginScribbles'
import WireframeLinkPreview from './WireframeLinkPreview'

function ZigzagPencilUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 8"
      preserveAspectRatio="none"
      fill="none"
      className="text-accent/70 group-hover/name:text-accent pointer-events-none absolute -bottom-1 left-0 h-1.5 w-full overflow-visible transition-colors"
    >
      <path
        d="M1 5.5 L8 2 L15 6 L22 2 L29 6 L36 2 L43 6 L50 2 L57 6 L64 2 L71 6 L78 2 L85 6 L92 2 L99 6 L106 2 L113 6 L119 3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ScribbleBadge({ label }: { label: string }) {
  return (
    <span className="text-accent font-secondary relative inline-flex items-center px-2 py-0.5 text-[11px] font-medium italic">
      <span>{label}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 68 28"
        fill="none"
        preserveAspectRatio="none"
        className="text-accent/80 pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d="M5 16C4 8 19 3 36 4c18 1 28 6 27 12-1 7-16 10-34 9C13 24 4 20 8 11"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

function ProjectTechnologies({ project }: { project: Project }) {
  const visibleTechnologies = project.technologies.slice(0, 6)
  const extraCount = project.technologies.length - visibleTechnologies.length

  return (
    <ul
      aria-label={`${project.name} technologies: ${project.metadata}`}
      className="flex flex-wrap items-center gap-2.5"
    >
      {visibleTechnologies.map((technology) => (
        <li
          key={technology}
          tabIndex={0}
          aria-label={technology}
          className="group/tech relative flex size-4 items-center justify-center opacity-75 transition-opacity outline-none hover:opacity-100 focus-visible:opacity-100"
        >
          <TechIcon name={technology} className="size-full" />
          <span
            role="tooltip"
            className="border-border bg-foreground text-background pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-30 -translate-x-1/2 translate-y-1 rounded-md border px-2 py-1 text-[10px] font-medium whitespace-nowrap opacity-0 shadow-md transition duration-150 group-hover/tech:translate-y-0 group-hover/tech:opacity-100 group-focus/tech:translate-y-0 group-focus/tech:opacity-100"
          >
            {technology}
          </span>
        </li>
      ))}
      {extraCount > 0 && (
        <li
          aria-label={`${extraCount} more technologies`}
          className="text-muted font-mono text-[10px] tabular-nums"
        >
          +{extraCount}
        </li>
      )}
    </ul>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const primaryExternalUrl = (
    project.links.find((link) => /website|live project/i.test(link.label)) ??
    project.links[0]
  )?.href
  const previewLabel = primaryExternalUrl
    ? primaryExternalUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : `/projects/${project.slug}`

  const statusColor =
    project.statusTone === 'active'
      ? 'text-accent font-medium'
      : project.statusTone === 'paused'
        ? 'text-amber-600'
        : project.statusTone === 'closed'
          ? 'text-rose-600'
          : 'text-muted'

  const scribbleLabel =
    project.slug === 'istmx-ui'
      ? 'New'
      : project.slug === 'istmx-interfaces'
        ? 'Building'
        : null

  return (
    <li className="py-5 first:pt-2 last:pb-2">
      <article className="group">
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
            {scribbleLabel && <ScribbleBadge label={scribbleLabel} />}

            <WireframeLinkPreview
              title={project.name}
              subtitle={project.eyebrow}
              urlLabel={previewLabel}
              iframeUrl={primaryExternalUrl}
              status={project.status}
            >
              <Link
                href={`/projects/${project.slug}`}
                className="group/name font-display text-foreground hover:text-accent focus-visible:outline-accent relative inline-block text-[15px] font-semibold tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-base"
              >
                <span>{project.name}</span>
                <ZigzagPencilUnderline />
              </Link>
            </WireframeLinkPreview>

            <span aria-hidden="true" className="text-muted/50 text-xs">
              ~
            </span>
            <span className="text-muted text-xs sm:text-[13px]">
              {project.eyebrow}
            </span>
          </div>

          {project.status && (
            <span className={`shrink-0 font-mono text-[11px] ${statusColor}`}>
              {project.status}
            </span>
          )}
        </header>

        <p className="text-muted mt-2 max-w-[64ch] text-start text-[13px] leading-relaxed text-pretty sm:text-sm">
          {project.description}
        </p>

        {project.warning && (
          <p className="text-muted mt-2 flex items-start gap-1.5 text-xs">
            <IconAlertCircle
              size={14}
              stroke={1.75}
              aria-hidden="true"
              className={`mt-0.5 shrink-0 ${
                project.statusTone === 'paused'
                  ? 'text-amber-600'
                  : 'text-rose-600'
              }`}
            />
            <span>{project.warning}</span>
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="sr-only">{project.metadata}</span>
            <ProjectTechnologies project={project} />
          </div>

          <nav
            aria-label={`${project.name} links`}
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
          >
            {primaryExternalUrl && (
              <WireframeLinkPreview
                title={project.name}
                subtitle={project.eyebrow}
                urlLabel={previewLabel}
                iframeUrl={primaryExternalUrl}
                status={project.status}
              >
                <a
                  href={primaryExternalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent decoration-accent/40 hover:decoration-accent focus-visible:outline-accent inline-flex items-center gap-0.5 text-xs font-medium underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span>Visit</span>
                  <IconArrowRight size={12} stroke={1.8} aria-hidden="true" />
                </a>
              </WireframeLinkPreview>
            )}
            <Link
              href={`/projects/${project.slug}`}
              className="text-muted hover:text-accent decoration-border hover:decoration-accent focus-visible:outline-accent inline-flex items-center gap-0.5 text-xs underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span>Details</span>
              <IconArrowRight size={12} stroke={1.7} aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </article>
    </li>
  )
}

export default function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="border-border relative border-b py-10"
    >
      <MarginScribbles section="projects" />
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2
          id="projects-heading"
          className="text-muted text-sm font-medium tracking-tight"
        >
          Projects
        </h2>
        <span className="text-muted font-mono text-xs tabular-nums">
          {String(PROJECTS.length).padStart(2, '0')}
        </span>
      </div>
      <ul className="divide-border/50 divide-y">
        {PROJECTS.map((project) => (
          <ProjectRow key={project.slug} project={project} />
        ))}
      </ul>
    </section>
  )
}
