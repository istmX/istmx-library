'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  IconArrowUp,
  IconBolt,
  IconBrain,
  IconCheck,
  IconChevronDown,
  IconMicrophone,
  IconPlus,
  IconX,
} from '@tabler/icons-react'
import { cn } from '@/lib/utils'

export type ProviderOption = {
  id: string
  name: string
  icon?: ReactNode
  color?: string
}

export type ModelDetails = {
  description: string
  contextWindow: string
  reasoningScore?: number
  speedScore?: number
  features?: string[]
}

export type ModelOption = {
  id: string
  name: string
  shortName?: string
  provider: string
  providerId: string
  icon?: ReactNode
  badge?: string
  details: ModelDetails
}

export type PromptOmnibarProps = {
  className?: string
  placeholder?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSubmit?: (payload: { prompt: string; model: ModelOption; attachments: File[] }) => void
  models?: ModelOption[]
  providers?: ProviderOption[]
  selectedModelId?: string
  onModelChange?: (model: ModelOption) => void
  onVoiceClick?: () => void
  isVoiceActive?: boolean
  onAttachClick?: () => void
  isGenerating?: boolean
  onStop?: () => void
  disabled?: boolean
}

function AnthropicIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-4', className)}>
      <path
        d="M13.8 3.5l5.9 16.5h-3.1l-1.3-3.8H8.7l-1.3 3.8H4.3l5.9-16.5h3.6zm-1.1 4.5l-2.4 6.7h4.8l-2.4-6.7z"
        fill="#D97757"
      />
    </svg>
  )
}

function OpenAIIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-4', className)}>
      <path
        d="M20.5 10.2a5.4 5.4 0 00-.4-4.2 5.5 5.5 0 00-5.3-2.7 5.4 5.4 0 00-4-1.8 5.5 5.5 0 00-5.2 3.8 5.4 5.4 0 00-3.6 2.6 5.5 5.5 0 00.7 5.9 5.4 5.4 0 00.4 4.2 5.5 5.5 0 005.3 2.7 5.4 5.4 0 004 1.8 5.5 5.5 0 005.2-3.8 5.4 5.4 0 003.6-2.6 5.5 5.5 0 00-.7-5.9zm-7.6 10.7a4.2 4.2 0 01-2.6-.9l1.3-.8a2.9 2.9 0 003.7-.9l.1.1v3.2a4.2 4.2 0 01-2.5-.7zm-5.7-2.3a4.2 4.2 0 01-1-2.6l1.3.8a2.9 2.9 0 003.6.4v.1l-2.8 1.6a4.2 4.2 0 01-1.1-.3zm-2.2-6.5a4.2 4.2 0 011.6-2.3l-.1 1.6a2.9 2.9 0 001.3 3.4l-.1.1-2.7-1.6v-1.2zm9.3-1.6l-3.3 1.9-1.3-.8 3.3-1.9 1.3.8zm1.5-1.4l-2.8-1.6a4.2 4.2 0 012.3-.6v1.4a2.9 2.9 0 00-1.8 1.4l2.3-.6zm1.7 5.4a4.2 4.2 0 01-1.6 2.3l.1-1.6a2.9 2.9 0 00-1.3-3.4l.1-.1 2.7 1.6v1.2z"
        fill="#10A37F"
      />
    </svg>
  )
}

function GeminiIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-4', className)}>
      <path
        d="M12 2C12 7.5 7.5 12 2 12C7.5 12 12 16.5 12 22C12 16.5 16.5 12 22 12C16.5 12 12 7.5 12 2Z"
        fill="#38BDF8"
      />
    </svg>
  )
}

function GrokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-4', className)}>
      <path
        d="M4 4L18 20M7 4H4L17 20H20M12 12L20 4M4 20L10 13"
        stroke="#E2E8F0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DeepSeekIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-4', className)}>
      <path
        d="M3 13C3 7.5 7.5 3 13 3C17.5 3 21 6.5 21 11C21 16 16.5 20.5 11 20.5C9 20.5 7.5 20 6 19L2 21L3 17C2.4 15.8 2 14.5 2 13"
        stroke="#0EA5E9"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="9" cy="11" r="1.5" fill="#0EA5E9" />
      <circle cx="15" cy="11" r="1.5" fill="#0EA5E9" />
    </svg>
  )
}

function QwenIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-4', className)}>
      <path
        d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
        stroke="#A855F7"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 12L20 7.5M12 12V21M12 12L4 7.5" stroke="#A855F7" strokeWidth="1.6" />
    </svg>
  )
}

function MoonshotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-4', className)}>
      <path
        d="M6 4V20M6 12L16 4M10 10L18 20"
        stroke="#06B6D4"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const DEFAULT_PROVIDERS: ProviderOption[] = [
  { id: 'anthropic', name: 'Anthropic', icon: <AnthropicIcon />, color: '#D97757' },
  { id: 'openai', name: 'OpenAI', icon: <OpenAIIcon />, color: '#10A37F' },
  { id: 'google', name: 'Google', icon: <GeminiIcon />, color: '#38BDF8' },
  { id: 'xai', name: 'xAI', icon: <GrokIcon />, color: '#E2E8F0' },
  { id: 'deepseek', name: 'DeepSeek', icon: <DeepSeekIcon />, color: '#0EA5E9' },
  { id: 'alibaba', name: 'Alibaba', icon: <QwenIcon />, color: '#A855F7' },
  { id: 'moonshot', name: 'Moonshot', icon: <MoonshotIcon />, color: '#06B6D4' },
]

export const DEFAULT_MODELS: ModelOption[] = [
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    shortName: 'Opus 5.5',
    provider: 'Anthropic',
    providerId: 'anthropic',
    icon: <AnthropicIcon />,
    details: {
      description: 'Frontier reasoning and autonomous coding with deep context mastery.',
      contextWindow: '2M context window',
      reasoningScore: 3,
      speedScore: 2,
    },
  },
  {
    id: 'gpt-6-astra',
    name: 'GPT-6 Astra',
    shortName: 'GPT-6 Astra',
    provider: 'OpenAI',
    providerId: 'openai',
    icon: <OpenAIIcon />,
    details: {
      description: "OpenAI's flagship, built for long work: code, research, the browser.",
      contextWindow: '1.05M context window',
      reasoningScore: 3,
      speedScore: 3,
    },
  },
  {
    id: 'gemini-3-1-pro',
    name: 'Gemini 3.1 Pro',
    shortName: 'Gemini 3.1',
    provider: 'Google',
    providerId: 'google',
    icon: <GeminiIcon />,
    details: {
      description: 'Next-generation multimodal powerhouse with real-time streaming audio and video.',
      contextWindow: '2M context window',
      reasoningScore: 3,
      speedScore: 3,
    },
  },
  {
    id: 'claude-fable-5-1',
    name: 'Claude Fable 5.1',
    shortName: 'Fable 5.1',
    provider: 'Anthropic',
    providerId: 'anthropic',
    icon: <AnthropicIcon />,
    details: {
      description: 'Nuanced storytelling, long-form creative prose, and emotional intelligence.',
      contextWindow: '1M context window',
      reasoningScore: 2,
      speedScore: 3,
    },
  },
  {
    id: 'grok-4-7',
    name: 'Grok 4.7',
    shortName: 'Grok 4.7',
    provider: 'xAI',
    providerId: 'xai',
    icon: <GrokIcon />,
    details: {
      description: 'Unfiltered real-time internet truth synthesis and rapid code acceleration.',
      contextWindow: '512K context window',
      reasoningScore: 2,
      speedScore: 3,
    },
  },
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek-V4-Pro',
    shortName: 'DeepSeek-V4',
    provider: 'DeepSeek',
    providerId: 'deepseek',
    icon: <DeepSeekIcon />,
    details: {
      description: 'Extreme mathematical deduction, autonomous terminal loops, and deep verification.',
      contextWindow: '1M context window',
      reasoningScore: 3,
      speedScore: 2,
    },
  },
  {
    id: 'qwen-3-8-max',
    name: 'Qwen3.8-Max',
    shortName: 'Qwen 3.8',
    provider: 'Alibaba',
    providerId: 'alibaba',
    icon: <QwenIcon />,
    details: {
      description: 'Global multilingual benchmark leader with enterprise tool orchestration.',
      contextWindow: '1M context window',
      reasoningScore: 2,
      speedScore: 3,
    },
  },
  {
    id: 'kimi-k3',
    name: 'Kimi K3',
    shortName: 'Kimi K3',
    provider: 'Moonshot',
    providerId: 'moonshot',
    icon: <MoonshotIcon />,
    details: {
      description: 'High-fidelity document comprehension with zero-loss long-tail retrieval.',
      contextWindow: '2M context window',
      reasoningScore: 2,
      speedScore: 3,
    },
  },
]

function ScoreDots({ score = 3, max = 3 }: { score?: number; max?: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <span
          key={i}
          className={cn(
            'size-1 rounded-full transition-colors',
            i < score ? 'bg-sky-400' : 'bg-neutral-600'
          )}
        />
      ))}
    </div>
  )
}

