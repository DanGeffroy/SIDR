<script setup>
import { ref } from 'vue'
import { X, Download, Upload } from 'lucide-vue-next'
import ToggleSwitch from './ToggleSwitch.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  enabledWidgets: { type: Array, default: () => [] },
})

const emit = defineEmits(['close', 'toggle-widget', 'export', 'import', 'copy-link'])

const widgets = [
  { id: 'timer', label: 'Sit/Stand Timer' },
  { id: 'notes', label: 'Notes' },
  { id: 'todo', label: 'To-Do List' },
  { id: 'kanban', label: 'Mini Kanban' },
  { id: 'reminder', label: 'Reminders' },
  { id: 'hydration', label: 'Hydration Tracker' },
  { id: 'coffee', label: 'Coffee Counter' },
]

const fileInput = ref(null)

const isEnabled = (id) => props.enabledWidgets.includes(id)

const handleToggle = (id) => {
  emit('toggle-widget', id)
}

const handleImportClick = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      emit('import', data)
    } catch {
      alert('Invalid JSON file')
    }
  }
  reader.readAsText(file)
  event.target.value = ''
}
</script>

<template>
  <Transition name="slide">
    <div
      v-if="open"
      class="fixed inset-y-0 right-0 z-[100] w-80 bg-white backdrop-blur-xl shadow-2xl flex flex-col rounded-l-3xl"
    >
      <!-- Header -->
      <div class="flex items-center justify-between p-5 border-b border-border">
        <span class="text-sm font-bold text-text-primary tracking-tight">
          Settings
        </span>
        <button @click="$emit('close')" class="text-text-muted hover:text-text-primary transition-colors">
          <X :size="16" />
        </button>
      </div>

      <!-- Widget toggles -->
      <div class="flex-1 overflow-y-auto p-5 space-y-3">
        <h3 class="text-xs font-semibold text-text-muted mb-2">Widgets</h3>
        <div
          v-for="widget in widgets"
          :key="widget.id"
          class="flex items-center justify-between py-2"
        >
          <span class="text-sm text-text-primary">{{ widget.label }}</span>
          <ToggleSwitch :modelValue="isEnabled(widget.id)" @update:modelValue="handleToggle(widget.id)" />
        </div>
      </div>

      <!-- Actions -->
      <div class="p-5 border-t border-border space-y-2.5">
        <button
          @click="$emit('export')"
          class="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs bg-[#ECECEC] rounded-2xl text-text-primary hover:bg-[#e0e0e0] transition-colors font-medium"
        >
          <Download :size="14" /> Export JSON
        </button>
        <button
          @click="handleImportClick"
          class="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs bg-[#ECECEC] rounded-2xl text-text-primary hover:bg-[#e0e0e0] transition-colors font-medium"
        >
          <Upload :size="14" /> Import JSON
        </button>
        <input
          ref="fileInput"
          type="file"
          accept=".json"
          class="hidden"
          @change="handleFileSelect"
        />
        <button
          @click="$emit('copy-link')"
          class="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs bg-[#ECECEC] rounded-2xl text-text-primary hover:bg-[#e0e0e0] transition-colors font-medium"
        >
          Copy share link
        </button>
      </div>
    </div>
  </Transition>
</template>
