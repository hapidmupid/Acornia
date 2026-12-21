<script setup>
defineProps({
  variant: { type: String, default: 'slime' }, // slime | leafy | dragon | robot | wizard
  state: { type: String, default: 'idle' }, // idle | hurt | attack | defeated
  size: { type: String, default: 'md' } // sm | md | lg
})
</script>

<template>
  <div
    class="inline-flex items-center justify-center select-none transition-transform duration-200"
    :class="[
      size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-28 h-28 sm:w-32 sm:h-32' : 'w-20 h-20 sm:w-24 sm:h-24',
      {
        'animate-monster-idle': state === 'idle',
        'animate-hit-shake': state === 'hurt',
        'animate-lunge-left': state === 'attack',
        'opacity-80 rotate-6 translate-y-2': state === 'defeated'
      }
    ]"
  >
    <!-- 1. SLIME ANGKA (Matematika) -->
    <svg v-if="variant === 'slime'" viewBox="0 0 120 120" class="w-full h-full drop-shadow-md">
      <ellipse cx="60" cy="106" rx="38" ry="8" fill="rgba(15,23,42,0.16)" />
      <path
        d="M20 82 C20 44, 38 22, 60 22 C82 22, 100 44, 100 82 C100 98, 86 104, 60 104 C34 104, 20 98, 20 82 Z"
        fill="#6366f1"
      />
      <ellipse cx="42" cy="44" rx="10" ry="6" transform="rotate(-24 42 44)" fill="#a5b4fc" opacity="0.7" />
      <!-- Crown/Math symbol -->
      <text x="60" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#e0e7ff">+ − ×</text>
      <!-- Eyes -->
      <template v-if="state === 'hurt'">
        <path d="M38 58 L48 64 L38 70" stroke="#1e1b4b" stroke-width="4" fill="none" stroke-linecap="round" />
        <path d="M82 58 L72 64 L82 70" stroke="#1e1b4b" stroke-width="4" fill="none" stroke-linecap="round" />
        <ellipse cx="60" cy="80" rx="7" ry="5" fill="#1e1b4b" />
      </template>
      <template v-else-if="state === 'defeated'">
        <path d="M38 58 L48 68 M48 58 L38 68" stroke="#1e1b4b" stroke-width="3.5" stroke-linecap="round" />
        <path d="M72 58 L82 68 M82 58 L72 68" stroke="#1e1b4b" stroke-width="3.5" stroke-linecap="round" />
        <path d="M52 82 Q60 76 68 82" stroke="#1e1b4b" stroke-width="3.5" fill="none" stroke-linecap="round" />
        <text x="26" y="30" font-size="16">⭐</text>
        <text x="82" y="28" font-size="14">💫</text>
      </template>
      <template v-else>
        <circle cx="44" cy="63" r="7" fill="#ffffff" />
        <circle cx="76" cy="63" r="7" fill="#ffffff" />
        <circle cx="45" cy="63" r="3.8" fill="#1e1b4b" />
        <circle cx="75" cy="63" r="3.8" fill="#1e1b4b" />
        <circle cx="34" cy="74" r="5" fill="#f472b6" opacity="0.55" />
        <circle cx="86" cy="74" r="5" fill="#f472b6" opacity="0.55" />
        <path
          :d="state === 'attack' ? 'M48 78 Q60 90 72 78' : 'M50 77 Q60 85 70 77'"
          stroke="#1e1b4b"
          stroke-width="3.5"
          fill="none"
          stroke-linecap="round"
        />
      </template>
    </svg>

    <!-- 2. KAKTUS ENERGI (IPAS) -->
    <svg v-else-if="variant === 'leafy'" viewBox="0 0 120 120" class="w-full h-full drop-shadow-md">
      <ellipse cx="60" cy="106" rx="34" ry="7" fill="rgba(15,23,42,0.16)" />
      <!-- Cute flower sprout -->
      <path d="M60 28 C52 12, 38 14, 46 28" fill="#34d399" />
      <path d="M60 28 C68 12, 82 14, 74 28" fill="#34d399" />
      <circle cx="60" cy="22" r="6" fill="#fbbf24" />
      <!-- Arms -->
      <path d="M32 62 C18 62, 18 44, 28 44 C34 44, 34 54, 38 56" fill="#10b981" />
      <path d="M88 62 C102 62, 102 44, 92 44 C86 44, 86 54, 82 56" fill="#10b981" />
      <!-- Body -->
      <rect x="32" y="28" width="56" height="74" rx="28" fill="#10b981" />
      <rect x="44" y="34" width="10" height="58" rx="5" fill="#34d399" opacity="0.45" />
      <!-- Face -->
      <template v-if="state === 'hurt'">
        <path d="M42 54 L52 60 L42 66" stroke="#064e3b" stroke-width="4" fill="none" stroke-linecap="round" />
        <path d="M78 54 L68 60 L78 66" stroke="#064e3b" stroke-width="4" fill="none" stroke-linecap="round" />
        <circle cx="60" cy="76" r="5" fill="#064e3b" />
      </template>
      <template v-else-if="state === 'defeated'">
        <path d="M42 55 L52 65 M52 55 L42 65" stroke="#064e3b" stroke-width="3.5" stroke-linecap="round" />
        <path d="M68 55 L78 65 M78 55 L68 65" stroke="#064e3b" stroke-width="3.5" stroke-linecap="round" />
        <path d="M52 78 Q60 72 68 78" stroke="#064e3b" stroke-width="3.5" fill="none" stroke-linecap="round" />
        <text x="82" y="26" font-size="15">⭐</text>
      </template>
      <template v-else>
        <circle cx="47" cy="59" r="6.5" fill="#ffffff" />
        <circle cx="73" cy="59" r="6.5" fill="#ffffff" />
        <circle cx="48" cy="59" r="3.5" fill="#064e3b" />
        <circle cx="72" cy="59" r="3.5" fill="#064e3b" />
        <circle cx="38" cy="69" r="4.5" fill="#fda4af" opacity="0.65" />
        <circle cx="82" cy="69" r="4.5" fill="#fda4af" opacity="0.65" />
        <path d="M51 73 Q60 81 69 73" stroke="#064e3b" stroke-width="3.5" fill="none" stroke-linecap="round" />
      </template>
    </svg>

    <!-- 3. NAGA AKSARA (Bahasa Indonesia) -->
    <svg v-else-if="variant === 'dragon'" viewBox="0 0 120 120" class="w-full h-full drop-shadow-md">
      <ellipse cx="60" cy="106" rx="36" ry="7" fill="rgba(15,23,42,0.16)" />
      <!-- Cute wings -->
      <path d="M28 66 L10 48 L22 78 Z" fill="#fb7185" />
      <path d="M92 66 L110 48 L98 78 Z" fill="#fb7185" />
      <!-- Horns -->
      <path d="M40 34 L32 16 L50 28 Z" fill="#fbbf24" />
      <path d="M80 34 L88 16 L70 28 Z" fill="#fbbf24" />
      <!-- Body -->
      <circle cx="60" cy="64" r="36" fill="#f43f5e" />
      <ellipse cx="60" cy="82" rx="22" ry="15" fill="#ffe4e6" />
      <!-- Face -->
      <template v-if="state === 'hurt'">
        <path d="M39 50 L49 56 L39 62" stroke="#4c0519" stroke-width="4" fill="none" stroke-linecap="round" />
        <path d="M81 50 L71 56 L81 62" stroke="#4c0519" stroke-width="4" fill="none" stroke-linecap="round" />
        <ellipse cx="60" cy="70" rx="6" ry="4.5" fill="#4c0519" />
      </template>
      <template v-else-if="state === 'defeated'">
        <path d="M40 50 L50 60 M50 50 L40 60" stroke="#4c0519" stroke-width="3.5" stroke-linecap="round" />
        <path d="M70 50 L80 60 M80 50 L70 60" stroke="#4c0519" stroke-width="3.5" stroke-linecap="round" />
        <path d="M52 72 Q60 66 68 72" stroke="#4c0519" stroke-width="3.5" fill="none" stroke-linecap="round" />
        <text x="20" y="28" font-size="15">💫</text>
      </template>
      <template v-else>
        <circle cx="46" cy="56" r="7" fill="#ffffff" />
        <circle cx="74" cy="56" r="7" fill="#ffffff" />
        <circle cx="47" cy="56" r="3.8" fill="#4c0519" />
        <circle cx="73" cy="56" r="3.8" fill="#4c0519" />
        <path d="M50 69 Q60 77 70 69" stroke="#4c0519" stroke-width="3.5" fill="none" stroke-linecap="round" />
      </template>
    </svg>

    <!-- 4. ROBOT BINTANG (PPKn) -->
    <svg v-else-if="variant === 'robot'" viewBox="0 0 120 120" class="w-full h-full drop-shadow-md">
      <ellipse cx="60" cy="106" rx="34" ry="7" fill="rgba(15,23,42,0.16)" />
      <!-- Antenna -->
      <line x1="60" y1="16" x2="60" y2="30" stroke="#d97706" stroke-width="4" stroke-linecap="round" />
      <circle cx="60" cy="14" r="6" fill="#ef4444" />
      <!-- Head/Body -->
      <rect x="24" y="30" width="72" height="66" rx="18" fill="#f59e0b" />
      <rect x="33" y="42" width="54" height="32" rx="10" fill="#1e293b" />
      <!-- Ears -->
      <rect x="16" y="52" width="8" height="20" rx="4" fill="#d97706" />
      <rect x="96" y="52" width="8" height="20" rx="4" fill="#d97706" />
      <!-- Digital Eyes -->
      <template v-if="state === 'hurt'">
        <text x="60" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#fb7185">&gt; &lt;</text>
      </template>
      <template v-else-if="state === 'defeated'">
        <text x="60" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#94a3b8">X  X</text>
      </template>
      <template v-else>
        <circle cx="48" cy="58" r="5.5" fill="#38bdf8" />
        <circle cx="72" cy="58" r="5.5" fill="#38bdf8" />
      </template>
      <!-- Chest Star -->
      <text x="60" y="90" text-anchor="middle" font-size="14">⭐</text>
    </svg>

    <!-- 5. HANTU KAMUS (Bahasa Inggris) -->
    <svg v-else viewBox="0 0 120 120" class="w-full h-full drop-shadow-md">
      <ellipse cx="60" cy="108" rx="32" ry="6" fill="rgba(15,23,42,0.14)" />
      <!-- Wizard Hat -->
      <path d="M36 38 L60 8 L84 38 Z" fill="#4f46e5" />
      <ellipse cx="60" cy="38" rx="30" ry="6" fill="#3730a3" />
      <!-- Cute Ghost Body -->
      <path
        d="M30 58 C30 38, 90 38, 90 58 L90 94 Q80 86 70 94 Q60 102 50 94 Q40 86 30 94 Z"
        fill="#38bdf8"
      />
      <template v-if="state === 'hurt'">
        <path d="M42 56 L51 62 L42 68" stroke="#0c4a6e" stroke-width="3.8" fill="none" stroke-linecap="round" />
        <path d="M78 56 L69 62 L78 68" stroke="#0c4a6e" stroke-width="3.8" fill="none" stroke-linecap="round" />
        <circle cx="60" cy="76" r="4.5" fill="#0c4a6e" />
      </template>
      <template v-else-if="state === 'defeated'">
        <path d="M42 56 L51 65 M51 56 L42 65" stroke="#0c4a6e" stroke-width="3.5" stroke-linecap="round" />
        <path d="M69 56 L78 65 M78 56 L69 65" stroke="#0c4a6e" stroke-width="3.5" stroke-linecap="round" />
        <text x="82" y="28" font-size="14">⭐</text>
      </template>
      <template v-else>
        <circle cx="48" cy="62" r="6.5" fill="#ffffff" />
        <circle cx="72" cy="62" r="6.5" fill="#ffffff" />
        <circle cx="49" cy="62" r="3.5" fill="#0c4a6e" />
        <circle cx="71" cy="62" r="3.5" fill="#0c4a6e" />
        <path d="M52 75 Q60 82 68 75" stroke="#0c4a6e" stroke-width="3.5" fill="none" stroke-linecap="round" />
      </template>
    </svg>
  </div>
</template>
