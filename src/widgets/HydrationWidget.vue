<script setup>
import { computed, watch } from 'vue'
import { Plus, Minus } from 'lucide-vue-next'
import WidgetCard from '../components/WidgetCard.vue'
import { useLocalStorage } from '../composables/useLocalStorage.js'

const state = useLocalStorage('hydration', {
  goal: 8,
  current: 0,
  lastResetDate: new Date().toISOString().split('T')[0],
})

// Midnight reset
const today = new Date().toISOString().split('T')[0]
if (state.value.lastResetDate !== today) {
  state.value.current = 0
  state.value.lastResetDate = today
}

const isComplete = computed(() => state.value.current >= state.value.goal)
const showConfetti = computed(() => state.value.current === state.value.goal)

const increment = () => {
  state.value.current = Math.min(state.value.current + 1, state.value.goal + 4)
}

const decrement = () => {
  state.value.current = Math.max(0, state.value.current - 1)
}

const updateGoal = (e) => {
  const val = parseInt(e.target.value) || 1
  state.value.goal = Math.max(1, Math.min(20, val))
}

const segments = computed(() => {
  const arr = []
  for (let i = 0; i < state.value.goal; i++) {
    arr.push(i < state.value.current)
  }
  return arr
})

const menuItems = [
  { label: 'Reset Today', action: 'reset' },
]

const handleMenu = (action) => {
  if (action === 'reset') {
    state.value.current = 0
  }
}
</script>

<template>
  <WidgetCard title="Hydration" :menuItems="menuItems" @menu-action="handleMenu" variant="mint">
    <div class="h-full flex items-center justify-center">
    <div class="flex flex-col items-center gap-1.5 relative w-full">
      <!-- Confetti overlay -->
      <div v-if="showConfetti" class="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div class="confetti-burst text-2xl">💧✨</div>
      </div>

      <!-- Progress bar -->
      <div class="w-full flex gap-0.5 h-3 rounded-full overflow-hidden">
        <div
          v-for="(filled, i) in segments"
          :key="i"
          class="flex-1 rounded-sm transition-all duration-300"
          :class="filled ? 'bg-[#1A1A1A]' : 'bg-white/50'"
        />
      </div>

      <!-- Counter + Buttons inline -->
      <div class="flex items-center gap-2">
        <button
          @click="decrement"
          class="p-1 rounded-full bg-[#1A1A1A]/10 hover:bg-[#1A1A1A]/20 text-[#1A1A1A] transition-colors"
        >
          <Minus :size="12" />
        </button>
        <div class="text-center">
          <span class="text-xl font-extrabold text-[#1A1A1A] tabular-nums">{{ state.current }}</span>
          <span class="text-[#1A1A1A]/40 text-sm font-medium"> / </span>
          <input
            type="number"
            :value="state.goal"
            @change="updateGoal"
            min="1"
            max="20"
            class="w-6 bg-transparent border-none text-center text-sm text-[#1A1A1A]/60 outline-none hover:text-[#1A1A1A] tabular-nums font-bold"
          />
        </div>
        <button
          @click="increment"
          class="p-1 rounded-full bg-[#1A1A1A]/10 hover:bg-[#1A1A1A]/20 text-[#1A1A1A] transition-colors"
        >
          <Plus :size="12" />
        </button>
      </div>
    </div>
    </div>
  </WidgetCard>
</template>
