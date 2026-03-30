<script setup>
import { computed } from 'vue'
import { Plus, Minus, Coffee } from 'lucide-vue-next'
import WidgetCard from '../components/WidgetCard.vue'
import { useLocalStorage } from '../composables/useLocalStorage.js'

const state = useLocalStorage('coffee', {
  limit: 4,
  current: 0,
  lastResetDate: new Date().toISOString().split('T')[0],
})

// Midnight reset
const today = new Date().toISOString().split('T')[0]
if (state.value.lastResetDate !== today) {
  state.value.current = 0
  state.value.lastResetDate = today
}

const atLimit = computed(() => state.value.current >= state.value.limit)
const showIcons = computed(() => state.value.limit <= 6)

const cups = computed(() => {
  const arr = []
  for (let i = 0; i < state.value.limit; i++) {
    arr.push(i < state.value.current)
  }
  return arr
})

const increment = () => {
  state.value.current++
}

const decrement = () => {
  state.value.current = Math.max(0, state.value.current - 1)
}

const updateLimit = (e) => {
  const val = parseInt(e.target.value) || 1
  state.value.limit = Math.max(1, Math.min(12, val))
}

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
  <WidgetCard title="Coffee" :menuItems="menuItems" @menu-action="handleMenu">
    <div class="h-full flex items-center justify-center">
    <div class="flex flex-col items-center gap-2" :class="{ 'glow-warning': atLimit }">
      <!-- Cup icons (when limit <= 6) -->
      <div v-if="showIcons" class="flex items-center gap-1.5 flex-wrap justify-center">
        <Coffee
          v-for="(filled, i) in cups"
          :key="i"
          :size="20"
          :class="[
            'transition-colors duration-200',
            filled
              ? atLimit
                ? 'text-accent-lavender'
                : 'text-accent-mint'
              : 'text-border'
          ]"
          :fill="filled ? 'currentColor' : 'none'"
        />
      </div>

      <!-- Counter + Buttons inline -->
      <div class="flex items-center gap-2">
        <button
          @click="decrement"
          class="p-1.5 rounded-full bg-black/5 hover:bg-accent-mint/15 text-text-primary hover:text-accent-mint transition-colors"
        >
          <Minus :size="14" />
        </button>
        <div class="text-center">
          <span class="text-2xl font-extrabold tabular-nums" :class="atLimit ? 'text-accent-lavender' : 'text-accent-mint'">
            {{ state.current }}
          </span>
          <span class="text-text-muted text-sm font-medium"> / </span>
          <input
            type="number"
            :value="state.limit"
            @change="updateLimit"
            min="1"
            max="12"
            class="w-7 bg-transparent border-none text-center text-sm text-text-muted outline-none hover:text-text-primary tabular-nums font-bold"
          />
        </div>
        <button
          @click="increment"
          class="p-1.5 rounded-full bg-black/5 hover:bg-accent-mint/15 text-text-primary hover:text-accent-mint transition-colors"
        >
          <Plus :size="14" />
        </button>
      </div>
    </div>
    </div>
  </WidgetCard>
</template>
