import Image from 'next/image'
import Link from 'next/link'
import SlashAvatar from './SlashAvatar'
import { AnimatedText } from '@/components/ui/animated-text'
import { TitleScribbleUnderline } from './EditorialMarks'
import HeroCatBadge from './HeroCatBadge'
import IndiaClock from './IndiaClock'
import MarginScribbles from './MarginScribbles'
import { TechIcon, type TechIconName } from './icons'

const FULL_STACK_TECH: { name: string; icon: TechIconName }[] = [
  { name: 'TypeScript', icon: 'TypeScript' },
  { name: 'React', icon: 'React' },
  { name: 'Next.js', icon: 'Next.js' },
  { name: 'Express', icon: 'Express.js' },
  { name: 'React Native', icon: 'React Native' },
  { name: 'Expo', icon: 'Expo' },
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
  technologies: typeof FULL_STACK_TECH
}) {
  return technologies.map((technology, index) => (
    <span key={technology.name}>
      <span className="bg-surface/75 text-foreground/90 inline-flex items-center gap-1 rounded px-1.5 py-0.5 align-baseline text-[13px] leading-4 font-medium">
        <TechIcon name={technology.icon} className="size-3.5 shrink-0" />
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

export default function IntroHero() {
  return (
    <section
      aria-labelledby="hero-name"
      className="relative isolate pt-10 pb-6 sm:pt-14 sm:pb-8"
    >
      <MarginScribbles section="hero" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden select-none [mask-image:linear-gradient(to_bottom,black_38%,transparent_100%)]"
      >
        <div className="relative h-full w-full [mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)]">
          <Image
            src="/hero-scribble.jpg"
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 700px"
            className="object-cover object-[50%_38%] opacity-30 dark:opacity-35"
          />
        </div>
      </div>

      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-4 sm:flex-nowrap sm:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <SlashAvatar
              className="bg-surface ring-border relative size-16 shrink-0 rounded-2xl shadow-sm ring-1 sm:size-20"
              src="https://ui.istmx.xyz/assets/devs/aryan.jpg"
              alt="Portrait of Aryan (istmX)"
              sizes="(max-width: 640px) 64px, 80px"
              priority
            />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  id="hero-name"
                  className="font-display text-foreground relative inline-block text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                  <span>Aryan</span>
                  <TitleScribbleUnderline />
                </h1>
                <a
                  href="https://github.com/istmX"
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-muted hover:text-accent font-mono text-xs transition-colors"
                  aria-label="Aryan on GitHub as istmX"
                >
                  @istmX
                </a>
                <HeroCatBadge />
              </div>
              <p className="text-accent mt-1 flex flex-wrap items-center gap-x-1.5 text-sm font-medium sm:text-base">
                <span className="text-muted font-normal">I&apos;m</span>
                <AnimatedText />
              </p>
            </div>
          </div>

          <div className="text-muted flex shrink-0 flex-col items-end gap-0.5 text-xs">
            <Link
              href="/about"
              title="Rampur → Mohali, India"
              className="group focus-visible:outline-accent flex items-center gap-1.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="text-accent size-3.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span className="text-foreground group-hover:text-accent font-medium transition-colors">
                India
              </span>
            </Link>
            <IndiaClock />
          </div>
        </div>

        <div
          id="about"
          className="text-muted mt-7 space-y-3.5 scroll-mt-6 text-[15px] leading-relaxed"
        >
          <p>
            I&apos;m an 18-year-old developer and student building AI-powered
            applications, autonomous AI agents, and full-stack platforms for web
            and mobile.
          </p>
          <p>
            I build across{' '}
            <InlineTechCapsules technologies={FULL_STACK_TECH} />, and use{' '}
            <InlineTechCapsules technologies={AI_TECH} /> to build AI agents and
            intelligent systems.
          </p>
          <p>
            I&apos;m interested in taking ideas from simple applications to
            systems that can actually reason, use tools, and get work done.
            Right now, I&apos;m building{' '}
            <Link
              href="/projects/istmx-interfaces"
              className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent relative inline rounded-sm px-1 py-0.5 font-medium underline decoration-wavy underline-offset-4 transition-colors"
            >
              istmX Interfaces
            </Link>
            , source-first AI engineering implementations for developers and AI
            agents, along with{' '}
            <Link
              href="/projects/istmx-ui"
              className="bg-accent/12 text-foreground decoration-accent/60 hover:decoration-accent relative inline rounded-sm px-1 py-0.5 font-medium underline decoration-wavy underline-offset-4 transition-colors"
            >
              istmX UI
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  )
}
