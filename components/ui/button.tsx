'use client'

import * as React from 'react'
import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react'
import { cn } from '@/lib/utils'

const buttonVariants = {
  primary:
    'text-white border-[#1d4ed8] ' +
    'bg-[linear-gradient(to_bottom,#3b82f6,#2563eb)] ' +
    'hover:brightness-110 transition-[filter,opacity] ' +
    'shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_2px_8px_rgba(37,99,235,0.32)] ' +
    'dark:border-[#3b82f6]/80 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.38),inset_0_-1px_0_rgba(0,0,0,0.2),0_2px_10px_rgba(37,99,235,0.45)]',

  secondary:
    'text-foreground border-[var(--button-border)] ' +
    'bg-[linear-gradient(to_bottom,var(--button-surface-top),var(--button-surface-bottom))] ' +
    'shadow-[inset_0_0_0_1px_var(--effect-white-full)] ' +
    'hover:bg-surface hover:border-[var(--button-border-hover)]',

  outline:
    'bg-transparent text-foreground border-[var(--button-border)] ' +
    'hover:bg-muted hover:border-[var(--button-border-hover)]',

  ghost:
    'bg-transparent text-foreground border-transparent ' +
    'hover:bg-muted',

  destructive:
    'text-white border-[color:color-mix(in_oklab,var(--status-error)_78%,black)] ' +
    'bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--status-error)_86%,white),var(--status-error))] ' +
    'shadow-[inset_0_0_0_1.5px_var(--effect-white-24),inset_0_3px_0_var(--effect-white-10)] ' +
    'hover:brightness-105',

  link:
    'bg-transparent text-foreground border-transparent underline-offset-4 ' +
    'hover:underline',
} as const

const buttonSizes = {
  sm: 'h-8 px-3.5 text-xs rounded-lg border',
  md: 'h-10 px-4 text-sm rounded-xl border',
  lg: 'h-12 px-6 text-base rounded-xl border-2',
  icon: 'h-10 w-10 rounded-xl border',
} as const

type ButtonVariant = keyof typeof buttonVariants
type ButtonSize = keyof typeof buttonSizes

type ButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  children?: React.ReactNode
  color?: string
  variant?: ButtonVariant
  size?: ButtonSize
  width?: number | string | 'full'
  loading?: boolean
  loadingText?: React.ReactNode
  feedback?: 'success' | 'error' | null
  feedbackText?: React.ReactNode
  loadingIcon?: React.ReactNode
  successIcon?: React.ReactNode
  errorIcon?: React.ReactNode
  asChild?: boolean
}

const DefaultSpinner = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 animate-spin motion-reduce:animate-none">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
  </svg>
)

const DefaultCheckIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none">
    <path d="m5 12 4.5 4.5L19 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
  </svg>
)

const DefaultXIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none">
    <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
  </svg>
)

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      style,
      children,
      color,
      variant = 'primary',
      size = 'md',
      width,
      loading = false,
      loadingText,
      feedback = null,
      feedbackText,
      loadingIcon,
      successIcon,
      errorIcon,
      type = 'button',
      disabled,
      ...props
    },
    ref,
  ) => {
    const resolvedWidth = width === 'full' ? '100%' : width
    const isDisabled = disabled || loading
    const status = loading ? 'loading' : feedback

    const LoadingIcon = loadingIcon ?? <DefaultSpinner />
    const SuccessIcon = successIcon ?? <DefaultCheckIcon />
    const ErrorIcon = errorIcon ?? <DefaultXIcon />

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        whileHover={isDisabled ? undefined : { y: -1 }}
        whileTap={isDisabled ? undefined : { y: 2, scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        style={
          {
            ...(color ? { '--brand': color } : {}),
            ...(resolvedWidth ? { width: resolvedWidth } : {}),
            ...style,
            ...(feedback === 'error'
              ? {
                  background: 'linear-gradient(to bottom, var(--status-error-soft), var(--status-error-soft-strong))',
                  borderColor: 'var(--status-error-deep)',
                  color: 'var(--status-error-strong)',
                }
              : {}),
          } as React.CSSProperties
        }
        className={cn(
          'inline-flex select-none items-center justify-center whitespace-nowrap font-medium tracking-tight cursor-pointer',
          'outline-none transition-[background-color,border-color,filter] duration-150',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--brand)]',
          'disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none',
          buttonVariants[variant],
          buttonSizes[size],
          className,
        )}
        {...props}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status && (
            <motion.span
              key={status}
              role={feedback === 'error' ? 'alert' : 'status'}
              aria-live="polite"
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0, scale: 0.85, y: 3 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: -3 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              {loading ? LoadingIcon : feedback === 'success' ? SuccessIcon : ErrorIcon}
              {loading
                ? (loadingText ?? children)
                : (feedbackText ?? children)}
            </motion.span>
          )}
        </AnimatePresence>
        {!status && children}
      </motion.button>
    )
  },
)

Button.displayName = 'Button'

export { Button, buttonVariants, buttonSizes }
export type { ButtonProps, ButtonVariant, ButtonSize }
