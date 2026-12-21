<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAppDataStore } from '@/stores/appData'
import {
  parseBulkQuestions,
  SAMPLE_BULK_TEXT,
  buildFallbackCopyPrompt
} from '@/utils/bulkPasteParser'
import { generateQuestionsAI } from '@/services/aiService'
import {
  parseMultiAnswer,
  formatCorrectAnswerDisplay,
  questionTypeLabel
} from '@/utils/grading'
import QuestionPreviewEditor from '@/components/QuestionPreviewEditor.vue'
import {
  ArrowLeft,
  ListChecks,
  Plus,
  ClipboardPaste,
  Sparkles,
  Trash2,
  Pencil,
  Copy,
  Check,
  Wand2,
  KeyRound,
  Save,
  X
} from 'lucide-vue-next'

const route = useRoute()
const appData = useAppDataStore()

const examId = computed(() => String(route.params.id))
const exam = computed(() => appData.examMap[examId.value])
const cls = computed(() => (exam.value ? appData.classMap[exam.value.class_id] : null))
const subject = computed(() => (exam.value ? appData.subjectMap[exam.value.subject_id] : null))
const examQuestions = computed(() => appData.getQuestionsByExam(examId.value))

const activeTab = ref('list') // 'list' | 'manual' | 'bulk' | 'ai'

// ==================== MANUAL FORM ====================
function createEmptyManualForm() {
  return {
    type: 'mcq',
    question_text: '',
    options_json: [
      { key: 'A', text: '' },
      { key: 'B', text: '' },
      { key: 'C', text: '' },
      { key: 'D', text: '' }
    ],
    correct_answer: 'A',
    explanation: '',
    is_essay: false
  }
}

const manualForm = ref(createEmptyManualForm())
const editingQuestionId = ref(null)

function onManualTypeChange(newType) {
  manualForm.value.type = newType
  if (newType === 'tf') {
    manualForm.value.options_json = [
      { key: 'Benar', text: 'Benar' },
      { key: 'Salah', text: 'Salah' }
    ]
    manualForm.value.correct_answer = 'Benar'
    manualForm.value.is_essay = false
  } else if (newType === 'short_answer') {
    manualForm.value.options_json = []
    manualForm.value.correct_answer = ''
  } else {
    manualForm.value.is_essay = false
    if (
      !Array.isArray(manualForm.value.options_json) ||
      manualForm.value.options_json.length < 2 ||
      manualForm.value.options_json[0]?.key === 'Benar'
    ) {
      manualForm.value.options_json = [
        { key: 'A', text: '' },
        { key: 'B', text: '' },
        { key: 'C', text: '' },
        { key: 'D', text: '' }
      ]
    }
    manualForm.value.correct_answer = newType === 'multi_mcq' ? JSON.stringify(['A']) : 'A'
  }
}

function toggleManualMultiKey(key) {
  const set = new Set(parseMultiAnswer(manualForm.value.correct_answer))
  if (set.has(key)) set.delete(key)
  else set.add(key)
  manualForm.value.correct_answer = JSON.stringify([...set].sort())
}

function startEditQuestion(q) {
  editingQuestionId.value = q.id
  manualForm.value = {
    type: q.type,
    question_text: q.question_text,
    options_json: structuredClone(q.options_json || []),
    correct_answer: q.correct_answer,
    explanation: q.explanation || '',
    is_essay: Boolean(q.is_essay)
  }
  activeTab.value = 'manual'
}

function cancelEditQuestion() {
  editingQuestionId.value = null
  manualForm.value = createEmptyManualForm()
}

async function submitManualQuestion() {
  if (!manualForm.value.question_text.trim()) {
    appData.showToast('Teks pertanyaan wajib diisi.', 'error')
    return
  }

  if (editingQuestionId.value) {
    await appData.editQuestion(editingQuestionId.value, { ...manualForm.value })
    editingQuestionId.value = null
  } else {
    await appData.addQuestionsBulk(examId.value, [{ ...manualForm.value }])
  }
  manualForm.value = createEmptyManualForm()
  activeTab.value = 'list'
}

