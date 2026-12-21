<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAppDataStore } from '@/stores/appData'
import { useGamificationStore } from '@/stores/gamification'
import { getMonsterForSubject, scoreToStars } from '@/utils/monsters'
import MonsterSvg from '@/components/MonsterSvg.vue'
import HeroAvatarBadge from '@/components/HeroAvatarBadge.vue'
import StudentOnboardingModal from '@/components/StudentOnboardingModal.vue'
import {
  Swords,
  ClipboardList,
  Flame,
  Trophy,
  Star,
  Clock,
  BookOpen,
  Coins,
  CheckCircle2,
  Pencil
} from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()
const appData = useAppDataStore()
const game = useGamificationStore()

const selectedClassId = ref('')
const selectedSubjectId = ref('')
const showProfileModal = ref(false)
const pendingAction = ref(null) // { examId, mode: 'battle' | 'exam' }

onMounted(() => {
  game.load()
})

watch(
  () => auth.student?.classId,
  (clsId) => {
    if (clsId && !selectedClassId.value) {
      selectedClassId.value = clsId
    }
  },
  { immediate: true }
)

const publishedExams = computed(() =>
  appData.exams.filter((e) => e.is_published && appData.getQuestionCount(e.id) > 0)
)

const filteredExams = computed(() => {
  return publishedExams.value.filter((exam) => {
    if (selectedClassId.value && exam.class_id !== selectedClassId.value) return false
    if (selectedSubjectId.value && exam.subject_id !== selectedSubjectId.value) return false
    return true
  })
})

function launchMode(examId, mode = 'battle') {
  if (!auth.isStudentLoggedIn) {
    pendingAction.value = { examId, mode }
    showProfileModal.value = true
    return
  }
  router.push({
    name: mode === 'battle' ? 'monster-battle' : 'exam-runner',
    params: { id: examId }
  })
}

function handleProfileSaved({ classId }) {
  if (classId) selectedClassId.value = classId
  if (pendingAction.value) {
    const { examId, mode } = pendingAction.value
    pendingAction.value = null
    router.push({
      name: mode === 'battle' ? 'monster-battle' : 'exam-runner',
      params: { id: examId }
    })
  }
}

