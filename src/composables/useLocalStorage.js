import { ref, watch } from 'vue'

export function useLocalStorage(key, defaultValue) {
  const prefixedKey = `sidr:${key}`

  const read = () => {
    try {
      const raw = localStorage.getItem(prefixedKey)
      return raw !== null ? JSON.parse(raw) : defaultValue
    } catch {
      return defaultValue
    }
  }

  const data = ref(read())

  watch(
    data,
    (val) => {
      localStorage.setItem(prefixedKey, JSON.stringify(val))
    },
    { deep: true }
  )

  // Listen for changes from other tabs
  window.addEventListener('storage', (e) => {
    if (e.key === prefixedKey) {
      data.value = e.newValue !== null ? JSON.parse(e.newValue) : defaultValue
    }
  })

  return data
}
