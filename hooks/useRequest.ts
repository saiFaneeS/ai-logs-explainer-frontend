import { useState, useCallback, useEffect } from "react"

export function useRequest<T>() {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const request = useCallback(async (url: string, options?: RequestInit) => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
        },
        ...options,
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const json = await res.json()
      setData(json)
      return json
    } catch (e) {
      setError(e as Error)
    } finally {
      setLoading(false)
    }
  }, [])

  return { data, loading, error, request }
}

export function useFetch<T>(url: string | null) {
  const { data, loading, error, request } = useRequest<T>()

  const refetch = useCallback(async () => {
    if (!url) return undefined
    return request(url)
  }, [url, request])

  useEffect(() => {
    if (!url) return
    void request(url)
  }, [url, request])

  return { data, loading, error, refetch }
}
