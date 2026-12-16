'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import {
  IconBrandGithub,
  IconMenu2,
  IconX,
  IconArrowUpRight,
  IconSun,
  IconMoon,
} from '@tabler/icons-react'

const NAV_LINKS = [
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Components', href: '/#components' },
  { label: 'Writing', href: '/blogs' },
] as const

const SPRING = {
  type: 'spring',
  stiffness: 460,
  damping: 34,
  mass: 0.8,
} as const

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const THEME_EVENT = 'istmx-theme-change'

function isNavItemActive(pathname: string, href: string) {
  if (href.startsWith('/#')) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener(THEME_EVENT, onStoreChange)
  window.addEventListener('storage', onStoreChange)
  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange)
    window.removeEventListener('storage', onStoreChange)
  }
}

function getThemeSnapshot(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ||
    document.documentElement.dataset.theme === 'dark'
    ? 'dark'
    : 'light'
}

function getServerThemeSnapshot(): 'light' | 'dark' {
  return 'light'
}

function applyDocumentTheme(next: 'light' | 'dark') {
  document.documentElement.dataset.theme = next
  document.documentElement.classList.toggle('dark', next === 'dark')
  try {
    window.localStorage.setItem('istmx-theme', next)
  } catch {
    // Theme persistence is optional when storage is unavailable.
  }
  window.dispatchEvent(new Event(THEME_EVENT))
}

export default function RedesignNavbar() {
  const pathname = usePathname()
  const prefersReducedMotion = useReducedMotion()
  const [hoveredHref, setHoveredHref] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  )

  const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = theme === 'dark' ? 'light' : 'dark'

    const supportsViewTransition =
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      !prefersReducedMotion

    if (!supportsViewTransition) {
      applyDocumentTheme(next)
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    const transition = document.startViewTransition(() => {
      applyDocumentTheme(next)
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 380,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
  }

  return (
    <header className="relative z-40 w-full pt-5 sm:pt-7">
      <div className="relative flex h-10 items-center justify-between">
        {/* Left: Name */}
        <Link
          href="/"
          onClick={() => {
            setMobileOpen(false)
            if (pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          }}
          className="focus-visible:outline-accent font-display text-foreground hover:text-foreground/75 -ml-1.5 rounded-md px-1.5 py-1 text-[15px] font-semibold tracking-tight transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base"
        >
          Aryan
        </Link>

        {/* Right: 4 Nav Links + Theme Toggle + GitHub Icon (+ Curly Doodle) */}
        <div className="flex items-center gap-1">
          <nav aria-label="Primary navigation" className="hidden sm:block">
            <ul
              onMouseLeave={() => setHoveredHref(null)}
              className="flex items-center gap-0.5"
            >
              {NAV_LINKS.map((item) => {
                const isActive = isNavItemActive(pathname, item.href)
                const isHighlighted = hoveredHref
                  ? hoveredHref === item.href
                  : isActive

                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      onMouseEnter={() => setHoveredHref(item.href)}
                      className={`focus-visible:outline-accent relative z-10 inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isHighlighted
                          ? 'text-foreground'
                          : 'text-muted hover:text-foreground'
                      }`}
                    >
                      {isHighlighted && (
                        <motion.span
                          layoutId="redesign-nav-pill"
                          transition={
                            prefersReducedMotion ? { duration: 0 } : SPRING
                          }
                          className="bg-foreground/[0.06] ring-foreground/[0.07] dark:bg-foreground/[0.1] dark:ring-foreground/[0.1] absolute inset-0 -z-10 rounded-lg ring-1 ring-inset"
                        />
                      )}
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="bg-border/70 mx-1 hidden h-4 w-px sm:block" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="text-muted hover:bg-foreground/[0.06] hover:text-foreground dark:hover:bg-foreground/[0.1] focus-visible:outline-accent inline-flex size-8 items-center justify-center rounded-lg transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span
              className="t-icon-swap"
              data-state={theme === 'dark' ? 'a' : 'b'}
              aria-hidden="true"
            >
              <span className="t-icon" data-icon="a">
                <IconSun size={16} stroke={1.75} />
              </span>
              <span className="t-icon" data-icon="b">
                <IconMoon size={16} stroke={1.75} />
              </span>
            </span>
          </button>

          <div className="relative flex items-center">
            <a
              href="https://github.com/aryynx/portfolio-aryan"
              target="_blank"
              rel="noreferrer"
              aria-label="Star on GitHub"
              title="Star on GitHub"
              className="text-muted hover:bg-foreground/[0.06] hover:text-foreground dark:hover:bg-foreground/[0.1] focus-visible:outline-accent inline-flex size-8 items-center justify-center rounded-lg transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconBrandGithub aria-hidden="true" size={16} stroke={1.75} />
            </a>

            {/* Curly SVG arrow + star doodle pointing up-left to GitHub */}
            <div
              aria-hidden="true"
              className="text-muted/85 pointer-events-none absolute top-[calc(100%-4px)] left-[calc(100%+2px)] hidden items-end gap-1 whitespace-nowrap select-none xl:flex"
            >
              <svg
                viewBox="0 0 42 28"
                fill="none"
                className="text-accent/85 -mb-0.5 h-6 w-9 shrink-0 overflow-visible"
              >
                {/* Curly loop-de-loop path pointing up-left toward the GitHub icon */}
                <path
                  d="M40 23C32 25 22 23 20 16C18 10 25 8 27 13C29 18 19 20 11 13C7 9.5 4.5 6 3 2.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2.5 8L2.6 2.1L8.2 4.2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex translate-y-2 items-center gap-1">
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="text-accent/90 size-3 shrink-0"
                >
                  <path
                    d="M8 1.5l1.9 4.1 4.5.5-3.3 3.1.9 4.4L8 11.4l-4 2.2.9-4.4L1.6 6.1l4.5-.5L8 1.5Z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="font-[family-name:var(--font-handwriting)] text-[15px] leading-none">
                  star on github
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="text-foreground hover:bg-foreground/[0.06] dark:hover:bg-foreground/[0.1] focus-visible:outline-accent inline-flex size-8 items-center justify-center rounded-lg transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 sm:hidden"
          >
            {mobileOpen ? (
              <IconX aria-hidden="true" size={16} stroke={1.75} />
            ) : (
              <IconMenu2 aria-hidden="true" size={16} stroke={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.96, y: -4 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: -4 }
            }
            transition={{ duration: 0.16, ease: EASE_OUT }}
            style={{ transformOrigin: 'top right' }}
            className="bg-background/95 border-border/80 mt-2 rounded-xl border p-1.5 shadow-[0_12px_32px_-8px_oklch(0_0_0/0.12)] backdrop-blur-md sm:hidden"
          >
            <ul className="flex flex-col gap-0.5">
              {NAV_LINKS.map((item) => {
                const isActive = isNavItemActive(pathname, item.href)

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`focus-visible:outline-accent flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isActive
                          ? 'bg-foreground/[0.06] text-foreground dark:bg-foreground/[0.1]'
                          : 'text-muted hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-foreground/[0.06]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <IconArrowUpRight
                        aria-hidden="true"
                        size={14}
                        stroke={1.75}
                        className="text-muted/60"
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
