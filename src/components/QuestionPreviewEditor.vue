<script setup>
import { parseMultiAnswer, questionTypeLabel } from '@/utils/grading'
import { Trash2, AlertTriangle, CheckCircle2, Save, Plus } from 'lucide-vue-next'

const props = defineProps({
  items: { type: Array, required: true },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['update:items', 'save-all', 'clear'])

function removeItem(idx) {
  const next = [...props.items]
  next.splice(idx, 1)
  emit('update:items', next)
}

function handleTypeChange(item, newType) {
  item.type = newType
  if (newType === 'tf') {
    item.options_json = [
      { key: 'Benar', text: 'Benar' },
      { key: 'Salah', text: 'Salah' }
    ]
    item.correct_answer = 'Benar'
    item.is_essay = false
  } else if (newType === 'short_answer') {
    item.options_json = []
    item.correct_answer = ''
  } else {
    item.is_essay = false
    if (!Array.isArray(item.options_json) || item.options_json.length < 2 || item.options_json[0]?.key === 'Benar') {
      item.options_json = [
        { key: 'A', text: '' },
        { key: 'B', text: '' },
        { key: 'C', text: '' },
        { key: 'D', text: '' }
      ]
    }
    item.correct_answer = newType === 'multi_mcq' ? JSON.stringify(['A']) : 'A'
  }
}

function isMultiChecked(item, key) {
  return parseMultiAnswer(item.correct_answer).includes(key)
}

function toggleMultiKey(item, key) {
  const set = new Set(parseMultiAnswer(item.correct_answer))
  if (set.has(key)) set.delete(key)
  else set.add(key)
  item.correct_answer = JSON.stringify([...set].sort())
}

function addOption(item) {
  const keys = ['A', 'B', 'C', 'D', 'E']
  if (item.options_json.length >= keys.length) return
  item.options_json.push({ key: keys[item.options_json.length], text: '' })
}
</script>

<template>
  <div v-if="items.length" class="space-y-4">
    <!-- Top action bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20"
    >
      <div>
        <h3 class="font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CheckCircle2 class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Preview {{ items.length }} Soal Siap Disimpan
        </h3>
        <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          Periksa atau ubah soal, kunci jawaban, dan pembahasan langsung di bawah sebelum menyimpan.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="$emit('clear')"
          class="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          Bersihkan
        </button>
        <button
          type="button"
          :disabled="saving"
          @click="$emit('save-all')"
          class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-xs flex items-center gap-2 transition-colors"
        >
          <Save class="w-4 h-4" />
          {{ saving ? 'Menyimpan...' : `Simpan Semua (${items.length})` }}
        </button>
      </div>
    </div>

    <!-- Editable Cards -->
    <div class="space-y-3">
      <div
        v-for="(item, idx) in items"
        :key="item.tempId || idx"
        class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span
              class="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-extrabold flex items-center justify-center"
            >
              {{ idx + 1 }}
            </span>
            <select
              :value="item.type"
              @change="handleTypeChange(item, $event.target.value)"
              class="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="mcq">Pilihan Ganda</option>
              <option value="tf">Benar / Salah</option>
              <option value="short_answer">Isian Singkat / Essay</option>
              <option value="multi_mcq">PG Kompleks (Checklist AKM)</option>
            </select>
            <span
              class="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
            >
              {{ questionTypeLabel(item.type, item.is_essay) }}
            </span>
          </div>

          <button
            type="button"
            @click="removeItem(idx)"
            class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            title="Hapus soal dari preview"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>

        <!-- Warnings -->
        <div
          v-if="item.warnings?.length && (!item.correct_answer || item.correct_answer === '[]')"
          class="flex items-start gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300"
        >
          <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ item.warnings.join(' ') }}</span>
        </div>

        <!-- Question Text -->
        <div>
          <label class="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Pertanyaan
          </label>
          <textarea
            v-model="item.question_text"
            rows="2"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <!-- Options for MCQ & Multi-MCQ -->
        <div v-if="item.type === 'mcq' || item.type === 'multi_mcq'" class="space-y-2">
          <div class="flex items-center justify-between">
            <label class="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {{ item.type === 'mcq' ? 'Pilihan Jawaban (klik huruf untuk kunci benar)' : 'Pilihan Jawaban (centang semua kunci yang benar)' }}
            </label>
            <button
              v-if="item.options_json.length < 5"
              type="button"
              @click="addOption(item)"
              class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              <Plus class="w-3.5 h-3.5" /> Tambah Opsi
            </button>
          </div>
          <div class="grid sm:grid-cols-2 gap-2">
            <div
              v-for="opt in item.options_json"
              :key="opt.key"
              class="flex items-center gap-2 p-1.5 rounded-xl border transition-colors"
              :class="
                (item.type === 'mcq' && item.correct_answer === opt.key) ||
                (item.type === 'multi_mcq' && isMultiChecked(item, opt.key))
                  ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/10'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
              "
            >
              <button
                type="button"
                @click="
                  item.type === 'mcq'
                    ? (item.correct_answer = opt.key)
                    : toggleMultiKey(item, opt.key)
                "
                class="w-8 h-8 rounded-lg font-bold text-xs shrink-0 transition-colors"
                :class="
                  (item.type === 'mcq' && item.correct_answer === opt.key) ||
                  (item.type === 'multi_mcq' && isMultiChecked(item, opt.key))
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-600'
                "
              >
                {{ opt.key }}
              </button>
              <input
                v-model="opt.text"
                type="text"
                class="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none px-1"
                :placeholder="`Isi opsi ${opt.key}...`"
              />
            </div>
          </div>
        </div>

        <!-- True / False Selector -->
        <div v-else-if="item.type === 'tf'" class="flex items-center gap-3">
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Kunci Jawaban:</span>
          <button
            v-for="val in ['Benar', 'Salah']"
            :key="val"
            type="button"
            @click="item.correct_answer = val"
            class="px-4 py-2 rounded-xl text-sm font-bold border transition-colors"
            :class="
              item.correct_answer === val
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            "
          >
            {{ val }}
          </button>
        </div>

        <!-- Short Answer / Essay -->
        <div v-else class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Kunci Jawaban (pisahkan variasi dengan <code class="px-1 bg-slate-100 dark:bg-slate-800 rounded">|</code>)
            </label>
            <label class="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input v-model="item.is_essay" type="checkbox" class="rounded text-indigo-600" />
              Mode Essay Panjang (Koreksi Mandiri)
            </label>
          </div>
          <input
            v-model="item.correct_answer"
            type="text"
            placeholder="Contoh: 42 atau oksigen|o2"
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm"
          />
        </div>

        <!-- Explanation -->
        <div>
          <label class="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Pembahasan Ramah Anak
          </label>
          <textarea
            v-model="item.explanation"
            rows="2"
            placeholder="Jelaskan cara mendapatkan jawaban yang benar..."
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
    </div>
  </div>
</template>
