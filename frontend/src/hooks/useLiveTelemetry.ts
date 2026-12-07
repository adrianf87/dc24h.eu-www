import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { fetchStatus } from '../services/api'
import type { TelemetryDto } from '../services/api'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

export function useLiveTelemetry() {
  const [sseData, setSseData] = useState<TelemetryDto | null>(null)
  const [sseConnected, setSseConnected] = useState(false)
  const [latencyHistory, setLatencyHistory] = useState<number[]>([])

  const statusQuery = useQuery({
    queryKey: ['platform-status'],
    queryFn: fetchStatus,
    staleTime: 10_000,
    refetchInterval: sseConnected ? false : 15_000,
  })

  useEffect(() => {
    if (typeof EventSource === 'undefined') return

    const source = new EventSource(`${API_BASE}/events`)

    const onTelemetry = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data) as TelemetryDto
        setSseData(parsed)
        setSseConnected(true)
        const lat = parsed.database?.latencyMs
        if (typeof lat === 'number' && Number.isFinite(lat)) {
          setLatencyHistory((prev) => [...prev.slice(-17), lat])
        }
      } catch {
        // Ignore malformed SSE packets
      }
    }

    source.addEventListener('telemetry', onTelemetry as EventListener)
    source.onerror = () => {
      setSseConnected(false)
    }

    return () => {
      source.removeEventListener('telemetry', onTelemetry as EventListener)
      source.close()
    }
  }, [])

  const telemetry = sseData ?? statusQuery.data ?? null

  return {
    telemetry,
    sseConnected,
    isLoading: !telemetry && statusQuery.isLoading,
    latencyHistory:
      latencyHistory.length > 0
        ? latencyHistory
        : telemetry
          ? [telemetry.database.latencyMs]
          : [],
  }
}