async function deleteQuestion(q) {
  if (confirm('Hapus soal ini dari paket ujian?')) {
    await appData.removeQuestion(q.id)
  }
}

// ==================== BULK PASTE PARSER ====================
const bulkRawText = ref('')
const bulkPreviewItems = ref([])
const bulkSaving = ref(false)

function loadSampleBulk() {
  bulkRawText.value = SAMPLE_BULK_TEXT
}

function runBulkParse() {
  if (!bulkRawText.value.trim()) {
    appData.showToast('Tempel teks soal terlebih dahulu.', 'error')
    return
  }
  const { questions, totalWarnings } = parseBulkQuestions(bulkRawText.value)
  bulkPreviewItems.value = questions
  if (questions.length === 0) {
    appData.showToast('Tidak ada soal yang terdeteksi. Coba cek formatnya.', 'error')
  } else if (totalWarnings > 0) {
    appData.showToast(
      `Berhasil mem-parse ${questions.length} soal (${totalWarnings} catatan perlu diperiksa).`,
      'info'
    )
  } else {
    appData.showToast(`Berhasil mem-parse ${questions.length} soal dengan rapi!`)
  }
}

async function saveBulkPreview() {
  if (!bulkPreviewItems.value.length) return
  bulkSaving.value = true
  try {
    await appData.addQuestionsBulk(examId.value, bulkPreviewItems.value)
    bulkPreviewItems.value = []
    bulkRawText.value = ''
    activeTab.value = 'list'
  } finally {
    bulkSaving.value = false
  }
}

// ==================== AI GENERATOR (GEMINI 2.5 FLASH) ====================
const aiForm = ref({
  grade: 'Kelas 4 SD',
  subject: 'Matematika',
  topic: '',
  questionType: 'mcq',
  count: 5,
  difficulty: 'Sedang',
  apiKey: ''
})

const showApiKeyField = ref(false)
const aiLoading = ref(false)
const aiError = ref('')
const aiPreviewItems = ref([])
const aiSaving = ref(false)
const copiedPrompt = ref(false)

watch(
  [cls, subject],
  ([c, s]) => {
    if (c?.name) aiForm.value.grade = c.name
    if (s?.name) aiForm.value.subject = s.name
  },
  { immediate: true }
)

async function runAiGenerate() {
  aiError.value = ''
  if (!aiForm.value.topic.trim()) {
    aiError.value = 'Tuliskan topik/materi yang ingin dibuatkan soalnya terlebih dahulu.'
    return
  }
  aiLoading.value = true
  try {
    const { questions } = await generateQuestionsAI(aiForm.value)
    aiPreviewItems.value = questions
    appData.showToast(`Gemini AI berhasil membuat ${questions.length} soal!`)
  } catch (err) {
    aiError.value = err.message
  } finally {
    aiLoading.value = false
  }
}

async function copyFallbackPrompt() {
  const promptText = buildFallbackCopyPrompt({
    grade: aiForm.value.grade,
    subject: aiForm.value.subject,
    topic: aiForm.value.topic || 'Materi Utama',
    questionType: aiForm.value.questionType,
    count: aiForm.value.count,
    difficulty: aiForm.value.difficulty
  })
  try {
    await navigator.clipboard.writeText(promptText)
    copiedPrompt.value = true
    appData.showToast('Prompt AI disalin! Tempel di Gemini/ChatGPT, lalu paste hasilnya di tab Bulk Paste.', 'info')
    setTimeout(() => {
      copiedPrompt.value = false
    }, 2500)
  } catch {
    appData.showToast('Gagal menyalin otomatis ke clipboard.', 'error')
  }
}

