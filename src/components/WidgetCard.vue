<script setup>
import { ref, computed } from 'vue'
import { MoreHorizontal } from 'lucide-vue-next'

const props = defineProps({
  title: { type: String, default: '' },
  menuItems: { type: Array, default: () => [] },
  variant: { type: String, default: 'default' }, // default | charcoal | mint | lavender | grey
})

const emit = defineEmits(['menu-action'])

const menuOpen = ref(false)

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const handleAction = (action) => {
  emit('menu-action', action)
  menuOpen.value = false
}

const closeMenu = () => {
  menuOpen.value = false
}

const variantClass = computed(() => {
  const map = {
    charcoal: 'card-charcoal',
    mint: 'card-mint',
    lavender: 'card-lavender',
    grey: 'card-grey',
  }
  return map[props.variant] || ''
})

const isDark = computed(() => props.variant === 'charcoal')
</script>

<template>
  <div
    class="relative rounded-card glass-card p-5 flex flex-col overflow-hidden h-full"
    :class="variantClass"
  >
    <!-- Header -->
    <div class="flex items-center justify-between mb-3" v-if="title">
      <span class="text-sm font-bold text-text-primary tracking-tight"
        :class="{ 'text-white': variant === 'charcoal' }"
      >
        {{ title }}
      </span>
      <div class="relative">
        <button
          @click="toggleMenu"
          class="text-text-muted hover:text-text-primary transition-colors p-1 rounded-lg"
        >
          <MoreHorizontal :size="16" />
        </button>
        <div
          v-if="menuOpen"
          class="absolute right-0 top-7 z-50 rounded-2xl shadow-lg py-1.5 min-w-[130px]"
          :class="isDark ? 'bg-[#2a2a2a] border border-white/10' : 'bg-white border border-border'"
          @mouseleave="closeMenu"
        >
          <button
            v-for="item in menuItems"
            :key="item.action"
            @click="handleAction(item.action)"
            class="w-full text-left px-3.5 py-2 text-xs transition-colors"
            :class="isDark ? 'text-white/80 hover:bg-white/10' : 'text-text-primary hover:bg-bg-card-hover'"
          >
            {{ item.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Content slot -->
    <div class="flex-1 min-h-0">
      <slot />
    </div>
  </div>
</template>
