import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(true)
  const currentMode = ref('chat') // 'chat' or 'knowledge'

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setSidebarCollapsed(collapsed) {
    sidebarCollapsed.value = collapsed
  }

  function setMode(mode) {
    currentMode.value = mode
  }

  return {
    sidebarCollapsed,
    currentMode,
    toggleSidebar,
    setSidebarCollapsed,
    setMode
  }
})