<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppDataStore } from '@/stores/appData'
import { useGamificationStore } from '@/stores/gamification'
import {
  gradeExam,
  getEncouragement,
  formatDuration,
  formatCorrectAnswerDisplay,
  parseMultiAnswer,
  questionTypeLabel
} from '@/utils/grading'
import {
  Trophy,
  CheckCircle2,
  XCircle,
  MinusCircle,
  RotateCcw,
  Printer,
  Home,
  Lightbulb,
  BookOpen,
  Star,
  Swords
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const appData = useAppDataStore()
const game = useGamificationStore()

const recentPointsEarned = computed(() => {
  if (!game.lastReward) return null
  // Tampilkan jika baru saja selesai dalam 60 detik terakhir
  if (Date.now() - game.lastReward.timestamp < 60000) {
    return game.lastReward.pointsEarned
  }
  return null
})

const filterTab = ref('all') // 'all' | 'wrong' | 'correct'
const shuffleRetry = ref(true)
const printBlankMode = ref(false)

onMounted(async () => {
  await appData.loadAll()
})

const attempt = computed(() =>
  appData.attempts.find((a) => a.id === String(route.params.attemptId))
)
const exam = computed(() => (attempt.value ? appData.examMap[attempt.value.exam_id] : null))
const subject = computed(() => (exam.value ? appData.subjectMap[exam.value.subject_id] : null))
const cls = computed(() => (exam.value ? appData.classMap[exam.value.class_id] : null))
const examQuestions = computed(() =>
  exam.value ? appData.getQuestionsByExam(exam.value.id) : []
)

const evaluation = computed(() =>
  gradeExam(examQuestions.value, attempt.value?.answers_json || {})
)

const encouragement = computed(() => getEncouragement(attempt.value?.score ?? evaluation.value.score))

const starsCount = computed(() => {
  const s = attempt.value?.score ?? 0
  if (s >= 90) return 3
  if (s >= 70) return 2
  if (s >= 40) return 1
  return 0
})

const filteredQuestions = computed(() => {
  return examQuestions.value
    .map((q, idx) => ({
      question: q,
      number: idx + 1,
      userAnswer: attempt.value?.answers_json?.[q.id],
      detail: evaluation.value.details[q.id] || { status: 'unanswered' }
    }))
    .filter((item) => {
      if (filterTab.value === 'wrong') {
        return item.detail.status === 'wrong' || item.detail.status === 'unanswered'
      }
      if (filterTab.value === 'correct') {
        return item.detail.status === 'correct'
      }
      return true
    })
})

function retryExam() {
  if (!exam.value) return
  router.push({
    name: 'exam-runner',
    params: { id: exam.value.id },
    query: { fresh: '1', ...(shuffleRetry.value ? { shuffle: '1' } : {}) }
  })
}

function triggerPrint(blankSheet = false) {
  printBlankMode.value = blankSheet
  setTimeout(() => {
    window.print()
    setTimeout(() => {
      printBlankMode.value = false
    }, 300)
  }, 80)
}

function optionReviewClass(question, optKey, userAnswer) {
  if (printBlankMode.value) {
    return 'border-slate-200 bg-white text-slate-800'
  }
  const isCorrectOption =
    question.type === 'multi_mcq'
      ? parseMultiAnswer(question.correct_answer).includes(optKey)
      : String(question.correct_answer).toUpperCase() === String(optKey).toUpperCase()

  const isUserSelected =
    question.type === 'multi_mcq'
      ? parseMultiAnswer(userAnswer).includes(optKey)
      : String(userAnswer || '').toUpperCase() === String(optKey).toUpperCase()

  if (isCorrectOption) {
    return 'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
  }
  if (isUserSelected && !isCorrectOption) {
    return 'border-rose-400 bg-rose-50/90 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200'
  }
  return 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
}

function isOptionSelectedByUser(question, optKey, userAnswer) {
  if (question.type === 'multi_mcq') {
    return parseMultiAnswer(userAnswer).includes(optKey)
  }
  return String(userAnswer || '').toUpperCase() === String(optKey).toUpperCase()
}

function isOptionCorrect(question, optKey) {
  if (question.type === 'multi_mcq') {
    return parseMultiAnswer(question.correct_answer).includes(optKey)
  }
  return String(question.correct_answer).toUpperCase() === String(optKey).toUpperCase()
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
    <!-- Not Found -->
    <div
      v-if="!attempt || !exam"
      class="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4"
    >
      <p class="font-display font-bold text-lg">Data hasil ujian tidak ditemukan.</p>
      <RouterLink to="/" class="inline-flex px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold">
        Kembali ke Beranda
      </RouterLink>
    </div>

    <template v-else>
      <!-- Print Header (only visible when printing) -->
      <div class="hidden print-only border-b-2 border-slate-300 pb-4 mb-4">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="font-display text-2xl font-extrabold text-slate-900">
              PintarSD — {{ printBlankMode ? 'Lembar Latihan Soal' : 'Laporan Hasil & Pembahasan' }}
            </h1>
            <p class="text-sm text-slate-600">
              {{ exam.title }} • {{ subject?.name }} • {{ cls?.name }}
            </p>
          </div>
          <div class="text-right text-sm">
            <div v-if="printBlankMode">Nama: _______________________</div>
            <div v-else>
              <strong>{{ attempt.student_name }}</strong> ({{ attempt.student_class || cls?.name }})
              <div class="font-bold text-lg">Nilai: {{ attempt.score }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Score Summary Hero Card -->
      <section
        v-show="!printBlankMode"
        class="animate-pop-in print-card rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden"
      >
        <div
          class="p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6"
          :class="{
            'bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900':
              encouragement.tone === 'emerald',
            'bg-gradient-to-br from-indigo-50 via-white to-sky-50/60 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900':
              encouragement.tone === 'indigo',
            'bg-gradient-to-br from-amber-50 via-white to-orange-50/50 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900':
              encouragement.tone === 'amber',
            'bg-gradient-to-br from-rose-50 via-white to-orange-50/40 dark:from-rose-950/30 dark:via-slate-900 dark:to-slate-900':
              encouragement.tone === 'rose'
          }"
        >
          <!-- Big Score Circle -->
          <div
            class="w-32 h-32 rounded-3xl flex flex-col items-center justify-center shrink-0 shadow-sm border-2"
            :class="{
              'bg-emerald-600 text-white border-emerald-400': encouragement.tone === 'emerald',
              'bg-indigo-600 text-white border-indigo-400': encouragement.tone === 'indigo',
              'bg-amber-500 text-white border-amber-300': encouragement.tone === 'amber',
              'bg-rose-500 text-white border-rose-300': encouragement.tone === 'rose'
            }"
          >
            <span class="text-xs font-bold uppercase tracking-wider opacity-90">Nilai Kamu</span>
            <span class="font-display text-5xl font-extrabold leading-none mt-1">
              {{ attempt.score }}
            </span>
            <div class="flex items-center gap-0.5 mt-1.5">
              <Star
                v-for="i in 3"
                :key="i"
                class="w-4 h-4"
                :class="i <= starsCount ? 'fill-amber-300 text-amber-300' : 'text-white/35'"
              />
            </div>
          </div>

          <div class="text-center sm:text-left space-y-2 flex-1">
            <div
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700"
            >
              <Trophy class="w-3.5 h-3.5 text-amber-500" />
              {{ encouragement.badge }} • {{ attempt.student_name }}
            </div>
            <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {{ encouragement.title }}
            </h1>
            <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {{ encouragement.subtitle }}
            </p>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span>{{ exam.title }} • {{ subject?.name }} • Durasi: {{ formatDuration(attempt.duration_seconds) }}</span>
              <RouterLink
                v-if="recentPointsEarned !== null"
                to="/shop"
                class="no-print inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-extrabold hover:bg-amber-200 transition-colors"
              >
                +{{ recentPointsEarned }} 🪙 Poin Toko!
              </RouterLink>
            </div>
          </div>
        </div>

        <!-- Breakdown Counters -->
        <div class="grid grid-cols-3 sm:grid-cols-4 divide-x divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
          <div class="p-4 text-center">
            <div class="text-2xl font-display font-extrabold text-emerald-600 dark:text-emerald-400">
              {{ evaluation.correctCount }}
            </div>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Benar</div>
          </div>
          <div class="p-4 text-center">
            <div class="text-2xl font-display font-extrabold text-rose-600 dark:text-rose-400">
              {{ evaluation.wrongCount }}
            </div>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Salah</div>
          </div>
          <div class="p-4 text-center">
            <div class="text-2xl font-display font-extrabold text-slate-500 dark:text-slate-400">
              {{ evaluation.unansweredCount }}
            </div>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Kosong</div>
          </div>
          <div class="hidden sm:block p-4 text-center">
            <div class="text-2xl font-display font-extrabold text-indigo-600 dark:text-indigo-400">
              {{ evaluation.totalQuestions }}
            </div>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              Total Soal{{ evaluation.essayCount ? ` (${evaluation.essayCount} Essay)` : '' }}
            </div>
          </div>
        </div>
      </section>

      <!-- Action Toolbar -->
      <section
        class="no-print p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
      >
        <div class="flex flex-wrap items-center gap-3">
          <RouterLink
            :to="{ name: 'monster-battle', params: { id: exam.id }, query: shuffleRetry ? { shuffle: '1' } : {} }"
            class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
          >
            <Swords class="w-4 h-4" />
            Lawan Monster Lagi
          </RouterLink>

          <button
            type="button"
            @click="retryExam"
            class="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold inline-flex items-center gap-2 transition-colors"
          >
            <RotateCcw class="w-4 h-4" />
            Ulangi Mode Ujian
          </button>

          <label class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input v-model="shuffleRetry" type="checkbox" class="rounded text-indigo-600" />
            Acak urutan soal
          </label>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="triggerPrint(false)"
            class="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <Printer class="w-4 h-4" />
            Cetak Hasil / PDF
          </button>
          <button
            type="button"
            @click="triggerPrint(true)"
            class="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
            title="Cetak lembar soal kosong tanpa kunci jawaban untuk latihan di kertas"
          >
            <BookOpen class="w-4 h-4" />
            Cetak Lembar Soal
          </button>
          <RouterLink
            to="/"
            class="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <Home class="w-4 h-4" />
            Beranda
          </RouterLink>
        </div>
      </section>

      <!-- Review Filter Tabs -->
      <section class="space-y-4">
        <div class="no-print flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            Review Jawaban & Pembahasan
          </h2>
          <div class="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              @click="filterTab = 'all'"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
              :class="
                filterTab === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              "
            >
              Semua ({{ examQuestions.length }})
            </button>
            <button
              type="button"
              @click="filterTab = 'wrong'"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
              :class="
                filterTab === 'wrong'
                  ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              "
            >
              Salah / Kosong ({{ evaluation.wrongCount + evaluation.unansweredCount }})
            </button>
            <button
              type="button"
              @click="filterTab = 'correct'"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
              :class="
                filterTab === 'correct'
                  ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              "
            >
              Benar ({{ evaluation.correctCount }})
            </button>
          </div>
        </div>

        <div
          v-if="filteredQuestions.length === 0"
          class="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500"
        >
          Tidak ada soal pada filter ini.
        </div>

        <!-- Question Review Cards -->
        <div class="space-y-4">
          <article
            v-for="item in filteredQuestions"
            :key="item.question.id"
            class="print-avoid-break print-card p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <!-- Top Status Badge -->
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span
                  class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-extrabold"
                >
                  Soal {{ item.number }}
                </span>
                <span class="text-xs font-semibold text-slate-400">
                  {{ questionTypeLabel(item.question.type, item.question.is_essay) }}
                </span>
              </div>

              <template v-if="!printBlankMode">
                <span
                  v-if="item.detail.status === 'correct'"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                >
                  <CheckCircle2 class="w-3.5 h-3.5" /> Benar
                </span>
                <span
                  v-else-if="item.detail.status === 'wrong'"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300"
                >
                  <XCircle class="w-3.5 h-3.5" /> Salah
                </span>
                <span
                  v-else-if="item.detail.status === 'essay'"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300"
                >
                  Koreksi Mandiri
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                >
                  <MinusCircle class="w-3.5 h-3.5" /> Tidak Dijawab
                </span>
              </template>
            </div>

            <!-- Question Text -->
            <p class="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
              {{ item.question.question_text }}
            </p>

            <!-- Options Review (MCQ / Multi-MCQ / TF) -->
            <div
              v-if="item.question.type === 'mcq' || item.question.type === 'multi_mcq' || item.question.type === 'tf'"
              class="grid sm:grid-cols-2 gap-2.5"
            >
              <div
                v-for="opt in item.question.options_json"
                :key="opt.key"
                class="p-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-2"
                :class="optionReviewClass(item.question, opt.key, item.userAnswer)"
              >
                <div class="flex items-center gap-2.5">
                  <span class="font-extrabold shrink-0">{{ opt.key }}.</span>
                  <span>{{ opt.text }}</span>
                </div>
                <div v-if="!printBlankMode" class="shrink-0 text-[11px] font-bold">
                  <span
                    v-if="isOptionCorrect(item.question, opt.key) && isOptionSelectedByUser(item.question, opt.key, item.userAnswer)"
                    class="text-emerald-700 dark:text-emerald-300"
                  >
                    ✓ Jawabanmu
                  </span>
                  <span
                    v-else-if="isOptionCorrect(item.question, opt.key)"
                    class="text-emerald-700 dark:text-emerald-300"
                  >
                    ✓ Kunci
                  </span>
                  <span
                    v-else-if="isOptionSelectedByUser(item.question, opt.key, item.userAnswer)"
                    class="text-rose-700 dark:text-rose-300"
                  >
                    ✕ Jawabanmu
                  </span>
                </div>
              </div>
            </div>

            <!-- Short Answer / Essay Review -->
            <div v-else class="space-y-2.5">
              <div v-if="printBlankMode" class="h-14 border-b border-dashed border-slate-400" />
              <template v-else>
                <div class="grid sm:grid-cols-2 gap-3 text-sm">
                  <div
                    class="p-3.5 rounded-xl border"
                    :class="
                      item.detail.status === 'correct'
                        ? 'border-emerald-400 bg-emerald-50/80 dark:bg-emerald-500/15'
                        : item.detail.status === 'wrong'
                          ? 'border-rose-400 bg-rose-50/80 dark:bg-rose-500/15'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60'
                    "
                  >
                    <div class="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Jawabanmu:</div>
                    <div class="font-semibold text-slate-900 dark:text-white">
                      {{ item.userAnswer || '(Kosong)' }}
                    </div>
                  </div>

                  <div
                    class="p-3.5 rounded-xl border border-emerald-400/80 bg-emerald-50/70 dark:bg-emerald-500/10"
                  >
                    <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                      Kunci Jawaban:
                    </div>
                    <div class="font-semibold text-emerald-900 dark:text-emerald-100">
                      {{ formatCorrectAnswerDisplay(item.question) }}
                    </div>
                  </div>
                </div>
              </template>
            </div>

            <!-- Explanation Box -->
            <div
              v-if="!printBlankMode && item.question.explanation"
              class="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/20 flex items-start gap-3"
            >
              <Lightbulb class="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div class="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <span class="font-bold text-indigo-700 dark:text-indigo-300">Pembahasan: </span>
                {{ item.question.explanation }}
              </div>
            </div>
          </article>
        </div>
      </section>
    </template>
  </div>
</template>
