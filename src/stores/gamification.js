import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  HERO_AVATARS,
  AVATAR_FRAMES,
  getHeroById,
  getFrameById,
  getLevelInfo,
  scoreToStars,
  calculateEarnedPoints
} from '@/utils/monsters'
import { bgmPlayer } from '@/utils/soundEffects'

const GAME_STORAGE_KEY = 'pintarsd_gamification_v1'
const DEFAULT_OWNED_HEROES = ['fox', 'panda']
const DEFAULT_OWNED_FRAMES = ['none']

function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function yesterdayKey() {
  const d = new Date(Date.now() - 86400000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const useGamificationStore = defineStore('gamification', () => {
  const points = ref(0) // Saldo Poin untuk membeli Avatar & Bingkai
  const xp = ref(0)
  const monstersDefeated = ref(0)
  const bestCombo = ref(0)
  const streakDays = ref(0)
  const lastPlayedDate = ref('')
  const selectedHeroId = ref('fox')
  const selectedFrameId = ref('none')
  const ownedHeroIds = ref([...DEFAULT_OWNED_HEROES])
  const ownedFrameIds = ref([...DEFAULT_OWNED_FRAMES])
  const soundEnabled = ref(true)
  const musicEnabled = ref(true)
  const defeatedExamIds = ref([])
  const playedExamDates = ref({}) // { [examId]: 'YYYY-MM-DD' } untuk anti-farming ringan
  const lastReward = ref(null) // untuk ditampilkan di ExamResultView

  const hero = computed(() => getHeroById(selectedHeroId.value))
  const frame = computed(() => getFrameById(selectedFrameId.value))
  const levelInfo = computed(() => getLevelInfo(xp.value))

  const ownedHeroes = computed(() =>
    HERO_AVATARS.filter((h) => ownedHeroIds.value.includes(h.id))
  )

  const canAffordAnyItem = computed(() => {
    const lockedHero = HERO_AVATARS.some(
      (h) => !ownedHeroIds.value.includes(h.id) && points.value >= h.price
    )
    const lockedFrame = AVATAR_FRAMES.some(
      (f) => !ownedFrameIds.value.includes(f.id) && points.value >= f.price
    )
    return lockedHero || lockedFrame
  })

  function load() {
    try {
      const raw = localStorage.getItem(GAME_STORAGE_KEY)
      if (!raw) return
      const data = JSON.parse(raw)
      points.value = Math.max(0, Number(data.points) || 0)
      xp.value = Number(data.xp) || 0
      monstersDefeated.value = Number(data.monstersDefeated) || 0
      bestCombo.value = Number(data.bestCombo) || 0
      streakDays.value = Number(data.streakDays) || 0
      lastPlayedDate.value = data.lastPlayedDate || ''
      soundEnabled.value = data.soundEnabled !== false
      musicEnabled.value = data.musicEnabled !== false
      defeatedExamIds.value = Array.isArray(data.defeatedExamIds) ? data.defeatedExamIds : []
      playedExamDates.value =
        data.playedExamDates && typeof data.playedExamDates === 'object' ? data.playedExamDates : {}

      // Pastikan avatar starter selalu dimiliki
      const savedHeroes = Array.isArray(data.ownedHeroIds) ? data.ownedHeroIds : []
      ownedHeroIds.value = [...new Set([...DEFAULT_OWNED_HEROES, ...savedHeroes])]

      const savedFrames = Array.isArray(data.ownedFrameIds) ? data.ownedFrameIds : []
      ownedFrameIds.value = [...new Set([...DEFAULT_OWNED_FRAMES, ...savedFrames])]

      selectedHeroId.value = ownedHeroIds.value.includes(data.selectedHeroId)
        ? data.selectedHeroId
        : 'fox'
      selectedFrameId.value = ownedFrameIds.value.includes(data.selectedFrameId)
        ? data.selectedFrameId
        : 'none'

      const today = todayKey()
      const yest = yesterdayKey()
      if (lastPlayedDate.value && lastPlayedDate.value !== today && lastPlayedDate.value !== yest) {
        streakDays.value = 0
      }
    } catch {
      // ignore storage errors
    }
  }

  function save() {
    try {
      localStorage.setItem(
        GAME_STORAGE_KEY,
        JSON.stringify({
          points: points.value,
          xp: xp.value,
          monstersDefeated: monstersDefeated.value,
          bestCombo: bestCombo.value,
          streakDays: streakDays.value,
          lastPlayedDate: lastPlayedDate.value,
          selectedHeroId: selectedHeroId.value,
          selectedFrameId: selectedFrameId.value,
          ownedHeroIds: ownedHeroIds.value,
          ownedFrameIds: ownedFrameIds.value,
          soundEnabled: soundEnabled.value,
          musicEnabled: musicEnabled.value,
          defeatedExamIds: defeatedExamIds.value,
          playedExamDates: playedExamDates.value
        })
      )
    } catch {
      // ignore
    }
  }

  function isHeroOwned(heroId) {
    return ownedHeroIds.value.includes(heroId)
  }

  function isFrameOwned(frameId) {
    return ownedFrameIds.value.includes(frameId)
  }

  function setHero(heroId) {
    if (!isHeroOwned(heroId)) return false
    selectedHeroId.value = heroId
    save()
    return true
  }

  function setFrame(frameId) {
    if (!isFrameOwned(frameId)) return false
    selectedFrameId.value = frameId
    save()
    return true
  }

  function buyHero(heroId) {
    const item = HERO_AVATARS.find((h) => h.id === heroId)
    if (!item) throw new Error('Avatar tidak ditemukan.')
    if (isHeroOwned(heroId)) {
      setHero(heroId)
      return item
    }
    if (points.value < item.price) {
      throw new Error(`Poin belum cukup! Butuh ${item.price - points.value} poin lagi.`)
    }
    points.value -= item.price
    ownedHeroIds.value = [...ownedHeroIds.value, heroId]
    selectedHeroId.value = heroId
    save()
    return item
  }

  function buyFrame(frameId) {
    const item = AVATAR_FRAMES.find((f) => f.id === frameId)
    if (!item) throw new Error('Bingkai tidak ditemukan.')
    if (isFrameOwned(frameId)) {
      setFrame(frameId)
      return item
    }
    if (points.value < item.price) {
      throw new Error(`Poin belum cukup! Butuh ${item.price - points.value} poin lagi.`)
    }
    points.value -= item.price
    ownedFrameIds.value = [...ownedFrameIds.value, frameId]
    selectedFrameId.value = frameId
    save()
    return item
  }

  function toggleSound() {
    soundEnabled.value = !soundEnabled.value
    save()
  }

  function toggleMusic() {
    musicEnabled.value = !musicEnabled.value
    bgmPlayer.setEnabled(musicEnabled.value)
    save()
  }

  function syncMusicWithRoute(routeName) {
    bgmPlayer.setTrack(routeName === 'monster-battle' ? 'battle' : 'lobby')
    bgmPlayer.setEnabled(musicEnabled.value)
  }

  function isExamDefeated(examId) {
    return defeatedExamIds.value.includes(examId)
  }

  function recordBattleReward({ examId, score, correctCount, maxCombo = 0, monsterDefeated = false }) {
    const prevLevel = getLevelInfo(xp.value).level
    const today = todayKey()
    const yest = yesterdayKey()

    const isRepeatToday = Boolean(examId && playedExamDates.value[examId] === today)
    const pointsEarned = calculateEarnedPoints({
      correctCount,
      score,
      monsterDefeated,
      isRepeatToday
    })

    const baseXp = Math.max(10, (Number(correctCount) || 0) * 15)
    const comboBonus = (Number(maxCombo) || 0) * 5
    const victoryBonus = monsterDefeated ? 30 : 0
    const xpEarned = baseXp + comboBonus + victoryBonus

    points.value += pointsEarned
    xp.value += xpEarned
    if (maxCombo > bestCombo.value) bestCombo.value = maxCombo

    if (monsterDefeated) {
      monstersDefeated.value += 1
      if (examId && !defeatedExamIds.value.includes(examId)) {
        defeatedExamIds.value.push(examId)
      }
    }

    if (examId) {
      playedExamDates.value = { ...playedExamDates.value, [examId]: today }
    }

    if (lastPlayedDate.value !== today) {
      if (lastPlayedDate.value === yest) {
        streakDays.value += 1
      } else {
        streakDays.value = 1
      }
      lastPlayedDate.value = today
    }

    save()

    const newLevelInfo = getLevelInfo(xp.value)
    const rewardSummary = {
      pointsEarned,
      isRepeatToday,
      xpEarned,
      leveledUp: newLevelInfo.level > prevLevel,
      newLevel: newLevelInfo.level,
      newTitle: newLevelInfo.title,
      starsEarned: scoreToStars(score),
      timestamp: Date.now()
    }
    lastReward.value = rewardSummary
    return rewardSummary
  }

  return {
    points,
    xp,
    monstersDefeated,
    bestCombo,
    streakDays,
    lastPlayedDate,
    selectedHeroId,
    selectedFrameId,
    ownedHeroIds,
    ownedFrameIds,
    soundEnabled,
    musicEnabled,
    defeatedExamIds,
    lastReward,
    hero,
    frame,
    levelInfo,
    ownedHeroes,
    canAffordAnyItem,
    load,
    isHeroOwned,
    isFrameOwned,
    setHero,
    setFrame,
    buyHero,
    buyFrame,
    toggleSound,
    toggleMusic,
    syncMusicWithRoute,
    isExamDefeated,
    recordBattleReward
  }
})
