const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: any
  params?: Record<string, any>
}

function getToken(): string {
  return localStorage.getItem('token') || ''
}

function setToken(token: string): void {
  localStorage.setItem('token', token)
}

function clearToken(): void {
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
}

async function request<T>(
  url: string,
  config: RequestConfig = {}
): Promise<T> {
  const { method = 'GET', headers = {}, body, params } = config

  let fullUrl = `${BASE_URL}${url}`

  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value))
      }
    })
    const paramString = searchParams.toString()
    if (paramString) {
      fullUrl += `?${paramString}`
    }
  }

  const token = getToken()
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers
  }

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`
  }

  const options: RequestInit = {
    method,
    headers: defaultHeaders,
    credentials: 'include'
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  try {
    const response = await fetch(fullUrl, options)

    if (response.status === 401) {
      clearToken()
      window.location.href = '/login'
      throw new Error('登录已过期，请重新登录')
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: '请求失败' }))
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Request error:', error)
    throw error
  }
}

export function get<T>(url: string, params?: Record<string, any>): Promise<T> {
  return request<T>(url, { method: 'GET', params })
}

export function post<T>(url: string, body?: any, params?: Record<string, any>): Promise<T> {
  return request<T>(url, { method: 'POST', body, params })
}

export function put<T>(url: string, body?: any, params?: Record<string, any>): Promise<T> {
  return request<T>(url, { method: 'PUT', body, params })
}

export function del<T>(url: string, params?: Record<string, any>): Promise<T> {
  return request<T>(url, { method: 'DELETE', params })
}

export { getToken, setToken, clearToken }