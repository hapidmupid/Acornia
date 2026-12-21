import { defineStore } from 'pinia'
import { ref } from 'vue'

const THEME_KEY = 'pintarsd_theme_v1'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref(false)

  function applyTheme(dark) {
    isDark.value = dark
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', dark)
    }
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      // ignore storage error
    }
  }

  function initTheme() {
    let saved = null
    try {
      saved = localStorage.getItem(THEME_KEY)
    } catch {
      // ignore
    }
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved === 'dark')
    } else if (typeof window !== 'undefined' && window.matchMedia) {
      applyTheme(window.matchMedia('(prefers-color-scheme: dark)').matches)
    } else {
      applyTheme(false)
    }
  }

  function toggleTheme() {
    applyTheme(!isDark.value)
  }

  return { isDark, initTheme, toggleTheme, applyTheme }
})
