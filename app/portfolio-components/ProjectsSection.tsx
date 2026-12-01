import { IconArrowUpRight, IconChevronDown } from '@tabler/icons-react'
import { PROJECTS, type Project } from './projectData'
import ScrollReveal from './ScrollReveal'
import { TechIcon } from './icons'

function ProjectTechnologies({ project }: { project: Project }) {
  const visibleTechnologies = project.technologies.slice(0, 4)
  const extraCount = project.technologies.length - visibleTechnologies.length

  return (
    <ul
      aria-label={`${project.name} technologies: ${project.metadata}`}
      className="flex flex-wrap items-center gap-1.5 sm:gap-2"
    >
      {visibleTechnologies.map((technology) => (
        <li
          key={technology}
          tabIndex={0}
          aria-label={technology}
          className="group/tech border-border/50 bg-background/75 hover:border-border hover:bg-background focus-visible:border-border focus-visible:bg-background relative flex size-6 items-center justify-center rounded-md border p-1 transition-[border-color,background-color,transform] duration-150 outline-none hover:-translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:size-7"
        >
          <TechIcon name={technology} className="size-full" />
          <span
            role="tooltip"
            className="border-border bg-surface text-foreground pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-30 -translate-x-1/2 translate-y-1 rounded-md border px-2 py-1 text-[10px] font-medium whitespace-nowrap opacity-0 shadow-lg transition duration-150 group-hover/tech:translate-y-0 group-hover/tech:opacity-100 group-focus/tech:translate-y-0 group-focus/tech:opacity-100"
          >
            {technology}
          </span>
        </li>
      ))}
      {extraCount > 0 && (
        <li
          aria-label={`${extraCount} more technologies`}
          className="border-border/50 bg-surface/35 text-muted inline-flex size-6 items-center justify-center rounded-md border text-[9px] font-medium sm:size-7"
        >
          +{extraCount}
        </li>
      )}
    </ul>
  )
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const previewLink =
    project.links.find((link) => /website|live project/i.test(link.label)) ??
    project.links[0]
  const secondaryLinks = project.links.filter(
    (link) => link.href !== previewLink?.href,
  )

  return (
    <li>
      <ScrollReveal delay={index * 0.07}>
        <article className="group border-border/50 bg-surface/15 hover:border-border/80 hover:bg-surface/25 grid min-h-36 min-w-0 gap-3 rounded-xl border p-3 transition-colors duration-200 sm:min-h-32 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:p-4">
          <div className="min-w-0 flex-1">
            <header className="flex min-h-7 items-center justify-between gap-3">
              <div className="flex min-w-0 items-baseline gap-2.5">
                <span className="text-muted/65 font-mono text-[10px] tracking-wide">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-foreground truncate text-base font-semibold tracking-tight sm:text-lg">
                  {project.name}
                </h3>
              </div>
              {project.status && (
                <span
                  className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border px-2 text-[9px] font-medium ${
                    project.status === 'Still working' ||
                    project.status === 'In development'
                      ? 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                      : 'border-border/60 bg-background/60 text-muted'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${project.status === 'Still working' || project.status === 'In development' ? 'bg-sky-500' : 'bg-emerald-500'}`}
                  />
                  {project.status}
                </span>
              )}
            </header>
            <p className="text-muted mt-0.5 truncate text-[10px] leading-4 sm:text-[11px]">
              {project.eyebrow}
              {project.qualifier ? ` · ${project.qualifier}` : ''}
            </p>
            <p className="text-muted mt-1 line-clamp-2 min-h-10 text-xs leading-5 sm:text-[13px]">
              {project.description}
            </p>
          </div>
          <div className="flex min-w-0 items-center justify-between gap-3 border-t border-border/30 pt-2 sm:justify-end sm:border-0 sm:pt-0">
            <span className="sr-only">{project.metadata}</span>
            <ProjectTechnologies project={project} />
            <div className="flex shrink-0 items-center gap-1.5">
              {previewLink && (
                <a
                  href={previewLink.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Preview ${project.name}`}
                  className="border-border/70 bg-background/70 text-foreground hover:bg-foreground hover:text-background focus-visible:outline-foreground inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3 sm:text-[11px]"
                >
                  Preview
                  <IconArrowUpRight size={13} stroke={1.7} aria-hidden="true" />
                </a>
              )}
              {secondaryLinks.length > 0 && (
                <details className="group/links relative">
                  <summary className="border-border/60 bg-surface/30 text-muted hover:text-foreground focus-visible:outline-foreground inline-flex h-8 cursor-pointer list-none items-center gap-1 rounded-lg border px-2 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2">
                    More
                    <IconChevronDown
                      size={12}
                      stroke={1.8}
                      aria-hidden="true"
                      className="transition-transform group-open/links:rotate-180"
                    />
                  </summary>
                  <nav
                    aria-label={`${project.name} links`}
                    className="border-border bg-background absolute top-[calc(100%+6px)] right-0 z-30 grid min-w-36 gap-1 rounded-lg border p-1.5 shadow-xl"
                  >
                    {secondaryLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-muted hover:bg-surface/60 hover:text-foreground inline-flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-[11px] transition-colors"
                      >
                        {link.label}
                        <IconArrowUpRight
                          size={13}
                          stroke={1.7}
                          aria-hidden="true"
                        />
                      </a>
                    ))}
                  </nav>
                </details>
              )}
            </div>
          </div>
        </article>
      </ScrollReveal>
    </li>
  )
}

export default function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="border-border/50 border-b border-dotted px-8 pt-2 pb-12 sm:px-8 sm:pb-16"
    >
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-muted text-[10px] font-medium tracking-[0.18em] uppercase">
            Selected work
          </p>
          <h2
            id="projects-heading"
            className="font-display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Products, tools &amp; experiments
          </h2>
          <p className="text-muted mt-2 text-xs leading-5 sm:text-sm">
            A few things I&apos;ve built around AI, developer workflows, and
            getting useful work done.
          </p>
        </div>
        <span className="text-muted pb-1 text-xs">
          01 — {String(PROJECTS.length).padStart(2, '0')}
        </span>
      </div>
      <ul className="mt-5 flex flex-col gap-2">
        {PROJECTS.map((project, index) => (
          <ProjectRow key={project.slug} project={project} index={index} />
        ))}
      </ul>
    </section>
  )
}
