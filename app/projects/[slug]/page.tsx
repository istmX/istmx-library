import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { IconAlertCircle, IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { CodeBlock } from '@/components/CodeBlock'
import {
  HighlightedParagraph,
  MarginNote,
  TitleScribbleUnderline,
} from '@/components/EditorialMarks'
import RedesignNavbar from '@/components/Navbar'
import RedesignFooter from '@/components/footer'
import ProgressiveBlur from '@/components/progressive-blur'
import PixelCat from '@/components/PixelCat'
import ProjectToc from '@/components/ProjectToc'
import { TechIcon } from '@/components/icons'
import { getProject, PROJECTS } from '@/components/projectData'
import { ARYAN_IMAGE, SITE_URL, X_USERNAME } from '@/components/site'

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  return {
    title: project.name,
    description: project.description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: 'article',
      url: `${SITE_URL}/projects/${project.slug}`,
      title: `${project.name} — ${project.eyebrow}`,
      description: project.description,
      images: [ARYAN_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      site: `@${X_USERNAME}`,
      creator: `@${X_USERNAME}`,
      title: `${project.name} — ${project.eyebrow}`,
      description: project.description,
      images: [ARYAN_IMAGE],
    },
  }
}

export default async function ProjectDetailPage({
  params,
}: PageProps<'/projects/[slug]'>) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const statusColor =
    project.statusTone === 'active'
      ? 'text-accent'
      : project.statusTone === 'paused'
        ? 'text-amber-600'
        : project.statusTone === 'closed'
          ? 'text-rose-600'
          : 'text-muted'

  const currentIndex = PROJECTS.findIndex((p) => p.slug === project.slug)
  const prevProject =
    currentIndex >= 0
      ? PROJECTS[(currentIndex - 1 + PROJECTS.length) % PROJECTS.length]
      : null
  const nextProject =
    currentIndex >= 0
      ? PROJECTS[(currentIndex + 1) % PROJECTS.length]
      : null

  const tocItems = [
    { id: 'overview', label: 'Overview' },
    ...project.sections.map((section) => ({
      id: section.id,
      label: section.title,
    })),
    { id: 'details', label: 'Details' },
    { id: 'stack', label: 'Stack' },
    ...(project.links.length > 0 ? [{ id: 'links', label: 'Links' }] : []),
  ]

  return (
    <main className="min-h-dvh overflow-x-clip">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <RedesignNavbar />
      </div>

      <div className="mx-auto flex w-full max-w-5xl justify-center gap-12 px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
        {/* Left sticky index */}
        <aside className="hidden w-40 shrink-0 lg:block">
          <div className="sticky top-12">
            <Link
              href="/#projects"
              className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft size={13} stroke={1.8} aria-hidden="true" />
              <span>Projects</span>
            </Link>

            <ProjectToc items={tocItems} />
          </div>
        </aside>

        {/* Main editorial column */}
        <article className="w-full min-w-0 max-w-[65ch]">
          <div className="mb-6 lg:hidden">
            <Link
              href="/#projects"
              className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft size={14} stroke={1.8} aria-hidden="true" />
              <span>Back to projects</span>
            </Link>
          </div>

          <header className="border-border border-b pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h1 className="font-display text-foreground relative inline-block text-2xl font-semibold tracking-tight sm:text-3xl">
                <span>{project.name}</span>
                <TitleScribbleUnderline />
              </h1>
              {project.status && (
                <span className={`font-mono text-xs font-medium ${statusColor}`}>
                  {project.status}
                </span>
              )}
            </div>
            <p className="text-muted font-secondary mt-3 text-sm italic sm:text-base">
              {project.eyebrow}
              {project.qualifier ? ` ${project.qualifier}` : ''}
            </p>

            {project.warning && (
              <div
                role="note"
                className="border-border bg-surface/60 text-muted mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed"
              >
                <IconAlertCircle
                  size={15}
                  stroke={1.8}
                  aria-hidden="true"
                  className={`mt-0.5 shrink-0 ${
                    project.statusTone === 'paused'
                      ? 'text-amber-600'
                      : 'text-rose-600'
                  }`}
                />
                <span>{project.warning}</span>
              </div>
            )}
          </header>

          <section
            id="overview"
            aria-labelledby="overview-heading"
            className="scroll-mt-10 py-7"
          >
            <h2
              id="overview-heading"
              className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
            >
              Overview
            </h2>
            <div className="mt-3 space-y-3.5 text-sm leading-relaxed text-pretty sm:text-[15px]">
              {project.overview.map((paragraph) => (
                <p key={paragraph} className="text-foreground/90">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {project.sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="border-border relative scroll-mt-10 border-t py-7"
            >
              <h2
                id={`${section.id}-heading`}
                className="font-display text-foreground text-base font-semibold tracking-tight sm:text-lg"
              >
                {section.title}
              </h2>

              <div className="relative mt-3 space-y-3.5 text-sm leading-relaxed text-pretty sm:text-[15px]">
                {section.paragraphs.map((paragraph, pIndex) => (
                  <HighlightedParagraph
                    key={paragraph}
                    text={paragraph}
                    phrases={pIndex === 0 ? section.highlightPhrases : undefined}
                  />
                ))}
                {section.marginNote && !section.cryingCat && (
                  <MarginNote note={section.marginNote} variant={index} />
                )}
                {section.marginNote && section.cryingCat && (
                  <aside
                    aria-label="Margin note"
                    className="text-muted/90 mt-3 flex items-center gap-2 lg:absolute lg:top-0.5 lg:left-[calc(100%+12px)] lg:mt-0 lg:w-44 lg:flex-col lg:items-start lg:gap-1.5"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 46 38"
                      fill="none"
                      className="text-foreground/65 h-8 w-10 shrink-0 overflow-visible"
                    >
                      <path
                        d="M9 17L11 6l8 6h8l8-6 2 11c1 8-4 15-14 15S8 25 9 17Z"
                        stroke="currentColor"
                        strokeWidth="1.45"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M15 17c1.5-1 3-1 4.5 0M26.5 17c1.5-1 3-1 4.5 0"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinecap="round"
                      />
                      <path
                        d="M17 20v5M17 27v1.5M29 20v5M29 27v1.5"
                        stroke="#3073f0"
                        strokeWidth="1.45"
                        strokeLinecap="round"
                      />
                      <path
                        d="M20 24c1.5-1.5 4.5-1.5 6 0M4 19h5M4 23h4M37 19h5M38 23h4"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="font-secondary text-xs leading-snug italic">
                      {section.marginNote}
                    </span>
                  </aside>
                )}
              </div>

              {section.code && (
                <div className="mt-5">
                  <CodeBlock label={section.code.label}>
                    {section.code.content}
                  </CodeBlock>
                </div>
              )}
            </section>
          ))}

          <section
            id="details"
            aria-labelledby="details-heading"
            className="border-border scroll-mt-10 border-t py-7"
          >
            <h2
              id="details-heading"
              className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
            >
              Details
            </h2>
            <dl className="divide-border/60 mt-3 divide-y">
              {project.architecture.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-1 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4"
                >
                  <dt className="text-muted font-mono text-xs">{item.label}</dt>
                  <dd className="text-foreground text-sm">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            id="stack"
            aria-labelledby="stack-heading"
            className="border-border scroll-mt-10 border-t py-7"
          >
            <h2
              id="stack-heading"
              className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
            >
              Stack
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li
                  key={tech}
                  className="border-border bg-surface/50 text-foreground inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium"
                >
                  <TechIcon name={tech} className="size-3.5 shrink-0" />
                  <span>{tech}</span>
                </li>
              ))}
            </ul>
          </section>

          {project.links.length > 0 && (
            <section
              id="links"
              aria-labelledby="links-heading"
              className="border-border scroll-mt-10 border-t pt-7"
            >
              <h2
                id="links-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                Links
              </h2>
              <ul className="mt-3 flex flex-wrap items-center gap-5">
                {project.links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent decoration-accent/40 hover:decoration-accent focus-visible:outline-accent inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      <span>{link.label}</span>
                      <IconArrowRight
                        size={13}
                        stroke={1.8}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </div>

      {(prevProject || nextProject) && (
        <nav
          aria-label="Adjacent projects"
          className="mx-auto flex w-full max-w-[700px] items-center justify-between gap-4 px-5 pb-10 text-xs sm:px-8"
        >
          {prevProject ? (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="group text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft
                size={13}
                stroke={1.8}
                aria-hidden="true"
                className="transition-transform group-hover:-translate-x-0.5"
              />
              <span>{prevProject.name}</span>
            </Link>
          ) : (
            <span />
          )}
          {nextProject ? (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span>{nextProject.name}</span>
              <IconArrowRight
                size={13}
                stroke={1.8}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <RedesignFooter />
      </div>
      <ProgressiveBlur />
      <PixelCat />
    </main>
  )
}
