<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppDataStore } from '@/stores/appData'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { useGamificationStore } from '@/stores/gamification'
import { gradeExam, isAnswered, formatDuration, questionTypeLabel } from '@/utils/grading'
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  Sun,
  Moon,
  AlertTriangle,
  Check,
  LayoutGrid,
  X,
  ArrowLeft,
  Sparkles,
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

const draftStorageKey = computed(() => `pintarsd_exam_draft_${examId.value}`)

const orderedQuestions = ref([])
const currentIndex = ref(0)
const answers = ref({}) // { [questionId]: string | string[] }
const flagged = ref({}) // { [questionId]: boolean }
const remainingSeconds = ref(0)
const elapsedSeconds = ref(0)
const showConfirmModal = ref(false)
const showMobileNav = ref(false)
const submitting = ref(false)
const draftRestored = ref(false)

let timerInterval = null

const currentQuestion = computed(() => orderedQuestions.value[currentIndex.value] || null)

const answeredCount = computed(() =>
  orderedQuestions.value.filter((q) => isAnswered(q, answers.value[q.id])).length
)
const flaggedCount = computed(() =>
  orderedQuestions.value.filter((q) => flagged.value[q.id]).length
)
const unansweredCount = computed(() => orderedQuestions.value.length - answeredCount.value)

