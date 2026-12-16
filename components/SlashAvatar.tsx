'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import styles from './SlashAvatar.module.css'

const DECORATION = '/hologram-dragon.apng'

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
    const updateVisibility = () =>
      setPageVisible(document.visibilityState === 'visible')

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
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
      {animate && (
        <div className={styles.action} aria-hidden="true">
          <Image
            src={DECORATION}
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
