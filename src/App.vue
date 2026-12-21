<script setup>
import { onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import { useAppDataStore } from '@/stores/appData'
import { useGamificationStore } from '@/stores/gamification'
import { bgmPlayer } from '@/utils/soundEffects'
import AppNavbar from '@/components/AppNavbar.vue'
import { CheckCircle2, AlertCircle, Info } from 'lucide-vue-next'

const route = useRoute()
const theme = useThemeStore()
const auth = useAuthStore()
const appData = useAppDataStore()
const game = useGamificationStore()

const hideNavbar = computed(() => route.name === 'exam-runner' || route.name === 'monster-battle')

function unlockAudio() {
  bgmPlayer.unlockFromGesture()
}

watch(
  () => route.name,
  (name) => {
    game.syncMusicWithRoute(name)
  }
)

onMounted(async () => {
  theme.initTheme()
  game.load()
  game.syncMusicWithRoute(route.name)
  window.addEventListener('pointerdown', unlockAudio, { passive: true })
  window.addEventListener('keydown', unlockAudio, { passive: true })
  await auth.initAuth()
  await appData.loadAll()
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', unlockAudio)
  window.removeEventListener('keydown', unlockAudio)
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
    <AppNavbar v-if="!hideNavbar" />

    <main class="flex-1">
      <RouterView />
    </main>

    <!-- Toast Notification -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-3 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-3 opacity-0"
    >
      <div
        v-if="appData.toast"
        class="no-print fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium"
        :class="{
          'bg-emerald-600 text-white border-emerald-500': appData.toast.type === 'success',
          'bg-rose-600 text-white border-rose-500': appData.toast.type === 'error',
          'bg-slate-800 text-white border-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-200':
            appData.toast.type === 'info'
        }"
      >
        <CheckCircle2 v-if="appData.toast.type === 'success'" class="w-4 h-4 shrink-0" />
        <AlertCircle v-else-if="appData.toast.type === 'error'" class="w-4 h-4 shrink-0" />
        <Info v-else class="w-4 h-4 shrink-0" />
        <span>{{ appData.toast.message }}</span>
      </div>
    </Transition>
  </div>
</template>
