<script setup>
import { computed, ref } from 'vue'
import { Trash2, GripVertical } from 'lucide-vue-next'
import { VueDraggable } from 'vue-draggable-plus'
import WidgetCard from '../components/WidgetCard.vue'
import { useLocalStorage } from '../composables/useLocalStorage.js'

const state = useLocalStorage('todo', {
  tasks: [],
})

const newTaskText = ref('')

const activeTasks = computed(() =>
  state.value.tasks.filter((t) => !t.done).sort((a, b) => a.order - b.order)
)

const completedTasks = computed(() =>
  state.value.tasks.filter((t) => t.done).sort((a, b) => a.order - b.order)
)

const doneCount = computed(() => completedTasks.value.length)
const totalCount = computed(() => state.value.tasks.length)

const addTask = () => {
  const text = newTaskText.value.trim()
  if (!text) return
  state.value.tasks.push({
    id: crypto.randomUUID(),
    text,
    done: false,
    order: state.value.tasks.length,
  })
  newTaskText.value = ''
}

const toggleTask = (id) => {
  const task = state.value.tasks.find((t) => t.id === id)
  if (task) task.done = !task.done
}

const deleteTask = (id) => {
  state.value.tasks = state.value.tasks.filter((t) => t.id !== id)
}

const clearCompleted = () => {
  state.value.tasks = state.value.tasks.filter((t) => !t.done)
}

const onActiveReorder = (newList) => {
  const completed = state.value.tasks.filter((t) => t.done)
  newList.forEach((t, i) => (t.order = i))
  state.value.tasks = [...newList, ...completed]
}

const menuItems = [
  { label: 'Clear Completed', action: 'clear' },
  { label: 'Reset All', action: 'reset' },
]

const handleMenu = (action) => {
  if (action === 'clear') clearCompleted()
  if (action === 'reset') state.value.tasks = []
}
</script>

<template>
  <WidgetCard title="To-Do List" :menuItems="menuItems" @menu-action="handleMenu">
    <div class="flex flex-col h-full">
      <!-- Add task input -->
      <div class="mb-3">
        <input
          v-model="newTaskText"
          @keyup.enter="addTask"
          type="text"
          placeholder="Add a task..."
          class="w-full bg-transparent border border-border rounded-2xl px-3.5 py-2 text-sm text-text-primary placeholder-text-muted outline-none focus:border-accent-mint transition-colors"
        />
      </div>

      <!-- Active tasks -->
      <div class="flex-1 overflow-y-auto space-y-1 min-h-0">
        <VueDraggable
          :modelValue="activeTasks"
          @update:modelValue="onActiveReorder"
          :animation="200"
          handle=".drag-handle"
          ghostClass="opacity-30"
        >
          <div
            v-for="task in activeTasks"
            :key="task.id"
            class="group flex items-center gap-2 py-1.5 px-1 rounded hover:bg-bg-card-hover transition-colors"
          >
            <GripVertical :size="12" class="drag-handle text-text-muted cursor-grab opacity-0 group-hover:opacity-100 transition-opacity" />
            <button
              @click="toggleTask(task.id)"
              class="w-4 h-4 rounded border border-border flex-shrink-0 flex items-center justify-center transition-colors"
              :class="task.done ? 'bg-accent-mint border-accent-mint' : ''"
            >
              <svg v-if="task.done" width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 5L4 7L8 3" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <span class="text-sm text-text-primary flex-1 truncate">{{ task.text }}</span>
            <button
              @click="deleteTask(task.id)"
              class="text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 :size="12" />
            </button>
          </div>
        </VueDraggable>

        <!-- Completed tasks -->
        <div v-if="completedTasks.length" class="mt-2 pt-2 border-t border-border space-y-1">
          <div
            v-for="task in completedTasks"
            :key="task.id"
            class="group flex items-center gap-2 py-1.5 px-1 rounded hover:bg-bg-card-hover transition-colors opacity-50"
          >
            <div class="w-3" />
            <button
              @click="toggleTask(task.id)"
              class="w-4 h-4 rounded bg-accent-mint border-accent-mint flex-shrink-0 flex items-center justify-center"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 5L4 7L8 3" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <span class="text-sm text-text-primary flex-1 truncate line-through">{{ task.text }}</span>
            <button
              @click="deleteTask(task.id)"
              class="text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 :size="12" />
            </button>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between mt-2 pt-2 border-t border-border">
        <span class="text-[11px] text-text-muted">{{ doneCount }} / {{ totalCount }} done</span>
        <button
          v-if="completedTasks.length"
          @click="clearCompleted"
          class="text-[11px] text-text-muted hover:text-accent-mint transition-colors"
        >
          Clear completed
        </button>
      </div>
    </div>
  </WidgetCard>
</template>
