import type { User, UserLogin, UserRegister, TokenResponse } from '@/types'
import { get, post, put } from '@/utils/request'

export async function login(data: UserLogin): Promise<TokenResponse> {
  return post<TokenResponse>('/user/login', data)
}

export async function register(data: UserRegister): Promise<TokenResponse> {
  return post<TokenResponse>('/user/register', data)
}

export async function getProfile(userId: number): Promise<User> {
  return get<User>('/user/profile', { user_id: userId })
}

export async function updateProfile(userId: number, data: Partial<User>): Promise<User> {
  return put<User>('/user/profile', data, { user_id: userId })
}