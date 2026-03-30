<script setup>
const props = defineProps({
  modelValue: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])

const toggle = () => {
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
    @click="toggle"
    class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none"
    :class="modelValue ? 'bg-accent-mint' : 'bg-gray-300'"
  >
    <span
      class="inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200"
      :class="modelValue ? 'translate-x-[18px]' : 'translate-x-[3px]'"
    />
  </button>
</template>
