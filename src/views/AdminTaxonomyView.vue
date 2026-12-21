<script setup>
import { ref } from 'vue'
import { useAppDataStore } from '@/stores/appData'
import SubjectIcon from '@/components/SubjectIcon.vue'
import { Plus, Pencil, Trash2, Check, X } from 'lucide-vue-next'

const appData = useAppDataStore()

const ICON_OPTIONS = [
  'Calculator',
  'BookOpen',
  'FlaskConical',
  'ShieldCheck',
  'Languages',
  'Globe',
  'Palette',
  'Music',
  'Atom',
  'HeartHandshake'
]

const COLOR_OPTIONS = ['indigo', 'rose', 'emerald', 'amber', 'sky', 'violet', 'teal']

// Class form
const className = ref('')
const classOrder = ref(7)
const editingClassId = ref(null)

// Subject form
const subjectName = ref('')
const subjectIcon = ref('BookOpen')
const subjectColor = ref('indigo')
const editingSubjectId = ref(null)

async function submitClass() {
  if (!className.value.trim()) return
  if (editingClassId.value) {
    await appData.editClass(editingClassId.value, {
      name: className.value.trim(),
      order: Number(classOrder.value) || 1
    })
    editingClassId.value = null
  } else {
    await appData.addClass({
      name: className.value.trim(),
      order: Number(classOrder.value) || appData.classes.length + 1
    })
  }
  className.value = ''
  classOrder.value = appData.classes.length + 1
}

function startEditClass(cls) {
  editingClassId.value = cls.id
  className.value = cls.name
  classOrder.value = cls.order
}

function cancelEditClass() {
  editingClassId.value = null
  className.value = ''
  classOrder.value = appData.classes.length + 1
}

async function deleteClass(cls) {
  if (confirm(`Hapus "${cls.name}" beserta semua paket ujian di kelas ini?`)) {
    await appData.removeClass(cls.id)
  }
}

async function submitSubject() {
  if (!subjectName.value.trim()) return
  const payload = {
    name: subjectName.value.trim(),
    icon: subjectIcon.value,
    color: subjectColor.value
  }
  if (editingSubjectId.value) {
    await appData.editSubject(editingSubjectId.value, payload)
    editingSubjectId.value = null
  } else {
    await appData.addSubject(payload)
  }
  subjectName.value = ''
  subjectIcon.value = 'BookOpen'
  subjectColor.value = 'indigo'
}

function startEditSubject(sub) {
  editingSubjectId.value = sub.id
  subjectName.value = sub.name
  subjectIcon.value = sub.icon || 'BookOpen'
  subjectColor.value = sub.color || 'indigo'
}

function cancelEditSubject() {
  editingSubjectId.value = null
  subjectName.value = ''
}

async function deleteSubject(sub) {
  if (confirm(`Hapus mata pelajaran "${sub.name}"?`)) {
    await appData.removeSubject(sub.id)
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
    <div>
      <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
        Manajemen Kelas & Mata Pelajaran
      </h1>
      <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Atur daftar jenjang kelas (Kelas 1–6 SD) dan mata pelajaran yang tersedia untuk siswa.
      </p>
    </div>

    <div class="grid lg:grid-cols-2 gap-6 items-start">
      <!-- CLASSES MANAGEMENT -->
      <section class="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <h2 class="font-display text-lg font-extrabold">Daftar Kelas</h2>

        <form @submit.prevent="submitClass" class="flex flex-wrap gap-2">
          <input
            v-model="className"
            type="text"
            required
            placeholder="Contoh: Kelas 4 SD"
            class="flex-1 min-w-[160px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            v-model.number="classOrder"
            type="number"
            min="1"
            max="20"
            class="w-20 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-center"
            title="Urutan"
          />
          <button
            type="submit"
            class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Check v-if="editingClassId" class="w-4 h-4" />
            <Plus v-else class="w-4 h-4" />
            {{ editingClassId ? 'Simpan' : 'Tambah' }}
          </button>
          <button
            v-if="editingClassId"
            type="button"
            @click="cancelEditClass"
            class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500"
          >
            <X class="w-4 h-4" />
          </button>
        </form>

        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="cls in appData.classes"
            :key="cls.id"
            class="py-3 flex items-center justify-between gap-3"
          >
            <div class="flex items-center gap-3">
              <span
                class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-extrabold flex items-center justify-center"
              >
                {{ cls.order }}
              </span>
              <span class="font-bold text-sm text-slate-900 dark:text-white">{{ cls.name }}</span>
            </div>
            <div class="flex items-center gap-1">
              <button
                type="button"
                @click="startEditClass(cls)"
                class="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
              >
                <Pencil class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="deleteClass(cls)"
                class="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- SUBJECTS MANAGEMENT -->
      <section class="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <h2 class="font-display text-lg font-extrabold">Daftar Mata Pelajaran</h2>

        <form @submit.prevent="submitSubject" class="space-y-3">
          <div class="flex gap-2">
            <input
              v-model="subjectName"
              type="text"
              required
              placeholder="Contoh: Pendidikan Agama, SBdP..."
              class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-1.5"
            >
              <Check v-if="editingSubjectId" class="w-4 h-4" />
              <Plus v-else class="w-4 h-4" />
              {{ editingSubjectId ? 'Simpan' : 'Tambah' }}
            </button>
            <button
              v-if="editingSubjectId"
              type="button"
              @click="cancelEditSubject"
              class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">Ikon</label>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="ic in ICON_OPTIONS"
                  :key="ic"
                  type="button"
                  @click="subjectIcon = ic"
                  class="p-1 rounded-lg border transition-all"
                  :class="
                    subjectIcon === ic
                      ? 'border-indigo-600 ring-1 ring-indigo-500'
                      : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                  "
                >
                  <SubjectIcon :icon="ic" :color="subjectColor" size="sm" />
                </button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">Warna Aksen</label>
              <div class="flex flex-wrap gap-2 pt-1">
                <button
                  v-for="col in COLOR_OPTIONS"
                  :key="col"
                  type="button"
                  @click="subjectColor = col"
                  class="w-7 h-7 rounded-full border-2 transition-transform"
                  :class="[
                    {
                      'bg-indigo-500': col === 'indigo',
                      'bg-rose-500': col === 'rose',
                      'bg-emerald-500': col === 'emerald',
                      'bg-amber-500': col === 'amber',
                      'bg-sky-500': col === 'sky',
                      'bg-violet-500': col === 'violet',
                      'bg-teal-500': col === 'teal'
                    },
                    subjectColor === col
                      ? 'border-slate-900 dark:border-white scale-110'
                      : 'border-transparent opacity-75'
                  ]"
                  :title="col"
                />
              </div>
            </div>
          </div>
        </form>

        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="sub in appData.subjects"
            :key="sub.id"
            class="py-3 flex items-center justify-between gap-3"
          >
            <div class="flex items-center gap-3">
              <SubjectIcon :icon="sub.icon" :color="sub.color" size="sm" />
              <span class="font-bold text-sm text-slate-900 dark:text-white">{{ sub.name }}</span>
            </div>
            <div class="flex items-center gap-1">
              <button
                type="button"
                @click="startEditSubject(sub)"
                class="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
              >
                <Pencil class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="deleteSubject(sub)"
                class="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