function examStars(examId) {
  const best = appData.getBestScoreForExam(examId, auth.student?.name)
  return best === null ? 0 : scoreToStars(best)
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
    <!-- ==================== COMPACT HERO PROFILE BAR ==================== -->
    <section
      class="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <!-- Left: Avatar + Name + Level Bar -->
      <div class="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          @click="showProfileModal = true"
          class="relative shrink-0 hover:scale-105 transition-transform pt-1"
          title="Ganti Nama, Kelas & Karakter"
        >
          <HeroAvatarBadge :hero-id="game.selectedHeroId" :frame-id="game.selectedFrameId" size="md" />
          <span
            class="absolute -bottom-1 -left-1 z-20 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-2xs"
          >
            <Pencil class="w-3 h-3" />
          </span>
        </button>

        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white truncate">
              {{ auth.isStudentLoggedIn ? `Halo, ${auth.student.name}!` : 'Halo, Pahlawan Pintar!' }}
            </h1>
            <button
              type="button"
              @click="showProfileModal = true"
              class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
            >
              {{ auth.student?.className || 'Pilih Nama & Kelas' }}
            </button>
          </div>

          <!-- Compact XP Progress -->
          <div class="flex items-center gap-2.5 max-w-xs">
            <span class="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 shrink-0">
              Lv.{{ game.levelInfo.level }}
            </span>
            <div class="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-500 transition-all duration-500"
                :style="{ width: `${Math.max(8, game.levelInfo.progressPercent)}%` }"
              />
            </div>
            <span class="text-[11px] font-bold text-slate-400 shrink-0">
              {{ game.levelInfo.title }}
            </span>
          </div>
        </div>
      </div>

      <!-- Right: 3 Clean Mini Stats -->
      <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <div
          class="flex-1 sm:flex-none px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 text-center min-w-[74px]"
        >
          <div class="font-display font-extrabold text-base text-amber-600 dark:text-amber-300 flex items-center justify-center gap-1">
            <Flame class="w-4 h-4 fill-current" /> {{ game.streakDays }}
          </div>
          <div class="text-[10px] font-bold text-amber-700/80 dark:text-amber-300/80">Hari</div>
        </div>

        <div
          class="flex-1 sm:flex-none px-3 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 text-center min-w-[74px]"
        >
          <div class="font-display font-extrabold text-base text-emerald-600 dark:text-emerald-300 flex items-center justify-center gap-1">
            <Trophy class="w-4 h-4" /> {{ game.monstersDefeated }}
          </div>
          <div class="text-[10px] font-bold text-emerald-700/80 dark:text-emerald-300/80">Menang</div>
        </div>

        <RouterLink
          to="/shop"
          class="relative flex-1 sm:flex-none px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300/80 dark:border-amber-500/30 hover:bg-amber-100/80 dark:hover:bg-amber-500/25 text-center min-w-[84px] transition-colors"
          title="Buka Toko Avatar & Bingkai"
        >
          <span
            v-if="game.canAffordAnyItem"
            class="w-2.5 h-2.5 rounded-full bg-rose-500 absolute -top-1 -right-1 animate-bounce"
          />
          <div class="font-display font-extrabold text-base text-amber-600 dark:text-amber-300 flex items-center justify-center gap-1">
            <Coins class="w-4 h-4" /> {{ game.points }}
          </div>
          <div class="text-[10px] font-extrabold text-amber-800 dark:text-amber-200">Toko Poin</div>
        </RouterLink>
      </div>
    </section>

    <!-- ==================== SUPER SIMPLE FILTER STRIP ==================== -->
    <section class="space-y-2.5">
      <!-- Kelas Row -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          @click="selectedClassId = ''"
          class="shrink-0 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold transition-all"
          :class="
            !selectedClassId
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-300'
          "
        >
          Semua Kelas
        </button>
        <button
          v-for="cls in appData.classes"
          :key="cls.id"
          type="button"
          @click="selectedClassId = cls.id"
          class="shrink-0 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold transition-all"
          :class="
            selectedClassId === cls.id
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-300'
          "
        >
          {{ cls.name.replace(' SD', '') }}
        </button>
      </div>

      <!-- Mapel Row (subtle compact pills) -->
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          @click="selectedSubjectId = ''"
          class="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
          :class="
            !selectedSubjectId
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
          "
        >
          Semua Mapel
        </button>
        <button
          v-for="sub in appData.subjects"
          :key="sub.id"
          type="button"
          @click="selectedSubjectId = sub.id"
          class="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
          :class="
            selectedSubjectId === sub.id
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
          "
        >
          {{ sub.name }}
        </button>
      </div>
    </section>

    <!-- ==================== QUEST / MONSTER MISSION GRID ==================== -->
    <section class="space-y-3">
      <div
        v-if="filteredExams.length === 0"
        class="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3"
      >
        <BookOpen class="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
        <div class="font-display font-bold text-slate-700 dark:text-slate-200">
          Belum ada misi di kelas / mapel ini
        </div>
        <button
          type="button"
          @click="selectedClassId = ''; selectedSubjectId = ''"
          class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
        >
          Lihat Semua Misi
        </button>
      </div>

      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <article
          v-for="exam in filteredExams"
          :key="exam.id"
          class="group flex flex-col justify-between p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all"
        >
          <div class="space-y-3.5">
            <!-- Monster + Stars Header -->
            <div class="flex items-start justify-between gap-3">
              <div
                class="flex items-center gap-2.5 px-2.5 py-1.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700/70"
              >
                <MonsterSvg
                  :variant="getMonsterForSubject(appData.subjectMap[exam.subject_id]?.name, exam.id).variant"
                  :state="game.isExamDefeated(exam.id) ? 'defeated' : 'idle'"
                  size="sm"
                />
                <div class="leading-tight pr-1">
                  <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Boss</div>
                  <div class="font-display font-extrabold text-xs text-slate-800 dark:text-slate-100">
                    {{ getMonsterForSubject(appData.subjectMap[exam.subject_id]?.name, exam.id).name }}
                  </div>
                </div>
              </div>

              <!-- 3-Star Progress -->
              <div class="flex flex-col items-end gap-1">
                <div class="flex items-center gap-0.5">
                  <Star
                    v-for="i in 3"
                    :key="i"
                    class="w-4 h-4"
                    :class="
                      i <= examStars(exam.id)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200 dark:text-slate-700'
                    "
                  />
                </div>
                <span
                  v-if="game.isExamDefeated(exam.id)"
                  class="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle2 class="w-3 h-3" /> Menang
                </span>
              </div>
            </div>

            <!-- Mission Title -->
            <div>
              <div class="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                <span>{{ appData.classMap[exam.class_id]?.name?.replace(' SD', '') }}</span>
                <span>•</span>
                <span>{{ appData.subjectMap[exam.subject_id]?.name }}</span>
              </div>
              <h2 class="font-display text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                {{ exam.title }}
              </h2>
            </div>

            <!-- Minimal Info Line -->
            <div class="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{{ appData.getQuestionCount(exam.id) }} Soal</span>
              <span class="inline-flex items-center gap-1">
                <Clock class="w-3.5 h-3.5" />
                {{ exam.duration_minutes > 0 ? `${exam.duration_minutes} mnt` : 'Santai' }}
              </span>
            </div>
          </div>

          <!-- Primary Game CTA + Subtle Exam Mode Button -->
          <div class="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <button
              type="button"
              @click="launchMode(exam.id, 'battle')"
              class="flex-1 py-2.5 px-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-extrabold text-sm shadow-2xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Swords class="w-4 h-4" />
              Lawan Monster!
            </button>
            <button
              type="button"
              @click="launchMode(exam.id, 'exam')"
              class="px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold inline-flex items-center gap-1 transition-colors"
              title="Kerjakan dengan Mode Simulasi Ujian (Timer & Navigasi Soal)"
            >
              <ClipboardList class="w-4 h-4" />
              Ujian
            </button>
          </div>
        </article>
      </div>
    </section>

    <StudentOnboardingModal
      :open="showProfileModal"
      @close="showProfileModal = false"
      @saved="handleProfileSaved"
    />
  </div>
</template>
