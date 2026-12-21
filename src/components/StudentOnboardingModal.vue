<script setup>
import { ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useAppDataStore } from '@/stores/appData'
import { useGamificationStore } from '@/stores/gamification'
import { HERO_AVATARS, getHeroById } from '@/utils/monsters'
import HeroAvatarBadge from '@/components/HeroAvatarBadge.vue'
import { User, Sparkles, Lock, Trash2, X, Check, Store } from 'lucide-vue-next'

const props = defineProps({
  open: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'saved'])

const auth = useAuthStore()
const appData = useAppDataStore()
const game = useGamificationStore()

const activeTab = ref('quick') // 'quick' | 'profiles'
const name = ref('')
const classId = ref('')
const heroId = ref('fox')
const saveProfile = ref(false)
const pin = ref('')
const selectedProfileId = ref('')
const profilePinInput = ref('')
const errorMsg = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      errorMsg.value = ''
      name.value = auth.student?.name || ''
      classId.value = auth.student?.classId || appData.classes[3]?.id || appData.classes[0]?.id || ''
      heroId.value = game.selectedHeroId || 'fox'
      saveProfile.value = false
      pin.value = ''
      selectedProfileId.value = ''
      profilePinInput.value = ''
      activeTab.value = auth.savedProfiles.length > 0 && !auth.student ? 'profiles' : 'quick'
    }
  },
  { immediate: true }
)

function submitQuick() {
  errorMsg.value = ''
  if (!name.value.trim()) {
    errorMsg.value = 'Yuk isi nama pahlawanmu dulu!'
    return
  }
  const cls = appData.classMap[classId.value]
  try {
    game.setHero(heroId.value)
    auth.setStudentSession({
      name: name.value,
      classId: cls?.id || '',
      className: cls?.name || '',
      pin: saveProfile.value ? pin.value : '',
      saveAsProfile: saveProfile.value
    })
    emit('saved', { classId: cls?.id || '' })
    emit('close')
  } catch (err) {
    errorMsg.value = err.message
  }
}

function selectProfile(profile) {
  errorMsg.value = ''
  if (!profile.pin) {
    auth.loginWithSimpleProfile(profile.id)
    emit('saved', { classId: profile.classId })
    emit('close')
    return
  }
  selectedProfileId.value = profile.id
  profilePinInput.value = ''
}

