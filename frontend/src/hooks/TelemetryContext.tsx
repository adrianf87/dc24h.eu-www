import { useQuery } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { fetchStatus } from '../services/api'
import type { TelemetryDto } from '../services/api'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

interface TelemetryContextValue {
  telemetry: TelemetryDto | null
  sseConnected: boolean
  isLoading: boolean
  latencyHistory: number[]
}

const TelemetryContext = createContext<TelemetryContextValue | undefined>(undefined)

/**
 * Opens a single shared Server-Sent Events connection for the whole app
 * (previously every component opened its own EventSource).
 * Pauses the stream while the browser tab is hidden to save resources.
 */
export function TelemetryProvider({ children }: { children: ReactNode }) {
  const [sseData, setSseData] = useState<TelemetryDto | null>(null)
  const [sseConnected, setSseConnected] = useState(false)
  const [latencyHistory, setLatencyHistory] = useState<number[]>([])
  const [tabVisible, setTabVisible] = useState(
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  )

  const statusQuery = useQuery({
    queryKey: ['platform-status'],
    queryFn: fetchStatus,
    staleTime: 10_000,
    refetchInterval: sseConnected ? false : 20_000,
  })

  useEffect(() => {
    const onVisibility = () => setTabVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    if (!tabVisible || typeof EventSource === 'undefined') return

    const source = new EventSource(`${API_BASE}/events`)

    const onTelemetry = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data) as TelemetryDto
        setSseData(parsed)
        setSseConnected(true)
        const lat = parsed.database?.latencyMs
        if (typeof lat === 'number' && Number.isFinite(lat)) {
          setLatencyHistory((prev) => [...prev.slice(-23), lat])
        }
      } catch {
        // Ignore malformed SSE packets
      }
    }

    source.addEventListener('telemetry', onTelemetry as EventListener)
    source.onerror = () => setSseConnected(false)

    return () => {
      source.removeEventListener('telemetry', onTelemetry as EventListener)
      source.close()
      setSseConnected(false)
    }
  }, [tabVisible])

  const telemetry = sseData ?? statusQuery.data ?? null

  const value = useMemo<TelemetryContextValue>(
    () => ({
      telemetry,
      sseConnected,
      isLoading: !telemetry && statusQuery.isLoading,
      latencyHistory:
        latencyHistory.length > 0
          ? latencyHistory
          : telemetry
            ? [telemetry.database.latencyMs]
            : [],
    }),
    [latencyHistory, sseConnected, statusQuery.isLoading, telemetry]
  )

  return <TelemetryContext.Provider value={value}>{children}</TelemetryContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLiveTelemetry(): TelemetryContextValue {
  const ctx = useContext(TelemetryContext)
  if (!ctx) {
    throw new Error('useLiveTelemetry must be used within a TelemetryProvider')
  }
  return ctx
}
