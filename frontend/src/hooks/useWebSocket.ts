import { useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '@/store/authStore'

export function useWebSocket(path: string) {
  const wsRef = useRef<WebSocket | null>(null)
  const token = useAuthStore((state) => state.accessToken)

  const BASE_WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

  useEffect(() => {
    if (!token) return

    const url = `${BASE_WS_URL}${path}?token=${token}`
    wsRef.current = new WebSocket(url)

    wsRef.current.onopen = () => {}
    wsRef.current.onclose = () => {}

    return () => {
      wsRef.current?.close()
    }
  }, [path, token, BASE_WS_URL])

  const send = useCallback((data: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  return { send, ws: wsRef }
}
