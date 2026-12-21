import { describe, it, expect } from 'vitest'
import {
  HERO_AVATARS,
  AVATAR_FRAMES,
  getMonsterForSubject,
  getLevelInfo,
  scoreToStars,
  getHeroById,
  getFrameById,
  calculateEarnedPoints
} from '../monsters'

describe('monsters, avatar tiers & point economy', () => {
  it('matches appropriate boss monster to SD subjects', () => {
    expect(getMonsterForSubject('Matematika').variant).toBe('slime')
    expect(getMonsterForSubject('IPAS').variant).toBe('leafy')
    expect(getMonsterForSubject('Bahasa Indonesia').variant).toBe('dragon')
    expect(getMonsterForSubject('PPKn').variant).toBe('robot')
    expect(getMonsterForSubject('Bahasa Inggris').variant).toBe('wizard')
  })

  it('computes level and progress accurately from XP', () => {
    expect(getLevelInfo(0).level).toBe(1)
    expect(getLevelInfo(120).level).toBe(2)
    expect(getLevelInfo(180).progressPercent).toBe(50)
  })

  it('maps score to 0-3 stars cleanly and resolves hero/frame fallbacks', () => {
    expect(scoreToStars(95)).toBe(3)
    expect(scoreToStars(70)).toBe(2)
    expect(scoreToStars(45)).toBe(1)
    expect(scoreToStars(20)).toBe(0)
    expect(getHeroById('unknown').id).toBe('fox')
    expect(getFrameById('unknown').id).toBe('none')
  })

  it('has tiered pricing from free starter to expensive legendary avatars & frames', () => {
    const starterAvatars = HERO_AVATARS.filter((h) => h.price === 0)
    const commonAvatars = HERO_AVATARS.filter((h) => h.rarity === 'common')
    const legendaryAvatars = HERO_AVATARS.filter((h) => h.rarity === 'legendary')

    expect(starterAvatars.length).toBeGreaterThanOrEqual(2)
    expect(commonAvatars.every((h) => h.price >= 100 && h.price <= 200)).toBe(true)
    expect(legendaryAvatars.every((h) => h.price >= 1000)).toBe(true)
    expect(AVATAR_FRAMES.some((f) => f.rarity === 'legendary' && f.price >= 1000)).toBe(true)
  })

  it('calculates balanced points per attempt and halves repeat attempts on the same day', () => {
    // 5 soal benar, nilai 100, menang: 5*5 + 10 + 15 = 50 poin (butuh 3x sempurna untuk avatar Biasa 120-150)
    expect(
      calculateEarnedPoints({ correctCount: 5, score: 100, monsterDefeated: true, isRepeatToday: false })
    ).toBe(50)

    // 4 soal benar, nilai 80, menang: 4*5 + 10 = 30 poin
    expect(
      calculateEarnedPoints({ correctCount: 4, score: 80, monsterDefeated: true, isRepeatToday: false })
    ).toBe(30)

    // Repeat same exam same day -> 50% points (anti-farming)
    expect(
      calculateEarnedPoints({ correctCount: 4, score: 80, monsterDefeated: true, isRepeatToday: true })
    ).toBe(15)
  })
})
