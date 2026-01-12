import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useKnowledgeStore = defineStore('knowledge', () => {
  const globalKnowledge = ref([])
  const privateKnowledge = ref([])
  const searchKeyword = ref('')
  const currentTab = ref('private') // 'global' or 'private'

  function setGlobalKnowledge(list) {
    globalKnowledge.value = list
  }

  function setPrivateKnowledge(list) {
    privateKnowledge.value = list
  }

  function setSearchKeyword(keyword) {
    searchKeyword.value = keyword
  }

  function setCurrentTab(tab) {
    currentTab.value = tab
  }

  function addDocumentToGlobal(doc) {
    globalKnowledge.value.push(doc)
  }

  function addDocumentToPrivate(doc) {
    privateKnowledge.value.push(doc)
  }

  function removeDocumentFromGlobal(docId) {
    const index = globalKnowledge.value.findIndex(d => d.id === docId)
    if (index !== -1) {
      globalKnowledge.value.splice(index, 1)
    }
  }

  function removeDocumentFromPrivate(docId) {
    const index = privateKnowledge.value.findIndex(d => d.id === docId)
    if (index !== -1) {
      privateKnowledge.value.splice(index, 1)
    }
  }

  return {
    globalKnowledge,
    privateKnowledge,
    searchKeyword,
    currentTab,
    setGlobalKnowledge,
    setPrivateKnowledge,
    setSearchKeyword,
    setCurrentTab,
    addDocumentToGlobal,
    addDocumentToPrivate,
    removeDocumentFromGlobal,
    removeDocumentFromPrivate
  }
})