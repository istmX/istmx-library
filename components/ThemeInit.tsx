'use client'

import { useEffect } from 'react'

export default function ThemeInit() {
  useEffect(() => {
    document.documentElement.dataset.theme = 'light'
    try {
      window.localStorage.setItem('istmx-theme', 'light')
    } catch {
      // Theme persistence is optional when storage is unavailable.
    }
  }, [])

  return null
}
