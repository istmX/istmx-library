'use client'

import { useState } from 'react'
import { PromptOmnibar } from '@/components/ui/prompt-omnibar'
import type { ModelOption } from '@/components/ui/prompt-omnibar'
import { IconSparkles } from '@tabler/icons-react'

export function PromptOmnibarDemo() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isVoiceActive, setIsVoiceActive] = useState(false)
  const [submittedData, setSubmittedData] = useState<{
    prompt: string
    model: ModelOption
    attachments: File[]
  } | null>(null)

  const handleSubmit = (payload: {
    prompt: string
    model: ModelOption
    attachments: File[]
  }) => {
    setSubmittedData(payload)
    setIsGenerating(true)
    setTimeout(() => {
      setIsGenerating(false)
    }, 2800)
  }

  const handleStop = () => {
    setIsGenerating(false)
  }

  const handleVoiceToggle = () => {
    setIsVoiceActive((prev) => !prev)
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#0e0e11] p-8 shadow-2xl">
        <div className="w-full max-w-xl pb-24 pt-8">
          <PromptOmnibar
            onSubmit={handleSubmit}
            isGenerating={isGenerating}
            onStop={handleStop}
            isVoiceActive={isVoiceActive}
            onVoiceClick={handleVoiceToggle}
          />
        </div>

        {isVoiceActive && (
          <div className="flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-1.5 text-xs text-sky-400">
            <span className="size-2 animate-ping rounded-full bg-sky-400" />
            <span>Voice mode active · Listening...</span>
          </div>
        )}
      </div>

      {submittedData && (
        <div className="flex w-full flex-col gap-2 rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-4 text-xs dark:border-neutral-800 dark:bg-neutral-900/60">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium text-neutral-800 dark:text-neutral-200">
              <IconSparkles className="size-3.5 text-sky-500" />
              {submittedData.model.name}
            </span>
            <span className="text-[11px] text-neutral-400">
              {isGenerating ? 'Streaming...' : 'Sent'}
            </span>
          </div>

          <div className="rounded-lg bg-white p-3 font-mono text-neutral-800 shadow-xs dark:bg-neutral-800 dark:text-neutral-100">
            {submittedData.prompt || '(Empty prompt)'}
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px] text-neutral-500">
            <span>Context: {submittedData.model.details.contextWindow}</span>
            {submittedData.attachments.length > 0 && (
              <span>Attached: {submittedData.attachments.length} file(s)</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
