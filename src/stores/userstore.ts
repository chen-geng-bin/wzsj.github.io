import { defineStore } from 'pinia'
import type { User } from '@/types'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}') as User
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    userId: (state) => state.userInfo?.id || 0,
    userNickname: (state) => state.userInfo?.nickname || state.userInfo?.username || '用户',
    userAvatar: (state) => state.userInfo?.avatar || ''
  },

  actions: {
    setUserInfo(info: User) {
      this.userInfo = info
      localStorage.setItem('userInfo', JSON.stringify(info))
    },

    setToken(token: string) {
      this.token = token
      localStorage.setItem('token', token)
    },

    clearUser() {
      this.token = ''
      this.userInfo = {} as User
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    }
  }
})