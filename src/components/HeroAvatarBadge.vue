<script setup>
import { computed } from 'vue'
import { getHeroById, getFrameById } from '@/utils/monsters'

const props = defineProps({
  heroId: { type: String, default: 'fox' },
  frameId: { type: String, default: 'none' },
  size: { type: String, default: 'md' }, // 'sm' | 'md' | 'lg' | 'xl'
  showOrnament: { type: Boolean, default: true }
})

const hero = computed(() => getHeroById(props.heroId))
const frame = computed(() => getFrameById(props.frameId))

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return { outer: 'w-12 h-12 p-[3px] rounded-2xl', inner: 'rounded-[13px] text-2xl', crown: '-top-2.5 text-sm', corner: '-bottom-1 -right-1 text-xs' }
    case 'lg':
      return { outer: 'w-20 h-20 sm:w-24 sm:h-24 p-[4px] rounded-3xl', inner: 'rounded-[20px] text-4xl sm:text-5xl', crown: '-top-3.5 text-xl', corner: '-bottom-1 -right-1 text-base' }
    case 'xl':
      return { outer: 'w-24 h-24 sm:w-28 sm:h-28 p-[5px] rounded-3xl', inner: 'rounded-[19px] text-5xl sm:text-6xl', crown: '-top-4 text-2xl', corner: '-bottom-1 -right-1 text-lg' }
    default:
      return { outer: 'w-16 h-16 p-[3.5px] rounded-2xl', inner: 'rounded-[13px] text-3xl sm:text-4xl', crown: '-top-3 text-base', corner: '-bottom-1 -right-1 text-sm' }
  }
})

const frameOuterClass = computed(() => {
  switch (frame.value.id) {
    case 'emerald':
      return 'bg-gradient-to-br from-emerald-400 via-green-500 to-teal-500 shadow-sm'
    case 'ocean':
      return 'bg-gradient-to-br from-sky-400 via-blue-500 to-cyan-500 shadow-sm'
    case 'lightning':
      return 'bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 frame-glow-amber'
    case 'galaxy':
      return 'bg-gradient-to-br from-fuchsia-500 via-indigo-500 to-cyan-400 frame-glow-galaxy'
    case 'royal':
      return 'bg-gradient-to-br from-yellow-200 via-amber-400 to-yellow-600 frame-glow-royal'
    case 'rainbow':
      return 'frame-rainbow-ring'
    default:
      return hero.value.rarity === 'legendary'
        ? 'bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 frame-glow-amber'
        : hero.value.rarity === 'epic'
          ? 'bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-500'
          : 'bg-white/90 dark:bg-slate-700/90 shadow-xs'
  }
})
</script>

<template>
  <div class="relative inline-flex items-center justify-center select-none shrink-0">
    <!-- Top Crown Ornament for Royal Frame or Legendary Crown Heroes -->
    <span
      v-if="showOrnament && (frame.id === 'royal' || frame.id === 'rainbow')"
      class="absolute left-1/2 -translate-x-1/2 z-20 drop-shadow-xs pointer-events-none"
      :class="sizeClasses.crown"
    >
      {{ frame.id === 'royal' ? '👑' : '✨' }}
    </span>

    <!-- Outer Frame Container -->
    <div
      class="relative inline-flex items-center justify-center transition-all duration-300"
      :class="[sizeClasses.outer, frameOuterClass]"
    >
      <!-- Inner Avatar Surface -->
      <div
        class="w-full h-full bg-gradient-to-br flex items-center justify-center relative overflow-hidden"
        :class="[sizeClasses.inner, hero.accent]"
      >
        <!-- Subtle diagonal sheen for Epic & Legendary -->
        <div
          v-if="hero.specialGlow || frame.id === 'royal' || frame.id === 'rainbow' || frame.id === 'galaxy'"
          class="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/25 to-white/0 pointer-events-none"
        />
        <span class="relative z-10 leading-none drop-shadow-xs">{{ hero.emoji }}</span>
      </div>
    </div>

    <!-- Corner Ornament for non-royal decorated frames -->
    <span
      v-if="showOrnament && frame.ornament && frame.id !== 'royal'"
      class="absolute z-20 drop-shadow-xs pointer-events-none"
      :class="sizeClasses.corner"
    >
      {{ frame.ornament }}
    </span>
  </div>
</template>
