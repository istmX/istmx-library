'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandX,
  IconMail,
} from '@tabler/icons-react'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const SOCIALS = [
  {
    label: 'GitHub',
    hoverText: 'Follow me on GitHub',
    href: 'https://github.com/aryynx',
    icon: IconBrandGithub,
  },
  {
    label: 'X',
    hoverText: 'Follow me on X',
    href: 'https://x.com/aryyanx0',
    icon: IconBrandX,
  },
  {
    label: 'Instagram',
    hoverText: 'Follow me on IG',
    href: 'https://www.instagram.com/aryann_xf/',
    icon: IconBrandInstagram,
  },
  {
    label: 'LinkedIn',
    hoverText: "Let's connect on LinkedIn",
    href: 'https://www.linkedin.com/in/aryan-xf/',
    icon: IconBrandLinkedin,
  },
  {
    label: 'Email',
    hoverText: 'Mail me',
    href: 'mailto:xparyan68@gmail.com',
    icon: IconMail,
  },
] as const

export default function SocialDoodleRow({
  className = 'flex items-center gap-1.5 pt-1 pb-6',
}: {
  className?: string
}) {
  const prefersReducedMotion = useReducedMotion()
  const [hoveredSocial, setHoveredSocial] = useState<string | null>(null)

  return (
    <div className={className}>
      {SOCIALS.map((item) => {
        const Icon = item.icon
        const isMail = item.href.startsWith('mailto:')
        const isHovered = hoveredSocial === item.label

        return (
          <div
            key={item.label}
            className="relative"
            onMouseEnter={() => setHoveredSocial(item.label)}
            onMouseLeave={() =>
              setHoveredSocial((prev) => (prev === item.label ? null : prev))
            }
          >
            <a
              href={item.href}
              target={isMail ? undefined : '_blank'}
              rel={isMail ? undefined : 'noreferrer'}
              aria-label={item.hoverText}
              onFocus={() => setHoveredSocial(item.label)}
              onBlur={() =>
                setHoveredSocial((prev) => (prev === item.label ? null : prev))
              }
              className="text-muted hover:bg-foreground/[0.06] hover:text-foreground dark:hover:bg-foreground/[0.1] focus-visible:outline-accent inline-flex size-8 items-center justify-center rounded-lg transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Icon aria-hidden="true" size={16} stroke={1.75} />
            </a>

            <AnimatePresence>
              {isHovered && (
                <motion.div
                  aria-hidden="true"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: -4 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -2 }
                  }
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="pointer-events-none absolute top-[calc(100%+4px)] left-1/2 z-30 flex -translate-x-1/2 flex-col items-center whitespace-nowrap select-none"
                >
                  <svg
                    viewBox="0 0 22 18"
                    fill="none"
                    className="text-accent h-4 w-5 overflow-visible"
                  >
                    <motion.path
                      d="M11 17C7 13 7 7 11 2"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                    />
                    <motion.path
                      d="M7.5 5.8L11.2 1.8L14.5 6"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: 0.2,
                        delay: prefersReducedMotion ? 0 : 0.12,
                        ease: EASE_OUT,
                      }}
                    />
                  </svg>
                  <span className="font-[family-name:var(--font-handwriting)] text-foreground mt-0.5 text-[15px] leading-none">
                    {item.hoverText}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
