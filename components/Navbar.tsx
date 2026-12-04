'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconBrandGithub } from '@tabler/icons-react'
import MobileMenuDock from '@/components/ui/mobile-menu-dock'
import { SITE_SEARCH_ITEMS } from './component-search-data'

const NAV_ITEMS = [
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Components', href: '/#components' },
  { label: 'Writing', href: '/blogs' },
]

function Navbar() {
  const pathname = usePathname()

  return (
    <header className="border-border relative z-30 w-full border-b pt-7 pb-4 sm:pt-9 sm:pb-4">
      <nav
        aria-label="Main navigation"
        className="flex items-center justify-between gap-4"
      >
        <Link
          href="/"
          scroll={true}
          onClick={() => {
            if (pathname === '/')
              window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="font-display text-foreground hover:text-accent focus-visible:outline-accent text-base font-semibold tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-lg"
        >
          Aryan
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <ul className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(`${item.href}/`))

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`focus-visible:outline-accent inline-flex rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      isActive
                        ? 'bg-accent/10 text-accent'
                        : 'text-muted hover:bg-surface/70 hover:text-foreground'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="relative ml-1 flex items-center">
            <a
              href="https://github.com/istmX/istmx-library"
              target="_blank"
              rel="noreferrer"
              aria-label="Star on GitHub"
              title="Star on GitHub"
              className="border-border text-muted hover:text-accent focus-visible:outline-accent inline-flex size-8 items-center justify-center rounded-md border transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconBrandGithub aria-hidden="true" size={16} stroke={1.75} />
            </a>

            <div
              aria-hidden="true"
              className="text-muted/80 pointer-events-none absolute top-1/2 left-[calc(100%+10px)] hidden -translate-y-1/2 items-center gap-1.5 whitespace-nowrap select-none lg:flex"
            >
              <svg
                viewBox="0 0 28 16"
                fill="none"
                className="text-accent/75 h-3.5 w-6 shrink-0 overflow-visible"
              >
                <path
                  d="M26 11C18 13 10 10 3 5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <path
                  d="M7 3.5L2.5 4.8L4.5 9"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="text-accent/80 size-3 shrink-0"
              >
                <path
                  d="M8 1.5l1.9 4.1 4.5.5-3.3 3.1.9 4.4L8 11.4l-4 2.2.9-4.4L1.6 6.1l4.5-.5L8 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-[family-name:var(--font-handwriting)] text-[14px] leading-none">
                star on github
              </span>
            </div>
          </div>
        </div>
      </nav>

      <MobileMenuDock
        searchItems={SITE_SEARCH_ITEMS}
        items={NAV_ITEMS.map((item) => ({
          ...item,
          active:
            item.href === '/blogs'
              ? pathname.startsWith('/blogs')
              : pathname === item.href,
        }))}
      />
    </header>
  )
}

export default Navbar
