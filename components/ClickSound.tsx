'use client'

import { useEffect, useRef } from 'react'

let sharedAudioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctx) return null
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx()
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => undefined)
  }
  return sharedAudioCtx
}

/**
 * Plays a crisp, subtle tactile UI click (~14ms) using Web Audio synthesis
 * so clicks have zero network latency and never fail offline.
 */
function playTactileClick() {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime

  // Soft pitched transient (subtle mechanical keycap pop)
  const osc = ctx.createOscillator()
  const oscGain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(1150, now)
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.014)

  oscGain.gain.setValueAtTime(0.055, now)
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015)

  osc.connect(oscGain)
  oscGain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.016)

  // Tiny filtered noise tick for crispness
  const sampleRate = ctx.sampleRate
  const length = Math.floor(sampleRate * 0.008)
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  }

  const noise = ctx.createBufferSource()
  noise.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(2800, now)
  filter.Q.setValueAtTime(1.8, now)

  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.035, now)
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008)

  noise.connect(filter)
  filter.connect(noiseGain)
  noiseGain.connect(ctx.destination)
  noise.start(now)
}

export default function ClickSound() {
  const lastPlayedRef = useRef(0)

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (event.button !== 0) return

      const now = performance.now()
      if (now - lastPlayedRef.current < 35) return
      lastPlayedRef.current = now

      try {
        playTactileClick()
      } catch {
        // Ignore browsers blocking audio before user gesture.
      }
    }

    document.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  return null
}
