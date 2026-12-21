<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGamificationStore } from '@/stores/gamification'
import { useAppDataStore } from '@/stores/appData'
import { useAuthStore } from '@/stores/auth'
import { HERO_AVATARS, AVATAR_FRAMES, RARITY_META, getHeroById, getFrameById } from '@/utils/monsters'
import { soundFx } from '@/utils/soundEffects'
import HeroAvatarBadge from '@/components/HeroAvatarBadge.vue'
import {
  Store,
  Coins,
  Check,
  Lock,
  Sparkles,
  Eye,
  Swords,
  Frame
} from 'lucide-vue-next'

const game = useGamificationStore()
const appData = useAppDataStore()
const auth = useAuthStore()

const activeTab = ref('avatars') // 'avatars' | 'frames'
const previewHeroId = ref(null)
const previewFrameId = ref(null)
const confirmItem = ref(null) // { kind: 'hero' | 'frame', item }

onMounted(() => {
  game.load()
})

const shownHeroId = computed(() => previewHeroId.value || game.selectedHeroId)
const shownFrameId = computed(() => previewFrameId.value || game.selectedFrameId)
const isPreviewingLocked = computed(
  () =>
    (previewHeroId.value && !game.isHeroOwned(previewHeroId.value)) ||
    (previewFrameId.value && !game.isFrameOwned(previewFrameId.value))
)

const shownHero = computed(() => getHeroById(shownHeroId.value))
const shownFrame = computed(() => getFrameById(shownFrameId.value))

function resetPreview() {
  previewHeroId.value = null
  previewFrameId.value = null
}

function selectOrPreviewHero(item) {
  if (game.isHeroOwned(item.id)) {
    game.setHero(item.id)
    previewHeroId.value = null
    appData.showToast(`Karakter ${item.name} dipakai!`)
  } else {
    previewHeroId.value = item.id
  }
}

function selectOrPreviewFrame(item) {
  if (game.isFrameOwned(item.id)) {
    game.setFrame(item.id)
    previewFrameId.value = null
    appData.showToast(`Bingkai ${item.name} dipakai!`)
  } else {
    previewFrameId.value = item.id
  }
}

function askBuy(kind, item) {
  if (game.points < item.price) return
  confirmItem.value = { kind, item }
}

function confirmPurchase() {
  if (!confirmItem.value) return
  const { kind, item } = confirmItem.value
  try {
    if (kind === 'hero') {
      game.buyHero(item.id)
      previewHeroId.value = null
    } else {
      game.buyFrame(item.id)
      previewFrameId.value = null
    }
    soundFx.purchase(game.soundEnabled)
    appData.showToast(`Yeay! ${item.name} berhasil dibeli & langsung dipakai! 🎉`)
  } catch (err) {
    appData.showToast(err.message, 'error')
  } finally {
    confirmItem.value = null
  }
}

