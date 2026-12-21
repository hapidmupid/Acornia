<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppDataStore } from '@/stores/appData'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { useGamificationStore } from '@/stores/gamification'
import {
  evaluateQuestion,
  gradeExam,
  formatCorrectAnswerDisplay,
  questionTypeLabel
} from '@/utils/grading'
import { getMonsterForSubject } from '@/utils/monsters'
import { soundFx } from '@/utils/soundEffects'
import MonsterSvg from '@/components/MonsterSvg.vue'
import HeroAvatarBadge from '@/components/HeroAvatarBadge.vue'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Heart,
  Flame,
  Zap,
  Swords,
  Check,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Home,
  Star,
  Sparkles,
  Lightbulb,
  Store,
  Music
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const appData = useAppDataStore()
const auth = useAuthStore()
const theme = useThemeStore()
const game = useGamificationStore()

const examId = computed(() => String(route.params.id))
const exam = computed(() => appData.examMap[examId.value])
const subject = computed(() => (exam.value ? appData.subjectMap[exam.value.subject_id] : null))
const cls = computed(() => (exam.value ? appData.classMap[exam.value.class_id] : null))
const monster = computed(() => getMonsterForSubject(subject.value?.name, examId.value))

// Battle state
const battleQuestions = ref([])
const currentIndex = ref(0)
const answers = ref({}) // { [qId]: answer }
const draftMulti = ref([]) // selected checkboxes for current multi_mcq
const draftShort = ref('') // text input for current short_answer

const maxHearts = 3
const hearts = ref(maxHearts)
const monsterMaxHp = ref(100)
const monsterHp = ref(100)
const combo = ref(0)
const maxCombo = ref(0)

const heroAnim = ref('idle') // idle | attack | hurt
const monsterAnim = ref('idle') // idle | hurt | attack | defeated
const projectile = ref(null) // { emoji, direction: 'right' | 'left', super: boolean }
const floatingText = ref(null) // { text, target: 'monster' | 'hero', tone: 'good' | 'super' | 'bad' }
const monsterQuote = ref('')

// Round feedback state
const roundResult = ref(null) // null | { status: 'correct' | 'wrong' | 'essay', damage, isSuper, userAnswer }
const showReviveModal = ref(false)
const battleFinished = ref(false)
const savedAttemptId = ref('')
const battleReward = ref(null)
const startedAt = ref(Date.now())

const currentQuestion = computed(() => battleQuestions.value[currentIndex.value] || null)
const isSuperReady = computed(() => combo.value >= 2)
const monsterHpPercent = computed(() =>
  monsterMaxHp.value > 0 ? Math.max(0, Math.round((monsterHp.value / monsterMaxHp.value) * 100)) : 0
)

