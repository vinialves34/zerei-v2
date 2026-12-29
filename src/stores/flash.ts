import { defineStore } from 'pinia'
import { ref } from 'vue'

/** Aviso de sucesso que atravessa uma navegação e some na seguinte. */
export const useFlashStore = defineStore('flash', () => {
  const message = ref('')
  let next = ''

  return {
    message,
    show: (text: string) => (message.value = text),
    showAfterNavigation: (text: string) => (next = text),
    advance: () => {
      message.value = next
      next = ''
    },
  }
})
