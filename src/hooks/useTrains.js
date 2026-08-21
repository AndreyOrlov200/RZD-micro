import { useCallback, useEffect, useState } from 'react'
import staticCatalog from '../../data/trains.json'

const useStaticCatalog = import.meta.env.VITE_STATIC_CATALOG === 'true'

export function useTrains() {
  const [trains, setTrains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestKey, setRequestKey] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError('')

    if (useStaticCatalog) {
      setTrains(staticCatalog.trains)
      setLoading(false)
      return undefined
    }

    const controller = new AbortController()

    fetch('/api/trains', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Некорректный формат данных')
        setTrains(data)
        setLoading(false)
      })
      .catch((requestError) => {
        if (requestError.name === 'AbortError') return
        setError('Не удалось загрузить расписание. Проверьте, запущен ли сервер.')
        setLoading(false)
      })

    return () => controller.abort()
  }, [requestKey])

  const reload = useCallback(() => {
    setRequestKey((value) => value + 1)
  }, [])

  return { trains, loading, error, reload }
}