function shuffleArray(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function initBattle(shuffle = false) {
  const base = appData.getQuestionsByExam(examId.value)
  if (!base.length) return

  battleQuestions.value = shuffle ? shuffleArray(base) : [...base]
  currentIndex.value = 0
  answers.value = {}
  draftMulti.value = []
  draftShort.value = ''

  // Calibrate Monster HP so ~80% correct answers (or fewer with combos!) defeats the boss cleanly
  const perHitBase = 25
  monsterMaxHp.value = Math.max(50, Math.round(base.length * perHitBase * 0.85))
  monsterHp.value = monsterMaxHp.value
  hearts.value = maxHearts
  combo.value = 0
  maxCombo.value = 0

  heroAnim.value = 'idle'
  monsterAnim.value = 'idle'
  projectile.value = null
  floatingText.value = null
  roundResult.value = null
  showReviveModal.value = false
  battleFinished.value = false
  savedAttemptId.value = ''
  battleReward.value = null
  startedAt.value = Date.now()
  monsterQuote.value = monster.value.idleQuote
}

function triggerVisualEffect(type, damageAmount = 0, isSuper = false) {
  if (type === 'hero-attack') {
    heroAnim.value = 'attack'
    projectile.value = {
      emoji: isSuper ? game.hero.superEmoji : game.hero.skillEmoji,
      direction: 'right',
      super: isSuper
    }
    setTimeout(() => {
      monsterAnim.value = monsterHp.value <= 0 ? 'defeated' : 'hurt'
      floatingText.value = {
        text: isSuper ? `⚡ SUPER -${damageAmount} HP!` : `-${damageAmount} HP!`,
        target: 'monster',
        tone: isSuper ? 'super' : 'good'
      }
    }, 180)
    setTimeout(() => {
      heroAnim.value = 'idle'
      projectile.value = null
      if (monsterHp.value > 0) monsterAnim.value = 'idle'
    }, 680)
    setTimeout(() => {
      floatingText.value = null
    }, 1350)
  } else {
    monsterAnim.value = 'attack'
    projectile.value = { emoji: '💢', direction: 'left', super: false }
    setTimeout(() => {
      heroAnim.value = 'hurt'
      floatingText.value = {
        text: '-1 ❤️',
        target: 'hero',
        tone: 'bad'
      }
    }, 180)
    setTimeout(() => {
      monsterAnim.value = 'idle'
      heroAnim.value = 'idle'
      projectile.value = null
    }, 680)
    setTimeout(() => {
      floatingText.value = null
    }, 1350)
  }
}

function submitRoundAnswer(rawAnswer) {
  if (roundResult.value || !currentQuestion.value) return
  const q = currentQuestion.value
  answers.value = { ...answers.value, [q.id]: rawAnswer }

  const evalRes = evaluateQuestion(q, rawAnswer)

  // Essay mode counts as positive effort attack!
  if (evalRes.status === 'correct' || evalRes.status === 'essay') {
    const usingSuper = isSuperReady.value
    combo.value += 1
    if (combo.value > maxCombo.value) maxCombo.value = combo.value

    const damage = usingSuper ? 40 : 25
    monsterHp.value = Math.max(0, monsterHp.value - damage)

    if (usingSuper) soundFx.superAttack(game.soundEnabled)
    else soundFx.attack(game.soundEnabled)

    monsterQuote.value = monsterHp.value <= 0 ? monster.value.defeatQuote : monster.value.hurtQuote
    triggerVisualEffect('hero-attack', damage, usingSuper)

    roundResult.value = {
      status: evalRes.status,
      damage,
      isSuper: usingSuper,
      userAnswer: rawAnswer
    }
  } else {
    combo.value = 0
    hearts.value = Math.max(0, hearts.value - 1)
    soundFx.monsterHit(game.soundEnabled)
    monsterQuote.value = monster.value.attackQuote
    triggerVisualEffect('monster-attack')

    roundResult.value = {
      status: 'wrong',
      damage: 0,
      isSuper: false,
      userAnswer: rawAnswer
    }

    if (hearts.value <= 0 && currentIndex.value < battleQuestions.value.length - 1) {
      setTimeout(() => {
        showReviveModal.value = true
      }, 650)
    }
  }
}

function toggleDraftMulti(key) {
  if (roundResult.value) return
  const idx = draftMulti.value.indexOf(key)
  if (idx >= 0) draftMulti.value.splice(idx, 1)
  else draftMulti.value.push(key)
  draftMulti.value.sort()
}

function submitMultiRound() {
  if (!draftMulti.value.length) return
  submitRoundAnswer([...draftMulti.value])
}

function submitShortRound() {
  if (!draftShort.value.trim()) return
  submitRoundAnswer(draftShort.value.trim())
}

function reviveHero() {
  hearts.value = maxHearts
  showReviveModal.value = false
}

async function nextRound() {
  if (currentIndex.value < battleQuestions.value.length - 1) {
    currentIndex.value += 1
    roundResult.value = null
    draftMulti.value = []
    draftShort.value = ''
    if (monsterHp.value > 0) {
      monsterQuote.value = monster.value.idleQuote
    }
    return
  }
  await finishBattle()
}

async function finishBattle() {
  if (battleFinished.value || !exam.value) return
  const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt.value) / 1000))
  const graded = gradeExam(battleQuestions.value, answers.value)

  // Monster is defeated if HP reached 0 OR score >= 70
  const monsterDefeated = monsterHp.value <= 0 || graded.score >= 70
  if (monsterDefeated) {
    monsterHp.value = 0
    monsterAnim.value = 'defeated'
    monsterQuote.value = monster.value.defeatQuote
    soundFx.victory(game.soundEnabled)
  } else {
    soundFx.encourage(game.soundEnabled)
  }

  const saved = await appData.recordAttempt({
    exam_id: exam.value.id,
    student_name: auth.student?.name || 'Petualang Cilik',
    student_class: auth.student?.className || cls.value?.name || '',
    score: graded.score,
    correct_count: graded.correctCount,
    wrong_count: graded.wrongCount,
    unanswered_count: graded.unansweredCount,
    duration_seconds: durationSeconds,
    answers_json: answers.value
  })
  savedAttemptId.value = saved.id

  battleReward.value = {
    ...game.recordBattleReward({
      examId: exam.value.id,
      score: graded.score,
      correctCount: graded.correctCount,
      maxCombo: maxCombo.value,
      monsterDefeated
    }),
    score: graded.score,
    correctCount: graded.correctCount,
    wrongCount: graded.wrongCount,
    monsterDefeated
  }

  battleFinished.value = true
}

