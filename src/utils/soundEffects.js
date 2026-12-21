/**
 * Acronia Lightweight Web Audio SFX & Background Music (BGM) Engine
 * 100% gratis, 0 file audio eksternal, super ringan, aman terhadap kebijakan autoplay browser.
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
  if (!ctx || !freq) return
  try {
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration)
    }

    gain.gain.setValueAtTime(0.0008, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.03)
  } catch {
    // ignore audio error gracefully
  }
}

export const soundFx = {
  attack(enabled = true) {
    if (!enabled) return
    playTone({ freq: 523.25, endFreq: 783.99, duration: 0.12, type: 'triangle', volume: 0.15 })
    playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.14, type: 'sine', volume: 0.13, delay: 0.09 })
  },

  superAttack(enabled = true) {
    if (!enabled) return
    playTone({ freq: 523.25, duration: 0.1, type: 'triangle', volume: 0.15, delay: 0 })
    playTone({ freq: 659.25, duration: 0.1, type: 'triangle', volume: 0.15, delay: 0.07 })
    playTone({ freq: 783.99, duration: 0.12, type: 'triangle', volume: 0.17, delay: 0.14 })
    playTone({ freq: 1046.5, endFreq: 1318.5, duration: 0.24, type: 'sine', volume: 0.17, delay: 0.21 })
  },

  monsterHit(enabled = true) {
    if (!enabled) return
    playTone({ freq: 260, endFreq: 140, duration: 0.18, type: 'sawtooth', volume: 0.08 })
    playTone({ freq: 180, endFreq: 110, duration: 0.16, type: 'triangle', volume: 0.09, delay: 0.08 })
  },

  victory(enabled = true) {
    if (!enabled) return
    const notes = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.12 },
      { f: 783.99, d: 0.12, t: 0.24 },
      { f: 1046.5, d: 0.35, t: 0.36 }
    ]
    for (const n of notes) {
      playTone({ freq: n.f, duration: n.d, type: 'triangle', volume: 0.15, delay: n.t })
    }
  },

  encourage(enabled = true) {
    if (!enabled) return
    playTone({ freq: 392, duration: 0.15, type: 'sine', volume: 0.11, delay: 0 })
    playTone({ freq: 440, duration: 0.22, type: 'sine', volume: 0.11, delay: 0.15 })
  },

  purchase(enabled = true) {
    if (!enabled) return
    playTone({ freq: 880, duration: 0.09, type: 'sine', volume: 0.14, delay: 0 })
    playTone({ freq: 1174.66, duration: 0.12, type: 'triangle', volume: 0.15, delay: 0.08 })
    playTone({ freq: 1567.98, duration: 0.22, type: 'sine', volume: 0.14, delay: 0.17 })
  }
}

// ============================================================================
// Background Music (BGM) Synthesizer — 2 Musik Ceria Ramah Anak (Lobby & Battle)
// ============================================================================

const NOTE = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5
}

// Track 1: Lobby / Belajar Santai (hangat, lembut seperti kalimba/marimba)
const LOBBY_TRACK = {
  stepMs: 310,
  melody: [
    NOTE.E5, 0, NOTE.G5, NOTE.A5, NOTE.G5, 0, NOTE.E5, NOTE.D5,
    NOTE.C5, 0, NOTE.D5, NOTE.E5, NOTE.G5, 0, 0, 0,
    NOTE.A5, 0, NOTE.G5, NOTE.E5, NOTE.D5, 0, NOTE.E5, NOTE.G5,
    NOTE.E5, 0, NOTE.D5, NOTE.C5, NOTE.C5, 0, 0, 0
  ],
  bass: [
    NOTE.C3, 0, 0, 0, NOTE.G3, 0, 0, 0,
    NOTE.A3, 0, 0, 0, NOTE.E3, 0, 0, 0,
    NOTE.F3, 0, 0, 0, NOTE.C3, 0, 0, 0,
    NOTE.G3, 0, 0, 0, NOTE.C3, 0, 0, 0
  ],
  melodyVol: 0.042,
  bassVol: 0.032,
  melodyType: 'sine',
  bassType: 'triangle'
}

// Track 2: Battle Arena (ceria & semangat ala petualangan RPG anak)
const BATTLE_TRACK = {
  stepMs: 225,
  melody: [
    NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.A5, NOTE.G5, NOTE.E5, 0,
    NOTE.D5, NOTE.F5, NOTE.A5, NOTE.G5, NOTE.F5, NOTE.E5, NOTE.D5, 0,
    NOTE.E5, NOTE.G5, NOTE.A5, NOTE.G5, NOTE.E5, NOTE.C5, NOTE.D5, NOTE.E5,
    NOTE.G5, NOTE.E5, NOTE.D5, NOTE.C5, NOTE.C5, 0, NOTE.G4, 0
  ],
  bass: [
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.F3, 0, NOTE.C4, 0, NOTE.G3, 0, NOTE.D3, 0,
    NOTE.A3, 0, NOTE.E3, 0, NOTE.F3, 0, NOTE.C3, 0,
    NOTE.G3, 0, NOTE.D3, 0, NOTE.C3, 0, NOTE.G3, 0
  ],
  melodyVol: 0.048,
  bassVol: 0.035,
  melodyType: 'triangle',
  bassType: 'sine'
}

class BgmPlayer {
  constructor() {
    this.timer = null
    this.step = 0
    this.trackName = 'lobby'
    this.enabled = false
    this.isPlaying = false
    this._visibilityBound = false
  }

  _getTrack() {
    return this.trackName === 'battle' ? BATTLE_TRACK : LOBBY_TRACK
  }

  _bindVisibility() {
    if (this._visibilityBound || typeof document === 'undefined') return
    this._visibilityBound = true
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this._pauseLoop()
      } else if (this.enabled) {
        this._startLoop()
      }
    })
  }

  _tick() {
    if (!this.enabled) return
    if (typeof document !== 'undefined' && document.hidden) return

    const ctx = getCtx()
    if (!ctx || ctx.state !== 'running') return

    const track = this._getTrack()
    const idx = this.step % track.melody.length
    const mFreq = track.melody[idx]
    const bFreq = track.bass[idx]

    if (mFreq) {
      playTone({
        freq: mFreq,
        duration: (track.stepMs / 1000) * 1.15,
        type: track.melodyType,
        volume: track.melodyVol
      })
    }
    if (bFreq) {
      playTone({
        freq: bFreq,
        duration: (track.stepMs / 1000) * 1.8,
        type: track.bassType,
        volume: track.bassVol
      })
    }

    this.step = (this.step + 1) % track.melody.length
  }

  _startLoop() {
    this._pauseLoop()
    if (!this.enabled) return
    const track = this._getTrack()
    this.isPlaying = true
    this._tick()
    this.timer = setInterval(() => this._tick(), track.stepMs)
  }

  _pauseLoop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    this.isPlaying = false
  }

  setEnabled(enabled) {
    this._bindVisibility()
    this.enabled = Boolean(enabled)
    if (this.enabled) {
      getCtx()
      this._startLoop()
    } else {
      this._pauseLoop()
    }
  }

  setTrack(name) {
    const next = name === 'battle' ? 'battle' : 'lobby'
    if (this.trackName === next) return
    this.trackName = next
    this.step = 0
    if (this.enabled) {
      this._startLoop()
    }
  }

  // Dipanggil pada interaksi klik/ketuk pertama untuk membuka blokir AudioContext browser
  unlockFromGesture() {
    if (!this.enabled) return
    const ctx = getCtx()
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (this.enabled && !this.timer) {
          this._startLoop()
        }
      }).catch(() => {})
    } else if (this.enabled && !this.timer) {
      this._startLoop()
    }
  }
}

export const bgmPlayer = new BgmPlayer()
