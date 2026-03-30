import { ref } from 'vue'

export function useNotification() {
  const permission = ref(Notification.permission)

  const requestPermission = async () => {
    if (!('Notification' in window)) return
    if (Notification.permission === 'granted') {
      permission.value = 'granted'
      return
    }
    if (Notification.permission !== 'denied') {
      const result = await Notification.requestPermission()
      permission.value = result
    }
  }

  const notify = (title, options = {}) => {
    if (permission.value === 'granted') {
      new Notification(title, {
        icon: '/vite.svg',
        ...options,
      })
    }
  }

  return { permission, requestPermission, notify }
}
