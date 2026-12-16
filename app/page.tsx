import type { Metadata } from 'next'
import RedesignNavbar from '@/components/navbar'
import RedesignHero from '@/components/hero'
import RedesignExperience from '@/components/experience'
import RedesignProjects from '@/components/projects'
import RedesignWriting from '@/components/writing'
import RedesignComponents from '@/components/components'
import RedesignGitHub from '@/components/github'
import RedesignSponsors from '@/components/sponsors'
import RedesignTestimonials from '@/components/testimonials'
import RedesignTech from '@/components/stack'
import RedesignQuote from '@/components/quote'
import RedesignFooter from '@/components/footer'
import ProgressiveBlur from '@/components/progressive-blur'
import PixelCat from '@/components/PixelCat'

export const metadata: Metadata = {
  title: 'Aryan | AI Engineer & Full-Stack Developer',
  description:
    'Aryan is an Indian AI engineer and full-stack developer building web apps, autonomous AI agents, and open-source developer tools.',
  alternates: { canonical: '/' },
}

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 sm:px-8">
      <RedesignNavbar />

      <main className="flex-1">
        <RedesignHero />
        <RedesignExperience />
        <RedesignProjects />
        <RedesignWriting />
        <RedesignComponents />
        <RedesignGitHub />
        <RedesignSponsors />
        <RedesignTestimonials />
        <RedesignTech />
        <RedesignQuote />
      </main>

      <RedesignFooter />

      <ProgressiveBlur />
      <PixelCat />
    </div>
  )
}
