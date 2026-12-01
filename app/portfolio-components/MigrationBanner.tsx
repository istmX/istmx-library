'use client'

import { useEffect, useState } from 'react'
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid'
import Button from '@/components/ui/button'
import CatSprite, { type CatSpritePose } from './CatSprite'
import { SITE_URL } from './site'
import styles from './MigrationBanner.module.css'

const UI_LIBRARY_URL = 'https://ui.istmx.xyz'

const positions = [
  'col-span-12 row-start-1 min-h-72 lg:col-start-1 lg:col-span-7 lg:row-span-2 lg:min-h-0',
  'col-span-12 row-start-2 min-h-32 sm:col-span-6 lg:col-start-8 lg:col-span-5 lg:row-start-1 lg:min-h-0',
  'col-span-6 min-h-28 lg:col-start-8 lg:col-span-2 lg:row-start-2 lg:min-h-0',
  'col-span-6 min-h-28 lg:col-start-10 lg:col-span-3 lg:row-start-2 lg:min-h-0',
  'col-span-6 min-h-28 lg:col-start-1 lg:col-span-3 lg:row-start-3 lg:min-h-0',
  'col-span-6 min-h-28 lg:col-start-4 lg:col-span-3 lg:row-start-3 lg:min-h-0',
  'col-span-6 min-h-24 lg:col-start-7 lg:col-span-3 lg:row-start-3 lg:min-h-0',
  'col-span-6 min-h-24 lg:col-start-10 lg:col-span-3 lg:row-start-3 lg:min-h-0',
]

const quips = [
  'This way. I checked the boxes.',
  'New home. Same excellent nap spots.',
  'The shaders are shiny. I approved them.',
]

export default function MigrationBanner() {
  const [quip, setQuip] = useState(0)
  const [pose, setPose] = useState<CatSpritePose>('idle')
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (pose !== 'happy') return
    const timeout = window.setTimeout(() => setPose('idle'), 1100)
    return () => window.clearTimeout(timeout)
  }, [pose])

  return (
    <section className={styles.viewport} aria-label="ISTMX UI moved">
      <div className={styles.layout}>
        <header className={styles.topline}>
          <span>ISTMX UI</span>
          <span><s>istmx-ui.vercel.app</s> <span aria-hidden="true">-&gt;</span> <b>ui.istmx.xyz</b></span>
        </header>

        <BentoGrid
          className={styles.bento}
          gridClassName="relative z-10 grid grid-cols-12 gap-2.5 sm:gap-3 lg:grid-rows-[minmax(220px,1.2fr)_minmax(150px,0.8fr)_minmax(110px,0.55fr)]"
          cols={12}
          gap=""
          gradient={false}
          positions={positions}
        >
          <BentoCard
            title={<span className="block text-[clamp(3rem,7vw,6rem)] leading-[0.92] tracking-[-0.075em]">Your next<br />UI starts here.</span>}
            description="ISTMX UI has a new home, with more room for components, pages, interactions and shaders."
            animate={false}
            gradient={false}
            innerClassName={`!justify-center !rounded-none !border-0 !bg-transparent ${styles.welcomeInner}`}
            className={styles.tile}
          >
            <span className={styles.eyebrow}>We moved house</span>
            <Button href={UI_LIBRARY_URL} variant="outline" size="sm" className="relative z-10 mt-2 !rounded-none">
              Visit the new home
            </Button>
          </BentoCard>

          <BentoCard
            title={`“${quips[quip]}”`}
            animate={false}
            gradient={false}
            innerClassName="!rounded-none !border-0 !bg-transparent"
            className={styles.tile}
          >
            <Button
              className={styles.cat}
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuip((current) => (current + 1) % quips.length)
                setPose('happy')
              }}
              aria-label="Pat the cat for directions"
            >
              <span className={styles.catSprite}><CatSprite anim={pose} animated={!reducedMotion} /></span>
              <span>tap for directions</span>
            </Button>
          </BentoCard>

          <BentoCard title="Components" description="Small pieces, ready to build with." href={`${UI_LIBRARY_URL}/components`} animate={false} gradient={false} innerClassName="!rounded-none !border-0 !bg-transparent" className={styles.tile} />
          <BentoCard title="Pages" description="Full page starting points." href={`${UI_LIBRARY_URL}/pages`} animate={false} gradient={false} innerClassName="!rounded-none !border-0 !bg-transparent" className={styles.tile} />
          <BentoCard title="Interactions" description="UI with a little life in it." href={`${UI_LIBRARY_URL}/interactions`} animate={false} gradient={false} innerClassName="!rounded-none !border-0 !bg-transparent" className={styles.tile} />
          <BentoCard title="Shaders" description="WebGL effects and experiments." href={`${UI_LIBRARY_URL}/shaders`} animate={false} gradient={false} innerClassName="!rounded-none !border-0 !bg-transparent" className={styles.tile} />

          <BentoCard title="The toolkit" animate={false} gradient={false} innerClassName="!rounded-none !border-0 !bg-transparent" className={styles.tile}>
            <div className={styles.toolList}><span>ISTMX CLI</span><span>shadcn CLI</span><span>MCP</span></div>
          </BentoCard>
          <BentoCard title="Blocks & more" href={`${UI_LIBRARY_URL}/blocks`} animate={false} gradient={false} innerClassName="!rounded-none !border-0 !bg-transparent" className={styles.tile} />
        </BentoGrid>

        <footer className={styles.footer}>
          <a href={SITE_URL}>Back to istmx.xyz</a>
          <span>Same builder. New address.</span>
        </footer>
      </div>
    </section>
  )
}
