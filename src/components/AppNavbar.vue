<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import { useGamificationStore } from '@/stores/gamification'
import {
  GraduationCap,
  Sun,
  Moon,
  History,
  LayoutDashboard,
  BookOpen,
  LogOut,
  Menu,
  X,
  FolderKanban,
  FileText,
  Store,
  Music
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const theme = useThemeStore()
const auth = useAuthStore()
const game = useGamificationStore()

const mobileOpen = ref(false)
const isAdminArea = computed(() => route.path.startsWith('/admin') && route.name !== 'admin-login')

async function handleAdminLogout() {
  await auth.logoutAdmin()
  mobileOpen.value = false
  router.push('/')
}
</script>

<template>
  <header
    class="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md"
  >
    <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <!-- Brand -->
      <RouterLink to="/" class="flex items-center gap-2.5 group">
        <div
          class="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm group-hover:bg-indigo-700 transition-colors"
        >
          <GraduationCap class="w-5 h-5" />
        </div>
        <div class="leading-tight">
          <span class="font-display font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
            Acro<span class="text-indigo-600 dark:text-indigo-400">nia</span>
          </span>
          <span
            v-if="isAdminArea"
            class="ml-2 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
          >
            Admin
          </span>
        </div>
      </RouterLink>

      <!-- Desktop Navigation -->
      <nav class="hidden md:flex items-center gap-1">
        <template v-if="isAdminArea">
          <RouterLink
            to="/admin"
            class="px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
            :class="
              route.name === 'admin-dashboard'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
          >
            <LayoutDashboard class="w-4 h-4" />
            Dashboard
          </RouterLink>
          <RouterLink
            to="/admin/taxonomy"
            class="px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
            :class="
              route.name === 'admin-taxonomy'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
          >
            <FolderKanban class="w-4 h-4" />
            Kelas & Mapel
          </RouterLink>
          <RouterLink
            to="/admin/exams"
            class="px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
            :class="
              route.name === 'admin-exams' || route.name === 'admin-questions'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
          >
            <FileText class="w-4 h-4" />
            Paket & Soal
          </RouterLink>
          <RouterLink
            to="/"
            class="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
          >
            <BookOpen class="w-4 h-4" />
            Mode Siswa
          </RouterLink>
        </template>

        <template v-else>
          <RouterLink
            to="/"
            class="px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
            :class="
              route.name === 'student-home'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
          >
            <BookOpen class="w-4 h-4" />
            Latihan Soal
          </RouterLink>
          <RouterLink
            to="/shop"
            class="relative px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
            :class="
              route.name === 'avatar-shop'
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
          >
            <Store class="w-4 h-4" />
            Toko Avatar
            <span
              class="px-1.5 py-0.5 rounded-md text-[11px] font-extrabold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300"
            >
              🪙 {{ game.points }}
            </span>
            <span
              v-if="game.canAffordAnyItem"
              class="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5"
              title="Ada avatar/bingkai baru yang bisa kamu beli!"
            />
          </RouterLink>
          <RouterLink
            to="/history"
            class="px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
            :class="
              route.name === 'student-history'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
          >
            <History class="w-4 h-4" />
            Riwayat Nilai
          </RouterLink>
          <RouterLink
            :to="auth.isAdminLoggedIn ? '/admin' : '/admin/login'"
            class="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
          >
            <LayoutDashboard class="w-4 h-4" />
            {{ auth.isAdminLoggedIn ? 'Dashboard Admin' : 'Masuk Guru/Admin' }}
          </RouterLink>
        </template>
      </nav>

      <!-- Right Controls -->
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="game.toggleMusic()"
          class="h-9 px-2.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-colors"
          :class="
            game.musicEnabled
              ? 'border-indigo-200 dark:border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
          "
          :title="game.musicEnabled ? 'Matikan Musik Latar' : 'Nyalakan Musik Latar'"
          aria-label="Toggle Musik"
        >
          <Music class="w-4 h-4" :class="{ 'animate-pulse': game.musicEnabled }" />
          <span class="hidden sm:inline">{{ game.musicEnabled ? 'Musik' : 'Mati' }}</span>
        </button>

        <button
          type="button"
          @click="theme.toggleTheme()"
          class="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center transition-colors"
          :title="theme.isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'"
          aria-label="Ganti Tema"
        >
          <Sun v-if="theme.isDark" class="w-4 h-4" />
          <Moon v-else class="w-4 h-4" />
        </button>

        <button
          v-if="isAdminArea && auth.isAdminLoggedIn"
          type="button"
          @click="handleAdminLogout"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
        >
          <LogOut class="w-4 h-4" />
          Keluar
        </button>

        <!-- Mobile Menu Toggle -->
        <button
          type="button"
          @click="mobileOpen = !mobileOpen"
          class="md:hidden w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
          aria-label="Menu"
        >
          <X v-if="mobileOpen" class="w-5 h-5" />
          <Menu v-else class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Mobile Nav Dropdown -->
    <div
      v-if="mobileOpen"
      class="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1"
    >
      <template v-if="isAdminArea">
        <RouterLink
          to="/admin"
          @click="mobileOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <LayoutDashboard class="w-4 h-4" /> Dashboard Admin
        </RouterLink>
        <RouterLink
          to="/admin/taxonomy"
          @click="mobileOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <FolderKanban class="w-4 h-4" /> Kelas & Mapel
        </RouterLink>
        <RouterLink
          to="/admin/exams"
          @click="mobileOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <FileText class="w-4 h-4" /> Paket Ujian & Soal
        </RouterLink>
        <RouterLink
          to="/"
          @click="mobileOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <BookOpen class="w-4 h-4" /> Kembali ke Mode Siswa
        </RouterLink>
        <button
          type="button"
          @click="handleAdminLogout"
          class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
        >
          <LogOut class="w-4 h-4" /> Keluar Admin
        </button>
      </template>

      <template v-else>
        <RouterLink
          to="/"
          @click="mobileOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <BookOpen class="w-4 h-4" /> Latihan Soal
        </RouterLink>
        <RouterLink
          to="/shop"
          @click="mobileOpen = false"
          class="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <span class="flex items-center gap-2.5"><Store class="w-4 h-4 text-amber-500" /> Toko Avatar</span>
          <span class="text-xs font-extrabold text-amber-600 dark:text-amber-300">🪙 {{ game.points }}</span>
        </RouterLink>
        <RouterLink
          to="/history"
          @click="mobileOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <History class="w-4 h-4" /> Riwayat Nilai
        </RouterLink>
        <RouterLink
          :to="auth.isAdminLoggedIn ? '/admin' : '/admin/login'"
          @click="mobileOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <LayoutDashboard class="w-4 h-4" /> {{ auth.isAdminLoggedIn ? 'Dashboard Admin' : 'Masuk Guru/Admin' }}
        </RouterLink>
      </template>
    </div>
  </header>
</template>
