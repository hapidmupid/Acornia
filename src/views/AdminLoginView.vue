<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  useAuthStore,
  DEFAULT_LOCAL_ADMIN_EMAIL,
  DEFAULT_LOCAL_ADMIN_PASSWORD
} from '@/stores/auth'
import { useAppDataStore } from '@/stores/appData'
import { isSupabaseConfigured } from '@/services/supabaseClient'
import { ShieldCheck, Mail, Lock, LogIn, ArrowLeft, Sparkles } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const appData = useAppDataStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

function fillDemo() {
  email.value = DEFAULT_LOCAL_ADMIN_EMAIL
  password.value = DEFAULT_LOCAL_ADMIN_PASSWORD
}

async function handleSubmit() {
  errorMsg.value = ''
  loading.value = true
  try {
    await auth.loginAdmin(email.value, password.value)
    await appData.loadAll(true)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin'
    router.replace(redirect)
  } catch (err) {
    errorMsg.value = err.message || 'Gagal masuk.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6">
    <div
      class="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6"
    >
      <div class="text-center space-y-2">
        <div
          class="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center"
        >
          <ShieldCheck class="w-6 h-6" />
        </div>
        <h1 class="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Masuk Guru / Orang Tua
        </h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          Kelola kelas, mata pelajaran, paket ujian, bulk paste soal, dan generator AI.
        </p>
      </div>

      <div
        v-if="errorMsg"
        class="px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300"
      >
        {{ errorMsg }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Email Admin
          </label>
          <div class="relative">
            <Mail class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="email"
              type="email"
              required
              placeholder="admin@pintarsd.id"
              class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Kata Sandi
          </label>
          <div class="relative">
            <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="password"
              type="password"
              required
              placeholder="••••••••"
              class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2"
        >
          <LogIn class="w-4 h-4" />
          {{ loading ? 'Memeriksa...' : 'Masuk ke Dashboard' }}
        </button>
      </form>

      <!-- Local mode helper -->
      <div
        v-if="!isSupabaseConfigured"
        class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs"
      >
        <div class="flex items-center justify-between">
          <span class="font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
            <Sparkles class="w-3.5 h-3.5 text-indigo-500" />
            Mode Lokal (Demo Siap Pakai)
          </span>
          <button
            type="button"
            @click="fillDemo"
            class="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
          >
            Isi Otomatis
          </button>
        </div>
        <div class="text-slate-500 dark:text-slate-400 font-mono">
          Email: {{ DEFAULT_LOCAL_ADMIN_EMAIL }}<br />
          Pass: {{ DEFAULT_LOCAL_ADMIN_PASSWORD }}
        </div>
      </div>

      <div class="text-center">
        <RouterLink
          to="/"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft class="w-3.5 h-3.5" /> Kembali ke Halaman Siswa
        </RouterLink>
      </div>
    </div>
  </div>
</template>