function shuffleArray(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function saveDraft() {
  if (!orderedQuestions.value.length) return
  try {
    const payload = {
      orderIds: orderedQuestions.value.map((q) => q.id),
      currentIndex: currentIndex.value,
      answers: answers.value,
      flagged: flagged.value,
      remainingSeconds: remainingSeconds.value,
      elapsedSeconds: elapsedSeconds.value,
      updatedAt: Date.now()
    }
    localStorage.setItem(draftStorageKey.value, JSON.stringify(payload))
  } catch {
    // ignore quota errors
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(draftStorageKey.value)
  } catch {
    // ignore
  }
}

function initExamSession() {
  const baseQuestions = appData.getQuestionsByExam(examId.value)
  if (!baseQuestions.length || !exam.value) return

  const forceFresh = route.query.fresh === '1'
  const shouldShuffle = route.query.shuffle === '1'

  let restored = null
  if (!forceFresh) {
    try {
      const raw = localStorage.getItem(draftStorageKey.value)
      if (raw) restored = JSON.parse(raw)
    } catch {
      restored = null
    }
  } else {
    clearDraft()
  }

  if (restored && Array.isArray(restored.orderIds) && restored.orderIds.length === baseQuestions.length) {
    const byId = Object.fromEntries(baseQuestions.map((q) => [q.id, q]))
    const mapped = restored.orderIds.map((id) => byId[id]).filter(Boolean)
    if (mapped.length === baseQuestions.length) {
      orderedQuestions.value = mapped
      answers.value = restored.answers || {}
      flagged.value = restored.flagged || {}
      currentIndex.value = Math.min(restored.currentIndex || 0, mapped.length - 1)
      remainingSeconds.value =
        exam.value.duration_minutes > 0
          ? Math.max(1, Number(restored.remainingSeconds) || exam.value.duration_minutes * 60)
          : 0
      elapsedSeconds.value = Number(restored.elapsedSeconds) || 0
      draftRestored.value = Object.keys(answers.value).length > 0
      startTimer()
      return
    }
  }

  orderedQuestions.value = shouldShuffle ? shuffleArray(baseQuestions) : baseQuestions
  answers.value = {}
  flagged.value = {}
  currentIndex.value = 0
  remainingSeconds.value = exam.value.duration_minutes > 0 ? exam.value.duration_minutes * 60 : 0
  elapsedSeconds.value = 0
  saveDraft()
  startTimer()
}

function startTimer() {
  if (timerInterval) clearInterval(timerInterval)
  timerInterval = setInterval(() => {
    elapsedSeconds.value += 1
    if (exam.value?.duration_minutes > 0) {
      if (remainingSeconds.value > 0) {
        remainingSeconds.value -= 1
      }
      if (remainingSeconds.value <= 0) {
        clearInterval(timerInterval)
        appData.showToast('Waktu habis! Jawabanmu otomatis dikumpulkan.', 'info')
        finalizeSubmit()
      }
    }
    if (elapsedSeconds.value % 5 === 0) {
      saveDraft()
    }
  }, 1000)
}

watch([answers, flagged, currentIndex], () => {
  saveDraft()
}, { deep: true })

function selectSingleAnswer(questionId, value) {
  answers.value = { ...answers.value, [questionId]: value }
}

function toggleMultiAnswer(questionId, key) {
  const current = Array.isArray(answers.value[questionId]) ? [...answers.value[questionId]] : []
  const idx = current.indexOf(key)
  if (idx >= 0) current.splice(idx, 1)
  else current.push(key)
  answers.value = { ...answers.value, [questionId]: current.sort() }
}

function isMultiSelected(questionId, key) {
  return Array.isArray(answers.value[questionId]) && answers.value[questionId].includes(key)
}

function toggleFlag(questionId) {
  flagged.value = { ...flagged.value, [questionId]: !flagged.value[questionId] }
}

function navButtonClass(q, idx) {
  const isCurrent = idx === currentIndex.value
  const isFlagged = Boolean(flagged.value[q.id])
  const answered = isAnswered(q, answers.value[q.id])

  const ring = isCurrent ? 'ring-2 ring-indigo-600 dark:ring-indigo-400 ring-offset-2 dark:ring-offset-slate-900' : ''

  if (isFlagged) {
    return `${ring} bg-amber-400 text-slate-950 border-amber-500`
  }
  if (answered) {
    return `${ring} bg-emerald-500 text-white border-emerald-600`
  }
  return `${ring} bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700`
}

async function finalizeSubmit() {
  if (submitting.value || !exam.value) return
  submitting.value = true
  if (timerInterval) clearInterval(timerInterval)

  try {
    const result = gradeExam(orderedQuestions.value, answers.value)
    const saved = await appData.recordAttempt({
      exam_id: exam.value.id,
      student_name: auth.student?.name || 'Siswa Pintar',
      student_class: auth.student?.className || cls.value?.name || '',
      score: result.score,
      correct_count: result.correctCount,
      wrong_count: result.wrongCount,
      unanswered_count: result.unansweredCount,
      duration_seconds: elapsedSeconds.value,
      answers_json: answers.value
    })
    game.recordBattleReward({
      examId: exam.value.id,
      score: result.score,
      correctCount: result.correctCount,
      maxCombo: 0,
      monsterDefeated: result.score >= 75
    })
    clearDraft()
    router.replace({ name: 'exam-result', params: { attemptId: saved.id } })
  } catch (err) {
    appData.showToast(err.message || 'Gagal menyimpan hasil ujian.', 'error')
    submitting.value = false
  }
}

onMounted(async () => {
  await appData.loadAll()
  initExamSession()
})

onBeforeUnmount(() => {
  if (timerInterval) clearInterval(timerInterval)
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
    <!-- Distraction-free Exam Header -->
    <header
      class="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md"
    >
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <RouterLink
            to="/"
            class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            title="Kembali ke beranda (jawaban tetap tersimpan otomatis)"
          >
            <ArrowLeft class="w-4 h-4" />
          </RouterLink>
          <div class="min-w-0">
            <h1 class="font-display font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">
              {{ exam?.title || 'Memuat Ujian...' }}
            </h1>
            <div class="text-xs text-slate-500 dark:text-slate-400 truncate">
              {{ auth.student?.name || 'Siswa' }} • {{ subject?.name }} • {{ cls?.name }}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <!-- Timer / Relaxed Mode -->
          <div
            v-if="exam?.duration_minutes > 0"
            class="px-3 py-1.5 rounded-xl font-mono font-bold text-sm flex items-center gap-1.5 border"
            :class="
              remainingSeconds <= 120
                ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30 animate-pulse'
                : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
            "
          >
            <Clock class="w-4 h-4" />
            {{ formatDuration(remainingSeconds) }}
          </div>
          <div
            v-else
            class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30"
          >
            <Sparkles class="w-3.5 h-3.5" />
            Mode Santai
          </div>

          <!-- Mobile Question Grid Trigger -->
          <button
            type="button"
            @click="showMobileNav = true"
            class="lg:hidden px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
          >
            <LayoutGrid class="w-4 h-4" />
            {{ answeredCount }}/{{ orderedQuestions.length }}
          </button>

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

          <button
            type="button"
            @click="theme.toggleTheme()"
            class="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-amber-300"
            aria-label="Ganti Tema"
          >
            <Sun v-if="theme.isDark" class="w-4 h-4" />
            <Moon v-else class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Thin Progress Bar -->
      <div class="h-1 w-full bg-slate-100 dark:bg-slate-800">
        <div
          class="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
          :style="{
            width: orderedQuestions.length
              ? `${Math.round((answeredCount / orderedQuestions.length) * 100)}%`
              : '0%'
          }"
        />
      </div>
    </header>

    <!-- Not Found State -->
    <div v-if="!exam || orderedQuestions.length === 0" class="flex-1 flex items-center justify-center p-6">
      <div class="text-center space-y-3 max-w-sm">
        <p class="font-display font-bold text-lg text-slate-800 dark:text-white">
          Paket soal tidak ditemukan atau belum memiliki soal.
        </p>
        <RouterLink
          to="/"
          class="inline-flex px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold"
        >
          Kembali ke Beranda
        </RouterLink>
      </div>
    </div>

    <!-- Main Exam Workspace -->
    <div v-else class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-6 items-start">
      <!-- Question Canvas (Left / Center) -->
      <div class="lg:col-span-8 space-y-5">
        <div
          v-if="draftRestored"
          class="px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-xs font-medium text-sky-800 dark:text-sky-200 flex items-center justify-between gap-2"
        >
          <span>Jawabanmu sebelumnya otomatis dipulihkan dari penyimpanan perangkat.</span>
          <button type="button" @click="draftRestored = false" class="text-sky-600 dark:text-sky-300 font-bold">
            Oke
          </button>
        </div>

        <div
          v-if="currentQuestion"
          class="p-5 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6"
        >
          <!-- Question Meta -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span
                class="px-3 py-1 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-extrabold"
              >
                Soal {{ currentIndex + 1 }} / {{ orderedQuestions.length }}
              </span>
              <span
                class="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold"
              >
                {{ questionTypeLabel(currentQuestion.type, currentQuestion.is_essay) }}
              </span>
            </div>

            <button
              type="button"
              @click="toggleFlag(currentQuestion.id)"
              class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors inline-flex items-center gap-1.5"
              :class="
                flagged[currentQuestion.id]
                  ? 'bg-amber-400 text-slate-950 border-amber-500'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-amber-50 dark:hover:bg-amber-500/10'
              "
            >
              <Flag class="w-3.5 h-3.5" />
              {{ flagged[currentQuestion.id] ? 'Ditandai Ragu-ragu' : 'Tandai Ragu-ragu' }}
            </button>
          </div>

          <!-- Question Text -->
          <div
            class="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line"
          >
            {{ currentQuestion.question_text }}
          </div>

          <!-- TYPE 1: PILIHAN GANDA (MCQ) -->
          <div v-if="currentQuestion.type === 'mcq'" class="space-y-3">
            <button
              v-for="opt in currentQuestion.options_json"
              :key="opt.key"
              type="button"
              @click="selectSingleAnswer(currentQuestion.id, opt.key)"
              class="w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5"
              :class="
                answers[currentQuestion.id] === opt.key
                  ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-500/15 dark:border-indigo-400 shadow-2xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-slate-600'
              "
            >
              <span
                class="w-9 h-9 rounded-xl font-display font-extrabold text-sm flex items-center justify-center shrink-0 transition-colors"
                :class="
                  answers[currentQuestion.id] === opt.key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600'
                "
              >
                {{ opt.key }}
              </span>
              <span class="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-snug">
                {{ opt.text }}
              </span>
            </button>
          </div>

          <!-- TYPE 2: BENAR / SALAH -->
          <div v-else-if="currentQuestion.type === 'tf'" class="grid grid-cols-2 gap-4 pt-1">
            <button
              v-for="opt in ['Benar', 'Salah']"
              :key="opt"
              type="button"
              @click="selectSingleAnswer(currentQuestion.id, opt)"
              class="py-6 px-4 rounded-2xl border-2 font-display font-extrabold text-lg sm:text-xl transition-all flex flex-col items-center justify-center gap-2"
              :class="
                answers[currentQuestion.id] === opt
                  ? opt === 'Benar'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200 hover:border-indigo-300'
              "
            >
              <span>{{ opt === 'Benar' ? '✓ Benar' : '✕ Salah' }}</span>
            </button>
          </div>

          <!-- TYPE 3: PILIHAN GANDA KOMPLEKS (CHECKLIST AKM) -->
          <div v-else-if="currentQuestion.type === 'multi_mcq'" class="space-y-3">
            <p class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Kamu boleh memilih lebih dari satu jawaban yang benar.
            </p>
            <button
              v-for="opt in currentQuestion.options_json"
              :key="opt.key"
              type="button"
              @click="toggleMultiAnswer(currentQuestion.id, opt.key)"
              class="w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5"
              :class="
                isMultiSelected(currentQuestion.id, opt.key)
                  ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-500/15 dark:border-indigo-400'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300'
              "
            >
              <span
                class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border-2 transition-colors"
                :class="
                  isMultiSelected(currentQuestion.id, opt.key)
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                "
              >
                <Check v-if="isMultiSelected(currentQuestion.id, opt.key)" class="w-4 h-4 stroke-[3]" />
              </span>
              <span class="font-extrabold text-sm text-slate-500 dark:text-slate-400 w-5">
                {{ opt.key }}.
              </span>
              <span class="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-snug">
                {{ opt.text }}
              </span>
            </button>
          </div>

          <!-- TYPE 4: ISIAN SINGKAT / ESSAY -->
          <div v-else class="space-y-2">
            <label class="block text-sm font-semibold text-slate-600 dark:text-slate-400">
              {{
                currentQuestion.is_essay
                  ? 'Tulis jawaban uraianmu di kotak di bawah ini (kunci jawaban akan tampil untuk koreksi mandiri):'
                  : 'Ketik jawaban singkatmu di bawah ini:'
              }}
            </label>
            <textarea
              v-if="currentQuestion.is_essay"
              :value="answers[currentQuestion.id] || ''"
              @input="selectSingleAnswer(currentQuestion.id, $event.target.value)"
              rows="4"
              placeholder="Tulis penjelasanmu di sini..."
              class="w-full p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-base sm:text-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <input
              v-else
              type="text"
              :value="answers[currentQuestion.id] || ''"
              @input="selectSingleAnswer(currentQuestion.id, $event.target.value)"
              placeholder="Ketik jawabanmu..."
              class="w-full p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-lg font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <!-- Bottom Navigation Bar -->
        <div class="flex items-center justify-between gap-3">
          <button
            type="button"
            :disabled="currentIndex === 0"
            @click="currentIndex--"
            class="px-4 sm:px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-sm sm:text-base disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors"
          >
            <ChevronLeft class="w-5 h-5" />
            Sebelumnya
          </button>

          <button
            v-if="currentIndex < orderedQuestions.length - 1"
            type="button"
            @click="currentIndex++"
            class="px-5 sm:px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-1.5 transition-colors"
          >
            Selanjutnya
            <ChevronRight class="w-5 h-5" />
          </button>

          <button
            v-else
            type="button"
            @click="showConfirmModal = true"
            class="px-5 sm:px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 transition-colors"
          >
            <Send class="w-4 h-4" />
            Selesai & Kumpulkan
          </button>
        </div>
      </div>

      <!-- Desktop Question Navigator Sidebar -->
      <aside
        class="hidden lg:block lg:col-span-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs sticky top-24 space-y-5"
      >
        <div class="flex items-center justify-between">
          <h2 class="font-display font-extrabold text-base text-slate-900 dark:text-white">
            Navigasi Soal
          </h2>
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">
            {{ answeredCount }} / {{ orderedQuestions.length }} terjawab
          </span>
        </div>

        <div class="grid grid-cols-5 gap-2.5">
          <button
            v-for="(q, idx) in orderedQuestions"
            :key="q.id"
            type="button"
            @click="currentIndex = idx"
            class="h-11 rounded-xl border font-display font-extrabold text-sm transition-all"
            :class="navButtonClass(q, idx)"
          >
            {{ idx + 1 }}
          </button>
        </div>

        <!-- Legend -->
        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div class="flex items-center gap-1.5">
            <span class="w-3.5 h-3.5 rounded bg-emerald-500 shrink-0" /> Dijawab
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-3.5 h-3.5 rounded bg-amber-400 shrink-0" /> Ragu
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-3.5 h-3.5 rounded bg-slate-200 dark:bg-slate-700 shrink-0" /> Kosong
          </div>
        </div>

        <button
          type="button"
          @click="showConfirmModal = true"
          class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2"
        >
          <Send class="w-4 h-4" />
          Selesai & Lihat Nilai
        </button>
      </aside>
    </div>

    <!-- Mobile Navigator Drawer -->
    <div
      v-if="showMobileNav"
      class="lg:hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end"
      @click.self="showMobileNav = false"
    >
      <div class="w-full rounded-t-3xl bg-white dark:bg-slate-900 p-6 space-y-5 max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h2 class="font-display font-extrabold text-lg">Navigasi Nomor Soal</h2>
          <button type="button" @click="showMobileNav = false" class="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="grid grid-cols-5 gap-2.5">
          <button
            v-for="(q, idx) in orderedQuestions"
            :key="q.id"
            type="button"
            @click="currentIndex = idx; showMobileNav = false"
            class="h-11 rounded-xl border font-display font-extrabold text-sm"
            :class="navButtonClass(q, idx)"
          >
            {{ idx + 1 }}
          </button>
        </div>

        <div class="flex justify-between text-xs text-slate-600 dark:text-slate-400">
          <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-emerald-500" /> Dijawab</span>
          <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-amber-400" /> Ragu-ragu</span>
          <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700" /> Belum</span>
        </div>

        <button
          type="button"
          @click="showMobileNav = false; showConfirmModal = true"
          class="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm"
        >
          Selesai & Kumpulkan
        </button>
      </div>
    </div>

    <!-- Submit Confirmation Modal -->
    <div
      v-if="showConfirmModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
      @click.self="showConfirmModal = false"
    >
      <div
        class="animate-pop-in w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5"
      >
        <div class="space-y-1.5">
          <h3 class="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            Yakin sudah selesai?
          </h3>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Cek dulu ringkasan jawabanmu sebelum dikumpulkan ya!
          </p>
        </div>

        <div class="grid grid-cols-3 gap-2.5 text-center">
          <div class="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15">
            <div class="text-xl font-display font-extrabold text-emerald-700 dark:text-emerald-300">
              {{ answeredCount }}
            </div>
            <div class="text-xs font-semibold text-emerald-700/80 dark:text-emerald-300/80">Dijawab</div>
          </div>
          <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15">
            <div class="text-xl font-display font-extrabold text-amber-700 dark:text-amber-300">
              {{ flaggedCount }}
            </div>
            <div class="text-xs font-semibold text-amber-700/80 dark:text-amber-300/80">Ragu-ragu</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
            <div class="text-xl font-display font-extrabold text-slate-700 dark:text-slate-200">
              {{ unansweredCount }}
            </div>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">Kosong</div>
          </div>
        </div>

        <div
          v-if="unansweredCount > 0 || flaggedCount > 0"
          class="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-200"
        >
          <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Masih ada
            <strong v-if="unansweredCount > 0">{{ unansweredCount }} soal belum dijawab</strong>
            <span v-if="unansweredCount > 0 && flaggedCount > 0"> dan </span>
            <strong v-if="flaggedCount > 0">{{ flaggedCount }} soal ditandai ragu-ragu</strong>.
            Kamu bisa periksa lagi atau langsung kumpulkan.
          </span>
        </div>

        <div class="flex items-center gap-3">
          <button
            type="button"
            @click="showConfirmModal = false"
            class="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Periksa Lagi
          </button>
          <button
            type="button"
            :disabled="submitting"
            @click="finalizeSubmit"
            class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold shadow-xs"
          >
            {{ submitting ? 'Menghitung...' : 'Ya, Kumpulkan!' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
