'use client'

import { useState } from 'react'
import Button from '@/components/ui/button'
import CatSprite from './CatSprite'
import styles from './MigrationBanner.module.css'

const lines = [
  'We moved! I picked the new place because it has excellent boxes.',
  'New home: ui.istmx.xyz. I call the sunny spot by the window.',
  'Components, pages, shaders… so much to sniff. Come see!',
]

export default function MigrationBanner() {
  const [line, setLine] = useState(0)

  return (
    <main className={styles.page}>
      <p className={styles.address}><s>istmx-ui.vercel.app</s><span aria-hidden="true"> → </span><b>ui.istmx.xyz</b></p>
      <h1>We moved<br />from <s>here</s><br />to <a href="https://ui.istmx.xyz">here.</a></h1>
      <Button href="https://ui.istmx.xyz" variant="primary" size="lg" className={styles.visit}>
        Visit the new home
      </Button>
      <button className={styles.cat} onClick={() => setLine((line + 1) % lines.length)} aria-label="Ask the cat what changed">
        <CatSprite anim="idle" animated />
      </button>
      <p className={styles.catSays} aria-live="polite">“{lines[line]}”</p>
    </main>
  )
}
