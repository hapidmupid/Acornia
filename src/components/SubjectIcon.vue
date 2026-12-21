<script setup>
import { computed } from 'vue'
import {
  Calculator,
  BookOpen,
  FlaskConical,
  ShieldCheck,
  Languages,
  Globe,
  Palette,
  Music,
  Atom,
  HeartHandshake,
  Sparkles
} from 'lucide-vue-next'

const props = defineProps({
  icon: { type: String, default: 'BookOpen' },
  color: { type: String, default: 'indigo' },
  size: { type: String, default: 'md' } // 'sm' | 'md' | 'lg'
})

const ICONS = {
  Calculator,
  BookOpen,
  FlaskConical,
  ShieldCheck,
  Languages,
  Globe,
  Palette,
  Music,
  Atom,
  HeartHandshake,
  Sparkles
}

const COLOR_MAP = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  teal: 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400'
}

const iconComponent = computed(() => ICONS[props.icon] || BookOpen)
const badgeClass = computed(() => COLOR_MAP[props.color] || COLOR_MAP.indigo)
const wrapperSize = computed(() => {
  if (props.size === 'sm') return 'w-8 h-8 rounded-lg'
  if (props.size === 'lg') return 'w-12 h-12 rounded-2xl'
  return 'w-10 h-10 rounded-xl'
})
const iconSize = computed(() => {
  if (props.size === 'sm') return 'w-4 h-4'
  if (props.size === 'lg') return 'w-6 h-6'
  return 'w-5 h-5'
})
</script>

<template>
  <div class="inline-flex items-center justify-center shrink-0" :class="[badgeClass, wrapperSize]">
    <component :is="iconComponent" :class="iconSize" />
  </div>
</template>
