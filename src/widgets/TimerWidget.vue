<script setup>
import { ref, computed, onUnmounted, watch } from 'vue'
import { Play, Pause, RotateCcw } from 'lucide-vue-next'
import WidgetCard from '../components/WidgetCard.vue'
import { useLocalStorage } from '../composables/useLocalStorage.js'
import { useNotification } from '../composables/useNotification.js'
import { useAudioBeep } from '../composables/useAudioBeep.js'

const state = useLocalStorage('timer', {
  sitDuration: 15,
  standDuration: 45,
  currentMode: 'standing',
  remainingSeconds: 45 * 60,
  isRunning: false,
  delayMinutes: 15,
})

const { requestPermission, notify } = useNotification()
const { beep, resumeContext } = useAudioBeep()

// Ensure delayMinutes exists for users with older stored state
if (state.value.delayMinutes == null) {
  state.value.delayMinutes = 15
}

const showDialog = ref(false)
const pendingMode = ref(null)
let intervalId = null

const totalSeconds = computed(() => {
  return state.value.currentMode === 'sitting'
    ? state.value.sitDuration * 60
    : state.value.standDuration * 60
})

const progress = computed(() => {
  if (totalSeconds.value === 0) return 0
  return 1 - state.value.remainingSeconds / totalSeconds.value
})

