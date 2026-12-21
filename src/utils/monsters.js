/**
 * Daftar Hero Avatar (bertingkat Biasa -> Legendaris), Bingkai Spesial,
 * dan Boss Monster untuk PintarSD.
 */

export const RARITY_META = {
  starter: {
    label: 'Starter',
    badgeClass: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
  },
  common: {
    label: 'Biasa',
    badgeClass: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
  },
  rare: {
    label: 'Keren',
    badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
  },
  epic: {
    label: 'Epik',
    badgeClass: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
  },
  legendary: {
    label: 'Legendaris',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
  }
}

export const HERO_AVATARS = [
  // ===== STARTER (GRATIS) =====
  {
    id: 'fox',
    emoji: '🦊',
    name: 'Rubah Cilik',
    rarity: 'starter',
    price: 0,
    skillName: 'Panah Bintang',
    superSkillName: 'Badai Bintang Emas',
    skillEmoji: '✨',
    superEmoji: '⚡',
    accent: 'from-amber-400 to-orange-500'
  },
  {
    id: 'panda',
    emoji: '🐼',
    name: 'Panda Lucu',
    rarity: 'starter',
    price: 0,
    skillName: 'Jurus Bambu',
    superSkillName: 'Gelombang Bambu',
    skillEmoji: '🍃',
    superEmoji: '🌪️',
    accent: 'from-emerald-400 to-teal-500'
  },

  // ===== TIER 1: BIASA (120 - 180 POIN) =====
  {
    id: 'bunny',
    emoji: '🐰',
    name: 'Kelinci Pintar',
    rarity: 'common',
    price: 120,
    skillName: 'Lompatan Cahaya',
    superSkillName: 'Sinar Pelangi',
    skillEmoji: '💫',
    superEmoji: '🌈',
    accent: 'from-pink-400 to-rose-500'
  },
  {
    id: 'cat',
    emoji: '🐱',
    name: 'Kucing Ceria',
    rarity: 'common',
    price: 150,
    skillName: 'Cakaran Kilat',
    superSkillName: 'Tarian Bintang',
    skillEmoji: '🐾',
    superEmoji: '✨',
    accent: 'from-sky-400 to-blue-500'
  },
  {
    id: 'dog',
    emoji: '🐶',
    name: 'Anjing Setia',
    rarity: 'common',
    price: 180,
    skillName: 'Gonggongan Petir',
    superSkillName: 'Gelombang Berani',
    skillEmoji: '🌟',
    superEmoji: '⚡',
    accent: 'from-amber-500 to-yellow-500'
  },

  // ===== TIER 2: KEREN (300 - 450 POIN) =====
  {
    id: 'lion',
    emoji: '🦁',
    name: 'Singa Pemberani',
    rarity: 'rare',
    price: 300,
    skillName: 'Auman Api',
    superSkillName: 'Meteor Matahari',
    skillEmoji: '🔥',
    superEmoji: '☄️',
    accent: 'from-rose-500 to-amber-500'
  },
  {
    id: 'owl',
    emoji: '🦉',
    name: 'Burung Hantu Bijak',
    rarity: 'rare',
    price: 360,
    skillName: 'Sihir Ilmu',
    superSkillName: 'Ledakan Galaksi',
    skillEmoji: '🔮',
    superEmoji: '🌟',
    accent: 'from-indigo-500 to-sky-500'
  },
  {
    id: 'dino',
    emoji: '🦖',
    name: 'Dino Penjelajah',
    rarity: 'rare',
    price: 450,
    skillName: 'Hentakan Bumi',
    superSkillName: 'Gempa Dino Super',
    skillEmoji: '🌿',
    superEmoji: '💥',
    accent: 'from-lime-500 to-emerald-600'
  },

  // ===== TIER 3: EPIK (650 - 850 POIN) =====
  {
    id: 'astro',
    emoji: '🧑‍🚀',
    name: 'Ksatria Roket',
    rarity: 'epic',
    price: 650,
    skillName: 'Laser Pintar',
    superSkillName: 'Supernova Roket',
    skillEmoji: '🚀',
    superEmoji: '💥',
    accent: 'from-sky-500 via-indigo-600 to-purple-600',
    specialGlow: true
  },
  {
    id: 'unicorn',
    emoji: '🦄',
    name: 'Unicorn Bintang',
    rarity: 'epic',
    price: 750,
    skillName: 'Sinar Ajaib',
    superSkillName: 'Aurora Pelangi',
    skillEmoji: '💎',
    superEmoji: '🌈',
    accent: 'from-fuchsia-500 via-pink-500 to-indigo-500',
    specialGlow: true
  },
  {
    id: 'mecha',
    emoji: '🤖',
    name: 'Mecha Jenius',
    rarity: 'epic',
    price: 850,
    skillName: 'Sinar Plasma',
    superSkillName: 'Meriam Turbo Mega',
    skillEmoji: '⚡',
    superEmoji: '💠',
    accent: 'from-cyan-500 via-blue-600 to-indigo-700',
    specialGlow: true
  },

  // ===== TIER 4: LEGENDARIS (1200 - 1800 POIN) =====
  {
    id: 'dragon-hero',
    emoji: '🐉',
    name: 'Naga Emas Legenda',
    rarity: 'legendary',
    price: 1200,
    skillName: 'Napas Naga Emas',
    superSkillName: 'Badai Naga Langit',
    skillEmoji: '🔥',
    superEmoji: '🌟',
    accent: 'from-amber-400 via-orange-500 to-rose-600',
    specialGlow: true,
    hasCrownAura: true
  },
  {
    id: 'galaxy-king',
    emoji: '👑',
    name: 'Raja Galaksi',
    rarity: 'legendary',
    price: 1500,
    skillName: 'Titah Bintang',
    superSkillName: 'Sinar Semesta Emas',
    skillEmoji: '✨',
    superEmoji: '🌠',
    accent: 'from-yellow-400 via-amber-500 to-purple-600',
    specialGlow: true,
    hasCrownAura: true
  },
  {
    id: 'phoenix',
    emoji: '🦅',
    name: 'Phoenix Cahaya',
    rarity: 'legendary',
    price: 1800,
    skillName: 'Sayap Matahari',
    superSkillName: 'Api Abadi Phoenix',
    skillEmoji: '🔥',
    superEmoji: '☀️',
    accent: 'from-rose-500 via-amber-400 to-yellow-300',
    specialGlow: true,
    hasCrownAura: true
  }
]