function submitProfilePin() {
  errorMsg.value = ''
  try {
    const prof = auth.savedProfiles.find((p) => p.id === selectedProfileId.value)
    auth.loginWithSimpleProfile(selectedProfileId.value, profilePinInput.value)
    emit('saved', { classId: prof?.classId || '' })
    emit('close')
  } catch (err) {
    errorMsg.value = err.message
  }
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    @click.self="$emit('close')"
  >
    <div
      class="animate-pop-in w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
    >
      <div class="px-6 pt-5 pb-3 flex items-start justify-between">
        <div>
          <div class="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-0.5">
            <Sparkles class="w-3.5 h-3.5" /> Profil Pahlawan SD
          </div>
          <h2 class="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            Siap Kalahkan Monster?
          </h2>
        </div>
        <button
          type="button"
          @click="$emit('close')"
          class="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Mode Switcher (only shown if there are saved profiles or user switches) -->
      <div v-if="auth.savedProfiles.length > 0" class="px-6 pb-3">
        <div class="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            @click="activeTab = 'quick'; errorMsg = ''"
            class="py-1.5 text-xs font-bold rounded-lg transition-all"
            :class="
              activeTab === 'quick'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            "
          >
            Masuk Cepat
          </button>
          <button
            type="button"
            @click="activeTab = 'profiles'; errorMsg = ''"
            class="py-1.5 text-xs font-bold rounded-lg transition-all"
            :class="
              activeTab === 'profiles'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            "
          >
            Akun Tersimpan ({{ auth.savedProfiles.length }})
          </button>
        </div>
      </div>

      <div class="px-6 pb-6">
        <div
          v-if="errorMsg"
          class="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300"
        >
          {{ errorMsg }}
        </div>

        <!-- TAB 1: MASUK CEPAT + PILIH HERO -->
        <form v-if="activeTab === 'quick'" @submit.prevent="submitQuick" class="space-y-4">
          <!-- Hero Picker (hanya avatar yang sudah dimiliki) -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Karakter Milikmu ({{ game.ownedHeroes.length }}/{{ HERO_AVATARS.length }})
              </label>
              <RouterLink
                to="/shop"
                @click="$emit('close')"
                class="text-xs font-bold text-amber-600 dark:text-amber-300 hover:underline inline-flex items-center gap-1"
              >
                <Store class="w-3.5 h-3.5" /> Beli di Toko
              </RouterLink>
            </div>
            <div class="flex flex-wrap gap-2.5 justify-center py-1">
              <button
                v-for="h in game.ownedHeroes"
                :key="h.id"
                type="button"
                @click="heroId = h.id"
                class="p-1 rounded-2xl transition-all"
                :class="
                  heroId === h.id
                    ? 'ring-2 ring-indigo-600 scale-105'
                    : 'opacity-70 hover:opacity-100'
                "
                :title="h.name"
              >
                <HeroAvatarBadge :hero-id="h.id" :frame-id="game.selectedFrameId" size="sm" :show-ornament="false" />
              </button>
            </div>
            <div class="text-xs text-indigo-600 dark:text-indigo-400 font-bold mt-1.5 text-center">
              {{ getHeroById(heroId).name }} • Jurus: {{ getHeroById(heroId).skillName }}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Nama Kamu
            </label>
            <input
              v-model="name"
              type="text"
              placeholder="Contoh: Nadia"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white text-base font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              autofocus
            />
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Pilih Kelas
            </label>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="cls in appData.classes"
                :key="cls.id"
                type="button"
                @click="classId = cls.id"
                class="py-2 px-2 rounded-xl border text-sm font-bold transition-all"
                :class="
                  classId === cls.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                "
              >
                {{ cls.name.replace(' SD', '') }}
              </button>
            </div>
          </div>

          <label class="flex items-start gap-2.5 select-none cursor-pointer">
            <input
              v-model="saveProfile"
              type="checkbox"
              class="mt-0.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span class="text-xs text-slate-500 dark:text-slate-400">
              Simpan profil di perangkat ini (opsional)
            </span>
          </label>

          <div v-if="saveProfile">
            <input
              v-model="pin"
              type="password"
              inputmode="numeric"
              maxlength="6"
              placeholder="PIN 4 angka (boleh dikosongkan)"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            class="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-extrabold text-base shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <Check class="w-5 h-5" />
            Ayo Main & Belajar!
          </button>
        </form>

        <!-- TAB 2: PROFIL TERSIMPAN -->
        <div v-else class="space-y-3">
          <div v-if="auth.savedProfiles.length === 0" class="text-center py-6">
            <User class="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
            <p class="text-sm text-slate-500 dark:text-slate-400">Belum ada profil tersimpan.</p>
          </div>

          <div v-else class="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            <div
              v-for="prof in auth.savedProfiles"
              :key="prof.id"
              class="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition-colors"
            >
              <div class="flex items-center justify-between gap-3">
                <button
                  type="button"
                  @click="selectProfile(prof)"
                  class="flex-1 flex items-center gap-3 text-left"
                >
                  <div
                    class="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-display font-extrabold flex items-center justify-center"
                  >
                    {{ prof.name.charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <div class="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {{ prof.name }}
                      <Lock v-if="prof.pin" class="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <div class="text-xs text-slate-500 dark:text-slate-400">
                      {{ prof.className || 'Semua Kelas' }}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  @click="auth.removeSavedProfile(prof.id)"
                  class="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                  title="Hapus profil"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>

              <form
                v-if="selectedProfileId === prof.id && prof.pin"
                @submit.prevent="submitProfilePin"
                class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex gap-2"
              >
                <input
                  v-model="profilePinInput"
                  type="password"
                  inputmode="numeric"
                  placeholder="Masukkan PIN..."
                  class="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  autofocus
                />
                <button
                  type="submit"
                  class="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold"
                >
                  Masuk
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