const displayTime = computed(() => {
  const m = Math.floor(state.value.remainingSeconds / 60)
  const s = state.value.remainingSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const modeLabel = computed(() => {
  return state.value.currentMode === 'sitting' ? 'SITTING' : 'STANDING'
})

// SVG arc calculations
const radius = 70
const circumference = 2 * Math.PI * radius

const arcOffset = computed(() => {
  return circumference * (1 - progress.value)
})

const promptSwitch = () => {
  const newMode = state.value.currentMode === 'sitting' ? 'standing' : 'sitting'
  pendingMode.value = newMode
  pauseTimer()
  showDialog.value = true

  beep(880, 300)
  notify(`Time to ${newMode === 'sitting' ? 'sit' : 'stand'}!`, {
    body: `Confirm you've changed position or delay.`,
  })
}

const confirmSwitch = () => {
  state.value.currentMode = pendingMode.value
  state.value.remainingSeconds = pendingMode.value === 'sitting'
    ? state.value.sitDuration * 60
    : state.value.standDuration * 60
  showDialog.value = false
  pendingMode.value = null
  startTimer()
}

const delaySwitch = () => {
  state.value.remainingSeconds = state.value.delayMinutes * 60
  showDialog.value = false
  pendingMode.value = null
  startTimer()
}

const tick = () => {
  if (state.value.remainingSeconds > 0) {
    state.value.remainingSeconds--
  } else {
    promptSwitch()
  }
}

const startTimer = () => {
  resumeContext()
  requestPermission()
  state.value.isRunning = true
  intervalId = setInterval(tick, 1000)
}

const pauseTimer = () => {
  state.value.isRunning = false
  clearInterval(intervalId)
  intervalId = null
}

const resetTimer = () => {
  pauseTimer()
  state.value.remainingSeconds = state.value.currentMode === 'sitting'
    ? state.value.sitDuration * 60
    : state.value.standDuration * 60
}

const toggleRunning = () => {
  if (state.value.isRunning) {
    pauseTimer()
  } else {
    startTimer()
  }
}

// Resume timer if it was running on page load
if (state.value.isRunning) {
  intervalId = setInterval(tick, 1000)
}

const updateSitDuration = (e) => {
  const val = parseInt(e.target.value) || 1
  state.value.sitDuration = Math.max(1, Math.min(120, val))
  if (state.value.currentMode === 'sitting' && !state.value.isRunning) {
    state.value.remainingSeconds = state.value.sitDuration * 60
  }
}

const updateStandDuration = (e) => {
  const val = parseInt(e.target.value) || 1
  state.value.standDuration = Math.max(1, Math.min(120, val))
  if (state.value.currentMode === 'standing' && !state.value.isRunning) {
    state.value.remainingSeconds = state.value.standDuration * 60
  }
}

const menuItems = computed(() => [
  {
    label: state.value.currentMode === 'sitting' ? 'Switch to Standing' : 'Switch to Sitting',
    action: 'switch',
  },
  { label: 'Reset', action: 'reset' },
])

const handleMenu = (action) => {
  if (action === 'reset') resetTimer()
  if (action === 'switch') {
    const newMode = state.value.currentMode === 'sitting' ? 'standing' : 'sitting'
    state.value.currentMode = newMode
    state.value.remainingSeconds = newMode === 'sitting'
      ? state.value.sitDuration * 60
      : state.value.standDuration * 60
  }
}

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<template>
  <WidgetCard title="Sit / Stand Timer" :menuItems="menuItems" @menu-action="handleMenu" variant="charcoal">
    <div class="flex flex-col items-center gap-4 py-2">
      <!-- Circular gauge -->
      <div class="relative w-[170px] h-[170px]">
        <svg viewBox="0 0 160 160" class="w-full h-full -rotate-90">
          <!-- Track -->
          <circle
            cx="80" cy="80" :r="radius"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            stroke-width="7"
          />
          <!-- Progress -->
          <circle
            cx="80" cy="80" :r="radius"
            fill="none"
            stroke="#7EE88C"
            stroke-width="7"
            stroke-linecap="round"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="arcOffset"
            class="transition-all duration-500"
          />
        </svg>
        <!-- Center text -->
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <span class="text-[10px] uppercase tracking-[0.15em] text-[#C4B2F8] font-semibold">
            {{ modeLabel }}
          </span>
          <span class="text-3xl font-extrabold text-white tabular-nums mt-1">
            {{ displayTime }}
          </span>
        </div>
      </div>

      <!-- Controls -->
      <div class="flex items-center gap-4">
        <button
          @click="toggleRunning"
          class="p-2.5 rounded-full bg-white/10 hover:bg-[#7EE88C]/20 text-white hover:text-[#7EE88C] transition-all"
        >
          <component :is="state.isRunning ? Pause : Play" :size="18" />
        </button>
        <button
          @click="resetTimer"
          class="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-all"
        >
          <RotateCcw :size="18" />
        </button>
      </div>

      <!-- Duration settings -->
      <div class="flex items-center gap-5 text-xs text-white/40">
        <label class="flex items-center gap-1.5">
          Sit
          <input
            type="number"
            :value="state.sitDuration"
            @change="updateSitDuration"
            min="1" max="120"
            class="w-12 [color-scheme:dark] bg-white/10 border border-white/10 rounded-lg px-1.5 py-1 text-white text-center focus:outline-none focus:border-[#7EE88C]/50"
          />
          min
        </label>
        <label class="flex items-center gap-1.5">
          Stand
          <input
            type="number"
            :value="state.standDuration"
            @change="updateStandDuration"
            min="1" max="120"
            class="w-12 [color-scheme:dark] bg-white/10 border border-white/10 rounded-lg px-1.5 py-1 text-white text-center focus:outline-none focus:border-[#7EE88C]/50"
          />
          min
        </label>
      </div>
    </div>

    <!-- Switch confirmation dialog -->
    <div v-if="showDialog" class="absolute inset-0 bg-black/70 rounded-card flex items-center justify-center z-20 p-6">
      <div class="flex flex-col items-center gap-4 text-center">
        <span class="text-lg font-bold text-white">
          Time to {{ pendingMode === 'sitting' ? 'sit' : 'stand' }}!
        </span>
        <span class="text-xs text-white/50">
          Confirm you've changed position or delay.
        </span>
        <div class="flex flex-col gap-2.5 w-full">
          <button
            @click="confirmSwitch"
            class="px-5 py-2.5 rounded-2xl bg-[#7EE88C] text-[#1A1A1A] text-sm font-bold hover:bg-[#6dd67a] transition-colors"
          >
            I've changed position
          </button>
          <button
            @click="delaySwitch"
            class="px-5 py-2.5 rounded-2xl bg-white/10 text-white/80 text-sm font-medium hover:bg-white/20 transition-colors"
          >
            Delay {{ state.delayMinutes }} min
          </button>
        </div>
      </div>
    </div>
  </WidgetCard>
</template>