async function saveAiPreview() {
  if (!aiPreviewItems.value.length) return
  aiSaving.value = true
  try {
    await appData.addQuestionsBulk(examId.value, aiPreviewItems.value)
    aiPreviewItems.value = []
    activeTab.value = 'list'
  } finally {
    aiSaving.value = false
  }
}

onMounted(async () => {
  await appData.loadAll()
  if (typeof route.query.tab === 'string' && ['list', 'manual', 'bulk', 'ai'].includes(route.query.tab)) {
    activeTab.value = route.query.tab
  }
})
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
    <!-- Top Header -->
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="flex items-start gap-3">
        <RouterLink
          to="/admin/exams"
          class="mt-1 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowLeft class="w-4 h-4" />
        </RouterLink>
        <div>
          <div class="text-xs font-bold text-indigo-600 dark:text-indigo-400">
            {{ cls?.name }} • {{ subject?.name }}
          </div>
          <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {{ exam?.title || 'Bank Soal' }}
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Total {{ examQuestions.length }} soal tersimpan • Mendukung PG, Benar/Salah, Isian/Essay & PG Kompleks (AKM)
          </p>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80">
      <button
        type="button"
        @click="activeTab = 'list'"
        class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
        :class="
          activeTab === 'list'
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        "
      >
        <ListChecks class="w-4 h-4" />
        Daftar Soal ({{ examQuestions.length }})
      </button>

      <button
        type="button"
        @click="activeTab = 'manual'"
        class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
        :class="
          activeTab === 'manual'
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        "
      >
        <Plus class="w-4 h-4" />
        {{ editingQuestionId ? 'Edit Soal' : 'Tambah Manual' }}
      </button>

      <button
        type="button"
        @click="activeTab = 'bulk'"
        class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
        :class="
          activeTab === 'bulk'
            ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-xs'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        "
      >
        <ClipboardPaste class="w-4 h-4" />
        Bulk Paste Parser
      </button>

      <button
        type="button"
        @click="activeTab = 'ai'"
        class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
        :class="
          activeTab === 'ai'
            ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        "
      >
        <Sparkles class="w-4 h-4" />
        Buat Soal dengan AI
      </button>
    </div>

    <!-- ================= TAB 1: QUESTION LIST ================= -->
    <section v-if="activeTab === 'list'" class="space-y-4">
      <div
        v-if="examQuestions.length === 0"
        class="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-4"
      >
        <p class="font-display font-bold text-lg text-slate-700 dark:text-slate-200">
          Paket ujian ini belum memiliki soal
        </p>
        <div class="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            @click="activeTab = 'bulk'"
            class="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <ClipboardPaste class="w-4 h-4" /> Tempel Banyak Soal (Bulk Paste)
          </button>
          <button
            type="button"
            @click="activeTab = 'ai'"
            class="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Sparkles class="w-4 h-4" /> Generate Soal dengan AI
          </button>
        </div>
      </div>

      <div v-else class="space-y-3">
        <article
          v-for="(q, idx) in examQuestions"
          :key="q.id"
          class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-2">
              <span
                class="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold flex items-center justify-center"
              >
                {{ idx + 1 }}
              </span>
              <span
                class="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                {{ questionTypeLabel(q.type, q.is_essay) }}
              </span>
            </div>

            <div class="flex items-center gap-1">
              <button
                type="button"
                @click="startEditQuestion(q)"
                class="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
                title="Edit soal"
              >
                <Pencil class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="deleteQuestion(q)"
                class="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                title="Hapus soal"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>

          <p class="font-semibold text-slate-900 dark:text-white whitespace-pre-line">
            {{ q.question_text }}
          </p>

          <div
            v-if="q.options_json?.length"
            class="grid sm:grid-cols-2 gap-2 text-sm"
          >
            <div
              v-for="opt in q.options_json"
              :key="opt.key"
              class="px-3 py-2 rounded-xl border"
              :class="
                (q.type === 'multi_mcq' && parseMultiAnswer(q.correct_answer).includes(opt.key)) ||
                (q.type !== 'multi_mcq' && String(q.correct_answer).toUpperCase() === String(opt.key).toUpperCase())
                  ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              "
            >
              <span class="font-extrabold mr-1.5">{{ opt.key }}.</span> {{ opt.text }}
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs pt-1">
            <span class="font-bold text-emerald-700 dark:text-emerald-400">
              Kunci: {{ formatCorrectAnswerDisplay(q) }}
            </span>
            <span v-if="q.explanation" class="text-slate-500 dark:text-slate-400">
              • Pembahasan: {{ q.explanation }}
            </span>
          </div>
        </article>
      </div>
    </section>

    <!-- ================= TAB 2: MANUAL QUESTION FORM ================= -->
    <section
      v-else-if="activeTab === 'manual'"
      class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5"
    >
      <div class="flex items-center justify-between">
        <h2 class="font-display text-lg font-extrabold">
          {{ editingQuestionId ? 'Edit Soal' : 'Tambah Soal Manual' }}
        </h2>
        <button
          v-if="editingQuestionId"
          type="button"
          @click="cancelEditQuestion"
          class="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
        >
          <X class="w-4 h-4" /> Batal Edit
        </button>
      </div>

      <form @submit.prevent="submitManualQuestion" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Tipe Soal
            </label>
            <select
              :value="manualForm.type"
              @change="onManualTypeChange($event.target.value)"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
            >
              <option value="mcq">Pilihan Ganda (1 Jawaban Benar)</option>
              <option value="tf">Benar / Salah (True / False)</option>
              <option value="short_answer">Isian Singkat / Essay</option>
              <option value="multi_mcq">Pilihan Ganda Kompleks (Checklist AKM)</option>
            </select>
          </div>

          <div v-if="manualForm.type === 'short_answer'" class="flex items-end pb-2">
            <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input v-model="manualForm.is_essay" type="checkbox" class="rounded text-indigo-600 w-4 h-4" />
              Mode Essay Panjang (tampilkan kunci untuk koreksi mandiri)
            </label>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Teks Pertanyaan
          </label>
          <textarea
            v-model="manualForm.question_text"
            rows="3"
            required
            placeholder="Tulis pertanyaan yang jelas untuk anak SD..."
            class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <!-- Options MCQ / Multi-MCQ -->
        <div v-if="manualForm.type === 'mcq' || manualForm.type === 'multi_mcq'" class="space-y-2.5">
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500">
            {{
              manualForm.type === 'mcq'
                ? 'Opsi Jawaban (klik huruf untuk menentukan kunci benar)'
                : 'Opsi Jawaban (klik semua huruf kunci yang benar)'
            }}
          </label>
          <div class="grid sm:grid-cols-2 gap-3">
            <div
              v-for="opt in manualForm.options_json"
              :key="opt.key"
              class="flex items-center gap-2 p-2 rounded-xl border"
              :class="
                (manualForm.type === 'mcq' && manualForm.correct_answer === opt.key) ||
                (manualForm.type === 'multi_mcq' && parseMultiAnswer(manualForm.correct_answer).includes(opt.key))
                  ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50'
              "
            >
              <button
                type="button"
                @click="
                  manualForm.type === 'mcq'
                    ? (manualForm.correct_answer = opt.key)
                    : toggleManualMultiKey(opt.key)
                "
                class="w-9 h-9 rounded-lg font-extrabold text-sm shrink-0"
                :class="
                  (manualForm.type === 'mcq' && manualForm.correct_answer === opt.key) ||
                  (manualForm.type === 'multi_mcq' && parseMultiAnswer(manualForm.correct_answer).includes(opt.key))
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600'
                "
              >
                {{ opt.key }}
              </button>
              <input
                v-model="opt.text"
                type="text"
                required
                :placeholder="`Isi opsi ${opt.key}...`"
                class="flex-1 bg-transparent text-sm focus:outline-none px-1"
              />
            </div>
          </div>
        </div>

        <!-- True / False -->
        <div v-else-if="manualForm.type === 'tf'" class="flex items-center gap-3">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Kunci Jawaban:</span>
          <button
            v-for="val in ['Benar', 'Salah']"
            :key="val"
            type="button"
            @click="manualForm.correct_answer = val"
            class="px-5 py-2.5 rounded-xl font-bold text-sm border"
            :class="
              manualForm.correct_answer === val
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            "
          >
            {{ val }}
          </button>
        </div>

        <!-- Short Answer / Essay -->
        <div v-else>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Kunci Jawaban {{ manualForm.is_essay ? '(Referensi Koreksi Mandiri)' : '(Pisahkan variasi jawaban dengan |)' }}
          </label>
          <input
            v-model="manualForm.correct_answer"
            type="text"
            required
            placeholder="Contoh: 27 atau surabaya|kota surabaya"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Pembahasan (Tampil ke siswa setelah ujian selesai)
          </label>
          <textarea
            v-model="manualForm.explanation"
            rows="2"
            placeholder="Tulis penjelasan singkat yang ramah dan mudah dipahami anak SD..."
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Save class="w-4 h-4" />
            {{ editingQuestionId ? 'Simpan Perubahan' : 'Simpan Soal' }}
          </button>
        </div>
      </form>
    </section>

    <!-- ================= TAB 3: BULK PASTE PARSER ================= -->
    <section v-else-if="activeTab === 'bulk'" class="space-y-6">
      <div class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="font-display text-lg font-extrabold flex items-center gap-2">
              <ClipboardPaste class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Bulk Paste Parser (Tempel Soal Banyak Sekaligus)
            </h2>
            <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Langsung tempel daftar soal dari Word, WhatsApp, ChatGPT, atau Gemini. Mendukung variasi format
              <code class="px-1 bg-slate-100 dark:bg-slate-800 rounded">1.</code>,
              <code class="px-1 bg-slate-100 dark:bg-slate-800 rounded">1)</code>,
              <code class="px-1 bg-slate-100 dark:bg-slate-800 rounded">a.</code>,
              <code class="px-1 bg-slate-100 dark:bg-slate-800 rounded">A)</code>,
              <code class="px-1 bg-slate-100 dark:bg-slate-800 rounded">Kunci:</code>,
              <code class="px-1 bg-slate-100 dark:bg-slate-800 rounded">Jawaban:</code>,
              hingga otomatis mendeteksi PG Kompleks, Benar/Salah, & Isian Singkat!
            </p>
          </div>

          <button
            type="button"
            @click="loadSampleBulk"
            class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Isi Contoh 5 Soal
          </button>
        </div>

        <textarea
          v-model="bulkRawText"
          rows="11"
          placeholder="Tempel soal-soal Anda di sini...&#10;&#10;1. Hasil dari 12 + 15 adalah...&#10;A. 25&#10;B. 27&#10;C. 28&#10;D. 30&#10;Kunci: B&#10;Pembahasan: 12 ditambah 15 sama dengan 27."
          class="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed"
        />

        <div class="flex flex-wrap items-center justify-between gap-3">
          <span class="text-xs text-slate-400">
            Tips: Klik "Parse & Preview" untuk memeriksa dan mengedit tiap kartu soal sebelum disimpan.
          </span>
          <button
            type="button"
            @click="runBulkParse"
            class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-xs inline-flex items-center gap-2"
          >
            <Wand2 class="w-4 h-4" />
            Parse & Preview
          </button>
        </div>
      </div>

      <QuestionPreviewEditor
        v-model:items="bulkPreviewItems"
        :saving="bulkSaving"
        @save-all="saveBulkPreview"
        @clear="bulkPreviewItems = []"
      />
    </section>

    <!-- ================= TAB 4: AI SOAL GENERATOR ================= -->
    <section v-else class="space-y-6">
      <div class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="font-display text-lg font-extrabold flex items-center gap-2">
              <Sparkles class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Generator Soal Otomatis — Gemini 3.5 Flash Lite (Gratis)
            </h2>
            <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Hasilkan soal terstruktur lengkap dengan kunci jawaban & pembahasan ramah anak SD, langsung masuk ke preview.
            </p>
          </div>

          <button
            type="button"
            @click="showApiKeyField = !showApiKeyField"
            class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <KeyRound class="w-3.5 h-3.5" />
            {{ showApiKeyField ? 'Tutup API Key' : 'Atur API Key Sementara' }}
          </button>
        </div>

        <div
          v-if="showApiKeyField"
          class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
        >
          <label class="block text-xs font-bold text-slate-600 dark:text-slate-300">
            Gemini API Key Opsional (Jika belum diisi di file <code class="px-1 bg-slate-200 dark:bg-slate-700 rounded">.env</code>)
          </label>
          <input
            v-model="aiForm.apiKey"
            type="password"
            placeholder="AIzaSy... (hanya dipakai untuk request ini, tidak disimpan permanen)"
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>

        <div
          v-if="aiError"
          class="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 space-y-2"
        >
          <div>{{ aiError }}</div>
          <div class="text-xs">
            Tip: Anda juga bisa klik <strong>"Copy Prompt AI"</strong> di bawah, tempel ke Gemini / ChatGPT gratis, lalu masukkan hasilnya ke tab <strong>Bulk Paste Parser</strong>.
          </div>
        </div>

        <form @submit.prevent="runAiGenerate" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Kelas
            </label>
            <select
              v-model="aiForm.grade"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
            >
              <option v-for="c in appData.classes" :key="c.id" :value="c.name">{{ c.name }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Mata Pelajaran
            </label>
            <select
              v-model="aiForm.subject"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
            >
              <option v-for="s in appData.subjects" :key="s.id" :value="s.name">{{ s.name }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Topik / Materi
            </label>
            <input
              v-model="aiForm.topic"
              type="text"
              required
              placeholder="Contoh: Pecahan Senilai / Fotosintesis"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Tipe Soal
            </label>
            <select
              v-model="aiForm.questionType"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
            >
              <option value="mcq">Pilihan Ganda (A/B/C/D)</option>
              <option value="tf">Benar / Salah</option>
              <option value="short_answer">Isian Singkat</option>
              <option value="multi_mcq">PG Kompleks (Checklist AKM)</option>
              <option value="mixed">Campuran Semua Tipe</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Jumlah Soal
            </label>
            <select
              v-model.number="aiForm.count"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
            >
              <option :value="5">5 Soal</option>
              <option :value="10">10 Soal</option>
              <option :value="15">15 Soal</option>
              <option :value="20">20 Soal</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Tingkat Kesulitan
            </label>
            <select
              v-model="aiForm.difficulty"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
            >
              <option value="Mudah">Mudah</option>
              <option value="Sedang">Sedang</option>
              <option value="Sulit">Sulit (HOTS / AKM)</option>
            </select>
          </div>

          <div class="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              @click="copyFallbackPrompt"
              class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2"
            >
              <Check v-if="copiedPrompt" class="w-4 h-4 text-emerald-500" />
              <Copy v-else class="w-4 h-4" />
              {{ copiedPrompt ? 'Prompt Tersalin!' : 'Copy Prompt AI (Fallback)' }}
            </button>

            <button
              type="submit"
              :disabled="aiLoading"
              class="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-xs inline-flex items-center gap-2"
            >
              <Sparkles class="w-4 h-4" :class="{ 'animate-spin': aiLoading }" />
              {{ aiLoading ? 'AI Sedang Membuat Soal...' : 'Generate Soal dengan AI' }}
            </button>
          </div>
        </form>
      </div>

      <QuestionPreviewEditor
        v-model:items="aiPreviewItems"
        :saving="aiSaving"
        @save-all="saveAiPreview"
        @clear="aiPreviewItems = []"
      />
    </section>
  </div>
</template>
