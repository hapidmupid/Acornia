<script setup>
import { computed } from 'vue'
import { useAppDataStore } from '@/stores/appData'
import { useAuthStore } from '@/stores/auth'
import {
  FolderKanban,
  FileText,
  HelpCircle,
  Users,
  Plus,
  ArrowRight,
  Database,
  RotateCcw,
  Sparkles,
  ClipboardPaste
} from 'lucide-vue-next'

const appData = useAppDataStore()
const auth = useAuthStore()

const publishedCount = computed(() => appData.exams.filter((e) => e.is_published).length)
const recentExams = computed(() => appData.exams.slice(0, 5))
const recentAttempts = computed(() => appData.attempts.slice(0, 5))

function confirmReset() {
  if (confirm('Kembalikan data lokal ke contoh awal? Perubahan lokal akan diganti.')) {
    appData.resetDemo()
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
    <!-- Top Header -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Dashboard Admin
        </h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Masuk sebagai <strong>{{ auth.adminUser?.email }}</strong>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border"
          :class="
            appData.mode === 'supabase'
              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
          "
        >
          <Database class="w-3.5 h-3.5" />
          {{ appData.mode === 'supabase' ? 'Supabase PostgreSQL' : 'Mode Lokal (localStorage)' }}
        </span>

        <button
          v-if="appData.mode === 'local'"
          type="button"
          @click="confirmReset"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          Reset Data Demo
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">Kelas & Mapel</span>
          <FolderKanban class="w-5 h-5 text-indigo-500" />
        </div>
        <div class="font-display text-2xl sm:text-3xl font-extrabold mt-2">
          {{ appData.classes.length }} / {{ appData.subjects.length }}
        </div>
        <div class="text-xs text-slate-400 mt-1">Kelas SD • Mata Pelajaran</div>
      </div>

      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">Paket Ujian</span>
          <FileText class="w-5 h-5 text-emerald-500" />
        </div>
        <div class="font-display text-2xl sm:text-3xl font-extrabold mt-2">
          {{ appData.exams.length }}
        </div>
        <div class="text-xs text-slate-400 mt-1">
          {{ publishedCount }} Terbit • {{ appData.exams.length - publishedCount }} Draft
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">Bank Soal</span>
          <HelpCircle class="w-5 h-5 text-amber-500" />
        </div>
        <div class="font-display text-2xl sm:text-3xl font-extrabold mt-2">
          {{ appData.questions.length }}
        </div>
        <div class="text-xs text-slate-400 mt-1">PG, Benar/Salah, Isian, AKM</div>
      </div>

      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400">Pengerjaan Siswa</span>
          <Users class="w-5 h-5 text-sky-500" />
        </div>
        <div class="font-display text-2xl sm:text-3xl font-extrabold mt-2">
          {{ appData.attempts.length }}
        </div>
        <div class="text-xs text-slate-400 mt-1">Riwayat nilai tersimpan</div>
      </div>
    </section>

    <!-- Quick Feature Shortcuts -->
    <section class="grid sm:grid-cols-3 gap-4">
      <RouterLink
        to="/admin/exams"
        class="group p-5 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex flex-col justify-between gap-4"
      >
        <div class="flex items-center justify-between">
          <span class="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Plus class="w-5 h-5" />
          </span>
          <ArrowRight class="w-5 h-5 opacity-70 group-hover:translate-x-1 transition-transform" />
        </div>
        <div>
          <h2 class="font-display font-extrabold text-lg">Kelola Paket Ujian</h2>
          <p class="text-xs text-indigo-100 mt-0.5">
            Buat UH, PTS, atau PAS baru lalu atur durasi dan status terbit.
          </p>
        </div>
      </RouterLink>

      <RouterLink
        :to="recentExams[0] ? `/admin/exams/${recentExams[0].id}/questions?tab=bulk` : '/admin/exams'"
        class="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors flex flex-col justify-between gap-4"
      >
        <div class="flex items-center justify-between">
          <span
            class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center"
          >
            <ClipboardPaste class="w-5 h-5" />
          </span>
          <ArrowRight class="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
        </div>
        <div>
          <h2 class="font-display font-extrabold text-lg text-slate-900 dark:text-white">
            Bulk Paste Parser
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tempel banyak soal dari Word / WA / ChatGPT sekaligus, otomatis rapi!
          </p>
        </div>
      </RouterLink>

      <RouterLink
        :to="recentExams[0] ? `/admin/exams/${recentExams[0].id}/questions?tab=ai` : '/admin/exams'"
        class="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors flex flex-col justify-between gap-4"
      >
        <div class="flex items-center justify-between">
          <span
            class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center"
          >
            <Sparkles class="w-5 h-5" />
          </span>
          <ArrowRight class="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
        </div>
        <div>
          <h2 class="font-display font-extrabold text-lg text-slate-900 dark:text-white">
            AI Generator Soal
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Buat soal otomatis sesuai Kurikulum Merdeka dengan Gemini 3.5 Flash Lite.
          </p>
        </div>
      </RouterLink>
    </section>

    <!-- Two Column Overview -->
    <section class="grid lg:grid-cols-2 gap-6">
      <!-- Recent Exams -->
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-display font-extrabold text-lg">Paket Ujian Terbaru</h2>
          <RouterLink to="/admin/exams" class="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
            Lihat Semua
          </RouterLink>
        </div>

        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="exam in recentExams"
            :key="exam.id"
            class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
          >
            <div class="min-w-0">
              <div class="font-bold text-sm text-slate-900 dark:text-white truncate">{{ exam.title }}</div>
              <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {{ appData.classMap[exam.class_id]?.name }} • {{ appData.subjectMap[exam.subject_id]?.name }} •
                {{ appData.getQuestionCount(exam.id) }} soal
              </div>
            </div>
            <RouterLink
              :to="`/admin/exams/${exam.id}/questions`"
              class="shrink-0 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Bank Soal
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- Recent Student Attempts -->
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-display font-extrabold text-lg">Pengerjaan Siswa Terbaru</h2>
          <RouterLink to="/history" class="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
            Semua Riwayat
          </RouterLink>
        </div>

        <div v-if="recentAttempts.length === 0" class="text-sm text-slate-400 py-6 text-center">
          Belum ada siswa yang menyelesaikan ujian.
        </div>

        <div v-else class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="att in recentAttempts"
            :key="att.id"
            class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
          >
            <div class="min-w-0">
              <div class="font-bold text-sm text-slate-900 dark:text-white truncate">
                {{ att.student_name }}
                <span class="font-normal text-xs text-slate-400">({{ att.student_class || 'SD' }})</span>
              </div>
              <div class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {{ appData.examMap[att.exam_id]?.title || 'Paket Ujian' }}
              </div>
            </div>
            <span
              class="shrink-0 px-3 py-1 rounded-lg font-display font-extrabold text-sm"
              :class="
                att.score >= 75
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
              "
            >
              {{ att.score }}
            </span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
