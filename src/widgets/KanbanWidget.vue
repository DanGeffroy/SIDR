<script setup>
import { ref } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import { VueDraggable } from 'vue-draggable-plus'
import WidgetCard from '../components/WidgetCard.vue'
import { useLocalStorage } from '../composables/useLocalStorage.js'

const state = useLocalStorage('kanban', {
  columns: [
    { id: 'todo', label: 'TODO', cards: [] },
    { id: 'inprogress', label: 'IN PROGRESS', cards: [] },
    { id: 'done', label: 'DONE', cards: [] },
  ],
})

const editingCard = ref(null)
const editTitle = ref('')
const editNote = ref('')

const addCard = (columnId) => {
  const col = state.value.columns.find((c) => c.id === columnId)
  if (!col) return
  col.cards.push({
    id: crypto.randomUUID(),
    title: 'New card',
    note: '',
  })
}

const openEdit = (card) => {
  editingCard.value = card.id
  editTitle.value = card.title
  editNote.value = card.note || ''
}

const saveEdit = () => {
  for (const col of state.value.columns) {
    const card = col.cards.find((c) => c.id === editingCard.value)
    if (card) {
      card.title = editTitle.value.trim() || 'Untitled'
      card.note = editNote.value
      break
    }
  }
  editingCard.value = null
}

const deleteCard = (cardId) => {
  for (const col of state.value.columns) {
    const idx = col.cards.findIndex((c) => c.id === cardId)
    if (idx !== -1) {
      col.cards.splice(idx, 1)
      break
    }
  }
  editingCard.value = null
}

const handleColumnUpdate = (columnId, newCards) => {
  const col = state.value.columns.find((c) => c.id === columnId)
  if (col) col.cards = [...newCards]
}

const menuItems = [
  { label: 'Clear Done', action: 'clear-done' },
  { label: 'Reset All', action: 'reset' },
]

const handleMenu = (action) => {
  if (action === 'clear-done') {
    const done = state.value.columns.find((c) => c.id === 'done')
    if (done) done.cards = []
  }
  if (action === 'reset') {
    state.value.columns = [
      { id: 'todo', label: 'TODO', cards: [] },
      { id: 'inprogress', label: 'IN PROGRESS', cards: [] },
      { id: 'done', label: 'DONE', cards: [] },
    ]
  }
}
</script>

<template>
  <WidgetCard title="Kanban" :menuItems="menuItems" @menu-action="handleMenu" variant="grey">
    <div class="flex gap-2 h-full min-h-0">
      <div
        v-for="col in state.columns"
        :key="col.id"
        class="flex-1 flex flex-col min-w-0"
      >
        <!-- Column header -->
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] uppercase tracking-[0.12em] text-text-muted font-medium">
              {{ col.label }}
            </span>
            <div class="bg-[#1A1A1A] text-white rounded-full px-1.5 py-0.5 font-bold min-w-[18px] text-center text-[10px]">
              {{ col.cards.length }}
            </div>
          </div>
        </div>

        <!-- Cards -->
        <div class="flex-1 overflow-y-auto space-y-1.5 min-h-[60px]">
          <VueDraggable
            :modelValue="col.cards"
            @update:modelValue="(v) => handleColumnUpdate(col.id, v)"
            group="kanban"
            :animation="200"
            ghostClass="opacity-30"
            class="min-h-[40px] space-y-1.5"
          >
            <div
              v-for="card in col.cards"
              :key="card.id"
              @click="openEdit(card)"
              class="bg-white/60 border-none rounded-xl px-2.5 py-2 text-xs text-text-primary cursor-pointer hover:bg-white/80 transition-colors truncate shadow-sm"
            >
              {{ card.title }}
            </div>
          </VueDraggable>
        </div>

        <!-- Add button -->
        <button
          @click="addCard(col.id)"
          class="mt-2 flex items-center justify-center gap-1 text-[11px] text-text-muted hover:text-accent-mint transition-colors py-1"
        >
          <Plus :size="12" /> Add
        </button>
      </div>
    </div>

    <!-- Edit popover -->
    <Teleport to="body">
      <div
        v-if="editingCard"
        class="fixed inset-0 z-[200] flex items-center justify-center bg-black/50"
        @click.self="saveEdit"
      >
          <div class="bg-white border border-border rounded-card p-5 w-72 shadow-2xl">
          <div class="flex items-center justify-between mb-3">
            <span class="text-[10px] uppercase tracking-[0.12em] text-text-muted font-medium">Edit Card</span>
            <button @click="saveEdit" class="text-text-muted hover:text-text-primary">
              <X :size="14" />
            </button>
          </div>
          <input
            v-model="editTitle"
            class="w-full bg-transparent border border-border rounded-xl px-2.5 py-2 text-sm text-text-primary outline-none focus:border-accent-mint mb-2"
            placeholder="Title"
            @keyup.enter="saveEdit"
          />
          <textarea
            v-model="editNote"
            class="w-full bg-transparent border border-border rounded-xl px-2.5 py-2 text-xs text-text-primary outline-none focus:border-accent-mint resize-none h-16"
            placeholder="Note (optional)"
          />
          <div class="flex justify-between mt-3">
            <button
              @click="deleteCard(editingCard)"
              class="text-[11px] text-red-400 hover:text-red-300"
            >
              Delete
            </button>
            <button
              @click="saveEdit"
              class="text-[11px] text-accent-mint hover:underline"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </WidgetCard>
</template>
