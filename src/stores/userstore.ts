// src/stores/user.js
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}')
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    userAvatar: (state) => state.userInfo.avatar || '',
    userNickname: (state) => state.userInfo.nickname || ''
  },

  actions: {
    setUserInfo(info) {
      this.userInfo = info
      localStorage.setItem('userInfo', JSON.stringify(info))
    },

    setToken(token) {
      this.token = token
      localStorage.setItem('token', token)
    },

    clearUser() {
      this.token = ''
      this.userInfo = {}
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    },

    updateAvatar(avatarUrl) {
      this.userInfo.avatar = avatarUrl
      localStorage.setItem('userInfo', JSON.stringify(this.userInfo))
    },

    updateNickname(nickname) {
      this.userInfo.nickname = nickname
      localStorage.setItem('userInfo', JSON.stringify(this.userInfo))
    }
  }
})