function handleKeydown(e) {
  if (e.key === 'Enter' && roundResult.value && !showReviveModal.value && !battleFinished.value) {
    e.preventDefault()
    nextRound()
  }
}

onMounted(async () => {
  await appData.loadAll()
  game.load()
  initBattle(route.query.shuffle === '1')
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
    <!-- Ultra-clean Minimal Battle Header -->
    <header
      class="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md"
    >
      <div class="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <RouterLink
            to="/"
            class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            title="Kembali ke Beranda"
          >
            <ArrowLeft class="w-4 h-4" />
          </RouterLink>
          <div class="min-w-0">
            <h1 class="font-display font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">
              {{ exam?.title || 'Pertarungan Monster' }}
            </h1>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <!-- Round Pill -->
          <span
            v-if="battleQuestions.length"
            class="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-slate-700 dark:text-slate-200"
          >
            Ronde {{ Math.min(currentIndex + 1, battleQuestions.length) }}/{{ battleQuestions.length }}
          </span>

          <!-- Combo Flame -->
          <span
            v-if="combo > 0"
            class="animate-pop-in px-2.5 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1"
            :class="
              combo >= 2
                ? 'bg-amber-400 text-slate-950 shadow-xs'
                : 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300'
            "
          >
            <Flame class="w-3.5 h-3.5 fill-current" />
            {{ combo }}x
          </span>

          <!-- Music Toggle -->
          <button
            type="button"
            @click="game.toggleMusic()"
            class="w-9 h-9 rounded-xl border flex items-center justify-center transition-colors"
            :class="
              game.musicEnabled
                ? 'border-indigo-200 dark:border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            "
            :title="game.musicEnabled ? 'Matikan Musik Latar' : 'Nyalakan Musik Latar'"
          >
            <Music class="w-4 h-4" :class="{ 'animate-pulse': game.musicEnabled }" />
          </button>

          <!-- Sound Toggle -->
          <button
            type="button"
            @click="game.toggleSound()"
            class="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            :title="game.soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'"
          >
            <Volume2 v-if="game.soundEnabled" class="w-4 h-4" />
            <VolumeX v-else class="w-4 h-4 text-slate-400" />
          </button>

          <!-- Theme Toggle -->
          <button
            type="button"
            @click="theme.toggleTheme()"
            class="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Ganti Tema"
          >
            <Sun v-if="theme.isDark" class="w-4 h-4" />
            <Moon v-else class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Game Progress Bar -->
      <div class="h-1.5 w-full bg-slate-100 dark:bg-slate-800">
        <div
          class="h-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all duration-300"
          :style="{
            width: battleQuestions.length
              ? `${Math.round(((currentIndex + (roundResult ? 1 : 0)) / battleQuestions.length) * 100)}%`
              : '0%'
          }"
        />
      </div>
    </header>

    <!-- Not Found -->
    <div v-if="!exam || battleQuestions.length === 0" class="flex-1 flex items-center justify-center p-6">
      <div class="text-center space-y-3">
        <p class="font-display font-bold text-lg">Paket misi tidak ditemukan atau belum ada soalnya.</p>
        <RouterLink to="/" class="inline-flex px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold">
          Kembali ke Beranda
        </RouterLink>
      </div>
    </div>

    <!-- MAIN ARENA + QUESTION -->
    <div v-else class="flex-1 max-w-3xl w-full mx-auto px-4 py-4 sm:py-6 space-y-4">
      <!-- ==================== BATTLE ARENA STAGE ==================== -->
      <section
        class="relative overflow-hidden rounded-3xl border border-indigo-200/70 dark:border-slate-800 bg-gradient-to-b from-sky-50 via-indigo-50/50 to-emerald-50/70 dark:from-slate-900 dark:via-indigo-950/50 dark:to-slate-900 p-4 sm:p-5 shadow-xs"
      >
        <!-- Decorative subtle ground -->
        <div class="absolute inset-x-0 bottom-0 h-10 bg-emerald-500/10 dark:bg-indigo-500/10 pointer-events-none" />

        <div class="relative z-10 grid grid-cols-11 items-center gap-2">
          <!-- LEFT: HERO -->
          <div class="col-span-5 flex flex-col items-center text-center space-y-2">
            <!-- Hearts -->
            <div class="flex items-center gap-1">
              <Heart
                v-for="i in maxHearts"
                :key="i"
                class="w-5 h-5 transition-all duration-300"
                :class="
                  i <= hearts
                    ? 'fill-rose-500 text-rose-500 scale-100'
                    : 'text-slate-300 dark:text-slate-700 scale-90'
                "
              />
            </div>

            <!-- Hero Character with Active Frame -->
            <div class="relative pt-2">
              <div
                class="transition-transform"
                :class="{
                  'animate-lunge-right': heroAnim === 'attack',
                  'animate-hit-shake': heroAnim === 'hurt'
                }"
              >
                <HeroAvatarBadge
                  :hero-id="game.selectedHeroId"
                  :frame-id="game.selectedFrameId"
                  size="lg"
                />
              </div>

              <!-- Floating Damage on Hero -->
              <div
                v-if="floatingText?.target === 'hero'"
                class="animate-float-up absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-extrabold shadow-md"
              >
                {{ floatingText.text }}
              </div>
            </div>

            <!-- Hero Name & Super Charge Bar -->
            <div class="w-full max-w-[160px] space-y-1">
              <div class="text-xs sm:text-sm font-display font-extrabold text-slate-800 dark:text-white truncate">
                {{ auth.student?.name || game.hero.name }}
              </div>
              <div class="space-y-0.5">
                <div class="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-300"
                    :class="
                      isSuperReady
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 animate-pulse'
                        : 'bg-indigo-500'
                    "
                    :style="{ width: `${Math.min(100, (combo / 2) * 100)}%` }"
                  />
                </div>
                <div
                  class="text-[10px] font-extrabold tracking-wide"
                  :class="isSuperReady ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'"
                >
                  {{ isSuperReady ? `⚡ ${game.hero.superSkillName} SIAP!` : `Jurus Super (${Math.min(combo, 2)}/2)` }}
                </div>
              </div>
            </div>
          </div>

          <!-- CENTER: VS / PROJECTILE FX -->
          <div class="col-span-1 flex items-center justify-center relative h-16">
            <span
              v-if="projectile"
              class="text-3xl sm:text-4xl absolute z-20"
              :class="
                projectile.direction === 'right'
                  ? 'animate-shoot-right'
                  : 'animate-shoot-left'
              "
            >
              {{ projectile.emoji }}
            </span>
            <Swords
              v-else
              class="w-5 h-5 sm:w-6 sm:h-6 text-slate-300 dark:text-slate-600"
            />
          </div>

          <!-- RIGHT: BOSS MONSTER -->
          <div class="col-span-5 flex flex-col items-center text-center space-y-2">
            <!-- Monster Speech Bubble -->
            <div
              class="px-2.5 py-1 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-2xs max-w-[180px] line-clamp-2 min-h-[28px] flex items-center justify-center"
            >
              "{{ monsterQuote }}"
            </div>

            <!-- Monster SVG -->
            <div class="relative">
              <MonsterSvg :variant="monster.variant" :state="monsterAnim" size="md" />

              <!-- Floating Damage on Monster -->
              <div
                v-if="floatingText?.target === 'monster'"
                class="animate-float-up absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-extrabold shadow-md"
                :class="
                  floatingText.tone === 'super'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-emerald-600 text-white'
                "
              >
                {{ floatingText.text }}
              </div>
            </div>

            <!-- Monster Name & HP Bar -->
            <div class="w-full max-w-[160px] space-y-1">
              <div class="text-xs sm:text-sm font-display font-extrabold text-slate-800 dark:text-white truncate">
                {{ monster.name }}
              </div>
              <div class="space-y-0.5">
                <div class="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden p-0.5">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    :class="
                      monsterHpPercent > 50
                        ? 'bg-emerald-500'
                        : monsterHpPercent > 20
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                    "
                    :style="{ width: `${monsterHpPercent}%` }"
                  />
                </div>
                <div class="text-[10px] font-extrabold text-slate-500 dark:text-slate-400">
                  HP {{ monsterHp }} / {{ monsterMaxHp }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== BATTLE FINISHED / VICTORY CARD ==================== -->
      <section
        v-if="battleFinished && battleReward"
        class="animate-pop-in relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-6"
      >
        <!-- Lightweight CSS Confetti Dots on Victory -->
        <div v-if="battleReward.monsterDefeated" class="pointer-events-none absolute inset-x-0 top-0 h-24 overflow-hidden">
          <span
            v-for="n in 14"
            :key="n"
            class="confetti-piece"
            :style="{
              left: `${(n * 7) % 96}%`,
              animationDelay: `${(n % 5) * 0.12}s`,
              backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9'][n % 5]
            }"
          />
        </div>

        <div class="space-y-2 relative z-10">
          <div class="flex items-center justify-center gap-1.5">
            <Star
              v-for="i in 3"
              :key="i"
              class="w-9 h-9 transition-all"
              :class="
                i <= battleReward.starsEarned
                  ? 'fill-amber-400 text-amber-400 drop-shadow-xs scale-110'
                  : 'text-slate-200 dark:text-slate-700'
              "
            />
          </div>

          <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {{
              battleReward.monsterDefeated
                ? `Hore! ${monster.name} Berhasil Dikalahkan! 🎉`
                : 'Pertarungan Selesai! Terus Semangat! 💪'
            }}
          </h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            {{
              battleReward.monsterDefeated
                ? 'Kamu hebat sekali! Monster menyerah karena kecerdasanmu!'
                : 'Kamu sudah berusaha dengan baik. Yuk lihat pembahasannya lalu kalahkan monsternya!'
            }}
          </p>
        </div>

        <!-- Reward Badges -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg mx-auto">
          <div class="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15">
            <div class="font-display text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
              {{ battleReward.score }}
            </div>
            <div class="text-xs font-bold text-indigo-600/80 dark:text-indigo-300/80">Nilai</div>
          </div>
          <div class="p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200/70 dark:border-amber-500/25">
            <div class="font-display text-2xl font-extrabold text-amber-600 dark:text-amber-300">
              +{{ battleReward.pointsEarned }} 🪙
            </div>
            <div class="text-xs font-bold text-amber-700/80 dark:text-amber-300/80">
              Poin Toko
            </div>
          </div>
          <div class="p-3 rounded-2xl bg-sky-50 dark:bg-sky-500/15">
            <div class="font-display text-2xl font-extrabold text-sky-600 dark:text-sky-300">
              +{{ battleReward.xpEarned }}
            </div>
            <div class="text-xs font-bold text-sky-700/80 dark:text-sky-300/80">XP Level</div>
          </div>
          <div class="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15">
            <div class="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-300">
              {{ maxCombo }}x
            </div>
            <div class="text-xs font-bold text-emerald-700/80 dark:text-emerald-300/80">Combo</div>
          </div>
        </div>

        <p v-if="battleReward.isRepeatToday" class="text-xs text-slate-400">
          Paket ini sudah dikerjakan hari ini (poin latihan ulang 50%). Coba paket lain untuk poin penuh!
        </p>

        <!-- Level Up Banner -->
        <div
          v-if="battleReward.leveledUp"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-display font-extrabold text-sm shadow-xs"
        >
          <Sparkles class="w-4 h-4" />
          NAIK LEVEL! Sekarang Level {{ battleReward.newLevel }} — {{ battleReward.newTitle }}!
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <RouterLink
            :to="{ name: 'exam-result', params: { attemptId: savedAttemptId } }"
            class="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-2 shadow-xs"
          >
            <BookOpen class="w-4 h-4" />
            Lihat Pembahasan Lengkap
          </RouterLink>

          <button
            type="button"
            @click="initBattle(true)"
            class="px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2"
          >
            <RotateCcw class="w-4 h-4" />
            Main Lagi (Acak)
          </button>

          <RouterLink
            to="/shop"
            class="px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-display font-extrabold inline-flex items-center gap-2 shadow-2xs"
          >
            <Store class="w-4 h-4" />
            Toko Avatar (🪙 {{ game.points }})
          </RouterLink>

          <RouterLink
            to="/"
            class="px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2"
          >
            <Home class="w-4 h-4" />
            Pilih Misi Lain
          </RouterLink>
        </div>
      </section>

      <!-- ==================== ACTIVE QUESTION CARD ==================== -->
      <section
        v-else-if="currentQuestion"
        class="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="px-3 py-1 rounded-xl text-xs font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            {{ questionTypeLabel(currentQuestion.type, currentQuestion.is_essay) }}
          </span>
          <span
            v-if="isSuperReady && !roundResult"
            class="px-2.5 py-1 rounded-xl text-xs font-extrabold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 inline-flex items-center gap-1"
          >
            <Zap class="w-3.5 h-3.5 fill-current" />
            Jawab benar untuk Jurus Super!
          </span>
        </div>

        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
          {{ currentQuestion.question_text }}
        </h2>

        <!-- TYPE 1: PILIHAN GANDA (1-tap attack!) -->
        <div v-if="currentQuestion.type === 'mcq'" class="grid sm:grid-cols-2 gap-3">
          <button
            v-for="opt in currentQuestion.options_json"
            :key="opt.key"
            type="button"
            :disabled="Boolean(roundResult)"
            @click="submitRoundAnswer(opt.key)"
            class="p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition-all active:scale-[0.98]"
            :class="
              roundResult
                ? String(currentQuestion.correct_answer).toUpperCase() === opt.key
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                  : roundResult.userAnswer === opt.key
                    ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200'
                    : 'border-slate-200 dark:border-slate-800 opacity-50'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10'
            "
          >
            <span
              class="w-9 h-9 rounded-xl font-display font-extrabold text-sm flex items-center justify-center shrink-0"
              :class="
                roundResult && String(currentQuestion.correct_answer).toUpperCase() === opt.key
                  ? 'bg-emerald-600 text-white'
                  : roundResult && roundResult.userAnswer === opt.key
                    ? 'bg-rose-500 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600'
              "
            >
              {{ opt.key }}
            </span>
            <span class="text-base font-semibold leading-snug">{{ opt.text }}</span>
          </button>
        </div>

        <!-- TYPE 2: BENAR / SALAH (1-tap attack!) -->
        <div v-else-if="currentQuestion.type === 'tf'" class="grid grid-cols-2 gap-3">
          <button
            v-for="val in ['Benar', 'Salah']"
            :key="val"
            type="button"
            :disabled="Boolean(roundResult)"
            @click="submitRoundAnswer(val)"
            class="py-5 px-4 rounded-2xl border-2 font-display font-extrabold text-lg transition-all active:scale-[0.98]"
            :class="
              roundResult
                ? String(currentQuestion.correct_answer).toLowerCase() === val.toLowerCase()
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : roundResult.userAnswer === val
                    ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    : 'border-slate-200 dark:border-slate-800 opacity-50'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-indigo-400'
            "
          >
            {{ val === 'Benar' ? '✓ Benar' : '✕ Salah' }}
          </button>
        </div>

        <!-- TYPE 3: PILIHAN GANDA KOMPLEKS (CHECKLIST AKM) -->
        <div v-else-if="currentQuestion.type === 'multi_mcq'" class="space-y-3">
          <p class="text-xs font-bold text-indigo-600 dark:text-indigo-400">
            Pilih semua jawaban yang benar lalu klik tombol Serang!
          </p>
          <div class="grid sm:grid-cols-2 gap-2.5">
            <button
              v-for="opt in currentQuestion.options_json"
              :key="opt.key"
              type="button"
              :disabled="Boolean(roundResult)"
              @click="toggleDraftMulti(opt.key)"
              class="p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-all"
              :class="
                draftMulti.includes(opt.key)
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50 hover:border-indigo-300'
              "
            >
              <span
                class="w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0"
                :class="
                  draftMulti.includes(opt.key)
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                "
              >
                <Check v-if="draftMulti.includes(opt.key)" class="w-4 h-4 stroke-[3]" />
              </span>
              <span class="text-sm sm:text-base font-semibold">
                <strong class="mr-1">{{ opt.key }}.</strong>{{ opt.text }}
              </span>
            </button>
          </div>
          <button
            v-if="!roundResult"
            type="button"
            :disabled="draftMulti.length === 0"
            @click="submitMultiRound"
            class="w-full py-3.5 rounded-2xl font-display font-extrabold text-base text-white shadow-xs disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
            :class="isSuperReady ? 'bg-amber-500 hover:bg-amber-600 text-slate-950' : 'bg-indigo-600 hover:bg-indigo-700'"
          >
            <Zap v-if="isSuperReady" class="w-5 h-5 fill-current" />
            <Swords v-else class="w-5 h-5" />
            {{ isSuperReady ? `Keluarkan ${game.hero.superSkillName}!` : 'Serang Monster!' }}
          </button>
        </div>

        <!-- TYPE 4: ISIAN SINGKAT / ESSAY -->
        <form v-else @submit.prevent="submitShortRound" class="space-y-3">
          <textarea
            v-if="currentQuestion.is_essay"
            v-model="draftShort"
            :disabled="Boolean(roundResult)"
            rows="3"
            placeholder="Tulis jawabanmu di sini..."
            class="w-full p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base font-medium focus:outline-none focus:border-indigo-500"
          />
          <input
            v-else
            v-model="draftShort"
            :disabled="Boolean(roundResult)"
            type="text"
            placeholder="Ketik jawaban singkatmu..."
            class="w-full p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-lg font-bold focus:outline-none focus:border-indigo-500"
          />
          <button
            v-if="!roundResult"
            type="submit"
            :disabled="!draftShort.trim()"
            class="w-full py-3.5 rounded-2xl font-display font-extrabold text-base text-white shadow-xs disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
            :class="isSuperReady ? 'bg-amber-500 hover:bg-amber-600 text-slate-950' : 'bg-indigo-600 hover:bg-indigo-700'"
          >
            <Zap v-if="isSuperReady" class="w-5 h-5 fill-current" />
            <Swords v-else class="w-5 h-5" />
            {{ isSuperReady ? `Keluarkan ${game.hero.superSkillName}!` : 'Serang Monster!' }}
          </button>
        </form>

        <!-- INSTANT ROUND FEEDBACK & EXPLANATION -->
        <div
          v-if="roundResult"
          class="animate-pop-in p-4 sm:p-5 rounded-2xl border space-y-3"
          :class="
            roundResult.status === 'correct' || roundResult.status === 'essay'
              ? 'bg-emerald-50/90 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
              : 'bg-rose-50/90 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
          "
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div
              class="font-display font-extrabold text-base"
              :class="
                roundResult.status === 'correct' || roundResult.status === 'essay'
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : 'text-rose-800 dark:text-rose-300'
              "
            >
              <template v-if="roundResult.status === 'correct'">
                {{
                  roundResult.isSuper
                    ? `⚡ JURUS SUPER! ${game.hero.superSkillName} mengenai ${monster.name} (-${roundResult.damage} HP)!`
                    : `💥 Mantap! ${game.hero.skillName} mengenai ${monster.name} (-${roundResult.damage} HP)!`
                }}
              </template>
              <template v-else-if="roundResult.status === 'essay'">
                ✨ Jawaban uraian terkirim! Bandingkan dengan referensi di bawah ya!
              </template>
              <template v-else>
                🛡️ Belum tepat! Kunci jawaban: {{ formatCorrectAnswerDisplay(currentQuestion) }}
              </template>
            </div>
          </div>

          <div
            v-if="currentQuestion.explanation || currentQuestion.is_essay"
            class="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
          >
            <Lightbulb class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span v-if="currentQuestion.is_essay" class="block font-semibold mb-1">
                Kunci referensi: {{ currentQuestion.correct_answer }}
              </span>
              {{ currentQuestion.explanation }}
            </div>
          </div>

          <button
            type="button"
            @click="nextRound"
            class="w-full py-3 rounded-xl font-display font-extrabold text-sm sm:text-base text-white shadow-xs transition-colors flex items-center justify-center gap-2"
            :class="
              roundResult.status === 'correct' || roundResult.status === 'essay'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            "
          >
            {{
              currentIndex < battleQuestions.length - 1
                ? 'Lanjut Ronde Berikutnya'
                : 'Lihat Hasil Pertarungan!'
            }}
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>

    <!-- Gentle Revive Modal when Hearts Hit 0 -->
    <div
      v-if="showReviveModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
    >
      <div
        class="animate-pop-in w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4 shadow-2xl"
      >
        <div class="text-5xl">{{ game.hero.emoji }}</div>
        <h3 class="font-display text-xl font-extrabold text-slate-900 dark:text-white">
          Hatimu Habis, Jangan Menyerah!
        </h3>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          Setiap pahlawan butuh latihan! Isi ulang 3 hatimu dan lanjutkan mengalahkan <strong>{{ monster.name }}</strong>!
        </p>
        <div class="space-y-2 pt-1">
          <button
            type="button"
            @click="reviveHero"
            class="w-full py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-display font-extrabold text-sm shadow-xs"
          >
            ❤️❤️❤️ Bangkit & Lanjut Belajar!
          </button>
          <button
            type="button"
            @click="initBattle(false)"
            class="w-full py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            Ulangi dari Ronde 1
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
