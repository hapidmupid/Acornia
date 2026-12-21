/**
 * PintarSD Lightweight Web Audio SFX Synthesizer
 * 100% gratis, 0 file audio eksternal, super ringan, aman jika browser memblokir autoplay.
 */

let audioCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone({ freq, endFreq, duration = 0.14, type = 'sine', volume = 0.14, delay = 0 }) {
  const ctx = getCtx()
  if (!ctx) return
  try {
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration)
    }

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  } catch {
    // ignore audio error gracefully
  }
}

export const soundFx = {
  attack(enabled = true) {
    if (!enabled) return
    // Crisp rising chime + punchy pop
    playTone({ freq: 523.25, endFreq: 783.99, duration: 0.12, type: 'triangle', volume: 0.16 })
    playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.14, type: 'sine', volume: 0.14, delay: 0.09 })
  },

  superAttack(enabled = true) {
    if (!enabled) return
    // Sparkling power chord for 3x+ Combo Super Jurus!
    playTone({ freq: 523.25, duration: 0.1, type: 'triangle', volume: 0.16, delay: 0 })
    playTone({ freq: 659.25, duration: 0.1, type: 'triangle', volume: 0.16, delay: 0.07 })
    playTone({ freq: 783.99, duration: 0.12, type: 'triangle', volume: 0.18, delay: 0.14 })
    playTone({ freq: 1046.5, endFreq: 1318.5, duration: 0.24, type: 'sine', volume: 0.18, delay: 0.21 })
  },

  monsterHit(enabled = true) {
    if (!enabled) return
    // Soft cartoonish bonk (gentle for elementary kids)
    playTone({ freq: 260, endFreq: 140, duration: 0.18, type: 'sawtooth', volume: 0.09 })
    playTone({ freq: 180, endFreq: 110, duration: 0.16, type: 'triangle', volume: 0.1, delay: 0.08 })
  },

  victory(enabled = true) {
    if (!enabled) return
    // Cheerful RPG victory fanfare
    const notes = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.12 },
      { f: 783.99, d: 0.12, t: 0.24 },
      { f: 1046.5, d: 0.35, t: 0.36 }
    ]
    for (const n of notes) {
      playTone({ freq: n.f, duration: n.d, type: 'triangle', volume: 0.16, delay: n.t })
    }
  },

  encourage(enabled = true) {
    if (!enabled) return
    playTone({ freq: 392, duration: 0.15, type: 'sine', volume: 0.12, delay: 0 })
    playTone({ freq: 440, duration: 0.22, type: 'sine', volume: 0.12, delay: 0.15 })
  },

  purchase(enabled = true) {
    if (!enabled) return
    // Sparkling coin/unlock jingle
    playTone({ freq: 880, duration: 0.09, type: 'sine', volume: 0.15, delay: 0 })
    playTone({ freq: 1174.66, duration: 0.12, type: 'triangle', volume: 0.16, delay: 0.08 })
    playTone({ freq: 1567.98, duration: 0.22, type: 'sine', volume: 0.15, delay: 0.17 })
  }
}
