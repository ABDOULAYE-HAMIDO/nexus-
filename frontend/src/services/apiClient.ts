/**
 * Client HTTP Axios centralisé pour toutes les requêtes API NEXUS.
 *
 * Fonctionnalités :
 * - Injection automatique du token JWT dans les headers
 * - Refresh automatique du token expiré (intercepteur réponse)
 * - Reconnexion résiliente sur erreurs transitoires
 * - Redirection vers login si refresh échoue
 * - Gestion centralisée des erreurs
 */
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/store/authStore'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
const MAX_RETRIES = 3
const BASE_RETRY_DELAY_MS = 300

type RetryableConfig = AxiosRequestConfig & {
  _retry?: boolean
  __retryCount?: number
}

// Instance principale de l'API
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const isRetryableMethod = (config: RetryableConfig) => {
  const method = (config.method || 'get').toLowerCase()
  return ['get', 'head', 'options'].includes(method)
}

const isRetryableError = (error: AxiosError) => {
  const status = error.response?.status
  return !status || [408, 429, 500, 502, 503, 504].includes(status)
}

const getRetryDelay = (error: AxiosError, retryCount: number) => {
  const retryAfterHeader = error.response?.headers?.['retry-after']
  const retryAfterSeconds = Number(retryAfterHeader)

  if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
    return retryAfterSeconds * 1000
  }

  return BASE_RETRY_DELAY_MS * 2 ** (retryCount - 1)
}

// ── Intercepteur de requête : injecter le token JWT ─────────────────────
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Intercepteur de réponse : gérer les erreurs 401 et les retries ──────
let isRefreshing = false
let failedQueue: Array<{ resolve: (token: string) => void; reject: (error: unknown) => void }> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else if (token) {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined

    if (!originalRequest) {
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`
          }
          return apiClient(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = useAuthStore.getState().refreshToken
        if (!refreshToken) {
          throw new Error('No refresh token')
        }

        const response = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        })

        const newAccessToken = response.data.access
        useAuthStore.getState().setTokens(newAccessToken, refreshToken)

        processQueue(null, newAccessToken)

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        }

        return apiClient(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        useAuthStore.getState().logout()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    const retryCount = originalRequest.__retryCount || 0
    if (retryCount < MAX_RETRIES && isRetryableMethod(originalRequest) && isRetryableError(error)) {
      originalRequest.__retryCount = retryCount + 1
      await sleep(getRetryDelay(error, originalRequest.__retryCount))
      return apiClient(originalRequest)
    }

    return Promise.reject(error)
  }
)

export default apiClient
