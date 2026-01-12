import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('accessToken') || '')
  const refreshToken = ref(localStorage.getItem('refreshToken') || '')
  const userInfo = ref(null)

  const isLoggedIn = computed(() => !!token.value)

  function setToken(accessToken, refreshTokenValue) {
    token.value = accessToken
    refreshToken.value = refreshTokenValue
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshTokenValue)
  }

  function clearToken() {
    token.value = ''
    refreshToken.value = ''
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  function setUserInfo(info) {
    userInfo.value = info
  }

  return {
    token,
    refreshToken,
    userInfo,
    isLoggedIn,
    setToken,
    clearToken,
    setUserInfo
  }
})