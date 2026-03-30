<script setup>
import { ref, computed, onMounted } from 'vue'
import { Settings } from 'lucide-vue-next'
import { useLocalStorage } from './composables/useLocalStorage.js'
import SettingsPanel from './components/SettingsPanel.vue'
import TimerWidget from './widgets/TimerWidget.vue'
import NotesWidget from './widgets/NotesWidget.vue'
import TodoWidget from './widgets/TodoWidget.vue'
import KanbanWidget from './widgets/KanbanWidget.vue'
import ReminderWidget from './widgets/ReminderWidget.vue'
import HydrationWidget from './widgets/HydrationWidget.vue'
import CoffeeWidget from './widgets/CoffeeWidget.vue'

const allWidgetIds = ['timer', 'notes', 'todo', 'kanban', 'reminder', 'hydration', 'coffee']

const settings = useLocalStorage('settings', {
  enabledWidgets: [...allWidgetIds],
})

const settingsOpen = ref(false)

const isEnabled = (id) => settings.value.enabledWidgets.includes(id)

const toggleWidget = (id) => {
  const idx = settings.value.enabledWidgets.indexOf(id)
  if (idx >= 0) {
    settings.value.enabledWidgets.splice(idx, 1)
  } else {
    settings.value.enabledWidgets.push(id)
  }
}

// --- Export / Import / Share ---
const collectFullConfig = () => {
  const widgets = {}
  for (const id of allWidgetIds) {
    try {
      const raw = localStorage.getItem(`sidr:${id}`)
      widgets[id] = raw ? JSON.parse(raw) : {}
    } catch {
      widgets[id] = {}
    }
  }
  return {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    settings: { enabledWidgets: settings.value.enabledWidgets },
    widgets,
  }
}

const handleExport = () => {
  const data = collectFullConfig()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sidr-export-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const handleImport = (data) => {
  if (!data || !data.widgets) return
  // Restore settings
  if (data.settings?.enabledWidgets) {
    settings.value.enabledWidgets = data.settings.enabledWidgets
  }
  // Restore widget states
  for (const [id, state] of Object.entries(data.widgets)) {
    localStorage.setItem(`sidr:${id}`, JSON.stringify(state))
  }
  // Reload to apply widget states
  window.location.reload()
}

const handleCopyLink = () => {
  const data = collectFullConfig()
  const encoded = btoa(JSON.stringify(data))
  const url = `${window.location.origin}${window.location.pathname}?config=${encoded}`
  navigator.clipboard.writeText(url).then(() => {
    alert('Share link copied to clipboard!')
  })
}

// Load config from URL param on mount
onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  const configParam = params.get('config')
  if (configParam) {
    try {
      const data = JSON.parse(atob(configParam))
      if (data.settings?.enabledWidgets) {
        settings.value.enabledWidgets = data.settings.enabledWidgets
      }
      if (data.widgets) {
        for (const [id, state] of Object.entries(data.widgets)) {
          localStorage.setItem(`sidr:${id}`, JSON.stringify(state))
        }
      }
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname)
      window.location.reload()
    } catch {
      // Invalid config param - ignore
    }
  }
})
</script>

<template>
  <div class="min-h-screen bg-bg-base p-5 md:p-8 relative">
    <!-- Header -->
    <div class="flex items-center justify-between max-w-[2560px] mx-auto mb-8">
      <div class="flex items-center gap-3">
        <img src="/sidr_logo.png" alt="SIDR Logo" class="w-9 h-9 rounded-2xl object-contain" />
        <h1 class="text-lg font-bold text-text-primary tracking-tight">SIDR</h1>
      </div>
      <button
        @click="settingsOpen = true"
        class="p-2.5 rounded-2xl bg-white shadow-sm hover:shadow-md text-text-muted hover:text-accent-mint transition-all"
      >
        <Settings :size="16" />
      </button>
    </div>

    <!-- Bento Grid -->
    <div class="grid grid-cols-12 gap-5 max-w-[2560px] mx-auto">
      <!-- Timer: left tall (3col, 2rows) -->
      <div v-if="isEnabled('timer')" class="col-span-12 md:col-span-3 md:row-span-2">
        <TimerWidget />
      </div>

      <!-- Coffee: top-middle (2col) -->
      <div v-if="isEnabled('coffee')" class="col-span-6 md:col-span-2">
        <CoffeeWidget />
      </div>

      <!-- Notes: right tall (7col, 2rows) -->
      <div v-if="isEnabled('notes')" class="col-span-12 md:col-span-7 md:row-span-2 order-last md:order-none">
        <NotesWidget />
      </div>

      <!-- Hydration: bottom-middle (2col) -->
      <div v-if="isEnabled('hydration')" class="col-span-6 md:col-span-2">
        <HydrationWidget />
      </div>

      <!-- Reminders: left (5col) -->
      <div v-if="isEnabled('reminder')" class="col-span-12 md:col-span-5">
        <ReminderWidget />
      </div>

      <!-- Kanban: right tall (7col, 2rows) -->
      <div v-if="isEnabled('kanban')" class="col-span-12 md:col-span-7 md:row-span-2">
        <KanbanWidget />
      </div>

      <!-- Todo: left (5col) -->
      <div v-if="isEnabled('todo')" class="col-span-12 md:col-span-5">
        <TodoWidget />
      </div>
    </div>

    <!-- Settings Panel -->
    <SettingsPanel
      :open="settingsOpen"
      :enabledWidgets="settings.enabledWidgets"
      @close="settingsOpen = false"
      @toggle-widget="toggleWidget"
      @export="handleExport"
      @import="handleImport"
      @copy-link="handleCopyLink"
    />
  </div>
</template>