export const AVATAR_FRAMES = [
  {
    id: 'none',
    name: 'Bingkai Polos',
    description: 'Tampilan bersih standar.',
    rarity: 'starter',
    price: 0,
    ornament: ''
  },
  {
    id: 'emerald',
    name: 'Daun Segar',
    description: 'Bingkai hijau ceria bernuansa alam.',
    rarity: 'common',
    price: 100,
    ornament: '🍃'
  },
  {
    id: 'ocean',
    name: 'Ombak Biru',
    description: 'Bingkai biru laut yang sejuk.',
    rarity: 'common',
    price: 200,
    ornament: '💧'
  },
  {
    id: 'lightning',
    name: 'Petir Emas',
    description: 'Bingkai bercahaya kuning petir!',
    rarity: 'rare',
    price: 400,
    ornament: '⚡'
  },
  {
    id: 'galaxy',
    name: 'Neon Galaksi',
    description: 'Bingkai ungu-biru berkilau seperti luar angkasa.',
    rarity: 'epic',
    price: 650,
    ornament: '✨'
  },
  {
    id: 'royal',
    name: 'Mahkota Juara',
    description: 'Bingkai emas mewah lengkap dengan mahkota raja!',
    rarity: 'legendary',
    price: 1000,
    ornament: '👑'
  },
  {
    id: 'rainbow',
    name: 'Pelangi Legenda',
    description: 'Bingkai pelangi berputar paling langka di PintarSD!',
    rarity: 'legendary',
    price: 1400,
    ornament: '🌈'
  }
]

