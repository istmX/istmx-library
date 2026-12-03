'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import styles from './SlashAvatar.module.css'

const DECORATIONS = [
  '/cyber-katana.apng',
  '/hologram-dragon.apng',
  '/Wraithling_1516559294819074088.apng',
] as const
const LAST_DECORATION_KEY = 'istmx-avatar-decoration'
const FIVE_HOURS = 5 * 60 * 60 * 1000
const ONE_HOUR = 60 * 60 * 1000

type SlashAvatarProps = {
  src: string
  alt?: string
  className?: string
  sizes?: string
  priority?: boolean
}

export default function SlashAvatar({
  src,
  alt = '',
  className = 'relative block aspect-square w-24 rounded-xl',
  sizes = '96px',
  priority = false,
}: SlashAvatarProps) {
  const avatarRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [decoration, setDecoration] = useState<(typeof DECORATIONS)[number] | null>(null)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true

    let previous: string | null = null
    try {
      previous = window.localStorage.getItem(LAST_DECORATION_KEY)
    } catch {
      // Storage may be unavailable; a random selection still works for this visit.
    }

    const chooseNext = (current: string | null) => {
      if (current === null) {
        return DECORATIONS[Math.floor(Math.random() * DECORATIONS.length)]
      }
      const currentIndex = DECORATIONS.indexOf(current as (typeof DECORATIONS)[number])
      if (currentIndex < 0) return DECORATIONS[0]
      return DECORATIONS[(currentIndex + 1) % DECORATIONS.length]
    }
    const next = chooseNext(previous)
    setDecoration(next)
    try {
      window.localStorage.setItem(LAST_DECORATION_KEY, next)
    } catch {
      // Keep the in-memory selection when storage is unavailable.
    }
  }, [])

  useEffect(() => {
    if (!decoration) return

    const rotation = window.setTimeout(() => {
      const currentIndex = DECORATIONS.indexOf(decoration)
      const next = DECORATIONS[(currentIndex + 1) % DECORATIONS.length]
      setDecoration(next)
      try {
        window.localStorage.setItem(LAST_DECORATION_KEY, next)
      } catch {
        // Keep the in-memory rotation when storage is unavailable.
      }
    }, FIVE_HOURS + Math.random() * ONE_HOUR)

    return () => window.clearTimeout(rotation)
  }, [decoration])

  useEffect(() => {
    const avatar = avatarRef.current
    if (!avatar) return

    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    )
    observer.observe(avatar)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReducedMotion(motionQuery.matches)
    const updateVisibility = () => setPageVisible(document.visibilityState === 'visible')

    updateMotion()
    updateVisibility()
    motionQuery.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      motionQuery.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])

  const animate = inView && pageVisible && !reducedMotion
  return (
    <div ref={avatarRef} className={`${styles.avatar} ${className}`}>
      <div className={styles.portrait}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
      {animate && decoration && (
        <div className={styles.action} aria-hidden="true">
          <Image
            key={decoration}
            src={decoration}
            alt=""
            fill
            sizes={sizes}
            unoptimized
            className={styles.decoration}
          />
        </div>
      )}
    </div>
  )
}
