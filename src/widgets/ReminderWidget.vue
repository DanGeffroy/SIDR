<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Trash2, Repeat, Bell, AlarmClock } from 'lucide-vue-next'
import WidgetCard from '../components/WidgetCard.vue'
import { useLocalStorage } from '../composables/useLocalStorage.js'
import { useNotification } from '../composables/useNotification.js'
import { useAudioBeep } from '../composables/useAudioBeep.js'

const state = useLocalStorage('reminder', {
  reminders: [],
})

const { requestPermission, notify } = useNotification()
const { beep, resumeContext } = useAudioBeep()

const newTime = ref('')
const newMessage = ref('')
const newRepeat = ref(false)
const flashingReminder = ref(null)
const showReminderDialog = ref(false)
const activeReminder = ref(null)

let checkInterval = null

const addReminder = () => {
  if (!newTime.value || !newMessage.value.trim()) return
  resumeContext()
  requestPermission()
  state.value.reminders.push({
    id: crypto.randomUUID(),
    time: newTime.value,
    message: newMessage.value.trim(),
    repeat: newRepeat.value ? 'daily' : null,
    triggeredToday: false,
  })
  newTime.value = ''
  newMessage.value = ''
  newRepeat.value = false
}

const deleteReminder = (id) => {
  state.value.reminders = state.value.reminders.filter((r) => r.id !== id)
}

const isPast = (timeStr) => {
  const now = new Date()
  const [h, m] = timeStr.split(':').map(Number)
  const target = new Date()
  target.setHours(h, m, 0, 0)
  return now >= target
}

const triggerReminder = (r) => {
  r.triggeredToday = true

  // Audio: double beep like sit/stand timer
  beep(880, 300)
  setTimeout(() => beep(880, 300), 400)

  // Browser notification
  notify(`⏰ Reminder: ${r.message}`, {
    body: r.repeat === 'daily' ? `Daily reminder at ${r.time}` : `Scheduled for ${r.time}`,
    requireInteraction: true,
  })

  // Show in-app dialog
  activeReminder.value = r
  showReminderDialog.value = true

  // Visual flash
  flashingReminder.value = r.id
  setTimeout(() => {
    flashingReminder.value = null
  }, 3000)
}

const dismissReminder = () => {
  showReminderDialog.value = false
  activeReminder.value = null
}

const snoozeReminder = (r) => {
  // Un-trigger so it can fire again, push time forward by 10 min
  r.triggeredToday = false
  const [h, m] = r.time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m + 10, 0, 0)
  r._snoozeUntil = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  showReminderDialog.value = false
  activeReminder.value = null
}

const checkReminders = () => {
  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const today = now.toISOString().split('T')[0]

  // Reset daily reminders at midnight
  for (const r of state.value.reminders) {
    if (r._lastResetDate !== today) {
      r.triggeredToday = false
      r._lastResetDate = today
    }
  }

  for (const r of state.value.reminders) {
    if (r.triggeredToday) continue
    // Support snooze: if snoozed, only trigger at snooze time
    const triggerTime = r._snoozeUntil || r.time
    if (triggerTime === currentTime) {
      delete r._snoozeUntil
      triggerReminder(r)
    }
  }
}

const sortedReminders = () => {
  return [...state.value.reminders].sort((a, b) => a.time.localeCompare(b.time))
}

const menuItems = [
  { label: 'Clear Triggered', action: 'clear-triggered' },
  { label: 'Reset All', action: 'reset' },
]

const handleMenu = (action) => {
  if (action === 'clear-triggered') {
    state.value.reminders = state.value.reminders.filter(
      (r) => !r.triggeredToday || r.repeat === 'daily'
    )
  }
  if (action === 'reset') {
    state.value.reminders = []
  }
}

onMounted(() => {
  requestPermission()
  resumeContext()
  checkReminders()
  checkInterval = setInterval(checkReminders, 10000) // Check every 10s
})

onUnmounted(() => {
  if (checkInterval) clearInterval(checkInterval)
})
</script>

<template>
  <WidgetCard title="Reminders" :menuItems="menuItems" @menu-action="handleMenu" variant="lavender">
    <div class="flex flex-col h-full">
      <!-- Reminder list -->
      <div class="flex-1 overflow-y-auto space-y-1.5 min-h-0 mb-3">
        <div
          v-for="r in sortedReminders()"
          :key="r.id"
          class="flex items-center gap-2 py-1.5 px-1 rounded group hover:bg-bg-card-hover transition-colors"
          :class="{
            'opacity-40 line-through': r.triggeredToday && r.repeat !== 'daily',
            'ring-1 ring-accent-lavender bg-white/40 animate-pulse': flashingReminder === r.id
          }"
        >
          <Bell v-if="flashingReminder === r.id" :size="11" class="text-accent-lavender flex-shrink-0 animate-bounce" />
          <span class="text-sm font-bold text-accent-lavender tabular-nums min-w-[45px]">
            {{ r.time }}
          </span>
          <span class="text-sm text-text-primary flex-1 truncate">{{ r.message }}</span>
          <Repeat v-if="r.repeat === 'daily'" :size="11" class="text-accent-mint flex-shrink-0" />
          <button
            @click="deleteReminder(r.id)"
            class="text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
          >
            <Trash2 :size="12" />
          </button>
        </div>
        <div v-if="!state.reminders.length" class="text-[11px] text-text-muted text-center py-4">
          No reminders yet
        </div>
      </div>

      <!-- Add form -->
      <div class="flex items-center gap-2 pt-2 border-t border-white/20">
        <input
          v-model="newTime"
          type="time"
          class="bg-white/30 border-none rounded-xl px-2 py-1.5 text-xs text-[#1A1A1A] outline-none focus:ring-1 focus:ring-white/50 w-[90px]"
        />
        <input
          v-model="newMessage"
          type="text"
          placeholder="Message..."
          @keyup.enter="addReminder"
          class="flex-1 bg-white/30 border-none rounded-xl px-2 py-1.5 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/40 outline-none focus:ring-1 focus:ring-white/50"
        />
        <button
          @click="newRepeat = !newRepeat"
          class="p-1 rounded transition-colors"
          :class="newRepeat ? 'text-accent-lavender' : 'text-text-muted'"
          title="Toggle repeat daily"
        >
          <Repeat :size="12" />
        </button>
        <button
          @click="addReminder"
          class="text-xs text-accent-lavender hover:underline"
        >
          Add
        </button>
      </div>
    </div>
    <!-- Reminder dialog -->
    <div v-if="showReminderDialog && activeReminder" class="absolute inset-0 bg-black/50 rounded-card flex items-center justify-center z-20 p-4">
      <div class="flex flex-col items-center gap-3 text-center">
        <AlarmClock :size="32" class="text-white" />
        <span class="text-base font-semibold text-white">
          {{ activeReminder.message }}
        </span>
        <span class="text-xs text-white/60">
          Scheduled for {{ activeReminder.time }}<template v-if="activeReminder.repeat === 'daily'"> (daily)</template>
        </span>
        <div class="flex flex-col gap-2 w-full">
          <button
            @click="dismissReminder"
            class="px-4 py-2.5 rounded-2xl bg-white text-[#1A1A1A] text-sm font-bold hover:bg-white/90 transition-colors"
          >
            Dismiss
          </button>
          <button
            @click="snoozeReminder(activeReminder)"
            class="px-4 py-2.5 rounded-2xl bg-white/15 text-white/80 text-sm font-medium hover:bg-white/25 transition-colors"
          >
            Snooze 10 min
          </button>
        </div>
      </div>
    </div>
  </WidgetCard>
</template>
