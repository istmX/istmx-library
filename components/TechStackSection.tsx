import TechStackPills from './TechStackPills'
import MarginScribbles from './MarginScribbles'
import type { TechIconName } from './icons'

export const TECHNOLOGIES: TechIconName[] = [
  'JavaScript',
  'TypeScript',
  'Python',
  'React',
  'Next.js',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'FastAPI',
  'Pydantic',
  'React Native',
  'Expo',
  'Lenis',
  'Motion',
  'MongoDB',
  'PostgreSQL',
  'Firebase',
  'Neon',
  'Qdrant',
  'LangChain',
  'LangGraph',
  'RAG',
  'Prisma',
  'SQLAlchemy',
  'Docker',
  'AWS',
  'Vercel',
  'Git',
  'GitHub',
]

export default function TechStackSection() {
  return (
    <section
      id="tech-stack"
      aria-labelledby="tech-stack-heading"
      className="border-border relative border-b py-10"
    >
      <MarginScribbles section="tech" />
      <div className="mb-4">
        <h2
          id="tech-stack-heading"
          className="font-display text-foreground text-lg font-semibold tracking-tight sm:text-xl"
        >
          Technologies I use
        </h2>
        <p className="text-muted font-secondary mt-1 text-sm italic">
          Tools and frameworks across AI engineering, full-stack web, mobile,
          and cloud.
        </p>
      </div>
      <TechStackPills technologies={TECHNOLOGIES} />
    </section>
  )
}
