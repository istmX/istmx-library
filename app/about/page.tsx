import type { Metadata } from 'next'
import Link from 'next/link'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import AboutBanner from '@/components/AboutBanner'
import AboutSectionReveal from '@/components/AboutSectionReveal'
import AboutTimeline, { type TimelineEntry } from '@/components/AboutTimeline'
import {
  HighlightedParagraph,
  MarginNote,
  TitleScribbleUnderline,
} from '@/components/EditorialMarks'
import MarginScribbles from '@/components/MarginScribbles'
import Navbar from '@/components/Navbar'
import PortfolioFooter from '@/components/PortfolioFooter'
import ProjectToc from '@/components/ProjectToc'
import { TECHNOLOGIES } from '@/components/TechStackSection'
import { SITE_URL } from '@/components/site'

export const metadata: Metadata = {
  title: { absolute: 'About | Aryan' },
  description:
    'Aryan (istmX) — AI engineer and student from Rampur, Himachal Pradesh, studying AI & ML at CGC University in Mohali and building istmX Interfaces and ISTMX UI.',
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'profile',
    url: `${SITE_URL}/about`,
    title: 'About | Aryan',
    description:
      'From the mountains of Rampur, Himachal Pradesh to building AI-powered applications, autonomous agents, and source-first developer tools.',
    images: [
      {
        url: '/rampur.webp',
        alt: 'Rampur, Himachal Pradesh, with mountains behind the town',
      },
    ],
  },
}

const TIMELINE: TimelineEntry[] = [
  { year: '2008', text: 'Born in Rampur, Shimla' },
  { year: '2023', text: 'First HTML, CSS and JavaScript (class 11)' },
  { year: 'Then', text: 'Express, Node.js and MongoDB, the backend I wanted' },
  {
    year: 'Then',
    text: 'One video on an Awwwards-level site in HTML, CSS and JS, my first GSAP',
  },
  { year: 'Then', text: 'React and Next.js, frontend finally clicking' },
  { year: 'Then', text: 'Python, FastAPI and AI agents' },
  {
    year: 'Now',
    text: 'AI & ML at CGC, istmX Interfaces, and my own UI library',
  },
]

const STACK_LINE = TECHNOLOGIES.filter(
  (t) => !['LangChain', 'LangGraph', 'RAG', 'Qdrant'].includes(t),
).join(', ')

const DETAILS = [
  { label: 'Born', value: '2008, Rampur, Himachal Pradesh' },
  { label: 'Based in', value: 'Mohali, Punjab' },
  { label: 'Studying', value: 'B.Tech, AI & ML, CGC University (2029)' },
  { label: 'Coding since', value: '2023' },
  { label: 'Stack', value: STACK_LINE },
  { label: 'AI', value: 'LangChain, LangGraph, RAG, Qdrant' },
]

const SOCIAL_LINKS = [
  {
    name: 'GitHub',
    href: 'https://github.com/istmX',
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-[17px]"
      >
        <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.69 2.6 1.2 3.24.92.1-.72.39-1.2.7-1.48-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.15-3-.12-.29-.5-1.43.11-2.98 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.12-1.45 3.05-1.15 3.05-1.15.61 1.55.23 2.69.12 2.98.71.78 1.14 1.78 1.14 3 0 4.29-2.6 5.23-5.09 5.51.4.35.75 1.02.75 2.06V22c0 .29.2.64.77.53A11.1 11.1 0 0 0 12 .9Z" />
      </svg>
    ),
  },
  {
    name: 'X',
    href: 'https://x.com/Istm_x',
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-[16px]"
      >
        <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.26l-4.9-7.58L5.4 22H2.27l7.25-8.29L1.8 2h6.42l4.43 6.96L18.9 2Zm-1.1 18h1.73L7.28 3.9H5.42L17.8 20Z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/aryan-xf/',
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-[17px]"
      >
        <path d="M5.2 3.4a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9h3.7v11.6H3.4V9Zm5.9 0h3.5v1.6h.05a3.85 3.85 0 0 1 3.46-1.9c3.7 0 4.39 2.43 4.39 5.6v6.3H17v-5.59c0-1.33-.03-3.05-1.86-3.05-1.86 0-2.15 1.45-2.15 2.95v5.69H9.3V9Z" />
      </svg>
    ),
  },
  {
    name: 'Email',
    href: 'mailto:xparyan68@gmail.com',
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="size-[17px]"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    ),
  },
] as const

