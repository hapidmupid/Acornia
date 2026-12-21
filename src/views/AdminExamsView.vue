<script setup>
import { ref, computed } from 'vue'
import { useAppDataStore } from '@/stores/appData'
import SubjectIcon from '@/components/SubjectIcon.vue'
import {
  Plus,
  Pencil,
  Trash2,
  Clock,
  FileText,
  X,
  CheckCircle2,
  EyeOff,
  ListChecks
} from 'lucide-vue-next'

const appData = useAppDataStore()

const filterClass = ref('')
const filterSubject = ref('')
const filterStatus = ref('all') // 'all' | 'published' | 'draft'

const showModal = ref(false)
const editingId = ref(null)
const form = ref({
  title: '',
  description: '',
  class_id: '',
  subject_id: '',
  duration_minutes: 15,
  is_published: true
})

const filteredExams = computed(() => {
  return appData.exams.filter((exam) => {
    if (filterClass.value && exam.class_id !== filterClass.value) return false
    if (filterSubject.value && exam.subject_id !== filterSubject.value) return false
    if (filterStatus.value === 'published' && !exam.is_published) return false
    if (filterStatus.value === 'draft' && exam.is_published) return false
    return true
  })
})

function openCreate() {
  editingId.value = null
  form.value = {
    title: '',
    description: '',
    class_id: appData.classes[3]?.id || appData.classes[0]?.id || '',
    subject_id: appData.subjects[0]?.id || '',
    duration_minutes: 15,
    is_published: true
  }
  showModal.value = true
}

function openEdit(exam) {
  editingId.value = exam.id
  form.value = {
    title: exam.title,
    description: exam.description || '',
    class_id: exam.class_id,
    subject_id: exam.subject_id,
    duration_minutes: exam.duration_minutes || 0,
    is_published: Boolean(exam.is_published)
  }
  showModal.value = true
}

async function saveExam() {
  if (!form.value.title.trim() || !form.value.class_id || !form.value.subject_id) return
  if (editingId.value) {
    await appData.editExam(editingId.value, { ...form.value })
  } else {
    await appData.addExam({ ...form.value })
  }
  showModal.value = false
}

async function togglePublish(exam) {
  await appData.editExam(exam.id, { is_published: !exam.is_published })
}

async function handleDelete(exam) {
  if (confirm(`Hapus paket ujian "${exam.title}" beserta seluruh soalnya?`)) {
    await appData.removeExam(exam.id)
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Paket Ujian & Bank Soal
        </h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Buat paket UH, PTS, atau PAS lalu kelola soal secara manual, Bulk Paste, atau AI Generator.
        </p>
      </div>
      <button
        type="button"
        @click="openCreate"
        class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-xs inline-flex items-center gap-2"
      >
        <Plus class="w-4 h-4" />
        Buat Paket Ujian
      </button>
    </div>

    <!-- Filters -->
    <div
      class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3"
    >
      <select
        v-model="filterClass"
        class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
      >
        <option value="">Semua Kelas</option>
        <option v-for="cls in appData.classes" :key="cls.id" :value="cls.id">{{ cls.name }}</option>
      </select>

      <select
        v-model="filterSubject"
        class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
      >
        <option value="">Semua Mapel</option>
        <option v-for="sub in appData.subjects" :key="sub.id" :value="sub.id">{{ sub.name }}</option>
      </select>

      <select
        v-model="filterStatus"
        class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
      >
        <option value="all">Semua Status</option>
        <option value="published">Published</option>
        <option value="draft">Draft</option>
      </select>
    </div>

    <!-- Exam Cards -->
    <div
      v-if="filteredExams.length === 0"
      class="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3"
    >
      <FileText class="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
      <p class="font-display font-bold text-slate-700 dark:text-slate-200">Belum ada paket ujian</p>
      <button
        type="button"
        @click="openCreate"
        class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold"
      >
        Buat Paket Pertama
      </button>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="exam in filteredExams"
        :key="exam.id"
        class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div class="flex items-start gap-4 min-w-0">
          <SubjectIcon
            :icon="appData.subjectMap[exam.subject_id]?.icon"
            :color="appData.subjectMap[exam.subject_id]?.color"
          />
          <div class="min-w-0 space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="font-display font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                {{ exam.title }}
              </h2>
              <span
                class="px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide"
                :class="
                  exam.is_published
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                "
              >
                {{ exam.is_published ? 'Published' : 'Draft' }}
              </span>
            </div>
            <p v-if="exam.description" class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
              {{ exam.description }}
            </p>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{{ appData.classMap[exam.class_id]?.name }}</span>
              <span>• {{ appData.subjectMap[exam.subject_id]?.name }}</span>
              <span>• {{ appData.getQuestionCount(exam.id) }} Soal</span>
              <span class="inline-flex items-center gap-1">
                <Clock class="w-3.5 h-3.5" />
                {{ exam.duration_minutes > 0 ? `${exam.duration_minutes} Menit` : 'Mode Santai' }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <RouterLink
            :to="`/admin/exams/${exam.id}/questions`"
            class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ListChecks class="w-4 h-4" />
            Kelola Soal ({{ appData.getQuestionCount(exam.id) }})
          </RouterLink>

          <button
            type="button"
            @click="togglePublish(exam)"
            class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
            :title="exam.is_published ? 'Ubah ke Draft' : 'Terbitkan untuk Siswa'"
          >
            <EyeOff v-if="exam.is_published" class="w-3.5 h-3.5" />
            <CheckCircle2 v-else class="w-3.5 h-3.5 text-emerald-500" />
            {{ exam.is_published ? 'Draft' : 'Terbitkan' }}
          </button>

          <button
            type="button"
            @click="openEdit(exam)"
            class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
            title="Edit paket"
          >
            <Pencil class="w-4 h-4" />
          </button>

          <button
            type="button"
            @click="handleDelete(exam)"
            class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            title="Hapus paket"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Create / Edit Exam Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      @click.self="showModal = false"
    >
      <div
        class="animate-pop-in w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5"
      >
        <div class="flex items-center justify-between">
          <h2 class="font-display text-xl font-extrabold">
            {{ editingId ? 'Edit Paket Ujian' : 'Buat Paket Ujian Baru' }}
          </h2>
          <button type="button" @click="showModal = false" class="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveExam" class="space-y-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Judul Paket Ujian / Latihan
            </label>
            <input
              v-model="form.title"
              type="text"
              required
              placeholder="Contoh: UH 1 Pecahan / PTS Semester 1"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Kelas
              </label>
              <select
                v-model="form.class_id"
                required
                class="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option v-for="cls in appData.classes" :key="cls.id" :value="cls.id">
                  {{ cls.name }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Mata Pelajaran
              </label>
              <select
                v-model="form.subject_id"
                required
                class="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option v-for="sub in appData.subjects" :key="sub.id" :value="sub.id">
                  {{ sub.name }}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Deskripsi Singkat (Opsional)
            </label>
            <textarea
              v-model="form.description"
              rows="2"
              placeholder="Ringkasan materi yang diujikan..."
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Durasi (Menit)
              </label>
              <input
                v-model.number="form.duration_minutes"
                type="number"
                min="0"
                max="180"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <p class="text-[11px] text-slate-400 mt-1">Isi 0 untuk mode santai tanpa timer.</p>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Status Publikasi
              </label>
              <select
                v-model="form.is_published"
                class="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option :value="true">Published (Tampil di Siswa)</option>
                <option :value="false">Draft (Disembunyikan)</option>
              </select>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              @click="showModal = false"
              class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold"
            >
              {{ editingId ? 'Simpan Perubahan' : 'Buat Paket' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