function progressPercent(price) {
  if (!price) return 100
  return Math.min(100, Math.round((game.points / price) * 100))
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
    <!-- ==================== TOP LIVE MIRROR & POINT BALANCE ==================== -->
    <section
      class="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div class="flex items-center gap-5">
        <div class="pt-2">
          <HeroAvatarBadge :hero-id="shownHeroId" :frame-id="shownFrameId" size="xl" />
        </div>

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
            >
              <Store class="w-3.5 h-3.5" />
              {{ isPreviewingLocked ? 'Sedang Mencoba (Preview)' : 'Tampilan Aktifmu' }}
            </span>
            <button
              v-if="previewHeroId || previewFrameId"
              type="button"
              @click="resetPreview"
              class="text-xs font-bold text-slate-400 hover:text-indigo-600 underline"
            >
              Reset Preview
            </button>
          </div>

          <h1 class="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {{ auth.student?.name || shownHero.name }}
          </h1>

          <div class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <strong>{{ shownHero.name }}</strong> • {{ shownFrame.name }}
            <span class="block text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
              Jurus: {{ shownHero.skillName }} &amp; {{ shownHero.superSkillName }}
            </span>
          </div>
        </div>
      </div>

      <!-- Saldo Poin Card -->
      <div
        class="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 space-y-2.5 md:min-w-[260px]"
      >
        <div class="flex items-center justify-between gap-3">
          <span class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Saldo Poinmu
          </span>
          <span class="font-display text-2xl font-extrabold text-amber-600 dark:text-amber-300 inline-flex items-center gap-1.5">
            <Coins class="w-5 h-5" />
            {{ game.points }}
          </span>
        </div>

        <p class="text-[11px] text-amber-900/80 dark:text-amber-200/80 leading-relaxed">
          Kerjakan soal untuk dapat poin: <strong>+5</strong>/benar, <strong>+10</strong> menang, <strong>+15</strong> nilai 100!
        </p>

        <RouterLink
          to="/"
          class="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Swords class="w-3.5 h-3.5" />
          Cari Poin dengan Kerjakan Soal
        </RouterLink>
      </div>
    </section>

    <!-- ==================== TAB SWITCHER ==================== -->
    <div class="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 w-fit">
      <button
        type="button"
        @click="activeTab = 'avatars'"
        class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-all"
        :class="
          activeTab === 'avatars'
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-300'
        "
      >
        <Sparkles class="w-4 h-4 text-indigo-500" />
        Karakter Avatar ({{ game.ownedHeroIds.length }}/{{ HERO_AVATARS.length }})
      </button>

      <button
        type="button"
        @click="activeTab = 'frames'"
        class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-all"
        :class="
          activeTab === 'frames'
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
            : 'text-slate-600 dark:text-slate-300'
        "
      >
        <Frame class="w-4 h-4 text-amber-500" />
        Bingkai Spesial ({{ game.ownedFrameIds.length }}/{{ AVATAR_FRAMES.length }})
      </button>
    </div>

    <!-- ==================== TAB 1: AVATAR CATALOG ==================== -->
    <section v-if="activeTab === 'avatars'" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
      <article
        v-for="item in HERO_AVATARS"
        :key="item.id"
        class="flex flex-col justify-between p-4 rounded-3xl bg-white dark:bg-slate-900 border transition-all"
        :class="
          game.selectedHeroId === item.id
            ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
            : item.rarity === 'legendary'
              ? 'border-amber-300/80 dark:border-amber-500/40 hover:shadow-md'
              : item.rarity === 'epic'
                ? 'border-violet-200 dark:border-violet-500/30 hover:shadow-md'
                : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-300'
        "
      >
        <div class="space-y-3 text-center">
          <!-- Rarity + Price Top Row -->
          <div class="flex items-center justify-between gap-1">
            <span
              class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wide"
              :class="RARITY_META[item.rarity]?.badgeClass"
            >
              {{ RARITY_META[item.rarity]?.label }}
            </span>

            <span
              v-if="game.isHeroOwned(item.id)"
              class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-0.5"
            >
              <Check class="w-3.5 h-3.5" /> Milikmu
            </span>
            <span
              v-else
              class="text-xs font-extrabold text-amber-600 dark:text-amber-300 inline-flex items-center gap-1"
            >
              🪙 {{ item.price }}
            </span>
          </div>

          <!-- Avatar Preview -->
          <div class="py-1 flex justify-center">
            <HeroAvatarBadge
              :hero-id="item.id"
              :frame-id="item.rarity === 'legendary' ? 'royal' : game.selectedFrameId"
              size="md"
              :show-ornament="item.rarity === 'legendary' || game.selectedFrameId !== 'none'"
            />
          </div>

          <div>
            <h2 class="font-display font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
              {{ item.name }}
            </h2>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Jurus: {{ item.skillName }}
            </p>
          </div>
        </div>

        <!-- Card Footer Action -->
        <div class="pt-3.5 mt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <!-- Owned -->
          <button
            v-if="game.isHeroOwned(item.id)"
            type="button"
            :disabled="game.selectedHeroId === item.id"
            @click="selectOrPreviewHero(item)"
            class="w-full py-2 rounded-xl text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5"
            :class="
              game.selectedHeroId === item.id
                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            "
          >
            <Check v-if="game.selectedHeroId === item.id" class="w-3.5 h-3.5" />
            {{ game.selectedHeroId === item.id ? 'Sedang Dipakai' : 'Pakai Avatar' }}
          </button>

          <!-- Locked & Affordable -->
          <template v-else-if="game.points >= item.price">
            <button
              type="button"
              @click="askBuy('hero', item)"
              class="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-extrabold text-xs shadow-2xs transition-colors"
            >
              Beli (🪙 {{ item.price }})
            </button>
          </template>

          <!-- Locked & Need More Points -->
          <template v-else>
            <div class="space-y-1">
              <div class="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  class="h-full rounded-full bg-amber-400"
                  :style="{ width: `${progressPercent(item.price)}%` }"
                />
              </div>
              <div class="flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span class="inline-flex items-center gap-0.5">
                  <Lock class="w-3 h-3" /> Kurang {{ item.price - game.points }}
                </span>
                <button
                  type="button"
                  @click="selectOrPreviewHero(item)"
                  class="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                >
                  <Eye class="w-3 h-3" /> Coba
                </button>
              </div>
            </div>
          </template>
        </div>
      </article>
    </section>

    <!-- ==================== TAB 2: SPECIAL FRAMES CATALOG ==================== -->
    <section v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
      <article
        v-for="item in AVATAR_FRAMES"
        :key="item.id"
        class="flex flex-col justify-between p-4 rounded-3xl bg-white dark:bg-slate-900 border transition-all"
        :class="
          game.selectedFrameId === item.id
            ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
            : item.rarity === 'legendary'
              ? 'border-amber-300/80 dark:border-amber-500/40 hover:shadow-md'
              : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-300'
        "
      >
        <div class="space-y-3 text-center">
          <div class="flex items-center justify-between gap-1">
            <span
              class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wide"
              :class="RARITY_META[item.rarity]?.badgeClass"
            >
              {{ RARITY_META[item.rarity]?.label }}
            </span>

            <span
              v-if="game.isFrameOwned(item.id)"
              class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-0.5"
            >
              <Check class="w-3.5 h-3.5" /> Milikmu
            </span>
            <span
              v-else
              class="text-xs font-extrabold text-amber-600 dark:text-amber-300 inline-flex items-center gap-1"
            >
              🪙 {{ item.price }}
            </span>
          </div>

          <!-- Frame Live Preview with student's current hero -->
          <div class="pt-3 pb-1 flex justify-center">
            <HeroAvatarBadge :hero-id="shownHeroId" :frame-id="item.id" size="md" />
          </div>

          <div>
            <h2 class="font-display font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
              {{ item.name }}
            </h2>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
              {{ item.description }}
            </p>
          </div>
        </div>

        <div class="pt-3.5 mt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <button
            v-if="game.isFrameOwned(item.id)"
            type="button"
            :disabled="game.selectedFrameId === item.id"
            @click="selectOrPreviewFrame(item)"
            class="w-full py-2 rounded-xl text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5"
            :class="
              game.selectedFrameId === item.id
                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            "
          >
            <Check v-if="game.selectedFrameId === item.id" class="w-3.5 h-3.5" />
            {{ game.selectedFrameId === item.id ? 'Sedang Dipakai' : 'Pakai Bingkai' }}
          </button>

          <template v-else-if="game.points >= item.price">
            <button
              type="button"
              @click="askBuy('frame', item)"
              class="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-extrabold text-xs shadow-2xs transition-colors"
            >
              Beli (🪙 {{ item.price }})
            </button>
          </template>

          <template v-else>
            <div class="space-y-1">
              <div class="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  class="h-full rounded-full bg-amber-400"
                  :style="{ width: `${progressPercent(item.price)}%` }"
                />
              </div>
              <div class="flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span class="inline-flex items-center gap-0.5">
                  <Lock class="w-3 h-3" /> Kurang {{ item.price - game.points }}
                </span>
                <button
                  type="button"
                  @click="selectOrPreviewFrame(item)"
                  class="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                >
                  <Eye class="w-3 h-3" /> Coba
                </button>
              </div>
            </div>
          </template>
        </div>
      </article>
    </section>

    <!-- Purchase Confirmation Modal -->
    <div
      v-if="confirmItem"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
      @click.self="confirmItem = null"
    >
      <div
        class="animate-pop-in w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4 shadow-2xl"
      >
        <div class="pt-3 flex justify-center">
          <HeroAvatarBadge
            :hero-id="confirmItem.kind === 'hero' ? confirmItem.item.id : game.selectedHeroId"
            :frame-id="confirmItem.kind === 'frame' ? confirmItem.item.id : game.selectedFrameId"
            size="lg"
          />
        </div>
        <div class="space-y-1">
          <h3 class="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            Beli {{ confirmItem.item.name }}?
          </h3>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            Harga <strong class="text-amber-600 dark:text-amber-300">🪙 {{ confirmItem.item.price }} Poin</strong>.
            Sisa poinmu nanti: <strong>{{ game.points - confirmItem.item.price }} Poin</strong>.
          </p>
        </div>
        <div class="flex gap-2.5 pt-1">
          <button
            type="button"
            @click="confirmItem = null"
            class="flex-1 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-600 dark:text-slate-300"
          >
            Batal
          </button>
          <button
            type="button"
            @click="confirmPurchase"
            class="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-extrabold text-sm shadow-xs"
          >
            Ya, Beli!
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
