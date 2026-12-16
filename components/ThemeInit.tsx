'use client'

import { useEffect } from 'react'

export default function ThemeInit() {
  useEffect(() => {
    let theme: 'light' | 'dark' = 'light'
    try {
      const saved = window.localStorage.getItem('istmx-theme')
      if (saved === 'dark' || saved === 'light') {
        theme = saved
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        theme = 'dark'
      }
    } catch {
      // Theme persistence is optional when storage is unavailable.
    }

    document.documentElement.dataset.theme = theme
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [])

  return null
}
