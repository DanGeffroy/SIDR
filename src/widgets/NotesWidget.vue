<script setup>
import { computed, ref } from 'vue'
import { Type, Eye, Edit3 } from 'lucide-vue-next'
import WidgetCard from '../components/WidgetCard.vue'
import { useLocalStorage } from '../composables/useLocalStorage.js'
import { useDebounceFn } from '@vueuse/core'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.setOptions({
  breaks: true,
  gfm: true,
})

const state = useLocalStorage('notes', {
  title: 'Notes',
  content: '',
  monospace: false,
})

const localContent = ref(state.value.content)
const localTitle = ref(state.value.title)
const previewMode = ref(false)

const charCount = computed(() => localContent.value.length)

const renderedMarkdown = computed(() => {
  return DOMPurify.sanitize(marked.parse(localContent.value || ''))
})

const debouncedSave = useDebounceFn(() => {
  state.value.content = localContent.value
}, 500)

const onInput = () => {
  debouncedSave()
}

const onTitleChange = () => {
  state.value.title = localTitle.value
}

const toggleFont = () => {
  state.value.monospace = !state.value.monospace
}

const togglePreview = () => {
  previewMode.value = !previewMode.value
}

const menuItems = [
  { label: 'Clear', action: 'clear' },
  { label: 'Toggle Font', action: 'font' },
]

const handleMenu = (action) => {
  if (action === 'clear') {
    localContent.value = ''
    state.value.content = ''
  }
  if (action === 'font') toggleFont()
}
</script>

<template>
  <WidgetCard title="" :menuItems="menuItems" @menu-action="handleMenu">
    <div class="flex flex-col h-full">
      <!-- Title bar -->
      <div class="flex items-center justify-between mb-2">
        <input
          v-model="localTitle"
          @change="onTitleChange"
          class="text-sm font-bold text-text-primary tracking-tight bg-transparent border-none outline-none w-full"
          placeholder="Title"
        />
        <div class="flex items-center gap-1">
          <button
            @click="togglePreview"
            class="text-text-muted hover:text-text-primary transition-colors p-1"
            :class="{ 'text-accent-mint': previewMode }"
            :title="previewMode ? 'Edit' : 'Preview'"
          >
            <component :is="previewMode ? Edit3 : Eye" :size="12" />
          </button>
          <button
            @click="toggleFont"
            class="text-text-muted hover:text-text-primary transition-colors p-1"
            :class="{ 'text-accent-mint': state.monospace }"
            title="Toggle monospace"
          >
            <Type :size="12" />
          </button>
        </div>
      </div>

      <!-- Textarea (edit mode) -->
      <textarea
        v-if="!previewMode"
        v-model="localContent"
        @input="onInput"
        class="flex-1 w-full bg-transparent border-none outline-none resize-none text-sm text-text-primary placeholder-text-muted min-h-[120px]"
        :class="state.monospace ? 'font-mono' : 'font-sans'"
        placeholder="Start typing... (supports **markdown**)"
      />

      <!-- Markdown preview -->
      <div
        v-else
        class="flex-1 overflow-y-auto min-h-[120px] markdown-body text-sm text-text-primary"
        v-html="renderedMarkdown"
      />

      <!-- Footer -->
      <div class="flex items-center justify-between mt-1">
        <span v-if="!previewMode" class="text-[11px] text-text-muted opacity-60">md supported</span>
        <span v-else class="text-[11px] text-accent-mint opacity-60">preview</span>
        <span class="text-[11px] text-text-muted">{{ charCount }} chars</span>
      </div>
    </div>
  </WidgetCard>
</template>