const TOC_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'where-im-from', label: "Where I'm from" },
  { id: 'how-it-started', label: 'How it started' },
  { id: 'plot-twist', label: 'Plot twist' },
  { id: 'what-im-doing-now', label: "What I'm doing now" },
  { id: 'details', label: 'Details' },
  { id: 'links', label: 'Links' },
]

export default function AboutPage() {
  return (
    <main className="min-h-dvh overflow-x-clip">
      <div className="mx-auto w-full max-w-[700px] px-5 sm:px-8">
        <Navbar />
      </div>

      <AboutBanner />

      <div className="mx-auto flex w-full max-w-[1040px] justify-center gap-12 px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
        <aside className="hidden w-40 shrink-0 lg:block">
          <div className="sticky top-12">
            <Link
              href="/"
              className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft size={13} stroke={1.8} aria-hidden="true" />
              <span>Home</span>
            </Link>

            <ProjectToc items={TOC_ITEMS} />
          </div>
        </aside>

        <article className="relative w-full min-w-0 max-w-[65ch]">
          <MarginScribbles section="about" />

          <div className="mb-6 lg:hidden">
            <Link
              href="/"
              className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconArrowLeft size={14} stroke={1.8} aria-hidden="true" />
              <span>Back home</span>
            </Link>
          </div>

          <header className="border-border border-b pb-6">
            <h1 className="font-display text-foreground relative inline-block text-2xl font-semibold tracking-tight sm:text-3xl">
              <span>About</span>
              <TitleScribbleUnderline />
            </h1>
            <p className="text-muted font-secondary mt-3 text-sm italic sm:text-base">
              From the mountains to AI.
            </p>
          </header>

          <section
            id="overview"
            aria-labelledby="overview-heading"
            className="scroll-mt-10 py-7"
          >
            <AboutSectionReveal>
              <h2
                id="overview-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                Overview
              </h2>
              <p className="text-foreground/90 mt-3 text-sm leading-relaxed text-pretty sm:text-[15px]">
                I&apos;m Aryan, an AI engineer and student from Himachal Pradesh,
                now studying AI &amp; ML at CGC University in Mohali. I build
                AI-powered applications, autonomous agents, and the interfaces
                around them.
              </p>
            </AboutSectionReveal>
          </section>

          <section
            id="where-im-from"
            aria-labelledby="where-im-from-heading"
            className="border-border relative scroll-mt-10 border-t py-7"
          >
            <AboutSectionReveal>
              <h2
                id="where-im-from-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                Where I&apos;m from
              </h2>
              <h3 className="font-display text-foreground mt-2 text-base font-semibold tracking-tight sm:text-lg">
                Mountains &amp; orchards
              </h3>
              <div className="relative mt-3">
                <HighlightedParagraph
                  text="I was born in 2008 in Rampur, in Shimla district, Himachal Pradesh. Mountains and apple orchards were the background of my childhood."
                  phrases={['Rampur', 'Himachal Pradesh']}
                />
                <div className="hidden xl:block">
                  <MarginNote note="apple country." variant={0} />
                </div>
              </div>
            </AboutSectionReveal>
          </section>

          <section
            id="how-it-started"
            aria-labelledby="how-it-started-heading"
            className="border-border relative scroll-mt-10 border-t py-7"
          >
            <AboutSectionReveal>
              <h2
                id="how-it-started-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                How it started
              </h2>
              <h3 className="font-display text-foreground mt-2 text-base font-semibold tracking-tight sm:text-lg">
                Wanted backend, skipped the styling
              </h3>
              <div className="relative mt-3">
                <HighlightedParagraph
                  text="I started coding in 2023, in class 11, with HTML, CSS, and JavaScript. Then I learned backend first, with Express, Node.js, and MongoDB. I wanted to be a backend developer, and I honestly hated frontend."
                  phrases={[
                    'HTML, CSS, and JavaScript',
                    'Express, Node.js, and MongoDB',
                  ]}
                />
                <div className="hidden xl:block">
                  <MarginNote note="first <h1>, 2023" variant={1} />
                </div>
              </div>
              <AboutTimeline items={TIMELINE} />
            </AboutSectionReveal>
          </section>

          <section
            id="plot-twist"
            aria-labelledby="plot-twist-heading"
            className="border-border relative scroll-mt-10 border-t py-7"
          >
            <AboutSectionReveal>
              <h2
                id="plot-twist-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                Plot twist
              </h2>
              <h3 className="font-display text-foreground mt-2 text-base font-semibold tracking-tight sm:text-lg">
                Then one video changed it
              </h3>
              <div className="mt-3 space-y-3.5">
                <div className="relative">
                  <HighlightedParagraph
                    text="Then I watched one video: how to build an Awwwards-level website with just HTML, CSS, and JavaScript. That's where I first saw GSAP, and that was the moment I fell for frontend. I started caring about how things look and move, and studied design theory, color theory, and typography."
                    phrases={['GSAP', 'design theory']}
                  />
                  <div className="hidden xl:block">
                    <MarginNote
                      note="one video. that's all it took."
                      variant={2}
                    />
                  </div>
                </div>
                <div className="relative">
                  <HighlightedParagraph
                    text="Now I'm building my own UI library. I was bad at drawing and bad at design, and yes, every scribble on this site is my best attempt at fixing that."
                    phrases={['UI library']}
                  />
                  <div className="hidden xl:block">
                    <MarginNote
                      note="yes, I was bad at drawing. these are my best attempts."
                      variant={3}
                    />
                  </div>
                </div>
              </div>
            </AboutSectionReveal>
          </section>

          <section
            id="what-im-doing-now"
            aria-labelledby="what-im-doing-now-heading"
            className="border-border relative scroll-mt-10 border-t py-7"
          >
            <AboutSectionReveal>
              <h2
                id="what-im-doing-now-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                What I&apos;m doing now
              </h2>
              <h3 className="font-display text-foreground mt-2 text-base font-semibold tracking-tight sm:text-lg">
                Source-first AI tools &amp; interfaces
              </h3>
              <div className="relative mt-3">
                <p className="text-foreground/90 text-sm leading-relaxed text-pretty sm:text-[15px]">
                  I&apos;m in my second year of B.Tech in AI &amp; ML. Right now
                  I&apos;m building{' '}
                  <Link
                    href="/projects/istmx-interfaces"
                    className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent relative inline rounded-sm px-1 py-0.5 font-medium underline decoration-wavy underline-offset-4"
                  >
                    istmX Interfaces
                  </Link>
                  , source-first AI engineering implementations for developers and
                  AI agents, along with{' '}
                  <Link
                    href="/projects/istmx-ui"
                    className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent relative inline rounded-sm px-1 py-0.5 font-medium underline decoration-wavy underline-offset-4"
                  >
                    istmX UI
                  </Link>
                  , my component library. I work alone, mostly in GitHub
                  Codespaces on a 32-bit Windows laptop, and I like it that way.
                </p>
                <div className="hidden xl:block">
                  <MarginNote
                    note="old laptop, fast cloud."
                    variant={3}
                  />
                </div>
              </div>
            </AboutSectionReveal>
          </section>

          <section
            id="details"
            aria-labelledby="details-heading"
            className="border-border scroll-mt-10 border-t py-7"
          >
            <AboutSectionReveal>
              <h2
                id="details-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                Details
              </h2>
              <dl className="divide-border/60 mt-3 divide-y">
                {DETAILS.map((item) => (
                  <div
                    key={item.label}
                    className="grid gap-1 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4"
                  >
                    <dt className="text-muted font-mono text-xs">
                      {item.label}
                    </dt>
                    <dd className="text-foreground text-sm">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </AboutSectionReveal>
          </section>

          <section
            id="links"
            aria-labelledby="links-heading"
            className="border-border scroll-mt-10 border-t pt-7"
          >
            <AboutSectionReveal>
              <h2
                id="links-heading"
                className="text-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                Links
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target={
                      item.href.startsWith('mailto:') ? undefined : '_blank'
                    }
                    rel={
                      item.href.startsWith('mailto:') ? undefined : 'noreferrer'
                    }
                    aria-label={item.name}
                    className="border-border bg-surface/50 text-muted hover:border-accent/40 hover:bg-surface hover:text-accent focus-visible:outline-accent flex size-9 items-center justify-center rounded-lg border transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            </AboutSectionReveal>
          </section>
        </article>
      </div>

      <nav
        aria-label="Page navigation"
        className="mx-auto flex w-full max-w-[700px] items-center justify-between gap-4 px-5 pb-10 text-xs sm:px-8"
      >
        <Link
          href="/"
          className="group text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <IconArrowLeft
            size={13}
            stroke={1.8}
            aria-hidden="true"
            className="transition-transform group-hover:-translate-x-0.5"
          />
          <span>Home</span>
        </Link>
        <Link
          href="/#projects"
          className="group text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span>Projects</span>
          <IconArrowRight
            size={13}
            stroke={1.8}
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </nav>

      <PortfolioFooter />
    </main>
  )
}
