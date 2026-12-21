<script setup>
import { ref, computed } from 'vue'
import { useAppDataStore } from '@/stores/appData'
import { useAuthStore } from '@/stores/auth'
import { formatDuration } from '@/utils/grading'
import { History, Trophy, Clock, Eye, Trash2, BookOpen, TrendingUp } from 'lucide-vue-next'

const appData = useAppDataStore()
const auth = useAuthStore()

const onlyCurrentStudent = ref(false)

const displayedAttempts = computed(() => {
  return appData.attempts.filter((a) => {
    if (onlyCurrentStudent.value && auth.student?.name) {
      return a.student_name.toLowerCase() === auth.student.name.toLowerCase()
    }
    return true
  })
})

const avgScore = computed(() => {
  if (!displayedAttempts.value.length) return 0
  const sum = displayedAttempts.value.reduce((acc, a) => acc + (a.score || 0), 0)
  return Math.round(sum / displayedAttempts.value.length)
})

const highestScore = computed(() => {
  if (!displayedAttempts.value.length) return 0
  return Math.max(...displayedAttempts.value.map((a) => a.score || 0))
})

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function scoreColorClass(score) {
  if (score >= 85) return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
  if (score >= 65) return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
  if (score >= 50) return 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
  return 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <History class="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
          Riwayat Nilai Latihan
        </h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Pantau perkembangan belajar dan buka kembali pembahasan soal kapan saja.
        </p>
      </div>

      <label
        v-if="auth.isStudentLoggedIn"
        class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold cursor-pointer"
      >
        <input v-model="onlyCurrentStudent" type="checkbox" class="rounded text-indigo-600" />
        Hanya tampilkan milik {{ auth.student.name }}
      </label>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-3 gap-3 sm:gap-4">
      <div class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div class="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
          <BookOpen class="w-4 h-4 text-indigo-500" /> Total Latihan
        </div>
        <div class="font-display text-2xl sm:text-3xl font-extrabold mt-1">
          {{ displayedAttempts.length }}
        </div>
      </div>
      <div class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div class="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
          <TrendingUp class="w-4 h-4 text-sky-500" /> Rata-rata
        </div>
        <div class="font-display text-2xl sm:text-3xl font-extrabold mt-1">
          {{ avgScore }}
        </div>
      </div>
      <div class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div class="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
          <Trophy class="w-4 h-4 text-amber-500" /> Tertinggi
        </div>
        <div class="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
          {{ highestScore }}
        </div>
      </div>
    </div>

    <!-- Attempts List -->
    <div
      v-if="displayedAttempts.length === 0"
      class="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3"
    >
      <p class="font-display font-bold text-slate-700 dark:text-slate-200">
        Belum ada riwayat pengerjaan
      </p>
      <p class="text-sm text-slate-500 dark:text-slate-400">
        Yuk mulai kerjakan satu paket latihan soal dulu!
      </p>
      <RouterLink
        to="/"
        class="inline-flex px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
      >
        Pilih Paket Latihan
      </RouterLink>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="att in displayedAttempts"
        :key="att.id"
        class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div class="flex items-start sm:items-center gap-4">
          <div
            class="w-14 h-14 rounded-2xl font-display font-extrabold text-xl flex items-center justify-center shrink-0"
            :class="scoreColorClass(att.score)"
          >
            {{ att.score }}
          </div>
          <div class="space-y-1">
            <h3 class="font-display font-extrabold text-base text-slate-900 dark:text-white">
              {{ appData.examMap[att.exam_id]?.title || 'Paket Ujian' }}
            </h3>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span class="font-bold text-slate-700 dark:text-slate-300">{{ att.student_name }}</span>
              <span v-if="att.student_class">• {{ att.student_class }}</span>
              <span>• Benar {{ att.correct_count }}, Salah {{ att.wrong_count }}</span>
              <span class="inline-flex items-center gap-1">
                <Clock class="w-3.5 h-3.5" /> {{ formatDuration(att.duration_seconds) }}
              </span>
              <span>• {{ formatDate(att.created_at) }}</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 self-end sm:self-center">
          <RouterLink
            :to="{ name: 'exam-result', params: { attemptId: att.id } }"
            class="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Eye class="w-4 h-4" />
            Pembahasan
          </RouterLink>
          <button
            type="button"
            @click="appData.removeAttempt(att.id)"
            class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            title="Hapus riwayat"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
