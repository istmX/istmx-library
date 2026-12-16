import type { Metadata } from 'next'
import RedesignNavbar from '@/components/new componest/RedesignNavbar'
import RedesignHero from '@/components/new componest/RedesignHero'
import RedesignExperience from '@/components/new componest/RedesignExperience'
import RedesignProjects from '@/components/new componest/RedesignProjects'
import RedesignWriting from '@/components/new componest/RedesignWriting'
import RedesignComponents from '@/components/new componest/RedesignComponents'
import RedesignGitHub from '@/components/new componest/RedesignGitHub'
import RedesignSponsors from '@/components/new componest/RedesignSponsors'
import RedesignTestimonials from '@/components/new componest/RedesignTestimonials'
import RedesignTech from '@/components/new componest/RedesignTech'
import RedesignFooter from '@/components/new componest/RedesignFooter'
import ProgressiveBlur from '@/components/new componest/ProgressiveBlur'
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
      </main>

      <RedesignFooter />

      <ProgressiveBlur />
      <PixelCat />
    </div>
  )
}
