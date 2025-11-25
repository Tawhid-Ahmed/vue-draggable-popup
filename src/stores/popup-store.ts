import { ref } from 'vue'

const openPopupId = ref<string | null>(null)

export function usePopupStore() {
  return {
    openPopupId,
    open(id?: string | null) {
      openPopupId.value = id ?? null
    },
    close(id?: string | null) {
      if (!id || openPopupId.value === id) {
        openPopupId.value = null
      }
    }
  }
}

export default usePopupStore