export function PromptOmnibar({
  className,
  placeholder = 'Ask anything',
  value,
  defaultValue = '',
  onChange,
  onSubmit,
  models = DEFAULT_MODELS,
  providers = DEFAULT_PROVIDERS,
  selectedModelId,
  onModelChange,
  onVoiceClick,
  isVoiceActive = false,
  onAttachClick,
  isGenerating = false,
  onStop,
  disabled = false,
}: PromptOmnibarProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const [currentModelId, setCurrentModelId] = useState<string>(
    selectedModelId || models[0]?.id || 'claude-opus-5-5'
  )
  const [isOpen, setIsOpen] = useState(false)
  const [hoveredModelId, setHoveredModelId] = useState<string | null>(null)
  const [attachments, setAttachments] = useState<File[]>([])

  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const activeValue = value !== undefined ? value : internalValue

  useEffect(() => {
    if (selectedModelId) {
      setCurrentModelId(selectedModelId)
    }
  }, [selectedModelId])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const selectedModel =
    models.find((m) => m.id === currentModelId) || models[0] || DEFAULT_MODELS[0]

  const activeHoveredModel =
    models.find((m) => m.id === (hoveredModelId || currentModelId)) || selectedModel

  const handleTextChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (value === undefined) {
      setInternalValue(val)
    }
    onChange?.(val)
  }

  const handleSelectModel = (model: ModelOption) => {
    setCurrentModelId(model.id)
    onModelChange?.(model)
    setIsOpen(false)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      triggerSubmit()
    }
    if (e.key === 'Escape' && isOpen) {
      setIsOpen(false)
    }
  }

  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments((prev) => [...prev, ...Array.from(e.target.files || [])])
      e.target.value = ''
    }
  }

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  const triggerSubmit = () => {
    if (disabled) return
    if (isGenerating) {
      onStop?.()
      return
    }
    const clean = activeValue.trim()
    if (!clean && attachments.length === 0) return

    onSubmit?.({
      prompt: clean,
      model: selectedModel,
      attachments,
    })

    if (value === undefined) {
      setInternalValue('')
    }
    setAttachments([])
  }

  const canSubmit = (activeValue.trim().length > 0 || attachments.length > 0) && !disabled

  return (
    <div className={cn('relative w-full max-w-2xl select-none', className)}>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFiles}
        tabIndex={-1}
      />

      <AnimatePresence>
        {attachments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="mb-2 flex flex-wrap gap-1.5 px-3"
          >
            {attachments.map((file, idx) => (
              <motion.div
                key={`${file.name}-${idx}`}
                layout
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1e1e24] px-2.5 py-1 text-xs text-neutral-200"
              >
                <span className="max-w-[120px] truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(idx)}
                  className="rounded-full p-0.5 text-neutral-400 hover:text-white"
                >
                  <IconX className="size-3" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={cn(
          'relative flex items-center justify-between gap-2 rounded-full border px-2.5 py-2 transition-all duration-200',
          'bg-[#19191d] border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.45)]',
          'focus-within:border-sky-500/80 focus-within:ring-2 focus-within:ring-sky-500/20',
          disabled && 'opacity-60 pointer-events-none'
        )}
      >
        <div className="flex flex-1 items-center gap-2 pl-1.5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            onClick={() => {
              if (onAttachClick) {
                onAttachClick()
              } else {
                fileInputRef.current?.click()
              }
            }}
            className="flex size-7 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Add attachment"
          >
            <IconPlus className="size-4 stroke-[2.2]" />
          </motion.button>

          <input
            ref={inputRef}
            type="text"
            value={activeValue}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 pr-0.5">
          <div className="relative" ref={dropdownRef}>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              onClick={() => {
                setIsOpen((prev) => !prev)
                setHoveredModelId(selectedModel.id)
              }}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                isOpen
                  ? 'bg-white/15 text-white'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
              )}
            >
              <div className="relative inline-flex items-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={selectedModel.id}
                    initial={{ opacity: 0, filter: 'blur(6px)', y: 3 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                    exit={{ opacity: 0, filter: 'blur(6px)', y: -3 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block"
                  >
                    {selectedModel.shortName || selectedModel.name}
                  </motion.span>
                </AnimatePresence>
              </div>

              <IconChevronDown
                className={cn(
                  'size-3.5 text-neutral-400 transition-transform duration-200',
                  isOpen && 'rotate-180 text-sky-400'
                )}
              />
            </motion.button>

            <AnimatePresence>
              {isOpen && (
                <div className="absolute right-0 top-full z-50 mt-2">
                  <div className="relative">
                    <motion.div
                      initial={{ opacity: 0, x: 12, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 12, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                      className="absolute right-full top-0 mr-3 hidden w-64 rounded-2xl border border-white/10 bg-[#16161a]/95 p-4 text-left shadow-2xl backdrop-blur-md md:block"
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeHoveredModel.id}
                          initial={{ opacity: 0, filter: 'blur(4px)' }}
                          animate={{ opacity: 1, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, filter: 'blur(4px)' }}
                          transition={{ duration: 0.16 }}
                          className="flex flex-col gap-2"
                        >
                          <div className="font-medium text-white text-sm">
                            {activeHoveredModel.name}
                          </div>
                          <p className="text-xs leading-relaxed text-neutral-400">
                            {activeHoveredModel.details.description}
                          </p>

                          <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-[11px] text-neutral-400">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-1.5" title="Reasoning capability">
                                <IconBrain className="size-3.5 text-neutral-400" />
                                <ScoreDots score={activeHoveredModel.details.reasoningScore ?? 3} />
                              </div>
                              <div className="flex items-center gap-1.5" title="Execution speed">
                                <IconBolt className="size-3.5 text-neutral-400" />
                                <ScoreDots score={activeHoveredModel.details.speedScore ?? 3} />
                              </div>
                            </div>
                            <span className="text-neutral-400 font-mono text-[10px]">
                              {activeHoveredModel.details.contextWindow}
                            </span>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -4 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                      className="w-56 rounded-2xl border border-white/10 bg-[#18181c] p-1.5 shadow-2xl backdrop-blur-md"
                    >
                      <div className="flex flex-col gap-0.5">
                        {models.map((model) => {
                          const isSelected = model.id === currentModelId
                          const isHovered = hoveredModelId === model.id

                          return (
                            <button
                              key={model.id}
                              type="button"
                              onClick={() => handleSelectModel(model)}
                              onMouseEnter={() => setHoveredModelId(model.id)}
                              className="relative flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-normal text-neutral-200 transition-colors"
                            >
                              {isHovered && (
                                <motion.div
                                  layoutId="model-pill-highlight"
                                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                                  className="absolute inset-0 rounded-xl border border-white/15 bg-white/5 shadow-xs"
                                />
                              )}

                              <div className="relative z-10 flex items-center gap-2">
                                <span className="flex size-4 items-center justify-center">
                                  {model.icon}
                                </span>
                                <span className="font-medium text-white">{model.name}</span>
                              </div>

                              {isSelected && (
                                <div className="relative z-10">
                                  <IconCheck className="size-3.5 stroke-[2.4] text-white" />
                                </div>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </motion.div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {onVoiceClick && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              onClick={onVoiceClick}
              className={cn(
                'relative flex size-8 items-center justify-center rounded-full transition-colors',
                isVoiceActive
                  ? 'bg-sky-500/20 text-sky-400'
                  : 'text-neutral-400 hover:bg-white/10 hover:text-white'
              )}
              aria-label="Voice input"
            >
              {isVoiceActive && (
                <span className="absolute inset-0 animate-ping rounded-full bg-sky-500/30" />
              )}
              <IconMicrophone className="size-4" />
            </motion.button>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            onClick={triggerSubmit}
            disabled={(!canSubmit && !isGenerating) || disabled}
            className={cn(
              'flex size-8 items-center justify-center rounded-full transition-all duration-150',
              isGenerating
                ? 'bg-neutral-800 text-neutral-200 border border-white/10'
                : canSubmit
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30 hover:bg-sky-400'
                  : 'bg-sky-500/80 text-white/90 hover:bg-sky-500'
            )}
            aria-label={isGenerating ? 'Stop generating' : 'Submit or voice'}
          >
            {isGenerating ? (
              <div className="size-2.5 rounded-xs bg-white" />
            ) : canSubmit ? (
              <IconArrowUp className="size-4 stroke-[2.4]" />
            ) : (
              <div className="flex items-center gap-0.5">
                <span className="h-2.5 w-0.5 rounded-full bg-white animate-pulse" />
                <span className="h-4 w-0.5 rounded-full bg-white animate-pulse delay-75" />
                <span className="h-3 w-0.5 rounded-full bg-white animate-pulse delay-150" />
                <span className="h-2 w-0.5 rounded-full bg-white animate-pulse delay-200" />
              </div>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  )
}

export default PromptOmnibar