export const MONSTERS = [
  {
    id: 'slime',
    variant: 'slime',
    name: 'Slime Angka',
    title: 'Penjaga Matematika',
    primaryColor: '#6366f1',
    secondaryColor: '#a5b4fc',
    idleQuote: 'Hehe, bisa nggak pecahkan soal ini?',
    hurtQuote: 'Aduh! Kamu jago berhitung!',
    attackQuote: 'Hihi, kena cipratan slime! Coba lagi ya!',
    defeatQuote: 'Wah, aku kalah! Kamu benar-benar pintar!'
  },
  {
    id: 'leafy',
    variant: 'leafy',
    name: 'Kaktus Energi',
    title: 'Penjaga IPAS',
    primaryColor: '#10b981',
    secondaryColor: '#6ee7b7',
    idleQuote: 'Ayo buktikan ilmu alammu!',
    hurtQuote: 'Waduh! Jurusmu tajam sekali!',
    attackQuote: 'Ups, kena duri kecil! Baca pembahasannya ya!',
    defeatQuote: 'Hebat! Kamu menguasai rahasia alam!'
  },
  {
    id: 'dragon',
    variant: 'dragon',
    name: 'Naga Aksara',
    title: 'Penjaga Bahasa',
    primaryColor: '#f43f5e',
    secondaryColor: '#fda4af',
    idleQuote: 'Baca baik-baik ya sebelum menyerang!',
    hurtQuote: 'Roar! Jawabanmu tepat sasaran!',
    attackQuote: 'Hehe, hampir benar! Yuk cek caranya!',
    defeatQuote: 'Luar biasa! Kamu Juara Bahasa!'
  },
  {
    id: 'robot',
    variant: 'robot',
    name: 'Robot Bintang',
    title: 'Penjaga PPKn',
    primaryColor: '#f59e0b',
    secondaryColor: '#fcd34d',
    idleQuote: 'Bip-bop! Siap terima tantangan?',
    hurtQuote: 'Bzzzt! Sistemku goyah kena jawaban benar!',
    attackQuote: 'Bip! Masih kurang tepat, semangat ya!',
    defeatQuote: 'Bip-hore! Kamu lulus jadi pahlawan kelas!'
  },
  {
    id: 'wizard',
    variant: 'wizard',
    name: 'Hantu Kamus',
    title: 'Penjaga Bahasa Inggris',
    primaryColor: '#0ea5e9',
    secondaryColor: '#7dd3fc',
    idleQuote: 'Boo! Ready for the next question?',
    hurtQuote: 'Whoa! Great job, hero!',
    attackQuote: 'Oops! Almost there, keep trying!',
    defeatQuote: 'Amazing! You defeated me!'
  }
]

export function getHeroById(heroId) {
  return HERO_AVATARS.find((h) => h.id === heroId) || HERO_AVATARS[0]
}

export function getFrameById(frameId) {
  return AVATAR_FRAMES.find((f) => f.id === frameId) || AVATAR_FRAMES[0]
}

export function getMonsterForSubject(subjectName = '', examId = '') {
  const lower = String(subjectName || '').toLowerCase()
  if (lower.includes('matematika') || lower.includes('math')) return MONSTERS[0]
  if (lower.includes('ipa') || lower.includes('sains')) return MONSTERS[1]
  if (lower.includes('indonesia')) return MONSTERS[2]
  if (lower.includes('ppkn') || lower.includes('pancasila')) return MONSTERS[3]
  if (lower.includes('inggris') || lower.includes('english')) return MONSTERS[4]

  let hash = 0
  for (let i = 0; i < String(examId).length; i++) {
    hash = (hash * 31 + String(examId).charCodeAt(i)) % MONSTERS.length
  }
  return MONSTERS[Math.abs(hash) % MONSTERS.length]
}

export function getLevelInfo(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0)
  const xpPerLevel = 120
  const level = Math.floor(safeXp / xpPerLevel) + 1
  const currentLevelXp = safeXp % xpPerLevel
  const progressPercent = Math.round((currentLevelXp / xpPerLevel) * 100)

  const titles = [
    'Petualang Cilik',
    'Ksatria Muda',
    'Penakluk Soal',
    'Pahlawan Kelas',
    'Master SD',
    'Legenda Pintar'
  ]
  const title = titles[Math.min(level - 1, titles.length - 1)]

  return {
    level,
    title,
    xp: safeXp,
    currentLevelXp,
    xpPerLevel,
    progressPercent
  }
}

export function scoreToStars(score) {
  if (score >= 85) return 3
  if (score >= 65) return 2
  if (score >= 40) return 1
  return 0
}

/**
 * Menghitung perolehan poin dari hasil mengerjakan soal.
 * Dirancang agar terasa menantang & bermakna (tidak terlalu gampang membeli avatar mahal).
 */
export function calculateEarnedPoints({ correctCount = 0, score = 0, monsterDefeated = false, isRepeatToday = false }) {
  const safeCorrect = Math.max(0, Number(correctCount) || 0)
  let points = safeCorrect * 5 // +5 poin per jawaban benar
  if (monsterDefeated || score >= 75) points += 10 // bonus menang / nilai bagus
  if (score === 100 && safeCorrect > 0) points += 15 // bonus nilai sempurna

  // Jika mengulang paket yang sama di hari yang sama, poin 50% agar anak terdorong eksplor paket lain
  if (isRepeatToday && points > 0) {
    points = Math.max(5, Math.floor(points * 0.5))
  }
  return points
}
