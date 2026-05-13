import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useChatStore = defineStore('chat', () => {
  const currentSessionId = ref(null)
  const sessions = ref([])
  const messages = ref([])
  const currentModel = ref('')
  const enableSearch = ref(true)
  const availableModels = ref([])

  function setCurrentSessionId(sessionId) {
    currentSessionId.value = sessionId
  }

  function setSessions(sessionList) {
    sessions.value = sessionList
  }

  function setMessages(messageList) {
    messages.value = messageList
  }

  function addMessage(message) {
    messages.value.push(message)
  }

  function appendToLastMessage(content) {
    if (messages.value.length > 0) {
      messages.value[messages.value.length - 1].content += content
    }
  }

  function clearMessages() {
    messages.value = []
  }

  function setCurrentModel(model) {
    currentModel.value = model
  }

  function setEnableSearch(enabled) {
    enableSearch.value = enabled
  }

  function setAvailableModels(models) {
    availableModels.value = models
  }

  function removeSession(sessionId) {
    const index = sessions.value.findIndex(s => s.sessionId === sessionId)
    if (index !== -1) {
      sessions.value.splice(index, 1)
    }
  }

  return {
    currentSessionId,
    sessions,
    messages,
    currentModel,
    enableSearch,
    availableModels,
    setCurrentSessionId,
    setSessions,
    setMessages,
    addMessage,
    appendToLastMessage,
    clearMessages,
    setCurrentModel,
    setEnableSearch,
    setAvailableModels,
    removeSession
  }
})
