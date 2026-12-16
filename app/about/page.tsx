import type { Metadata } from 'next'
import Link from 'next/link'
import { IconArrowLeft } from '@tabler/icons-react'
import RedesignNavbar from '@/components/new componest/RedesignNavbar'
import RedesignFooter from '@/components/new componest/RedesignFooter'
import ProgressiveBlur from '@/components/new componest/ProgressiveBlur'
import SocialDoodleRow from '@/components/new componest/SocialDoodleRow'
import PixelCat from '@/components/PixelCat'
import SlashAvatar from '@/components/SlashAvatar'
import { ARYAN_IMAGE, SITE_URL } from '@/components/site'

export const metadata: Metadata = {
  title: { absolute: 'About | Aryan' },
  description:
    'Aryan (istmX) — AI engineer and student from Rampur, Himachal Pradesh, studying AI & ML at CGC University in Mohali and building Ace AI, istmX Interfaces, and istmX UI.',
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

const TIMELINE = [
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
    text: 'AI & ML at CGC, Ace AI, istmX Interfaces, and istmX UI',
  },
] as const

const DETAILS = [
  { label: 'Born', value: '2008, Rampur, Himachal Pradesh' },
  { label: 'Based in', value: 'Mohali, Punjab' },
  { label: 'Studying', value: 'B.Tech, AI & ML, CGC University (2029)' },
  { label: 'Coding since', value: '2023' },
  {
    label: 'Stack',
    value:
      'TypeScript, Python, React, Next.js, Tailwind CSS, Node.js, FastAPI, Postgres, Motion, GSAP',
  },
  { label: 'AI', value: 'LangChain, LangGraph, RAG, pgvector' },
] as const

export default function AboutPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 sm:px-8">
      <RedesignNavbar />

      <main className="flex-1">
        {/* Intro */}
        <section
          aria-labelledby="about-heading"
          className="pt-10 pb-8 sm:pt-14 sm:pb-10"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
            <div className="flex items-center gap-3.5 sm:flex-col sm:items-start sm:gap-3">
              <SlashAvatar
                className="bg-surface ring-border relative size-14 shrink-0 rounded-xl ring-1 sm:size-15"
                src={ARYAN_IMAGE}
                alt="Portrait of Aryan"
                sizes="60px"
                priority
              />
              <div>
                <h1
                  id="about-heading"
                  className="font-display text-foreground text-base font-semibold tracking-tight sm:text-lg"
                >
                  About
                </h1>
                <p className="text-muted mt-0.5 text-xs">
                  From the mountains to AI.
                </p>
              </div>
            </div>

            <div className="text-muted space-y-4 text-sm leading-relaxed sm:text-[15px]">
              <p className="text-foreground font-medium">
                I&apos;m Aryan, an AI engineer and student from Himachal Pradesh,
                now studying AI &amp; ML at CGC University in Mohali.
              </p>
              <p>
                I build AI-powered applications, autonomous agents, and the
                interfaces around them.
              </p>
              <div className="pt-1">
                <Link
                  href="/"
                  className="text-muted hover:text-accent focus-visible:outline-accent inline-flex items-center gap-1.5 rounded text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <IconArrowLeft aria-hidden="true" size={13} stroke={1.75} />
                  <span>Back home</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Story */}
        <section
          aria-labelledby="story-heading"
          className="border-border/50 border-t py-8 sm:py-10"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
            <div>
              <h2
                id="story-heading"
                className="text-muted text-sm font-normal"
              >
                Story
              </h2>
            </div>

            <div className="text-muted max-w-[65ch] space-y-6 text-sm leading-relaxed sm:text-[15px]">
              <div className="space-y-2">
                <h3 className="text-foreground font-medium">
                  Mountains &amp; orchards
                </h3>
                <p>
                  I was born in 2008 in{' '}
                  <span className="text-foreground font-medium">Rampur</span>,
                  in Shimla district,{' '}
                  <span className="text-foreground font-medium">
                    Himachal Pradesh
                  </span>
                  . Mountains and apple orchards were the background of my
                  childhood.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-foreground font-medium">
                  Wanted backend, skipped the styling
                </h3>
                <p>
                  I started coding in 2023, in class 11, with HTML, CSS, and
                  JavaScript. Then I learned backend first, with Express,
                  Node.js, and MongoDB. I wanted to be a backend developer, and
                  I honestly hated frontend.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-foreground font-medium">
                  Then one video changed it
                </h3>
                <p>
                  Then I watched one video: how to build an Awwwards-level
                  website with just HTML, CSS, and JavaScript. That&apos;s where
                  I first saw{' '}
                  <span className="text-foreground font-medium">GSAP</span>, and
                  that was the moment I fell for frontend. I started caring
                  about how things look and move, and studied{' '}
                  <span className="text-foreground font-medium">
                    design theory
                  </span>
                  , color theory, and typography.
                </p>
                <p>
                  Now I&apos;m building my own UI library. I was bad at drawing
                  and bad at design, and yes, every scribble on this site is my
                  best attempt at fixing that.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-foreground font-medium">
                  What I&apos;m doing now
                </h3>
                <p>
                  I&apos;m in my second year of B.Tech in AI &amp; ML. Right now
                  I&apos;m building{' '}
                  <Link
                    href="/projects/ace"
                    className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent inline rounded-sm px-1.5 py-0.5 font-medium underline decoration-wavy underline-offset-4 transition-colors duration-150"
                  >
                    Ace AI
                  </Link>
                  ,{' '}
                  <Link
                    href="/projects/istmx-interfaces"
                    className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent inline rounded-sm px-1.5 py-0.5 font-medium underline decoration-wavy underline-offset-4 transition-colors duration-150"
                  >
                    istmX Interfaces
                  </Link>
                  , and{' '}
                  <Link
                    href="/projects/istmx-ui"
                    className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent inline rounded-sm px-1.5 py-0.5 font-medium underline decoration-wavy underline-offset-4 transition-colors duration-150"
                  >
                    istmX UI
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section
          aria-labelledby="timeline-heading"
          className="border-border/50 border-t py-8 sm:py-10"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
            <div>
              <h2
                id="timeline-heading"
                className="text-muted text-sm font-normal"
              >
                Timeline
              </h2>
            </div>

            <ul className="space-y-3">
              {TIMELINE.map((item, index) => (
                <li
                  key={`${item.year}-${index}`}
                  className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <span className="text-muted w-14 shrink-0 font-mono text-xs tabular-nums">
                    {item.year}
                  </span>
                  <span className="text-foreground/90 text-sm leading-relaxed sm:text-[15px]">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Details */}
        <section
          aria-labelledby="details-heading"
          className="border-border/50 border-t py-8 sm:py-10"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
            <div>
              <h2
                id="details-heading"
                className="text-muted text-sm font-normal"
              >
                Details
              </h2>
            </div>

            <dl className="space-y-3">
              {DETAILS.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <dt className="text-muted w-24 shrink-0 text-xs font-medium">
                    {item.label}
                  </dt>
                  <dd className="text-foreground/90 text-sm leading-relaxed sm:text-[15px]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Links */}
        <section
          aria-labelledby="links-heading"
          className="border-border/50 border-t py-8 sm:py-10"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[180px_1fr]">
            <div>
              <h2 id="links-heading" className="text-muted text-sm font-normal">
                Elsewhere
              </h2>
            </div>

            <div>
              <SocialDoodleRow className="flex items-center gap-1.5 pb-6" />
            </div>
          </div>
        </section>
      </main>

      <RedesignFooter />
      <ProgressiveBlur />
      <PixelCat />
    </div>
  )
}
